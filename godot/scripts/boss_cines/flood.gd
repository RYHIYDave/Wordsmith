## THE FLOOD SPIRIT'S ENTRANCE (the slot canyon's hall, behind flood_spirit.gd FLOOD, off), on boss_cine.gd's stage: no words.
## THE LAMP stands alone on the bare rock in the last shaft of sun, as it has since the hall was laid. The shafts go out behind the hero
## one after another, and the hall's last; one drop falls on the lamp's glass and hisses; it rains; a runnel finds the lamp, turns round
## it, lifts it, up into the dark, higher than the hero's head; lightning: and there is what holds it. Then its name.
## What is seen is the spirit's own (flood_spirit.gd `_lamp_scene`, by the same clock); this file has the camera and the sounds.
extends RefCounted

## (seconds: the drop on the glass, the runnel at the lamp's foot, the lamp off the rock, the lightning, its body up)
const DROP := 3.15
const FINDS := 4.1
const LIFTS := 4.8
const BOLT := 6.5
const RISES := 6.62
const LONG := 8.8

## THE SWITCH, off (`--floodintro=1`; on with the whole desert: desert.gd HANGS): off, it has its own short opening (flood_fight.gd).
static var FLOOD_INTRO := false

const ENTRANCE := {
	"switch": "FLOOD_INTRO", "no_line": true, "long": LONG, "breath": 1.2, "zoom": 1.25, "toward": 0.8, "up": 30.0, "ease": 4.0, "no_ring": true,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begin"},
		{"t": 0.55, "do": "sound", "name": "gate_fire_out", "db": -10.0},
		{"t": 1.35, "do": "sound", "name": "gate_fire_out", "db": -8.0},
		{"t": 2.55, "do": "sound", "name": "gate_fire_out", "db": -5.0},
		{"t": DROP, "do": "sound", "name": "seal_burn", "db": -6.0},
		{"t": FINDS - 0.5, "do": "sound", "name": "colossus_slide", "db": -9.0},
		{"t": LIFTS, "do": "sound", "name": "colossus_pour", "db": -8.0},
		{"t": 5.5, "do": "sound", "name": "colossus_growl", "db": -4.0},
		{"t": BOLT, "do": "sound", "name": "thunder", "db": 2.0},
		{"t": RISES, "do": "sound", "name": "colossus_rise", "db": 2.0},
		{"t": RISES + 0.25, "do": "kick", "n": 6.0},
		{"t": RISES + 0.35, "do": "sound", "name": "colossus_roar", "db": 2.0},
		{"t": 7.35, "do": "name", "secs": 2.6},
	],
}


## The spirit takes its clock from here, and the camera follows the lamp up (flood_spirit.gd).
static func begin(c, _b) -> void:
	c.spec = c.spec.duplicate()
	if c.m.h2 != null and c.m.h2.spirit != null:
		c.m.h2.spirit.enter(c)
