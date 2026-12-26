## THE WAY THROUGH: what he sees while the light has him (portal_ahead.gd `trip`): HE FALLS. Down a well whose wall is the wheel's own water seen from inside, in the wheel's
## sixteen inks; its stones' carved signs come up out of the deep, burning, and pass him; and far below the place he goes to opens, grows, and is the light he steps out of.
##   ON THE GAME'S OWN DOTS: all of it is drawn small, a dot of the game to a dot (`_view`), and shown as large as the game shows its dots (`_shown`): no line of it is finer
##     or smoother than one of theirs, and a phone reckons a sixteenth of its glass.
##   THE WALL is one picture (tools/portal_fall.py, assets/portal/fall.solid): how light the water is, by how far round and by the logarithm of how far off; so it may run
##     toward him for ever, and nothing in it is drawn out of shape. The shader cuts it into inks: dark in the deep, light toward him, lit from the lower left as the wheel is.
##   HE is his own figure at his own size, in the pictures of his roll: over and over, and round from one of his eight sides to the next; what hangs on him flies upward.
##   Nothing here knows how long it lasts: `begin`, then `fill` till the light has all of the screen, `last` when the place is laid, `grow` till it is all there is.
extends Node

const Portal := preload("res://scripts/portal.gd")
const PortalRun := preload("res://scripts/portal_run.gd")
const Ink := preload("res://scripts/ink.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const FILE := "res://assets/portal/fall.solid"

## The light of a place that no picture in the wheel is of, nine tones from its shade to its brightest (all others have theirs in the wheel's `lights`): the four great ones', the last hall's;
## 0: the town in the evening.
const LIGHTS := {
	0: [[24, 16, 34], [50, 28, 40], [86, 48, 42], [128, 74, 44], [176, 106, 50], [220, 144, 62], [246, 184, 94], [255, 220, 148], [255, 246, 214]],
	5: [[24, 8, 24], [52, 14, 34], [88, 24, 44], [130, 38, 56], [176, 60, 70], [214, 92, 88], [240, 138, 118], [252, 192, 164], [255, 238, 220]],
	15: [[20, 16, 26], [40, 30, 34], [68, 50, 38], [104, 76, 44], [146, 108, 52], [188, 144, 66], [224, 184, 96], [246, 220, 154], [255, 247, 220]],
	20: [[18, 16, 46], [34, 30, 76], [56, 50, 108], [84, 78, 142], [118, 112, 176], [154, 150, 206], [190, 188, 230], [222, 222, 246], [246, 246, 255]],
	25: [[14, 5, 22], [32, 8, 38], [58, 12, 56], [100, 18, 78], [160, 28, 100], [224, 54, 124], [255, 104, 128], [255, 172, 108], [255, 240, 172]],
}

const WALL := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D strands : filter_linear_mipmap, repeat_enable;
uniform sampler2D round_ : filter_nearest;      // (of each dot of a quarter round the middle: how far round, and the logarithm of how far off: no dot reckons them again)
uniform sampler2D inks : filter_nearest;
uniform sampler2D ramp : filter_nearest;        // (the light of the place ahead)
uniform sampler2D place : filter_linear_mipmap; // (its picture, as the wheel shows it)
uniform bool seen = false;
uniform vec2 size = vec2(634.0, 293.0);
uniform vec2 mid;          // where the light took him, and how far it has come
uniform float reach = 0.0;
uniform vec2 deep;         // the middle of the well; and how far its bottom lies from there: it winds
uniform vec2 bend;
uniform float go = 0.0;    // how far he has fallen, how far it has turned, and which way round (-1: home)
uniform float turn = 0.0;
uniform float way = 1.0;
uniform float calm = 0.0;
uniform float pink = 9999.0; // (from there outward it is still the enemy's)
uniform vec4 at[6];        // the signs: where, how large (half), how hot: they light the water
uniform vec2 him;          // where he is; whether it is dark behind him
uniform float dim = 1.0;
uniform vec2 beat = vec2(1.0, 0.0);  // (which way the light has run that goes about the wall)
uniform vec2 hole;         // the place ahead
uniform float wide = 0.0;
uniform bool live = false; // (it is laid: seen through the hole itself)
uniform float t = 0.0;
float h1(float n) { return fract(sin(n * 78.233) * 43758.5453); }
vec3 ink(int n, int row) { return texelFetch(inks, ivec2(clamp(n, 0, 8), row), 0).rgb; }
// (the table holds a quarter: the others are it over again)
vec2 about(vec2 q) {
	vec2 c = texelFetch(round_, min(ivec2(abs(q)), textureSize(round_, 0) - 1), 0).rg;
	return vec2(q.x < 0.0 ? (q.y < 0.0 ? c.r - 0.5 : 0.5 - c.r) : (q.y < 0.0 ? -c.r : c.r), c.g + 5.0);
}
void fragment() {
	vec2 p = floor(UV * size) + 0.5;
	// THE LIGHT THAT CLOSES OVER HIM: its edge torn, as the wheel's own is
	vec2 m = p - mid;
	float e = 99.0;
	if (reach < 1500.0) {
		e = reach - length(m) - (reach * 0.22 + 3.0) * textureLod(strands, vec2(about(m).x, t * 0.21), 2.5).r;
		if (e < 0.0) discard;
	}
	// THE WELL: how far from its middle, which itself lies further aside the deeper one looks
	vec2 o = p - deep;
	float d = clamp(1.0 - (about(o).y - 2.08) / 3.8, 0.0, 1.0);
	vec2 q = o - bend * d * sqrt(d);
	d = clamp(1.0 - (about(q).y - 2.08) / 3.8, 0.0, 1.0);
	q = o - bend * d * sqrt(d);
	float r = max(length(q), 1.0);
	vec2 to = q / r;
	vec2 al = about(vec2(q.x * way, q.y));
	float a = al.x, l = al.y, fine = 7.70 - 1.4427 * l;
	vec2 on = vec2(a + turn - 0.03 * l, (l - go) * 0.31831);
	float s = textureLod(strands, on, max(fine, 0.0)).r * 2.0 - 1.0;
	float k = 7.6 * r / (r + 165.0) + 0.62 * dot(to, vec2(-0.737, 0.675)) * min(1.0, r / 120.0) + 3.8 * r / (r + 60.0) * (1.0 - 0.25 * calm) * s;
	// (it is darkest round him: he stands clear of it)
	k += 0.42 * dot(to, beat) * min(1.0, r / 90.0);
	k -= 1.5 * dim * smoothstep(64.0, 22.0, length(p - him));
	// (a light on it ends in rags, each a hair of the water's own way)
	float hair = (on.x * 2.0 - on.y) * 62.0;
	float torn = h1(floor(hair)) * 0.65 + h1(floor(hair * 0.37) + 50.0) * 0.35;
	// (here and there a crest breaks, white)
	k += 1.4 * smoothstep(0.35, 0.75, s) * step(0.62 + 0.12 * calm, torn) * smoothstep(60.0, 130.0, r);
	// (a sign lights the water round it)
	for (int i = 0; i < 6; i++) { vec2 z = (p - at[i].xy) * at[i].z; k += at[i].w * max(0.0, 1.0 - 0.13 * dot(z, z)); }
	// (white is for the crests alone)
	k = k > 7.4 ? 7.4 + (k - 7.4) * 0.6 : k;
	int n = int(clamp(floor(k + 0.5), 0.0, 8.0));
	vec3 c = ink(n, r * (1.0 + 0.4 * s + 0.5 * (torn - 0.5)) + 8.0 * s > pink ? 1 : 0);
	bool through = false;
	// THE PLACE AHEAD: its light on the wall, in flat steps; and the hole itself, its edge hung with the water's own strands
	vec2 h = p - hole;
	float off = length(h), by = off - wide;
	if (wide > 0.5) {
		float g = by / (wide * 1.5 + 9.0) - 0.22 * s + 0.42 * (torn - 0.5);
		// (near it all of the water has it; further off only the strands that stand out)
		if (g < 0.32 || (g < 1.7 && s > (g - 0.32) * 0.75 - 0.25)) c = texelFetch(ramp, ivec2(clamp(n + (g < 0.32 ? 1 : 0), 1, n > 6 && s > 0.35 ? 8 : 7), 0), 0).rgb;
		float into = -by + (2.0 + wide * 0.14) * s + 1.5 * (h1(floor(about(h).x * 56.0) + floor(t * 12.0)) - 0.5);
		if (into > 0.0) {
			float rim = min(2.0 + wide * 0.05, 7.0);
			if (into < rim) c = texelFetch(ramp, ivec2(8, 0), 0).rgb;
			else if (into < rim * 2.2) c = texelFetch(ramp, ivec2(7, 0), 0).rgb;
			else if (live) through = true;
			else {
				vec2 z = vec2(textureSize(place, 0));
				vec3 b = texelFetch(ramp, ivec2(int(clamp(8.4 - 3.4 * off / wide + 1.6 * s, 3.0, 8.0)), 0), 0).rgb;
				c = seen ? mix(textureLod(place, (h * 62.0 / wide + z * 0.5) / z, max(0.0, log2(62.0 / wide))).rgb, b, 0.25) : b;
			}
		}
	}
	if (e < 2.0) c = ink(8, pink < 900.0 ? 1 : 0);
	else if (e < 5.0 + reach * 0.012) c = ink(7, pink < 900.0 ? 1 : 0);
	COLOR = through ? vec4(0.0) : vec4(c, 1.0);
}
"""

## A CARVED SIGN, burning, on a sheet of its own as large as it is: cut with a chisel, its edges chipped, two faces to a cut, the one toward the light the lighter; white hot along the
## bottom, never evenly; a dark line round it that parts it from the water; and what burns off it left behind it, down the way it came up.
const SIGN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D strands : filter_linear_mipmap, repeat_enable;
uniform sampler2D signs : filter_linear, repeat_disable;
uniform sampler2D inks : filter_nearest;
uniform vec4 told;         // (a sign's side on the sheet; how much of it that shows; how far off its darkest is; the sheet's width)
uniform vec4 at;           // where, how large (half), how it leans
uniform vec4 of;           // its corner on the sheet; whose light it burns with (0 the friend's, 1 the enemy's); which it is
uniform vec2 corner;       // (its sheet's)
uniform vec2 wh;
uniform vec2 deep;
uniform vec3 hole;         // (the hole's edge takes it: where, how wide; 0: it passes before it)
uniform vec3 lit;          // (and the light's, that closes over him)
uniform float t = 0.0;
vec3 ink(int n, int row) { return texelFetch(inks, ivec2(clamp(n, 0, 8), row), 0).rgb; }
// (how far a place on its face is from the nearest cut; off the face, further)
float cut_at(vec2 b) {
	vec2 in_ = vec2(0.5 / told.x), u = clamp(b / told.y * 0.5 + 0.5, in_, 1.0 - in_);
	return textureLod(signs, of.xy + u * vec2(told.x / told.w, told.x / float(textureSize(signs, 0).y)), 0.0).r * told.z + length(max(abs(b) - told.y, vec2(0.0)));
}
void fragment() {
	vec2 p = corner + floor(UV * wh) + 0.5;
	if (length(p - hole.xy) < hole.z || length(p - lit.xy) > lit.z) discard;
	float half_ = at.z, cs = cos(at.w), sn = sin(at.w), dot_ = 1.0 / half_, thick = max(0.105, 0.6 * dot_), line = max(0.055, 1.2 * dot_);
	vec2 b = (p - at.xy) / half_;
	b = vec2(b.x * cs + b.y * sn, b.y * cs - b.x * sn);
	int row = of.z > 0.5 ? 1 : 0;
	float d = cut_at(b);
	// (nothing of it reaches further than its flames)
	if (d > thick + 0.36) discard;
	vec3 c = vec3(-1.0);
	if (half_ < 8.0) { if (d < thick) c = ink(half_ < 5.0 ? 7 : 8, row); }
	else {
		vec2 own = b + vec2(of.w * 0.37, of.w * 0.61);
		float chip = textureLod(strands, own * vec2(0.42, 0.8), 3.0).r, w = textureLod(strands, own * vec2(0.09, 0.16) + vec2(t * 0.05, t * 0.30), 0.5).r;
		float edge = thick * (0.72 + 0.62 * chip);
		if (d < thick * (row == 1 ? 0.06 + 0.5 * w : 0.20 + 0.70 * w)) c = ink(8, row);
		else if (d < edge) {
			vec2 from = vec2(-0.7 * cs + 0.7 * sn, 0.7 * cs + 0.7 * sn) * 0.05;
			float face = cut_at(b + from) - cut_at(b - from);
			c = ink(row == 1 ? (face > 0.0 ? 6 : 5) : (face > 0.0 ? 7 : 6), row);
		} else if (d < edge + line) c = ink(1, row);
		else {
			vec2 back = normalize(deep - at.xy + vec2(0.01));
			back = vec2(back.x * cs + back.y * sn, back.y * cs - back.x * sn);
			// (tongues of it, each of a length of its own)
			float hair = textureLod(strands, vec2(dot(own, vec2(-back.y, back.x)) * 0.23, t * 0.45 + of.w * 0.2), 1.0).r * 2.0 - 1.0;
			int left_ = 0;
			for (int j = 3; j >= 1; j--) {
				float g = float(j) * 1.3;
				if (cut_at(b - back * g * 0.085) < thick * (1.12 - 0.15 * g) && hair > -0.85 + 0.26 * g) left_ = 8 - j;
			}
			if (left_ > 0) c = ink(row == 1 ? left_ - 1 : left_, row);
			else if (d < edge + line * 2.2) c = ink(2, row);
		}
	}
	if (c.r < 0.0) discard;
	COLOR = vec4(c, 1.0);
}
"""

## He himself, in the light of the wall that goes by: his own colours a little into its, an edge of it down his left and a fainter one down his right.
const LIT := """
shader_type canvas_item;
render_mode unshaded;
uniform vec3 bright = vec3(0.46, 0.89, 0.91);
uniform vec3 dull = vec3(0.17, 0.67, 0.78);
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec2 from = vec2(-1.0, 0.4);
uniform float glare = 0.0;
float there(sampler2D pic, vec2 u) { return u.x < box.x || u.y < box.y || u.x >= box.z || u.y >= box.w ? 0.0 : texture(pic, u).a; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (c.a > 0.2) {
		vec2 z = TEXTURE_PIXEL_SIZE;
		float y = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		// (the dark line round him is made light: he is lit from all round)
		bool rim = there(TEXTURE, UV + vec2(z.x, 0.0)) < 0.4 || there(TEXTURE, UV - vec2(z.x, 0.0)) < 0.4 || there(TEXTURE, UV + vec2(0.0, z.y)) < 0.4 || there(TEXTURE, UV - vec2(0.0, z.y)) < 0.4;
		// (one in black takes more of it than one in white)
		c.rgb = mix(c.rgb, mix(vec3(0.13, 0.34, 0.60), bright, y), 0.14 + 0.30 * clamp(1.0 - y * 2.6, 0.0, 1.0)) * 1.12;
		if (rim) c = vec4(there(TEXTURE, UV + from * z * 1.5) < 0.4 ? bright : dull, 1.0);
		else if (there(TEXTURE, UV + from * z * 2.5) < 0.4) c.rgb = mix(c.rgb, bright, 0.7);
		else if (there(TEXTURE, UV - from * z * 2.5) < 0.4) c.rgb = mix(c.rgb, dull, 0.4);
		c.rgb = mix(c.rgb, vec3(0.87, 0.99, 0.97), glare);
	}
	COLOR = c;
}
"""

## (his eight sides in the order one sees them as he turns about)
const ROUND := ["toward", "front", "side", "back", "away", "backL", "sideL", "frontL"]
## (over and over: these of his roll's pictures; and the last of them, coming up out of it, are how he lands)
const OVER := [1, 8]
const FPS := 13.0
## (she glides where the others roll: she is turned over herself)
const TURNED := ["necromancer"]

const TABLE := Vector2i(700, 420)
static var _tex := {}
static var _made := {}
static var _maker := -1

var main = null
var home := false
var hue := 0
var great := false
var _sees := false         # (the wheel has a picture of the place)
var _view: SubViewport
var _shown: TextureRect
var _wall: ColorRect
var _mat: ShaderMaterial
var _cuts: Array = []      # the signs, each a sheet with its own fire
var _live: Node2D          # what flies past before him
var _him: Node2D
var _back: Node2D
var _pic: Sprite2D
var _over: Sprite2D
var _fore: Node2D
var _tails = null
var _tails_dt := 0.0
var _art = null
var _list := -1
var _painted := false
var _each := 2.0
var _dots := Vector2(634, 293)
var _t := -1.0
var _go := 0.0
var _turn := 0.0
var _fast := 1.0           # (how fast he falls: the picture grows by e in 1 / _fast seconds)
var _signs: Array = []     # [born at (how far he had fallen), where round, which, pink, how large]
var _next_sign := 0.0
var _deck: Array = []
var _last := {}
var _mid := Vector2.ZERO
var _reach := 0.0
var _hole := Vector2.ZERO
var _wide := 0.0
var _rows: Array = []
var _lands := -1.0         # (how far he is in coming down: 0 to 1)
var _to := Vector2.ZERO
var _side := 0


## Its pictures, read; of no thread's own.
static func unpack() -> Dictionary:
	var h := Portal._open(FILE)
	var sh := Portal._open(Portal.HOME + "shared.solid")
	var out := {"head": h, "shared": sh}
	for k in ["strands", "signs"]:
		out[k] = Portal._image(h, h["by"][k])
	out["strands"].generate_mipmaps()
	# (a quarter round a middle, as far as a phone's screen goes; the logarithm less five: so half a number is fine enough)
	var L := PackedFloat32Array()
	L.resize(TABLE.x * TABLE.y * 2)
	var i := 0
	for y in TABLE.y:
		var yy := (y + 0.5) * (y + 0.5)
		for x in TABLE.x:
			L[i] = atan2(y + 0.5, x + 0.5) / TAU
			L[i + 1] = 0.5 * log((x + 0.5) * (x + 0.5) + yy) - 5.0
			i += 2
	var im := Image.create_from_data(TABLE.x, TABLE.y, false, Image.FORMAT_RGF, L.to_byte_array())
	im.convert(Image.FORMAT_RGH)
	out["round"] = im
	return out


static func made() -> bool:
	return FileAccess.file_exists(FILE) and Portal.made("hall")


static func ready_made() -> void:
	if not _tex.is_empty():
		return
	if _maker >= 0:
		WorkerThreadPool.wait_for_task_completion(_maker)
		_maker = -1
	var u: Dictionary = _made if not _made.is_empty() else unpack()
	_made = {}
	_tex = {"head": u["head"], "shared": u["shared"], "strands": ImageTexture.create_from_image(u["strands"]), "signs": ImageTexture.create_from_image(u["signs"]), "round": ImageTexture.create_from_image(u["round"]),
		"inks": Portal._rows(u["shared"]["inks"], 16)}
	for n in SOUNDS:
		var f := "res://assets/sound/%s.%s" % [n, "ogg" if "fall" in n else "mp3"]
		_tex[n] = load(f) if ResourceLoader.exists(f) else null
		if "fall" in n and _tex[n] != null:
			_tex[n] = _tex[n].duplicate()
			_tex[n].loop = true


func _give() -> void:
	_mat.set_shader_parameter("round_", _tex["round"])
	var H: Dictionary = _tex["head"]
	for m in [_mat] + _cuts.map(func(c): return c.material):
		for k in ["strands", "signs", "inks"]:
			m.set_shader_parameter(k, _tex[k])
		m.set_shader_parameter("told", Vector4(H["cell"], H["reach"], H["far"], float(H["cell"]) * float(H["across"])))


## Drawn once as the game is opened and nobody sees it: the picture card has read its shaders before he needs them.
func warm() -> void:
	ready_made()
	_fit()
	_give()
	# (with pictures of the kinds it will have: some picture cards make a shader anew for each)
	_mat.set_shader_parameter("ramp", Portal._rows([LIGHTS[0]], 9))
	var none := Image.create(int(_tex["shared"]["mouth"][0]), int(_tex["shared"]["mouth"][1]), true, Image.FORMAT_RGB8)
	_mat.set_shader_parameter("place", ImageTexture.create_from_image(none))
	_mat.set_shader_parameter("reach", 9999.0)
	_view.render_target_update_mode = SubViewport.UPDATE_ONCE


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	# (read and reckoned on another thread, once, as the game is opened)
	if _tex.is_empty() and _maker < 0:
		_maker = WorkerThreadPool.add_task(func() -> void: _made = unpack())
	_view = SubViewport.new()
	_view.transparent_bg = true
	_view.disable_3d = true
	_view.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	_view.snap_2d_transforms_to_pixel = true
	_view.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_view.size = Vector2i(8, 8)
	add_child(_view)
	_wall = ColorRect.new()
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = WALL
	_wall.material = _mat
	_view.add_child(_wall)
	var burns := Shader.new()
	burns.code = SIGN
	for i in 6:
		var c := ColorRect.new()
		c.material = ShaderMaterial.new()
		c.material.shader = burns
		c.visible = false
		_view.add_child(c)
		_cuts.append(c)
	_him = Node2D.new()
	_view.add_child(_him)
	_back = Node2D.new()
	_back.draw.connect(func() -> void: _tails.draw_on(_back, 0.0, 0.0, false, 2.0) if _tails != null else null)
	_him.add_child(_back)
	_pic = _figure()
	_over = _figure()
	_fore = Node2D.new()
	_fore.draw.connect(func() -> void: _tails.draw_on(_fore, 0.0, 0.0, true, 2.0) if _tails != null else null)
	_him.add_child(_fore)
	_live = Node2D.new()
	_live.draw.connect(_draw_sparks)
	_view.add_child(_live)
	for i in 6:
		var p := AudioStreamPlayer.new()
		p.bus = &"Effects"
		add_child(p)
		_ears.append(p)


func _exit_tree() -> void:
	if _maker >= 0:
		WorkerThreadPool.wait_for_task_completion(_maker)
		_maker = -1


func _figure() -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = LIT
	s.material = m
	_him.add_child(s)
	return s


## Where it is shown: a picture over all of the screen, in the light's own layer.
func on(layer: CanvasLayer) -> void:
	_shown = TextureRect.new()
	_shown.texture = _view.get_texture()
	_shown.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_shown.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_shown.stretch_mode = TextureRect.STRETCH_SCALE
	_shown.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(_shown)


## The game's dots are laid as the game lays them here: how large, and where the first of them begins.
func _fit() -> void:
	var c: Transform2D = main.get_viewport().get_canvas_transform()
	_each = maxf(1.0, absf(c.x.x))
	var glass: Vector2 = main.get_viewport().get_visible_rect().size
	_dots = (glass / _each).ceil() + Vector2.ONE
	if _view.size != Vector2i(_dots):
		_view.size = Vector2i(_dots)
		_wall.size = _dots
		_mat.set_shader_parameter("size", _dots)
	_shown.size = _dots * _each
	_shown.position = Vector2(fposmod(c.origin.x, _each), fposmod(c.origin.y, _each)) - Vector2(_each, _each)


## A place on the glass, in dots.
func _dot(g: Vector2) -> Vector2:
	return (g - _shown.position) / _each


# --- the fall ---

## The light at `from` (on the glass) has him. `home_`: he is thrown home. What the wheel chose is known by the hero's level (portal_run.gd).
func begin(from: Vector2, home_: bool) -> void:
	ready_made()
	home = home_
	_t = 0.0
	_fit()
	var floor_no: int = 0 if home else PortalRun.floor_of(main)
	great = not home and PortalRun.BIG.has(PortalRun.of(main)["card"])
	var sh: Dictionary = _tex["shared"]
	var i: int = sh["places"].map(func(q): return int(q)).find(floor_no)
	var rows: Array = LIGHTS.get(floor_no, sh["lights"][2 + i] if i >= 0 else LIGHTS[15])
	_mat.set_shader_parameter("ramp", Portal._rows([rows], 9))
	_sees = i >= 0 and not home
	_mat.set_shader_parameter("seen", _sees)
	if i >= 0 and not home:
		var im: Image = Portal._image(sh, sh["by"]["place%d" % floor_no])
		im.convert(Image.FORMAT_RGB8)
		im.generate_mipmaps()
		_mat.set_shader_parameter("place", ImageTexture.create_from_image(im))
	_give()
	var H: Dictionary = _tex["head"]
	_mat.set_shader_parameter("way", -1.0 if home else 1.0)
	_mat.set_shader_parameter("calm", 1.0 if home else 0.0)
	_mat.set_shader_parameter("live", false)
	_go = randf() * 3.0
	_turn = randf()
	_fast = 0.85 if home else 1.25
	_loop_from = -1.0
	_said = -1.0
	_black = -9.0
	_overs = 0
	told = []
	_mid = _dot(from)
	_reach = 0.0
	_wide = 0.0
	_lands = -1.0
	# (the signs: never the same two in sight; the place's own is the last, and a great one's is the enemy's)
	_last = {"which": floor_no, "pink": great, "u": _turn + 0.08} if floor_no >= 1 and floor_no <= int(H["many"]) else {}
	_deck = []
	_signs = []
	for n in 3 if home else 4:
		_sign(_go - (0.6 + n * 0.72) * (1.25 if home else 1.0))
	_signs.reverse()
	_next_sign = _go + 0.25
	_dress()
	_step(0.0)
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS


func _sign(born: float, which := 0, pink := false, large := 0.25) -> void:
	if which == 0:
		if _deck.is_empty():
			_deck = range(1, int(_tex["head"]["many"]) + 1)
			_deck.erase(int(_last.get("which", 0)))
			_deck.shuffle()
		which = _deck.pop_back()
	# (each a good third of the way round from the one before it)
	var u: float = fposmod(float(_signs[-1][1]) + 0.36 + 0.1 * randf(), 1.0) if not _signs.is_empty() else randf()
	_signs.append([born, u, which, pink, large, false])


## The light spreads from where it took him: `k` 0 to 1.
func fill(k: float) -> void:
	# (it begins as large as the light he went into)
	_reach = lerpf(52.0, _dots.length() * 1.45 + 10.0, k * k)
	# (the light has closed over him)
	if k >= 1.0 and _loop_from < 0.0:
		_loop_from = _t
		_hear("pt_fall_home_1" if home else "pt_fall_1", 0, 0.0, -60.0)


## The place is laid: no other sign comes, and he falls faster toward the hole.
func last() -> void:
	_next_sign = INF


## A few pictures more and the hole grows (portal_ahead.gd): it is heard to swell; and the great one's sign, whose loudest moment is the one in which it goes by.
func near() -> void:
	_hear("pt_ahead_1", 1, AHEAD - SOON)
	if _last.get("pink", false):
		_black = _t
		_hear("pt_sign_black_1", 2)


## Out of the light (the wheel in town coughs for itself: portal.gd).
func out() -> void:
	_hear("pt_out_1", 3)


## The hole grows till it is all there is: `k` 0 to 1; its middle comes over the glass's `at_`, where he steps out; `foot`: where he will stand (INF: nowhere, it swallows him).
var _w0 := 0.0
var _h0 := Vector2.ZERO
func grow(k: float, at_: Vector2, foot: Vector2) -> void:
	if _lands < 0.0:
		_w0 = maxf(_wide, 5.0)
		_h0 = _hole
		_mat.set_shader_parameter("live", true)
		_side = main.hero._side
	_lands = k
	var a := _dot(at_)
	var far := 0.0
	for c in [Vector2.ZERO, Vector2(1, 0), Vector2(0, 1), Vector2.ONE]:
		far = maxf(far, a.distance_to(c * _dots))
	_hole = _h0.lerp(a, smoothstep(0.0, 0.5, k))
	_wide = _w0 * pow(far * 1.25 / _w0, pow(k, 1.15))
	_to = _dot(foot) if foot != Vector2.INF else Vector2.INF


## He is down, and walks: the game shows him from here on.
func let_him_go() -> void:
	_list = -1
	_him.visible = false


func end() -> void:
	_t = -1.0
	_ears[0].stop()
	_view.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_pic.texture = null
	_over.texture = null
	_art = null
	_tails = null


func _process(dt: float) -> void:
	if _t >= 0.0:
		_step(minf(dt, 0.05))
	elif _maker >= 0 and WorkerThreadPool.is_task_completed(_maker):
		warm()


func _step(dt: float) -> void:
	_t += dt
	_fit()
	_heard_step(dt)
	var haste := 1.0 + (2.6 * smoothstep(0.0, 0.5, _lands) if _lands >= 0.0 else 0.8 if _next_sign == INF else 0.0)
	_rate = _fast * haste
	_go += dt * _rate
	_turn += dt * (0.030 if home else 0.055) * haste
	# (the well winds: its middle goes one way, its bottom another)
	var c := _dots * 0.5
	var sway := Vector2(sin(_t * 0.9 + 0.6), cos(_t * 0.7)) * Vector2(16, 9)
	var into := smoothstep(0.0, 0.35, _t)
	var deep := _mid.lerp(c + sway, into)
	var bend := Vector2(34.0 * cos(_t * 0.8 + 0.5), -24.0 + 12.0 * sin(_t * 1.1)) * into
	if _lands < 0.0:
		# (the place the wheel showed him falls away below him)
		var shown := 56.0 * exp(-_t * 6.0) if _sees and _t < 0.7 else 0.0
		# (from about the middle of it on: a small opening far below, no larger than that till the place is there)
		_hole = deep + bend * 0.93
		_wide = maxf(21.0 * (1.0 - exp(-maxf(0.0, _t - 0.5) * 1.2)) + 0.8 * sin(_t * 5.0) * smoothstep(0.5, 1.0, _t), shown if shown > 3.0 else 0.0)
	else:
		# (the well's middle goes over to it, so that he falls into it and not past it)
		var over := smoothstep(0.0, 0.5, _lands)
		deep = deep.lerp(_hole, over)
		bend *= 1.0 - over
	_mat.set_shader_parameter("t", _t)
	_mat.set_shader_parameter("beat", Vector2.from_angle(TAU * _t / (-1.2 if home else 0.9)))
	_mat.set_shader_parameter("go", _go)
	_mat.set_shader_parameter("turn", _turn)
	_mat.set_shader_parameter("mid", _mid)
	_mat.set_shader_parameter("reach", _reach)
	_mat.set_shader_parameter("deep", deep)
	_mat.set_shader_parameter("bend", bend)
	_mat.set_shader_parameter("hole", _hole)
	_mat.set_shader_parameter("wide", _wide)
	# (out of a great one's pink light: the friend's cyan comes up from below and drives it out)
	_mat.set_shader_parameter("pink", 14.0 * exp(_t * 5.5) if great and _t < 0.9 else 9999.0)
	_tell_signs(deep, bend)
	_show_him(dt, deep, c)
	_live.set_meta("deep", deep)
	_live.set_meta("bend", bend)
	_live.queue_redraw()


## Where the water that is `l` (the logarithm of how far off) and `u` (how far round) is seen.
func _seen(l: float, u: float, deep: Vector2, bend: Vector2) -> Vector2:
	var r := exp(l)
	var a := (u - _turn + 0.03 * l) * TAU
	var d := clampf(1.0 - log(maxf(r, 1.0) / 8.0) / 3.8, 0.0, 1.0)
	return deep + bend * d * sqrt(d) + Vector2(cos(a) * (-1.0 if home else 1.0), sin(a)) * r


func _tell_signs(deep: Vector2, bend: Vector2) -> void:
	if _go >= _next_sign:
		_sign(_go)
		_next_sign += 0.72 * (1.3 if home else 1.0)
	_signs = _signs.filter(func(q): return _go - q[0] < 4.2)
	var at: Array = []
	var of: Array = []
	var H: Dictionary = _tex["head"]
	var high: float = _tex["signs"].get_height()
	for n in mini(6, _signs.size()):
		# (the newest is the furthest off: it is drawn first)
		var q: Array = _signs[_signs.size() - 1 - n]
		var l: float = log(11.0) + _go - float(q[0])
		var r := exp(l)
		if l < log(11.0):
			continue
		var p := _seen(l, q[1], deep, bend)
		if not q[5] and l + _rate * SIGN_BEFORE > _edge(p, deep):
			q[5] = true
			_by()
		var k := int(q[2]) - 1
		at.append(Vector4(roundf(p.x), roundf(p.y), maxf(3.0, r * float(q[4])), 0.22 * sin(float(q[1]) * 40.0) + 0.1 * sin(_t * 1.3 + k)))
		of.append(Vector4(float(k % int(H["across"])) / float(H["across"]), float(k / int(H["across"])) * float(H["cell"]) / high, 1.0 if q[3] else 0.0, smoothstep(0.0, 0.5, l - log(11.0)) * (0.7 if home else 1.0)))
	var lone := -1
	# THE PLACE'S OWN SIGN, THE LAST: it comes up from beside the hole and hangs there, as near as this, till the hole grows; then it is past him in a moment
	if not _last.is_empty() and _t > 0.4:
		var l := lerpf(log(9.0), log(74.0 if _last["pink"] else 60.0), 1.0 - exp(-(_t - 0.4) * 1.5))
		if _lands >= 0.0:
			l = lerpf(l, log(1700.0), pow(clampf(_lands / 0.92, 0.0, 1.0), 1.5))
		var p := _seen(l, float(_last["u"]), deep, bend)
		if _lands > 0.2 and not _last["pink"] and not _last.has("said"):
			_last["said"] = true
			_by()
		var k := int(_last["which"]) - 1
		at = at.slice(0, 5) + [Vector4(roundf(p.x), roundf(p.y), exp(l) * (0.44 if _last["pink"] else 0.30), 0.16 * sin(_t * 1.6))]
		of = of.slice(0, 5) + [Vector4(float(k % int(H["across"])) / float(H["across"]), float(k / int(H["across"])) * float(H["cell"]) / high, 1.0 if _last["pink"] else 0.0, smoothstep(0.4, 0.9, _t))]
		lone = at.size() - 1
	var lights: Array = []
	for i in 6:
		var c: ColorRect = _cuts[i]
		var a: Vector4 = at[i] if i < at.size() else Vector4.ZERO
		# (one that is not on the screen is not reckoned)
		var box := Rect2(a.x - a.z * 1.5, a.y - a.z * 1.5, a.z * 3.0, a.z * 3.0).intersection(Rect2(Vector2.ZERO, _dots)) if a.z > 0.0 else Rect2()
		c.visible = box.size.x >= 1.0 and box.size.y >= 1.0
		lights.append(Vector4(a.x, a.y, 1.0 / a.z, of[i].w * 1.5) if a.z > 0.0 else Vector4(0, 0, 1, 0))
		if not c.visible:
			continue
		box = Rect2(box.position.floor(), (box.end.ceil() - box.position.floor()))
		c.position = box.position
		c.size = box.size
		var m: ShaderMaterial = c.material
		m.set_shader_parameter("corner", box.position)
		m.set_shader_parameter("wh", box.size)
		m.set_shader_parameter("at", a)
		m.set_shader_parameter("of", Vector4(of[i].x, of[i].y, of[i].z, i))
		m.set_shader_parameter("deep", deep)
		m.set_shader_parameter("t", _t)
		m.set_shader_parameter("hole", Vector3(_hole.x, _hole.y, _wide if _lands >= 0.0 and i != lone else 0.0))
		m.set_shader_parameter("lit", Vector3(_mid.x, _mid.y, _reach * 0.86))
	_mat.set_shader_parameter("at", lights)


# --- what one hears (docs/audit/2026-12-26/sounds/portal_fall/HOW.md) ---

const SOUNDS := ["pt_fall_1", "pt_fall_home_1", "pt_sign_1", "pt_sign_2", "pt_sign_3", "pt_sign_4", "pt_sign_black_1", "pt_ahead_1", "pt_out_1", "pt_tumble_1", "pt_tumble_2", "pt_tumble_3"]
## (a sign is loudest so long after its sound begins: then it leaves over the edge; how long the swell is, and how much of it there is time for: it ends as he is thrown out)
const SIGN_BEFORE := 0.3
const AHEAD := 0.8
const SOON := 0.42
var _ears: Array = []
var _loop_from := -1.0
var _loud := 0.0
var _said := -1.0
var _black := -9.0
var _which := 0
var _overs := 0
var _rate := 1.0
var told: Array = []       # (what has sounded on this trip: [seconds in, name]: a check reads it)


## (the first four are each kept for one thing: the loop, the swell, the great one's sign, the way out)
func _hear(n: String, i: int, from := 0.0, db := 0.0) -> void:
	told.append([snappedf(_t, 0.01), n])
	if _tex.get(n) == null:
		return
	_ears[i].stream = _tex[n]
	_ears[i].volume_db = db
	_ears[i].play(from)


## A sign goes past him: one of the four in turn, never two at once, none under a great one's.
func _by() -> void:
	if _t < 0.3 or _t - _said < 0.35 or _t - _black < 1.0 or (_lands > 0.35 and _last.get("said", false)):
		return
	_said = _t
	_which = _which % 4 + 1
	_hear("pt_sign_%d" % _which, 4)


func _heard_step(dt: float) -> void:
	if _loop_from >= 0.0:
		_loud = move_toward(_loud, 0.0 if _lands > 0.25 else 1.0, dt / (0.12 if _lands > 0.25 else 0.15))
		_ears[0].volume_db = linear_to_db(maxf(_loud, 0.0001))
	else:
		_loud = 0.0
	# (his cloak, every second time he goes over)
	var n := int(_t * FPS / (OVER[1] - OVER[0] + 1))
	if n != _overs and _lands < 0.0:
		_overs = n
		if n % 2 == 1:
			_hear("pt_tumble_%d" % (n / 2 % 3 + 1), 5)


## How far off (its logarithm) a sign on that side of the well leaves the screen.
func _edge(p: Vector2, deep: Vector2) -> float:
	var a := (p - deep).normalized()
	return log(maxf(20.0, minf(_dots.x * 0.5 / maxf(absf(a.x), 0.01), _dots.y * 0.5 / maxf(absf(a.y), 0.01))))


# --- he himself ---

## Which of his pictures: his roll's (roll.gd own_list), painted anew where it is.
func _dress() -> void:
	var h = main.hero
	_art = null
	_painted = false
	if h.Painted.ON:
		var p = h.painted.with("roll")
		if p != null:
			_art = p
			_painted = true
	if _art == null:
		for a in [h.art] + ([h.arts["dungeon"]] if h.arts.has("dungeon") else []):
			if a.named("roll") >= 0:
				_art = a
				break
	_list = _art.named("roll") if _art != null else -1
	_him.visible = _list >= 0
	_tails = null
	if h.tails != null:
		_tails = h.Tails.new(h.tails.defs)
		# (the air he falls through)
		_tails.pull = Vector2(90, -900)


func _show_him(dt: float, deep: Vector2, c: Vector2) -> void:
	if _list < 0:
		return
	var h = main.hero
	var over := int(_t * FPS)
	var side: int
	var i: int
	var n: int = _art.count(0, _list)
	# (round from one side to the next, never quite evenly)
	var about := int(floorf(_t * (1.3 if home else 1.9) + 0.45 * sin(_t * 1.7) + 1.0))
	side = BakedHero.SIDES.find(ROUND[posmod(-about if home else about, 8)])
	i = OVER[0] + over % (OVER[1] - OVER[0] + 1)
	# (in a slow, uneven round about the middle, a little behind the well's own swaying)
	var w := _t * 1.5 + 0.8
	var at := c.lerp(deep, 0.35) + Vector2(cos(w) * 24.0 + 6.0 * sin(w * 2.3) - 16.0, sin(w) * 12.0 + 4.0 * cos(w * 1.7) + 12.0)
	at = _mid.lerp(at, smoothstep(0.0, 0.4, _t))
	var big := 1.0
	var glare := clampf(1.0 - _t / 0.28, 0.0, 1.0)
	var turned := 0.0
	if h.cls in TURNED:
		turned = -TAU * _t / 0.95 * (-1.0 if home else 1.0)
	if _lands >= 0.0:
		if _to == Vector2.INF:
			# (home: down into the light, small and white, and the wheel has him)
			var k := smoothstep(0.0, 0.42, _lands)
			at = at.lerp(_hole, k)
			big = lerpf(1.0, 0.3, k)
			glare = maxf(glare, smoothstep(0.35, 0.95, k))
			_him.visible = k < 0.995
		else:
			# (onto his feet, where he stands there: the last of his roll)
			var k := smoothstep(0.05, 0.72, _lands)
			at = at.lerp(_to - Vector2(0, 18), k)
			turned = lerpf(fposmod(turned, TAU) if h.cls in TURNED else 0.0, TAU if h.cls in TURNED else 0.0, k)
			if _lands > 0.42:
				side = _side
				i = mini(n - 1, int(lerpf(6.0, float(n), (_lands - 0.42) / 0.58)))
	else:
		_him.visible = true
	if side >= _art.sides() or _art.count(side, _list) == 0:
		side = 0
	i = mini(i, _art.count(side, _list) - 1)
	var g: Dictionary = _art.frame(side, _list, i)
	_put(_pic, g, glare)
	var two: Dictionary = h.painted.layer(_art, side, _list, i) if _painted else {}
	_over.visible = not two.is_empty()
	if _over.visible:
		_put(_over, two, glare)
	_him.scale = Vector2(big, big)
	_him.rotation = roundf(turned / (PI / 12.0)) * (PI / 12.0)
	# (about his middle, not his feet)
	_him.position = (at + Vector2(0, 18.0 * big).rotated(_him.rotation)).round()
	_mat.set_shader_parameter("him", at)
	_mat.set_shader_parameter("dim", big if _him.visible else 0.0)
	_tails_dt += dt
	# (thirty times a second is enough: they are painted dot by dot)
	if _tails != null and _tails_dt >= 0.031:
		var p: Dictionary = g["part"]
		_tails.step(_tails_dt, p.get("tails", []), float(p["ax"]), float(p["ay"]), -1.0 if BakedHero.SIDES[side] in ["frontL", "sideL", "backL"] else 1.0, 0.0, 0.0)
		_tails_dt = 0.0
		_tails.refresh()
		_back.queue_redraw()
		_fore.queue_redraw()


func _put(s: Sprite2D, g: Dictionary, glare: float) -> void:
	Ink.wear(s, g["tex"])
	s.offset = g["offset"]
	s.scale = Vector2.ONE * float(g["scale"])
	var m: ShaderMaterial = s.material
	m.set_shader_parameter("glare", glare)
	if g["tex"] is AtlasTexture:
		var whole: Vector2 = g["tex"].atlas.get_size()
		var r: Rect2 = g["tex"].region
		m.set_shader_parameter("box", Vector4(r.position.x / whole.x, r.position.y / whole.y, r.end.x / whole.x, r.end.y / whole.y))
	else:
		m.set_shader_parameter("box", Vector4(0, 0, 1, 1))


# --- what flies past ---

const SPARKS := 40
func _draw_sparks() -> void:
	if _t < 0.0:
		return
	var deep: Vector2 = _live.get_meta("deep")
	var bend: Vector2 = _live.get_meta("bend")
	var I: Array = _tex["shared"]["inks"][0]
	for n in SPARKS - (18 if home else 0):
		var a := fposmod(n * 0.6180339, 1.0)
		var b := fposmod(n * 0.7548776 + 0.3, 1.0)
		var quick := 1.25 + 1.2 * b
		var l := 3.2 + fposmod(a * 3.0 + _go * quick, 3.0)
		var u := fposmod(b * 7.31 + a, 1.0)
		var p := _seen(l, u, deep, bend)
		if p.distance_to(_mid) > _reach * 0.86 or (_wide > 20.0 and p.distance_to(_hole) < _wide):
			continue
		# (a short stroke along its way, its head the lightest)
		var way := (p - _seen(l - 0.05, u, deep, bend)).normalized()
		var long := clampi(int(exp(l) * 0.022 * quick), 1, 7)
		var size := 2.0 if l > 4.9 and n % 3 != 1 else 1.0
		for i in long:
			var c: Array = I[8 if i == 0 else 7 if i * 2 < long else 6]
			_live.draw_rect(Rect2((p - way * i * size).floor(), Vector2(size, size)), Color8(int(c[0]), int(c[1]), int(c[2])))
