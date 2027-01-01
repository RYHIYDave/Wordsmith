## THE FIRST STRONGHOLD, TOLD IN THREE LINES (act1/hold_gate.gd ON). The quest that taught what the altar before that door is for is gone with the quests. His words, 26 Dec 2026:
## “Need a little tool tip questy thing when you run into a stronghold for the first time.”
##   In the guide's own form at the top (guide.gd asks `banner`), as he comes within NEAR tiles of one: the door shut, with the guide's arrow over the altar; at the altar;
##   the door open. Never in a fight, never in the hall, and it stops nothing. A line goes when its step is done.
##   ONCE IN A PLAYER'S LIFE, kept with the device beside what else he has been shown (user://touch.cfg), not in the run: a line whose step he has done, or has had the time
##   to read on a level he has left, does not come back; one stronghold beaten, none does.
extends RefCounted

const Gate := preload("res://scripts/act1/hold_gate.gd")
const KEEP := "user://touch.cfg"
const NEAR := 8.0
const READ := 4.0
const STEPS := ["shut", "altar", "open"]
const LINES := {
	"shut": "The cult sealed this door. Burn a rune on the altar to open the door.",
	"bare": "The cult sealed this door. Come back with a spare rune.",
	"altar": "Every monster behind the door carries the same words as the runes you burn. Each extra rune adds runedust to your reward.",
	"bareAltar": "Come back with a spare rune.",
	"open": "Walk in. Five waves, then the runedust is yours.",
}

var main
## (the steps that are over; null: not yet read from the device. How long each has been seen here; which floor's strongholds these are)
var _told = null
var _seen := {}
var _at = null
## (where the guide's arrow stands now, tiles, or null: exit_names.gd draws it)
var mark = null


func told() -> Array:
	if _told == null:
		var cf := ConfigFile.new()
		_told = Array(cf.get_value("holds", "told", [])) if cf.load(KEEP) == OK else []
		# (a check of something else is not taught)
		if main._arg("shots") != "" and main._arg("holdhint") == "":
			_told = STEPS.duplicate()
	return _told


func _over(steps: Array) -> void:
	var was: int = told().size()
	for s in steps:
		if not _told.has(s):
			_told.append(s)
	if _told.size() == was:
		return
	var cf := ConfigFile.new()
	cf.load(KEEP)
	cf.set_value("holds", "told", _told)
	cf.save(KEEP)


## The step at stronghold `n` now.
static func step_of(H, n: int) -> String:
	return "open" if H.st[n]["open"] else "altar" if H.altar_near() == n else "shut"


## The line for this moment, or {}. `run`: its time runs (it is on the screen, the game not held).
func banner(run: bool, dt: float) -> Dictionary:
	mark = null
	if not Gate.ON or told().size() >= STEPS.size():
		return {}
	var H = main.holds
	if H == null or not is_instance_valid(H) or main.hero == null or not "gates" in H:
		return {}
	if H != _at:
		# (another level: what he has had the time to read is not told again)
		_over(_seen.keys().filter(func(s): return float(_seen[s]) >= READ))
		_seen = {}
		_at = H
	for n in H.st.size():
		if H.st[n]["won"]:
			_over(STEPS)
			return {}
		if H.st[n]["open"]:
			_over(["shut", "altar"])
		if H.st[n]["entered"]:
			_over(["open"])
	if H.inside >= 0 or not main.hero.alive or main._in_fight() or (main._inv != null and main._inv.visible):
		return {}
	var best := -1
	var off := NEAR
	for q in H.data.get("holds", []):
		var d: float = main.hero.world.distance_to(Vector2(float(q["gx"]), float(q["gy"])))
		if d < off:
			off = d
			best = int(q["n"])
	if best < 0:
		return {}
	var step := step_of(H, best)
	if told().has(step):
		return {}
	# (not before one can walk in)
	if step == "open" and H.gates.size() > best and H.gates[best] != null and not H.gates[best].stands_open():
		return {}
	var line := step
	if step != "open" and H.st[best]["words"].is_empty() and not main.loot.held().any(func(w): return H.problem(best, w) == ""):
		line = "bare" if step == "shut" else "bareAltar"
	elif step == "shut":
		var a: Dictionary = H.hold(best)["altar"]
		mark = Vector2(float(a["x"]), float(a["y"]))
	if run:
		_seen[step] = float(_seen.get(step, 0.0)) + dt
	return {"caption": "", "text": "STRONGHOLD", "sub": str(LINES[line])}
