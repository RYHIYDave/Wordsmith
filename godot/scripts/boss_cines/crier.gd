## THE CRIER'S ENTRANCE (floor 11), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern:
## boss_cines/headsman.gd.
## The hero comes into his square. The camera goes to him, close: he has turned side-on across the screen, toward the side the hero
## is on, his great trumpet up and the Hush gathering at its mouth in rings; he brings it down level and blasts: the wave rolls out
## of it ACROSS THE SCREEN, and no sound comes, only the rush of air and the square shaken (side-on, the wave is seen going; blown
## at the camera, as the hero mostly comes on him from below, it read as a small glow at his chest); he lowers it and turns on the
## hero, says his line ("...": the Hush took his voice), his name; he raises his decree high and flings it down at the hero,
## dropping to one knee behind it; the fight begins. His shout and his proclamation as the game draws them (crier.gd ACTS
## "crier:shout": list `shout`, 3.37 s, the wave at 1.73 s; "crier:proclaim": list `proclaim`, 2.83 s, flung at 1.4 s), the shout
## begun 1.0 s into its pictures, the trumpet up and the rings gathering from the first frame, the proclamation 1.0 s in (the decree
## already high); his own sounds (a gust where a voice would be), and his line. Only his pictures: no decree's roll is laid and
## nothing harms.
extends RefCounted

## (how far into his shout's pictures it is begun; when its wave goes, when it is over)
const FROM := 1.0
const BLAST := 52.0 / 30.0 - FROM
const OVER := 101.0 / 30.0 - FROM
## (how far into his proclamation's pictures it is begun; when it is flung, and how long it then plays)
const PFROM := 1.0
const FLING := 42.0 / 30.0 - PFROM
const PROCLAIM := 85.0 / 30.0 - PFROM

const ENTRANCE := {
	"long": OVER + PROCLAIM + 0.1,
	"zoom": 2.0, "toward": 0.97, "up": 72.0, "ease": 10.0,
	"both": {"from": OVER - 0.3, "to": OVER + FLING + 0.3},
	"light": {"r": 60.0, "a": 0.95, "up": 34.0, "pool": "#ffd27a", "pool_a": 0.3, "pool_r": 42.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "own", "fn": "side_on"},
		{"t": 0.0, "do": "clip", "clip": "shout", "from": FROM},
		{"t": 0.0, "do": "sound", "name": "gust", "db": -8.0},
		{"t": 0.3, "do": "kick", "n": 2.0},
		{"t": BLAST, "do": "kick", "n": 7.0},
		{"t": BLAST, "do": "hold", "secs": 0.1},
		{"t": BLAST, "do": "sound", "name": "gust", "db": 0.0},
		{"t": BLAST, "do": "sound", "name": "explode", "db": -8.0},
		{"t": OVER - 0.2, "do": "face"},
		{"t": OVER - 0.6, "do": "line", "secs": 2.0},
		{"t": OVER - 0.5, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "clip", "clip": "proclaim", "face": true, "from": PFROM},
		{"t": OVER + FLING, "do": "sound", "name": "swing", "db": -2.0},
		{"t": OVER + FLING, "do": "kick", "n": 5.0},
		{"t": OVER + PROCLAIM, "do": "idle"},
	],
}


## Turned side-on across the screen (the floor's way that runs straight across it), toward the side the hero is on: his trumpet's
## blast then crosses the screen.
static func side_on(c, _b: Dictionary) -> void:
	var m = c.m
	var right := Vector2(1.0, -1.0).normalized()
	var to_hero: Vector2 = c.hero.position - m.position
	m.face = right if to_hero.x >= 0.0 else -right
