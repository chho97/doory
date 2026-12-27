#!/bin/bash
# 찍기·속도 재기용. 진짜 서버에 시험 계정이 생기므로 real.py로 돌려 끝나면 계정째 지운다(12/27: 안 지워진 '도리' 방 2개가 남았던 일)
(cd site && python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1; DU=http://127.0.0.1:8765/index.html python3 real.py $1 ${2:-280}; pkill -f "[h]ttp.server 8765"
