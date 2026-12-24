## HIS SHADE ANEW (wsboss_anew.gd, its switch): a body of SMOKE with a light in it, twice his height, behind him from the boar's death to his own. Its own pictures
## (assets/monsters/wsboss_anew_shade*): how it stands, and what it does at a meld. (His own drawn twice as large was tried: its dots are twice as large too, and it holds his tongs.)
## The smoke is the shader's: it is thin where the smoke in it is thin, the hall seen through it; carried off back and up; below the knee it is only that. Blown apart when a meld
## goes off in his hands (`gone` 1), and gathers again.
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
float n(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(p), h(p + vec2(1.0, 0.0)), f.x), mix(h(p + vec2(0.0, 1.0)), h(p + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	vec2 t = UV / TEXTURE_PIXEL_SIZE;
	vec2 p = floor(at) - foot;
	float n1 = n((p + vec2(300.0, TIME * 26.0)) / vec2(26.0, 17.0)), n2 = n((p + vec2(700.0, TIME * 44.0)) / vec2(9.0, 7.0)), v = 0.62 * n1 + 0.38 * n2;
	float low = clamp((p.y + 128.0) / 96.0, 0.0, 1.0);
	vec2 torn = vec2((n1 - 0.5) * 110.0, (n2 - 0.7) * 80.0) * gone * gone;
	vec4 o = vec4(0.0);
	for (int j = 0; j < 8; j++) {
		float u = float(j) / 7.0;
		vec2 d = (vec2(back * 46.0 * u + (n1 - 0.5) * 40.0 * u, -20.0 * u + (n2 - 0.5) * 26.0 * u) + torn) / big;
		vec2 q = t - d;
		if (q.x < reg.x || q.y < reg.y || q.x >= reg.x + reg.z || q.y >= reg.y + reg.w) continue;
		float i = texture(TEXTURE, q * TEXTURE_PIXEL_SIZE).r;
		if (i < 0.002) continue;
		if (j == 0) {
			if (v < low * 0.98 - 0.02 + gone * 0.75) continue;
			vec3 c = texelFetch(ink, ivec2(int(i * 255.0 + 0.5), 0), 0).rgb;
			float k = floor(clamp(v * 1.5 - 0.25, 0.0, 0.999) * 4.0) / 3.0, heart = floor(clamp(1.15 - length((p + vec2(-8.0, 210.0)) / vec2(86.0, 100.0)), 0.0, 1.0) * 4.0) / 4.0;
			c = c * vec3(1.0, 0.72, 1.18) * (0.5 + 0.4 * k) * (1.0 + 0.3 * heart) + vec3(1.0, 0.43, 0.63) * 0.06 * heart;
			// (lit from below by the two words, and from him)
			float lum = 0.2 + 1.3 * dot(c, vec3(0.34, 0.33, 0.33)), la = floor(clamp(1.25 - length(floor(at) - lampa) / 300.0, 0.0, 1.0) * 5.0) / 5.0, lb = floor(clamp(1.25 - length(floor(at) - lampb) / 240.0, 0.0, 1.0) * 5.0) / 5.0;
			c += keya.rgb * keya.a * la * lum * 0.75 + keyb.rgb * keyb.a * lb * lum;
			float up = q.y - 1.0 < reg.y ? 0.0 : texture(TEXTURE, (q - vec2(0.0, 1.0 / big)) * TEXTURE_PIXEL_SIZE).r;
			if (up < 0.002 && low < 0.4 && gone < 0.08) c = mix(c, vec3(1.0, 0.43, 0.63), 0.55);
			o = vec4(c, clamp(0.62 + 0.36 * k + 0.25 * heart, 0.0, 0.97)); break;
		}
		if (v > 0.36 + 0.34 * u + gone * 0.3) { o = vec4(u < 0.3 ? vec3(0.38, 0.12, 0.36) : u < 0.62 ? vec3(0.23, 0.07, 0.27) : vec3(0.13, 0.04, 0.18), 0.8 - 0.42 * u); break; }
	}
	float f = (1.1 - length((p + vec2(0.0, 14.0)) / vec2(150.0, 44.0))) + 1.2 * (v - 0.5), g = clamp(floor(f * 4.0), 0.0, 4.0);
	if (g > 0.5 && (o.a < 0.05 || p.y > -40.0)) { vec4 s = vec4(g < 2.0 ? vec3(0.13, 0.04, 0.18) : g < 3.0 ? vec3(0.23, 0.07, 0.27) : vec3(0.3, 0.09, 0.32), 0.42 + 0.11 * g); o = vec4(mix(o.rgb, s.rgb, o.a > 0.05 ? 0.55 : 1.0), max(o.a, s.a)); }
	if (o.a < 0.05) discard;
	COLOR = vec4(o.rgb, o.a * all_);
}
"""
const PAD := 96.0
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
