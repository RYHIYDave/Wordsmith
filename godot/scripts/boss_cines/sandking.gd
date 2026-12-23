## THE KING OF THE OPEN DUNES' ENTRANCE (act4/sandking.gd), for boss_cine.gd: THE OLD BATTLEFIELD GETS UP AND GOES ROUND YOU (its art:
## src/art/sandking_scene.ts and sandking_field.ts, baked by tools/sandking_scene.ts: assets/sandking_scene/). Behind SANDKING_INTRO, off, and
## only with SANDKING_ON: `--sandking=1 --sandkingintro=1`.
## AN ARMY LIES IN THE BOWL, from the moment the floor is laid: spears, banners, shields, helms, ribs, graves, most of it leaning the way the wind
## blew; his own spears, banner and stone among them. He himself is under them, and not to be seen.
##   Still air. The banner hangs. IT LIFTS, with no wind; the poles shiver; the ground rises under them and THEY GO: once round the hero, a
##   steep swell of sand before them, what lies in their way tipping and rolling; quicker; DOWN, all together. The sand runs in after them, the
##   rim takes the nearest things with it, the hero slides half a step. NOTHING. Then ONE CLAW, straight up, broad side to us, against the evening
##   sun; then all of him, his tail unrolling over everything, his sting over the hero as his name comes; HE SETS THE CLAW DOWN, and it is his fight.
## IT TOUCHES NOBODY. No spoken line. What is left of the field goes under the sand he throws; nothing of the scene is left for the fight, nor held.
## ONCE ONLY: on the game's own retry he stands there as he does today, and no field lies there.
extends RefCounted

static var SANDKING_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const FX := preload("res://scripts/act4/sandking_fx.gd")
const DIR := "res://assets/sandking_scene/"

## THE TIMES, seconds (the pictures' own: scene.json `times`)
const BACK := [0.85, 1.9]       # the camera close on the banner, and drawn back
const LIFTS := 1.1
const GO := 1.9
const TURN := 2.5               # once round
const AWAY := 0.32              # then out, quicker, to where he goes down
const DOWNS := GO + TURN + 0.18
const SINKS := DOWNS + 0.3      # the sand begins to run in
const GONE := DOWNS + 0.68
const CLAW := GONE + 0.55       # (half a second of nothing)
const RISEN := CLAW + 0.3
const ALL := CLAW + 1.0
const RATE := 23.0              # (his pictures a second, all of him)
const HIT := ALL + 41.0 / RATE
const OVER := ALL + 46.0 / RATE

## (tiles: how far the hero stands from the middle of the bowl; where they go down from him)
const MARK := Vector2(-0.4, 2.2)
const OUT := 4.8
## (where he stands from the hole his claw comes out of: sandking_scene.ts AT, on the world's grid)
const BODY := Vector2(-2.851, 0.469)

const ENTRANCE := {
	"switch": "SANDKING_INTRO",
	"no_roar": true, "no_line": true,
	"meet": 9.0,
	"walk": {"to": "mark", "until": GO + 0.3},
	"cam": "cam",
	"long": OVER,
	"breath": 0.9,
	"no_ring": true,
	"zoom": 1.0, "ease": 9.0,
	## (his claw and arm go up past the bars, and the sand he bursts out in; from there on all of him is inside them)
	"open": [[0.0, ALL + 0.45]],
	"flips": 1,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begun"},
		{"t": LIFTS - 0.1, "do": "own", "fn": "low", "name": "crank_turn", "db": -7.0, "pitch": 0.7},
		{"t": LIFTS + 0.28, "do": "own", "fn": "low", "name": "f1_stone", "db": -8.0, "pitch": 0.8},
		{"t": GO - 0.2, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -3.0, "pitch": 0.75},
		{"t": GO + 0.15, "do": "own", "fn": "low", "name": "surge_wave", "db": -5.0, "pitch": 0.7},
		{"t": GO + 0.95, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -4.0, "pitch": 0.85},
		{"t": GO + 1.55, "do": "own", "fn": "low", "name": "surge_wave", "db": -3.0, "pitch": 0.85},
		{"t": GO + 2.1, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -2.0, "pitch": 0.95},
		{"t": DOWNS + 0.1, "do": "own", "fn": "low", "name": "surge_foe", "db": -2.0, "pitch": 0.75},
		{"t": SINKS + 0.1, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -5.0, "pitch": 0.6},
		{"t": CLAW, "do": "own", "fn": "low", "name": "slab_quake", "db": 3.0, "pitch": 0.9},
		{"t": CLAW, "do": "own", "fn": "low", "name": "explode", "db": 0.0, "pitch": 0.75},
		{"t": CLAW + 0.04, "do": "kick", "n": 9.0},
		{"t": CLAW + 0.2, "do": "kick", "n": 5.0},
		{"t": RISEN, "do": "hold", "secs": 0.09},
		{"t": RISEN, "do": "own", "fn": "low", "name": "scraper_claw", "db": 0.0, "pitch": 0.7},
		{"t": ALL + 0.02, "do": "own", "fn": "low", "name": "explode", "db": 1.0, "pitch": 0.62},
		{"t": ALL + 0.02, "do": "own", "fn": "low", "name": "surge_wave", "db": 2.0, "pitch": 0.7},
		{"t": ALL + 0.06, "do": "kick", "n": 10.0},
		{"t": ALL + 0.3, "do": "kick", "n": 6.0},
		{"t": ALL + 0.34, "do": "own", "fn": "low", "name": "boss_roar", "db": 3.0, "pitch": 0.72},
		{"t": ALL + 0.7, "do": "own", "fn": "low", "name": "crank_turn", "db": 0.0, "pitch": 0.6},
		## (his name is up a while after it is called: hud.gd)
		{"t": ALL - 0.05, "do": "name", "secs": 2.5, "at": 0.8},
		{"t": HIT - 0.16, "do": "own", "fn": "low", "name": "gust", "db": 2.0, "pitch": 0.7},
		{"t": HIT, "do": "own", "fn": "low", "name": "golem_hammer", "db": 3.0, "pitch": 0.85},
		{"t": HIT, "do": "own", "fn": "low", "name": "slab_quake", "db": 2.0, "pitch": 1.0},
		{"t": HIT, "do": "kick", "n": 9.0},
		{"t": HIT + 0.02, "do": "hold", "secs": 0.07},
	],
}

## WHAT LIES THERE: [what, where from the hero's mark on the screen (picture pixels), whether it goes when they come by it]
const LIE := [
	# (about his own, up the picture)
	["spears2", -52, -158], ["banner1", 172, -172], ["grave1", -8, -196], ["spear1", 118, -152], ["shield1", -118, -150], ["arrows1", 38, -168],
	# (to the left)
	["spears3", -300, -112], ["wheel1", -372, -58], ["ribs1", -330, 14], ["helm2", -276, -44], ["sword2", -402, -128], ["arrows2", -262, 46],
	# (to the right)
	["banner2", 330, -120], ["grave2", 290, -66], ["shield2", 372, -44], ["spears2", 410, -96], ["arrows1", 276, -14], ["plate1", 330, 34], ["stump", 262, 40],
	# (down the picture)
	["shield3", -150, 150], ["skull1", 86, 158], ["axe1", 196, 128], ["spear1", -236, 118], ["arrows2", 18, 150], ["helm1", -56, 176],
	# (far)
	["spear1", -214, -232], ["stump", -150, -214], ["spears2", 266, -238], ["grave2", -384, -206], ["helm1", 86, -236], ["banner1", -300, -262], ["sword1", 372, -214], ["spears3", 480, -190], ["arrows1", -470, -180],
	["shield2", 460, -10], ["spear1", -492, -20], ["ribs1", 520, 90], ["skull1", -520, 70],
	# (near, and cut by the picture's edge)
	["nearwheel", -396, 184], ["nearbanner", 424, 176], ["nearribs", 120, 226],
]
## (in his way as he goes round: a helm that rolls, a blade that tips over; world degrees round the hero, tiles off)
const LOOSE := [["roll", 318.0, 4.3], ["tip", 352.0, 3.6], ["roll", 28.0, 3.5], ["tip", 58.0, 4.5], ["tip", 104.0, 3.7], ["roll", 146.0, 4.4], ["tip", 178.0, 4.2], ["roll", 206.0, 3.6]]


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func scene_of(m):
	return m.get_meta("sandking_scene") if m != null and m.has_meta("sandking_scene") and is_instance_valid(m.get_meta("sandking_scene")) else null


## THE FIELD LAID, as he is laid under it (act4/sandking.gd lay): not where his entrance is not to play.
static func stand(m, main) -> void:
	var Cine = load("res://scripts/boss_cine.gd")
	if not SANDKING_INTRO or not Cine.BOSS_INTROS or Cine.short_now(m) or scene_of(m) != null or not ResourceLoader.exists(DIR + "field-0.png"):
		return
	var sc := Scene.new()
	sc.name = "SandkingScene"
	sc.m = m
	sc.main = main
	m.set_meta("sandking_scene", sc)
	m.mgr.add_child(sc)
	sc.lay()


static func begun(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		stand(c.m, c.main)
		sc = scene_of(c.m)
	if sc != null:
		sc.begin(c)


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.hero_at if sc != null else c.hero.world


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: close on the hanging banner; drawn back over the field; with them as they go, a little behind; in on the hole; under the claw; all
## of him; and as his fight has it (act4/sandking_eye.gd), so that nothing moves as the one takes over from the other.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var H: Vector2 = sc.on(sc.hero_at)
	var O: Vector2 = sc.on(sc.hole)
	var at: Vector2 = sc.on(sc.start) + Vector2(-30, -112)
	var z := 3.0
	var b := _e(BACK[0], BACK[1], t)
	at = at.lerp(H + Vector2(0, -34), b)
	z = exp(lerpf(log(3.0), log(1.2), b))
	# (with them, a little behind)
	at += sc.lagged * 0.15 * _e(GO, GO + 0.8, t) * (1.0 - _e(DOWNS, GONE, t))
	b = _e(DOWNS - 0.1, GONE + 0.1, t)
	at = at.lerp((H + O) / 2.0 + Vector2(6, -34), b)
	z = lerpf(z, 1.55, b)
	# (out in one stride as it bursts)
	b = 1.0 - pow(1.0 - clampf((t - CLAW) / 0.16, 0.0, 1.0), 3.0)
	at = at.lerp(O + Vector2(-62, -142), b)
	z = lerpf(z, 1.07, b)
	z += 0.03 * _e(RISEN, ALL, t)
	# (out far enough for all of him, his tail at its height too, a little before it is there)
	b = _e(ALL - 0.14, ALL + 0.2, t)
	var B: Vector2 = sc.on(sc.body)
	at = at.lerp(B + Vector2(-30, -196), b)
	z = lerpf(z, 0.8, b)
	# (his tail over, he is lower: nearer; the bend of his tail just under the bar, the hero over his name)
	b = _e(ALL + 0.55, ALL + 1.1, t)
	at = at.lerp(B + Vector2(-10, -92), b)
	z = lerpf(z, 0.83, b)
	# (his blow: drawn back as his fight has it and a little lower, his tail still under the bar and his claw over his name; the rest of the
	# way his fight's own camera goes, softly, from where this leaves it: act4/sandking_eye.gd)
	b = _e(HIT - 0.12, HIT + 0.12, t)
	at = at.lerp(B + Vector2(-20, -22), b)
	z = lerpf(z, 0.8 / k, b)
	return {"at": at, "zoom": z * k}


## THE EVENING SUN behind the claw: gold where it stands, red outward, broken by the dust that hangs in it; in the picture's own dots.
const SUN := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform float much = 0.0;
uniform float t = 0.0;
varying vec2 w;
void vertex() { w = VERTEX; }
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 p = floor(w / 2.0) * 2.0;
	vec2 q = p * vec2(1.0, 1.12);
	float dust = 0.6 * vn(vec2(p.x / 46.0, p.y / 90.0 + t * 1.1)) + 0.4 * vn(vec2(p.x / 15.0 + 7.0, p.y / 34.0 + t * 2.0));
	float d = length(q) / 300.0 + (dust - 0.5) * 0.42;
	float a = 1.0 - smoothstep(0.12, 1.0, d);
	// (stepped, each step's edge broken in dots)
	float s = a * 7.0 + (h21(p / 2.0) - 0.5) * 0.9;
	a = clamp(floor(s) / 7.0, 0.0, 1.0);
	vec3 c = mix(vec3(0.52, 0.05, 0.07), vec3(0.80, 0.20, 0.06), smoothstep(0.1, 0.5, a));
	c = mix(c, vec3(0.82, 0.38, 0.12), smoothstep(0.5, 0.95, a));
	COLOR = vec4(c * a * (0.75 + 0.4 * dust) * much * 0.8, 1.0);
}
"""


class Scene:
	extends Node2D
	var m
	var main
	var cine = null
	var D := {}
	var mat: ShaderMaterial
	var tex := {}
	var asked := {}
	var hero_at := Vector2.ZERO
	var start := Vector2.ZERO
	var hole := Vector2.ZERO
	var body := Vector2.ZERO
	## (where they are from the hero, on the screen, a moment ago: the camera's)
	var lagged := Vector2.ZERO
	var pieces: Array = []
	var loose: Array = []
	var things: Sprite2D
	var ground: Sprite2D
	var pit: Sprite2D
	var him: Sprite2D
	var sun: Polygon2D
	var veil: Sprite2D
	var glows: Array = []
	var home := Vector2.ZERO
	var over := false
	## (bytes held at most, for the checks)
	static var most := 0

	func lay() -> void:
		D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "scene.json"))
		mat = ShaderMaterial.new()
		mat.shader = FX.material().shader
		mat.set_shader_parameter("pal", load(DIR + "pal.png"))
		home = m.world
		hero_at = home + MARK
		start = hero_at + Vector2.from_angle(deg_to_rad(float(D["times"]["FROM"]))) * float(D["times"]["ROUND"])
		hole = hero_at + Vector2.from_angle(deg_to_rad(float(D["times"]["TO"]))) * OUT
		body = hole + BODY
		_take("field")
		for q in LIE:
			var w: Vector2 = hero_at + Iso.to_world(Vector2(q[1], q[2]))
			pieces.append({"s": _sprite(str(q[0]), 0, w), "w": w, "name": q[0], "far": w.distance_to(hole), "k": 0.0})
		for q in LOOSE:
			var w: Vector2 = hero_at + Vector2.from_angle(deg_to_rad(float(q[1]))) * float(q[2])
			loose.append({"turn": float(q[1]) / 20.0, "s": _sprite(str(q[0]), posmod(int(float(q[1]) / 20.0), 4) if q[0] == "roll" else 0, w), "w": w, "name": q[0], "t": -1.0, "a": deg_to_rad(float(q[1])), "far": w.distance_to(hole), "k": 0.0, "v": Vector2.ZERO})
		ground = _sprite("stillG", 0, start, true)
		things = _sprite("still", 0, start)

	## The ground's place on the screen (the open dunes' height with it).
	func on(w: Vector2) -> Vector2:
		var s := Iso.to_screen(w.x, w.y)
		if m.mgr.map != null and m.mgr.map.has_method("lift_at"):
			s.y -= m.mgr.map.lift_at(w.x, w.y)
		return s

	func _take(g: String) -> void:
		for f in D["sheets"][g]:
			if tex.has(f):
				continue
			if asked.has(f):
				asked.erase(f)
				tex[f] = ResourceLoader.load_threaded_get(DIR + f)
			else:
				tex[f] = load(DIR + f)

	func _want(g: String) -> void:
		for f in D["sheets"][g]:
			if not tex.has(f) and not asked.has(f) and ResourceLoader.load_threaded_request(DIR + f, "Texture2D") == OK:
				asked[f] = true

	func _drop(g: String) -> void:
		for f in D["sheets"][g]:
			tex.erase(f)

	## (sheets asked for and come in taken, one a frame, that none is waited for)
	func _collect() -> void:
		for f in asked.keys():
			if ResourceLoader.load_threaded_get_status(DIR + f) == ResourceLoader.THREAD_LOAD_LOADED:
				tex[f] = ResourceLoader.load_threaded_get(DIR + f)
				asked.erase(f)
				return

	func held() -> int:
		var n := 0
		for t in tex.values():
			n += t.get_width() * t.get_height()
		return n

	func _sprite(name: String, i: int, w: Vector2, flat := false) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = mat
		s.set_meta("flat", flat)
		m.mgr.stands.add_child(s)
		_show(s, name, i, w)
		return s

	## Picture `i` of set `name` on `s`, its floor point at `w`. What is flat lies under everything that stands.
	func _show(s: Sprite2D, name: String, i: int, w: Vector2) -> void:
		var S: Array = D["sets"][name]
		var q: Array = S[clampi(i, 0, S.size() - 1)]
		var g: String = D["group"][name]
		var f: String = D["sheets"][g][int(q[0])]
		if not tex.has(f):
			_take(g)
		s.texture = tex[f]
		s.region_rect = Rect2(q[1], q[2], q[3], q[4])
		var at := on(w)
		var deep := 4000.0 if s.get_meta("flat") else 0.0
		s.position = at - Vector2(0, deep)
		s.offset = Vector2(q[5], q[6] + deep)
		s.set_meta("rect", s.region_rect)
		s.set_meta("off", s.offset)

	func begin(c) -> void:
		cine = c
		_want("go")
		_want("claw")

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			queue_free()
			return
		_collect()
		most = maxi(most, held())
		if cine == null:
			# (he is near: what comes first asked for)
			if main.hero != null and main.hero.world.distance_to(home) < 24.0:
				_want("go")
			return
		if not is_instance_valid(cine) or cine._out:
			end()
			return
		_run(cine.t, dt)

	func _run(t: float, dt: float) -> void:
		var T: Dictionary = D["times"]
		if t < LIFTS:
			pass
		elif t < DOWNS:
			var i := int((t - LIFTS) * 20.0)
			if t < GO:
				_show(ground, "liftG", i, start)
				_show(things, "lift", i, start)
			else:
				var p := _way(t)
				var w: Vector2 = p[0]
				var k := posmod(roundi(float(p[1]) / 360.0 * float(T["WAYS"])), int(T["WAYS"]))
				_show(ground, "roundG", k, w)
				_show(things, "round", k, w)
				_shove(w, Vector2.from_angle(deg_to_rad(float(p[1]))))
		elif t < GONE + 0.05:
			var w: Vector2 = _way(t)[0]
			var i := int((t - DOWNS) * 20.0)
			_show(ground, "downG", i, w)
			_show(things, "down", i, w)
			if t > SINKS + 0.12:
				ground.visible = false
		elif things != null:
			things.queue_free()
			ground.queue_free()
			things = null
			ground = null
			_drop("go")
			_want("whole")
		if things != null:
			var here := (_way(t)[0] if t >= GO else start) as Vector2
			lagged = lagged.lerp(on(here) - on(hero_at), 1.0 - exp(-dt * 5.0))
			# (the hero turns with them: he looks at where he is taken to be)
			m.world = here
		if t >= SINKS:
			if pit == null:
				pit = _sprite("funnel", 0, hole, true)
			if t < CLAW + 0.05:
				_show(pit, "funnel", _loop(int((t - SINKS) * 20.0), int(T["FUNNEL"])), hole)
			else:
				pit.visible = false
			m.world = hole if t < ALL else body
			_pull(t)
			if t < CLAW and is_instance_valid(cine.hero) and t < SINKS + 0.75:
				# (half a step toward it, the sand going from under him)
				var h = cine.hero
				var to: Vector2 = hole - h.world
				if h.world.distance_to(hero_at) < 0.45 and m.mgr.map.walkable(floori(h.world.x + to.normalized().x * 0.3), floori(h.world.y + to.normalized().y * 0.3)):
					h.world += to.normalized() * dt * 0.62
		if t >= CLAW:
			if him == null:
				him = _sprite("claw", 0, hole)
				_light()
			if t < ALL:
				var u := t - CLAW
				_show(him, "claw", int(u * 30.0) if u < 0.3 else int(T["RISE"]) + _loop(int((u - 0.3) * 14.0), int(T["HOLD"])), hole)
			else:
				_show(him, "whole", int((t - ALL) * RATE), hole)
				_bury((t - ALL) * 13.0, dt)
				# (his fight's own stand, to be in hand as this ends)
				m.art.want("idle", m.art.side_of(1.0, 1.0, true)[0])
				if tex.has(D["sheets"]["claw"][0]) and t > ALL + 0.1:
					_drop("claw")
			_glow(t)
		_roll(dt)
		_shade(t)

	func _loop(i: int, n: int) -> int:
		return i if i < n else n - 5 + (i - n) % 5

	## Where they are `t` seconds in, and the way they go (world degrees): once round, slowly first; then out, quicker, to where they go down.
	func _way(t: float) -> Array:
		var T: Dictionary = D["times"]
		var R: float = T["ROUND"]
		var u := clampf((t - GO) / TURN, 0.0, 1.2)
		# (from a stand, and quicker toward the end)
		var gone := 390.0 * (0.62 * u + 0.38 * pow(u, 2.2) if u > 0.18 else 0.0)
		if u <= 0.18:
			gone = 390.0 * (0.62 * 0.18 + 0.38 * pow(0.18, 2.2)) * pow(u / 0.18, 1.7)
		gone = minf(gone, 390.0)
		var a := float(T["FROM"]) + gone
		var o := _e(GO + TURN - 0.42, GO + TURN + AWAY, t)
		var r := lerpf(R, OUT, o)
		var spot := hero_at + Vector2.from_angle(deg_to_rad(a)) * r
		if t > GO + TURN:
			spot = spot.lerp(hole, _e(GO + TURN, GO + TURN + AWAY, t))
		return [spot, a + lerpf(90.0, float(T["LAST_WAY"]) - float(T["TO"]), o)]

	static func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	## What lies loose in their way, as the swell comes to it: a helm rolls out of it, a blade tips over.
	func _shove(w: Vector2, way: Vector2) -> void:
		for q in loose:
			if float(q["t"]) < 0.0 and w.distance_to(q["w"]) < 1.5:
				q["t"] = 0.0
				var side: Vector2 = (q["w"] as Vector2) - w
				q["v"] = (way * 0.8 + side.normalized() * 0.9).normalized() * (4.2 if q["name"] == "roll" else 1.6)

	func _roll(dt: float) -> void:
		for q in loose:
			if float(q["t"]) < 0.0 or q["s"] == null or float(q["k"]) > 0.0:
				continue
			q["t"] = float(q["t"]) + dt
			q["v"] = (q["v"] as Vector2) * exp(-dt * 2.6)
			q["w"] = (q["w"] as Vector2) + (q["v"] as Vector2) * dt
			if q["name"] == "roll":
				q["turn"] = float(q.get("turn", 0.0)) + (q["v"] as Vector2).length() * dt * 3.6
				_show(q["s"], "roll", posmod(int(q["turn"]), 8), q["w"])
			else:
				_show(q["s"], "tip", int(float(q["t"]) * 16.0), q["w"])

	## THE RIM TAKES THE NEAREST THINGS WITH IT: they slide in, lean, and go under.
	func _pull(t: float) -> void:
		var reach := 3.4 * _e(SINKS, SINKS + 0.7, t)
		for q in pieces + loose:
			if q["s"] == null or float(q["far"]) > reach + 0.3 or float(q["k"]) >= 1.0:
				continue
			if not q.has("in"):
				q["in"] = t
			var u := clampf((t - float(q["in"])) / 0.75, 0.0, 1.0)
			q["k"] = maxf(0.02, u * u)
			var w: Vector2 = (q["w"] as Vector2).lerp(hole, 0.55 * u * u)
			_under(q, w, q["k"], 0.25 * u * signf(on(hole).x - on(q["w"]).x))

	## (its foot cut away as it goes down; `lean`: turned so far)
	func _under(q: Dictionary, w: Vector2, k: float, lean := 0.0) -> void:
		var s: Sprite2D = q["s"]
		var r: Rect2 = s.get_meta("rect")
		var o: Vector2 = s.get_meta("off")
		# (how high it stands over its floor point, and the little of it that lies before that)
		var up := -o.y
		var low := r.size.y - up
		var cut := floorf((up + 6.0) * k)
		if k >= 1.0 or cut >= r.size.y - 1.0:
			s.queue_free()
			q["s"] = null
			return
		s.region_rect = Rect2(r.position, Vector2(r.size.x, r.size.y - maxf(0.0, cut - low * (1.0 - k) + low * k)))
		s.offset = o + Vector2(0, cut)
		s.position = on(w)
		s.rotation = lean

	## THE SAND HE THROWS goes over what is left, outward, `far` tiles from the hole by now.
	func _bury(far: float, dt: float) -> void:
		for q in pieces + loose:
			if q["s"] == null or float(q["far"]) > far:
				continue
			if float(q["k"]) <= 0.0 or not q.has("dust"):
				q["dust"] = true
				FX.want("gust0")
				if (q["w"] as Vector2).distance_to(main.hero.world) > 2.6 and FX.ready("gust0"):
					FX.burst(m.mgr.stands, "gust%d" % (randi() % 3), on(q["w"]), 0, 8.0, randf_range(0.9, 1.5), randf() < 0.5)
			q["k"] = minf(1.0, float(q["k"]) + dt * 2.6)
			_under(q, q["w"], q["k"], (q["s"] as Sprite2D).rotation)

	# --- the light ---

	func _light() -> void:
		sun = Polygon2D.new()
		sun.polygon = PackedVector2Array([Vector2(-460, -400), Vector2(460, -400), Vector2(460, 330), Vector2(-460, 330)])
		var sh := Shader.new()
		sh.code = SUN
		sun.material = ShaderMaterial.new()
		sun.material.shader = sh
		# (behind the claw, over the ground)
		sun.position = on(hole) + Vector2(10, -190)
		sun.z_index = 0
		m.mgr.stands.add_child(sun)

	## (his joints' own light, as his fight's pictures give it off)
	func _glow(t: float) -> void:
		var name := "claw" if t < ALL else "whole"
		if sun != null:
			sun.material.set_shader_parameter("much", _e(CLAW, CLAW + 0.14, t) * (1.0 - _e(ALL + 0.35, ALL + 1.15, t)))
			sun.material.set_shader_parameter("t", t)

	## THE EVENING drawn in round the edges as they go down, and let go as his fight begins.
	func _shade(t: float) -> void:
		var k := 0.34 * _e(LIFTS, GO + 0.6, t) + 0.3 * _e(DOWNS, GONE, t) + 0.3 * _e(CLAW - 0.05, CLAW + 0.1, t)
		k *= 1.0 - 0.55 * _e(ALL, ALL + 0.5, t)
		k *= 1.0 - _e(HIT, OVER, t)
		if veil == null:
			var g := Gradient.new()
			g.set_color(0, Color.WHITE)
			g.set_color(1, Color("#5a3a5e"))
			g.add_point(0.4, Color("#fbeedd"))
			var gt := GradientTexture2D.new()
			gt.gradient = g
			gt.fill = GradientTexture2D.FILL_RADIAL
			gt.fill_from = Vector2(0.5, 0.5)
			gt.fill_to = Vector2(0.5 + 0.52 / 1.6, 0.5 + 0.12 / 1.6)
			gt.width = 160
			gt.height = 90
			veil = Sprite2D.new()
			veil.texture = gt
			veil.z_index = 60
			veil.z_as_relative = false
			var sh := Shader.new()
			sh.code = "shader_type canvas_item;\\nrender_mode blend_mul, unshaded;\\nuniform float much = 0.0;\\nvoid fragment() { COLOR = vec4(mix(vec3(1.0), texture(TEXTURE, UV).rgb, much), 1.0); }".c_unescape()
			veil.material = ShaderMaterial.new()
			veil.material.shader = sh
			m.mgr.stands.add_child(veil)
		var V: Vector2 = get_viewport().get_visible_rect().size
		var cam: Camera2D = main.hero._cam
		veil.scale = V / cam.zoom / Vector2(160, 90) * 1.6
		veil.position = main.hero.position + cam.offset
		veil.material.set_shader_parameter("much", k)

	## OVER, on time or cut short: he is where his fight has him, turned as he was drawn, and nothing of this is left nor held.
	func end() -> void:
		if over:
			return
		over = true
		var whole: bool = cine != null and is_instance_valid(cine) and float(cine.t) >= OVER - 0.1
		m.world = body if whole else home
		var f := Vector2(1, 1).normalized()
		m.face = f
		if m.h2 != null:
			m.h2.a1["ax"] = f
			m.h2.a1["fx"] = f.x
			m.h2.a1["fy"] = f.y
			m.h2.a1["fl"] = "idle"
		m._place()
		m.remove_meta("sandking_scene")
		if whole and him != null and is_instance_valid(him):
			# (his last picture stays till his fight's own is on the screen: the same stance)
			var was := him
			him = null
			var sheet = was.texture
			for n in 3:
				await get_tree().process_frame
				if not is_instance_valid(m) or m._sprite.visible and m._sprite.texture != null and n > 0:
					break
			sheet = null
			if is_instance_valid(was):
				was.queue_free()
		queue_free()

	func _exit_tree() -> void:
		for q in pieces + loose:
			if q["s"] != null and is_instance_valid(q["s"]):
				q["s"].queue_free()
		for s in [things, ground, pit, him, sun, veil]:
			if s != null and is_instance_valid(s):
				s.queue_free()
		for f in asked:
			ResourceLoader.load_threaded_get(DIR + f)
		asked.clear()
		tex.clear()
		if is_instance_valid(m) and m.has_meta("sandking_scene"):
			m.remove_meta("sandking_scene")
