## THE PHYSICIAN'S ENTRANCE (floor 14), for boss_cine.gd: THE NEXT BED (its art: src/art/physician_next.ts and physician_beds.ts, baked by
## tools/bake_physician_next.ts). PHYSICIAN_INTRO, on: `--physicianintro=0` for a run without.
## HE WAITS in the middle of his theatre (`wait`), bent over a man on a table, the wrist in his fingers, his watch up, the one lamp over them.
##   HE COUNTS, a nod to each, and does not look up; the nods stop; the watch's lid snaps to. The wrist let go; the sheet drawn over the face.
##   HIS CANE from the table's head, and he stands up, and up. THE LAMP DRAGGED OVER: hooked high by its chain, his whole length laid back on
##   it, till its wheel gives on the rail and it comes, late and tilted, over the floor and the hero, past the other table, back, and hangs still
##   over it. Empty, its straps open: his floor's own table, where it always stands.
##   His beak to the hero, at last, and the cane at the table: "Hold still. This won't hurt."
## THE MOVING LIGHT IS THE SCENE: the place's own dark is drawn down (look.gd `_dark`) and cut only where the lamp is; whoever stands there is
## drawn again over it, lit from where the lamp is (LIT), and throws a shadow away from it (Scene._shadow, _shade). It goes over into the place's
## own light as his fight begins.
## THE TABLE MADE READY (Bed) stands in the place of the floor's own from the moment the floor is laid, and stays: through his fight, on a retry too.
## IT TOUCHES NOBODY, and stands nothing in anyone's way: the dead man's table is the scene's alone and goes in the dark as his fight begins.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var PHYSICIAN_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/physician", "PHYSICIAN_INTRO", true)

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const Anew := preload("res://scripts/physician_anew.gd")
const Times := preload("res://scripts/physician_next_times.gd")
const LINE := "Hold still. This won't hurt."

const SAY := Times.POINT + 0.1
const OVER := Times.OVER

const ENTRANCE := {
	"switch": "PHYSICIAN_INTRO",
	"wait": {"at": "at_work", "clip": "idle"},
	"at_once": true,
	"meet": 7.5,
	"walk": {"to": "mark", "until": Times.TAKE},
	"cam": "cam",
	"long": OVER,
	"breath": 1.5,
	"line_one_size": true,
	"no_ring": true, "no_shadow": true, "no_roar": true,
	"zoom": 1.0, "ease": 7.0, "line_gap": 90,
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "scene"},
		{"t": Times.LID + 0.05, "do": "own", "fn": "low", "name": "click", "db": -1.0, "pitch": 1.35},
		{"t": Times.DROP + 0.22, "do": "own", "fn": "low", "name": "step_carpet", "db": -7.0, "pitch": 0.8},
		{"t": Times.SHEET, "do": "own", "fn": "low", "name": "owl_ruffle", "db": -6.0, "pitch": 0.62},
		{"t": Times.COVER + 0.05, "do": "own", "fn": "low", "name": "step_carpet", "db": -13.0, "pitch": 1.3},
		{"t": Times.TAKE, "do": "own", "fn": "low", "name": "click", "db": -13.0, "pitch": 0.6},
		{"t": Times.TAKE + 0.2, "do": "own", "fn": "low", "name": "owl_ruffle", "db": -11.0, "pitch": 0.8},
		{"t": Times.HOOK, "do": "own", "fn": "low", "name": "f3_chains", "db": -5.0, "pitch": 1.15},
		{"t": Times.HOOK + 0.12, "do": "own", "fn": "low", "name": "crank_turn", "db": -7.0, "pitch": 0.62},
		{"t": Times.GO, "do": "own", "fn": "low", "name": "crank_gear", "db": 0.0, "pitch": 1.5},
		{"t": Times.GO + 0.03, "do": "own", "fn": "low", "name": "gate_rise", "db": -8.0, "pitch": 1.7},
		{"t": Times.GO, "do": "kick", "n": 3.0},
		{"t": Times.GO + 0.25, "do": "own", "fn": "low", "name": "gust", "db": -8.0, "pitch": 0.8},
		{"t": Times.FREE, "do": "own", "fn": "low", "name": "chain_snap", "db": -15.0, "pitch": 1.2},
		{"t": Times.FREE + 0.35, "do": "own", "fn": "low", "name": "f3_chains", "db": -9.0, "pitch": 1.3},
		{"t": Times.FREE + 1.0, "do": "own", "fn": "low", "name": "crank_turn", "db": -17.0, "pitch": 0.9},
		{"t": Times.FREE + 1.7, "do": "own", "fn": "low", "name": "crank_turn", "db": -22.0, "pitch": 0.8},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.1, "says": true},
		## (his name comes up a second after it is asked for: hud.gd NAME_AT)
		{"t": SAY - 0.2, "do": "name", "secs": 2.9, "at": 0.8},
		{"t": Times.STAND + 0.3, "do": "own", "fn": "low", "name": "owl_ruffle", "db": -12.0, "pitch": 1.0},
	],
}

## THE FLOOR'S OWN TABLE and its lamp, one picture of the place's look (game pixels, look.gd), and the lamp's glow over it.
const TABLE := Vector2(-2056, 1764)
const TABLE_GLOW := Vector2(-2056, 1740)
## FROM IT, picture pixels: the dead man's table; the hero's mark, and the way there round the tables.
const DEAD := Vector2(-190, 0)
const MARK := Vector2(-68, 17)
const ROUND := Vector2(-62, -26)
## The lamp's height over the floor, where its chain takes it: over the dead man; over the empty table; its mouth under that.
const HIGH := 88.0
const HUNG := 76.0
const MOUTH := 13.0


static func low(c, b: Dictionary) -> void:
	c.m.mgr.sfx.play(str(b["name"]), float(b["db"]))
	if c.m.mgr.sfx.last_player != null:
		c.m.mgr.sfx.last_player.pitch_scale = float(b["pitch"])


static func is_on(m) -> bool:
	return PHYSICIAN_INTRO and load("res://scripts/boss_cine.gd").BOSS_INTROS and m.mgr != null and m.mgr.map != null and int(m.mgr.map.depth) == 14 \
		and preload("res://scripts/ink.gd").words_here(DIR + "/physician_bed.json")


## (his theatre is laid: by its look, with a dark of its own; or painted anew, house_anew.gd, which has both the table and the dark: `scene_dark`)
static func ready_in(look) -> bool:
	return look.anew.has_method("scene_dark") if look.anew != null else (look._dark != null and not look._s_node.is_empty())


## THE TABLE MADE READY, as he is set down on his floor (act2/physician.gd spawned): one to a floor.
static func make_ready(m) -> void:
	# (HIS NEW FIGHT, off, has the same table and lamp, his entrance or none: physician_fight.gd)
	if not is_on(m) and not (load("res://scripts/physician_fight.gd").on() and m.mgr != null and m.mgr.map != null and int(m.mgr.map.depth) == 14 and preload("res://scripts/ink.gd").words_here(DIR + "/physician_bed.json")):
		return
	# (the house painted anew has its own table, and his lamp hangs over it from the first: only his scene brings the other)
	if not is_on(m) and m.mgr.main != null and m.mgr.main.look != null and m.mgr.main.look.anew != null:
		return
	var b := Bed.new()
	b.m = m
	m.mgr.add_child.call_deferred(b)


## A figure of the scene's and its pictures' places.
static func figure(name: String) -> Array:
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	return [BakedFigure.new(DIR, name, data["info"], false, false), data["pics"]]


## A figure's picture on `s`, its point at the sprite's place, moved by `off`.
static func show_on(s: Sprite2D, art, i: int, off := Vector2.ZERO) -> void:
	var f: Array = art._frames[i]
	var p: Dictionary = art._parts[int(f[5])]
	var k := int(f[0])
	if art.sheets[k] == null:
		art.sheets[k] = art._own(load(art._paths[k]))
	Ink.wear(s, art.sheets[k])
	s.region_enabled = true
	s.region_rect = Rect2(f[1], f[2], f[3], f[4])
	s.offset = -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1)) + off


## A run of chain on `on`, dot by dot from `a` to `b`, darker the further from the lamp at `lit`.
static func links(on: Node2D, a: Vector2, b: Vector2, lit: Vector2) -> void:
	var n := int(a.distance_to(b) / 3.0)
	for i in n:
		var p := a.lerp(b, float(i) / n).floor()
		var l := clampf(1.0 - p.distance_to(lit) / 90.0, 0.25, 1.0)
		on.draw_rect(Rect2(p, Vector2(2, 2) if i % 2 == 0 else Vector2(1, 2)), Color(0.5 * l, 0.52 * l, 0.5 * l))


static func scene_of(m):
	return m.get_meta("physician_scene") if m.has_meta("physician_scene") and is_instance_valid(m.get_meta("physician_scene")) else null


## AT HIS WORK, from the moment his floor is laid (boss_cine.gd wait).
static func at_work(m) -> Dictionary:
	if not is_on(m) or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	# (HE PAINTED ANEW, off: the same scene by the new figure: physician_anew.gd)
	var f := figure(Anew.NEXT_FIGHT if Anew.PHYSICIAN_ANEW and Anew.Fight.PHYSICIAN_FIGHT else Anew.NEXT if Anew.PHYSICIAN_ANEW else "physician_next")
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.pics = f[1]
	sc.own_art = m.art
	sc.art = f[0]
	sc.at = TABLE * 2.0 + DEAD + Vector2(sc.pics["stands"][0], sc.pics["stands"][1])
	m.art = sc.art
	m.set_meta("physician_scene", sc)
	m.mgr.add_child(sc)
	return {"at": Iso.to_world(sc.at), "face": Vector2(-1, 1).normalized()}


## (round behind the tables, then down between them)
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	var via: Vector2 = Iso.to_world(TABLE * 2.0 + ROUND)
	if sc != null and not sc.rounded and c.hero.world.distance_to(via) > 0.35:
		return via
	if sc != null:
		sc.rounded = true
	return Iso.to_world(TABLE * 2.0 + MARK)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: on the two of them and the lamp; then as near, both tables in it, still.
static func cam(c, V: Vector2) -> Dictionary:
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var u := _e(Times.TAKE, Times.HOOK, c.t)
	# (HE PAINTED ANEW, off: he is a quarter taller: a little further off and higher, his hat in it)
	# (his new fight, off: the great needle on his back, its ring in the picture)
	if Anew.PHYSICIAN_ANEW and Anew.Fight.PHYSICIAN_FIGHT:
		return {"at": TABLE * 2.0 + Vector2(-108, -62).lerp(Vector2(-92, -67), u), "zoom": lerpf(3.0, 2.9, u) * k}
	if Anew.PHYSICIAN_ANEW:
		return {"at": TABLE * 2.0 + Vector2(-108, -48).lerp(Vector2(-92, -65), u), "zoom": lerpf(3.4, 2.95, u) * k}
	return {"at": TABLE * 2.0 + Vector2(-108, -43).lerp(Vector2(-92, -45), u), "zoom": lerpf(3.7, 3.25, u) * k}


## HIS LINE beside his hat, over the light: the slip's corner so far from his place on the floor, game pixels.
const LINE_AT := Vector2(11, -49)


static func his_line(c, b: Dictionary) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	var w: float = load("res://scripts/monster.gd").PF.width(LINE) + 10.0
	# (HE PAINTED ANEW: clear of his broad hat, over his beak and his cane)
	var at := LINE_AT + (Vector2(16, -8) if Anew.PHYSICIAN_ANEW else Vector2.ZERO)
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x + w / 2.0, "y": at.y + 7.0, "tail": false, "put": true}}


## A figure's picture lit by the lamp: `lamp`, where its mouth is from the figure's feet (picture pixels, y down) and how far before it (z).
## The side of it toward the lamp is light, the far side dark, worked out from its own outline; over the lamp's mouth its shade is in the way.
const LIT := """shader_type canvas_item;
render_mode unshaded;
uniform vec3 lamp;
uniform vec4 part;
uniform float power = 1.0;
uniform float base = 0.13;
uniform float over = 0.12;
uniform float edge = 0.3;
uniform float reach = 78.0;
// (1: as the place's own light has it)
uniform float plain = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float there(sampler2D tex, vec2 uv, vec2 px) {
	vec2 q = uv / px;
	return (q.x < part.x || q.y < part.y || q.x >= part.x + part.z || q.y >= part.y + part.w) ? 0.0 : step(0.5, texture(tex, uv).a);
}
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 p = floor(at) + 0.5;
	vec2 d = lamp.xy - p;
	float far = length(vec3(d, lamp.z));
	vec2 to = normalize(d + vec2(0.001));
	// (how much of the figure stands between here and the lamp's side of it)
	float in_way = 0.0;
	for (int i = 0; i < 4; i++) { in_way += there(TEXTURE, UV + to * (2.0 + 3.0 * float(i)) * TEXTURE_PIXEL_SIZE, TEXTURE_PIXEL_SIZE); }
	float flat_on = clamp(0.35 + lamp.z / 60.0, 0.15, 0.8);
	float side = mix(1.0 - in_way / 4.0, 1.0, flat_on);
	// (the shade's shadow: what is over the mouth, the higher the further from it)
	float under = smoothstep(-14.0, 6.0, p.y - lamp.y + abs(d.x) * 0.12);
	float l = side * mix(over, 1.0, under) * clamp(1.75 - far / reach, 0.0, 1.35) * power;
	l = floor(l * 7.0 + 0.5) / 7.0;
	float rim = (1.0 - there(TEXTURE, UV + to * 1.0 * TEXTURE_PIXEL_SIZE, TEXTURE_PIXEL_SIZE)) * clamp(1.9 - far / reach, 0.0, 1.0) * mix(max(over, 0.3), 1.0, under) * power;
	vec3 warm = vec3(1.02, 1.08, 0.84);
	COLOR = vec4(mix(c.rgb * (vec3(0.7, 0.95, 0.9) * base + warm * l) + vec3(0.62, 0.7, 0.42) * rim * edge, c.rgb, plain), c.a);
}"""

## The floor under the lamp: its pool, broken at its edge into dots, blades of it dark between; laid as the floor lies (twice as wide as deep).
const POOL := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float a = 1.0;
uniform float turn = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h(float n) { return fract(sin(n * 91.7) * 437.5); }
void fragment() {
	ivec2 q = ivec2(floor(at));
	vec2 p = (vec2(q) + 0.5) / vec2(150.0, 75.0);
	float r = length(p);
	float g = atan(p.y, p.x) / 6.28318 * 26.0 + turn;
	float blade = mix(h(mod(floor(g), 26.0)), h(mod(floor(g) + 1.0, 26.0)), smoothstep(0.6, 1.0, fract(g)));
	// (each blade of it as long as it is, thinning to its end in dots)
	float v = clamp(1.0 - r / (0.66 + 0.34 * blade), 0.0, 1.0);
	float bayer = (float((q.x & 1) * 2 + ((q.x ^ q.y) & 1)) + 0.5) / 4.0;
	v = floor(sqrt(v) * 5.0 + bayer) / 5.0;
	COLOR = vec4(vec3(0.8, 0.9, 0.55) * v * 0.24, a);
}"""

## In his theatre painted anew: the same pool in the light of his fight's own lamp, brighter board by board in hard steps, as the hall itself is lit there
## (house_anew.gd `dusked`); no dots.
const POOL_ANEW := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float a = 1.0;
uniform vec2 mid = vec2(0.0);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float g1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 w = floor(at) + 0.5;
	vec2 f = vec2(w.y / 16.0 + w.x / 32.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	float row = floor(f.y / 0.25);
	float q = length((w - mid) * vec2(1.0, 2.0)) / 150.0 + 0.17 * (g1(vec2(row + 1.0, floor(f.x / 0.85 + 5.0 * g1(vec2(row, 1.0))))) - 0.5);
	float v = clamp(floor((1.06 - q) * 5.4), 0.0, 5.0) / 5.0;
	COLOR = vec4(vec3(1.0, 0.84, 0.54) * v * 0.2, a);
}"""
## (his fight's lamp, act2/ph_hall.gd, as large as the old one was here)
const TIN := 0.3

## The lit air under its mouth, in dots that thin outward.
const HALO := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float a = 1.0;
uniform float mid = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 q = ivec2(floor(at - vec2(0.0, mid)));
	vec2 p = (vec2(q) + 0.5) / vec2(32.0, 22.0);
	// (a cone, from the width of the mouth out)
	float down = (p.y + 0.1) * 22.0;
	float wide = 8.0 + down * 1.15;
	float in_ = down < 0.0 ? 0.0 : clamp((wide - abs(p.x) * 32.0) / 5.0, 0.0, 1.0);
	float bayer = (float((q.x & 1) * 2 + ((q.x ^ q.y) & 1)) + 0.5) / 4.0;
	float v = floor(pow(clamp(1.0 - p.y, 0.0, 1.0), 1.5) * in_ * 5.0 + bayer) / 5.0;
	COLOR = vec4(vec3(0.95, 1.0, 0.68) * v * 0.5, a);
}"""

const SHADE := """shader_type canvas_item;
render_mode unshaded;
uniform float a = 0.8;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() { COLOR = vec4(0.012, 0.02, 0.02, step(0.5, texture(TEXTURE, UV).a) * a * clamp(1.2 + at.y / 90.0, 0.3, 1.0)); }"""


## THE EMPTY TABLE, made ready, and the lamp hung over it, in the place of the floor's own (one picture of the place's look, hidden for good).
class Bed extends Node:
	var m
	var look
	var _own = null
	var _glow = null
	var _glow_at := Vector2.ZERO
	## (his new fight hangs the lamp itself: act2/ph_hall.gd)
	var taken := false
	var _table: Sprite2D
	var _lamp: Sprite2D
	var _chain: Node2D

	func _process(_dt: float) -> void:
		var own = load("res://scripts/boss_cines/physician.gd")
		if _table == null:
			if not is_instance_valid(m) or m.mgr.main == null or m.mgr.main.look == null or not own.ready_in(m.mgr.main.look):
				return
			look = m.mgr.main.look
			if look.has_meta("physician_bed"):
				queue_free()
				return
			look.set_meta("physician_bed", self)
			_make(own)
		if not is_instance_valid(look) or not is_instance_valid(_own):
			queue_free()
			return
		# (seen as the floor's own would be: not under the fog. While the scene is there the lamp is the scene's)
		var seen: bool = not _own.get_meta("fog", false)
		var free: bool = seen and (not is_instance_valid(m) or own.scene_of(m) == null) and not taken
		if look.anew == null:
			_own.visible = false
		_table.visible = seen
		_lamp.visible = free
		_chain.visible = free
		if _glow != null and is_instance_valid(_glow):
			_glow.visible = free

	func _make(own) -> void:
		if look.anew != null:
			# (THE HOUSE PAINTED ANEW: its own table is marked, and put away)
			look.anew.hide_marked(true)
			_own = look.anew
			_things(own)
			return
		var items: Array = look.data["items"]
		for i in mini(items.size(), look._s_node.size()):
			if look._s_node[i] != null and not items[i].has("g") and Vector2(items[i]["x"], items[i]["y"]).distance_to(TABLE) < 0.8:
				_own = look._s_node[i]
		for g in look._glow_nodes:
			if g.position.distance_to(TABLE_GLOW * 2.0) < 2.0:
				_glow = g
				g.position.y -= HUNG - 65.0
		if _own == null:
			queue_free()
			return
		_own.set_meta("hid", true)
		_things(own)

	func _things(own) -> void:
		var f: Array = own.figure("physician_bed")
		_table = Sprite2D.new()
		_lamp = Sprite2D.new()
		_chain = Node2D.new()
		for s in [_table, _lamp, _chain]:
			s.position = TABLE * 2.0 + Vector2(0, 0.0 if s == _table else 0.01)
			look.stands.add_child(s)
		for s in [_table, _lamp]:
			s.centered = false
		own.show_on(_table, f[0], int(f[1]["empty"]))
		own.show_on(_lamp, f[0], int(f[1]["lamp"]), Vector2(0, -HUNG))
		_chain.draw.connect(func() -> void: own.links(_chain, Vector2(0, -HUNG), Vector2(0, -HUNG - 46.0), Vector2(0, -HUNG)))


## THE SCENE'S OWN THINGS, by its clock; and all of it given back at its end or cut short.
class Scene extends Node:
	const STEP := 1.0 / 120.0
	var m
	var look
	var at: Vector2
	var art
	var own_art
	var pics: Dictionary
	var rounded := false
	var _root: Node2D
	var _floor: Node2D
	var _pool: Sprite2D
	var _stand: Node2D
	var _figs := {}
	var _shades := {}
	var _chain: Node2D
	var _halo: Sprite2D
	var _boards: Node2D
	## (his theatre painted anew: his fight's own painted lamp, its light in the air; null: the old picture)
	var _tin: Node2D = null
	var _air: Node2D = null
	var _clock := 0.0
	var _tails: Array = []
	var _pool_was = null
	var _dark_k := 0.0
	var _ticked := -1
	## (the lamp: the floor point under its mouth, its height, how far it hangs out of the plumb, degrees; where the chain is caught, or INF;
	## where its wheel is on the rail up in the dark)
	var lamp := Vector2.ZERO
	var up := 88.0
	var tilt := 0.0
	var caught := Vector2.INF
	var wheel := 0.0
	var _swing := PackedFloat32Array()

	func _ready() -> void:
		# (after the stage, which turns the hero to him)
		process_priority = 50
		_swung()

	func _own():
		return load("res://scripts/boss_cines/physician.gd")

	func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not is_instance_valid(look):
			_end()
			return
		var hero = m.mgr.hero
		if hero == null or not is_instance_valid(hero):
			return
		if _root == null:
			if not _own().ready_in(look):
				return
			_make()
		var c = m.cine
		var t: float = -1.0 if c.waiting else float(c.t)
		if t >= OVER - 0.001:
			_end()
			return
		var d: float = hero.world.distance_to(m.world)
		if not c.waiting:
			# (his fight's pictures kept in hand for the moment it begins: monsters.gd _hold_near)
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
			if Anew.PHYSICIAN_ANEW:
				own_art.keep_ms = Anew.KEEP_MS
				own_art.want("idle", own_art.side_of(m.face.x, m.face.y)[0])
			if m.mgr.main.guide != null:
				m.mgr.main.guide.gesture = {}
		# (the theatre goes dark round them as he is come near; and has its own light again as his fight begins)
		var want: float = clampf((12.0 - d) / 4.0, 0.0, 1.0) if t < 0.0 else 1.0
		_dark_k = move_toward(_dark_k, want, dt * 2.0)
		if t > Times.STAND:
			_dark_k = 1.0 - _e(Times.STAND + 0.15, OVER, t)
		_root.visible = d < 24.0
		_ticks(t, d)
		_lamp_at(t)
		_dark(_dark_k)
		_draw_all(t, hero)

	## (the watch, a tick to each count, till he stops)
	func _ticks(t: float, d: float) -> void:
		if t >= Times.NODS * Times.NOD or d > 11.0:
			return
		var u: float = t if t >= 0.0 else float(m._anim_t)
		var i := int(u / Times.NOD)
		if i != _ticked:
			_ticked = i
			_own().low({"m": m}, {"name": "ward_tick", "db": -9.0 - maxf(0.0, d - 4.0) * 1.6, "pitch": 1.5})

	# --- the lamp ---

	func _tip(t: float) -> Vector2:
		var L: Array = pics["cane"]
		var f := clampf(t * float(pics["fps"]), 0.0, L.size() - 1.001)
		var i := int(f)
		return at + Vector2(L[i][0], L[i][1]).lerp(Vector2(L[i + 1][0], L[i + 1][1]), f - i)

	func _rail(t: float) -> float:
		var A := _tip(Times.HOOK).x
		if t < Times.GO:
			return A
		if t < Times.FREE:
			return lerpf(A, _tip(t).x + 10.0, _e(Times.GO, Times.FREE - 0.1, t))
		return lerpf(_tip(Times.FREE).x + 10.0, TABLE.x * 2.0, _e(Times.FREE - 0.25, Times.FREE + 0.7, t))

	## THE SWING, worked out once: the lamp hangs from its wheel on the rail, or from the cane's end while the cane has the chain, and comes after it.
	func _swung() -> void:
		var x := _tip(Times.HOOK).x
		var v := 0.0
		var t := 0.0
		while t <= OVER + 0.1:
			_swing.append(x)
			if t >= Times.HOOK and t < Times.GO:
				# (it leans after him, and no more: the wheel does not give)
				x = lerpf(x, _tip(Times.HOOK).x + 0.5 * (_tip(t).x - _tip(Times.HOOK).x), 0.12)
			elif t >= Times.GO:
				var from := _tip(t).x if t < Times.FREE else _rail(t)
				# (and flung on, off the end of the cane)
				if t >= Times.FREE and t - STEP < Times.FREE:
					v = maxf(v, 0.0) * 0.4 + 130.0
				v += ((from - x) * (85.0 if t < Times.FREE else 24.0) - v * (11.0 if t < Times.FREE else 1.25)) * STEP
				x += v * STEP
			t += STEP

	func _lamp_at(t: float) -> void:
		var u := maxf(t, 0.0)
		lamp = Vector2(_swing[mini(int(u / STEP), _swing.size() - 1)], TABLE.y * 2.0 + 2.0)
		wheel = _rail(u)
		up = lerpf(lerpf(HIGH, 68.0, _e(Times.GO, Times.MID, u)), HUNG, _e(Times.MID + 0.05, Times.MID + 0.6, u))
		caught = _tip(t) if t >= Times.HOOK and t < Times.FREE else Vector2.INF
		var hang := caught if caught != Vector2.INF else Vector2(wheel, lamp.y - up - 120.0)
		var out := hang - (lamp - Vector2(0, up))
		tilt = clampf(rad_to_deg(atan2(out.x, maxf(6.0, -out.y))), -34.0, 34.0) * (1.0 if t >= Times.HOOK else 0.0)

	func top() -> Vector2:
		return lamp - Vector2(0, up) + Vector2(sin(deg_to_rad(tilt)) * MOUTH, 0)

	func mouth() -> Vector2:
		return lamp - Vector2(0, up - MOUTH)

	# --- the place's own dark ---

	func _dark(k: float) -> void:
		if look.anew != null:
			look.anew.scene_dark(k, lamp)
			return
		var q: ShaderMaterial = look._dark.material
		if _pool_was == null:
			_pool_was = q.get_shader_parameter("pool")
		q.set_shader_parameter("dark_a", lerpf(0.8, 1.32, k))
		q.set_shader_parameter("pool", maxf(1.0, float(_pool_was) * (1.0 - k)))
		if look._glow_root != null:
			look._glow_root.modulate.a = 1.0 - 0.9 * k
		look.spot(lamp / 2.0, 74.0, 0.93)

	func _make() -> void:
		_root = Node2D.new()
		# (over the place's dark, under his line)
		_root.z_index = 51
		m.mgr.add_child(_root)
		_floor = Node2D.new()
		_root.add_child(_floor)
		_pool = Sprite2D.new()
		var anew: bool = look.anew != null and look.anew.has_method("fight_light")
		_pool.texture = _blank(300, 150) if not anew else _blank(340, 170)
		_pool.material = _mat(POOL if not anew else POOL_ANEW)
		_floor.add_child(_pool)
		_stand = Node2D.new()
		_stand.y_sort_enabled = true
		_root.add_child(_stand)
		var O: Vector2 = TABLE * 2.0
		for q in [["him", at], ["dead", O + DEAD], ["arms", O + DEAD + Vector2(0, 0.5)], ["hero", O + MARK], ["empty", O], ["lamp", O]]:
			var s := Sprite2D.new()
			s.centered = false
			s.position = q[1]
			if q[0] != "lamp":
				s.material = _mat(LIT)
			_stand.add_child(s)
			_figs[q[0]] = s
		var bed: Array = _own().figure("physician_bed")
		_own().show_on(_figs["empty"], bed[0], int(bed[1]["empty"]))
		_halo = Sprite2D.new()
		_halo.texture = _blank(64, 44)
		_halo.scale = Vector2(1.5, 1.5)
		_halo.material = _mat(HALO)
		_stand.add_child(_halo)
		if anew:
			_halo.visible = false
			_figs["lamp"].visible = false
			_air = Node2D.new()
			_air.draw.connect(_draw_air)
			_stand.add_child(_air)
			_tin = Node2D.new()
			_tin.draw.connect(func() -> void: _painted().tin(_tin, _hung(_tin), 1.0, _clock))
			_stand.add_child(_tin)
		for k in ["him", "hero"]:
			var s := Sprite2D.new()
			s.centered = false
			s.material = _mat(SHADE)
			_floor.add_child(s)
			_shades[k] = s
		_boards = Node2D.new()
		_boards.draw.connect(_shade)
		_floor.add_child(_boards)
		for front in [false, true]:
			var n := Node2D.new()
			n.draw.connect(func() -> void:
				var h = m.mgr.hero
				h.tails.draw_on(n, 0.0, -h._lift, front, 2.0, n.get_meta("mod", Color.WHITE)))
			n.show_behind_parent = not front
			_figs["hero"].add_child(n)
			_tails.append(n)
		_chain = Node2D.new()
		_chain.draw.connect(_links)
		_stand.add_child(_chain)

	func _painted():
		return load("res://scripts/act2/ph_hall.gd").Lamp

	## (from the painted lamp's own places to those of `on`: it hangs from the chain's end, as far out of the plumb as that)
	func _hung(on: Node2D) -> Callable:
		var v := Vector2(-sin(deg_to_rad(tilt)), cos(deg_to_rad(tilt)))
		var u := Vector2(v.y, -v.x)
		var o := top() - on.position + v * 34.0 * TIN
		return func(x: float, y: float) -> Vector2: return o + (u * x + v * y) * TIN

	func _draw_air() -> void:
		_painted().air(_air, _hung(_air), lamp - _air.position, 78.0, 14.0, 1.5 * _dark_k)

	func _blank(w: int, h: int) -> Texture2D:
		var t := PlaceholderTexture2D.new()
		t.size = Vector2(w, h)
		return t

	func _mat(code: String) -> ShaderMaterial:
		var sh := Shader.new()
		sh.code = code
		var q := ShaderMaterial.new()
		q.shader = sh
		return q

	## As another sprite is this frame.
	func _as(o: Sprite2D, s: Sprite2D) -> void:
		o.visible = s.visible and s.texture != null
		Ink.wear(o, s.texture)
		o.centered = s.centered
		o.offset = s.offset + s.position
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		o.flip_h = s.flip_h
		o.modulate.a = s.modulate.a * (s.get_parent() as CanvasItem).modulate.a

	func _light(k: String, say: Dictionary) -> void:
		var s: Sprite2D = _figs[k]
		var q: ShaderMaterial = s.material
		q.set_shader_parameter("lamp", Vector3(mouth().x - s.position.x, MOUTH - up, (lamp.y - s.position.y) * 2.0))
		var r := s.region_rect if s.region_enabled else Rect2(Vector2.ZERO, s.texture.get_size() if s.texture != null else Vector2.ONE)
		if s.texture is AtlasTexture:
			r = (s.texture as AtlasTexture).region
		q.set_shader_parameter("part", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
		q.set_shader_parameter("plain", 1.0 - _dark_k)
		for n in say:
			q.set_shader_parameter(n, say[n])

	func _nth(k: String, t: float) -> int:
		var L: Array = pics[k]
		return int(L[clampi(int(maxf(t, 0.0) * float(pics["fps"]) + 0.001), 0, L.size() - 1)])

	func _draw_all(t: float, hero) -> void:
		var own = _own()
		_figs["him"].position = m.position
		_as(_figs["him"], m._sprite)
		_figs["hero"].position = hero.position
		_as(_figs["hero"], hero._sprite)
		own.show_on(_figs["dead"], art, _nth("dead", t))
		# (gone in the dark before his fight's own light comes)
		_figs["dead"].modulate.a = 1.0 - _e(Times.STAND - 0.75, Times.STAND + 0.1, t)
		var L: Array = pics["arms"]
		_figs["arms"].visible = t * float(pics["fps"]) < L.size()
		if _figs["arms"].visible:
			# (before the scene: with his nods)
			own.show_on(_figs["arms"], art, _nth("arms", t if t >= 0.0 else fposmod(float(m._anim_t), 2.0 * Times.NOD)), at - _figs["arms"].position)
		_figs["lamp"].position = lamp
		if _tin != null:
			_clock = Time.get_ticks_msec() / 1000.0 if t < 0.0 else t
			_tin.position = lamp + Vector2(0, 0.4)
			_tin.queue_redraw()
			_air.position = lamp - Vector2(0, 1)
			_air.queue_redraw()
			_pool.material.set_shader_parameter("mid", lamp)
		own.show_on(_figs["lamp"], art, int(pics["lamp"][clampi(roundi(tilt / float(pics["tilt"])) + 7, 0, 14)]), top() - lamp)
		_figs["lamp"].modulate = Color.WHITE.lerp(Color(1.32, 1.3, 1.2), _dark_k)
		# (he is the one to be seen, black as he is: the light finds him from further off, and over its shade)
		var near := _e(Times.MID, Times.POINT, t)
		var him := {"reach": lerpf(125.0, 195.0, near), "over": lerpf(0.55, 0.8, near), "power": lerpf(1.5, 1.75, near), "base": 0.3, "edge": 0.36}
		if Anew.PHYSICIAN_ANEW:
			# (HE PAINTED ANEW, off: painted with a light of his own on him, bone and wax: he asks for less of the lamp's)
			him["power"] *= 0.66
			him["base"] = 0.36
			him["edge"] = 0.2
		_light("him", him)
		_light("arms", him)
		_light("dead", {"reach": 92.0, "power": 1.45})
		_light("empty", {})
		_light("hero", {"power": 0.95, "base": 0.22})
		var l := lerpf(1.0, clampf(1.6 - hero.position.distance_to(lamp) / 90.0, 0.12, 1.0), _dark_k)
		for n in _tails:
			n.set_meta("mod", Color(l, l, l * 0.95, 1.0))
			n.queue_redraw()
		_pool.position = lamp
		_pool.material.set_shader_parameter("turn", lamp.x / 60.0)
		_pool.material.set_shader_parameter("a", _dark_k)
		for k in _shades:
			_shadow(_shades[k], _figs[k])
			(_shades[k] as Sprite2D).material.set_shader_parameter("a", 0.8 * _dark_k)
		_boards.modulate.a = _dark_k
		_boards.queue_redraw()
		# (behind the shade, as low as its mouth)
		_halo.position = lamp - Vector2(0, 1)
		_halo.offset = Vector2(0, (1.0 - up + MOUTH) / 1.5)
		_halo.material.set_shader_parameter("a", _dark_k)
		_halo.material.set_shader_parameter("mid", _halo.offset.y)
		_chain.position = lamp + Vector2(0, 0.3)
		_chain.queue_redraw()

	# --- the shadows, away from the lamp ---

	func _shadow(o: Sprite2D, s: Sprite2D) -> void:
		o.visible = s.visible
		Ink.wear(o, s.texture)
		o.offset = s.offset
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		var v := (s.position - lamp) * Vector2(1, 2)
		var far := v.length()
		var u := v / maxf(far, 0.01)
		var k := clampf(far / maxf(20.0, up - MOUTH - 42.0), 0.1, 2.8)
		var side := Vector2(-u.y, u.x)
		if side.x < 0.0:
			side = -side
		# (never thinner than a body is)
		side = (side + Vector2(0.35, 0.0)).normalized()
		o.transform = Transform2D(Vector2(side.x, side.y * 0.5), -Vector2(u.x, u.y * 0.5) * k, s.position)

	## The tables': the board's four corners thrown out on the floor.
	func _shade() -> void:
		for k in ["dead", "empty"]:
			var c: Vector2 = _figs[k].position
			# (dark in its middle, half dark round it)
			for w: float in [1.12, 0.94]:
				var foot := PackedVector2Array()
				for q: Vector2 in [Vector2(-30, -12), Vector2(30, -12), Vector2(30, 12), Vector2(-30, 12)]:
					var p: Vector2 = c + Vector2((q.x - q.y) * 0.8, (q.x + q.y) * 0.4) * w
					foot.append(p)
					foot.append(p + (p - lamp) * (24.0 * w / maxf(20.0, up - MOUTH - 24.0)))
				# (its last point is its first again)
				var hull := Geometry2D.convex_hull(foot)
				if hull.size() > 3:
					hull.remove_at(hull.size() - 1)
					_boards.draw_colored_polygon(hull, Color(0.012, 0.02, 0.02, 0.5 * _figs[k].modulate.a))

	# --- the chain ---

	func _links() -> void:
		var own = _own()
		var o: Vector2 = _chain.position
		var a := top() - o
		var rail := Vector2(wheel, lamp.y - 260.0) - o
		if _tin != null:
			# (a real chain: from the rail to its collar; over the needle's ring while that has it)
			if caught != Vector2.INF:
				_painted().chain(_chain, caught - o, a, TIN)
				_painted().chain(_chain, rail, caught - o, TIN)
			else:
				_painted().chain(_chain, a.lerp(rail, 0.9), a, TIN)
			return
		if caught != Vector2.INF:
			own.links(_chain, a, caught - o, a)
			own.links(_chain, caught - o, rail, a)
		else:
			own.links(_chain, a, a.lerp(rail, 0.9), a)

	# --- all of it given back ---

	func _end() -> void:
		if is_instance_valid(look) and look.anew != null:
			look.anew.scene_dark(0.0, lamp)
		if is_instance_valid(look) and look._dark != null and _pool_was != null:
			look._dark.material.set_shader_parameter("dark_a", 0.8)
			look._dark.material.set_shader_parameter("pool", _pool_was)
			if look._glow_root != null:
				look._glow_root.modulate.a = 1.0
		if _root != null and is_instance_valid(_root):
			_root.queue_free()
		_root = null
		if is_instance_valid(m):
			if m.art == art:
				m.art = own_art
				m._list = ""
				m._set_list("idle", true)
				m._show()
			if m.has_meta("physician_scene"):
				m.remove_meta("physician_scene")
		set_process(false)
		queue_free()
