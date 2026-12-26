## THE FOG OF THE MIST WOLF'S GLADE, THAT IS CUT (its fight thought anew: act1/wolf_fight.gd WOLF_FIGHT, off). It lies knee-deep over the whole clearing; every
## blow of the hero's cuts it open down to the bare ground, and it closes again. The wolf is of it: where it is cut away, the wolf cannot be (`at`).
##   ONE SMALL PICTURE, 256 by 256, painted once a frame (`_Cuts` in a SubViewport): how whole the fog is at each place (red), how much it is raised there
##     (green). A cut is three pictures of a soft round laid down; some twenty of them at most are open at once.
##   ONE SHADER over the ground reads it: LONG FLAT DRIFTS lying one behind the other across the picture, as its drawn page has them (docs/audit/2026-12-23/
##     wolf-fight/; tools/mist_wolf_drifts.py): each with a pale torn crest, its body going down in tone to a dark hollow before the next. They travel slowly, all
##     by one wind. It goes from between the trunks on one side of the glade to between those on the other, and thins out there to single wisps: it has no
##     outline. Where it is cut the drifts are torn open: their ends hang in, thin and see-through. Else it is whole, so nothing is drawn through anything.
##   THE WALL (`ring`) and THE GREAT WAVE (`wave`) are the same fog heaped: one smooth body each, lit by how high up it one looks, great lobes turning over on it.
##   ITS SIGN (`mark`): where it will strike the fog draws back to the bare ground in the blow's own shape, a rim of embers round it, pink to gold.
##   WHAT STANDS IN IT, he and the wolf, every stone, fern and trunk, is hidden to the knee by a strip of the same fog laid again before it (`_skirt`, `_planted`):
##     being whole, laid twice it is the same (its thin ends are left out there). One material for all of them: a strip's foot is where its node stands.
##   A WEAK PHONE (`low`; by itself, once the frames come slow for two seconds; `--wolflow=1`): wider steps down through it, no pale crest: half the reading.
extends Node2D

const Iso := preload("res://scripts/iso.gd")

## The glade's fog, while there is one: hero.gd _break_props and fx.gd event hand it every blow.
static var live = null
static var low := false
## The low mist of his frozen lake (snow/wolf_mist.gd), which draws its cuts its own way.
var icy := false

## So much floor under the small picture, world px (the floor's depth is seen at half its length).
const SPAN := Vector2(1664, 832)
const SIDE := 416
const PX := 416.0 / 1664.0
## (the same reckoned: a point of it to four of the picture's)
const GRID := 104
## Its depth, world px; how high the raised may stand (green at full).
const DEEP := 21.0
const UP := 128.0
## A cut stays open so long, then closes from its edges in so long, seconds; fire's stays longer.
const OPEN := 3.0
const CLOSE := 2.2
const MOST := 40
const BLOWN := 0.55

const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cuts : filter_linear, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform sampler2D drift : filter_linear, repeat_enable;
uniform sampler2D split : filter_linear, repeat_disable;
uniform vec2 org;
uniform vec2 span;
uniform float clock = 0.0;
uniform float deep = 21.0;
uniform float top = 30.0;
uniform bool strip = false;
uniform float full = 1.0;
uniform float dusk = 0.0;
uniform float heat = 0.0;
// (the glade: its middle, world, and how far it goes; the wave: from where, which way; how far it has come, how high, half how wide; the wall: its middle on the screen, how far off, how high)
uniform vec4 glade;
uniform vec4 wave;
uniform vec4 roll = vec4(0.0);
uniform vec4 ring = vec4(0.0);
varying vec2 w;
varying flat float foot;
void vertex() {
	// (a strip reaches as high as the fog does now, and its foot is its node's)
	if (strip && VERTEX.y < 0.0) { VERTEX.y = -top - 8.0; }
	w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	foot = strip ? floor((MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).y) : -1e9;
}
const vec2 TILE = vec2(1024.0, 512.0);
const vec3 RAMP[10] = { vec3(0.149, 0.149, 0.314), vec3(0.212, 0.227, 0.408), vec3(0.290, 0.306, 0.486), vec3(0.384, 0.400, 0.588), vec3(0.494, 0.510, 0.671), vec3(0.596, 0.616, 0.776), vec3(0.706, 0.733, 0.878), vec3(0.796, 0.827, 0.957), vec3(0.855, 0.882, 0.996), vec3(0.941, 0.957, 1.0) };
// (the drifts': the hollow, the body, the crest)
const vec3 FOG[8] = { vec3(0.247, 0.247, 0.439), vec3(0.325, 0.333, 0.529), vec3(0.412, 0.424, 0.608), vec3(0.494, 0.510, 0.671), vec3(0.576, 0.596, 0.749), vec3(0.663, 0.678, 0.824), vec3(0.761, 0.784, 0.910), vec3(0.855, 0.882, 0.996) };
float R(vec2 q) { return texture(grain, q / TILE).r; }
float G(vec2 q) { return texture(grain, q / TILE).g; }
vec2 world(vec2 q) { return vec2(q.x / 64.0 + q.y / 32.0, q.y / 32.0 - q.x / 64.0); }
// (how much of it lies there: whole; torn along the wind into tongues, its crests, `d`, hanging in the furthest; single wisps; nothing)
float lies(vec2 q, float l, float d) {
	if (l > 0.98) { return 1.0; }
	if (l < 0.02) { return 0.0; }
	vec2 g = q + vec2(clock * 8.0, 0.0);
	float n = texture(drift, g * vec2(0.62, 0.8) / TILE).g * 0.65 + texture(drift, (g * vec2(1.4, 1.7) + vec2(310.0, 77.0)) / TILE).g * 0.35;
	return clamp(l * 1.32 - 0.22 + ((n - 0.5) * 2.4 + (d - 0.42) * 1.7) * smoothstep(0.0, 0.3, l) * smoothstep(0.0, 0.3, 1.0 - l), 0.0, 1.0);
}
// (the drifts: how high they stand, and how broad light and shade lie on them. A second, lower lot goes by a little quicker in their hollows)
vec2 drifts(vec2 q) {
	vec2 a = texture(drift, (q + vec2(clock * 9.0, 0.0)) / TILE).rb;
	if (a.x > 0.29 || full < 0.5) { return a; }
	float b = texture(drift, (q * vec2(1.3, 1.25) + vec2(clock * 17.0 + 417.0, 203.0)) / TILE).r;
	return vec2(max(a.x, b * 0.30), a.y);
}
// (how far behind the wave's foot, and how far along it)
vec2 inwave(vec2 q) {
	vec2 r = world(q) - wave.xy;
	float l = dot(r, vec2(-wave.w, wave.z));
	return vec2(roll.x - 0.25 * sin(l * 0.9 + 1.0) - 0.018 * l * l - dot(r, wave.zw), l);
}
float waved(vec2 q) {
	if (roll.w < 0.5) { return 0.0; }
	vec2 d = inwave(q);
	// (its foot thrown forward in tongues)
	float s = roll.x * 34.0;
	d.x += 0.55 * (R(vec2(d.y * 88.0 + 300.0, s * 0.5 + 40.0)) - 0.4);
	if (d.x <= 0.0 || d.x > 7.5 || abs(d.y) > roll.z) { return 0.0; }
	float k = 1.0 - d.x / 1.15;
	float p = d.x < 1.15 ? sqrt(max(0.0, 1.0 - k * k)) : 1.0 - smoothstep(1.15, 7.5, d.x);
	float lump = R(vec2(d.y * 62.0 + 20.0, min(d.x, 2.4) * 20.0 + s + 60.0));
	// (its crest torn, the threads of it running over it the way it goes)
	float rags = (G(vec2(d.x * 70.0 + s * 2.0, d.y * 120.0)) - 0.5) * smoothstep(0.5, 1.1, d.x) * (1.0 - smoothstep(1.6, 3.0, d.x));
	float ends = 1.0 - smoothstep(glade.z - 3.4, glade.z + 1.8, length(world(q) - glade.xy));
	float whole = smoothstep(0.0, 1.0, texture(split, vec2(d.y / roll.z * 0.5 + 0.5, 0.5)).r);
	return roll.y * p * sqrt(ends) * (0.72 + 0.40 * lump + 0.34 * rags) * whole;
}
float tallof(float south) { return ring.w * (1.0 - 0.78 * smoothstep(-0.25, 0.62, south)); }
float walled(vec2 q) {
	if (ring.w < 1.0) { return 0.0; }
	vec2 v = (q - ring.xy) * vec2(1.0, 2.0);
	float r = max(length(v), 0.01);
	float u = (r - ring.z) / 45.0;
	if (u < -0.7 || u > 3.4) { return 0.0; }
	float p = u < 0.0 ? sqrt(max(0.0, 1.0 - u * u / 0.49)) : 1.0 - smoothstep(0.0, 3.4, u);
	float lump = R(vec2(atan(v.y, v.x) * 162.975 + clock * 9.0, (r - ring.z) * 0.3 + 200.0));
	float inside = 1.0 - smoothstep(glade.z - 0.6, glade.z + 1.2, length(world(q) - glade.xy));
	return tallof(v.y / r) * p * (0.70 + 0.40 * lump) * inside;
}
// (how high the fog stands over a point of the floor)
float based(vec2 q, vec4 m) {
	if (m.r < 0.02) { return 0.0; }
	float d = drifts(q).x;
	// (it goes down softly to its ends; how those are torn is painted on it, not built: `lies`)
	return (deep * (0.28 + 0.76 * d) + m.g * 128.0 * (0.62 + 0.5 * d)) * smoothstep(0.0, 0.8, m.r);
}
float H(vec2 q) {
	return max(based(q, texture(cuts, (q - org) / span)), max(waved(q), walled(q)));
}
void fragment() {
	vec2 p = floor(w) + 0.5;
	float row = foot;
	if (strip) { row += (texture(grain, vec2(p.x / 260.0, 0.37)).g - 0.5) * 12.0; }
	float low_ = deep * 1.05;
	float z = -1.0;
	// (never so far that a crest is stepped over)
	float gap = full > 0.5 ? 4.4 * max(1.0, deep / 38.0) : 7.4;
	float at = top;
	float step_ = 0.0;
	// (how far over the fog the step before was, how far under it this one is: where between them it is met)
	float over = 0.0;
	float under = 0.0;
	for (int i = 0; i < 40; i++) {
		if (at <= 0.6 - gap) { break; }
		float zc = max(at, 0.6);
		vec2 q = p + vec2(0.0, zc);
		if (q.y < row) { break; }
		vec4 m = texture(cuts, (q - org) / span);
		float h = max(waved(q), walled(q));
		if (h < zc && m.g * 144.0 + (m.r > 0.02 ? low_ : 0.0) > zc) { h = max(h, based(q, m)); }
		if (h > zc) { z = zc; under = h - zc; break; }
		over = max(zc - h, 0.01);
		step_ = at > low_ + 14.0 ? 11.0 : gap;
		at -= step_;
	}
	vec4 c = vec4(0.0);
	vec2 q = p;
	if (z > 0.0) {
		// (just where it is met: between the two, by how far each was off, and once more)
		float lo = z;
		float hi = z + step_;
		if (step_ > 0.0) {
			float m = mix(lo, hi, under / (under + over));
			float d = H(p + vec2(0.0, m)) - m;
			if (full > 0.5) {
				if (d > 0.0) { m = mix(m, hi, d / (d + over)); } else { m = mix(lo, m, under / (under - d + 0.001)); }
				d = 0.0;
			}
			z = clamp(m + min(d, 0.0), lo, hi);
		}
		q = p + vec2(0.0, z);
		vec4 m = texture(cuts, (q - org) / span);
		vec2 dr = drifts(q);
		float lie = lies(q, m.r, dr.x);
		float streak = texture(drift, (p * vec2(1.0, 1.15) + vec2(clock * 11.0, 0.0)) / TILE).g - 0.5;
		// (from its crest down its face into the hollow before the next; the moon lies broad on the glade's middle)
		float pool = smoothstep(1.0, 0.1, length((q - (org + span * vec2(0.47, 0.46))) / (span * vec2(0.42, 0.40))));
		float t = -0.4 + 6.7 * dr.y + 1.8 * streak + 2.0 * (pool - 0.55) + 0.5 * clamp(deep / 21.0 - 1.0, 0.0, 1.2);
		// (what is thrown up stands in more light)
		t += 1.6 * smoothstep(0.04, 0.2, m.g);
		// (its crest, two or three dots deep, torn)
		float back_ = H(q - vec2(0.0, 3.0));
		float crest = z - 2.0 - back_;
		if (crest > -0.4 && streak > -0.07 - 0.10 * pool) { t = max(t, t * 0.35 + 4.5 + 2.0 * streak + 0.8 * pool); }
		// (little torn shreds lying on it along the wind, each with a pale upper edge)
		else if (full > 0.5) {
			vec2 g = p * vec2(0.75, 0.62) + vec2(clock * 8.0, 0.0);
			float s0 = texture(drift, g / TILE).g;
			float s1 = texture(drift, (g - vec2(0.0, 1.25)) / TILE).g;
			if (s0 > 0.66 && s1 <= 0.66) { t = max(t + 1.0, min(6.4, t + 2.4)); } else if (s0 > 0.66) { t += 0.55; }
		}
		// (its thin ends are pale, and seen through)
		t = mix(max(t, 2.6), t, smoothstep(0.15, 0.6, lie));
		float a_ = lie > 0.62 ? 1.0 : lie > 0.38 ? 0.70 : lie > 0.12 ? 0.38 : 0.0;
		// WHAT IS HEAPED: the wave, the wall. Lit by how high up it one looks; great lobes turn over on it
		float ww = waved(q);
		float wl = walled(q);
		float big = clamp((max(ww, wl) - deep * 0.6) / 24.0, 0.0, 1.0);
		// (its drifts in the heaped fog's colours: they are one stuff, and go over into each other)
		// (before the great wave the glade lies dark: that is what is light)
		float dim = roll.w * smoothstep(0.0, 2.0, roll.x) * (1.0 - smoothstep(14.0, 19.0, roll.x));
		float v = 1.3 + 0.95 * t - 2.1 * dim;
		if (max(ww, wl) > 3.0) {
			vec2 a;
			float u;
			float behind;
			float side = 1.0;
			if (ww >= wl) {
				vec2 d = inwave(q);
				u = clamp(z / (roll.y * 0.95), 0.0, 1.0);
				a = vec2(d.y * 58.0 + 20.0, u * 46.0 - roll.x * 34.0);
				behind = smoothstep(1.1, 3.4, d.x);
				side = -1.0;
			} else {
				vec2 v = (q - ring.xy) * vec2(1.0, 2.0);
				u = clamp(z / max(tallof(v.y / max(length(v), 0.01)), 20.0), 0.0, 1.0);
				a = vec2(atan(v.y, v.x) * 162.975 + clock * 9.0, u * 70.0 + clock * 3.0 + 200.0);
				behind = smoothstep(ring.z + 20.0, ring.z + 90.0, length(v));
			}
			float A = R(a);
			float gx = R(a + vec2(7.0, 0.0)) - R(a - vec2(7.0, 0.0));
			float gy = R(a + vec2(0.0, 5.0)) - R(a - vec2(0.0, 5.0));
			// (threads of it drawn up its face and over)
			float thread = ww >= wl ? 0.52 * (G(vec2(a.y * 1.3, a.x * 1.05 + a.y * 0.25)) - 0.5) : G(vec2(a.x * 1.5, a.y * 1.6)) - 0.5;
			float face = 0.9 + 6.6 * smoothstep(0.10, 0.92, u) + 1.6 * (1.0 - smoothstep(0.0, 0.16, u));
			float up = mix(face, 5.2, behind) + 4.2 * gx * side + 4.6 * gy + 1.6 * (A - 0.6) + 5.0 * thread;
			if (full > 0.5 && back_ < z - 5.0) { up += 1.3; }
			up += 0.9 * (G(p * 1.3 - vec2(clock * 3.0, 0.0)) - 0.5) * 2.0;
			v = mix(v, up, smoothstep(0.0, 1.0, big + 0.7 * streak));
			a_ = 1.0;
		}
		if (big > 0.0 || dusk > 0.02 || dim > 0.0) {
			c = vec4(RAMP[int(clamp(floor(v - dusk * (3.3 - 0.5 * big)), 0.0, 9.0))], a_);
		} else {
			c = vec4(FOG[int(clamp(floor(t), 0.0, 7.0))], a_);
		}
		if (strip && a_ < 0.99) { discard; }
		c.rgb = mix(c.rgb, c.rgb * vec3(0.86, 0.90, 0.96), dusk);
	}
	// (rags torn off the crests, over it all, by the same wind; not over who stands in it)
	if (!strip && full > 0.5) {
		vec2 g = p + vec2(clock * 26.0, 30.0 - clock * 2.0);
		float l = texture(cuts, (p + vec2(0.0, 26.0) - org) / span).r;
		float n = texture(drift, g * vec2(0.9, 1.25) / TILE).g + 0.5 * (texture(drift, (g * vec2(0.21, 0.35) + vec2(90.0, 11.0)) / TILE).g - 0.5);
		if (l > 0.1 && n > 0.93) { vec4 rag = vec4(mix(FOG[n > 0.99 ? 7 : 6], RAMP[4], dusk), 0.62); float o = rag.a + c.a * (1.0 - rag.a); c = vec4((rag.rgb * rag.a + c.rgb * c.a * (1.0 - rag.a)) / o, o); }
	}
	// ITS SIGN
	if (heat > 0.0 && (z > 0.0 || !strip)) {
		float mk = texture(cuts, (q - org) / span).b;
		// (on the lip that stands before it, too, or its near side is not seen)
		if (z > 0.0 && mk < 0.16) { mk = min(0.45, texture(cuts, (p + vec2(0.0, min(z, 3.0)) - org) / span).b); }
		if (mk > 0.1) {
			// (embers along its rim, torn, blown the way the blow will go; within it bare ground in the shadow of what comes)
			float torn = G(p * 2.1 + vec2(clock * 34.0, -clock * 22.0)) - 0.5;
			float e = mk + torn * 0.9;
			float rim = smoothstep(0.16, 0.24, e) * (1.0 - smoothstep(0.62, 0.74, e));
			float bits = R(p * 5.5 + vec2(clock * 60.0, clock * 24.0));
			float live = clamp(heat * 1.25, 0.0, 1.0);
			float hot = rim * smoothstep(0.86 - 0.62 * live, 0.92 - 0.45 * live, bits + 0.25 * (1.0 - abs(e - 0.42) * 4.0));
			vec4 s = vec4(mix(vec3(0.94, 0.16, 0.42), vec3(1.0, 0.36, 0.44), step(0.45, hot)), step(0.18, hot) * min(1.0, 0.45 + live));
			if (hot > 0.72) { s.rgb = mix(vec3(1.0, 0.52, 0.38), vec3(1.0, 0.86, 0.46), smoothstep(0.55, 0.95, heat)); }
			if (s.a < 0.1 && mk > 0.5) { s = vec4(0.05, 0.03, 0.12, 0.40 * smoothstep(0.0, 0.5, heat)); }
			// (the fog's own edge lit by them)
			else if (s.a < 0.1 && c.a > 0.5) { s = vec4(1.0, 0.45, 0.50, 0.38 * live * smoothstep(0.05, 0.4, mk)); s.a = floor(s.a * 8.0 + 0.5) / 8.0; }
			float o = s.a + c.a * (1.0 - s.a);
			if (o > 0.0) { c = vec4((s.rgb * s.a + c.rgb * c.a * (1.0 - s.a)) / o, o); }
		}
	}
	if (c.a < 0.02) { discard; }
	COLOR = c;
}"""

static var _sh: Shader = null
static var _soft: GradientTexture2D = null
static var _edge: GradientTexture2D = null
static var _heap: GradientTexture2D = null

var hero
var mgr
var look
var home := Vector2.ZERO      # the clearing's middle, world
var mid := Vector2.ZERO       # and on the screen
var t := 0.0
## How much of it there is, 0 to 1 (it gathers as the hero comes, and goes with the wind); how deep it lies, times.
var amount := 1.0
var deep := 1.0
## How dark it has grown (its ring of eyes).
var dusk := 0.0
## The place, if it is painted anew (pinewood_anew.gd): the hour over it is its own then, and what stands in the glade is known: [[x, y, stone or tree], ...].
var place = null
var stands_at: Array = []
var runners: Array = []
## (who else stands in it, said each frame: [name, world, half its width]: its arrival)
var before: Array = []
var rock := Vector2.INF
var hole := Vector2.INF
## [from, to (floor lengths of the small picture), half its width there, seconds since, how long it stays, how much of it (0 to 1), whose]
var cuts: Array = []
## What raises it this frame: [place on the screen, half its width, half its depth, how high (world px), which way it lies]; and what parts it: [place, radius, how much].
var raised: Array = []
var parted: Array = []
## Its sign, said each frame it stands: where it will strike, [from, to, half its width] (tiles), and how near the blow is, 0 to 1.
var marked: Array = []
var heat := 0.0
## THE WALL round a place, said each frame it stands: {mid (world), r (tiles), high (px)}. THE WAVE: {from, way (world), s (tiles it has come), high, wide (tiles, half of it), cols: how whole along it}.
var ring := {}
var wave := {}
var _split: ImageTexture = null
var _split_img: Image = null
var _view: SubViewport
var _paint: Node2D
var _over: Node2D
var _sheet: Polygon2D
var _skirts := {}
## (one material for the sheet, one for every strip of it; the strips that stand still)
var _mats: Array = []
var _planted: Array = []
## What blew it apart just now: [place on the small picture, how wide (its px), seconds since].
var blown: Array = []
## (the shadows of what stands in it, thrown on the ground: not seen while it lies)
var _shades: Array = []
var _slow := 0.0
var _whole := PackedFloat32Array()


## The clearing's own fog, made as the hero comes near: `m` the wolf.
static func of(m):
	if live != null and is_instance_valid(live):
		return live
	if m.mgr == null or m.mgr.hero == null or m.mgr.hero.monsters == null or m.mgr.stands == null:
		return null
	# (on his frozen lake: snow/wolf_mist.gd)
	if m.mgr.main != null and m.mgr.main.lake != null:
		live = m.mgr.main.lake.mist_of(m)
		return live
	var L = m.mgr.main.look if m.mgr.main != null else null
	if L == null or L.flat_layer == null:
		return null
	live = new()
	live._lay(m, L)
	return live


func _lay(m, L) -> void:
	name = "wolf_ground"
	mgr = m.mgr
	hero = mgr.hero
	look = L
	home = m.world
	# (the clearing: what may be walked on within ten tiles of its middle, reached from it, its edge soft)
	var open := {}
	var from := home
	var go: Array = [Vector2i(floori(home.x), floori(home.y))]
	open[go[0]] = true
	while not go.is_empty():
		var q: Vector2i = go.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var r: Vector2i = q + d
			if not open.has(r) and mgr.map.walkable(r.x, r.y) and Vector2(r - Vector2i(from)).length() < 8.5:
				open[r] = true
				go.append(r)
	# (its middle is the middle of what is open there, not where the wolf happens to lie)
	var sum := Vector2.ZERO
	for q in open:
		sum += Vector2(q) + Vector2(0.5, 0.5)
	home = sum / open.size()
	mid = Iso.to_screen(home.x, home.y).round()
	place = mgr.main.prison_anew
	var im := Image.create(GRID, GRID, false, Image.FORMAT_RGBA8)
	var lies := Image.create(GRID, GRID, false, Image.FORMAT_RGBA8)
	for y in GRID:
		for x in GRID:
			var s := mid + (Vector2(x + 0.5, y + 0.5) / GRID - Vector2(0.5, 0.5)) * SPAN
			var w := Vector2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5
			var off := w.distance_to(home)
			var far := 1.0 - smoothstep(6.2, 9.9, off)
			im.set_pixel(x, y, Color(far if open.has(Vector2i(floori(w.x), floori(w.y))) else 0.0, 0, 0, 1))
			lies.set_pixel(x, y, Color(_lies_at(w, off), 0, 0, 1))
	im.resize(GRID / 2, GRID / 2, Image.INTERPOLATE_BILINEAR)
	im.resize(SIDE, SIDE, Image.INTERPOLATE_CUBIC)
	_whole.resize(GRID * GRID)
	for y in GRID:
		for x in GRID:
			_whole[y * GRID + x] = clampf(im.get_pixel(x * 4 + 2, y * 4 + 2).r * 1.9, 0.0, 1.0)
	if place != null:
		# (it is seen further than it counts: from trunk to trunk)
		lies.resize(GRID / 2, GRID / 2, Image.INTERPOLATE_BILINEAR)
		lies.resize(SIDE, SIDE, Image.INTERPOLATE_CUBIC)
		im = lies
	_pictures(im)
	if place != null and place.head.has("more") and (place.head["more"] as Dictionary).has("den"):
		# (its own mist lies here now; its rock, its hollow and its stones are the den's: src/art/pinewood_things.ts)
		var den: Dictionary = place.head["more"]["den"]
		place.set("mist", false)
		rock = Vector2(den["rock"][0], den["rock"][1])
		hole = Vector2(den["hole"][0], den["hole"][1])
		stands_at = den["stands"]
	else:
		_old_out()
	if mgr.main.has_method("_arg") and mgr.main._arg("wolflow") == "1":
		low = true
	look.flat_layer.add_child(self)
	for i in 2:
		_mats.append(_mat(i == 1))
	_sheet = _poly(Rect2(mid - SPAN / 2.0 - Vector2(0, 140), SPAN + Vector2(0, 140)), _mats[0])
	_sheet.z_index = 0
	look.flat_layer.add_child(_sheet)
	if place != null:
		_plant(im)


## The small picture of it (where it lies: `im`), and all that is painted into that each frame.
func _pictures(im: Image) -> void:
	if _soft == null:
		var g := Gradient.new()
		# (a hole: bare in its middle, its rim the drifts' torn ends, half as wide as it is)
		g.offsets = PackedFloat32Array([0.0, 0.38, 1.0])
		g.colors = PackedColorArray([Color.WHITE, Color.WHITE, Color(1, 1, 1, 0)])
		_soft = GradientTexture2D.new()
		_soft.gradient = g
		_soft.fill = GradientTexture2D.FILL_RADIAL
		_soft.fill_from = Vector2(0.5, 0.5)
		_soft.fill_to = Vector2(1.0, 0.5)
		_soft.width = 64
		_soft.height = 64
		_edge = _soft.duplicate()
		var g1: Gradient = g.duplicate()
		# (its sign's: a clear shape)
		g1.offsets = PackedFloat32Array([0.0, 0.6, 1.0])
		_edge.gradient = g1
	if _heap == null:
		_heap = _soft.duplicate()
		var g2 := Gradient.new()
		# (round on top, not a spire)
		g2.offsets = PackedFloat32Array([0.0, 0.25, 0.5, 0.75, 1.0])
		g2.colors = PackedColorArray([Color.WHITE, Color(1, 1, 1, 0.94), Color(1, 1, 1, 0.68), Color(1, 1, 1, 0.24), Color(1, 1, 1, 0)])
		_heap.gradient = g2
	_view = SubViewport.new()
	_view.size = Vector2i(SIDE, SIDE)
	_view.disable_3d = true
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_view.render_target_clear_mode = SubViewport.CLEAR_MODE_ALWAYS
	add_child(_view)
	var back := Sprite2D.new()
	back.texture = ImageTexture.create_from_image(im)
	back.centered = false
	_view.add_child(back)
	_over = _Cuts.new()
	_over.g = self
	_over.up = true
	_over.material = CanvasItemMaterial.new()
	_over.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_view.add_child(_over)
	_paint = _Cuts.new()
	_paint.g = self
	_view.add_child(_paint)
	_view.move_child(_paint, _over.get_index())


## How much of it lies at `w`, `off` tiles from the middle: whole over the glade, then less and less between the trunks, as far as the glade's night reaches.
func _lies_at(w: Vector2, off: float) -> float:
	if place == null or not place.has_method("region_at"):
		return 1.0 - smoothstep(6.2, 9.9, off)
	var way := (w - home).angle()
	var k := clampf(1.0 - (off * (1.0 + 0.10 * sin(way * 5.0 + 1.0) + 0.06 * sin(way * 9.0)) - 10.5) / 7.5, 0.0, 1.0)
	return pow(k, 1.3) * smoothstep(0.0, 0.35, place.region_at(w).b)


## WHAT STANDS IN IT AND NEVER MOVES, stones, ferns, thorn trees and trunks: a strip of it before each, as wide as that is at its foot; those that stand in one row share one.
func _plant(im: Image) -> void:
	var sheet: Image = place._sheet.get_image()
	var feet: Array = []
	for n in mgr.stands.get_children():
		if not (n is Sprite2D and n.has_meta("anew") and n.region_enabled):
			continue
		var y: float = n.position.y
		var box := Rect2(n.position + n.offset, n.region_rect.size)
		var c := (Vector2(box.get_center().x, y) - mid) * Vector2(PX, PX * 2.0) + Vector2(SIDE, SIDE) / 2.0
		if c.x < 2.0 or c.y < 2.0 or c.x > SIDE - 3.0 or c.y > SIDE - 3.0 or im.get_pixelv(Vector2i(c)).r < 0.3:
			continue
		# (from where to where it stands: what of it is lower than the fog is high)
		var lo := INF
		var hi := -INF
		var at_ := Vector2i(n.region_rect.position)
		var rows := int(box.size.y)
		for j in range(maxi(0, rows - 1 - int(box.end.y - y) - 26), rows, 4):
			for i in range(0, int(box.size.x), 3):
				if sheet.get_pixel(at_.x + i, at_.y + j).a > 0.1:
					lo = minf(lo, box.position.x + i)
					hi = maxf(hi, box.position.x + i)
		if hi >= lo:
			feet.append([y, lo - 5.0, hi + 6.0, box.end.y - y])
	for k in place._movers:
		var m: Dictionary = place._movers[k]
		if m["shadow"] != null and (m["at"] as Vector2).distance_to(home) < 15.0:
			_shades.append(m["shadow"])
	feet.sort_custom(func(a, b): return a[0] < b[0])
	var rows_: Array = []
	for f in feet:
		var into = null
		for i in range(rows_.size() - 1, maxi(-1, rows_.size() - 24), -1):
			var q: Array = rows_[i]
			if f[0] - q[4] <= 4.0 and f[1] < q[2] + 24.0 and f[2] > q[1] - 24.0:
				into = q
				break
		if into == null:
			rows_.append([f[0], f[1], f[2], f[3], f[0]])
		else:
			into[0] = maxf(into[0], f[0])
			into[1] = minf(into[1], f[1])
			into[2] = maxf(into[2], f[2])
			into[3] = maxf(into[3], f[3])
	for q in rows_:
		var s := _poly(Rect2(q[1], -170.0, q[2] - q[1], 170.0 + maxf(4.0, q[3] + 3.0)), _mats[1])
		s.position = Vector2(0, q[0] + 0.55)
		mgr.stands.add_child(s)
		_planted.append(s)


## The old drifts of mist painted on its ground and the shaft of light over it, out (the look's own pieces of these two sizes, near it).
const OLD_MIST := Vector2(200, 80)
const OLD_SHAFT := Vector2(200, 320)


func _old_out() -> void:
	for n in look.floor_layer.get_children():
		if not ("gone" in n and "items" in n):
			continue
		var hid := false
		for i in n.items.size():
			var it: Array = n.items[i]
			if str(it[0]) != "" and look._pics.has(it[0]) and look._pics[it[0]]["rect"].size == OLD_MIST and (it[1] as Vector2).distance_to(mid) < 700.0:
				n.gone[i] = 1
				hid = true
		if hid:
			n.queue_redraw()
	for n in mgr.stands.get_children():
		if n is Sprite2D and n.region_enabled and n.region_rect.size == OLD_SHAFT and n.position.distance_to(mid) < 500.0:
			n.set_meta("wolf_out", true)
			n.self_modulate.a = 0.0


func _mat(strip: bool) -> ShaderMaterial:
	if _sh == null:
		_sh = Shader.new()
		_sh.code = CODE
	var s := ShaderMaterial.new()
	s.shader = _sh
	s.set_shader_parameter("cuts", _view.get_texture())
	s.set_shader_parameter("grain", load("res://assets/fx/wolf_billows.png"))
	s.set_shader_parameter("drift", load("res://assets/fx/wolf_drifts.png"))
	s.set_shader_parameter("glade", Vector4(home.x, home.y, 8.6, 0.0))
	s.set_shader_parameter("org", mid - SPAN / 2.0)
	s.set_shader_parameter("span", SPAN)
	s.set_shader_parameter("strip", strip)
	return s


func _poly(box: Rect2, s: ShaderMaterial) -> Polygon2D:
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([box.position, Vector2(box.end.x, box.position.y), box.end, Vector2(box.position.x, box.end.y)])
	p.material = s
	return p


func _exit_tree() -> void:
	_leave()
	if live == self:
		live = null


## World to the small picture.
func on(p: Vector2) -> Vector2:
	var s := Iso.to_screen(p.x, p.y) - mid
	return Vector2(s.x * PX + SIDE / 2.0, s.y * PX * 2.0 + SIDE / 2.0)


## How whole the fog is at `p`, 0 (bare ground, or none lies there) to 1: the same cuts, reckoned.
func at(p: Vector2) -> float:
	var q := on(p)
	var x := clampi(floori(q.x / 4.0), 0, GRID - 1)
	var y := clampi(floori(q.y / 4.0), 0, GRID - 1)
	var k := _whole[y * GRID + x] * amount
	for c in cuts:
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		var r := q.distance_to((c[0] as Vector2) + d * u)
		k *= 1.0 - _k(c) * clampf((float(c[2]) * _w(c) * 1.25 - r) / (float(c[2]) * 0.4), 0.0, 1.0)
	return k


## How much of a cut is still open, and how wide it still is.
static func _k(c: Array) -> float:
	return float(c[5]) * (1.0 - smoothstep(float(c[4]) + CLOSE * 0.35, float(c[4]) + CLOSE, float(c[3]))) * minf(1.0, float(c[3]) / 0.05 + 0.4)


static func _w(c: Array) -> float:
	return 1.0 - 0.6 * smoothstep(float(c[4]), float(c[4]) + CLOSE, float(c[3]))


# --- what cuts it ---

## Cut open from `a` to `b` (world), `r` tiles to either side. `whose`: a blow that goes on (a shot flying) draws its last cut longer.
func lane(a: Vector2, b: Vector2, r: float, stay := OPEN, whose = null) -> void:
	if amount < 0.05 or a.distance_to(home) > 14.0 and b.distance_to(home) > 14.0:
		return
	var A := on(a)
	var B := on(b)
	# (a tile is 45 of the floor's own px, so 13.9 of the small picture's)
	var W := maxf(4.5, r * 45.25 * PX)
	if whose != null:
		for i in range(cuts.size() - 1, maxi(-1, cuts.size() - 9), -1):
			var c: Array = cuts[i]
			if c[6] == whose and (c[1] as Vector2).distance_to(A) < W * 2.4 + 8.0:
				# (still going the same way: longer)
				var d0: Vector2 = c[1] - c[0]
				var d1: Vector2 = B - c[0]
				if d0.length() < 6.0 or absf(d0.angle_to(d1)) < 0.16:
					c[1] = B
					c[2] = maxf(c[2], W)
					c[3] = minf(c[3], 0.1)
					return
				break
	# (one laid where one of the same lies already: that one again)
	for c in cuts:
		if (c[0] as Vector2).distance_to(A) < 5.0 and (c[1] as Vector2).distance_to(B) < 5.0 and absf(float(c[2]) - W) < 4.0:
			c[3] = minf(c[3], 0.1)
			c[4] = maxf(c[4], stay)
			return
	if cuts.size() >= MOST:
		cuts.pop_front()
	cuts.append([A, B, W, 0.0, stay, 1.0, whose])


## Every blow of the hero's that breaks what stands about breaks the fog (hero.gd _break_props): `r` tiles round `p`, by his move `i`.
func struck(i: int, p: Vector2, r: float) -> void:
	var fire: bool = hero != null and hero.loadout != null and str(hero.loadout.r(i).get("element", "")) == "fire"
	if r >= 1.0:
		blow(p, r)
		lane(p, p, r * (1.1 if fire else 0.92), OPEN * (1.6 if fire else 1.0))
	else:
		# (a stroke's own lane is told by its swing; a shot's furrow is one, however many steps it flies)
		lane(p, p, maxf(0.62, r), OPEN * (1.6 if fire else 1.0), "m%d" % i)


## What the rules tell the looks (fx.gd event): what else of his goes through it.
const ROUNDS := {"roar": 0.9, "shrapnel": 0.8, "blaze": 1.1, "pyre": 1.1, "curse": 0.8, "tar": 0.7}


func told(e: Dictionary) -> void:
	match str(e.get("t", "")):
		"swing":
			var a := Vector2(e["x"], e["y"])
			var way := Vector2(e["dx"], e["dy"])
			lane(a + way * 0.35, a + way * (float(e["reach"]) + 0.9), 0.7)
		"beam":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), maxf(0.6, float(e["w"])), OPEN, "beam")
		"arc":
			if not e.get("sky", false):
				lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), 0.45, OPEN * 0.7)
		"golemShot":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), 0.55)
		"golemCharged":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), maxf(0.45, float(e["r"]) * 0.8))
		"teslaZap":
			var from := Vector2(e["x"], e["y"])
			for q in e["to"]:
				var to := Vector2(q["x"], q["y"])
				lane(from, to, 0.45, OPEN * 0.7)
				from = to
		"hellwave":
			var a := Vector2(e["x"], e["y"])
			lane(a, a + Vector2(e["dx"], e["dy"]) * float(e["far"]), 0.6, OPEN * 1.6)
		"damning":
			for q in e["at"]:
				var c: Vector2 = q if q is Vector2 else Vector2(q["x"], q["y"])
				lane(c, c, 0.8, OPEN * 1.4)
		"burst":
			if float(e.get("r", 0.0)) > 0.0:
				var fire: bool = str(e.get("el", "")) == "fire"
				var c := Vector2(e["x"], e["y"])
				lane(c, c, float(e["r"]) * (1.1 if fire else 0.9), OPEN * (1.6 if fire else 1.0))
		_:
			if ROUNDS.has(e.get("t", "")) and float(e.get("r", 0.0)) > 0.0:
				var c := Vector2(e["x"], e["y"])
				lane(c, c, float(e["r"]) * float(ROUNDS[e["t"]]), OPEN * 1.3)


## Is what cuts it cutting it at `p` now (his blow, this very moment), `r` tiles off at most?
func cut_now(p: Vector2, r: float) -> bool:
	var q := on(p)
	for c in cuts:
		if float(c[3]) > 0.12:
			continue
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		if q.distance_to((c[0] as Vector2) + d * u) < float(c[2]) + r * 45.25 * PX:
			return true
	return false


## All that is open closes now (its wave has gone over it): as if its time were up.
func heal() -> void:
	for c in cuts:
		c[3] = maxf(float(c[3]), float(c[4]) + CLOSE * 0.4)


## A GREAT BLOW BLOWS IT APART, for a moment: thrown up in a ring that runs outward, bare behind it.
func blow(p: Vector2, r: float) -> void:
	var q := on(p)
	for b in blown:
		if float(b[2]) < 0.12 and (b[0] as Vector2).distance_to(q) < 12.0:
			return
	if amount > 0.3 and p.distance_to(home) < 12.0 and blown.size() < 4:
		blown.append([q, r * 45.25 * PX, 0.0])


# --- what raises it: said each frame it does ---

## A hump `up` world px high at `p`, `wide` tiles either way along `way`, `deep_` across it.
func hump(p: Vector2, wide: float, deep_: float, up: float, way := Vector2(1, 0)) -> void:
	raised.append([on(p), wide * 45.25 * PX, deep_ * 45.25 * PX, up, on(p + way) - on(p)])


## WHERE IT WILL STRIKE: from `a` to `b` (world), `r` tiles to either side; `k`: how near the blow is. The fog draws back there to the bare ground, no further.
func mark(a: Vector2, b: Vector2, r: float, k: float) -> void:
	marked.append([on(a), on(b), r * 45.25 * PX * 1.18, k])
	heat = maxf(heat, k)


## How far it is cut open at `p` (0: not at all), whether fog ever lay there or not.
func opened(p: Vector2) -> float:
	var q := on(p)
	var k := 1.0
	for c in cuts:
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		k *= 1.0 - _k(c) * clampf((float(c[2]) * _w(c) * 1.25 - q.distance_to((c[0] as Vector2) + d * u)) / (float(c[2]) * 0.4), 0.0, 1.0)
	return 1.0 - k


## Pressed down at `p`, `r` tiles round, `k` of it.
func part(p: Vector2, r: float, k: float) -> void:
	parted.append([on(p), r * 45.25 * PX, k])


class _Cuts extends Node2D:
	var g
	var up := false

	func _draw() -> void:
		if up and g.icy:
			# (on the ice what he cuts is open down to it: how far, green)
			for c in g.cuts:
				_lane(c[0], c[1], float(c[2]) * g._w(c) * 1.35, Color(0, g._k(c), 0), g._edge)
			for q in g.marked:
				_lane(q[0], q[1], q[2], Color(0, 0, 1), g._edge)
			return
		if up:
			for q in g.raised:
				var a: float = (q[4] as Vector2).angle()
				draw_set_transform(q[0], a, Vector2(float(q[1]), float(q[2])) / 32.0)
				draw_texture(g._heap, Vector2(-32, -32), Color(0, float(q[3]) / UP, 0))
			for b in g.blown:
				var u := float(b[2]) / BLOWN
				var out := float(b[1]) * (1.1 + 1.0 * sqrt(u)) + 6.0
				for i in 14:
					var a := i * TAU / 14.0 + float(b[1])
					draw_set_transform((b[0] as Vector2) + Vector2.from_angle(a) * out * (1.0 + 0.12 * sin(i * 2.7)), a, Vector2(out * 0.30, out * 0.46) / 32.0)
					draw_texture(g._heap, Vector2(-32, -32), Color(0, (17.0 + 6.0 * sin(i * 1.9)) * (1.0 - u) * minf(1.0, u * 8.0) / UP, 0))
			draw_set_transform(Vector2.ZERO)
			for q in g.marked:
				_lane(q[0], q[1], q[2], Color(0, 0, 1), g._edge)
			return
		if g.amount < 1.0:
			draw_set_transform(Vector2.ZERO)
			draw_rect(Rect2(0, 0, SIDE, SIDE), Color(0, 0, 0, 1.0 - g.amount))
		for b in g.blown:
			var u := float(b[2]) / BLOWN
			var r := float(b[1]) * (1.5 + 1.3 * sqrt(u)) / 32.0
			draw_set_transform(b[0], 0.0, Vector2(r, r))
			draw_texture(g._soft, Vector2(-32, -32), Color(0, 0, 0, 0.95 * (1.0 - u * u)))
		for q in g.parted:
			var r := float(q[1]) * 1.2 / 32.0
			draw_set_transform(q[0], 0.0, Vector2(r, r))
			draw_texture(g._soft, Vector2(-32, -32), Color(0, 0, 0, float(q[2])))
		for c in g.cuts:
			var k: float = g._k(c)
			if k <= 0.0:
				continue
			_lane(c[0], c[1], float(c[2]) * g._w(c) * 1.62, Color(0, 0, 0, k), g._soft)
		for q in g.marked:
			_lane(q[0], q[1], float(q[2]) * 1.12, Color(0, 0, 0, smoothstep(0.0, 0.45, float(q[3]))), g._edge)

	func _lane(a: Vector2, b: Vector2, w: float, col: Color, by: Texture2D) -> void:
		var d: Vector2 = b - a
		var L := d.length()
		draw_set_transform(a, d.angle() if L > 0.01 else 0.0, Vector2.ONE)
		draw_texture_rect_region(by, Rect2(-w, -w, w, w * 2.0), Rect2(0, 0, 32, 64), col)
		if L > 0.01:
			draw_texture_rect_region(by, Rect2(0, -w, L, w * 2.0), Rect2(31.5, 0, 1, 64), col)
		draw_texture_rect_region(by, Rect2(L, -w, w, w * 2.0), Rect2(32, 0, 32, 64), col)


# --- each frame ---

func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	t += dt
	var near: bool = hero.world.distance_to(home) < 22.0
	visible = near
	_sheet.visible = near
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS if near else SubViewport.UPDATE_DISABLED
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt
		if float(cuts[i][3]) > float(cuts[i][4]) + CLOSE:
			cuts.remove_at(i)
	for i in range(blown.size() - 1, -1, -1):
		blown[i][2] += dt
		if float(blown[i][2]) > BLOWN:
			blown.remove_at(i)
	for s in _planted:
		s.visible = near and amount > 0.05
	for s in _shades:
		if is_instance_valid(s):
			s.visibility_layer = 0 if near and amount > 0.4 else 1
	if not near:
		return
	# (a phone that cannot keep up: the frames of the last two seconds)
	_slow = maxf(0.0, _slow + (dt if dt > 0.030 and dt < 0.2 else -dt * 0.5))
	if _slow > 2.0 and OS.has_feature("mobile"):
		low = true
	var top := 1.05 * DEEP * deep + (30.0 if not blown.is_empty() else 0.0)
	for q in raised:
		top = maxf(top, 1.05 * DEEP * deep + float(q[3]) * 1.12)
	if not ring.is_empty():
		top = maxf(top, float(ring["high"]) * 1.1)
	if not wave.is_empty():
		top = maxf(top, float(wave["high"]) * 1.08)
		var cols: Array = wave["cols"]
		if _split_img == null or _split_img.get_width() != cols.size():
			_split_img = Image.create(cols.size(), 1, false, Image.FORMAT_R8)
			_split = null
		for i in cols.size():
			_split_img.set_pixel(i, 0, Color(float(cols[i]), 0, 0))
		if _split == null:
			_split = ImageTexture.create_from_image(_split_img)
		else:
			_split.update(_split_img)
	for s in _mats:
		_give(s, top)
	_skirt("hero", hero.world, 64.0)
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_to(home) < 11.0:
			_skirt(m.get_instance_id(), m.world, 190.0 if m.kind == "mistwolf" else 60.0)
	if hero.kit != null and hero.kit.get("golems") != null:
		for g in hero.kit.golems:
			_skirt("golem%s" % g["id"], Vector2(g["x"], g["y"]), 60.0)
	for q in before:
		_skirt(q[0], q[1], q[2])
	before = []
	# (and the wolves that run in its wave: wolf_fight.gd)
	for w in runners:
		if is_instance_valid(w) and w.visible:
			_skirt(w.get_instance_id(), Iso.to_world(w.position), 120.0)
	for k in _skirts.keys():
		if _skirts[k][1] != Engine.get_process_frames():
			_skirts[k][0].queue_free()
			_skirts.erase(k)
	if place == null:
		_moonlight(near)
	elif place.has_method("hushed"):
		place.hushed(dusk)
		place.beam_on = false
		place.uncast = [hero] if amount > 0.4 and hero.world.distance_to(home) < 9.0 else []
	_over.queue_redraw()
	_paint.queue_redraw()


## Before the wolf says what it does this frame (wolf_fight.gd).
func fresh() -> void:
	raised.clear()
	parted.clear()
	marked.clear()
	heat = 0.0
	ring = {}
	wave = {}


func _give(s: ShaderMaterial, top: float) -> void:
	s.set_shader_parameter("clock", t)
	s.set_shader_parameter("deep", DEEP * deep)
	s.set_shader_parameter("top", top)
	s.set_shader_parameter("heat", heat)
	if ring.is_empty():
		s.set_shader_parameter("ring", Vector4.ZERO)
	else:
		var q := Iso.to_screen(ring["mid"].x, ring["mid"].y)
		s.set_shader_parameter("ring", Vector4(q.x, q.y, float(ring["r"]) * 45.25, ring["high"]))
	if wave.is_empty():
		s.set_shader_parameter("roll", Vector4.ZERO)
	else:
		s.set_shader_parameter("wave", Vector4(wave["from"].x, wave["from"].y, wave["way"].x, wave["way"].y))
		s.set_shader_parameter("roll", Vector4(wave["s"], wave["high"], wave["wide"], 1.0))
		s.set_shader_parameter("split", _split)
	s.set_shader_parameter("dusk", dusk)
	s.set_shader_parameter("full", 0.0 if low else 1.0)


## THE CLEARING BY MOONLIGHT: what the wood is painted with goes blue and dark as he comes into it; whoever moves in it, and the fog, keep their own colours.
const NIGHT := Color(0.56, 0.68, 1.0)
var _dusk := 0.0


func _moonlight(_near: bool) -> void:
	var k := 1.0 - smoothstep(9.0, 17.0, hero.world.distance_to(home))
	k *= amount if amount < 1.0 and not hero.alive else 1.0
	_dusk = k
	var c := Color.WHITE.lerp(NIGHT, k)
	look.floor_layer.modulate = c
	var s = mgr.stands
	s.modulate = c
	var own := Color(1.0 / c.r, 1.0 / c.g, 1.0 / c.b)
	_keep(hero, own)
	for m in mgr.list:
		if is_instance_valid(m):
			_keep(m, own)
	for q in _skirts:
		_keep(_skirts[q][0], own)


func _keep(n: CanvasItem, own: Color) -> void:
	n.modulate = Color(own.r, own.g, own.b, n.modulate.a)


func _leave() -> void:
	if place != null:
		if is_instance_valid(place):
			place.set("mist", true)
			for s in _shades:
				if is_instance_valid(s):
					s.visibility_layer = 1
			if place.has_method("hushed"):
				place.hushed(0.0)
				place.beam_on = true
				place.uncast = []
		return
	if look != null and is_instance_valid(look) and look.floor_layer != null:
		look.floor_layer.modulate = Color.WHITE
	if mgr != null and is_instance_valid(mgr) and is_instance_valid(mgr.stands):
		mgr.stands.modulate = Color.WHITE
	if hero != null and is_instance_valid(hero):
		_keep(hero, Color.WHITE)


## The strip of it before one who moves in it, at `p`, `wide` world px to either side.
func _skirt(who, p: Vector2, wide: float) -> void:
	var g = _skirts.get(who)
	if g == null:
		# (as far below its foot as its paws reach; no further, or it lies over the pines before the glade)
		var q := _poly(Rect2(-wide, -170.0, wide * 2.0, 184.0 + maxf(0.0, wide - 80.0) * 0.45), _mats[1])
		mgr.stands.add_child(q)
		g = [q, 0]
		_skirts[who] = g
	g[1] = Engine.get_process_frames()
	g[0].position = Iso.to_screen(p.x, p.y).round() + Vector2(0, 0.6)
