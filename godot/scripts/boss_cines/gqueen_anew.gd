## THE QUEEN OF GLASS COMES IN AS SHE FIGHTS (floor 18, with her new fight, act3/gqueen_fight.gd), for boss_cine.gd: the scene of boss_cines/gqueen.gd,
## SHE IS BEHIND YOU, BUT ONLY IN THE GLASS, with her fight's own body, glasses and train in it. Behind GQUEEN_ANEW_INTRO, off: with `--newfights`, or
## `--gqueenanewintro=1`. Its art: src/art/gqueen_fight_entrance.ts, baked by tools/bake_gqueen_fight_entrance.ts.
##   HE ALONE in her great glass: his own image, on the hall's own floor. SHE COMES UP BEHIND IT out of the dark, and her hand comes down on its shoulder:
##   one short line. He looks round: nobody. She turns from him to us, goes round him to the inside of the glass, and THROUGH it.
##   The glass goes out with her in slabs. High over him; and HER TRAIN comes last, wells up in the frame and fills it behind her.
##   SHE COMES DOWN: her glass and every glass after it down the row, white, then broken. The train pours over the sill and lies down where her fight has it.
## THE TRAIN is her fight's cloth (act3/gqueen_train.gd) from its first picture to its last: one in the glass, cut to it; one on the hall's floor, whose
## stations her fight's own takes over (`_give_back`). The glasses close again in the fight's first second: they are whole when she fights.
## SHE SAYS NOTHING FOR NOW: from T.SAY on a second and a half stand still, her hand on his shoulder, for one short line (`LINE`), when the owner has given it; its voice, a take up
## to T.SAY_LONG seconds long, is laid in at `her_line`.
extends RefCounted

static var GQUEEN_ANEW_INTRO := false

const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const QN := preload("res://scripts/act3/gqueen.gd")
const Things := preload("res://scripts/act3/gqueen_things.gd")
const Train := preload("res://scripts/act3/gqueen_train.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Anew := preload("res://scripts/gqueen_anew.gd")
const T := preload("res://scripts/gqueen_fight_entrance_times.gd")
const DIR := "res://assets/monsters"
const FIGURE := "gqueen_fight_entrance"
const LINE := ""
## (her voice for it, when there is one: assets/sound/<this>.mp3)
const VOICE := "gqueen_comes"
const RUN := 0.095
## (her train has filled the frame: `_cloth`)
const FULL := T.GREAT + 0.42

const ENTRANCE := {
	"switch": "GQUEEN_ANEW_INTRO",
	"wait": {"at": "gone", "clip": "idle"},
	"walk": {"to": "mark", "until": 1.95},
	"cam": "cam",
	"way": "door",
	"long": T.LONG,
	"breath": 1.4,
	"no_ring": true, "no_shadow": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 14.0,
	"open": [[T.COMES, T.LONG]],
	"flips": 2,
	"line_gap": 150,
	"beats": [
		{"t": T.COMES, "do": "own", "fn": "hers", "name": "gqueen_train_1", "db": -8.0},
		{"t": T.HAND - 0.02, "do": "own", "fn": "hand_down"},
		{"t": T.SAY, "do": "own", "fn": "her_line", "secs": T.SAY_LONG, "says": true},
		{"t": T.FROM, "do": "clip", "clip": "scene", "from": 0.004},
		{"t": T.FACE - 0.14, "do": "own", "fn": "hers", "name": "gqueen_freeze_1", "db": -4.0},
		{"t": T.BURST, "do": "own", "fn": "hers", "name": "gqueen_shatter_1", "db": 0.0},
		{"t": T.BURST, "do": "own", "fn": "hers", "name": "gqueen_fall_1", "db": -3.0},
		{"t": T.BURST, "do": "kick", "n": 5.0},
		{"t": FULL - 0.34, "do": "own", "fn": "hers", "name": "gqueen_lash_1", "db": -2.0},
		{"t": T.CRACK - 0.9, "do": "name", "secs": 2.9, "at": 0.8},
		{"t": T.CRACK, "do": "sound", "name": "slam", "db": 2.0},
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


## Her hand on his shoulder: one dull stroke, far down.
static func hand_down(c, _b) -> void:
	_low(c, "explode", -13.0, 0.62)


static func her_line(c, b) -> void:
	if LINE == "":
		return
	c.m.call_line(LINE, float(b["secs"]))
	if ResourceLoader.exists("res://assets/sound/%s.mp3" % VOICE):
		c.m.mgr.sfx.play_file(VOICE, 0.0)


## A sound of her fight's own (assets/sound/<name>.mp3).
static func hers(c, b) -> void:
	c.m.mgr.sfx.play_file(str(b["name"]), float(b["db"]))


## The next glass down the row: her fight's three furrows in turn, each a little further off.
static func crack(c, b) -> void:
	c.m.mgr.sfx.play_file("gqueen_furrow_%d" % ((int(b["i"]) - 1) % 3 + 1), -3.0 - float(b["i"]))


static func scene_of(m):
	return m.get_meta("gqueen_scene") if m.has_meta("gqueen_scene") and is_instance_valid(m.get_meta("gqueen_scene")) else null


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.him_at if sc != null else c.hero.world


static func door(_m) -> Dictionary:
	return {"from": Vector2(122.5, 40.5), "to": Vector2(143.0, 41.0)}


## HER HALL, EMPTY: she is before her glass, where her fight will begin, and not to be seen till she comes.
static func gone(m) -> Dictionary:
	if not GQUEEN_ANEW_INTRO or Anew.DRAWN != "gqueen_fight" or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var F := QN.hall_frame(m.mgr.main)
	if F.is_empty() or not F["along_x"] or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, FIGURE]):
		return {}
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, FIGURE]))
	var sc := Scene.new()
	sc.m = m
	sc.F = F
	sc.glass = F["mirror"]
	sc.foot = Iso.to_screen(sc.glass.x, sc.glass.y)
	sc.him_at = sc.glass + sc.into * T.OUT - sc.along * T.ALONG
	sc.own_art = m.art
	sc.art = BakedFigure.new(DIR, FIGURE, data["info"])
	for k in ["pics", "times", "hems", "shems"]:
		sc.set(k, data[k])
	m.art = sc.art
	m.set_meta("gqueen_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.glass + sc.into, "face": sc.into}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: in to the two of them, him and himself; closer as her hand comes down; with her as she comes; the whole of her and her train;
## and out, as the first glass goes, to the whole row.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var him: Vector2 = c.hero.position + Vector2(0, -24)
	if sc == null:
		return {"at": him, "zoom": k}
	var t: float = c.t
	var b := _e(0.1, 1.5, t)
	var at := him.lerp(sc.foot + Vector2(26, -74), b)
	var z := lerpf(1.0, 2.1, b)
	b = _e(T.COMES - 0.1, T.HAND + 0.6, t)
	at = at.lerp(sc.foot + Vector2(26, -77), b)
	z = lerpf(z, 2.32, b)
	b = _e(T.ROUND + 0.1, T.FACE + 0.4, t)
	at = at.lerp(sc.foot + Vector2(30, -78), b)
	z = lerpf(z, 2.36, b)
	b = _e(T.BURST - 0.05, T.GREAT + 0.1, t)
	at = at.lerp(sc.foot + Vector2(34, -80), b)
	z = lerpf(z, 2.14, b)
	z += 0.1 * _e(T.GREAT, T.CRACK - 0.1, t)
	b = _e(T.CRACK + 0.04, T.CRACK + 0.55, t)
	at = at.lerp(sc.foot + Vector2(300, 26), b)
	z = lerpf(z, 1.1, b)
	return {"at": at, "zoom": z * k}


## A train that is told where it lies (her fight's own cloth: act3/gqueen_train.gd), not drawn along by its rules.
class Cloth extends Train:
	func tell(dt: float) -> void:
		_t += dt
		_laid = true
		_mat.set_shader_parameter("blaze", sail)
		_mat.set_shader_parameter("glassy", glassy)
		_cloth.queue_redraw()
		queue_redraw()

	## (hung up, it hangs by where each station is told, not by her fight's sail)
	func _up(i: int) -> Array:
		return [P[i], Z[i], L[i]]


class Scene extends Node:
	const HEAL := 1.1
	var m
	var F: Dictionary
	var glass: Vector2
	var foot: Vector2
	var him_at: Vector2
	var into := Vector2(1, 0)
	var along := Vector2(0, 1)
	var art
	var own_art
	var pics: Dictionary
	var times: Array
	var hems: Array
	var shems: Array
	var _made := {}
	var _part := {}
	var _barred := false
	var _given := false
	var _walking := false
	var _healed := 0.0
	var _t := -1.0
	## (her train: in the glass, and out of it; how it lies on the floor when all is done)
	var inner: Cloth
	var outer: Cloth
	var rest: Cloth

	func _ready() -> void:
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
		return foot - (_made["mask"] as Node2D).position

	## One of her fight's own pictures (act3/gqueen_things.gd) at `w`: it, or its mask with things in it.
	func thing(key: String, name: String, w: Vector2, depth: float) -> Sprite2D:
		var s: Sprite2D = _made.get(key)
		if s == null:
			s = Things.sprite(m.mgr.perils.stands, name)
			var scr := Iso.to_screen(w.x, w.y)
			s.position = Vector2(scr.x, depth * 16.0)
			s.offset += Vector2(0, scr.y - depth * 16.0)
			_made[key] = s
		return s

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		if _given:
			_heal(dt)
			return
		var c = m.cine
		if c == null:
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
		m._sprite.visible = t >= T.GREAT - 0.15 and str(m._list) == "scene"
		if t >= T.SAY and float(m._said_t) > 0.0:
			m._said_t = minf(m._said_t, maxf(0.001, T.SAY + T.SAY_LONG - t))
		if c.waiting and m.world.distance_to(m.mgr.hero.world) > 30.0:
			return
		if not c.waiting:
			_him(t)
		_glass(t)
		_cloth(t, dt)
		_row(t)

	func _warm() -> void:
		if own_art == null or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 30.0:
			return
		Anew.warm(own_art)
		if own_art.near or own_art.deferred:
			own_art.fetch()
			own_art.collect()

	# --- him ---

	func _him(t: float) -> void:
		var h = m.mgr.hero
		if t < T.COMES - 0.1 and h.world.distance_to(him_at) > 0.13 and not (h.scene_pace <= 0.0 and t > 0.5):
			return
		var a := PI
		# (her hand on him: he starts, looks round for her: nobody; and back)
		a -= 0.5 * _e(T.HAND, T.HAND + 0.1, t) * (1.0 - _e(T.HAND + 0.3, T.HAND + 0.5, t))
		a -= PI * _e(T.HAND + 0.5, T.HAND + 0.8, t) * (1.0 - _e(T.TURN - 0.45, T.TURN - 0.15, t))
		var way := Vector2(cos(a), sin(a))
		if t >= T.FACE:
			way = (m.world - h.world).normalized()
		var to := Vector2.INF
		if t >= T.CRACK + 0.04:
			to = m.world + (glass + into * 6.0 - along * 1.5 - m.world).normalized() * 5.0
		elif t >= T.FACE + 0.1:
			to = him_at + (into * 1.7 - along * 0.9)
		_walking = to != Vector2.INF and h.world.distance_to(to) > 0.09 and t < T.LONG - 0.1
		if _walking:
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

	## (which of her pictures in the glass is up; -1: none)
	func _which(t: float) -> int:
		if t < T.COMES:
			return -1
		var i := 0
		while i + 1 < times.size() and float(times[i + 1]) <= t + 0.001:
			i += 1
		return i if t <= float(times[-1]) + 0.05 else -1

	func _glass(t: float) -> void:
		var d := glass.x + glass.y
		var mask := thing("mask", "mask_g", glass, d + 0.005)
		mask.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		if not _made.has("back"):
			for k in ["back", "lit", "dark", "sheen", "train", "shade", "under", "his_light", "glow0", "glow1", "glow2", "glow3", "him", "over", "edge", "cracked", "white"]:
				if k == "train":
					inner = Cloth.new()
					inner.position = -mask.position
					mask.add_child(inner)
					continue
				var s := Sprite2D.new()
				s.centered = false
				if k == "his_light" or k.begins_with("glow"):
					s.material = Glow.added()
				mask.add_child(s)
				_made[k] = s
			for k in ["sheen", "white", "dark", "lit"]:
				Things.wear(_made[k], "pane_g" if k == "sheen" else "mask_g")
				_made[k].position = _foot()
		inside("back", int(pics["clear"][0]))
		var ts := t
		if t >= T.FROM and str(m._list) == "scene":
			ts = T.FROM + float(m._anim_t)
		# (it gives where she leans on it: paler; and is black when it is out)
		_made["lit"].modulate = Color(0.55, 0.62, 1.0, 0.3 * _e(T.FACE - 0.5, T.FACE, t) * (1.0 - _e(T.BURST - 0.02, T.BURST, t)))
		_made["dark"].modulate = Color(0.02, 0.022, 0.075, 1.0 if t >= T.BURST else 0.0)
		_made["sheen"].modulate.a = lerpf(1.0, 0.36, _e(T.COMES, T.HAND, t)) if t < T.BURST else 0.0
		var i := _which(ts)
		var near := _e(T.COMES, T.HAND, t)
		var tint := Color(0.42, 0.46, 0.8).lerp(Color(1.04, 1.04, 1.08), near)
		inside("under", int(pics["under"][i]) if i >= 0 else -1, minf(1.0, near * 5.0), tint)
		inside("over", int(pics["over"][i]) if i >= 0 else -1, 1.0, tint)
		inside("edge", int(pics["edge"][i]) if i >= 0 else -1)
		# (as her hand leaves his shoulder his image goes, like breath off a pane: she comes through an empty glass)
		_himself(1.0 - _e(T.ROUND - 0.02, T.ROUND + 0.28, t), t)
		var since := t - T.CRACK
		inside("cracked", int(pics["cracked"][0]) if since >= 0.75 else -1, _e(0.75, 1.0, since))
		var white := 0.9 * (1.0 - _e(T.BURST, T.BURST + 0.16, t)) if t >= T.BURST and since < 0.0 else 0.0
		_made["white"].modulate = Color(0.9, 0.94, 1.0, white)
		# (her gown stands on the floor of the glass: the dark under it)
		var sh: Sprite2D = _made["shade"]
		sh.visible = i >= 0 and t < T.FACE + 0.2
		if sh.visible:
			var hq: Array = hems[i]
			var hw := at_floor(float(hq[0]), float(hq[1]))
			sh.texture = Glow.tex()
			sh.scale = Vector2(84, 40) / sh.texture.get_size()
			sh.position = _foot() + Iso.to_screen(hw.x - glass.x, hw.y - glass.y) - Vector2(42, 20)
			sh.modulate = Color(0.0, 0.0, 0.04, 0.85 * near)
		var oi := -1
		if t >= T.FROM and not m._sprite.visible and str(m._list) == "scene":
			oi = art._lists[0][1][clampi(floori(float(m._anim_t) * 30.0), 0, art._lists[0][1].size() - 1)]
		stand("out", oi, glass + into, d + 1.0)
		var bi := floori((ts - T.BURST) * 30.0)
		var B: Array = pics["burst"]
		var s := stand("burst", int(B[mini(bi, B.size() - 1)]) if bi >= 0 and t < T.CRACK + 0.7 else -1, glass, d + 0.02)
		s.modulate.a = 1.0 - _e(T.CRACK + 0.2, T.CRACK + 0.7, t)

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
		var L: Sprite2D = _made["his_light"]
		L.texture = Glow.tex()
		L.scale = Vector2(120, 62) / L.texture.get_size()
		L.position = at - Vector2(60, 31)
		L.modulate = Color(0.35, 0.9, 1.0, 0.4 * a)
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

	# --- her train ---

	## A place of the picture's (her lengths before her glass, to its left, up): on the floor.
	func at_floor(x: float, y: float) -> Vector2:
		return glass + (into * x - along * y) * Train.LEN

	func _hem(t: float) -> Array:
		if t < T.FROM:
			return hems[maxi(0, _which(t))]
		return shems[clampi(roundi((t - T.FROM) * 30.0), 0, shems.size() - 1)]

	## HOW IT LIES WHEN ALL IS DONE: from her back round and down along the foot of her glass, broad to the eye, each link bent no more than her
	## fight's own rules let it (act3/gqueen_train.gd `_most`, `_room`): so that it goes on lying so as they take it over.
	func _lies(root: Vector2) -> void:
		if not rest._laid:
			rest._lay(root, -into)
		rest.through = []
		var a: float = Train._most(1) * 0.97
		rest.P[0] = root
		rest.W[0] = -into
		for i in range(1, Train.LINKS + 1):
			if i > 1:
				a += clampf(deg_to_rad(104.0) - a, 0.0, Train._most(i) * 0.8)
			rest.W[i] = (-into).rotated(-a)
			rest.P[i] = rest.P[i - 1] + rest.W[i] * Train.LINK
		rest._room(1.0)

	## IN THE GLASS, while she stands behind him: laid from her back round over the floor beside her toward the glass, all of it to be seen, its torn hem too.
	func _curls(root: Vector2) -> void:
		if not inner._laid:
			inner._lay(root, along)
		inner._at = (-into).angle()
		inner.P[0] = root
		for i in range(0, Train.LINKS + 1):
			inner.W[i] = along.rotated(deg_to_rad(16.0 - 9.5 * i))
			if i > 0:
				inner.P[i] = inner.P[i - 1] + inner.W[i] * Train.LINK * 0.92
			inner.Z[i] = 0.0
			inner.L[i] = Train.wide(i) * 0.72
			inner.R[i] = Train.wide(i) * 0.72

	func _cloth(t: float, dt: float) -> void:
		var on := t >= T.COMES and _made.has("back")
		inner.visible = on
		if not on:
			return
		if outer == null:
			var st: Node = m.mgr.perils.stands
			outer = Cloth.new()
			outer.map = m.mgr.map
			outer.lit_by(m.mgr.main.look.anew if m.mgr.main.look != null else null)
			st.get_parent().add_child(outer)
			st.get_parent().move_child(outer, st.get_index())
			rest = Cloth.new()
			rest.map = m.mgr.map
			rest.visible = false
			outer.add_child(rest)
		var h := _hem(t)
		var root := at_floor(float(h[0]), float(h[1]))
		var back := (-into).rotated(-deg_to_rad(float(h[3])))
		if t < T.FACE + 0.1:
			# (in the glass: it goes after her as in her fight, in a hall of its own; laid broad to the eye as she comes)
			if t < T.ROUND:
				_curls(root)
				inner.tell(dt)
			else:
				# (as she goes round him it is drawn after her: out of the way it lay into the way her fight's rules drag it)
				if not rest._laid:
					rest.through = [glass + into * 99.0, into]
					rest._lay(root, (-into + along * 0.5).normalized())
				rest.go(dt, root, back, float(h[2]) * Train.HIGH)
				var k := _e(T.ROUND, T.FACE - 0.05, t)
				_curls(root)
				for i in Train.LINKS + 1:
					inner.P[i] = inner.P[i].lerp(rest.P[i], k)
					inner.Z[i] = lerpf(inner.Z[i], rest.Z[i], k)
					inner.L[i] = lerpf(inner.L[i], rest.L[i], k)
					inner.R[i] = lerpf(inner.R[i], rest.R[i], k)
					inner.W[i] = inner.W[i].slerp(rest.W[i], k).normalized()
				inner.tell(dt)
			outer.visible = false
			return
		# WELLING UP IN THE FRAME behind her, station after station, till it fills it; then over the sill and down, and it lies.
		outer.visible = true
		outer.through = [glass, -into]
		var N: int = Train.LINKS
		if t > T.CRACK - 0.1:
			_lies(at_floor(maxf(float(h[0]), 14.0), float(h[1])))
		for i in N + 1:
			var u := float(i) / N
			var up := _e(T.BURST - 0.1 + 0.3 * u, T.GREAT + 0.12 + 0.3 * u, t)
			var hang_w := glass - into * (0.04 + 0.1 * sin(u * 5.0 + t * 2.0) * u)
			var hang_z := 1.0 + 158.0 * maxf(0.0, u - 1.0 / N) + 3.0 * sin(t * 7.0 - u * 6.0) * u
			var from_p: Vector2 = inner.P[i]
			var from_z: float = inner.Z[i]
			if not inner.has_meta("was"):
				inner.set_meta("was", [inner.P.duplicate(), inner.Z.duplicate(), inner.L.duplicate(), inner.W.duplicate()])
			var was: Array = inner.get_meta("was")
			from_p = was[0][i]
			from_z = was[1][i]
			var p := from_p.lerp(hang_w, up)
			var z := lerpf(from_z, hang_z, up)
			var wide := lerpf(was[2][i], 0.5 if i == 0 else 1.66, up)
			var w: Vector2 = (was[3][i] as Vector2).slerp(-into, up).normalized()
			# (over the sill, the foot of it first)
			var down := _e(T.CRACK - 0.02 + 0.42 * u, T.CRACK + 0.42 + 0.5 * u, t)
			if down > 0.0 and rest._laid:
				p = p.lerp(rest.P[i], down)
				z = lerpf(z, 0.0, down * down) + 16.0 * sin(PI * down) * (1.0 - u * 0.5)
				wide = lerpf(wide, rest.L[i], down)
				w = w.slerp(rest.W[i], down).normalized()
			if i == 0:
				p = root
				z = float(h[2]) * Train.HIGH
			for c in [inner, outer]:
				if not c._laid:
					c._lay(root, -into)
				c.P[i] = p
				c.Z[i] = z
				c.L[i] = wide
				c.R[i] = wide
				c.W[i] = w
		var blaze := 0.55 * _e(T.GREAT - 0.1, T.GREAT + 0.2, t) * (1.0 - _e(T.CRACK, T.CRACK + 0.7, t))
		inner._mat.set_shader_parameter("blaze", blaze)
		for c in [inner, outer]:
			c._t += dt
			c._mat.set_shader_parameter("blaze", blaze)
			c.queue_redraw()
			c._cloth.queue_redraw()

	# --- the row ---

	func _row(t: float) -> void:
		for n in range(1, 6):
			var i := n - 1
			var k := t - T.CRACK - RUN * n
			if k < 0.0:
				continue
			var w: Vector2 = preload("res://scripts/act3/gqueen_fight_marks.gd").hall_place(F, i)
			# (as her fight breaks them: no two alike, the board behind)
			thing("hall%d" % i, "gone%d_p" % (i % 5), w, w.x + w.y + 0.01)
			var s := thing("flash%d" % i, "mask_p", w, w.x + w.y + 0.02)
			s.modulate = Color(0.95, 0.97, 1.0, 1.0 - _e(0.07, 0.3, k))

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
		# (her fight's own train takes over, lying as this one lies)
		if outer != null and _t >= T.LONG - 0.1:
			if m.h2.train == null or not is_instance_valid(m.h2.train):
				m.h2.shown(m)
			var tr = m.h2.train
			if tr != null and is_instance_valid(tr):
				for k in ["P", "Z", "L", "R"]:
					tr.set(k, outer.get(k).duplicate())
				tr.W = outer.W.duplicate()
				tr._laid = true
				tr._at = (-into).angle()
				tr.visible = true
		for c in [inner, outer]:
			if c != null and is_instance_valid(c):
				c.queue_free()
		inner = null
		outer = null

	## Whole again: the slabs fade into the glasses of her fight, which stand under them.
	func _heal(dt: float) -> void:
		_healed += dt
		var a := 1.0 - _e(0.35, HEAL, _healed)
		if a <= 0.0:
			_clear()
			return
		for k in _made:
			var s: Sprite2D = _made[k]
			if k == "white" or k == "burst" or k == "out" or k.begins_with("flash"):
				s.visible = false
			elif s.get_parent() != _made.get("mask"):
				s.modulate.a = a if k != "mask" else 1.0
		if _made.has("cracked"):
			_made["cracked"].modulate.a = a
			_made["dark"].modulate.a = a
			for k in ["back", "lit", "shade", "under", "his_light", "him", "over", "edge", "sheen"]:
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
