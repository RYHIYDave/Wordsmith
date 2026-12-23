## WHAT THE CAMP'S PEOPLE HAVE IN COMMON over what the herd's have (folk.gd): when each blow shows which picture (the table baked beside the pictures, the same the force
## card was measured by), out from under the falling tree, a way straight to a foe who is not the hero, and that he is told who struck.
extends "res://scripts/jungle/folk.gd"

const Monster_ := preload("res://scripts/monster.gd")
const FLEES := 4.3
var run_clip := "run"
var walk_clip := "walk"
## (one who never looks up)
var deaf := false
var gone_ := 0.0
var hit_ := false
var did_ := {}
var up_ := 0.0


func reachable(_m) -> bool:
	return true


func aloft(_m) -> bool:
	return false


func notice() -> float:
	return 9.0


## How much of a blow it feels.
func takes(m) -> float:
	S.struck(m)
	return 1.0


func pace(m) -> float:
	return super(m) * S.pace_of(m)


func to_him(m, who) -> Vector2:
	return super(m, who) if m.get_meta("at_him", true) else (who.world - m.world).normalized()


func table(c: String) -> Dictionary:
	return info(kind)["times"][c]


## The picture of `c` at `s` seconds into it.
func by_table(c: String, s: float) -> void:
	var K: Array = table(c)["keys"]
	var i := 0
	while i + 1 < K.size() and float(K[i + 1][0]) <= s:
		i += 1
	var f := float(K[i][1])
	if i + 1 < K.size():
		f = lerpf(f, float(K[i + 1][1]), (s - float(K[i][0])) / (float(K[i + 1][0]) - float(K[i][0])))
	ct = (floorf(f + 0.02) + 0.01) / float(info(kind)["clips"][c]["fps"])


func ends(c: String) -> float:
	var K: Array = table(c)["keys"]
	return float(K[K.size() - 1][0])


func now(s: float, dt: float) -> bool:
	return at >= s and at - dt < s


## (its step into the blow, over the last two pictures before it falls)
func step_in(m, c: String, dt: float) -> void:
	var T := table(c)
	var l := float(T["lands"])
	if at >= l - 2.0 / 30.0 and at < l:
		go(m, way, float(T["step"]) * 15.0 / maxf(0.3, pace(m)), dt)


func step(m, dt: float, who) -> void:
	# (each looks up in its own time; then out from under it, unless a blow is on its way, or it is deaf to it, or too heavy to run)
	if act == "" and not deaf and S.under(m.world, 0.35) and float(S.tree["t"]) > 0.9 + 0.28 * (n % 5) and m.state != "sleep":
		cd = maxf(cd, 0.5)
		var o: Vector2 = S.out_of(m.world)
		go(m, o, FLEES, dt, 0.2)
		look(o)
		play(run_clip)
		return
	if act == "" and m.state != "sleep" and up_ <= 0.0 and m.get_meta("waits", false) and S.hero.alive:
		cd = maxf(cd, 0.3)
		go(m, S.wait_way(m), S.WAIT_PACE, dt)
		look(S.hero.world - m.world)
		play(walk_clip)
		up_ = 0.0
		return
	super(m, dt, who)


## (how long what is left of it lies there)
const LIES := 9.0
func lies() -> float:
	return LIES


func shown(m) -> Dictionary:
	if m.dead and m._dead_for > lies() and m._dead_for < Monster_.BODY_LIES - Monster_.BODY_FADES:
		m._dead_for = Monster_.BODY_LIES - Monster_.BODY_FADES
	var r := super(m)
	if node != null and not m.dead and m._flash <= 0.0:
		var k: float = S.dark_at(m.world)
		if k > 0.0:
			node.self_modulate = node.self_modulate.lerp(Color(0.42, 0.38, 0.72, node.self_modulate.a), k * 1.5)
	return r


func say(name: String, db := -6.0) -> void:
	S.sfx.play(name, db)


func in_front(m, w: Vector2, far: float, wide: float) -> bool:
	var h: Vector2 = w - m.world
	return h.length() < far and (h.length() < 0.7 or absf(way.angle_to(h)) < wide)


func died(m) -> void:
	S._foes.erase(m)
	play("die", true)
