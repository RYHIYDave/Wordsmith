#!/bin/bash
# rend.sh <keepdir> <name> <out dir> <far 0|1> <hero> <seed> [more]   the film itself
S=${S:-/tmp/censor}; K=$S/$1; N=$2; O=$3; F=$4; H=$5; X=$6; shift 6
cd "${REPO:-$PWD}"; rm -rf $K/f; mkdir -p $K $O
KEEP=$K NAME=$N ONLY=censculp tools/censor_film.sh $O --censorlight=1 --censorbusts=1 --rangeranew=1 --words=-,power,- --strength=power --harder=${HARDER:-1.2} --secs=${SECS:-170} --seed=$X --far=$F --hero=$H "$@"
