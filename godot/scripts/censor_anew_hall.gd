## WHAT HIS FIGHT DOES TO HIS HALL (censor_anew.gd, off): shows what act2/censor_light.gd says of the light. It is the hall of marble faces' (faces_anew.gd,
## floor 15 painted anew, main.gd `prison_anew`): what of it is asked for is asked for by name, and in a hall that has none of it (today's library) only
## what he himself looks like is done. It harms nobody and changes no rule.
##   FROM HIS FIRST SECOND THE GALLERIES SINK INTO SHADE (`cgal`), a third of their light, cold, nothing white, and the busts on the floor with them; what comes
##     out of it is who acts: a face that opens its eyes. He and the light on the floor are the brightest things there.
##   THE DAY ON HIS FLOOR IS ONE GREAT CLEAR SHAPE (`_window`): his window's five panes, a pointed arch, and the bars between them; nobody's shadow in it.
##   HE IS LIT BY THE WORD IN HIS BRUSH, from its side; and struck he is white only where the blade lands (`LIT`).
##   A SHAFT STRUCK OUT: its strip goes off the floor, hair by hair; the last, and the other windows run black and it is dark.
##   IN THE GROUND'S OWN SHADER, and that of what stands (`_teach`): the dark; the faces' beams, in whose strips every dot has the tone it has by day; the
##     Hush's grey, and the lee of each bust where the colour stays; the flood, but where it is dry.
##   AS HE DIES the day comes back, every struck face is clean, and he comes off in flakes (`FLAKED`).
##   GONE, he is his own edge alone, and that only where the hero's light falls on it (`EDGE`).
extends Node

const Light := preload("res://scripts/act2/censor_light.gd")
const Marks := preload("res://scripts/act2/censor_fight_marks.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const INK := "res://assets/monsters/censor_anew_ink.png"
const NIGHT := Color(0.5, 0.55, 0.78)
## IN THE LIGHT (censor_anew.gd IN_LIGHT): the dark of his hall is WET SLATE: what the day's shade is multiplied by there; and one who stands in it.
const SLATE := Color(0.97, 1.07, 1.22)
const STANDS_IN := Color(0.9, 0.95, 1.12)
const LIGHTS := "res://assets/monsters/censor_anew_lights.png"
var m
var _whole: Image = null
var _gone := [0.0, 0.0, 0.0, 0.0, 0.0]
var _ink: Array = []
var _panes_left: Array = []
var _next := 0.0
var _taught := {}
var _mats: Array = []
var _shade0 = null
var _light0 = null
var _ghost: Sprite2D
var _flaked: ShaderMaterial
var _panes_were := {}
var _day_back := false
var _gal := 0.0
var _show := 0.0
var _lit: ShaderMaterial
var _told := false

const KNOWS := """
uniform float cdark = 0.0;
uniform float cgal = 0.0;
uniform vec3 cnight = vec3(0.5, 0.55, 0.78);
uniform vec4 cbeam[3];
uniform vec3 cwide[3];
uniform vec4 cgrey = vec4(0.0);
uniform vec3 clee[4];
uniform vec4 cflood = vec4(0.0);
uniform float cwet = 0.0;
uniform float cday = 0.0;
uniform float cshow = 0.0;
float c_h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float c_n(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(c_h(i), c_h(i + vec2(1.0, 0.0)), f.x), mix(c_h(i + vec2(0.0, 1.0)), c_h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float c_lit(vec2 f) {
	float o = 0.0;
	if (f.x < 20.0 || f.x > 46.0 || f.y < 19.0 || f.y > 44.0) return 0.0;
	for (int i = 0; i < 3; i++) {
		if (cwide[i].z <= 0.0) continue;
		vec2 d = f - cbeam[i].xy;
		float u = dot(d, cbeam[i].zw);
		float v = abs(d.x * cbeam[i].w - d.y * cbeam[i].z);
		// (a look ends torn, stone by stone, no ruler's line)
		if (cwet > 0.0 && u > 14.6 + 2.2 * c_n(vec2((d.x * cbeam[i].w - d.y * cbeam[i].z) * 3.4 + 20.0, 5.0)) + 0.35 * c_h(vec2(floor((d.x * cbeam[i].w - d.y * cbeam[i].z) * 9.0), 2.0))) continue;
		if (u > 0.2 && u < 17.0 && v < mix(cwide[i].x, cwide[i].y, u / 17.0) * cwide[i].z) o = 1.0;
	}
	return o;
}
bool c_in(vec2 f) { return f.x > 20.0 && f.x < 46.0 && f.y > 19.0 && f.y < 44.0; }
vec3 c_look(vec3 c, vec2 f, float day, float beam, float floor_) {
	bool under_ = false;
	if (cwet > 0.0 && floor_ > 0.5 && cflood.w > 0.0 && beam < 0.5 && day < 0.5 && c_in(f)) {
		// (THE FLOOD LIES: black, and not flat: long lines of its own way round him, dark blue; its edge at whatever is dry stands up a little and holds the light)
		vec2 d = f - cflood.xy;
		float r = length(d), a = atan(d.y, d.x);
		// (as it runs off it parts, and the stones are there again)
		float left = c_n(f * 1.7 + 3.0) * 0.7 + 0.3 * c_n(f * 5.0);
		if (r < cflood.z && left > (1.0 - cflood.w) * 1.05 - 0.02) {
			under_ = true;
			float q = r * 2.1 - TIME * 0.8 + 0.6 * sin(a * 5.0 + r * 0.7) + 0.35 * sin(a * 13.0 - r);
			float n1 = c_h(vec2(floor(q), 3.0)), run_ = fract(a * max(r, 1.0) * 0.17 + n1 * 7.0 + TIME * 0.03), off = abs(fract(q) - 0.5);
			c = vec3(0.02, 0.027, 0.056);
			if (off < 0.13 && run_ < 0.55) c = vec3(0.042, 0.062, 0.118);
			if (off < 0.05 && run_ > 0.1 && run_ < 0.42) c = vec3(0.09, 0.135, 0.235);
			if (off < 0.03 && run_ > 0.2 && run_ < 0.3 && n1 > 0.55) c = vec3(0.36, 0.47, 0.62);
			float dry_ = max(max(c_lit(f + vec2(0.16, 0.0)), c_lit(f - vec2(0.16, 0.0))), max(c_lit(f + vec2(0.0, 0.16)), c_lit(f - vec2(0.0, 0.16))));
			if (dry_ > 0.5) c = c_n(f * 6.0) > 0.42 ? vec3(0.66, 0.74, 0.82) : vec3(0.13, 0.18, 0.29);
		}
	}
	if (under_) return c;
	if (cgal > 0.0) {
		float near_ = 0.0;
		for (int i = 0; i < 3; i++) if (cwide[i].z > 0.0 && distance(f, cbeam[i].xy) < 1.7) near_ = cwide[i].z;
		float sink = floor_ > 0.5 ? (c_in(f) ? 0.0 : 0.66) : 0.5 * (1.0 - near_);
		// (in the dark, wet: the rows of faces one step under the floor, no more)
		if (cwet > 0.0) sink = mix(sink, floor_ > 0.5 ? (c_in(f) ? 0.0 : 0.4) : 0.34 * (1.0 - near_), cwet * cdark);
		// (while the shafts stand in the air, he striking at them, the rows of faces are out of the shade again, pale: one sees what he runs over; each shaft that goes takes of it)
		if (cshow > 0.0 && (floor_ < 0.5 || !c_in(f))) sink *= 1.0 - 0.9 * cshow;
		vec3 cold = vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.95, 1.2);
		c = mix(c, min(mix(c, cold, 0.45) * (1.0 - sink), mix(vec3(0.34, 0.37, 0.48), vec3(0.66, 0.68, 0.74), cshow)), cgal * step(0.01, sink));
	}
	if (cwet <= 0.0 && floor_ > 0.5 && cflood.w > 0.0 && beam < 0.5 && day < 0.5) {
		vec2 d = f - cflood.xy;
		float r = length(d);
		if (r < cflood.z && r > (1.0 - cflood.w) * cflood.z && f.x > 20.0 && f.x < 46.0 && f.y > 19.0 && f.y < 44.0) {
			// (wet and still running: short bright creases round about him, broken, no two rows alike)
			float crease = r * 1.6 - TIME * 0.7;
			float n1 = fract(sin(floor(crease) * 91.7) * 4375.85);
			float len = fract(atan(d.y, d.x) * r * 0.42 + n1 * 7.0 + TIME * 0.05);
			float bend = 0.5 + 0.22 * sin(atan(d.y, d.x) * 9.0 + n1 * 20.0);
			float off = abs(fract(crease) - bend);
			float on = step(len, 0.16 + 0.22 * n1);
			return on > 0.5 && off < 0.035 ? vec3(0.42, 0.5, 0.64) : (on > 0.5 && off < 0.12 ? vec3(0.06, 0.08, 0.15) : vec3(0.022, 0.026, 0.055));
		}
	}
	if (cwet > 0.0 && beam > 0.5) c = max(c, vec3(0.3, 0.3, 0.3)) * vec3(1.06, 1.0, 0.84);
	c *= mix(vec3(1.0), cnight, cdark * (1.0 - max(beam, day * 0.8)));
	if (beam > 0.5 && cwet <= 0.0) c *= vec3(1.12, 1.04, 0.86);
	// (HE IS DEAD, AND IT IS DAY IN THE HALL: all of it lighter, and warm; on the floor widest where the window's day lies)
	if (cday > 0.0) c = mix(c, min(c * (floor_ > 0.5 ? vec3(1.62, 1.55, 1.36) : vec3(1.3, 1.26, 1.16)), max(c, vec3(0.8, 0.8, 0.76))), cday * (1.0 - 0.8 * day));
	if (cgrey.w > 0.0) {
		vec2 d = f - cgrey.xy;
		float r = length(d);
		if (r < cgrey.z) {
			float keep = 0.0;
			for (int i = 0; i < 4; i++) {
				if (clee[i].z > 0.0 && r > clee[i].y && r < clee[i].y + 4.5 && abs(sin((atan(d.y, d.x) - clee[i].x) * 0.5)) < clee[i].z * 0.5) keep = 1.0;
			}
			c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.86, 0.87), cgrey.w * (1.0 - keep));
		}
	}
	return c;
}
// THE STONES ARE WET (`cwet`, as dark as it is): along a joint the lip of the next stone catches the light, here and there; and what light there is lies in them once more
// below itself, in short strokes that a joint breaks. `t`: this dot's tone, `over`: that of the dot above it (0 to 8); `w`: the dot.
vec3 c_shine(vec3 c, vec2 f, vec2 w, int t, int over, float lit_) {
	float k = cwet * cdark;
	if (k <= 0.0 || lit_ > 0.5 || !c_in(f)) return c;
	bool joint = over < t, ink_ = cflood.w > 0.4 && distance(f, cflood.xy) < cflood.z;
	float wetter = c_n(f * 0.62 + 7.0);
	if (!ink_ && joint && c_n(f * 2.3) > 0.34) c = mix(c, vec3(0.42, 0.53, 0.7), k * (wetter > 0.5 ? 0.85 : 0.45));
	// (the further from the middle of his round floor, the less light is left, ring by ring of the paving)
	float far_ = distance(f, vec2(33.0, 32.0)) + 0.5 * c_n(f * 0.8);
	if (!ink_) c *= 1.0 + k * (far_ < 4.6 ? 0.14 : (far_ < 8.4 ? 0.04 : (far_ < 11.6 ? -0.1 : -0.22)));
	// (long lying ripples of it, that hang together, not dots)
	float dash = 1.0 - c_n(vec2(w.x / 15.0 + 3.0 * sin(floor(w.y / 2.0) * 0.21), floor(w.y / 2.0) * 0.55 - TIME * 0.9)), wob = 0.05 * sin(w.y * 0.45 + TIME * 1.3);
	for (int i = 1; i <= 4; i++) {
		float s = float(i) * 0.42;
		vec2 g = f - vec2(s + wob, s - wob);
		float day = c_in(g) && sunny(g) ? 1.0 : 0.0, look = day > 0.5 ? 0.0 : c_lit(g);
		if (day + look > 0.5 && dash < 0.6 - 0.09 * float(i) + (ink_ ? 0.07 : 0.0)) {
			c = mix(c, day > 0.5 ? vec3(0.62, 0.7, 0.76) : vec3(0.86, 0.76, 0.52), k * (0.58 - 0.09 * float(i)));
			break;
		}
	}
	// (an open face's eyes, straight below where they burn)
	for (int i = 0; i < 3; i++) if (cwide[i].z > 0.0) {
		vec2 d = f - cbeam[i].xy;
		float down = (d.x + d.y) * 0.5, off = abs(d.x - d.y) * 0.5;
		if (down > 0.5 && down < 2.6 && off < 0.34 - 0.07 * down && dash < 0.55) c = mix(c, vec3(1.0, 0.86, 0.55), k * cwide[i].z * (0.75 - 0.22 * down));
	}
	return c;
}
"""
const FLAKED := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 foot = vec2(0.0);
uniform float gone = 0.0;
uniform float dry = 0.0;
uniform float own = 0.0;
uniform sampler2D lights : filter_nearest, repeat_disable;
void fragment() {
	if (cut_off(world)) discard;
	int no = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(no, 0), 0);
	vec2 at = world - foot;
	// (in plates, no two alike: he cracks along their edges, then they are gone from the head down)
	vec2 g = at / vec2(17.0, 21.0), cell = floor(g), mine = cell;
	float d1 = 9.0, d2 = 9.0;
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 k = cell + vec2(float(x), float(y));
		vec2 o = k + fract(sin(vec2(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)))) * 43758.5453);
		float d = distance(g, o);
		if (d < d1) { d2 = d1; d1 = d; mine = k; } else if (d < d2) d2 = d;
	}
	float r = fract(sin(dot(mine, vec2(12.9898, 78.233))) * 43758.5453);
	float high = clamp(-(mine.y * 21.0 + 10.0) / 142.0, 0.0, 1.0);
	if (gone * 1.25 > (1.0 - high) + 0.22 * r) discard;
	if (own > 0.0) c.rgb = mix(texelFetch(lights, ivec2(no, 1), 0).rgb, texelFetch(lights, ivec2(no, 2), 0).rgb * (0.88 + 0.26 * r), step(r * 0.8 + 0.2 * (1.0 - high), dry));
	else c.rgb = mix(c.rgb, mix(vec3(dot(c.rgb, vec3(0.33))), c.rgb, 0.7) + 0.05 + 0.05 * r, dry);
	// (the cracks run down him from the head: a fine line, its lower lip in the light)
	float edge = d2 - d1;
	if (dry * 1.5 - 0.5 * (1.0 - high) > 0.4 * r) c.rgb = edge < 0.055 ? vec3(0.02, 0.022, 0.04) : (edge < 0.1 && g.y > mine.y + 0.5 ? mix(c.rgb, vec3(0.72, 0.68, 0.58), 0.55) : c.rgb);
	COLOR = own > 0.0 ? vec4(c.rgb, c.a * tint.a) : c * tint;
}
"""
## (`torch`: where the brush's head is, how strong; `torch_c` its colour; `hit`: where he was struck last, how far off it is white, how much)
const LIT := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec3 torch = vec3(0.0);
uniform vec3 torch_c = vec3(1.0);
uniform vec4 hit = vec4(0.0);
uniform float rim = 0.0;
// (IN THE LIGHT: `own`: how much his colours are the dark hall's own, `ink` is then given so, and no tint lies on them; `look`: a face looks at him: how strong (w), from which
// side of him on the screen (x: -1 its left, 1 its right), where his middle is (y), his foot (z))
uniform float own = 0.0;
uniform vec4 look = vec4(0.0);
uniform sampler2D lights : filter_nearest, repeat_disable;
#define AIR(o) (texture(TEXTURE, UV + e * (o)).r < 0.002)
void fragment() {
	if (cut_off(world)) discard;
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	// (the hall's dark is not on him: he is seen first in it)
	c *= vec4(mix(max(tint.rgb, vec3(0.95, 0.98, 1.08) * step(0.01, rim)), vec3(1.0), own), tint.a);
	if (look.w > 0.0) {
		// (half of him: its edge runs down his folds, no line)
		float y_ = floor((look.z - world.y) / 2.0), fold = 5.0 * sin(y_ * 0.13) + 3.0 * sin(y_ * 0.31 + 1.0) + (fract(sin(floor(y_ / 6.0) * 91.7) * 4375.85) - 0.5) * 5.0;
		if ((world.x - look.y) * look.x > fold - 3.0 && fract(sin(dot(floor(world / 2.0), vec2(12.9898, 78.233))) * 43758.5453) < look.w * 1.5) c.rgb = texelFetch(lights, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 1), 0).rgb;
	}
	if (rim > 0.0 && c.a > 0.5) {
		// (a cold light along his edge from above, two of the phone's dots broad; his folds a little out of the black)
		vec2 e = TEXTURE_PIXEL_SIZE;
		// (not on what is thin, nor on the ink he throws: that stays black)
		bool one = (AIR(vec2(-2.0, -2.0)) && !AIR(vec2(9.0, 5.0)) && !AIR(vec2(16.0, 6.0))) || (AIR(vec2(2.0, -2.0)) && !AIR(vec2(-9.0, 5.0)) && !AIR(vec2(-16.0, 6.0)));
				c.rgb = mix(c.rgb, vec3(0.7, 0.84, 1.0), one ? 0.8 * rim : 0.0);
		c.rgb += vec3(0.015, 0.022, 0.045) * rim;
	}
	c.rgb = mix(c.rgb, struck.rgb, struck.a);
	vec2 at = floor(world / 2.0) * 2.0;
	if (torch.z > 0.0 && c.a > 0.5) {
		// (in three flat steps, strongest on the edge that looks at it)
		vec2 to = torch.xy - at;
		float d = length(to);
		vec2 way_ = to / max(d, 1.0);
		float open_ = 1.0 - step(0.002, texture(TEXTURE, UV + way_ * TEXTURE_PIXEL_SIZE * 5.0).r);
		float k = clamp(1.0 - d / 118.0, 0.0, 1.0) * torch.z;
		k = floor(k * (1.0 + 0.9 * open_) * 4.0 + 0.5) / 4.0;
		c.rgb += torch_c * k * (0.2 + 0.55 * open_ + 0.5 * dot(c.rgb, vec3(0.33)));
	}
	if (hit.w > 0.0) {
		float r = distance(at, hit.xy) + 5.0 * sin(at.x * 0.9) * sin(at.y * 1.3);
		if (r < hit.z) c.rgb = mix(c.rgb, r < hit.z * 0.55 ? vec3(1.0) : vec3(0.78, 0.86, 0.95), hit.w);
	}
	COLOR = c;
}
"""
const EDGE := """
uniform vec2 hero = vec2(0.0);
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * 1.0;
	float here = step(0.002, texture(TEXTURE, UV).r);
	vec2 to = normalize(hero - world);
	float past = step(0.002, texture(TEXTURE, UV + to * px * 2.0).r);
	float k = clamp(1.0 - distance(hero, world) / 290.0, 0.0, 1.0);
	COLOR = vec4(0.42, 0.93, 1.0, here * (1.0 - past) * min(1.0, k * 1.5) * 0.85);
}
"""


func _place():
	var main = m.mgr.main if m.mgr != null else null
	var P = main.get("prison_anew") if main != null else null
	return P if P != null and is_instance_valid(P) and P.get("_sun_img") != null and P.get("_panes") != null and P.get("_all_mats") != null else null


## THE GROUND AND WHAT STANDS LEARN OF IT: a few lines more in their shaders (once, as he comes into the world: nobody waits for it in the fight).
func _teach(P) -> void:
	for M in P._all_mats:
		if _taught.has(M.get_instance_id()):
			continue
		_taught[M.get_instance_id()] = true
		var c: String = M.shader.code
		if c.contains("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);") and c.contains("vec2 f = vec2(w.x / 32.0"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);", """
	float beam = c_lit(f);
	int own = n;
	int tt = max(n - 1, 0) % 9;
	bool sun_ = sunny(f);
	bool flat_ = n > 0 && (n - tt - 1 == int(rows.x) || n - tt - 1 == int(rows.z) - 1);
	if (beam > 0.5 && n > 0 && tt < 5) n += min(4, 8 - tt);
	// (the day that came by the other windows is baked into the numbers: it goes with the rest)
	vec3 got = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (n > 0 && n == own && (n - 1) % 9 >= 5 && !sun_ && beam < 0.5) got = mix(got, texelFetch(tones, ivec2(shaded(n), 0), 0).rgb, max(cdark, cgal));
	vec3 out_ = c_look(got, f, flat_ && sun_ ? 1.0 : 0.0, beam, 1.0);
	if (cwet > 0.0) out_ = c_shine(out_, f, w, tt, max(int(texture(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y)).r * 255.0 + 0.5) - 1, 0) % 9, max(beam, sun_ ? 1.0 : 0.0));
	COLOR = n == 0 ? vec4(0.0) : vec4(out_, 1.0);""")
			_mats.append(M)
		elif c.contains("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);") and c.contains("deep"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);", """vec2 g = vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5;
	COLOR = vec4(row == 1 ? texelFetch(tones, ivec2(n, row), 0).rgb : c_look(mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(max(n - 1, 0) % 9 >= 5 ? shaded(n) : n, 0), 0).rgb, max(cdark, cgal)), g, 0.0, 0.0, 0.0), a);""")
			_mats.append(M)
		else:
			continue
		M.shader.code = c
	for d in P._deep:
		var c: String = d.material.shader.code
		if not c.contains("cdark"):
			c = c.replace("void vertex()", "uniform float cdark = 0.0;\nvoid vertex()").replace("ivec2(n, 0), 0).rgb, 1.0);", "ivec2(n, 0), 0).rgb * (1.0 - 0.45 * cdark), 1.0);")
			d.material.shader.code = c
			_mats.append(d.material)


func _tell(L) -> void:
	var bm := PackedVector4Array()
	var bw := PackedVector3Array()
	for i in 3:
		if i < L.beams.size():
			var b: Dictionary = L.beams[i]
			var g: Vector2 = Light.GROUPS[int(b["g"])][0]
			bm.append(Vector4(g.x, g.y, b["dir"].x, b["dir"].y))
			bw.append(Vector3(Light.BEAM["near"], Light.BEAM["far"], Light.opened(b)))
		else:
			bm.append(Vector4.ZERO)
			bw.append(Vector3.ZERO)
	var gr := Vector4.ZERO
	var lees := PackedVector3Array()
	if not L.grey.is_empty():
		gr = Vector4(L.grey["at"].x, L.grey["at"].y, L.grey["r"], L.grey["k"])
		# (of the four groups nearest the hero)
		var near := range(Light.GROUPS.size())
		var h: Vector2 = m.mgr.hero.world
		near.sort_custom(func(a, b): return h.distance_squared_to(Light.GROUPS[a][0]) < h.distance_squared_to(Light.GROUPS[b][0]))
		for i in 4:
			var d: Vector2 = Light.GROUPS[near[i]][0] - L.grey["at"]
			lees.append(Vector3(d.angle(), d.length(), minf(0.9, 2.1 / maxf(1.0, d.length()))))
	while lees.size() < 4:
		lees.append(Vector3.ZERO)
	var fl := Vector4.ZERO
	if not L.flood.is_empty():
		fl = Vector4(L.flood["at"].x, L.flood["at"].y, L.flood["r"], L.flood["k"])
	for M in _mats:
		M.set_shader_parameter("cdark", L.dark)
		M.set_shader_parameter("cgal", _gal)
		M.set_shader_parameter("cbeam", bm)
		M.set_shader_parameter("cwide", bw)
		M.set_shader_parameter("cgrey", gr)
		M.set_shader_parameter("clee", lees)
		M.set_shader_parameter("cflood", fl)
		if Anew.IN_LIGHT:
			M.set_shader_parameter("cwet", 1.0)
			M.set_shader_parameter("cshow", _show)
			M.set_shader_parameter("cday", smoothstep(1.7, 2.8, float(L.over)))
			M.set_shader_parameter("cnight", Vector3(SLATE.r, SLATE.g, SLATE.b))


## Whoever stands in his dark hall stands in its wet floor once more, and deeper in the flood; a face's look lights whom it falls on.
func _wet(P, L) -> void:
	var fl := 0.0
	if not L.flood.is_empty():
		fl = float(L.flood["k"]) if m.mgr.hero.world.distance_to(L.flood["at"]) < float(L.flood["r"]) or m.world.distance_to(L.flood["at"]) < float(L.flood["r"]) else 0.0
	P.on_hero = Color(0.55, 0.5, 0.42, 0.0) * L.dark
	P.whet = L.dark * lerpf(0.62, 1.0, fl)
	for c in P._cast_mats.values():
		c.set_shader_parameter("whet", P.whet)
	if not P.looked.is_valid():
		P.looked = func(w: Vector2) -> bool: return is_instance_valid(m) and not m.dead and L.lit(w)


## HIS LIST OF COLOURS AS IT IS NOW: the day's, the dark hall's, or on the way from the one to the other (all of him, and himself in the wet floor).
static var _two: Array = []
var _inks: ImageTexture = null
var _inks_k := -1.0
func _colours(k: float) -> Texture2D:
	if _two.is_empty():
		_two = [(load(INK) as Texture2D).get_image(), (load(LIGHTS) as Texture2D).get_image()]
	k = snappedf(k, 0.05)
	if k != _inks_k:
		_inks_k = k
		var img := Image.create(256, 1, false, Image.FORMAT_RGBA8)
		for i in 256:
			var a: Color = _two[0].get_pixel(i, 0)
			var b: Color = _two[1].get_pixel(i, 0)
			img.set_pixel(i, 0, Color(a.lerp(b, k), a.a))
		if _inks == null:
			_inks = ImageTexture.create_from_image(img)
		else:
			_inks.update(img)
	return _inks


## Whose look is on him, and from which side: [strength, side].
func _look_on(L) -> Vector2:
	# (up on the rows he stands in the very shaft he is striking out: it falls on him from our left till it is gone, and between two of them he is dark)
	var A = m.h2.act
	if A != null and int(A["i"]) == m.h2.I_LIGHT and int(A.get("ph", 0)) == 1 and A.has("order") and int(A["n"]) < A["order"].size():
		var left: float = 1.0 - _gone[int(A["order"][int(A["n"])])]
		if left > 0.0:
			return Vector2(minf(1.0, left * 1.4) * L.shown, -1.0)
	for b in L.beams:
		var o := Light.opened(b)
		var d: Vector2 = m.world - Light.GROUPS[int(b["g"])][0]
		if o > 0.3 and absf(d.cross(b["dir"])) < lerpf(float(Light.BEAM["near"]), float(Light.BEAM["far"]), d.length() / float(Light.BEAM["long"])) + 0.25 and d.dot(b["dir"]) > 0.2:
			return Vector2(o, -1.0 if Iso.to_screen(d.x, d.y).x >= 0.0 else 1.0)
	return Vector2.ZERO


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	if m.h2 == null or m.h2.get("light") == null:
		return
	var L = m.h2.light
	if m.dead and float(L.over) >= 0.0:
		# (he fell with the flood standing: it falls with him)
		if m.has_meta("flood_wall"):
			m.get_meta("flood_wall").queue_free()
			m.remove_meta("flood_wall")
		L.over += dt
		# (dying he turns to us, all the faces about him: an eighth at a time, no whirl; from then on he stays so)
		if Anew.IN_LIGHT and float(L.over) < 0.75:
			m.face = m.face.rotated(clampf(m.face.angle_to(Vector2(1, 1)), -5.0 * dt, 5.0 * dt)).normalized()
		L.step(dt, m.world, false)
		if float(L.over) > 1.6:
			L.beams = []
	_self(L)
	var P = _place()
	if P == null:
		return
	_teach(P)
	if _whole == null:
		_whole = _window(P._sun_img)
		_draw_strips(P)
	_gal = move_toward(_gal, 1.0 if not m.waits and not m.dead and m.cine == null else 0.0, dt / (1.0 if not m.dead else 2.0))
	# (shadows on his lit floor are pale: what is black there is ink)
	for c in P._cast_mats.values():
		c.set_shader_parameter("shade", Vector3(0.14, 0.17, 0.35).lerp(Vector3(0.42, 0.45, 0.52), _gal))
	if _shade0 == null:
		_shade0 = P.in_shade
		_light0 = P.in_light
	P.in_shade = (_shade0 as Color).lerp((_shade0 as Color) * (STANDS_IN if Anew.IN_LIGHT else NIGHT.lerp(Color.WHITE, 0.45)), L.dark)
	if Anew.IN_LIGHT:
		_wet(P, L)
		# (the pool of ink he stands in is his ring: shadows.gd draws none)
		if not m.has_meta("own_ring"):
			m.set_meta("own_ring", true)
	if not m.dead:
		_show = move_toward(_show, float(L.shown) * (0.25 + 0.75 * L.shafts.reduce(func(a, b): return a + float(b), 0.0) / Light.SHAFTS), dt / 0.5)
	else:
		_show = 0.0
	_tell(L)
	if m.dead:
		_day(P, L, dt)
		return
	_strips(P, L, dt)
	if L.night:
		if _panes_were.is_empty():
			for q in P._panes:
				_panes_were[q["q"][0]] = float(q["k"])
			_panes_left = P._panes.filter(func(q): return float(q["k"]) <= 0.0 and q["mid"].distance_to(m.world) < 24.0)
			_panes_left.sort_custom(func(a, b): return a["mid"].distance_squared_to(m.world) < b["mid"].distance_squared_to(m.world))
			_panes_left = _panes_left.slice(0, 8)
		_next -= dt
		if _next <= 0.0 and not _panes_left.is_empty():
			_next = 0.35
			_panes_left.pop_front()["k"] = 0.01


## The strips of the day on the floor: those of shafts struck out go, a hair of the brush at a time.
func _strips(P, L, dt: float) -> void:
	var was: Array = _gone.duplicate()
	for i in Light.SHAFTS:
		_gone[i] = move_toward(_gone[i], 1.0 - float(L.shafts[i]), dt / 0.4)
	if was == _gone:
		return
	_draw_strips(P)


## HIS WINDOW ON THE FLOOR: five panes side by side, a pointed arch over all of them, broad bars between and one across. Nothing else.
static func _window(was: Image) -> Image:
	var W: int = was.get_width()
	var H: int = was.get_height()
	var img := Image.create(W, H, false, Image.FORMAT_R8)
	for y in H:
		# (0 at its foot, 1 at its point)
		var v := (y + 0.5) / H
		var half := 0.5 if v < 0.55 else 0.5 * sqrt(maxf(0.0, 1.0 - pow((v - 0.55) / 0.45, 2.0)))
		if absf(v - 0.55) < 0.011 or v < 0.02 or v > 0.985:
			continue
		for x in W:
			var u := (x + 0.5) / W
			if absf(u - 0.5) > half - 0.01:
				continue
			var pane := fposmod(u * Light.SHAFTS, 1.0)
			if pane > 0.05 and pane < 0.95:
				img.set_pixel(x, y, Color(1, 0, 0))
	return img


func _draw_strips(P) -> void:
	var W: int = _whole.get_width()
	var H: int = _whole.get_height()
	var img: Image = _whole.duplicate()
	for i in Light.SHAFTS:
		if _gone[i] <= 0.0:
			continue
		var x0 := int(W * float(i) / Light.SHAFTS)
		var x1 := int(W * float(i + 1) / Light.SHAFTS)
		for y in range(0, H, 3):
			var hair := fposmod(sin(y * 12.9898 + i) * 43758.5453, 1.0)
			var run := int((x1 - x0) * clampf(_gone[i] * 1.5 - 0.5 * hair, 0.0, 1.0)) if _gone[i] < 1.0 else x1 - x0
			if run > 0:
				img.fill_rect(Rect2i(x0, y, run, mini(3, H - y)), Color(0, 0, 0))
	P._sun_img = img
	(P._sun_pic as ImageTexture).update(img)


## IT IS DAY AGAIN: the ink lets go of everything.
func _day(P, L, dt: float) -> void:
	var t: float = L.over
	if not _told and t > 0.5:
		_told = true
		var faces: Array = P._drip.filter(func(f): return Vector2(float(f[0]), float(f[1])).distance_to(m.world) < 15.0)
		faces.shuffle()
		for i in mini(44, faces.size()):
			var f: Array = faces[i]
			var o := Vector2(float(f[0]), float(f[1]))
			P._falls.append({"a": Vector3(o.x + 0.2, o.y + 0.2, float(f[2])), "b": Vector3(o.x + 0.8, o.y + 0.8, 0.0), "t": -0.03 * i, "n": 9})
	_clean(P, smoothstep(0.55, 1.7, t))
	# (and stands in the air of it, shaft beside shaft)
	if Anew.IN_LIGHT:
		L.shown = smoothstep(1.9, 2.8, t) * (1.0 - smoothstep(6.0, 9.0, t)) * 0.8
	if t > 1.7 and _gone.any(func(g): return g > 0.0):
		for i in Light.SHAFTS:
			_gone[i] = maxf(0.0, _gone[i] - dt / 0.8)
		_draw_strips(P)
	if t > 1.7 and not _day_back:
		_day_back = true
		for q in P._panes:
			if _panes_were.has(q["q"][0]) and q["mid"].distance_to(m.world) < 26.0:
				q["k"] = 0.0
		P._tell_all()


## Every number of the place that is ink, `k` of the way to the marble under it.
func _clean(P, k: float) -> void:
	if k <= 0.0 or _ink.size() == 1:
		return
	var img: Image = P._tones.get_image()
	var r: Dictionary = P.head["more"]["rows"]
	if _ink.is_empty():
		for i in 9:
			_ink.append([img.get_pixel(int(r["ink"]) + 1 + i, 0), img.get_pixel(int(r["marble"]) + 1 + i, 0)])
	for i in 9:
		img.set_pixel(int(r["ink"]) + 1 + i, 0, (_ink[i][0] as Color).lerp(_ink[i][1], k))
	(P._tones as ImageTexture).update(img)
	if k >= 1.0:
		_ink = [0]


## What he himself looks like: gone, his edge; dead, dry and in flakes.
func _self(L) -> void:
	var s: Sprite2D = m._sprite
	if s == null or m.art == null or m.art.name != Anew.DRAWN:
		return
	var st = s.get_meta("strokes") if s.has_meta("strokes") else null
	if st != null and is_instance_valid(st):
		# (his drawn page has nothing hanging in the air about him: IN THE LIGHT they are not there)
		st.visible = not m.h2.hid and not Anew.IN_LIGHT
		if st._back != null:
			st._back.visible = st.visible
	if m.h2.hid:
		# (his own picture is hidden: this is his edge, as the one he would show has it)
		if _ghost == null:
			_ghost = Sprite2D.new()
			_ghost.material = Anew.All.ink(load(INK), EDGE)
			m.add_child(_ghost)
		_ghost.visible = true
		_ghost.texture = s.texture
		_ghost.offset = s.offset
		_ghost.scale = s.scale
		_ghost.position = s.position
		_ghost.centered = s.centered
		_ghost.flip_h = s.flip_h
		_ghost.material.set_shader_parameter("hero", Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - Vector2(0, 40))
	elif _ghost != null:
		_ghost.visible = false
	if not m.dead:
		if _lit == null:
			_lit = Anew.All.ink(load(INK), LIT)
			s.material = _lit
		var H = m.h2.held
		var k := 0.0
		if H != null and float(H["in"]) <= 0.0:
			k = 0.85 + 0.15 * sin(m.h2.clock * 19.0) + (0.5 if float(H["glow"]) > 0.0 else 0.0)
			var col: Color = Marks.Word.colour(H["w"])
			if float(H["glow"]) > 0.0:
				col = col.lerp(Color.WHITE, 0.4)
			_lit.set_shader_parameter("torch_c", Vector3(col.r, col.g, col.b))
		var b: Vector2 = m.to_global(s.position + Anew.brush(m) + Vector2(0, 0)) if H != null else Vector2.ZERO
		_lit.set_shader_parameter("torch", Vector3(b.x, b.y, k))
		if Anew.IN_LIGHT:
			_lit.set_shader_parameter("ink", _colours(L.dark))
			_lit.set_shader_parameter("lights", load(LIGHTS))
			_lit.set_shader_parameter("own", L.dark)
			var on := _look_on(L)
			_lit.set_shader_parameter("look", Vector4(on.y, m.global_position.x, m.global_position.y, on.x))
		_lit.set_shader_parameter("rim", 0.0 if Anew.IN_LIGHT else _gal * L.dark)
		# (where the blade lands: on his side that is toward the hero, at the hero's own height: a third of him at the most)
		var since: float = m.struck_t
		var from: Vector2 = Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - m.position
		var at: Vector2 = m.to_global(s.position + Vector2(clampf(from.x * 0.6, -20.0, 20.0), clampf(from.y * 0.35, -10.0, 8.0) - 46.0))
		_lit.set_shader_parameter("hit", Vector4(at.x, at.y, 23.0, clampf(1.0 - since / 0.13, 0.0, 1.0)))
	if m.dead and float(L.over) >= 0.0:
		if _flaked == null:
			_flaked = Anew.All.ink(load(INK), FLAKED)
			s.material = _flaked
		if Anew.IN_LIGHT:
			_flaked.set_shader_parameter("own", 1.0)
			_flaked.set_shader_parameter("lights", load(LIGHTS))
		_flaked.set_shader_parameter("foot", s.global_position if Anew.IN_LIGHT else Iso.to_screen(m.world.x, m.world.y))
		_flaked.set_shader_parameter("dry", smoothstep(1.5, 2.4, float(L.over)))
		_flaked.set_shader_parameter("gone", clampf((float(L.over) - Marks.FLAKES[0]) / (Marks.FLAKES[1] - Marks.FLAKES[0]), 0.0, 1.0))
		if float(L.over) > Marks.FLAKES[1] + 0.05:
			s.visible = false
