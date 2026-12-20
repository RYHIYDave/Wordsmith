## THE CANTOR'S ENTRANCE (floor 8), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern:
## boss_cines/headsman.gd.
## The hero comes into his gorge. The camera goes to him, close: he plants his staff at once (the bell tolls, the ground jolted)
## and sings, and the gorge answers: six rocks shaken off the heights come down round him, one after another, each landing a jolt;
## as the last falls he names what he wants ("Hear the hymn." or one of his other two), then his name; he lifts his bell and
## shouts, the wave of it rolling out toward the hero and back; the fight begins. His rockfall and his shout as the game draws them
## (cantor.gd ROCKFALL: list `rockfall`, 2.63 s, the staff planted at 0.4 s, the rocks his picture paints landing from 1.3 to
## 1.9 s; list `shout`, 2.23 s, the wave out at 1.0 s and back at 1.45 s), the rockfall begun 0.2 s into its pictures; his own
## sounds, and his line. As he sings, six of floor 8's own falling rocks (cantor.gd `rock`, `a` 1: the rocks his voice shakes
## loose in his fight, their shadows darkening as they come, then the rock and its rubble) come down round him too, 1.2 to 2.2
## tiles from him, landing with his picture's own (1.3 to 1.9 s), each landing a jolt of the screen and a crash; none within 2.5
## tiles of the hero, and none harms (their harm is 0, and only one under them is struck). His rockfall's pictures carry its
## rocks from far over him, taller than the band between the bars: the framing keeps his feet in (`tall` "feet"), not their top.
extends RefCounted

## (how far into his rockfall's pictures it is begun; when it plants, when its rocks land, when it is over)
const FROM := 0.2
const PLANT := 0.4 - FROM
const SING := 0.75 - FROM
const OVER := 79.0 / 30.0 - FROM
const SHOUT := 67.0 / 30.0

const ENTRANCE := {
	"long": OVER + SHOUT + 0.2,
	"zoom": 2.0, "toward": 0.97, "up": 64.0, "ease": 10.0, "tall": "feet",
	"both": {"from": OVER - 0.2, "to": OVER + 1.0},
	"light": {"r": 64.0, "a": 0.95, "up": 34.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 44.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "rockfall", "face": true, "from": FROM},
		{"t": PLANT, "do": "sound", "name": "slam", "db": -3.0},
		{"t": PLANT, "do": "kick", "n": 3.0},
		{"t": SING, "do": "sound", "name": "boss_roar", "db": -3.0},
		{"t": SING, "do": "own", "fn": "rocks"},
		{"t": 1.3 - FROM, "do": "kick", "n": 6.0},
		{"t": 1.3 - FROM, "do": "sound", "name": "explode", "db": -5.0},
		{"t": 1.42 - FROM, "do": "kick", "n": 6.0},
		{"t": 1.54 - FROM, "do": "kick", "n": 7.0},
		{"t": 1.54 - FROM, "do": "sound", "name": "explode", "db": -5.0},
		{"t": 1.66 - FROM, "do": "kick", "n": 7.0},
		{"t": 1.78 - FROM, "do": "kick", "n": 8.0},
		{"t": 1.78 - FROM, "do": "sound", "name": "explode", "db": -3.0},
		{"t": 1.9 - FROM, "do": "kick", "n": 9.0},
		{"t": 1.9 - FROM, "do": "hold", "secs": 0.1},
		{"t": 1.9 - FROM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": OVER - 0.5, "do": "line", "secs": 2.2},
		{"t": OVER - 0.4, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "clip", "clip": "shout", "face": true},
		{"t": OVER + 1.0, "do": "sound", "name": "echo", "db": -2.0},
		{"t": OVER + 1.0, "do": "kick", "n": 4.0},
		{"t": OVER + 1.45, "do": "sound", "name": "echo", "db": -5.0},
		{"t": OVER + SHOUT, "do": "idle"},
	],
}


## Six of floor 8's falling rocks round him as he sings (cantor.gd `rock`, `a` 1), on open floor 1.2 to 2.2 tiles from him and
## clear of the hero, landing as his picture's do; harm 0.
static func rocks(c, _b: Dictionary) -> void:
	var m = c.m
	var CN = load("res://scripts/act1/cantor.gd")
	var lands := [1.3, 1.42, 1.54, 1.66, 1.78, 1.9]
	var n := 0
	for k in 24:
		if n >= lands.size():
			break
		var a := TAU * float(k * 5 % 24) / 24.0
		var r := 1.2 + 1.0 * float(k % 3) / 2.0
		var p: Vector2 = m.world + Vector2(cos(a), sin(a)) * r
		p = Vector2(floorf(p.x) + 0.5, floorf(p.y) + 0.5)
		if not CN.is_open(m, p) or p.distance_to(c.hero.world) < 2.5 or p.distance_to(m.world) < 1.2:
			continue
		CN.rock(m.mgr.perils, m, m.blow(), p, float(lands[n]) - 0.75, 0.0, 1)
		n += 1
