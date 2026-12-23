## THE MOTH'S ENTRANCE (floor 20, the top of the Quiet Tower): THE GREY ROUND THE TOWER IS HER (its art: src/art/moth_scene.ts, painted by
## tools/bake_moth_entrance.ts). Behind MOTH_INTRO, off. STEP 1, STILLS: there is no ENTRANCE here yet, so she opens as she does today
## whatever the switch says; `Scene` draws any moment of the scene, which check_moth_poses.gd (--only=mothposes) takes pictures of.
## THE GREY that stands round the top and THE WINGS are one thing: her four wings (two plates, each turned on its root, the left the right's
## own mirror), so lit that nothing of them shows but a soft still grey; when they part, the light is behind them, and every scale, vein and
## fringe of them comes up. The tower stands before them (its shape cut out of them, `tower`).
extends RefCounted

static var MOTH_INTRO := false

const SKY := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tower : filter_nearest, repeat_disable;
uniform vec2 tower_at;
uniform vec2 tower_size;
uniform sampler2D fore : filter_linear, repeat_disable;
uniform sampler2D hind : filter_linear, repeat_disable;
uniform vec4 fore_at;      // (its root on its plate, dots; its whole length, dots; -)
uniform vec4 hind_at;
uniform vec2 root_f;       // (where her right wings hang from, game pixels from the lectern's foot)
uniform vec2 root_h;
uniform vec2 turn;         // (how far each is turned from straight up, radians: fore, hind)
uniform vec2 size;         // (each wing's length, game pixels)
uniform float flat_f = 1.0;// (how much of their breadth is seen: 1 square to us)
uniform float grey = 1.0;  // (1: the still grey; 0: her wings, and the night behind them)
uniform float back = 0.0;  // (the light behind her)
uniform float ahead = 0.0; // (what light falls on the side of her that is to us)
uniform float smear = 0.0; // (radians they have come in the last moment: the beat)
uniform float slit = 0.0;  // (1: the light comes only through the parting)
uniform vec2 halo = vec2(0.0, -190.0);
uniform float t = 0.0;
varying vec2 w;
void vertex() { w = VERTEX; }
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.55 * vn(p) + 0.29 * vn(p * 2.03 + 7.1) + 0.16 * vn(p * 4.1 + 3.7); }
vec4 wing(vec2 p, float s, bool hd, float phi, out vec2 uv) {
	vec2 q = vec2(p.x * s, p.y) - (hd ? root_h : root_f);
	q.x /= flat_f;
	vec2 c = vec2(sin(phi), -cos(phi));
	uv = vec2(dot(q, c), dot(q, vec2(-c.y, c.x))) / (hd ? size.y : size.x);
	vec4 a = hd ? hind_at : fore_at;
	vec2 at = a.xy + uv * a.z;
	vec2 sz = vec2(hd ? textureSize(hind, 0) : textureSize(fore, 0));
	if (at.x < 0.0 || at.y < 0.0 || at.x >= sz.x || at.y >= sz.y) return vec4(0.0);
	return hd ? texture(hind, at / sz) : texture(fore, at / sz);
}
vec3 night(vec2 p) {
	float g = exp(-length((p - halo) * vec2(1.0, 1.25)) / 260.0) * back;
	vec3 c = vec3(0.018, 0.022, 0.042) + vec3(0.30, 0.36, 0.50) * g * 0.62;
	c = mix(c, vec3(0.50, 0.58, 0.76) * exp(-abs(p.x) / 60.0) * (0.75 + 0.35 * fbm(p / 40.0)), slit * 0.85);
	c += vec3(0.022, 0.026, 0.040) * fbm(p / vec2(210.0, 90.0)) * back;
	vec2 cell = floor(p / 46.0);
	vec2 o = (vec2(h21(cell + 3.1), h21(cell + 9.7)) * 0.8 + 0.1) * 46.0;
	vec2 d = abs(p - cell * 46.0 - o);
	float lit = step(0.72, h21(cell + 17.0)) * min(1.0, back * 1.4);
	float big = step(0.93, h21(cell + 17.0));
	if (max(d.x, d.y) < 0.8 || (big > 0.5 && min(d.x, d.y) < 0.5 && max(d.x, d.y) < 3.2)) c = mix(c, vec3(0.80, 0.87, 1.0), lit);
	return c;
}
void fragment() {
	vec2 p = floor(w * 2.0) / 2.0 + 0.25;
	vec2 m = (p - tower_at) / tower_size;
	if (m.x > 0.0 && m.y > 0.0 && m.x < 1.0 && m.y < 1.0 && texture(tower, m).r > 0.5) discard;
	vec3 col = night(p);
	float glow = exp(-length((p - halo) * vec2(0.8, 1.0)) / 330.0);
	if (slit > 0.0) glow = mix(glow, 1.5 * exp(-abs(p.x) / 105.0) * exp(-max(0.0, p.y - halo.y) / 300.0), slit);
	for (int n = 0; n < 4; n++) {
		bool hd = n < 2;
		float s = mod(float(n), 2.0) < 0.5 ? -1.0 : 1.0;
		float phi = hd ? turn.y : turn.x;
		vec2 uv;
		if (smear > 0.0) for (int k = 4; k >= 1; k--) {
			vec4 g = wing(p, s, hd, phi - smear * float(k) / 4.0, uv);
			if (g.a > 0.0) col = mix(col, vec3(0.42, 0.45, 0.54) * (0.5 + g.r), (0.13 - 0.02 * float(k)) * smoothstep(0.35, 0.75, vn(vec2(length(uv) * 34.0, s * 7.0))));
		}
		vec4 g = wing(p, s, hd, phi, uv);
		if (g.a <= 0.0) {
			// (a hand of dark on what lies behind it)
			vec2 u2;
			if (wing(p - vec2(5.0 * s, 9.0), s, hd, phi, u2).a > 0.0) col *= 0.55;
			continue;
		}
		float L = hd ? size.y : size.x;
		float e = g.a * 0.1 * L;
		float lum = dot(g.rgb, vec3(0.35, 0.4, 0.25));
		float ang = atan(uv.y, uv.x);
		float r = length(uv);
		// (cupped between its veins, and along its fold)
		float fold = 0.5 + 0.5 * sin(ang * (hd ? 28.0 : 52.0) + 0.7 * sin(r * 6.0));
		float bend = smoothstep(-0.02, 0.05, ang - (hd ? 0.95 : 0.42));
		vec3 c = g.rgb * ahead * (0.80 + 0.34 * fold - 0.26 * bend) * vec3(1.02, 1.02, 1.12);
		// (THE LIGHT THROUGH IT: more where it is thin, out toward its edge; none through its veins)
		float thin = 0.25 + 0.75 * smoothstep(0.12, 0.95, r);
		c += g.rgb * vec3(0.92, 1.0, 1.22) * back * glow * thin * (0.75 + 0.5 * fold) * 2.7;
		// (AND ALONG ITS EDGE)
		float edge = 1.0 - smoothstep(1.2, 2.0, e);
		float fringe = 1.0 - smoothstep(2.0, 9.0, e);
		c += vec3(0.74, 0.82, 1.0) * back * (0.30 + glow) * (edge * 0.85 + fringe * 0.30 * (0.3 + 2.0 * lum));
		col = c;
	}
	// THE STILL GREY: soft, large, very faintly breathing; nothing in it that says what it is
	if (grey > 0.0) {
		vec2 q = p - vec2(0.0, -40.0);
		float a = atan(q.x, -q.y);
		float r = length(q * vec2(1.0, 1.35));
		float f = fbm(vec2(p.x / 300.0 + 4.0, p.y / 150.0 + 0.02 * t));
		float drape = 0.5 + 0.5 * sin(a * 7.0 + 3.0 * fbm(vec2(a * 2.0, r / 420.0)) + 0.4 * sin(t * 0.7));
		float v = 0.30 + 0.26 * (f - 0.45) + 0.045 * drape * smoothstep(140.0, 420.0, r) - 0.10 * smoothstep(250.0, 700.0, r) + 0.03 * sin(t * 0.7);
		v = floor(v * 96.0 + 0.5) / 96.0;
		col = mix(col, vec3(0.97, 0.985, 1.05) * v, grey);
	}
	COLOR = vec4(col, 1.0);
}"""

## (what of the tower is dark, and what of it the book, he and her own light keep from the dark)
const DARK := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tower : filter_nearest, repeat_disable;
uniform vec2 tower_at;
uniform vec2 tower_size;
uniform float dark = 0.5;
uniform vec4 book;   // (where, how wide, how strong)
uniform vec4 him;
uniform vec4 sky;    // (the light over the wall)
uniform vec4 foot;   // (the colour the tower's foot is lost in, and how far)
varying vec2 w;
void vertex() { w = VERTEX; }
float pool(vec4 l, vec2 p) { return l.w * pow(max(0.0, 1.0 - length((p - l.xy) * vec2(1.0, 1.7)) / l.z), 1.5); }
void fragment() {
	vec2 p = floor(w * 2.0) / 2.0 + 0.25;
	vec2 m = (p - tower_at) / tower_size;
	if (m.x < 0.0 || m.y < 0.0 || m.x > 1.0 || m.y > 1.0 || texture(tower, m).r < 0.5) discard;
	float k = clamp(pool(book, p) + pool(him, p) + pool(sky, p), 0.0, 1.0);
	COLOR = vec4(0.012, 0.014, 0.030, dark * (1.0 - floor(k * 12.0 + 0.5) / 12.0));
	// (its foot lost, as a tower's is)
	float f = foot.a * smoothstep(40.0, 88.0, p.y + 0.10 * abs(p.x) - 26.0 * pow(abs(p.x) / 215.0, 2.0) * -1.0);
	f = floor(f * 14.0 + 0.5) / 14.0;
	COLOR = vec4(mix(COLOR.rgb * COLOR.a, foot.rgb, f) / max(0.001, mix(COLOR.a, 1.0, f)), mix(COLOR.a, 1.0, f));
}"""

## (what of her hangs down behind the wall)
const BEHIND := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tower : filter_nearest, repeat_disable;
uniform vec2 tower_at;
uniform vec2 tower_size;
uniform vec2 at;
varying vec2 w;
void vertex() { w = VERTEX / 2.0 + at; }
void fragment() {
	vec2 m = (w - tower_at) / tower_size;
	vec4 c = texture(TEXTURE, UV) * COLOR;
	if (m.y > 0.0 && texture(tower, m).r > 0.5) c.a = 0.0;
	COLOR = c;
}"""

const CANDLE := Color("#ffe9b8")
const COLD := Color("#c8d4ee")
const CYAN := Color("#3fe0e8")


## THE FIVE STILLS OF STEP 1: each a moment, and where the camera is for it (`at`, from the lectern's foot, game pixels; `zoom`).
const STILLS := {
	"1  HE COMES UP: A GREY SKY, AND THE LAST LIGHT": {"at": Vector2(0, -26), "zoom": 0.72, "him": Vector2(-36, 40), "t": 0.6,
		"put": {"grey": 1.0, "dark": 0.46, "lines": 6.0, "cyan": 0.05}},
	"2  DUST SIFTS DOWN, THE LINES GO OUT": {"at": Vector2(-10, -44), "zoom": 2.6, "him": Vector2(-36, 6), "t": 3.6,
		"put": {"grey": 1.0, "dark": 0.74, "lines": 2.7, "dust": "sift", "cyan": 0.10}},
	"3  DARK. AND THE GREY PARTS": {"at": Vector2(0, -146), "zoom": 0.94, "him": Vector2(-36, 6), "t": 6.0,
		"put": {"back": 1.0, "ahead": 0.16, "slit": 1.0, "turn": [18.0, 80.0], "size": [840.0, 600.0], "root": [Vector2(12, 90), Vector2(20, 90)],
			"dark": 0.95, "over": 0.45, "page": 0.13, "cyan": 0.34}},
	"4  SHE OPENS": {"at": Vector2(0, -142), "zoom": 0.70, "him": Vector2(-36, 6), "t": 7.4,
		"put": {"back": 1.0, "ahead": 0.62, "turn": [77.0, 126.0], "size": [446.0, 330.0], "dark": 0.58, "over": 0.95, "body": "clung", "body_lit": 1.2,
			"body_at": Vector2(0, -184), "page": 0.34, "dust": "pour", "cyan": 0.26}},
	"5  ONE BEAT: THE BOOK IS THROWN": {"at": Vector2(0, -140), "zoom": 0.72, "him": Vector2(-44, 12), "t": 8.9,
		"put": {"back": 0.9, "ahead": 0.66, "turn": [106.0, 148.0], "size": [430.0, 330.0], "smear": 18.0, "dark": 0.5, "over": 0.95, "body": "lifted",
			"body_lit": 1.2, "body_at": Vector2(0, -202), "book": "flung", "book_at": Vector2(62, -74), "dust": "beat", "cyan": 0.26}},
}


## ANY MOMENT OF THE SCENE, drawn at the lectern's foot (this node's own place). `art`: {name: {tex, ax, ay, density, ...}}.
class Scene extends Node2D:
	const LINES := 6
	var art := {}
	var tower: Texture2D
	var tower_rect := Rect2()
	## (the moment: see `put`)
	var now := {}
	var him := Vector2(-30, 26)
	var _sky: Polygon2D
	var _dark: Polygon2D
	var _aft: Sprite2D
	var _fore: Sprite2D
	var _book: Node2D
	var _light: Node2D
	var _dust: Node2D
	var _soft: GradientTexture2D

	func _quad(code: String, z: int) -> Polygon2D:
		var q := Polygon2D.new()
		q.polygon = PackedVector2Array([Vector2(-1000, -900), Vector2(1000, -900), Vector2(1000, 700), Vector2(-1000, 700)])
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("tower", tower)
		m.set_shader_parameter("tower_at", tower_rect.position)
		m.set_shader_parameter("tower_size", tower_rect.size)
		q.material = m
		q.z_index = z
		add_child(q)
		return q

	func _pic(name: String, z: int, to: Node = self) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.z_index = z
		to.add_child(s)
		_show(s, name)
		return s

	func _show(s: Sprite2D, name: String) -> void:
		var a: Dictionary = art[name]
		s.texture = a["tex"]
		s.offset = -Vector2(a["ax"], a["ay"])
		s.scale = Vector2.ONE / float(a["density"])

	func _ready() -> void:
		_sky = _quad(SKY, 0)
		var m: ShaderMaterial = _sky.material
		for k in ["fore", "hind"]:
			var a: Dictionary = art["wing_" + k]
			m.set_shader_parameter(k, a["tex"])
			m.set_shader_parameter(k + "_at", Vector4(a["ax"], a["ay"], a["len"], 0))
		# (the wall's top, which the floor leaves black)
		_pic("coping", 59)
		_aft = _pic("body_aft", 0)
		var am := ShaderMaterial.new()
		am.shader = Shader.new()
		am.shader.code = BEHIND
		am.set_shader_parameter("tower", tower)
		am.set_shader_parameter("tower_at", tower_rect.position)
		am.set_shader_parameter("tower_size", tower_rect.size)
		_aft.material = am
		_dark = _quad(DARK, 60)
		_fore = _pic("body_fore", 61)
		_book = Node2D.new()
		_book.z_index = 62
		add_child(_book)
		_soft = GradientTexture2D.new()
		_soft.width = 128
		_soft.height = 128
		_soft.fill = GradientTexture2D.FILL_RADIAL
		_soft.fill_from = Vector2(0.5, 0.5)
		_soft.fill_to = Vector2(1.0, 0.5)
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.36), Color(1, 1, 1, 0)])
		_soft.gradient = g
		_light = Node2D.new()
		_light.z_index = 63
		var add := CanvasItemMaterial.new()
		add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		_light.material = add
		_light.draw.connect(_draw_light)
		add_child(_light)
		_dust = Node2D.new()
		_dust.z_index = 64
		_dust.draw.connect(_draw_dust)
		add_child(_dust)

	## A MOMENT: `grey`, `back`, `ahead`, `slit`, `turn` [fore, hind] degrees from straight up, `size` [fore, hind], `flat`, `smear` degrees;
	## `dark` on the tower; `body` ("", "clung", "lifted") at `body_at`, lit `body_lit`; `lines`: how many of the book's still glow (the last may
	## be part gone); `book` ("open", "flung") at `book_at`; `dust` ("", "sift", "pour", "beat"); `t`.
	func put(n: Dictionary) -> void:
		now = n
		var m: ShaderMaterial = _sky.material
		var turn: Array = n.get("turn", [0.0, 60.0])
		var size: Array = n.get("size", [440.0, 326.0])
		var at: Vector2 = n.get("body_at", Vector2(0, -190))
		for k in ["grey", "back", "ahead", "slit"]:
			m.set_shader_parameter(k, float(n.get(k, 0.0)))
		m.set_shader_parameter("t", float(n.get("t", 0.0)))
		m.set_shader_parameter("turn", Vector2(deg_to_rad(turn[0]), deg_to_rad(turn[1])))
		m.set_shader_parameter("size", Vector2(size[0], size[1]))
		m.set_shader_parameter("flat_f", float(n.get("flat", 1.0)))
		m.set_shader_parameter("smear", deg_to_rad(float(n.get("smear", 0.0))))
		m.set_shader_parameter("halo", at + Vector2(0, -20))
		var root: Array = n.get("root", [Vector2(20, -20), Vector2(15, 5)])
		m.set_shader_parameter("root_f", at + Vector2(root[0]))
		m.set_shader_parameter("root_h", at + Vector2(root[1]))
		var how := str(n.get("body", ""))
		for s in [_fore, _aft]:
			s.visible = how != ""
			s.position = at
			var l := float(n.get("body_lit", 1.0))
			s.modulate = Color(l * 0.90, l * 0.93, l * 1.06)
		(_aft.material as ShaderMaterial).set_shader_parameter("at", at)
		if how != "":
			_show(_fore, "body_fore" if how == "clung" else "body_lifted")
			_show(_aft, "body_aft" if how == "clung" else "body_lifted_aft")
		var d: ShaderMaterial = _dark.material
		var lit := float(n.get("lines", 0.0)) / LINES
		d.set_shader_parameter("dark", float(n.get("dark", 0.5)))
		d.set_shader_parameter("book", Vector4(0, -34, 50.0 + 130.0 * lit, 1.1 * sqrt(lit)))
		d.set_shader_parameter("him", Vector4(him.x, him.y - 14, 34, 0.5))
		d.set_shader_parameter("sky", Vector4(0, -120, 330, float(n.get("over", 0.0))))
		var g := float(n.get("grey", 0.0))
		d.set_shader_parameter("foot", Vector4(lerpf(0.02, 0.255, g), lerpf(0.024, 0.258, g), lerpf(0.045, 0.275, g), 0.99))
		for c in _book.get_children():
			c.queue_free()
			_book.remove_child(c)
		var where: Vector2 = n.get("book_at", Vector2.ZERO)
		if str(n.get("book", "open")) == "open":
			var b := _pic("book_open", 0, _book)
			b.position = where
			var v := lerpf(float(n.get("page", 0.16)), 0.92, pow(lit, 0.7))
			b.modulate = Color(v, v * 0.97, v * lerpf(1.1, 0.86, lit))
			for i in LINES:
				# (the top lines go first)
				var on := clampf(float(n.get("lines", 0.0)) - float(LINES - 1 - i), 0.0, 1.0)
				if on <= 0.0:
					continue
				var s := _pic("book_line%d" % i, 1, _book)
				s.position = where
				s.modulate = Color(1.0, 0.86, 0.50, on)
		else:
			var b := _pic("book_flung", 0, _book)
			b.position = where
			b.rotation = float(n.get("book_turn", 0.0))
			for i in 7:
				var l := _pic("book_leaf%d" % (i % 5), 0, _book)
				var a := -2.6 + 0.52 * i
				l.position = where + Vector2(cos(a) * (50 + 13 * (i % 3)), sin(a) * (24 + 11 * ((i * 2) % 3)) - 4)
				l.rotation = i * 1.3
		_light.queue_redraw()
		_dust.queue_redraw()

	func _glow(c: CanvasItem, at: Vector2, r: Vector2, col: Color, a: float) -> void:
		c.draw_texture_rect(_soft, Rect2(at - r, r * 2.0), false, Color(col, a))

	func _draw_light() -> void:
		var lit := float(now.get("lines", 0.0)) / LINES
		if lit > 0.0 and str(now.get("book", "open")) == "open":
			_glow(_light, Vector2(0, -38), Vector2(120, 84) * (0.55 + 0.45 * lit), CANDLE, 0.34 * lit)
			_glow(_light, Vector2(0, -38), Vector2(44, 28), CANDLE, 0.20 * sqrt(lit))
		_glow(_light, him + Vector2(0, -16), Vector2(34, 34), CYAN, float(now.get("cyan", 0.10)))

	static func _r(i: int, k: int) -> float:
		return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)

	func _speck(p: Vector2, s: float, c: Color) -> void:
		_dust.draw_rect(Rect2((p * 2.0).floor() / 2.0, Vector2(s, s)), c)

	func _draw_dust() -> void:
		var t := float(now.get("t", 0.0))
		match str(now.get("dust", "")):
			"sift":
				# (out of the grey, thickest over the book; and lying on the page over the lines it has put out)
				var lit := float(now.get("lines", 0.0)) / LINES
				for i in 420:
					var near := i < 300
					var x := (_r(i, 1) + _r(i, 2) - 1.0) * (46.0 if near else 330.0)
					var top := -330.0
					var foot := -38.0 + (_r(i, 3) - 0.5) * 24.0 if near else 60.0 * (_r(i, 3) * 2.0 - 1.0)
					var k := fposmod(_r(i, 4) + t * (0.10 + 0.05 * _r(i, 5)), 1.0)
					var p := Vector2(x * (0.55 + 0.45 * k) + 5.0 * sin(t * 1.3 + i), lerpf(top, foot, k))
					var warm := clampf(1.0 - p.distance_to(Vector2(0, -38)) / 90.0, 0.0, 1.0) * lit
					_speck(p, 1.0 if _r(i, 6) < 0.7 else 1.5, Color(0.60, 0.60, 0.68).lerp(CANDLE, warm) * Color(1, 1, 1, 0.42 + 0.5 * warm))
				for i in 170:
					var v := _r(i, 8)
					if v > (1.0 - lit) * 1.02:
						continue
					var u := _r(i, 7)
					# (over the pages, from their top: moth_scene.ts A, B)
					var p := Vector2(-27.0 + 36.0 * u + 19.0 * (1.0 - v), -35.0 + 18.0 * u - 19.0 * (1.0 - v) - 3.0)
					_speck(p, 1.0 if i % 3 else 2.0, Color(0.52, 0.51, 0.58, 0.9))
			"pour":
				# (off her wings as they open: down from their edges in long falls)
				for i in 1700:
					var s := -1.0 if i % 2 else 1.0
					var n := int(_r(i, 1) * 34.0)
					# (a fall of it here and there, wide or thin, each its own length)
					var x := s * (232.0 + 200.0 * _r(n, 11) + 9.0 * (_r(i, 2) + _r(i, 3) - 1.0) * (0.5 + 2.0 * _r(n, 12)))
					var k := fposmod(_r(i, 4) + t * 0.5, 1.0)
					var top := -92.0 + 34.0 * absf(absf(x) - 330.0) / 230.0 - 30.0 * _r(n, 13)
					_speck(Vector2(x + 10.0 * k * s, top + (70.0 + 130.0 * _r(n, 14)) * k), 1.0 if i % 3 else 2.0, Color(0.80, 0.85, 0.97, 0.85 * (1.0 - k) * (1.0 - k)))
			"beat":
				# (THE AIR HITS THE TOWER: driven down and out from under her, in flat rings along the stones and out over the wall)
				for i in 1500:
					var a := TAU * _r(i, 1)
					var ring := i % 3
					var r := (90.0 + 86.0 * ring) * (0.90 + 0.22 * _r(i, 2) * _r(i, 3))
					var p := Vector2(cos(a) * r * 1.25, sin(a) * r * 0.56 - 18.0 - 16.0 * _r(i, 5) * _r(i, 4))
					var out := Vector2(cos(a), sin(a) * 0.45).normalized()
					var l := 5.0 + 15.0 * _r(i, 6)
					var c := Color(0.80, 0.83, 0.92, (0.62 - 0.14 * ring) * (0.4 + 0.6 * _r(i, 7)))
					_dust.draw_line(p, p + out * l, c, 1.0 if i % 4 else 1.5)
