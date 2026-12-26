## THE RAT KING'S OWN SOUNDS (docs/audit/2026-12-25/sounds/ratking/HOW.md; assets/sound/rkf_*), each made for its moment and at the loudness it was made: a child of his heap
## (act2/ratking_heap.gd), by the game's own clock, so that they stop and wait as he does, and outlast him to the end of his end. And what lies lower under his fight.
extends Node

## The hero's under his: sfx.gd `mix`.
const UNDER := {"slam": ["", -6.0], "step_": ["", -4.0], "dodge": ["", -3.0], "lunge": ["", -3.0], "swing": ["", -3.0], "hit": ["", -3.0], "crit": ["", -3.0]}
## OVER HIS END nothing rings, till the crown lies still.
const END_QUIET := ["pickup", "gold", "drop", "loot", "coin", "levelup", "level_up", "boss_down", "victory", "word", "rare", "equip", "potion", "meld"]
const LIES_STILL := 4.2
## (heard again and again: a little higher or lower each time, never more than 3 in 100)
const EVERYDAY := ["scurry", "string", "fling", "lands", "struck"]
const STRUCK := 1.2
const SCURRY := 2.5
## After the tower's fall nothing else of his for so long.
const ALONE := 0.8

var sfx
var clock := 0.0
var _mix := {}
var _wait: Array = []
var _on := {}
var _last := {}
var _alone := -9.0
var _ends := INF


func lay() -> void:
	_mix = UNDER.duplicate()
	sfx.mix = _mix


func db(share: float) -> float:
	return linear_to_db(share)


## `name` now; `cut`: faded away after so many seconds.
func hear(name: String, share := 1.0, cut := 0.0) -> void:
	if name != "tower_falls" and name != "sluice" and clock - _alone < ALONE:
		return
	if name == "tower_falls":
		for q in _on.keys():
			if q != "sluice":
				hush(q, 0.05)
		_alone = clock
	sfx.play("rkf_" + name, db(share))
	var p: AudioStreamPlayer = sfx.last_player
	if p == null or p.stream == null or not p.stream.resource_path.get_file().begins_with("rkf_" + name):
		return
	p.pitch_scale = 1.0 + randf_range(-0.03, 0.03) if name in EVERYDAY else 1.0
	_on[name] = p
	if cut > 0.0:
		_wait.append([clock + cut, name, -1.0, 0.4])


## `name` in `secs` seconds.
func soon(secs: float, name: String, share := 1.0, cut := 0.0) -> void:
	_wait.append([clock + secs, name, share, cut])


## Not again within `gap` seconds of the last of it.
func seldom(name: String, gap: float, share: float) -> void:
	if clock - float(_last.get(name, -99.0)) < gap:
		return
	_last[name] = clock
	hear(name, share)


func hush(name: String, secs: float) -> void:
	var p = _on.get(name)
	_on.erase(name)
	# (another sound may have its player by now)
	if p == null or not p.playing or not p.stream.resource_path.get_file().begins_with("rkf_" + name):
		return
	var was = p.stream
	var from: float = p.volume_db
	var tw := create_tween()
	tw.tween_method(func(v: float) -> void:
		if p.stream == was and p.playing:
			p.volume_db = from + linear_to_db(maxf(v, 0.001)), 1.0, 0.0, secs)
	tw.tween_callback(func() -> void:
		if p.stream == was:
			p.stop())


func scurry() -> void:
	# (the first to give way)
	if sfx._voices.filter(func(p): return p.playing).size() < 9:
		seldom("scurry", SCURRY, 0.9)


func struck() -> void:
	seldom("struck", STRUCK, 0.9)


## HIS END, by the end's own clock: `tears` seconds from the blow the knot tears.
func ends(tears: float) -> void:
	_wait = []
	_alone = -9.0
	for q in _on.keys():
		hush(q, 0.4 if q == "sluice" else 0.08)
	for q in END_QUIET:
		_mix[q] = null
	hear("end_pull")
	_wait.append([clock + tears, "end_pull", -1.0, 0.05])
	soon(tears, "end_tears")
	soon(tears + 0.5, "end_run")
	soon(tears + 0.65, "crown")
	soon(tears + 3.7, "last")
	soon(tears + 4.37, "last", 0.5)
	_ends = clock + tears + 0.75 + LIES_STILL


func _process(dt: float) -> void:
	clock += dt
	for q in _wait.duplicate():
		if clock >= float(q[0]):
			_wait.erase(q)
			if float(q[2]) < 0.0:
				hush(q[1], q[3])
			else:
				hear(q[1], q[2], q[3])
	if clock >= _ends:
		_ends = INF
		_off()


func _off() -> void:
	if is_instance_valid(sfx) and is_same(sfx.mix, _mix):
		sfx.mix = {}


func _exit_tree() -> void:
	_off()
