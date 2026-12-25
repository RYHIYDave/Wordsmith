## THE RAT KING'S ENTRANCE (floor 12, the King's Cistern), for boss_cine.gd: THE SMALL ONE WITH THE CROWN (its art: src/art/ratking_scene.ts
## with ratking_herald, _grate, _knot, _giant and _parts.ts, baked by tools/bake_ratking_entrance.ts). Behind RATKING_INTRO, off: `--ratkingintro=1`.
## NOBODY IS THERE as you come (`wait`): a grating stands low in the far wall, in the line of one of his sluices, black behind it.
## No gate: it begins as the hero comes into his ground, and he walks on to a mark (`walk`) while the camera is at the grating.
##   ONE SMALL FAT RAT with a crown of glass squeezes out between the bars, marches, shakes out a strip of cloth: "Hear ye! Hear ye!"; one grand step
##   more, and his tail, tied to something, snaps taut: flat on his face on "...Squeak!". Silence. Up, the crown over one eye; he looks at the
##   tail, at you, takes it over his shoulder and hauls. Eyes open behind the bars. The iron bulges, BURSTS, and the rest of him comes out over
##   him: it rears into THE KING, one enormous rat made of rats, the small one on its brow. He sets his crown straight. The King comes down on
##   all fours; the rats too many run off into the cracks; his name; and he stands as his fight has him.
## IT TOUCHES NOBODY. The hole in the wall is left, a picture on the wall and no more: his ground is the ground it was.
## HIS PICTURES HERE ARE A FIGURE OF THEIR OWN (ratking_entrance), let go of as his fight begins: his fight's files not touched.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var RATKING_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/ratking_entrance_times.gd")
const DIR := "res://assets/monsters"
const NAME := "ratking_entrance"
const LINE := "Hear ye! Hear ye! ...Squeak!"

## The grating's middle, at the foot of the far wall (src/art/ratking_grate.ts); 39.19 of the art's lengths to a tile.
const RK := preload("res://scripts/act2/ratking.gd")
const GATE := Vector2(104.0, 90.83)
## (what he has become seen close, and his name over it, and out again in the last OUT seconds)
const OVER := T.GONE + 0.9
const OUT := 0.6
## (the King's way as he rears, on the floor: 38 degrees toward the screen's right)
const WAY := Vector2(0.788, -0.6157)

const ENTRANCE := {
	"switch": "RATKING_INTRO",
	"wait": {"at": "gone", "clip": "idle"},
	"walk": {"to": "mark", "until": 5.6},
	"cam": "cam",
	## (THE GIANT FIGHTS: nothing begins until his pictures are in hand)
	"ready": "in_hand",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true, "no_shadow": true,
	"zoom": 1.0, "ease": 9.0,
	"open": [[T.BURST - 0.05, T.REAR + 0.15], [T.DROP - 0.05, OVER]],
	"flips": 2,
	## (yanked flat under it, his "...Squeak!" hangs where his head was)
	"line_gap": 90,
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "scene", "from": 0.004},
		{"t": 0.05, "do": "own", "fn": "low", "name": "rat_aggro", "db": -19.0, "pitch": 1.5},
		{"t": T.LINE - 0.06, "do": "sound", "name": "swing", "db": -9.0},
		{"t": T.LINE, "do": "own", "fn": "his_line", "secs": T.FACE + 0.3 - T.LINE, "says": true},
		{"t": T.SQUEAK - 0.02, "do": "own", "fn": "squeak"},
		{"t": T.SQUEAK - 0.02, "do": "sound", "name": "chain_snap", "db": -12.0},
		{"t": T.SQUEAK, "do": "kick", "n": 2.0},
		{"t": T.FACE - 0.04, "do": "own", "fn": "low", "name": "hit", "db": -6.0, "pitch": 0.8},
		{"t": T.FACE - 0.02, "do": "kick", "n": 3.0},
		{"t": T.LOOK - 0.05, "do": "own", "fn": "low", "name": "rat_hurt", "db": -17.0, "pitch": 1.4},
		{"t": T.HAUL, "do": "own", "fn": "low", "name": "portcullis", "db": -12.0, "pitch": 0.55},
		{"t": T.HAUL + 0.12, "do": "own", "fn": "low", "name": "f1_rats", "db": -9.0, "pitch": 0.8},
		{"t": T.HAUL + 0.1, "do": "kick", "n": 0.8},
		{"t": T.HAUL + 0.34, "do": "own", "fn": "low", "name": "gate_rise", "db": -8.0, "pitch": 0.6},
		{"t": T.HAUL + 0.44, "do": "kick", "n": 1.4},
		{"t": T.HAUL + 0.68, "do": "sound", "name": "ledge_crumble", "db": -8.0},
		{"t": T.HAUL + 0.78, "do": "kick", "n": 2.2},
		{"t": T.BURST, "do": "sound", "name": "explode", "db": -7.0},
		{"t": T.BURST, "do": "sound", "name": "gate_fall", "db": -8.0},
		{"t": T.BURST + 0.02, "do": "sound", "name": "f1_rats", "db": -4.0},
		{"t": T.BURST, "do": "kick", "n": 8.0},
		{"t": T.BURST + 0.13, "do": "hold", "secs": 0.07},
		{"t": T.REAR + 0.1, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -11.0, "pitch": 0.7},
		{"t": T.REARED - 0.06, "do": "own", "fn": "low", "name": "ratking_roar", "db": -3.0, "pitch": 0.72},
		{"t": T.REARED, "do": "sound", "name": "ratking_roar", "db": -6.0},
		{"t": T.REARED + 0.02, "do": "kick", "n": 4.0},
		{"t": T.SLAM - 0.9, "do": "name", "secs": 2.3, "at": 0.8},
		{"t": T.SLAM, "do": "sound", "name": "slam", "db": -4.0},
		{"t": T.SLAM, "do": "sound", "name": "explode", "db": -9.0},
		{"t": T.SLAM, "do": "kick", "n": 9.0},
		{"t": T.SLAM + 0.02, "do": "hold", "secs": 0.08},
		{"t": T.SLAM + 0.06, "do": "sound", "name": "f1_rats", "db": -5.0},
	],
}


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


## His line, in his own voice, beside his head; what is written of it goes with what is heard.
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	for p in c.m.mgr.sfx.get_children():
		if p is AudioStreamPlayer and p.playing and p.bus == &"Voices":
			p.volume_db = -3.0
	c.m._said = "Hear ye! Hear ye!"
	_by_him(c, 42.0, -40.0)

static func squeak(c, _b) -> void:
	c.m._said = "...Squeak!"
	_by_him(c, 26.0, -40.0)

static func _by_him(c, x: float, y: float) -> void:
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": x, "y": y, "tail": false}}


static func scene_of(m):
	return m.get_meta("ratking_scene") if m.has_meta("ratking_scene") and is_instance_valid(m.get_meta("ratking_scene")) else null


## THE GIANT'S PICTURES IN HAND (boss_cine.gd `ready`): asked for as the hero comes near (Scene `_warm`), and the scene's first beat waits for
## them: he is never seen as anything else. After WAITS seconds the last of them are read there and then.
const WAITS := 8.0
static func in_hand(c, dt: float) -> bool:
	var sc = scene_of(c.m)
	if not RK.RATKING_GIANT or sc == null or sc.own_art == null or not sc.own_art.has_method("finish"):
		return true
	if sc.own_art.whole():
		return true
	sc.waited += dt
	if sc.waited < WAITS:
		return false
	sc.own_art.finish()
	return true


## Where the hero stands for it: before the place the King rears on, six tiles off. From the tunnel by the grating he goes by its mouth.
static func mark(c) -> Vector2:
	var h: Vector2 = c.hero.world
	if h.x < 105.6:
		return Vector2(106.2, 85.4)
	return c.m.world + WAY * 6.0


## NOBODY THERE YET: he is behind the iron, his place before it empty.
static func gone(m) -> Dictionary:
	if not RATKING_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var map = m.mgr.map
	# (the wall as it was drawn for: the one laying of his floor; another, and he opens as he does today)
	if map.walkable(103, 90) or not map.walkable(104, 90) or map.walkable(103, 92) or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, NAME]):
		return {}
	var sc := Scene.new()
	sc.data = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, NAME]))
	sc.m = m
	sc.look = m.mgr.main.look
	var st: Array = sc.data["stand"]
	sc.world = GATE + Vector2(float(st[0]), -float(st[1]))
	sc.gate_at = Iso.to_screen(GATE.x, GATE.y)
	sc.at = Iso.to_screen(sc.world.x, sc.world.y)
	sc.own_art = m.art
	sc.art = BakedFigure.new(DIR, NAME, sc.data["info"])
	m.art = sc.art
	m.set_meta("ratking_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": WAY}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## A point of the scene (the art's lengths: out from the grating, along the wall to the screen's right, up) on the screen.
static func pt(x: float, y: float, z := 0.0) -> Vector2:
	return Iso.to_screen(GATE.x + x / 39.19, GATE.y - y / 39.19) - Vector2(0, z)


## THE CAMERA (boss_cine.gd `cam`): down to the grating and the small one, close; back a little as he hauls, both he and the iron in it; back
## and up as it bursts, to all of the King and the hero before him.
static func cam(_c, V: Vector2) -> Dictionary:
	var t: float = _c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at: Vector2 = pt(26, 6, 30).lerp(pt(132, 18, 40), _e(0.3, 1.5, t))
	var z := lerpf(2.7, 3.1, _e(0.2, 1.3, t))
	var b := _e(T.TAKE - 0.15, T.HAUL + 0.15, t)
	at = at.lerp(pt(66, 24, 34), b)
	z = lerpf(z, 3.0, b)
	b = _e(T.BURST - 0.03, T.BURST + 0.24, t)
	at = at.lerp(pt(120, 20, 72), b)
	z = lerpf(z, 1.8, b)
	b = _e(T.REAR, T.REARED - 0.1, t)
	at = at.lerp(pt(196, 72, 100 if RK.RATKING_GIANT else 86), b)
	if RK.RATKING_GIANT:
		# (he rears higher: his crown kept in)
		z = lerpf(z, 1.58, b)
	# (down with him, and in on what he becomes, the small one on the top of it; out again as the hero is given back)
	b = _e(T.DROP + 0.05, T.SLAM + 0.1, t)
	at = at.lerp(pt(200, 60, 60), b)
	b = _e(T.SLAM + 0.08, T.GONE + 0.06, t)
	if RK.RATKING_GIANT:
		# (THE GIANT FIGHTS: he stays what he is, and all of him is kept in the picture; out to where his fight is seen from)
		at = at.lerp(pt(182, 34, 66), b)
		z = lerpf(z, 1.7, b)
	else:
		at = at.lerp(pt(154, 8, 22), b)
		z = lerpf(z, 2.0, b)
	b = _e(OVER - OUT, OVER, t)
	at = at.lerp(_c.hero.position + Vector2(0, -24), b)
	z = lerpf(z, 1.0, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by the clock his own pictures go by (a held frame holds them all): the grating, his tail and the small one on the
## King, what flies, what runs; its lights; and his fight's pictures given back to him, at the scene's end or cut short.
class Scene extends Node:
	var m
	var look
	var art
	var own_art
	var data: Dictionary
	var world: Vector2
	var at: Vector2
	var gate_at: Vector2
	var done := false
	var _arch: Sprite2D
	var _bars: Sprite2D
	var _over: Array[Sprite2D] = []
	var _strip: Sprite2D
	var _shade: Sprite2D
	var _fly: Array = []
	var _run: Array = []
	var _burst := false
	## (how long the first beat waited for his pictures; how many frames showed another's in their place)
	var waited := 0.0
	var _other := 0
	var _slam := false
	const RUN_FOR := 0.85

	static func pt(x: float, y: float, z := 0.0) -> Vector2:
		return Iso.to_screen(GATE.x + x / 39.19, GATE.y - y / 39.19) - Vector2(0, z)

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50
		_arch = _put(int(data["pics"]["arch"][0]), gate_at, 2.0)
		_bars = _put(int(data["pics"]["bars"][0]), gate_at, 90.0)
		_shade = Sprite2D.new()
		var g := GradientTexture2D.new()
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.width = 64
		g.height = 32
		g.gradient = Gradient.new()
		g.gradient.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
		g.gradient.colors = PackedColorArray([Color(0.02, 0.015, 0.04, 0.6), Color(0.02, 0.015, 0.04, 0.5), Color(0.02, 0.015, 0.04, 0.0)])
		_shade.texture = g
		_shade.visible = false
		look.flat_layer.add_child(_shade)

	func _show_on(s: Sprite2D, i: int) -> void:
		if s.has_meta("i") and int(s.get_meta("i")) == i:
			return
		s.set_meta("i", i)
		var f: Array = art._frames[i]
		var p: Dictionary = art._parts[int(f[5])]
		var d := float(p["density"])
		var tex := AtlasTexture.new()
		tex.atlas = art.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		Ink.wear(s, tex)
		s.scale = Vector2.ONE * 2.0 / d
		s.offset = -Vector2(p["ax"], p["ay"]) * d - Vector2(0, float(s.get_meta("before")) * d / 2.0)

	func _put(i: int, where: Vector2, before: float) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.set_meta("before", before)
		s.position = where + Vector2(0, before)
		_show_on(s, i)
		look.stands.add_child(s)
		return s

	## THE GIANT FIGHTS (act2/ratking.gd RATKING_GIANT): from when he rears it is he who fights that is seen, in his fight's own pictures
	## (their list `enter`), down onto the pose he begins his fight from: nothing of him changes as it takes over.
	func _giant(t: float) -> bool:
		if not RK.RATKING_GIANT or t < T.BURST:
			return false
		if own_art == null or not own_art.has_method("pic"):
			_other += 1
			return false
		if not own_art.whole():
			own_art.finish()
		# (first the heap of him out of the hole in the wall, a quarter of a second; then himself)
		var f: Dictionary = own_art.frame(WAY.x, WAY.y, "spill", int((t - T.BURST) * 30.0 + 0.001)) if t < T.REAR else own_art.frame(WAY.x, WAY.y, "enter", int((t - T.REAR) * 30.0 + 0.001))
		m._sprite.texture = f["tex"]
		m._sprite.offset = f["offset"]
		m._sprite.scale = Vector2.ONE * float(f["scale"]) * m.look
		m._sprite.region_enabled = false
		m._sprite.material = own_art.own()
		RK.Riders.on(m, own_art)
		for s in _over:
			s.visible = false
		return true

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null:
			_give_back()
			m._sprite.self_modulate = Color(1, 1, 1)
			if not _runs(dt):
				_clear()
			return
		_light(c)
		if c.waiting:
			m._sprite.visible = false
			# (asked for ahead, as he is near enough to come: monsters.gd NEAR_FETCH)
			if RK.RATKING_GIANT and m.mgr.hero != null and m.mgr.hero.world.distance_to(GATE) < 40.0:
				_warm()
			return
		_warm()
		if c.t >= T.GONE + 0.02:
			# (his fight's own pictures from here, in the light a while yet)
			_give_back()
			_runs(dt)
			var lit := 1.0 - _k(OVER - OUT, OVER, c.t)
			m._sprite.self_modulate = Color(1, 1, 1).lerp(Color(1.55, 1.45, 1.45), 0.0 if RK.RATKING_GIANT else lit)
			return
		m._sprite.visible = true
		var t := float(m._anim_t) if str(m._list) == "scene" else 0.0
		# (behind the bars, then between them, then before them)
		var before := 90.0 if t < T.OUT + 0.02 else 3.0
		if _bars != null and float(_bars.get_meta("before")) != before:
			_bars.queue_free()
			_bars = _put(int(data["pics"]["bars"][0]), gate_at, before)
		_iron(t)
		var ov: Array = data["over"]
		var now: Array = ov[clampi(int(t * 30.0 + 0.001), 0, ov.size() - 1)]
		while _over.size() < now.size():
			_over.append(_put(int(now[0]), at, 2.0))
		for i in _over.size():
			_over[i].visible = i < now.size()
			if i < now.size():
				_show_on(_over[i], int(now[i]))
		_giant(t)
		_strip_step(t)
		_shadow(t)
		_flies(dt)
		_runs(dt)

	func _iron(t: float) -> void:
		if t < T.BURST:
			var i := -1
			for g in data["gate"]:
				if t >= float(g[0]):
					i = int(g[1])
			if i >= 0:
				if _bars != null:
					_bars.queue_free()
					_bars = null
				_show_on(_arch, i)
		elif not _burst:
			_burst = true
			if _bars != null:
				_bars.queue_free()
				_bars = null
			_show_on(_arch, int(data["pics"]["hole"][0]))
			var V := [[260, -330], [420, -210], [150, -420], [330, -80], [500, -300], [90, -300], [380, -390], [210, -180], [470, -120], [300, -260], [-120, -300], [-60, -190], [560, -200], [240, -470]]
			for i in V.size():
				var s := _put(int(data["pics"]["flies"][i % 8]), gate_at + Vector2(20 + 9 * (i % 5), -20 - 9 * (i % 6)), 120.0)
				_fly.append({"s": s, "p": s.position - Vector2(0, 120), "v": Vector2(V[i][0], V[i][1]), "floor": gate_at.y + 30.0 + 16.0 * (i % 7), "spin": (5.0 + i % 5) * (1.0 if i % 2 else -1.0)})
		if not _slam and t >= T.SLAM:
			_slam = true
			_scatter()

	func _flies(dt: float) -> void:
		for e in _fly:
			var s: Sprite2D = e["s"]
			if float(e["p"].y) < float(e["floor"]) or e["v"].y < 0.0:
				e["v"].y += 1100.0 * dt
				e["p"] += e["v"] * dt
				s.rotation += float(e["spin"]) * dt
				if e["p"].y >= float(e["floor"]) and e["v"].y > 0.0:
					e["p"].y = float(e["floor"])
			else:
				s.modulate.a = move_toward(s.modulate.a, 0.0, dt / 1.6)
			# (turned round its own middle)
			s.set_meta("before", 0.0)
			s.offset = -s.texture.get_size() / 2.0
			s.position = e["p"]
			s.z_index = 1

	## His strip of cloth: out of his hand as he is jerked, over and over down through the air, and left lying.
	func _strip_step(t: float) -> void:
		if t < T.SQUEAK or t > T.REAR:
			if _strip != null:
				_strip.queue_free()
				_strip = null
			return
		var u := t - T.SQUEAK
		var P: Array = data["pics"]["strip"]
		if _strip == null:
			_strip = _put(int(P[0]), at, 0.0)
		var k := clampf(u / 1.25, 0.0, 1.0)
		var a := pt(136, 18, 24)
		var b := pt(158, 26, 0)
		_strip.set_meta("i", -1)
		_show_on(_strip, int(P[int(k * 11.0) % 4 if k < 1.0 else 0]))
		_strip.position = a.lerp(b, k) + Vector2(16.0 * sin(k * 9.0) * (1.0 - k), -58.0 * 4.0 * k * (1.0 - k) * (1.0 - 0.45 * k))
		_strip.rotation = (1.0 - k) * 1.1 * sin(k * 9.0) - 0.5 * k
		# (down, it lies flat along the floor)
		if k >= 1.0:
			_strip.rotation = 1.05
			_strip.scale = Vector2(_strip.scale.y, _strip.scale.y) * Vector2(0.62, 1.0)

	func _shadow(t: float) -> void:
		_shade.visible = t > 0.2
		var small := pt(lerpf(20.0, 106.0, _k(0.4, T.STOP, t)) + 12.0 * _k(T.TAKE, T.HAUL, t), 6.0 + 28.0 * _k(T.TAKE, T.HAUL, t))
		var b := _k(T.BURST, T.REAR, t)
		_shade.position = small.lerp(at, b)
		_shade.scale = Vector2.ONE * lerpf(0.62, 4.0, b) * lerpf(1.0, 0.5, _k(T.SLAM, T.GONE, t))

	func _k(a: float, b: float, t: float) -> float:
		return smoothstep(a, b, t)

	## THE RATS TOO MANY: out from under him every way along the floor, into the cracks.
	func _scatter() -> void:
		if RK.RATKING_GIANT and m.h2 != null and own_art.has_method("pic"):
			# (his own rats: shaken off as he lands, and back in)
			m.h2._with(m)
			if m.h2.rats != null:
				m.h2.rats.art = own_art
				m.h2.rats.spill(26, 3.0)
				return
		const W := [Vector2(1, 0), Vector2(0, -1), Vector2(-1, 0), Vector2(0, 1)]
		var hero: Vector2 = m.mgr.hero.world if m.mgr.hero != null else Vector2.INF
		for i in 26:
			var d: int = i % 4
			var a := i * 2.4
			var from: Vector2 = world + Vector2(cos(a), sin(a)) * (0.5 + 1.3 * fposmod(i * 0.37, 1.0))
			# (none of them runs at him, or by his feet)
			var to_h := hero - from
			var along := to_h.dot(W[d])
			if along > 0.0 and absf(to_h.cross(W[d])) < 1.2:
				d = (d + 1) % 4
			var s := _put(int(data["pics"]["run%d" % d][i % 6]), Iso.to_screen(from.x, from.y), 0.0)
			_run.append({"s": s, "w": from, "way": W[d], "d": d, "wait": 0.012 * (i % 9), "pace": 6.5 + 0.5 * (i % 6), "t": 0.0})
		if m.mgr.fx != null:
			var FL = load("res://scripts/fx_looks.gd")
			for i in 8:
				var a := TAU * i / 8.0
				m.mgr.fx.spray(world.x + cos(a) * 1.5, world.y + sin(a) * 1.5, 9, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 1.8, 34.0, 1.0)

	func _runs(dt: float) -> bool:
		var left := false
		for e in _run:
			var s = e["s"]
			if not is_instance_valid(s):
				continue
			e["t"] += dt
			var u: float = float(e["t"]) - float(e["wait"])
			if u > 0.0:
				var to: Vector2 = e["w"] + e["way"] * float(e["pace"]) * dt
				if m.mgr.map.walkable(floori(to.x), floori(to.y)):
					e["w"] = to
				else:
					e["t"] = maxf(float(e["t"]), RUN_FOR - 0.12)
				_show_on(s, int(data["pics"]["run%d" % int(e["d"])][int(u * 26.0) % 6]))
				s.position = Iso.to_screen(e["w"].x, e["w"].y)
			var out := clampf((RUN_FOR - float(e["t"])) / 0.2, 0.0, 1.0)
			s.modulate.a = out
			if out <= 0.0:
				s.queue_free()
			else:
				left = true
		return left

	## THE LIGHTS (look.gd spot, asked for each frame; game pixels): on the small one, on the iron, on all of the King.
	func _light(c) -> void:
		var spot := func(p: Vector2, r: float, a: float) -> void:
			look.spot(p / 2.0, r, a)
		if c.waiting:
			spot.call(pt(0, 0, 40), 62.0, 0.75)
			return
		var t := float(m._anim_t) if str(m._list) == "scene" else float(c.t)
		var b := _k(T.BURST, T.BURST + 0.25, t)
		_red(t)
		if t > T.SLAM:
			var on := 1.0 - _k(OVER - OUT, OVER, t)
			spot.call(at + Vector2(0, -34), 78.0, on)
			spot.call(at + Vector2(0, -64), 34.0, on)
			_crown(on * _k(T.GONE - 0.1, T.GONE + 0.1, t))
			b *= on
		spot.call(pt(4, 0, 40), 62.0, lerpf(0.9, 0.6, b))
		if b < 1.0:
			spot.call(pt(lerpf(20.0, 106.0, _k(0.2, T.STOP, t)), 6.0 + 26.0 * _k(T.TAKE, T.HAUL, t), 28), 62.0, 1.0 - b)
		if b > 0.0:
			spot.call(at + Vector2(10, -90), 150.0, b)
			spot.call(at + Vector2(40, -16), 125.0, b)
			spot.call(at + Vector2(60, -176), 60.0, 0.8 * b)

	## His crown, lit, on the top of what he becomes.
	var _shine: Sprite2D
	func _crown(a: float) -> void:
		if _shine == null:
			_shine = Sprite2D.new()
			_shine.texture = Glow.tex()
			_shine.material = Glow.added()
			_shine.z_index = 51
			_shine.scale = Vector2(0.75, 0.62)
			_shine.position = at + Vector2(14, -52)
			m.get_parent().add_child(_shine)
		if RK.RATKING_GIANT:
			a = 0.0
		_shine.modulate = Color(0.75, 1.0, 0.62, 0.6 * a)

	## THE RED OF HIS EYES AND HIS TEETH on the floor before him, laid on added over the dark; less of it on what he becomes.
	var _glow: Node2D
	func _red(t: float) -> void:
		if t < T.REAR:
			return
		if _glow == null:
			_glow = Node2D.new()
			_glow.z_index = 51
			_glow.material = Glow.added()
			_glow.draw.connect(func() -> void: _glow.draw_texture_rect(Glow.tex(), Rect2(-1, -0.5, 2, 1), false))
			m.get_parent().add_child(_glow)
		var down := _k(T.DROP + 0.05, T.SLAM, t)
		var less := _k(T.SLAM + 0.1, T.GONE, t)
		_glow.position = pt(226, 66).lerp(pt(236, 72), down).lerp(at + Vector2(0, 6), less)
		_glow.scale = Vector2.ONE * lerpf(lerpf(120.0, 150.0, down), 95.0, less)
		var a := lerpf(lerpf(0.42, 0.62, down), 0.3, less) * _k(T.REAR + 0.2, T.REARED, t) * (1.0 - _k(OVER - OUT, OVER, t))
		_glow.modulate = Color(1.0, 0.22, 0.26, a * (0.93 + 0.07 * sin(t * 21.0)))

	## (his fight's pictures, let go of while he is far off, asked for ahead: monsters.gd _hold_near)
	func _warm() -> void:
		if not done and own_art != null and own_art.near:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()

	func _give_back() -> void:
		if done:
			return
		done = true
		if RK.RATKING_GIANT and OS.has_environment("WS_RK_TRACE"):
			print("RATKING ENTRANCE waited %.2f s for his pictures; frames of any other giant: %d" % [waited, _other])
		for s in _over + [_strip, _shade] + _fly.map(func(e): return e["s"]):
			if s != null and is_instance_valid(s):
				s.queue_free()
		_over = []
		_fly = []
		_strip = null
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._sprite.visible = true
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _exit_tree() -> void:
		for g in [_glow, _shine]:
			if g != null and is_instance_valid(g):
				g.queue_free()

	func _clear() -> void:
		_give_back()
		if is_instance_valid(m):
			m._sprite.self_modulate = Color(1, 1, 1)
		for e in _run:
			if is_instance_valid(e["s"]):
				e["s"].queue_free()
		_run = []
		if is_instance_valid(m) and m.has_meta("ratking_scene"):
			m.remove_meta("ratking_scene")
		queue_free()
