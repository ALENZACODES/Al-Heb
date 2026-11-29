"""Round 12: the clips the whole-app scan flagged (SCAN.md), re-recorded one word at a time in the same WaveNet voice.

A take is used only when the Hebrew-trained sound check hears the word in it (match >= 0.75; round12-picks.json holds
the best take per voice and word). Single-word clips (word, dictionary) are replaced by the take. Lines and prayers
that are already joined from word clips get the word clip swapped and are joined again; whole-line recordings are left
alone (a line never mixes a recorded reading with stitched words).

  python3 r12_apply.py --takes-root <dir with audio-takes/r12> [--apply]
"""
import argparse, glob, json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..'))
import natural as N
import stitch_lines as ST
WAVENET = {'f': 'he-IL-Wavenet-A', 'm': 'he-IL-Wavenet-B'}
clean = lambda w: re.sub(r'[,.;:!?׃"]', '', w).strip()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--takes-root', required=True); ap.add_argument('--apply', action='store_true')
    a = ap.parse_args()
    items = json.load(open(os.path.join(HERE, 'round12-words.json'), encoding='utf-8'))['items']
    picks = json.load(open(os.path.join(HERE, 'round12-picks.json'), encoding='utf-8'))
    flagged = json.load(open(os.path.join(HERE, 'scan-flagged.json'), encoding='utf-8'))
    wp_path = os.path.join(HERE, 'word_pick.json'); wp = json.load(open(wp_path, encoding='utf-8'))
    for k, v in wp.items():          # stitch-source clips now live outside the shipped audio tree
        m = re.match(r'audio/([mf])/israeli/word/(w[56]-.+)$', v)
        if m and not os.path.exists(os.path.join(ROOT, v)):
            wp[k] = f'tools/audio/stitch-src/{m.group(1)}/{m.group(2)}'
    singles, relines, log = [], set(), {'replaced': [], 'rejoined': [], 'left': []}
    for f, v in sorted(flagged.items()):
        if v['kind'] not in ('word', 'dictionary', 'line', 'prayer'):
            continue
        g = f.split('/')[1]; ws = [w for w in map(clean, v['words']) if w]
        whole = [w for w in map(clean, re.sub(r'\s*\(cut from:.*\)\s*$', '', v['want']).split()) if w]
        if len(whole) == 1 and v['kind'] in ('word', 'dictionary'):
            if f'{g}|{whole[0]}' in picks:
                singles.append((f, f'{g}|{whole[0]}'))
            else:
                log['left'].append(f)
        elif v['kind'] in ('line', 'prayer'):
            mp = os.path.join(ROOT, f + '.meta.json')
            meta = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else {}
            if meta.get('engine') == 'stitched-from-word-clips' and any(f'{g}|{w}' in picks for w in ws):
                relines.add(f)
            else:
                log['left'].append(f)
        else:
            log['left'].append(f)
    print(f'{len(singles)} single-word clips to replace; {len(relines)} joined lines to join again; {len(log["left"])} left as they are')
    if not a.apply:
        return
    copies = {}
    for mp in glob.glob(os.path.join(ROOT, 'audio', '*', '*', '*', '*.mp3.meta.json')):
        if '/israeli/' in mp.replace(os.sep, '/'):
            continue
        try:
            c = json.load(open(mp, encoding='utf-8')).get('copyOf')
        except Exception:
            c = None
        if c:
            copies.setdefault(c, []).append(mp[:-10])
    src_of = lambda f: re.sub(r'^audio/([mf])/israeli/word/(w[56]-)', r'tools/audio/stitch-src/\1/\2', f)
    moved = {src_of(f) for f, _ in singles if src_of(f) != f}       # stitch-source clips: the lines joined from them are joined again
    for mp in glob.glob(os.path.join(ROOT, 'audio', '[mf]', 'israeli', '*', '*.mp3.meta.json')):
        try:
            m_ = json.load(open(mp, encoding='utf-8'))
        except Exception:
            continue
        if m_.get('engine') == 'stitched-from-word-clips' and moved & set(m_.get('stitchedFrom') or []):
            relines.add(os.path.relpath(mp[:-10], ROOT).replace(os.sep, '/'))
    for f, key in singles:
        f = src_of(f)
        p = picks[key]; dst = os.path.join(ROOT, f)
        ST.encode(ST.trim(ST.decode(os.path.join(a.takes_root, p['file']))), dst)
        mp = dst + '.meta.json'; meta = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else {}
        meta.update({'engine': 'google-cloud-tts', 'voiceId': WAVENET[key[0]], 'take': 'r12-' + p['take'],
                     'checkedBy': f"Hebrew-trained sound check (renikud), match {p['match']}; round 12"})
        meta.pop('inputSha256', None); meta.pop('stitchedFrom', None); meta.pop('stitchedFromText', None)
        json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        for c in copies.get(f, []):
            shutil.copyfile(dst, c)
        log['replaced'].append(f)
    used = {k for f in relines if f in flagged for k in [f"{f.split('/')[1]}|{w}" for w in map(clean, flagged[f]['words'])] if k in picks}
    for key in sorted(used):
        it = items[key]; rel = f"tools/audio/stitch-src/{it['g']}/{it['slug']}.mp3"
        os.makedirs(os.path.dirname(os.path.join(ROOT, rel)), exist_ok=True)
        ST.encode(ST.trim(ST.decode(os.path.join(a.takes_root, picks[key]['file']))), os.path.join(ROOT, rel))
        wp[key] = rel
    json.dump(wp, open(wp_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ST.PREFER = {(k.split('|')[0], k.split('|')[1]): v for k, v in wp.items()}
    for f in sorted(relines):
        g, rel = re.match(r'audio/([fm])/israeli/(.+)\.mp3$', f).groups()
        ok, res = ST.stitch(g, rel)
        if not ok:
            log['left'].append(f); print('skip', f, res); continue
        x, meta, meta_p, clip, text, parts = res
        ST.encode(x, clip)
        meta.update({'engine': 'stitched-from-word-clips', 'stitchedFromText': text, 'stitchedFrom': parts,
                     'note': 'Joined from its word clips; round 12 replaced words the Hebrew-trained sound check did not hear.'})
        a_ = N.decode(clip); s_, _ = N.speech_and_gaps(a_)
        p = N.syllables(re.sub(r'\s*\(cut from:.*\)\s*$', '', meta.get('inputText', text))) / s_ if s_ else N.NATURAL
        lo, hi = N.NATURAL * (1 - N.LINE_BAND) * 1.01, N.NATURAL * (1 + N.LINE_BAND) * 0.99
        if not N.is_torah(f) and not lo <= p <= hi:
            fac = (lo if p < lo else hi) / p
            tmp = clip + '.tmp.mp3'; N.write_mp3(a_, tmp, False, fac); shutil.move(tmp, clip); meta['tempo'] = round(fac, 3)
        json.dump(meta, open(meta_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        for c in copies.get(f, []):
            shutil.copyfile(clip, c)
        log['rejoined'].append(f)
    json.dump(log, open(os.path.join(HERE, 'round12-applied.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print({k: len(v) for k, v in log.items()})


if __name__ == '__main__':
    main()
