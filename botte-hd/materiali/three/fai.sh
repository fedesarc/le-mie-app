#!/bin/bash
# fai.sh : rifa' web/vendor/three.js (three 0.188.0 ridotto alle sole classi usate, globale T3).
# Per una classe in piu': aggiungerla a classi.txt e rilanciare. Vuole node; scarica three ed esbuild in /tmp/tre3.
D=$(cd "$(dirname "$0")" && pwd); mkdir -p /tmp/tre3 && cd /tmp/tre3 && npm init -y >/dev/null && npm i --silent three@0.188.0 esbuild || exit 1
echo "export {$(tr -d '\r' < $D/classi.txt | grep -v mergeGeometries | paste -sd,)} from 'three'; export {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';" > a.js
npx esbuild a.js --bundle --minify --format=iife --global-name=T3 --legal-comments=eof --banner:js='/*! three.js r188, MIT, https://threejs.org */' --outfile=${1:-$D/../../web/vendor/three.js}
# ritocco nostro: le ombre lontane dalla telecamera sfumano invece di tagliarsi
F=${1:-$D/../../web/vendor/three.js}; python3 - "$F" <<'P'
import sys;p=sys.argv[1];s=open(p,encoding='utf8').read();a='shadow, shadowIntensity );';assert a in s;open(p,'w',encoding='utf8').write(s.replace(a,'shadow, shadowIntensity * ( 1.0 - smoothstep( 0.80, 1.0, shadowCoord.y ) ) );',3))
P
