## THE WARDEN'S ENTRANCE (floor 1), for boss_cine.gd (BOSS INTROS, off till his yes to its film). One file per kind: the pattern is
## boss_cines/headsman.gd. Made from today's drawings (his are due to be drawn again some day; this is to be looked at again then).
## The hero comes into his hall and the gate drops behind him. The camera goes to the Warden, close: his ring of keys already
## swinging up over his head, the shadows of bars darkening in rows across the whole hall; he brings his fist down and the
## LOCKDOWN crashes, iron bars along every row, the hero caged with him, the screen shaken; as the bars stand he says his line
## ("None leave my halls."), then his name; the bars sink away and he swings his flail round before him; he comes on.
## His moves as the game draws them (monster_moves.gd: "lockdown", 2.2 s, its crash at 1.2 s, the end of its wind-up; "swing",
## 1.43 s), the lockdown begun 0.3 s into its pictures (his keys already going up as the camera comes to him); the Lockdown's
## bars the game's own (perils.gd bars), laid HARMLESS here (struck already: nobody hurt, nobody caged a moment past them, gone
## 1.9 s after the crash, long before his fight); their own sounds, and his line.
extends RefCounted

## (how far into the lockdown's pictures it is begun; when its crash falls; when it is over)
const FROM := 0.3
const CRASH := 1.2 - FROM
const OVER := 2.2 - FROM
## (his swing: 43 frames at 30 a second)
const SWING := 43.0 / 30.0

const ENTRANCE := {
	"long": OVER + SWING + 0.4,
	"zoom": 2.0, "toward": 0.97, "up": 56.0, "ease": 10.0,
	## (no `both`: the hero comes in 19 tiles from him in his great hall, too far for one frame at this zoom; the camera stays on him)
	"light": {"r": 56.0, "a": 0.95, "up": 30.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 40.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "lockdown", "face": true, "from": FROM},
		{"t": 0.0, "do": "own", "fn": "bars"},
		{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -6.0},
		{"t": CRASH, "do": "kick", "n": 7.0},
		{"t": CRASH, "do": "hold", "secs": 0.1},
		{"t": CRASH, "do": "sound", "name": "slam", "db": 0.0},
		{"t": CRASH, "do": "sound", "name": "explode", "db": -6.0},
		{"t": CRASH + 0.45, "do": "line", "secs": 2.0},
		{"t": CRASH + 0.55, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "clip", "clip": "swing", "face": true},
		{"t": OVER + 0.55, "do": "sound", "name": "swing", "db": -2.0},
		{"t": OVER + SWING, "do": "idle"},
	],
}


## (what the Lockdown's bars ask of the one who casts them while they wait to fall: perils.gd "bars" lets them stand only while
## he winds up. Him it is not: he is posed by his entrance, and his fight's state, his clocks and his Lockdown's wait, are left as
## they are. It is also the bars' own mark, by which they are taken away)
class Caster:
	extends RefCounted
	var dead := false
	var state := "windup"


## NOTHING LEFT BEHIND: what the entrance laid (marked with its own Caster) taken off the floor the moment the entrance is over, on
## time or cut short (the hero fallen, the boss struck down, the floor left): perils.gd drop, which frees their pictures too.
class Sweep:
	extends Node
	var cine
	var perils
	var mark
	var kinds: Array = []

	func _process(_dt: float) -> void:
		if not is_instance_valid(cine) or bool(cine._out):
			if is_instance_valid(perils):
				var was := _left()
				perils.drop(mark, kinds)
				# (for the checks: what of it was still on the floor as the entrance ended, and what is after)
				print("BOSSCINE SWEEP %s at %.2f s of %.2f: %d of its marks on the floor, %d after" % [kinds, float(cine.t) if is_instance_valid(cine) else -1.0, float(cine.long) if is_instance_valid(cine) else -1.0, was, _left()])
			queue_free()

	func _left() -> int:
		var n := 0
		for p in perils.list:
			if p.get("src") == mark and p["kind"] in kinds:
				n += 1
		return n


## THE LOCKDOWN, laid harmless: the game's own bars across his hall, their shadows darkening till the crash, then standing and
## sinking away. Struck already (`done`), so the crash hurts nobody; its sound, its kick and its hold are the entrance's own beats.
## (They stand 1.5 s and sink in 0.4 after the crash, gone 2.8 s in, before his fight at 3.7 s; swept off at its end whatever.)
static func bars(c, _b: Dictionary) -> void:
	var m = c.m
	if m == null or not is_instance_valid(m) or m.mgr == null or m.mgr.perils == null:
		return
	var caster := Caster.new()
	var P = m.mgr.perils
	var n: int = P.list.size()
	P.bars(caster, m.world.x, m.world.y, 0.0, CRASH)
	if P.list.size() > n:
		P.list.back()["done"] = true
	var s := Sweep.new()
	s.cine = c
	s.perils = P
	s.mark = caster
	s.kinds = ["bars"]
	P.add_child(s)
