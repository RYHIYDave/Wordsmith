## WHERE A BOSS WILL STRIKE, SAID BY THE ROOM ITSELF, behind ON, off; `--roomsigns=1` for a run. Never a shape drawn on the floor: the floor's own stones, joint for joint
## as they are laid (Paving below: each place's own rule), tremble, sink, tilt and split where the blow will land; turf tears up in clods; cloth ripples; dust hops out of
## the joints; the shade of the thing that comes lies down there. All of it runs from the boss toward where it lands, and is at its strongest the moment before.
##   A fight says what goes on, every frame it goes on (`stones`, `shade`, `shade_of`, `wind`); what is not said again settles by itself and is gone.
##   HOW THE STONES MOVE: the picture of the floor as it stands on the screen is copied once, and laid again stone by stone, each as high, as low or as tilted as it is just
##   then, with its side under it and the dark where it lay. So it is this floor, with its stains and its light, whatever the floor.
## A node of its own just under perils.gd, over the ground: what lies, stands and walks there is drawn over it. The copy is taken only while something goes on.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
static var ON := false

const BOX := 0
const DISC := 1
const FAN := 2
## What of the floor moves.
const LOOK := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D seen : hint_screen_texture, filter_nearest, repeat_disable;
uniform sampler2D laid : filter_nearest, repeat_enable; // (of each quarter of a tile: the stone it is of, its two corners; of turf: the clod's middle, its own number, how near its edge)
uniform vec4 laid_at = vec4(0.0, 0.0, 1.0, 1.0);
uniform bool turf = false;  // (what is laid is lumps with no straight joints: clods of turf, cobbles)
uniform bool grass = false; // (clods: earth under them, roots between them, grass on them)
uniform float lump = 0.5;   // (how large one is, tiles)
uniform float dusk = 0.0;   // (how dark the floor lies there: the light in the joints is stronger and wider)
uniform int kind = 0;
uniform vec4 o = vec4(0.0, 0.0, 1.0, 0.0);  // (where from, and which way)
uniform vec4 s = vec4(0.0, 1.0, 1.0, 1.0);  // (box: from, to, half as wide there and there; disc: how wide; fan: from, to, half its angle)
uniform vec4 run = vec4(0.0, 0.0, 0.0, 1.0); // (whence it runs, from how far off to how far)
uniform float k = 0.0;      // (how far on the warning is)
uniform float left = 1.0;   // (settling: how much of it is left)
uniform float clock = 0.0;
uniform vec4 how = vec4(3.0, 4.0, 5.0, 0.05); // (sinks, hops, tilts: dots; how far the joints open: tiles)
uniform float beat = 9.0;
uniform float wave = 0.0;   // (one after another: how many times a second a tremor runs along it)
uniform float splits = 0.0;
uniform float warm = 0.0;   // (the enemy's light in the joints)
uniform vec4 bow = vec4(0.0); // (THE STONES MAKE WAY: half as wide as the way is, how far they have bowed along it, how far they lie flat again behind him, on)
uniform bool slab = false;  // (four flags go together)
uniform int hi = 15;        // (no stone of this one stands higher, or lies lower: nothing is looked for there)
uniform int lo = -9;
varying vec2 at;
void vertex() { at = VERTEX; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 world(vec2 p) { return vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5; }
float off(vec2 w) {
	vec2 d = w - o.xy;
	if (kind == 1) return length(d) - s.x;
	vec2 q = vec2(dot(d, o.zw), dot(d, vec2(-o.w, o.z)));
	if (kind == 2) {
		float r = length(d);
		return max(max(s.x - r, r - s.y), (abs(atan(q.y, q.x)) - s.z) * r);
	}
	float u = clamp((q.x - s.x) / max(0.01, s.y - s.x), 0.0, 1.0);
	return max(max(s.x - q.x, q.x - s.y), abs(q.y) - mix(s.z, s.w, u));
}
// How high the floor stands at a place now, dots; `gap`: 1 where it is a joint that has opened; `slope`: how the stone leans to the light.
float high(vec2 w, out float gap, out float slope, out float g) {
	vec2 at_ = (w - laid_at.xy) / laid_at.zw;
	gap = 0.0; slope = 0.0; g = 0.0;
	if (!grass && (at_.x < 0.0 || at_.y < 0.0 || at_.x >= 1.0 || at_.y >= 1.0)) return 0.0;
	vec4 c = texture(laid, at_);
	vec2 mid, size;
	float n, edge;
	if (turf) {
		// (a clod: its middle by how far it is from here)
		if (c.z < 0.0) return 0.0; // (no floor there)
		mid = w + c.xy; size = vec2(lump); n = c.z; edge = c.w;
	} else {
		if (c.z <= 0.0) return 0.0;
		vec2 a = c.xy + laid_at.xy, b = c.xy + c.zw + laid_at.xy;
		// (a slab longer than a tile breaks in two where it is moved)
		if (slab) {
			// (they go by the slab, four flags together, no two rows in line)
			float row = floor(w.y), in_ = 0.5 * mod(row, 2.0);
			a = vec2(floor(w.x - in_) + in_, row);
			b = a + 1.0;
		} else if (c.z > 1.01) { float half_ = c.z * 0.5; if (w.x < a.x + half_) b.x = a.x + half_; else a.x += half_; }
		mid = (a + b) * 0.5; size = b - a; n = h1(floor(a * 4.0 + 0.5));
		edge = min(min(w.x - a.x, b.x - w.x), min(w.y - a.y, b.y - w.y));
	}
	// (near its middle or not: a stone most of which is struck goes with the rest)
	// (its rim is as broken as the floor is laid: here a stone more, there none)
	if (off(mid) > (bow.w > 0.0 ? 0.9 + 0.45 * n : (0.36 + 0.5 * n * n) * min(size.x, size.y))) return 0.0;
	if (bow.w > 0.0) {
		// (one row after another they step back and bend, those beside the way; those in it lie still with their joints open; and fall flat when he is past)
		vec2 to = mid - o.xy;
		float along = dot(to, o.zw) + (n - 0.5) * 0.35, across = dot(to, vec2(-o.w, o.z)), aside = abs(across) - bow.x;
		float up_ = clamp((bow.y - along) / 1.1, 0.0, 1.0), back = clamp((bow.z - along) / 0.8, 0.0, 1.0);
		g = along < s.x - 0.35 || along > s.y + 0.35 ? 0.0 : up_ * (1.0 - back) * left;
		if (g <= 0.0) return 0.0;
		vec2 way = vec2(-o.w, o.z) * sign(across);
		if (aside > -0.15) {
			// (it steps back: its side on the way stands up, its far side goes down; the farther off, the less)
			float bend = g * (1.0 + 0.35 * sin(up_ * 3.14159)) * mix(1.0, 0.4, clamp(aside / 0.9, 0.0, 1.0));
			if (edge < 0.05 * bend * bend) { gap = 1.0; g *= 0.12; return LO_DOT; }
			slope = dot(way, vec2(-0.7, 0.5)) * 0.5 * bend;
			return bend * (2.0 + 1.5 * n) - dot(w - mid, way) * how.z * 2.0 * bend;
		}
		if (edge < how.w * g * (0.7 + 0.9 * h1(vec2(floor((w.x + w.y) * 5.0), n * 31.0)))) { gap = 1.0; return LO_DOT; }
		return -how.x * g * (0.5 + n) + how.y * g * pow(max(0.0, sin(clock * beat + n * 40.0)), 3.0);
	}
	// (or it spreads from a line to both sides)
	float u = run.z < -50.0 ? clamp(abs(dot(mid - run.xy, vec2(-o.w, o.z))) / run.w, 0.0, 1.0) : clamp((distance(mid, run.xy) - run.z) / max(0.05, run.w - run.z), 0.0, 1.0);
	g = clamp(k * 1.75 - u * 0.62 - n * 0.16, 0.0, 1.0) * left;
	if (g <= 0.0) return 0.0;
	if (splits > 0.0 && g > 0.34 + 0.4 * h1(vec2(n, 3.0)) * (2.0 - splits)) {
		// (it breaks across, not straight)
		bool lng = size.x > size.y * 1.1 || (size.x > size.y * 0.9 && n > 0.5);
		float along = lng ? w.y : w.x, across = lng ? w.x - mid.x : w.y - mid.y;
		float cut = (h1(vec2(floor(along * 9.0), n * 91.0)) - 0.5) * 0.13 + (n - 0.5) * 0.24 * (lng ? size.x : size.y) + (along - (lng ? mid.y : mid.x)) * (h1(vec2(n, 8.0)) - 0.5) * 0.9;
		edge = min(edge, abs(across - cut) * 0.8);
		float side = across > cut ? 1.0 : -1.0;
		n = fract(n * 7.3 + side * 0.31);
		mid += (lng ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * side * 0.25 * size;
	}
	float open = how.w * (1.0 + 0.45 * dusk) * g * (0.7 + 0.9 * h1(vec2(floor((w.x + w.y) * 5.0), n * 31.0)));
	if (open > 0.03 && edge < open) { gap = 1.0; return LO_DOT; }
	vec2 way = normalize(vec2(h1(vec2(n, 1.0)) - 0.5, h1(vec2(n, 2.0)) - 0.5) + 0.001);
	float lean = dot(w - mid, way) * how.z * 2.0 * g;
	float hop = pow(max(0.0, sin(clock * beat * (0.85 + 0.3 * n) + n * 40.0)), 3.0);
	if (wave > 0.0) { float x = fract(clock * wave - u * 1.15 + 0.06 * n); hop = x < 0.34 ? sin(x / 0.34 * 3.14159) : 0.0; lean *= 0.6 + 0.8 * hop; }
	slope = dot(way, vec2(-0.7, 0.5)) * how.z * g * 0.06;
	// (grass stands up along a clod's edge)
	float blades = grass && edge < open + 0.05 && h1(vec2(floor((w.x - w.y) * 17.0), n)) > 0.6 ? 1.0 + 2.0 * h1(vec2(floor((w.x - w.y) * 17.0), 3.0)) : 0.0;
	return blades - how.x * g * (0.7 + 0.5 * n) + hop * how.y * g * (0.5 + 0.8 * h1(vec2(n, 5.0))) + lean + (turf ? how.y * 0.7 * g * n : 0.0);
}
void fragment() {
	vec2 px = SCREEN_PIXEL_SIZE / max(vec2(0.001), vec2(abs(dFdx(at.x)), abs(dFdy(at.y))));
	vec2 dot_ = floor(at) + 0.5;
	float gap, slope, g, was = 0.0;
	COLOR = vec4(0.0);
	bool low = false;
	float warmest = 0.0;
	int j = hi + 1;
	if (bow.w > 0.0) {
		// (in the middle of the way nothing stands up)
		vec2 e0 = world(dot_) - o.xy, e1 = world(dot_ + vec2(0.0, float(hi))) - o.xy, across_ = vec2(-o.w, o.z);
		if (max(abs(dot(e0, across_)), abs(dot(e1, across_))) < bow.x - 0.9) j = min(j, 5);
	}
	for (int i = 0; i < 26 && j > lo; i++) {
		// (above the floor two dots at a time, and one back where something stands: half the looking, the same picture)
		int by = j > 2 ? 2 : 1;
		j -= by;
		vec2 q = dot_ + vec2(0.0, float(j));
		float h = high(world(q), gap, slope, g);
		if (by == 2 && gap < 0.5 && h >= float(j) - 0.5) {
			float gap2, slope2, g2, h2_ = high(world(q + vec2(0.0, 1.0)), gap2, slope2, g2);
			if (gap2 < 0.5 && h2_ >= float(j) + 0.5) { j += 1; q.y += 1.0; h = h2_; slope = slope2; g = g2; }
		}
		if (gap > 0.5) { if (j <= 0) { low = true; warmest = max(warmest, g); } if (j > lo) continue; }
		if (gap < 0.5 && h < float(j) - 0.5) continue;
		if (gap < 0.5 && g <= 0.0 && j == 0 && !low) discard;
		vec2 up = SCREEN_UV + (q - at) * px;
		// (its side is seen only where it ends before the eye; a stone that leans is all top)
		bool side = false;
		if (gap < 0.5 && h - float(j) >= 1.0) { float gf, sf, gg; float f = high(world(q + vec2(0.0, 1.0)), gf, sf, gg); side = gf > 0.5 || f < h - 2.5 || gg <= 0.0; }
		vec3 c = texture(seen, up).rgb;
		if (gap > 0.5 || low) {
			// (where it lay, and what is under it: dark, and in it the enemy's light as the blow comes near)
			float n = h1(floor(dot_ / 2.0));
			vec3 lit = mix(vec3(0.98, 0.26, 0.58), vec3(1.0, 0.82, 0.42), smoothstep(0.76, 0.96, k));
			c = c * vec3(0.33, 0.28, 0.36);
			if (grass) {
				// (damp earth, and the roots that still hold)
				vec2 e = world(dot_);
				c = vec3(0.105, 0.075, 0.085) * (0.8 + 0.5 * n);
				float r = min(abs(sin(e.x * 7.0 + 1.6 * sin(e.y * 5.0))), abs(sin(e.y * 6.0 + 1.4 * sin(e.x * 6.0 + 2.0))));
				if (r < 0.16) c = mix(vec3(0.42, 0.30, 0.23), vec3(0.27, 0.18, 0.15), n);
			}
			// (not in every joint: it wells up in patches, broken)
			vec2 wq = world(dot_) * 1.6;
			float well = h1(floor(wq)) * 0.6 + h1(floor(wq * 2.7) + 9.0) * 0.4;
			float hot = warm * (1.0 + 0.25 * dusk) * warmest * smoothstep(0.04, 0.6, k) * smoothstep(0.62 - 0.5 * k - 0.14 * dusk, 0.86 - 0.5 * k - 0.14 * dusk, well) * (grass ? 0.6 : 1.0);
			if (slab) hot *= smoothstep(0.24, 0.42, h1(floor(wq * 0.8) + 4.0)) * (g < 0.2 ? 0.0 : 1.0);
			c = mix(c, lit, hot * (n > 0.7 ? 1.0 : n > 0.3 ? 0.74 : 0.3));
		} else if (side) {
			// (its side: as thick as it stands out)
			float d = h - float(j);
			c = c * (d < 2.0 ? 1.18 : d < 5.0 ? 0.56 : 0.4);
			if (grass) c = d < 2.0 ? texture(seen, up).rgb * vec3(0.8, 0.86, 0.74) : mix(vec3(0.25, 0.17, 0.155), vec3(0.15, 0.105, 0.115), clamp(d / 9.0, 0.0, 1.0)) * (h1(floor(dot_ / 2.0)) > 0.8 ? 1.4 : 1.0);
			if (warm > 0.0 && d > 3.0 && !grass) c = mix(c, vec3(0.98, 0.3, 0.6), 0.3 * warm * g * smoothstep(0.3, 0.9, k));
		} else {
			if (grass) slope = slope * 0.45 - 0.05; // (turf takes the light less than stone does)
			c = clamp(c * (1.0 + clamp(slope, -0.32, 0.36)) + max(0.0, slope) * vec3(0.16, 0.17, 0.22), 0.0, 1.0);
			if (grass) c *= mix(vec3(0.70, 0.82, 0.62), vec3(0.84, 0.92, 0.76), h1(floor(world(q) * 9.0)) * 0.6 + 0.4 * h1(floor(world(q) * 2.0))) * (h1(floor(q / 2.0)) > 0.86 ? 0.78 : 1.0);
			if (h < -0.8) c *= max(0.5, 1.0 + h * 0.05); else c *= 1.0 + min(h, 8.0) * 0.012;
		}
		COLOR = vec4(c, 1.0);
		break;
	}
}
"""
## A cloth in the wind, only where cloth is: its own blue (or whatever `cloth` says) lifts in folds that run along the stream.
const CLOTH := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D seen : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec4 o = vec4(0.0, 0.0, 1.0, 0.0);
uniform vec4 s = vec4(0.0, 1.0, 1.0, 1.0);
uniform float k = 0.0;
uniform float left = 1.0;
uniform float clock = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
bool cloth(vec3 c) { return c.b > c.r ? (c.b > c.g * 2.86 && c.b > 0.28) : c.g < c.r * 0.45; }
void fragment() {
	vec2 px = SCREEN_PIXEL_SIZE / max(vec2(0.001), vec2(abs(dFdx(at.x)), abs(dFdy(at.y))));
	vec2 p = floor(at) + 0.5;
	vec2 w = vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5 - o.xy;
	float x = dot(w, o.zw), y = dot(w, vec2(-o.w, o.z));
	float u = (x - s.x) / (s.y - s.x), half_ = mix(s.z, s.w, clamp(u, 0.0, 1.0));
	float g = clamp(k * 1.7 - u * 0.6, 0.0, 1.0) * left * smoothstep(half_ + 0.25, half_ - 0.2, abs(y) + 0.12 * sin(x * 5.0));
	float f = x * 6.0 - clock * 13.0 + sin(y * 3.0 + x) * 0.8;
	vec2 q = p + vec2(0.0, floor(sin(f) * 4.5 * g + 0.5));
	vec3 c = texture(seen, SCREEN_UV + (q - at) * px).rgb;
	if (g <= 0.02 || !cloth(texture(seen, SCREEN_UV).rgb) || !cloth(c)) discard;
	float e = cos(f);
	c *= 1.0 + g * (e > 0.55 ? 0.7 : e < -0.45 ? -0.5 : 0.0);
	COLOR = vec4(c, 1.0);
}
"""
## A BANNER ON ITS WALL, hung from its rod: the lower, the farther out it swings; where it hung a moment ago the wall is seen, as it is beside it.
const BANNER := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D seen : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec4 hang = vec4(0.0);
uniform float lean = 0.0;
uniform float left = 1.0;
uniform float clock = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
bool on(float u, float z) { return abs(u) < 0.34 && z < hang.z && z > hang.w + abs(u) * 0.55 - 0.04; }
void fragment() {
	vec2 px = SCREEN_PIXEL_SIZE / max(vec2(0.001), vec2(abs(dFdx(at.x)), abs(dFdy(at.y))));
	vec2 p = floor(at) + 0.5;
	float x = hang.x + 0.1, y = x - p.x / 32.0, z = ((x + y) * 16.0 - p.y) / 39.2, u = y - hang.y;
	float d = clamp((hang.z - z) / (hang.z - hang.w), 0.0, 1.2);
	float a = lean * left;
	float off = a * d * (0.55 + 0.45 * d) + 0.05 * abs(a) * d * sin(clock * 21.0 - d * 7.0);
	float from;
	if (on(u - off, z)) from = -off;
	else if (on(u, z)) from = (off > 0.0 ? -1.0 : 1.0) * 0.72;
	else discard;
	vec2 q = vec2(-from * 32.0, from * 16.0);
	vec3 c = texture(seen, SCREEN_UV + (floor(q + 0.5) + p - at) * px).rgb;
	if (from == -off) c *= 1.0 + 0.5 * a * cos(d * 5.0 - clock * 9.0);
	COLOR = vec4(c, 1.0);
}
"""
## A shade takes from what lies under it, as the place's own shades do: blue, its stones seen through it.
const DARK := """
shader_type canvas_item;
render_mode unshaded, blend_mul;
uniform vec3 shade = vec3(0.22, 0.25, 0.42);
varying float deep;
varying float numbers; // (a picture of one byte a dot: nothing where the byte is 0)
void vertex() { deep = COLOR.r; numbers = COLOR.g; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	COLOR = vec4(mix(vec3(1.0), shade, (numbers > 0.5 ? step(0.5 / 255.0, c.r) : c.a) * deep), 1.0);
}
"""
## What settles is gone in so long, seconds.
const SETTLES := 0.28

static var _shaders := {}

var paving := ""
var map = null
var clock := 0.0
var _laid: ImageTexture = null
var _laid_at := Vector4(0, 0, 1, 1)
var _zones := {}        # key -> {node, mat, seen, left}
var _shades := {}       # key -> {what, seen, left}
var _bits: Array = []   # [where, how high, how fast up, way, colour, age, lives]
var _streaks: Array = []
var _copy: BackBufferCopy
var _over: Node2D
var _dark: Node2D
var _tick := 0
## (what hops out of the joints, dark to pale)
var grit: Array[Color] = [Color("#4a4e72"), Color("#8288ac"), Color("#c8d0e2")]


## The one of this floor, made when first asked for; `paving_`: how its floor is laid ("tomb", "quarry", "keep", "turf").
static func of(perils, paving_: String):
	if perils == null or not is_instance_valid(perils) or perils.get_parent() == null:
		return null
	if perils.has_meta("room_signs") and is_instance_valid(perils.get_meta("room_signs")):
		return perils.get_meta("room_signs")
	var n = load("res://scripts/room_signs.gd").new()
	n.name = "RoomSigns"
	n.paving = paving_
	n.map = perils.map
	perils.get_parent().add_child(n)
	perils.get_parent().move_child(n, perils.get_index())
	perils.set_meta("room_signs", n)
	return n


## THE FLOOR BEGUN with these kinds on it: where one of them speaks through his floor, it is learnt now (how it is laid, and the drawing of it, which halts the game
## for a moment the very first time), under the hero's feet with nothing of it to be seen, and not in the middle of his first blow.
const FLOORS := {"warden": "tomb", "unfinished": "quarry", "gking": "keep", "stag": "turf", "headsman": "cobble"}
var _learns := 0
var _by = null

static func learn(perils, kinds: Array, hero) -> void:
	if not ON:
		return
	for k in kinds:
		if FLOORS.has(k):
			var n = of(perils, FLOORS[k])
			if n != null:
				n._by = hero
				n._learns = 20
			return


func _learn() -> void:
	if not is_instance_valid(_by):
		_learns = 0
		return
	if _laid != null:
		_learns -= 1
	var here := {"kind": DISC, "at": _by.world, "size": [0.4], "from": _by.world, "run": [0.0, 1.0]}
	_zone("learnt", "stones", here, 0.0, {"dust": 0.0})
	_zone("learnt cloth", "cloth", {"kind": BOX, "at": _by.world, "way": Vector2.RIGHT, "size": [0.0, 0.5, 0.3, 0.3]}, 0.0, {"dust": 0.0})


func _ready() -> void:
	process_priority = 200
	_copy = BackBufferCopy.new()
	_copy.copy_mode = BackBufferCopy.COPY_MODE_DISABLED
	add_child(_copy)
	_dark = Node2D.new()
	# (its words first: a shader handed over empty stays empty)
	var sh := Shader.new()
	sh.code = DARK
	var mat := ShaderMaterial.new()
	mat.shader = sh
	# (how each place's own shade changes what it falls on)
	mat.set_shader_parameter("shade", {"quarry": Vector3(0.33, 0.42, 0.66), "tomb": Vector3(0.22, 0.25, 0.43), "keep": Vector3(0.13, 0.13, 0.26), "cobble": Vector3(0.24, 0.29, 0.46)}.get(paving, Vector3(0.3, 0.33, 0.45)))
	_dark.material = mat
	_dark.draw.connect(func() -> void: _draw_shades(_dark, true))
	add_child(_dark)
	_over = Node2D.new()
	_over.draw.connect(_draw_over)
	add_child(_over)


# --- what a fight says ---

## THE STONES of a place: `shape` {"kind", "at", "way", "size": [..], "from": whence it runs, "run": [from how far off, to how far]}; `k` 0 to 1 how far on the warning is;
## `how` {"sink", "hop", "tilt", "open", "beat", "wave", "splits", "warm", "dust": bits a second}.
func stones(key: String, shape: Dictionary, k: float, how := {}) -> void:
	_zone(key, "stones", shape, k, how)


## A WIND along a way (a box as above): cloth ripples, dust runs in torn streaks.
func wind(key: String, shape: Dictionary, k: float, how := {}) -> void:
	_zone(key, "cloth", shape, k, how)


## THE SHADE of a thing: its outline's pieces on the floor (tiles), how dark.
func shade(key: String, pieces: Array, dark: float, col := Color.BLACK) -> void:
	_shades[key] = {"pieces": pieces, "dark": dark, "col": col, "seen": _tick, "left": 1.0}


## The long shade of somebody whose picture there is: laid down on the floor from their foot along `way`, `long` tiles, `wide` tiles across.
func shade_of(key: String, tex: Texture2D, region: Rect2, foot: Vector2, at: Vector2, way: Vector2, long: float, wide: float, dark: float, numbers := false) -> void:
	_shades[key] = {"numbers": numbers, "tex": tex, "region": region, "foot": foot, "at": at, "way": way, "long": long, "wide": wide, "dark": dark, "col": Color.BLACK, "seen": _tick, "left": 1.0}


## THE HALL'S BANNERS (keep_anew.ts dressWalls): the ones on the wall that looks into the throne hall: the wall's line, where along it, their upper edge and their lowest.
const BANNERS := [[40.0, 21.142857, 2.71, 1.26], [40.0, 28.0, 2.71, 1.26], [40.0, 32.571429, 2.71, 1.26], [40.0, 37.25, 2.1, 0.65]]
var _swings := {}

## One of them swings after somebody who goes by: which way along its wall (1, -1), how hard.
func swing(i: int, way: float, hard: float) -> void:
	_swings[i] = {"t": 0.0, "way": way, "hard": hard}


func _swing_on(dt: float) -> void:
	for i in _swings.keys():
		var q: Dictionary = _swings[i]
		q["t"] = float(q["t"]) + dt
		var t: float = q["t"]
		if t > 2.6:
			_swings.erase(i)
			continue
		# (thrown out after him, then to and fro, less and less)
		var a: float = float(q["way"]) * float(q["hard"]) * smoothstep(0.0, 0.16, t) * exp(-t * 1.35) * cos(maxf(0.0, t - 0.16) * 6.2)
		var B: Array = BANNERS[i]
		var z = _zone("banner %d" % i, "banner", {"kind": BOX, "at": Vector2(B[0], B[1]), "way": Vector2.RIGHT, "size": [0.0, 0.1, 0.4, 0.4]}, 1.0, {"dust": 0.0})
		if z == null:
			continue
		z["mat"].set_shader_parameter("hang", Vector4(B[0], B[1], B[2], B[3]))
		z["mat"].set_shader_parameter("lean", a)
		var P := PackedVector2Array()
		for c in [[-1.0, 0.1], [1.0, 0.1], [1.0, -1.0], [-1.0, -1.0]]:
			var u: float = float(B[1]) + float(c[0]) * 0.95
			var h: float = float(B[2]) + 0.05 if float(c[1]) > 0.0 else float(B[3]) - 0.05
			P.append(Vector2((float(B[0]) + 0.1 - u) * 32.0, (float(B[0]) + 0.1 + u) * 16.0 - h * 39.2))
		(z["node"] as Polygon2D).polygon = P


# --- how it is kept ---

func _zone(key: String, what: String, shape: Dictionary, k: float, how: Dictionary):
	if what == "stones" and _laid == null:
		_lay()
		if _laid == null:
			# (still being laid, off to the side)
			return null
	var z = _zones.get(key)
	if z == null:
		var n := Polygon2D.new()
		n.color = Color.WHITE
		var mat := ShaderMaterial.new()
		if not _shaders.has(what):
			_shaders[what] = Shader.new()
			_shaders[what].code = {"stones": LOOK.replace("LO_DOT", "float(lo)"), "cloth": CLOTH, "banner": BANNER}[what]
		mat.shader = _shaders[what]
		n.material = mat
		add_child(n)
		move_child(n, _dark.get_index())
		z = {"node": n, "mat": mat, "what": what}
		_zones[key] = z
		if what == "stones":
			mat.set_shader_parameter("laid", _laid)
			mat.set_shader_parameter("laid_at", _laid_at)
			mat.set_shader_parameter("turf", paving in ["turf", "cobble"])
			mat.set_shader_parameter("grass", paving == "turf")
			mat.set_shader_parameter("lump", _lump())
	z["seen"] = _tick
	z["left"] = 1.0
	z["shape"] = shape
	z["k"] = k
	z["how"] = how
	var o: Vector2 = shape["at"]
	var f: Vector2 = shape.get("way", Vector2.RIGHT)
	var S: Array = (shape["size"] as Array).duplicate()
	while S.size() < 4:
		S.append(S[-1])
	var m: ShaderMaterial = z["mat"]
	m.set_shader_parameter("o", Vector4(o.x, o.y, f.x, f.y))
	m.set_shader_parameter("s", Vector4(S[0], S[1], S[2], S[3]))
	m.set_shader_parameter("k", k)
	if what == "stones":
		var from: Vector2 = shape.get("from", o)
		var R: Array = shape.get("run", [0.0, 1.0])
		m.set_shader_parameter("kind", int(shape.get("kind", BOX)))
		m.set_shader_parameter("run", Vector4(from.x, from.y, R[0], R[1]))
		m.set_shader_parameter("how", Vector4(how.get("sink", 3.0), how.get("hop", 4.0), how.get("tilt", 5.0), how.get("open", 0.05)))
		m.set_shader_parameter("bow", how.get("bow", Vector4.ZERO))
		m.set_shader_parameter("slab", how.has("bow") or how.has("slab"))
		# (a stone's far edge is no farther from its middle than so)
		if paving == "keep":
			var most: float = float(how.get("tilt", 5.0)) * (1.6 if how.has("bow") else 1.2 if how.has("slab") else 0.72)
			m.set_shader_parameter("hi", mini(15, ceili(maxf(0.0, float(how.get("hop", 4.0))) * 1.3 + maxf(0.0, -float(how.get("sink", 3.0))) * 1.2 + most + (6.0 if how.has("bow") else 0.0)) + 1))
			m.set_shader_parameter("lo", maxi(-9, -ceili(maxf(0.0, float(how.get("sink", 3.0))) * 1.2 + most) - 1))
		for q in ["beat", "wave", "splits", "warm", "dusk"]:
			if how.has(q):
				m.set_shader_parameter(q, float(how[q]))
	(z["node"] as Polygon2D).polygon = _round(shape)
	return z


## The piece of the screen a shape can touch: its corners, and as far up and down as stones go.
func _round(shape: Dictionary) -> PackedVector2Array:
	var o: Vector2 = shape["at"]
	var f: Vector2 = shape.get("way", Vector2.RIGHT)
	var n := Vector2(-f.y, f.x)
	var S: Array = shape["size"]
	var pts: Array = []
	# (as far beyond as a stone reaches that goes with the rest: the keep's flags are small)
	var rim := 0.82 if paving == "keep" and not shape.has("aside") else 1.6 if paving == "keep" and float(shape["aside"]) == 0.0 else 1.15
	match int(shape.get("kind", BOX)):
		DISC:
			for i in 16:
				pts.append(o + Vector2.from_angle(TAU * i / 16.0) * (float(S[0]) + 1.35))
		FAN:
			for i in 13:
				pts.append(o + f.rotated(float(S[2]) * 1.25 * (i / 6.0 - 1.0)) * (float(S[1]) + 0.9))
			pts.append(o - f * 0.9)
		_:
			var w: float = maxf(float(S[2]), float(S[3] if S.size() > 3 else S[2])) + rim + float(shape.get("aside", 0.0))
			# (only as much of it as moves now)
			var x0: float = maxf(float(S[0]), float(shape.get("since", -99.0))) - rim
			var x1: float = maxf(x0 + 0.1, minf(float(S[1]), float(shape.get("till", 99.0))) + rim)
			for q in [Vector2(x0, -w), Vector2(x1, -w), Vector2(x1, w), Vector2(x0, w)]:
				pts.append(o + f * q.x + n * q.y)
	var out := PackedVector2Array()
	for p in pts:
		var c := Iso.to_screen(p.x, p.y)
		out.append(c + Vector2(0, -16))
		out.append(c + Vector2(0, 10))
	return Geometry2D.convex_hull(out)


func _process(dt: float) -> void:
	clock += dt
	_tick += 1
	if _learns > 0:
		_learn()
	if not _swings.is_empty():
		_swing_on(dt)
	for key in _zones.keys():
		var z: Dictionary = _zones[key]
		if _tick - int(z["seen"]) > 1:
			z["left"] = float(z["left"]) - dt / SETTLES
			if float(z["left"]) <= 0.0:
				z["node"].queue_free()
				_zones.erase(key)
				continue
		else:
			_throws(z, dt)
		z["mat"].set_shader_parameter("clock", clock)
		z["mat"].set_shader_parameter("left", float(z["left"]))
	for key in _shades.keys():
		var q: Dictionary = _shades[key]
		if _tick - int(q["seen"]) > 1:
			q["left"] = float(q["left"]) - dt / (SETTLES * 0.6)
			if float(q["left"]) <= 0.0:
				_shades.erase(key)
	_copy.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT if not _zones.is_empty() else BackBufferCopy.COPY_MODE_DISABLED
	for b in _bits:
		b[5] += dt
		b[1] = float(b[1]) + float(b[2]) * dt
		b[2] = float(b[2]) - 330.0 * dt
		b[0] += (b[3] as Vector2) * dt
		if float(b[1]) < 0.0:
			b[1] = 0.0
			b[2] = -float(b[2]) * 0.3 if float(b[2]) < -40.0 else 0.0
			b[3] = (b[3] as Vector2) * 0.4
	# (nothing leaves the floor it is of)
	_bits = _bits.filter(func(b): return float(b[5]) < float(b[6]) and _on_floor(b[0]))
	for b in _streaks:
		b[4] += dt
		b[0] += (b[1] as Vector2) * dt
	_streaks = _streaks.filter(func(b): return float(b[4]) < float(b[5]) and _on_floor(b[0]))
	_dark.queue_redraw()
	_over.queue_redraw()


func _on_floor(p: Vector2) -> bool:
	return map == null or map.walkable(floori(p.x), floori(p.y))


## Somewhere in a shape, and how far on it is there (0 to 1).
func _somewhere(shape: Dictionary) -> Vector2:
	var o: Vector2 = shape["at"]
	var f: Vector2 = shape.get("way", Vector2.RIGHT)
	var S: Array = shape["size"]
	match int(shape.get("kind", BOX)):
		DISC:
			return o + Vector2.from_angle(randf() * TAU) * sqrt(randf()) * float(S[0])
		FAN:
			return o + f.rotated(randf_range(-1.0, 1.0) * float(S[2])) * lerpf(float(S[0]), float(S[1]), sqrt(randf()))
	var u := randf()
	return o + f * lerpf(float(S[0]), float(S[1]), u) + Vector2(-f.y, f.x) * randf_range(-1.0, 1.0) * lerpf(float(S[2]), float(S[3] if S.size() > 3 else S[2]), u)


## Grit hops out of the joints; a wind carries dust along.
func _throws(z: Dictionary, dt: float) -> void:
	var how: Dictionary = z["how"]
	var k: float = z["k"]
	var shape: Dictionary = z["shape"]
	if z["what"] == "banner":
		return
	if z["what"] == "cloth":
		z["due"] = float(z.get("due", 0.0)) + dt * float(how.get("dust", 60.0)) * (0.35 + k)
		var f: Vector2 = shape["way"]
		var S: Array = shape["size"]
		while float(z["due"]) > 1.0:
			z["due"] = float(z["due"]) - 1.0
			var to := lerpf(float(S[0]), float(S[1]), clampf(k * 1.6, 0.15, 1.0))
			var u := randf()
			var x := lerpf(float(S[0]), to, u)
			var w := lerpf(float(S[2]), float(S[3] if S.size() > 3 else S[2]), (x - float(S[0])) / maxf(0.1, float(S[1]) - float(S[0])))
			var y := randf_range(-1.0, 1.0) * w
			_streaks.append([(shape["at"] as Vector2) + f * x + Vector2(-f.y, f.x) * y, f * randf_range(5.0, 9.0), randf_range(0.7, 2.1), randf(), 0.0, randf_range(0.2, 0.42), randf_range(1.0, 15.0)])
		return
	z["due"] = float(z.get("due", 0.0)) + dt * float(how.get("dust", 26.0)) * (0.25 + k * 1.2)
	while float(z["due"]) > 1.0:
		z["due"] = float(z["due"]) - 1.0
		var p := _somewhere(shape)
		var from: Vector2 = shape.get("from", shape["at"])
		var R: Array = shape.get("run", [0.0, 1.0])
		var u := clampf((p.distance_to(from) - float(R[0])) / maxf(0.05, float(R[1]) - float(R[0])), 0.0, 1.0)
		if k * 1.75 - u * 0.62 < 0.12:
			continue
		var big := 1.0 if randf() < 0.5 else 1.5 if randf() < 0.6 else 2.0
		_bits.append([p, 0.0, randf_range(60.0, 150.0) * (0.6 + 0.6 * k), Vector2.from_angle(randf() * TAU) * randf_range(0.0, 0.35), grit[mini(grit.size() - 1, int(randf() * grit.size()))], 0.0, randf_range(0.45, 0.8), big])


func _draw_shades(on: Node2D, dark: bool) -> void:
	for key in _shades:
		var q: Dictionary = _shades[key]
		var col: Color = q["col"]
		if (col == Color.BLACK) != dark:
			continue
		var deep := clampf(float(q["dark"]) * float(q["left"]), 0.0, 1.0)
		if dark:
			col = Color(deep, 1.0 if q.get("numbers", false) else 0.0, 0.0, 1.0)
		else:
			col.a = deep
		if q.has("tex"):
			# (the picture stood on its foot, laid over: its up runs along the floor)
			var r: Rect2 = q["region"]
			var foot: Vector2 = q["foot"]
			var f: Vector2 = q["way"]
			var up: Vector2 = Iso.to_screen(f.x, f.y) * float(q["long"]) / foot.y
			var side := Iso.to_screen(-f.y, f.x) * float(q["wide"]) / r.size.x
			if side.x < 0.0:
				side = -side
			on.draw_set_transform_matrix(Transform2D(side, -up, Iso.to_screen(q["at"].x, q["at"].y)))
			on.draw_texture_rect_region(q["tex"], Rect2(-foot, r.size), r, col)
			on.draw_set_transform_matrix(Transform2D.IDENTITY)
			continue
		for piece in q["pieces"]:
			var P := PackedVector2Array()
			for w in piece:
				P.append(Iso.to_screen(w.x, w.y).round())
			if P.size() > 2 and not Geometry2D.triangulate_polygon(P).is_empty():
				on.draw_colored_polygon(P, col)


func _draw_over() -> void:
	_draw_shades(_over, false)
	for b in _streaks:
		var life := float(b[4]) / float(b[5])
		var a := Iso.to_screen(b[0].x, b[0].y) - Vector2(0, float(b[6]))
		var d: Vector2 = (b[1] as Vector2).normalized() * float(b[2])
		var e := a - Iso.to_screen(d.x, d.y)
		var c: Color = grit[grit.size() - 1] if float(b[3]) > 0.4 else grit[maxi(0, grit.size() - 2)]
		c.a = 0.9 * sin(PI * clampf(life, 0.0, 1.0))
		# (dust: thick at its head, and thinner and farther apart behind)
		var s: float = b[3]
		for i in 20:
			var u := pow(i / 19.0, 1.5)
			if fposmod(s * 71.0 + i * 0.618, 1.0) < 0.2 + 0.4 * u:
				continue
			var p := a.lerp(e, u) + Vector2(0, (fposmod(s * 37.0 + i * 0.371, 1.0) - 0.5) * (4.0 + 9.0 * u) + sin(u * 5.0 + s * 20.0) * 3.0)
			var g := 3.0 if i < 5 else 2.0 if i < 13 else 1.0
			_over.draw_rect(Rect2(p.round(), Vector2(g * (1.6 if i < 9 else 1.0), g)), c)
	for b in _bits:
		var p := (Iso.to_screen(b[0].x, b[0].y) - Vector2(0, float(b[1]))).round()
		var c: Color = b[4]
		c.a = clampf((float(b[6]) - float(b[5])) * 6.0, 0.0, 1.0)
		var g: float = roundf(2.6 * float(b[7]))
		_over.draw_rect(Rect2(p.x, p.y, g, g), c)


# --- how each floor is laid ---

## Its stones, once: a picture with a dot for every quarter of a tile that says of which stone it is.
func _lay() -> void:
	if _laid != null:
		return
	if paving == "turf":
		_lay_turf()
		return
	if paving == "cobble":
		_lay_cobble()
		return
	var hall := _hall()
	if Paving.FINE.has(paving):
		_lay_fine(hall)
		return
	var W := int(hall.size.x) * 4
	var H := int(hall.size.y) * 4
	var im := Image.create(W, H, false, Image.FORMAT_RGBAF)
	var o := hall.position
	for j in H:
		for i in W:
			if im.get_pixel(i, j).b > 0.0:
				continue
			var p := o + Vector2(i + 0.5, j + 0.5) / 4.0
			var r := Paving.stone(paving, p)
			var a := ((r.position - o) * 4.0).round()
			im.fill_rect(Rect2i(Vector2i(a), Vector2i((r.size * 4.0).round())).intersection(Rect2i(0, 0, W, H)), Color(r.position.x - o.x, r.position.y - o.y, r.size.x, r.size.y))
	# (where nobody walks there is no floor to move)
	if map != null:
		for j in int(hall.size.y):
			for i in int(hall.size.x):
				if not map.walkable(int(o.x) + i, int(o.y) + j):
					im.fill_rect(Rect2i(i * 4, j * 4, 4, 4), Color(0, 0, 0, 0))
	_laid = ImageTexture.create_from_image(im)
	_laid_at = Vector4(o.x, o.y, hall.size.x, hall.size.y)


<<<<<<< /tmp/m/o
## A floor of small stones in rows that keep to no quarter of a tile (the Crier's square, the pair's yard): stone after stone, so many dots a tile.
func _lay_fine(hall: Rect2) -> void:
	var N: int = Paving.FINE[paving]
	var im := Image.create(int(hall.size.x) * N, int(hall.size.y) * N, false, Image.FORMAT_RGBAF)
	for r: Rect2 in Paving.within(paving, hall):
		var a := ((r.position - hall.position) * N).round()
		var b := ((r.end - hall.position) * N).round()
		im.fill_rect(Rect2i(Vector2i(a), Vector2i(b - a)).intersection(Rect2i(Vector2i.ZERO, im.get_size())), Color(r.position.x - hall.position.x, r.position.y - hall.position.y, r.size.x, r.size.y))
	_laid = ImageTexture.create_from_image(im)
	_laid_at = Vector4(hall.position.x, hall.position.y, hall.size.x, hall.size.y)
=======
func _lump() -> float:
	return 0.8 if paving == "turf" else 0.26 if paving == "cobble" else 0.5


## THE HEADSMAN'S COBBLES, each where it is painted (src/art/yard_anew.ts cobble): twelve dots to a tile, reckoned off to the side, once.
const FINE := 12
const CS := 0.26
var _task := -1
var _done: Image = null
func _lay_cobble() -> void:
	if _task < 0:
		var hall := _hall()
		_laid_at = Vector4(hall.position.x, hall.position.y, hall.size.x, hall.size.y)
		var floor_ := PackedByteArray()
		for j in int(hall.size.y):
			for i in int(hall.size.x):
				floor_.append(1 if map == null or map.walkable(int(hall.position.x) + i, int(hall.position.y) + j) else 0)
		_task = WorkerThreadPool.add_task(_cobbles.bind(hall, floor_))
	elif _done != null or WorkerThreadPool.is_task_completed(_task):
		WorkerThreadPool.wait_for_task_completion(_task)
		_laid = ImageTexture.create_from_image(_done)
		_done = null


func _cobbles(hall: Rect2, floor_: PackedByteArray) -> void:
	var W := int(hall.size.x)
	var H := int(hall.size.y)
	var im := Image.create(W * FINE, H * FINE, false, Image.FORMAT_RGBAF)
	im.fill(Color(0, 0, -1, 0))
	var known := {}
	for y in H * FINE:
		for x in W * FINE:
			if floor_[(y / FINE) * W + x / FINE] == 0:
				continue
			var X := (hall.position.x + (x + 0.5) / FINE) / CS
			var Y := (hall.position.y + (y + 0.5) / FINE) / CS
			var J := floori(Y)
			var f1 := 9.0
			var f2 := 9.0
			var best := Vector3.ZERO
			for j: int in [J - 1, J, J + 1]:
				var by: float = (j & 1) * 0.5
				var I: int = floori(X - by)
				for i: int in [I - 1, I, I + 1]:
					var key: int = j * 4096 + i
					var c = known.get(key)
					if c == null:
						c = Vector3(i + by + 0.5 + (Paving.h2(i, j, 91) - 0.5) * 0.46, j + 0.5 + (Paving.h2(i, j, 92) - 0.5) * 0.34, Paving.h2(i, j, 93))
						known[key] = c
					var ax := absf(X - c.x)
					var ay := absf(Y - c.y)
					var d := maxf(maxf(ax * 0.94, ay * 1.06), (ax + ay) * 0.72)
					if d < f1:
						f2 = f1
						f1 = d
						best = c
					elif d < f2:
						f2 = d
			im.set_pixel(x, y, Color((best.x - X) * CS, (best.y - Y) * CS, best.z, (f2 - f1) * 0.5 * CS))
	_done = im


func _exit_tree() -> void:
	if _task >= 0 and _done == null and _laid == null:
		WorkerThreadPool.wait_for_task_completion(_task)
>>>>>>> /tmp/m/t


## Turf has no joints: clods, four tiles of them, again and again.
func _lay_turf() -> void:
	const N := 64
	const C := 5
	var mids: Array = []
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	for j in C:
		for i in C:
			mids.append(Vector2(i + rng.randf_range(0.12, 0.88), j + rng.randf_range(0.12, 0.88)) * 4.0 / C)
	var im := Image.create(N, N, false, Image.FORMAT_RGBAF)
	for y in N:
		for x in N:
			var p := Vector2(x + 0.5, y + 0.5) * 4.0 / N
			var ci := int(p.x * C / 4.0)
			var cj := int(p.y * C / 4.0)
			var best := 9.0
			var next := 9.0
			var to := Vector2.ZERO
			var who := 0
			for dj in [-1, 0, 1]:
				for di in [-1, 0, 1]:
					var i2 := posmod(ci + di, C)
					var j2 := posmod(cj + dj, C)
					var q: Vector2 = mids[j2 * C + i2] + Vector2(floorf((ci + di) / float(C)), floorf((cj + dj) / float(C))) * 4.0
					var d := p.distance_to(q)
					if d < best:
						next = best
						best = d
						to = q - p
						who = j2 * C + i2
					elif d < next:
						next = d
			im.set_pixel(x, y, Color(to.x, to.y, fposmod(who * 0.618034, 1.0), (next - best) * 0.5))
	_laid = ImageTexture.create_from_image(im)
	_laid_at = Vector4(0, 0, 4, 4)


func _hall() -> Rect2:
	if map != null:
		for q in map.rooms:
			if str(q["kind"]) == "boss":
				return Rect2(q["x"], q["y"], q["w"], q["h"]).grow(4.0)
	return Rect2(0, 0, 8, 8)


## (for its check) How much of what a sign's shape says is struck lies on something that moves, and how much of what moves lies outside it.
func covers(key: String) -> Array:
	var z = _zones.get(key)
	if z == null or z["what"] != "stones":
		return []
	var shape: Dictionary = z["shape"]
	var box := Rect2(shape["at"], Vector2.ZERO)
	for p in _round(shape):
		box = box.expand(Iso.to_world(p))
	var inside := 0
	var moved := 0
	var beside := 0
	var p := box.position
	while p.y < box.end.y:
		p.x = box.position.x
		while p.x < box.end.x:
			var mid := p
			var least := _lump()
			if not paving in ["turf", "cobble"]:
				var r := Paving.stone(paving, p)
				if r.size.x > 1.01:
					r.size.x *= 0.5
					if p.x >= r.end.x:
						r.position.x += r.size.x
				mid = r.get_center()
				least = minf(r.size.x, r.size.y)
			var goes := off(shape, mid) <= 0.36 * least
			if off(shape, p) <= 0.0:
				inside += 1
				moved += 1 if goes else 0
			elif goes:
				beside += 1
			p.x += 0.07
		p.y += 0.07
	return [float(moved) / maxf(1.0, inside), float(beside) / maxf(1.0, inside)]


## (as the shader has it)
static func off(shape: Dictionary, w: Vector2) -> float:
	var d: Vector2 = w - shape["at"]
	var f: Vector2 = shape.get("way", Vector2.RIGHT)
	var S: Array = shape["size"]
	match int(shape.get("kind", BOX)):
		DISC:
			return d.length() - float(S[0])
		FAN:
			return maxf(maxf(float(S[0]) - d.length(), d.length() - float(S[1])), (absf(f.angle_to(d)) - float(S[2])) * d.length())
	var x := d.dot(f)
	var u := clampf((x - float(S[0])) / maxf(0.01, float(S[1]) - float(S[0])), 0.0, 1.0)
	return maxf(maxf(float(S[0]) - x, x - float(S[1])), absf(d.cross(f)) - lerpf(float(S[2]), float(S[3] if S.size() > 3 else S[2]), u))


class Paving:
	static var _cut := {}

	static func h2(i: int, j: int, s: int) -> float:
		return preload("res://scripts/act1/unfinished_floor.gd").h2(i, j, s)

	## (dots a tile for the look-up of floors laid in fine rows)
	const FINE := {"square": 12, "setts": 16}

	## Every stone of such a floor within a piece of it (ward_anew.ts laid(0.42, 1.1, 36); millrace_anew.ts, the beating floor).
	static func within(kind: String, R: Rect2) -> Array:
		var out: Array = []
		var deep := 0.42 if kind == "square" else 0.26
		for row in range(floori(R.position.y / deep), ceili(R.end.y / deep)):
			if kind == "square":
				var off := 0.37 if row & 1 else 0.0
				for k in range(floori(R.position.x / 1.1 + off + 7.0), ceili(R.end.x / 1.1 + off + 7.0)):
					var cut := 0.62 + 0.2 * h2(k, row, 36)
					var x := (k - off - 7.0) * 1.1
					out.append(Rect2(x, row * deep, cut * 1.1, deep))
					out.append(Rect2(x + cut * 1.1, row * deep, (1.0 - cut) * 1.1, deep))
			else:
				var long := 0.36 + 0.08 * h2(row, 5, 0)
				var off := h2(row, 6, 0)
				for k in range(floori(R.position.x / long + off), ceili(R.end.x / long + off)):
					out.append(Rect2((k - off) * long, row * deep, long, deep))
		return out

	## The stone that lies at a place: from where to where, tiles (src/art/king_tomb.ts slab, quarry_anew.ts bedAt, keep_anew.ts flags).
	static func stone(kind: String, p: Vector2) -> Rect2:
		match kind:
			"quarry":
				return preload("res://scripts/act1/unfinished_floor.gd").bed(p)
			"tomb":
				return _tomb(p)
		var j := floori(p.y * 2.0)
		var i0 := floori(p.x * 2.0)
		var two := h2(i0 >> 1, j, 8) < 0.16
		return Rect2(((i0 >> 1) * 2 if two else i0) / 2.0, j / 2.0, 1.0 if two else 0.5, 0.5)

	static func _tomb(p: Vector2) -> Rect2:
		var i := floori(p.x * 2.0)
		var j := floori(p.y * 2.0)
		var bi := floori(i / 6.0)
		var down := (bi & 1) * 3
		var bj := floori((j + down) / 6.0)
		var key := bi * 4096 + bj
		if not _cut.has(key):
			var g: Array = []
			_go(g, 0, 0, 6, 6, 1, key)
			_cut[key] = g
		var x := i - bi * 6
		var y := j + down - bj * 6
		for r in _cut[key]:
			if x >= r[0] and x < r[0] + r[2] and y >= r[1] and y < r[1] + r[3]:
				return Rect2((bi * 6 + r[0]) / 2.0, (bj * 6 + r[1] - down) / 2.0, r[2] / 2.0, r[3] / 2.0)
		return Rect2(i / 2.0, j / 2.0, 0.5, 0.5)

	static func _go(g: Array, x: int, y: int, w: int, h: int, s: int, key: int) -> void:
		if w <= 2 and h <= 2 and (w * h <= 2 or h2(s, key, 0) < 0.76):
			g.append([x, y, w, h])
			return
		var v := h2(s, key, 1) < 0.5 if w == h else w > h
		var l := w if v else h
		var c: int = 1 + floori(h2(s, key, 2) * (l - 1)) if l <= 3 else (3 if h2(s, key, 3) < 0.12 else 2 * (1 + floori(h2(s, key, 2) * (l / 2.0 - 1))))
		if v:
			_go(g, x, y, c, h, s * 2, key)
			_go(g, x + c, y, w - c, h, s * 2 + 1, key)
		else:
			_go(g, x, y, w, c, s * 2, key)
			_go(g, x, y + c, w, h - c, s * 2 + 1, key)
