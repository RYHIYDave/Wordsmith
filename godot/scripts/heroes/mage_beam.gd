## THE MAGE'S NEW SWIPE+HOLD MOVE: THE BEAM, A CHANNEL (aimed.gd; the doc "Swipe+hold moves: a proposal"; his words, 13 Dec 2026:
## “I would say beam for mage”). She plants the staff and a beam pours from its head along the aim for as long as the hold lasts.
##   THE BEAM: 3 tiles at once, out to 8 by 0.4 s, half a tile wide, through everything on it, stopped by the first wall (mage.gd
##     _beam_end). The thumb sweeps it, but it turns heavily, half a turn a second at most: it rakes across a pack.
##   ITS BITES: 8 a second, each a quarter of her tap's blow (aimed.gd of_tap); an enemy kept in it takes a fifth more for every half second it
##     stays, up to double (so it pays to hold it on the big one).
##   HER ELEMENT, by her deepest path in her tree (her staff's while she has none): FIRE leaves the floor it crosses burning 2 s;
##     LIGHTNING arcs each bite on to one enemy nearby; FROST chills what it touches, and one held in it a second is frozen.
##   SHE WALKS WHILE IT POURS, at 70%, as her tree's Beam has her walk (TUNE.beamWalk), still facing her aim. His words of its first
##     film, 13 Dec 2026: “She should be able to move and beam at the same time”; and “There is a beam animation somewhere for this
##     game and it’s really good”, asked which: “Her tree's Beam”. So it is her tree's Beam's own look: her pictures, its line, and
##     each bite its sparks where it ends and, the first, the flash where it leaves her staff (mage_look.gd beamBite).
##   Let go, out of mana or 3 s on: it stops. Its mana: 6 a second, a second's at least; its wait 15 s from when it stops. Its words
##     where the swipe move's are: TWIN two beams in a narrow V; OF ECHOES it fires once more as it ends, half a second, at half.
##   Her pictures: her own beam poses (the begun, the held and the let go: her bake's lists 42, 41, 43), painted again in the beam's
##     wind throwing her coat, the back of her robe, her hat and her braids back (art/mage_up.ts MU_WIND; his words: “The old
##     animation was awesome, it blew he hair and robe hem back”; “You say he coat is blown back but I don’t anything that resembles
##     that”), in her group aimed-mage (1, 2, 3; her own as they were where it is not there); and as she goes,
##     her run with it pouring (his words of her slid along in the held pose: “No she doesn’t walk”): a group of its own,
##     aimed-mage (tools/godot_bake_aimed.ts, src/art/mage_beam_walk.ts), its picture by how far she has gone, RUN_STRIDE a turn of
##     it, backwards as she backs away from her aim.
extends RefCounted

const Aimed := preload("res://scripts/aimed.gd")
const Talents := preload("res://scripts/talents.gd")
const Words := preload("res://scripts/words.gd")
const RangerLook := preload("res://scripts/heroes/ranger_look.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")

const BEAM := {"near": 3.0, "far": 8.0, "grow": 0.4, "half": 0.25, "tick": 0.125, "bite": 0.25, "ramp": 0.2, "ramp_every": 0.5,
	"ramp_most": 2.0, "turn": PI, "walk": 0.7, "longest": 3.0, "mana": 6.0, "least": 1.0, "cooldown": 15.0, "twin": 0.14,
	"echo_for": 0.5, "burn_every": 0.35, "freeze_after": 1.0, "chill": 0.35}
## (her run with it pouring, aimed-mage: how far she goes in a turn of it (tiles; mage_beam_walk.ts BEAM_RUN_STRIDE, her run's 4.6
## tiles a second at 70% for 23/60 s), and how long after she last went she is still shown going)
const RUN_STRIDE := 4.6 * 0.7 * 23.0 / 60.0
const RUN_GRACE := 0.1
## (her pictures: her own group's lists (her tree's Beam's), and the same in her group aimed-mage, in the beam's wind (its run 0))
const HOLD := 41
const HOLD_START := 42
const RELEASE := 43
const RUN := 0
const WIND_START := 1
const WIND_HOLD := 2
const WIND_RELEASE := 3

var h
var on := false
var t := 0.0
var next := 0.0
var el := "arcane"
## (each enemy's time in it, and when last struck: {id: [time, last]})
var kept := {}
var _burn_in := 0.0
var _paid := 0.0
var let_go_t := -1.0
var echo_t := -1.0
var echo_from := Vector2.ZERO
var echo_way := Vector2.ZERO
## (her run with it: its group; how far she has gone in it (backwards, less); where she stood last step; how long since she went)
var run_art: BakedHero = null
var walked := 0.0
var _was := Vector2.INF
var _still := 99.0
## (for the checks)
var beams := 0
var bites := 0
var last_reach := 0.0
var last_hits := 0
var paid := 0.0


func _init(hero) -> void:
	h = hero


func active() -> bool:
	return on


func stop() -> void:
	on = false
	kept = {}
	let_go_t = -1.0
	echo_t = -1.0


## Her deepest path in her tree (fire, lightning or frost), her staff's element while she has none of them.
func element() -> String:
	var n := {"fire": 0, "lightning": 0, "frost": 0}
	var path_of := {}
	for d in Talents.tree("mage")["talents"]:
		path_of[str(d["id"])] = str(d.get("path", ""))
	for id in h.talents:
		var p: String = str(path_of.get(str(id), ""))
		if n.has(p):
			n[p] = int(n[p]) + 1
	var best := ""
	var most := 0
	for p in ["fire", "lightning", "frost"]:
		if int(n[p]) > most:
			most = int(n[p])
			best = p
	if best != "":
		return best
	return str(h.loadout.r(0)["element"])


## How far it reaches `t` seconds after it began.
func reach() -> float:
	return lerpf(float(BEAM["near"]), float(BEAM["far"]), clampf(t / float(BEAM["grow"]), 0.0, 1.0))


## A step of it (hero.gd, before her kit's moves): a hold begun, the beam going on. True while it is all she does but walk slowly.
func step(dt: float, hooked: bool) -> bool:
	var hold = h.aim_hold
	if let_go_t >= 0.0:
		let_go_t += dt
		if let_go_t > 0.3:
			let_go_t = -1.0
	if echo_t >= 0.0:
		_echo(dt)
	if not on and hold.began:
		hold.began = false
		if _can(hooked):
			_begin(hold.dir)
	if not on:
		return false
	t += dt
	_gone(dt)
	# (her aim: turned toward the thumb's way, heavily)
	if hold.src != "":
		_turn_to(hold.dir, dt)
	# (its mana as it goes, a second's at least paid as it began)
	if t > float(BEAM["least"]):
		var pay: float = minf(h.mana, float(BEAM["mana"]) * dt)
		h.mana -= pay
		paid += pay
	next -= dt
	while next <= 0.0 and on:
		_bite()
		next += float(BEAM["tick"])
	_feed_look()
	if not hold.held or hooked or not h.alive or h.frozen_t > 0.0 or t >= float(BEAM["longest"]) or (t > float(BEAM["least"]) and h.mana <= 0.0):
		_end()
	return on


func _can(hooked: bool) -> bool:
	if not h.alive or h.scene_pace > 0.0 or hooked or h._riding or h.kit == null or not h.move_open(2):
		return false
	if h.kit.charges[2] < 1:
		return false
	if h.mana < float(BEAM["mana"]) * float(BEAM["least"]):
		h.no_mana()
		return false
	return true


func _begin(d: Vector2) -> void:
	h.kit.roll_breaks()
	on = true
	t = 0.0
	next = 0.0
	kept = {}
	walked = 0.0
	_was = h.world
	_still = 99.0
	_burn_in = 0.0
	let_go_t = -1.0
	el = element()
	h.mana -= float(BEAM["mana"]) * float(BEAM["least"])
	paid = float(BEAM["mana"]) * float(BEAM["least"])
	h.kit.charges[2] -= 1
	h.kit.cd[2] = float(BEAM["cooldown"]) * 99.0
	h.kit.full[2] = float(BEAM["cooldown"])
	h.uses[2] += 1
	beams += 1
	if d.length() > 0.001:
		h._turn(d.normalized())
	h._cast(2, "beam", h.world, h.face)
	h._boons(2)
	h._time_word_sound(2)
	h.sfx.play("beam", linear_to_db(0.8))
	h._tell({"t": "aimed", "what": "beam", "x": h.world.x, "y": h.world.y, "el": el})


func _end() -> void:
	on = false
	let_go_t = 0.0
	h.kit.cd[2] = float(BEAM["cooldown"])
	h.kit.full[2] = float(BEAM["cooldown"])
	h._tell({"t": "aimed", "what": "beamEnd", "x": h.world.x, "y": h.world.y})
	# (OF ECHOES: it fires once more as it ends, half a second, at half)
	if float(h.loadout.r(2)["echo"]) > 0.0:
		echo_t = 0.0
		echo_from = h.world
		echo_way = h.face


## How far she has gone since last step, counted toward her run's picture (backwards while she backs away from her aim).
func _gone(dt: float) -> void:
	if _was == Vector2.INF:
		_was = h.world
	var d: Vector2 = h.world - _was
	_was = h.world
	if d.length() < 0.004 or d.length() > 1.0:
		_still += dt
		return
	_still = 0.0
	walked += d.length() * (-1.0 if d.dot(h.face) < -0.3 * d.length() else 1.0)


## Whether she is going now (a moment's grace, so a frame with no step does not stand her up).
func running() -> bool:
	return on and _still < RUN_GRACE


func pictures() -> BakedHero:
	if run_art == null and FileAccess.file_exists("res://assets/heroes/aimed-mage.json"):
		run_art = BakedHero.new("res://assets/heroes", "aimed-mage", "dungeon")
	return run_art


func _turn_to(want: Vector2, dt: float) -> void:
	var fc: Vector2 = h.face
	var a: float = fc.angle()
	var d: float = wrapf(want.angle() - a, -PI, PI)
	var most: float = float(BEAM["turn"]) * dt
	var na: float = a + clampf(d, -most, most)
	h._turn(Vector2(cos(na), sin(na)))


## Its lines this moment: one, or Twin's two in a narrow V; [from, to] on the floor.
func lines(from: Vector2, way: Vector2) -> Array:
	var out: Array = []
	var n := 2 if int(h.loadout.r(2)["count"]) > 1 else 1
	for k in n:
		var a: float = 0.0 if n == 1 else (-1.0 if k == 0 else 1.0) * float(BEAM["twin"])
		var w := way.rotated(a)
		out.append([from, h.kit._beam_end(from, w, reach())])
	return out


func _bite() -> void:
	bites += 1
	var r2: Dictionary = h.loadout.r(2)
	var each: float = float(BEAM["bite"]) * float(r2["count_dmg"]) * Aimed.of_tap(h)
	var half: float = float(BEAM["half"]) * float(r2["size"])
	var hits := 0
	var taken := {}
	last_reach = reach()
	var words: Array = h.loadout.wfronts(2)
	var k := 0
	for ln in lines(h.world, h.face):
		var a: Vector2 = ln[0]
		var b: Vector2 = ln[1]
		var way: Vector2 = (b - a).normalized() if b.distance_to(a) > 0.01 else h.face
		var len: float = b.distance_to(a)
		# (her tree's Beam's bite, told to her look: sparks where it ends, and the first the flash at her staff)
		h.kit._say({"t": "beamBite", "x0": a.x, "y0": a.y, "x1": b.x, "y1": b.y, "w": float(BEAM["half"]), "el": Words.look_el(el), "words": words, "n": k, "hits": 0, "first": bites == 1})
		k += 1
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead or m.state == "rise" or m.state == "sleep" or taken.has(m.id) or h.monsters.shut_in(m):
				continue
			var at: float = (m.world - a).dot(way)
			if at < -m.r or at > len + m.r:
				continue
			if absf((m.world.y - a.y) * way.x - (m.world.x - a.x) * way.y) > half + m.r:
				continue
			taken[m.id] = true
			# (kept in it: a fifth more every half second it stays, up to double; let out a moment, it begins again)
			var kv: Array = kept.get(m.id, [0.0, t])
			if t - float(kv[1]) > 0.3:
				kv = [0.0, t]
			kv[0] = float(kv[0]) + (t - float(kv[1]))
			kv[1] = t
			kept[m.id] = kv
			var ramp: float = minf(float(BEAM["ramp_most"]), 1.0 + float(BEAM["ramp"]) * floorf(float(kv[0]) / float(BEAM["ramp_every"])))
			h.hit_monster(m, 2, each * ramp, hits >= 3)
			hits += 1
			_element_on(m, float(kv[0]), each)
		# (FIRE: the floor it crosses left burning, now and then)
		if el == "fire":
			_burn_in -= float(BEAM["tick"])
			if _burn_in <= 0.0:
				_burn_in = float(BEAM["burn_every"])
				var zone := {"kind": "burn", "element": "fire", "dps": 0.3, "slow": 0.0, "dur": 2.0}
				var d := 1.0
				while d < len:
					h.wakes.add_ground(zone, 2, a + way * d, 0.55, h.avg_hit(2, each))
					d += 1.6
	last_hits = hits
	if hits > 0:
		h._landed_on(2)
		h.sfx.play({"fire": "fire", "frost": "frost", "lightning": "zap"}.get(el, "hit"), linear_to_db(0.4))
	h.sfx.play("beamHum", linear_to_db(0.4))


func _element_on(m, kept_for: float, each: float) -> void:
	if m.dead:
		return
	match el:
		"lightning":
			h.monsters.arcs(m, 1, maxf(1.0, roundf(h.avg_hit(2, each * 0.6))), 2)
		"frost":
			m.chill_by(float(BEAM["chill"]))
			if kept_for >= float(BEAM["freeze_after"]):
				m.freeze_now()


## OF ECHOES: half a second more from where it stopped, at half.
func _echo(dt: float) -> void:
	var before := echo_t
	echo_t += dt
	var ticks := int(echo_t / float(BEAM["tick"])) - int(before / float(BEAM["tick"]))
	var r2: Dictionary = h.loadout.r(2)
	var each: float = float(BEAM["bite"]) * float(r2["count_dmg"]) * float(r2["echo"]) * Aimed.of_tap(h)
	for k in ticks:
		var b: Vector2 = h.kit._beam_end(echo_from, echo_way, float(BEAM["far"]))
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead or m.state == "sleep":
				continue
			var p: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, echo_from, b)
			if p.distance_to(m.world) <= float(BEAM["half"]) + m.r:
				h.hit_monster(m, 2, each, true)
	if echo_t >= float(BEAM["echo_for"]):
		echo_t = -1.0


## Her beams this frame, handed to her look to be drawn as her beams are (mage_look.gd held, `fresh`).
func _feed_look() -> void:
	var look = h.kit.look
	if look == null or not ("held" in look):
		return
	var r2: Dictionary = h.loadout.r(2)
	var w: Array = h.loadout.wfronts(2)
	var k := 0
	for ln in lines(h.world, h.face):
		var a: Vector2 = ln[0]
		var b: Vector2 = ln[1]
		var way: Vector2 = (b - a).normalized() if b.distance_to(a) > 0.01 else h.face
		var q := {}
		for x in look.held:
			if int(x["n"]) == 100 + k and float(x["t"]) < 0.45:
				q = x
		if q.is_empty():
			q = {"n": 100 + k, "fresh": true, "t": 0.0, "dur": 1.0, "seed": randi() % 1000}
			look.held.append(q)
		q["fresh"] = true
		q["x0"] = a.x + way.x * 0.45
		q["y0"] = a.y + way.y * 0.45
		q["x1"] = b.x
		q["y1"] = b.y
		q["colors"] = RangerLook.beam_colors(Words.look_el(el), w, k, false)
		q["heavy"] = true
		q["jag"] = el == "lightning"
		q["flicker"] = w.has("volatile")
		q["faint"] = false
		k += 1


## Her picture while it goes on, and a moment after (hero.gd: in place of her kit's): [list, frame], or [] for her kit's; going,
## [list, frame, the group it is of].
func picture(side: int) -> Array:
	var ra := pictures()
	var windy: bool = ra != null and ra.count(side, WIND_HOLD) > 0
	if on and running() and t > 0.1 and ra != null and ra.count(side, RUN) > 0:
		var n: int = ra.count(side, RUN)
		return [RUN, int(fposmod(walked / RUN_STRIDE, 1.0) * n) % n, ra]
	# (where her group in the wind is, its lists; else her own)
	var a = ra if windy else h.art
	var l_start: int = WIND_START if windy else HOLD_START
	var l_hold: int = WIND_HOLD if windy else HOLD
	var l_release: int = WIND_RELEASE if windy else RELEASE
	if on:
		var ns: int = a.count(side, l_start)
		if ns > 0 and t < float(ns) / 30.0:
			return [l_start, int(t * 30.0), a]
		var nh: int = a.count(side, l_hold)
		if nh == 0:
			return []
		var i := int((t - float(ns) / 30.0) * 30.0)
		var loop := 4
		if i >= nh:
			i = loop + (i - nh) % maxi(1, nh - loop)
		return [l_hold, i, a]
	if let_go_t >= 0.0:
		var nr: int = a.count(side, l_release)
		if nr > 0 and int(let_go_t * 30.0) < nr:
			return [l_release, int(let_go_t * 30.0), a]
	return []
