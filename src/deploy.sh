#!/bin/bash
# 사용: ./deploy.sh "Day N: 설명" — 빌드 결과를 올리고 실제 사이트와 같은지 확인
set -e; M="$1"; [ -n "$M" ] || { echo "설명을 적어 주세요"; exit 1; }
cd /home/claude/doory-web; ls -t furn.*.webp | tail -n +7 | xargs -r rm -f; ls -t app.*.js | tail -n +13 | xargs -r rm -f; S=../doory3d/site; cp $S/index.html $S/privacy.html $S/terms.html .; ls -t vendor.*.js 2>/dev/null | tail -n +4 | xargs -r rm -f; cp $S/app.*.js $S/vendor.*.js $S/furn.*.webp $S/poster-*.webp $S/hi.html $S/og-hi-1.jpg $S/yut.html $S/duo.html $S/fishduo.html $S/og-duel-1.jpg $S/pair.html $S/og-pair-2.jpg $S/og-yut-1.jpg $S/fish.html $S/og-fish-1.jpg $S/ten.html $S/og-ten-1.jpg $S/card.html $S/og-card-2.jpg $S/letter.html $S/bok.html $S/og-letter-1.jpg $S/og-bok-1.jpg $S/luck.html $S/og-luck-1.jpg $S/card-doll-*.webp .; rm -rf mp facefinder.bin; mkdir -p fonts; cp $S/fonts/* fonts/
mkdir -p src; for f in src/*; do cp ../doory3d/$(basename $f) src/; done; echo "- $M" >> README.md; git add -A; git commit -qm "도어리 $M"; git push -q
for i in $(seq 1 30); do curl -s "https://chho97.github.io/doory/index.html?$RANDOM" -o /tmp/l.html; cmp -s /tmp/l.html index.html && { echo "실제 사이트 반영 확인"; exit 0; }; sleep 10; done; echo "아직 반영 안 됨"; exit 2
