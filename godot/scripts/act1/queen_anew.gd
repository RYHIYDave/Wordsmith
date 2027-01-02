## THE CARRION QUEEN PAINTED ANEW (floor 7's boss): the switch, her pictures, her list of colours, her shadow, and what she throws off. OFF till the owner's yes;
## `--queenanew=1` turns it on for a run (anew.gd ROWS). Her painter and her moves: src/art/carrion_anew.ts, _moves.ts (baked by tools/carrion_anew_bake.ts).
## Her rake, her gust, her call and her Eclipse keep act1/queen.gd's times, reaches and numbers; HER OWN HERE, only with the switch on: her walk and her glide, the drop in
## place of her dive, and what she chooses (`ACTS`, `may`, `tick`, `dropping`). Off, queen.gd's as before.
##   HER WARNINGS ARE HERS: her shadow falls over the rock she will strike, its edge torn as her wings are, and in it the rock is already scored by her claws
##   (the rake); the drop is her own shape's shadow and nothing else (`_falling`); for her gust her own fallen feathers lie along its rays, all pointing away from her, and shiver.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const GP := preload("res://scripts/act2/gp.gd")
const Wind := preload("res://scripts/wind_anew.gd")

const DRAWN := "queen_anew"
const SCENES := ["queen_anew_entrance_front", "queen_anew_entrance_frontL"]
const DIR := "res://assets/monsters/"

static var QUEEN_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/queen_anew", "QUEEN_ANEW", false)

## The top of her as she stands, her crown's fire too, game pixels from the floor: over it go her bar and the runes of what she carries (monster.gd _head).
const TOP := 92.0
const HIGH := {"attack": 34.0, "gust": 16.0, "call": 20.0, "eclipse": 22.0}
## How long her sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 350
## Her fall: over the edge, her wing torn loose of it, gone; her feathers up and away (carrion_anew_moves.ts DIE).
const OVER := 0.85
const TORN := 1.62
const GONE := 3.0
const FALL := 4.6
## (what she drops waits so long, seconds: monster.gd)
const DROPS_WAIT := 3.0

# --- HER RULES, painted anew (the owner, 23 Dec 2026, of her film: “I don’t like the walking animation, it’s too much movement, really jerky in the wings.  I’d like a move
# where she flies way up and you see a small shadow that gets bigger as she dives and slams into the ground”) -------------------------------------------------------------------

## Her walk: a step of 1.75 tiles in 14 pictures of 30 a second, two to its round; she goes no faster, whatever word she carries.
const PACE := 3.75
const STEP_T := 14.0 / 30.0
const GAIT := {"pace": PACE, "cycle": 28.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.5, "trueBack": false}
## Further than this she does not walk: one beat and a low glide (its pictures: carrion_anew_moves.ts GLIDE).
const GLIDE := {"from": 3.7, "pace": 7.0, "beat": 10.0 / 30.0, "off": 16.0 / 30.0, "land": 18.0 / 30.0, "brake": 0.3}
## THE DROP (carrion_anew_moves.ts DROP): the one beat; out of the picture; out of reach from; her shadow's first and how long it stands still at the end; how it comes
## after him, tiles a second; what the slam reaches; how long she is stuck in the ground.
const BEAT := 13.0 / 30.0
const GONE_UP := 24.0 / 30.0
const UP := 16.0 / 30.0
const SHADE_AT := 0.95
const STILL := 0.45
const CHASE := 4.1
const R := 2.8
const CRATER := 2.4
const PIC_HIT := 29.0 / 30.0
const PIC_LONG := 72.0 / 30.0
const DROP_HIT := 3.2
const HOME_HIT := 2.3
## Her acts: queen.gd's QN2_ACTS, the drop in place of her dive; her gust ready after 5 s; her flight home by the drop's pictures.
const ACTS := [
	{"id": "queen:rake", "clip": "attack", "long": 56.0 / 30.0, "hit": 32.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.35, "near": 0.0, "far": 3.4},
	{"id": "queen:gust", "clip": "gust", "long": 60.0 / 30.0, "hit": 32.0 / 30.0, "dmg": 0.5, "cooldown": 5.0, "first": 3.0, "after": 0.4, "near": 0.0, "far": 6.0},
	{"id": "queen:drop", "clip": "dive", "long": PIC_LONG + DROP_HIT - PIC_HIT, "hit": DROP_HIT, "dmg": 1.6, "cooldown": 14.0, "first": 6.0, "after": 0.1, "near": 0.0, "far": 16.0,
		"loop": {"at": GONE_UP, "span": 1.0 / 30.0, "extra": DROP_HIT - PIC_HIT}},
	{"id": "queen:call", "clip": "call", "long": 1.7, "hit": 0.8, "dmg": 0.0, "cooldown": 18.0, "first": 5.0, "after": 0.5, "near": 0.0, "far": 16.0},
	{"id": "queen:eclipse", "clip": "eclipse", "long": 90.0 / 30.0, "hit": 52.0 / 30.0, "dmg": 0.9, "cooldown": 30.0, "first": 12.0, "after": 0.5, "near": 0.0, "far": 16.0},
	{"id": "queen:home", "clip": "dive", "long": PIC_LONG + HOME_HIT - PIC_HIT, "hit": HOME_HIT, "dmg": 1.6, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 99.0, "forced": true,
		"loop": {"at": GONE_UP, "span": 1.0 / 30.0, "extra": HOME_HIT - PIC_HIT}},
]


## Whether she may make act `a` now, besides today's rules. HER RAKE IS HER EVERYDAY BLOW, about half of all she does: never a third in a row, and one at least between two of the
## others while he is near enough for it (and it can be made). The drop: on a hero in her reach, or on one who has kept more than 6 tiles off for 2 s (then at once).
static func may(r, _m, a: Dictionary, dist: float) -> bool:
	var kept_off: bool = float(r.a1.get("offT", 0.0)) >= 2.0
	var due: bool = int(r.a1.get("rakes", 0)) < 1 and int(r.a1.get("others", 0)) > 0 and r.cds.size() > 0 and float(r.cds[0]) <= 1.0
	match str(a["id"]):
		"queen:rake":
			return int(r.a1.get("rakes", 0)) < 2
		"queen:gust":
			return not due or dist > 3.4
		"queen:drop":
			return kept_off or (not due and dist <= 5.5) or (FromFar.one(_m.mgr.hero) and bool(r.a1.get("nowhere", false)))
		"queen:call", "queen:eclipse":
			return not due
	return true


static func begun(r, m, a: Dictionary) -> void:
	r.a1["rakes"] = int(r.a1.get("rakes", 0)) + 1 if a["id"] == "queen:rake" else 0
	r.a1["others"] = 0 if a["id"] == "queen:rake" else int(r.a1.get("others", 0)) + 1
	if a["id"] in ["queen:drop", "queen:home"]:
		r.act["from"] = m.world


## A move made: after every second one she is somewhere else.
static func ended(r, m, a: Dictionary) -> void:
	if a["id"] == "queen:home":
		r.a1["home"] = 1
		return
	r.a1["made"] = int(r.a1.get("made", 0)) + 1
	r.a1["nowhere"] = false
	r.a1["quietT"] = 0.0
	r.a1["hx"] = m.world.x
	r.a1["hy"] = m.world.y
	r.a1["roamT"] = 0.0 if int(r.a1["made"]) % 2 == 0 else 0.7


## A step of her while she makes no act (queen.gd tick, its rules and hers): true if it is all she does.
static func tick(r, m, dt: float, dist: float, hero) -> bool:
	var a1: Dictionary = r.a1
	a1["offT"] = float(a1.get("offT", 0.0)) + dt if dist > 6.0 else 0.0
	var spot := Vector2(a1["hx"], a1["hy"])
	var going: bool = r.mode == "walk" or r.mode == "glide"
	if m.world.distance_to(spot) <= 0.4 and not going:
		m.world = spot
	if m.state == "act":
		return false
	var A: Array = r.acts()
	if r.cds.size() != A.size():
		r.cds = []
		for a in A:
			r.cds.append(float(r.fear_a(m, a, "first")) * randf_range(0.7, 1.2))
	for k in r.cds.size():
		r.cds[k] -= dt
	m.state = "chase"
	# (from_far.gd, off: she never leaves one who keeps off in peace for long, whatever way she is on)
	a1["quietT"] = float(a1.get("quietT", 0.0)) + dt
	if FromFar.one(m.mgr.hero) and float(a1["quietT"]) > (1.5 if r.home_for_good() else 4.0) and dist > 3.4 and not going:
		a1["nowhere"] = true
		r.cds[2] = minf(float(r.cds[2]), 0.0)
	if going and a1.has("go"):
		_going(r, m, dt)
		return true
	if m.world.distance_to(spot) > 0.4:
		_set_off(r, m, spot)
		return true
	if r.mode != "stand":
		r._to("stand")
	if not r.home_for_good():
		if m.life <= r.last_of(m):
			return false
		a1["roamT"] = float(a1.get("roamT", 1.0)) - dt
		# (he keeps far off and her drop is ready: she stands and watches him, and it comes)
		if dist > 6.0 and float(r.cds[2]) <= 0.0:
			a1["roamT"] = maxf(float(a1["roamT"]), 0.1)
		if float(a1["roamT"]) <= 0.0:
			a1["roamT"] = randf_range(0.5, 1.0)
			var to = _next_spot(r, m, hero, dist)
			if to != null:
				a1["hx"] = to.x
				a1["hy"] = to.y
				_set_off(r, m, to)
				return true
			# (from_far.gd, off: on the narrow path there is no place to stand nearer to him: she drops on him, at once)
			if FromFar.one(m.mgr.hero) and dist > 3.4:
				a1["nowhere"] = true
				r.cds[2] = minf(float(r.cds[2]), 0.0)
	if r._any_ready(m, dist, hero):
		for k in r.cds.size():
			r.cds[k] += dt
		return false
	r.gt += dt
	if dist > 0.01:
		m.face = (hero.world - m.world) / dist
	return true


## Where she goes next: near him; one time in three, or when he is far, a long way (a glide), across him if it can be.
static func _next_spot(r, m, hero, dist: float):
	var g: Dictionary = r.BG.of(m.mgr.map.depth)
	if not g.has("area"):
		return null
	r.a1["roams"] = int(r.a1.get("roams", 0)) + 1
	var long: bool = int(r.a1["roams"]) % 3 == 0 or dist > 5.0
	# (round him: two to four steps at the distance she is, one way or the other)
	if not long and dist >= 1.9 and dist <= 3.4:
		var h0: Vector2 = hero.world
		var turn := 2.0 * asin(PACE * STEP_T * 0.5 / dist) * (1.0 if randf() < 0.5 else -1.0)
		for sign_ in [1.0, -1.0]:
			var way: Array = []
			var at0: float = (m.world - h0).angle()
			for i in range(1, randi_range(2, 4) + 1):
				var q := h0 + Vector2.from_angle(at0 + turn * sign_ * i) * dist
				if not r._clear_round(m, q, 0.6):
					break
				way.append(q)
			if way.size() >= 2:
				var first: Vector2 = way.pop_front()
				r.a1["way"] = way
				return first
	var E: Dictionary = g["area"]
	var RR := maxf(float(E["rx"]), float(E["ry"])) * 1.2 + 2.0
	var h: Vector2 = hero.world
	var near: Array = []
	var far: Array = []
	var y := float(E["y"]) - RR
	while y <= float(E["y"]) + RR:
		var x := float(E["x"]) - RR
		while x <= float(E["x"]) + RR:
			var p := Vector2(x, y)
			var dh := p.distance_to(h)
			var dm: float = p.distance_to(m.world)
			if dh >= 1.6 and dh <= 3.2 and dm >= 1.6 and dm <= 8.0 and r._clear_round(m, p, 0.8) and m.mgr.sees(p, h):
				if dm <= 3.5:
					near.append(p)
				elif dm >= 4.2:
					far.append(p)
			x += 0.5
		y += 0.5
	var from: Array = far if (long and not far.is_empty()) or near.is_empty() else near
	return null if from.is_empty() else from[randi() % from.size()]


## She sets off for `to`: so many whole steps, or a glide.
static func _set_off(r, m, to: Vector2) -> void:
	var d: float = m.world.distance_to(to)
	var u: Vector2 = (to - m.world) / maxf(d, 1e-6)
	if d > float(GLIDE["from"]):
		r._to("glide")
		# (gathering way over `off` less `beat`, and losing it over `brake`)
		var ends := float(GLIDE["pace"]) * 0.5 * (float(GLIDE["off"]) - float(GLIDE["beat"]) + float(GLIDE["brake"]))
		r.a1["go"] = {"u": u, "on": maxf(0.0, (d - ends) / float(GLIDE["pace"]))}
		return
	# (whole steps at her own pace, to where they bring her; to a spot she must be on, or for less than a step, slower)
	var exact: bool = r.home_for_good() or d < 1.2
	var k := maxi(1, ceili(d / (PACE * STEP_T) - 0.02) if exact else roundi(d / (PACE * STEP_T)))
	r._to("walk")
	r.gt = float(r.a1.get("foot", 0.0))
	r.a1["go"] = {"u": u, "v": d / (k * STEP_T) if exact else PACE, "k": k, "t": 0.0}


static func _going(r, m, dt: float) -> void:
	var g: Dictionary = r.a1["go"]
	m.face = g["u"]
	var over := false
	if r.mode == "glide":
		var t0: float = r.gt
		r.gt += dt
		var t: float = r.gt
		var off: float = GLIDE["off"]
		var v: float = float(GLIDE["pace"]) * clampf((t - float(GLIDE["beat"])) / (off - float(GLIDE["beat"])), 0.0, 1.0) * clampf(1.0 - (t - off - float(g["on"])) / float(GLIDE["brake"]), 0.0, 1.0)
		r.slide(m, m.face * v * dt)
		if t0 < float(GLIDE["beat"]) and t >= float(GLIDE["beat"]):
			r.sound(m, "cq_beat", 1.0)
			r.peril(m, "queen:puff", m.world, {"dur": 0.6})
		over = t >= off + float(g["on"]) + float(GLIDE["land"])
	else:
		r.gt += dt
		g["t"] = float(g["t"]) + dt
		r.slide(m, m.face * float(g["v"]) * dt)
		over = float(g["t"]) >= int(g["k"]) * STEP_T - 1e-6
		if over:
			r.a1["foot"] = fmod(float(r.a1.get("foot", 0.0)) + int(g["k"]) * STEP_T, 2.0 * STEP_T)
	if over:
		r.a1.erase("go")
		# (the next step of her way round him, without a stop)
		var way: Array = r.a1.get("way", [])
		if not way.is_empty() and r.mode == "walk":
			var to: Vector2 = way.pop_front()
			r.a1["hx"] = to.x
			r.a1["hy"] = to.y
			_set_off(r, m, to)
			return
		r.a1["way"] = []
		r.a1["hx"] = m.world.x
		r.a1["hy"] = m.world.y
		r._to("stand")


## Her picture where her gait and her act do not give it: her glide; nothing of her while she is up.
static func showing(r, _m) -> Dictionary:
	if r.act != null:
		var a: Dictionary = r.acts()[int(r.act["i"])]
		var t: float = r.act["t"]
		return {"hide": true} if a["id"] in ["queen:drop", "queen:home"] and t >= GONE_UP - 1e-4 and t < float(a["hit"]) - 3.0 / 30.0 - 1e-4 else {}
	if r.mode == "glide" and r.a1.has("go"):
		var t: float = r.gt
		var off: float = GLIDE["off"]
		var land: float = off + float(r.a1["go"]["on"])
		return {"list": "glide", "i": floori(t * 30.0 + 1e-3) if t < off else 16 if t < land else 18 + floori((t - land) * 30.0 + 1e-3)}
	return {}


## THE DROP, from `t0` to `t1` of it. Her shadow is where she is (`m.world`) from its first moment on.
static func dropping(r, m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var act: Dictionary = r.act
	var hit: float = a["hit"]
	var home: bool = a["id"] == "queen:home"
	if r.crossed(t0, t1, BEAT):
		r.sound(m, "cq_greatbeat", 1.0)
		hero.kick(3.0)
		# (the beat's air: who stands close is shoved half a tile)
		if hero.world.distance_to(m.world) < 1.9 and r.finds(hero):
			r.knock(hero, m.world, 0.5 / 0.6)
	if r.crossed(t0, t1, SHADE_AT):
		var at: Vector2 = m.world
		var p = r._perch(m) if home else null
		if p != null:
			at = Vector2(p["x"], p["y"])
			r.a1["views"] = int(p["views"])
			act["end"] = Vector2(p["fx"], p["fy"])
		elif not home:
			# (it comes into sight 3 tiles from him, on her side of him)
			var way: Vector2 = m.world - hero.world
			for k in [3.0, 2.4, 1.8, 1.2, 0.6]:
				at = hero.world + (way.normalized() if way.length() > 0.1 else Vector2(1, 0)) * minf(k, maxf(way.length(), 1.0))
				if r.is_open(m, at):
					break
		act["mid"] = at
		act["turn"] = atan2(m.face.y, m.face.x)
		m.world = at
		m.mgr.sfx.play("cq_farcry", 0.0)
	if t1 >= SHADE_AT and t1 < hit - STILL and act.has("mid"):
		var s := t1 - SHADE_AT
		var round_ := 0.62
		var was: Vector2 = m.world
		if s < round_ or home:
			# (round once: from its middle out and in again)
			var k := s / (hit - STILL - SHADE_AT if home else round_)
			var q: Vector2 = act["mid"] + Vector2.from_angle(float(act["turn"]) + TAU * k) * 0.9 * sin(PI * minf(1.0, k))
			if r.is_open(m, q):
				m.world = q
		else:
			var to: Vector2 = hero.world - m.world
			var step := minf(to.length(), CHASE * dt)
			if to.length() > 0.02:
				for q in [m.world + to.normalized() * step, m.world + Vector2(signf(to.x) * minf(absf(to.x), step), 0), m.world + Vector2(0, signf(to.y) * minf(absf(to.y), step))]:
					if r.is_open(m, q):
						m.world = q
						break
		var d: Vector2 = m.world - was
		if d.length() > 1e-4:
			# (it turns as a bird on the wing does, no faster than half round in a third of a second)
			var now := atan2(m.face.y, m.face.x)
			m.face = Vector2.from_angle(now + clampf(wrapf(d.angle() - now, -PI, PI), -9.0 * dt, 9.0 * dt))
	if t1 >= hit - STILL and act.has("end"):
		m.world = act["mid"]
		m.face = act["end"]
	if r.crossed(t0, t1, hit):
		if home:
			r.a1["homing"] = 1
		r.a1["hx"] = m.world.x
		r.a1["hy"] = m.world.y
		if hero.world.distance_to(m.world) <= R:
			r.blow(m, hero, a["dmg"])
			r.knock(hero, m.world, 1.0)
		# (and her own birds under her)
		for o in m.mgr.list.duplicate():
			if is_instance_valid(o) and o != m and not o.dead and o.kind == "vulture" and o.world.distance_to(m.world) <= R:
				o.hurt(o.max_life * 9.0)
				r.a1["crushed"] = int(r.a1.get("crushed", 0)) + 1
		r.peril(m, "queen:burst", m.world, {"dur": CRATER + 0.1, "b": atan2(m.face.y, m.face.x)})
		hero.kick(9.0)
		r.sound(m, "cq_slam", 1.0)
		r.sound(m, "ledge_crumble", 0.56)


static var _lists = null
static var _inks := {}
static var _shade: ShaderMaterial = null


static func figure_of(figure: String) -> String:
	return DRAWN if QUEEN_ANEW and figure == "queen" else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "queen_anew_lists.json"))[DRAWN]
	return _lists


static func inks_of(figure: String) -> Texture2D:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return _inks[figure]


static func ink(figure: String) -> ShaderMaterial:
	if not Wind.WIND_ANEW or figure != DRAWN:
		return All.ink(inks_of(figure))
	var m := All.ink(inks_of(figure), load("res://scripts/act1/eclipse_anew.gd").RIM)
	m.set_meta("sunlit", true)
	return m


## (in her entrance as today's stands: the scene is framed by it)
static func top(sprite: CanvasItem, name := "") -> float:
	if name in SCENES:
		return 78.0
	return float(sprite.get_meta("top", TOP))


## Each picture of her (monster.gd _show, by anew.gd): the look-up put on what shows her, taken off when it shows today's; her shadow on the rock.
static func shows(m, list: String, _i: int) -> void:
	var s: Sprite2D = m._sprite
	var name: String = m.art.name if m.art != null else ""
	var mine: bool = name == DRAWN or name in SCENES
	var has: bool = s.material != null and s.material.has_meta("clips")
	var sh = s.get_node_or_null("shade")
	if not mine:
		if has:
			s.material = null
		if sh != null:
			sh.visible = false
		return
	s.set_meta("top", lerpf(top(s), TOP + float(HIGH.get(list, 0.0)), 0.18))
	if not has or str(s.get_meta("ink_of", "")) != name:
		s.material = ink(name)
		s.set_meta("ink_of", name)
	if sh == null:
		sh = Sprite2D.new()
		sh.name = "shade"
		sh.centered = false
		sh.show_behind_parent = true
		sh.material = shade()
		s.add_child(sh)
	sh.visible = name == DRAWN and list != "dive"
	sh.texture = s.texture
	sh.offset = s.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.5, 0.24), Vector2.ZERO)


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.035, 0.02, 0.1, 0.44 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
		_shade.set_meta("looks_up", true)
	return _shade


## What she may show next, held while he is near: her stand from the side she is seen from and the two beside it; her hop and her moves from the side she is
## seen from, each only as it comes near; her fall once she is low. In a move she turns no more.
static func hold(m) -> void:
	if m.art.name != DRAWN:
		return
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act != null:
		var a: Dictionary = m.h2.acts()[int(m.h2.act["i"])]
		# (up out of the picture, turning as she goes: only the side she will come down on)
		if str(a["id"]) in ["queen:drop", "queen:home"] and float(m.h2.act["t"]) > GONE_UP and float(m.h2.act["t"]) < float(a["hit"]) - STILL:
			return
		m.art.want(str(a["clip"]), here)
		if float(m.h2.act["t"]) < 1.0:
			return
	m.art.want("walk", here)
	if m.h2 != null and (m.h2.mode == "glide" or (float(m.h2.a1.get("roamT", 1.0)) < 0.25 and int(m.h2.a1.get("roams", 0)) % 3 == 2)):
		m.art.want("glide", here)
	# (her moves only once she has been on this side a moment: her rake, and the one of the others that comes next)
	if int(m.get_meta("cq_side", -1)) != here:
		m.set_meta("cq_side", here)
		m.set_meta("cq_since", Time.get_ticks_msec())
	if Time.get_ticks_msec() - int(m.get_meta("cq_since")) > 120:
		m.art.want("attack", here)
		var next := -1
		if m.h2 != null:
			for i in range(1, m.h2.cds.size()):
				if not m.h2.acts()[i].get("forced", false) and (next < 0 or float(m.h2.cds[i]) < float(m.h2.cds[next])):
					next = i
		if next > 0 and float(m.h2.cds[next]) < 0.5:
			m.art.want(str(m.h2.acts()[next]["clip"]), here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		var side: int = m.art.side_of(f.x, f.y)[0]
		m.art.want("idle", side)
	if m.life < m.max_life * 0.05:
		m.art.want("fall", here)


# --- pieces ------------------------------------------------------------------------------------------------------------------------------------------------

const ROCK: Array[Color] = [Color("#3a3346"), Color("#5e5664"), Color("#7d7284"), Color("#a196a6")]
const HOT: Array[Color] = [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0")]
const PALE: Array[Color] = [Color("#8f8398"), Color("#a99eae"), Color("#c3b9c4")]
const DEEP := Color("#0d0a1c")


static func _floor(at: Vector2, d: Vector2) -> Vector2:
	return Iso.to_screen(at.x + d.x, at.y + d.y)


static func _from(aim: float, fwd: float, left: float) -> Vector2:
	return Vector2(cos(aim) * fwd + sin(aim) * left, sin(aim) * fwd - cos(aim) * left)


## ONE OF HER FEATHERS at `p` (the picture's dots), its quill's way `a`, `long` by `wide`: a blue-green face, a violet one, the pale line of its shaft; `roll`: how
## far it is turned over (its silver side past a quarter).
static func quill(c: CanvasItem, p: Vector2, a: float, long: float, wide: float, roll := 0.0, alpha := 1.0, flat := 1.0) -> void:
	var u := Vector2.from_angle(a) * Vector2(1.0, flat)
	var v := Vector2(-sin(a), cos(a) * flat) * wide * maxf(0.5, absf(cos(roll)))
	var under := cos(roll) < 0.0
	var t0 := p - u * long * 0.5
	var t1 := p + u * long * 0.5
	var bend := v * 0.35 * sin(roll)
	var m0 := t0.lerp(t1, 0.3) + bend
	var m1 := t0.lerp(t1, 0.78) + bend
	var A := Color("#8f9cb4") if under else Color("#1a4652")
	var B := Color("#5c6480") if under else Color("#3b2868")
	_quad(c, t0, m0 + v * 0.8, m0, m0, Color(A, alpha))
	_quad(c, m0, m0 + v * 0.8, m1 + v, m1, Color(A, alpha))
	_quad(c, m1, m1 + v, t1, t1, Color(A, alpha))
	_quad(c, t0, m0, m0 - v, m0 - v, Color(B, alpha))
	_quad(c, m0, m1, m1 - v * 0.75, m0 - v, Color(B, alpha))
	_quad(c, m1, t1, m1 - v * 0.75, m1 - v * 0.75, Color(B, alpha))
	c.draw_polyline(PackedVector2Array([t0 - u * long * 0.12, m0, m1, t1]), Color(Color("#8d99ba"), alpha), 1.5)


## Dust: flat torn pieces of it in the rock's own colours, out from `p` as `k` goes 0 to 1, `far` dots; `way`: driven that way (none: all round).
static func dust(c: CanvasItem, p: Vector2, k: float, far: float, n: int, seed: int, way := Vector2.ZERO, high := 1.0) -> void:
	if k <= 0.0 or k >= 1.0:
		return
	var out := 1.0 - pow(1.0 - k, 4.5)
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		if h2 < k * 1.15 - 0.25:
			continue
		var a := i * 2.4 + h
		var d := Vector2(cos(a), sin(a) * 0.5) * far * (0.45 + 0.55 * h) * out
		if way != Vector2.ZERO:
			d = way * far * (0.3 + 0.7 * h) * out + Vector2(-way.y, way.x * 0.6) * (h2 - 0.5) * far * 0.7 * (0.3 + out)
		var m := p + d - Vector2(0, (8.0 + 24.0 * h2 * out + 14.0 * k) * high)
		var w := (13.0 + 21.0 * h) * (0.5 + 0.7 * out) * (1.0 - 0.45 * k)
		var pts := PackedVector2Array()
		for j in 7:
			var b := j * TAU / 7.0 + h * 3.0
			var q := 0.6 + 0.55 * GP.hash(i, j, seed + 5)
			pts.append(m + Vector2(cos(b) * w * q * 1.15, sin(b) * w * q * 0.85))
		# (dark under, the light on top of it)
		var low := PackedVector2Array()
		for q in pts:
			low.append(q + Vector2(2.0, 4.0 + w * 0.12))
		var a1 := 0.92 * pow(1.0 - k, 0.8)
		# (thin enough that the rock is seen through it, or it is a heap of slabs)
		c.draw_colored_polygon(low, Color(ROCK[1], a1 * 0.3))
		c.draw_colored_polygon(pts, Color(PALE[i % 3], a1 * (0.34 + 0.2 * h2)))


## Stones: a dozen, thrown up and back down, gone within half a second.
static func stones(c: CanvasItem, p: Vector2, t: float, far: float, n: int, seed: int) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		var k := t / (0.32 + 0.24 * h2)
		if k <= 0.0 or k >= 1.0:
			continue
		var a := i * TAU / n + h
		var q := p + Vector2(cos(a), sin(a) * 0.5) * far * (0.35 + 0.65 * h) * k - Vector2(0, (40.0 + 70.0 * h2) * 4.0 * k * (1.0 - k))
		var w := 3.0 + 6.0 * h2
		var r := h * 6.0 + k * 9.0
		var u := Vector2.from_angle(r) * w
		var v := Vector2(-u.y, u.x) * 0.7
		c.draw_colored_polygon(PackedVector2Array([q + u, q + v, q - u * 0.8, q - v]), ROCK[1])
		c.draw_colored_polygon(PackedVector2Array([q + u, q + v, q - u * 0.2]), ROCK[3])


## Her feathers torn off her at `p` and flung (`way`: which way most; none: all round), `t` seconds ago.
static func torn(c: CanvasItem, p: Vector2, t: float, n: int, far: float, seed: int, way := Vector2.ZERO, life := 0.9) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		var k := t / (life * (0.6 + 0.4 * h))
		if k <= 0.0 or k >= 1.0:
			continue
		var a := i * 2.4 + h
		var out := 1.0 - pow(1.0 - k, 2.2)
		var d := Vector2(cos(a), sin(a) * 0.55) * far * (0.4 + 0.6 * h) * out * (0.5 if way != Vector2.ZERO else 1.0) + way * far * (0.4 + 0.6 * h2) * out
		var q := p + d + Vector2(sin(t * 7.0 + i) * 9.0 * k, 46.0 * k * k - 14.0 * h2 * out)
		quill(c, q, a + t * (3.0 - 6.0 * h) + h2, 24.0 + 26.0 * h * h, 7.0 + 5.0 * h2, t * 9.0 + h * 6.0, clampf((1.0 - k) * 4.0, 0.0, 1.0))


## Her fire's sparks, off `p`, rising.
static func sparks(c: CanvasItem, p: Vector2, t: float, n: int, wide: float, high: float, seed: int, a := 1.0) -> void:
	for i in n:
		var h := GP.hash(i, 1, seed)
		var k := fposmod(t * (1.3 + h) + GP.hash(i, 2, seed), 1.0)
		var q := p + Vector2((GP.hash(i, 3, seed) - 0.5) * wide + sin(k * 7.0 + i) * 8.0, -high * k)
		var w := 3.0 * (1.0 - k) + 1.0
		c.draw_colored_polygon(PackedVector2Array([q + Vector2(0, -w * 2.2), q + Vector2(w, 0), q + Vector2(0, w), q + Vector2(-w, 0)]), Color(HOT[4] if k < 0.25 else HOT[3] if k < 0.5 else HOT[2] if k < 0.8 else HOT[1], a))


# --- her warnings ----------------------------------------------------------------------------------------------------------------------------------------------

## HER SHADOW OVER WHAT SHE WILL STRIKE: `rim` its edge (the picture's dots, exactly where the blow reaches), `k` how far through the warning. Its edge is torn
## inward as her wings are; along it a broken line of the enemy's light, hotter as the blow comes.
static func _shadowed(P: CanvasItem, rim: PackedVector2Array, mid: Vector2, k: float, seed: int) -> void:
	# (boss_signs.gd, off: no field and no line round it: the ledge's own flags stir there, and what lies on them: act1/queen_signs.gd)
	if Signs.FAR_SIGNS:
		return
	var n := rim.size()
	var show := clampf(k / 0.18, 0.0, 1.0)
	var inn := PackedVector2Array()
	for i in n:
		inn.append(rim[i].lerp(mid, 0.03 + 0.1 * GP.hash(i, 1, seed)))
	P.draw_colored_polygon(rim, Color(DEEP, 0.24 * show))
	P.draw_colored_polygon(inn, Color(DEEP, (0.16 + 0.16 * k) * show))
	var hot := HOT[2].lerp(HOT[4], clampf(k * 1.5 - 0.6, 0.0, 1.0))
	# (scratched along it by a claw: long strokes and short, thick and thin, none of them alike)
	for i in n:
		var a0 := rim[i]
		var b0 := rim[(i + 1) % n]
		var into := (mid - a0).normalized()
		var from := 0.0
		for j in 3:
			var h := GP.hash(i, j, seed + 3)
			var to := minf(1.0, from + 0.22 + 0.4 * h)
			if h < 0.2 + 0.7 * show:
				var w := 1.5 + 3.5 * GP.hash(i, j, seed + 4) * (0.6 + 0.6 * k)
				_quad(P, a0.lerp(b0, from), a0.lerp(b0, to), a0.lerp(b0, to) + into * w * 0.3, a0.lerp(b0, from + 0.04) + into * w, Color(hot, show))
			from = to + 0.03
			if from >= 1.0:
				break


## A score of a claw in the rock from `a` to `b`, `w` dots across at its widest, `k` how much of it is there; `heat` 0 cold to 1 white.
static func _score(P: CanvasItem, a: Vector2, b: Vector2, w: float, k: float, heat: float, alpha: float, seed: int) -> void:
	if k <= 0.02 or a.distance_to(b) < 2.0:
		return
	var way := (b - a).normalized()
	var side := Vector2(-way.y, way.x)
	var up := PackedVector2Array()
	var lo := PackedVector2Array()
	var core := PackedVector2Array()
	var n := 9
	for i in n + 1:
		var u := float(i) / n
		var q := a.lerp(b, u * k) + side * (GP.hash(i, 1, seed) - 0.5) * w * 0.35
		var h := w * 0.5 * sin(PI * clampf(u * 0.9 + 0.08, 0.0, 1.0)) * (0.75 + 0.5 * GP.hash(i, 2, seed)) + 0.6
		up.append(q - side * h)
		lo.append(q + side * h)
		core.append(q + side * h * 0.25)
	for i in n:
		_quad(P, up[i], up[i + 1], lo[i + 1], lo[i], Color(DEEP.lerp(ROCK[0], 0.45 * (1.0 - clampf(heat * 3.0, 0.0, 1.0))), 0.92 * alpha))
	# (its near lip, turned up and lit)
	P.draw_polyline(lo, Color(ROCK[3], 0.9 * alpha), 2.0)
	if heat > 0.0:
		var c: Color = HOT[1].lerp(HOT[2], clampf(heat * 3.0, 0.0, 1.0)).lerp(HOT[4], clampf(heat * 1.6 - 0.6, 0.0, 1.0))
		P.draw_polyline(core, Color(c, alpha * clampf(heat * 3.0, 0.0, 1.0)), maxf(1.5, w * (0.08 + 0.26 * heat)))


static func _quad(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
	c.draw_primitive(PackedVector2Array([a, b, d, e]), PackedColorArray([col, col, col, col]), PackedVector2Array())


static func _rim(at: Vector2, pts: Array) -> PackedVector2Array:
	var o := PackedVector2Array()
	for p in pts:
		o.append(_floor(at, p))
	return o


static func marks(P, QR, id: String, at: Vector2, aim: float, t: float) -> void:
	if id == "queen:rake":
		_rake(P, QR, at, aim, t)
	elif id == "queen:gust":
		_gust(P, QR, at, aim, t)
	elif id in ["queen:drop", "queen:home"]:
		_falling(P, at, aim, t, DROP_HIT if id == "queen:drop" else HOME_HIT)


static func _rake(P, QR, at: Vector2, aim: float, t: float) -> void:
	var R: Dictionary = QR.RAKE
	var w0 := float(R["up"]) - 4.0 / 30.0
	var hit: float = R["hit"]
	var a: float = R["from"]
	var b: float = R["to"]
	var lane := func(j: int, fw: float) -> float: return (j - 1) * (QR.rake_half(fw) - 0.35)
	if t >= w0 and t < hit:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		var e: Array = []
		for i in 13:
			var f := lerpf(a, b, i / 12.0)
			e.append(_from(aim, f, -QR.rake_half(f)))
		for i in range(1, 7):
			e.append(_from(aim, b, lerpf(-QR.rake_half(b), QR.rake_half(b), i / 7.0)))
		for i in 13:
			var f := lerpf(b, a, i / 12.0)
			e.append(_from(aim, f, QR.rake_half(f)))
		_shadowed(P, _rim(at, e), _floor(at, _from(aim, (a + b) * 0.5, 0.0)), k, 71)
		for j in 3:
			_score(P, _floor(at, _from(aim, a + 0.5, lane.call(j, a + 0.5))), _floor(at, _from(aim, b - 0.1, lane.call(j, b))), 7.0 + 5.0 * k, clampf(k * 1.5, 0.0, 1.0), 0.15 + 0.5 * k, 0.9, 80 + j)
		return
	var s := t - hit
	if s < 0.0 or s > 1.6:
		return
	for j in 3:
		_score(P, _floor(at, _from(aim, a + 0.4, lane.call(j, a + 0.4))), _floor(at, _from(aim, b, lane.call(j, b))), 17.0, clampf((s + 0.034) / 0.067, 0.0, 1.0), clampf(1.0 - s / 0.75, 0.0, 1.0), clampf((1.6 - s) / 0.5, 0.0, 1.0), 80 + j)


static func _gust(P, QR, at: Vector2, aim: float, t: float) -> void:
	var G: Dictionary = QR.GUST
	var w0 := float(G["hold"]) - 6.0 / 30.0
	var hit: float = G["hit"]
	var far: float = G["far"]
	var side := func(f: float) -> float: return float(G["wide"]) + float(G["spread"]) * maxf(0.0, f)
	# (her wing comes round from her right to her left: each ray's air goes as the wing passes it, `u` 0 at her right, 1 at her left)
	var passes := func(u: float) -> float: return hit - 0.05 + 0.2 * u
	if t >= w0 and t < hit:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		var e: Array = []
		for i in 15:
			var f := lerpf(-0.3, far, i / 14.0)
			e.append(_from(aim, f, -side.call(f)))
		for i in range(1, 14):
			e.append(_from(aim, far, lerpf(-side.call(far), side.call(far), i / 14.0)))
		for i in 15:
			var f := lerpf(far, -0.3, i / 14.0)
			e.append(_from(aim, f, side.call(f)))
		_shadowed(P, _rim(at, e), _floor(at, _from(aim, far * 0.45, 0.0)), k * 0.75, 91)
	if t >= w0 and t < hit + 0.15:
		var k := clampf((t - w0) / (hit - w0), 0.0, 1.0)
		# (her feathers on the rock along its rays, their points away from her; they shiver, and creep out as the air begins to go)
		for i in 7:
			if t >= passes.call(i / 6.0):
				continue
			for j in 4:
				var h := GP.hash(i, j, 93)
				var f: float = 1.3 + j * 1.5 + 0.7 * h + 0.5 * k * k
				if f > far - 0.3 or k < 0.08 * j:
					continue
				var l: float = (float(i) / 6.0 - 0.5) * 1.7 * side.call(f) * 0.95
				var p := _floor(at, _from(aim, f, l))
				var way := _floor(at, _from(aim, f + 0.5, l * (f + 0.5) / f)) - p
				var q := sin(t * 46.0 + i * 3.0 + j) * 0.16 * k
				quill(P, p - Vector2(0, 3.0 * k), way.angle() + (h - 0.5) * 0.3 + q, 42.0 + 18.0 * h, 9.0 + 3.0 * h, 0.3 + q, 1.0)
	if t < hit - 0.05 or t > hit + 0.75:
		return
	# (THE AIR OUT OF HER WINGS: what lay there, driven straight out)
	for i in 9:
		var l := (i / 8.0 - 0.5) * 1.8
		var s: float = t - passes.call(i / 8.0)
		if s < 0.0 or s > 0.6:
			continue
		for j in 3:
			var f := minf(far, 0.8 + 19.0 * s - j * 0.9)
			if f < 0.6 or (f >= far and s > 0.42):
				continue
			var p := _floor(at, _from(aim, f, l * side.call(f)))
			var way := (_floor(at, _from(aim, f + 1.0, l * side.call(f + 1.0))) - p).normalized()
			dust(P, p, 0.12 + s * 1.1 + j * 0.08, 56.0, 6, 95 + i * 3 + j, way, 0.8)


## HER OWN SHAPE FROM ABOVE, half of it (forward, out to a side, in halves of her span): her wings spread; and drawn together, an arrowhead.
const SPREAD := [[0.52, 0.0], [0.44, 0.035], [0.24, 0.05], [0.2, 0.12], [0.27, 0.34], [0.3, 0.55], [0.2, 0.74], [0.17, 0.98], [0.1, 0.84], [0.05, 1.0], [0.01, 0.84], [-0.05, 0.96], [-0.06, 0.78], [-0.14, 0.84], [-0.13, 0.6], [-0.2, 0.42], [-0.17, 0.2],
	[-0.24, 0.1], [-0.5, 0.17], [-0.46, 0.07], [-0.53, 0.0]]
const SHUT := [[0.62, 0.0], [0.5, 0.035], [0.34, 0.07], [0.28, 0.13], [0.2, 0.22], [0.1, 0.29], [-0.04, 0.33], [-0.2, 0.34], [-0.3, 0.335], [-0.42, 0.33], [-0.4, 0.3], [-0.38, 0.27], [-0.36, 0.24], [-0.34, 0.21], [-0.32, 0.18], [-0.31, 0.15], [-0.31, 0.12],
	[-0.32, 0.09], [-0.36, 0.06], [-0.34, 0.03], [-0.38, 0.0]]


## HER SHADOW, and nothing else says where she will fall: small, soft and pale while she is high; growing and darker as she comes; then drawn together, hard-edged, and still. The dust and the
## small stones on all the ground she will break begin to shiver as it stands.
static func _falling(P, at: Vector2, aim: float, t: float, hit: float) -> void:
	if t < SHADE_AT or t >= hit:
		return
	if Signs.FAR_SIGNS:
		# (act1/queen_signs.gd lays it)
		return
	var k := clampf((t - SHADE_AT) / (hit - STILL - SHADE_AT), 0.0, 1.0)
	var shut := clampf((t - hit + STILL) / 0.16, 0.0, 1.0)
	shut = shut * shut * (3.0 - 2.0 * shut)
	# (half its span, tiles: half a tile across to four and a half)
	var half := lerpf(0.28, 2.25, k * k * 0.75 + k * 0.25) * lerpf(1.0, 1.25, shut)
	var soft := lerpf(0.26, 0.05, k) * (1.0 - shut)
	var dark := lerpf(0.3, 0.74, k) + 0.14 * shut
	# (her wings beat once in a while as she hangs, she does not flap)
	var beat := 0.1 * sin(t * 5.0) * (1.0 - shut)
	if shut > 0.0:
		var ring := PackedVector2Array()
		for i in 40:
			ring.append(_floor(at, Vector2.from_angle(i * TAU / 40.0) * R * (1.0 - 0.05 * GP.hash(i, 1, 311))))
		P.draw_colored_polygon(ring, Color(DEEP, 0.2 * shut))
	var rings := 5 if soft > 0.01 else 1
	for q in rings:
		var u := float(q) / maxf(1.0, rings - 1.0)
		var grow := (1.0 + soft * (1.0 - 2.0 * u)) if rings > 1 else 1.0
		var pts := PackedVector2Array()
		for side in [1.0, -1.0]:
			for i in SPREAD.size():
				var n: int = i if side > 0.0 else SPREAD.size() - 1 - i
				if side < 0.0 and (n == 0 or n == SPREAD.size() - 1):
					continue
				var A: Array = SPREAD[n]
				var B: Array = SHUT[n]
				var fwd: float = lerpf(float(A[0]) - beat * float(A[1]) * 0.6, B[0], shut)
				var out: float = lerpf(float(A[1]) * (1.0 - absf(beat) * 0.5), B[1], shut) * side
				var v := Vector2(fwd, out) * half
				if rings > 1:
					v += v.normalized() * half * soft * 0.5 * (1.0 - 2.0 * u)
				pts.append(_floor(at, _from(aim, v.x * grow, v.y * grow)))
		if Geometry2D.triangulate_polygon(pts).size() > 0:
			P.draw_colored_polygon(pts, Color(DEEP, 1.0 - pow(1.0 - dark, 1.0 / rings)))
	# (what lies there, hopping, more and more)
	if shut > 0.0:
		for i in 26:
			var h := GP.hash(i, 1, 312)
			var q := _floor(at, Vector2.from_angle(i * 2.4) * R * (0.35 + 0.62 * h)) - Vector2(0, 7.0 * shut * absf(sin(t * 34.0 + i * 1.7)))
			var w := 1.5 + 2.5 * GP.hash(i, 2, 312)
			_quad(P, q + Vector2(-w, 0), q + Vector2(0, -w), q + Vector2(w, 0), q + Vector2(0, w * 0.7), ROCK[3] if i % 3 else ROCK[1])


const Signs := preload("res://scripts/boss_signs.gd")
const FromFar := preload("res://scripts/from_far.gd")
## (from below, as one sees a great bird: a neck, two wings with an arm and a hand, five fingers at each hand spread apart, the tail a wedge; and between which of its points light comes through)
const BROAD := [[1.02, 0.0], [0.93, 0.035], [0.90, 0.085], [0.80, 0.09], [0.72, 0.06], [0.50, 0.075], [0.40, 0.17], [0.44, 0.32], [0.56, 0.48], [0.62, 0.60], [0.60, 0.72], [0.70, 0.90], [0.66, 0.95], [0.58, 0.93], [0.43, 0.77], [0.47, 1.02], [0.41, 1.06], [0.33, 1.02],
	[0.27, 0.80], [0.20, 1.09], [0.12, 1.11], [0.06, 1.06], [0.11, 0.79], [-0.08, 1.04], [-0.16, 1.03], [-0.19, 0.96], [-0.04, 0.73], [-0.28, 0.90], [-0.35, 0.86], [-0.34, 0.79], [-0.13, 0.62], [-0.20, 0.50], [-0.15, 0.44], [-0.24, 0.32], [-0.20, 0.26], [-0.28, 0.12], [-0.72, 0.27], [-0.80, 0.20], [-0.76, 0.12], [-0.86, 0.06], [-0.82, 0.0]]
const SLITS := [14, 18, 22, 26]
const BEATS := [0.16, 0.44]


## THE SAME, FOR ONE WHO STANDS FAR OFF (boss_signs.gd, off): her own shade, her wings to the left and the right of the picture whichever way she flies (`aim`: act1/queen_signs.gd), small and
## soft while she is high, at the last as wide as what she strikes, and sharp. Twice her wings beat as it grows, and each beat drives the dust off the rock outward from under her; through
## the fingers of her wings her fire is seen.
static func _falling_wide(P, at: Vector2, aim: float, t: float, hit: float) -> void:
	var k := clampf((t - SHADE_AT) / (hit - STILL * 0.5 - SHADE_AT), 0.0, 1.0)
	var near := clampf((t - hit + 0.9) / 0.85, 0.0, 1.0)
	var half := lerpf(1.15, R * 1.06, k * (1.6 - 0.6 * k))
	var soft := lerpf(0.22, 0.0, minf(1.0, k * 1.5))
	var dark := lerpf(0.46, 0.86, k)
	# (down and up again, at a fifth and at half of the way; then held wide)
	var beat := 0.0
	for b in BEATS:
		var u: float = (k - float(b)) / 0.20
		if u > -0.5 and u < 0.5:
			beat = maxf(beat, pow(cos(u * PI), 2.0))
	# THE DUST each beat blows out: in tongues, one far, the next short, bare rock between; long torn streaks that lie the way they fly
	for w in BEATS.size():
		var since: float = (k - float(BEATS[w])) * (hit - STILL * 0.5 - SHADE_AT)
		if since < 0.0 or since > 1.15:
			continue
		var out := 1.0 - pow(1.0 - since / 1.15, 2.6)
		for i in 150:
			var one := i + 200 * w
			var tongue := int(GP.hash(one, 3, 341) * 11.0)
			var a := (tongue + 0.5 + 0.62 * (GP.hash(one, 7, 341) - 0.5)) * TAU / 11.0 + 0.5 * (GP.hash(tongue, 8, 341 + w) - 0.5)
			var goes := (0.45 + 0.75 * GP.hash(tongue, 9, 341 + w)) * (0.55 + 0.45 * GP.hash(one, 1, 341))
			var r := half * 0.35 + (R * 1.18 - half * 0.35) * out * goes
			var long := (0.18 + 0.75 * GP.hash(one, 4, 341)) * (1.0 - out) + 0.10
			var wide := (2.0 + 8.0 * pow(GP.hash(one, 5, 341), 2.0)) * (0.7 + 0.6 * out)
			var up := (3.0 + 15.0 * GP.hash(one, 6, 341)) * sin(PI * minf(1.0, out * 0.9 + 0.05))
			var d := Vector2.from_angle(a)
			var o0: Vector2 = _floor(at, d * r) - Vector2(0, up)
			var o1: Vector2 = _floor(at, d * maxf(0.2, r - long * 0.45)) - Vector2(0, up * 0.8)
			var o2: Vector2 = _floor(at, d * maxf(0.1, r - long)) - Vector2(0, up * 0.5)
			var side := (o0 - o2).normalized().orthogonal() * wide * 0.5
			var c := Color([ROCK[3], PALE[1], PALE[2], ROCK[2]][i % 4], (1.0 - pow(since / 1.15, 3.0)) * 0.9)
			for tri in [[o0, o1 + side, o1 - side], [o1 + side, o1 - side, o2]]:
				P.draw_primitive(PackedVector2Array(tri), PackedColorArray([c, c, c]), PackedVector2Array())
	# HER SHADE
	var of := func(n: int, side: float) -> Vector2:
		var A: Array = BROAD[n]
		var s: float = A[1]
		# (the arm comes in and the hand sweeps back as they beat; the neck and the tail keep still)
		return Vector2(float(A[0]) - beat * 0.42 * s * s, s * (1.0 - beat * 0.30 * s) * side) * half
	var rings := 5 if soft > 0.02 else 1
	for q in rings:
		var u := float(q) / maxf(1.0, rings - 1.0)
		var grow := (1.0 + soft * (1.0 - 2.0 * u)) if rings > 1 else 1.0
		var pts := PackedVector2Array()
		for side in [1.0, -1.0]:
			for i in BROAD.size():
				var n: int = i if side > 0.0 else BROAD.size() - 1 - i
				if side < 0.0 and (n == 0 or n == BROAD.size() - 1):
					continue
				var v: Vector2 = of.call(n, side) * grow
				pts.append(_floor(at, _from(aim, v.x, v.y)))
		if Geometry2D.triangulate_polygon(pts).size() > 0:
			P.draw_colored_polygon(pts, Color(DEEP, 1.0 - pow(1.0 - dark, 1.0 / rings)))
	# (her fire, through the fingers of her wings: a seam from each notch in toward the wing's bone, narrow at both its ends)
	if near > 0.0:
		for side in [1.0, -1.0]:
			for i in SLITS:
				var out: Vector2 = of.call(i, side)
				var in_ := out.lerp(Vector2(0.36, 0.52 * side) * half, 0.30 + 0.40 * near)
				var w := (in_ - out).normalized().orthogonal() * (0.008 + 0.016 * near) * half
				var mid := out.lerp(in_, 0.35)
				var c := Signs.hot(near * 0.95 - 0.12 + 0.12 * sin(t * 30.0 + i))
				var o := PackedVector2Array()
				for v: Vector2 in [out, mid + w, mid - w, in_]:
					o.append(_floor(at, _from(aim, v.x, v.y)))
				P.draw_primitive(PackedVector2Array([o[0], o[1], o[2]]), PackedColorArray([c, c, c]), PackedVector2Array())
				P.draw_primitive(PackedVector2Array([o[3], o[2], o[1]]), PackedColorArray([c, c, c]), PackedVector2Array())
	# (what lies there, hopping, more and more)
	for i in int(30.0 * near):
		var h := GP.hash(i, 1, 312)
		var q := _floor(at, Vector2.from_angle(i * 2.4) * R * (0.35 + 0.68 * h)) - Vector2(0, 9.0 * near * absf(sin(t * 34.0 + i * 1.7)))
		var w := 2.0 + 2.5 * GP.hash(i, 2, 312)
		_quad(P, q + Vector2(-w, 0), q + Vector2(0, -w), q + Vector2(w, 0), q + Vector2(0, w * 0.7), ROCK[3] if i % 3 else Signs.hot(near * 0.8))


## (boss_signs.gd, off) THE WIND BEFORE HER GUST: as her wings go up it draws dust, grit and small down off the flags along the rays it will take, from under her outward, each puff a torn
## streak that lies the way it flies, more and faster till the blow. `t` on the gust's own clock.
static func _wind_comes(P, QR, at: Vector2, aim: float, t: float) -> void:
	var G: Dictionary = QR.GUST
	var w0 := float(G["hold"]) - 6.0 / 30.0
	var k := clampf((t - w0) / (float(G["hit"]) - w0), 0.0, 1.0)
	if k <= 0.0 or t >= float(G["hit"]) + 0.1:
		return
	var far: float = G["far"]
	var out := far * Signs.eased(0.0, 0.55, k)
	for i in int(70.0 + 150.0 * k):
		var h := GP.hash(i, 1, 361)
		var u := fposmod(h + t * (0.9 + 1.1 * GP.hash(i, 2, 361) + 0.9 * k), 1.0)
		var f := 0.4 + u * out
		var l := (GP.hash(i, 3, 361) * 2.0 - 1.0) * (float(G["wide"]) + float(G["spread"]) * f) * 0.97
		var long := (0.12 + 0.62 * GP.hash(i, 4, 361)) * (0.5 + 0.9 * k)
		var wide := (1.6 + 5.5 * pow(GP.hash(i, 5, 361), 2.0)) * (0.6 + 0.6 * k)
		var up := (1.0 + 11.0 * GP.hash(i, 6, 361) * k) * sin(PI * u)
		var o0: Vector2 = _floor(at, _from(aim, f + long * 0.4, l * (1.0 + 0.10 * long))) - Vector2(0, up)
		var o1: Vector2 = _floor(at, _from(aim, f, l)) - Vector2(0, up * 0.8)
		var o2: Vector2 = _floor(at, _from(aim, f - long, l * (1.0 - 0.16 * long / maxf(0.6, f)))) - Vector2(0, up * 0.4)
		var side := (o0 - o2).normalized().orthogonal() * wide * 0.5
		var c := Color([ROCK[3], PALE[1], PALE[2], ROCK[2]][i % 4], sin(PI * u) * (0.45 + 0.5 * k))
		for tri in [[o0, o1 + side, o1 - side], [o1 + side, o1 - side, o2]]:
			P.draw_primitive(PackedVector2Array(tri), PackedColorArray([c, c, c]), PackedVector2Array())


## WHERE SHE CAME DOWN: the ground stove in round her, cracks out of it to the edge of all she struck, slabs of it stood up on end; `t` since. Drawn on the floor; its near half over her
## legs (`burst_air`).
static func burst(P, at: Vector2, _aim: float, r: float, t: float, stays: float) -> void:
	var here := Iso.to_screen(at.x, at.y)
	var out := clampf(t / 0.07, 0.0, 1.0)
	var a := clampf((stays - t) / 0.5, 0.0, 1.0)
	for i in 13:
		var h := GP.hash(i, 1, 151)
		var w := i * TAU / 13.0 + (h - 0.5) * 0.4
		var far := r * (0.6 + 0.4 * h) * out
		var m := Vector2.from_angle(w + (h - 0.5) * 0.5) * far * 0.5
		_score(P, _floor(at, Vector2.from_angle(w) * 0.8), _floor(at, m), 6.0, 1.0, 0.0, a * 0.85, 160 + i)
		_score(P, _floor(at, m), _floor(at, Vector2.from_angle(w) * far), 3.0, 1.0, 0.0, a * 0.7, 180 + i)
	var hole := PackedVector2Array()
	for i in 18:
		var b := i * TAU / 18.0
		hole.append(here + Vector2(cos(b), sin(b) * 0.5) * 52.0 * out * (0.82 + 0.36 * GP.hash(i, 2, 151)))
	if out > 0.3:
		P.draw_colored_polygon(hole, Color(ROCK[0].darkened(0.5), 0.9 * a))
	for i in 24:
		if sin(_slab_at(i)) < 0.08:
			_slab(P, here, i, t, a)
	dust(P, here, t / 1.1, r * 52.0, 60, 191, Vector2.ZERO, 1.2)
	dust(P, here + Vector2(0, -8), t / 0.75, r * 24.0, 30, 192, Vector2.ZERO, 5.0)


static func _slab_at(i: int) -> float:
	return i * TAU / 24.0 * 5.0 + GP.hash(i, 1, 153) * 0.3


## One slab of the ground stood up round her, `i` of 24: it springs up, rocks back, and lies down again as the ground closes.
static func _slab(c: CanvasItem, here: Vector2, i: int, t: float, a: float) -> void:
	var h := GP.hash(i, 2, 153)
	var h2 := GP.hash(i, 3, 153)
	var b := _slab_at(i)
	# (two rings of them: tall ones close about her, low broken ones further out)
	var close := i % 3 != 0
	var ring := (46.0 + 26.0 * h) if close else (92.0 + 40.0 * h)
	var p := here + Vector2(cos(b), sin(b) * 0.5) * ring
	var spring := clampf(t / 0.09, 0.0, 1.0) * (1.0 + 0.25 * sin(clampf(t / 0.3, 0.0, 1.0) * PI))
	var tall := ((26.0 + 46.0 * h2 * h2) if close else (10.0 + 16.0 * h2)) * spring * clampf(a * 1.5, 0.0, 1.0)
	var lean := Vector2(cos(b) * (0.35 + 0.6 * h) + (h2 - 0.5) * 0.5, 0.0) * tall
	var along := Vector2(-sin(b) + (h - 0.5) * 0.7, cos(b) * 0.5).normalized() * (9.0 + 15.0 * GP.hash(i, 4, 153))
	var thick := Vector2(cos(b), sin(b) * 0.5) * (6.0 + 5.0 * h2)
	var top := Vector2(0, -tall) + lean
	var l := p - along
	var r := p + along
	var cut := along * (0.3 * h2)
	# (its broken face, its edge, its worn top's strip of light)
	var facing := sin(b) > 0.0
	_quad(c, l + thick, r + thick, r + top + thick - cut, l + top * (0.75 + 0.2 * h) + thick, Color(ROCK[1] if facing else ROCK[0], minf(1.0, a * 2.0)))
	_quad(c, l, r, r + top - cut, l + top * (0.75 + 0.2 * h), Color(ROCK[2] if facing else ROCK[1], minf(1.0, a * 2.0)))
	_quad(c, l + top * (0.75 + 0.2 * h), r + top - cut, r + top + thick - cut, l + top * (0.75 + 0.2 * h) + thick, Color(ROCK[3], minf(1.0, a * 2.0)))


static func burst_air(c: CanvasItem, at: Vector2, t: float, stays: float) -> void:
	var here := Iso.to_screen(at.x, at.y)
	var a := clampf((stays - t) / 0.5, 0.0, 1.0)
	for i in 24:
		if sin(_slab_at(i)) >= 0.08:
			_slab(c, here, i, t, a)
	stones(c, here, t, 210.0, 34, 193)
	stones(c, here, t - 0.04, 120.0, 18, 194)
	# (the ring of dust that runs out along the ground, low, its front torn)
	var k := t / 0.62
	if k < 1.0:
		var out := 1.0 - pow(1.0 - k, 2.6)
		for i in 44:
			var h := GP.hash(i, 1, 197)
			var h2 := GP.hash(i, 2, 197)
			if h2 < 0.24 + k * 0.9:
				continue
			# (its front not a circle: tongues of it run ahead, and there are gaps)
			var b := i * TAU / 44.0 + h * 0.5
			var ahead := 0.62 + 0.38 * h + 0.12 * sin(b * 3.0 + 1.0)
			var p := here + Vector2(cos(b), sin(b) * 0.5) * (58.0 + 170.0 * ahead * out)
			var w := (9.0 + 30.0 * GP.hash(i, 3, 197)) * (0.6 + 0.6 * out) * (1.0 - 0.35 * k)
			var pts := PackedVector2Array()
			for j in 8:
				var u := j * TAU / 8.0 + h * 5.0
				var q := 0.62 + 0.5 * GP.hash(i, j, 198)
				pts.append(p + Vector2(cos(u) * w * q * 1.25, -w * 0.45 * (1.0 + h2) + sin(u) * w * q * 0.8))
			c.draw_colored_polygon(pts, Color(PALE[i % 3], 0.5 * pow(1.0 - k, 0.7)))
			var top := PackedVector2Array()
			for q in pts:
				top.append(q.lerp(p, 0.35) + Vector2(-2.0, -w * 0.32))
			c.draw_colored_polygon(top, Color(PALE[2].lightened(0.12), 0.34 * pow(1.0 - k, 0.7)))


## Where one of her flock will strike out of the dark, and after it: the same shadow, the same claws, smaller.
static func flock(P, QR, at: Vector2, from: Vector2, k: float, struck: float) -> void:
	var E: Dictionary = QR.ECLIPSE
	var u := (at - from).normalized()
	var aim := u.angle()
	var r: float = E["hitR"]
	var H: float = E["half"]
	if struck < 0.0:
		var open := asin(H / r)
		var e: Array = [_from(aim, -float(E["tail"]), -H)]
		for i in 25:
			var a := PI - open - (TAU - 2.0 * open) * i / 24.0
			e.append(_from(aim, cos(a) * r, -sin(a) * r))
		e.append(_from(aim, -float(E["tail"]), H))
		_shadowed(P, _rim(at, e), _floor(at, Vector2.ZERO), k, 121)
	var s := 0.0 if struck < 0.0 else struck
	for j in 3:
		var l := (j - 1) * 0.24
		_score(P, _floor(at, _from(aim, -0.9, l)), _floor(at, _from(aim, 0.75, l * 1.7)), 5.0 if struck < 0.0 else 9.0, clampf(k * 1.3, 0.0, 1.0), (0.1 + 0.5 * k) if struck < 0.0 else clampf(1.0 - s * 2.2, 0.0, 1.0), clampf((0.8 - s) * 3.0, 0.0, 1.0), 130 + j)


## A gap in her flock: the light that comes down through it lies on the rock in torn pieces, wide at its middle, none of it a ring.
static func pool(P, q: Dictionary, t: float) -> void:
	var r: float = float(q["r"]) * float(q["k"])
	if r < 0.4:
		return
	var at := Vector2(q["x"], q["y"])
	for g in 2:
		var pts := PackedVector2Array()
		for i in 26:
			var a := i * TAU / 26.0
			var b := r * (1.0 - g * 0.24) * (0.9 + 0.1 * sin(i * 2.6 + t * 1.7 + g) + 0.08 * (GP.hash(i, g, 141) - 0.5))
			pts.append(_floor(at, Vector2(cos(a), sin(a)) * b))
		P.draw_colored_polygon(pts, Color(Color("#dfe6f2"), 0.08))


# --- what her moves throw off ---------------------------------------------------------------------------------------------------------------------------------------

## THE DUST of them, on the floor (a mark of its own, `queen:loose`: `T` her move's own clock, `w` where she was as it began).
static func loose_floor(P, QR, p: Dictionary) -> void:
	var t: float = p["T"]
	var at := Vector2(p["x"], p["y"])
	var aim := atan2(float(p["fy"]), float(p["fx"]))
	var here := Iso.to_screen(at.x, at.y)
	match str(p["id"]):
		"queen:rake":
			dust(P, here, (t - 0.3) / 0.5, 90.0, 16, 201)
			var hit := _floor(at, _from(aim, 1.6, 0.0))
			dust(P, hit, (t - float(QR.RAKE["hit"])) / 0.5, 120.0, 20, 203)
			stones(P, hit, t - float(QR.RAKE["hit"]), 110.0, 12, 204)
			dust(P, here, (t - 52.0 / 30.0) / 0.35, 50.0, 8, 205)
		"queen:gust":
			dust(P, here, (t - float(QR.GUST["hit"])) / 0.5, 110.0, 18, 206)
		"queen:drop", "queen:home":
			dust(P, here, (t - BEAT) / 0.6, 190.0, 40, 207)
			dust(P, here, (t - BEAT) / 0.45, 80.0, 16, 208, Vector2.ZERO, 2.6)
			cry(P, (t - BEAT) / 0.5, 210.0, 209, here)
		"queen:call":
			for i in 3:
				dust(P, here, (t - 0.45 - 0.35 * i) / 0.6, 190.0, 18, 210 + i)
				cry(P, (t - 0.45 - 0.35 * i) / 0.5, 240.0, 310 + i, here)
		"queen:eclipse":
			dust(P, here, (t - float(QR.ECLIPSE["hit"])) / 0.6, 200.0, 26, 214)


## A CRY OF HERS over the rock, `k` 0 to 1, out to `far` dots round `at`: the air pressed flat runs outward, and what lies there with it: low dust torn along its way, small
## feathers, their points outward, skipping. No ring: gaps, some of it ahead, some behind.
static func cry(c: CanvasItem, k: float, far: float, seed: int, at := Vector2.ZERO) -> void:
	if k <= 0.0 or k >= 1.0:
		return
	var a1 := pow(1.0 - k, 0.7)
	for i in 46:
		var h := GP.hash(i, 1, seed)
		var h2 := GP.hash(i, 2, seed)
		if h2 < k * 0.7:
			continue
		var b := i * 2.4 + h * 0.5
		var r := far * sqrt(k) * (0.55 + 0.5 * h2)
		var u := Vector2(cos(b) * 1.15, sin(b) * 0.58)
		var way := u.normalized()
		var side := Vector2(-way.y, way.x)
		var p := at + u * r - Vector2(0, 3.0 + 5.0 * h * sin(k * 9.0 + i))
		if i % 4 == 0:
			quill(c, p - Vector2(0, 5.0 + 9.0 * absf(sin(k * 11.0 + i))), way.angle() + (h - 0.5) * 0.7, 15.0 + 12.0 * h, 5.0, k * 9.0 + i, minf(1.0, a1 * 1.6))
			continue
		# (a low torn streak of dust: its head blunt, its tail drawn out behind it)
		var long := (16.0 + 34.0 * h) * (0.6 + 0.7 * sin(PI * k))
		var w := (4.0 + 6.0 * h2) * (1.0 - 0.4 * k)
		var tail := p - way * long
		_quad(c, tail + Vector2(0, 3), p + side * w + Vector2(0, 3), p + way * w + Vector2(0, 3), p - side * w * 0.7 + Vector2(0, 3), Color(ROCK[1], 0.8 * a1))
		_quad(c, tail, p + side * w * 0.8, p + way * w * 0.7, p - side * w * 0.6, Color(PALE[i % 3], 0.85 * a1))


## HER FEATHERS AND HER FIRE, over the figures.
static func loose_air(c: CanvasItem, QR, p: Dictionary) -> void:
	var t: float = p["T"]
	var at := Vector2(p["x"], p["y"])
	var aim := atan2(float(p["fy"]), float(p["fx"]))
	var here := Iso.to_screen(at.x, at.y)
	var way := (_floor(at, _from(aim, 1.0, 0.0)) - here) / 45.0
	match str(p["id"]):
		"queen:rake":
			torn(c, here + Vector2(0, -110), t - 0.36, 7, 90.0, 221)
			torn(c, _floor(at, _from(aim, 1.6, 0.0)) + Vector2(0, -60), t - float(QR.RAKE["hit"]), 9, 120.0, 222)
		"queen:gust":
			torn(c, here + way * 60.0 + Vector2(0, -80), t - float(QR.GUST["hit"]), 16, 260.0, 223, way, 0.75)
		"queen:drop", "queen:home":
			torn(c, here + Vector2(0, -90), t - BEAT, 12, 150.0, 224)
			var hit := DROP_HIT if p["id"] == "queen:drop" else HOME_HIT
			if t >= hit and p.has("lx"):
				torn(c, Iso.to_screen(p["lx"], p["ly"]) + Vector2(0, -50), t - hit, 22, 230.0, 225, Vector2.ZERO, 1.2)
		"queen:call":
			if t > 0.36 and t < 1.3:
				sparks(c, here + Vector2(0, -190), t, 12, 80.0, 120.0, 226)
			torn(c, here + Vector2(0, -150), t - 0.4, 10, 170.0, 227, Vector2(0, -0.5), 1.2)
		"queen:eclipse":
			if t > 0.7 and t < 1.8:
				sparks(c, here + Vector2(0, -200), t, 16, 90.0, 150.0, 228)
			torn(c, here + Vector2(0, -120), t - float(QR.ECLIPSE["hit"]), 18, 260.0, 229, Vector2.ZERO, 1.1)


## THE CAMERA GOES UP TO HER while she hangs over him or rears (her face stays in the picture while she strikes), and back.
static func _lean(m, act: bool, t: float, hit: float, id: String, dt: float) -> void:
	var h = m.mgr.hero if m != null and is_instance_valid(m) else null
	if h == null or not is_instance_valid(h) or m.cine != null:
		return
	var want := Vector2.ZERO
	if act and t < hit + 0.12 and id in ["queen:rake", "queen:gust", "queen:call", "queen:eclipse"]:
		var d: Vector2 = m.position - h.position
		want = Vector2(clampf(d.x * 0.25, -70.0, 70.0), clampf(minf(0.0, d.y) * 0.55 - 88.0, -165.0, 0.0))
	# (up after her as she goes; and to her, stuck in the ground)
	if act and id in ["queen:drop", "queen:home"]:
		if t < GONE_UP:
			want = Vector2(0.0, -70.0 * clampf(t / BEAT, 0.0, 1.0))
		elif t > hit and t < hit + 1.1:
			want = Vector2(0.0, -50.0)
	# (between her moves, when she is far off to a side of him: a little her way)
	if not act:
		var d: Vector2 = m.position - h.position
		if absf(d.x) > 190.0:
			want = Vector2(clampf(d.x * 0.3, -110.0, 110.0), clampf(minf(0.0, d.y + 60.0) * 0.5, -60.0, 0.0))
	h.lean = h.lean.lerp(want, 1.0 - exp(-(7.0 if act else 3.0) * dt)) if want != Vector2.ZERO or h.lean.length() > 0.5 else Vector2.ZERO
	h.set_meta("boss_lean", h.lean)


## Taken away before its time: the camera is his again.
static func loose_gone(P) -> void:
	for q in P.list:
		if q.get("a1") == "queen:fall":
			return
	if P.hero != null and is_instance_valid(P.hero):
		P.hero.lean = Vector2.ZERO
		P.hero.set_meta("boss_lean", Vector2.ZERO)


## Its clock: her move's own while she is at it, then its own.
static func loose_step(p: Dictionary, dt: float) -> bool:
	var m = p.get("src")
	if m != null and is_instance_valid(m):
		var on: bool = not m.dead and m.h2.act != null and is_same(m.h2.act, p.get("act"))
		# (one of these at a time moves the camera: the one of the move she is at, or the last)
		if not m.dead and (on or m.h2.act == null):
			_lean(m, on, float(p["T"]), float(m.h2.acts()[int(m.h2.act["i"])]["hit"]) if on else 0.0, str(p["id"]), dt)
	if m != null and is_instance_valid(m) and not m.dead and m.h2.act != null and is_same(m.h2.act, p.get("act")):
		p["T"] = float(m.h2.act["t"])
		if str(p["id"]) in ["queen:drop", "queen:home"] and not p.has("lx") and float(p["T"]) >= float(m.h2.acts()[int(m.h2.act["i"])]["hit"]):
			p["lx"] = m.world.x
			p["ly"] = m.world.y
	else:
		p["T"] = float(p["T"]) + dt
	return float(p["T"]) < 5.0


## WHERE SHE STANDS IN HER FALL, `t` into it: the edge her pictures have 1.7 tiles behind her is further off in some layings; she staggers back to the true one,
## so that it is the rock's own edge her wing catches. Where the drop lies behind the ledge she would go down behind its face, cut off by it: there she reels
## along the edge as well, to the nearer side where nothing stands below her, and only her wing lies on the rock. All of her is seen, before the light.
static func fall_at(P, p: Dictionary, t: float) -> Vector2:
	var f := Vector2(p["fx"], p["fy"])
	var from := Vector2(p["x"], p["y"])
	if not p.has("back_to"):
		var d := 0.0
		while d < 5.0:
			var q := from - f * d
			if not P.map.walkable(floori(q.x), floori(q.y)):
				break
			d += 0.1
		p["back_to"] = clampf(d - 60.0 * 1.12 / 39.19, 0.0, 3.0) if d < 5.0 else 0.0
		p["aside"] = _aside(P, from - f * float(p["back_to"])) if f.x + f.y > 0.0 else 0.0
	var k := clampf((t - 0.05) / 0.8, 0.0, 1.0)
	var side := Vector2(0.5, -0.5) * float(p["aside"])
	k = k * k * (3.0 - 2.0 * k)
	if side == Vector2.ZERO:
		return from - f * (float(p["back_to"]) * k + drift(t))
	return from - f * float(p["back_to"]) * k + side * k + side.normalized() * 1.25 * drift(t)


## Whether she falls clear of the rock (then nothing of her is left out).
static func clear(p: Dictionary) -> bool:
	return float(p.get("aside", 0.0)) != 0.0


## How far along the edge (tiles of 64 dots across the screen, to its right; 0: nowhere) she must reel from `at` for her body to have nothing but the drop below it.
static func _aside(P, at: Vector2) -> float:
	var D = load("res://scripts/act1/boss_ground.gd").of(P.map.depth).get("drop")
	if D == null:
		return 0.0
	var o := Iso.to_screen(at.x, at.y)
	for i in range(1, 41):
		for s in [-1.0, 1.0]:
			var far: float = i * 0.25 * s
			var ok := true
			for x in [-72.0, -36.0, 0.0, 36.0, 72.0]:
				for y in range(-40, 440, 16):
					var w := Iso.to_world(o + Vector2(far * 64.0 * 0.5 + x, y)).floor() - Vector2(D["dx0"], D["dy0"])
					if w.x >= 0.0 and w.y >= 0.0 and w.x < D["dw"] and w.y < D["dh"] and int(D["cells"][int(w.y) * int(D["dw"]) + int(w.x)]) != 1:
						ok = false
						break
				if not ok:
					break
			if ok:
				return far
	return 0.0


## THE CAMERA GOES WITH HER over the edge, and comes back to him.
static func fall_lean(P, p: Dictionary, t: float) -> void:
	var h = P.hero
	if h == null or not is_instance_valid(h):
		return
	var want := Vector2.ZERO
	if t > 0.5 and t < GONE - 0.35:
		var at := fall_at(P, p, t)
		var d: Vector2 = Iso.to_screen(at.x, at.y) - h.position
		want = Vector2(clampf(d.x * 0.6, -190.0, 190.0), clampf(d.y * 0.3 + (110.0 if t > 1.0 else 0.0), -60.0, 150.0))
	h.lean = h.lean.lerp(want, 1.0 - exp(-4.0 * P.get_process_delta_time())) if t < FALL - 0.15 else Vector2.ZERO
	h.set_meta("boss_lean", h.lean)


## (torn loose she falls away from the rock, out into the light: tiles)
static func drift(t: float) -> float:
	return 3.4 * clampf((t - TORN) / (GONE - TORN), 0.0, 1.0) ** 0.8 if t < GONE else 0.0


## HER FEATHERS COME UP AFTER HER, out of the drop past its edge, turning over, slower and slower, gone (`t` seconds into her fall; `at` where she went over,
## `f` the way she faced).
static func feathers_up(c: CanvasItem, at: Vector2, f: Vector2, t: float) -> void:
	var edge := Iso.to_screen(at.x - f.x * 1.2, at.y - f.y * 1.2)
	torn(c, edge + Vector2(0, -30), t - TORN, 9, 90.0, 241, Vector2(0, -0.6), 1.0)
	for i in 22:
		var h := GP.hash(i, 1, 243)
		var h2 := GP.hash(i, 2, 243)
		var s := t - TORN - 0.45 - 1.1 * h2
		var k := s / (1.7 + 0.5 * h)
		if k <= 0.0 or k >= 1.0:
			continue
		var out := 1.0 - pow(1.0 - k, 1.8)
		var q := edge + Vector2((h - 0.5) * 230.0 * (0.4 + 0.9 * out) + sin(s * 3.2 + i) * 22.0, 90.0 - (210.0 + 130.0 * h2) * out)
		quill(c, q, sin(s * 2.4 + i) * 1.1 + h * 6.0, 26.0 + 26.0 * h * h2 + 8.0, 7.0 + 5.0 * h, s * 5.0 + i, clampf(minf(k * 6.0, (1.0 - k) * 3.0), 0.0, 1.0))
