#!/bin/bash
# How he holds his sword, both ways, twice enlarged (film_gladiator_two.gd --part=hold): tools/gladiator_hold_film.sh <out.mp4> [more game flags]
CRF=${CRF:-20} exec "$(dirname "$0")/gladiator_two_film.sh" "$1" --part=hold "${@:2}"
