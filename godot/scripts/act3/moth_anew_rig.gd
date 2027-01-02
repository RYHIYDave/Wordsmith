## THE MOTH PAINTED ANEW: HER BODY (floor 20; godot/scripts/act3/moth_anew.gd has the switch and her place in the game; her moves moth_anew_moves.gd).
## SHE IS NOT BAKED. Every other figure is a stack of pictures; hers, as big as the screen, were 7.3 GB of them, and a wing that bends would want more.
## She is a true solid of about 9,000 flat pieces, set on 90 bones and drawn afresh, 30 to 60 times a second, into one picture of her own size, dot for
## dot as big as the others' (no smoothing: a dot is one tone). What is held is that picture, her light's own, and two small skins: about 14 MB.
##   ONE LIGHT, from the upper left of the picture as everywhere (art/anew_solid.ts LIT, the same sums), and HER OWN SHADOW on herself: the light has a
##     view of her too (`_sun`), and what it does not see is in shadow.
##   HER PICTURE IS PLACES IN A LIST OF COLOURS (anew.gd): red the place; green how near the eye it is, by which the one behind goes dark along the edge
##     of the one before it; blue how much of the sky shines through. LOOK, the shader on her sprite, makes colours of them.
##   HER WINGS (tools/moth_anew_wings.py paints their skin): each a sheet on nine bones. The root is ahead of the move by LEAD seconds and the tip comes
##     last, on the move's own time: the beat runs out along it as a wave.
##   THE FLAME (`flame`, a point of the floor's space about her; `warm`, how strong) lights her from below, two tones of a list of its own, and stands in
##     every face of her eyes that mirrors it.
## Space here: x the way she faces, y up, z to her right; one is a picture dot of height (a tile is TILE).
extends Node

const TILE := 39.19
const W := 1300
const H := 1200
## (where the floor under her is in her picture)
const AX := 650.0
const AY := 900.0
const LF := 372.0
const LH := 276.0
const DIR := "res://assets/act3/moth_anew/"
## (a wing's skin: the shares of its length its picture spans: x0, y0, x1, y1; the eye's middle)
const BOX_F := [-0.03, -0.12, 1.07, 0.53]
const BOX_H := [-0.03, -0.09, 1.02, 0.92]
const NODES := 9
## Bones: her trunk, her head, her abdomen's nine, six legs of three, two feelers of eight, her tongue's eight, four wings of nine.
const B_TRUNK := 0
const B_HEAD := 1
const B_AB := 2
const B_LEG := 11
const B_ANT := 29
const B_TONGUE := 45
const B_WING := 53
const BONES := 89
const LEGS := [[58.0, 64.0, 52.0], [66.0, 74.0, 56.0], [74.0, 86.0, 62.0]]
const AB_R := [44.0, 53.0, 56.0, 54.0, 47.0, 38.0, 28.0, 18.0, 7.0]
const AB_SEG := 26.0
const ANT_LONG := 168.0
const TRUNK := Vector3(70, 60, 64)

## HER STUFFS, seven tones each, darkest first: ash and bone; the dark goes to indigo. No colour but the flame's.
const RAMPS := [
	["#0d0b1a", "#1a1629", "#2d2739", "#48404f", "#6a606a", "#918689", "#bcb2ad"],  # 0 her fur, ash
	["#1c1830", "#383148", "#5d5366", "#8a7e86", "#b5aaa7", "#dad1c7", "#f8f3e8"],  # 1 her ruff and her fringes, bone
	["#0c0a18", "#181526", "#2a2536", "#443e4b", "#666067", "#8e8787", "#bab3ad"],  # 2 the skin of her wings
	["#07060f", "#100e1a", "#1e1a28", "#322c39", "#4d4650", "#736a70", "#a89da0"],  # 3 horn: her legs, her claws, the ribs of her wings
	["#020206", "#05050c", "#0a0913", "#13111f", "#232036", "#4c4a68", "#e6e8f4"],  # 4 her eyes: black glass
	["#151226", "#2a253a", "#484052", "#6d636e", "#968b8f", "#beb3ae", "#e4dcd0"],  # 5 her feelers
	["#040308", "#09070f", "#120e18", "#1f1922", "#33292f", "#54434a", "#8a7274"],  # 6 her tongue, her throat
	["#000002", "#010104", "#030308", "#07060e", "#0e0c18", "#1b1828", "#2e2940"],  # 7 the dark in the eyes on her wings
]
## (the flame's light on them, near and further off: her tones drawn toward these)
const FIRE := ["#2a0d18", "#5a1c1c", "#93391f", "#c9662a", "#ef9a3e", "#ffca6c", "#fff0b8"]

## FOR A PHONE THAT CANNOT: half her tufts, each half as broad again, and drawn 15 times a second in place of 30 (`--mothlight=1`; moth_anew.gd `EVERY`).
static var LIGHT: bool = preload("res://scripts/late_flags.gd").of("act3/moth_anew_rig", "LIGHT", false)

static var _mesh: ArrayMesh = null
static var _inks: Texture2D = null
static var _black: Texture2D = null

## What she looks like now (set by who has her; `pose` puts it on her bones).
var flame := Vector3(0, 24, 0)
var warm := 0.0
var wind := Vector3.ZERO
var eyes := 0.0
## (how far each wing has burned from its rim inward, 0 whole: fore left, hind left, fore right, hind right)
var burn := Vector4.ZERO
var fur_gone := 0.0
var skin_gone := 0.0
var body_gone := 0.0
var out_eye := Vector2.ZERO
var flat := false
## (her body alone: her entrance has her wings by themselves)
var wings := true
var clock := 0.0
## Where she looks: a point of the floor's space about her.
var look_to := Vector3(200, 20, 0)

var view: SubViewport
var _sun: SubViewport
var _mat: ShaderMaterial
## HER SHADOW: she laid flat on the stones, straight under her, limb for limb: a picture of its own, half as fine (drawn while `cast` is on)
var shade: SubViewport
var cast := false
var _flat_mat: ShaderMaterial
var _sun_mat: ShaderMaterial
var _b := PackedVector4Array()
var _bone: Array[Transform3D] = []


const HEADER := """
shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, ambient_light_disabled, fog_disabled;
uniform vec4 b[267];
uniform vec3 sway;
uniform float t;
uniform float fur_gone;
uniform float skin_gone;
uniform float body_gone;
uniform float no_wings;
uniform float lie = 0.0;
uniform vec4 burn = vec4(0.0);
varying flat float side_of;
uniform sampler2D fore : filter_linear_mipmap, repeat_disable;
uniform sampler2D hind : filter_linear_mipmap, repeat_disable;
varying vec3 at;
varying vec3 nn;
varying flat vec4 own;   // (its stuff; its own chance; a tone more or less; which wing: 0 none)
varying vec2 skin;
vec3 on(int k, vec3 p) { vec4 q = vec4(p, 1.0); return vec3(dot(b[k * 3], q), dot(b[k * 3 + 1], q), dot(b[k * 3 + 2], q)); }
vec3 turned(int k, vec3 p) { return vec3(dot(b[k * 3].xyz, p), dot(b[k * 3 + 1].xyz, p), dot(b[k * 3 + 2].xyz, p)); }
void vertex() {
	int k0 = int(CUSTOM0.x + 0.5), k1 = int(CUSTOM0.y + 0.5);
	float w = CUSTOM0.z;
	vec3 p = VERTEX;
	own = vec4(UV2.x, COLOR.b, COLOR.r * 4.0 - 2.0, UV2.y);
	if (UV2.y > 0.5) {
		// (a wing's rim flutters: small, quick, running out along it)
		float r = COLOR.g;
		p.z += r * r * 7.0 * sin(t * 9.0 - p.x * 0.035 + p.y * 0.03) + r * 3.0 * sin(t * 17.0 + p.y * 0.07);
	}
	at = mix(on(k0, p), on(k1, p - vec3(CUSTOM0.w, 0.0, 0.0)), w);
	nn = normalize(mix(turned(k0, NORMAL), turned(k1, NORMAL), w));
	if (UV2.y < 0.5 && COLOR.g > 0.0) {
		float r = COLOR.b * 6.283;
		at += COLOR.g * (sway + vec3(sin(t * 2.3 + r), 0.6 * sin(t * 3.1 + r * 2.0), cos(t * 2.0 + r)) * 1.6);
		// (dying, her fur blows off tuft by tuft: what is left of one is drawn into its root)
		if (COLOR.b < fur_gone * 1.02) at = vec3(0.0, -9000.0, 0.0);
	}
	skin = UV;
	side_of = float(k0);
	at.y *= 1.0 - lie;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(at, 1.0);
}
// (Godot's compatibility renderer takes a colour through two rough curves on its way out, there and back, and bends the low ones: what goes in for `y`
// to come out)
vec3 raw(vec3 y) {
	vec3 x = pow((y + 0.055) / 1.055, vec3(2.4));
	vec3 c = y + 0.02;
	for (int i = 0; i < 4; i++) c -= (c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878) - x) / (c * (c * 0.915918033 + 1.364342222) + 0.012522878);
	return c;
}
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
vec4 wing_at() { return own.w > 1.5 ? texture(hind, skin) : texture(fore, skin); }
// (a wing burning from its rim inward, like paper: over 0 it is gone, a little under it glows)
float burnt() {
	float w = side_of < 62.0 ? burn.x : side_of < 71.0 ? burn.y : side_of < 80.0 ? burn.z : burn.w;
	if (w <= 0.0) return -1.0;
	return max(skin.x, skin.y * 0.9) + 0.10 * sin(skin.y * 23.0 + skin.x * 9.0) + 0.05 * sin(skin.y * 61.0) + 0.10 * h21(floor(skin * 40.0)) - (1.18 - w);
}
// (what of her is gone, dying)
bool lost(vec4 g) {
	if (own.w > 0.5) {
		if (g.a < 0.36 || no_wings > 0.5 || burnt() > 0.0) return true;
		if (skin_gone > 0.0 && g.a < 0.90) {
			vec2 c = floor(skin * vec2(46.0, 34.0));
			if (h21(c) * 0.75 + 0.25 * (1.0 - g.b) < skin_gone) return true;
		}
		return skin_gone > 1.0 && h21(floor(skin * 60.0)) < (skin_gone - 1.0) * 1.05;
	}
	return body_gone > 0.0 && own.x != 4.0 && h21(floor(at.xy * 0.22) + floor(at.z * 0.22)) < body_gone;
}
"""
## (the light's view of her: how near the light each place is, in two bytes)
const SUN := HEADER + """
uniform vec3 to_sun;
void fragment() {
	vec4 g = own.w > 0.5 ? wing_at() : vec4(0.0);
	if (lost(g) || (own.w > 0.5 && g.b > 0.45)) discard;
	float d = clamp(dot(at - vec3(0.0, 250.0, 0.0), to_sun) / 1400.0 + 0.5, 0.0, 1.0) * 255.0;
	ALBEDO = raw(vec3(floor(d) / 255.0, fract(d), 1.0));
}
"""
const PAINT := HEADER + """
uniform sampler2D sun : filter_nearest, repeat_disable;
uniform vec3 to_sun;
uniform vec3 sun_x;
uniform vec3 sun_y;
uniform vec3 to_eye;
uniform vec3 to_right;
uniform vec3 flame;
uniform float warm;
uniform float eyes;
uniform vec2 out_eye;     // (dying, each of her two eyes: to 1 the flame in it goes out, to 2 it goes with it)
uniform float flat_one;
void fragment() {
	vec4 g = own.w > 0.5 ? wing_at() : vec4(0.0);
	if (lost(g)) discard;
	vec3 n = normalize(nn);
	if (dot(n, to_eye) < 0.0) n = -n;
	float m = own.x;
	float nl = dot(n, to_sun);
	bool lit = nl > 0.02;
	vec3 q = at - vec3(0.0, 250.0, 0.0);
	if (lit) {
		vec2 s = vec2(dot(q, sun_x), -dot(q, sun_y)) / 1000.0 + 0.5;
		vec3 z = texture(sun, s).rgb;
		if (z.b > 0.5) lit = (z.r * 255.0 + z.g) / 255.0 - 0.5 < (dot(q, to_sun) + 3.5 + 5.0 * (1.0 - nl)) / 1400.0;
	}
	float back = max(0.0, -nl) * 0.05;
	float k = 0.225 + 0.09 * n.y + 0.05 * dot(n, to_eye) + back + (lit ? 0.5 * nl : 0.07 * max(0.0, nl) - 0.05 * dot(n, to_right));
	float v = k * 6.9 + own.z;
	float clear = 0.0;
	if (own.w > 0.5) {
		float rib = smoothstep(0.86, 0.94, g.a);
		v += (g.r * 255.0 - 128.0) / 19.0;
		clear = g.b * (1.0 - rib);
		// (thin, it lets the light through from its other side)
		v += 0.55 + clear * 1.6 + (nl < 0.0 ? -nl * 1.3 : 0.0);
		// THE EYE: it opens scale by scale from its middle; its dark the deepest there is, the last scales round it pale
		float e = g.g * (1.0 - rib * 0.0);
		if (e > 0.12 && eyes > 0.0) {
			float o = 1.0 - eyes * 0.60;
			if (e > o) { m = 7.0; v = 0.4; clear = 0.0; }
			else if (e > o - 0.24 * eyes) { m = 1.0; v = max(v, 3.0) + 1.6 + (g.r * 255.0 - 128.0) / 22.0; }
			else v -= 1.2 * eyes;
		}
	}
	float tone = clamp(floor(v), 0.0, 6.0);
	// THE FLAME from below: two tones of its own light, the nearer the stronger
	float heat = 0.0;
	if (warm > 0.0) {
		vec3 f = flame - at;
		float d = length(f);
		float e = warm * max(0.0, dot(n, f / d) * 0.85 + 0.15) / (1.0 + (d / 150.0) * (d / 150.0));
		// (from below: what faces up is in her own shade)
		e *= 1.0 - smoothstep(-0.05, 0.35, n.y);
		if (own.w > 0.5) e *= 1.0 + 0.5 * clear;
		heat = e > 0.40 ? 2.0 : e > 0.17 ? 1.0 : 0.0;
		tone = min(6.0, tone + heat);
	}
	if (own.w > 0.5) {
		float e = burnt();
		if (e > -0.045) { tone = 6.0; heat = 2.0; clear = 0.0; }
		else if (e > -0.085) { tone = 4.0; heat = 2.0; clear = 0.0; }
		else if (e > -0.14) { tone = 2.0; heat = 2.0; }
		else if (e > -0.22) tone = max(0.0, tone - 2.0);
	}
	if (m == 4.0) {
		float go = own.y < 0.5 ? out_eye.x : out_eye.y;
		if (go > 1.0 && h21(floor(at.xy * 0.45) + floor(at.z * 0.45)) < (go - 1.0) * 1.05) discard;
		// (black glass, many-sided: the sky in the one face, the flame in another)
		vec3 r = reflect(-to_eye, n);
		float sky = dot(r, to_sun);
		tone = sky > 0.93 && body_gone <= 0.0 ? 6.0 : sky > 0.80 ? (body_gone > 0.0 ? 4.0 : 5.0) : n.y > 0.5 ? 3.0 : 1.0;
		heat = 0.0;
		float fire = dot(r, normalize(flame - at));
		if (warm > 0.0 && fire > 0.945) { tone = 6.0; heat = 2.0; }
		// (the last of her: two eyes, and the whole small flame standing in each of them)
		// (it burns down in it: smaller, redder, out)
		float low = min(go, 1.0) * 0.56;
		if (body_gone > 0.0 && fire > 0.45 + low) { tone = max(1.0, (fire > 0.88 + low * 0.2 ? 6.0 : fire > 0.68 + low * 0.5 ? 4.0 : 2.0) - floor(low * 4.0)); heat = 2.0; }
	}
	float place = 1.0 + m * 21.0 + heat * 7.0 + tone;
	if (flat_one > 0.5) { place = 1.0 + 2.0 * 21.0 + 1.0; clear = 0.0; }
	float near = clamp(dot(q, to_eye) / 1100.0 + 0.5, 0.0, 1.0);
	ALBEDO = raw(vec3(place / 255.0, near, 1.0 - clear * 0.86));
}
"""
const FLAT := HEADER + """
void fragment() {
	vec4 g = own.w > 0.5 ? wing_at() : vec4(0.0);
	if (lost(g)) discard;
	ALBEDO = vec3(0.0);
}
"""
## HER SPRITE'S OWN (anew.gd HEAD before it): the place looked up; behind what stands nearer it goes dark along the edge; round her a dark line on the
## side away from the light, and the enemy's thin edge.
const LOOK := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec4 edge : source_color = vec4(0.74, 0.22, 0.42, 1.0);
uniform vec4 veil = vec4(0.0);     // (far off in the fog: its colour, how thick)
uniform vec3 dark = vec3(1.0);     // (what the place takes from all that stands in it; what glows on her gives it back)
void fragment() {
	if (cut_off(world)) discard;
	vec3 g = texture(TEXTURE, UV).rgb;
	int k = int(g.r * 255.0 + 0.5);
	vec2 px = TEXTURE_PIXEL_SIZE;
	vec3 l = texture(TEXTURE, UV - vec2(px.x, 0.0)).rgb, r = texture(TEXTURE, UV + vec2(px.x, 0.0)).rgb;
	vec3 u = texture(TEXTURE, UV - vec2(0.0, px.y)).rgb, d = texture(TEXTURE, UV + vec2(0.0, px.y)).rgb;
	vec4 c;
	if (k == 0) {
		bool any = max(max(l.r, r.r), max(u.r, d.r)) > 0.0;
		if (!any) discard;
		// (nor in the gaps of a comb or a torn rim: there is something of her on both sides)
		float l2 = l.r + texture(TEXTURE, UV - vec2(px.x * 3.0, 0.0)).r, r2 = r.r + texture(TEXTURE, UV + vec2(px.x * 3.0, 0.0)).r;
		float u2 = u.r + texture(TEXTURE, UV - vec2(0.0, px.y * 3.0)).r, d2 = d.r + texture(TEXTURE, UV + vec2(0.0, px.y * 3.0)).r;
		if ((l2 > 0.0 && r2 > 0.0) || (u2 > 0.0 && d2 > 0.0)) discard;
		// (thin skin has no edge drawn round it)
		float thin = min(min(l.r > 0.0 ? l.b : 1.0, r.r > 0.0 ? r.b : 1.0), min(u.r > 0.0 ? u.b : 1.0, d.r > 0.0 ? d.b : 1.0));
		c = vec4(edge.rgb, edge.a * (thin < 0.8 ? 0.35 : 1.0));
	} else {
		float most = max(max(l.g * step(0.001, l.r), r.g * step(0.001, r.r)), max(u.g * step(0.001, u.r), d.g * step(0.001, d.r)));
		int tone = (k - 1) - ((k - 1) / 7) * 7;
		if (g.b > 0.9 || most - g.g > 0.03) {
			int less = most - g.g > 0.030 ? 2 : most - g.g > 0.0085 ? 1 : 0;
			k -= min(less, tone);
		}
		c = texelFetch(ink, ivec2(k, 0), 0);
		c.a *= clamp(1.0 - (1.0 - g.b) / 0.86 * 0.80, 0.0, 1.0);
		if (((k - 1) - ((k - 1) / 21) * 21) / 7 == 2) c.rgb /= dark;
	}
	c.rgb = mix(c.rgb, veil.rgb, veil.a);
	c *= tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""

const EYE := Vector3(0.612372, 0.5, 0.612372)
const RIGHT := Vector3(0.707107, 0, -0.707107)


static func to_sun() -> Vector3:
	return (RIGHT * -0.6 + Vector3(0.707107, 0, 0.707107) * 0.42 + Vector3(0, 0.68, 0)).normalized()


static func inks() -> Texture2D:
	if _inks == null:
		var im := Image.create_empty(256, 1, false, Image.FORMAT_RGBA8)
		im.set_pixel(0, 0, Color(0, 0, 0, 0))
		for m in RAMPS.size():
			for f in 3:
				for i in 7:
					var c := Color(RAMPS[m][i])
					im.set_pixel(1 + m * 21 + f * 7 + i, 0, c.lerp(Color(FIRE[i]), [0.0, 0.42, 0.78][f] if m != 4 or f == 0 else 1.0))
		_inks = ImageTexture.create_from_image(im)
	return _inks


## Her last night's: the same list, black.
static func black() -> Texture2D:
	if _black == null:
		var im: Image = inks().get_image().duplicate()
		for i in range(1, 256):
			var c := im.get_pixel(i, 0)
			var m := (i - 1) / 21
			if m != 4 and ((i - 1) % 21) / 7 == 0:
				var g := c.get_luminance()
				im.set_pixel(i, 0, Color(g * 0.36, g * 0.33, g * 0.50 + 0.02).lerp(c, 0.26 if m == 1 else 0.10))
		_black = ImageTexture.create_from_image(im)
	return _black


# --- HER SOLID ----------------------------------------------------------------------------------------------------------------------------------------

class Build:
	var st := SurfaceTool.new()
	var rng := RandomNumberGenerator.new()
	var n := 0

	func _init() -> void:
		rng.seed = 20
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		st.set_custom_format(0, SurfaceTool.CUSTOM_RGBA_FLOAT)

	## A corner: on bone `k` (and `w` of it on the next, `seg` further on), stuff `m`; `dt` tones more or less, `sway` how loose, `own` its chance.
	func v(p: Vector3, nn: Vector3, k: int, m: float, dt := 0.0, sway := 0.0, own := 0.5, w := 0.0, seg := 0.0, uv := Vector2.ZERO, wing := 0.0) -> void:
		st.set_normal(nn)
		st.set_uv(uv)
		st.set_uv2(Vector2(m, wing))
		st.set_color(Color((dt + 2.0) / 4.0, sway, own, 1.0))
		st.set_custom(0, Color(k, k + (1 if w > 0.0 else 0), w, seg))
		st.add_vertex(p)
		n += 1

	var side := 0.5
	var light := false

	func tri(a: Vector3, b: Vector3, c: Vector3, k: int, m: float, dt := 0.0, out := Vector3.ZERO) -> void:
		var nn := (b - a).cross(c - a).normalized()
		if out != Vector3.ZERO and nn.dot(out) < 0.0:
			nn = -nn
		for p in [a, b, c]:
			v(p, nn, k, m, dt, 0.0, side)

	## A ball of flat pieces.
	func ball(c: Vector3, r: Vector3, k: int, m: float, nu := 7, nv := 10, dt := 0.0) -> void:
		var at := func(i: int, j: int) -> Vector3:
			var a := -PI / 2.0 + PI * i / nu
			var b := TAU * (j + 0.5 * (i % 2)) / nv
			return c + Vector3(sin(a) * r.x, cos(a) * sin(b) * r.y, cos(a) * cos(b) * r.z)
		for i in nu:
			for j in nv:
				var p: Vector3 = at.call(i, j)
				var q: Vector3 = at.call(i + 1, j)
				var s: Vector3 = at.call(i + 1, j + 1)
				var u: Vector3 = at.call(i, j + 1)
				if i > 0:
					tri(p, q, u, k, m, dt, p - c + q - c)
				if i < nu - 1:
					tri(q, s, u, k, m, dt, q - c + u - c)

	## A rod along x on bone `k`, from `x0` to `x1`, `ra` thick to `rb`, `f` flat pieces round.
	func rod(k: int, x0: float, x1: float, ra: float, rb: float, m: float, f := 6, dt := 0.0, flatk := 1.0) -> void:
		for j in f:
			var a := TAU * j / f
			var b := TAU * (j + 1) / f
			var u := Vector3(0, sin(a), cos(a) * flatk)
			var w := Vector3(0, sin(b), cos(b) * flatk)
			var o := u + w
			tri(Vector3(x0, 0, 0) + u * ra, Vector3(x1, 0, 0) + u * rb, Vector3(x1, 0, 0) + w * rb, k, m, dt, o)
			tri(Vector3(x0, 0, 0) + u * ra, Vector3(x1, 0, 0) + w * rb, Vector3(x0, 0, 0) + w * ra, k, m, dt, o)

	## A TUFT: a leaf of fur, its root at `p`, its tip `d` further, `wide` across, standing on a skin that faces `up`: two planes along a ridge.
	func tuft(k: int, p: Vector3, d: Vector3, wide: float, up: Vector3, m: float, dt := 0.0, sway := 1.0, wt := 0.0, seg := 0.0) -> void:
		if light and rng.randf() < 0.5:
			return
		if light:
			wide *= 1.45
		var s := d.cross(up).normalized() * wide * 0.5
		var u := s.cross(d).normalized()
		if u.dot(up) < 0.0:
			u = -u
		var own := rng.randf()
		var mid := p + d * (0.42 + 0.16 * rng.randf()) + u * wide * 0.16
		var tip := p + d + s * (rng.randf() - 0.5) * 0.8
		var sl := sway * 0.35
		for sd in [-1.0, 1.0]:
			var nn: Vector3 = (u + s.normalized() * sd * 0.42).normalized()
			var e: Vector3 = p + s * sd * 0.72
			var f: Vector3 = p + d * 0.5 + s * sd
			var t2 := dt + (0.0 if sd > 0.0 else -0.25)
			v(p + u * wide * 0.12, nn, k, m, t2 - 0.7, 0.012, own, wt, seg)
			v(e, nn, k, m, t2 - 0.7, 0.012, own, wt, seg)
			v(mid, nn, k, m, t2, sl, own, wt, seg)
			v(e, nn, k, m, t2 - 0.3, 0.012, own, wt, seg)
			v(f, nn, k, m, t2, sl, own, wt, seg)
			v(mid, nn, k, m, t2, sl, own, wt, seg)
			v(mid, nn, k, m, t2, sl, own, wt, seg)
			v(f, nn, k, m, t2, sl, own, wt, seg)
			v(tip, nn, k, m, t2 + 0.5, sway, own, wt, seg)


static func mesh() -> ArrayMesh:
	if _mesh != null:
		return _mesh
	var B := Build.new()
	B.light = LIGHT
	var R := B.rng
	# ---- HER TRUNK: heavy as an owl's; under the fur a dark barrel; fur in rows laid back over each other like slates ----
	B.ball(Vector3.ZERO, TRUNK * 0.93, B_TRUNK, 0.0, 8, 12, -0.8)
	for row in 11:
		var a := lerpf(1.2, -1.1, row / 10.0)  # (from her neck back)
		var r := cos(a)
		var num := int(16 + 24 * r)
		for j in num:
			var th := TAU * (j + 0.5 * (row % 2) + 0.3 * (R.randf() - 0.5)) / num
			var o := Vector3(sin(a), r * sin(th), r * cos(th))
			var p := o * TRUNK
			var up := (o / TRUNK).normalized()
			var back := (Vector3(-1, 0, 0) - up * Vector3(-1, 0, 0).dot(up)).normalized()
			var long := lerpf(38.0, 62.0, R.randf()) * (1.0 + 0.25 * r)
			# (dark down her back's middle, pale at her breast)
			var mm := 1.0 if (o.y < -0.45 and row < 6) else 0.0
			B.tuft(B_TRUNK, p * 0.97, (back + Vector3(0, -0.22 * (1.0 - absf(o.y)), 0) + up * (0.10 + 0.12 * R.randf())).normalized() * long, 15.0 + 7.0 * R.randf(), up, mm, (R.randf() - 0.5) * 0.8 - 0.9 * smoothstep(0.55, 0.95, o.y) + 0.3)
	# ---- HER RUFF: long white fur round her neck, four rows deep, thrown back over her shoulders ----
	for row in 6:
		var num := 34 - row * 3
		for j in num:
			var th := TAU * (j + 0.5 * (row % 2) + 0.5 * (R.randf() - 0.5)) / num
			var o := Vector3(0, sin(th), cos(th))
			var p := Vector3(34.0 + row * 8.0, 0, 0) + o * (50.0 - row * 6.5)
			var long := lerpf(50.0, 84.0, R.randf()) * (1.0 - 0.07 * row) * (1.25 if o.y < -0.2 else 1.0)
			var d := (o * (0.62 + 0.05 * row) + Vector3(-0.80 + 0.15 * row, -0.16, 0)).normalized()
			B.tuft(B_TRUNK, p, d * long, 11.0 + 6.0 * R.randf(), (o + Vector3(0.45, 0, 0)).normalized(), 1.0, (R.randf() - 0.5) * 1.3 - 0.12 * (5 - row), 1.6)
	# ---- HER HEAD ----
	B.ball(Vector3(0, 0, 0), Vector3(29, 27, 29), B_HEAD, 1.0, 7, 10, -0.6)
	for j in 15:
		# (her brow's fur, thrown back between her feelers, and her cheeks')
		var th := lerpf(-0.55, PI + 0.55, (j + 0.5) / 15.0)
		var o := Vector3(0, sin(th), cos(th))
		B.tuft(B_HEAD, Vector3(6, 0, 0) + o * 24.0, (Vector3(-0.75, 0, 0) + o * 0.62) * (26.0 + 12.0 * R.randf()), 13.0, o, 1.0, (R.randf() - 0.5) * 0.9, 0.8)
	# (her nape: long fur from the back of her head down over her neck, so that it is never seen bare, however she throws her head)
	for row in 3:
		for j in 15:
			var th := TAU * (j + 0.5 * (row % 2) + 0.4 * (R.randf() - 0.5)) / 15.0
			var o := Vector3(0, sin(th), cos(th))
			B.tuft(B_HEAD, Vector3(-6.0 - 9.0 * row, 0, 0) + o * (25.0 - 6.0 * row), Vector3(-52.0 - 16.0 * R.randf(), 0, 0) + o * (20.0 - 3.0 * row), 15.0, o, 1.0, (R.randf() - 0.5) * 1.0 - 0.3 * row, 0.8)
	for j in 7:
		B.tuft(B_HEAD, Vector3(24, 10 + 4 * R.randf(), (j - 3) * 4.6), Vector3(5, -20 - 5 * R.randf(), (j - 3) * 0.6), 7.5, Vector3(1, 0.2, 0), 0.0, (R.randf() - 0.5) * 0.8 - 0.2, 0.4)
	for sd in [-1.0, 1.0]:
		# (HER EYES: two domes of black glass, many-sided, half her face)
		B.side = 0.25 if sd < 0.0 else 0.75
		B.ball(Vector3(15, 3, sd * 20.5), Vector3(20, 22.5, 17), B_HEAD, 4.0, 7, 10)
		B.side = 0.5
		# (the fur under them, white: they stand in it like coals in ash)
		for j in 9:
			var th := lerpf(-2.7, -0.2, j / 8.0)
			var o := Vector3(cos(th) * 0.9, sin(th), 0.0)
			B.tuft(B_HEAD, Vector3(10, 1, sd * 27.0) + o * Vector3(22, 23, 0), (o * 0.8 + Vector3(-0.4, 0, sd * 0.55)) * (15.0 + 8.0 * R.randf()), 9.0, Vector3(0.3, 0, sd), 1.0, (R.randf() - 0.5) * 0.7, 0.5)
		# (HER BROW: a hard ridge of fur over each eye, down toward the middle: it cuts the domes from above, and they glower)
		for j in 7:
			var u := j / 6.0
			var p := Vector3(33.0 - 9.0 * u, 9.0 + 13.0 * u, sd * (5.0 + 31.0 * u))
			B.tuft(B_HEAD, p + Vector3(-9, 4, 0), Vector3(15.0 + 5.0 * R.randf(), -9.0 - 3.0 * R.randf(), sd * 1.0), 11.0, Vector3(0.3, 1, 0), 0.0, 0.1 + (R.randf() - 0.5) * 0.7, 0.15)
			B.tuft(B_HEAD, p + Vector3(-13, 8, 0), Vector3(6, 13.0 + 6.0 * R.randf(), sd * (3.0 + 9.0 * u)), 11.0, Vector3(1, 0.4, 0), 1.0, (R.randf() - 0.5) * 0.7, 0.5)
		# (her palps: two long dark blades of fur either side of the tongue, like tusks)
		for j in 7:
			B.tuft(B_HEAD, Vector3(23 + j * 2.2, -13 - j * 6.0, sd * (8.5 - 0.5 * j)), Vector3(9, -21, sd * -0.8), 10.5 - 0.8 * j, Vector3(0.6, 0, sd), 0.0, -0.2 + (R.randf() - 0.5) * 0.7 + 0.1 * j, 0.3)
	# ---- HER TONGUE, a black spring: eight joints ----
	for j in 8:
		var r := lerpf(4.6, 1.5, j / 7.0)
		B.rod(B_TONGUE + j, 0.0, 14.5, r, lerpf(4.6, 1.5, minf(1.0, (j + 1) / 7.0)), 6.0, 5, 0.6 if j % 2 == 0 else -0.2)
	# ---- HER ABDOMEN: nine rings, each one's fur over the next ----
	for j in 8:
		var ra: float = AB_R[j]
		var rb: float = AB_R[j + 1]
		var f := 11
		for i in f:
			var a := TAU * i / f
			var b := TAU * (i + 1) / f
			var u := Vector3(0, sin(a), cos(a))
			var w := Vector3(0, sin(b), cos(b))
			var c := [Vector3.ZERO + u * ra, Vector3.ZERO + w * ra, Vector3(AB_SEG, 0, 0) + w * rb, Vector3(AB_SEG, 0, 0) + u * rb]
			var nn := (u + w).normalized()
			for q in [0, 1, 2, 0, 2, 3]:
				var p: Vector3 = c[q]
				B.v(p, nn, B_AB + j, 0.0, -1.0, 0.0, 0.5, 1.0 if q >= 2 else 0.0, AB_SEG)
		var num := int(9 + ra * 0.36)
		for two in 2:
			for i in num:
				var a := TAU * (i + 0.5 * two + 0.35 * (R.randf() - 0.5)) / num
				var u := Vector3(0, sin(a), cos(a))
				var x := 2.0 + two * AB_SEG * 0.42
				var long := (24.0 + 13.0 * R.randf()) * (0.55 + ra / 95.0)
				B.tuft(B_AB + j, Vector3(x, 0, 0) + u * lerpf(ra, rb, x / AB_SEG) * 0.97, (Vector3(1, -0.12, 0) + u * (0.14 + 0.12 * R.randf())) * long * 1.25, 14.0 + 5.0 * R.randf(), u,
					1.0 if two == 1 else 0.0, (R.randf() - 0.5) * 0.7 - (0.0 if two == 1 else 0.7) - (0.6 if u.y > 0.8 else 0.0), 0.5)
	for i in 9:
		var a := TAU * i / 9.0
		var u := Vector3(0, sin(a), cos(a))
		B.tuft(B_AB + 8, u * 4.0, Vector3(30 + 12 * R.randf(), 0, 0) + u * 9.0, 9.0, u, 1.0, (R.randf() - 0.5) * 0.8, 1.2)
	# ---- HER SIX LEGS: a furred thigh, a spurred shin, a foot of joints with two hooks ----
	for leg in 6:
		var L: Array = LEGS[leg % 3]
		var k := B_LEG + leg * 3
		B.rod(k, 0.0, L[0], 11.0, 7.0, 3.0, 6, 0.6)
		for j in 11:
			var a := TAU * R.randf()
			var u := Vector3(0, sin(a), cos(a))
			B.tuft(k, Vector3(L[0] * (0.02 + 0.075 * j), 0, 0) + u * 7.0, (Vector3(1, 0, 0) + u * 0.42) * (20.0 + 9.0 * R.randf()), 9.5, u, 0.0, 0.2 + (R.randf() - 0.5), 0.5)
		B.ball(Vector3(L[0], 0, 0), Vector3(6.6, 6.6, 6.6), k, 3.0, 4, 6)
		B.rod(k + 1, 0.0, L[1], 7.4, 4.4, 3.0, 5, 0.9)
		for j in 4:
			var x: float = L[1] * (0.3 + 0.19 * j)
			for sd in [-1.0, 1.0]:
				B.tri(Vector3(x, -3, sd * 2.0), Vector3(x + 6, -3, sd * 2.0), Vector3(x + 9, -13, sd * 6.0), k + 1, 3.0, 0.9)
		B.ball(Vector3(L[1], 0, 0), Vector3(4.6, 4.6, 4.6), k + 1, 3.0, 4, 6)
		for j in 4:
			B.rod(k + 2, L[2] * 0.2 * j, L[2] * 0.2 * (j + 1) - 1.0, 5.0 - 0.5 * j, 3.6 - 0.35 * j, 3.0, 5, 0.9)
		for sd in [-1.0, 1.0]:
			# (her hooks)
			var p := Vector3(L[2] * 0.78, 0, 0)
			var q := p + Vector3(12, 5, sd * 6.5)
			var s := p + Vector3(17, -9, sd * 9.0)
			B.tri(p + Vector3(0, 2.6, 0), p - Vector3(0, 2.6, 0), q, k + 2, 3.0, 1.4)
			B.tri(q + Vector3(-1, 3.0, 0), q - Vector3(3, 2.6, 0), s, k + 2, 3.0, 1.8)
	# ---- HER FEELERS, broad as ferns: a shaft of seven joints, a comb of barbs either side ----
	for sd in 2:
		var k := B_ANT + sd * 8
		var seg := ANT_LONG / 7.0
		for j in 7:
			B.rod(k + j, 0.0, seg, lerpf(3.4, 1.2, j / 7.0), lerpf(3.4, 1.2, (j + 1) / 7.0), 5.0, 4, 0.2)
		for j in 25:
			var u := (j + 0.8) / 25.5
			var x := u * ANT_LONG
			var b := mini(6, int(x / seg))
			var long := 31.0 * pow(sin(PI * clampf(u * 0.90 + 0.09, 0.0, 1.0)), 0.7) + 3.0
			for s2 in [-1.0, 1.0]:
				var p := Vector3(x - b * seg, 0, 0)
				var tip := p + Vector3(long * 0.55, -5.0 - long * 0.10, s2 * long)
				var mid := p.lerp(tip, 0.5) + Vector3(-1.5, 2.0, 0)
				var nn := Vector3(0.25, 1, s2 * 0.35).normalized()
				var w := (x - b * seg) / seg
				var dt := (R.randf() - 0.5) * 0.9 + (0.35 if j % 2 else -0.35)
				for q in [[p, 0.0], [p + Vector3(6.4, 0, 0), 0.0], [mid, 0.5], [mid, 0.5], [p + Vector3(6.4, 0, 0), 0.0], [mid + Vector3(5.0, 0, 0), 0.5], [mid, 0.5], [mid + Vector3(5.0, 0, 0), 0.5], [tip, 1.0]]:
					B.v(q[0], nn, k + b, 5.0, dt * 0.9 + 0.6 + q[1] * 0.4, 0.012 + q[1] * 0.45, 0.3 + 0.7 * u, w, seg)
	# ---- HER WINGS: each a sheet on nine bones; long fur over its root ----
	for wg in 4:
		var hind := wg % 2 == 1
		var k := B_WING + wg * NODES
		var L := LH if hind else LF
		var box: Array = BOX_H if hind else BOX_F
		var nx := 24
		var ny := 12
		var seg := L / (NODES - 1)
		var corner := func(i: int, j: int) -> void:
			var u := float(i) / nx
			var w := float(j) / ny
			var x: float = lerpf(box[0], box[2], u) * L
			var y: float = lerpf(box[1], box[3], w) * L
			var b2 := clampi(int(x / seg), 0, NODES - 2)
			var out := clampf(maxf((x / L - 0.45) / 0.55, (y / L - 0.18) / (0.7 if hind else 0.32)), 0.0, 1.0)
			# (cupped between its ribs: the fold runs out along it)
			var a := atan2(y, maxf(x, 1.0))
			var cup := sin(a * (13.0 if hind else 21.0)) * minf(1.0, x / L * 2.2)
			B.v(Vector3(x - b2 * seg, y, cup * 5.0), Vector3(0.0, -cos(a * (13.0 if hind else 21.0)) * 0.34 * minf(1.0, x / L * 2.2), 1.0).normalized(), k + b2, 2.0, 0.0, out, 0.5, clampf((x - b2 * seg) / seg, 0.0, 1.0), seg, Vector2(u, w), 2.0 if hind else 1.0)
		for i in nx:
			for j in ny:
				for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
					corner.call(i + q[0], j + q[1])
		for j in (46 if not hind else 34):
			var u := R.randf()
			var x := L * (0.0 + 0.20 * u)
			var y := L * (-0.03 + (0.05 + 0.75 * u * (0.5 if hind else 0.32)) * R.randf() * (2.0 if hind else 1.6))
			var b2 := clampi(int(x / seg), 0, NODES - 2)
			var face := 1.0 if j % 5 < 3 else -1.0
			var long := lerpf(62.0, 34.0, u) * (0.8 + 0.4 * R.randf())
			var d := Vector3(1.0, 0.55 * y / (x + 30.0), 0.16 * face).normalized() * long
			B.tuft(k + b2, Vector3(x - b2 * seg, y, 2.0 * face), d, long * 0.34, Vector3(0, 0, face), 1.0 if u < 0.45 else 0.0, (R.randf() - 0.5) * 1.1, 1.0, clampf((x - b2 * seg) / seg, 0.0, 1.0), seg)
	var out_mesh := ArrayMesh.new()
	B.st.commit(out_mesh, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	out_mesh.custom_aabb = AABB(Vector3(-900, -900, -900), Vector3(1800, 1800, 1800))
	_mesh = out_mesh
	return _mesh


# --- HER TWO VIEWS ------------------------------------------------------------------------------------------------------------------------------------

func _init() -> void:
	name = "MothAnewRig"
	for i in BONES:
		_bone.append(Transform3D.IDENTITY)
	_b.resize(BONES * 3)


func _view(size: Vector2i, mat: ShaderMaterial, along: Vector3, up: Vector3, at: Vector3, tall: float) -> SubViewport:
	var v := SubViewport.new()
	v.size = size
	v.own_world_3d = true
	v.transparent_bg = true
	v.msaa_3d = Viewport.MSAA_DISABLED
	v.positional_shadow_atlas_size = 0
	v.render_target_update_mode = SubViewport.UPDATE_DISABLED
	var M := MeshInstance3D.new()
	M.mesh = mesh()
	M.material_override = mat
	M.extra_cull_margin = 4000.0
	v.add_child(M)
	var C := Camera3D.new()
	C.projection = Camera3D.PROJECTION_ORTHOGONAL
	C.size = tall
	C.near = 1.0
	C.far = 4000.0
	C.transform = Transform3D(Basis.looking_at(-along, up), at + along * 2000.0)
	v.add_child(C)
	add_child(v)
	return v


func _ready() -> void:
	var sun := to_sun()
	_sun_mat = ShaderMaterial.new()
	_sun_mat.shader = _shader(SUN)
	_mat = ShaderMaterial.new()
	_mat.shader = _shader(PAINT)
	var up := (Vector3.UP - sun * sun.y).normalized()
	_sun = _view(Vector2i(640, 640), _sun_mat, sun, up, Vector3(0, 250, 0), 1000.0)
	var cam_up := (Vector3.UP - EYE * EYE.y).normalized()
	view = _view(Vector2i(W, H), _mat, EYE, cam_up, cam_up * (AY - H / 2.0) / 1.154701, H / 1.154701)
	for M in [_mat, _sun_mat]:
		M.set_shader_parameter("fore", load(DIR + "wing_fore.png"))
		M.set_shader_parameter("hind", load(DIR + "wing_hind.png"))
		M.set_shader_parameter("to_sun", sun)
	_flat_mat = ShaderMaterial.new()
	_flat_mat.shader = _shader(FLAT)
	shade = _view(Vector2i(W / 2, H / 2), _flat_mat, EYE, cam_up, cam_up * (AY - H / 2.0) / 1.154701, H / 1.154701)
	_flat_mat.set_shader_parameter("fore", load(DIR + "wing_fore.png"))
	_flat_mat.set_shader_parameter("hind", load(DIR + "wing_hind.png"))
	_mat.set_shader_parameter("sun", _sun.get_texture())
	_mat.set_shader_parameter("sun_x", up.cross(sun).normalized())
	_mat.set_shader_parameter("sun_y", up)
	_mat.set_shader_parameter("to_eye", EYE)
	_mat.set_shader_parameter("to_right", RIGHT)


static var _shaders := {}


static func _shader(code: String) -> Shader:
	if not _shaders.has(code):
		_shaders[code] = Shader.new()
		_shaders[code].code = code
	return _shaders[code]


## Drawn once more, for this frame.
func draw() -> void:
	for M in [_mat, _sun_mat]:
		M.set_shader_parameter("b", _b)
		M.set_shader_parameter("sway", wind)
		M.set_shader_parameter("t", clock)
		M.set_shader_parameter("fur_gone", fur_gone)
		M.set_shader_parameter("skin_gone", skin_gone)
		M.set_shader_parameter("body_gone", body_gone)
		M.set_shader_parameter("burn", burn)
		M.set_shader_parameter("no_wings", 0.0 if wings else 1.0)
	_mat.set_shader_parameter("flame", flame)
	_mat.set_shader_parameter("warm", warm)
	_mat.set_shader_parameter("out_eye", out_eye)
	_mat.set_shader_parameter("eyes", eyes)
	_mat.set_shader_parameter("flat_one", 1.0 if flat else 0.0)
	if cast:
		for q in [["b", _b], ["t", clock], ["burn", burn], ["skin_gone", skin_gone], ["fur_gone", fur_gone], ["body_gone", body_gone], ["no_wings", 0.0 if wings else 1.0], ["lie", 1.0]]:
			_flat_mat.set_shader_parameter(q[0], q[1])
		shade.render_target_update_mode = SubViewport.UPDATE_ONCE
	_sun.render_target_update_mode = SubViewport.UPDATE_ONCE
	view.render_target_update_mode = SubViewport.UPDATE_ONCE


# --- HER BONES ----------------------------------------------------------------------------------------------------------------------------------------

static func _axes(x: Vector3, y_like: Vector3) -> Basis:
	var X := x.normalized()
	var Y := (y_like - X * y_like.dot(X)).normalized()
	return Basis(X, Y, X.cross(Y))


static func _ik(h: Vector3, t: Vector3, a: float, b: float, pole: Vector3) -> Vector3:
	var d0 := t - h
	var d := clampf(d0.length(), absf(a - b) + 0.5, a + b - 0.5)
	var ax := d0.normalized()
	var al := (a * a - b * b + d * d) / (2.0 * d)
	var hi := sqrt(maxf(0.0, a * a - al * al))
	return h + ax * al + (pole - ax * pole.dot(ax)).normalized() * hi


## HER POSE AT A MOMENT. `at`: a Callable, seconds to her pose's numbers (moth_anew_moves.gd: what each is stands there); `t` the moment; `yaw` the way
## she faces on the floor (radians, from +x toward +y of the floor).
## `beat`: seconds to her wings' three numbers alone (else `at`); `limbs`: where a leg, a wing, her tongue is by its own word (`_limbs`).
func pose(at: Callable, t: float, yaw: float, beat := Callable(), limbs := {}) -> void:
	var P: Dictionary = at.call(t)
	if not beat.is_valid():
		beat = at
	var turn := Basis(Vector3.UP, -yaw)
	var F := turn * Vector3(1, 0, 0)
	var Rt := turn * Vector3(0, 0, 1)
	var pitch := deg_to_rad(P["pitch"])
	var A := F * cos(pitch) + Vector3.UP * sin(pitch)
	A = A.rotated(F, 0.0)
	var S := Rt.rotated(A, deg_to_rad(P["roll"]))
	var D := S.cross(A).normalized()
	var C := F * float(P["x"]) + Rt * float(P["y"]) + Vector3.UP * float(P["z"])
	_bone[B_TRUNK] = Transform3D(Basis(A, D, A.cross(D)), C)
	# --- her head: it looks at him, as far as her neck goes; low before her breast
	var H0 := C + A * 84.0 - D * 16.0
	var want := (look_to - H0).normalized()
	var ahead := (A * cos(0.42) - D * sin(0.42)).rotated(S, -deg_to_rad(P["head"]))
	var off := ahead.angle_to(want)
	var hf := ahead.slerp(want, minf(1.0, deg_to_rad(38.0) / maxf(off, 0.01)) * float(P["look"])) if off > 0.02 else ahead
	var hb := _axes(hf, D)
	_bone[B_HEAD] = Transform3D(hb, H0 + hf * 8.0)
	# --- her feelers: up and out from her brow, their broad side and their tips turned to him wherever he goes
	for sd in 2:
		var s := -1.0 if sd == 0 else 1.0
		var p := _bone[B_HEAD] * Vector3(16, 19, s * 9.0)
		var d := (hb.y * 0.7 + hb.z * s * 1.05 - hb.x * 0.05 + Vector3.UP * 1.2).normalized()
		var to := (look_to - p).normalized()
		for j in 8:
			var u := j / 7.0
			var face := (hb.x * 0.6 + to * 0.6 - hb.z * s * 0.2).normalized()
			var ax := _axes(d, -face)
			_bone[B_ANT + sd * 8 + j] = Transform3D(ax, p)
			p += d * ANT_LONG / 7.0
			var lag := wind * 0.010 * u
			d = (d + to * 0.085 * u * u + hb.z * s * (0.13 - 0.30 * u * u) + lag + Vector3(0, 0.02 * sin(clock * 1.7 + sd * 2.0 + u * 3.0), 0) * u).normalized()
	# --- her tongue: rolled under her face; it uncoils
	var tp := _bone[B_HEAD] * Vector3(25, -15, 0)
	var td := (hb.x * 0.75 - hb.y * 0.75).normalized()
	var open: float = P["tongue"]
	for j in 8:
		_bone[B_TONGUE + j] = Transform3D(_axes(td, hb.y), tp)
		tp += td * 14.0 * lerpf(1.0 - 0.07 * j, 1.0, open)
		td = td.rotated(hb.z, -lerpf(1.02, 0.10 + 0.16 * sin(clock * 5.0 - j * 0.9), open))
	# --- her abdomen: nine rings behind her, curling under, swaying after her way
	var ad := -A
	var ap := C - A * 44.0 + D * 3.0
	var curl := deg_to_rad(float(P["curl"])) / 8.0
	for j in 9:
		_bone[B_AB + j] = Transform3D(_axes(ad, D), ap)
		ap += ad * AB_SEG
		ad = (ad.rotated(S, curl) + wind * 0.0045 * (j / 8.0)).normalized()
	# --- her legs
	var plant: float = P["plant"]
	var reach: float = P["reach"]
	for leg in 6:
		var pr := leg % 3
		var s := -1.0 if leg < 3 else 1.0
		var L: Array = LEGS[pr]
		var coxa: Vector3 = C + A * [34.0, 6.0, -22.0][pr] + S * s * [22.0, 30.0, 32.0][pr] - D * [40.0, 46.0, 42.0][pr]
		var tuck_f: Vector3 = (A * [0.75, 0.45, 0.1][pr] - D * 0.55 + S * s * 0.42).normalized()
		var reach_f: Vector3 = (A * [0.6, 0.05, -0.55][pr] - D * 0.1 + S * s * 0.85 + Vector3.UP * 0.25).normalized()
		var kn: Vector3 = coxa + tuck_f.lerp(reach_f, reach).normalized() * float(L[0])
		var tuck_t: Vector3 = (tuck_f * -0.8 - D * 0.42 - A * 0.25).normalized()
		var reach_t: Vector3 = (A * [0.35, 0.0, -0.3][pr] + S * s * 0.25 - Vector3.UP).normalized()
		var an: Vector3 = kn + tuck_t.lerp(reach_t, reach).normalized() * float(L[1])
		var td2 := (-A * 0.9 - D * 0.3).lerp(-Vector3.UP + A * 0.2, 0.85 * reach).normalized() + wind * 0.01
		var foot := an + td2.normalized() * float(L[2])
		var pl := plant if pr > 0 else float(P["plantf"])
		if pl > 0.0:
			var spot: Vector3 = turn * Vector3([138.0, 46.0, -66.0][pr], 2.0, s * [98.0, 146.0, 126.0][pr])
			var o := Vector3(spot.x - coxa.x, 0, spot.z - coxa.z).normalized()
			var an2 := spot - o * float(L[2]) * 0.74 + Vector3.UP * 20.0
			# (reared higher than her legs are long, they come up off the stones with her)
			var far := (an2 - coxa).length()
			var most := float(L[0]) + float(L[1]) - 2.0
			if far > most:
				an2 = coxa + (an2 - coxa) * most / far
				spot = an2 + (spot - an2).normalized() * float(L[2])
			var kn2 := _ik(coxa, an2, L[0], L[1], o + Vector3.UP * 1.5)
			var e := pl * pl * (3.0 - 2.0 * pl)
			kn = kn.lerp(kn2, e)
			an = an.lerp(an2, e)
			foot = foot.lerp(spot, e)
		foot.y = maxf(foot.y, 2.0)
		_bone[B_LEG + leg * 3] = Transform3D(_axes(kn - coxa, D), coxa)
		_bone[B_LEG + leg * 3 + 1] = Transform3D(_axes(an - kn, (kn - coxa) * 1.0 + Vector3.UP * 0.1), kn)
		_bone[B_LEG + leg * 3 + 2] = Transform3D(_axes(foot - an, Vector3.UP + (foot - an).normalized() * 0.2), an)
	# --- her wings: the root ahead of the move, the tip last
	# (both sides of her beat together: their moments worked out once)
	var beats: Array = [[], []]
	for hd in 2:
		for j in NODES:
			beats[hd].append(beat.call(t + lead * (1.0 - j / float(NODES - 1)) - (HIND_LATE if hd == 1 else 0.0)))
	for wg in 4:
		var hind := wg % 2 == 1
		var s := -1.0 if wg < 2 else 1.0
		var L := LH if hind else LF
		var p := C + A * (-20.0 if hind else 22.0) + S * s * (34.0 if hind else 38.0) + D * (32.0 if hind else 38.0)
		var seg := L / (NODES - 1)
		var first := 0.0
		for j in NODES:
			var u := j / float(NODES - 1)
			var Q: Dictionary = beats[wg % 2][j]
			var el: float = Q["wing"] - (4.0 if hind else 0.0)
			# (its bend never more than a wing bears)
			if j == 0:
				first = el
			el = first + clampf(el - first, -62.0 * u, 62.0 * u)
			var sw := deg_to_rad((-26.0 if hind else 9.0) + float(Q["sweep"]) * (0.8 if hind else 1.0) - 5.0 * u * u)
			var tw := deg_to_rad(float(Q["twist"]) * (0.7 if hind else 1.0) * (0.55 + 0.6 * u) + (8.0 if hind else 11.0))
			var e2 := deg_to_rad(el + (10.0 if not hind else 6.0) * u * u)
			var lat := S * s * cos(e2) + D * sin(e2)
			var c := lat * cos(sw) + A * sin(sw)
			var d := lat * sin(sw) - A * cos(sw)
			var nn := c.cross(d) * s
			d = d * cos(tw) + nn * sin(tw)
			nn = c.cross(d) * s
			_bone[B_WING + wg * NODES + j] = Transform3D(Basis(c, d, nn), p)
			p += c * seg
	if not limbs.is_empty():
		_limbs(limbs, turn)
	for i in BONES:
		var T := _bone[i]
		_b[i * 3] = Vector4(T.basis.x.x, T.basis.y.x, T.basis.z.x, T.origin.x)
		_b[i * 3 + 1] = Vector4(T.basis.x.y, T.basis.y.y, T.basis.z.y, T.origin.y)
		_b[i * 3 + 2] = Vector4(T.basis.x.z, T.basis.y.z, T.basis.z.z, T.origin.z)


## What a move sets by hand over the pose: "legs" {leg: [foot (forward, up, right), how much of it 0 to 1]}, `leg_k` how far her legs unfold; "wings" {wing:
## [Vector4(height, sweep, twist, bend), how much]}; "tongue": a run of points (forward, up, right), `thick`; "tilt": all of her turned over (degrees round
## her length, her breadth, upright), about her trunk.
func _limbs(q: Dictionary, turn: Basis) -> void:
	var T0: Transform3D = _bone[B_TRUNK]
	var lk0: float = q.get("leg_k", 1.0)
	for leg in q.get("legs", {}):
		var w: float = q["legs"][leg][1]
		if w <= 0.001:
			continue
		var foot: Vector3 = turn * (q["legs"][leg][0] as Vector3)
		var i: int = B_LEG + leg * 3
		var lk := lerpf(1.0, lk0, w)
		var L: Array = LEGS[leg % 3]
		var coxa: Vector3 = _bone[i].origin
		if w < 1.0:
			foot = (_bone[i + 2] * Vector3(float(L[2]) * 0.8, 0, 0)).lerp(foot, w)
		var out := (foot - coxa) * Vector3(1, 0, 1)
		out = out.normalized() if out.length() > 1.0 else turn * Vector3(0, 0, 1)
		# (the last joint comes down on its point)
		var an := foot - (out * 0.35 + Vector3.DOWN).normalized() * float(L[2]) * lk
		var most := (float(L[0]) + float(L[1])) * lk - 2.0
		if (an - coxa).length() > most:
			an = coxa + (an - coxa).normalized() * most
		var kn := _ik(coxa, an, float(L[0]) * lk, float(L[1]) * lk, out * 0.8 + Vector3.UP * 1.6)
		_bone[i] = Transform3D(_axes(kn - coxa, T0.basis.y).scaled_local(Vector3(lk, lk, lk)), coxa)
		_bone[i + 1] = Transform3D(_axes(an - kn, (kn - coxa) + Vector3.UP * 0.1).scaled_local(Vector3(lk, lk, lk)), kn)
		_bone[i + 2] = Transform3D(_axes(foot - an, Vector3.UP + out * 0.3).scaled_local(Vector3(clampf((foot - an).length() / float(L[2]), 0.5, 1.9), lk, lk)), an)
	for wg in q.get("wings", {}):
		var wk: float = q["wings"][wg][1]
		if wk <= 0.001:
			continue
		var g: Vector4 = q["wings"][wg][0]
		var hind: bool = wg % 2 == 1
		var s := -1.0 if wg < 2 else 1.0
		var p: Vector3 = _bone[B_WING + wg * NODES].origin
		var at0 := p
		var seg := (LH if hind else LF) / (NODES - 1)
		for j in NODES:
			var u := j / float(NODES - 1)
			var el := deg_to_rad(g.x + g.w * u * u)
			var sw := deg_to_rad(g.y)
			var lat := T0.basis.z * s * cos(el) + T0.basis.y * sin(el)
			var c := lat * cos(sw) + T0.basis.x * sin(sw)
			var d := lat * sin(sw) - T0.basis.x * cos(sw)
			var nn := c.cross(d) * s
			d = d * cos(deg_to_rad(g.z)) + nn * sin(deg_to_rad(g.z))
			nn = c.cross(d) * s
			var k: int = B_WING + int(wg) * NODES + j
			var B := Basis(c, d, nn)
			if wk < 1.0:
				# (between the two, turned and not squeezed)
				var was := _bone[k].basis.orthonormalized()
				B = Basis(was.get_rotation_quaternion().slerp(B.get_rotation_quaternion(), wk)) if was.determinant() > 0.0 and B.determinant() > 0.0 else _between(was, B, wk)
			_bone[k] = Transform3D(B, at0)
			at0 += B.x * seg
			p += c * seg
	if q.has("tongue"):
		var P: Array = [_bone[B_HEAD] * Vector3(27, -17, 0)]
		for v in q["tongue"]:
			P.append(turn * (v as Vector3))
		var cu := Curve3D.new()
		for i in P.size():
			var tn: Vector3 = (P[mini(i + 1, P.size() - 1)] - P[maxi(i - 1, 0)]) / 6.0
			cu.add_point(P[i], -tn, tn)
		var long := cu.get_baked_length()
		tongue_way = PackedVector3Array()
		for i in 41:
			tongue_way.append(cu.sample_baked(long * i / 40.0, true))
		for j in 8:
			_bone[B_TONGUE + j] = Transform3D(Basis(Vector3.RIGHT * 0.01, Vector3.UP * 0.01, Vector3.BACK * 0.01), P[0])
	else:
		tongue_way = PackedVector3Array()
	if q.has("tilt") and (q["tilt"] as Vector3).length() > 0.01:
		var e: Vector3 = q["tilt"]
		var R := Basis(turn * Vector3(1, 0, 0), deg_to_rad(e.x)) * Basis(turn * Vector3(0, 0, 1), deg_to_rad(e.y)) * Basis(Vector3.UP, deg_to_rad(e.z))
		for i in BONES:
			_bone[i] = Transform3D(R * _bone[i].basis, T0.origin + R * (_bone[i].origin - T0.origin))


## Where her tongue lies when a move has it (its own drawing: moth_fight_fx.gd), 41 points; none, it is rolled up on her own bones.
var tongue_way := PackedVector3Array()


## (two ways a left wing stands, which are no turns but mirrored ones: the same between them)
static func _between(a: Basis, b: Basis, k: float) -> Basis:
	var m := Basis(Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(0, 0, -1))
	return Basis((a * m).orthonormalized().get_rotation_quaternion().slerp((b * m).orthonormalized().get_rotation_quaternion(), k)) * m


## (how far ahead of its tip a wing's root goes, seconds; how much later the hind wings come)
const LEAD := 0.16
## (now; in a blow it is less, or the blow would begin before its warning ends)
var lead := LEAD
const HIND_LATE := 0.05


## A point of her on her picture, dots.
static func dot_of(p: Vector3) -> Vector2:
	return Vector2(AX + p.dot(RIGHT) * 1.154701, AY - (p - EYE * p.dot(EYE)).dot((Vector3.UP - EYE * EYE.y).normalized()) * 1.154701)


func bone(i: int) -> Transform3D:
	return _bone[i]


## A point of a wing (`wg`: 0 fore left, 1 hind left, 2 fore right, 3 hind right), shares of its length.
func on_wing(wg: int, x: float, y: float) -> Vector3:
	var L := LH if wg % 2 == 1 else LF
	var seg := 1.0 / (NODES - 1)
	var j := clampi(int(x / seg), 0, NODES - 2)
	var w := clampf((x - j * seg) / seg, 0.0, 1.0)
	return (_bone[B_WING + wg * NODES + j] * Vector3((x - j * seg) * L, y * L, 0)).lerp(_bone[B_WING + wg * NODES + j + 1] * Vector3((x - (j + 1) * seg) * L, y * L, 0), w)
