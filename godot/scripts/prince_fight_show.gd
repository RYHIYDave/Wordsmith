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
// (where a blade landed on him, on the screen's own floor, and how much of it is left)
uniform vec3 hit = vec3(0.0);
// (where his shoulders are on the screen's own floor: from there his cloak burns outward, black at them, white-gold at its hem)
uniform vec2 yoke = vec2(0.0);
const vec3 EMBER[11] = vec3[11](vec3(0.045, 0.02, 0.06), vec3(0.118, 0.027, 0.094), vec3(0.259, 0.039, 0.125), vec3(0.463, 0.059, 0.125), vec3(0.675, 0.102, 0.118), vec3(0.847, 0.196, 0.118), vec3(0.957, 0.361, 0.149), vec3(1.0, 0.56, 0.22), vec3(1.0, 0.76, 0.40), vec3(1.0, 0.89, 0.64), vec3(1.0, 0.97, 0.86));
const vec3 FOG[7] = vec3[7](vec3(0.2, 0.18, 0.30), vec3(0.31, 0.29, 0.41), vec3(0.44, 0.42, 0.53), vec3(0.50, 0.48, 0.59), vec3(0.59, 0.56, 0.66), vec3(0.70, 0.68, 0.76), vec3(0.82, 0.80, 0.88));
// (a rent open in the cloak, or its edge, at this place of the sheet)
bool open_at(sampler2D tex, vec2 uv) {
	int i = int(texture(tex, uv).r * 255.0 + 0.5) - 158;
	return i >= 7 && i < 91 && (i / 7 - 1) % 6 + 1 <= rents;
}
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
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
			vec2 g = floor(world / 2.0);
			// (embers: brighter tones run through it in patches while it is fanned)
			float live = rnd(floor(g / vec2(3.0, 2.0)) + floor(TIME * 9.0)) * 1.1 * heat;
			float far = clamp((length((world - yoke) * vec2(1.0, 1.06)) - 14.0) / 84.0 + 0.10 * (rnd(floor(g / vec2(4.0, 3.0))) - 0.5), 0.0, 1.15);
			float t = -1.2 + 8.2 * far + (float(tone) - 3.0) * 0.85 + (heat - 0.30) * 2.6 + (live > 0.86 ? 1.0 : 0.0);
			if (torn) {
				t = 9.0 + 1.4 * rnd(floor(g / 2.0) + floor(TIME * 6.0));
			} else if (rents > 0) {
				// (the cloth round a rent glows with it, and breathes)
				vec2 q = TEXTURE_PIXEL_SIZE * 3.0;
				if (open_at(TEXTURE, UV + vec2(q.x, 0.0)) || open_at(TEXTURE, UV - vec2(q.x, 0.0)) || open_at(TEXTURE, UV + vec2(0.0, q.y)) || open_at(TEXTURE, UV - vec2(0.0, q.y))) {
					t = max(t, 7.4 + 0.8 * sin(TIME * 6.0) + 0.6 * live);
				}
			}
			c = vec4(EMBER[clamp(int(floor(t + 0.5)), 0, 10)], 1.0);
		}
	}
	if (i > 0 && i < 158 && dot(c.rgb, vec3(0.34)) < 0.42 && c.b >= c.r * 0.9) {
		// (his body black, with a cold rim on the side away from the windows)
		vec2 q = TEXTURE_PIXEL_SIZE;
		bool rim = texture(TEXTURE, UV - vec2(q.x * 3.0, 0.0)).r < 0.002 && texture(TEXTURE, UV - vec2(q.x, 0.0)).r > 0.002;
		c.rgb = rim ? vec3(0.44, 0.52, 0.86) : c.rgb * 0.68;
	}
	float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	c.rgb = mix(c.rgb, vec3(l * 0.98, l * 0.98, l * 1.08), grey) * (1.0 - 0.6 * dim);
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
		mat.set_shader_parameter("grey", h.grey * (0.85 if r.get("clock") == null or r.doing() != "caught" else 0.35))
		mat.set_shader_parameter("dim", h.gloom if m.dead else 0.0)
		mat.set_shader_parameter("hit", h.hit_on(m))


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
