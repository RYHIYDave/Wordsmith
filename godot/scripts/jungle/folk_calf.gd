## THE YOUNG BEAST: a calf of the hills he stands on, playful and terribly heavy. THE SIGN: its head goes down, it rakes the ground twice, the ferns on
## the back lie down before it. Then it comes, in a straight line, over a ledge onto the next back if that touches; it cannot stop, skids, turns,
## shakes its head: that is his time. It does not hate him. BEATEN it does not die: it sits down and bleats, one of the great ones ahead answers,
## and it trots off over the gap after its mother.
extends "res://scripts/jungle/folk.gd"

const SIGN := 1.15
const LOCK := 0.8
const FAST := 9.2
const HALF := 1.12
const NOSE := 2.7
const TAIL := 2.5
const SIDE := 1.6

## (so large a thing does not go white from end to end)
func flash() -> float:
	return 1.35


var line := Vector2.RIGHT
var v := 0.0
var struck := false
var beaten := false
var tries := 0
var _trot := 0.0
var _off := false
var _aloft := false
var _dash := false
var _thin := 1.0
var _path := PackedInt32Array()
var _path_t := 0.0


func _init() -> void:
	kind = "calf"
	clip = "stand"


func begin(m) -> void:
	look(m.face, 0.0)


func head() -> float:
	return 104.0


func notice() -> float:
	return 9.0


func weight() -> float:
	return 3.0


## (it gives way to nobody, and shoves nobody by standing: _body does)
func aloft(_m) -> bool:
	return true


func reachable(m) -> bool:
	return not beaten and not S._climb.has(m)


func takes(_m) -> float:
	return 1.35 if act in ["skid", "shake"] else 1.0


## Its life never runs out: at the last of it it has had enough.
func life_floor(m) -> float:
	if not beaten and m.life <= 1.0:
		_beaten(m)
	return 1.0


func _beaten(m) -> void:
	beaten = true
	S.lie = 0.0
	begin_act(m, "sit", "sit")
	m.clear_afflictions()
	m._bar = 0.0
	S.sfx.play("deer_hurt", 0.0)
	S.sfx.play("slab_quake", -4.0)
	S.hero.kick(2.5)
	m.mgr.perils.drop(m)
	if S.hero.has_method("killed"):
		S.hero.killed(m)
	if m.mgr.loot != null:
		m.mgr.loot.on_kill(m)


func step(m, dt: float, hero) -> void:
	if not posed.is_empty():
		return
	if beaten:
		m.life = 1.0
		at += dt
		_goes_home(m, dt, hero)
		m.state = "act"
		_body(m, hero)
		return
	super(m, dt, hero)
	_body(m, hero)


func broken(m) -> void:
	super(m)
	S.lie = 0.0
	play("stand")


func _open(m, w: Vector2) -> bool:
	return m.mgr.map.fits(w.x, w.y, 0.4)


func acts(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	match act:
		"sign":
			ct = minf(at / SIGN, 0.99)
			if at < LOCK:
				look(to, 0.55)
				line = to.normalized()
			S.lie = minf(1.0, at / 0.6)
			S.lie_way = signf(Iso.to_screen(line.x, line.y).x)
			for q in [0.3, 0.72]:
				if at >= SIGN * q and at - dt < SIGN * q:
					S.sfx.play("step_gravel", 2.0)
					S.sfx.play("dragon_breath", -9.0)
					S.kicked_up(m.world + line * 1.0, -line, 12)
			if at >= SIGN:
				begin_act(m, "charge", "charge")
				look(line, 0.0)
				v = 3.0
				struck = false
				S.sfx.play("colossus_growl", -3.0)
			return
		"charge":
			v = minf(FAST, v + dt * 26.0)
			S.lie = 1.0
			var on_: bool = _open(m, m.world + line * (NOSE + 0.4))
			_runs(m, dt, hero)
			if fmod(at, 0.19) < dt:
				S.sfx.play("slab_quake", -9.0)
				S.hero.kick(1.2)
				S.kicked_up(m.world - line * 1.5, -line, 6)
			# (it runs on past him, till the ground ends)
			# (nor does it stop with its hindquarters still over the gap)
			var b: int = m.get_meta("b", 7)
			var hangs: bool = at < 2.6 and not S.inside(b, S.on_back(b, m.world - line * 2.2), 0.2) and _open(m, m.world + line * 1.9)
			if hangs and at > 0.4:
				return
			if not on_ or at > 1.9 or (at > 0.5 and (hero.world - m.world).dot(line) < -3.2):
				begin_act(m, "skid", "skid")
				S.sfx.play("ledge_crumble", 0.0)
				S.sfx.play("deer_aggro", -4.0)
			return
		"skid":
			v = move_toward(v, 0.0, dt * 15.0)
			if _open(m, m.world + line * 1.7):
				_runs(m, dt, hero)
			else:
				v = 0.0
			S.lie = maxf(0.0, S.lie - dt * 2.0)
			if v > 1.0:
				S.kicked_up(m.world + line * 1.8, line, 3)
			if at > 0.75:
				begin_act(m, "shake", "shake")
				S.sfx.play("owl_ruffle", -2.0)
				S.leaves(m.world + line * 1.6, 12)
			return
		"shake":
			S.lie = maxf(0.0, S.lie - dt * 2.0)
			if at > 1.5:
				end_act(m, 0.25)
				play("stand")
			return
	if not hero.alive:
		play("stand")
		return
	look(to, 0.55)
	# (HE IS ON THE NEXT BACK: it gives its sign as the two close, and runs as they touch; never so late that it would be left on the ledge)
	var b_: int = m.get_meta("b", 7)
	if b_ != S.on and S.on >= 0:
		if cd <= 0.0 and _time_to_go(m, b_, hero):
			tries = 0
			_trot = 0.0
			begin_act(m, "sign", "sign")
			S.sfx.play("deer_aggro", -2.0)
			return
		# (till then it waits behind the ledge, on its own back)
		var post := _behind(m, b_)
		if m.world.distance_to(post) > 0.7:
			go(m, (post - m.world).normalized(), 3.6, dt, 0.35)
			look(post - m.world)
			play("walk")
		else:
			play("stand")
		return
	# (no straight run at him from here, a ledge's corner between: it trots round to where there is one)
	if cd <= 0.0 and not _clear_run(m, to.normalized(), minf(d - 0.6, 5.0)) and _trot < 5.0:
		_trot += dt
		var v_ := to_him(m, hero)
		go(m, v_, 3.6, dt, 0.35)
		look(v_)
		play("walk")
		return
	# (never so near that it could not get going)
	if cd <= 0.0 and (d > 3.4 or tries > 40) and d < 13.0:
		tries = 0
		_trot = 0.0
		begin_act(m, "sign", "sign")
		S.sfx.play("deer_aggro", -2.0)
		return
	tries += 1 if cd <= 0.0 else 0
	var back_: Vector2 = -to.normalized() if d < 4.2 else to.normalized()
	if d > 9.0 or (d < 4.2 and _open(m, m.world + back_ * 1.8)):
		go(m, back_, 1.7, dt, 0.4)
		play("walk")
	else:
		play("stand")


## Behind the ledge that leads to where he is, whole on its own back.
func _behind(m, b: int) -> Vector2:
	for W in S.P["ways"]:
		if W[0] == b and W[2] == S.on:
			return S.now_at(b, float(S.P["backs"][b]["far"][W[1]]["f"]), -0.4)
		if W[2] == b and W[0] == S.on:
			return S.now_at(b, float(S.P["backs"][b]["near"][W[3]]["f"]), 0.4)
	return m.world


## Whether a sign given now ends in a run that gets it whole onto his back while the two touch.
func _time_to_go(m, b: int, hero) -> bool:
	var to: Vector2 = hero.world - m.world
	if to.length() > 20.0:
		return false
	var d := to.normalized()
	for e in S.P["ways"].size():
		var W: Array = S.P["ways"][e]
		var on_: bool = W[0] == b and W[2] == S.on
		if not on_ and not (W[2] == b and W[0] == S.on):
			continue
		var L: Dictionary = S.P["backs"][b]["far" if on_ else "near"][W[1 if on_ else 3]]
		# (its line lies along the ledge)
		var q: Vector2 = S.on_back(b, m.world)
		var r: Vector2 = S.on_back(b, m.world + d)
		var k_: float = (float(L["end"]) - q.y) / (r.y - q.y) if absf(r.y - q.y) > 0.05 else -1.0
		if k_ < 0.0 or absf(q.x + (r.x - q.x) * k_ - float(L["f"])) > 0.8 or not _clear_run(m, d, k_ - 0.6):
			continue
		# (the other's edge there by when it looks for it, and till it is past the ledge's end, and its own length and a little more onto the other)
		var there: float = SIGN + 0.18 + maxf(0.0, k_ - 3.2) / FAST
		return S.way_at(e, S.u + there)["g"] <= 0.0 and S.way_at(e, S.u + there + 8.4 / FAST)["g"] <= 0.0
	return false


func _clear_run(m, d: Vector2, long: float) -> bool:
	var k := 0.8
	while k < long:
		if not _open(m, m.world + d * k):
			return false
		k += 0.8
	return true


## So large a thing never hides him: with him behind it, it thins.
func shown(m) -> Dictionary:
	# (OVER A LEDGE IT LEAPS, forelegs first: a root is narrower than it stands)
	var b: int = m.get_meta("b", 7)
	var goes: bool = (act == "charge" or clip == "charge") and not S.inside(b, S.on_back(b, m.world), 1.1)
	high = move_toward(high, 40.0 if goes else 0.0, m.get_process_delta_time() * (230.0 if goes else 190.0))
	if not goes and _aloft and high <= 0.0:
		S.sfx.play("slab_quake", 0.0)
		S.hero.kick(2.0)
		S.kicked_up(m.world, way, 14)
	_aloft = high > 0.0
	var out := super(m)
	if S.hero != null and is_instance_valid(S.hero) and not _pic.is_empty():
		var h: Vector2 = S.hero.position - m.position
		var hides: bool = act != "charge" and act != "skid" and h.y < 0.0 and Rect2(_pic[5] + 14.0, _pic[6] + 10.0, _pic[3] - 28.0, _pic[4]).has_point(h - Vector2(0, 34))
		_thin = move_toward(_thin, 0.42 if hides else 1.0, m.get_process_delta_time() * 5.0)
		node.self_modulate.a *= _thin
	return out


## On its line; whoever is in its way is thrown out of it, once.
func _runs(m, dt: float, hero) -> void:
	var to: Vector2 = m.world + line * v * dt
	if _open(m, to):
		m.world = to
	var h: Vector2 = hero.world - m.world
	var side_ := h.dot(line.orthogonal())
	if not struck and v > 3.0 and hero.alive and h.dot(line) > -1.6 and h.dot(line) < NOSE + 0.25 and absf(side_) < HALF + 0.12:
		struck = true
		m.harm_hero(hero, m._roll())
		hero.knock((line * 0.75 + line.orthogonal() * (1.0 if side_ >= 0.0 else -1.0)).normalized(), 2.5)
		hero.kick(5.0)
		S.sfx.play("golem_boulder", 0.0)
		S.sfx.play("heavyKick", -2.0)
		dust(hero.world, 14)


## Nobody walks through it: he is set beside it.
func _body(m, hero) -> void:
	var h: Vector2 = hero.world - m.world
	var f: float = h.dot(way)
	var l: float = h.dot(way.orthogonal())
	if f < -TAIL or f > NOSE - 0.2 or absf(l) >= SIDE or m.get_meta("b", -1) != S.on:
		return
	var out: Vector2 = way.orthogonal() * (signf(l) if l != 0.0 else 1.0) * (SIDE - absf(l))
	hero.world = m.mgr.map.slide(hero.world, 0.25, out)


func _goes_home(m, dt: float, hero) -> void:
	if act == "sit":
		if at > 0.8:
			begin_act(m, "bleat", "bleat")
			S.sfx.play("deer_hurt", 2.0)
		return
	if act == "bleat":
		if at >= 1.0 and at - dt < 1.0:
			play("bleat", true)
			S.sfx.play("deer_aggro", 1.0)
		if at >= 1.7 and at - dt < 1.7:
			# (one of the great ones ahead)
			S.sfx.play("colossus_call" if not S.sfx._takes_of("colossus_call").is_empty() else "colossus_growl", 2.0)
			S.hero.kick(1.5)
			S._flock(9)
		if at > 3.0:
			begin_act(m, "home", "walk")
		return
	# (after its mother: to the ledge, over as they touch, along her back to her neck, and out of sight)
	var i: int = m.get_meta("b", 7)
	if i == 9 and m.world.distance_to(hero.world) > 15.0 or at > 45.0:
		S.send_off(m)
		return
	var e: int = S._edge_at["%d far 0" % i] if i != 9 else -1
	var L: Dictionary = S.P["backs"][i]["far"][0] if i != 9 else {}
	var target: Vector2 = S.now_at(9, 22.4, 0.0)
	if i == 9 and (_off or m.world.distance_to(target) < 1.6):
		# (down her neck, out of sight)
		_off = true
		seen = maxf(0.0, seen - dt * 1.4 - m.get_process_delta_time() * 5.0)
		if seen <= 0.0:
			S.send_off(m)
		return
	if i != 9:
		var q: Vector2 = S.on_back(i, m.world)
		target = S.now_at(i, L["f"], -2.6)
		if absf(q.x - float(L["f"])) < 0.9 and q.y < -1.6:
			var W: Array = S.P["ways"][e]
			var g: Dictionary = S.P["backs"][W[2]]["near"][W[3]]
			if S.touching(e) and S.way_at(e, S.u)["k"] < 0.25:
				_dash = true
			if not _dash or not S.touching(e):
				_dash = false
				play("stand")
				look(S.now_at(W[2], float(g["f"]), 2.0) - m.world)
				return
			target = S.now_at(W[2], float(g["f"]), 2.0)
	var way_: Vector2 = target - m.world
	if i == 9 and way_.length() > 2.0:
		_path_t -= dt
		if _path_t <= 0.0:
			_path_t = 1.5
			_path = m.mgr.flow_to(target)
		var f: Vector2 = m.mgr.flow_dir(m.world, _path)
		if f != Vector2.ZERO:
			way_ = f
	if i == 9 and not S.inside(9, S.on_back(9, m.world), 1.1) and _dash:
		way_ = S.now_at(9, S.on_back(9, m.world).x, 0.0) - m.world
	elif i == 9:
		_dash = false
	go(m, way_.normalized(), 9.4 if _dash else 4.4, dt, 0.35)
	look(way_)
	play("charge" if _dash else "walk")
	if fmod(at, 0.33) < dt and m.world.distance_to(hero.world) < 9.0:
		S.sfx.play("slab_quake", -16.0)
