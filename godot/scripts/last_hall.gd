## THE BOTTOM OF THE SHAFT PAINTED ANEW, THE LAST HALL (src/art/last_hall.ts made it, `npx tsx tools/godot_solid.ts last deep` baked it: assets/last_anew/shared.solid).
## Behind PLACES_ANEW, number 21, off (places_anew.gd; `--placesanew=21` or `--lastanew=1`): off, nothing here is ever made and the place is today's (looks/final.json). It stands in for the look as every solid place does
## (solid_place.gd, whose calls it keeps), but has no map of tiles of its own: a wall, what hangs before it, a floor on its pier.
##   THE LIGHT: one column of day from the shaft's mouth, where the hero comes down. HE CUTS IT OFF as his fight begins; what is left is the glow in the floor's iron
##     seal, his own fire and the red far below. He falls, and it comes back, the friend's cyan in it: the way up (final_arena.gd).
##   THE HALL ANSWERS HIS WORDS: `answer(word, strength, where)`, "flame", "frost", "lightning", "poison", "power"; two at once are both seen. `where` (a place on the
##     floor): the wall answers there first. Each is gone again in 2 to 4 s. No picture is changed for it: the wall is numbers, and one shader reads them.
##     `_listen` calls it off his own moves (their `hit`), whichever of his two fights is on; nothing of his is touched. Anyone else may call it: main.prison_anew.answer(...).
## One fight's rules hang on the floor (its round, 8 tiles): none of that is here.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/last_anew/"
const MID := Vector2(12, 12)
## (how long each comes, stays, goes: seconds)
const WORDS := {"flame": [0.6, 1.5, 2.6], "frost": [1.3, 0.9, 2.6], "lightning": [0.0, 1.9, 0.1], "poison": [1.5, 0.7, 2.6], "power": [0.05, 0.9, 2.8]}
const AS := {"fire": "flame"}
## His moves that are no word and yet shake the hall: how strongly.
const SHAKES := {"wsboss:stomp": 0.5, "wsboss:fall": 0.9}

var day := 1.0
var rune := 0.16
## word -> [seconds since, strength, where along the wall it begins]
var said := {}
var _wall_mat: ShaderMaterial
var _floor_mat: ShaderMaterial
var _hangs: Array = []
var _behind: Node2D
var _stirs: Node2D
var _wall_at := Vector2.ZERO
var _wall_size := Vector2.ZERO
var _r := 24.0
var _rh := 3.2
var _boss = null
var _act = null
var _done := false
var _cut := false
## (for a picture: the day cut off though nobody fights)
var dark_now := false
var _sway := 0.0
var _sway_t := 9.0
var _size := 0.0
var _splash: Array = []

## What both pictures share: the stuffs' numbers, a dot's own noise, the embers' ramp.
const COMMON := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform sampler2D light : filter_nearest;
uniform vec2 at0;
uniform float day = 1.0;
uniform float t = 0.0;
uniform float flame = 0.0;
uniform float frost = 0.0;
uniform float frost_goes = 0.0;
uniform float poison = 0.0;
uniform float poison_goes = 0.0;
uniform float bolt = 9.0;
uniform float bolt_k = 0.0;
uniform vec2 lit_at = vec2(0.0);
uniform float lit_k = 0.0;
varying vec2 q;
void vertex() { q = VERTEX; }
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
vec3 ink(int stuff, float tone) { return texelFetch(tones, ivec2(1 + stuff * 9 + clamp(int(tone + 0.5), 0, 8), 0), 0).rgb; }
"""
const WALL := COMMON + """
uniform sampler2D rime : filter_nearest;
uniform float reach = 24.0;
uniform float ring = 3.2;
uniform float from = 0.0;
uniform float from_ice = 0.0;
uniform float from_sick = 0.0;
void fragment() {
	ivec2 p = ivec2(floor(q));
	vec2 s = vec2(p) + at0;
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5) - 1;
	int stuff = max(n, 0) / 9;
	float tone = float(max(n, 0) - stuff * 9);
	int two = int(texelFetch(light, p, 0).r * 255.0 + 0.5);
	float low = float(two / 16) / 15.0;
	float high = float(two - (two / 16) * 16) / 15.0;
	// (where on the wall it is: along it from its back, and how high)
	float u = s.x / 32.0;
	float R = reach - 0.7;
	float along = asin(clamp(u / (1.41421 * R), -1.0, 1.0)) * R;
	float z = (384.0 - s.y - 16.0 * sqrt(max(0.0, 2.0 * R * R - u * u))) / 39.2;
	float storey = floor(z / ring);
	// THE DAY CUT OFF: what it lit falls back, nothing goes black
	tone = mix(min(tone * 0.7 + 0.5, 4.2), tone, floor(day * 4.0 + 0.5) / 4.0);
	// THE RED FAR BELOW, always; and THE FLAME, that climbs from it
	float rag = n2(vec2(along * 1.1, z * 0.5 - t * 1.3)) * 3.2 + n2(vec2(along * 3.1, z * 1.6 - t * 3.1)) * 1.3;
	float deep = clamp((-13.2 - z) / 7.5, 0.0, 1.0) * (0.86 + 0.07 * sin(t * 1.3 + along * 0.2));
	float top = mix(-27.0, 1.5, flame) - 0.13 * abs(along - from);
	float climbs = clamp((top - z + rag - 2.2) / 9.0, 0.0, 1.0) * min(1.0, flame * 2.0);
	float hot = floor((max(deep, climbs * 1.15) * (0.26 + 0.74 * low)) * 6.0 + 0.35) / 6.0;
	vec3 c = ink(stuff, tone);
	if (hot > 0.0) c = mix(c, ink(EMBER, tone * 0.6 + hot * 3.1), min(0.88, hot * 1.15));
	// THE POISON runs down between the stones, in some places over them
	if (poison > 0.0) {
		// (THE JOINTS SWEAT it: under a gallery it wells out in a broad torn sheet that slides down the stones, thin above, a thick lip at its hem; two to four of them a gallery)
		float gone = step(poison_goes, 0.08 + 0.9 * n2(vec2(along * 1.9, z * 1.3)));
		float wet = 0.0;
		float down = (storey + 1.0) * ring - 0.34 - z;
		float at_ = along / 8.6 + 0.5 * mod(storey, 2.0), col = floor(at_), a = h(vec2(col, storey + 40.0));
		if (down > 0.0 && a < 0.78) {
			// (short where it wells out; two or three tongues run on out of it, none as long as the next)
			float side = (at_ - col - 0.5) * 8.6 - 2.0 * (h(vec2(col, storey + 60.0)) - 0.5);
			float wide = 1.5 + 0.9 * h(vec2(col, storey + 50.0)), grown = max(0.0, poison * 1.35 - 0.3 * a - 0.012 * abs(along - from_sick));
			float here = (0.34 + 0.34 * n2(vec2(along * 1.7, storey))) * smoothstep(wide, wide * 0.72, abs(side));
			for (int i = 0; i < 3; i++) {
				float hh = h(vec2(col * 3.0 + float(i), storey + 80.0));
				if (i == 2 && hh < 0.4) continue;
				float mid = (float(i) - 0.9) * wide * 0.62 + 0.4 * (hh - 0.5) + 0.22 * (n2(vec2(z * 1.3, col + float(i))) - 0.5);
				float thick = (0.26 + 0.2 * h(vec2(col + float(i), storey + 90.0))) * (1.0 - 0.32 * smoothstep(0.3, 1.6, down) + 0.3 * smoothstep(0.0, 1.0, 1.0 - down));
				float long = 0.8 + 2.0 * h(vec2(col + 7.0 * float(i), storey + 70.0));
				float q2 = abs(side - mid) / thick;
				if (q2 < 1.0) here = max(here, long * (1.0 - 0.16 * q2 * q2 * q2));
			}
			here *= grown;
			float hem = here - down;
			if (hem > 0.0) {
				float fold = n2(vec2(along * 4.2 + 0.7 * n2(vec2(z * 2.0, col)), z * 0.3 + col));
				wet = hem < 0.09 ? 0.7 : hem < 0.20 ? 3.4 : hem < 0.30 ? 1.9 : fold > 0.62 ? 1.5 : fold > 0.34 ? 1.1 : 0.7;
			}
		}
		if (gone > 0.0) {
			bool near = wet > 0.0 || n2(vec2(along * 0.45, z * 0.5)) < poison * 1.05 - 0.012 * abs(along - from_sick);
			if (wet > 0.6 || (stuff == JOINT && near)) {
				float g = wet > 0.6 ? wet + (wet > 3.0 ? 0.0 : tone * 0.16) : 0.5 + tone * 0.3;
				c = g > 3.0 ? vec3(0.47, 0.60, 0.28) : g > 2.1 ? vec3(0.27, 0.42, 0.22) : g > 1.5 ? vec3(0.18, 0.31, 0.19) : vec3(0.11, 0.22, 0.16);
			}
		}
	}
	// THE RIME climbs it ring by ring
	if (frost > 0.0) {
		int ice = int(texelFetch(rime, p, 0).r * 255.0 + 0.5) - 1;
		float order = clamp((storey + 8.0) / 9.0, 0.0, 1.0) * 0.62 + 0.012 * abs(along - from_ice) + 0.2 * n2(vec2(along * 1.3, z * 1.1));
		// (it goes from the top ring down, off the stones first, off the ledges last)
		float stays = 0.86 - 0.62 * clamp((storey + 8.0) / 9.0, 0.0, 1.0) + 0.1 * n2(vec2(along * 0.8, z * 0.5)) + (ice >= 0 && ice % 9 >= 5 ? 0.1 : 0.0);
		if (frost > order && frost_goes < stays) {
			if (ice >= 0) c = ink(ice / 9, float(ice % 9) * mix(0.8, 1.0, day));
			else c = mix(c, vec3(0.42, 0.58, 0.70), 0.22);
		}
	}
	// THE LIGHTNING comes down it, ring after ring lit for a moment
	if (bolt < 3.0) {
		float since = bolt - (1.0 - storey) * 0.045;
		float k = since < 0.0 ? 0.0 : max(exp(-since * 7.0), 0.55 * exp(-abs(since - 0.42) * 16.0)) * bolt_k;
		k = floor(k * 5.0 + 0.4) / 5.0;
		c = mix(c, ink(stuff, tone * 0.4 + 6.4 * high) * vec3(0.93, 0.96, 1.12) + vec3(0.10, 0.09, 0.2) * high, k);
	}
	// A BOLT ON THE FLOOR lights it for a tenth of a second, most where it is near
	if (lit_k > 0.01) {
		float k = lit_k * clamp(1.25 - length((s - lit_at) / vec2(760.0, 560.0)), 0.0, 1.0);
		k = floor(k * 5.0 + 0.4) / 5.0;
		c = mix(c, ink(stuff, tone * 0.5 + 6.0 * high) * vec3(0.95, 0.96, 1.12) + vec3(0.12, 0.11, 0.2) * high, k);
	}
	COLOR = vec4(c, 1.0);
}
"""
## THE FLOOR'S OWN FLAGS MOVE where he strikes (act3/ws_anew_floor.gd asks: `waves`, `bowls`, `seams`, `tiles`; nobody asks, and not a dot is other than before). Each flag is a slab: it lifts, tips, shows its
## front side and the hole it leaves; the light runs in the joints. `cell` is src/art/last_hall.ts floorSkin's own count of rings and stones.
const MOVES := """
const float OFFS[7] = float[7](15.5251, 3.5462, 11.3961, 12.5413, 13.8229, 12.7913, 15.1145);
uniform sampler2D stones : filter_nearest, repeat_disable;
uniform float awake = 0.0;
vec4 woken(float id) { return texelFetch(stones, ivec2(int(mod(id, 64.0) + 0.5), int(id / 64.0)), 0); }
uniform int n_waves = 0;
uniform float rings_of = 0.0;
uniform vec4 waves[8];
uniform int n_bowls = 0;
uniform vec4 bowls[6];
uniform int n_seams = 0;
uniform vec4 seams[16];
uniform vec4 seams2[16];
uniform int n_tiles = 0;
uniform vec4 tiles[32];
// (a flag's middle, how far it is to its own edge, its number)
vec4 cell(vec2 f) {
	float r = length(f);
	if (r < 0.85) return vec4(0.0, 0.0, 0.85 - r, 3.0);
	float r0 = 0.85, w = 0.7, n = 8.0, off = 0.0, k = -2.0;
	if (r >= 2.3) { k = min(6.0, floor((r - 2.3) / 0.9)); r0 = 2.3 + k * 0.9; w = k > 5.5 ? 0.42 : 0.9; n = 16.0 + 5.0 * k; off = OFFS[int(k)]; }
	else if (r >= 1.55) { r0 = 1.55; w = 0.75; n = 12.0; k = -1.0; }
	float p = (atan(f.y, f.x) / 6.2831853 + 1.0) * n + off, c = floor(p), fa = p - c, a = (c + 0.5 - off) / n * 6.2831853, wide = 6.2831853 * r / n;
	return vec4(vec2(cos(a), sin(a)) * (r0 + w * 0.5), min(min(r - r0, r0 + w - r), min(fa, 1.0 - fa) * wide), mod(c, n) + 64.0 * (k + 3.0));
}
// (how high a place of a flag stands, dots; how it is tipped; whether a crack runs there)
vec4 lift(vec2 f, vec4 c) {
	float z = 0.0, crack = 0.0, h0 = h(vec2(c.w, 3.0));
	vec2 tip = vec2(0.0);
	if (length(f) > 8.02) return vec4(0.0);
	for (int i = 0; i < n_waves; i++) {
		vec2 e = c.xy - waves[i].xy;
		float d = length(e), u = (waves[i].z - d + 0.55) / 1.25;
		if (u > 0.0 && u < 1.0) { float up = (4.5 + 5.0 * h0) * waves[i].w * sin(3.14159 * u); z += up; tip += e / max(d, 0.2) * up * (u - 0.5) * 2.2; }
	}
	for (int i = 0; i < n_bowls; i++) {
		vec2 e = c.xy - bowls[i].xy;
		float d = length(e), m = d / bowls[i].z, k = bowls[i].w;
		if (m >= 1.0) continue;
		vec2 out_ = d < 0.1 ? vec2(0.0) : e / d;
		float edge = 1.0 - 0.6 * smoothstep(0.8, 1.0, m);
		z += k * (-7.5 * (1.0 - m) + 5.5 * m * (0.5 + h0)) * edge;
		tip += k * edge * (out_ * (12.0 + 8.0 * h0) + vec2(out_.y, -out_.x) * 9.0 * (h(vec2(c.w, 9.0)) - 0.5));
		if (m < 0.62) {
			// (broken across, twice: its pieces lie at heights of their own)
			vec2 e2 = f - c.xy;
			float a = 6.28 * h0, wob = 0.05 * (n2(f * 9.0 + c.w) - 0.5) * 2.0;
			float l1 = dot(e2, vec2(cos(a), sin(a))) + wob, l2 = dot(e2, vec2(cos(a + 1.3), sin(a + 1.3))) - 0.1 + wob;
			float part = (l1 > 0.0 ? 1.0 : 0.0) + (l2 > 0.0 && l1 > 0.0 ? 2.0 : 0.0);
			z += k * 5.0 * (h(vec2(c.w, 20.0 + part)) - 0.5);
			tip += k * 9.0 * (vec2(h(vec2(c.w, 30.0 + part)), h(vec2(c.w, 40.0 + part))) - 0.5);
			if (min(abs(l1), l1 > 0.0 ? abs(l2) : 9.0) < 0.028) crack = 1.0;
		}
	}
	if (awake > 0.5) {
		vec4 m = woken(c.w);
		int how = int(m.w * 16.0 + 0.5);
		if (m.x > 0.01 && how != 8) {
			// (each by itself, uneven: a hand's breadth out of its bed and trembling; under the hammer it sags instead)
			float a = m.x * m.x * (3.0 - 2.0 * m.x), burn = smoothstep(0.70, 0.82, m.y), h1 = h(vec2(c.w, 71.0)), h2_ = h(vec2(c.w, 73.0));
			float shake = sin(t * (34.0 + 22.0 * h0) + h1 * 40.0) * (0.5 + 1.3 * m.y);
			float much = how == 1 || how == 9 ? 1.0 : how == 2 ? -0.75 : 0.34;
			z += a * (much * (2.5 + 7.5 * h0 * h0 + 2.0 * burn) + (how == 5 ? 0.0 : shake * (much > 0.9 ? 1.0 : 0.5)));
			tip += a * abs(much) * 19.0 * (vec2(h1, h2_) - 0.5) * (0.7 + 0.5 * m.y);
		}
	}
	// (never so steep that it would stand on edge)
	tip *= min(1.0, 19.0 / max(length(tip), 0.01));
	return vec4(z + dot(f - c.xy, tip), tip, crack);
}
// (the light in the joints: how much, and of which word)
vec2 shine(vec2 f) {
	float k = 0.0, of = 0.0;
	for (int i = 0; i < n_waves; i++) { float d = length(f - waves[i].xy), g = waves[i].z - d; if (g > -0.3 && g < 1.8) { float v = waves[i].w * (1.0 - g / 1.8) * (awake > 0.5 ? 0.40 : 1.15); if (v > k) { k = v; of = rings_of; } } }
	for (int i = 0; i < n_bowls; i++) { float d = length(f - bowls[i].xy) / bowls[i].z; float v = bowls[i].w * (1.25 - d); if (d < 1.1 && v > k) { k = v; of = 0.0; } }
	for (int i = 0; i < n_seams; i++) {
		vec2 a = seams[i].xy, b = seams[i].zw - a;
		float d = length(f - a - b * clamp(dot(f - a, b) / max(dot(b, b), 0.001), 0.0, 1.0)) / seams2[i].x;
		if (d < 1.0) { float v = seams2[i].y * min(1.0, (1.0 - d) * 3.0 + 0.35); if (v > k) { k = v; of = seams2[i].z; } }
	}
	return vec2(k, of);
}
vec3 glow_of(float of, float k) {
	vec3 a = of < 0.5 ? vec3(0.62, 0.10, 0.32) : of < 1.5 ? vec3(0.70, 0.16, 0.10) : of < 2.5 ? vec3(0.20, 0.42, 0.72) : of < 3.5 ? vec3(0.42, 0.32, 0.82) : vec3(0.30, 0.46, 0.12);
	vec3 b = of < 0.5 ? vec3(1.0, 0.40, 0.56) : of < 1.5 ? vec3(1.0, 0.52, 0.14) : of < 2.5 ? vec3(0.50, 0.78, 0.98) : of < 3.5 ? vec3(0.86, 0.80, 1.0) : vec3(0.68, 0.84, 0.26);
	vec3 c = of < 0.5 ? vec3(1.0, 0.76, 0.34) : of < 1.5 ? vec3(1.0, 0.86, 0.46) : of < 2.5 ? vec3(0.92, 0.98, 1.0) : of < 3.5 ? vec3(1.0, 0.94, 0.42) : vec3(0.94, 0.98, 0.62);
	return k < 0.45 ? a : k < 0.8 ? b : c;
}
// HIS SIGNS, as his warnings are to be (HELPERS 44): nothing drawn round a place. WHOLE STONES wake where a blow will fall, one after another from him outward: `stones`, a dot a stone (its number:
// `cell`'s fourth): how awake it is, how near the blow, whose word, and what that word does to it (ws_anew_floor.gd HOW). The edge is the stones' own; pink in the joints, gold in the last quarter.
uniform float flat_ = 0.0;
uniform int n_shades = 0;
uniform vec4 shades[12];
uniform vec4 snow = vec4(1.0, 0.0, 0.0, 1.0);
uniform vec3 snow_k = vec3(0.0);
vec3 written(vec3 c, vec2 f, vec2 s, vec4 here, float gap) {
	vec4 m = awake > 0.5 ? woken(here.w) : vec4(0.0);
	int how = int(m.w * 16.0 + 0.5);
	if (flat_ > 0.5) { bool on = m.x > 0.3 && how != 8; if (snow_k.y > 0.0 && dot(f, snow.zw) < snow_k.x) on = true; return on ? vec3(1.0, 0.0, 1.0) : vec3(0.0); }
	if (snow_k.y > 0.0 && dot(f, snow.xy) > snow_k.z) {
		float e = dot(f, snow.zw) - snow_k.x;
		if (e < 0.0) c = mix(c, vec3(1.0, 0.31, 0.54), 0.44 * snow_k.y * (0.80 + 0.20 * sin(t * 12.0)));
		else if (e < 0.10) c = mix(c, vec3(1.0, 0.69, 0.44), 0.95 * snow_k.y);
	}
	float a = m.x, k = m.y, of = floor(m.z * 16.0 + 0.5), own = h(vec2(here.w, 57.0)), z = max(here.z, 0.0);
	float burn = smoothstep(0.73, 0.80, k);
	vec3 hot = mix(vec3(1.0, 0.31, 0.54), vec3(1.0, 0.76, 0.30), burn), white = mix(vec3(1.0, 0.66, 0.78), vec3(1.0, 0.96, 0.74), burn);
	float g = n2(s / vec2(9.0, 5.0) + own * 17.0) * 0.6 + n2(s / vec2(3.0, 2.0)) * 0.4;
	float run = n2(s / vec2(13.0, 7.0) + vec2(t * 1.4, -t * 0.8)) * 0.6 + n2(s / vec2(5.0, 3.0) + vec2(-t * 2.1, t)) * 0.4;
	if (a > 0.01) {
		if (how == 8) { c = c * (1.0 + 0.16 * a) + vec3(0.07, 0.045, 0.01) * a; if (gap > 0.5) c = mix(c, vec3(1.0, 0.76, 0.34), 0.55 * a); }
		else if (how == 5) {
			// (rime creeps out of the joints over the stone; its torn hem is his pink)
			float v = n2(f * 1.5 + 3.0) * 0.50 + n2(f * 5.0) * 0.24 + 0.16 * g + 0.55 * z + 0.10 * own, far = a * (0.34 + 0.60 * k), edge = n2(f * 2.3 + own * 4.0);
			c = mix(c, c * 0.62 + vec3(0.02, 0.06, 0.13), 0.85 * a);
			if (v < far - 0.03) c = floor((0.42 + 0.44 * g + 0.55 * clamp(far - v, 0.0, 0.6)) * 5.0 + 0.3) / 5.0 * vec3(0.76, 0.92, 1.0) + vec3(0.02, 0.03, 0.05);
			else if (v < far + 0.012) c = mix(c, hot, a * (0.35 + 0.45 * k));
			if (z < 0.022 + 0.05 * a * smoothstep(0.35, 0.7, edge)) c = mix(c, edge > 0.46 ? vec3(0.93, 0.99, 1.0) : vec3(0.40, 0.60, 0.84), a);
			c = mix(c, hot, burn * 0.34 * step(0.60, run));
		}
		else if (how == 3) {
			// (the stone reddens from its middle, like iron in a fire)
			float in_ = z * 2.2 + 0.35 * (g - 0.5) - (1.0 - a * (0.25 + 0.9 * k));
			c = mix(c, c * 0.62, a);
			if (in_ > 0.0) c = mix(c, in_ < 0.14 ? vec3(0.46, 0.07, 0.10) : in_ < 0.34 ? vec3(0.78, 0.17, 0.12) : vec3(1.0, 0.45, 0.16), 0.86);
			c = mix(c, vec3(1.0, 0.80, 0.36), burn * 0.6 * step(0.5, run));
			if (z < 0.045 + 0.035 * a) c = mix(c, hot, a);
		}
		else if (how == 6) {
			// (the light jumps from joint to joint, oftener and thicker)
			float tick = floor(t * 16.0);
			float on = step(h(vec2(here.w, tick)), 0.30 + 0.62 * k);
			c = mix(c, c * 0.60 + vec3(0.05, 0.03, 0.15), 0.85 * a);
			if (z < 0.05 + a * (0.02 + 0.07 * k) * (0.4 + on)) c = mix(c, on > 0.5 ? mix(vec3(0.93, 0.90, 1.0), white, 0.35 + 0.65 * burn) : mix(vec3(0.52, 0.40, 0.92), hot, 0.45), a);
			else if (on > 0.5) c = mix(c, vec3(0.62, 0.54, 0.98), a * (0.12 + 0.20 * k));
			c = mix(c, hot, burn * 0.34 * step(0.5, run));
		}
		else if (how == 7 || how == 9) {
			// (it wells out of the joints: a wet edge that creeps, threads of it over the stone)
			float loud = smoothstep(0.44, 0.64, k);
			if (how == 7) a *= 0.42 + 0.58 * loud;
			float vein = abs(n2(f * 3.1 + own * 3.0) - 0.5) * 2.0;
			float far = a * (0.03 + 0.24 * k) * (0.3 + 1.4 * g);
			c = mix(c, how == 9 ? c * 0.58 + vec3(0.16, 0.02, 0.09) : c * 0.66 + vec3(0.03, 0.06, 0.0), 0.8 * a);
			far *= 0.45 + 1.1 * smoothstep(0.3, 0.7, n2(f * 1.3 + 9.0));
			bool wet = z < far || vein < a * (0.02 + 0.16 * k) * smoothstep(0.42, 0.62, k);
			bool hem = z < far + 0.035 || vein < a * (0.06 + 0.16 * k) * smoothstep(0.42, 0.62, k);
			// (quiet while nothing falls yet: a thorn that lies and waits)
			if (wet) c = mix(c, z < far * 0.5 || g > 0.6 ? vec3(0.66, 0.86, 0.22) : vec3(0.34, 0.54, 0.12), 0.45 + 0.55 * loud);
			else if (hem) c = mix(c, hot, a * (0.15 + 0.35 * loud + 0.5 * k * loud));
			if (gap > 0.5) c = mix(c, mix(vec3(0.86, 0.98, 0.44), white, burn), a * (0.22 + 0.78 * loud));
			c = mix(c, hot, burn * 0.34 * step(0.52, run));
		}
		else if (how == 4) {
			// (embers in the joints; the stone chars beside them)
			float near = 1.0 - smoothstep(0.0, 0.10 + 0.22 * k, z + 0.10 * (g - 0.5));
			c = mix(c, c * 0.60 + vec3(0.06, 0.01, 0.01), 0.8 * a);
			// (and in the cracks of the stone itself)
			float vein = abs(n2(f * 2.7 + own * 9.0) - 0.5);
			near = max(near, 1.0 - smoothstep(0.02, 0.05 + 0.09 * k, vein));
			c = mix(c, vec3(0.92, 0.27, 0.07), floor(near * a * (0.35 + 0.65 * run) * 4.0 + 0.3) / 4.0);
			if (z < 0.03 + a * 0.06 * smoothstep(0.25, 0.65, n2(f * 1.9 + own * 3.0))) c = mix(c, run > 0.55 - 0.25 * k ? mix(vec3(1.0, 0.62, 0.20), white, burn) : hot, a);
			c = mix(c, mix(vec3(1.0, 0.42, 0.12), hot, burn), burn * 0.42 * step(0.48, run));
		}
		else {
			// (the ground shakes: the stone stands up out of its bed, the heat of the blow in the gap under it)
			// (no joint as bright as the next, and none along its whole length)
			float fit = smoothstep(0.34, 0.60, n2(f * 1.7 + vec2(own * 5.0, t * 0.5)) * 0.72 + 0.28 * g + 0.12 * k);
			if (how == 2) fit = max(fit, 0.55);
			c = mix(c, c * (how == 2 ? 0.52 : 0.72) + vec3(0.34, 0.02, 0.14) * (0.12 + 1.1 * own * own), 0.85 * a);
			c = mix(c, hot * 0.66, a * fit * 0.75 * (1.0 - smoothstep(0.03, 0.10 + 0.20 * k * own, z)));
			if (z < 0.04 + a * (0.012 + 0.045 * k * fit)) c = mix(c, fit > 0.75 ? (z < 0.055 ? white : hot) : hot * (0.30 + 0.62 * fit), a);
			c = mix(c, hot, burn * (0.20 + 0.34 * own) * step(0.46, run));
		}
	}
	// THE SHADE of what is coming down, darker the nearer it is; its edge torn
	for (int i = 0; i < n_shades; i++) {
		vec2 e = f - shades[i].xy;
		float half_ = abs(shades[i].z), d = (shades[i].z < 0.0 ? max(abs(e.x) * 0.84, abs(e.y) * 1.16) : length(e)) - half_ + (n2(f * 7.0) - 0.5) * 0.20;
		if (d < -0.12) c *= 1.0 - 0.62 * shades[i].w; else if (d < 0.0) c *= 1.0 - 0.34 * shades[i].w;
	}
	return c;
}
"""
const FLOOR := COMMON + MOVES + """
uniform float rune = 0.2;
uniform vec2 pool;
// (the field of his seal whose word he writes, and his shade's: which of the five, how strongly)
uniform vec2 field = vec2(-1.0);
uniform vec2 field_k = vec2(0.0);
const vec3 WORDS5[5] = vec3[5](vec3(0.96, 0.24, 0.27), vec3(1.0, 0.49, 0.06), vec3(0.62, 0.84, 1.0), vec3(1.0, 0.89, 0.2), vec3(0.56, 0.78, 0.13));
void fragment() {
	ivec2 p = ivec2(floor(q));
	vec2 s = vec2(p) + at0;
	// WHAT OF THE FLOOR IS SEEN HERE as his blow goes through it: from the front, the first slab that stands so high
	float side = 0.0, moved = 0.0;
	vec4 here = vec4(0.0), up = vec4(0.0);
	bool signs_ = awake > 0.5 || snow_k.y > 0.0 || n_shades > 0;
	bool asked = n_waves + n_bowls + n_seams + n_tiles > 0 || signs_;
	if (asked) {
		vec2 f0 = vec2(s.x / 32.0 + (s.y - 384.0) / 16.0, (s.y - 384.0) / 16.0 - s.x / 32.0) * 0.5;
		bool near = false;
		if (length(f0) < 8.6) {
			for (int i = 0; i < n_waves; i++) { float d = length(f0 - waves[i].xy) - waves[i].z; if (d < 1.9 && d > -2.4) near = true; }
			for (int i = 0; i < n_bowls; i++) if (length(f0 - bowls[i].xy) < bowls[i].z + 1.3) near = true;
			here = cell(f0);
			// (a stone awake here, or just below on the picture, stands up before what is behind it)
			if (awake > 0.5) for (int i = 0; i < 3 && !near; i++) { float d = 7.0 * float(i); vec4 m = woken(cell(f0 + vec2(d, d) / 32.0).w); if (m.x > 0.01 && int(m.w * 16.0 + 0.5) != 8) near = true; }
			if (flat_ > 0.5) near = false;
		}
		if (near) {
			for (int i = 17; i > -13; i--) {
				float d = float(i);
				vec2 g = vec2(s.x / 32.0 + (s.y + d - 384.0) / 16.0, (s.y + d - 384.0) / 16.0 - s.x / 32.0) * 0.5;
				vec4 c = cell(g), l = lift(g, c);
				if (l.x < d - 0.5) continue;
				float under = l.x - d;
				float steep = max(0.0, -(l.y + l.z) / 32.0);
				side = under < 1.0 + steep ? 0.0 : under < 8.0 + steep ? 1.0 : 2.0;
				here = c; up = l; moved = max(abs(l.x), length(l.yz) * 0.4);
				p.y += i;
				s.y += d;
				break;
			}
		}
	}
	int n = int(texelFetch(TEXTURE, p, 0).r * 255.0 + 0.5) - 1;
	if (n < 0) discard;
	int stuff = n / 9;
	float tone = float(n - stuff * 9);
	int two = int(texelFetch(light, p, 0).r * 255.0 + 0.5);
	float low = float(two / 16) / 15.0;
	float high = float(two - (two / 16) * 16) / 15.0;
	vec2 f = vec2(s.x / 32.0 + (s.y - 384.0) / 16.0, (s.y - 384.0) / 16.0 - s.x / 32.0) * 0.5;
	float r = length(f);
	bool top = two == 11;
	bool upper = r < 9.7;
	// (the day where it falls: a torn round of it, two tones; cut off, the whole floor a tone lower at its edge alone: a fight must be read on it)
	float d = length(f - pool) + (n2(f * 3.0) - 0.5) * 0.35;
	if (upper && day > 0.02) tone += d < 1.15 * day ? 2.0 : d < 1.6 * day ? 1.0 : 0.0;
	if (!top) tone = mix(tone * 0.8 + 0.3, tone, day);
	if (moved > 0.6 && side < 0.5) {
		// (tipped to the light or from it; the edge that stands free is lit)
		tone += clamp(up.y * 0.10 - up.z * 0.03, -1.6, 1.6);
		if (here.z < 0.075 && stuff == JOINT) { stuff = FLAG; tone = 5.0 + 0.1 * up.y; }
		if (up.w > 0.5) { stuff = JOINT; tone = 0.0; }
	}
	if (side > 0.5) { stuff = FLAG; tone = side < 1.5 ? 1.2 + 0.8 * h(vec2(here.w, floor(s.x / 9.0))) : 0.0; }
	vec3 c = ink(stuff, tone);
	if (side > 0.5 && side < 1.5) c *= 0.62;
	if (upper && d < 1.6 * day) c *= vec3(0.93, 1.0, 1.05);
	// THE GLOW UNDER THE GRATINGS breathes; the flame blows it up; it reddens the stones beside it
	if (stuff == EMBER) c = ink(EMBER, tone + 0.5 * sin(t * 1.1 + f.x * 0.9 + f.y * 0.6) + flame * (2.6 + 1.6 * n2(f * 2.0 + vec2(t * 2.0, -t))));
	else if (upper) {
		float near = clamp(1.0 - abs(r - 8.8) / mix(1.0, 2.1, flame), 0.0, 1.0) * mix(0.34, 0.8, flame);
		near = floor(near * 5.0 + n2(f * 4.0) * 0.5) / 5.0;
		c = mix(c, ink(EMBER, tone * 0.75 + 0.6), near * 0.75);
	}
	else {
		float z = (length(vec2(s.x / 45.25, 0.0)) < 5.8 ? (384.0 + 16.0 * sqrt(max(0.0, 2.0 * 5.8 * 5.8 - s.x * s.x / 1024.0)) - s.y) / 39.2 : (560.0 - s.y) / 39.2);
		float hot = clamp((-2.2 - z) / 9.0, 0.0, 1.0) * (0.55 + 0.4 * flame) + flame * 0.5;
		hot = floor(hot * (0.25 + 0.75 * low) * 6.0 + 0.35) / 6.0;
		c = mix(c, ink(EMBER, tone * 0.7 + hot * 3.4), min(0.85, hot * 1.1));
	}
	if (asked && r < 8.02) {
		// (ONE FLAG by itself: grey ash on it, rime, or the word that is coming down on it)
		for (int i = 0; i < n_tiles; i++) if (side < 0.5 && length(here.xy - tiles[i].xy) < 0.12) {
			float of = tiles[i].w, k = tiles[i].z;
			float g = n2(s / vec2(7.0, 4.0)) * 0.6 + n2(s / vec2(3.0, 2.0)) * 0.4;
			if (of > 9.5) { if (here.z > 0.03 + 0.12 * g && g < k * 1.6) c = mix(c, of > 10.5 ? ink(RIME, tone * 0.5 + 2.6 + 2.0 * g) : vec3(0.30, 0.29, 0.31) + 0.30 * floor(g * 5.0 + 0.4) / 5.0, 0.86); }
			else if (here.z < 0.10) c = glow_of(of, k * (1.15 - here.z * 4.0));
		}
		vec2 lit = shine(f);
		float gap = here.z < 0.045 || stuff == JOINT || up.w > 0.5 ? 1.0 : 0.0;
		if (side > 1.5) c = lit.x > 0.12 ? glow_of(lit.y, lit.x * 1.1) * 0.85 : vec3(0.05, 0.03, 0.08);
		else if (lit.x > 0.08 && side < 0.5) {
			if (gap > 0.5) c = lit.x > 0.22 ? glow_of(lit.y, lit.x) : mix(c, glow_of(lit.y, 0.0), 0.7);
			else { float by = floor(clamp(1.0 - here.z / 0.2, 0.0, 1.0) * lit.x * 3.0 + 0.35) / 3.0; c = mix(c, c * 0.8 + glow_of(lit.y, 0.5) * 0.38, by); }
		}
		if (signs_ && side < 0.5) c = written(c, f, s, here, gap);
	}
	// THE IRON IN THE FLOOR: quiet; as he fights, his pink in it, never as bright as a warning
	if (stuff == RUNE) c = mix(c, r < 0.9 ? vec3(0.86, 0.26, 0.50) : vec3(0.70, 0.15, 0.40), rune * (0.86 + 0.14 * sin(t * 2.1 + r * 2.0)));
	if (r < 2.08 && stuff == SEAL) {
		float which = floor(mod((atan(f.y, f.x) / 6.2831853 + 1.05) * 5.0 + 0.5, 5.0));
		for (int i = 0; i < 2; i++) if (abs(which - field[i]) < 0.5) c = mix(c, WORDS5[int(which)] * (0.5 + 0.09 * tone), 0.62 * field_k[i] * (0.9 + 0.1 * sin(t * 13.0 + r * 4.0)));
	}
	if (stuff == JOINT && poison > 0.0 && top) {
		float in_ = 8.2 - poison * 4.6 * (0.6 + 0.6 * n2(f * 1.7));
		if (r > in_ && poison_goes < 0.1 + 0.85 * n2(f * 5.0)) c = tone > 4.0 ? vec3(0.27, 0.47, 0.24) : vec3(0.18, 0.36, 0.20);
	}
	if (stuff == PJOINT && poison > 0.0 && poison_goes < 0.1 + 0.85 * n2(s * 0.09)) c = mix(vec3(0.13, 0.32, 0.20), vec3(0.45, 0.72, 0.25), tone / 6.0);
	if (frost > 0.0 && stuff != EMBER && upper) {
		float edge = r + (n2(f * 2.4) - 0.5) * 1.5 + (n2(f * 7.0) - 0.5) * 0.5;
		if (edge > 9.4 - 1.9 * frost + 2.6 * frost_goes) c = ink(RIME, tone * 0.62 + 0.9 + (stuff == JOINT ? -0.8 : 0.0));
	}
	if (bolt < 3.0) {
		float since = bolt - 0.38;
		float k = since < 0.0 ? 0.0 : floor(exp(-since * 9.0) * bolt_k * 4.0 + 0.4) / 4.0;
		c = mix(c, ink(stuff, tone + (top ? 0.8 : 2.4) * high + 0.3) * vec3(0.96, 0.98, 1.1), k);
	}
	if (lit_k > 0.01) {
		float k = floor(lit_k * clamp(1.15 - length((s - lit_at - vec2(0.0, 90.0)) / vec2(620.0, 330.0)), 0.0, 1.0) * 5.0 + 0.4) / 5.0;
		c = mix(c, ink(stuff, tone + 1.2 + (top ? 0.6 : 2.4) * high) * vec3(0.98, 0.98, 1.12), 0.8 * k);
	}
	if (flat_ > 0.5 && r < 8.02) c = written(vec3(0.0), f, s, here, 0.0);
	COLOR = vec4(c, 1.0);
}
"""
## A thing that hangs: each of its rows moved over by so many whole dots, more the lower it is.
const HANG := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 of;
uniform float swing = 0.0;
uniform float day = 1.0;
uniform float hot = 0.0;
uniform float ice = 0.0;
varying vec2 q;
void vertex() { q = VERTEX; }
void fragment() {
	float k = q.y / of.w;
	vec2 p = floor(q - vec2(round(swing * (0.25 + 0.75 * k) * k), 0.0));
	if (p.x < 0.0 || p.x >= of.z || p.y < 0.0 || p.y >= of.w) discard;
	int n = int(texelFetch(TEXTURE, ivec2(of.xy + p), 0).r * 255.0 + 0.5) - 1;
	if (n < 0) discard;
	int stuff = n / 9;
	float tone = float(n - stuff * 9);
	tone = mix(tone * 0.8 + 0.9, tone + 0.6, day);
	vec3 c = texelFetch(tones, ivec2(1 + stuff * 9 + int(tone + 0.5), 0), 0).rgb;
	float r = floor(clamp(hot * (0.3 + 0.7 * k), 0.0, 1.0) * 5.0 + 0.3) / 5.0;
	c = mix(c, texelFetch(tones, ivec2(1 + EMBER * 9 + int(clamp(tone * 0.7 + r * 2.6, 0.0, 8.0) + 0.5), 0), 0).rgb, r * 0.7);
	if (tone > 4.5 - ice * 1.5 && ice > 0.5) c = mix(c, vec3(0.78, 0.89, 0.93), 0.7);
	COLOR = vec4(c, 1.0);
}
"""


## The pictures of its file it is made of (portal_ahead.gd reads them while he is still in town).
const PICS := ["wall", "wall_light", "rime", "floor", "floor_light", "hang"]


static func made(_where: String, _name: String) -> bool:
	return FileAccess.file_exists(HERE + "shared.solid")


func _of(code: String, rows: Dictionary) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	var c := code
	# (a stuff's own number, by its name: PJOINT before JOINT)
	for k in ["EMBER", "RUNE", "SEAL", "PJOINT", "RIME"]:
		c = c.replace(k, str((int(rows[k.to_lower()]) - 1) / 9))
	c = c.replace("FLAG", str((int(rows["floor"]) - 1) / 9))
	c = c.replace("JOINT", str((int(rows["fjoint" if code == FLOOR else "joint"]) - 1) / 9))
	m.shader.code = c
	m.set_shader_parameter("tones", _tones)
	return m


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	load("res://scripts/act3/ws_anew_floor.gd").hall = self
	var sh: Array = await Ahead.ready("head " + HERE + "shared.solid", _open.bind(HERE + "shared.solid"))
	var M: Dictionary = sh[0]["sky_more"]
	_tones = _colours([sh[0]["night"]])
	_r = float(M["r"])
	_rh = float(M["rh"])
	var tex := {}
	for k in PICS:
		var i: Image = await _dots_in(HERE + "shared.solid", sh[1], sh[0][k]["at"])
		_size += i.get_width() * i.get_height() / 1048576.0
		tex[k] = ImageTexture.create_from_image(i)
		await Ahead.breath("the last hall's " + k)
	_wall_at = Vector2(M["wall"][0], M["wall"][1])
	_wall_size = Vector2(M["wall"][2], M["wall"][3])
	_wall_mat = _of(WALL, M["rows"])
	_floor_mat = _of(FLOOR, M["rows"])
	_wall_mat.set_shader_parameter("light", tex["wall_light"])
	_wall_mat.set_shader_parameter("rime", tex["rime"])
	_wall_mat.set_shader_parameter("at0", _wall_at)
	_wall_mat.set_shader_parameter("reach", _r)
	_wall_mat.set_shader_parameter("ring", _rh)
	_floor_mat.set_shader_parameter("light", tex["floor_light"])
	_floor_mat.set_shader_parameter("at0", Vector2(M["floor"][0], M["floor"][1]))
	_floor_mat.set_shader_parameter("pool", Vector2(3, 3))
	await Ahead.breath("the last hall's colours")
	# (each right under the look's lowest layer, over the one before it)
	var put := func(c: Node2D) -> void:
		place.add_child(c)
		place.move_child(c, back.get_index())
	put.call(_quad(tex["wall"], _wall_at, _wall_size, _wall_mat))
	_behind = Node2D.new()
	_behind.draw.connect(_draw_behind)
	# (what hangs: from each winch its thing; two chains as thick as a man on either side of the floor)
	var H: Dictionary = M["hang"]
	var parts: Array = []
	var i := 0
	for w in M["winches"]:
		var a: Vector2 = _on_wall(float(w["s"]), float(w["out"]) - 0.1, float(w["k"]) * _rh + 1.6)
		var of: Array = H["small"][[0, 1, 2, 0, 1][i]]
		var short: float = [90.0, 200.0, 40.0, 170.0, 250.0][i]
		parts.append([Rect2(of[0], short, of[1], 560.0 - short), a, 1.0])
		i += 1
	for x in [[-468.0, -330.0], [512.0, -300.0], [792.0, -360.0], [-836.0, -310.0]]:
		parts.append([Rect2(H["big"][0], 0, H["big"][1], float(H["h"])), Vector2(x[0], x[1]), 0.35])
	for q in parts:
		var r: Rect2 = q[0]
		var m := _of(HANG, M["rows"])
		m.set_shader_parameter("of", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
		var s := _quad(tex["hang"], (q[1] as Vector2).round() - Vector2(roundf(r.size.x / 2.0), 0), r.size, m, 70.0)
		put.call(s)
		_hangs.append([m, float(q[2]), _rand(_hangs.size(), 3) * TAU, 0.75 + 0.5 * _rand(_hangs.size(), 4), r.size.y])
	put.call(_behind)
	put.call(_quad(tex["floor"], Vector2(M["floor"][0], M["floor"][1]), Vector2(M["floor"][2], M["floor"][3]), _floor_mat))
	_stirs = Node2D.new()
	_stirs.draw.connect(func() -> void:
		var F = load("res://scripts/act3/ws_anew_floor.gd")
		if Engine.get_process_frames() - F.asked < 9 and not F.awake.is_empty():
			F.stir(_stirs, _t))
	put.call(_stirs)
	_flat = Node2D.new()
	floor_layer.add_child(_flat)
	_air = Node2D.new()
	_air.z_index = 2
	_air.draw.connect(_draw_air)
	place.add_child(_air)


## (`more`: so many dots of room at either side)
func _quad(tex: Texture2D, at: Vector2, size: Vector2, mat: ShaderMaterial, more := 0.0) -> Polygon2D:
	var s := Polygon2D.new()
	s.polygon = PackedVector2Array([Vector2(-more, 0), Vector2(size.x + more, 0), Vector2(size.x + more, size.y), Vector2(-more, size.y)])
	s.texture = tex
	s.material = mat
	s.position = at
	return s


## A place on the wall as the eye sees it: so far along it from its back, so far out of it, so high.
func _on_wall(s: float, out: float, z: float) -> Vector2:
	var a := s / _r - PI * 0.75
	var p := Vector2(cos(a), sin(a)) * (_r - out)
	return Vector2((p.x - p.y) * 32.0, 384.0 + (p.x + p.y) * 16.0 - z * ZPX)


## For his entrance, which lifts the floor's own stones (boss_cines/wsboss.gd): this hall as one picture in colours, where today's lies. Only read when it plays.
func small_pics() -> Array:
	var out := {}
	if load("res://scripts/boss_cines/wsboss.gd").WS_INTRO and FileAccess.file_exists(HERE + "whole.solid"):
		var i := Image.new()
		i.load_webp_from_buffer(FileAccess.get_file_as_bytes(HERE + "whole.solid"))
		out["0"] = {"sheet": ImageTexture.create_from_image(i), "rect": Rect2(Vector2.ZERO, i.get_size()), "anchor": Vector2.ZERO}
	return [null, out]


func held() -> String:
	return "%.1f MB held (six pictures, a byte a dot)" % _size


# --- the hall answers ---

## THE HALL ANSWERS A WORD: "flame", "frost", "lightning", "poison", "power"; how strongly, 0 to 1; `where`: the place on the floor it was spoken at or struck.
func answer(word: String, strength := 1.0, where := Vector2.INF) -> void:
	word = AS.get(word, word)
	if not WORDS.has(word):
		return
	var from := 0.0
	if where != Vector2.INF:
		var d := where - MID
		if d.length() > 0.5:
			from = clampf(wrapf(d.angle() + PI * 0.75, -PI, PI), -1.2, 1.2) * _r
	var up: float = WORDS[word][0]
	var k := _level(word)
	# (spoken again while it is still seen: it goes on from where it is)
	said[word] = [up * k, clampf(strength, 0.0, 1.0), from if k <= 0.02 else said[word][2]]
	if word == "power":
		_sway = maxf(_sway * exp(-_sway_t * 0.8), strength)
		_sway_t = 0.0


## How far a word is seen just now, 0 to 1.
func _level(word: String) -> float:
	if not said.has(word):
		return 0.0
	var W: Array = WORDS[word]
	var u: float = said[word][0]
	return (minf(1.0, u / maxf(0.01, W[0])) if u < float(W[0]) else 1.0 - clampf((u - W[0] - W[1]) / W[2], 0.0, 1.0)) * float(said[word][1])


## How far it is on its way out, 0 to 1.
func _goes(word: String) -> float:
	if not said.has(word):
		return 1.0
	var W: Array = WORDS[word]
	return clampf((float(said[word][0]) - W[0] - W[1]) / W[2], 0.0, 1.0)


## His moves, read as they strike.
## THE FIELD OF HIS SEAL whose word he is writing glows while he writes it; at a meld his word's and his shade's.
const FIELD := {"power": 0, "flame": 1, "fire": 1, "frost": 2, "lightning": 3, "poison": 4}
func _fields() -> void:
	var on := Vector2(-1, -1)
	var k := Vector2.ZERO
	if _boss != null and is_instance_valid(_boss) and _boss.h2 != null and _boss.h2.act != null:
		var id: String = str(_boss.h2.acts()[_boss.h2.act["i"]]["id"]).trim_prefix("wsboss:")
		var at := float(_boss.h2.act["t"])
		if FIELD.has(id):
			on.x = FIELD[id]
			k.x = smoothstep(0.1, 0.4, at) * (1.0 - smoothstep(1.0, 1.6, at))
		elif id == "meld":
			var L: Array = _boss.h2.D()["melds"].get(_boss.h2.meld_of(), {"words": []})["words"]
			if L.size() == 2:
				on = Vector2(FIELD[str(L[0])], FIELD[str(L[1])])
				k = Vector2(smoothstep(0.1, 0.4, at), smoothstep(0.4, 0.8, at)) * (1.0 - smoothstep(2.3, 2.9, at))
	_floor_mat.set_shader_parameter("field", on)
	_floor_mat.set_shader_parameter("field_k", k)


## THE FLAGS that move and the joints that shine, as his blows ask (act3/ws_anew_floor.gd), this picture.
var _asked := -1
func _moves() -> void:
	var F = load("res://scripts/act3/ws_anew_floor.gd")
	if _asked == F.asked and Engine.get_process_frames() - F.asked < 9:
		return
	_asked = F.asked
	var old: bool = Engine.get_process_frames() - F.asked >= 9
	for q in [["waves", 8], ["bowls", 6], ["seams", 16], ["seams2", 16], ["tiles", 32], ["shades", 12]]:
		var L: Array = [] if old else F.lists[q[0]].slice(0, q[1])
		if q[0] != "seams2":
			_floor_mat.set_shader_parameter("n_" + q[0], L.size())
		while L.size() < int(q[1]):
			L.append(Vector4.ZERO)
		_floor_mat.set_shader_parameter(q[0], PackedVector4Array(L))
	var up: bool = not old and F.wake()
	_floor_mat.set_shader_parameter("rings_of", F.rings_of)
	_floor_mat.set_shader_parameter("awake", 1.0 if up else 0.0)
	if up:
		_floor_mat.set_shader_parameter("stones", F.table())
	var W: Array = [] if old else F.snow
	_floor_mat.set_shader_parameter("snow_k", W[1] if not W.is_empty() else Vector3.ZERO)
	if not W.is_empty():
		_floor_mat.set_shader_parameter("snow", W[0])


func _listen() -> void:
	if _boss == null or not is_instance_valid(_boss):
		_boss = null
		for m in monsters.list if monsters != null else []:
			if is_instance_valid(m) and m.kind == "wsboss":
				_boss = m
	if _boss == null or _boss.h2 == null:
		return
	var act = _boss.h2.act
	if act == null:
		_act = null
		return
	if _act == null or not is_same(act, _act):
		_act = act
		_done = false
	var A: Dictionary = _boss.h2.acts()[act["i"]]
	if _done or float(act["t"]) < float(A["hit"]):
		return
	_done = true
	var id := str(A["id"])
	if id == "wsboss:meld":
		for w in _boss.h2.D()["melds"].get(_boss.h2.meld_of(), {"words": []})["words"]:
			answer(str(w), 1.0, _boss.world)
	elif SHAKES.has(id):
		answer("power", SHAKES[id], _boss.world)
	else:
		answer(id.trim_prefix("wsboss:"), 1.0, _boss.world)


func _process(dt: float) -> void:
	_t += dt
	if hero == null or not is_instance_valid(hero) or _wall_mat == null:
		return
	_listen()
	for w in said.keys():
		said[w][0] += dt
		if float(said[w][0]) > float(WORDS[w][0]) + float(WORDS[w][1]) + float(WORDS[w][2]):
			said.erase(w)
	# THE DAY: cut off as his fight begins, a lid drawn over the shaft's mouth; back as he is gone
	var fights: bool = _boss != null and not _boss.dead and _boss.state != "sleep" and _boss.cine == null and not _boss.waits or dark_now
	if fights and not _cut and main.sfx != null:
		main.sfx.play("slam", -5.0)
	_cut = fights
	day = move_toward(day, 0.0 if fights else 1.0, dt / (0.45 if fights else 1.6))
	rune = move_toward(rune, 0.44 if fights else 0.16, dt / 1.2)
	var flame := _level("flame")
	_fields()
	var F = load("res://scripts/act3/ws_anew_floor.gd")
	for m in [_wall_mat, _floor_mat]:
		m.set_shader_parameter("t", fposmod(_t, 600.0))
		m.set_shader_parameter("day", day)
		m.set_shader_parameter("flame", flame)
		# (what grows stays grown while it goes: it goes in rags)
		for w in ["frost", "poison"]:
			var g := _goes(w)
			m.set_shader_parameter(w, _level(w) if g <= 0.0 else (float(said[w][1]) if g < 1.0 else 0.0))
			m.set_shader_parameter(w + "_goes", g)
		m.set_shader_parameter("bolt", float(said["lightning"][0]) if said.has("lightning") else 9.0)
		m.set_shader_parameter("bolt_k", float(said["lightning"][1]) if said.has("lightning") else 0.0)
		m.set_shader_parameter("lit_k", F.lit[1] if Engine.get_process_frames() - int(F.lit[2]) < 2 else 0.0)
		m.set_shader_parameter("lit_at", F.lit[0])
	for q in [["flame", "from"], ["frost", "from_ice"], ["poison", "from_sick"]]:
		if said.has(q[0]):
			_wall_mat.set_shader_parameter(q[1], said[q[0]][2])
	_floor_mat.set_shader_parameter("rune", rune)
	_moves()
	_sway_t += dt
	for q in _hangs:
		var a: float = (2.0 + 30.0 * _sway * exp(-_sway_t * 0.75)) * float(q[1]) * float(q[4]) / 420.0
		q[0].set_shader_parameter("swing", a * sin(_t * 1.9 * float(q[3]) + float(q[2])))
		q[0].set_shader_parameter("day", day)
		q[0].set_shader_parameter("hot", flame)
		q[0].set_shader_parameter("ice", _level("frost"))
	_behind.queue_redraw()
	_stirs.queue_redraw()
	_air.queue_redraw()


## What moves between the wall and the floor: drops that fall for seconds, hail in the frost, soot and sparks in the fire, dust from the galleries, the bolt itself.
func _draw_behind() -> void:
	var mid := _mid()
	var top := mid.y - 330.0
	var cold := _level("frost")
	# SINGLE DROPS, each a long way; in the frost they are hail, and many
	for i in 7 + int(34.0 * cold):
		var hail := i >= 7
		var long := 3.4 + 1.6 * _rand(i, 1) if not hail else 0.9 + 0.5 * _rand(i, 1)
		var u := _t / long + _rand(i, 2)
		var k := floorf(u)
		var x := mid.x + (_rand(i * 31 + int(k), 4) - 0.5) * 1240.0
		var y := top + (u - k) * 1100.0 * (0.4 + 0.6 * (u - k))
		if y > mid.y + 330.0:
			continue
		if hail or cold > 0.3:
			_behind.draw_rect(Rect2(Vector2(x, y).round(), Vector2(3, 3) if i % 3 else Vector2(4, 5)), Color(0.83, 0.93, 0.98, 0.95))
		else:
			# (it flashes where it goes through the light)
			var lit := absf(x - 0.0) < 240.0 and day > 0.5
			_behind.draw_rect(Rect2(Vector2(x, y).round(), Vector2(2, 9)), Color(0.80, 0.92, 0.95, 0.9 if lit else 0.5))
	var fire := _level("flame")
	if fire > 0.02:
		for i in 46:
			var u := fposmod(_t * (0.28 + 0.25 * _rand(i, 5)) + _rand(i, 6), 1.0)
			var x := mid.x + (_rand(i, 7) - 0.5) * 1300.0 + 22.0 * sin(_t * 1.3 + i)
			var y := mid.y + 330.0 - u * 700.0
			var a := fire * minf(1.0, (1.0 - u) * 2.0)
			if i % 3 == 0:
				# (soot: torn rags of it, thinner as it goes up)
				var w := 10.0 + 22.0 * _rand(i, 8) * (0.5 + u)
				for j in 4:
					var o := Vector2((_rand(i, 10 + j) - 0.5) * w * 1.6, (_rand(i, 20 + j) - 0.5) * w * 1.3)
					_behind.draw_rect(Rect2((Vector2(x, y) + o).snapped(Vector2(2, 2)), Vector2(w * (0.3 + 0.4 * _rand(i, 30 + j)), w * 0.3).snapped(Vector2(2, 2))), Color(0.12, 0.09, 0.14, 0.42 * a))
			else:
				_behind.draw_rect(Rect2(Vector2(x, y).round(), Vector2(2, 2 if i % 2 else 4)), Color(Color("#ff9a48") if i % 5 else Color("#ffe0a0"), a))
	# DUST off every gallery, as the hall shakes
	if said.has("power"):
		var u0: float = said["power"][0]
		var k0: float = said["power"][1]
		for i in 90:
			var u := (u0 - 0.5 * _rand(i, 41)) / (1.0 + 0.9 * _rand(i, 42))
			if u <= 0.0 or u >= 1.0 or _rand(i, 47) > 0.3 + k0:
				continue
			var from := _on_wall((_rand(i, 43) - 0.5) * 46.0, 1.1, -_rh * (1 + i % 7) - 0.3)
			if absf(from.x - mid.x) > 680.0:
				continue
			# (a stream of it, thin where it leaves the lip, torn and broad below; stones in it, quicker)
			for j in 14:
				var e := _rand(i * 14 + j, 44)
				var v := u * (0.35 + 0.65 * e)
				var p := from + Vector2((_rand(i * 14 + j, 45) - 0.5) * (8.0 + 40.0 * v * v), 250.0 * v * v + 24.0 * v)
				var a := (1.0 - v) * (1.0 - 0.5 * u)
				if j % 7 == 0:
					_behind.draw_rect(Rect2((p + Vector2(0, 90.0 * v)).snapped(Vector2(2, 2)), Vector2(4, 4)), Color(0.36, 0.42, 0.46, minf(1.0, a * 2.0)))
				else:
					var w := 2.0 + 2.0 * floorf(4.0 * _rand(i * 14 + j, 46) * v + 0.5)
					_behind.draw_rect(Rect2(p.snapped(Vector2(2, 2)), Vector2(w, 6.0 + 14.0 * (1.0 - e)).snapped(Vector2(2, 2))), Color(0.60, 0.66, 0.67, 0.5 * a))
	if said.has("lightning"):
		var u: float = said["lightning"][0]
		for b in 2:
			var s := u - 0.05 - 0.3 * b
			if s < 0.0 or s > 0.3:
				continue
			_bolt([-1.0, 1.0][b] * (455.0 + 90.0 * _rand(b, int(said["lightning"][2] * 7.0))), top - 40.0, top + minf(1.0, s / 0.11) * 760.0, 1.0 - clampf((s - 0.14) / 0.16, 0.0, 1.0), b)


## One bolt down the shaft: broken, thick where it began, a few branches.
func _bolt(x: float, y0: float, y1: float, a: float, seed: int) -> void:
	var p := Vector2(x, y0)
	var n := 0
	while p.y < y1:
		var q := p + Vector2((_rand(n, seed + 51) - 0.5) * 62.0 + (x - p.x) * 0.25, 18.0 + 26.0 * _rand(n, seed + 52))
		_behind.draw_line(p, q, Color(0.50, 0.45, 0.95, 0.5 * a), 10.0)
		_behind.draw_line(p, q, Color(0.76, 0.80, 1.0, a), 5.0)
		_behind.draw_line(p, q, Color(1, 1, 1, a), 2.0)
		if _rand(n, seed + 53) < 0.22:
			var o := p
			for j in 4:
				var e := o + Vector2((18.0 + 14.0 * _rand(j, n)) * (1.0 if n % 2 else -1.0), 8.0 + 16.0 * _rand(j, n + 7))
				_behind.draw_line(o, e, Color(0.80, 0.84, 1.0, a * (0.9 - 0.2 * j)), 3.0 - 0.5 * j)
				o = e
		p = q
		n += 1


## THE COLUMN OF DAY where he came down: narrow, in blades, dust in it; cut off it is drawn in from its sides to a thread. Won: the friend's cyan in it.
func _draw_air() -> void:
	var A: Dictionary = main.final_data.get("arrive", {}) if main != null else {}
	var foot := Iso.to_screen(float(A.get("x", 15.0)), float(A.get("y", 15.0)))
	var won: bool = main != null and main.arena != null and is_instance_valid(main.arena) and bool(main.arena.won)
	if day > 0.02:
		var top := _mid().y - 340.0
		var col := Color("#7fe8ff") if won else Color(0.80, 0.93, 0.95)
		var beat := 0.75 + 0.25 * sin(_t * 4.0) if won else 1.0
		var w := 46.0 * day
		for b in [[-1.0, -0.62, 0.13], [-0.5, 0.22, 0.24], [-0.28, 0.02, 0.12], [0.36, 0.7, 0.17], [0.82, 1.0, 0.1]]:
			var x0 := roundf(foot.x + float(b[0]) * w)
			var x1 := roundf(foot.x + float(b[1]) * w)
			var y := foot.y + 14.0 * sqrt(maxf(0.0, 1.0 - pow((float(b[0]) + float(b[1])) / 2.0, 2.0)))
			# (faint high up, so that who fights behind it is seen)
			for j in 3:
				var ya := lerpf(top, y, [0.0, 0.45, 0.8][j])
				_air.draw_rect(Rect2(x0, roundf(ya), x1 - x0, roundf(y - ya)), Color(col, float(b[2]) * [0.6, 0.35, 0.4][j] * beat * (1.4 if won else 1.0)))
		for i in 38:
			var u := fposmod(_t * (0.02 + 0.03 * _rand(i, 61)) + _rand(i, 62), 1.0)
			var p := Vector2(foot.x + (_rand(i, 63) - 0.5) * 2.0 * w + 6.0 * sin(_t * 0.5 + i), lerpf(top, foot.y, u) if not won else lerpf(foot.y, top, u))
			var glint := maxf(0.0, sin(_t * (0.6 + _rand(i, 64)) + i))
			_air.draw_rect(Rect2(p.round(), Vector2(2, 2) if i % 3 else Vector2(1, 1)), Color(col, (0.2 + 0.7 * glint) * day))
	# (a drop now and then falls on the floor itself: a crown of four dots)
	var k := int(_t / 2.7)
	var u := _t - k * 2.7
	var r := sqrt(_rand(k, 71)) * 7.0
	var a := _rand(k, 72) * TAU
	var at := Iso.to_screen(MID.x + cos(a) * r, MID.y + sin(a) * r)
	if u < 1.1:
		_air.draw_rect(Rect2((at - Vector2(0, (1.1 - u) * 560.0)).round(), Vector2(2, 9)), Color(0.80, 0.92, 0.95, 0.75))
	elif u < 1.4:
		var v := (u - 1.1) / 0.3
		for q in [Vector2(-1, -0.6), Vector2(1, -0.6), Vector2(-0.5, -1.2), Vector2(0.6, -1.1)]:
			_air.draw_rect(Rect2((at + q * 9.0 * v + Vector2(0, 8.0 * v * v)).round(), Vector2(2, 2)), Color(0.80, 0.92, 0.95, 0.8 * (1.0 - v)))
