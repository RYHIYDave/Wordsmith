## THE ASSASSIN'S OWN UNIQUES (heroes/new_uniques.gd: what each is and says): five daggers, an amulet, a mask, boots. Made by his kit (assassin.gd `own_u`); it
## does nothing while none of them is worn. Every number of theirs stands in N.
##   PATIENCE      he stands still a second: nobody sees him (unseen.gd), while he stands and two seconds on his feet; the stab out of it is five times as
##                 hard and leaves all its marks. The stab stays ready till he makes it.
##   EMPTY CLOAK   Deathblow leaves his cloak where he stood, once in a while. An enemy near it makes its step with him standing where the cloak
##                 stands (`of`, as unseen.gd does it), so it walks there and strikes there; what would have hit him there hits the cloak.
##   SLOW KNIFE    his marks last and bleed (`_bleeds`).
##   NINE SHEATHS  his Deathblows, and his kills with Deathblow, are his knives (`loaded`); heroes/big/assassin.gd asks here whether and how many.
##   SHEARS        the last stab pays every mark within reach, as Deathblow pays one's (`shears`).
##   HELD BREATH   his stab after a pause is all four of them, each a little harder.
##   JADE MASK     an enemy with so many marks that stands further off looks about for him (`blind`).
##   INKFOOT       the way of his roll stays dark a while, and marks who stands in it (`strips`).
## What of it is seen: heroes/assassin_own_look.gd.
extends RefCounted

const N := {"still": 1.0, "walks": 2.0, "first": 5.0, "first_marks": 8,
	"cloak": 3.0, "cloak_wait": 6.0, "cloak_far": 8.0, "cloak_marks": 3, "cloak_r": 0.5, "fooled": 0.8,
	"last": 12.0, "bleed": 0.1, "every": 0.5,
	"sheaths": 9, "a_kill": 2, "knife": 1.2,
	"shears_r": 3.0, "shears": 0.8,
	"pause": 1.0, "four": 1.3,
	"mask_marks": 3, "mask_far": 1.0,
	"ink": 5.0, "ink_wide": 1.5, "ink_every": 1.0}

var k   # assassin.gd
var h   # hero.gd
## PATIENCE: how long he has stood; how long he may still walk unseen (-1: he is not hidden); whether his stab is ready
var stood := 0.0
var walks := -1.0
var ready_ := false
## EMPTY CLOAK: {at, t, side}; {} none stands; and how long till Deathblow leaves another
var cloak := {}
var cloak_wait := 0.0
## (the one whose step is being made with him at the cloak, or null)
var fooled = null
## NINE SHEATHS
var loaded := 0
var thrown := 0
## SLOW KNIFE: till it bleeds again
var _drip := 0.0
## HELD BREATH: how long since his last attack
var calm := 0.0
## INKFOOT: {a, b, t, on: {id: how long one has stood in it}}
var strips: Array = []
var _rolling = null
## (for the checks)
var count := {"hid": 0, "first": 0, "fooled": 0, "bled": 0.0, "sheared": 0, "four": 0, "inked": 0}


func _init(kit) -> void:
	k = kit
	h = kit.h


func wears(id: String) -> bool:
	return h.uniques != null and not h.uniques.worn.is_empty() and h.uniques.wears(id)


func step(dt: float) -> void:
	if h.uniques == null or h.uniques.worn.is_empty() and cloak.is_empty() and strips.is_empty() and loaded == 0:
		return
	calm = 0.0 if not k.attack.is_empty() or not k.move.is_empty() or k.holding() else calm + dt
	_patience(dt)
	cloak_wait = maxf(0.0, cloak_wait - dt)
	if not cloak.is_empty():
		cloak["t"] = float(cloak["t"]) - dt
		_shot_at()
		if float(cloak["t"]) <= 0.0:
			cloak = {}
	if loaded > 0 and not wears("assheaths"):
		loaded = 0
	if wears("asslow"):
		_bleeds(dt)
	_ink(dt)


# --- PATIENCE ---

func _patience(dt: float) -> void:
	if not wears("aspatience"):
		stood = 0.0
		ready_ = false
		_seen_again()
		return
	var still: bool = h.alive and k.walked_way == Vector2.ZERO and k.attack.is_empty() and k.move.is_empty() and not k.holding() and not (h.roll != null and h.roll.busy())
	stood = stood + dt if still else 0.0
	if stood >= float(N["still"]) and not h.in_town:
		if walks < 0.0:
			count["hid"] += 1
			k._vanish_for(0.5)
		ready_ = true
		walks = float(N["walks"])
	elif walks >= 0.0:
		walks -= dt
		if walks < 0.0:
			_seen_again()
	if walks >= 0.0 and h.unseen != null:
		# (kept up: as long again, where they last saw him as it was)
		if h.unseen.t < 0.5:
			h.unseen.t += 0.5
			h.unseen.whole += 0.5


func _seen_again() -> void:
	if walks != -1.0 and h.unseen != null:
		h.unseen.t = minf(h.unseen.t, 0.05)
	walks = -1.0


## How much harder this stab is, and how many marks it leaves ([times, marks]); it is made.
func first_stab() -> Array:
	if not ready_ or not wears("aspatience"):
		return [1.0, 0]
	ready_ = false
	stood = 0.0
	_seen_again()
	count["first"] += 1
	return [float(N["first"]), int(N["first_marks"])]


# --- EMPTY CLOAK, and JADE MASK: whom he fools, and how (monsters.gd _process) ---

func leaves(at: Vector2) -> void:
	if wears("ascloak") and cloak_wait <= 0.0:
		cloak = {"at": at, "t": float(N["cloak"]) * k.long_k(1), "side": h._side}
		cloak_wait = float(N["cloak_wait"])


func _at_cloak(m) -> bool:
	return not cloak.is_empty() and not m.boss and not m.dead and m.state != "sleep" and m.world.distance_to(cloak["at"]) <= float(N["cloak_far"]) + m.r


## How much more he does to one that strikes at his cloak.
func more_to(m) -> float:
	return 1.0 + float(N["fooled"]) if _at_cloak(m) else 1.0


func blind(m) -> bool:
	return not m.boss and k.marks_on(m) >= int(N["mask_marks"]) and wears("asmask") and m.world.distance_to(h.world) - m.r > float(N["mask_far"])


func takes(m) -> bool:
	return h.alive and (_at_cloak(m) or blind(m))


func of(m, dt: float) -> void:
	if _at_cloak(m):
		count["fooled"] += 1
		var real: Vector2 = h.world
		h.world = cloak["at"]
		fooled = m
		m.step(dt, h)
		fooled = null
		# (whatever moved him in that step moves him where he is)
		var moved: Vector2 = h.world - (cloak["at"] as Vector2) if not cloak.is_empty() else Vector2.ZERO
		h.world = real + moved if h._clear(real.x + moved.x, real.y + moved.y) else real
		return
	# (JADE MASK: as with one who cannot see him: what it has begun it ends, else it looks about)
	if h.unseen == null:
		h.unseen = k.Unseen.new(h)
	var held: bool = m.frozen_t > 0.0 or m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty()
	var busy: bool = m.state != "chase" or m.h2 != null and m.h2.get("act") != null
	m.lost_him = not busy and not held
	m.step(dt, h)
	m.lost_him = false


## (hero.gd hurt_by) A blow of the one that strikes at the cloak: true, it is the cloak's.
func takes_blow(src) -> bool:
	if fooled == null:
		return false
	_cut_cloth(src if src != null and is_instance_valid(src) else fooled)
	return true


func _cut_cloth(m) -> void:
	if cloak.is_empty() or m == null or not is_instance_valid(m) or m.boss or m.dead:
		return
	cloak["hit"] = k._clock
	k.mark(m, int(N["cloak_marks"]))
	k.snd("as_knife_in", "", linear_to_db(0.7))


## (an arrow that comes to the cloak is the cloak's too)
func _shot_at() -> void:
	if h.monsters == null:
		return
	for a in h.monsters._arrows:
		if not a["hit"] and (a["pos"] as Vector2).distance_to(cloak["at"]) <= float(N["cloak_r"]) + float(a["r"]):
			a["hit"] = true
			a["left"] = 0.0
			_cut_cloth(a.get("src"))


# --- SLOW KNIFE ---

func _bleeds(dt: float) -> void:
	_drip -= dt
	if _drip > 0.0:
		return
	_drip = float(N["every"])
	var one: float = k.of_attack(float(N["bleed"])) * float(N["every"])
	for id in k.marks.keys():
		var e: Dictionary = k.marks.get(id, {})
		if e.is_empty() or not is_instance_valid(e["m"]) or e["m"].dead or k.is_cut(e["m"]):
			continue
		var dmg: float = one * int(e["n"]) * (float(k.more_to(e["m"])))
		count["bled"] += dmg
		e["m"].damage(maxf(1.0, dmg), "phys", false, false, [], true, false, 0)


# --- NINE SHEATHS ---

func most_knives() -> int:
	return int(N["sheaths"]) + (2 if h.has("assleeves") else 0)


func load_knife(n := 1) -> void:
	if wears("assheaths") and loaded < most_knives():
		loaded = mini(most_knives(), loaded + n)
		k._say({"t": "asLoaded", "x": h.world.x, "y": h.world.y, "n": loaded})
		k.snd("as_knife_back", "equip", linear_to_db(0.5))


# --- SHEARS ---

func shears(frac: float) -> void:
	var r: float = float(N["shears_r"]) * maxf(1.0, float(h.loadout.r(0)["size"]))
	var big := 0
	var n := 0
	var mid = null
	for m in k.foes():
		var on: int = k.marks_on(m)
		if on <= 0 or m.world.distance_to(h.world) > r + m.r or not h.monsters.friend_hurts(m) or not h.monsters.friend_sees(h.world, m):
			continue
		k.marks.erase(m.get_instance_id())
		h.hit_monster(m, 1, frac * on * float(N["shears"]) / float(k._def(1)["dmg"]), n > 2)
		k._say({"t": "asShears", "x": m.world.x, "y": m.world.y, "n": on})
		n += 1
		if on > big:
			big = on
			mid = m
	count["sheared"] += n
	if n == 0:
		return
	h._landed_on(1)
	k._say({"t": "asShearsAll", "x": h.world.x, "y": h.world.y, "r": r})
	k.snd("as_paid_all" if big > 3 else "as_paid", "power" if big > 3 else "hit", linear_to_db(0.8))
	h.kick(0.5 + 0.3 * big)
	# (PARTING CUT: eight of them on one are the burst's too)
	if h.has("asburst") and big >= 8:
		h._blast(1, mid.world if is_instance_valid(mid) else h.world, 2.5, 1.5 / float(k._def(1)["dmg"]), "blast", false, -4.0, 0, false, [mid] if is_instance_valid(mid) else [])


# --- HELD BREATH ---

func all_four() -> bool:
	return calm >= float(N["pause"]) and wears("asbreath")


# --- INKFOOT ---

func roll_begins(mv: Dictionary) -> void:
	if not wears("asink") or h.in_town:
		return
	_rolling = {"a": mv["from"], "b": mv["from"], "t": float(N["ink"]), "on": {}, "age": 0.0, "mv": mv}
	strips.append(_rolling)
	while strips.size() > 4:
		strips.pop_front()


func roll_over() -> void:
	if _rolling != null:
		_rolling["b"] = h.world
		_rolling = null


func _ink(dt: float) -> void:
	if strips.is_empty():
		return
	if _rolling != null:
		_rolling["b"] = h.world
	for q in strips:
		q["t"] = float(q["t"]) - dt
		q["age"] = float(q["age"]) + dt
	strips = strips.filter(func(q): return float(q["t"]) > 0.0)
	var wide: float = float(N["ink_wide"]) / 2.0
	for m in k.foes():
		var id: int = m.get_instance_id()
		var in_ = null
		for q in strips:
			if m.world.distance_to(Geometry2D.get_closest_point_to_segment(m.world, q["a"], q["b"])) <= wide + m.r * 0.5:
				in_ = q
				break
		if in_ == null:
			_wet.erase(id)
			continue
		if m.state == "sleep":
			continue
		_wet[id] = float(_wet.get(id, 0.0)) + dt
		if float(_wet[id]) >= float(N["ink_every"]):
			_wet[id] = 0.0
			count["inked"] += 1
			k.mark(m)
var _wet := {}


func clear() -> void:
	cloak = {}
	cloak_wait = 0.0
	strips.clear()
	_wet.clear()
	_rolling = null
	stood = 0.0
	ready_ = false
	_seen_again()
