## THE CENSOR'S ENTRANCE, WITH THE SCULPTURES (floor 15; boss_cine.gd; it takes the place of boss_cines/censor.gd while act2/censor_busts.gd is on: `--censorbusts=1`): HE STANDS AMONG THEM.
##   The hero comes into the hall. Before him a long row of marble heads, all one grey in the window's light. The picture glides along them, slow and close. One of the faces is too white:
##   his mask; he has knelt among them all the while, his black in the dark between the columns, the faces of his collar one more row of heads. A beat of nothing. THE MASK TURNS TO THE
##   HERO, alone, and its eyes light. He straightens up out of the row, twice as tall as they are; ONE SWING, all the way round, and the heads of all that stood beside him fall, one after
##   the other. One rolls over the stones to the hero's feet and lies still, face up. A drop of ink falls on its eyes. His name.
##   Slow and still before the swing, the swing quick. Nothing is heard but stone, and one breath of the brush: the music is out until the fight.
## THE CLOSE SHOT HAS PICTURES OF ITS OWN, four times as large, painted by the same painters (tools/censor_busts_bake.ts `big`, tools/censor_row_him_bake.ts); his move is `row` (src/art/
## censor_anew_moves.ts). The camera goes along the row on this side of it, and never through one of them or him.
## It touches nobody. HE NEVER SPEAKS. The row stays headless for the fight, and for a second try, where this is not played again (boss_cine.gd BOSS_INTROS_ON_RETRY).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Busts := preload("res://scripts/act2/censor_busts.gd")

static var CENSOR_ROW: bool:
	get:
		return Busts.on()

## (seconds: the picture goes in; is close; has come to him; his move begins; and in it, as src/art/censor_anew_moves.ts ROW_T has them, the mask turns, has turned, its eyes light, he rises,
## stands, strikes; the last head is still; the drop falls; the end)
const IN := 0.7
const CLOSE := 1.5
const THERE := 3.38
const CLIP := 3.6
const TURN := CLIP + 0.2
const LIT := CLIP + 0.72
const RISE := CLIP + 1.0
const UP := CLIP + 2.05
const HIT := CLIP + 2.44
const EACH := 0.06
const ROLLS := 1.2
const STILL := HIT + 0.12 + ROLLS
const DROP := STILL + 0.05
const NAME := DROP + 0.5
const LONG := NAME + 1.08

const ENTRANCE := {
	"switch": "CENSOR_ROW",
	"no_line": true,
	"wait": {"at": "place", "clip": "idle"},
	"at_once": true,
	"meet": 15.0,
	"walk": {"to": "mark", "until": RISE},
	"cam": "cam",
	"hero_whole": [0.0, IN - 0.1],
	# (for the check: the hero goes out of the picture as it goes in to the row, and is in it again as he rises; and it goes down to the head that has rolled to the hero's feet, away from him)
	"flips": 2, "open": [[HIT + 0.2, NAME + 0.5]],
	"long": LONG,
	"breath": 0.5,
	"no_ring": true,
	"zoom": 1.5, "ease": 7.0,
	"beats": [
		{"t": TURN + 0.02, "do": "sound", "name": "cenb_turn", "db": 0.0},
		{"t": LIT, "do": "sound", "name": "censor_eyes", "db": -7.0},
		{"t": RISE - 0.1, "do": "sound", "name": "cenb_wakes", "db": 0.0},
		{"t": UP - 0.92, "do": "sound", "name": "cenb_gets_up", "db": 0.0},
		{"t": HIT - 0.45, "do": "sound", "name": "cenb_swing", "db": 1.0},
		{"t": HIT, "do": "sound", "name": "cenb_row", "db": 0.0},
		{"t": HIT, "do": "kick", "n": 6.0},
		{"t": HIT, "do": "hold", "secs": 0.05},
	],
}


static func scene_of(m):
	return m.get_meta("censor_scene") if m.has_meta("censor_scene") and is_instance_valid(m.get_meta("censor_scene")) else null


## WHERE HE KNEELS: the sixth place in the row (assets/fx/censor_busts.json `his`).
static func place(m) -> Dictionary:
	if not Busts.here() or m.mgr == null or scene_of(m) != null:
		return {}
	var sc := Scene.new()
	sc.m = m
	m.set_meta("censor_scene", sc)
	m.mgr.add_child(sc)
	return {"at": Busts.live.his, "face": Vector2(1, 1)}


## Where the hero stands for it: before the row, a little to one side of him, so that neither hides the other.
static func mark(c) -> Vector2:
	if not Busts.here():
		return c.hero.world
	return Busts.live.way_round(c.hero.world, stand(), 0.34)


static func stand() -> Vector2:
	return Busts.live.his + Vector2(3.15, 4.15)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / maxf(0.001, b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## A place along the row, `n` counted in its places (his is 5), on the picture, as high as their faces.
static func _face(n: float) -> Vector2:
	var a := deg_to_rad(225.0 + (n - 4.0) * 8.7)
	return Iso.to_screen(33.0 + 8.7 * cos(a), 31.5 + 8.7 * sin(a)) - Vector2(0, 57.0)


## THE CAMERA.
static func cam(c, V: Vector2) -> Dictionary:
	if not Busts.here():
		return {}
	var t: float = c.t
	var hero: Vector2 = c.hero.position
	var his: Vector2 = Iso.to_screen(Busts.live.his.x, Busts.live.his.y)
	# (the hero and the row in one picture, as near as holds both)
	var near: float = V.x / 1266.0
	var row: Vector2 = _face(2.6)
	var wide_z: float = clampf(minf((V.x - 150.0) / maxf(1.0, absf(hero.x - row.x) + 420.0), (V.y * 0.8 - 40.0) / maxf(1.0, absf(hero.y - row.y) + 190.0)), 0.8, 1.35)
	var wide: Vector2 = Vector2(lerpf(hero.x, row.x, 0.56), lerpf(hero.y - 20.0, row.y, 0.52))
	var from := 1.55
	var close: Vector2 = _face(lerpf(from, 5.0, _e(CLOSE - 0.25, THERE, t)))
	var both: Vector2 = Vector2((his.x + stand_at().x) * 0.5, lerpf(his.y - 168.0, stand_at().y + 14.0, 0.5))
	var both_z: float = minf((V.y * 0.82 - 16.0) / 330.0, V.x / 640.0)
	var last: Vector2 = stand_at() + Vector2(10.0, -26.0)
	# (in to them; back as he rises; down to what has rolled there; and up from it to him, with his name)
	var a := _e(IN - 0.15, CLOSE, t)
	var b := _e(RISE + 0.02, UP - 0.02, t)
	var d := _e(HIT + 0.42, STILL - 0.05, t) * (1.0 - _e(NAME - 0.12, NAME + 0.62, t))
	# (with room for his name under them, as it comes)
	var e := _e(NAME - 0.12, NAME + 0.62, t)
	var top: float = his.y - 158.0
	var low: float = stand_at().y + 54.0
	both = both.lerp(Vector2(both.x, (top + low) * 0.5), e)
	both_z = lerpf(both_z, minf((V.y * 0.82 - 10.0) / (low - top), V.x / 640.0), e)
	var at := wide.lerp(close, a).lerp(both, b).lerp(last, d)
	var z := exp(lerpf(lerpf(lerpf(log(wide_z), log(4.0 * near), a), log(both_z), b), log(2.7 * near), d))
	return {"at": at, "zoom": z}


static func stand_at() -> Vector2:
	var s := stand()
	return Iso.to_screen(s.x, s.y)


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node:
	const PF := preload("res://scripts/pixel_font.gd")
	const Hud := preload("res://scripts/hud.gd")
	const DIR := "res://assets/fx/"
	## (whose head it is that rolls to the hero: the king's, its gold catches the eye)
	const ROLLED := 3
	## (ONE MORE MARBLE OF THE ROW: his picture lies on its sheet twice, as he is and cut out of the busts' stone, in their light (tools/censor_row_him_bake.ts); only his mask is in neither, it is
	## too white. `wash`: how far THE GREY HAS RUN OFF HIM, like water, from his crown down, and the black come through; its lower edge hangs in drops. `body`: his crown and how high he is, `k`: how
	## large his picture is drawn. He was a flat slate shape before, a ghost one could see through)
	const HIM := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform vec2 stone = vec2(0.0);
uniform float cut = 0.0;
uniform float wash = 0.0;
uniform vec2 body = vec2(-100.0, 100.0);
uniform vec3 tint = vec3(1.0);
uniform float k = 1.0;
varying vec2 at;
float lot(float i) { return fract(sin(i * 127.1 + 0.7) * 43758.5453); }
float soft(float x) { float i = floor(x), f = x - i; return mix(lot(i), lot(i + 1.0), f * f * (3.0 - 2.0 * f)); }
void vertex() { at = VERTEX * k; }
void fragment() {
	int own = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	int n = cut > 0.5 ? int(texture(TEXTURE, UV + stone).r * 255.0 + 0.5) : 0;
	vec4 c = texelFetch(ink, ivec2(own, 0), 0);
	if (n > 0) {
		// (its lower edge: here further, there less far; and out of it runs, each round at its end, no two as long)
		float x = floor(at.x * 2.0) * 0.5, low = body.x + body.y * wash * (1.0 + 0.5 * soft(x / 13.0) + 0.16 * soft(x / 3.7 + 9.0)), run = 0.0;
		for (float e = -1.0; e < 1.5; e += 1.0) {
			float cell = floor(x / 3.4) + e, d = abs(x - (cell + 0.2 + 0.6 * lot(cell + 40.0)) * 3.4) / (0.75 + 0.75 * lot(cell + 80.0)), far = lot(cell + 120.0);
			if (d < 1.0) run = max(run, (2.0 + 17.0 * far * far) * smoothstep(0.0, 0.12, wash) * sqrt(1.0 - d * d));
		}
		float q = at.y - low - run;
		if (wash <= 0.0 || q > 0.0) {
			// (what hangs at the end of a run is wet: it shines)
			if (wash > 0.0 && q < (run > 4.0 ? 1.6 : 0.6)) n = min(9, n + (run > 4.0 ? 4 : 2));
			c = vec4(min(vec3(1.0), texelFetch(tones, ivec2(n, 0), 0).rgb * 0.97 * tint), 1.0);
		} else if (own == 0) discard;
	}
	COLOR = c;
}
"""
	## (the king's head, three times as large: his own numbers; `spread`: how far the ink has gone out over his lids, `runs`: how far down from them; `eyes`: where they are)
	const KING := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float spread = 0.0;
uniform float runs = 0.0;
uniform vec2 eyes = vec2(0.0);
// (afterwards it lies in the hall like all that is broken there, in its dark and sunk back: censor_busts.gd BITS)
uniform float dark = 0.0;
uniform vec2 own = vec2(1.0, 0.0);
varying vec2 at;
const int INKED[9] = { 0, 0, 1, 1, 2, 3, 4, 5, 7 };
void vertex() { at = VERTEX; }
void fragment() {
	vec4 s = texture(TEXTURE, UV);
	int n = int(s.r * 255.0 + 0.5);
	if (n == 0) discard;
	int t = (n - 1) % 9;
	vec2 q = floor(at) - eyes;
	float col = floor(q.x / 3.0), h = fract(sin(col * 127.1 + 3.7) * 43758.5453), g = fract(sin(col * 311.7 + 1.3) * 4375.85);
	// (black, with a hard small light in it here and there)
	bool wet = spread > 0.0 && s.b > 1.0 - spread * (0.82 + 0.25 * h);
	if (runs > 0.0 && abs(q.x) < 25.0 && g > 0.36 && q.y > -4.0 && q.y < runs * (9.0 + 34.0 * h)) wet = true;
	if (wet) n = 28 + (t > 6 && g > 0.6 ? 5 : min(INKED[t], 1));
	vec3 c = mix(texelFetch(tones, ivec2(n, 0), 0).rgb * 0.98, texelFetch(tones, ivec2(n, 1), 0).rgb, dark * (1.0 - own.x));
	COLOR = vec4(mix(c, c * vec3(0.5, 0.55, 0.68), own.y * (1.0 - 0.75 * own.x) * (1.0 - 0.6 * dark)), 1.0);
}
"""
	var m
	var _t := -1.0
	var _big: Array = []
	var _him: Sprite2D
	var _mat: ShaderMaterial
	var _was_mat = null
	var _frames: Array = []
	var _still_one: Array = []
	var _fell := {}
	var _roll := {}
	var _over: Node2D
	var _layer: CanvasLayer
	var _card: Control
	var _bus := -1
	var _bus_was := 0.0
	var _ends := false

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50
		_mat = ShaderMaterial.new()
		_mat.shader = Shader.new()
		_mat.shader.code = HIM
		_mat.set_shader_parameter("ink", load("res://assets/monsters/censor_anew_ink.png"))
		_mat.set_shader_parameter("tones", load("res://assets/fx/censor_busts_tones.png"))
		# (it looks his numbers up itself: anew.gd ink, ink.gd dress)
		_mat.set_meta("clips", true)
		_mat.set_meta("looks_up", true)
		var told: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "censor_row_him.json"))
		_frames = told["frames"]
		_still_one = told["far"]

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not Busts.here():
			_clear()
			return
		var c = m.cine
		_t = c.t if not c.waiting else -1.0
		if not c.waiting and _t >= LONG - 0.001:
			_clear()
			return
		_he(c)
		_quiet(c)
		if _t >= CLOSE - 0.9 and _t < UP + 0.1:
			_near()
		elif not _big.is_empty():
			_far()
		_heads()
		if _t >= NAME - 0.05:
			_name()

	# --- he ---

	func _he(c) -> void:
		var s: Sprite2D = m._sprite
		var t := maxf(0.0, _t - CLIP) if not c.waiting else 0.0
		m._set_list("row")
		m._anim_t = t
		m.face = Vector2(0.7071, 0.7071)
		m._show()
		if s.material != _mat:
			_was_mat = s.material
			s.material = _mat
		m.set_meta("own_ring", true)
		# (his pool of ink is not there before he is)
		m.visible = true
		var i := int(t * 30.0)
		# (from the door he is one of the row, as small as they are; near, and as he rises, large pictures; when all the grey has run off him, his own)
		var from_door: bool = _t < CLOSE - 0.9
		if (from_door or i < _frames.size()) and _t < UP:
			if _him == null:
				_him = Sprite2D.new()
				_him.centered = false
				_him.region_enabled = true
				_him.texture = load(DIR + "censor_row_him.png")
				_him.material = _mat
				m.add_child(_him)
			var p: Array = _still_one if from_door else _frames[i]
			var k := 1.0 / float(p[6])
			_mat.set_shader_parameter("cut", 1.0)
			_mat.set_shader_parameter("stone", (Vector2(p[7], p[8]) - Vector2(p[0], p[1])) / _him.texture.get_size())
			_mat.set_shader_parameter("k", k)
			_mat.set_shader_parameter("body", Vector2(-float(p[5]) * k, float(p[3]) * k))
			_mat.set_shader_parameter("wash", _e(RISE - 0.04, UP - 0.22, _t))
			# (the row's own dull light, and out of it as they come: _near)
			_mat.set_shader_parameter("tint", Vector3.ONE if from_door else Vector3.ONE.lerp(Vector3(0.79, 0.81, 0.86), 1.0 - _e(RISE + 0.2, UP, _t)))
			_him.visible = true
			_him.region_rect = Rect2(p[0], p[1], p[2], p[3])
			_him.scale = Vector2(k, k)
			_him.offset = -Vector2(p[4], p[5])
			_him.position = s.position
			s.self_modulate.a = 0.0
			s.visible = false
		elif _him != null:
			_mat.set_shader_parameter("cut", 0.0)
			_him.visible = false
			s.visible = true
			s.self_modulate.a = 1.0

	# --- the row, near ---

	func _row() -> Array:
		return Busts.live.list.filter(func(b): return b["g"] == 0)

	func _near() -> void:
		var B = Busts.live
		if _big.is_empty():
			var tex: Texture2D = load(DIR + "censor_row.png")
			for b in _row():
				if int(b["is"]) != Busts.WHOLE:
					continue
				var p: Array = B.pics["big%d" % int(b["i"])]
				var s := Sprite2D.new()
				s.texture = tex
				s.centered = false
				s.region_enabled = true
				s.region_rect = Rect2(p[0], p[1], p[2], p[3])
				s.scale = Vector2.ONE / float(B.told["row_dens"])
				s.offset = -Vector2(p[4], p[5])
				s.position = b["node"].position
				s.material = b["node"].material
				b["node"].get_parent().add_child(s)
				_big.append([s, b])
		var dull := 1.0 - _e(RISE + 0.2, UP, _t)
		for q in _big:
			q[1]["node"].visible = false
			q[1]["node"].material.set_shader_parameter("tint", Vector3.ONE.lerp(Vector3(0.79, 0.81, 0.86), dull))

	func _far() -> void:
		for q in _big:
			q[0].queue_free()
			q[1]["node"].visible = true
			q[1]["node"].material.set_shader_parameter("tint", Vector3.ONE)
		_big = []

	# --- they fall ---

	func _heads() -> void:
		if _t < HIT:
			return
		var B = Busts.live
		var R := _row()
		# (the brush comes round from his right hand: those there first, and on round to the other side)
		R.sort_custom(func(a, b): return int(a["i"]) < int(b["i"]))
		for n in R.size():
			var b: Dictionary = R[n]
			if _fell.has(n) or _t < HIT + EACH * n:
				continue
			_fell[n] = true
			Busts.row_struck = true
			if int(b["is"]) != Busts.WHOLE:
				continue
			var z: float = b["z"]
			var who: int = B.behead(b)
			b["hit"] = 1.0
			b["shake"] = 0.25
			B._splinters(b["at"], z - 0.35, Vector2(0.7, 0.7), 5)
			if who == ROLLED:
				_roll = {"from": b["at"], "z": z, "t": _t}
				continue
			# (they fall: forward, off their columns, heavily; none flies. Every second one stays whole, rolls a little and lies with its face to be seen; the others break in two)
			var f: Vector2 = Vector2(0.7071, 0.7071).rotated(randf_range(-0.5, 0.5))
			B.crown_off(who, b["at"], z + 0.3, f.rotated(0.8) * 0.6)
			B.throw({"who": who, "at": (b["at"] as Vector2) + f * 0.1, "z": z, "v": f * randf_range(1.3, 2.1), "vz": randf_range(0.5, 1.2), "bounces": 9 if n % 2 == 0 else 0, "lasts": n % 2 == 0, "springs": 0.22, "drag": 2.4, "past": R.map(func(q): return q["i"])})
			B._said.erase("falls")
			B.heard("falls", b["at"], -2.0)
		_rolling()

	## The one that rolls to his feet: so far and so turned that it lies with its face to the light.
	func _rolling() -> void:
		if _roll.is_empty() or _roll.has("lies"):
			return
		var B = Busts.live
		var M: Vector2 = load("res://scripts/boss_cines/censor_anew.gd").stand()
		var from: Vector2 = _roll["from"]
		var way := Vector2.ZERO
		# (beside his foot, on the side of him that his shield arm is not before)
		var to: Vector2 = M + Vector2(0.86, -0.1)
		way = (to - from).normalized()
		var far := from.distance_to(to)
		var u := clampf((_t - float(_roll["t"])) / ROLLS, 0.0, 1.0)
		var gone := far * (1.0 - pow(1.0 - u, 2.1))
		var s: float = _t - float(_roll["t"])
		var z0: float = _roll["z"]
		var z := maxf(Busts.HEAD_R, z0 + 0.5 * s - 5.75 * s * s)
		var falls := 0.46
		if s > falls:
			var v := (s - falls) / 0.26
			z = Busts.HEAD_R + (0.2 * 4.0 * v * (1.0 - v) if v < 1.0 else 0.0)
			if not _roll.has("down"):
				_roll["down"] = true
				B._scar(from + way * gone, 0.42, true)
				B._splinters(from + way * gone, 0.05, way, 6)
				B.heard("lands", from, 3.0)
				# (turn by turn, slower and slower, till it lies: made for just this; as quick as it comes to rest)
				m.mgr.sfx.play("cenb_king", 2.0)
				if m.mgr.sfx.last_player != null:
					m.mgr.sfx.last_player.pitch_scale = 1.09 / (ROLLS - falls + 0.1)
				m.mgr.hero.kick(2.5)
		var K: Dictionary = B.told["king"]
		if not _roll.has("node"):
			var n := Sprite2D.new()
			n.texture = load(DIR + "censor_row.png")
			n.centered = false
			n.region_enabled = true
			n.scale = Vector2.ONE / float(K["dens"])
			var sh := Shader.new()
			sh.code = KING
			var M2 := ShaderMaterial.new()
			M2.shader = sh
			M2.set_shader_parameter("tones", B.tones)
			M2.set_shader_parameter("eyes", Vector2(K["eyes"][0], K["eyes"][1]))
			n.material = M2
			B.P.stands.add_child(n)
			_roll["node"] = n
		# (its last picture lies as it is to lie: counted back from there by the way that is left)
		var all: int = int(K["turns"])
		var key := "king%d" % posmod(all - 1 - roundi((far - gone) / 1.75 * all), all)
		var p: Array = B.pics[key]
		var at := from + way * gone
		var node: Sprite2D = _roll["node"]
		node.region_rect = Rect2(p[0], p[1], p[2], p[3])
		node.position = Iso.to_screen(at.x, at.y)
		node.offset = (-Vector2(p[4], p[5]) - Vector2(0, z * 39.2 * float(K["dens"]))).round()
		var wet := _t - DROP - 0.2
		node.material.set_shader_parameter("spread", 0.84 * smoothstep(0.0, 0.16, wet))
		node.material.set_shader_parameter("runs", smoothstep(0.08, 0.9, wet))
		_roll["at"] = at
		if _over == null and _t >= DROP - 0.3:
			_over = Node2D.new()
			_over.z_index = 1
			_over.draw.connect(_draw_drop)
			node.add_child(_over)
		if _over != null:
			_over.queue_redraw()
		if u >= 1.0 and _t >= LONG - 0.08:
			# (it is one of the things that lie there now)
			_roll["lies"] = true
			B.lying.append({"key": key, "at": at, "z": 0.0, "v": Vector2.ZERO, "vz": 0.0, "r": 0.24, "node": node, "t": 0.0, "on": false, "turn": 0.0, "fixed": true})

	## A DROP OF INK, straight down on its eyes (three dots of its picture are one of the game's).
	func _draw_drop() -> void:
		var node: Sprite2D = _roll["node"]
		var K: Dictionary = Busts.live.told["king"]
		# (its middle is where the picture's own 0 is: a head's half over the floor)
		var c := Vector2(K["eyes"][0], K["eyes"][1]) - Vector2(0, Busts.HEAD_R * 39.2 * 3.0)
		var u := (_t - DROP) / 0.2
		if u < 0.0:
			return
		var ink := Color("#05060e")
		if u < 1.0:
			var q := c + Vector2(0, -560.0 * (1.0 - u * u))
			_over.draw_colored_polygon(PackedVector2Array([q + Vector2(0, -34), q + Vector2(5, -12), q + Vector2(8, -2), q + Vector2(6, 6), q + Vector2(0, 9), q + Vector2(-6, 6), q + Vector2(-8, -2), q + Vector2(-5, -12)]), ink)
			_over.draw_line(q + Vector2(-4, -8), q + Vector2(-4, 2), Color("#a4bcd4"), 2.0)
			return
		if not _roll.has("drop"):
			_roll["drop"] = true
			m.mgr.sfx.play("censor_drip", 0.0)
		var s := _t - DROP - 0.2
		if s < 0.3:
			for j in 9:
				var a := PI + PI * (j + 0.5) / 9.0
				var v := s / 0.3
				_over.draw_rect(Rect2((c + Vector2(cos(a) * 46.0 * v, sin(a) * (24.0 + 16.0 * (j % 3)) * v + 44.0 * v * v)).round(), Vector2(6 - j % 3, 6 - j % 3)), ink)
		void_(node)

	func void_(_x) -> void:
		pass

	# --- his name ---

	func _name() -> void:
		if _layer == null:
			_layer = CanvasLayer.new()
			_layer.layer = 21
			add_child(_layer)
			_card = Control.new()
			_card.size = m.get_viewport().get_visible_rect().size
			_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_card.draw.connect(_draw_name)
			_layer.add_child(_card)
		_card.queue_redraw()

	func _draw_name() -> void:
		const N := "THE CENSOR"
		var V := _card.size
		var t := _t - NAME
		var a := clampf(t / 0.14, 0.0, 1.0) * clampf((LONG - _t) / 0.22, 0.0, 1.0)
		if a <= 0.0:
			return
		# (lettered as every boss's name is: hud.gd _boss_card; low, clear of him and of the head)
		var scale := maxi(3, int(floorf(V.x * 0.44 / PF.width(N) / 2.0)))
		_card.draw_set_transform(Vector2(roundf(V.x * 0.5), roundf(V.y * 0.79)), 0.0, Vector2(2, 2))
		var k := maxi(1, scale / 3)
		PF.draw(_card, N, k, 2 * k, Color(Hud.ENEMY_DEEP, a), {"align": "center", "scale": scale})
		for d in [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]:
			PF.draw(_card, N, d[0] * k, d[1] * k, Color(Hud.ENEMY_EDGE, a), {"align": "center", "scale": scale})
		PF.draw(_card, N, 0, 0, Color(Hud.ENEMY_LIGHT, a), {"align": "center", "scale": scale})
		PF.draw(_card, N, 0, 0, Color(Hud.ENEMY_GOLD, a), {"align": "center", "scale": scale, "from": roundf(9.0 * scale * 0.55)})

	# --- what is heard ---

	## The music goes out as he comes in, and is back with the fight.
	func _quiet(c) -> void:
		if c.waiting:
			return
		if _bus < 0:
			_bus = AudioServer.get_bus_index(&"Music")
			if _bus >= 0:
				_bus_was = AudioServer.get_bus_volume_db(_bus)
		if _bus >= 0:
			var k := 1.0 - clampf(_t / 1.0, 0.0, 1.0)
			if _t >= LONG - 0.5:
				k = clampf((_t - LONG + 0.5) / 0.5, 0.0, 1.0)
			AudioServer.set_bus_volume_db(_bus, _bus_was + linear_to_db(maxf(k, 0.0001)))

	func _hear_again() -> void:
		if _bus >= 0:
			AudioServer.set_bus_volume_db(_bus, _bus_was)
			_bus = -1

	# --- its end ---

	func _clear() -> void:
		if _ends:
			return
		_ends = true
		_hear_again()
		if Busts.here():
			_far()
			if _roll.has("node") and not _roll.has("lies") and is_instance_valid(_roll["node"]):
				_roll["node"].queue_free()
		if _him != null and is_instance_valid(_him):
			_him.queue_free()
		if is_instance_valid(m):
			var s: Sprite2D = m._sprite
			s.visible = true
			s.self_modulate.a = 1.0
			if _was_mat != null and s.material == _mat:
				s.material = _was_mat
			m._list = ""
			m._set_list("idle", true)
			m._show()
			if m.has_meta("censor_scene"):
				m.remove_meta("censor_scene")
		queue_free()

	func _exit_tree() -> void:
		_hear_again()

	func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / maxf(0.001, b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	const Iso := preload("res://scripts/iso.gd")
	const Busts := preload("res://scripts/act2/censor_busts.gd")
