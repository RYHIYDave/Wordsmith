## THE PAIR'S ENTRANCE (floor 13, the Pulping Floor), for boss_cine.gd: YOU ARE DRAWN, AND SCRAPED OUT (its art: src/art/pair_scene.ts,
## pair_portraits.ts, baked by tools/bake_pair_entrance.ts). Behind PAIR_INTRO, off: `--pairintro=1`. One scene for the two of them
## (`pair`), in the file of the first, the Scraper.
##   Wet pulp lies over the stones, and on it, all but its end, a hero in one black line: the one who comes. The Quill is at the last of it (`wait`).
##   CLOSE ON THE NIB, scratching; it goes backwards, the camera out with it; the last stroke closes the line at the weapon's point. It lifts
##   its beak. One drop falls. Quiet: the drawing whole. The hero steps nearer and knows himself.
##   THE FLOOR GIVES under the crown of his head: two claws, broad side to us, over his outline and down through it: the eyes; the mouth; the
##   weapon. Before each rake the line comes up in one long black shaving, that springs off, lands and slowly uncoils.
##   THE CUT, wide: nothing left of him. The two turn to him together; the claws knock, and knock; both names; the fight.
##   THE PULP dries, cracks and blows away as it begins.
## IT TOUCHES NOBODY. Its pictures (one hero's line at a time) are read as the hero comes near, and let go of as the fight begins.
extends RefCounted

static var PAIR_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const T := preload("res://scripts/pair_entrance_times.gd")
const DIR := "res://assets/monsters/pair_entrance"
## (THE PAIR PAINTED ANEW, off: the same scene and times, the new figures; he is sewn on a sheet and cut out of it: src/art/pair_anew_scene.ts)
const Pair := preload("res://scripts/pair_anew.gd")
const DIR_ANEW := "res://assets/monsters/pair_entrance_anew"
const LINE := "Skrrrrrrrrtch."

## (the middle of the drawing, on the arena's paved floor, world units; from it: where the two stand at the end, and where the hero comes to,
## and steps nearer to)
const MID := Vector2(1945, 1876)
const STANDS := Vector2(-6, 10)
const HERON := Vector2(196, -40)
const COMES := Vector2(-252, 26)
const NEARER := Vector2(-210, -10)
## (the Mage's staff is long before her: she stops short, clear of its claw)
const NEARER_OF := {"mage": Vector2(-236, -6)}
const COMES_AT := 2.55
const STEPS := 3.55

const ENTRANCE := {
	"switch": "PAIR_INTRO",
	"pair": true,
	"wait": {"at": "work", "clip": "idle"},
	"walk": {"to": "mark", "until": 4.3},
	"cam": "cam",
	"long": T.LONG,
	## (it leaves him nearer them than their ground does: the first blow no sooner than without it, and never the two at once)
	"breath": 1.75,
	"breath_other": 1.6,
	"names": "The Quill and the Scraper",
	"no_ring": true,
	## (out of the picture by the cut to the nib, into it again as the camera draws out)
	"flips": 2,
	"zoom": 2.0,
	"beats": [
		{"t": T.DROP, "do": "own", "fn": "drop_heard"},
		{"t": T.HEAVE, "do": "sound", "name": "ledge_crumble", "db": 0.0},
		{"t": T.HEAVE, "do": "kick", "n": 3.0},
		{"t": T.HEAVE + 0.14, "do": "sound", "name": "slam", "db": 0.0},
		{"t": T.HEAVE + 0.16, "do": "kick", "n": 7.0},
		{"t": T.HEAVE + 0.58, "do": "sound", "name": "scraper_claw", "db": 1.0},
		{"t": T.HEAVE + T.RAKES[0][0], "do": "own", "fn": "rake", "n": 0},
		{"t": T.HEAVE + T.RAKES[0][1], "do": "kick", "n": 4.5},
		{"t": T.HEAVE + T.RAKES[1][0], "do": "own", "fn": "rake", "n": 1},
		{"t": T.HEAVE + T.RAKES[1][1], "do": "kick", "n": 5.0},
		{"t": T.HEAVE + T.RAKES[2][0], "do": "own", "fn": "rake", "n": 2},
		{"t": T.HEAVE + T.RAKES[2][0], "do": "own", "fn": "its_line", "secs": 0.75, "says": true},
		{"t": T.HEAVE + T.RAKES[2][1], "do": "kick", "n": 7.0},
		{"t": T.CUT, "do": "name", "secs": 2.9, "at": 0.8},
		{"t": T.KLAK[0], "do": "sound", "name": "scraper_claw", "db": 4.0},
		{"t": T.KLAK[0], "do": "kick", "n": 2.0},
		{"t": T.KLAK[1], "do": "sound", "name": "scraper_claw", "db": 5.0},
		{"t": T.KLAK[1], "do": "kick", "n": 2.6},
	],
}


static func its_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	# (over its head where it is drawn, under the bar: not by the place it will stand on)
	var at: Vector2 = (head_at(c) + Vector2(0, -28) - c.m.position) / 2.0
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x, "y": at.y + 5.0, "tail": false}}


## (boss_cine.gd `head_at`) The top of its head as it rakes.
static func head_at(c) -> Vector2:
	var sc = scene_of(c.m)
	return MID + (sc.hole if sc != null else Vector2.ZERO) + Vector2(0, -84)


static func _at_pitch(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


static func drop_heard(c, _b) -> void:
	_at_pitch(c, "atkInk", -5.0, 0.8)


## Its knives through the pulp; the last one the longest, with its own voice in it.
static func rake(c, b) -> void:
	var n := int(b["n"])
	_at_pitch(c, "colossus_tentacle_scrape", -1.0, [1.5, 1.35, 1.1][n])
	c.m.mgr.sfx.play("scraper_claw" if n < 2 or Pair.PAIR_ANEW else "scraper_roar", 2.0)


static func scene_of(m):
	return m.get_meta("pair_scene") if m.has_meta("pair_scene") and is_instance_valid(m.get_meta("pair_scene")) else null


static func world_at(p: Vector2) -> Vector2:
	return Iso.to_world(MID + p)


static func mark(c) -> Vector2:
	return c.hero.world if c.t < COMES_AT else world_at(COMES if c.t < STEPS else NEARER_OF.get(c.hero.cls, NEARER))


## (doors.gd, as the floor is laid) The Scraper under the floor, not to be seen; the Quill at the last of its line.
static func work(m) -> Dictionary:
	if not PAIR_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var other = m.mgr.main._doors._partner(m)
	if other == null or int(m.mgr.map.depth) != 13:
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.q = other
	sc.look = m.mgr.main.look
	other.world = world_at(HERON)
	other._place()
	m.set_meta("pair_scene", sc)
	m.mgr.add_child(sc)
	return {"at": world_at(STANDS), "face": world_at(NEARER) - world_at(STANDS)}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`): on the nib; out with it to the whole drawing and him; in on the face, he beside it, and held there till it is
## gone; the cut.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	if sc == null or not sc.ready_up:
		return {"at": MID, "zoom": 1.9 * k}
	if t >= T.CUT:
		return {"at": MID + Vector2(-4, -50), "zoom": lerpf(1.96, 2.04, _e(T.CUT, T.LONG, t)) * k}
	# (with it as it goes, back enough to have the whole of it as it lifts its beak; then out as it steps back)
	var b := _e(0.9, 2.2, t)
	var at: Vector2 = MID + sc.nib_at(sc.progress(t)) + Vector2(20, -30).lerp(Vector2(34, -54), b)
	var z := lerpf(lerpf(3.9, 3.6, _e(0.0, 0.9, t)), 2.35, b)
	b = _e(2.8, 3.55, t)
	at = at.lerp(MID + Vector2(-4, -38), b)
	z = lerpf(z, 1.78, b)
	b = _e(3.9, 4.4, t)
	at = at.lerp(MID + sc.hole + Vector2(-4, 3), b)
	z = lerpf(z, 2.12, b)
	# (up a little with its claws as they come out)
	at.y -= 12.0 * _e(T.HEAVE - 0.1, T.HEAVE + 0.2, t) * (1.0 - _e(T.HEAVE + 0.62, T.HEAVE + 0.95, t))
	# (back a little for the third, the widest)
	b = _e(T.HEAVE + T.RAKES[1][1] + 0.05, T.HEAVE + T.RAKES[2][0], t)
	at.y -= 13.0 * b
	z = lerpf(z, 2.05, b)
	# (a little in with each rake)
	for r in T.RAKES:
		z += 0.05 * _e(T.HEAVE + r[1] - 0.08, T.HEAVE + r[1], t) * (1.0 - _e(T.HEAVE + r[1], T.HEAVE + r[1] + 0.3, t))
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node:
	## (what is on the floor; `d`, how far it has dried and gone: paler, cracked, then away flake by flake, from the hero's side over)
	const FLOOR := """shader_type canvas_item;
render_mode unshaded;
uniform float d = 0.0;
varying vec2 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { w = VERTEX; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (d > 0.0) {
		vec2 p = floor(w) * vec2(1.0, 2.0) / 17.0;
		vec2 cell = floor(p);
		float a = 9.0;
		float b = 9.0;
		vec2 own = cell;
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec2 q = cell + vec2(float(i), float(j));
			float r = length(q + vec2(h(q), h(q + 7.3)) - p);
			if (r < a) { b = a; a = r; own = q; } else if (r < b) { b = r; }
		}
		c.rgb = mix(c.rgb, vec3(0.80, 0.77, 0.69), 0.4 * min(1.0, d * 3.0));
		if (b - a < 0.16 * min(1.0, d * 4.0)) c.rgb *= 0.35;
		if (h(own + 3.1) * 0.5 + (w.x / 560.0 + 0.5) * 0.42 < (d - 0.22) * 1.3) c.a = 0.0;
	}
	COLOR = vec4(c.rgb, c.a) * COLOR.a;
}"""
	## (THE BLEACHED SHEET, painted anew: it is torn into strips along its weave, from the hero's side over, a thread or two holding on; and each strip
	## rolls up on itself and is gone)
	const RIPS := """shader_type canvas_item;
render_mode unshaded;
uniform float d = 0.0;
varying vec2 w;
float h(float p) { return fract(sin(p * 12.9898) * 43758.5453); }
void vertex() { w = VERTEX; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (d > 0.0) {
		vec2 p = floor(w);
		float s = (p.y - p.x * 0.10 + 5.0 * sin(p.x / 41.0) + 2.0 * floor(2.0 * h(floor(p.x / 3.0)))) / 38.0;
		float id = floor(s);
		float side = fract(s);
		float edge = min(side, 1.0 - side) * 38.0;
		float line = side < 0.5 ? id : id + 1.0;
		float tip = -330.0 + 760.0 * smoothstep(0.0, 1.0, (d - 0.12 * h(line + 2.0)) / 0.42);
		float gap = clamp((tip - p.x) / 46.0, 0.0, 5.0);
		if (tip > p.x) {
			bool holds = h(floor(p.x / 2.0) + line * 17.0) > 0.9 && gap < 3.6;
			if (edge < gap && !holds) c.a = 0.0;
			else if (edge < gap + 1.5) c.rgb *= 1.12;
			else if (edge < gap + 4.0) c.rgb *= vec3(0.84, 0.80, 0.88);
		}
		float roll = -330.0 + 720.0 * pow(clamp((d - 0.34 - 0.16 * h(id + 5.0)) / 0.56, 0.0, 1.0), 1.6);
		float thick = 7.0 + 9.0 * clamp((roll + 330.0) / 600.0, 0.0, 1.0);
		if (p.x < roll) c.a = 0.0;
		else if (p.x < roll + thick) {
			float k = (p.x - roll) / thick;
			vec3 cloth = k < 0.2 ? vec3(0.56, 0.53, 0.66) : k < 0.62 ? vec3(0.97, 0.94, 0.86) : k < 0.84 ? vec3(0.78, 0.75, 0.78) : vec3(0.45, 0.41, 0.58);
			c.rgb = cloth;
		} else if (roll > -329.0 && p.x < roll + thick + 5.0) c.rgb *= vec3(0.72, 0.68, 0.82);
	}
	COLOR = vec4(c.rgb, c.a) * COLOR.a;
}"""
	## (the line: laid as far as `wrote`; torn away where a rake has been by `now` (`when`, from the hole), and where the last picture has it raked)
	const INK := """shader_type canvas_item;
render_mode unshaded;
uniform float wrote = 0.0;
uniform float now = -1.0;
uniform vec2 hole;
uniform sampler2D when : filter_nearest;
uniform sampler2D left : filter_nearest;
uniform bool gone = false;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float a = c.a;
	if (c.r > wrote) a = 0.0;
	vec2 g = floor(UV * vec2(560.0, 340.0)) - vec2(280.0, 170.0) - hole + vec2(190.0, 30.0);
	if (now >= 0.0 && g.x >= 0.0 && g.y >= 0.0 && g.x < 380.0 && g.y < 170.0) {
		vec4 q = texture(when, (g + 0.5) / vec2(380.0, 170.0));
		if (q.a > 0.5 && q.r * 3.0 <= now) a = 0.0;
	}
	if (gone && texture(left, UV).a > 0.5) a = 0.0;
	int s = int(c.g * 255.0 / 80.0 + 0.5);
	vec3 k = s == 0 ? vec3(0.063, 0.055, 0.082) : s == 1 ? vec3(0.114, 0.102, 0.145) : s == 2 ? vec3(0.271, 0.259, 0.345) : vec3(0.663, 0.682, 0.749);
	// (fresh off the nib, still running: the sky in it)
	if (c.r > 0.0 && wrote < 1.0 && wrote - c.r < 0.05 && s < 2) k = vec3(0.2, 0.19, 0.27);
	COLOR = vec4(k, a);
}"""
	const GOUGE := """shader_type canvas_item;
render_mode unshaded;
uniform float now = -1.0;
uniform sampler2D when : filter_nearest;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec4 q = texture(when, UV);
	COLOR = vec4(c.rgb, now >= 0.0 && q.r * 3.0 <= now ? c.a : 0.0);
}"""
	const PULP := [Color("cbc6b6"), Color("b0ab9d"), Color("969186"), Color("77736a")]
	const LINEN := [Color("f8f0dc"), Color("e0d8c6"), Color("c2bab6"), Color("9a93a4")]
	## (where each shaving comes down, from the hole)
	const LANDS := [Vector2(-62, 122), Vector2(112, 116), Vector2(22, 146)]
	const FLIES := 0.62
	const GONE_FROM := T.LONG - 0.3
	const GONE_FOR := 0.85

	var m
	var q
	var look
	var ready_up := false
	var hole := Vector2.ZERO
	var J: Dictionary = {}
	var sheets: Array = []
	var nib: Array = []
	var _s := {}
	var _mats: Array = []
	var _ink: ShaderMaterial
	var _gouge: ShaderMaterial
	var _curls: Array = []
	var _bits: Array = []
	var _draw: Node2D
	var _flakes: Node2D
	var _t := -1.0
	var _k := 0
	var _dry := -1.0
	var _given := false
	var _began := false
	var _wide := false

	func _ready() -> void:
		# (after they have set their own pictures for the frame)
		process_priority = 50

	func _tex(name: String) -> Texture2D:
		return load("%s%s.png" % [DIR_ANEW if Pair.PAIR_ANEW else DIR, name])

	## (read as the hero comes near: one hero's line, and what the scene shows)
	func _load() -> void:
		ready_up = true
		J = JSON.parse_string(preload("res://scripts/ink.gd").words((DIR_ANEW if Pair.PAIR_ANEW else DIR) + ".json"))
		for f in J["sheets"]:
			# (packed as the game is built: places in a list, ink.gd)
			sheets.append(load(preload("res://scripts/ink.gd").path("res://assets/monsters/" + str(f))))
		var cls: String = m.mgr.hero.cls
		if not J["heroes"].has(cls):
			cls = "warrior"
		var H: Dictionary = J["heroes"][cls]
		hole = Vector2(H["hole"][0], H["hole"][1])
		nib = H["nib"]
		var when := _tex("_when")
		var left := _tex("_left_" + cls)
		_floor("sheet", _tex("_sheet"), Vector2(280, 170), Vector2.ZERO, _dries())
		_gouge = _mat(GOUGE)
		_gouge.set_shader_parameter("when", when)
		_floor("gouge", _tex("_gouge"), Vector2(190, 30), hole, _gouge)
		_floor("left", left, Vector2(280, 170), Vector2.ZERO, _dries()).visible = false
		_ink = _mat(INK)
		_ink.set_shader_parameter("when", when)
		_ink.set_shader_parameter("left", left)
		_ink.set_shader_parameter("hole", hole)
		_floor("ink", _tex("_ink_" + cls), Vector2(280, 170), Vector2.ZERO, _ink)
		_draw = Node2D.new()
		_draw.position = MID
		_draw.draw.connect(_draw_wet)
		look.flat_layer.add_child(_draw)
		var hs := _pic("hole", look.flat_layer)
		hs.visible = false
		_show(hs, "hole", 0, hole)
		hs.visible = false
		_pic("heron", look.stands)
		_pic("body", look.stands)
		_pic("arms", look.stands)
		_pic("wide", look.stands)

	func _mat(code: String) -> ShaderMaterial:
		var sh := Shader.new()
		sh.code = code
		var r := ShaderMaterial.new()
		r.shader = sh
		return r

	func _dries() -> ShaderMaterial:
		var r := _mat(RIPS if Pair.PAIR_ANEW else FLOOR)
		_mats.append(r)
		return r

	func _floor(name: String, tex: Texture2D, mid: Vector2, at: Vector2, mat: ShaderMaterial) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = tex
		s.offset = -mid
		s.position = MID + at
		s.material = mat
		look.flat_layer.add_child(s)
		_s[name] = s
		return s

	func _pic(name: String, layer: Node) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.visible = false
		layer.add_child(s)
		_s[name] = s
		return s

	## One of the baked pictures, its floor point at `at` (from the drawing's middle), sorted among what stands as if `front` nearer.
	func _show(s: Sprite2D, list: String, i: int, at: Vector2, front := 0.0) -> void:
		var f: Array = J["frames"][int(J["lists"][list]["f"][i])]
		preload("res://scripts/ink.gd").wear(s, sheets[int(f[0])])
		s.region_rect = Rect2(f[1], f[2], f[3], f[4])
		s.position = MID + at.round() + Vector2(0, front)
		s.offset = Vector2(f[5], float(f[6]) - front)
		s.visible = true

	## (which of a list's pictures is up at `t`)
	func _which(list: String, t: float) -> int:
		var ts: Array = J["lists"][list]["t"]
		var i := 0
		while i + 1 < ts.size() and float(ts[i + 1]) <= t + 0.001:
			i += 1
		return i

	## How far the last of the line is written (0 to 1) at `t`: a hand's own pace, quick down a stroke and slow at its turns.
	func progress(t: float) -> float:
		var u := clampf(t / T.WROTE, 0.0, 1.0)
		return clampf(u - 0.02 * sin(u * TAU * 3.0), 0.0, 1.0)

	func nib_at(u: float) -> Vector2:
		var i := 0
		while i + 2 < nib.size() and float(nib[i + 1][0]) <= u:
			i += 1
		var a: Array = nib[i]
		var b: Array = nib[i + 1]
		var k := clampf((u - float(a[0])) / maxf(0.0001, float(b[0]) - float(a[0])), 0.0, 1.0)
		return Vector2(a[1], a[2]).lerp(Vector2(b[1], b[2]), k)

	func _process(dt: float) -> void:
		if _given:
			_dry_step(dt)
			return
		if not is_instance_valid(m) or m.dead or not is_instance_valid(q) or q.dead:
			_give_back()
			_clear()
			return
		var c = m.cine
		var hero = m.mgr.hero
		if not ready_up:
			if c != null and (not c.waiting or hero.world.distance_to(m.world) < 26.0):
				_load()
			_hide_them()
			return
		if c == null or c.t >= T.LONG - 0.001:
			# (over: at its end, or cut short)
			var ended := _t >= T.LONG - 0.2
			_give_back()
			if ended:
				_only_floor()
			else:
				_clear()
			return
		if c.waiting:
			# (the scene begins at once as he comes: no round of it to wait out)
			m._anim_t = maxf(0.0, m.art.length("idle") - 0.1)
			_hide_them()
			_write(0.0, 0.0)
			return
		if not _began:
			_begin(c, hero)
		_t = c.t
		var t := _t
		# (the camera stands where the stage sent it a frame ago: so the wide picture is a frame after its cut, or it would be seen once from here)
		if t >= T.CUT and not _wide:
			_wide = true
			t = T.CUT - 0.001
		if t < T.STOOD:
			_hide_them()
		else:
			_stand_up()
		if t >= COMES_AT and t < 4.3:
			hero.scene_pace = minf(hero.scene_pace, 0.62 if t < STEPS else 0.42)
		_heron(t)
		_scraper(t)
		_shavings(t)
		_draw.queue_redraw()
		if t >= GONE_FROM:
			_dry_step(dt)

	## THE FIRST PICTURE IS A CUT, from him to the nib: the framing in at once; and he, out of it, set down a few steps short of where he comes
	## in, whichever way he came, so that he is seen to walk up to it.
	func _begin(c, hero) -> void:
		_began = true
		c._k = 1.0
		var from: Vector2 = Iso.to_world(MID + COMES + Vector2(-124, 14))
		if m.mgr.clear(from.x, from.y, 0.35):
			hero.world = from
		# (he is drawn, and the camera placed, before the stage runs: so where it looks is told him now, or the cut's first frame is of him)
		var V: Vector2 = get_viewport().get_visible_rect().size
		hero.lean = Vector2(c.own.cam(c, V)["at"]) - Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, -24)

	func _hide_them() -> void:
		for b in [m, q]:
			b._sprite.visible = false
			# (turned to where he will be, so that each stands so when its own picture is back)
			b.face = (Iso.to_world(MID + NEARER) - b.world).normalized()

	func _stand_up() -> void:
		_s["heron"].visible = false
		_s["wide"].visible = false
		for b in [m, q]:
			b._sprite.visible = true

	# --- the Quill ---

	func _write(t: float, u: float) -> void:
		var at := nib_at(u)
		# (its stride by how far it has gone, not by the clock: no foot slides)
		var gone := absf(at.x - nib_at(0.0).x) + absf(at.y - nib_at(0.0).y)
		var i := int(gone / 75.0 * 12.0) % 12 if t > 0.0 else 0
		_heron_nib("writes", i, at)
		_ink.set_shader_parameter("wrote", u)

	func _heron_nib(list: String, i: int, at: Vector2) -> void:
		var n: Array = J["lists"][list]["nib"][i]
		_show(_s["heron"], list, i, at - Vector2(n[0], n[1]))

	func _heron(t: float) -> void:
		var s: Sprite2D = _s["heron"]
		if t < T.WROTE:
			_write(t, progress(t))
			if _k < 4 and t >= [0.03, 0.6, 1.2, 1.75][_k]:
				var sfx = m.mgr.sfx
				if Pair.PAIR_ANEW:
					Pair.needle(sfx, [-1.0, -3.0, -4.0, -3.0][_k], [0.8, 0.95, 0.85, 1.05][_k])
				else:
					sfx.play("quill_nib", [-1.0, -3.0, -4.0, -3.0][_k])
				if not Pair.PAIR_ANEW and sfx.last_player != null:
					sfx.last_player.pitch_scale = [0.8, 0.95, 0.85, 1.05][_k]
				_k += 1
			return
		_ink.set_shader_parameter("wrote", 1.0)
		var end := nib_at(1.0)
		var n: Array = J["lists"]["writes"]["nib"][0]
		var feet := end - Vector2(n[0], n[1])
		if t < T.DROP:
			_show(s, "lifts", clampi(int((t - T.WROTE) / (T.LIFTED - T.WROTE) * 8.0), 0, 8), feet)
			return
		var g := (t - T.DROP) / (T.BACK - T.DROP)
		if g < 1.0:
			var at := feet.lerp(HERON, g)
			_show(s, "backs", int(g * feet.distance_to(HERON) / 75.0 * 12.0) % 12, at)
		elif t < T.TURN:
			_show(s, "turns", 0, HERON)
		elif t < T.SETTLE:
			_show(s, "turns", clampi(int((t - T.TURN) / (T.TURNED - T.TURN) * 12.0), 0, 12), HERON)
		elif t < T.STOOD:
			_show(s, "settles", clampi(int((t - T.SETTLE) / (T.STOOD - T.SETTLE) * 8.0), 0, 8), HERON)

	# --- the Scraper ---

	func _scraper(t: float) -> void:
		var u := t - T.HEAVE
		var under := u >= 0.0 and t < T.CUT
		_s["body"].visible = under
		_s["arms"].visible = under
		if under:
			_show(_s["body"], "body", _which("body", u), hole)
			_show(_s["arms"], "arms", _which("arms", u), hole, 150.0)
			_ink.set_shader_parameter("now", u)
			_gouge.set_shader_parameter("now", u)
			if u >= 0.1 and not has_meta("burst"):
				set_meta("burst", true)
				_spray(hole, 34, 3.2, 120.0)
				m.mgr.fx.smoke(Iso.to_world(MID + hole).x, Iso.to_world(MID + hole).y, 0.7, 8)
		if t >= T.CUT:
			if not has_meta("cut"):
				set_meta("cut", true)
				_s["gouge"].visible = false
				_s["left"].visible = true
				_s["hole"].visible = true
				_s["hole"].material = _dries()
				preload("res://scripts/ink.gd").dress(_s["hole"], _s["hole"].texture)
				_ink.set_shader_parameter("gone", true)
			if t < T.STOOD:
				_show(_s["wide"], "wide", _which("wide", t - T.CUT), STANDS)

	func _spray(at: Vector2, n: int, speed: float, up: float) -> void:
		var w: Vector2 = Iso.to_world(MID + at)
		m.mgr.fx.spray(w.x, w.y, n, PackedColorArray(LINEN if Pair.PAIR_ANEW else PULP), speed, up, 2.0)

	# --- the shavings ---

	func _shavings(t: float) -> void:
		for n in 3:
			var from: float = T.HEAVE + float(T.RAKES[n][0])
			var to: float = T.HEAVE + float(T.RAKES[n][1])
			if t < from:
				return
			if _curls.size() <= n:
				var name := "curl%d" % n
				_pic(name, look.stands)
				_curls.append({"s": _s[name], "way": "R" if n == 1 else "L"})
			var e: Dictionary = _curls[n]
			var s: Sprite2D = e["s"]
			var track: Array = J["tracks"][n]
			if t < to:
				# (before the claw, as long as the way it has gone)
				var k := (t - from) / (to - from)
				var f := k * (track.size() - 1)
				var a: Array = track[int(f)]
				var b: Array = track[mini(int(f) + 1, track.size() - 1)]
				_show(s, "rolled" + str(e["way"]), int(k * 9.0), hole + Vector2(a[0], a[1]).lerp(Vector2(b[0], b[1]), f - int(f)), 60.0)
				continue
			var last: Array = track.back()
			var p0 := hole + Vector2(last[0], last[1])
			var p1: Vector2 = hole + LANDS[n]
			if not e.has("off"):
				e["off"] = true
				_spray(p0, 14, 2.6, 80.0)
				for i in 5:
					var name2 := "scrap%d_%d" % [n, i]
					_pic(name2, look.stands)
					var a2 := TAU * (i + 0.3 * n) / 5.0
					_bits.append({"s": _s[name2], "i": i % 4, "from": p0, "t0": t, "v": Vector2(cos(a2) * 90.0, sin(a2) * 40.0 + 26.0), "up": 120.0 + 22.0 * ((i * 7 + n) % 5)})
			var g := (t - to) / FLIES
			if g < 1.0:
				var at := p0.lerp(p1, g)
				_show(s, "flung", int(g * 14.0) % 12, at + Vector2(0, -92.0 * 4.0 * g * (1.0 - g) * 0.62 - 6.0), 60.0)
			else:
				if not e.has("down"):
					e["down"] = true
					m.mgr.sfx.play("owl_ruffle" if Pair.PAIR_ANEW else "page_turn", -9.0)
				var lies: String = "lain" + str(e["way"])
				if t >= T.CUT:
					# (in the wide picture: one fallen on its side, half undone; the others the smaller for it)
					lies = ["flat", "small", "small"][n]
				_show(s, lies, clampi(int(8.0 * (1.0 - exp(-(t - to - FLIES) * 1.3)) * 1.1), 0, 8), p1)
		for b in _bits:
			var u: float = t - float(b["t0"])
			var z: float = maxf(0.0, float(b["up"]) * u - 230.0 * u * u)
			var land: float = float(b["up"]) / 230.0
			_show(b["s"], "scrap", int(b["i"]), Vector2(b["from"]) + Vector2(b["v"]) * minf(u, land) - Vector2(0, z))
			b["s"].rotation = 0.0

	# --- the wet at the nib; the drop ---

	func _draw_wet() -> void:
		var ink := Color("100e15")
		if _t < 0.0 or _draw == null:
			return
		if _t < T.WROTE:
			# (the ink welling up round the nib, and running a little)
			var at := nib_at(progress(_t)).round()
			var r := 2.4 + 0.8 * sin(_t * 9.0)
			_blob(at, r + 1.0, ink)
			_draw.draw_rect(Rect2(at + Vector2(-2, -2), Vector2(2, 1)), Color("a9aebf"))
		elif _t >= T.LIFTED - 0.1:
			var end := nib_at(1.0)
			var L: Array = J["lists"]["lifts"]["nib"][8]
			var W: Array = J["lists"]["writes"]["nib"][0]
			var tip := end - Vector2(W[0], W[1]) + Vector2(L[0], L[1])
			# (straight down from its beak's point onto the floor under it)
			var under := tip + Vector2(0, 58)
			if _t < T.DROP:
				var u := clampf((_t - T.LIFTED + 0.1) / (T.DROP - T.LIFTED + 0.1), 0.0, 1.0)
				var p := tip.lerp(under, u * u).round()
				_draw.draw_rect(Rect2(p + Vector2(-1, -2), Vector2(3, 5)), ink)
				_draw.draw_rect(Rect2(p + Vector2(-1, -1), Vector2(1, 2)), Color("a9aebf"))
			elif _t < T.CUT:
				var v := _t - T.DROP
				_blob(under, minf(5.0, 2.0 + v * 26.0), ink)
				for i in 6:
					var a := TAU * i / 6.0 + 0.4
					var far := minf(1.0, v * 6.0)
					_blob(under + Vector2(cos(a) * 11.0, sin(a) * 5.5) * far, 1.3, ink)
				if v < 0.12:
					for i in 5:
						var a := PI + PI * (i + 0.5) / 5.0
						_draw.draw_rect(Rect2((under + Vector2(cos(a), sin(a)) * v * 110.0).round(), Vector2(2, 2)), ink)

	func _blob(at: Vector2, r: float, col: Color) -> void:
		var n := ceili(r)
		for y in range(-n, n + 1):
			var wide := r * r - (y * 1.8) * (y * 1.8)
			if wide > 0.0:
				var x := roundf(sqrt(wide))
				_draw.draw_rect(Rect2(at.round() + Vector2(-x, y), Vector2(2.0 * x + 1.0, 1.0)), col)

	# --- the end ---

	func _give_back() -> void:
		if _given:
			return
		_given = true
		for b in [m, q]:
			if is_instance_valid(b):
				b._sprite.visible = true
				b._show()
		if is_instance_valid(m) and m.has_meta("pair_scene"):
			m.remove_meta("pair_scene")

	## All of it let go of but what is drying on the floor.
	func _only_floor() -> void:
		for name in _s.keys():
			if not name in ["sheet", "left", "hole"]:
				_s[name].queue_free()
				_s.erase(name)
		_draw.queue_free()
		_draw = null
		_curls = []
		_bits = []

	## THE PULP DRIES, CRACKS AND BLOWS AWAY, flake by flake, from his side over.
	func _dry_step(dt: float) -> void:
		if not is_inside_tree() or _s.is_empty():
			queue_free()
			return
		if _dry < 0.0:
			_dry = 0.0
			m.mgr.sfx.play("gust", -7.0)
			_flakes = Node2D.new()
			_flakes.position = MID
			_flakes.z_index = 2
			_flakes.draw.connect(_draw_flakes)
			look.stands.add_child(_flakes)
		_dry += dt / GONE_FOR
		for q2 in _mats:
			q2.set_shader_parameter("d", _dry)
		var a := 1.0 - clampf((_dry - 0.15) / 0.35, 0.0, 1.0)
		for name in _s:
			if name == "ink" or name.begins_with("curl") or name.begins_with("scrap"):
				_s[name].modulate.a = a
		if _s.has("ink"):
			_s["ink"].visible = _dry < 0.2
		_flakes.queue_redraw()
		if _dry >= 1.05 and _given:
			_clear()

	## (a few rags torn off, long and soft, waving as the wind has them)
	func _draw_rags() -> void:
		for i in 9:
			var u := (_dry - 0.3 - 0.05 * i) * GONE_FOR
			if u < 0.0 or u > 0.46:
				continue
			var p := Vector2(-150.0 + 260.0 * fposmod(i * 0.618, 1.0), -90.0 + 170.0 * fposmod(i * 0.414, 1.0)) + Vector2(240.0 * u + 520.0 * u * u, -60.0 * u - 150.0 * u * u)
			var up := PackedVector2Array()
			var low := PackedVector2Array()
			var long := 26.0 + 16.0 * fposmod(i * 0.53, 1.0)
			for j in 9:
				var k := j / 8.0
				var q2 := p + Vector2(-long * k, 5.0 * sin(k * 5.0 - u * 24.0 + i) * (0.3 + k))
				var wide := 4.5 * (1.0 - 0.55 * k) * (0.55 + 0.45 * absf(cos(u * 13.0 + k * 2.0 + i)))
				up.append((q2 - Vector2(0.0, wide)).round())
				low.append((q2 + Vector2(0.0, wide)).round())
			for j in 8:
				var col: Color = LINEN[[0, 1, 2, 1][(j + i + int(u * 20.0)) % 4]]
				col.a = 1.0 - clampf((u - 0.34) / 0.12, 0.0, 1.0)
				_flakes.draw_rect(Rect2(Vector2(minf(up[j].x, up[j + 1].x), up[j].y), Vector2(absf(up[j].x - up[j + 1].x) + 1.0, maxf(1.0, low[j].y - up[j].y))), col)

	func _draw_flakes() -> void:
		if _flakes == null:
			return
		if Pair.PAIR_ANEW:
			_draw_rags()
			return
		for i in 90:
			var x := fposmod(i * 0.61803, 1.0)
			var y := fposmod(i * 0.41421, 1.0)
			var from: float = 0.22 + x * 0.36 + 0.08 * fposmod(i * 0.3, 1.0)
			var u := (_dry - from) * GONE_FOR
			if u < 0.0 or u > 0.42:
				continue
			var r := sqrt(y)
			var a := x * PI
			var p := Vector2(-cos(a) * 215.0, sin(a) * 128.0 * r * (1.0 if i % 2 else -1.0))
			p += Vector2(260.0 * u + 420.0 * u * u, -70.0 * u - 90.0 * u * fposmod(i * 0.77, 1.0) + 14.0 * sin(u * 16.0 + i))
			var big := 3.0 + 4.0 * fposmod(i * 0.53, 1.0)
			var flat := absf(cos(u * 18.0 + i)) * big * 0.7 + 1.0
			var col: Color = (LINEN if Pair.PAIR_ANEW else PULP)[i % 3]
			col.a = 1.0 - clampf((u - 0.28) / 0.14, 0.0, 1.0)
			_flakes.draw_rect(Rect2(p.round(), Vector2(big, flat).round()), col)

	func _clear() -> void:
		for name in _s:
			if is_instance_valid(_s[name]):
				_s[name].queue_free()
		_s = {}
		if _draw != null and is_instance_valid(_draw):
			_draw.queue_free()
		if _flakes != null and is_instance_valid(_flakes):
			_flakes.queue_free()
		_flakes = null
		sheets = []
		queue_free()

	func _exit_tree() -> void:
		for name in _s:
			if is_instance_valid(_s[name]):
				_s[name].queue_free()
