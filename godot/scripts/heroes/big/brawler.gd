## THE BRAWLER'S BIG MOVE: A HUNDRED FISTS, a channel (aimed_move.gd; his words, 13 Dec 2026: “Let's do hundred fists.  Need a kick option for the talent tree”). Eight punches a second,
## three seconds at most, each 35% of his tap to everything in a short cone 1.6 tiles before him; he pushes on a tile a second, the thumb steers him. Lifted, or its time up: an
## uppercut, 250%, that throws the one before him into the air.
##   TWIN: each punch lands twice, each at its share; OF ECHOES the uppercut comes again, weaker.
##   His pictures till his own are painted: his jab, cross and hook round their blows, and his uppercut.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "HUNDRED FISTS", "verb": "THROW A HUNDRED FISTS", "icon": "vetpunch",
	"kind": "channel", "longest": 3.0, "mark": "line", "reach": 1.6, "turn": 5.0, "still": 0.5, "braced": true, "mana": 10.0, "cast": "melee",
	"sound_in": ["swing", -8.0],
}
const N := {"tick": 0.125, "dmg": 0.35, "cos": 0.5, "push": 1.0, "last": 2.5, "last_at": 0.1, "nudge": 0.12}
## (list, first and last picture: round the blow of his jab, cross and hook; his uppercut from just before it lands)
const FISTS := [[58, 10, 13], [59, 11, 14], [58, 10, 13], [60, 12, 15]]
const LAST := [65, 12, 40]

var next := 0.0
var thrown_n := 0


func began() -> void:
	next = 0.05
	thrown_n = 0


func tick_of() -> float:
	return float(N["tick"])


func pour(dt: float) -> void:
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
	var on := before_him(float(D["reach"]) * float(h.loadout.r(2)["size"]), float(N["cos"]))
	for i in on.size():
		for c in int(h.loadout.r(2)["count"]):
			strike(on[i], float(N["dmg"]), i > 2)
		if not on[i].dead and not on[i].boss:
			on[i].throw_from(on[i].world - h.face, float(N["nudge"]), 0.06)
	if on.is_empty():
		h.sfx.play("punchWhoosh", -9.0)
	else:
		h._landed_on(2)
		h.sfx.play("jab", -6.0)
		h.kick(0.8)


func ended(broken: bool) -> void:
	if broken:
		return
	h.sfx.play("haymaker", -4.0)
	h._after(float(N["last_at"]), last_blow)


func last_blow() -> void:
	var on := before_him(float(D["reach"]) + 0.4, 0.3)
	on.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	if on.is_empty():
		return
	var m = on[0]
	strike(m, float(N["last"]))
	h._landed_on(2)
	h.sfx.play("hit", 0.0)
	h.kick(4.0)
	stones(m.world, 5, h.face, 120.0, 7.0)
	if not m.dead:
		h.kit._pop_up(m)
	if float(h.loadout.r(2)["echo"]) > 0.0:
		var k := float(N["last"]) * float(h.loadout.r(2)["echo"])
		h._after(0.3, func() -> void:
			if hittable(m):
				strike(m, k))


func picture(side: int) -> Array:
	if not list_of("big_on").is_empty():
		return super(side)
	if st == "hold":
		var f: Array = FISTS[thrown_n % FISTS.size()]
		var k := clampf(1.0 - next / tick_of(), 0.0, 0.999)
		return [f[0], int(f[1]) + int(k * (int(f[2]) - int(f[1]) + 1)), h.art]
	if end_t >= 0.0:
		var i := int(LAST[1]) + int(end_t * 30.0)
		if i > int(LAST[2]):
			end_t = -1.0
			return []
		return [LAST[0], i, h.art]
	return []
