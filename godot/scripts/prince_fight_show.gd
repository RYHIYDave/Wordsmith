## THE PRINCE OF THE NEW FIGHT, HIS COLOURS (act3/prince_fight.gd; the figure prince_fight, tools/prince_fight_bake.ts). His pictures are places in a list of 256 colours;
## from place 158 on they are not colours but what he is made of there, seven tones each: his cloak; the six rents in it; their edges; the mask on his face. So the fight says
## how hot the cloak burns, how many rents are open, whether his face is on another, without a picture more.
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
const DRAWN := "prince_fight"
const FX := "prince_fight_fx"
const DIR := "res://assets/monsters/"
const TOP := 66.0

const OWN := """
uniform sampler2D ink : filter_nearest, repeat_disable;
// (his cloak: 0 dark as wine, 1 burning; the rents open in it; his face gone to grey; all colour gone out of the hall; how dark he lies there at his end)
uniform float heat = 0.0;
uniform int rents = 0;
uniform bool bare = false;
uniform float grey = 0.0;
uniform float dim = 0.0;
// (his coals going out as he dies, 0 to 1)
uniform float cold = 0.0;
// (the hero's own light on what lies there: where he stands on the screen's own floor, and how much of it there is)
uniform vec3 lamp = vec3(0.0);
// (where a blade landed on him, on the screen's own floor, and how much of it is left)
uniform vec3 hit = vec3(0.0);
// (where his shoulders are on the screen's own floor: from there his cloak burns outward)
uniform vec2 yoke = vec2(0.0);
// HIS CLOAK IS SCARLET SILK WITH COALS UNDER IT (his drawn page, prince_fight_drawn.ts EMBER7, and two tones hotter): wine in the depth of a fold, scarlet on it, orange where it is
// stretched over the embers; gold only at rents and hem.
const vec3 EMBER[10] = vec3[10](vec3(0.165, 0.039, 0.11), vec3(0.306, 0.047, 0.118), vec3(0.486, 0.07, 0.125), vec3(0.675, 0.102, 0.118), vec3(0.847, 0.196, 0.118), vec3(0.957, 0.361, 0.149), vec3(1.0, 0.518, 0.212), vec3(1.0, 0.675, 0.29), vec3(1.0, 0.824, 0.494), vec3(1.0, 0.94, 0.75));
const vec3 FOG[7] = vec3[7](vec3(0.2, 0.18, 0.30), vec3(0.31, 0.29, 0.41), vec3(0.44, 0.42, 0.53), vec3(0.50, 0.48, 0.59), vec3(0.59, 0.56, 0.66), vec3(0.70, 0.68, 0.76), vec3(0.82, 0.80, 0.88));
// (a rent open in the cloak, or its edge, at this place of the sheet)
bool open_at(sampler2D tex, vec2 uv) {
	int i = int(texture(tex, uv).r * 255.0 + 0.5) - 158;
	return i >= 7 && i < 91 && (i / 7 - 1) % 6 + 1 <= rents;
}
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float soft(vec2 q) { vec2 i = floor(q); vec2 f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(rnd(i), rnd(i + vec2(1.0, 0.0)), f.x), mix(rnd(i + vec2(0.0, 1.0)), rnd(i + 1.0), f.x), f.y); }
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(i, 0), 0);
	if (i >= 158) {
		int kind = (i - 158) / 7;
		int tone = (i - 158) % 7;
		if (kind == 13) {
			if (bare) {
				c = vec4(FOG[clamp(tone + int(floor(rnd(floor(world / 2.0) + floor(TIME * 7.0)) * 2.4)) - 1, 0, 6)], 1.0);
			}
		} else {
			int r = kind == 0 ? 0 : (kind - 1) % 6 + 1;
			bool torn = r > 0 && r <= rents;
			if (torn && kind < 7) {
				discard;
			}
			vec2 g = floor((world - yoke) / 2.0);
			float far = clamp((length((world - yoke) * vec2(1.0, 1.06)) - 10.0) / 96.0, 0.0, 1.0);
			// (the embers: long patches that brighten and creep down the folds, more of them the hotter it is)
			float ray = atan(g.x, g.y + 0.5);
			float live = soft(vec2(ray * 17.0, length(g) / 8.0 - floor(TIME * 10.0) * 0.13)) * 0.7 + 0.3 * soft(vec2(ray * 41.0, length(g) / 3.0 - floor(TIME * 10.0) * 0.21));
			float hot = max(heat, 0.0);
			// (his drawn page, counted: half of it deep red, a quarter wine, orange hardly but at the hem; in the dance four tenths orange: tools/prince_fight_tones.py says this sum too)
			float t = 0.62 + float(tone) * 0.58 + far * 0.35 + hot * (0.10 + 0.34 * float(tone)) + (live > 0.73 - 0.09 * hot + cold ? 0.6 : 0.0);
			// (lying there it is wine: three dark tones, a fold's lit flank and its dark one; a tone more where the hero's light falls on it)
			t = mix(t, 0.02 + float(tone) * 0.42 + lamp.z * (1.0 - smoothstep(60.0, 150.0, length((world - lamp.xy) * vec2(1.0, 2.0)))), cold);
			if (torn) {
				t = 7.0 + 1.2 * rnd(floor(g / 2.0) + floor(TIME * 6.0)) - 4.4 * cold;
			} else {
				vec2 q = TEXTURE_PIXEL_SIZE * 3.0;
				// (its hem, a dot or two of orange where it ends: that much nearer the coals)
				bool hem = far > 0.55 && texture(TEXTURE, UV + vec2(0.0, q.y * 0.67)).r < 0.002;
				// (and all along its edge, thinner, where the silk is stretched over them: so he is found in a scarlet lane too)
				bool rim = far > 0.16 && (texture(TEXTURE, UV + vec2(q.x, 0.0)).r < 0.002 || texture(TEXTURE, UV - vec2(q.x, 0.0)).r < 0.002 || texture(TEXTURE, UV - vec2(0.0, q.y)).r < 0.002);
				t = min(t + (hem ? 1.7 * (1.0 - cold) : rim ? 1.5 * (1.0 - 0.62 * cold) : 0.0), hem ? 6.4 : 5.45);
				// (the cloth round a rent glows with it, and breathes)
				if (rents > 0 && cold < 0.4 && (open_at(TEXTURE, UV + vec2(q.x, 0.0)) || open_at(TEXTURE, UV - vec2(q.x, 0.0)) || open_at(TEXTURE, UV + vec2(0.0, q.y)) || open_at(TEXTURE, UV - vec2(0.0, q.y)))) {
					t = max(t, 5.0 + 0.5 * sin(TIME * 6.0) + 0.6 * live + 1.4 * hot);
				}
			}
			t = min(t, 8.6);
			c = vec4(EMBER[clamp(int(floor(t + 0.5)), 0, 9)], 1.0);
		}
	}
	if (i > 0 && i < 158 && dot(c.rgb, vec3(0.34)) < 0.42 && c.b >= c.r * 0.9) {
		// (his body black, with a cold rim on the side away from the windows)
		vec2 q = TEXTURE_PIXEL_SIZE;
		bool rim = texture(TEXTURE, UV - vec2(q.x * 3.0, 0.0)).r < 0.002 && texture(TEXTURE, UV - vec2(q.x, 0.0)).r > 0.002;
		c.rgb = rim ? vec3(0.44, 0.52, 0.86) : c.rgb * 0.68;
	}
	float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	c.rgb = mix(c.rgb, vec3(l * 0.98, l * 0.98, l * 1.08), grey) * (1.0 - 0.12 * dim);
	if (hit.z > 0.0 && i > 0) {
		float d = length((floor(world) - hit.xy) * vec2(1.0, 1.15));
		c.rgb = mix(c.rgb, vec3(1.0, 0.96, 0.86), step(d + 9.0 * rnd(floor(world / 2.0)), 24.0 * hit.z) * 0.85);
	}
	// (what burns, poisons or chills him colours him by a third of the game's tint: a whole one makes mud of a cloak of embers)
	c *= mix(vec4(1.0, 1.0, 1.0, tint.a), tint, 0.36);
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a * 0.4), c.a);
}
"""

static var _lists = null
static var _inks := {}
static var _fx := {}


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "prince_fight_lists.json"))[DRAWN]
	return _lists


static func ink(figure := DRAWN) -> ShaderMaterial:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return Anew.ink(_inks[figure], OWN if figure == DRAWN else Anew.PLAIN)


## (the small ones' sheet: the guests, his mask: tools/prince_fight_guests.py) {tex, pics: name -> [picture], frames: [x, y, w, h, ax, ay]}
static func fx() -> Dictionary:
	if _fx.is_empty():
		_fx = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + FX + ".json"))
		_fx["tex"] = load(DIR + FX + "-0.png")
	return _fx


static func put(s: Sprite2D, name: String, i: int) -> void:
	var F := fx()
	var L: Array = F["pics"][name]
	var f: Array = F["frames"][int(L[posmod(i, L.size())])]
	s.texture = F["tex"]
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(f[0], f[1], f[2], f[3])
	s.offset = Vector2(-float(f[4]), -float(f[5]))


## The look-up put on what shows him, and told how he burns (monster.gd _show, by prince_anew.gd; the six too: `m.h2` his rules or a Double's).
static func dress(m, sprite: CanvasItem) -> void:
	if sprite.material == null or not sprite.material.has_meta("pf"):
		sprite.material = ink()
		sprite.material.set_meta("pf", true)
	sprite.set_meta("top", TOP)
	tell(sprite.material, m)
	burns(m, sprite)


## HIS CLOAK ON FIRE (a word of fire on whoever strikes him): flames that stand up out of the cloth where it is in this very picture and lick over it, ten new shapes a second; the
## cloak is seen under them. One small square and the picture he shows, no other.
const FLAMES := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D sheet : filter_nearest, repeat_disable;
// (his picture's place on the sheet, dots; how strong the fire is)
uniform vec4 box;
uniform float strong = 0.0;
varying vec2 p;
const vec3 FIRE[4] = vec3[4](vec3(0.72, 0.13, 0.10), vec3(0.93, 0.34, 0.12), vec3(1.0, 0.58, 0.18), vec3(1.0, 0.82, 0.38));
void vertex() { p = VERTEX; }
float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 q) { vec2 i = floor(q); vec2 f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
bool cloth(vec2 q) {
	if (q.x < 0.0 || q.y < 0.0 || q.x >= box.z || q.y >= box.w) return false;
	int i = int(texelFetch(sheet, ivec2(box.xy + q), 0).r * 255.0 + 0.5);
	return i >= 158 && i < 249;
}
void fragment() {
	vec2 q = floor(p / 2.0) * 2.0 + 1.0;
	float beat = floor(TIME * 10.0);
	float best = -1.0;
	for (int k = 0; k < 15; k++) {
		float up = float(k) * 3.0;
		// (each tongue has its own root in the cloth, leans, and is as high as its own place and moment say)
		vec2 root = vec2(q.x + sin(up * 0.13 + beat * 0.9 + q.x * 0.05) * up * 0.14, q.y + up);
		if (!cloth(root)) continue;
		float n = vn(vec2(root.x / 8.0, beat * 0.37 + root.y / 90.0));
		float high = 58.0 * strong * pow(n, 2.1) * (0.7 + 0.5 * vn(vec2(root.x / 31.0, beat * 0.21)));
		if (up < high) best = max(best, 1.0 - up / high);
	}
	// (over the cloth itself a few tongues climb, red to gold, and the cloth is seen between them; it is past its edge that they stand up)
	float tone;
	if (cloth(q)) {
		float f = vn(vec2((q.x + 3.0 * sin(q.y * 0.11 + beat * 0.8)) / 6.5, q.y / 19.0 + beat * 0.55)) * (0.75 + 0.25 * vn(vec2(q.x / 27.0, beat * 0.3)));
		if (f < 0.60 || strong < 0.3) discard;
		tone = 0.6 + (f - 0.60) * 9.0;
	} else {
		if (best <= 0.0) discard;
		tone = best * 3.7;
	}
	COLOR = vec4(FIRE[clamp(int(tone), 0, 3)], 1.0);
}
"""
static var _flames: Shader

static func burns(m, sprite: Sprite2D) -> void:
	var on: bool = m.get("burn_t") != null and m.burn_t > 0.0 and not m.dead and sprite.visible and sprite.texture is AtlasTexture
	var f = m.get_meta("pf_fire") if m.has_meta("pf_fire") else null
	if f != null and not is_instance_valid(f):
		f = null
	if f == null and not on:
		return
	if f == null:
		if _flames == null:
			_flames = Shader.new()
			_flames.code = FLAMES
		f = Polygon2D.new()
		f.material = ShaderMaterial.new()
		f.material.shader = _flames
		f.set_meta("k", 0.0)
		sprite.get_parent().add_child(f)
		sprite.get_parent().move_child(f, sprite.get_index() + 1)
		m.set_meta("pf_fire", f)
	var k: float = move_toward(float(f.get_meta("k")), 1.0 if on else 0.0, 0.08)
	f.set_meta("k", k)
	f.visible = k > 0.02 and sprite.texture is AtlasTexture
	if not f.visible:
		return
	var box: Rect2 = sprite.texture.region
	f.polygon = PackedVector2Array([Vector2(-14, -58), Vector2(box.size.x + 14, -58), Vector2(box.size.x + 14, box.size.y), Vector2(-14, box.size.y)])
	f.position = sprite.position + sprite.offset * sprite.scale
	f.scale = sprite.scale
	f.material.set_shader_parameter("sheet", sprite.texture.atlas)
	f.material.set_shader_parameter("box", Vector4(box.position.x, box.position.y, box.size.x, box.size.y))
	f.material.set_shader_parameter("strong", k)


static func tell(mat: ShaderMaterial, m) -> void:
	var r = m.h2
	if r == null or r.get("heat") == null:
		return
	mat.set_shader_parameter("heat", r.heat)
	mat.set_shader_parameter("yoke", m.position + Vector2(0, -86))
	mat.set_shader_parameter("rents", r.rents)
	mat.set_shader_parameter("bare", r.bare)
	var h = r.hall
	if h != null and is_instance_valid(h):
		mat.set_shader_parameter("grey", h.grey * (0.85 if r.get("clock") == null or r.doing() != "caught" else (0.74 if r.clock_t < 0.62 else 0.3)))
		mat.set_shader_parameter("dim", h.gloom if m.dead else 0.0)
		# (one of the six who were only clothes is wine as it comes down)
		mat.set_shader_parameter("cold", 0.0 if not m.dead else clampf((m._dead_for - 0.1) / 0.35, 0.0, 1.0) if m.has_meta("prince_double") else h.cold())
		var her: Node2D = m.mgr.hero
		mat.set_shader_parameter("lamp", Vector3(her.position.x, her.position.y, 0.55 * h.gloom if m.dead else 0.0))
		mat.set_shader_parameter("hit", h.hit_on(m))


## Where his cloak is in the picture he shows (tools/prince_fight_glow.py): [its middle across, up and down, its lowest dot, hundreds of dots], from the floor point he stands on.
static var _glow := {}
static func glow_of(sprite: Sprite2D) -> Array:
	var tex = sprite.texture
	if not (tex is AtlasTexture) or tex.atlas == null:
		return []
	if _glow.is_empty():
		var j: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + DRAWN + ".json"))
		var g: Array = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + DRAWN + "_glow.json"))
		for i in g.size():
			var f: Array = j["frames"][i]
			_glow["%s:%d:%d" % [str(j["sheets"][int(f[0])]).get_basename(), f[1], f[2]]] = g[i]
	return _glow.get("%s:%d:%d" % [str(tex.atlas.resource_path).get_file().get_basename(), tex.region.position.x, tex.region.position.y], [])


## What he may show next, taken in ahead (monsters.gd): from the side he is seen from and the two beside it.
static func hold(m) -> void:
	m.art.keep_ms = 1200
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	var sides := [here]
	for turn in [45.0, -45.0]:
		var f: Vector2 = m.face.rotated(deg_to_rad(turn))
		sides.append(m.art.side_of(f.x, f.y)[0])
	var what: String = m.h2.doing() if m.h2 != null and m.h2.has_method("doing") else ""
	match what:
		"":
			for s in sides:
				m.art.want("idle", s)
			m.art.want("three", here)
			m.art.want("dart", here)
			m.art.want("offer", here)
			m.art.want("parry", here)
		"three":
			m.art.want("bow", here)
		"dance", "hold":
			for s in sides:
				m.art.want("pair", s)
			m.art.want("stuck", here)
			m.art.want("fling", here)
		"which", "choose":
			# (only the six sides they stand on)
			for i in 6:
				var g: Vector2 = m.h2.place_of(i)["face"]
				var s: int = m.art.side_of(g.x, g.y)[0]
				m.art.want("idle", s)
				m.art.want("three", s)
	if m.h2 != null and m.h2.get("clock") == 1:
		m.art.want("leap", here)
		m.art.want("cut", here)
	if m.life < m.max_life * 0.1:
		m.art.want("die", here)
	m.art.want("idle", here)
