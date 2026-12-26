## WHAT IS LEFT OF ONE WHO BURNT (cult_anew.gd, their second death `burnt`): he crumbles as he sinks, and there lies a FLAT, TORN PATCH OF ASH in the shape of his own body
## lying there (the last picture of his other death), what fire does not eat upon it (his iron cap, his knife, his crown), two or three embers, a thin smoke for a second; the wind
## has all of it after a few seconds. Never a dark heap: that reads as a beast or a bush.
extends Node2D

## He crumbles so long; the ash lies so long, and so long till the last of it is gone (seconds).
const CRUMBLES := 0.38
const LIES := 4.2
const GOES := 0.9
const SMOKES := 1.3
const DARK := Color("#211b30")
const MID := Color("#372f46")
const PALE := Color("#6f667c")

## `mode` 0: he himself, crumbling (`k` 0 to 1), from his crown down. 1: the ash: `k` how much of it has come, `left` how much is still there.
const CODE := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);
uniform int mode = 0;
uniform float k = 0.0;
uniform float left = 1.0;
uniform float seed = 0.0;
uniform vec3 dark;
uniform vec3 mid;
uniform vec3 pale;
varying vec4 own;
float r2(vec2 p) { p = fract((p + seed) * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); return mix(mix(r2(i), r2(i + vec2(1.0, 0.0)), f.x), mix(r2(i + vec2(0.0, 1.0)), r2(i + vec2(1.0, 1.0)), f.x), f.y); }
vec4 at(sampler2D T, vec2 p) {
	if (p.x < 0.0 || p.y < 0.0 || p.x >= part.z || p.y >= part.w) return vec4(0.0);
	vec4 t = texelFetch(T, ivec2(part.xy + p), 0);
	vec4 c = texelFetch(pal, ivec2(int(t.r * 255.0 + 0.5), 0), 0);
	return vec4(c.rgb, c.a * t.a);
}
void vertex() { own = COLOR; }
void fragment() {
	vec2 p = floor(UV / TEXTURE_PIXEL_SIZE) - part.xy;
	if (mode == 0) {
		vec4 c = at(TEXTURE, p);
		float down = p.y / part.w;
		float gone = k * 1.9 - down * 0.8;
		if (c.a < 0.5 || r2(floor(p / 2.0)) < gone) discard;
		// (black first at the edges of what goes)
		if (r2(floor(p / 2.0)) < gone + 0.3) c.rgb = mix(dark, mid, step(0.5, r2(p)));
		COLOR = vec4(c.rgb, c.a) * own;
	} else {
		// (flat: the body's own height taken out of the picture)
		vec2 q = vec2(p.x, floor(part.w - (part.w - p.y) * 1.3));
		float n = 0.0;
		for (int i = 0; i < 8; i++) {
			float a = float(i) * 0.7854;
			vec2 d = vec2(cos(a), sin(a) * 0.7);
			n += step(0.5, at(TEXTURE, q + round(d * 2.0)).a) + step(0.5, at(TEXTURE, q + round(d * 5.0)).a);
		}
		float inside = n / 16.0;
		float torn = soft(p * vec2(0.24, 0.34)) * 0.62 + r2(floor(p / vec2(2.0, 1.0))) * 0.38;
		if (inside < 0.36 + torn * 0.56 || soft(p * vec2(0.17, 0.27) + 40.0) > 0.76) discard;
		if (r2(floor(p / 2.0) + 7.0) > k * 1.05 || r2(floor(p / vec2(3.0, 2.0)) + 3.0) > left * 1.1) discard;
		float lit = dot(at(TEXTURE, q).rgb, vec3(0.35, 0.5, 0.15));
		float t = soft(p * vec2(0.2, 0.4) + 90.0);
		vec3 c = t > 0.55 ? mid : dark;
		if (r2(p + 5.0) > (inside < 0.75 ? 0.78 : 0.95) || (lit > 0.5 && t > 0.62)) c = pale;
		COLOR = vec4(c, 0.92) * own;
	}
}
"""

## What fire does not eat, a letter a dot: k its edge, d dark, m its metal, l lit, g and y gold and gold lit, r a last glow.
const THINGS := {
	"cultist": [
		"......kk....",
		"....kkmlk...",
		"..kkmllmmkk.",
		".kmlllmmmmdk",
		".kmllmmmmmdk",
		"kmkkkkkmmddk",
		"kmkrkkkkmddk",
		".kkmkddkkkk.",
		"...kk......."],
	"dagger": [
		"...............kk.",
		"............kkkllk",
		".kk......kkklllmk.",
		"kddkk.kkklllmmkk..",
		".kkddkklmmmkkk....",
		"...kddkmkkk.......",
		"....kdddk.........",
		"....kkkk.........."],
	"priest": [
		".k....k....k.",
		"kyk..kyk..kyk",
		"kygk.kygk.kgk",
		"kyggkyyggkggk",
		".kyygyyyggdk.",
		".kykkgykkgdk.",
		".kgkkgykkddk.",
		"..kggdkgddk..",
		"...kkkkkkk..."],
}
const INKS := {"k": "#141022", "d": "#3a3450", "m": "#7d78a0", "l": "#c9c6dc", "g": "#a8702c", "y": "#f0bc58", "r": "#e8672a"}

static var _shader: Shader = null
static var _things := {}

var t := 0.0
var _ash: Sprite2D
var _thing: Texture2D = null
var _at := Vector2.ZERO
var _turned := false
var _embers: Array = []
var _seed := 0


## The colours and the way of it, for one picture `f` (baked_figure.gd frame) of a figure whose colours are `pal`.
static func stuff(f: Dictionary, pal: Texture2D, mode: int, seed_: int) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	var M := ShaderMaterial.new()
	M.shader = _shader
	var r: Rect2 = (f["tex"] as AtlasTexture).region
	M.set_shader_parameter("pal", pal)
	M.set_shader_parameter("part", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
	M.set_shader_parameter("mode", mode)
	M.set_shader_parameter("seed", float(seed_ % 97))
	for q in [["dark", DARK], ["mid", MID], ["pale", PALE]]:
		M.set_shader_parameter(q[0], Vector3(q[1].r, q[1].g, q[1].b))
	return M


static func thing(kind: String) -> Texture2D:
	if not _things.has(kind):
		var rows: Array = THINGS.get(kind, THINGS["cultist"])
		var img := Image.create(rows[0].length(), rows.size(), false, Image.FORMAT_RGBA8)
		for y in rows.size():
			for x in rows[y].length():
				if rows[y][x] != ".":
					img.set_pixel(x, y, Color(INKS[rows[y][x]]))
		_things[kind] = ImageTexture.create_from_image(img)
	return _things[kind]


## Laid where `m` burnt: `f` the picture of him lying, `pal` its colours, `k` his size over his picture's own.
func lay(kind: String, f: Dictionary, pal: Texture2D, k: float, seed_: int) -> void:
	_seed = seed_
	_ash = Sprite2D.new()
	_ash.centered = false
	_ash.texture = f["tex"]
	_ash.offset = f["offset"]
	_ash.flip_h = f["flip"]
	_ash.scale = Vector2.ONE * float(f["scale"]) * k
	_ash.material = stuff(f, pal, 1, seed_)
	_ash.show_behind_parent = true
	add_child(_ash)
	var R := RandomNumberGenerator.new()
	R.seed = seed_ * 7919 + 13
	var r: Rect2 = (f["tex"] as AtlasTexture).region
	var mid := (_ash.offset + Vector2(r.size.x * 0.5, r.size.y * 0.62)) * _ash.scale
	_thing = thing(kind)
	_turned = R.randf() < 0.5
	_at = (mid + Vector2(R.randf_range(-7, 7), R.randf_range(-2, 3))).round()
	for i in 2 + R.randi() % 2:
		_embers.append([(mid + Vector2(R.randf_range(-20, 20), R.randf_range(-5, 7))).round(), R.randf_range(1.2, 2.6), R.randf() * TAU])


func _process(dt: float) -> void:
	t += dt
	if t > LIES + GOES:
		queue_free()
		return
	var left := 1.0 - clampf((t - LIES) / GOES, 0.0, 1.0)
	_ash.material.set_shader_parameter("k", clampf(t / CRUMBLES, 0.0, 1.0))
	_ash.material.set_shader_parameter("left", left)
	queue_redraw()


func _draw() -> void:
	var left := 1.0 - clampf((t - LIES) / GOES, 0.0, 1.0)
	if _thing != null and t > CRUMBLES * 0.5:
		var w := _thing.get_size()
		var at := _at - (w * 0.5).round() - Vector2(0, round(10.0 * (1.0 - clampf((t - CRUMBLES * 0.5) / 0.16, 0.0, 1.0))))
		draw_texture_rect(_thing, Rect2(at, Vector2(-w.x if _turned else w.x, w.y)), false, Color(1, 1, 1, clampf(left * 1.6, 0.0, 1.0)))
	for q in _embers:
		var k: float = 1.0 - t / float(q[1])
		if k <= 0.0:
			continue
		var hot: bool = sin(t * 11.0 + float(q[2])) > -0.2
		draw_rect(Rect2(q[0] - Vector2(1, 0), Vector2(4, 2)), Color("#8e2a1c") if k < 0.5 or not hot else Color("#e0561e"))
		if hot:
			draw_rect(Rect2(q[0], Vector2(2, 1)), Color("#ffc65a") if k > 0.45 else Color("#e8722a"))
	# (a thin smoke: a thread that wavers and thins, for a second)
	if t < SMOKES:
		for i in 9:
			var u := t * 1.5 - i * 0.09
			if u <= 0.0 or u >= 1.0:
				continue
			var x := _at.x + 4.0 + sin(u * 7.0 + _seed) * 3.0 * u * 1.6
			draw_rect(Rect2(Vector2(x, _at.y - 4.0 - u * 34.0).round(), Vector2(4 if u < 0.4 else 3, 4 if u < 0.6 else 3)), Color(0.42, 0.39, 0.5, 0.75 * (1.0 - u) * (1.0 - t / SMOKES * 0.5)))
