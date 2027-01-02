#!/bin/bash
# THE TINKERER WHOLE, ONE FILM (godot/scripts/first/film_tinkerer.gd):  tools/first/tinkerer_film.sh <out.mp4> [more flags]; the rest as tools/first/assassin_film.sh, which does it
WHO=tinkerer SPOT="${SPOT:-55,82}" exec "$(dirname "$0")/assassin_film.sh" "$@"
