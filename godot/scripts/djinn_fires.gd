## THE FIRES OF THE DJINN'S SQUARE (djinn.gd): flames, gouts, sparks, each kind one MultiMesh of small loops set many times. The pictures
## are a byte a dot (heat and shade); the shader gives the colour, his or the market's, and burns a flame up or down by its heat alone, so
## that no dot is ever stretched.
extends RefCounted

const DIR := "res://assets/djinn/"
const FLAME := Vector2(128, 176)
const TONGUE := Vector2(184, 76)

const CELLS := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform vec2 cells;
varying vec4 c;
varying vec2 at;
void vertex() {
	// c: which picture, whose tones (0 his, 1 the market's, 2 ash), how much hotter, how much is there (0..1)
	c = INSTANCE_CUSTOM;
	float n = floor(c.x + 0.5);
	at = (UV + vec2(mod(n, cells.x), floor(n / cells.x))) / cells;
}
void fragment() {
	float b = floor(texture(TEXTURE, at).r * 255.0 + 0.5);
	COLOR = vec4(0.0);
	if (b > 0.5) {
		float heat = floor((b - 1.0) / 8.0);
		float shade = mod(b - 1.0, 8.0);
		bool smoke = heat < 5.0;
		heat = clamp(floor(heat + c.z), 0.0, 15.0);
		if (c.z < -8.0) { heat = min(heat, 4.0); smoke = true; }
		if (smoke || heat >= 5.0) {
			vec2 q = floor(at * vec2(textureSize(TEXTURE, 0)));
			float hole = fract(sin(dot(floor(q / 2.0), vec2(12.9898, 78.233))) * 43758.5453);
			if (hole < c.w) {
				COLOR = vec4(texelFetch(tones, ivec2(int(1.0 + (smoke ? min(heat, 4.0) : heat) * 8.0 + shade), int(c.y + 0.5)), 0).rgb, 1.0);
			}
		}
	}
}
"""


## A TONGUE THAT FLIES, turned to its own way: its square stays on the picture's dots, and each dot looks up where in the tongue it lies.
const TURNED := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
varying vec4 c;
varying vec2 dot_at;
void vertex() {
	// c: which picture, whose tones (and half, turned over), how much hotter, its way (turns)
	c = INSTANCE_CUSTOM;
	dot_at = VERTEX * length(MODEL_MATRIX[0].xy);
}
void fragment() {
	vec2 q = floor(dot_at) + 0.5;
	float a = c.w * 6.2831853;
	vec2 way = vec2(cos(a), sin(a));
	vec2 p = vec2(dot(q, way), dot(q, vec2(-way.y, way.x)));
	if (fract(c.y) > 0.25) { p.y = -p.y; }
	p = floor(p + vec2(92.0, 38.0));
	COLOR = vec4(0.0);
	if (p.x >= 0.0 && p.y >= 0.0 && p.x < 184.0 && p.y < 76.0) {
		float n = floor(c.x + 0.5);
		float b = floor(texelFetch(TEXTURE, ivec2(p) + ivec2(int(mod(n, 6.0)) * 184, int(floor(n / 6.0)) * 76), 0).r * 255.0 + 0.5);
		if (b > 0.5) {
			float heat = floor((b - 1.0) / 8.0);
			float shade = mod(b - 1.0, 8.0);
			bool smoke = heat < 5.0;
			heat = clamp(floor(heat + c.z), 0.0, 15.0);
			if (c.z < -8.0) { smoke = true; }
			if (smoke) { heat = min(heat, 4.0); }
			if (smoke || heat >= 5.0) {
				COLOR = vec4(texelFetch(tones, ivec2(int(1.0 + heat * 8.0 + shade), int(floor(c.y))), 0).rgb, 1.0);
			}
		}
	}
}
"""
## What they are all made with.
class Kit:
	extends RefCounted

	static func mat(cells: Vector2) -> ShaderMaterial:
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = CELLS
		m.set_shader_parameter("tones", load(DIR + "tones.png"))
		m.set_shader_parameter("cells", cells)
		return m


	## A flat square `size` big, its foot or its middle at (0, 0).
	static func quad(size: Vector2, foot: bool) -> ArrayMesh:
		var a := Vector2(-size.x / 2.0, -size.y if foot else -size.y / 2.0)
		var b := a + size
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
		arr[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
		arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		return m


	static func many(size: Vector2, foot: bool, tex: Texture2D, m: Material, n: int) -> MultiMeshInstance2D:
		var mm := MultiMesh.new()
		mm.use_custom_data = true
		mm.mesh = quad(size, foot)
		mm.instance_count = n
		mm.visible_instance_count = 0
		var o := MultiMeshInstance2D.new()
		o.multimesh = mm
		o.texture = tex
		o.material = m
		o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		return o


	static var _flame_mat: ShaderMaterial
	static var _puff_mat: ShaderMaterial
	static var _puff: Texture2D
	static var _turned: ShaderMaterial
	static var _flame: Texture2D
	static var _tongue: Texture2D


	static func fetch() -> void:
		if _flame == null:
			_flame = load(DIR + "flame.png")
			_tongue = load(DIR + "tongue.png")
			_puff = load(DIR + "puff.png")
			_puff_mat = ShaderMaterial.new()
			# (soft at its rim: its three steps of thinness)
			var sh := Shader.new()
			sh.code = CELLS.replace("0).rgb, 1.0)", "0).rgb, (heat < 0.5 ? 0.9 : (heat < 1.5 ? 0.58 : 0.28)) * c.z)").replace("heat = clamp(floor(heat + c.z), 0.0, 15.0);", "").replace("if (c.z < -8.0) { heat = min(heat, 4.0); smoke = true; }", "")
			_puff_mat.shader = sh
			_puff_mat.set_shader_parameter("tones", load(DIR + "tones.png"))
			_puff_mat.set_shader_parameter("cells", Vector2(8, 4))
			_flame_mat = mat(Vector2(12, 3))
			_turned = mat(Vector2.ONE)
			_turned.shader = Shader.new()
			_turned.shader.code = TURNED


## A FIRE: some flames standing together, half of them behind what stands in it and half before.
class Blaze:
	extends Node2D
	var back: MultiMeshInstance2D
	var front: MultiMeshInstance2D
	var flames: Array = []
	## 0 out, 1 burning, 2 as high as it goes
	var power := 1.0
	var to := 1.0
	var pace := 2.0
	## 0 his (pink to gold), 1 the market's
	var tones := 1
	## he stands in it: what burns before him burns low, so that his face is seen
	var low := false
	var none := false
	## knee high (the square's middle, so that the fight is seen); `thin`: one that stands before the hero, a third of it left
	var knee := false
	var thin := false
	## all its flames in one drawing (nobody stands in it: a lantern's, the breath's, the ring round the square)
	var one := false
	## how long it is still under water
	var wet := 0.0
	## hotter to white: the warning that he comes
	var white := 0.0
	var wide := 60.0
	var t := 0.0

	func _init(at: Vector2, w: float, n: int, s: int) -> void:
		Kit.fetch()
		position = at.round()
		wide = w
		var r := RandomNumberGenerator.new()
		r.seed = s
		for i in n:
			var a := TAU * (i + 0.5 * r.randf()) / n + 0.3
			var k: float = 1.0 if i % 3 else 0.35
			flames.append({"at": Vector2(cos(a) * w * k, sin(a) * w * 0.42 * k + 3.0).round(), "kind": (i % 2) if w > 26.0 else 2, "small": i % 3 == 2,
				"ph": r.randf() * 12.0, "side": -1.0 if r.randf() < 0.5 else 1.0, "fps": r.randf_range(13.0, 17.0), "own": r.randf_range(-1.5, 0.5), "nth": i})
		flames.sort_custom(func(p, q): return p["at"].y < q["at"].y)
		back = Kit.many(FLAME, true, Kit._flame, Kit._flame_mat, n)
		front = Kit.many(FLAME, true, Kit._flame, Kit._flame_mat, n)
		front.position.y = 0
		add_child(back)

	## what is before him is a child of `stands` itself, so that it is sorted by its own foot
	func stand_in(stands: Node2D) -> void:
		stands.add_child(self)
		front.position = position + Vector2(0, 14)
		stands.add_child(front)

	func _process(dt: float) -> void:
		t += dt
		wet = maxf(0.0, wet - dt)
		power = move_toward(power, 0.0 if wet > 0.0 else to, dt * (6.0 if wet > 0.0 else pace))
		var nb := 0
		var nf := 0
		for f in flames:
			if power <= 0.02:
				break
			var kind: int = f["kind"]
			if kind < 2 and (f["small"] if power < 1.3 else false):
				kind = 2
			if power < 0.55 or (knee and power < 1.35 and white < 0.05):
				kind = 2
			if thin and f["nth"] % 3 != 0:
				continue
			if thin:
				kind = 2
			if none and (f["at"] as Vector2).y > 2.0:
				continue
			if low and (f["at"] as Vector2).y > 2.0:
				kind = 2
			var cell := kind * 12 + int(fmod(t * f["fps"] + f["ph"], 12.0))
			var heat: float = f["own"] + white * 7.0 + (minf(power, 1.0) - 1.0) * 7.0 + 0.8 * sin(t * 9.0 + f["ph"]) + (power - 1.0 if power > 1.0 else 0.0) * 2.0
			var p: Vector2 = f["at"]
			var m: MultiMesh
			var i: int
			if p.y > 2.0 and not one:
				m = front.multimesh
				i = nf
				nf += 1
				p.y -= 14.0
			else:
				m = back.multimesh
				i = nb
				nb += 1
			m.set_instance_transform_2d(i, Transform2D(Vector2(f["side"], 0), Vector2(0, 1), p))
			m.set_instance_custom_data(i, Color(cell, tones, heat, 1.0))
		back.multimesh.visible_instance_count = nb
		front.multimesh.visible_instance_count = nf

	func gone() -> void:
		front.queue_free()
		queue_free()


## GOUTS AND SPARKS: what flies. Places in the picture's dots; `floor` where it falls to, or INF.
class Air:
	extends Node2D
	var gouts: MultiMeshInstance2D
	var sparks: MultiMeshInstance2D
	var puffs: MultiMeshInstance2D
	var p: Array = []
	var g: Array = []
	var _last := 0
	var s: Array = []

	func _init() -> void:
		Kit.fetch()
		gouts = Kit.many(Vector2.ONE, false, Kit._tongue, Kit._turned, 150)
		add_child(gouts)
		puffs = Kit.many(Vector2(128, 112), false, Kit._puff, Kit._puff_mat, 48)
		add_child(puffs)
		var white := Image.create(1, 1, false, Image.FORMAT_L8)
		white.fill(Color8(1 + 13 * 8, 0, 0))
		sparks = Kit.many(Vector2(3, 3), false, ImageTexture.create_from_image(white), Kit.mat(Vector2(1, 1)), 220)
		add_child(sparks)

	## A tongue of fire (or of smoke): where, its way and how fast, its life; heat added (under -8: smoke only); `up` how fast it climbs of
	## itself; `from`, `till`: which part of its life is seen; `size` 0 great, 1, 2 small (-1: as it falls)
	func gout(at: Vector2, vel: Vector2, life: float, tones := 0, heat := 0.0, up := 60.0, from := 0.0, till := 1.0, size := -1) -> void:
		if g.size() >= 150:
			return
		var z: int = size if size >= 0 else [0, 1, 1, 2, 2][randi() % 5]
		# (no two side by side alike: another shape, turned over, its own way a little)
		_last = (_last + 1 + randi() % 3) % 4
		g.append({"p": at, "v": vel, "t": 0.0, "life": life * randf_range(0.85, 1.15), "from": from, "till": till, "tones": tones, "heat": heat, "up": up,
			"k": z * 2 + _last % 2, "flip": 0.5 if _last > 1 else 0.0, "z": z, "off": randf_range(-0.05, 0.05), "a": INF})

	func spark(at: Vector2, vel: Vector2, life: float, tones := 0, fall := 420.0) -> void:
		if s.size() < 220:
			s.append({"p": at, "v": vel, "t": 0.0, "life": life, "tones": tones, "fall": fall})

	## A heap of steam, rolling upward and gone.
	func steam(at: Vector2, vel: Vector2, life: float) -> void:
		if p.size() < 48:
			p.append({"p": at, "v": vel, "t": 0.0, "life": life * randf_range(0.85, 1.2), "k": randi() % 4, "flip": -1.0 if randf() < 0.5 else 1.0})

	func _process(dt: float) -> void:
		var i := 0
		for q in p:
			q["t"] += dt
			q["v"] = q["v"] * exp(-dt * 1.5) - Vector2(0, 46.0 * dt)
			q["p"] += q["v"] * dt
		p = p.filter(func(q): return q["t"] < q["life"])
		for q in p:
			var u: float = q["t"] / q["life"]
			puffs.multimesh.set_instance_transform_2d(i, Transform2D(Vector2(q["flip"], 0), Vector2(0, 1), (q["p"] as Vector2).round()))
			puffs.multimesh.set_instance_custom_data(i, Color(q["k"] * 8 + mini(7, int(u * 8.0)), 3, 1.0 - 0.5 * u, 1.0))
			i += 1
		puffs.multimesh.visible_instance_count = i
		i = 0
		for q in g:
			q["t"] += dt
			q["v"] = q["v"] * exp(-dt * 2.6) - Vector2(0, q["up"] * dt * 2.0)
			q["p"] += q["v"] * dt
		g = g.filter(func(q): return q["t"] < q["life"])
		for q in g:
			var v: Vector2 = q["v"]
			var a: float = (v.angle() if v.length() > 12.0 else -PI / 2.0) / TAU + float(q["off"])
			q["a"] = a if is_inf(q["a"]) else lerp_angle(float(q["a"]) * TAU, a * TAU, minf(1.0, dt * 9.0)) / TAU
			var n: int = q["k"] * 6 + mini(5, int(lerpf(q["from"], q["till"], q["t"] / q["life"]) * 6.0))
			var side: float = [198.0, 134.0, 84.0][q["z"]]
			gouts.multimesh.set_instance_transform_2d(i, Transform2D(Vector2(side, 0), Vector2(0, side), (q["p"] as Vector2).round()))
			gouts.multimesh.set_instance_custom_data(i, Color(n, float(q["tones"]) + float(q["flip"]), q["heat"], fposmod(q["a"], 1.0)))
			i += 1
		gouts.multimesh.visible_instance_count = i
		i = 0
		for q in s:
			q["t"] += dt
			q["v"].y += q["fall"] * dt
			q["v"] *= exp(-dt * 0.9)
			q["p"] += q["v"] * dt
		s = s.filter(func(q): return q["t"] < q["life"])
		for q in s:
			var u: float = q["t"] / q["life"]
			var k := 1.0 if u < 0.5 else 0.67
			sparks.multimesh.set_instance_transform_2d(i, Transform2D(Vector2(k, 0), Vector2(0, k), (q["p"] as Vector2).round()))
			sparks.multimesh.set_instance_custom_data(i, Color(0, q["tones"], 2.0 - 8.0 * u, 1.0))
			i += 1
		sparks.multimesh.visible_instance_count = i
