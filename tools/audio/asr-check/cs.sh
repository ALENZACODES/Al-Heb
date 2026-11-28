#!/bin/bash
# Cloud Shell entry point for the Chirp re-records:  bash <(curl -sL <raw url of this file>) test|all
set -e
B=claude/scan-2026-11-28
P=$(gcloud config get-value project 2>/dev/null); P=${P:-gen-lang-client-0474790324}; gcloud config set project "$P" >/dev/null 2>&1 || true; export CLOUDSDK_CORE_PROJECT="$P"
cd ~ && rm -rf Al-Heb
git clone -q --depth 1 --filter=blob:none --sparse -b $B https://github.com/ALENZACODES/Al-Heb.git
cd Al-Heb && git sparse-checkout set tools/audio/asr-check && git log -1 --format='%h %s'
gcloud services enable texttospeech.googleapis.com --project "$P"
if [ "$1" = test ]; then echo audio/f/israeli/word/hf76c8cd2.mp3 > /tmp/t1.txt; L=/tmp/t1.txt; O=~/takes-test
elif [ "$1" = r3 ]; then L=tools/audio/asr-check/round3-list.txt; O=~/aleph-takes-r3; X="--takes c-car,c-carkm,c-sel,c-sel-80,c-pt-80,c-pl-80 --problems tools/audio/asr-check/round3-problems.json"
elif [ "$1" = stt ]; then
  git sparse-checkout set --no-cone --stdin < tools/audio/asr-check/${3:-extra-paths.txt}; find audio -name '*.mp3' | wc -l
  gcloud services enable speech.googleapis.com --project "$P"
  command -v ffmpeg >/dev/null || { sudo apt-get -qq update >/dev/null 2>&1; sudo apt-get -qq install -y ffmpeg >/dev/null 2>&1; }
  python3 tools/audio/asr-check/google_stt.py --root . --queue tools/audio/asr-check/${2:-extra-queue.json} --out ~/stt-hearings.jsonl
  cloudshell download ~/stt-hearings.jsonl || true; echo CS-DONE; exit 0
elif [ "$1" = p ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-pilot; X="--takes none --pilot tools/audio/asr-check/chirp-pilot.json"
elif [ "${1:0:1}" = a ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-all-${1:1}; X="--takes none --all tools/audio/asr-check/chirp-all.json --shard ${1:1} --shards 4"
elif [ "$1" = t ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r10; X="--takes none --ssml10 tools/audio/asr-check/round10-ssml.json"
elif [ "$1" = r9 ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r9; X="--takes none --lines9 tools/audio/asr-check/round9-lines.json"
elif [ "$1" = r8 ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r8; X="--takes none --lines8 tools/audio/asr-check/round8-lines.json"
elif [ "$1" = r12 ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r12; X="--takes none --words6 tools/audio/asr-check/round12-words.json"
elif [ "$1" = r6 ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r6; X="--takes none --words6 tools/audio/asr-check/round6-words.json"
elif [ "$1" = r5 ]; then L=tools/audio/asr-check/round5-list.txt; O=~/aleph-takes-r5; X="--takes none --words5 tools/audio/asr-check/round5-words.json"
elif [ "$1" = r4 ]; then L=tools/audio/asr-check/round4-list.txt; O=~/aleph-takes-r4; X="--takes none --respell tools/audio/asr-check/round4-respell.json"
elif [ "$1" = r2 ]; then L=tools/audio/asr-check/round2-list.txt; O=~/aleph-takes-r2; X="--takes c-km,c-kmpl,a0-pt,a1-pt,a2-pt,a0-km,a1-km,a2-km"
elif [ "$1" = long ]; then L=tools/audio/asr-check/long-rerender.txt; O=~/aleph-takes-long; X="--takes c-pt,c-pl,w-pt"
else L=tools/audio/asr-check/multi4-rerecord.txt; O=~/aleph-takes; fi
python3 tools/audio/asr-check/chirp_takes.py --list $L --out $O --project "$P" $X
find $O -name '*.mp3' | wc -l; du -sh $O; find $O -name '*.mp3' -size -2k
tar czf $O.tgz -C $(dirname $O) $(basename $O) && ls -la $O.tgz
cloudshell download $O.tgz || true
echo CS-DONE
