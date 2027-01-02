## THE MOTH PAINTED ANEW (floor 20's boss): the switch, and how her live body (moth_anew_rig.gd, her moves moth_anew_moves.gd) stands in for pictures.
## OFF till the owner's yes; `--mothanew=1` turns it on for a run (anew.gd ROWS). Her rules, their times, reaches and numbers are act3/moth.gd's, switch
## on or off; what she sends out painted anew: moth_anew_fx.gd.
##   To the rest of the game she is a figure of lists as before ("moth_anew", tools/moth_anew_index.py: as many pictures a list as today's, every one of
##   them the same empty place); which moment of which move is shown is read off her rules' own clocks (`_now`), and her sprite shows her live picture.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const Mv := preload("res://scripts/act3/moth_anew_moves.gd")

static var MOTH_ANEW: bool = preload("res://scripts/late_flags.gd").of("act3/moth_anew", "MOTH_ANEW", false)

const LISTS := "res://assets/monsters/moth_anew_lists.json"
static var _lists = null
## The dying: her wings to bare ribs, her fur gone, her body gone; her eyes are the last (seconds of her death, from and to).
const RIBS := [1.9, 3.0]
const FUR := [2.7, 3.7]
const BODY := [3.4, 4.1]
## (the flame in the one eye goes out, and it with it; then the other's)
const EYES := [[4.15, 4.55], [4.6, 5.0]]
const GONE := 5.05
## How often she is drawn, seconds; for a phone that cannot, half as often (moth_anew_rig.gd LIGHT).
const EVERY := [0.031, 0.064]


static func figure_of(figure: String) -> String:
	return "moth_anew" if MOTH_ANEW and figure == "moth" else figure


static func lists_of(_name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))
	return _lists["moth_anew"]


static func top(sprite: CanvasItem, _name: String) -> float:
	return float(sprite.get_meta("top", 160.0))


static func hold(_m) -> void:
	pass


static func rig_of(m):
	return m.get_meta("moth_rig") if m.has_meta("moth_rig") and is_instance_valid(m.get_meta("moth_rig")) else null


## Which move she is in and how far (seconds): her rules' own clocks.
static func _now(m, list: String) -> Array:
	if m.dead:
		return ["die", m._anim_t]
	var h = m.h2
	if h != null and h.act != null and m.state == "act":
		return [str(h.acts()[h.act["i"]]["clip"]), float(h.act["t"])]
	if list == "reel" or list == "perchReel":
		return [list, m.struck_t]
	if list == "perch":
		return ["perch", h.beat()]
	return ["idle", h.beat() if h != null else m._anim_t]


static func _span(t: float, a: Array) -> float:
	return clampf((t - float(a[0])) / (float(a[1]) - float(a[0])), 0.0, 1.0)


## Each picture of her (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, list: String, _i: int) -> void:
	if not MOTH_ANEW:
		return
	var s: Sprite2D = m._sprite
	var rig = rig_of(m)
	if rig == null:
		rig = Rig.new()
		m.add_child(rig)
		m.set_meta("moth_rig", rig)
		# (what her blows show, in hand before the first of them; let go of with her)
		var Fx = load("res://scripts/act3/moth_anew_fx.gd")
		Fx.ready_up()
		rig.tree_exiting.connect(Fx.let_go)
		rig.set_meta("yaw", atan2(m.face.y, m.face.x))
		rig.set_meta("at", m.world)
	if s.material == null or not s.material.has_meta("moth"):
		s.material = All.ink(Rig.inks(), Rig.LOOK)
		s.material.set_meta("moth", true)
		# (its dots are places in a list: never mixed, however the picture is drawn)
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.texture = rig.view.get_texture()
	# (hung by where the floor under her is in her picture: moth_anew_rig.gd AX, AY)
	s.offset = -Vector2(Rig.AX, Rig.AY)
	if m.h2 != null and m.h2.has_method("pose_name") and m.h2.fx != null and not m.waits:
		s.scale *= m.h2.grow
		s.visible = s.visible and not (m.dead or m.h2.ended) and m.h2.move != "cocoon"
	_eye_up(m, rig)
	var fr := Engine.get_process_frames()
	if rig.get_meta("frame", -1) == fr:
		return
	rig.set_meta("frame", fr)
	var dt: float = m.get_process_delta_time()
	var due: float = float(rig.get_meta("due", 0.0)) + dt
	var now := _now(m, list)
	# (drawn thirty times a second and no more; and not at all while nothing of her is on the screen)
	if rig.has_meta("was") and (due < float(EVERY[int(Rig.LIGHT)]) - 0.002 or not (_in_sight(m) or m.h2.has_method("pose_name"))):
		rig.set_meta("due", due)
		return
	rig.set_meta("due", 0.0)
	if m.frozen_t > 0.0 and not m.dead and rig.has_meta("was"):
		return
	if m.h2 != null and m.h2.has_method("pose_name") and m.h2.fx != null and not m.waits:
		var us := Time.get_ticks_usec()
		fight_step(rig, m, due)
		m.h2.cost[1] += Time.get_ticks_usec() - us
		m.h2.cost[3] += 1
		s.set_meta("top", rig.get_meta("top"))
		return
	step(rig, m, str(now[0]), float(now[1]), due)
	s.set_meta("top", rig.get_meta("top"))
	s.visible = s.visible and not (m.dead and float(now[1]) > GONE)


static func _in_sight(m) -> bool:
	var at: Vector2 = m._sprite.get_global_transform_with_canvas().origin
	return Rect2(at - Vector2(Rig.AX, Rig.AY), Vector2(Rig.W, Rig.H)).intersects(m.get_viewport_rect())


## THE PICTURE GOES UP TOWARD HER while she is fought, so that her face is in it when she strikes; he stays well over the buttons.
static func _eye_up(m, rig) -> void:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h) or m.waits or m.state == "sleep" or h.scene_on or not h.alive or (m.dead and m._anim_t > 4.4):
		return
	if m.world.distance_to(h.world) > 13.0 and not m.h2.has_method("pose_name"):
		return
	# (her brow and both eyes under the bar of her name, between the buttons on the left and the map on the right; he in the lower third if need be,
	# never on the buttons; and where the two are too far apart for one picture, it stands a little further off)
	if m.h2 != null and m.h2.has_method("pose_name"):
		_eye_fight(m, rig, h)
		return
	var F := face_on(m, rig)
	var V: Vector2 = m.get_viewport_rect().size
	var top := 100.0
	var low := V.y - 82.0
	var hp: Vector2 = h.position
	var z := clampf((low - top) / maxf(1.0, hp.y - F.position.y), 0.70, 1.0)
	var c := hp + Vector2(0, -24)
	var at := Vector2(c.x + clampf((F.get_center().x - c.x) * 0.30, -130.0, 130.0), minf(c.y - 70.0, F.position.y + (V.y * 0.5 - top) / z))
	# (it goes up with her at once and comes down slowly: her next beat must not find it low)
	var held: float = minf(at.y - c.y, float(rig.get_meta("held", 0.0)) + 45.0 * m.get_process_delta_time())
	rig.set_meta("held", held)
	at.y = c.y + held
	at.y = maxf(at.y, hp.y - (low - V.y * 0.5) / z)
	at.x = clampf(at.x, F.end.x - (V.x * 0.5 - 190.0) / z, F.position.x + (V.x * 0.5 - 245.0) / z)
	at.x = clampf(at.x, hp.x - (V.x * 0.5 - 90.0) / z, hp.x + (V.x * 0.5 - 90.0) / z)
	h.look_want = at - c
	h.look_zoom_want = 1.0 if z > 0.985 else z


## In her new fight the picture stands further off, over the two of them; and while she is away in the fog, over him and her way back.
static func _eye_fight(m, rig, h) -> void:
	var F := face_on(m, rig)
	var V: Vector2 = m.get_viewport_rect().size
	var near := 1.0 - smoothstep(8.5, 12.5, float(m.h2._far))
	var top := 96.0
	var low := V.y - 82.0
	var hp: Vector2 = h.position
	var c := hp + Vector2(0, -24)
	var z := clampf((low - top) / maxf(1.0, hp.y - F.position.y), 0.72, 0.86)
	z = lerpf(0.74, z, near)
	var want := Vector2(c.x + clampf((F.get_center().x - c.x) * 0.38, -190.0, 190.0), minf(c.y - 60.0, F.position.y + (V.y * 0.5 - top) / z))
	want.y = clampf(want.y, hp.y - (low - V.y * 0.5) / z, hp.y + 60.0)
	want.x = clampf(want.x, F.end.x - (V.x * 0.5 - 190.0) / z, F.position.x + (V.x * 0.5 - 245.0) / z)
	want.x = clampf(want.x, hp.x - (V.x * 0.5 - 120.0) / z, hp.x + (V.x * 0.5 - 120.0) / z)
	var away := c + Vector2(clampf((m.position.x + m.tug.x - c.x) * 0.45, -230.0, 230.0), clampf((m.position.y + m.tug.y - 230.0 - c.y) * 0.42, -215.0, 50.0))
	# (never a jerk: what it looks at is eased before the camera eases it again)
	var at: Vector2 = (rig.get_meta("eye", want) as Vector2).lerp(away.lerp(want, near), 1.0 - exp(-m.get_process_delta_time() * 5.0))
	rig.set_meta("eye", at)
	h.look_want = at - c
	h.look_zoom_want = z


## Her brow and her two eyes, a box in the place's own dots.
static func face_on(m, rig) -> Rect2:
	var H: Transform3D = rig.bone(Rig.B_HEAD)
	var R := Rect2()
	for i in 3:
		var d: Vector2 = Rig.dot_of(H * [Vector3(20, 33, 0), Vector3(20, 3, -30), Vector3(20, 3, 30)][i]) - Vector2(Rig.AX, Rig.AY)
		var q: Vector2 = m.position + m._sprite.position + d * m._sprite.scale
		R = Rect2(q, Vector2.ZERO) if i == 0 else R.expand(q)
	return R


## The place that keeps the last word as a flame of its own (floor 20 anew: quiet_anew.gd), or null: today's.
static func place_flame(look):
	var main = look.get_parent() if look != null else null
	while main != null and not ("prison_anew" in main or main.has_method("go_to")):
		main = main.get_parent()
	var q = main.get("prison_anew") if main != null else null
	return q if q != null and is_instance_valid(q) and q.has_method("last_word") else null


## How flat the wind of her wings lays the flame now (0 upright), and how much of it there is (beaten apart, it comes back).
static func lie_of(m) -> float:
	var rig = rig_of(m) if m != null and is_instance_valid(m) else null
	return float(rig.get_meta("lie", 0.0)) if rig != null else 0.0


static func flame_left(m) -> float:
	if m == null or not is_instance_valid(m) or m.dead:
		return 0.55
	if m.h2 != null and m.h2.act != null and str(m.h2.acts()[m.h2.act["i"]]["id"]) == "moth:beat":
		var t: float = m.h2.act["t"]
		return 1.0 + 0.5 * clampf(t - 0.4, 0.0, 0.6) if t < 1.05 else clampf((t - 1.7) / 0.5, 0.12, 1.0)
	return 1.0


## A downbeat: the fog under her pressed flat, the flame laid down (its wind is felt a moment after her wings pass level).
static func _press(rig, m, v: float, move: String, dt: float) -> void:
	rig.set_meta("lie", move_toward(float(rig.get_meta("lie", 0.0)), clampf(-v / 230.0, 0.0, 1.0), dt * (7.0 if v < 0.0 else 1.6)))
	var down := v < -90.0
	if down and not bool(rig.get_meta("down", false)) and not m.dead and m.h2 != null and move != "swarm":
		m.h2.peril(m, "moth:press", m.world, {"dur": 0.95, "hit": 0.0, "k": 1.45 if move == "attack" or move == "beat" else 1.0})
	rig.set_meta("down", down if v < -90.0 or v > 0.0 else rig.get_meta("down", false))


## Her body set for moment `t` of `move`, `dt` since the last.
static func step(rig, m, move: String, t: float, dt: float) -> void:
	rig.clock += dt
	# (from one move into the next there is no jump: a tenth of a second of the last pose in it)
	if rig.get_meta("move", "") != move:
		rig.set_meta("from", rig.get_meta("was") if rig.has_meta("was") else {})
		rig.set_meta("since", 0.0)
		rig.set_meta("move", move)
	var since: float = float(rig.get_meta("since", 1.0)) + dt
	rig.set_meta("since", since)
	var from = rig.get_meta("from") if rig.has_meta("from") else null
	var k := clampf(since / 0.12, 0.0, 1.0)
	var at := func(u: float) -> Dictionary:
		var p := Mv.at(move, u)
		return p if from == null or from.is_empty() or k >= 1.0 else Mv.mixed(from, p, k * k * (3.0 - 2.0 * k))
	var P: Dictionary = at.call(t)
	# (she turns, and is never seen to jump from one side to another)
	var yaw: float = rig.get_meta("yaw")
	var to: float = atan2(m.face.y, m.face.x)
	# (down on the stones her feet stand where they stand: she faces the eye, whatever her rules turn her to for a blow)
	if m.h2 != null and (m.h2.perched() or move == "land"):
		var B: Dictionary = m.h2.book_of(m.mgr.map)
		if not B.is_empty():
			to = atan2(B["f"].y, B["f"].x)
	yaw = to if m.dead and not m.h2.perched() else lerp_angle(yaw, to, 1.0 - exp(-dt * (9.0 if move != "idle" else 5.0)))
	rig.set_meta("yaw", yaw)
	# (what hangs on her loosely is behind her way)
	var F := Vector3(cos(yaw), 0, sin(yaw))
	var trunk := F * float(P["x"]) + Vector3.UP * float(P["z"])
	var world: Vector2 = m.world
	var way := (world - (rig.get_meta("at") as Vector2)) * Rig.TILE
	rig.set_meta("at", world)
	var v: Vector3 = (trunk - (rig.get_meta("trunk", trunk) as Vector3) + Vector3(way.x, 0, way.y)) / maxf(dt, 0.001)
	rig.set_meta("trunk", trunk)
	rig.wind = rig.wind.lerp((v * -0.055).limit_length(34.0), 1.0 - exp(-dt * 12.0))
	var h = m.mgr.hero if m.mgr != null else null
	if h != null and is_instance_valid(h):
		rig.look_to = Vector3((h.world.x - world.x) * Rig.TILE, 24.0, (h.world.y - world.y) * Rig.TILE)
	var fl := flame_of(m)
	rig.warm = float(fl[1])
	rig.flame = Vector3((fl[0].x - world.x) * Rig.TILE, 34.0, (fl[0].y - world.y) * Rig.TILE)
	rig.eyes = clampf(float(P["eyes"]), 0.0, 1.0)
	if move == "die":
		rig.skin_gone = _span(t, RIBS) + _span(t, BODY)
		rig.fur_gone = _span(t, FUR)
		rig.body_gone = _span(t, BODY)
		# (what stands in her last two eyes is the flame before them, wherever it lies)
		rig.warm = maxf(rig.warm, rig.body_gone)
		rig.flame = rig.flame.lerp(rig.bone(Rig.B_HEAD).origin + Vector3(95, -20, 95), rig.body_gone)
		m._sprite.material.set_shader_parameter("edge", Color(0.74, 0.22, 0.42, 1.0 - _span(t, [0.6, 1.8])))
		rig.out_eye = Vector2(2.0 * _span(t, EYES[0]), 2.0 * _span(t, EYES[1]))
	_press(rig, m, (float(P["wing"]) - float(rig.get_meta("wing", P["wing"]))) / maxf(dt, 0.001), move, dt)
	rig.set_meta("wing", P["wing"])
	rig.lead = move_toward(rig.lead, float(Mv.LEADS.get(move, Rig.LEAD)), dt * 0.5)
	rig.pose(at, t, yaw)
	rig.draw()
	rig.set_meta("was", P)
	var up: float = (Rig.AY - Rig.dot_of(rig.bone(Rig.B_TRUNK).origin).y) * 0.5 + 52.0
	rig.set_meta("top", lerpf(float(rig.get_meta("top", up)), up, 0.2))


## HER NEW FIGHT (moth_fight.gd): her body as its move has it now.
const Poses := preload("res://scripts/act3/moth_fight_poses.gd")


static func fight_step(rig, m, dt: float) -> void:
	var F = m.h2
	rig.clock += dt
	if rig.get_meta("move", "") != F.move:
		rig.set_meta("from", rig.get_meta("was") if rig.has_meta("was") and rig.get_meta("was").has("wk") else {})
		rig.set_meta("since", 0.0)
		rig.set_meta("move", F.move)
	var since: float = float(rig.get_meta("since", 1.0)) + dt
	rig.set_meta("since", since)
	var P: Dictionary = F.pose()
	var from: Dictionary = rig.get_meta("from", {})
	var k := clampf(since / 0.22, 0.0, 1.0)
	if k < 1.0 and not from.is_empty():
		# (turned over and over, she is not turned back the long way)
		var turned: Vector3 = from["tilt"]
		from["tilt"] = Vector3(fposmod(turned.x - P["tilt"].x + 180.0, 360.0) - 180.0 + P["tilt"].x, turned.y, turned.z)
		P = Poses.mixed(from, P, k * k * (3.0 - 2.0 * k))
	var yaw: float = rig.get_meta("yaw")
	var to: float = atan2(m.face.y, m.face.x)
	var turn := angle_difference(yaw, to)
	yaw = yaw + clampf(turn * (1.0 - exp(-dt * 11.0)), -9.0 * dt, 9.0 * dt)
	F._turn = turn
	F._yaw = yaw
	rig.set_meta("yaw", yaw)
	var world: Vector2 = F.pos
	var way := (world - (rig.get_meta("at") as Vector2)) * Rig.TILE
	rig.set_meta("at", world)
	var fwd := Vector3(cos(yaw), 0, sin(yaw))
	var trunk := fwd * float(P["x"]) + Vector3.UP * float(P["z"])
	var v: Vector3 = (trunk - (rig.get_meta("trunk", trunk) as Vector3) + Vector3(way.x, 0, way.y)) / maxf(dt, 0.001)
	rig.set_meta("trunk", trunk)
	rig.wind = rig.wind.lerp((v * -0.055).limit_length(34.0), 1.0 - exp(-dt * 12.0))
	var h = m.mgr.hero
	rig.look_to = Vector3((h.world.x - world.x) * Rig.TILE, 24.0, (h.world.y - world.y) * Rig.TILE)
	var fl := flame_of(m)
	if F.flare >= 0.0 or F.move == "claw":
		rig.look_to = Vector3((fl[0].x - world.x) * Rig.TILE, 70.0, (fl[0].y - world.y) * Rig.TILE)
	s_ink(m, rig, F)
	rig.skin_gone = F.rib
	rig.fur_gone = F.bald
	rig.body_gone = F.bare
	rig.out_eye = F.out
	rig.warm = float(fl[1]) * 1.2
	rig.flame = Vector3((fl[0].x - world.x) * Rig.TILE, 60.0, (fl[0].y - world.y) * Rig.TILE)
	if F.belly > 0.02:
		# (what she has drunk shines out of her)
		var b := lerpf(float(rig.warm), 2.3, F.belly)
		rig.warm = b
		rig.flame = rig.flame.lerp(fwd * -40.0 + Vector3(0, 36, 0), clampf(F.belly * 1.5, 0.0, 1.0))
	if F.bare > 0.0:
		rig.warm = 1.0
		rig.flame = rig.bone(Rig.B_HEAD).origin + Vector3(95, -20, 95)
	rig.eyes = clampf(float(P["eyes"]), 0.0, 1.0)
	rig.burn = F.scars
	rig.cast = true
	# (far off, the fog has her)
	var mat: ShaderMaterial = m._sprite.material
	var far := smoothstep(9.5, 19.0, F._far)
	mat.set_shader_parameter("veil", Color(0.88 * F.hour.r, 0.885 * F.hour.g, 0.91 * F.hour.b, 0.80 * far))
	mat.set_shader_parameter("edge", Color(0.74, 0.22, 0.42, 1.0 - far))
	var phase: float = F.beat_at
	var rate: float = F.beat_rate
	rig.lead = 0.13
	rig.pose(func(_u: float) -> Dictionary: return P, 0.0, yaw, func(u: float) -> Dictionary: return Poses.wings_of(P, phase + u * rate), F.limbs(P))
	rig.set_meta("posed", int(rig.get_meta("posed", 0)) + 1)
	rig.draw()
	rig.set_meta("was", P)
	# (the words she carries sit still over the middle of her: they go where she goes, and not with each beat of her)
	rig.set_meta("top", 118.0)


## Black in her last act; what glows on her keeps its light in the dark.
static func s_ink(m, _rig, F) -> void:
	var mat: ShaderMaterial = m._sprite.material
	var black: bool = F.stage == 3
	if mat.get_meta("black", false) != black:
		mat.set_meta("black", black)
		mat.set_shader_parameter("ink", Rig.black() if black else Rig.inks())
	var c: Color = m._sprite.modulate
	mat.set_shader_parameter("dark", Vector3(maxf(0.3, c.r), maxf(0.3, c.g), maxf(0.3, c.b)) if c.g < 0.95 else Vector3.ONE)


## The one small flame of the top: where on the floor, how strong. The new place's own (quiet_anew.gd: under its bell, on the stand or where it rolled);
## today's top has the reading-stand's light, half as warm.
static func flame_of(m) -> Array:
	var main = m.mgr.main if m.mgr != null else null
	if main == null or m.mgr.map == null or m.mgr.map.land == null or m.mgr.map.land.get("tower") == null:
		return [Vector2.ZERO, 0.0]
	var q = main.get("prison_anew")
	if q != null and is_instance_valid(q) and q.has_method("last_word") and q.has_method("_flame_now"):
		var f: Vector4 = q._flame_now()
		return [preload("res://scripts/iso.gd").to_world(Vector2(f.x, f.y)), f.w]
	var T: Dictionary = m.mgr.map.land["tower"]["top"]
	# (on its stand; or, that knocked over, on the stones before her; beaten apart, its light goes out of her fur with it)
	if m.h2 != null and int(m.h2.a1.get("bookDown", 0)) != 0:
		return [m.h2.book_of(m.mgr.map)["book"], 1.1 * flame_left(m)]
	return [Vector2(float(T["cx"]), float(T["cy"])), 0.7]
