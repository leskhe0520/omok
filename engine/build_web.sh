#!/bin/sh
# omok-engine.js / omok-engine.wasm 을 만든다 (Emscripten 필요)
#   git clone https://github.com/dhbloo/rapfi && git -C rapfi checkout 79f5d56a0ca76c46571ffe7be47328cb5371db19
#   sh build_web.sh <rapfi 폴더>
set -e
HERE=$(cd "$(dirname "$0")" && pwd); R=$1/Rapfi; O=${OBJ:-/tmp/omok-obj}; mkdir -p "$O"
python3 - "$HERE" "$O" <<'P'
import sys,pathlib
h,o=map(pathlib.Path,sys.argv[1:])
s='#pragma once\n'
for n,f in(('MODEL','model260809.bin'),('CONFIG','config.toml')):
    b=(h/f).read_bytes(); s+=f'static const unsigned char {n}_DATA[]={{{",".join(map(str,b))}}};\nstatic const unsigned {n}_SIZE={len(b)};\n'
p=o/'model_data.h'
if not p.exists() or p.read_text()!=s: p.write_text(s)
P
cd "$R"
F="-O3 -std=c++17 -DNDEBUG -DNO_PREFETCH -DUSE_WASM_SIMD -msimd128 -fexceptions -flto -ffp-contract=off -w -I$R -I$O -Iexternal/cpptoml/include -Iexternal/cxxopts/include -Iexternal/lz4/include -Iexternal/simde/include $EXTRA"
SRC="$(ls command/command.cpp core/*.cpp database/*.cpp eval/classicalpolicy.cpp eval/eval.cpp eval/evalconfig.cpp eval/evaluator.cpp eval/mix9svqnnue.cpp eval/mix10nnue.cpp game/*.cpp search/*.cpp search/ab/*.cpp search/mcts/*.cpp config.cpp internalConfig.cpp) $HERE/omok_web.cpp"
for s in $SRC; do echo "$s"; done | xargs -P 2 -I{} sh -c 'o='"$O"'/$(echo {} | tr / _).o; [ "$o" -nt {} ] || em++ '"$F"' -c {} -o $o'
for s in external/lz4/src/*.c; do o=$O/$(basename $s).o; [ -f $o ] || emcc -O2 -flto -Iexternal/lz4/include -c $s -o $o; done
em++ $F $O/*.o -o "$HERE/omok-engine.js" -s MODULARIZE=1 -s EXPORT_NAME=OmokEngine -s ENVIRONMENT=web,worker,node \
 -s INITIAL_MEMORY=96MB -s ALLOW_MEMORY_GROWTH=1 -s MAXIMUM_MEMORY=512MB -s TOTAL_STACK=4MB -s EXPORTED_RUNTIME_METHODS=cwrap -s FILESYSTEM=1
