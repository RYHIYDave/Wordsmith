## FROM ONE HOLD OF HIS MAUL TO THE NEXT (the Warden drawn anew: art/warden2_holds.ts; act1/warden2.gd shown): which picture he shows, so that his
## maul is never in one place in one picture and in another in the next. PICTURES ONLY: where he is, what he does and when it strikes are his
## fight's (monster.gd); this reads them and changes none.
##   he walks off    `take` (the maul tips over behind him as he goes), then `walk`
##   he stops        `set` (he hauls it up and leans on it), then `idle`; or, his next blow too near for that, `hold` (it lies behind him)
##   a blow of his   begun from where the maul is: his own list from his stand; `swingD`, `lockD` out of the drag, till JOIN, where the two are one
##                   (its time the same to the picture); `attackD`, `summonD` whole
##   he dies         `dieD`, `dieR`, `dieF`: the maul comes down from behind him, over him, before him, to where he sinks on it (JOIN)
## Where the head and his fist are in each picture: warden2_lists.json `at` (tools/godot_bake_warden2.ts), his own lengths.
extends RefCounted

const HEAD := 27.0
## (list, the one it goes over into, on which picture)
const JOIN := {"swing": ["swingD", 13], "lockdown": ["lockD", 13]}
const WHOLE := {"attack": "attackD", "summon": "summonD"}
const DYING := ["dieD", "dieR", "dieF", "dieL"]
const DIE_JOIN := 9.0
const TAKE_FROM := 9.0
## (on which picture of `take` the head strikes the flags; of `set`, it stands)
const TAKE_DOWN := 22.0
const SET_STANDS := 26.0
## (the most `set` is hurried, his next blow near)
const HURRY := 1.4

## (for a check: how far the head went from each picture to the next, the fast pictures of his blows left out: the swing's from its top, the lockdown's from his leap)
static var watch := false

var at := {}
var list := "idle"
var f := 0.0
var rate := 1.0
var stood := 0.0
## (a blow or a death begun: from which list, on which picture, till when)
var lead := ""
var lead_f := 0.0
var _was := ""
var _was_t := 0.0
var _frame := -1
var _out := {}
var seen := {"n": 0, "most": 0.0, "jumps": [], "went": {}}
var _seen_at: Array = []


static func of(m):
	if m.has_meta("holds"):
		return m.get_meta("holds")
	var W = load("res://scripts/act1/warden2.gd")
	if not m.art.has("take"):
		return null
	var h = new()
	for l in W.lists_of()["lists"]:
		h.at[l["name"]] = l["at"]
	m.set_meta("holds", h)
	return h


func _far(a: Array, b: Array) -> float:
	return Vector3(a[0], a[1], a[2]).distance_to(Vector3(b[0], b[1], b[2]))


func _now() -> Array:
	var all: Array = at[list]
	return all[clampi(int(f), 0, all.size() - 1)]


## The picture of `l`, from `a` to `b`, in which the maul is nearest to where it is now: [which, how far].
func _nearest(l: String, a: int, b: int) -> Array:
	var now := _now()
	var got := [a, 1e9]
	for i in range(a, mini(b, at[l].size() - 1) + 1):
		var w: Array = at[l][i]
		var d := _far(now, w) + 0.3 * Vector3(now[3], now[4], now[5]).distance_to(Vector3(w[3], w[4], w[5]))
		if d < float(got[1]) - 0.01:
			got = [i, d]
	return got


func _to(l: String, from := 0.0) -> void:
	list = l
	f = from


## Whether he has it behind him now.
func dragged() -> bool:
	return _far(_now(), at["hold"][0]) < HEAD * 0.8


## Whether its head grinds along the flags behind him (warden2_scratch.gd).
func grinds() -> bool:
	return list == "walk" or (list == "take" and f > TAKE_DOWN + 2.0)


## How long till he may begin a blow.
func _left(m) -> float:
	return 9.0 if m.state != "chase" or m.waits else float(m._cd)


func step(m) -> Dictionary:
	var l: String = m._list
	var t: float = m._anim_t
	if Engine.get_process_frames() == _frame and l == _was and is_equal_approx(t, _was_t):
		return _out
	_frame = Engine.get_process_frames()
	var began := l != _was or t < _was_t - 0.0001
	var dt := t if began else t - _was_t
	_was = l
	_was_t = t
	# (his entrance shows him its own way, and gives him over standing)
	if m.cine != null:
		_to("idle", fmod(t * 8.0, 12.0))
		_seen_at = []
	else:
		match l:
			"die":
				_die(t, began)
			"swing", "lockdown", "attack", "summon":
				_blow(l, t, began, dt)
			"walk":
				_walk(dt, began)
			"idle":
				_idle(m, dt, began)
			_:
				_to(l, t * m.art.fps(l))
	_heard(m)
	_out = {"list": list, "i": int(f)}
	if watch:
		_watched(m)
	return _out


## (killed as his blow is coming down: it comes down, and he after it: its last pictures first, till that one)
const COMES_DOWN := {"swing": [18.0, 22.0], "lockdown": [28.0, 37.0]}
var _down := 0.0
var _down_t := 0.0


func _fall_from() -> void:
	lead = "die"
	lead_f = 0.0
	var best: float = _nearest("die", 0, 0)[1]
	for d in DYING:
		var n := _nearest(d, 0, 8)
		if float(n[1]) < best:
			best = n[1]
			lead = d
			lead_f = float(n[0])


func _die(t: float, began: bool) -> void:
	var p := t * 20.0
	if began:
		_down = 0.0
		_down_t = 0.0
		if COMES_DOWN.has(list) and f >= float(COMES_DOWN[list][0]) and f < float(COMES_DOWN[list][1]):
			_down = float(COMES_DOWN[list][1])
			lead_f = f
		else:
			_fall_from()
	if _down > 0.0:
		f = lead_f + t * 30.0
		if f <= _down:
			return
		f = _down
		_down = 0.0
		_down_t = p
		_fall_from()
	if p < DIE_JOIN and lead != "die":
		_to(lead, lead_f + (DIE_JOIN - lead_f) * (p - _down_t) / (DIE_JOIN - _down_t))
	else:
		_to("die", p)


## (a blow that finds him halfway between two holds: he goes on, or back, to the nearer of them first, two or three pictures in one, till the blow's
## own pictures have the maul near enough: a few at the most, inside the blow's own time)
const NEAR := HEAD * 0.97
const LATE := {"swing": 18.0, "lockdown": 24.0}
var _halfway := false


func _begin_blow(l: String, p: float) -> bool:
	var n := []
	if JOIN.has(l):
		var join := int(JOIN[l][1])
		for q in [l, JOIN[l][0]]:
			var g := _nearest(q, 0, join - 1)
			# (from his stand, or out of the drag: from its first picture, as it is drawn)
			if _far(_now(), at[q][0]) < HEAD * 0.5:
				g[0] = 0
			n.append([_far(_now(), at[q][g[0]]), q, g[0]])
	else:
		for q in [l, WHOLE[l]]:
			n.append([_far(_now(), at[q][mini(int(p), at[q].size() - 1)]), q, 0])
	n.sort_custom(func(x, y): return x[0] < y[0])
	lead = n[0][1]
	lead_f = float(n[0][2])
	_lead_t = p
	return float(n[0][0]) <= NEAR


var _lead_t := 0.0


func _blow(l: String, t: float, began: bool, dt: float) -> void:
	var p := t * 30.0
	if began:
		_halfway = not _begin_blow(l, p) and list in ["take", "set"]
	elif _halfway:
		# (from the picture he is in now, not from the next)
		_halfway = not _begin_blow(l, p) and p < 9.0
		if _halfway:
			var on: bool = f > (13.0 if list == "take" else 18.0)
			f = clampf(f + (3.0 if on and f < 33.0 else 1.6 if on else -1.6) * dt * 30.0, 0.0, 27.0 if list == "take" else 39.0)
	if _halfway:
		return
	if JOIN.has(l):
		var join: float = JOIN[l][1]
		# (one that had to wait for the maul catches up till he holds it up: LATE)
		var till: float = LATE[l] if _lead_t > 0.5 else join
		if p >= till:
			_to(l, p)
		else:
			var u := (p - _lead_t) / (till - _lead_t)
			var q := lead_f + (till - lead_f) * u
			if _lead_t > 0.5:
				# (and evenly: as much of the way the maul has to go in each picture as in the next)
				q = _along(l, int(join), int(till), u)
			_to(lead if q < join else l, q)
	else:
		_to(lead, p)


func _along(l: String, join: int, till: int, u: float) -> float:
	var ways := [0.0]
	for i in range(int(lead_f) + 1, till + 1):
		var a: Array = at[lead if i - 1 < join else l][i - 1]
		var b: Array = at[lead if i < join else l][i]
		ways.append(float(ways.back()) + _far(a, b) + 1.0)
	var i := 0
	while i < ways.size() - 1 and float(ways[i + 1]) <= u * float(ways.back()) + 6.0:
		i += 1
	return float(int(lead_f) + i)


func _walk(dt: float, began: bool) -> void:
	if began and list != "walk":
		if dragged():
			_to("walk", TAKE_FROM)
		elif list == "set" and f >= 23.0:
			# (it stands before him, his weight on it: brought in beside him first, as it is drawn)
			f = maxf(f, 35.0)
		else:
			_to("take", float(_nearest("take", 0, 27)[0]))
	if list == "set":
		f += dt * 45.0
		if f >= 37.5:
			_to("take")
	elif list == "take":
		f += dt * 30.0
		if f >= 28.0:
			_to("walk", TAKE_FROM + f / 2.0)
	else:
		f += dt * 15.0
	if list == "walk":
		f = fmod(f, 12.0)


func _idle(m, dt: float, began: bool) -> void:
	if began:
		stood = 0.0
	stood += dt
	match list:
		"idle":
			f = fmod(f + dt * 8.0, 12.0)
		"set":
			f += dt * 30.0 * rate
			if f >= 40.0:
				_to("idle")
		"hold":
			f = fmod(f + dt * 8.0, 12.0)
			# (his blow did not come: he sets it up after all)
			if stood > 0.6 and (_left(m) <= 0.0 or _left(m) > 40.0 / 30.0):
				rate = 1.0
				_to("set", 5.0)
		"swing", "lockdown", "attack", "summon":
			# (a blow of his gone on with to its end)
			f += dt * 30.0
			if f >= float(at[list].size()):
				_to("idle")
		_:
			var long := 40.0 / 30.0
			var left := _left(m)
			if dragged():
				if left < long / HURRY:
					_to("hold")
				else:
					rate = clampf(long / left, 1.0, HURRY)
					_to("set")
			else:
				rate = HURRY if left < long else 1.0
				# (hardly taken along yet: it is stood where it was, his last pictures of it only)
				_to("set", float(_nearest("set", 0, 39)[0]))


## What is heard of it, by the picture shown: it strikes the flags behind him; iron along stone, and a knock as it stands.
var _told := ""


func _heard(m) -> void:
	var now := ""
	if list == "take" and f >= TAKE_DOWN:
		now = "down"
	elif list == "set" and f >= SET_STANDS:
		now = "stands"
	elif list == "set" and f >= 11.0:
		now = "hauled"
	elif list == "set":
		now = "slides"
	if now == _told:
		return
	_told = now
	var hero = m.mgr.hero if m.mgr != null else null
	if now == "" or hero == null or m.mgr.sfx == null or not m.is_visible_in_tree() or hero.world.distance_to(m.world) > 11.0:
		return
	var sfx = m.mgr.sfx
	match now:
		"down":
			sfx.play("slam", -13.0)
			sfx.play("atkStone", -5.0)
			hero.kick(1.6)
		"slides", "hauled":
			sfx.play("atkSteel", -14.0)
		"stands":
			sfx.play("atkStone", -7.0)
			sfx.play("f3_chains", -16.0)


func _watched(m) -> void:
	var now := _now()
	if not _seen_at.is_empty():
		seen["n"] += 1
		var d := _far(now, _seen_at[1])
		var way := "%s>%s" % [_seen_at[0], list]
		var fast: bool = (list == "swing" and f >= 18.0 and f < 23.0) or (list == "lockdown" and f >= 30.0 and f < 38.0)
		if _seen_at[0] != list:
			seen["went"][way] = maxf(float(seen["went"].get(way, 0.0)), d)
		if not fast:
			seen["most"] = maxf(seen["most"], d)
			if d > HEAD:
				seen["jumps"].append("%s %d>%d %.0f" % [way, _seen_at[2], int(f), d])
	_seen_at = [list, now, int(f)]
