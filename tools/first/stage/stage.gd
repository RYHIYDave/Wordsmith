## THE STAGE: a hero drawn new seen moving and striking within seconds, without the game and without its import (tools/first/stage.sh). His real pictures (godot/assets/first), the game's
## real scripts for them (godot/scripts/first/first.gd, cloth.gd, answers.gd); round them only so much of the game as they ask for: a floor of three tones, foes that stand there.
## NOT THE GAME: no light of a level, no sound, no rules. For looking at poses, cloth and blows while they are drawn.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const First := preload("res://scripts/first/first.gd")
const L := preload("res://scripts/fx_looks.gd")

class Fx extends Node2D:
	var _since_hold := 9.0
	var held := 0.0
	func hold(secs: float) -> void:
		if _since_hold < 0.2:
			return
		_since_hold = 0.0
		held = secs

## His old pictures, as far as they are asked for: which list, how many.
class Old extends RefCounted:
	var _names := {}
	var moves := true
	var tail_looks := {}
	const N := {0: 60, 2: 15, 14: 43, 19: 43, 20: 30}
	func count(_side: int, list: int) -> int:
		return N.get(list, 30)

class Hero extends Node2D:
	var cls := "warrior"
	var first = null
	var first_none := ""
	var _clock := 0.0
	var in_town := false
	var walked := 0.0
	var world := Vector2.ZERO
	var face := Vector2(1, 0)
	var _lift := 0.0
	var _sprite: Sprite2D
	var _tails_back: Node2D
	var _tails_front: Node2D
	var kit = null
	var _clips_gs := {"14": {"hit": 1.0 / 3.0, "fps": 30, "n": 37}, "19": {"hit": 1.0 / 3.0, "fps": 30, "n": 28}, "20": {"hit": 0.5, "fps": 30, "n": 35}}
	var fx
	var map = null
	var burst_from: Array = []
	var nudged := Vector2.ZERO
	var side := 0
	var old := Old.new()
	func arms() -> String:
		return ""
	func _ready() -> void:
		_tails_back = Node2D.new()
		add_child(_tails_back)
		_sprite = Sprite2D.new()
		_sprite.centered = false
		add_child(_sprite)
		_tails_front = Node2D.new()
		add_child(_tails_front)
	func turn(v: Vector2) -> void:
		face = v
		side = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"].find(["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"][posmod(roundi(rad_to_deg(atan2(v.y, v.x)) / 45.0), 8)])
	func show_(list: int, i: int, dt: float) -> void:
		first = First.of(self)
		if first == null:
			return
		var f: Dictionary = first.pic(old, side, list, i)
		if f.is_empty():
			return
		preload("res://scripts/ink.gd").wear(_sprite, f["tex"])
		_sprite.offset = f["offset"]
		_sprite.scale = Vector2.ONE * float(f["scale"])
		first.with(f, side, dt)

class Art extends RefCounted:
	var name := "skeleton"

## A foe that stands there: pictures of the prison's dead, as they are baked.
class Foe extends Node2D:
	var world := Vector2.ZERO
	var def := {"size": "small"}
	var boss := false
	var dead := false
	var kind := "skeleton"
	var art := Art.new()
	var _sprite: Sprite2D
	var _lift := 0.0
	var shoved := Vector2.ZERO
	var id := 0
	var life := 2
	var bake: Dictionary
	var sheets: Array
	var side := 0
	var t := 0.0
	var _flung := {}
	var off := Vector2.ZERO
	var die := 9
	func _head() -> float:
		return 34.0
	func _place() -> void:
		position = Iso.to_screen(world.x, world.y)
		_sprite.position = shoved + off
	func pic(list: int, i: int) -> void:
		var at: Array = bake["at"]
		if not bake.has("by"):
			bake["by"] = {}
			for k in range(0, at.size(), 4):
				bake["by"][Vector3i(at[k], at[k + 1], at[k + 2])] = int(at[k + 3])
		var n: int = bake["by"].get(Vector3i(side, list, i), -1)
		if n < 0:
			return
		var f: Array = bake["frames"][n]
		var p: Dictionary = bake["parts"][int(f[5])]
		var tex := AtlasTexture.new()
		tex.atlas = sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		_sprite.texture = tex
		_sprite.offset = -Vector2(p["ax"], p["ay"]) * float(p["density"])
	func flung_by(way: Vector2, far: float, high: float, _wait := 0.0) -> void:
		var on := Iso.to_screen(way.x, way.y) * far
		_flung = {"on": on, "high": high, "t": 0.0, "dur": 0.3 + high * 0.003, "turn": (1.0 if on.x >= 0.0 else -1.0) * minf(1.5, high * 0.03)}
	func step(dt: float) -> void:
		t += dt
		if dead:
			if not _flung.is_empty():
				_flung["t"] = float(_flung["t"]) + dt
				var k := clampf(float(_flung["t"]) / float(_flung["dur"]), 0.0, 1.0)
				off = (_flung["on"] as Vector2) * (1.0 - (1.0 - k) * (1.0 - k)) - Vector2(0.0, float(_flung["high"]) * 4.0 * k * (1.0 - k))
				_sprite.rotation = float(_flung["turn"]) * sin(PI * k)
				_place()
			var many: int = bake["lens"][side][4]
			pic(4, mini(many - 1, int(t * 30.0)))
			_sprite.modulate.a = clampf(2.4 - t, 0.0, 1.0)
		else:
			pic(0, int(t * 10.0) % int(bake["lens"][side][0]))

var h: Hero
var fx: Fx
var stands: Node2D
var foes: Array = []
var cam: Camera2D
var t := 0.0
var out := ""
var n := 0
var plan: Array = []
var marks: Array = []
var arg := {}
## (his cut now: which, since when; -1 none)
var cut := -1
var cut_t := 0.0
var idle_t := 0.0
var landed := false
var _dead: Dictionary
var _sheets: Array = []
var _pal: ShaderMaterial

func png(path: String) -> Texture2D:
	var img := Image.new()
	img.load_png_from_buffer(FileAccess.get_file_as_bytes(path))
	return ImageTexture.create_from_image(img)

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--") and a.contains("="):
			arg[a.substr(2).get_slice("=", 0)] = a.split("=", true, 1)[1]
	out = arg.get("out", "/tmp")
	seed(int(arg.get("seed", "7")))
	First.tried = [arg.get("hero", "warrior")]
	var floor_ := Node2D.new()
	floor_.draw.connect(_floor.bind(floor_))
	add_child(floor_)
	# (`--floor=none`: he alone, cut out: no ground, no shade, what is not him clear)
	if arg.get("floor", "") == "none":
		floor_.visible = false
		get_viewport().transparent_bg = true
		RenderingServer.set_default_clear_color(Color(0, 0, 0, 0))
	fx = Fx.new()
	add_child(fx)
	var shade := Node2D.new()
	shade.draw.connect(_shades.bind(shade))
	shade.name = "Shade"
	shade.visible = arg.get("floor", "") != "none"
	add_child(shade)
	stands = Node2D.new()
	stands.y_sort_enabled = true
	add_child(stands)
	h = Hero.new()
	h.cls = arg.get("hero", "warrior")
	h.fx = fx
	stands.add_child(h)
	cam = Camera2D.new()
	cam.zoom = Vector2.ONE * float(arg.get("zoom", "1"))
	add_child(cam)
	cam.make_current()
	_dead = JSON.parse_string(FileAccess.get_file_as_string("res://assets/dead/dead_skeleton_0.json"))
	for s in _dead["sheets"]:
		_sheets.append(png("res://assets/dead/" + s))
	_pal = ShaderMaterial.new()
	_pal.shader = Shader.new()
	_pal.shader.code = "shader_type canvas_item;\nuniform sampler2D pal : filter_nearest;\nvarying vec4 own;\nvoid vertex() { own = COLOR; }\nvoid fragment() { vec4 c = texelFetch(pal, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0); COLOR = c * own; }\n"
	_pal.set_shader_parameter("pal", png("res://assets/dead/pal.png"))
	# (what is played: name, seconds; `chain:<degrees>`: the way he strikes)
	for p in str(arg.get("plan", "stand:1.5,run:2.2,chain:3.6,stand:1.6")).split(","):
		plan.append([p.get_slice(":", 0), float(p.get_slice(":", 1)), float(p.get_slice(":", 2)) if p.get_slice_count(":") > 2 else 0.0])
	h.turn(Vector2(1, 0).rotated(deg_to_rad(float(arg.get("way", "0")))))
	RenderingServer.frame_post_draw.connect(_kept)

func _foe(at: Vector2, size := "small") -> void:
	var m := Foe.new()
	m.bake = _dead
	m.sheets = _sheets
	m.world = at
	m.id = foes.size()
	m.def = {"size": size}
	m.side = [3, 0, 1, 2][posmod(int(round((h.world - at).angle() / (PI / 2.0))), 4)]
	m._sprite = Sprite2D.new()
	m._sprite.centered = false
	m._sprite.material = _pal
	if size != "small":
		m._sprite.scale = Vector2.ONE * 1.35
	m.add_child(m._sprite)
	stands.add_child(m)
	m._place()
	m.step(randf())
	foes.append(m)

func _floor(on: Node2D) -> void:
	var tones: Array = {"dark": ["#2b2740", "#312c48", "#262238"], "pale": ["#8f8a8c", "#9a9594", "#847f84"], "red": ["#5a2a30", "#653036", "#4e242c"]}[arg.get("floor", "dark")]
	for y in range(-16, 24):
		for x in range(-16, 24):
			var p := Iso.to_screen(x, y)
			on.draw_colored_polygon(PackedVector2Array([p, p + Vector2(32, 16), p + Vector2(0, 32), p + Vector2(-32, 16)]), Color(tones[0]))
			on.draw_colored_polygon(PackedVector2Array([p + Vector2(0, 1), p + Vector2(30, 16), p + Vector2(0, 31), p + Vector2(-30, 16)]), Color(tones[1 if (x * 7 + y * 13) % 5 else 2]))

func _shades(on: Node2D) -> void:
	var blot := func(p: Vector2, r: float, a: float) -> void:
		for i in 6:
			var k := 1.0 - i / 6.0
			on.draw_set_transform(p, 0.0, Vector2(1.0, 0.5))
			on.draw_circle(Vector2.ZERO, r * 22.6 * 1.5 * 2.0 * k * 0.8, Color(0, 0, 0, a / 5.0))
	if h.first != null and h.first.shows():
		for q in h.first.shades():
			var w: Vector2 = h.world + q[0]
			blot.call(Iso.to_screen(w.x, w.y), q[1], q[2])
	for m in foes:
		blot.call(Iso.to_screen(m.world.x, m.world.y) + m.off * Vector2(1, 0.5), 0.3, 0.6)
	on.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _process(dt0: float) -> void:
	# (the game held: as fx.gd holds it)
	var dt := dt0
	fx._since_hold += dt0
	if fx.held > 0.0:
		fx.held -= dt0
		dt = dt0 * 0.06
	h._clock += dt
	t += dt
	if plan.is_empty():
		return
	var p: Array = plan[0]
	var list := 0
	var i := 0
	idle_t += dt
	match p[0]:
		"run":
			cut = -1
			var a: float = t / maxf(0.01, float(p[1])) * TAU if float(p[2]) == 0.0 else deg_to_rad(float(p[2]))
			var way := Iso.screen_dir_to_world(Vector2.RIGHT.rotated(a))
			h.turn(way)
			var by := way * 4.6 * dt
			h.world += by
			h.walked += by.length()
			list = 2
			i = int(idle_t * 30.0) % 15
		"chain":
			if cut < 0:
				cut = 0
				cut_t = 0.0
				landed = false
				h.turn(Vector2(1, 0).rotated(deg_to_rad(float(p[2]))))
				_step_in()
				if arg.get("foes", "1") == "1":
					for q in [[1.9, 0.1], [2.3, 1.0], [2.2, -1.1], [3.1, 0.3]]:
						_foe(h.world + h.face * float(q[0]) + h.face.orthogonal() * float(q[1]), "small" if q[0] < 3.0 else "medium")
			else:
				cut_t += dt
			# (a blow every 0.92 s, as his sword has it)
			if cut_t >= 0.92 and t < float(p[1]) - 1.2:
				cut_t -= 0.92
				cut = (cut + 1) % 3
				landed = false
				_step_in()
			list = [14, 19, 20][cut]
			i = int(cut_t * 30.0 + 0.001)
			if i >= h.old.count(0, list):
				list = 0
			if cut_t >= 1.0 / 3.0 and not landed:
				landed = true
				_strike(list)
		_:
			cut = -1
			if float(p[2]) != 0.0:
				h.turn(Vector2(1, 0).rotated(deg_to_rad(float(p[2]))))
	h.position = Iso.to_screen(h.world.x, h.world.y)
	h.show_(list, i, dt)
	if h.first != null and h.first.shows() and h.first.now["name"].begins_with("tap") and (marks.is_empty() or marks[-1][1] != "%s %d" % [h.first.now["name"], h.first.now["i"]]):
		marks.append([n, "%s %d" % [h.first.now["name"], h.first.now["i"]]])
	for m in foes.duplicate():
		m.step(dt)
		if m.dead and m.t > 2.4:
			foes.erase(m)
			m.queue_free()
	cam.position = (h.position + Vector2(0, -24) - h.nudged - stepped * (maxf(0.0, 1.0 - cut_t * 30.0 / 4.0) if cut >= 0 else 0.0)).round()
	get_node("Shade").queue_redraw()
	if t >= float(p[1]):
		t = 0.0
		plan.pop_front()

## (a third of a tile at the beginning of each: hero.gd STRIKE step, warrior_moves.gd step_left)
var stepped := Vector2.ZERO


func _step_in() -> void:
	h.world += h.face * 0.33
	stepped = Iso.to_screen(h.face.x * 0.33, h.face.y * 0.33)


func _strike(_list: int) -> void:
	var best = null
	for m in foes:
		var d: Vector2 = m.world - h.world
		if m.dead or d.length() > 2.7 or d.normalized().dot(h.face) < 0.2:
			continue
		if best == null or d.length() < best.world.distance_to(h.world):
			best = m
	if best == null:
		return
	best.life -= 1 if best.def["size"] == "small" else 0
	if best.life <= 0:
		best.dead = true
		best.t = 0.0
	h.first.Answers.met(h, best, 0, false)

func _kept() -> void:
	if plan.is_empty():
		FileAccess.open(out + "/marks.json", FileAccess.WRITE).store_string(JSON.stringify(marks))
		if h.first != null and h.first.answers != null:
			print("ANSWERS ", h.first.answers.seen)
		get_tree().quit()
		return
	get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [out, n])
	n += 1
