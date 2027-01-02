## THE BUSTS IN THE CENSOR'S HALL AS THINGS (floor 15; `--censorbusts=1`, off, and only with his new fight in the light: censor_anew.gd). Painted by src/art/censor_busts.ts, baked by
## tools/censor_busts_bake.ts, which also says WHERE EACH STANDS (assets/fx/censor_busts.json `places`). The hall under them is laid without its old small ones (faces_anew.gd lay).
##   NINE GROUPS: 0 the row he stands in as the hero comes (boss_cines/censor_anew.gd; his one stroke has its heads); 1 to 4 on the floor; 5 to 8 THE FOUR COLOSSAL HEADS, heads alone, each as
##     tall as a hero, one in each corner of the hall on a low block, WHOM NOTHING BREAKS.
##   A COLOSSAL HEAD ROLLS (`tip`, act2/censor_sculptures.gd cens:rolls): he leans on it, it rocks, goes off its block and strikes the floor; and over brow, crown and neck across the hall, slow, then fast.
##     What stands in its way bursts, the flags crack under it, and where the brush was on it it prints its ink at every turn. At the wall it bounces, half a turn back, rocks and lies on its cheek; and stays
##     there, whole: in everybody's way, a lee, and in his third act its eyes open from down there.
##   THEY STAND IN EVERYBODY'S WAY (`may`, the map's fence): the hero, he, the ink bodies and every shot go round them.
##   FOUR STATES: whole; INK running over it (`ink`: it comes to each dot in its own time, in uneven runs from the brow down); ITS EYES OPEN (`eyes`); BROKEN (`smash`): the stump, the rest
##     of the shaft and the breast where they fell, the head in two where it struck (of every three one stays whole and rolls to rest), a crown by itself, far apart so that one can count
##     them, and all of it stays so till the fight is over. A headless one (`LESS`) stands till it is broken.
##   A HEAD THAT FLIES (`throw`) tumbles, bounces, rolls, cracks the stones it comes down on, and breaks on a wall, a column or another bust, and breaks that too.
##   WHAT LIES IS PUSHED ASIDE by whoever walks (`_push`): nobody walks through a stone.
##   THE LIGHT ASKS THEM (`tell_light`): censor_light.gd GROUPS are the whole ones that are left; none left in a group, no lee behind it and no eyes.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const Marks := preload("res://scripts/act2/censor_anew_marks.gd")
const DIR := "res://assets/fx/"
const ZPX := 39.2

static var BUSTS: bool = preload("res://scripts/late_flags.gd").of("act2/censor_busts", "BUSTS", false)
static var live = null
## (the checks: how many were broken, and by whom)
static var broken := {}


static func on() -> bool:
	return BUSTS and Anew.CENSOR_ANEW and Anew.IN_LIGHT


## They are there: the hall is laid for them, and they stand in it.
static func here() -> bool:
	return live != null and is_instance_valid(live) and on()


const WHOLE := 2
const LESS := 1
const BROKE := 0
## How far off its middle a column holds a body (tiles), its stump, a great one's block.
const R := {"post": 0.25, "stump": 0.2, "great": 0.54, "lies": 0.6}
const GRAVITY := 11.5
## How long the ink lies that a rolled head leaves (seconds; the last of them it soaks in): it lay for nine, and with his own strokes the hall was full of black lines.
const INK_LIES := 6.2

const SHOWN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
// (how dark his hall is; how far the colour is gone; how much light lies on it, the day's or a look's)
uniform float dark = 0.0;
uniform float grey = 0.0;
uniform float day = 0.0;
uniform vec3 tint = vec3(1.0);
uniform float ink = 0.0;
// (where its crown is on the screen, how high its head: over the crown it comes down as one sheet, torn at its rim; the runs go on out of it)
uniform vec2 crown = vec2(0.0, 30.0);
uniform float eyes = 0.0;
uniform float hit = 0.0;
// (its head is gone: the break is clean marble, whatever ink has run over the rest)
uniform float less = 0.0;
// (whoever is behind it is seen: where, how deep, how wide, how high)
uniform vec4 win = vec4(0.0);
uniform vec2 wide = vec2(17.0, 31.0);
varying vec2 at;
varying flat float deep;
const int INKED[9] = { 0, 0, 1, 1, 2, 3, 4, 5, 7 };
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; deep = MODEL_MATRIX[3].y; }
void fragment() {
	vec4 s = texture(TEXTURE, UV);
	int n = int(s.r * 255.0 + 0.5);
	if (n == 0) discard;
	int t = (n - 1) % 9;
	float r = s.g * 255.0;
	bool wet = r > 0.5 && r <= ink * 255.0;
	if (ink > 0.0 && n < 19) {
		float col = floor(at.x / 3.0), h = fract(sin(col * 127.1 + crown.x) * 43758.5453), g = fract(sin(floor(col / 3.0) * 311.7 + crown.x) * 4375.85);
		if (at.y < crown.x + crown.y * (1.25 * ink * (0.62 + 0.55 * g) + 0.16 * h * ink) - 2.0) wet = true;
	}
	if (less > 0.5 && s.b > 0.5) wet = false;
	if (wet) {
		// (ink runs off gold leaf: darker, and gold. AND A COLD EDGE OF LIGHT ON WHAT IS BLACK, on the side of the window and above: in his dark one sees at once what stands there, and that its head is gone)
		bool gold = n >= 10 && n < 19;
		vec2 e = TEXTURE_PIXEL_SIZE;
		bool l1 = texture(TEXTURE, UV - vec2(e.x, 0.0)).r == 0.0, up1 = texture(TEXTURE, UV - vec2(0.0, e.y)).r == 0.0, l2 = texture(TEXTURE, UV - vec2(2.0 * e.x, 0.0)).r == 0.0, up2 = texture(TEXTURE, UV - vec2(0.0, 2.0 * e.y)).r == 0.0;
		n = gold ? 10 + max(0, t - 1) : 28 + INKED[t];
		if (!gold && (l1 || up1)) n = max(n, 28 + (t > 2 ? 7 : 6));
		else if (!gold && (l2 || up2)) n = max(n, 28 + (t > 3 ? 5 : 4));
	}
	float lit = max(day, eyes * smoothstep(0.02, 0.5, s.b));
	vec3 c = mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(n, 1), 0).rgb, dark * (1.0 - lit));
	c = mix(c * (day > 0.5 ? 1.06 : 0.97), texelFetch(tones, ivec2(n, 2), 0).rgb, grey);
	// (the eyes: where the lids were, light; and it falls on the cheek and the brow)
	if (eyes > 0.0 && s.b > 0.0) c = s.b > 0.98 ? mix(c, vec3(1.0, 0.97, 0.84), min(1.0, eyes * 1.6)) : mix(c, min(vec3(1.0), c * vec3(1.5, 1.3, 0.92) + vec3(0.3, 0.19, 0.03)), s.b * eyes);
	c = mix(c, vec3(1.0, 0.98, 0.94), hit * step(0.5, float(t) / 5.0 + 0.1));
	c *= tint;
	float a = 1.0;
	if (win.w > 0.0 && deep > win.z + 2.0) {
		float q = length((at - win.xy) / wide);
		float rim = ceil(clamp((q - 0.55) / 0.45, 0.0, 1.0) * 3.0) / 4.0;
		ivec2 g = ivec2(floor(at / 2.0));
		int cx = g.x & 1, cy = g.y & 1;
		if (q < 1.0 && (float((cx ^ cy) * 2 + cy) + 0.5) / 4.0 > rim) a = 1.0 - 0.72 * win.w;
	}
	COLOR = vec4(c, a);
}
"""
## (what flies and what lies: a number a dot, no more; COLOR.r how much light lies on it, COLOR.g how far it has sunk back: what has come to lie in the shade is in the shade, so that what still stands
## whole is seen at once among it, and the hero and he: twenty seconds into the fight the hall was full of pieces as white as the busts)
const BITS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float dark = 0.0;
varying flat vec4 own;
void vertex() { own = COLOR; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (n == 0) discard;
	vec3 c = mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(n, 1), 0).rgb, dark * (1.0 - own.r));
	float back = own.g * (1.0 - 0.75 * own.r) * (1.0 - 0.6 * dark);
	COLOR = vec4(mix(c, c * vec3(0.5, 0.55, 0.68), back), own.a);
}
"""

## the place (faces_anew.gd), its map; he, once he is there
var P
var map
var m = null
var list: Array = []
var pics: Dictionary = {}
var told: Dictionary = {}
## Where he stands in the row; whether his stroke has had the row's heads on this visit.
var his := Vector2.ZERO
static var row_struck := false
var flying: Array = []
var lying: Array = []
var clock := 0.0
var dark := 0.0
var bits_mat: ShaderMaterial
var heads: Texture2D
var colossi: Texture2D
var sheet: Texture2D
var tones: Texture2D
var _shader: Shader
var _by_tile := {}
var _fence_was = null
var _chips: Array = []
var _puffs: Array = []
var _shaded := 0
## (what stays on the floor: broken flags, dust; the lanes of ink of heads that rolled)
var _floor: Node2D
var _scars: Array = []
var lanes: Array = []
## Where the heads struck the floor, ink on them: [at, f, r, no, t].
var blots: Array = []
var _rounder_was := Callable()
## (how the hero is led: `lead`)
var _led := {"held": false, "hand": 1.0}
var _cast: Array = []
var _air: Node2D
## (the shade under what flies, rolls and lies)
var _under: Node2D


# --- laid ---

static func lay(place) -> void:
	if not on() or place.main == null or place.main.map == null:
		return
	var b = load("res://scripts/act2/censor_busts.gd").new()
	b.P = place
	b.map = place.main.map
	b._make()
	place.add_child(b)
	live = b


func _exit_tree() -> void:
	if live == self:
		live = null
		Light.GROUPS = Light.PAINTED
	if map != null and map.fence == Callable(self, "may"):
		map.fence = _fence_was
	if map != null and map.rounder == Callable(self, "rounds"):
		map.rounder = _rounder_was
		map.rounder_held = false


static func _json(path: String) -> Dictionary:
	return JSON.parse_string(preload("res://scripts/ink.gd").words(path))


func _make() -> void:
	told = _json(DIR + "censor_busts.json")
	pics = told["pics"]
	his = Vector2(told["his"][0], told["his"][1])
	sheet = load(DIR + "censor_busts.png")
	heads = load(DIR + "censor_heads.png")
	colossi = load(DIR + "censor_colossi.png")
	tones = load(DIR + "censor_busts_tones.png")
	_shader = Shader.new()
	_shader.code = SHOWN
	bits_mat = ShaderMaterial.new()
	bits_mat.shader = Shader.new()
	bits_mat.shader.code = BITS
	bits_mat.set_shader_parameter("tones", tones)
	_floor = Node2D.new()
	_floor.draw.connect(_draw_floor)
	P._flat.add_child(_floor)
	_under = Node2D.new()
	_under.draw.connect(_draw_under)
	P._flat.add_child(_under)
	_air = Node2D.new()
	_air.z_index = 1
	_air.draw.connect(_draw_air)
	add_child(_air)
	# (where the old small ones stood is floor)
	for y in range(19, 44):
		for x in range(20, 46):
			var i: int = y * map.w + x
			if map.tiles[i] == map.FLOOR and map.walk[i] == 0 and not (y == 36 and x >= 21 and x <= 23):
				map.walk[i] = 1
	var n := 0
	for p in told["places"]:
		_stand(n, p)
		n += 1
	_fence_was = map.fence
	map.fence = Callable(self, "may")
	_rounder_was = map.rounder
	map.rounder = Callable(self, "rounds")
	# (his floor laid anew: he comes in anew, boss_cine.gd again, and strikes the row then)
	row_struck = false
	again()


func _stand(i: int, p: Dictionary) -> void:
	var great: bool = p.get("great", false)
	var b := {"i": i, "g": int(p["g"]), "who": int(p["who"]), "at": Vector2(p["x"], p["y"]), "great": great, "h": float(p["h"]), "turn": float(p["turn"]), "is": WHOLE,
		"ink": 0.0, "ink_to": 0.0, "ink_in": 0.6, "eyes": 0.0, "eyes_to": 0.0, "shake": 0.0, "hit": 0.0, "day": 0.0, "sent": {}}
	var k: float = float(told["great"]) if great else float(told["head"])
	# (how high the middle of its head is, and its crown)
	b["k"] = k
	b["z"] = b["h"] + 0.86 * k + 0.45 * k
	if great:
		# (where its eyes are, from the picture)
		b["see"] = _eyes_at(told["col"]["of"][str(i)]["up"])
		b["z"] = float(b["see"].z)
	b["r"] = float(R["great"]) if great else float(R["post"])
	_dress(b)


## Its picture and its shade, in the hall.
func _dress(b: Dictionary) -> void:
	var s := Sprite2D.new()
	s.texture = sheet
	s.centered = false
	s.region_enabled = true
	s.material = ShaderMaterial.new()
	s.material.shader = _shader
	s.material.set_shader_parameter("tones", tones)
	s.set_meta("bust", b)
	P.stands.add_child(s)
	b["node"] = s
	var c := Sprite2D.new()
	c.texture = sheet
	c.centered = false
	c.region_enabled = true
	c.material = P._cast_of(2, P._tones, false)
	c.self_modulate = Color(0.5, 1, 1)
	P._cast.add_child(c)
	b["cast"] = c
	list.append(b)


## (dots from its foot in the picture: how far off to the side, tiles along x and y, and how high)
static func _eyes_at(e: Array) -> Vector3:
	return Vector3(float(e[0]) / 64.0, -float(e[0]) / 64.0, -float(e[1]) / ZPX)


## All of them whole again, as a fight begins (monster.gd spawned: censor_sculptures.gd): but the row he struck as the hero came in the first time.
func again() -> void:
	for f in flying + lying:
		for k in ["node", "cast"]:
			if f.get(k) != null and is_instance_valid(f[k]):
				f[k].queue_free()
	flying = []
	lying = []
	if rolls != null:
		rolls["node"].queue_free()
		rolls = null
	for b in list.filter(func(q): return q.has("lies")):
		b["node"].queue_free()
		b["cast"].queue_free()
		list.erase(b)
	rolled = 0
	_scars = []
	lanes = []
	blots = []
	_chips = []
	_puffs = []
	broken = {}
	for b in list:
		b["is"] = LESS if b["g"] == 0 and row_struck else WHOLE
		for q in ["ink", "ink_to", "eyes", "eyes_to", "shake", "hit"]:
			b[q] = 0.0
		b["r"] = float(R["great"]) if b["great"] else float(R["post"])
		b.erase("flat")
		b.erase("till")
		b["node"].visible = true
		_pic(b)
	_tiles()
	tell_light()
	_floor.queue_redraw()


## (whose crowns come off and spin: the king, the queen)
const CROWNED := [3, 7]


## Its picture for what it is now.
func _pic(b: Dictionary) -> void:
	var s: Sprite2D = b["node"]
	var key: String = b["key"] if b.has("key") else ("stand%d" if b["is"] == WHOLE else "less%d") % b["i"]
	if b["is"] == BROKE:
		key = "block%d" % int(b["i"]) if b["great"] else "stump%d" % (int(b["i"]) % 6)
	var p: Array = pics[key]
	s.texture = heads if b["is"] == BROKE else sheet
	if b["is"] == BROKE and s.material != bits_mat:
		b["own"] = s.material
		s.material = bits_mat
	elif b["is"] != BROKE and b.has("own"):
		s.material = b["own"]
		b.erase("own")
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = -Vector2(p[4], p[5])
	s.position = Iso.to_screen(b["at"].x, b["at"].y)
	var c: Sprite2D = b["cast"]
	c.texture = s.texture
	c.region_rect = s.region_rect
	c.offset = s.offset
	c.transform = P._laid(s.position, false, b["at"])
	b["sent"] = {}
	if b["is"] != BROKE:
		s.material.set_shader_parameter("crown", Vector2(s.position.y + s.offset.y, 40.0 * float(b["k"])))
		s.material.set_shader_parameter("less", 1.0 if b["is"] == LESS else 0.0)


# --- in everybody's way ---

func _tiles() -> void:
	_by_tile = {}
	for b in list:
		var c := Vector2i(floori(b["at"].x), floori(b["at"].y))
		for y in range(-2, 3):
			for x in range(-2, 3):
				var q := c + Vector2i(x, y)
				if not _by_tile.has(q):
					_by_tile[q] = []
				_by_tile[q].append(b)


## (the map's fence) Whether a body `r` round may be at (x, y).
func may(x: float, y: float, r: float) -> bool:
	if _fence_was != null and not _fence_was.call(x, y, r):
		return false
	for b in _by_tile.get(Vector2i(floori(x), floori(y)), []):
		var d: Vector2 = Vector2(x, y) - b["at"]
		if b["great"] and not b.has("lies"):
			# (a square block, set as the hall is)
			if maxf(absf(d.x), absf(d.y)) < float(b["r"]) + r * 0.8:
				return false
		elif d.length_squared() < (float(b["r"]) + r) * (float(b["r"]) + r):
			return false
	return true


## WHO WALKS STRAIGHT AT ONE IS NOT HELD: a step it refuses is taken along its side, on the side he is on already (hero.gd _slide; map.rounder). Null: nothing of ours stands there.
func rounds(w: Vector2, r: float, step: Vector2):
	_led["held"] = map.rounder_held
	var to = lead(w, r, step, _led, func(q: Vector2) -> bool: return map.fits(q.x, q.y, r))
	map.rounder_held = _led["held"]
	return _rounder_was.call(w, r, step) if to == null and _rounder_was.is_valid() else to


## The same for anybody who goes: `L`, his own, {held: led out of a crook by one hand till he is out of it, hand}; `free`: whether he can be there. Null: nothing of ours stands before him, or no way.
func lead(w: Vector2, r: float, step: Vector2, L: Dictionary, free: Callable):
	var len := step.length()
	var best = null
	var near := INF
	for b in list:
		var d: float = (b["at"] as Vector2).distance_to(w + step)
		if d - float(b["r"]) < near and d < float(b["r"]) * 1.42 + r + 0.05:
			near = d - float(b["r"])
			best = b
	if best == null or len < 1e-6:
		L["held"] = false
		return null
	var off: Vector2 = w - best["at"]
	var t := off.orthogonal().normalized()
	if L["held"] and step.dot(off) >= 0.0 and free.call(w + step):
		L["held"] = false
		return w + step
	# (in the crook between two of them he turns about, and keeps to that hand till he is out of it)
	var hand: float = L["hand"] if L["held"] else (1.0 if t.dot(step) >= 0.0 else -1.0)
	for tried in [[hand, 0.0], [hand, 0.35], [-hand, 0.0], [-hand, 0.35], [-hand, 0.7], [hand, 0.7], [-hand, 1.1], [hand, 1.1]]:
		var way: Vector2 = t * tried[0]
		way = way.rotated(tried[1] if way.rotated(0.1).dot(off) > way.dot(off) else -tried[1])
		var to: Vector2 = w + way * len * 0.85
		if free.call(to):
			if tried[0] != hand:
				L["hand"] = tried[0]
				L["held"] = true
			return to
	L["held"] = false
	return null


## The way round them, for one who goes from `at` toward `to` with a body `r` round: `to`, or a place beside whatever stands between.
func way_round(at: Vector2, to: Vector2, r: float) -> Vector2:
	var d := to - at
	var far := d.length()
	if far < 0.05:
		return to
	var f := d / far
	var best = null
	var bu := far
	for b in list:
		var o: Vector2 = b["at"] - at
		var u := o.dot(f)
		var need: float = float(b["r"]) * (1.25 if b["great"] else 1.0) + r
		if u > -0.1 and u < bu and absf(o.cross(f)) < need:
			best = b
			bu = u
	if best == null:
		return to
	var o2: Vector2 = best["at"] - at
	var side := f.orthogonal()
	var need2: float = float(best["r"]) * (1.35 if best["great"] else 1.0) + r + 0.14
	# (on the side it already lies away from; not past the hall)
	var s := -1.0 if o2.dot(side) > 0.0 else 1.0
	var q: Vector2 = best["at"] + side * s * need2
	for k in 2:
		if map.fits(q.x, q.y, r * 0.9):
			return q
		s = -s
		q = best["at"] + side * s * need2
	return q


# --- who is there ---

func standing(g := -1, least := LESS) -> Array:
	return list.filter(func(b): return int(b["is"]) >= least and (g < 0 or b["g"] == g))


func middle(g: int) -> Vector2:
	var n := Vector2.ZERO
	var all := list.filter(func(b): return b["g"] == g)
	for b in all:
		n += b["at"]
	return n / maxf(1.0, all.size())


## THE HEADS THAT LIE BROKEN: the largest piece of each, whose it was, and where: [{piece, who, at}].
func fallen() -> Array:
	var out: Array = []
	for p in lying:
		if p.get("on", false) or p.has("fixed"):
			continue
		if p.has("whole"):
			out.append({"piece": p, "who": int(p["whole"]), "at": p["at"]})
		elif p.has("turns") and str(p["turns"]).ends_with("_0_"):
			out.append({"piece": p, "who": int(str(p["turns"]).trim_prefix("bit").get_slice("_", 0)), "at": p["at"]})
	return out


## They are gathered up: the pieces of `who` that lie round `at`.
func gather(who: int, at: Vector2) -> void:
	for p in lying.duplicate():
		if (int(p.get("whole", -1)) == who or str(p.get("turns", "")).begins_with("bit%d_" % who)) and (p["at"] as Vector2).distance_to(at) < 1.6:
			p["node"].queue_free()
			lying.erase(p)
	# (it stands up with its crown on)
	for p in lying.duplicate():
		if str(p["key"]) == "crownlie%d" % who and (p["at"] as Vector2).distance_to(at) < 4.5:
			p["node"].queue_free()
			lying.erase(p)


## BROKEN MARBLE that lies within one round of his brush, for him to sweep up: [where, the pieces of heads in it], three or more of them.
func heaps() -> Array:
	var P0: Array = lying.filter(func(p): return not p["on"] and not p.has("fixed") and (p.has("whole") or str(p["key"]).begins_with("lie")))
	var out: Array = []
	var had := {}
	for i in P0.size():
		if had.has(i):
			continue
		var near: Array = [i]
		for j in P0.size():
			if j != i and not had.has(j) and (P0[i]["at"] as Vector2).distance_to(P0[j]["at"]) < 2.5:
				near.append(j)
		if near.size() < 3:
			continue
		near = near.slice(0, 5)
		var c := Vector2.ZERO
		for j in near:
			had[j] = true
			c += P0[j]["at"]
		out.append([c / near.size(), near.map(func(j): return P0[j])])
	return out


## A piece that lies is taken up and flies (his sweep): as a head does, but it is only a piece, and lies again where it comes to rest.
func take_up(p: Dictionary) -> Dictionary:
	lying.erase(p)
	p["node"].queue_free()
	if p.has("whole"):
		return {"who": int(p["whole"]), "at": p["at"], "z": 0.3}
	var n: PackedStringArray = str(p["turns"]).trim_prefix("bit").split("_", false)
	return {"who": int(n[0]), "q": int(n[1]), "at": p["at"], "z": 0.3}


## THE LIGHT IS TOLD who is whole: [where the one who speaks for them stands, their faces, half their breadth, how high its eyes are].
func tell_light() -> void:
	var out: Array = []
	for g in range(1, 9):
		var w := standing(g, WHOLE)
		var c := middle(g)
		if w.is_empty():
			out.append([c, [], 0.0, 1.3])
			continue
		var s := Vector2.ZERO
		for b in w:
			s += b["at"]
		s /= w.size()
		if w[0]["great"]:
			var e: Vector3 = w[0]["see"]
			var on: Vector2 = w[0]["at"] + Vector2(e.x, e.y)
			out.append([on, [[on.x, on.y, e.z + 0.02]], 0.75, e.z])
			continue
		w.sort_custom(func(a, b): return (a["at"] as Vector2).distance_squared_to(s) < (b["at"] as Vector2).distance_squared_to(s))
		var half := 0.5
		for b in w:
			var o: Vector2 = b["at"] - w[0]["at"]
			half = maxf(half, minf(1.25, absf(o.x - o.y) * 0.5 + 0.45))
		out.append([w[0]["at"], w.map(func(b): return [b["at"].x, b["at"].y, float(b["z"]) + 0.02]), half, float(w[0]["z"])])
	Light.GROUPS = out


## What of them a strip from `o` along `f` meets, the nearest first: [how far along, the bust]. `most`: no further.
func along(o: Vector2, f: Vector2, long: float, half: float) -> Array:
	var out: Array = []
	for b in list:
		# (an empty block is a block still)
		if int(b["is"]) == BROKE and not b["great"]:
			continue
		var d: Vector2 = b["at"] - o
		var u := d.dot(f)
		if u > -0.2 and u < long + 0.15 and absf(d.cross(f)) < half + (0.42 if b["great"] else 0.21):
			out.append([u, b])
	out.sort_custom(func(x, y): return float(x[0]) < float(y[0]))
	return out


# --- broken ---

## IT BREAKS, struck the way `way` goes, `hard` (1: his stroke). A great one only shakes. `by`: whose blow (the checks). `head_flies`: false, its head is another's business already.
func smash(b: Dictionary, way: Vector2, hard := 1.0, by := "stroke", quiet := false) -> bool:
	if int(b["is"]) == BROKE:
		return false
	way = way.normalized() if way.length() > 0.01 else Vector2.from_angle(randf() * TAU)
	var at: Vector2 = b["at"]
	# (a great one shines up a little where it is met; it was one white shape for a moment)
	b["hit"] = 0.4 if b["great"] else 1.0
	if b["great"]:
		b["shake"] = 0.3
		if by.begins_with("cens:") or by == "great":
			_washes(b, 1.0 if by == "cens:paint" else 0.7, 7.0 if by == "cens:paint" else 4.6)
		_splinters(at - way * 0.5, 0.5 + randf() * 0.6, -way, 5)
		if not quiet:
			heard("great", at)
		return false
	broken[by] = int(broken.get(by, 0)) + 1
	# (FEW PIECES, LARGE, AND FAR APART, away from what struck it, so that one can count them: the head goes furthest, and of every three one stays whole and rolls to rest; and of every second one the
	# breast to one side, of the others the drum of the column to the other. Five small ones fell at its foot, and a group that burst was a white heap)
	var side := 1.0 if int(b["i"]) % 2 == 1 else -1.0
	if int(b["is"]) == WHOLE:
		var stays: bool = int(b["i"]) % 3 == 0
		throw({"who": b["who"], "at": at + way * 0.12, "z": float(b["z"]), "v": way.rotated(-side * randf_range(0.02, 0.34)) * randf_range(7.0, 9.6) * hard, "vz": randf_range(3.6, 5.0) * sqrt(hard), "bounces": 9 if stays else 1,
			"lasts": stays, "drag": 1.9})
		crown_off(int(b["who"]), at, float(b["z"]) + 0.3, way.rotated(side * randf_range(0.5, 1.1)))
	var off := way.rotated(side * randf_range(0.3, 0.8)) * randf_range(4.2, 6.2) * hard
	var up := randf_range(2.2, 3.0)
	if int(b["i"]) % 2 == 1:
		_lump("breast%d" % (int(b["who"]) % 6), at + way * 0.1, float(b["h"]) + 0.2, off, up)
	else:
		# (the dice are thrown alike for both: a fight that was chosen to be filmed stays that fight)
		randf()
		_lump("drum%d" % (int(b["i"]) % 6), at + way * 0.08, float(b["h"]) * 0.5, way.rotated(-side * randf_range(0.5, 1.0)) * randf_range(3.4, 5.0) * hard, randf_range(1.6, 2.3))
	b["is"] = BROKE
	b["r"] = R["stump"]
	b["eyes"] = 0.0
	b["eyes_to"] = 0.0
	_pic(b)
	_splinters(at, float(b["h"]) + 0.2, way, 5)
	_dust(at, way, 3)
	_scar(at + way * 0.35, 0.62, false)
	tell_light()
	if not quiet:
		heard("breaks", at)
	return true


## A CROWN SPINS OFF BY ITSELF when a head that wears one goes (the king's, the queen's), over the stones like a coin.
func crown_off(who: int, at: Vector2, z: float, way: Vector2) -> void:
	if not pics.has("crownlie%d" % who):
		return
	_piece({"key": "crownlie%d" % who, "turns": "crown%d_" % who, "at": at, "z": z, "v": way * randf_range(3.4, 5.4), "vz": randf_range(2.6, 3.8), "r": 0.2, "spins": true})


## HIS BLOW IS SEEN ON ONE THAT DOES NOT BREAK: his ink runs down over its face, `far` (1: all of it), and after `secs` it has run off. (The brush met it full in the face, and a moment later it stood
## there as clean as before: as if it was not there.)
func _washes(b: Dictionary, far: float, secs: float) -> void:
	b["ink_in"] = 0.45
	# (from the points of a tall crown it has further to go to the eyes)
	b["ink_to"] = maxf(minf(1.0, far + (0.22 if int(b["who"]) in CROWNED else 0.0)), float(b["ink_to"]))
	b["washed"] = clock
	b["till"] = maxf(clock + secs, float(b.get("till", 0.0)))


## ITS HEAD IS TORN OFF, and is another's now (thrown, or on black shoulders); the breast stays on its column.
func behead(b: Dictionary) -> int:
	if int(b["is"]) != WHOLE or b["great"]:
		return -1
	b["is"] = LESS
	b["eyes"] = 0.0
	b["eyes_to"] = 0.0
	_pic(b)
	tell_light()
	return int(b["who"])


## THEIR SOUNDS (docs/audit/2026-12-26/sounds/censor_busts/HOW.md, each as loud as it was made): [which, how much more, no two within, no more of them in a second].
const SOUNDS := {
	"breaks": ["cenb_break", 0.0, 0.45, 2],
	"great": ["cenb_hold", 0.0, 1.0, 1],
	"lands": ["cenb_land", 0.0, 0.16, 2],
	"bits": ["cenb_land", -5.0, 0.2, 1, 3.0],
	"cracks": ["cenb_break", -6.0, 2.5, 1],
	"crown": ["cenb_spin", 0.0, 14.0, 1],
	"sign": ["cenb_tremble", 0.0, 0.3, 2],
	"heads": ["cenb_row", 0.0, 0.5, 1],
	"hit": ["cenb_hit", 0.0, 0.07, 2, 1.5],
	"rolls": ["cenb_roll", 0.0, 0.1, 1, 1.5],
	"falls": ["cenb_land", 1.0, 0.05, 9],
	"tips": ["cenb_tip", 0.0, 3.0, 1],
	"wall": ["cenb_colossus_wall", 0.0, 1.0, 1],
	"runs_over": ["cenb_colossus_wall", -4.0, 0.5, 2],
	"rests": ["cenb_colossus_rest", 0.0, 1.0, 1],
}
var _said := {}
func heard(what: String, _at: Vector2, db := 0.0) -> void:
	# (its file, how loud, how long after the last one at the least, how many of them within a second, or within so long)
	var S: Array = SOUNDS[what]
	var W: Array = _said.get(what, []).filter(func(t): return clock - float(t) < maxf(S[4] if S.size() > 4 else 1.0, S[2]))
	if W.size() >= int(S[3]) or (not W.is_empty() and clock - float(W[-1]) < float(S[2])):
		return
	W.append(clock)
	_said[what] = W
	var sfx = P.main.sfx if P.main != null and P.main.get("sfx") != null else null
	if sfx == null:
		return
	sfx.play(S[0], float(S[1]) + db)
	if m != null and is_instance_valid(m) and m.h2 != null:
		m.h2.heard.append([snappedf(m.h2.clock, 0.01), S[0], snappedf(float(S[1]) + db, 0.1), "a bust " + what])


## A HEAD THAT FLIES: {who, at, z, v (tiles a second), vz, bounces (how often it comes down before it breaks), ink (it leaves a lane of ink), harm (asked with it where it meets the hero),
## through (who it does not meet: the bust it came from)}.
func throw(h: Dictionary) -> Dictionary:
	var s := Sprite2D.new()
	s.texture = heads
	s.centered = false
	s.region_enabled = true
	s.material = bits_mat
	P.stands.add_child(s)
	h["node"] = s
	h["t"] = 0.0
	h["turn"] = randf()
	h["left"] = int(h.get("bounces", 1))
	h["rolls"] = false
	h["gone"] = 0.0
	# (what he has swept at the hero: half as large again while it rolls, and so heavy)
	h["big"] = h.get("ink", false) and not h.has("q")
	flying.append(h)
	_show_head(h)
	return h


func _show_head(h: Dictionary) -> void:
	var way: int = posmod(roundi(rad_to_deg((h["v"] as Vector2).angle()) / 45.0), 8) if (h["v"] as Vector2).length() > 0.05 else int(h.get("way", 0))
	h["way"] = way
	var p: Array = pics["%s%d_%d_%d" % ["roll" if h["big"] else "fly", int(h["who"]), way, posmod(int(floorf(float(h["turn"]) * 12.0)), 12)]] if not h.has("q") else pics["bit%d_%d_%d" % [int(h["who"]), int(h["q"]), 1 + posmod(int(floorf(float(h["turn"]) * 9.0)), 5)]]
	var s: Sprite2D = h["node"]
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.position = Iso.to_screen(h["at"].x, h["at"].y)
	s.offset = (-Vector2(p[4], p[5]) - Vector2(0, maxf(0.27 * (ROLL if h["big"] else 1.0), float(h["z"])) * ZPX)).round()
	s.self_modulate = Color(P._light_at(h["at"]), 0, 0, 1)


func _step_heads(dt: float) -> void:
	var keep: Array = []
	for h in flying:
		if _step_head(h, dt):
			keep.append(h)
		else:
			h["node"].queue_free()
	flying = keep


const HEAD_R := 0.28
## A SMALL HEAD HE HAS SWEPT AT THE HERO: so much larger than on its column (tools/censor_busts_bake.ts ROLL); it falls like what it weighs, comes in TWO BOUNCES, so fast up from each, and bursts where it comes
## down the third time; and turns over once in so many tiles, slowly, so that one sees a face.
const ROLL := 1.5
const HEAVY := 40.0
const UPS := [6.2, 4.8]
const ROUND_IN := 4.6
## (how long all of that takes, seconds: so far it comes)
const BOUNCED := 0.82
## (which of its twelve turns a whole one lies still in, for each of the eight ways it may have rolled: on its side or its back, its face to be seen)
const RESTS := [10, 10, 10, 3, 2, 2, 2, 9]
func _step_head(h: Dictionary, dt: float) -> bool:
	h["t"] += dt
	if h.has("wait"):
		h["wait"] = float(h["wait"]) - dt
		if float(h["wait"]) > 0.0:
			return true
		h.erase("wait")
	var v: Vector2 = h["v"]
	var was: Vector2 = h["at"]
	var to := was + v * dt
	h["gone"] = float(h["gone"]) + v.length() * dt
	var big: bool = h["big"]
	var R := HEAD_R * (ROLL if big else 1.0)
	var round_in := ROUND_IN if big else 1.75
	if h.get("lasts", false) and h["rolls"] and not h.has("rate") and v.length() < 2.2:
		# (it rolls out so that it comes to lie with its face to be seen: a little slower or a little further round)
		var left: float = maxf(0.05, v.length() / float(h.get("drag", 1.5)) / round_in)
		var end: float = float(h["turn"]) + left
		h["rate"] = clampf((roundf(end - (float(RESTS[int(h["way"])]) + 0.5) / 12.0) + (float(RESTS[int(h["way"])]) + 0.5) / 12.0 - float(h["turn"])) / left, 0.0, 2.0)
	h["turn"] = float(h["turn"]) + (v.length() * dt / round_in * float(h.get("rate", 1.0)) if big or float(h["z"]) < R + 0.05 else dt * float(h.get("spin", 1.5)))
	# (a wall; what stands; the hero)
	var nose := to + v.normalized() * R * 0.6
	if not map.open_at(floori(nose.x), floori(nose.y)) or map.in_wall(nose.x, nose.y):
		h["at"] = was
		_crack(h, -v.normalized() * 0.4)
		return false
	for b in list:
		if (int(b["is"]) == BROKE and (not b["great"] or float(h["z"]) > 0.6)) or is_same(b, h.get("from")) or h.get("past", []).has(b["i"]):
			continue
		var d: Vector2 = b["at"] - to
		# (what it brushes it strikes: a head that went by a hand's breadth before a column was seen to go through it)
		if d.length() < float(b["r"]) * (1.15 if b["great"] else 1.0) + R + (-0.04 if b["great"] else 0.1) and float(h["z"]) < float(b["z"]) + 0.3 and v.dot(d) > 0.0:
			h["at"] = was
			smash(b, v, clampf(v.length() / 8.0, 0.5, 1.1), str(h.get("by", "head")))
			if b["great"] and h.get("ink", false):
				_washes(b, 0.62, 3.6)
			_crack(h, v.normalized() * 0.25)
			return false
	h["at"] = to
	if h.has("harm") and (h["harm"] as Callable).is_valid() and not h.get("struck", false) and (h["harm"] as Callable).call(h):
		h["struck"] = true
		_crack(h, v.normalized() * 0.3)
		return false
	h["vz"] = float(h["vz"]) - (HEAVY if big else GRAVITY) * dt
	h["z"] = float(h["z"]) + float(h["vz"]) * dt
	if h.get("ink", false):
		_lane(h)
	if float(h["z"]) <= R:
		h["z"] = R
		if float(h["vz"]) < -1.3 and not (big and int(h.get("times", 0)) > UPS.size()):
			# (it comes down: the flag under it breaks, stones jump)
			h["left"] = int(h["left"]) - 1
			var n: int = h.get("times", 0)
			h["times"] = n + 1
			if n == 0:
				_scar(to, 0.42, true)
			_splinters(to, 0.05, v.normalized(), 3 if n == 0 else 1)
			if h.get("ink", false):
				# (HEAVY, AND WET: where it strikes the floor it leaves its mark there, each smaller than the one before)
				if n < 4:
					blots.append({"at": to + v.normalized() * 0.1, "f": v.normalized(), "r": ([0.52, 0.44, 0.36, 0.24] if big else [0.46, 0.34, 0.25, 0.18])[n], "no": randi() % 997, "t": 0.0, "nth": n})
					if h.has("lane") and not h["lane"].has("shut"):
						h["lane"]["came"].append([(to + v.normalized() * 0.1 - h["lane"]["o"]).dot(h["lane"]["f"]), blots[-1]["r"]])
				_drops(to, v.normalized(), 7 - n * 2)
				heard("hit", to, -4.0 * n)
			else:
				heard("lands", to, clampf(-float(h["vz"]) * 1.2 - 5.0, -7.0, 0.0))
			if h.get("landed") is Callable:
				(h["landed"] as Callable).call(h)
			if int(h["left"]) < 0 and not h.get("lasts", false):
				_crack(h, v.normalized() * 0.4)
				return false
			h["vz"] = (UPS[n] if n < UPS.size() else 0.0) if big else -float(h["vz"]) * float(h.get("springs", 0.42))
			h["v"] = v * (0.97 if big else float(h.get("keeps", 0.86)))
		else:
			h["vz"] = 0.0
			if not h["rolls"] and h.get("ink", false) and v.length() > 3.0:
				heard("rolls", to)
			h["rolls"] = true
			h["v"] = v * exp(-dt * float(h.get("drag", 1.5)))
			if (h["v"] as Vector2).length() < (0.35 if h.get("lasts", false) else 0.7):
				if not h.get("lasts", false):
					_crack(h, Vector2.ZERO)
				else:
					# (WHOLE, AND AT REST: it lies there as it has come to lie)
					_piece({"key": "%s%d_%d_%d" % ["roll" if big else "fly", int(h["who"]), int(h["way"]), RESTS[int(h["way"])]], "whole": int(h["who"]), "at": h["at"], "z": 0.0, "v": Vector2.ZERO, "vz": 0.0,
						"r": 0.28, "up": 0.27})
				return false
	_show_head(h)
	return true


# --- A COLOSSAL HEAD ROLLS ---

## HOW IT GOES (tiles, seconds, degrees): `r` round (it strikes who comes so near its middle); it goes round once in `round` tiles; his heaves rock it (`tip`: when, how far); so long after it strikes the floor
## it lies there, all its weight; then so fast from the first, so much faster each second, and no faster than that; off the wall it comes back so far round, and rocks. WHILE IT IS SLOW IT TURNS AFTER THE
## HERO (`follows`, degrees a second); `set` seconds before it is at him it goes straight on: who runs early is followed, who waits for it and rolls is out of its way.
const COL := {"r": 0.62, "round": 3.9, "stays": 0.1, "from": 2.0, "more": 8.5, "most": 9.4, "back": [120.0, 480.0], "backs": 0.78, "rocks": 0.98, "follows": 85.0, "set": 0.42}
## (seconds into his lean: src/art/censor_anew_moves.ts LEAN_T; how far it has gone over by then)
const TIPS := [[0.34, 0.0], [0.5, 0.0], [0.62, 4.0], [0.74, 2.0], [0.84, 2.0], [0.98, 7.0], [1.12, 5.6], [1.3, 7.5]]
const GIVES := 1.3
const FLOOR := 1.62
## (its foot's edge, over which it goes; how high its middle is over that)
const EDGE := 0.26
const HIGH := 0.86
## The one that rolls ({b: whose block, i, w: which of its ways, f, at, z, deg, ph, t, v, harm}); null, none: never more than one at a time. How many have, in this fight.
var rolls = null
var rolled := 0


## Which of its ways lies nearest to `f`: [its number, how far off, degrees].
func way_of(b: Dictionary, f: Vector2) -> Array:
	var W: Array = told["col"]["of"][str(b["i"])]["ways"]
	var best := 0
	var off := 999.0
	for w in W.size():
		var d := absf(rad_to_deg(wrapf(deg_to_rad(float(W[w])) - f.angle(), -PI, PI)))
		if d < off:
			off = d
			best = w
	return [best, off]


## HE HAS SET HIS BRUSH AGAINST IT: from now on it rocks as he heaves (`t`: seconds into his lean), till it goes. `harm`: asked with it wherever it is.
func tip(b: Dictionary, f: Vector2, harm: Callable, seek := Callable()) -> void:
	if rolls != null or not b["great"] or int(b["is"]) != WHOLE or b.has("lies"):
		return
	var s := Sprite2D.new()
	s.texture = colossi
	s.centered = false
	s.region_enabled = true
	s.material = bits_mat
	P.stands.add_child(s)
	b["is"] = BROKE
	b["eyes"] = 0.0
	b["eyes_to"] = 0.0
	_pic(b)
	rolls = {"b": b, "i": int(b["i"]), "f": f, "w": way_of(b, f)[0], "at": b["at"], "z": float(b["h"]), "deg": 0.0, "ph": 0, "t": 0.34, "v": 0.0, "node": s, "harm": harm, "seek": seek, "went": 0.0, "beat": 0, "print": 0, "ratio": 360.0 / float(COL["round"]), "struck": false}
	tell_light()
	_show_roll()


## Another way, as long as it only rocks (the hero runs).
func aim_roll(f: Vector2) -> void:
	if rolls != null and int(rolls["ph"]) == 0 and float(rolls["t"]) < GIVES:
		rolls["f"] = f
		rolls["w"] = way_of(rolls["b"], f)[0]


## He has been torn away before it went: it stands as it stood.
func leave_be() -> void:
	if rolls == null or int(rolls["ph"]) != 0 or float(rolls["t"]) >= GIVES:
		return
	var b: Dictionary = rolls["b"]
	rolls["node"].queue_free()
	rolls = null
	b["is"] = WHOLE
	b["shake"] = 0.3
	_pic(b)
	_washes(b, 0.3, 3.0)
	tell_light()


func _show_roll() -> void:
	var c: Dictionary = rolls
	var D: Array = told["col"]["deg"]
	var key: String
	if c.has("top"):
		key = "rests%d_%d" % [c["i"], c["rest"][1]] if int(c["top"]) < 0 else "top%d_%d_%d" % [c["i"], c["w"], c["top"]]
	else:
		var d := fposmod(float(c["deg"]), 360.0)
		var best := 0
		for j in D.size():
			if absf(wrapf(d - float(D[j]), -180.0, 180.0)) < absf(wrapf(d - float(D[best]), -180.0, 180.0)) and (j != 0 or float(c["deg"]) < 2.0):
				best = j
		# (once ink is on it, it is on it: the clean picture is the first alone)
		if best == 0 and float(c["deg"]) > 90.0:
			best = 1
		key = "col%d_%d_%d" % [c["i"], c["w"], best]
	var p: Array = pics[key]
	var s: Sprite2D = c["node"]
	s.texture = sheet if key.begins_with("rests") else colossi
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.position = Iso.to_screen(c["at"].x, c["at"].y)
	s.offset = (-Vector2(p[4], p[5]) - Vector2(0, float(c["z"]) * ZPX) + c.get("shiver", Vector2.ZERO)).round()
	s.self_modulate = Color(P._light_at(c["at"]), 0, 0, 1)


## How long the way is that is free before it, from `o` along `f`: to the wall, or to what it bounces off.
func roll_long(o: Vector2, f: Vector2, own: Dictionary) -> float:
	# (as far as the nearest great one it meets)
	var u := 26.0
	for b in list:
		if not b["great"] or is_same(b, own):
			continue
		var d: Vector2 = b["at"] - o
		var wide: float = float(b["r"]) + float(COL["r"]) * 0.9
		var side := absf(d.cross(f))
		if side < wide and d.dot(f) > -wide * 0.5:
			u = minf(u, maxf(0.6, d.dot(f) - sqrt(wide * wide - side * side)))
	# (or the wall)
	var v := 0.6
	while v < u:
		var q := o + f * (v + float(COL["r"]))
		if not map.open_at(floori(q.x), floori(q.y)) or map.in_wall(q.x, q.y):
			return v
		v += 0.1
	return u


func _step_roll(dt: float) -> void:
	var c: Dictionary = rolls
	var was: float = c["t"]
	c["t"] += dt
	var t: float = c["t"]
	var f: Vector2 = c["f"]
	var b: Dictionary = c["b"]
	match int(c["ph"]):
		0:
			# IT ROCKS as he heaves; and goes
			c["shiver"] = Vector2.ZERO
			if t < GIVES:
				var a := 0.0
				for i in TIPS.size() - 1:
					if t >= float(TIPS[i][0]):
						a = lerpf(TIPS[i][1], TIPS[i + 1][1], smoothstep(float(TIPS[i][0]), float(TIPS[i + 1][0]), t))
				if (a > float(c["deg"]) + 0.05 or t > 1.12) and int(t * 60.0) % 4 < 2:
					c["shiver"] = Vector2(1, 0)
				c["deg"] = a
				if fmod(t, 0.1) < dt:
					_chips.append({"at": (b["at"] as Vector2) + f * 0.3 + Vector2(randf_range(-0.3, 0.3), randf_range(-0.3, 0.3)), "z": float(b["h"]) * randf(), "v": f * randf_range(0.2, 1.2), "vz": randf_range(0.2, 1.2), "t": 0.0, "s": randf_range(2.0, 4.5), "k": randi() % 97, "red": randf() < 0.5, "long": 1.0})
				for at in [0.52, 0.86]:
					if was < at and t >= at:
						_dust(b["at"] + f * 0.4, f, 2)
			else:
				var u := clampf((t - GIVES) / (FLOOR - GIVES), 0.0, 1.0)
				c["deg"] = 7.5 + 97.5 * pow(u, 1.75)
				var a := deg_to_rad(minf(90.0, float(c["deg"])))
				c["at"] = (b["at"] as Vector2) + f * (EDGE * (1.0 - cos(a)) + HIGH * sin(a) + 0.1 * u)
				c["z"] = float(b["h"]) * (1.0 - smoothstep(0.62, 1.0, u))
				if t >= FLOOR:
					# IT STRIKES THE FLOOR, all of it
					c["ph"] = 1
					c["t"] = 0.0
					c["z"] = 0.0
					c["from"] = c["at"]
					c["deg0"] = c["deg"]
					rolled += 1
					_lands(c["at"] + f * 0.15, f, 1.0)
		1:
			# IT ROLLS: it lies there a moment, all its weight; slow; then fast
			if not c.has("rest"):
				var to_him = (c["seek"] as Callable).call(c) if (c["seek"] as Callable).is_valid() else null
				var ahead: float = ((to_him as Vector2) - c["at"]).dot(f) if to_him != null else 0.0
				if to_him != null and ahead > 0.6 and ahead / maxf(3.0, float(c["v"]) + 1.6) > float(COL["set"]):
					var turn := f.angle_to((to_him as Vector2) - c["at"])
					var g := f.rotated(clampf(turn, -deg_to_rad(float(COL["follows"])) * dt, deg_to_rad(float(COL["follows"])) * dt))
					var w := way_of(b, g)
					if float(w[1]) <= 8.0:
						f = g
						c["f"] = f
						c["w"] = w[0]
				else:
					_sets(c, f, b)
			var v: float = 0.0 if t < float(COL["stays"]) else minf(float(COL["most"]), float(COL["from"]) + float(COL["more"]) * (t - float(COL["stays"])))
			# (a head is no ball: over neck and beard it heaves itself, and falls faster off them)
			v *= 1.0 + 0.2 * sin(deg_to_rad(float(c["deg"]) - 15.0)) * (1.0 - 0.4 * v / float(COL["most"]))
			c["v"] = v
			var to: Vector2 = c["at"] + f * v * dt
			var nose: Vector2 = to + f * float(COL["r"])
			var at_wall: bool = not map.open_at(floori(nose.x), floori(nose.y)) or map.in_wall(nose.x, nose.y)
			var hits_one = null
			for q in list:
				if is_same(q, b):
					continue
				var d: Vector2 = q["at"] - to
				if d.dot(f) <= -0.1 or d.length() > float(COL["r"]) + float(q["r"]) + (0.0 if q["great"] else 0.12):
					continue
				if q["great"]:
					hits_one = q
				elif int(q["is"]) != BROKE:
					# WHATEVER STANDS IN ITS WAY BURSTS
					smash(q, (f + d.normalized() * 0.7), 1.25, "colossus", clock - float(c.get("heard", -9.0)) < 0.5)
					if clock - float(c.get("heard", -9.0)) >= 0.5:
						c["heard"] = clock
						heard("runs_over", q["at"])
						_kicks(3.0)
					_flat(q, f)
				else:
					_flat(q, f)
			if at_wall or hits_one != null:
				# THE WALL
				if not c.has("rest"):
					_sets(c, f, b)
				c["ph"] = 2
				c["t"] = 0.0
				c["deg1"] = c["deg"]
				c["at1"] = c["at"]
				c["went"] = 0.0
				var B: Array = COL["back"]
				c["turns"] = clampf(fposmod(float(c["deg"]) - float(c["rest"][0]), 360.0), 0.0, 360.0)
				if float(c["turns"]) < float(B[0]):
					c["turns"] = float(c["turns"]) + 360.0
				if hits_one != null:
					hits_one["shake"] = 0.4
				heard("wall", nose)
				_kicks(7.0)
				if P.hero.fx != null:
					P.hero.fx.hold_for(0.06)
				_splinters(nose - f * 0.3, 0.9, -f, 14)
				_dust(nose - f * 0.3, -f, 6)
				_scar(c["at"] + f * 0.2, 0.9, true)
			else:
				c["at"] = to
				c["deg"] = float(c["deg"]) + v * dt * float(c["ratio"])
				# (THE FLAGS CRACK UNDER IT: at each fall of its neck, and lighter at its crown; the print of the brush, once a turn)
				var n := floori((float(c["deg"]) + 10.0) / 180.0)
				if n > int(c["beat"]):
					c["beat"] = n
					var heavy: bool = n % 2 == 0
					_scar(c["at"] + f * 0.1, 0.78 if heavy else 0.56, true)
					_splinters(c["at"] + f * 0.3, 0.05, f, 5 if heavy else 2)
					if heavy:
						_dust(c["at"], f, 2)
					_kicks(2.6 if heavy else 1.4)
				var k := floori((float(c["deg"]) - 270.0) / 360.0) + 1
				if k > int(c["print"]):
					c["print"] = k
					blots.append({"at": c["at"], "f": f, "r": 0.5, "no": int(c["i"]) * 13 + 5, "t": 0.0, "nth": k - 1, "print": true})
		2:
			# HALF A TURN BACK
			var u := clampf(t / float(COL["backs"]), 0.0, 1.0)
			var e := 1.0 - pow(1.0 - u, 2.0)
			c["deg"] = float(c["deg1"]) - float(c["turns"]) * e
			c["at"] = (c["at1"] as Vector2) - f * minf(2.3, float(c["turns"]) / float(c["ratio"])) * e
			if u >= 1.0:
				c["ph"] = 3
				c["t"] = 0.0
				heard("rests", c["at"])
		3:
			# IT GOES OVER ONTO ITS CHEEK, rocks, and lies
			var A := [[0.0, 0.0], [0.3, 1.0], [0.42, 1.12], [0.54, 0.9], [0.63, 1.06], [0.72, 1.0], [0.98, 1.0]]
			var a := 1.0
			for i in A.size() - 1:
				if t >= float(A[i][0]) and t < float(A[i + 1][0]):
					var u: float = (t - float(A[i][0])) / (float(A[i + 1][0]) - float(A[i][0]))
					a = lerpf(A[i][1], A[i + 1][1], u * u if i == 0 else smoothstep(0.0, 1.0, u))
			var U: Array = told["col"]["topple"]
			c["top"] = -1
			var least := absf(a - 1.0)
			for j in U.size():
				if absf(a - float(U[j])) < least:
					least = absf(a - float(U[j]))
					c["top"] = j
			if a < 0.08:
				c.erase("top")
			if was < 0.3 and t >= 0.3:
				_lands(c["at"], f, 0.5)
			if t >= float(COL["rocks"]):
				_lies(c)
				return
	if c["harm"].is_valid() and not c["struck"] and int(c["ph"]) <= 2 and (int(c["ph"]) > 0 or t > GIVES + 0.12) and (c["harm"] as Callable).call(c):
		c["struck"] = true
	_push(c["at"], float(COL["r"]) + 0.1, dt * 2.0)
	_show_roll()


## IT GOES STRAIGHT ON from here: and it goes round so far, all in all, that it comes to the wall as it must to lie down well.
func _sets(c: Dictionary, f: Vector2, b: Dictionary) -> void:
	c["rest"] = told["col"]["of"][str(c["i"])]["rest"][int(c["w"])]
	var long: float = roll_long(c["at"], f, b)
	var end: float = float(c["deg"]) + long * float(c["ratio"])
	var over := fposmod(end - float(c["rest"][0]) - 200.0 + 180.0, 360.0) - 180.0
	c["ratio"] = float(c["ratio"]) * clampf((end - over - float(c["deg"])) / maxf(1.0, end - float(c["deg"])), 0.88, 1.12)


## All its weight comes down: the flags break wide, stones jump, the picture with them.
func _lands(at: Vector2, f: Vector2, k: float) -> void:
	_scar(at, 1.15 * k + 0.1, true)
	_scar(at + f.orthogonal() * 0.5 * k, 0.6 * k + 0.1, true)
	_scar(at - f.orthogonal() * 0.45 * k + f * 0.2, 0.5 * k + 0.1, true)
	for i in roundi(12 * k):
		var way := Vector2.from_angle(TAU * i / 12.0)
		_splinters(at + way * 0.5, 0.05, way, 1)
	_dust(at, f, roundi(8 * k))
	_kicks(9.0 * k)
	if P.hero.fx != null and k > 0.7:
		P.hero.fx.hold_for(0.07)


## ITS ROLLING IS HEARD (a loop, one turn of it long): as fast as it turns, loud with its weight; in at once, and out as it strikes the wall.
var _hum: AudioStreamPlayer
func _hums(dt: float) -> void:
	var on: bool = rolls != null and int(rolls["ph"]) == 1
	if _hum == null:
		if not on:
			return
		_hum = AudioStreamPlayer.new()
		var st = load("res://assets/sound/cenb_colossus_roll_1.ogg")
		st.loop = true
		_hum.stream = st
		_hum.bus = &"Effects"
		_hum.volume_db = -40.0
		add_child(_hum)
	if on:
		if not _hum.playing:
			_hum.volume_db = -30.0
			_hum.play(1.02)
			if m != null and is_instance_valid(m) and m.h2 != null:
				m.h2.heard.append([snappedf(m.h2.clock, 0.01), "cenb_colossus_roll", 0.0, "a bust rolls"])
		var k: float = clampf(float(rolls["v"]) / float(COL["most"]), 0.0, 1.0)
		_hum.pitch_scale = 1.0 + 0.35 * k
		_hum.volume_db = move_toward(_hum.volume_db, -3.0 + 3.0 * k, dt * 300.0)
	elif _hum.playing:
		_hum.volume_db -= dt * 700.0
		if _hum.volume_db < -45.0:
			_hum.stop()


func _kicks(a: float) -> void:
	if P.hero != null and is_instance_valid(P.hero) and P.hero.alive:
		P.hero.kick(a)


## What is left of a column is rolled flat.
func _flat(q: Dictionary, f: Vector2) -> void:
	if q.has("flat"):
		return
	q["flat"] = true
	q["r"] = 0.0
	q["node"].visible = false
	q["cast"].visible = false
	_scar(q["at"], 0.6, false)
	_lump("drum%d" % (int(q["i"]) % 6), q["at"], 0.1, f.rotated(randf_range(-1.1, 1.1)) * randf_range(3.0, 5.0), randf_range(1.6, 2.6))


## IT LIES, whole: one more of the great ones, only down here.
func _lies(c: Dictionary) -> void:
	var b: Dictionary = c["b"]
	var i: int = c["i"]
	var s: int = c["rest"][1]
	c["node"].queue_free()
	rolls = null
	var e := _eyes_at(told["col"]["of"][str(i)]["eyes"][s])
	var q := {"i": i, "g": b["g"], "who": b["who"], "at": c["at"], "great": true, "lies": true, "key": "rests%d_%d" % [i, s], "h": 0.0, "turn": b["turn"], "is": WHOLE, "k": b["k"], "z": e.z, "see": e, "r": R["lies"],
		"ink": 0.0, "ink_to": 0.0, "ink_in": 0.6, "eyes": 0.0, "eyes_to": 0.0, "shake": 0.0, "hit": 0.0, "day": 0.0, "sent": {}}
	_dress(q)
	_pic(q)
	_tiles()
	tell_light()
	_floor.queue_redraw()


## A head breaks, and its pieces lie there.
func _crack(h: Dictionary, on := Vector2.ZERO) -> void:
	var at: Vector2 = h["at"]
	# (what was only thrown off its column comes down; what he swept at the hero bursts)
	if not h.get("mute", false):
		heard("cracks" if h.get("ink", false) else "lands", at)
	_splinters(at, float(h["z"]), on, 3)
	_dust(at, on, 2)
	# (its lane is over with it, a whole head's and a piece's: what was told beyond it stayed there for seconds)
	if h.get("broke") is Callable:
		(h["broke"] as Callable).call(h)
	if h.has("lane"):
		h["lane"]["shut"] = true
	var a := randf() * TAU
	if h.has("q"):
		_bit(int(h["who"]), int(h["q"]), at, maxf(0.15, float(h["z"]) - 0.1), on * randf_range(1.5, 2.6) + Vector2.from_angle(a) * 0.7, randf_range(0.8, 1.8))
		return
	# (IN TWO, large, and they part: half a face to one side, the rest of the skull to the other)
	var out: Vector2 = on.normalized().orthogonal() if on.length() > 0.05 else Vector2.from_angle(a)
	for q in 2:
		_bit(int(h["who"]), q, at, maxf(0.15, float(h["z"]) - 0.1), on * randf_range(2.2, 3.8) + out * (1.0 if q else -1.0) * randf_range(2.0, 3.4), randf_range(1.6, 2.8))


func _bit(who: int, q: int, at: Vector2, z: float, v: Vector2, vz: float) -> void:
	_piece({"key": "lie%d_%d_%d" % [who, q, randi() % 2], "turns": "bit%d_%d_" % [who, q], "at": at, "z": z, "v": v, "vz": vz, "r": 0.24})


func _lump(key: String, at: Vector2, z: float, v: Vector2, vz: float) -> void:
	_piece({"key": key, "at": at, "z": z, "v": v, "vz": vz, "r": 0.24})


## Something that falls and lies: {key, turns, at, z, v, vz, r}.
func _piece(p: Dictionary) -> void:
	var s := Sprite2D.new()
	s.texture = heads
	s.centered = false
	s.region_enabled = true
	s.material = bits_mat
	P.stands.add_child(s)
	p["node"] = s
	p["t"] = 0.0
	p["on"] = true
	p["turn"] = randf() * 5.0
	lying.append(p)
	_show_piece(p)


func _show_piece(p: Dictionary) -> void:
	# (one that has a picture of its own, larger: the king's head from his entrance)
	if p.has("fixed"):
		p["node"].position = Iso.to_screen(p["at"].x, p["at"].y)
		p["dark"] = snappedf(dark, 0.02)
		p["node"].material.set_shader_parameter("dark", p["dark"])
		p["node"].material.set_shader_parameter("own", Vector2(P._light_at(p["at"]), smoothstep(0.0, 1.0, float(p.get("back", 0.0)))))
		return
	var sunk: float = clampf(float(p.get("sinks", 0.0)), 0.0, 1.0)
	var key: String = p["key"]
	if p["on"] and p.has("turns") and (float(p["z"]) > 0.03 or (p["v"] as Vector2).length() > 1.2):
		key = str(p["turns"]) + str(1 + posmod(int(p["turn"]), 5))
	var q: Array = pics[key]
	var s: Sprite2D = p["node"]
	# (it sinks: its foot goes into the stone, its top comes down)
	var under := roundf(float(q[3]) * sunk)
	s.region_rect = Rect2(q[0], q[1], q[2], float(q[3]) - under)
	s.position = Iso.to_screen(p["at"].x, p["at"].y)
	s.offset = (-Vector2(q[4], q[5]) - Vector2(0, (float(p["z"]) + float(p.get("up", 0.0)) + (0.16 if key != p["key"] else 0.0)) * ZPX - under)).round()
	s.self_modulate = Color(P._light_at(p["at"]), smoothstep(0.0, 1.0, float(p.get("back", 0.0))), 0, 1)


## THE FLOOR STAYS CLEAR ENOUGH to see who fights on it: of the drums, the breasts, the crowns, the backs of heads no more than so many lie there; the oldest of them sinks into the stone. (Whole heads and faces stay:
## they may stand on ink again.)
const RUBBLE := 7
const GOES := 1.3
func _clears(dt: float) -> void:
	var gone: Array = []
	var n := 0
	for i in range(lying.size() - 1, -1, -1):
		var p: Dictionary = lying[i]
		if p.has("whole") or p.has("fixed") or str(p.get("turns", "")).ends_with("_0_") or p.get("on", false):
			continue
		n += 1
		if n > RUBBLE and not p.has("sinks"):
			p["sinks"] = 0.0
		if p.has("sinks"):
			p["sinks"] = float(p["sinks"]) + dt / GOES
			if float(p["sinks"]) >= 1.0:
				gone.append(p)
			else:
				_show_piece(p)
	for p in gone:
		p["node"].queue_free()
		lying.erase(p)


## (so long after it has come to rest it has sunk back)
const SINKS := 1.6
func _step_pieces(dt: float) -> void:
	for p in lying:
		if not p["on"]:
			if float(p.get("back", 0.0)) < 1.0:
				p["back"] = minf(1.0, float(p.get("back", 0.0)) + dt / SINKS)
				_show_piece(p)
			elif p.has("fixed") and p.get("dark") != snappedf(dark, 0.02):
				_show_piece(p)
			continue
		p["t"] += dt
		p["vz"] = float(p["vz"]) - GRAVITY * dt
		p["z"] = float(p["z"]) + float(p["vz"]) * dt
		var v: Vector2 = p["v"]
		var to: Vector2 = p["at"] + v * dt
		if map.open_at(floori(to.x), floori(to.y)) and not map.in_wall(to.x, to.y) and _free(to, float(p["r"]), float(p["z"])):
			p["at"] = to
		else:
			v = -v * 0.3
		p["turn"] = float(p["turn"]) + (v.length() * dt * 3.4 if not p.has("spins") else dt * (6.0 + 3.0 * v.length()))
		if float(p["z"]) <= 0.0:
			p["z"] = 0.0
			if float(p["vz"]) < -1.6:
				p["vz"] = -float(p["vz"]) * 0.3
				v *= 0.55
				if not p.get("sounded", false):
					p["sounded"] = true
					heard("crown" if p.has("spins") else "bits", p["at"])
			else:
				p["vz"] = 0.0
				v *= exp(-dt * (1.9 if p.has("spins") else 7.5))
		p["v"] = v
		if float(p["z"]) <= 0.0 and v.length() < 0.16 and float(p["vz"]) == 0.0:
			p["on"] = false
		_show_piece(p)


## Whether a piece `r` round is clear of all that stands, there, `z` up: over a stump it flies (what a group broke into fell back at its own feet, one heap).
func _free(at: Vector2, r: float, z := 0.0) -> bool:
	for b in _by_tile.get(Vector2i(floori(at.x), floori(at.y)), []):
		if at.distance_to(b["at"]) < float(b["r"]) * 0.9 + r * 0.7 and (int(b["is"]) != BROKE or z < 0.42):
			return false
	return true


## WHOEVER WALKS SHOVES WHAT LIES out of the way with his foot: nobody walks through a stone.
func _push(who: Vector2, r: float, dt: float) -> void:
	for p in lying:
		if float(p["z"]) > 0.3:
			continue
		var d: Vector2 = p["at"] - who
		var need := r + float(p["r"])
		var l := d.length()
		if l >= need:
			continue
		var out := d / l if l > 0.01 else Vector2.from_angle(randf() * TAU)
		var to := who + out * need
		if map.open_at(floori(to.x), floori(to.y)) and _free(to, float(p["r"])):
			p["at"] = (p["at"] as Vector2).move_toward(to, dt * 7.0)
			p["v"] = out * 1.1
			p["on"] = true
			p["sounded"] = true
			_show_piece(p)


# --- what flies about, and is gone ---

func _splinters(at: Vector2, z: float, way: Vector2, n: int) -> void:
	for i in n:
		var f := way.rotated(randf_range(-0.9, 0.9)) * randf_range(1.5, 6.0) + Vector2.from_angle(randf() * TAU) * randf_range(0.2, 1.1)
		_chips.append({"at": at, "z": z + randf() * 0.4, "v": f, "vz": randf_range(1.2, 4.6), "t": 0.0, "s": randf_range(3.5, 6.0) if i % 2 > 0 else randf_range(6.5, 9.5), "k": randi() % 97, "red": randf() < 0.35, "long": randf_range(0.7, 1.3)})


## Ink that a blow on the floor throws forward, low.
func _drops(at: Vector2, way: Vector2, n: int) -> void:
	for i in maxi(0, n):
		_chips.append({"at": at, "z": 0.05, "v": way.rotated(randf_range(-0.8, 0.8)) * randf_range(1.2, 4.2), "vz": randf_range(1.0, 2.8), "t": 0.0, "s": randf_range(2.5, 5.5), "k": randi() % 97, "ink": true, "red": false, "long": 1.0})


func _dust(at: Vector2, way: Vector2, n: int) -> void:
	for i in n:
		_puffs.append({"at": at + Vector2.from_angle(randf() * TAU) * 0.2 * randf(), "z": 0.1 + 0.7 * randf(), "v": way * randf_range(0.4, 2.0) + Vector2.from_angle(randf() * TAU) * 0.5, "t": 0.0, "s": randf_range(9.0, 17.0), "k": randi() % 97, "for": randf_range(0.34, 0.5)})


## A flag of the floor broken under a blow, `r` round (`deep`: by what fell on it; else dust and grit of what broke).
func _scar(at: Vector2, r: float, deep: bool) -> void:
	_scars.append({"at": at, "r": r, "deep": deep, "k": randi() % 997})
	if _scars.size() > 60:
		_scars.pop_front()
	_floor.queue_redraw()


## A rolling head's lane of ink: a thin wet track where it touches the floor (censor_sculpture_marks.gd _lane).
func _lane(h: Dictionary) -> void:
	var down: bool = float(h["z"]) < (HEAD_R * ROLL + 0.4 if h["big"] else HEAD_R + 0.16)
	var L = h.get("lane")
	if down and (L == null or L.has("shut") or (L["f"] as Vector2).angle_to(h["v"]) > 0.1):
		L = {"o": h["at"], "f": (h["v"] as Vector2).normalized(), "a": 0.0, "t": 0.0, "no": randi() % 997, "w": randf_range(0.063, 0.084), "came": []}
		h["lane"] = L
		lanes.append(L)
	if L != null and not L.has("shut"):
		if down:
			L["a"] = ((h["at"] as Vector2) - L["o"]).dot(L["f"])
		else:
			L["shut"] = true


func _draw_air() -> void:
	var A := [Color("#f4f1ea"), Color("#b9bcc4"), Color("#565c70")]
	var B := [Color("#b4887c"), Color("#76505a"), Color("#33222e")]
	var deep := dark
	for p in _puffs:
		var u: float = float(p["t"]) / float(p["for"])
		var q := Marks._at(p["at"], float(p["z"]) * ZPX)
		var s: float = float(p["s"]) * (0.55 + 0.75 * sqrt(u))
		var c := Color("#c9c6c4").lerp(Color("#6f7c98"), deep)
		c.a = 0.5 * (1.0 - u) * (1.0 - u)
		# (a few flat lobes, no ball)
		for i in 3:
			var o := Vector2(s * (0.55 * sin(float(p["k"]) + i * 2.1)), s * 0.3 * cos(float(p["k"]) * 1.7 + i * 2.6))
			var pts := PackedVector2Array()
			for j in 7:
				var a := TAU * j / 7.0
				var rr := s * (0.42 + 0.16 * sin(float(p["k"]) * 3.1 + j * 2.3 + i))
				pts.append(q + o + Vector2(cos(a) * rr, sin(a) * rr * 0.72))
			_air.draw_colored_polygon(pts, c)
	for p in _chips:
		var q := Marks._at(p["at"], float(p["z"]) * ZPX)
		var s: float = p["s"]
		if p.has("ink"):
			# (a drop, drawn out along its way)
			var g := Marks._at(p["at"] - (p["v"] as Vector2) * 0.03, maxf(0.0, float(p["z"]) - float(p["vz"]) * 0.03) * ZPX)
			_air.draw_line(g.round(), q.round(), Color("#080b19"), s * 0.55)
			_air.draw_circle(q.round(), s * 0.5, Color("#080b19"))
			continue
		var a: float = float(p["k"]) + float(p["t"]) * (9.0 + float(p["k"]) * 0.1)
		var C: Array = B if p["red"] else A
		var e := Vector2(cos(a), sin(a)) * s * float(p["long"]) * 0.6
		var f := Vector2(-e.y, e.x) * 0.62
		var k := 1.0 - 0.45 * deep
		_air.draw_colored_polygon(PackedVector2Array([q - e, q + f * 0.8, q + e * 1.1, q - f]), _by(C[1], k))
		_air.draw_colored_polygon(PackedVector2Array([q - e, q + f * 0.8, q + e * 0.2]) if f.y < 0.0 else PackedVector2Array([q - e, q - f, q + e * 0.2]), _by(C[0], k))


## WHAT IS HEAVY PRESSES A SHADE INTO THE FLOOR: right under a head that rolls, thinner and wider under one that is up; and round the foot of every piece that lies.
func _draw_under() -> void:
	for h in flying:
		if h.has("wait"):
			continue
		var r: float = HEAD_R * (ROLL if h["big"] else 1.0) * (0.75 if h.has("q") else 1.0)
		var up: float = clampf((float(h["z"]) - r) / 1.4, 0.0, 1.0)
		var c := Iso.to_screen(h["at"].x, h["at"].y)
		for q in [[1.3, 0.2], [0.98, 0.42]]:
			_under.draw_colored_polygon(_round(c, 45.0 * r * float(q[0]) * (1.0 + 0.5 * up), int(h["who"])), Color(0.03, 0.035, 0.09, float(q[1]) * (1.0 - 0.75 * up)))
	if rolls != null:
		_shade_of_roll()
	for p in lying:
		var big: bool = p.has("whole") or p.has("fixed")
		var r: float = 0.27 if big or p.has("turns") and not p.has("spins") else 0.21
		var up: float = clampf(float(p["z"]) / 1.2, 0.0, 1.0)
		var c := Iso.to_screen(p["at"].x, p["at"].y) + Vector2(2, 0)
		for q in [[1.34, 0.18], [1.02, 0.36]]:
			_under.draw_colored_polygon(_round(c, 45.0 * r * float(q[0]) * (1.0 + 0.5 * up), int(p["at"].x * 7.0)), Color(0.03, 0.035, 0.09, float(q[1]) * (1.0 - 0.75 * up)))


## UNDER THE COLOSSAL HEAD: black where it stands on the floor, and round it. WHILE HE LEANS ON IT ITS SHADE RUNS OUT OVER THE FLOOR, the way it is going to come: that is its sign.
func _shade_of_roll() -> void:
	var c: Dictionary = rolls
	var f: Vector2 = c["f"]
	var g := f.orthogonal()
	var t: float = c["t"]
	if int(c["ph"]) == 0:
		var k := smoothstep(0.42, FLOOR - 0.1, t)
		var o: Vector2 = c["b"]["at"] + f * 0.45
		var long := 0.5 + 2.6 * k
		for q in [[1.0, 0.2], [0.82, 0.24], [0.6, 0.26]]:
			var pts := PackedVector2Array()
			for j in 22:
				var a := TAU * j / 22.0
				# (a head's own shape, laid long: narrow at the neck, broad and round at the crown)
				var u := 0.5 - 0.5 * cos(a)
				var w := (0.4 + 0.42 * smoothstep(0.1, 0.75, u)) * absf(sin(a)) ** 0.8 * (0.55 + 0.45 * k)
				pts.append(Iso.to_screen((o + f * long * (0.5 + (u - 0.5) * float(q[0])) + g * signf(sin(a)) * w * float(q[0])).x, (o + f * long * (0.5 + (u - 0.5) * float(q[0])) + g * signf(sin(a)) * w * float(q[0])).y))
			_under.draw_colored_polygon(pts, Color(0.03, 0.035, 0.09, float(q[1]) * (0.35 + 0.65 * k)))
		return
	var s := Iso.to_screen(c["at"].x, c["at"].y)
	for q in [[1.42, 0.2], [1.16, 0.3], [0.88, 0.42]]:
		_under.draw_colored_polygon(_round(s, 45.0 * float(COL["r"]) * float(q[0]), int(c["i"])), Color(0.03, 0.035, 0.09, q[1]))


static func _by(c: Color, k: float) -> Color:
	return Color(c.r * k, c.g * k, c.b * k, c.a)


static func _h(i: int, j: int) -> float:
	return fposmod(sin(float(i) * 127.1 + float(j) * 311.7 + 74.7) * 43758.5453, 1.0)


# --- what lies on the floor and stays ---

func _draw_floor() -> void:
	# (each column presses its shade into the floor round its foot)
	for b in list:
		var c := Iso.to_screen(b["at"].x, b["at"].y)
		var w: float = 0.62 if b["great"] else 0.27
		if b.has("flat"):
			continue
		if b.has("lies"):
			# (it lies heavy: sunk a little into the flags it broke)
			for q in [[1.5, 0.18], [1.26, 0.28], [1.04, 0.46]]:
				_floor.draw_colored_polygon(_wide_round(c + Vector2(0, -3), 38.0 * float(q[0]), 15.0 * float(q[0]), int(b["i"])), Color(0.03, 0.035, 0.09, q[1]))
			continue
		for q in [[1.45, 0.16], [1.2, 0.24], [1.04, 0.34]]:
			var r: float = w * float(q[0])
			_floor.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -32.0 * r), c + Vector2(64.0 * r, 0), c + Vector2(0, 32.0 * r), c + Vector2(-64.0 * r, 0)] if b["great"] else _round(c, 45.0 * r, int(b["i"]))), Color(0.05, 0.06, 0.14, q[1]))
	for s in _scars:
		_draw_scar(s)


static func _round(c: Vector2, r: float, k: int) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for j in 14:
		var a := TAU * j / 14.0
		var rr := r * (0.94 + 0.1 * _h(j, k))
		pts.append(c + Vector2(cos(a) * rr, sin(a) * rr * 0.5))
	return pts


static func _wide_round(c: Vector2, rx: float, ry: float, k: int) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for j in 18:
		var a := TAU * j / 18.0
		var rr := 0.94 + 0.1 * _h(j, k)
		pts.append(c + Vector2(cos(a) * rx, sin(a) * ry) * rr)
	return pts


func _draw_scar(s: Dictionary) -> void:
	var c: Vector2 = Iso.to_screen(s["at"].x, s["at"].y)
	var k: int = s["k"]
	var r: float = float(s["r"]) * 45.25
	if s["deep"]:
		# (one flag broken: two or three plates of it pressed down, each to its own depth, and one wide crooked gap between them; no rays, no web)
		var a0 := TAU * _h(k, 1)
		var f := Vector2(cos(a0), sin(a0) * 0.5)
		var g := Vector2(-sin(a0), cos(a0) * 0.5)
		var n := 6
		var mid: Array = []
		for j in n + 1:
			var u := j / float(n) * 2.0 - 1.0
			mid.append(c + f * r * u * (0.95 + 0.1 * _h(j, k)) + g * r * 0.3 * (_h(j, k + 1) - 0.5) * (1.0 - 0.5 * absf(u)))
		for sd in [1.0, -1.0]:
			var pts := PackedVector2Array(mid)
			for j in range(n, -1, -1):
				var u := j / float(n) * 2.0 - 1.0
				pts.append(c + f * r * u * 0.92 + g * sd * r * (0.34 + 0.5 * sqrt(maxf(0.0, 1.0 - u * u)) * (0.7 + 0.5 * _h(j, k + 2 + int(sd)))))
			_floor.draw_colored_polygon(pts, Color(0.04, 0.05, 0.1, 0.36 if sd > 0.0 else 0.15))
		for j in n:
			var w := (1.0 - absf((j + 0.5) / n * 2.0 - 1.0)) * (2.4 + 2.2 * _h(j, k + 5)) + 0.8
			var p0: Vector2 = mid[j]
			var p1: Vector2 = mid[j + 1]
			_floor.draw_colored_polygon(PackedVector2Array([p0, p1, p1 + Vector2(0, w), p0 + Vector2(0, w * 0.8)]), Color(0.02, 0.025, 0.06, 0.92))
			if j % 2 == 0:
				_floor.draw_line(p0 + Vector2(0, w + 0.5), p1 + Vector2(0, w + 0.5), Color(0.78, 0.83, 0.9, 0.3), 1.0)
		return
	# (grit: pale, a little of it, close by)
	for j in 9:
		var a := TAU * _h(j, k)
		var d := r * pow(_h(j, k + 1), 0.7) * 1.25
		var q := (c + Vector2(cos(a), sin(a) * 0.5) * d).round()
		var z := 1.0 + floorf(3.2 * pow(_h(j, k + 2), 2.0))
		var red: bool = j % 4 == 0
		_floor.draw_rect(Rect2(q + Vector2(0, 1), Vector2(z + 1.0, z)), Color(0.05, 0.06, 0.12, 0.5))
		_floor.draw_rect(Rect2(q, Vector2(z + 1.0, z)), Color("#8a6468") if red else (Color("#d5d6da") if j % 3 else Color("#8d94a6")))


# --- the clock ---

func _send(b: Dictionary, key: String, v) -> void:
	if b["sent"].get(key) == v or b["is"] == BROKE:
		return
	b["sent"][key] = v
	b["node"].material.set_shader_parameter(key, v)


var _turn := 0
func _process(dt: float) -> void:
	clock += dt
	if P == null or not is_instance_valid(P) or P.hero == null or not is_instance_valid(P.hero):
		return
	var L = m.h2.light if m != null and is_instance_valid(m) and m.h2 != null and m.h2.get("light") != null else null
	dark = L.dark if L != null else 0.0
	bits_mat.set_shader_parameter("dark", dark)
	var h = P.hero
	var near: bool = h.world.distance_to(Vector2(33, 31.5)) < 34.0
	visible = near
	if not near:
		return
	_turn += 1
	var hp: Vector2 = Iso.to_screen(h.world.x, h.world.y)
	# (whose eyes are open: censor_light.gd beams; as he dies all of theirs)
	var open := {}
	if L != null:
		for q in L.beams:
			open[int(q["g"]) + 1] = Light.opened(q)
		if float(L.over) >= 0.0:
			for g in range(1, 9):
				open[g] = smoothstep(0.05 + 0.09 * g, 0.3 + 0.09 * g, float(L.over)) * (1.0 - smoothstep(2.9, 3.6, float(L.over)))
	for b in list:
		b["eyes_to"] = float(open.get(b["g"], 0.0)) if int(b["is"]) == WHOLE else 0.0
		var s: Sprite2D = b["node"]
		# (the ink of a blow has run off a great one; at once when it opens its eyes)
		if b.has("till") and (clock >= float(b["till"]) or (float(b["eyes_to"]) > 0.9 and clock - float(b["washed"]) > 0.6)):
			b["ink_in"] = 2.4 if clock >= float(b["till"]) else 0.6
			b["ink_to"] = 0.0
			b.erase("till")
		b["ink"] = move_toward(float(b["ink"]), float(b["ink_to"]), dt / maxf(0.05, float(b["ink_in"])))
		b["eyes"] = move_toward(float(b["eyes"]), float(b["eyes_to"]), dt / 0.3)
		b["hit"] = move_toward(float(b["hit"]), 0.0, dt / 0.09)
		if (_turn + int(b["i"])) % 6 == 0:
			b["day"] = 1.0 if P._light_at(b["at"]) > 0.4 else 0.0
			b["cast"].transform = P._laid(Iso.to_screen(b["at"].x, b["at"].y), false, b["at"])
			b["cast"].visible = s.visible
		if b["is"] == BROKE:
			s.self_modulate = Color(b["day"], 0, 0, 1)
			continue
		_send(b, "dark", snappedf(dark, 0.02))
		_send(b, "day", b["day"])
		_send(b, "ink", snappedf(float(b["ink"]), 0.004))
		_send(b, "eyes", snappedf(float(b["eyes"]), 0.02))
		_send(b, "hit", snappedf(float(b["hit"]), 0.1))
		var g := 0.0
		if L != null and not L.grey.is_empty() and (b["at"] as Vector2).distance_to(L.grey["at"]) < float(L.grey["r"]):
			g = snappedf(float(L.grey["k"]), 0.05)
		_send(b, "grey", g)
		# (he stands behind it: seen through it)
		var behind: bool = h.alive and s.position.y > h.position.y + 2.0 and absf(s.position.x - hp.x) < (64.0 if b["great"] else 36.0) and s.position.y - hp.y < 74.0
		_send(b, "win", Vector4(hp.x, hp.y - 28.0, h.position.y, 1.0) if behind else Vector4.ZERO)
		var o := Vector2.ZERO
		if float(b["shake"]) > 0.0:
			b["shake"] = maxf(0.0, float(b["shake"]) - dt) if not b.get("held", false) else float(b["shake"])
			o = Vector2(1.5 * sin(clock * 71.0 + b["i"]) * minf(1.0, float(b["shake"]) * 6.0), 0)
			if fmod(clock + 0.13 * int(b["i"]), 0.16) < dt:
				# (dust trickles down it)
				_chips.append({"at": (b["at"] as Vector2) + Vector2(randf_range(-0.12, 0.12), randf_range(-0.12, 0.12)), "z": float(b["h"]) + randf_range(0.1, 0.6), "v": Vector2.ZERO, "vz": 0.0, "t": 0.0, "s": randf_range(1.5, 2.6), "k": randi() % 97, "red": false, "long": 1.0})
		s.position = (Iso.to_screen(b["at"].x, b["at"].y) + o)
	_step_heads(dt)
	if rolls != null:
		_step_roll(dt)
	_hums(dt)
	_step_pieces(dt)
	_clears(dt)
	if h.alive:
		_push(h.world, 0.3, dt)
	if m != null and is_instance_valid(m) and not m.dead and (m.h2 == null or float(m.h2.get("high") if m.h2.get("high") != null else 0.0) < 6.0):
		_push(m.world, 0.72, dt)
	for q in [_chips, _puffs]:
		for p in q:
			p["t"] += dt
			p["at"] += (p["v"] as Vector2) * dt
			if p.has("vz"):
				p["vz"] = float(p["vz"]) - GRAVITY * dt
				p["z"] = maxf(0.0, float(p["z"]) + float(p["vz"]) * dt)
				if float(p["z"]) <= 0.0:
					p["v"] = (p["v"] as Vector2) * 0.0
	_chips = _chips.filter(func(p): return float(p["t"]) < 0.5 and (float(p["z"]) > 0.0 or float(p["t"]) < 0.42))
	_puffs = _puffs.filter(func(p): return float(p["t"]) < float(p["for"]))
	for q in lanes + blots:
		q["t"] += dt
	lanes = lanes.filter(func(q): return float(q["t"]) < INK_LIES)
	blots = blots.filter(func(q): return float(q["t"]) < INK_LIES)
	_air.queue_redraw()
	# (drawn anew only while something of it moves)
	var moves: bool = rolls != null or not flying.is_empty() or lying.any(func(p): return p.get("on", false)) or lying.size() != _shaded
	if moves:
		_shaded = lying.size() if flying.is_empty() and rolls == null else -1
		_under.queue_redraw()
