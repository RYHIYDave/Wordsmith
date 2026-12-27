## THE MAGE'S BIG MOVE: THE BEAM, a channel (aimed.gd, aimed_move.gd; his words, 13 Dec 2026: “I would say beam for mage”; “She should be able to move and beam at
## the same time”; “There is a beam animation somewhere for this game and it’s really good”, asked which: “Her tree's Beam”). She plants the staff and a beam
## pours from its head along the aim for as long as the hold lasts, 3 s at most.
##   THE BEAM: 3 tiles at once, out to 8 by 0.4 s, half a tile wide, through everything on it, stopped by the first wall (mage.gd _beam_end). The thumb sweeps it,
##     but it turns heavily, half a turn a second at most. She walks while it pours, at 70%, facing her aim.
##   ITS BITES: 8 a second, each 14% of her tap; an enemy kept in it takes a fifth more for every half second it stays, up to double.
##   HER ELEMENT, by her deepest path in her tree (her staff's while she has none): FIRE leaves the floor it crosses burning 2 s; LIGHTNING arcs each bite on to
##     one enemy nearby; FROST chills what it touches, and one held in it a second is frozen.
##   TWIN: two beams in a narrow V; OF ECHOES it fires once more as it ends, half a second, at its share.
##   Her pictures, the group aimed-mage: 1, 2, 3 her own beam poses in the beam's wind (art/mage_up.ts MU_WIND; his words: “The old animation was awesome, it blew he hair
##     and robe hem back”), 0 her run with it (src/art/mage_beam_walk.ts), by how far she has gone, backwards as she backs away. Its look is her tree's Beam's
##     (mage_look.gd).
extends "res://scripts/aimed_move.gd"

const Talents := preload("res://scripts/talents.gd")
const Words := preload("res://scripts/words.gd")
const RangerLook := preload("res://scripts/heroes/ranger_look.gd")

const MOVE := {
	"name": "BEAM", "verb": "FIRE A BEAM", "icon": "beam", "hit": 0.14,
	"text": "Swipe and hold: a beam pours from your staff for up to 3 seconds, 8 tiles far, through every enemy. The beam hits 8 times per second for 14% of your TAP's damage, and 20% harder for each 0.5 seconds an enemy stays in the beam, up to 100% harder. Sweep the beam as you hold. You walk while the beam pours.",
	"kind": "channel", "longest": 3.0, "mark": "line", "reach": 8.0, "walk": 0.7, "turn": PI, "mana_sec": 6.0, "cast": "beam",
	"group": "aimed-mage", "stride": 4.6 * 0.7 * 23.0 / 60.0,
	"pics": {"big_walk": {"list": 0}, "big_in": {"list": 1}, "big_on": {"list": 2}, "big_end": {"list": 3}},
	"sound_in": ["beam", -2.0],
	"leaves": ["spot", 1.0],
}
## (her painted moves: painted_moves.gd, mage/BAKED.md)
const PAINTED := {"group": "", "pics": {}, "stride": 4.6 * 0.7 * 0.8}
const N := {"near": 3.0, "grow": 0.4, "half": 0.25, "tick": 0.125, "bite": 0.14, "ramp": 0.2, "ramp_every": 0.5, "ramp_most": 2.0, "twin": 0.14,
	"echo_for": 0.5, "burn_every": 0.35, "freeze_after": 1.0, "chill": 0.35}

var next := 0.0
var el := "arcane"
## (each enemy's time in it, and when last struck: {id: [time, last]})
var kept := {}
var _burn_in := 0.0
var echo_t := -1.0
var echo_from := Vector2.ZERO
var echo_way := Vector2.ZERO
## (for the checks)
var bites := 0
var last_hits := 0


func began() -> void:
	next = 0.0
	kept = {}
	_burn_in = 0.0
	el = element()


func forget() -> void:
	kept = {}
	echo_t = -1.0


func age(dt: float) -> void:
	if echo_t >= 0.0:
		_echo(dt)


func pour(dt: float) -> void:
	next -= dt
	while next <= 0.0:
		_bite()
		next += float(N["tick"])
	_feed_look()


func ended(broken: bool) -> void:
	if not broken and float(h.loadout.r(2)["echo"]) > 0.0:
		echo_t = 0.0
		echo_from = h.world
		echo_way = h.face


## THE WORD WINS: of the word before the move, where it is one of a kind of damage; else her deepest path in her tree (fire, lightning or frost), her staff's element while
## she has none of them.
func element() -> String:
	for w in h.loadout.wfronts(2):
		if w in ["fire", "frost", "lightning", "poison"]:
			return w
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


## (the Beam says itself where it goes: no thin line beside it once it is out)
func marked() -> bool:
	return not (h.fx.kit.ON and st == "hold")


## How far it reaches `t` seconds after it began.
func reach() -> float:
	return lerpf(float(N["near"]), float(D["reach"]), clampf(t / float(N["grow"]), 0.0, 1.0))


## PRISM (bigprism): past the first enemy it hits, it goes on as three: [from, to] each, the first up to that enemy.
func _split(a: Vector2, b: Vector2, w: Vector2) -> Array:
	var first = null
	var bd := INF
	for m in foes():
		var q: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, a, b)
		if q.distance_to(m.world) <= float(N["half"]) + m.r and q.distance_to(a) < bd:
			bd = q.distance_to(a)
			first = q
	if first == null or bd < 0.3:
		return [[a, b]]
	var out := [[a, first]]
	for s in [-0.42, 0.0, 0.42]:
		out.append([first, end_of(first, w.rotated(s), maxf(0.5, reach() - bd))])
	return out


## (where the Beam ended: the first of its lines)
func ends_at() -> Vector2:
	return lines(h.world, h.face)[0][1]


## Its lines this moment: one, or Twin's two in a narrow V; [from, to] on the floor.
func lines(from: Vector2, way: Vector2) -> Array:
	var out: Array = []
	var n := 2 if int(h.loadout.r(2)["count"]) > 1 else 1
	for k in n:
		var a: float = 0.0 if n == 1 else (-1.0 if k == 0 else 1.0) * float(N["twin"])
		var w := way.rotated(a)
		var b: Vector2 = h.kit._beam_end(from, w, reach())
		out.append_array(_split(from, b, w) if h.has("bigprism") else [[from, b]])
	return out


func _bite() -> void:
	bites += 1
	var r2: Dictionary = h.loadout.r(2)
	var each: float = float(N["bite"]) * float(r2["count_dmg"]) * Aimed.of_tap(h)
	var half: float = float(N["half"]) * float(r2["size"])
	var hits := 0
	var taken := {}
	var words: Array = h.loadout.wfronts(2)
	var k := 0
	for ln in lines(h.world, h.face):
		var a: Vector2 = ln[0]
		var b: Vector2 = ln[1]
		var way: Vector2 = (b - a).normalized() if b.distance_to(a) > 0.01 else h.face
		var len: float = b.distance_to(a)
		# (her tree's Beam's bite, told to her look: sparks where it ends, and the first the flash at her staff)
		h.kit._say({"t": "beamBite", "x0": a.x, "y0": a.y, "x1": b.x, "y1": b.y, "w": float(N["half"]), "el": Words.look_el(el), "words": words, "n": k, "hits": 0, "first": bites == 1})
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
			var ramp: float = minf(float(N["ramp_most"]), 1.0 + float(N["ramp"]) * floorf(float(kv[0]) / float(N["ramp_every"])))
			h.hit_monster(m, 2, each * ramp, hits >= 3)
			hits += 1
			_element_on(m, float(kv[0]), each)
		# (FIRE: the floor it crosses left burning, now and then)
		if el == "fire":
			_burn_in -= float(N["tick"])
			if _burn_in <= 0.0:
				_burn_in = float(N["burn_every"])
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
			m.chill_by(float(N["chill"]))
			if kept_for >= float(N["freeze_after"]):
				m.freeze_now()


## OF ECHOES: half a second more from where it stopped, at half.
func _echo(dt: float) -> void:
	var before := echo_t
	echo_t += dt
	var ticks := int(echo_t / float(N["tick"])) - int(before / float(N["tick"]))
	var r2: Dictionary = h.loadout.r(2)
	var each: float = float(N["bite"]) * float(r2["count_dmg"]) * float(r2["echo"]) * Aimed.of_tap(h)
	for k in ticks:
		var b: Vector2 = h.kit._beam_end(echo_from, echo_way, float(D["reach"]))
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead or m.state == "sleep":
				continue
			var p: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, echo_from, b)
			if p.distance_to(m.world) <= float(N["half"]) + m.r:
				h.hit_monster(m, 2, each, true)
	if echo_t >= float(N["echo_for"]):
		echo_t = -1.0


## Her beams this frame, handed to her look to be drawn as her beams are (mage_look.gd held, `fresh`).
## Where her staff's stone is in the picture she is seen in (painted: the file says it), the screen's dots; INF: not known.
func _stone() -> Vector2:
	if not h.Painted.ON:
		return Vector2.INF
	var p := picture(h._side)
	if p.is_empty() or not p[2] is Object or p[2].get("tip") == null:
		return Vector2.INF
	for w in ["big_on", "big_walk"]:
		if p[2].tip.has(w) and p[2].named(w) == p[0]:
			var q: Array = p[2].tip[w][h._side][p[1]]
			return h.position + Vector2(float(q[0]), float(q[1])) * 2.0 - Vector2(0.0, h._lift)
	return Vector2.INF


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
		# (the attack kit on: her path's own stuff, or her words': attack_kit.gd; nothing of either, the beam as it was)
		var kit = h.fx.kit
		q["made"] = ""
		var tip := _stone() if k == 0 else Vector2.INF
		if kit.ON:
			var mat := preload("res://scripts/attack_materials.gd")
			# (what its words or their meld are made of; none of theirs, her path's)
			var of: String = kit.of_slot(2)
			if of in ["", "own"]:
				of = mat.OF.get(el, "")
			if of != "" and of != "own":
				q["made"] = of
				var up := Vector2(0.0, 24.0)
				kit.pile(of).ray(tip if tip != Vector2.INF else Vector2(look._gx(q["x0"], q["y0"]), look._gy(q["x0"], q["y0"])) * 2.0 - up, Vector2(look._gx(q["x1"], q["y1"]), look._gy(q["x1"], q["y1"])) * 2.0 - up, 14.0, minf(1.0, 0.3 + t / 0.2))
		k += 1


## Held, her begun pictures and then her held ones, the first four of them gone through once.
func picture(side: int) -> Array:
	if h.Painted.ON and h.painted.with("big_on") != null and st == "hold" and not (walking() and t > 0.1):
		# (her three seconds, once; what pours on, their last)
		var first := 10.0 / 30.0
		if t < first:
			return pic("big_in", t, "once")
		var i := int((t - first) * 15.0)
		return _at("big_on", i if i < 45 else 30 + (i - 30) % 15)
	if st == "hold" and not (walking() and t > 0.1):
		var li := list_of("big_in")
		var on := list_of("big_on")
		var i := int((t - float(li.get("n", 0)) / 30.0) * 30.0)
		if not on.is_empty() and i >= int(on["n"]):
			return [on["list"], int(on["from"]) + 4 + (i - int(on["n"])) % maxi(1, int(on["n"]) - 4), on["art"]]
		if not li.is_empty() and t < float(li["n"]) / 30.0:
			return pic("big_in", t, "once")
	return super(side)
