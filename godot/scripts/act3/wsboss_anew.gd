## THE WARPED WORDSMITH PAINTED ANEW (the end of endless mode): the switch, his pictures, their list of colours, his shade. OFF till the owner's yes;
## `--wsbossanew=1` turns it on for a run (main.gd, by anew.gd). His painter and his moves: src/art/wsboss_anew.ts, _boar.ts, _moves.ts (baked by
## tools/wsboss_anew_bake.ts). His rules, their times, reaches and numbers are act3/wsboss.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Scene := preload("res://scripts/act3/ws_anew_scene.gd")

static var WSBOSS_ANEW: bool = preload("res://scripts/late_flags.gd").of("act3/wsboss_anew", "WSBOSS_ANEW", false)

const DIR := "res://assets/monsters/"
const DRAWN := "wsboss_anew"
const SHADE := "wsboss_anew_shade"
## The top of his head, game pixels from the floor: in the saddle, and on foot (his bar and his runes go over it); more in some moves.
const SADDLE := 74.0
const FOOT := 48.0
## (as he melds his line stands over the two words, his shade's hand and all)
const MELDING := 142.0
const HIGH := {"stomp": 14.0, "power": 28.0, "flame": 26.0, "frost": 26.0, "lightning": 30.0, "poison": 6.0}
const ON_FOOT := ["foot", "hailstorm", "meldhigh", "spent", "death"]
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 300
static var _lists = null
static var _inks := {}


static func figure_of(figure: String) -> String:
	return DRAWN if WSBOSS_ANEW and figure == "wsboss" else figure


static func lists_of(name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "wsboss_anew_lists.json"))
	return _lists[name]


static func ink_of(figure: String) -> Texture2D:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return _inks[figure]


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", SADDLE))


## Each picture of him (monster.gd _show, by anew.gd): the look-up put on, his shadow, his shade.
static func shows(m, list: String, i: int) -> void:
	var s: Sprite2D = m._sprite
	# (fallen in on himself, nothing of him is left: he does not stand there again over what he leaves)
	if m.dead and m.h2 != null and not m.h2.in_saddle():
		s.visible = false
		return
	var mine: bool = m.art != null and m.art.name == DRAWN
	var has: bool = s.material != null and s.material.has_meta("clips")
	if not mine:
		if has:
			s.material = null
		for n in ["his_shade", "shade", "fire_pool", "ring_fire"]:
			var c = s.get_node_or_null(n)
			if c != null:
				c.visible = false
		return
	if not has:
		s.material = All.ink(ink_of(DRAWN), Scene.LIT)
	var to: float = FOOT if list in ON_FOOT or (list == "fall" and i > 40) else SADDLE + float(HIGH.get(list, 0.0))
	if list == "hailstorm" or list == "meldhigh":
		to = MELDING
	s.set_meta("top", to if to == MELDING else lerpf(top(s), to, 0.16))
	# (crushed to a point he throws no shadow any more: the game's round one put off the floor)
	if list == "death" and i > 81:
		m.set_meta("drawn_on", Vector2(-99, -99))
	# (the dead boar gone to ash on the wind: the round shade where it lay goes with it)
	if list == "fall":
		m.set_meta("own_ring", true)
	elif m.has_meta("own_ring"):
		m.remove_meta("own_ring")
	if list == "fall" and i >= 98:
		m.set_meta("drawn_on", Vector2(-99, -99))
	elif list in ON_FOOT and list != "death" and m.cine == null and m.has_meta("drawn_on"):
		m.remove_meta("drawn_on")
	var all := bones("stone_" + list)
	var q: Array = all[mini(i, all.size() - 1)] if not all.is_empty() else [40, 0, 80]
	var L := Scene.lamps(m, spun(Vector3(q[0], q[1], q[2]), m))
	# (where a blow lands on him: the side of him the hero stands on)
	var to_hero: Vector2 = (m.mgr.hero.global_position - m.global_position).normalized() if m.mgr != null and m.mgr.hero != null and is_instance_valid(m.mgr.hero) else Vector2.DOWN
	Scene.light(s.material, s.global_position, L, s.global_position + (Vector2(0, -40) + to_hero * Vector2(46, 26) if m.h2 != null and m.h2.in_saddle() else Vector2(0, -32) + to_hero * Vector2(12, 10)))
	Scene.shaft(m, 0.07)
	_shadow(s)
	_pool(m, s, list, i)
	_ring_fire(s, list, L)
	_his_shade(m, s, list, i, L)
	_line_clear(m, list, i)
	Shade.Forge.called(m)


## HIS SHADOW, thrown by the light (from the upper left): the very picture shown, laid down on the floor.
## HIS LINE STANDS CLEAR of the ring of his staff, and of his shade's: moved aside by no more than it must be (monster.gd say_off).
static func _line_clear(m, list: String, i: int) -> void:
	if m.cine != null or m.h2 == null or m._said_t <= 0.0:
		m.set_meta("line_x", 0.0)
		if m.cine == null:
			m.say_off.x = 0.0
		return
	var all := bones("stone_" + list)
	var half: float = m.PF.width(m._said) * 0.5 + 5.0
	var y: float = -float(m._said_lift) + 4.0
	var rings: Array = []
	var signs: Array = []
	if not all.is_empty():
		var q: Array = all[mini(i, all.size() - 1)]
		rings.append(spun(Vector3(q[0], q[1], q[2]), m) * 0.5)
	if not m.h2.in_saddle():
		var P = load("res://scripts/act3/ws_anew_paint.gd")
		var t: float = float(m.h2.act["t"]) if m.h2.act != null and m.h2._id() == "wsboss:meld" else 0.0
		var h: Vector2 = (P.shade_hand(m, t, true) - P.K.at(m.world)) * 0.5
		rings.append(Vector2(h.x, minf(h.y - 50.0, -118.0)))
		if t > 0.0:
			# (never over the signs: neither where its fist swings its word up to between two blows, nor where what they made hangs)
			for b in P.AR.MELD["hits"]:
				signs.append((P.Forge.its(m, float(b) - 0.1) - P.K.at(m.world)) * 0.5)
			signs.append((P.Forge.one(m, float(P.AR.MELD["one"]) + 0.25) - P.K.at(m.world)) * 0.5)
	var was: float = m.get_meta("line_x", 0.0)
	var best := was
	var least := INF
	for k in range(-24, 25):
		var x := k * 6.0
		var bad := 0.0
		for r in rings:
			if absf(r.y - y) < 24.0 and absf(r.x - x) < half + 15.0:
				bad += 1000.0
		for r in signs:
			if absf(r.y - y) < 34.0 and absf(r.x - x) < half + 26.0:
				bad += 700.0
		var cost := bad + absf(x) + 0.6 * absf(x - was)
		if cost < least:
			least = cost
			best = x
	m.set_meta("line_x", best)
	# (said afresh, it stands there at once; after that it goes there)
	# (and drawn over all that stands or hangs: no hammer and no cloud covers a word of his)
	m.say_over = true
	if m._say_node != null:
		m._say_node.z_index = 52
	m.say_off.x = best if m._said_secs - m._said_t < 0.08 else roundf(lerpf(m.say_off.x, best, 0.2))


static func _shadow(s: Sprite2D) -> void:
	var sh = s.get_node_or_null("shade")
	if sh == null:
		sh = Sprite2D.new()
		sh.name = "shade"
		sh.centered = false
		sh.show_behind_parent = true
		sh.material = shade()
		s.add_child(sh)
	sh.visible = true
	sh.texture = s.texture
	sh.offset = s.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.5, 0.26), Vector2.ZERO)


## HIS STAFF'S LIGHT ON THE FLOOR: five torn steps of violet, laid on the flags; less of it the higher the stone is held.
const POOL := """
shader_type canvas_item;
render_mode blend_add;
uniform float strong = 0.8;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 q = (UV - 0.5) * 2.0;
	float d = length(q) + 0.16 * (h(at / vec2(5.0, 2.0)) - 0.5) + 0.1 * (h(at / vec2(13.0, 5.0)) - 0.5) + 0.02 * sin(TIME * 9.0);
	float e = floor((1.0 - d) * 5.6 * (0.75 + 0.25 * strong));
	if (e < 1.0) discard;
	vec3 c = e < 2.0 ? vec3(0.07, 0.02, 0.12) : e < 3.0 ? vec3(0.14, 0.04, 0.2) : e < 4.0 ? vec3(0.22, 0.07, 0.27) : e < 5.0 ? vec3(0.32, 0.12, 0.33) : vec3(0.44, 0.19, 0.38);
	COLOR = vec4(c * strong, 1.0);
}
"""
static var _pools: ShaderMaterial = null


static func _pool(m, s: Sprite2D, list: String, i: int) -> void:
	var g = s.get_node_or_null("fire_pool")
	var all := bones("stone_" + list)
	if all.is_empty() or (list == "death" and i > 72):
		if g != null:
			g.visible = false
		return
	if g == null:
		if _pools == null:
			_pools = ShaderMaterial.new()
			_pools.shader = Shader.new()
			_pools.shader.code = POOL
		g = Polygon2D.new()
		g.name = "fire_pool"
		g.polygon = PackedVector2Array([Vector2(-150, -75), Vector2(150, -75), Vector2(150, 75), Vector2(-150, 75)])
		g.uv = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
		g.show_behind_parent = true
		var im := Image.create(1, 1, false, Image.FORMAT_L8)
		im.fill(Color.WHITE)
		g.texture = ImageTexture.create_from_image(im)
		g.material = _pools
		s.add_child(g)
		s.move_child(g, 0)
	var q: Array = all[mini(i, all.size() - 1)]
	g.visible = true
	g.position = spun(Vector3(q[0], q[1], 0.0), m)
	g.scale = Vector2.ONE * clampf(0.86 - 0.0016 * float(q[2]), 0.56, 0.84)


## THE RUNE IN HIS RING BURNS: its own light laid over the picture (the list of colours cannot be brighter than a dot): a small hot middle, then two torn steps on the ring, his fist, his beard.
const RING := """
shader_type canvas_item;
render_mode blend_add;
uniform vec3 hue = vec3(1.0, 0.36, 0.6);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	float d = length((UV - 0.5) * 2.0) + 0.1 * (h(at / vec2(3.0, 4.0) + floor(TIME * 10.0)) - 0.5) + 0.03 * sin(TIME * 11.0);
	if (d > 1.0) discard;
	COLOR = vec4(d < 0.16 ? vec3(0.2, 0.15, 0.03) : d < 0.38 ? mix(hue, vec3(1.0, 0.62, 0.2), 0.4) * 0.16 : d < 0.68 ? hue * 0.12 : hue * 0.05, 1.0);
}
"""
static var _rings: ShaderMaterial = null


static func _ring_fire(s: Sprite2D, list: String, L: Array) -> void:
	var g = s.get_node_or_null("ring_fire")
	if list == "death":
		if g != null:
			g.visible = false
		return
	if g == null:
		if _rings == null:
			_rings = ShaderMaterial.new()
			_rings.shader = Shader.new()
			_rings.shader.code = RING
		g = Polygon2D.new()
		g.name = "ring_fire"
		g.polygon = PackedVector2Array([Vector2(-56, -56), Vector2(56, -56), Vector2(56, 56), Vector2(-56, 56)])
		g.uv = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
		var im := Image.create(1, 1, false, Image.FORMAT_L8)
		im.fill(Color.WHITE)
		g.texture = ImageTexture.create_from_image(im)
		g.material = _rings
		s.add_child(g)
	g.visible = true
	g.position = L[0][0]
	var c: Color = L[0][1]
	_rings.set_shader_parameter("hue", Vector3(c.r, c.g, c.b))


static var _shade: ShaderMaterial = null


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.03, 0.02, 0.08, 0.4 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
		_shade.set_meta("looks_up", true)
	return _shade


# --- HIS SHADE (“how about a large pink energy shade that looms above him and mimics his movements”; “I like the old shade better”) ---

## (how much greater than he: src/art/wsboss_anew.ts; when it rises in the boar's death, and when it is dragged back into him in his own)
const SHADE_SIZE := 2.35
const RISE := 3.15
const DIES: Dictionary = preload("res://scripts/act3/ws_anew_rules.gd").DEATH
## (how long it takes to gather again when a meld has gone off in his hands)
const GATHERS := 3.4
const Shade := preload("res://scripts/act3/ws_anew_shade.gd")


## How it stands, and at a meld what it does there: his own moves, half a heartbeat late (src/art/wsboss_anew_moves.ts SHADE_LATE); how it flies apart and gathers: ws_anew_shade.gd.
static func _his_shade(m, s: Sprite2D, list: String, i: int, L: Array) -> void:
	var t: float = float(i) / 30.0
	var a := 1.0
	var gone := 0.0
	var A: Dictionary = m.h2.a1 if m.h2 != null else {}
	match list:
		"foot", "hailstorm", "meldhigh", "spent":
			var u := float(A.get("clock", 99.0)) - float(A.get("brokenAt", -99.0))
			gone = 1.0 - smoothstep(0.25, GATHERS, u) if u < GATHERS else 0.0
			gone = maxf(gone, 0.9 * (1.0 - smoothstep(0.0, 1.3, float(A.get("clock", 99.0)))))
		"fall":
			gone = 1.0 - 0.6 * smoothstep(RISE, RISE + 2.0, t)
			a = 1.0 if t > RISE else 0.0
		"death":
			a = 1.0 if t < float(DIES["shade"][1]) else 0.0
		_:
			a = 0.0
	var foot := spun(Vector3(-52, -10, 4), m)
	var back := -1.0 if spun(Vector3(1, 0, 0), m).x >= 0.0 else 1.0
	if a <= 0.0 or gone > 0.985:
		Shade.show(s, null, Vector2.ZERO, 1.0, foot, null, "", 0.0, 0.0, back)
		return
	var art = m.mgr.figure_of(SHADE)
	if art == null:
		return
	art.keep_ms = KEEP_MS
	var meld := list == "hailstorm" or list == "meldhigh"
	var f: Dictionary = art.frame(m.face.x, m.face.y, list if meld else "foot", i if meld else (i / 3 if list == "foot" else floori(float(A.get("clock", 0.0)) * 5.0)) % art.count(0, "foot"), true)
	if list == "death":
		# (it stoops down over him, and is drawn in at his breast, thinner and smaller, till nothing of it is left)
		var e := t - float(DIES["shade"][0])
		if e > 0.0:
			f = art.frame(m.face.x, m.face.y, "death", clampi(floori(e * 15.0), 0, 19), true)
		var k := smoothstep(0.5, 1.1, e)
		var to := foot.lerp(Vector2(-2, -44), k)
		Shade.show(s, f["tex"], f["offset"] - foot, maxf(0.03, 1.0 - k), to, ink_of(SHADE), "own", 0.0, 1.0, back, L)
		return
	if meld and gone < 0.5:
		_up_for(m, s.global_position.y + f["offset"].y)
	Shade.show(s, f["tex"], f["offset"] - foot, 1.0, foot, ink_of(SHADE), "own", gone, a, back, L)


## Its hammer held up goes past the top of the picture where he looks down to the left: the picture goes up so far while it does (hero.gd look_want), the hero still in it.
static func _up_for(m, top: float) -> void:
	var h = m.mgr.hero
	if h == null or m.dead or m.world.distance_to(h.world) > 14.0:
		return
	var up: float = top - 6.0 + m.get_viewport_rect().size.y * 0.5 / maxf(0.1, h.look_zoom) - (h.position.y - 24.0)
	if up < 0.0:
		h.look_want = Vector2(0, maxf(up, -90.0))


# --- where a point of his own is on the screen, seen from the side he is painted from ---

const BF := preload("res://scripts/baked_figure.gd")
## (front, back, toward, frontL, sideL, backL, away, side: how far each is turned: src/art/facings_turn.ts EIGHT_VIEW)
const SPIN := [0.0, 90.0, -45.0, -90.0, -135.0, 180.0, 135.0, 45.0]


## (its pixels, half a game pixel)
static func spun(q: Vector3, m) -> Vector2:
	var a := deg_to_rad(SPIN[BF.eight_side(m.face.x, m.face.y)])
	var x := q.x * cos(a) - q.y * sin(a)
	var y := q.x * sin(a) + q.y * cos(a)
	var G := 0.8660254
	return Vector2(G * (x + y), G * 0.5 * (x - y) - q.z)


static var _bones := {}


static func bones(move: String) -> Array:
	if _bones.is_empty():
		_bones = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/wsboss_anew_bones.json"))
	return _bones.get(move, [])


# --- his entrance (boss_cines/wsboss.gd): the same scene on the greater pair, seen so much further off (tools/wsboss_anew_scene_bake.ts) ---

static func scene_dir() -> String:
	return "res://assets/ws_entrance_anew/" if WSBOSS_ANEW else "res://assets/ws_entrance/"


static func scene_big() -> float:
	return 1.17 if WSBOSS_ANEW else 1.0


# --- the pieces of his words and his melds, painted anew under today's names (tools/wsboss_anew_fx_bake.ts; ws_paint.gd _pic) ---

static var _things: Texture2D = null
static var _pics := {}


static func things() -> Texture2D:
	if _things == null:
		_things = load("res://assets/act3/wsboss_anew_things.png")
	return _things


static func pics() -> Dictionary:
	if _pics.is_empty():
		_pics = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/wsboss_anew_things.json"))
	return _pics


## What he may show next, held while he is near (monsters.gd): in the saddle his stand from the side he is seen from and the two beside it, his moves from the
## side he is seen from; his fall once he is low; on foot his stand, his blow, his rest, and his shade's.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	var foot: bool = m.h2 != null and not m.h2.in_saddle()
	var beside: Array = [here]
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		beside.append(m.art.side_of(f.x, f.y, true)[0])
	if foot:
		var sh = m.mgr.figure_of(SHADE)
		for l in ["foot", "hailstorm", "spent"]:
			for v in beside:
				m.art.want(l, v)
		sh.want("hailstorm", here)
		for v in beside:
			sh.want("foot", v)
		if int(m.h2.a1.get("highNext", 0)) != 0 or int(m.h2.a1.get("high", 0)) != 0:
			m.art.want("meldhigh", here)
			sh.want("meldhigh", here)
		if m.life < m.max_life * 0.12:
			m.art.want("death", here)
		return
	var id: String = m.h2._id() if m.h2 != null else ""
	var act = m.h2.act if m.h2 != null else null
	# (what is not wanted any more is let go of four times a second, not once: he and his shade with his words' pictures hold at most 45 MB)
	m.art._trimmed = mini(m.art._trimmed, Time.get_ticks_msec() - 750)
	# (turning, he passes sides he does not stay on: only what he stands on for a fifth of a second is fetched whole)
	if int(m.get_meta("on_side", -1)) != here:
		m.set_meta("on_side", here)
		m.set_meta("on_since", Time.get_ticks_msec())
	var stays: bool = Time.get_ticks_msec() - int(m.get_meta("on_since", 0)) > 200
	# (his boar's last run is due: nothing comes after it but its fall)
	if int(m.h2.a1.get("fallDue", 0)) != 0:
		m.art.want("charge" if id == "wsboss:charge" else "idle", here)
		if stays:
			for l in ["charge", "fall"]:
				m.art.want(l, here)
		return
	for v in (beside if act == null else [here]):
		m.art.want("idle", v)
	if id == "wsboss:charge" or id == "wsboss:wheel":
		# (it wheels right round: its next run is seen from the other side)
		var back: int = m.art.side_of(-m.face.x, -m.face.y, true)[0]
		m.art.want("charge" if id == "wsboss:charge" else "wheel", here)
		# (of the sides he sweeps past as he wheels no more than that; the rest, and the other side, once he stays on one and what he held before is gone)
		if stays:
			for l in ["charge", "wheel", "winded"]:
				m.art.want(l, here)
				if act != null and float(act["t"]) > 0.7:
					m.art.want(l, back)
	elif stays and (act == null or float(act["t"]) > float(m.h2.acts()[act["i"]]["long"]) - 0.9):
		for l in ["charge", "gore", "stomp", "power", "flame", "frost", "lightning", "poison"]:
			m.art.want(l, here)
	if m.life < m.max_life * 0.6 and stays:
		m.art.want("fall", here)
		m.art.want("foot", here)
