## HIS SHADE ANEW (wsboss_anew.gd, its switch): he, three men high, behind him from the boar's death to his own, made of the same flat pieces with edges as he is and seen through because
## pieces of it are missing (all of that is in its pictures: src/art/wsboss_anew.ts paintShadeN, assets/monsters/wsboss_anew_shade*). It does what he does half a heartbeat later.
## Here: the light of the two words on it, and how it comes: `gone` 1, its plates fly apart, turn small and are not there; they come back one by one and it stands again.
extends RefCounted

const CODE := """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec4 reg = vec4(0.0);
uniform float big = 1.0;
uniform vec2 foot = vec2(0.0);
uniform float gone = 0.0;
uniform float all_ = 1.0;
uniform float back = -1.0;
uniform vec2 lampa = vec2(0.0);
uniform vec4 keya = vec4(0.0);
uniform vec2 lampb = vec2(0.0);
uniform vec4 keyb = vec4(0.0);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 t = UV / TEXTURE_PIXEL_SIZE, p = floor(at) - foot;
	if (gone > 0.01) {
		// (which plate this is: slanted cells of uneven size; each goes at its own time, outward and up, and is cut smaller as it goes)
		vec2 s = vec2(p.x + p.y * 0.35, p.y - p.x * 0.28), c = floor(s / vec2(17.0, 13.0));
		c = floor((s + 7.0 * vec2(h(c + 3.0), h(c + 9.0))) / vec2(17.0, 13.0));
		float r = h(c + 41.0), g = clamp((gone * 1.35 - r * 0.6) / 0.75, 0.0, 1.0);
		if (g >= 0.98) discard;
		vec2 f = fract((s + 7.0 * vec2(h(c + 3.0), h(c + 9.0))) / vec2(17.0, 13.0)) - 0.5;
		if (max(abs(f.x + 0.3 * f.y), abs(f.y)) > 0.56 - 0.5 * g) discard;
		vec2 d = vec2((h(c + 17.0) - 0.5) * 150.0 + back * 34.0, -30.0 - 90.0 * h(c + 23.0)) * g * g;
		t -= d / big;
	}
	if (t.x < reg.x || t.y < reg.y || t.x >= reg.x + reg.z || t.y >= reg.y + reg.w) discard;
	float i = texture(TEXTURE, t * TEXTURE_PIXEL_SIZE).r;
	if (i < 0.002) discard;
	// (its body is light, not stuff: the hall is seen through it as far as its own list of colours says; its edges, hands, beard and eyes stand whole)
	vec4 own = texelFetch(ink, ivec2(int(i * 255.0 + 0.5), 0), 0);
	vec3 c = own.rgb;
	// (lit by the two words, in flat steps)
	float lum = 0.1 + 1.1 * dot(c, vec3(0.34, 0.33, 0.33)), la = floor(clamp(1.25 - length(floor(at) - lampa) / 300.0, 0.0, 1.0) * 5.0) / 5.0, lb = floor(clamp(1.25 - length(floor(at) - lampb) / 240.0, 0.0, 1.0) * 5.0) / 5.0;
	c += keya.rgb * keya.a * la * lum * 0.32 + keyb.rgb * keyb.a * lb * lum * 0.36;
	// (fine lines of the floor run up through it: cut open, never level all the way across)
	float row = p.y + floor(TIME * 24.0);
	if (mod(row, 7.0) < 1.0 && h(vec2(floor(p.x / 9.0), floor(row / 7.0))) < 0.62) discard;
	COLOR = vec4(c, all_ * own.a);
}
"""
const PAD := 96.0
const Forge := preload("res://scripts/act3/ws_anew_forge.gd")
static var _mats := {}


static func _mat(ink: Texture2D, key: String) -> ShaderMaterial:
	if not _mats.has(key):
		var m := ShaderMaterial.new()
		m.shader = _mats.values()[0].shader if not _mats.is_empty() else Shader.new()
		if _mats.is_empty():
			m.shader.code = CODE
		m.set_shader_parameter("ink", ink)
		_mats[key] = m
	return _mats[key]


## Shown under his sprite `s`: the picture `tex` (a piece of a sheet), its anchor `off` from his floor point, `big` times as large, its foot at `at` from his; `gone` how far it is
## blown apart, `a` how strongly it is there. `tex` null: not there.
static func show(s: Sprite2D, tex, off: Vector2, big: float, at: Vector2, ink: Texture2D, key: String, gone: float, a: float, back: float, L := []) -> void:
	var g = s.get_node_or_null("his_shade")
	if tex == null or a <= 0.02:
		if g != null:
			g.visible = false
		return
	if g == null:
		g = Polygon2D.new()
		g.name = "his_shade"
		g.show_behind_parent = true
		s.add_child(g)
		s.move_child(g, 0)
	var r: Rect2 = tex.region
	var pad := PAD / big
	g.visible = true
	g.texture = tex.atlas
	g.position = at
	g.uv = PackedVector2Array([r.position + Vector2(-pad, -pad), Vector2(r.end.x + pad, r.position.y - pad), r.end + Vector2(pad, pad * 0.5), Vector2(r.position.x - pad, r.end.y + pad * 0.5)])
	var o := (off - Vector2(pad, pad)) * big
	var e := (off + r.size + Vector2(pad, pad * 0.5)) * big
	g.polygon = PackedVector2Array([o, Vector2(e.x, o.y), e, Vector2(o.x, e.y)])
	var m := _mat(ink, key)
	g.material = m
	m.set_shader_parameter("reg", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
	m.set_shader_parameter("big", big)
	m.set_shader_parameter("foot", s.get_global_transform() * at)
	m.set_shader_parameter("gone", gone)
	m.set_shader_parameter("all_", a)
	m.set_shader_parameter("back", back)
	var his: Vector2 = s.global_position
	if not L.is_empty():
		m.set_shader_parameter("lampa", his + L[0][0])
		m.set_shader_parameter("keya", L[0][1])
		m.set_shader_parameter("lampb", his + (L[1][0] if L[1] != null else Vector2.ZERO))
		m.set_shader_parameter("keyb", L[1][1] if L[1] != null else Color(0, 0, 0, 0))
