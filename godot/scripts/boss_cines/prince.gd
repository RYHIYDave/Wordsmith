## THE PRINCE'S ENTRANCE (floor 17, the Black Room), for boss_cine.gd: HE OFFERS YOU HIS MASK (its art: src/art/prince_scene.ts,
## prince_entrance.ts and prince_mask.ts, baked by tools/bake_prince_entrance.ts). PRINCE_INTRO, on: `--princeintro=0` for a run without.
## HE WALTZES ALONE as you come (`wait`): from the moment the floor is laid, in a window's red light, a step to each tick of the ebony clock,
## his arms round nobody. But on the lit floor his shadow has a lady in its arms, turn for turn.
##   THE CLOCK STRIKES, once. He stops dead, his coat running on round him, and his mask comes round to you. He bows, and out of the bow a
##   second mask lies on his palm; her shadow drops a curtsey and goes out of the light. "No mask? Then wear mine." He tosses it: it turns
##   over once, smiles, turns its hollow side and closes over us: the dark, and through its two eyes, him, his rapier raised to his face. The
##   clock strikes. He lunges, straight at our eye, and the mask splits in two. In the room its halves rock on the floor at your feet; he
##   stands as his fight has him; his name.
## IT TOUCHES NOBODY. The clock's own chimes (act3/masque.gd) are held off through it and given back however it ends.
## WHERE: floor 17 has one laying. The room is 114 to 134 by 24 to 41; the clock against its west wall (114.5, 33.5); the hero comes in by the
## west door (y 29 to 31). No wall stands between him and the eye, and the clock, the hero and he are in one frame, left to right.
## HIS PICTURES HERE ARE FIGURES OF THEIR OWN (prince_entrance, prince_entrance_props), let go of as his fight begins: his fight's not touched.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var PRINCE_INTRO := true

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/prince_entrance_times.gd")
## (HE PAINTED ANEW, off: the same scene with the new figure in it: prince_anew.gd)
const PrinceAnew := preload("res://scripts/prince_anew.gd")
const DIR := "res://assets/monsters"

## The foot of the window whose light he dances in; where he waltzes; where the hero stands for it.
const WINDOW := Vector2(116.1, 24.0)
const SPOT := Vector2(120.5, 28.2)
## (lower on the screen than he: his line passes over the hero's head)
const MARK := Vector2(118.2, 33.2)

## (seconds from the clock's stroke) his line, so that "mine" (2.12 s into the take) falls as the mask closes over us; when it has; the
## point at our eye, and the mask in two; his fight
const OVER_US := T.LETGO + 22.0 / 30.0
const LINE := OVER_US - 2.14
const SPLIT := OVER_US + T.HIT + 0.034
const OVER := SPLIT + 1.3

const ENTRANCE := {
	"switch": "PRINCE_INTRO",
	"wait": {"at": "alone", "clip": "waltz", "min_lead": 0.8},
	"walk": {"to": "mark", "until": 0.5},
	"cam": "cam",
	"long": OVER,
	"breath": 1.2,
	"no_ring": true,
	"zoom": 1.7, "ease": 7.0, "line_beside": 14.0, "line_gap": 75.0,
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "offer", "from": 0.004},
		{"t": 0.0, "do": "sound", "name": "clock_chime", "db": 0.0},
		{"t": 0.03, "do": "sound", "name": "step_wood", "db": 4.0},
		{"t": 0.05, "do": "sound", "name": "dodge", "db": -7.0},
		{"t": T.BOW + 0.05, "do": "sound", "name": "whirl", "db": -13.0},
		{"t": LINE, "do": "line", "secs": 2.4, "says": true},
		{"t": T.LETGO - 0.03, "do": "sound", "name": "punchWhoosh", "db": -9.0},
		{"t": T.LETGO + 0.42, "do": "sound", "name": "mirror_swing", "db": -6.0},
		{"t": SPLIT - 0.72, "do": "name", "secs": 3.0, "at": 0.8},
	],
}


static func mark(_c) -> Vector2:
	return MARK


static func scene_of(m):
	return m.get_meta("prince_scene") if m.has_meta("prince_scene") and is_instance_valid(m.get_meta("prince_scene")) else null


static func figure(name: String):
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	return BakedFigure.new(DIR, name, data["info"])


## (for boss_cine.gd wait: the list he waits in is of the figure this scene brings, whether his fight's own has one of that name or not)
static func own_figure() -> void:
	pass


## HE DANCES, as the floor is laid.
static func alone(m) -> Dictionary:
	if not PRINCE_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	if not m.mgr.map.walkable(floori(SPOT.x), floori(SPOT.y)) or not preload("res://scripts/ink.gd").words_here(DIR + "/prince_entrance.json"):
		return {}
	var own = load("res://scripts/boss_cines/prince.gd")
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.masque = m.mgr.main.masque
	sc.at = Iso.to_screen(SPOT.x, SPOT.y)
	sc.own_art = m.art
	# (HIS NEW FIGHT, off: its body here too, a fifth larger, in the great cloak: src/art/prince_fight_entrance.ts)
	var who := PrinceAnew.ENTRANCE_FIGHT if PrinceAnew.PRINCE_ANEW and PrinceAnew.PRINCE_FIGHT else "prince_anew_entrance" if PrinceAnew.PRINCE_ANEW else "prince_entrance"
	sc.props = own.figure(who + "_props")
	sc.pics = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s_props.json" % [DIR, who]))["pics"]
	m.art = own.figure(who)
	if PrinceAnew.PRINCE_ANEW:
		sc.palms = []
		for q in JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, who]))["palm"]:
			sc.palms.append(Vector2(q[0], q[1]))
	m.set_meta("prince_scene", sc)
	m.mgr.add_child(sc)
	return {"at": SPOT, "face": MARK - SPOT}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: the clock, the hero, him and the shadows on the floor, wide; in for the bow, her curtsey still in it; close as he lets the mask
## go; and, cut to behind the mask, the two of them and its halves.
static func cam(c, V: Vector2) -> Dictionary:
	var out := _cam(c, V)
	# (HE PAINTED ANEW is a quarter taller, and his plume stands over him: the eye a little higher and further off)
	if PrinceAnew.PRINCE_ANEW:
		# (and as his fight's own begins, his blade up beside him, a little more)
		var end: bool = c.t > OVER_US
		out["zoom"] = float(out["zoom"]) * (0.8 if end else 0.95)
		out["at"] = Vector2(out["at"]) + Vector2(0, -40 if end else -20)
		# (his NEW FIGHT's figure, PRINCE_FIGHT, is a fifth larger again and has a cloak: further off for it)
		if not end and PrinceAnew.PRINCE_FIGHT:
			out["zoom"] = float(out["zoom"]) * 0.88
			out["at"] = Vector2(out["at"]) + Vector2(16, -12)
		if end and PrinceAnew.PRINCE_FIGHT:
			out["zoom"] = float(out["zoom"]) * 0.85
			out["at"] = Vector2(out["at"]) + Vector2(0, -8)
	return out


static func _cam(c, V: Vector2) -> Dictionary:
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var him: Vector2 = Iso.to_screen(SPOT.x, SPOT.y)
	if t > OVER_US + 0.05:
		var q := _e(SPLIT, OVER, t)
		return {"at": (c.hero.position + him) / 2.0 + Vector2(0, -26), "zoom": lerpf(2.5, 2.2, q) * k}
	var clock: Vector2 = Iso.to_screen(114.5, 33.5)
	var at := Vector2((clock.x + him.x) / 2.0 + 22.0, him.y + 20.0)
	var z := lerpf(1.7, 1.78, _e(-2.5, 0.0, t))
	var b := _e(0.5, 1.4, t)
	at = at.lerp(him + Vector2(-92, 20), b)
	z = lerpf(z, 2.0, b)
	b = _e(T.LETGO - 0.55, T.LETGO + 0.05, t)
	at = at.lerp(him + Vector2(-104, -22), b)
	z = lerpf(z, 2.6, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock; and his fight's pictures given back to him behind the mask, or cut short.
class Scene extends Node:
	const STEP := T.ROUND / 4.0
	var m
	var look
	var masque
	var at: Vector2
	var own_art
	var props
	var pics: Dictionary
	var palms: Array = T.PALM
	var given := false
	var _light: Sprite2D
	var _shade: Sprite2D
	var _gleam: Sprite2D
	var _over: CanvasLayer
	var _dark: ColorRect
	var _fly: Sprite2D
	var _view: Sprite2D
	var _seen: Sprite2D
	var _in: Array = []
	var _whole: Sprite2D
	var _halves: Array = []
	var _held := false
	var _voice: Array = []
	var _beat := -1
	var _did := {}
	var _t := -99.0

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50

	func pic(key: String, i: int) -> Dictionary:
		var f: Array = props._frames[int(pics[key][i])]
		var p: Dictionary = props._parts[int(f[5])]
		var tex := AtlasTexture.new()
		tex.atlas = props._sheet(int(f[0]))
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * float(p["density"])}

	func show_pic(s: Sprite2D, key: String, i: int) -> void:
		i = clampi(i, 0, (pics[key] as Array).size() - 1)
		if s.has_meta("now") and s.get_meta("now") == [key, i]:
			return
		s.set_meta("now", [key, i])
		var f := pic(key, i)
		Ink.wear(s, f["tex"])
		s.offset = f["offset"]

	func put(layer: Node, key: String, i: int, where: Vector2) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.position = where
		show_pic(s, key, i)
		layer.add_child(s)
		return s

	## (a sound of the scene's own, once, at a pitch)
	func say(what: String, name: String, db: float, pitch := 1.0) -> void:
		if _did.has(what):
			return
		_did[what] = true
		_play(name, db, pitch)

	func _play(name: String, db: float, pitch: float) -> void:
		var sfx = m.mgr.sfx
		sfx.last_player = null
		sfx.play(name, db)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = pitch

	func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not is_instance_valid(m.cine):
			_clear()
			return
		var c = m.cine
		if _light == null:
			_light = put(look.flat_layer, "light", 0, Iso.to_screen(WINDOW.x, WINDOW.y))
			_shade = put(look.flat_layer, "dance", 0, _light.position)
		# (his fight's pictures asked for while the hero is yet to come to him)
		if own_art != null and not given:
			own_art.fetch()
			own_art.collect()
		var t: float = c.t
		_floor(t if not c.waiting else -1.0)
		if PrinceAnew.PRINCE_ANEW:
			# (his line clear of his hands: he is broader)
			m.say_beside = 24.0 if PrinceAnew.PRINCE_FIGHT else 22.0
		if c.waiting or t < 0.0:
			_waltz(c)
			_read_ahead()
			if not c.waiting:
				_hold_clock()
			_lamps(1.0)
			return
		_hold_clock()
		if t >= OVER - 0.001:
			_clear()
			return
		_strikes(t)
		if t < OVER_US:
			show_pic(_shade, "leave", int(t * 15.0))
			_offer(t)
		elif not given:
			_give_back()
			_shade.visible = false
		_ticks(t)
		_mask(t, c)
		_after(t, c)
		_t = t
		var left := 1.0 - _e(SPLIT + 0.55, OVER - 0.05, t)
		_light.modulate.a = left
		_lamps(left)

	## THE FLOOR IS HIS FIGHT'S FROM THE FIRST (masque_anew.gd `black_room`): the windows' lanes on the dark polished marble, his cloak's light under him, hottest as he turns. The lane of
	## the window he dances by is away: it is the great pane he dances in (`_light`); it comes home as that goes.
	func _floor(t: float) -> void:
		var place = m.mgr.main.prison_anew if m.mgr != null and m.mgr.main != null else null
		if not PrinceAnew.PRINCE_ANEW or not PrinceAnew.PRINCE_FIGHT or place == null or not place.has_method("told"):
			return
		place.fought(1.0)
		# (a room with one pane: no window's shape on its floor; he waltzes in the pane's own light, and his own shadow goes from him)
		if place.has_method("one_pane") and place.one_pane(6):
			for s in [_light, _shade]:
				if s != null:
					s.visible = false
		var hot := 0.8 if t < 0.0 else lerpf(0.8, 0.0, _e(0.15, 1.3, t))
		var u := fposmod(float(m._anim_t), T.ROUND) / T.ROUND * TAU
		var w: Vector2 = SPOT + (Vector2(cos(u), sin(u)) * 0.8 if t < 0.0 else (SPOT - MARK).normalized() * 0.9)
		place.told({"coat": Vector4(w.x, w.y, 0.55 + 0.6 * hot, 2.4 + 1.2 * hot), "feet": Vector4(SPOT.x, SPOT.y, m.mgr.hero.world.x, m.mgr.hero.world.y), "flare": PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]),
			"drained": 0.0, "night": 0.0, "aim_as": Vector4(0.0, -1.0, 0.0, -1.0), "rose": Vector4(0.0, 0.0, 0.0, -1.0), "away": Vector2(2.0, 1.0 if t < SPLIT + 0.55 else 1.0 - _e(SPLIT + 0.55, OVER - 0.05, t))})

	# --- the waltz ---

	func _waltz(_c) -> void:
		var u := fposmod(float(m._anim_t), T.ROUND)
		show_pic(_shade, "dance", int(u * 15.0) % (pics["dance"] as Array).size())
		var b := int(u / STEP) % 4
		if b != _beat:
			_beat = b
			var v: float = m.mgr.sfx.by_nearness(m.world.distance_to(m.mgr.hero.world), 8.0, 17.0)
			if v > 0.02:
				_play("ward_tick", -3.0 + linear_to_db(v), 0.62 if b % 2 == 0 else 0.54)
				_play("step_carpet", -9.0 + linear_to_db(v), 1.0)

	## The room's own dark let up where the light lies, on him, and on the clock.
	func _lamps(a: float) -> void:
		look.spot((at + Vector2(0, -34)) / 2.0, 92.0, 0.95 * a)
		look.spot((at + Vector2(0, -130)) / 2.0, 80.0, 0.6 * a)
		look.spot((at + Vector2(0, 86)) / 2.0, 90.0, 0.85 * a)
		look.spot((Iso.to_screen(114.5, 33.5) + Vector2(0, -64)) / 2.0, 72.0, 0.6 * a)

	# --- the clock: its own chimes held off; it strikes as the scene has it ---

	func _hold_clock() -> void:
		if _held or masque == null or not is_instance_valid(masque):
			return
		_held = true
		masque.set_process(false)

	func _free_clock() -> void:
		if not _held or masque == null or not is_instance_valid(masque):
			return
		_held = false
		masque.strike(float(masque._ring) > 0.0)
		masque.set_process(true)

	func _strikes(t: float) -> void:
		if masque == null:
			return
		if not _did.has("ring"):
			_did["ring"] = true
			masque.strike(true)
		elif t > 1.2 and not _did.has("rung"):
			_did["rung"] = true
			masque.strike(false)

	## (it ticks on through it all; from inside the mask, low and far)
	func _ticks(t: float) -> void:
		if t < 1.0 or t > SPLIT:
			return
		var b := int(t / STEP)
		if b != _beat:
			_beat = b
			var inside := t > OVER_US
			_play("ward_tick", -12.0 if inside else -6.0, 0.42 if inside else (0.62 if b % 2 == 0 else 0.54))

	# --- the mask on his palm: the brightest thing there ---

	## (where it lies on his palm, from his feet; Vector2.INF when it does not)
	func palm(t: float) -> Vector2:
		var i := roundi((t - T.PALM_FROM) * 30.0)
		return palms[i] if i >= 0 and i < palms.size() else Vector2.INF

	func _offer(t: float) -> void:
		var a := _e(T.PALM_FROM, T.HELD, t) * (1.0 - _e(T.LETGO - 0.06, T.LETGO, t))
		if a <= 0.0 or palm(t) == Vector2.INF:
			if _gleam != null:
				_gleam.visible = false
			return
		if _gleam == null:
			var Glow = load("res://scripts/figure_glow.gd")
			_gleam = Sprite2D.new()
			_gleam.texture = Glow.tex()
			_gleam.material = Glow.added()
			_gleam.z_index = 51
			_gleam.scale = Vector2.ONE * 78.0 / _gleam.texture.get_width()
			look.flat_layer.get_parent().add_child(_gleam)
		_gleam.visible = true
		_gleam.position = at + palm(t)
		_gleam.modulate = Color(1.0, 0.78, 0.36, 0.36 * a)

	# --- the mask in the air, over us, and what we see through it ---

	## (over everything the game has on the screen, whatever its shape: a dot of it so many of the screen's)
	func _dot(V: Vector2) -> float:
		return maxf(V.x / 633.0, V.y / 480.0)

	## READ AHEAD, while he waltzes: every sound of the scene, his voice, and the great pictures drawn once, too faint to be seen, so that
	## nothing halts when they come.
	const SOUNDS := ["ward_tick", "step_carpet", "clock_chime", "step_wood", "dodge", "whirl", "punchWhoosh", "mirror_swing", "door", "breeze", "atkSteel", "lunge", "break_wood", "mirror_crack"]
	var _ahead := 0

	func _read_ahead() -> void:
		_ahead += 1
		if _ahead <= SOUNDS.size():
			m.mgr.sfx._takes_of(SOUNDS[_ahead - 1])
		elif _ahead == SOUNDS.size() + 1:
			for f in m.mgr.voices()["voices"].get("prince", {}).values():
				for v in f:
					_voice.append(load("res://assets/voices/" + str(v)))
		elif _ahead == SOUNDS.size() + 2:
			_make_over()
			for s in _over.get_children():
				s.visible = true
				s.modulate.a = 0.004
		elif _ahead == SOUNDS.size() + 5:
			for s in _over.get_children():
				s.visible = s == _dark or s == _fly
				s.modulate.a = 1.0
			_over.visible = false

	func _make_over() -> void:
		if _over != null:
			return
		var mid: Vector2 = get_viewport().get_visible_rect().size / 2.0
		_over = CanvasLayer.new()
		_over.layer = 120
		add_child(_over)
		_dark = ColorRect.new()
		_dark.color = Color(0.012, 0.006, 0.02, 0.0)
		_dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_dark.set_anchors_preset(Control.PRESET_FULL_RECT)
		_over.add_child(_dark)
		_view = put(_over, "view", 0, mid)
		_seen = put(_over, "seen", 0, mid)
		_in = [put(_over, "inside", 0, mid), put(_over, "inside", 1, mid)]
		_whole = put(_over, "whole", 0, mid)
		_fly = put(_over, "flight", 0, mid)
		for s in [_view, _seen, _whole] + _in:
			s.visible = false

	func _mask(t: float, c) -> void:
		if t < T.LETGO or t > SPLIT + 0.24:
			if t < T.LETGO and _over != null and _over.visible and _ahead > SOUNDS.size() + 5:
				_over.visible = false
			if t > SPLIT and _over != null:
				_over.queue_free()
				_over = null
			return
		var V: Vector2 = get_viewport().get_visible_rect().size
		var d := _dot(V)
		if _over == null:
			_make_over()
		_over.visible = true
		if t < OVER_US:
			var i := clampi(int((t - T.LETGO) * 30.0), 0, T.TALL.size() - 1)
			var k := i / float(T.TALL.size() - 1)
			show_pic(_fly, "flight", i)
			var hand: Vector2 = get_viewport().get_canvas_transform() * (at + palms.back())
			_fly.position = hand.lerp(V / 2.0, _e(0.0, 0.62, k)) + Vector2(0, -0.13 * V.y * sin(PI * minf(1.0, k / 0.62)))
			# (its eyes brought down to where ours are)
			_fly.position.y += 68.0 * d * _e(0.66, 1.0, k)
			_fly.scale = Vector2.ONE * d * maxf(1.0, float(T.TALL[i]) / T.PAINTED)
			_dark.color.a = _e(0.8, 1.0, k)
			return
		_fly.visible = false
		var u := t - OVER_US
		if t < SPLIT:
			say("shut", "door", -10.0, 0.6)
			say("breath1", "breeze", -4.0, 1.7)
			if u > 0.75:
				say("breath2", "breeze", -5.0, 1.35)
			if u > T.SALUTE - 0.3:
				say("steel", "atkSteel", -13.0, 1.25)
			if u > T.SALUTE + 0.28:
				say("strike", "clock_chime", -1.0, 0.94)
			if u > T.GO - 0.04:
				say("lunge", "lunge", 0.0, 1.0)
			# (our own head, breathing; what is outside goes the other way)
			var br := sin(u * 4.2)
			_dark.color.a = 1.0
			_whole.visible = true
			_whole.position = V / 2.0 + Vector2(0, 1.6 * br) * d
			_whole.scale = Vector2.ONE * d * (1.012 + 0.006 * br)
			var j := 0
			while j < T.SEEN_AT.size() - 1 and float(T.SEEN_AT[j + 1]) <= u + 0.001:
				j += 1
			show_pic(_seen, "seen", j)
			var lit := _e(0.14, 0.4, u)
			for s in [_view, _seen]:
				s.visible = lit > 0.0
				s.modulate = Color(lit, lit, lit)
				s.position = V / 2.0 - Vector2(0, 1.2 * br) * d
				s.scale = Vector2.ONE * d
			return
		# (in two, and off us)
		if not _did.has("split"):
			_did["split"] = true
			_play("break_wood", 1.0, 1.15)
			_play("mirror_crack", 2.0, 0.9)
			c.hero.kick(9.0)
		_dark.visible = false
		_whole.visible = false
		_view.visible = false
		_seen.visible = false
		var q := (t - SPLIT) / 0.2 + 0.12
		for i in 2:
			var s := -1.0 if i == 0 else 1.0
			_in[i].scale = Vector2.ONE * d
			_in[i].position = V / 2.0 + Vector2(s * 0.62 * V.x * q * (0.6 + q), 0.5 * V.y * q * q)
			_in[i].rotation = s * 0.42 * q
			_in[i].visible = q < 1.25

	# --- its halves on the floor at the hero's feet ---

	func _after(t: float, c) -> void:
		if t < SPLIT:
			return
		var u := t - SPLIT
		if _halves.is_empty():
			var way: Vector2 = (SPOT - c.hero.world).normalized()
			for i in 2:
				var w: Vector2 = c.hero.world + way * (1.5 if i == 0 else 1.95) + way.orthogonal() * (0.75 if i == 0 else -0.1)
				_halves.append(put(look.flat_layer, "half%d" % i, 4, Iso.to_screen(w.x, w.y)))
				_halves[i].set_meta("floor", _halves[i].position)
		for i in 2:
			var h: Sprite2D = _halves[i]
			# (down, and rocking, quicker and less as it settles)
			var f := clampf(u / (0.16 + 0.05 * i), 0.0, 1.0)
			var r := maxf(0.0, u - 0.16 - 0.05 * i)
			var sw := cos(r * (11.0 + 3.0 * i) * (1.0 + 0.35 * r)) * exp(-2.0 * r)
			show_pic(h, "half%d" % i, 4 + roundi(4.0 * sw * (1.0 if i == 0 else -1.0)))
			h.position = Vector2(h.get_meta("floor")) + Vector2(0, -46.0 * (1.0 - f * f))
			h.modulate.a = 1.0 - _e(OVER - 0.3, OVER - 0.03, t)
			if r > 0.0:
				say("clack%d" % i, "break_wood", -14.0, 1.7 + 0.2 * i)
			for n in 3:
				if r > 0.2 * (n + 1):
					say("rock%d%d" % [i, n], "step_wood", -8.0 - 4.0 * n, 1.5 + 0.12 * i)

	# --- his fight's own again ---

	func _give_back() -> void:
		if given:
			return
		given = true
		if _gleam != null and is_instance_valid(_gleam):
			_gleam.visible = false
		if not is_instance_valid(m):
			return
		m.art = own_art
		m.loop_list = ""
		if m.mgr != null and m.mgr.hero != null:
			var d: Vector2 = m.mgr.hero.world - m.world
			if d.length() > 0.01:
				m.face = d.normalized()
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		_give_back()
		_free_clock()
		if is_instance_valid(m) and m.has_meta("prince_scene"):
			m.remove_meta("prince_scene")
		_drop()
		queue_free()

	func _drop() -> void:
		for s in [_light, _shade, _gleam, _over] + _halves:
			if s != null and is_instance_valid(s):
				s.queue_free()
		_halves = []
		_over = null

	func _exit_tree() -> void:
		_free_clock()
		_drop()
