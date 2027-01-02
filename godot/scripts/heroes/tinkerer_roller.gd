## THE ROLLER, THE TINKERER'S GOLEM MADE AGAIN, HIS RULES (the owner's pick of three, 24 Dec 2026: "The roller"). The turrets SHOOT, he HITS.
##   HOLD         sends him in: a wheel, through everybody on the way to the one she aims at. He passes it, springs open on its far side and
##                strikes six times in a second, toward her turrets: the third and the sixth throw back to them whoever they land on. He folds up
##                and rolls on to the next one near. HOLD again: a new one, at once, whatever he is doing.
##   NOBODY NEAR  he rolls home: open beside her, his eye on her, while she stands; a wheel swinging slowly behind her while she walks. He
##                goes in by himself when somebody comes near her.
## THE FORWARD RULE: a blow lands on whoever is before him, nobody else.
## ON with her new look, her new moves and her turrets together (`now`), so that nobody sees him beside the old ones; `--roller=0` leaves today's
## Golem in his place for a run, to be measured against. How he looks: tinkerer_roller_look.gd; his pictures: tools/tinkerer_roller_bake.ts.
##   A golem's `act`: arrive (dropped in at her side), roll, open, punch, fold, stand, home, jump (the Tow Line's ride), down.
extends RefCounted

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const Anew := preload("res://scripts/heroes/tinkerer_anew.gd")

static var ON := true

## His wheel's round, tiles (its half turn is what the pictures go round in).
const ROUND := PI * 28.0 / 39.19
const N := {
	# (how fast he rolls, and home; how long he drops in, and from how high; a list's length over its pictures a second)
	"pace": 8.5, "home": 6.5, "fall": 0.2, "high": 90.0, "open": 8.0 / 30.0, "fold": 6.0 / 30.0, "punch": 29.0 / 30.0,
	# (whom she aims at: the nearest to where she points; how near the next has to be to him and to her; whom he goes for by himself)
	"aim": 2.6, "next": 6.5, "swing": 0.8, "lunge": 11.0, "leash": 9.5, "guard": 5.5,
	# (past whom he strikes; how far his fists come; how wide before him; rolled over: how near)
	"past": 0.85, "reach": 1.35, "wide": 1.15, "over": 0.75, "through": 1.6,
}
## The picture each of his six blows lands in (thirty a second), and what each does: a share of his hit, to the one before him, the sixth
## to all round it; `throw` how far back toward her turrets the third and the sixth send them; `r6` how wide the sixth is.
const HITS := [3, 7, 11, 15, 19, 24]
const SHARE := {"roll": 0.38, "blow": 0.15, "third": 0.46, "sixth": 0.39, "throw3": 1.4, "throw6": 3.4, "r6": 2.5, "twin": 0.07}
## With Gun Arm: his fists are the coil's: a little less from each fist, the sixth a beam.
const COIL := {"blow": 0.4, "beam": 0.1}

const SKILL := {"golem": {"range": 9.0, "verb": "SEND THE GOLEM",
	"desc": "Send your Golem at an enemy up to 9m away. The Golem rolls through every enemy on the way for %d%% damage, then punches 6 times for %d%% damage. The 3rd punch deals %d%% and the 6th %d%%, and both throw enemies back toward your turrets. Then the Golem rolls on to the next enemy near. HOLD again to send the Golem at someone else at once."}}
const TEXT := {
	"gunarm": "The Golem's fists become Tesla Coils: every second a spark zaps the nearest enemy for 30% damage, and 2 more enemies nearby. The Golem's 6th punch becomes a beam that hits every enemy in line for 15% damage, and the other punches deal 60% less damage.",
	"shrapnel": "The Golem's 3rd and 6th punches explode within 1.4m for 60% of the punch's damage.",
	"markii": "You can have 2 Golems at once.",
	"overdrive": "Sending your Golem gives the Golem and your turrets 100% increased attack speed for 5 seconds.",
	"lightningrod": "After the Golem's 6th punch, enemies within 4m of the Golem attack the Golem instead of you for 3 seconds.",
	"saddleguns": "A turret thrown onto your Golem rides on the Golem and shoots from the Golem's back, up to 2 turrets. Turrets on the Golem deal 10% more damage, and blow up 30% wider.",
}
const DOES := {
	"companyscrip": ["Sending your Golem and Blast Jump have no cooldown. Each use costs gold."],
}

var _kit: WeakRef
var kit:
	get:
		return _kit.get_ref()
var h
## (what has happened, for the checks)
var told := {"sent": 0, "rolled": 0, "blow": 0, "thrown": 0, "back": 0, "combo": 0}


## Whether her Golem is the roller.
static func now() -> bool:
	return ON and Anew.ON and TK.TINK_TURRETS and load("res://scripts/painted_moves.gd").ON


## HIS SOUNDS (tinkerer.gd hers), and how long before the moment each begins (seconds): his fist lands so far into each of the first five, so far into the sixth; his
## rolling is so long and slows to its end: as he has less far to go, only the end of it is heard.
const FIST := 0.03
const SIXTH := 0.14
const ROLLS := 1.13


func _init(k) -> void:
	_kit = weakref(k)
	h = k.h


## Her hold's card (`S`: words.json's skills).
static func words(S: Dictionary) -> void:
	if not now():
		return
	var pc := func(k: String) -> int: return roundi(float(SHARE[k]) * 1.6 * float(TK.GOLEM) / 1.5 * 100.0)
	for k in SKILL["golem"]:
		S["golem"][k] = SKILL["golem"][k] if k != "desc" else str(SKILL["golem"][k]) % [pc.call("roll"), pc.call("blow"), pc.call("third"), pc.call("sixth")]


# --------------------------------------------------------------------------------------------------------------------- her hold

## Sent at whoever is nearest to `to`; nobody there: to that place.
func send(i: int, to: Vector2, frac: float) -> void:
	var p: Vector2 = kit._stand_near(kit._reach_point(to, float(SKILL["golem"]["range"])))
	var m = _nearest(p, float(N["aim"]), null)
	var up: Array = kit._up()
	var g: Dictionary
	if up.size() < kit.golems_most():
		kit.golems = up
		g = _new(i, frac)
		kit.golems.append(g)
	else:
		up.sort_custom(func(a, b): return int(a.get("set_n", 0)) < int(b.get("set_n", 0)))
		g = up[0]
	kit._next_set += 1
	g["set_n"] = kit._next_set
	g["skill"] = i
	g["ch_frac"] = frac
	g["foe"] = m
	g["ax"] = m.world.x if m != null else p.x
	g["ay"] = m.world.y if m != null else p.y
	g["sent"] = 1.0
	told["sent"] += 1
	if g["act"] != "arrive" and g["act"] != "jump":
		_off(g)
	kit.hers("whistle", "whistle", 0.7)
	kit._plant_over()


func _new(i: int, frac: float) -> Dictionary:
	kit._next_golem += 1
	var seat := 0
	while kit._up().any(func(q): return int(q["seat"]) == seat):
		seat += 1
	# (he drops in on the side of her that is farther from the eye: she is not hidden as she whistles; a second one on the other)
	var by_ := Vector2(-h.face.y, h.face.x)
	var far := -1.0 if by_.x + by_.y > 0.0 else 1.0
	var p: Vector2 = kit._stand_near(h.world - h.face * 0.7 + by_ * (far if seat == 0 else -far))
	# (THE HEROES FIRST: drawn new she whistles, and he comes rolling from off behind her, as far as the way to her is free: no fall out of the air)
	var rolls: bool = h.first != null and h.first.has_method("knocked")
	if rolls:
		for d in [8.0, 6.0, 4.5, 3.0]:
			var q: Vector2 = h.world - h.face * d * 0.8 + by_ * (far if seat == 0 else -far) * d * 0.6
			if kit._stands(q) and h.monsters.sees(q, h.world):
				p = q
				break
	return {"id": kit._next_golem, "x": p.x, "y": p.y, "fx": h.face.x, "fy": h.face.y, "act": "roll" if rolls else "arrive", "act_t": 0.0, "did": false, "target": null, "ax": p.x, "ay": p.y, "roll_t": 0.0, "arc": 0.0,
		"cannon_cd": 0.0, "jump_cd": 0.0, "walked": 0.0, "skill": i, "seat": seat, "jx": p.x, "jy": p.y, "twin": 0, "echo": 0.0, "grow_t": 0.0, "over_t": 0.0,
		"zap_t": 1.0, "held": -1.0, "ch_frac": frac, "skid": 0.0, "shot_age": 9.0, "over": {}, "foe": null, "swing": 0.0}


# ---------------------------------------------------------------------------------------------------------------- what he does

func _act(g: Dictionary, what: String) -> void:
	if what == "fold":
		kit.hers("roller_shuts", "", 0.0)
	g["act"] = what
	g["act_t"] = 0.0
	g["did"] = false


## Off he goes: a wheel already, he only turns; open, he folds up first.
func _off(g: Dictionary) -> void:
	g["over"] = {}
	g["roll_t"] = 0.0
	g["arc"] = 0.0
	if g["act"] in ["roll", "home"]:
		_act(g, "roll")
	elif g["act"] != "fold":
		_act(g, "fold")
	g["then"] = "roll"


static func at(g: Dictionary) -> Vector2:
	return Vector2(g["x"], g["y"])


func fights(m) -> bool:
	return is_instance_valid(m) and not m.dead and m.seen and m.state != "sleep" and m.state != "rise" and not h.monsters.shut_in(m) and h.monsters.friend_hurts(m)


## The nearest to `p` within `r` that he may fight and that is not `but`; one another of her Golems is at only if there is no other.
func _nearest(p: Vector2, r: float, g, but = null):
	if h.monsters == null:
		return null
	var best = null
	var bd := 1e9
	for m in h.monsters.list:
		if is_same(m, but) or not fights(m):
			continue
		var d: float = m.world.distance_to(p) - m.r
		if d > r or (g != null and (m.world.distance_to(h.world) > float(N["leash"]) or not h.monsters.friend_sees(at(g), m))):
			continue
		for q in kit.golems:
			if not is_same(q, g) and is_same(q.get("foe"), m) and g != null:
				d += 4.0
		if d < bd:
			bd = d
			best = m
	return best


## Where he throws them: the middle of her turrets that stand near enough; none: away from her.
func base(from: Vector2) -> Array:
	var c := Vector2.ZERO
	var n := 0
	for q in kit.contraptions:
		var p := Vector2(q["x"], q["y"])
		if float(q["broke"]) < 0.0 and not q.has("ride") and p.distance_to(from) < 11.0:
			c += p
			n += 1
	return [c / n, true] if n > 0 else [h.world, false]


## Where he springs open to strike `m`: on its far side from her turrets (none: on the side he comes from), if he can stand there.
func _spot(g: Dictionary, m) -> Vector2:
	var b: Array = base(m.world)
	var d: Vector2 = (m.world - b[0]) if b[1] else (at(g) - m.world)
	if d.length() < 0.2:
		d = m.world - at(g)
	d = d.normalized() if d.length() > 0.05 else h.face
	for turn in [0.0, 0.5, -0.5, 1.0, -1.0, 1.7, -1.7, PI]:
		var p: Vector2 = m.world + d.rotated(turn) * (m.r + float(N["past"]))
		if kit._stands(p) and h.monsters.sees(m.world, p):
			return p
	return m.world


## How far out to one side (`way`, 1 or -1) he swings before he comes in at `m` again.
func _out(g: Dictionary, m, way: float) -> Vector2:
	return m.world + (_spot(g, m) - m.world).rotated(way).normalized() * (m.r + float(N["past"]) + float(N["swing"]))


func size(g: Dictionary) -> float:
	return float(h.loadout.r(int(g["skill"]))["size"]) * kit.golem_grow(g)


func step(g: Dictionary, dt: float, gdt: float) -> void:
	var t: float = g["act_t"]
	if kit.arm_of() == "tesla" and g["act"] in ["punch", "stand", "open", "roll"]:
		kit._tesla_coil(g, gdt)
	match str(g["act"]):
		"arrive":
			if t >= float(N["fall"]):
				kit._say({"t": "rollerDrop", "x": g["x"], "y": g["y"]})
				if _none("roller_in"):
					kit._sfx("slam", 0.45)
				_act(g, "roll")
				g["over"] = {}
				g["roll_t"] = 0.0
		"roll":
			_roll(g, dt, gdt)
		"open":
			# (THE HEROES FIRST: he skids to his stop as he unfolds, the floor's dust before him)
			if g.get("slides") != null and t < float(N["open"]):
				var on: Vector2 = h.map.slide(at(g), 0.3, (g["slides"] as Vector2) * float(N["pace"]) * 0.45 * pow(1.0 - t / float(N["open"]), 1.5) * dt)
				g["x"] = on.x
				g["y"] = on.y
				if h.fx != null and fposmod(t, 0.066) < dt:
					h.fx.spray(on.x, on.y, 3, PackedColorArray([Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]), 2.2, 60.0, 3.0)
			if t >= float(N["open"]):
				var m = g.get("foe")
				if m != null and fights(m) and _before(g, m, 1.0):
					_punch(g)
				elif m == null and float(g["sent"]) > 0.0:
					_act(g, "stand")
				else:
					_on(g)
		"punch":
			_blows(g, gdt)
		"fold":
			if t >= float(N["fold"]):
				_act(g, str(g.get("then", "roll")))
				g["over"] = {}
				g["roll_t"] = 0.0
		"stand":
			_stand(g, dt)
		"home":
			_home(g, dt)
		_:
			_act(g, "stand")


## The next one for him: near, and with the most of them on the way to it, to be rolled through; never `but`.
func _next_of(g: Dictionary, but):
	if h.monsters == null:
		return null
	var p := at(g)
	var near: Array = h.monsters.list.filter(func(m): return is_instance_valid(m) and m.world.distance_to(p) - m.r <= float(N["next"]) and fights(m) and m.world.distance_to(h.world) <= float(N["leash"]))
	var best = null
	var bd := 1e9
	for m in near:
		if is_same(m, but) or not h.monsters.friend_sees(p, m):
			continue
		var d: float = p.distance_to(m.world)
		for q in near:
			if not is_same(q, m) and Geometry2D.get_closest_point_to_segment(q.world, p, m.world).distance_to(q.world) < float(N["over"]) * 0.6 + q.r:
				d -= float(N["through"])
		for q in kit.golems:
			if not is_same(q, g) and is_same(q.get("foe"), m):
				d += 4.0
		if d < bd:
			bd = d
			best = m
	return best


## On to the next one near him; nobody but the one he was at: out and round and at it again; nobody: home.
func _on(g: Dictionary) -> void:
	var was = g.get("foe")
	var m = _next_of(g, was)
	if m == null:
		m = _nearest(at(g), float(N["next"]), g)
	g["foe"] = m
	g["sent"] = 0.0
	if m != null:
		_off(g)
		if is_same(m, was) and at(g).distance_to(m.world) - m.r < 2.0:
			# (by the other side than last time; no room there, by the same)
			g["way"] = -float(g.get("way", 1.0))
			if not kit._stands(_out(g, m, g["way"])):
				g["way"] = -float(g["way"])
			g["arc"] = g["way"]
	elif g["act"] in ["roll", "home"]:
		if g["act"] != "home":
			_act(g, "home")
	else:
		_act(g, "fold")
		g["then"] = "home"


func _roll(g: Dictionary, dt: float, gdt: float) -> void:
	var m = g.get("foe")
	if m != null and not fights(m):
		# (gone before he got there: whoever is nearest to where it was)
		m = _nearest(Vector2(g["ax"], g["ay"]), float(N["aim"]) + 1.0, null)
		g["foe"] = m
		if m == null and float(g["sent"]) <= 0.0:
			_on(g)
			return
	var goal := Vector2(g["ax"], g["ay"])
	if m != null:
		g["ax"] = m.world.x
		g["ay"] = m.world.y
		goal = _spot(g, m)
		if float(g.get("arc", 0.0)) != 0.0:
			# (he swings out to one side first, a wheel leaning, and comes in again)
			var out: Vector2 = _out(g, m, g["arc"])
			if at(g).distance_to(out) < 0.4 or float(g["roll_t"]) > 0.6 or not kit._stands(out):
				g["arc"] = 0.0
			else:
				goal = out
	if float(g["roll_t"]) == 0.0:
		g["roll_t"] = 1e-4
		_rolls_heard(at(g).distance_to(goal) / float(N["pace"]))
	g["roll_t"] = float(g["roll_t"]) + gdt
	var was := at(g)
	var fast: float = gdt / maxf(dt, 1e-5)
	kit.rigs._go(g, goal, float(N["pace"]) * minf(1.5, fast), dt)
	_through(g, was)
	var d := at(g).distance_to(goal)
	if float(g.get("arc", 0.0)) != 0.0:
		return
	if d <= 0.3 or float(g["roll_t"]) > 2.6 or (float(g["roll_t"]) > 0.35 and at(g).distance_to(was) < 0.01):
		var to: Vector2 = m.world if m != null else at(g) + (at(g) - h.world)
		var way := Vector2(g["fx"], g["fy"])
		if m != null:
			kit._turn_golem(g, to)
		g["turned"] = way.dot(Vector2(g["fx"], g["fy"])) < -0.3
		g["slides"] = (at(g) - was).normalized() if h.first != null and h.first.has_method("knocked") and at(g).distance_to(was) > 0.01 else null
		g["show_a"] = rad_to_deg(atan2(float(g["fy"]), float(g["fx"])))
		_act(g, "open")
		kit._say({"t": "rollerOpen", "x": g["x"], "y": g["y"]})
		kit.hers("roller_opens", "trapSet", 0.6)


## Whoever stands in his way is rolled over, once each time he goes, and knocked aside.
func _through(g: Dictionary, was: Vector2) -> void:
	if h.monsters == null:
		return
	var now_at := at(g)
	var way := now_at - was
	if way.length() < 1e-4:
		return
	var reach: float = float(N["over"]) * kit.golem_grow(g)
	for m in h.monsters.list:
		if not fights(m) or g["over"].has(m.id):
			continue
		if Geometry2D.get_closest_point_to_segment(m.world, was, now_at).distance_to(m.world) > reach * 0.6 + m.r:
			continue
		g["over"][m.id] = true
		told["rolled"] += 1
		var side: float = signf(way.cross(m.world - was))
		h.hit_monster(m, int(g["skill"]), kit._golem_frac(g) * kit.golem_might(g) * float(SHARE["roll"]), g["over"].size() > 3)
		if is_instance_valid(m) and not is_same(m, g.get("foe")):
			m.throw_from(m.world - way.normalized().rotated((side if side != 0.0 else 1.0) * 1.1), 0.9, 0.18)
		kit._say({"t": "rollerOver", "x": m.world.x, "y": m.world.y, "fx": way.x, "fy": way.y})
		kit.hers("roller_blow", "golemPunch", 0.5, -5.0)


func _none(what: String) -> bool:
	return h.sfx._takes_of("tink_" + what).is_empty()


## He rolls for `secs`: so much of his rolling as ends when he is there.
func _rolls_heard(secs: float) -> void:
	if _none("roller_in") or secs < 0.12:
		return
	kit.hers("roller_in", "", 0.0)
	var p = h.sfx.last_player
	if p != null and p.playing and p.stream != null and p.stream.resource_path.get_file().begins_with("tink_roller_in") and secs < ROLLS:
		p.seek(ROLLS - secs)


## The next of his six blows, heard so long before it lands that it lands with his fist (if there is still somebody before him).
func _blow_heard(g: Dictionary, f: float) -> void:
	var k: int = g["hit_n"]
	if k >= 6 or int(g.get("told_n", -1)) == k or _none("roller_blow") or f < float(HITS[k]) - (SIXTH if k == 5 else FIST) * 30.0:
		return
	if not h.monsters.list.any(func(m): return fights(m) and _before(g, m, 0.35)):
		return
	g["told_n"] = k
	kit.hers("roller_sixth" if k == 5 else "roller_blow", "", 0.0, 1.5 if k == 2 else 0.0)


## Whether `m` is before him, within his fists' reach (and `more`).
func _before(g: Dictionary, m, more := 0.0) -> bool:
	var d: Vector2 = m.world - at(g)
	if d.length() - m.r > float(N["reach"]) * sqrt(size(g)) + more:
		return false
	return d.length() < 0.35 or absf(Vector2(g["fx"], g["fy"]).angle_to(d)) <= float(N["wide"])


func _punch(g: Dictionary) -> void:
	_act(g, "punch")
	g["hit_n"] = 0
	g["told_n"] = -1


func _blows(g: Dictionary, gdt: float) -> void:
	var f := float(g["act_t"]) * 30.0
	var m = g.get("foe")
	# (between two blows he keeps to the one he is at: turned to it, a lunge after it if it is thrown)
	if m != null and fights(m) and int(g["hit_n"]) < 6:
		var d: Vector2 = m.world - at(g)
		kit._turn_golem(g, m.world)
		var gap: float = d.length() - m.r - float(N["past"])
		if gap > 0.2 and gap < 2.6:
			var way: Vector2 = d.normalized() * minf(gap, float(N["lunge"]) * gdt)
			var p: Vector2 = h.map.slide(at(g), 0.3, way)
			g["x"] = p.x
			g["y"] = p.y
	_blow_heard(g, f)
	while int(g["hit_n"]) < 6 and f >= float(HITS[int(g["hit_n"])]):
		var k: int = g["hit_n"]
		g["hit_n"] = k + 1
		if not _blow(g, k) and k in [0, 2, 3, 4]:
			# (nobody before him any more: he does not beat the air)
			_on(g)
			return
	if float(g["act_t"]) >= float(N["punch"]):
		told["combo"] += 1
		_on(g)


## His `k`th blow: the one before him (the third and the sixth throw all his arms sweep). False: nobody there.
func _blow(g: Dictionary, k: int) -> bool:
	var i: int = g["skill"]
	var r: Dictionary = h.loadout.r(i)
	var big := k == 2 or k == 5
	var face := Vector2(g["fx"], g["fy"])
	var hit: Array = []
	for m in h.monsters.list:
		if fights(m) and _before(g, m, (0.35 if big else 0.0)):
			hit.append(m)
	if hit.is_empty():
		return false
	var foe = g.get("foe")
	hit.sort_custom(func(a, b): return (is_same(a, foe) and not is_same(b, foe)) or (not is_same(b, foe) and a.world.distance_to(at(g)) - a.r < b.world.distance_to(at(g)) - b.r))
	var coil: bool = kit.arm_of() == "tesla"
	var share: float = float(SHARE["sixth" if k == 5 else ("third" if k == 2 else "blow")]) * (float(COIL["blow"]) if coil else 1.0)
	var frac: float = kit._golem_frac(g) * kit.golem_might(g) * share
	var p: Vector2 = hit[0].world
	told["blow"] += 1
	kit._say({"t": "rollerBlow", "x": p.x, "y": p.y, "x0": g["x"], "y0": g["y"], "fx": face.x, "fy": face.y, "big": big, "sixth": k == 5, "grown": kit.golem_grow(g)})
	var own_ := not _none("roller_blow")
	if not own_:
		kit._sfx("golemPunch", 1.0 if big else 0.6)
	elif int(g.get("told_n", -1)) != k:
		kit.hers("roller_sixth" if k == 5 else "roller_blow", "", 0.0)
	var third: bool = h.cw.blow(i) if h.cw != null else false
	if big:
		if not own_:
			kit._sfx("slam", 0.7 if k == 5 else 0.45)
		kit._thump(3.5 if k == 5 else 2.0, p)
		if k == 5 and coil:
			# (the beam is the sixth: along it, not all round)
			_one(i, hit[0], frac * 0.5, third, false)
		elif k == 5:
			_burst(g, i, p, frac, third, true)
			for n in range(1, maxi(1, int(r["count"]))):
				kit._after(float(SHARE["twin"]) * n, func() -> void: _burst(g, i, p, frac, third, false))
		else:
			_one(i, hit[0], frac, third, false)
			if h.has("shrapnel"):
				kit._shrapnel(i, p, frac, null)
		if k == 5 and float(r["echo"]) > 0.0:
			kit._after(0.2, func() -> void: _burst(g, i, p, frac * float(r["echo"]), third, false))
		if k == 5:
			if coil:
				g["ax"] = p.x
				g["ay"] = p.y
				kit._charged_shot(g, "beam", 1.0, kit._golem_frac(g) * float(COIL["beam"]))
			else:
				kit._rod(g)
		_throw(g, hit, k)
		return true
	_one(i, hit[0], frac, third, false)
	return true


func _one(i: int, m, frac: float, third: bool, quiet: bool) -> void:
	if h.cw != null:
		h.cw.fin_force = third
	h.hit_monster(m, i, frac, quiet)
	if h.cw != null:
		h.cw.fin_force = null


## The sixth shakes the ground where it lands: all round it are struck, and what the words on her hold leave behind them, it leaves there.
func _burst(g: Dictionary, i: int, p: Vector2, frac: float, third: bool, first: bool) -> void:
	if h.monsters == null:
		return
	# (under the thick of them, not under the one he struck alone)
	var c := Vector2.ZERO
	var n := 0
	for m in h.monsters.list:
		if fights(m) and m.world.distance_to(p) <= float(SHARE["r6"]):
			c += m.world
			n += 1
	if n > 1 and h.monsters.sees(p, c / n):
		p = c / n
	if h.cw != null:
		h.cw.fin_force = third
	h._blast(i, p, float(SHARE["r6"]) * size(g), frac, "pound", first, linear_to_db(0.5))
	if h.cw != null:
		h.cw.fin_force = null
	if first and h.has("shrapnel"):
		kit._shrapnel(i, p, frac, null)


## Whoever the third or the sixth lands on flies back toward her turrets (as near that way as is before him).
func _throw(g: Dictionary, hit: Array, k: int) -> void:
	var b: Array = base(at(g))
	var face := Vector2(g["fx"], g["fy"])
	for m in hit:
		if not is_instance_valid(m) or m.dead:
			continue
		var way: Vector2 = (b[0] - m.world).normalized() if b[1] and (b[0] as Vector2).distance_to(m.world) > 0.3 else face
		var off := face.angle_to(way)
		way = face.rotated(clampf(off, -1.2, 1.2))
		var far: float = float(SHARE["throw6" if k == 5 else "throw3"])
		if b[1]:
			# (to them, not over them)
			far = minf(far, maxf(0.4, (b[0] as Vector2).distance_to(m.world) - 0.4))
		m.throw_from(m.world - way, far, 0.24)
		told["thrown"] += 1
		if b[1]:
			told["back"] += 1


# ----------------------------------------------------------------------------------------------------------------------- at home

## His place by her: behind her, to his own side; `swing` slowly from one side to the other as she goes.
func _place(g: Dictionary) -> Vector2:
	var side := 1.0 if int(g["seat"]) == 0 else -1.0
	var a: float = side * (0.95 + 0.4 * sin(float(g["swing"])))
	var p: Vector2 = h.world - h.face.rotated(a) * 2.2
	return p if kit._stands(p) and (h.monsters == null or h.monsters.sees(h.world, p)) else h.world - h.face * 0.6


## (a film, film_hero.gd: he stays by her, whoever comes near)
static var kept := false

func _called(g: Dictionary) -> bool:
	if h.monsters == null or h.in_town or kept:
		return false
	var m = _nearest(h.world, float(N["guard"]), g)
	if m == null:
		return false
	g["foe"] = m
	g["sent"] = 0.0
	return true


func _stand(g: Dictionary, dt: float) -> void:
	var gap := at(g).distance_to(h.world)
	# (sent to an empty place, he holds it a moment before he comes home)
	if float(g.get("sent", 0.0)) > 0.0:
		g["sent"] = maxf(0.0, float(g["sent"]) - dt * 0.4)
		var m = null if kept else _nearest(at(g), float(N["next"]), g)
		if m != null:
			g["foe"] = m
			g["sent"] = 0.0
			_off(g)
		return
	if _called(g):
		_off(g)
		return
	kit._turn_golem(g, h.world)
	var ahead: bool = (at(g) - h.world).dot(kit.walked_way) > 0.0 and kit.walked_way.length() > 0.1 and gap < 2.5
	if gap > 3.4 or ahead:
		_act(g, "fold")
		g["then"] = "home"


func _home(g: Dictionary, dt: float) -> void:
	if _called(g):
		_off(g)
		return
	g["swing"] = float(g["swing"]) + dt * 1.1
	var goal := _place(g)
	var gap := at(g).distance_to(goal)
	if gap > 15.0:
		# (left far behind: he drops in at her side again)
		var p: Vector2 = kit._stand_near(goal)
		g["x"] = p.x
		g["y"] = p.y
		_act(g, "arrive")
		return
	var her: float = h.SPEED * (1.0 + float(h.stats["move_speed"]) / 100.0)
	kit.rigs._go(g, goal, clampf(gap * 4.0, 1.2, maxf(float(N["home"]), her * 1.35)), dt)
	g["still"] = float(g.get("still", 0.0)) + dt if kit.walked_way.length() < 0.05 else 0.0
	if gap < 0.45 and float(g["still"]) > 0.7 and not h.in_town:
		kit._turn_golem(g, h.world)
		g["turned"] = false
		_act(g, "open")
		g["foe"] = null
		g["sent"] = 0.001
