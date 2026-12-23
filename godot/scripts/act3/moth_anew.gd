## THE MOTH PAINTED ANEW (floor 20's boss): the switch, and how her live body (moth_anew_rig.gd, her moves moth_anew_moves.gd) stands in for pictures.
## OFF till the owner's yes; `--mothanew=1` turns it on for a run (anew.gd ROWS). Her rules, their times, reaches and numbers are act3/moth.gd's, switch
## on or off; what she sends out painted anew: moth_anew_fx.gd.
##   To the rest of the game she is a figure of lists as before ("moth_anew", tools/moth_anew_index.py: as many pictures a list as today's, every one of
##   them the same empty place); which moment of which move is shown is read off her rules' own clocks (`_now`), and her sprite shows her live picture.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const Mv := preload("res://scripts/act3/moth_anew_moves.gd")

static var MOTH_ANEW := false

const LISTS := "res://assets/monsters/moth_anew_lists.json"
static var _lists = null
## The dying: her wings to bare ribs, her fur gone, her body gone; her eyes are the last (seconds of her death, from and to).
const RIBS := [1.9, 3.0]
const FUR := [2.7, 3.7]
const BODY := [3.4, 4.1]
const EYES := [4.35, 4.7]


static func figure_of(figure: String) -> String:
	return "moth_anew" if MOTH_ANEW and figure == "moth" else figure


static func lists_of(_name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))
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
		rig.set_meta("yaw", atan2(m.face.y, m.face.x))
		rig.set_meta("at", m.world)
	if s.material == null or not s.material.has_meta("moth"):
		s.material = All.ink(Rig.inks(), Rig.LOOK)
		s.material.set_meta("moth", true)
	s.texture = rig.view.get_texture()
	_eye_up(m, rig)
	var fr := Engine.get_process_frames()
	if rig.get_meta("frame", -1) == fr:
		return
	rig.set_meta("frame", fr)
	var dt: float = m.get_process_delta_time()
	var due: float = float(rig.get_meta("due", 0.0)) + dt
	var now := _now(m, list)
	# (hovering, she is drawn thirty times a second; in a move, every frame)
	if (now[0] == "idle" or now[0] == "perch") and due < 0.030 and rig.has_meta("was"):
		rig.set_meta("due", due)
		return
	rig.set_meta("due", 0.0)
	if m.frozen_t > 0.0 and not m.dead and rig.has_meta("was"):
		return
	step(rig, m, str(now[0]), float(now[1]), due)
	s.set_meta("top", rig.get_meta("top"))
	s.visible = s.visible and not (m.dead and float(now[1]) > float(EYES[1]))


## THE PICTURE GOES UP TOWARD HER while she is fought, so that her face is in it when she strikes; he stays well over the buttons.
static func _eye_up(m, rig) -> void:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h) or m.waits or m.state == "sleep" or h.scene_on or not h.alive or (m.dead and m._anim_t > 4.4):
		return
	var d: Vector2 = m.position - Vector2(0, 2.0 * float(rig.get_meta("top", 160.0))) - h.position
	if m.world.distance_to(h.world) < 13.0:
		h.look_want = Vector2(clampf(d.x * 0.30, -130.0, 130.0), clampf(d.y * 0.5, -128.0, 40.0))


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
	yaw = to if m.dead else lerp_angle(yaw, to, 1.0 - exp(-dt * (9.0 if move != "idle" else 5.0)))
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
		m._sprite.material.set_shader_parameter("edge", Color(0.74, 0.22, 0.42, 1.0 - _span(t, [0.6, 1.8])))
		m._sprite.modulate.a = 1.0 - _span(t, EYES)
	rig.pose(at, t, yaw)
	rig.draw()
	rig.set_meta("was", P)
	var up: float = (Rig.AY - Rig.dot_of(rig.bone(Rig.B_TRUNK).origin).y) * 0.5 + 52.0
	rig.set_meta("top", lerpf(float(rig.get_meta("top", up)), up, 0.2))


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
	return [Vector2(float(T["cx"]), float(T["cy"])), 0.7]
