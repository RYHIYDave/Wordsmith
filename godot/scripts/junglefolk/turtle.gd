## THE OLD TURTLE: a mossed stone in the ford with a tree on it, till somebody steps too near. She stands up a leg at a time, the water runs off her. THE BEAK: her neck draws back, far, and it
## shuts like a gate on what is before her; and then it lies there a moment, out of her shell, all neck: THE TIME TO STRIKE (`takes`). THE SPIN: head and feet go in, the shell drops, and turns, and
## comes; it goes off the bank like a stone in a game, and whoever is in its way flies, one of her own side too. After it she is dizzy. In her shell little reaches her.
## Under the tree stands a chest. When she lies down for the last time, the old wall on her gives, and the lid goes up.
extends "res://scripts/junglefolk/folk.gd"

const GAIT := {"pace": 0.515, "cycle": 1.6, "setOff": 0.0, "halt": 0.0, "stopAt": 2.3, "slack": 0.5, "trueBack": true}
const IN := 24.0 / 30.0
const SPINS := 1.55
const OUT := 36.0 / 30.0
const ACTS := [
	{"id": "jungle:beak", "clip": "attack", "long": 48.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 3.3},
	{"id": "jungle:spin", "clip": "shut", "long": IN + SPINS + OUT, "hit": IN, "dmg": 1.15, "cooldown": 8.5, "first": 3.2, "after": 0.7, "near": 0.0, "far": 7.5},
]
## (her beak: from, to before her, half as wide; she turns no more after)
const LANE := {"from": 1.1, "to": 3.45, "half": 0.62, "fixed": 13.0 / 30.0}
const WIDE := 1.7
const SPEED := 3.4
## (how near one may come to the stone; how far from its place she goes)
const NEAR := 2.7
const ROOM := 9.0
const RISES := 64.0 / 30.0
var _top: Sprite2D = null
static var _back = null


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`how`: "lies", "rises", "up"; `turn`: which way round her back is as it spins; `v` how it goes)
func spawned(m) -> void:
	a1 = {"how": "lies", "t": 0.0, "home": m.world, "turn": 0.0, "v": Vector2.ZERO, "hit": {}, "lane": false}


## (monster.gd _show: one as large as she is does not go white from her feet to the tree on her)
func flash_k(_m) -> float:
	return 0.2


## (asleep she is a stone: nothing over her, nobody's foe till he is near)
func still(m) -> bool:
	return str(a1.get("how", "")) == "lies" and not m.dead


## (and nothing marks her as one, till she stirs)
func reachable(m) -> bool:
	return not still(m)


func _spin_t() -> float:
	return float(act["t"]) - IN if act != null and int(act["i"]) == 1 else -1.0


# --- her pictures ---

func shown(m) -> Dictionary:
	super.shown(m)
	var own := {}
	if m.dead:
		own = at_frame(m, "die", m._dead_for)
	elif str(a1["how"]) == "lies":
		own = {"list": "rest", "i": 1 if fposmod(m._anim_t + 1.0, 3.7) < 0.13 else 0}
	elif str(a1["how"]) == "rises":
		own = at_frame(m, "rise", float(a1["t"]))
	elif act != null and int(act["i"]) == 1:
		var t: float = act["t"]
		own = at_frame(m, "shut", t) if t < IN + SPINS else at_frame(m, "open", t - IN - SPINS)
	_dress(m, own)
	return own


func _dress(m, own: Dictionary) -> void:
	if _back == null:
		_back = figure("jungle_turtle_top")
	if not _back.whole():
		_back.fetch()
		return
	if _top == null:
		_top = Sprite2D.new()
		_top.centered = false
		_top.show_behind_parent = true
		m._sprite.add_child(_top)
	_top.material = m._sprite.material
	_top.self_modulate = m._sprite.self_modulate
	var list: String = own.get("list", m._list)
	var L: Dictionary = info()["jungle_turtle"]["top"]
	if not L.has(list):
		return
	var v := side_of(m)
	var R: Array = L[list][v]
	var i := int(own["i"]) if own.has("i") else floori(m._anim_t * FPS)
	i = posmod(i, R.size()) if list in ["idle", "walk"] else clampi(i, 0, R.size() - 1)
	var q: Array = R[i]
	var s := _spin_t()
	var f: Dictionary
	if s >= 0.0 and s < SPINS:
		# (sixteen ways round, four from each side)
		var k := posmod(roundi(float(a1["turn"]) / (PI / 8.0)), 16)
		var d: Vector2 = [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)][k / 4]
		f = _back.frame(d.x, d.y, "spin", k % 4)
	else:
		f = _back.frame(m.face.x, m.face.y, "still", int(q[2]))
	_top.texture = f["tex"]
	_top.position = Vector2(q[0], q[1]) + f["offset"]


# --- what she does ---

func tick(m, dt: float, dist: float, hero) -> bool:
	match str(a1["how"]):
		"lies":
			m.state = "chase"
			if hero.alive and dist < NEAR:
				a1["how"] = "rises"
				a1["t"] = 0.0
				voice(m, "jun_tur_wake", 1.0, 1.0)
				hero.kick(3.0)
				splash(m, m.world, 26, 90.0)
			return true
		"rises":
			var t0: float = a1["t"]
			a1["t"] = t0 + dt
			for at in [0.42, 0.98]:
				if crossed(t0, t0 + dt, at):
					hero.kick(4.0)
					splash(m, m.world + m.face * (0.9 if at < 0.6 else -0.9), 18, 70.0)
			if crossed(t0, t0 + dt, 0.5):
				leaves(m, m.world - Vector2(0.4, 0.4), 16, 120.0)
			if t0 + dt >= RISES:
				a1["how"] = "up"
				m._cd = 0.25
				_to("stand")
			return true
	# (her foot, at each step she takes)
	if m.state != "act" and mode == "walk":
		var b := gt
		if floori(b / (float(GAIT["cycle"]) / 4.0)) != int(a1.get("foot", -1)):
			a1["foot"] = floori(b / (float(GAIT["cycle"]) / 4.0))
			voice(m, "jun_tur_step", 0.7, 0.2)
			splash(m, m.world + m.face * randf_range(-0.9, 1.0), 6, 26.0)
	return false


func can(m, a: Dictionary, dist: float, _los: bool) -> bool:
	return a["id"] != "jungle:spin" or dist > 1.6 or m.life < m.max_life * 0.7


func start(m, a: Dictionary, hero) -> void:
	a1["lane"] = false
	a1["hit"] = {}
	if a["id"] == "jungle:beak":
		voice(m, "jun_tur_wind", 1.0, 0.5)
	else:
		voice(m, "jun_tur_in", 1.0, 0.5)
		a1["turn"] = m.face.angle()
		a1["v"] = Vector2.ZERO
		m.mgr.perils.mark(m.world.x, m.world.y, WIDE, IN, m)
		hero.kick(1.5)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var hit: float = a["hit"]
	if a["id"] == "jungle:beak":
		if t1 < float(LANE["fixed"]):
			if hero.alive and hero.world.distance_to(m.world) > 0.1:
				m.face = turned(m.face, hero.world - m.world, dt * 3.4)
		elif not a1["lane"]:
			a1["lane"] = true
			m.mgr.perils.lane(m, m.world + m.face * float(LANE["from"]), m.world + m.face * float(LANE["to"]), float(LANE["half"]), hit - t1)
		if crossed(t0, t1, hit - 0.075):
			voice(m, "jun_tur_snap", 1.0, 0.2)
		if crossed(t0, t1, hit):
			m.mgr.perils.drop(m, ["lane"])
			splash(m, m.world + m.face * 2.9, 14, 60.0)
			hero.kick(3.0)
			for o in [hero] + m.mgr.list:
				if o == m or not is_instance_valid(o) or (o != hero and (o.dead or away(o))):
					continue
				var rel: Vector2 = o.world - m.world
				var on := rel.dot(m.face)
				if on < 0.4 or on > float(LANE["to"]) + 0.2 or absf(rel.dot(Vector2(m.face.y, -m.face.x))) > float(LANE["half"]) + 0.2:
					continue
				if o == hero:
					hit_hero(m, hero, float(a["dmg"]), m.face, 1.0, 7.0)
				else:
					_throws(m, o, m.face)
		return
	# THE SPIN
	var s0 := t0 - IN
	var s1 := t1 - IN
	if crossed(t0, t1, 9.0 / 30.0):
		hero.kick(4.0)
		splash(m, m.world, 22, 70.0)
	if crossed(t0, t1, IN):
		voice(m, "jun_tur_spin", 1.0, 0.5)
		a1["v"] = (hero.world - m.world).normalized() * 0.4 if hero.world.distance_to(m.world) > 0.1 else m.face
	if s1 >= 0.0 and s0 < SPINS:
		# (quicker and quicker, and slower at the end)
		var k := clampf(s1 / 0.7, 0.0, 1.0) * clampf((SPINS - s1) / 0.35, 0.15, 1.0)
		a1["turn"] = float(a1["turn"]) + dt * (6.0 + 22.0 * k)
		var v: Vector2 = a1["v"]
		var to: Vector2 = (hero.world - m.world).normalized()
		v = (v.normalized() if v.length() > 0.01 else to).slerp(to, clampf(dt * 1.5, 0.0, 1.0)) if v.normalized().dot(to) > -0.95 else v.normalized()
		v = v.normalized() * SPEED * k * m.slow()
		if (m.world + v * dt).distance_to(a1["home"]) > ROOM and v.dot(a1["home"] - m.world) < 0.0:
			v = v.bounce((a1["home"] - m.world).normalized())
			_knocks(m, hero)
		var was: Vector2 = m.world
		var nx: bool = m.mgr.clear(m.world.x + v.x * dt + signf(v.x) * 0.7, m.world.y, 0.4)
		var ny: bool = m.mgr.clear(m.world.x, m.world.y + v.y * dt + signf(v.y) * 0.7, 0.4)
		if not nx or not ny:
			v = Vector2(v.x if nx else -v.x, v.y if ny else -v.y)
			_knocks(m, hero)
		went(m, v * dt, 0.42)
		a1["v"] = v if m.world != was or v.length() < 0.1 else -v
		if fposmod(s1, 0.12) < dt:
			splash(m, m.world - v.normalized() * 1.1, 7, 44.0)
		_mows(m, a, hero)
	if crossed(t0, t1, IN + SPINS - 0.3):
		voice(m, "jun_tur_spin_end", 1.0, 0.5)
		# (she comes out of it as her back happens to stand)
		m.face = Vector2.from_angle(roundf(float(a1["turn"]) / (PI / 2.0)) * PI / 2.0)


## (off the bank: a jolt, and round the other way)
func _knocks(m, hero) -> void:
	if float(a1.get("knock", -9.0)) > m.mgr.perils._clock - 0.25:
		return
	a1["knock"] = m.mgr.perils._clock
	voice(m, "jun_tur_hit", 1.0, 0.1)
	stones(m, m.world + (a1["v"] as Vector2).normalized() * 1.2, 5, 36.0)
	hero.kick(3.0)


## Whoever her shell comes to: once, and again only half a second later.
func _mows(m, a: Dictionary, hero) -> void:
	var now: float = m.mgr.perils._clock
	var H: Dictionary = a1["hit"]
	for o in [hero] + m.mgr.list:
		if o == m or not is_instance_valid(o) or (o != hero and (o.dead or away(o))):
			continue
		var d: Vector2 = o.world - m.world
		if d.length() > WIDE or now - float(H.get(o.get_instance_id(), -9.0)) < 0.55:
			continue
		H[o.get_instance_id()] = now
		var way: Vector2 = (d.normalized() + (a1["v"] as Vector2).normalized() * 0.6).normalized() if d.length() > 0.01 else m.face
		if o == hero:
			if hit_hero(m, hero, float(a["dmg"]), way, 1.5, 7.0):
				voice(m, "jun_tur_hit", 1.0, 0.1)
		else:
			_throws(m, o, way)


func _throws(m, o, way: Vector2) -> void:
	o.hurt(o.max_life * 0.6)
	if not o.dead and o.r < 0.7:
		o.thrown = {"vx": way.x * 7.0, "vy": way.y * 7.0, "t": 0.28}
	voice(m, "jun_tur_hit", 0.8, 0.1)


## HOW MUCH OF A BLOW IS FELT: her neck out of her shell, more; all of her in it, little.
func takes(_m, dmg: float, _skill: int, _dot: bool) -> float:
	if str(a1["how"]) != "up":
		return maxf(1.0, dmg * 0.4)
	if act != null:
		var t: float = act["t"]
		if int(act["i"]) == 0 and t > 19.0 / 30.0 and t < 38.0 / 30.0:
			return dmg * 1.6
		if int(act["i"]) == 1 and t > 0.25 and t < IN + SPINS + 0.2:
			return maxf(1.0, dmg * 0.35)
	return dmg


func end(m, a: Dictionary, _hero) -> void:
	if a["id"] == "jungle:spin":
		m._cd = maxf(m._cd, 0.8)


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["warn", "lane", "mark"])


func rings(m, _dmg: float, _crit: bool) -> void:
	voice(m, "jun_tur_hit", 0.8, 0.09)
	if randf() < 0.3:
		stones(m, m.world - m.face * 0.2, 2, 60.0)


func died(m) -> void:
	m.mgr.perils.drop(m, ["warn", "lane", "mark"])
	voice(m, "jun_tur_die", 1.0, 1.0)
	m.mgr.after(0.55, func() -> void:
		if is_instance_valid(m):
			splash(m, m.world, 30, 90.0)
			leaves(m, m.world, 26, 130.0)
			if m.mgr.hero != null:
				m.mgr.hero.kick(6.0))
	m.mgr.after(1.05, func() -> void:
		if is_instance_valid(m):
			stones(m, m.world - Vector2(0.8, 0.8), 9, 60.0)
			var loot = m.mgr.loot
			if loot != null:
				m.mgr.sfx.play("chest", linear_to_db(0.9))
				loot.from_chest(m.world + m.face * 0.4 + Vector2(0.9, 0.9), false))
