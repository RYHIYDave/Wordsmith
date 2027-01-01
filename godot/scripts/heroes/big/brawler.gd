## THE BRAWLER'S BIG MOVE: A HUNDRED FISTS, a channel (aimed_move.gd; his words, 13 Dec 2026: “Let's do hundred fists.  Need a kick option for the talent tree”). Eight punches a second,
## three seconds at most, each 10% of his tap to everything in a short cone 1.6 tiles before him; he pushes on a tile a second, the thumb steers him. Lifted, or its time up: an
## uppercut, 150%, that throws the one before him into the air.
##   TWIN: each punch lands twice, each at its share; OF ECHOES the uppercut comes again, weaker.
##   His pictures till his own are painted: his jab, cross and hook round their blows, and his uppercut.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "FIST FLURRY", "verb": "THROW A FLURRY OF FISTS", "icon": "vetpunch", "hit": 0.1,
	"text": "Swipe and hold: 8 punches per second for up to 3 seconds, each hitting every enemy up to 1.6m ahead for 10% of your TAP's damage. Let go, or time runs out: an uppercut for 150% that throws the enemy into the air. You push forward as you punch.",
	"kind": "channel", "longest": 3.0, "mark": "line", "reach": 1.6, "turn": 5.0, "still": 0.5, "braced": true, "mana": 10.0, "cast": "melee",
	"sound_in": ["swing", -8.0],
	"leaves": ["ahead", 1.5],
}
const N := {"tick": 0.125, "dmg": 0.1, "cos": 0.5, "push": 1.0, "last": 1.5, "last_at": 0.1, "nudge": 0.12, "full": 3.0, "full_throw": 3.0,
	# (MUAY THAI, heroes/brawler6.gd: let go, everything stops for a beat; and no punch of it pushes)
	"kick_tick": 0.2, "kick_dmg": 0.16, "kick_cos": 0.1, "kick_nudge": 0.35, "axe_r": 1.5}
## (list, first and last picture: round the blow of his jab, cross and hook; his uppercut from just before it lands)
const FISTS := [[58, 10, 13], [59, 11, 14], [58, 10, 13], [60, 12, 15]]
const LAST := [65, 12, 40]
## (HUNDRED KICKS, bigkicks: his round kick and his push kick round their blows; his flying hammerfist's leap for the axe kick, till it is painted)
const KICKS := [[61, 13, 18], [63, 13, 18]]
## (his painted end, big_end: the blow is in its picture 11, 0.1 s after it is taken up)
const LAST_IN := 8
const PAINTED := {"pics": {}, "stride": 1.2}
const AXE := [69, 14, 40]

var next := 0.0
var thrown_n := 0
## (The Full Set: begun straight after the third hit of a combo)
var _full := false


const B6 := preload("res://scripts/heroes/brawler6.gd")


func kicks() -> bool:
	return h.has("bigkicks")


func began() -> void:
	next = 0.05
	thrown_n = 0
	_full = h.has("vfullset") and h.kit.r5_done


func turned() -> void:
	if kicks():
		D["name"] = "KICK FLURRY"
		# (its last kick is a blow on the floor; MUAY THAI: it stops in them)
		D["leaves"] = []
	elif B6.on():
		D["text"] = B6.FLURRY


func tick_of() -> float:
	return float(N["kick_tick"] if kicks() else N["tick"])


func pour(dt: float) -> void:
	# (MUAY THAI: he pushes on till one stands before his fists, and then nobody is moved)
	if not B6.on() or before_him(0.95, 0.5).is_empty():
		h._slide(h.face * float(N["push"]) * dt)
	next -= dt
	while next <= 0.0:
		next += tick_of()
		_one()


## Who is in the cone before him.
func before_him(reach_: float, cos_: float) -> Array:
	var out: Array = []
	for m in foes():
		var to: Vector2 = m.world - h.world
		if to.length() <= reach_ + m.r and (to.length() < 0.4 + m.r or to.normalized().dot(h.face) >= cos_):
			out.append(m)
	return out


func _one() -> void:
	thrown_n += 1
	var on := before_him(float(D["reach"]) * float(h.loadout.r(2)["size"]), float(N["kick_cos"] if kicks() else N["cos"]))
	for i in on.size():
		for c in int(h.loadout.r(2)["count"]):
			strike(on[i], float(N["kick_dmg"] if kicks() else N["dmg"]), i > 2)
		if not on[i].dead and not on[i].boss and (kicks() or not B6.on()):
			on[i].throw_from(on[i].world - h.face, float(N["kick_nudge"] if kicks() else N["nudge"]), 0.06)
	if on.is_empty():
		h.sfx.play("punchWhoosh", -9.0)
	else:
		h._landed_on(2)
		h.sfx.play("kick" if kicks() else "jab", -6.0)
		_kick(0.8)


## (THE HEROES FIRST: no blow of his shakes the picture: first/answers.gd)
func _kick(dots: float) -> void:
	if B6.on():
		preload("res://scripts/hit_buzz.gd").thump(dots)
	else:
		h.kick(dots)


func ended(broken: bool) -> void:
	if broken:
		return
	if B6.on() and not kicks():
		# (the silence, and the fist coming up out of it)
		h._after(B6.STOPS - 0.12, func() -> void: h.sfx.play("haymaker", -4.0))
	else:
		h.sfx.play("haymaker", -4.0)
	h._after(0.3 if kicks() else (B6.STOPS if B6.on() else float(N["last_at"])), last_blow)


func last_blow() -> void:
	var on := before_him(float(D["reach"]) + 0.4, 0.3)
	on.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	var k0: float = float(N["last"]) * (float(N["full"]) if _full else 1.0)
	if kicks():
		# (MUAY THAI: the heel stops in them: the floor is not broken)
		on = strike_round(h.world + h.face * 0.8, float(N["axe_r"]), k0) if B6.on() else blast(h.world + h.face * 0.8, float(N["axe_r"]), k0, h.face, 3)
		h.sfx.play("slam" if not B6.on() else "heavyKick", -4.0 if not B6.on() else 0.0)
		_kick(4.5)
	if on.is_empty():
		_floor_goes()
		return
	var m = on[0]
	if h.has("vmomentum"):
		h.kit.r5_primed = true
	if kicks():
		_throw(on)
		return
	strike(m, k0)
	h._landed_on(2)
	h.sfx.play("hit", 0.0)
	_kick(4.0)
	_floor_goes()
	if not B6.on():
		stones(m.world, 5, h.face, 120.0, 7.0)
	_throw([m] if not h.has("vlauncher") else on)
	if float(h.loadout.r(2)["echo"]) > 0.0:
		var k := float(N["last"]) * float(h.loadout.r(2)["echo"])
		h._after(0.3, func() -> void:
			if hittable(m):
				strike(m, k))


## (as his page shows it: the floor breaks under him as he goes up: page_light.gd)
func _floor_goes() -> void:
	# (MUAY THAI: nothing of his breaks the floor)
	if B6.on():
		return
	if h.fx != null and h.fx.kit.page_of(h) != "":
		h.fx.kit.pile(h.fx.kit.page_of(h)).breaks_floor(h.world + h.face * 0.3, true)


## Thrown up, or, The Full Set, back.
func _throw(on: Array) -> void:
	for o in on:
		if not is_instance_valid(o) or o.dead:
			continue
		if _full:
			o.throw_from(h.world, float(N["full_throw"]), 0.3)
		elif not kicks() or h.has("vlauncher"):
			h.kit._pop_up(o)
		else:
			o.stagger_from(h.world)


func list_of(what: String) -> Dictionary:
	# (A HUNDRED KICKS has a turn of its own, standing or pushing on)
	if kicks() and what in ["big_on", "big_walk"]:
		var k := super("kicks_on")
		if not k.is_empty():
			return k
	return super(what)


func picture(side: int) -> Array:
	if not list_of("big_on").is_empty():
		if end_t < 0.0:
			return super(side)
		# (PAINTED: his uppercut is taken up three pictures before it lands, as the rules have it land; his axe kick is today's leap in his new body)
		var e := list_of("big_end")
		var L: Array = [int(e["list"]), LAST_IN, int(e["n"]) - 1] if not kicks() else AXE
		var i := int(L[1]) + int(end_t * 30.0)
		if i > int(L[2]):
			end_t = -1.0
			return []
		return [L[0], i, e["art"]]
	if st == "hold":
		var f: Array = KICKS[thrown_n % KICKS.size()] if kicks() else FISTS[thrown_n % FISTS.size()]
		var k := clampf(1.0 - next / tick_of(), 0.0, 0.999)
		return [f[0], int(f[1]) + int(k * (int(f[2]) - int(f[1]) + 1)), h.art]
	if end_t >= 0.0:
		var L: Array = AXE if kicks() else LAST
		var i := int(L[1]) + int(end_t * 30.0)
		if i > int(L[2]):
			end_t = -1.0
			return []
		return [L[0], i, h.art]
	return []
