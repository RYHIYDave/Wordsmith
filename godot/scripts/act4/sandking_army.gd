## THE KING OF THE OPEN DUNES WITH HIS ARMY. On since the owner's yes (2 Jan 2027: “Yes, put him in (Recommended)”). Without KING_ARMY sandking.gd fights as
## it did and nothing of this is read. All he does there he does here, none of it smaller; this is what is new, and the order of it.
## THE IDEA: UNDER EVERY OLD HELMET IN THAT SAND SITS A SMALL SCORPION, AND HE IS THEIR KING. Five parts, by his life (STOPS: at each he is held
## till what comes there has come):
##   1 THE CALL      he claps: the helmets lift, a rabble from every side. He claps again: they fall into ranks (king_host.gd). HE IS THEIR
##                   DRUM: they march to the beat of his claw. Struck hard while he beats it (BREAKS of his life), he falls out of the beat
##                   and all of them wander blind. Left to beat it to its end, he roars and they throw.
##   2 THE STILL FIELD  he dives and holds still among old heaps, each with a banner (king_heap.gd): the one whose banner blows against the
##                   wind is him. Struck, he is thrown out and over on his back, his belly open, for BELLY as much. A wrong one struck, or too
##                   long: he comes up under the hero, marked first as ever. Three times in the fight, each with more false ones (FALSE).
##   3 THE RANKS again, the clap and the drum among his own moves; the still field again.
##   4 THE FORT      his people climb on his back (SEATS of them). They ward him: with a full back a third of the harm goes through. Each
##                   heavy blow knocks some off; he throws them himself, by handfuls. The still field once more.
##   5 ALONE         they flee; he is quicker in all he does (FURY), and does not wait.
## HIS PICTURES: assets/kingarmy/ (tools/kingarmy_bake.ts): three moves more, clap, drum, over; the rest are his own, read where they lie.
extends "res://scripts/act4/sandking.gd"

static var KING_ARMY := true

const Host := preload("res://scripts/act4/king_host.gd")
const Heap := preload("res://scripts/act4/king_heap.gd")
const People := preload("res://scripts/act4/king_people.gd")
const ADIR := "res://assets/kingarmy/"
const STOPS := [0.78, 0.55, 0.5, 0.34, 0.2]
const WHAT := ["field", "field", "fort", "field", "alone"]
const FALSE := [3, 5, 7]
const LOOKS := [9.0, 8.0, 7.0]
## (each time he beats it to its end, less is needed to put him out of the next)
const BREAKS := 0.03
const BEATS := 11
## (he holds the beat at least so long, however hard he is struck: the ranks are seen to march and lower their spears)
const HOLDS := 5
const DAZED := 5.5
const BELLY := 1.6
const BELLY_LOOPS := 4
const SEATS := 10
const GUARDED := 0.4
const IN_ORDER := 6
const LONG := 26.0
const PRICED := 16.0
const PRICE := 0.007
const OPEN := 1.25
const WARDED := 0.4
const KNOCK := 0.012
const FURY := 1.2
const VOLLEY := {"n": 4, "r": 1.0, "dmg": 1.7, "lead": 1.05}
const NEW := ["clap", "drum", "over", "volley"]

static var _K := {}
static var _seats := PackedInt32Array()
static var _acts2: Array = []

var host = null
var riders: Array = []   # [helm, seat]
var back: Node2D
var heaps: Array = []
var _was_life := -1.0
var _lost := 0.0
## (for the checks)
var tally := {"fields": 0, "right": 0, "wrong": 0, "late": 0, "drums": 0, "broken": 0, "volleys": 0, "knocked": 0, "parts": {}}


static func king() -> Dictionary:
	if _K.is_empty():
		_K = JSON.parse_string(FileAccess.get_file_as_string(ADIR + "king.json"))
		var b := FileAccess.get_file_as_bytes(ADIR + "seats.bin")
		_seats.resize(b.size() / 2)
		for i in _seats.size():
			_seats[i] = b.decode_s16(i * 2)
	return _K


func acts() -> Array:
	if _acts2.is_empty():
		var K := king()
		_acts2 = super.acts().duplicate(true)
		var n := {}
		for l in K["lists"]:
			n[l["name"]] = float(l["n"]) / 30.0
		var one := func(id: String, clip: String, hit: float) -> void:
			_acts2.append({"id": "sandking:" + id, "clip": clip, "long": n[clip], "hit": hit / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.0, "near": 0.0, "far": 99.0, "forced": id == "over"})
		one.call("clap", "clap", K["clap"]["hit"])
		one.call("drum", "drum", K["drum"]["hit"])
		one.call("over", "over", K["over"]["out"])
		one.call("volley", "clap", K["clap"]["hit"])
	return _acts2


func spawned(m) -> void:
	super.spawned(m)
	m.tree_exiting.connect(_left)
	a1["ph"] = 2
	a1["stop"] = 0
	a1["part"] = 0
	a1["field_n"] = 0
	a1["claps"] = 0
	a1["drum_cd"] = 0.0
	a1["clap_cd"] = 0.0
	a1["open_t"] = 0.0
	a1["mount_t"] = 0.0
	a1["volley_cd"] = 6.0


## (he is taken off the floor: the hero has fallen, or left: his people and his heaps go with him)
func _left() -> void:
	for h in heaps:
		if is_instance_valid(h):
			h.mgr.take_off(h)
	heaps.clear()
	if host != null:
		host.end()


func part() -> int:
	return int(a1.get("part", 0))


## He is held at each of his STOPS till what comes there has begun.
## WHAT MUST HAVE HAPPENED before a part gives way to the next, however hard he is struck: the drum beaten, broken or not (twice before the
## second still field); a handful of his people thrown. Near the mark with that still to come, his guard closes.
func _due(s: int) -> bool:
	# (never waited for longer than LONG: his people may be too few for it)
	if float(tally["parts"].get(part(), 0.0)) > LONG:
		return true
	return [int(a1.get("drummed", 0)) >= 1, int(a1.get("drummed", 0)) >= 2, true, int(tally["volleys"]) >= 1, true][s]


func life_floor(m) -> float:
	var s := int(a1.get("stop", 0))
	# (at his drum he can always be struck out of the beat)
	return m.max_life * (float(STOPS[s]) - (0.04 if _id() == "drum" else 0.0)) if s < STOPS.size() else 0.0


## (his waits, his pace under the sand and his heaves go by thirds of his life; alone, by the last of them)
## HIS GUARD, which only what the player does opens: his people in order take the half of every blow for him (IN_ORDER of them up, not
## blind); fewer, or the ranks broken, or his sting stuck, or he lies spent: all of it goes in, and out of the beat a little more.
func harm_k(m) -> float:
	var k := _guard()
	var s := int(a1.get("stop", 0))
	if s < STOPS.size() and not _due(s) and _id() != "drum":
		k *= clampf((m.life / m.max_life - float(STOPS[s])) / 0.09, 0.12, 1.0)
	return k


func _guard() -> float:
	if _id() == "over":
		return BELLY
	if float(a1.get("open_t", 0.0)) > 0.0:
		return OPEN
	var t := float(tally["parts"].get(part(), 0.0))
	# (his people tire: a hero who cannot break the beat is not kept at it for ever, and after LONG a part ends soon)
	var tired := minf(2.0, maxf(0.0, t - LONG) / 3.0)
	if part() == 4:
		return 1.0 + minf(1.0, maxf(0.0, (t - 15.0) / 10.0)) + tired
	if part() == 3 and float(a1["mount_t"]) > 0.0:
		return WARDED
	if part() == 3 and not riders.is_empty():
		return lerpf(1.0, WARDED, clampf(float(riders.size()) / SEATS, 0.0, 1.0)) + minf(1.5, maxf(0.0, (t - 22.0) / 8.0)) + tired
	if _open_now() or host == null:
		return 1.0 + tired
	if host.alive(["run", "nip", "slot", "low", "rise", "throw"]).size() < IN_ORDER:
		return 1.0 + tired
	return minf(2.2, GUARDED + 0.45 * int(a1.get("stood", 0)) + maxf(0.0, (t - 18.0) / 12.0)) + tired


## One of his people is felled. In a part that has gone on a while (PRICED seconds) each one costs him a little of himself: a hero who fights
## from afar, whose shots his people stop, gets at him through them. Never past the stop he is held at.
func felled(m) -> void:
	if part() == 4 or float(tally["parts"].get(part(), 0.0)) < PRICED or a1.get("then") != null or m.dead:
		return
	m.life = maxf(minf(m.life, life_floor(m)), m.life - PRICE * m.max_life)


## (his sting stuck in the sand, or lying spent after the sweep)
func _open_now() -> bool:
	if act == null:
		return false
	var F := fight()
	var at := float(act["t"]) * 30.0
	return _id() == "tail" and at > float(F["tail"]["hit"]) or _id() == "sweep" and at > float(F["sweep"]["round"])


func reachable(m) -> bool:
	if a1.get("flip") != null:
		return false
	return super.reachable(m)


func shadowless(m) -> bool:
	return super.shadowless(m) or _id() == "over" and float(act["t"]) < 0.5


func _way_for(id: String) -> Vector2:
	return a1["tw"] if id in ["clap", "drum", "volley", "over"] else super._way_for(id)


func _keep_only(m, keep: Array) -> void:
	super._keep_only(m, _lists(keep) + _lists(a1.get("hold", [])))


## (what a move is called, and the list it is painted in)
static func _lists(L: Array) -> Array:
	return L.map(func(k): return ["clap", k[1]] if k[0] == "volley" else k)


func _shown(m) -> Dictionary:
	if a1.get("flip") != null and act == null and not m.dead:
		m.face = a1["flip"]
		return {"hide": true, "list": "over", "i": 0}
	if act != null and _id() in NEW and not m.dead and not m.has_meta("sandking_scene"):
		if m._sprite != null and m._sprite.material == null:
			m._sprite.material = FX.material()
		m.face = a1["nw"] if a1.has("nw") else a1["tw"]
		var clip: String = acts()[act["i"]]["clip"]
		a1["was"] = [clip, mini(int(m._anim_t * 30.0), m.art.count(0, clip) - 1)]
		return {}
	return super._shown(m)


# --- what he does next ---

func _choose(m, dist: float) -> int:
	var p := part()
	if p < 4 and host != null and a1.get("then") == null and (str(a1.get("last", "")) != "clap" or int(a1["claps"]) % 2 == 1):
		if p == 3:
			if float(a1["clap_cd"]) <= 0.0 and host.men.size() + riders.size() < 14:
				a1["claps"] = 0
				return _at("clap")
		elif float(a1["clap_cd"]) <= 0.0 and host.ranks.is_empty() and int(a1.get("formed", 0)) == 0:
			# (the first clap calls, the second sets them in ranks, those felled in between made up out of the sand)
			return _at("clap")
		if p == 3 and float(a1["volley_cd"]) <= 0.0 and riders.size() >= 2:
			return _at("volley")
		if p < 3 and float(a1["drum_cd"]) <= 0.0 and (not host.ranks.is_empty() or int(a1.get("formed", 0)) == 1) and str(a1.get("last", "")) != "clap":
			return _at("drum")
	# (his own; the burrow only from the second part on, and never while the ranks wait for the beat)
	var got := super._choose(m, dist)
	if got == _at("burrow") and (p == 0 or float(a1.get("drum_cd", 0.0)) <= 0.5 and p < 3):
		cds[_at("burrow")] = 2.0
		got = super._choose(m, dist)
	return got


func _next(m, dist: float, hero) -> void:
	var n := int(a1.get("next", -1))
	if n < 0:
		n = _choose(m, dist)
		if n >= 0 and str(acts()[n]["id"]).trim_prefix("sandking:") in NEW:
			a1["next"] = n
			a1["asked"] = 0.0
	if n >= 0 and str(acts()[n]["id"]).trim_prefix("sandking:") in NEW:
		m.art.want(acts()[n]["clip"], _side(m, a1["tw"]))
		FX.want("clamp")
		return
	super._next(m, dist, hero)


func can(m, a: Dictionary, dist: float, los: bool) -> bool:
	var id := str(a["id"]).trim_prefix("sandking:")
	if id in NEW:
		return int(a1.get("next", -1)) >= 0 and acts()[int(a1["next"])]["id"] == a["id"] and m.art.ready(a["clip"], _side(m, a1["tw"]))
	return super.can(m, a, dist, los)


func forced(m) -> int:
	if a1.get("flip") != null:
		return _at("over") if m.art.ready("over", _side(m, a1["flip"])) else -1
	return super.forced(m)


func tick(m, dt: float, dist: float, hero) -> bool:
	if host == null:
		host = Host.new(m)
		host.lay(12)
		back = Node2D.new()
		back.name = "KingBack"
		m.add_child(back)
	host.tick(dt)
	for k in ["drum_cd", "clap_cd", "volley_cd", "open_t", "mount_t"]:
		a1[k] = float(a1[k]) - dt
	tally["parts"][part()] = float(tally["parts"].get(part(), 0.0)) + dt
	_struck_off(m)
	_stops(m)
	if a1.get("flip") != null and act == null:
		m._cd = 0.0
		m.art.want("over", _side(m, a1["flip"]))
		_turned(hero.world - m.world)
		return false
	# (what he will want when he is dug out, taken in while he hides)
	var out := super.tick(m, dt, dist, hero)
	if part() == 3 and riders.size() < SEATS and a1.get("under") == null and a1.get("then") == null and not _id() in ["burrow", "comeup", "over"]:
		a1["climb_t"] = float(a1.get("climb_t", 0.0)) - dt
		if float(a1["climb_t"]) <= 0.0:
			var all: bool = float(a1["mount_t"]) > 0.0
			a1["climb_t"] = 0.3 if all else 1.2
			host.climb(mini(SEATS if all else 3, SEATS - riders.size()))
	if riders.size() >= SEATS:
		a1["mount_t"] = 0.0
	return out


# --- his five parts ---

## Come to one of his STOPS: what is there begins as soon as he has done what he is doing.
func _stops(m) -> void:
	var s := int(a1["stop"])
	if s >= STOPS.size() or a1.get("then") != null or m.life > m.max_life * (float(STOPS[s]) + 0.002) or not _due(s):
		return
	if a1.get("under") != null or a1.get("rise") != null or a1.get("flip") != null:
		return
	a1["then"] = WHAT[s]
	a1["next"] = -1
	# (thrown down on his back, or beating his drum, he is let finish: else he is hurt there and then, plain to see)
	if _id() == "drum":
		act["t"] = maxf(float(act["t"]), float(king()["drum"]["loop"][1]) / 30.0)
		a1["beats"] = 0
	a1["hurt"] = 1


func _begin_then(m) -> void:
	a1["formed"] = 0
	var w := str(a1["then"])
	a1["then"] = null
	a1["stop"] = int(a1["stop"]) + 1
	match w:
		"field":
			a1["dive"] = "field"
			a1["part"] = maxi(part(), 1)
			host.scatter()
		"fort":
			a1["part"] = 3
			a1["dive"] = null
			host.call_up(16)
			for x in host.alive(["slot", "low"]):
				x.h2.do("run")
			host.ranks.clear()
			a1["clap_cd"] = 14.0
			a1["volley_cd"] = 7.5
			a1["climb_t"] = 0.0
			host.climb(SEATS)
		"alone":
			a1["part"] = 4
			_shed(m, riders.size(), false)
			host.flee()


func _go_under(m, ph: int) -> void:
	super._go_under(m, ph)
	if a1.get("dive") != "field":
		return
	a1["dive"] = null
	_begin_field(m)


## HE HOLDS STILL: the heaps come up all over the bowl, one of them over him.
func _begin_field(m) -> void:
	var u: Dictionary = a1["under"]
	var n := mini(int(a1["field_n"]), 2)
	a1["field_n"] = int(a1["field_n"]) + 1
	tally["fields"] += 1
	host.be_still()
	_shed(m, riders.size(), false, true)
	u["mode"] = "field"
	u["mt"] = 0.0
	var had: Array = []
	var kinds: Array = range(Heap.data()["heaps"].size())
	kinds.shuffle()
	for i in int(FALSE[n]) + 1:
		had.append(host.spot(1.5, 7.8, 2.8, had, 3.9 if n < 2 else 3.3))
	# (never the one nearest the hero)
	had.sort_custom(func(a, b): return a.distance_to(m.mgr.hero.world) < b.distance_to(m.mgr.hero.world))
	var mine := randi_range(1, had.size() - 1)
	a1["mine"] = [had[mine].x, had[mine].y]
	a1["late"] = float(LOOKS[n])
	for i in had.size():
		heaps.append(Heap.make(m, had[i], kinds[i % kinds.size()], i == mine))
	_heard(m, [["ledge_crumble", 0.7], ["breeze", 0.9]])


func _field_over(but = null) -> void:
	for h in heaps:
		if is_instance_valid(h) and h != but:
			h.h2.sink()
			h.get_tree().create_timer(0.6).timeout.connect(_take_heap.bind(h))
	heaps.clear()


func _take_heap(h) -> void:
	if is_instance_valid(h):
		h.mgr.take_off(h)


## One of them struck: him, or not.
func heap_struck(m, h) -> void:
	if a1.get("under") == null or str(a1["under"]["mode"]) != "field":
		return
	h.get_tree().create_timer(0.6).timeout.connect(_take_heap.bind(h))
	var hero = m.mgr.hero
	if h.h2.his:
		tally["right"] += 1
		_field_over(h)
		var at := Vector2(a1["mine"][0], a1["mine"][1])
		a1["under"] = null
		a1["up_at"] = -1.0
		if a1.get("ripple") != null and is_instance_valid(a1["ripple"]):
			a1["ripple"].queue_free()
		a1["ripple"] = null
		a1["flip"] = two(hero.world - at)
		m.world = at
		m.face = a1["flip"]
		m._cd = 0.0
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(0.1)
		hero.kick(5.0)
		_low(m, "slab_quake", -1.0, 0.8)
	else:
		tally["wrong"] += 1
		_field_over(h)
		_up_under(m)


## Nothing found: he comes for the hero, the ground marked as ever.
func _up_under(m) -> void:
	var u: Dictionary = a1["under"]
	u["x"] = a1["mine"][0]
	u["y"] = a1["mine"][1]
	u["feints"] = 0
	_mode(u, "home")
	_heard(m, [["surge_foe", 0.9], ["bug_aggro", 0.7]])


func _under(m, dt: float, hero, ph: int) -> void:
	var u: Dictionary = a1["under"]
	if str(u["mode"]) != "field":
		super._under(m, dt, hero, ph)
		return
	u["t"] = float(u["t"]) + dt
	u["mt"] = float(u["mt"]) + dt
	var at := Vector2(a1["mine"][0], a1["mine"][1])
	# (he goes there under the sand, and is still)
	var now := Vector2(u["x"], u["y"]).lerp(at, minf(1.0, dt * 6.0))
	u["x"] = now.x
	u["y"] = now.y
	m.world = now
	if a1.get("ripple") != null and is_instance_valid(a1["ripple"]):
		a1["ripple"].modulate.a = move_toward(a1["ripple"].modulate.a, 0.0, dt * 4.0)
	a1["hold"] = [["over", _side(m, Vector2(1, 0))], ["over", _side(m, Vector2(0, 1))]]
	var side := _side(m, two(hero.world - at))
	m.art.want("over", side)
	_keep_only(m, [["over", side]])
	a1["hold"] = [["over", side]]
	for q in ["up", "clamp", "ripple0", "ripple1", "ripple2", "ripple3"]:
		FX.want(q)
	# (every other second the wind is heard; nothing else)
	if fmod(float(u["mt"]), 2.2) < dt:
		sound(m, "breeze", 0.5)
	if float(u["mt"]) > float(a1["late"]) or not hero.alive:
		tally["late"] += 1
		_field_over()
		_up_under(m)
		a1["hold"] = []


# --- his moves ---

static func _low(m, name: String, db: float, pitch: float) -> void:
	var sfx = m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


func start(m, a: Dictionary, hero) -> void:
	var id := str(a["id"]).trim_prefix("sandking:")
	if not id in NEW:
		super.start(m, a, hero)
		if part() == 4 and id in ["thrust", "snap", "tail"]:
			# (quicker, and its mark with it: the ground fills as fast as the blow comes)
			act["rate"] = FURY
			for p in m.mgr.perils.list:
				if p.get("act") != null and is_same(p["act"], act):
					p["lead"] = float(p["lead"]) / FURY
					p["dur"] = float(p["dur"]) / FURY
		return
	a1["next"] = -1
	a1["last"] = id
	a1["over"] = 0.0
	a1["nw"] = a1["flip"] if id == "over" else a1["tw"]
	m.face = a1["nw"]
	match id:
		"clap":
			_low(m, "crank_turn", -3.0, 0.8)
			_heard(m, [["bug_aggro", 0.6]])
		"volley":
			_heard(m, [["crank_turn", 0.8], ["bug_aggro", 0.9]])
			_throw_riders(m, hero, float(a["hit"]))
		"drum":
			tally["drums"] += 1
			a1["formed"] = 0
			a1["beats"] = BEATS
			a1["drum_life"] = m.life
			a1["broke"] = 0
			FX.want("clamp")
		"over":
			a1["flip"] = null
			a1["hold"] = []
			a1["loops"] = BELLY_LOOPS
			# (the wall of sand behind him only: before him it would hide that he is over)
			var hole := _place(m, -14.0 / U, 0.0)
			var up := _screen(m, hole)
			FX.burst(m.get_parent(), "up", Vector2(up.x, up.y), 0, minf(Iso.to_screen(hole.x, hole.y).y, m.position.y - 2.0) - up.y)
			_heard(m, [["explode", 0.9], ["bug_hurt", 1.0], ["surge_wave", 0.9]])


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var id := str(a["id"]).trim_prefix("sandking:")
	var K := king()
	match id:
		"clap":
			if crossed(t0, t1, float(a["hit"])):
				_low(m, "slam", 1.0, 0.75)
				_low(m, "golem_hammer", 0.0, 1.2)
				hero.kick(4.0)
				_puff(m, "clamp", _place(m, 196.0 / U, 0.0), 0.8, 0, 6.0)
				a1["claps"] = int(a1["claps"]) + 1
				if int(a1["claps"]) % 2 == 1:
					host.call_up([15, 20, 24, 18, 0][part()])
					a1["clap_cd"] = [4.6, 3.0, 3.0, 11.0, 0.0][part()]
				else:
					host.form()
					a1["formed"] = 1
					a1["clap_cd"] = 9.0
					a1["drum_cd"] = 0.7
		"volley":
			if crossed(t0, t1, float(a["hit"])):
				_heard(m, [["whirl", 1.0], ["gust", 0.8]])
				hero.kick(3.0)
		"drum":
			var L: Array = K["drum"]["loop"]
			if crossed(t0, t1, float(a["hit"])):
				_low(m, "slab_quake", 0.0, 0.7)
				_low(m, "golem_hammer", -2.0, 0.6)
				hero.kick(1.6)
				_puff(m, "clamp", _place(m, float(K["drum"]["at"]) / U, 92.0 / U), 0.7, 0, 4.0)
				host.on_beat()
				for i in 3:
					sound(m, "step_earth", 0.5)
			if a1.get("then") == null and int(a1["broke"]) == 0 and int(a1["beats"]) <= BEATS - HOLDS and float(a1["drum_life"]) - m.life >= BREAKS / (1.0 + 1.2 * int(a1.get("stood", 0))) * m.max_life:
				# OUT OF THE BEAT, and all of them with him
				a1["broke"] = 1
				a1["beats"] = 0
				a1["hurt"] = 1
				tally["broken"] += 1
				host.break_ranks(DAZED)
				a1["open_t"] = DAZED
				_heard(m, [["bug_hurt", 1.0], ["chain_snap", 0.9]])
				act["t"] = maxf(float(act["t"]), float(L[1]) / 30.0)
				return
			if t1 >= float(L[1]) / 30.0 and int(a1["beats"]) > 1:
				a1["beats"] = int(a1["beats"]) - 1
				act["t"] = float(L[0]) / 30.0 + (t1 - float(L[1]) / 30.0)
			elif crossed(t0, t1, float(L[1]) / 30.0 + 0.05) and int(a1["broke"]) == 0 and a1.get("then") == null:
				# HE ROARS
				_heard(m, [["boss_roar", 1.0], ["bug_aggro", 1.0]])
				hero.kick(3.0)
				host.throw_all()
		"over":
			var O: Dictionary = K["over"]
			if crossed(t0, t1, float(O["down"]) / 30.0):
				_heard(m, [["slam", 1.0], ["slab_quake", 0.8], ["stone_hurt", 0.7]])
				hero.kick(6.0)
				for k in [-1.0, 1.0]:
					_puff(m, "clamp", _place(m, 0.6, k * 2.4), 1.1)
			if t1 >= float(O["loop"][1]) / 30.0 and int(a1.get("loops", 0)) > 1 and a1.get("then") == null:
				a1["loops"] = int(a1["loops"]) - 1
				act["t"] = float(O["loop"][0]) / 30.0 + (t1 - float(O["loop"][1]) / 30.0)
				sound(m, "bug_hurt", 0.45)
			if crossed(t0, t1, (float(O["loop"][1]) + 18.0) / 30.0):
				_heard(m, [["slam", 0.8], ["ledge_crumble", 0.6]])
				hero.kick(3.0)
		_:
			super.acting(m, a, t0, t1, dt, hero)


func end(m, a: Dictionary, hero) -> void:
	var id := str(a["id"]).trim_prefix("sandking:")
	if id in NEW:
		var ph := phase_of(m)
		a1["fx"] = m.face.x
		a1["fy"] = m.face.y
		a1["fl"] = "idle"
		m._cd = float(WAIT[ph]) * 0.8
		match id:
			"drum":
				a1["drummed"] = int(a1.get("drummed", 0)) + 1
				a1["stood"] = 0 if int(a1["broke"]) == 1 else int(a1.get("stood", 0)) + 1
				a1["drum_cd"] = 9.0 if int(a1["broke"]) == 1 else 6.5
				if int(a1["broke"]) == 1:
					a1["clap_cd"] = DAZED + 1.0
					a1["claps"] = 1
			"volley":
				a1["volley_cd"] = 6.0
			"over":
				cds[_at("burrow")] = 9.0
				if host.alive(["lie"]).size() > 0 and part() < 4:
					host.call_up(host.alive().size())
				a1["claps"] = 1
				a1["clap_cd"] = 1.5
		return
	if id == "hurt":
		if a1.get("then") != null:
			_begin_then(m)
			if a1.get("dive") != "field" and part() == 3:
				a1["again"] = 0
				m._cd = 0.2
				cds[_at("burrow")] = 16.0
				# (he claps, and all of them come up on him at once: till they sit there none is knocked off)
				a1["claps"] = 0
				a1["last"] = ""
				a1["next"] = _at("clap")
				a1["mount_t"] = 6.0
				return
			super.end(m, a, hero)
			a1["again"] = 0
			a1["bowl"] = 1 if part() == 4 else 0
		else:
			a1["next"] = -1
			m._cd = 1.1
		return
	super.end(m, a, hero)
	if id == "comeup":
		a1["again"] = 0 if part() < 4 else int(a1["again"])
		if part() < 4 and host.alive(["lie"]).size() > 0:
			host.call_up(host.alive().size())
			a1["claps"] = 1
			a1["clap_cd"] = 1.0
	if part() == 4:
		m._cd *= 0.5


func broken(m, a: Dictionary, hero) -> void:
	super.broken(m, a, hero)


# --- his back ---

## One more of them up; false: no seat left, or it is not that part of the fight.
func seat_one(helm: int) -> bool:
	if riders.size() >= SEATS or part() != 3 or a1.get("under") != null:
		return false
	var free: Array = range(SEATS).filter(func(s): return not riders.any(func(r): return r[1] == s))
	riders.append([helm, free[0], 0.0])
	_draw_back()
	return true


func _draw_back() -> void:
	if back == null:
		return
	while back.get_child_count() < riders.size():
		var s := Sprite2D.new()
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = People.material()
		back.add_child(s)


## `n` of them off his back: thrown, each in an arc, down on the sand, where it sits up dazed (`quiet`: into the sand with him).
func _shed(m, n: int, _hard := true, quiet := false) -> void:
	for i in n:
		if riders.is_empty():
			return
		var r: Array = riders.pop_back()
		if quiet or host.men.size() >= Host.MOST:
			continue
		var a := randf() * TAU
		var x = People.make(m.mgr, host, m.world, r[0], "fly")
		x.h2.from = m.world
		x.h2.to = m.world
		for k in 12:
			var p: Vector2 = m.world + Vector2.from_angle(a + k * 0.7) * randf_range(3.2, 5.0)
			if m.mgr.clear(p.x, p.y, 0.4):
				x.h2.to = p
				break
		x.h2.wait = randf_range(0.6, 0.85)
		host.men.append(x)


## Struck hard: some come off.
func _struck_off(m) -> void:
	if _was_life < 0.0:
		_was_life = m.life
	var got: float = _was_life - m.life
	_was_life = m.life
	if got <= 0.0 or riders.is_empty() or part() != 3 or float(a1["mount_t"]) > 0.0:
		return
	_lost += got / m.max_life
	var n := int(_lost / KNOCK)
	if n > 0:
		_lost -= n * KNOCK
		n = mini(n, 2)
		tally["knocked"] += mini(n, riders.size())
		_shed(m, n)
		sound(m, "chain_snap", 0.5)


## A HANDFUL OF HIS OWN PEOPLE thrown: each where it will come down, marked.
func _throw_riders(m, hero, hit: float) -> void:
	tally["volleys"] += 1
	var going: Vector2 = preload("res://scripts/dunefolk/folk.gd").going(hero)
	for i in mini(int(VOLLEY["n"]), riders.size()):
		var at: Vector2 = hero.world + going * 0.6 * i + (Vector2.ZERO if i == 0 else Vector2.from_angle(i * 2.3 + randf()) * (1.0 + 0.5 * i))
		if not m.mgr.clear(at.x, at.y, 0.3):
			at = hero.world
		var late: float = hit + float(VOLLEY["lead"]) + i * 0.16
		peril(m, "sandking:disc", at, {"r": VOLLEY["r"], "lead": late, "dur": late})
		var r: Array = riders.pop_back()
		var S := Lob.new()
		S.king = m
		S.at = at
		S.wait = hit + i * 0.16
		S.long = late
		S.helm = r[0]
		S.dmg = m._roll() * 0.0 + randf_range(People.BLOW[0], People.BLOW[1]) * float(VOLLEY["dmg"])
		m.get_parent().add_child(S)


## (thrown by him, till it lands: then it is one of them)
class Lob extends Node:
	var king
	var at := Vector2.ZERO
	var wait := 0.0
	var long := 1.0
	var t := 0.0
	var helm := 0
	var dmg := 0.0
	var x = null

	func _process(dt: float) -> void:
		t += dt
		if not is_instance_valid(king) or king.dead:
			queue_free()
			return
		if x == null and t >= wait:
			x = People.make(king.mgr, king.h2.host, king.world, helm, "fly")
			x.h2.from = king.world + king.face * 2.6
			x.h2.to = at
			x.h2.wait = maxf(0.2, long - wait)
			king.h2.host.men.append(x)
		if t >= long:
			var h = king.mgr.hero
			if king.h2.open_to(h) and h.world.distance_to(at) <= float(VOLLEY["r"]) + 0.1:
				king.harm_hero(h, dmg)
				h.kick(3.5)
			queue_free()


## Each on its seat, as he moves: where the seat is this frame, from this side (seats.bin).
func shown(m) -> Dictionary:
	var own := super.shown(m)
	if back != null:
		var list: String = own.get("list", m._list)
		var i := int(own["i"]) if own.has("i") else int(m._anim_t * 30.0)
		var s := _side(m, m.face)
		var key := "%s:%d" % [list, s]
		var K := king()
		var on: bool = not own.has("hide") and not m.dead and K["where"].has(key)
		back.visible = on
		if on:
			var n: int = m.art.count(s, list)
			i = i % n if list in ["idle", "walk"] else clampi(i, 0, n - 1)
			var o: int = int(K["where"][key]) + i * int(K["seats"]) * 2
			for q in back.get_child_count():
				var c: Sprite2D = back.get_child(q)
				c.visible = q < riders.size()
				if not c.visible:
					continue
				var seat: int = riders[q][1]
				var x := _seats[o + seat * 2]
				if x == 32767:
					c.visible = false
					continue
				# (a fort: shields down his flanks, spears up from the ridge of his back, one here and there shaking a claw)
				var how := "wall" if seat in [2, 3, 6, 7] else ("ride" if seat == 8 else "smarch")
				var j: int = (int(host.t * 30.0) + seat * 5) % 16 if how == "ride" else (int(host.t * 30.0 + seat * 7) % 24 if how == "wall" else 14 + int(host.t * 6.0 + seat) % 3)
				var f: Dictionary = People.arts()[riders[q][0]].frame(m.face.x, m.face.y, how, j)
				c.texture = f["tex"]
				c.offset = f["offset"]
				c.scale = Vector2.ONE * float(f["scale"])
				c.position = m._sprite.position + Vector2(x, _seats[o + seat * 2 + 1] - (14 if how == "smarch" else 5))
			# (the far ones first)
			var L: Array = back.get_children()
			L.sort_custom(func(a, b): return a.position.y < b.position.y)
			for q in L.size():
				L[q].z_index = 0
	return own


func died(m) -> void:
	_field_over()
	_shed(m, riders.size(), false)
	if host != null:
		host.flee()
	a1["flip"] = null
	super.died(m)
