## THE QUEEN OF THE HIGH CITY'S ENTRANCE (floor 18, the Mirror Hall), for boss_cine.gd: SHE IS BEHIND YOU, BUT ONLY IN THE GLASS (its art:
## src/art/glass_queen_entrance.ts, baked by tools/bake_gqueen_entrance.ts). Behind GQUEEN_INTRO, off: `--gqueenintro=1`.
## HER HALL IS EMPTY as you come (`wait`): she is not to be seen in it from the moment the floor is laid. He walks up to her great glass.
##   HE ALONE in it: his own image, turned as he turns, in his own light, on the hall's own floor. He believes in it; so do we.
##   SHE IS THERE, behind his image, her hand on its shoulder, as she speaks: "Looking-glass, Looking-glass". He looks round: nobody.
##   "On the wall": she looks from him to us. Then round him, to the inside of the glass, and THROUGH it, asking: her face, a hand on each side of
##   the frame, the whole of her; the glass bursts out past its frame with her; high over him, one hand on it still, the other raised, open.
##   SHE COMES DOWN, on the silence after "all?": her glass, and every glass in the hall after it, down the row, white and then black with cracks. In
##   none of them is there a hero. Her name; her fight's own stand. He has given ground all the while: five tiles.
## IT TOUCHES NOBODY. The cracks close in the fight's first second: her hall's own glasses are under them, untouched.
## THE HALL HAS ONE LAYING (assets/floor18): her glass at 133.2, 44.5, facing +x, at the head of the runner; the doorway he comes in by is four
## tiles up the same wall. Nothing stands between it and the camera. An image in it is as far behind it as its thing is before it, so
## he is seen in its middle standing as far along it as he is out from it: to its right on the screen, never before it.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var GQUEEN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const QN := preload("res://scripts/act3/gqueen.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const PF := preload("res://scripts/pixel_font.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/gqueen_entrance_times.gd")
const DIR := "res://assets/monsters"
const FIGURE := "gqueen_entrance"
## (SHE PAINTED ANEW, off: the same scene with the new figure in it: gqueen_anew.gd, src/art/gqueen_anew_entrance.ts)
const Anew := preload("res://scripts/gqueen_anew.gd")
## (her line as it is spoken: what of it is written, from when: her voice's own pauses)
const SAID := [[0.0, "Looking-glass,"], [1.02, "Looking-glass,"], [2.2, "on the wall,"], [3.48, "who in this land"], [4.62, "is the fairest"], [5.45, "of all?"]]
const LINE := "Looking-glass, Looking-glass, on the wall, who in this land is the fairest of all?"
## (between one glass and the next down the row)
const RUN := 0.095

const ENTRANCE := {
	"switch": "GQUEEN_INTRO",
	"wait": {"at": "gone", "clip": "idle"},
	"walk": {"to": "mark", "until": T.LINE - 0.55},
	"cam": "cam",
	"way": "door",
	"long": T.LONG,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 14.0,
	"open": [[T.FROM, T.LONG]],
	"flips": 2,
	## (she is in her glass, her line beside its frame)
	"line_gap": 115,
	"beats": [
		{"t": T.LINE, "do": "own", "fn": "her_line", "secs": 6.4, "says": true},
		{"t": T.FROM, "do": "clip", "clip": "scene", "from": 0.004},
		{"t": T.FACE - 0.12, "do": "own", "fn": "water"},
		{"t": T.BURST, "do": "own", "fn": "burst"},
		{"t": T.BURST, "do": "kick", "n": 2.5},
		{"t": T.CRACK - 0.95, "do": "name", "secs": 3.2, "at": 0.8},
		{"t": T.CRACK, "do": "sound", "name": "slam", "db": 2.0},
		{"t": T.CRACK, "do": "sound", "name": "shatter", "db": 0.0},
		{"t": T.CRACK, "do": "kick", "n": 9.0},
		{"t": T.CRACK + RUN * 1, "do": "own", "fn": "crack", "i": 1},
		{"t": T.CRACK + RUN * 2, "do": "own", "fn": "crack", "i": 2},
		{"t": T.CRACK + RUN * 3, "do": "own", "fn": "crack", "i": 3},
		{"t": T.CRACK + RUN * 4, "do": "own", "fn": "crack", "i": 4},
		{"t": T.CRACK + RUN * 5, "do": "own", "fn": "crack", "i": 5},
		{"t": T.CRACK + RUN * 6, "do": "own", "fn": "crack", "i": 6},
	],
}


static func _low(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


static func her_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	c.m._said = SAID[0][1]


## The glass giving, as water does.
static func water(c, _b) -> void:
	_low(c, "step_water", 0.0, 0.55)


static func burst(c, _b) -> void:
	_low(c, "break_glass", -7.0, 1.25)


## The next glass down the row: a little lower than the one before.
static func crack(c, b) -> void:
	_low(c, "mirror_crack", 1.0 - 1.2 * int(b["i"]), 1.12 - 0.09 * int(b["i"]))


static func scene_of(m):
	return m.get_meta("gqueen_scene") if m.has_meta("gqueen_scene") and is_instance_valid(m.get_meta("gqueen_scene")) else null


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.him_at if sc != null else c.hero.world


## The way in (the check): down the passage and through the hall's doorway, as he comes to it in the game.
static func door(_m) -> Dictionary:
	return {"from": Vector2(122.5, 40.5), "to": Vector2(143.0, 41.0)}


## HER HALL, EMPTY: she is before her glass, where her fight will begin, and not to be seen till she comes.
static func gone(m) -> Dictionary:
	if not GQUEEN_INTRO or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var F := QN.hall_frame(m.mgr.main)
	if F.is_empty() or not F["along_x"] or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, _figure()]):
		return {}
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, _figure()]))
	var sc := Scene.new()
	sc.m = m
	sc.F = F
	sc.glass = F["mirror"]
	sc.foot = Iso.to_screen(sc.glass.x, sc.glass.y)
	sc.him_at = sc.glass + sc.into * T.OUT - sc.along * T.ALONG
	sc.own_art = m.art
	sc.art = BakedFigure.new(DIR, _figure(), data["info"])
	sc.pics = data["pics"]
	sc.times = data["times"]
	m.art = sc.art
	m.set_meta("gqueen_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.glass + sc.into, "face": sc.into}


static func _figure() -> String:
	return Anew.SCENE if Anew.GQUEEN_ANEW else FIGURE


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: from the game's own view of him in to the two of them, him and himself; closer as she is there; with her as she comes out, and
## up to the whole of her; and out, as the first glass goes, to the whole row.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var him: Vector2 = c.hero.position + Vector2(0, -24)
	if sc == null:
		return {"at": him, "zoom": k}
	var t: float = c.t
	var b := _e(0.1, 1.5, t)
	var at := him.lerp(sc.foot + Vector2(36, -70), b)
	var z := lerpf(1.0, 2.35, b)
	b = _e(T.LINE - 0.1, T.WALL + 0.5, t)
	at = at.lerp(sc.foot + Vector2(34, -71), b)
	z = lerpf(z, 2.85, b)
	b = _e(T.ROUND + 0.2, T.FACE + 0.5, t)
	at = at.lerp(sc.foot + Vector2(40, -72), b)
	z = lerpf(z, 2.6, b)
	b = _e(T.BURST - 0.12, T.GREAT + 0.1, t)
	at = at.lerp(sc.foot + Vector2(66, -69), b)
	z = lerpf(z, 2.74, b)
	z += 0.12 * _e(T.GREAT, T.CRACK - 0.1, t)
	b = _e(T.CRACK + 0.04, T.CRACK + 0.5, t)
	at = at.lerp(sc.foot + Vector2(372, 8), b)
	z = lerpf(z, 1.16, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock: what is in each glass, she in the glass and he, how he stands and gives ground; and her fight's pictures
## given back to her, at the scene's end or cut short.
class Scene extends Node:
	const HEAL := 1.1
	var m
	var F: Dictionary
	var glass: Vector2
	var foot: Vector2
	var him_at: Vector2
	## (the way her glass faces, and along it, down the screen)
	var into := Vector2(1, 0)
	var along := Vector2(0, 1)
	var art
	var own_art
	var pics: Dictionary
	var times: Array
	var _made := {}
	var _part := {}
	var _barred := false
	var _given := false
	var _walking := false
	var _healed := 0.0
	var _t := -1.0

	func _ready() -> void:
		# (after the hero, the stage and her hall's glasses have set their own for the frame)
		process_priority = 60

	func part(i: int) -> Dictionary:
		if not _part.has(i):
			var f: Array = art._frames[i]
			var p: Dictionary = art._parts[int(f[5])]
			var x := AtlasTexture.new()
			x.atlas = art.sheets[int(f[0])]
			x.region = Rect2(f[1], f[2], f[3], f[4])
			_part[i] = {"tex": x, "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1))}
		return _part[i]

	## A picture among what stands, its foot's place `w`, as near the eye as `depth`.
	func stand(key: String, i: int, w: Vector2, depth: float) -> Sprite2D:
		var s: Sprite2D = _made.get(key)
		if s == null:
			s = Sprite2D.new()
			s.centered = false
			m.mgr.perils.stands.add_child(s)
			_made[key] = s
		s.visible = i >= 0
		if i < 0:
			return s
		var scr := Iso.to_screen(w.x, w.y)
		var f := part(i)
		Ink.wear(s, f["tex"])
		s.position = Vector2(scr.x, depth * 16.0)
		s.offset = Vector2(0, scr.y - depth * 16.0) + f["offset"]
		return s

	## A picture in her glass, cut to it; its foot at `at` from the glass's.
	func inside(key: String, i: int, a := 1.0, tint := Color.WHITE) -> Sprite2D:
		var s: Sprite2D = _made[key]
		s.visible = i >= 0 and a > 0.004
		if not s.visible:
			return s
		var f := part(i)
		Ink.wear(s, f["tex"])
		s.offset = f["offset"]
		s.position = _foot()
		s.modulate = Color(tint, a)
		return s

	func _foot() -> Vector2:
		return foot - (_made["mask"] as Sprite2D).position

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		if _given:
			_heal(dt)
			return
		var c = m.cine
		if c == null:
			# (the stage lets go of her as the scene ends: at its end the cracks close by themselves; cut short, all of it goes)
			_give_back()
			if _t < T.LONG - 0.1:
				_clear()
			return
		var P: Dictionary = QN.hall_of(m)
		if P.is_empty() or m.mgr.perils.stands == null:
			m._sprite.visible = false
			return
		_warm()
		var t: float = c.t if not c.waiting else -1.0
		_t = t
		if not c.waiting and not _barred:
			_barred = true
			m.mgr.hero.self_modulate.a = 0.0
		# (till she is out on the floor her pictures are the scene's own to show: her shadow comes with her, not before her)
		m._sprite.visible = t >= T.GREAT - 0.15 and str(m._list) == "scene"
		if t >= T.LINE and float(m._said_t) > 0.0:
			for q in SAID:
				if t - T.LINE >= float(q[0]):
					m._said = q[1]
			# (gone as she comes down)
			m._said_t = minf(m._said_t, maxf(0.001, T.CRACK - 0.02 - t))
			# (each piece of it beginning where the first did, beside her)
			if m._say_kept.has("at") and not bool(m._say_kept["at"]["tail"]) and float(m._say_kept["at"]["x"]) > 0.0:
				m._say_kept["at"]["x"] = 14.0 + (PF.width(m._said) + 10.0) / 2.0
		if not c.waiting:
			_him(t)
		_glass(t, P)
		_row(t, P)
		_lights(t)

	## (her fight's pictures, which nothing holds while these are on her, asked for ahead: her fight begins on them)
	func _warm() -> void:
		if own_art == null or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 30.0:
			return
		if own_art.name == Anew.DRAWN:
			Anew.warm(own_art)
		if own_art.near or own_art.deferred:
			own_art.fetch()
			own_art.collect()

	## A hole in the hall's dark for the frame (look.gd spot: game pixels).
	func light(at: Vector2, r: float, a: float) -> void:
		m.mgr.main.look.spot(at / 2.0, r / 2.0, a)

	func _lights(t: float) -> void:
		if t < 0.0:
			return
		var e := _e(0.3, 1.5, t)
		light(foot + Vector2(24, -50), lerpf(60.0, 150.0, e) + 90.0 * _e(T.FACE, T.GREAT, t), lerpf(0.0, 0.7, e) + 0.27 * _e(T.FACE, T.GREAT, t))
		if t >= T.CRACK:
			for n in range(1, 7):
				var k := t - T.CRACK - RUN * n
				if k > 0.0:
					var w: Vector2 = QN.pier_glass(F, (n - 1) * 2)[0]
					light(Iso.to_screen(w.x, w.y) + Vector2(0, -46), 125, 0.95)

	# --- him ---

	## HE BEFORE THE GLASS: square to it; his head turned and back; round to look for her, and back; and giving ground as she comes, his face to her.
	func _him(t: float) -> void:
		var h = m.mgr.hero
		if t < T.LINE - 0.55 and h.world.distance_to(him_at) > 0.13 and not (h.scene_pace <= 0.0 and t > 0.5):
			return
		var a := PI
		a -= 0.8 * _e(T.LINE - 0.75, T.LINE - 0.6, t) * (1.0 - _e(T.LINE - 0.3, T.LINE - 0.15, t))
		a -= PI * _e(T.LINE + 0.45, T.LINE + 0.85, t) * (1.0 - _e(T.WALL - 0.4, T.WALL - 0.1, t))
		var way := Vector2(cos(a), sin(a))
		if t >= T.FACE:
			way = (m.world - h.world).normalized()
		var to := Vector2.INF
		if t >= T.CRACK + 0.04:
			to = m.world + (glass + into * 6.0 - along * 1.5 - m.world).normalized() * 5.0
		elif t >= T.FACE + 0.1:
			to = him_at + (into * 1.6 - along * 1.15)
		_walking = to != Vector2.INF and h.world.distance_to(to) > 0.09 and t < T.LONG - 0.1
		if _walking:
			# (the game's own walk carries him, eyes off her; then he is shown as he goes: backward, his face to her)
			h.held = 0.0
			h.scene_pace = 1.0 if t >= T.CRACK else 0.6
			var g: Vector2 = Iso.to_screen(to.x, to.y) - Iso.to_screen(h.world.x, h.world.y)
			h.auto_dir = g.normalized()
		elif to != Vector2.INF:
			h.scene_pace = 0.0
			h.auto_dir = Vector2.ZERO
		h.face = way
		var was: float = h._t
		if _walking:
			h._t = 4000.0 - was
		h._show()
		h._t = was

	# --- her glass ---

	func _glass(t: float, P: Dictionary) -> void:
		var d := glass.x + glass.y
		if P.get("fx_talk") != null and is_instance_valid(P["fx_talk"]):
			P["fx_talk"].visible = false
		var mask := stand("mask", int(pics["mask"][0]), glass, d + 0.005)
		mask.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		# (made once, in the order they lie in)
		if not _made.has("back"):
			for k in ["back", "lit", "dark", "under", "his_light", "glow0", "glow1", "glow2", "glow3", "him", "over", "rings", "cracked", "white"]:
				var s := Sprite2D.new()
				s.centered = false
				if k == "his_light" or k.begins_with("glow"):
					s.material = Glow.added()
				mask.add_child(s)
				_made[k] = s
		inside("back", int(pics["clear"][0]))
		var lit := _e(T.FACE - 0.55, T.FACE, t)
		inside("lit", int(pics["lit"][0]), lit)
		inside("dark", int(pics["dark"][0]), _e(T.BURST - 0.02, T.BURST + 0.1, t))
		# SHE in it (by her own picture out of it, so that the two halves of her are always one)
		var ts := t
		if t >= T.FROM and str(m._list) == "scene":
			ts = T.FROM + float(m._anim_t)
		var i := -1
		if t >= T.LINE:
			i = 0
			while i + 1 < times.size() and float(times[i + 1]) <= ts + 0.001:
				i += 1
			if ts > float(times[-1]) + 0.05:
				i = -1
		var tint := Color(1.18, 1.16, 1.26).lerp(Color.WHITE, lit)
		inside("under", int(pics["under"][i]) if i >= 0 else -1, 1.0, tint)
		inside("over", int(pics["over"][i]) if i >= 0 else -1, 1.0, tint)
		inside("rings", int(pics["rings"][i]) if i >= 0 else -1)
		_himself(1.0 - lit, t)
		var since := t - T.CRACK
		inside("cracked", int(pics["cracked"][0]) if since >= 0.07 else -1)
		var white := 0.85 * (1.0 - _e(T.BURST, T.BURST + 0.22, t)) if t >= T.BURST and since < 0.0 else (1.0 - _e(0.07, 0.3, since) if since >= 0.0 else 0.0)
		inside("white", int(pics["mask"][0]), white)
		stand("frame", int(pics["frame"][0]), glass, d + 0.01)
		var oi := -1
		if t >= T.FROM and not m._sprite.visible and str(m._list) == "scene":
			oi = art._lists[0][1][clampi(floori(float(m._anim_t) * 30.0), 0, art._lists[0][1].size() - 1)]
		stand("out", oi, glass + into, d + 1.0)
		var bi := floori((ts - T.BURST) * 30.0)
		stand("burst", int(pics["burst"][bi]) if bi >= 0 and bi < (pics["burst"] as Array).size() else -1, glass, d + 0.02)

	## HIS OWN IMAGE: as far behind the glass as he is before it, turned as a mirror turns him, whichever hero he is and whatever he is doing. A
	## picture turned over left for right shows one who faces (x, y) as facing (y, x), his hands changed over: so the one that a mirror facing
	## +x shows of him is his picture facing (y, -x), turned over.
	func _himself(a: float, t: float) -> void:
		var h = m.mgr.hero
		var q: Vector2 = h.world - glass
		var s: Sprite2D = _made["him"]
		var on := a > 0.004 and t >= -0.5 and q.x > 0.1 and q.length() < 9.0
		s.visible = on
		_made["his_light"].visible = on
		for n in 4:
			_made["glow%d" % n].visible = false
		if not on:
			return
		var at := _foot() + Iso.to_screen(-q.x, q.y)
		var face: Vector2 = h.face
		var side: int = h._side
		h.face = Vector2(face.y, -face.x)
		h._show()
		var from: Sprite2D = h._sprite
		Ink.wear(s, from.texture)
		s.offset = from.offset
		s.scale = from.scale * Vector2(-1, 1)
		s.position = at
		s.modulate = Color(0.88, 0.92, 1.08, a)
		# (his light on the floor of the glass, and what glows of him or in his hand)
		var L: Sprite2D = _made["his_light"]
		L.texture = Glow.tex()
		L.scale = Vector2(120, 62) / L.texture.get_size()
		L.position = at - Vector2(60, 31)
		L.modulate = Color(0.35, 0.9, 1.0, 0.5 * a)
		var p: Dictionary = h._shown.get("part", {}) if h._shown is Dictionary else {}
		var n := 0
		for g in p.get("lights", []):
			if n >= 4:
				break
			var gs: Sprite2D = _made["glow%d" % n]
			n += 1
			var r: float = float(g["r"]) * 2.0
			gs.visible = true
			gs.texture = Glow.tex()
			gs.scale = Vector2.ONE * r * 2.0 / gs.texture.get_size().x
			gs.position = at + Vector2(-(float(g["x"]) - float(p["ax"])) * 2.0, (float(g["y"]) - float(p["ay"])) * 2.0) - Vector2(r, r)
			gs.modulate = Color(Color(str(g["color"])), float(g.get("a", 0.5)) * a)
		h.face = face
		h._side = side
		var was: float = h._t
		if _walking:
			h._t = 4000.0 - was
		h._show()
		h._t = was

	# --- the row ---

	func _row(t: float, P: Dictionary) -> void:
		for n in range(1, 7):
			var i := (n - 1) * 2
			var k := t - T.CRACK - RUN * n
			if k < 0.0:
				continue
			var w: Vector2 = QN.pier_glass(F, i)[0]
			stand("hall%d" % i, int(pics["hall"][i]), w, w.x + w.y + 0.01)
			var s := stand("flash%d" % i, int(pics["hallMask"][0]), w, w.x + w.y + 0.02)
			s.modulate.a = 1.0 - _e(0.07, 0.3, k)
		_hide(P)

	## (her hall's own glasses, under those of the scene that stand in their places)
	func _hide(P: Dictionary) -> void:
		for i in 12:
			var s = P.get("fx_glass%d" % i)
			if s != null and is_instance_valid(s) and _made.has("hall%d" % i):
				s.visible = false

	# --- its end ---

	func _give_back() -> void:
		if _given:
			return
		_given = true
		var h = m.mgr.hero
		if _barred and is_instance_valid(h):
			h.self_modulate.a = 1.0
			h.scene_pace = 0.0
			h.auto_dir = Vector2.ZERO
		m.art = own_art
		m._sprite.visible = true
		m._list = ""
		m._set_list("idle", true)
		m._show()

	## The cracks closing, the hall's own glasses under them.
	func _heal(dt: float) -> void:
		_healed += dt
		var a := 1.0 - _e(0.35, HEAL, _healed)
		if a <= 0.0:
			_clear()
			return
		if _made.has("burst"):
			_made["burst"].visible = false
		for k in _made:
			var s: Sprite2D = _made[k]
			if s.get_parent() != _made.get("mask"):
				s.self_modulate.a = a if k != "mask" else 1.0
			if k == "white" or k.begins_with("flash"):
				s.visible = false
		if _made.has("cracked"):
			_made["cracked"].modulate.a = a
			for k in ["back", "lit", "dark", "under", "his_light", "him", "over", "rings"]:
				_made[k].visible = false

	func _clear() -> void:
		if not _given and is_instance_valid(m):
			_give_back()
		for k in _made:
			if is_instance_valid(_made[k]):
				_made[k].queue_free()
		_made.clear()
		if is_instance_valid(m) and m.has_meta("gqueen_scene"):
			m.remove_meta("gqueen_scene")
		queue_free()

	static func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)
