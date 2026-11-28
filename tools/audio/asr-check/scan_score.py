"""Whole-app scan report: scores scan-<n>.jsonl (Hebrew-trained hearing of every non-Chirp clip) against the
pointed text. A word is heard right at match >= 0.75 (see CALIBRATION.md).

  python scan_score.py <dir with scan-*.jsonl> [flagged.json]
"""
import collections, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import phon4


def main():
    q = {o['file']: o for o in json.load(open(os.path.join(HERE, 'scan-queue.json'), encoding='utf-8'))}
    W, C, flagged, err = collections.Counter(), collections.Counter(), {}, 0
    for fn in sorted(glob.glob(os.path.join(sys.argv[1], 'scan-*.jsonl'))):
        for l in open(fn, encoding='utf-8'):
            r = json.loads(l); o = q.get(r['file'])
            if not o or r.get('ipa') is None:
                err += 1; continue
            try:
                _, ws = phon4.review2(re.sub(r'\s*\(cut from:.*\)\s*$', '', o['want']), r['ipa'])
            except Exception:
                err += 1; continue
            g = r['file'].split('/')[1]; bad = [w['word'] for w in ws if w['match'] < 0.75]
            for k in (('all', 'all'), (o['kind'], 'all'), ('all', g), (o['kind'], g)):
                W[k + ('n',)] += len(ws); W[k + ('ok',)] += len(ws) - len(bad)
                C[k + ('n',)] += 1; C[k + ('ok',)] += not bad
            if bad:
                flagged[r['file']] = {'kind': o['kind'], 'want': o['want'], 'heard': r['ipa'], 'words': bad}
    print(f"clips scored {C[('all','all','n')]} of {len(q)}; unreadable {err}")
    for k in sorted({k[:2] for k in W}):
        print(f"{k[0]:12} {k[1]:4} words {W[k+('ok',)]}/{W[k+('n',)]} = {W[k+('ok',)]/max(1,W[k+('n',)]):.2%}"
              f"   clips clean {C[k+('ok',)]}/{C[k+('n',)]} = {C[k+('ok',)]/max(1,C[k+('n',)]):.2%}")
    if len(sys.argv) > 2:
        json.dump(flagged, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
