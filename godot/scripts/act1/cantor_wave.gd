## A WAVE OF SAND (the Cantor's: act1/cantor_fight_fx.gd): a ring of it, or a piece of a ring, running out over the ground from where he sang. One shader for all his sound does to the sand:
## the low ring under the bell, the ridges of his strokes, the three fronts of his shout as high as a man, the sheet the whirling bell ploughs up, the great wall of his last note.
##   IT STANDS UP: a profile (a steep hollow face, a crest thrown forward over it, a back that falls away in long streaks) marched dot by dot from the near side to the far, so that it hides
##   what is behind it. It is drawn in slices among what stands on the floor, each in the painter's order by the place it stands on: the figures are before it and behind it as they are in truth.
##   IT ENDS WHERE THE SAND ENDS: at the canyon's wall, or the rim, whichever way that is: there it heaps up and sinks (`ends`: how far it is, a hundred and more ways round).
##   A STONE BREAKS IT: behind each of `lee` there is none of it.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const N := 256
## (its tones, darkest first: out of the gorge's own sand and the violet of its shade)
const SAND: Array[Color] = [Color8(74, 44, 60), Color8(110, 68, 80), Color8(142, 92, 88), Color8(178, 124, 100), Color8(212, 158, 116), Color8(238, 196, 146), Color8(254, 230, 186)]

const CODE := """
shader_type canvas_item;
uniform bool shade = false;   // its shade on the bare ground, under all that stands
uniform vec2 c;               // its middle, tiles
uniform float R = 3.0;        // where its foremost edge is
uniform float high = 14.0;    // its crest, dots
uniform float steep = 0.16;   // how far from its foot to its crest, tiles
uniform float back = 0.8;     // and from the crest back down, tiles
uniform float lip = 0.0;      // how far its crest is thrown forward, tiles
uniform float spray = 0.0;    // how high grains fly off its crest, dots
uniform float lines = 90.0;   // how many lines run up it, all round
uniform float seed = 0.0;
uniform float t = 0.0;
uniform float k = 1.0;        // how much of it is left (it sinks)
uniform float near = 1.0;     // how high it is on the side toward us, a share
uniform float speed = 7.0;
uniform vec2 way = vec2(1.0, 0.0);
uniform float half_ = 4.0;    // to either side of its way, radians (over 3.2: all round)
uniform float broad = 99.0;   // and tiles
uniform float runs = 0.0;     // (1: a piece of the ring, its two ends run low into the sand)
uniform float tail = 0.0;     // (a plough's: it stands only behind what runs round: so many radians of it, behind `lead`, which goes the way `turn`)
uniform float lead = 0.0;
uniform float turn = 1.0;
uniform float rag = 0.0;      // how far it is torn into streaks, 0 to 1
uniform float lit = 0.5;      // so many tones lighter its back
uniform float sheets = 0.0;   // (1, the great wall of his last note: its inner side three great sheets of sand that slide over one another as it turns, its crest in clumps)
uniform vec4 lee[4];          // behind a stone: which way, how far, half how broad (tiles), on
uniform sampler2D round_ : filter_linear, repeat_enable;  // round it: how far to the end of the sand (16 tiles), how high its crest, how far its edge runs ahead, how far its lip
uniform vec3 sand[7] : source_color;
varying vec2 px;
varying vec2 piece;           // which way this slice of it begins, how wide it is
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nr(float a, float n, float s) { float x = (a / 6.28318 + 0.5) * n, i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h1(vec2(mod(i, n), s)), h1(vec2(mod(i + 1.0, n), s)), f); }
float n1(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(h1(vec2(i, s)), h1(vec2(i + 1.0, s)), f); }
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
float off(float x, float y) { return abs(mod(x - y + 3.14159, 6.28318) - 3.14159); }
// ITS CREST BREAKS IN CLUMPS (`sheets`): round heads of it, great ones and small ones between them, each swelling and going under in its own time: how high one stands over the crest (a share of it),
// where in it this is (-1 its left end, 1 its right)
vec2 clump(float a) {
	vec2 best = vec2(0.0);
	for (int i = 0; i < 2; i++) {
		float n = i == 0 ? 19.0 : 43.0, x = (a / 6.28318 + 0.5) * n + 0.35 * t * (i == 0 ? 1.0 : 1.6) + float(i) * 0.37, c0 = mod(floor(x), n), f = (fract(x) - 0.5) * 2.0;
		float own = h1(vec2(c0, seed + 61.0 + float(i))), wide = 0.62 + 0.38 * own, life = 0.55 + 0.45 * sin(t * (4.0 + 3.0 * own) + 6.28 * h1(vec2(c0, seed + 67.0))), high1 = (i == 0 ? 0.24 : 0.11) * (0.3 + 0.7 * own) * life * sqrt(max(0.0, 1.0 - (f / wide) * (f / wide)));
		if (high1 > best.x) { best = vec2(high1, f / wide); }
	}
	return best;
}
// ONE OF ITS SHEETS: how far (dots) this is from its free edge, which climbs aslant from the wall's foot to its crest the way it turns (less than 0: the sheet lies here); how far in it is from there,
// a share of its whole breadth (its other edge is torn into tongues that trail behind); and a line in it now and then, broken, along the way it slides (-1 a dark one, 1 a light one)
vec3 sheet(float a, float up, float n, float wide, float slant, float s, float spin) {
	float x = a / 6.28318 * n + s - t * spin * n / 6.28318 + slant * up + 0.07 * (n1(up * 2.6 + 11.0 * s, seed + 51.0) - 0.5) + 0.022 * (n1(up * 15.0 + 5.0 * s - t * 2.0, seed + 53.0) - 0.5);
	float f = fract(x), all_ = 6.28318 / n * R * 27.0, in_ = (wide - f) / wide;
	if (f < wide && f < wide * (0.05 + 0.30 * pow(n1(up * 9.0 + 3.0 * s, seed + 55.0), 1.6) + 0.10 * n1(up * 31.0 + s, seed + 57.0))) { return vec3(99.0, 1.0, 0.0); }
	float ln = 0.0;
	for (int i = 0; i < 5; i++) {
		float at_ = 0.10 + 0.15 * float(i) + 0.07 * (n1(up * 3.3 + float(i) * 7.0, seed + 59.0 + s) - 0.5), there = smoothstep(0.44, 0.74, n1(up * 3.1 + float(i) * 13.0 + t * 1.1, seed + 63.0 + s));
		if (abs(in_ - at_) * wide * all_ < 4.6 * there && there > 0.15) { ln = i == 1 || i == 4 ? 1.0 : -1.0; }
	}
	return vec3((f - wide) * all_, in_, ln);
}
// which way round, how far behind its foremost edge, how high its crest is here (0: none of it), how far its lip is thrown
// (`all_`: beyond this slice too, for the light on it)
vec4 where(vec2 g, bool all_) {
	vec2 d = tile(g) - c;
	float r = length(d);
	if (r > R + lip * 1.4 + 0.3 || r < 0.05) { return vec4(0.0); }
	float a = atan(d.y, d.x);
	if (!all_ && mod(a - piece.x + 12.56637, 6.28318) >= piece.y) { return vec4(0.0); }
	vec4 q = textureLod(round_, vec2(a / 6.28318 + 0.5, 0.5), 0.0);
	float end = q.r * 16.0, late = (R - end) / speed, here = min(R + (q.b - 0.5) * min(0.8, 0.18 * R), end), s = here - r;
	if (s < -lip * 1.4 - 0.1 || s > steep + back) { return vec4(0.0); }
	float h = high * k * q.g;
	// (at the rock it heaps up, and sinks)
	if (late > 0.0) { h *= (1.0 + (runs > 0.5 ? 0.12 : 0.4) * sin(min(1.0, late * 5.0) * 3.14159)) * clamp(1.0 - (late - 0.12) / 0.36, 0.0, 1.0); }
	h *= mix(1.0, near, smoothstep(-0.1, 0.8, (d.x + d.y) * 0.7071 / r));
	if (half_ < 3.2) { float u = off(a, atan(way.y, way.x)) / half_; h *= runs > 0.5 ? pow(clamp(1.0 - u * u, 0.0, 1.0), 1.15) : sqrt(clamp(1.0 - u * u * u, 0.0, 1.0)); }
	if (broad < 50.0) { float u = abs(dot(d, vec2(-way.y, way.x))) / broad; h *= sqrt(clamp(1.0 - u * u * u, 0.0, 1.0)); }
	if (tail > 0.0) { float b = mod((lead - a) * turn, 6.28318); h *= b > tail ? 0.0 : smoothstep(0.0, 0.14, b) * pow(1.0 - b / tail, 0.7); h *= smoothstep(b / tail - 0.72, b / tail - 0.32, nr(a, lines * 0.7, seed + 41.0)); }
	// (torn in broad pieces and narrow ones: all of one width they were a comb)
	if (rag > 0.0) { h *= smoothstep(rag - 0.25, rag + 0.05, 0.62 * nr(a, lines * 0.19, seed + 43.0) + 0.5 * nr(a, lines * 0.47, seed + 47.0) - 0.06); }
	for (int i = 0; i < 4; i++) { if (lee[i].w > 0.5) { float o = off(a, lee[i].x); if (o < 1.2) { float al = r * cos(o) - lee[i].y; h *= al > -0.35 && al < 2.7 ? smoothstep(0.0, 0.35, r * sin(o) - lee[i].z * (1.0 - 0.18 * max(0.0, al))) : 1.0; } } }
	return vec4(a, s, h, lip * (0.45 + 1.1 * q.a));
}
float prof(vec4 w, float s) {
	if (s <= 0.0 || s > steep + back) { return 0.0; }
	// (its clumps stand on the crest alone, not down its whole side)
	if (sheets > 0.5 && abs(s - steep) < 0.34) { float o = (s - steep) / 0.17; return w.z * ((s < steep ? pow(s / steep, 0.6) : pow(1.0 - (s - steep) / back, 1.8)) + clump(w.x).x * exp(-o * o)); }
	if (s < steep) { return w.z * pow(s / steep, 0.6); }
	return w.z * pow(1.0 - (s - steep) / back, 1.8);
}
float over(vec4 w, float z) { float u = clamp(z / max(1.0, high), 0.0, 1.0); return w.y + w.w * u * u; }
float side(vec4 w, float z) { return w.z <= 0.0 ? 0.0 : prof(w, over(w, z)); }
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; piece = UV; }
void fragment() {
	vec2 p = floor(px) + 0.5;
	vec2 m = vec2((c.x - c.y) * 32.0, (c.x + c.y) * 16.0), e = p - m;
	if (shade) {
		// (down and to the right of it, on the bare sand)
		float sh = 0.0;
		for (int i = 1; i <= 5; i++) { float l = float(i) * high * k * 0.2; sh = max(sh, step(l * 0.55 + 0.7, side(where(p - vec2(l, l * 0.35), true), 0.0))); }
		if (sh < 0.5 || side(where(p, true), 0.0) > 1.0) { discard; }
		COLOR = vec4(sand[1], 0.5);
	} else {
		// (only that much of the way toward us is walked on which any of it can stand: its near half, then its far half)
		float top = high * 1.4 * k + spray, x2 = (e.x / 45.2548) * (e.x / 45.2548), ro = R + lip * 1.4 + 0.3, ri = max(0.0, min(R, ro) - steep - back - 0.4), yo = 22.6274 * sqrt(max(0.0, ro * ro - x2)), yi = ri * ri > x2 ? 22.6274 * sqrt(ri * ri - x2) : 0.0;
		if (ro * ro < x2) { discard; }
		float hit = -1.0, fine = 0.0, was_ = -99.0, gap = 99.0, pace = high > 40.0 ? 2.0 : 1.0; vec4 gw = vec4(0.0);
		// (the end of the sand may lie far within: then all that is within has to be looked at)
		for (int side_ = 0; side_ < 2 && hit < 0.0; side_++) {
			float from = min(top, (side_ == 0 ? yo : -yi) - e.y), to = max(0.0, (side_ == 0 ? 0.0 : -yo) - e.y);
			from = ceil(from);
			// (every second dot of the ground: the same ones for one row as for the next, else its spray stands in lines)
			if (pace > 1.0 && mod(floor(p.y) + from, 2.0) > 0.5) { from += 1.0; }
			// (low down every dot, else its low ends stand in lines)
			for (float z = from; z >= to; z -= z > 9.0 ? pace : 1.0) {
				vec4 w = where(p + vec2(0.0, z), false);
				if (w.z <= 0.0) { was_ = -99.0; continue; }
				float h = prof(w, over(w, z));
				if (h > z + 0.4) {
					// (come upon from within the wall: back out toward us to its skin; and if that is another slice's, this was the cut side of this one, and the other covers it)
					if (sheets > 0.5) {
						float y = z + pace, hb; vec4 b_ = where(p + vec2(0.0, y), true); hb = prof(b_, over(b_, y));
						if (b_.z > 0.0 && hb > y + 0.4) {
							for (int j = 0; j < 90 && b_.z > 0.0 && hb > y + 0.4; j++) { y += pace; b_ = where(p + vec2(0.0, y), true); hb = prof(b_, over(b_, y)); }
							// (where the look itself began within it no other slice has seen it)
							bool begun = z > from - 0.5;
							z = y - pace; was_ = -99.0; w = where(p + vec2(0.0, z), begun);
							if (w.z <= 0.0) { discard; }
							h = prof(w, over(w, z));
						}
					}
					hit = z; fine = z + (was_ > -90.0 && pace > 1.0 ? pace * clamp((h - z) / max(0.01, h - z - was_), 0.0, 1.0) : 0.0);
					break;
				}
				was_ = h - z;
				if (h > 0.0 && z - h < gap && w.y < steep + back * 0.12) { gap = z - h; gw = w; }
			}
		}
		if (hit < 0.0) {
			// (grains that fly off its crest: they hang back behind it)
			vec2 cell = floor(vec2(gw.x * R * 45.0 / 3.0, gap / 3.0 - t * 14.0));
			// (off the great wall's whole clods of it, round, lit from up on the left; the grains only between them)
			float clod = -1.0;
			// (and none where only this slice of it ends: the next one stands there)
			if (sheets > 0.5) { float in_ = mod(gw.x - piece.x + 12.56637, 6.28318); if (min(in_, piece.y - in_) * R * 45.0 < 3.0) { discard; } }
			if (sheets > 0.5 && gap < spray * 1.3 && gw.z > high * 0.35) {
				vec2 q2 = vec2(gw.x * R * 45.0, gap - t * 34.0) / 11.0, c2 = floor(q2), f2 = fract(q2) - 0.5 - 0.22 * (vec2(h1(c2 + 7.0), h1(c2 + 8.0)) - 0.5);
				float r2 = 0.42 * h1(c2 + 9.0) * (1.0 - 0.75 * gap / (spray * 1.3));
				if (h1(c2 + seed + 6.0) > 0.52 && r2 > 0.13 && length(f2) < r2) { clod = dot(f2, vec2(-0.6, 0.8)) / r2; }
			}
			if (clod > -1.0) { COLOR = vec4(sand[clod > 0.35 ? 6 : clod > -0.25 ? 5 : 3], 1.0); }
			else if (spray <= 0.0 || gap > spray || gw.z < high * 0.35 || h1(cell + seed) < (sheets > 0.5 ? 0.80 : 0.62) + 0.38 * gap / spray) { discard; }
			else { COLOR = vec4(sand[h1(cell + 5.0) > 0.5 ? 6 : 5], 1.0); }
		} else {
			vec2 g = p + vec2(0.0, hit), d = tile(g) - c;
			if (pace > 1.0 && hit > 8.0) { vec4 w1 = where(g + vec2(0.0, 1.0), true); if (w1.z > 0.0 && prof(w1, over(w1, hit + 1.0)) > hit + 1.4) { hit += 1.0; g.y += 1.0; } }
			vec4 w = where(g, true);
			float s = over(w, hit), up = hit / max(1.0, w.z), q;
			// (which way its face looks, over the picture)
			vec2 o = normalize(vec2((d.x - d.y) * 2.0, d.x + d.y));
			float sun = dot(o, normalize(vec2(-0.86, -0.5)));
			// (the lines of its run: tapered, broken, no two alike)
			float line = nr(w.x, lines, seed + 23.0), brk = n1(up * 2.4 + 9.0 * h1(vec2(floor(w.x * lines / 6.28318), 3.0)) - t * 3.0, seed + 29.0);
			if (s < steep * 1.02) {
				// ITS FACE: hollow. Light at the lip, darkest just under it, a little light again at its foot where it rolls
				q = 1.7 + 1.5 * sun - 1.5 * smoothstep(0.35, 0.8, up) + 0.8 * smoothstep(0.35, 0.0, up) + 0.5 * (nr(w.x, lines * 0.33, seed + 37.0) - 0.5);
				// (sand pours off the lip before it: streaks that fall, each pointed at its lower end)
				float cell = floor(w.x * lines * 1.2 / 6.28318), across = abs(fract(w.x * lines * 1.2 / 6.28318) - 0.5) * 2.0;
				float lo = 1.0 - 1.6 * fract(h1(vec2(cell, seed + 3.0)) + t * 1.2), hi = lo + 0.25 + 0.4 * h1(vec2(cell, seed + 4.0));
				// (some five dots wide at the most, however large the ring has grown)
				float slim = clamp(lines / (R * 47.0), 0.12, 1.0);
				if (up > lo && up < hi && across < slim * smoothstep(lo, lo + 0.25, up) * smoothstep(hi, hi - 0.12, up) && h1(vec2(cell, seed + 5.0)) > 0.35) { q += 1.5; }
				float edge = 0.86 - 0.22 * nr(w.x, lines * 0.7, seed + 31.0);
				if (up > edge) { q = 5.1 + 0.9 * sun + (up > 0.95 ? 0.9 : 0.0); }
				q = max(q, 0.0);
			} else {
				// ITS BACK: it falls away behind, in long streaks
				float l = side(where(g - vec2(2.0, 0.0), true), hit), r = side(where(g + vec2(2.0, 0.0), true), hit), u = side(where(g - vec2(0.0, 2.0), true), hit), dn = side(where(g + vec2(0.0, 2.0), true), hit);
				vec3 nn = normalize(vec3(clamp(l - r, -9.0, 9.0) / 4.0, clamp(u - dn, -14.0, 14.0) / 8.0, 0.75));
				// (lifted only where it lies in the shade; full in the light it keeps its darker streaks, else it is a cloth)
				float sunny = dot(nn, normalize(vec3(-0.62, -0.34, 0.62))), bright = smoothstep(0.25, 0.8, sunny), cut = smoothstep(0.25, 0.6, brk);
				q = min(2.2 + lit * (1.0 - bright) + 2.7 * sunny + 0.7 * up, 4.9) + (line > mix(1.0, 0.58, cut) ? 0.9 : 0.0) - (line < mix(0.0, 0.34 + 0.12 * bright, cut) ? 0.9 + 0.9 * bright : 0.0);
				if (up > 0.93) { q = 6.0; }
				if (sheets > 0.5) {
					// GREAT SHEETS OF IT, each in one tone, the upper lighter; a lit rim along the free edge of each, its shade on the one under it. No line in them but where one tears
					vec4 wf = where(p + vec2(0.0, fine), true); if (wf.z <= 0.0) { wf = w; }
					vec2 cl = clump(wf.x);
					float u1 = clamp(fine / max(1.0, wf.z), 0.0, 1.4), v1 = min(1.3, fine / (high * k * 0.86)), form = 2.7 + 1.35 * smoothstep(-0.7, 0.75, -sun), A, B;
					vec3 sa = sheet(wf.x, v1, 2.0, 0.46, 0.31, 0.13, 1.7), sb = sheet(wf.x, v1, 3.0, 0.54, 0.44, 0.57, 0.9);
					A = sa.x; B = sb.x;
					float frays = n1(v1 * 5.0 + 3.0, seed + 71.0), tears = step(0.45, nr(wf.x, lines * 1.3, seed + 23.0));
					if (A < 0.0) { q = form + 1.0 + 0.9 * sa.z + (A > -5.0 ? 1.2 : 0.0) - (A > -34.0 * frays && A < -5.0 && tears < 0.5 ? 1.0 : 0.0); }
					else {
						q = B < 0.0 ? form - 0.05 + 0.9 * sb.z + (B > -5.0 ? 1.1 : 0.0) - (B > -26.0 * frays && B < -5.0 && tears < 0.5 ? 0.9 : 0.0) : form - 1.15 - (B < 10.0 + 8.0 * frays ? 0.9 : 0.0);
						if (A < 13.0 + 11.0 * frays) { q -= 1.1; }
					}
					// (torn low, it is all streaks)
					if (wf.z < high * k * 0.52) { q += tears > 0.5 ? 0.4 : -0.7; }
					// (the clumps on its crest: lit from up on the left, their own shade under them)
					if (cl.x > 0.02 && u1 > 0.95) { float y = (u1 - 1.0) / cl.x, l1 = 0.75 * y - 0.6 * cl.y; q = u1 < 1.0 ? min(q - 0.6, 2.6) : l1 > 0.55 ? 6.0 : l1 > 0.05 ? 5.2 : l1 > -0.35 ? 4.3 : 3.2; }
					else if (u1 > 0.97) { q = 6.0; }
				}
			}
			COLOR = vec4(sand[int(clamp(floor(q), 0.0, 6.0))], 1.0);
		}
	}
}
"""

static var _shader: Shader = null


## One slice of it, among what stands.
class Slice extends Node2D:
	var box := Rect2()
	var a := Vector2.ZERO

	func _draw() -> void:
		var q := PackedVector2Array([box.position, Vector2(box.end.x, box.position.y), box.end, Vector2(box.position.x, box.end.y)])
		draw_polygon(q, PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]), PackedVector2Array([a, a, a, a]))


var at := Vector2.ZERO
var r := 1.0
var stands: Node2D
var floor_: Node2D
var up: ShaderMaterial
var under: ShaderMaterial
var _map: ImageTexture
var _slices: Array = []
var _shade: Slice = null
var u := {"high": 14.0, "steep": 0.16, "back": 0.8, "lip": 0.0, "spray": 0.0, "half_": 4.0, "way": Vector2(1, 0), "k": 1.0, "tail": 0.0, "lead": 0.0, "turn": 1.0}
var ends := PackedFloat32Array()


static func _h(a: float, b: float) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


static func _nr(x: float, n: float, s: float) -> float:
	var q := x * n
	var i := floorf(q)
	var f := q - i
	f = f * f * (3.0 - 2.0 * f)
	return lerpf(_h(fposmod(i, n), s), _h(fposmod(i + 1.0, n), s), f)


## `on`: how it is (the shader's words; and `torn`: how unequal its crest, 0 to 1; `lobes`: how many great teeth all round); `far`: how far from `c` the sand goes, each way round (tiles).
func _init(stands_: Node2D, ground: Node2D, c: Vector2, on: Dictionary, far := PackedFloat32Array()) -> void:
	at = c
	stands = stands_
	floor_ = ground
	ends = far
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	var torn: float = on.get("torn", 0.3)
	var lobes: float = on.get("lobes", 14.0)
	var seed_: float = on.get("seed", float(randi() % 97))
	# (the great wall's calm sheets would show every corner of the rock as a cut from its crest to its foot: it goes round them)
	if float(on.get("sheets", 0.0)) > 0.5 and not far.is_empty():
		far = _rounded(far)
	var im := Image.create(N, 1, false, Image.FORMAT_RGBA8)
	for i in N:
		var x := (i + 0.5) / N
		var t0 := _nr(x, lobes, seed_ + 7.0)
		t0 = smoothstep(0.2, 0.95, t0)
		var d: float = far[int(x * far.size()) % far.size()] if not far.is_empty() else 16.0
		im.set_pixel(i, 0, Color(clampf(d / 16.0, 0.0, 1.0), clampf(1.0 - torn * t0 - 0.14 * _nr(x, lobes * 6.0, seed_ + 11.0), 0.0, 1.0), clampf(0.5 + 0.75 * (_nr(x, floorf(lobes * 0.6), seed_) - 0.5) + 0.4 * (_nr(x, lobes * 3.0, seed_ + 3.0) - 0.5), 0.0, 1.0), _nr(x, lobes * 2.0, seed_ + 13.0)))
	_map = ImageTexture.create_from_image(im)
	for q in 2:
		var M := ShaderMaterial.new()
		M.shader = _shader
		M.set_shader_parameter("shade", q == 1)
		M.set_shader_parameter("round_", _map)
		M.set_shader_parameter("sand", PackedColorArray(SAND))
		M.set_shader_parameter("seed", seed_)
		M.set_shader_parameter("c", c)
		if q == 0:
			up = M
		else:
			under = M
	tell(on)


## How far the sand goes each way round, its corners taken off: nowhere further than it is.
static func _rounded(far: PackedFloat32Array) -> PackedFloat32Array:
	var n := far.size()
	var least := PackedFloat32Array()
	for i in n:
		var d := 99.0
		for j in range(-3, 4):
			d = minf(d, far[posmod(i + j, n)])
		least.append(d)
	var out := PackedFloat32Array()
	for i in n:
		var d := 0.0
		for j in range(-3, 4):
			d += least[posmod(i + j, n)] / 7.0
		out.append(d)
	return out


## What of it changes: the shader's words.
func tell(on: Dictionary) -> void:
	for q in on:
		if q in ["torn", "lobes", "seed"]:
			continue
		if u.get(q) == on[q]:
			continue
		u[q] = on[q]
		up.set_shader_parameter(q, on[q])
		under.set_shader_parameter(q, on[q])


## Its foremost edge at `edge` tiles now, `t` its clock. (a plough's middle goes with him: `c`)
func step(edge: float, t: float, c := Vector2.INF) -> void:
	r = edge
	if c != Vector2.INF and c != at:
		at = c
		up.set_shader_parameter("c", c)
		under.set_shader_parameter("c", c)
	for M in [up, under]:
		M.set_shader_parameter("R", edge)
		M.set_shader_parameter("t", fposmod(t, 60.0))
	var high: float = float(u["high"])
	var tall: float = high * 1.4 * float(u["k"]) + float(u["spray"]) + 2.0
	var whole: bool = float(u["half_"]) > 3.2 and float(u["tail"]) <= 0.0
	var from := -PI
	var wide := TAU
	if float(u["tail"]) > 0.0:
		wide = minf(TAU, float(u["tail"]) + 0.1)
		from = float(u["lead"]) - wide + 0.05 if float(u["turn"]) > 0.0 else float(u["lead"]) - 0.05
	elif not whole:
		wide = 2.0 * float(u["half_"])
		from = (u["way"] as Vector2).angle() - float(u["half_"])
	var n := clampi(ceili(wide / TAU * clampf(edge * 5.0, 8.0, 34.0)), 2, 34)
	if float(u["k"]) <= 0.01:
		n = 0
	while _slices.size() < n:
		var s := Slice.new()
		s.material = up
		stands.add_child(s)
		_slices.append(s)
	var each := wide / maxf(1.0, n)
	var all := Rect2()
	for i in _slices.size():
		var s: Slice = _slices[i]
		s.visible = i < n
		if i >= n:
			continue
		var a0 := from + each * i
		var box := _box(edge, a0, each, tall)
		var mid := a0 + each / 2.0
		# (on the side toward us in the order of their angles, however far the sand goes there: else, where the rim jumps, the lit back of the one stood before the face of the next)
		var here := edge if cos(mid) + sin(mid) > 0.0 else minf(edge, _end(mid))
		var foot := Iso.to_screen(at.x + cos(mid) * here, at.y + sin(mid) * here).round()
		s.position = foot
		s.box = Rect2(box.position - foot, box.size)
		s.a = Vector2(a0, each + 0.0005)
		s.queue_redraw()
		all = box if i == 0 else all.merge(box)
	if _shade == null:
		_shade = Slice.new()
		_shade.material = under
		floor_.add_child(_shade)
	_shade.visible = n > 0
	_shade.box = Rect2(all.position, all.size + Vector2(high, high * 0.4))
	_shade.queue_redraw()


func _end(a: float) -> float:
	return ends[int(fposmod(a / TAU + 0.5, 1.0) * ends.size()) % ends.size()] if not ends.is_empty() else 16.0


func _box(edge: float, a0: float, each: float, tall: float) -> Rect2:
	var out := edge + float(u["lip"]) * 1.4 + 0.35
	var least := edge
	for j in 5:
		least = minf(least, _end(a0 + each * j / 4.0))
	var inn := maxf(0.0, least - float(u["steep"]) - float(u["back"]) - 0.45)
	var b := Rect2()
	var first := true
	for j in 5:
		var a := a0 + each * j / 4.0
		for q in [inn, minf(out, _end(a) + 0.5)]:
			var p := Iso.to_screen(at.x + cos(a) * q, at.y + sin(a) * q)
			if first:
				b = Rect2(p, Vector2.ZERO)
				first = false
			else:
				b = b.expand(p)
	return Rect2(b.position - Vector2(3, tall), b.size + Vector2(6, tall + 3)).abs()


func free_() -> void:
	for s in _slices:
		if is_instance_valid(s):
			s.queue_free()
	_slices = []
	if _shade != null and is_instance_valid(_shade):
		_shade.queue_free()
	_shade = null
