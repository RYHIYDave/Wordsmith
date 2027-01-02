## THE WARPED WORDSMITH'S ENTRANCE (the bottom of the shaft), for boss_cine.gd: HE BENDS YOUR WORD. Behind WS_INTRO, off: `--wsintro=1`.
## No door leads to him: final_arena.gd lays it (`lay`) as he is first seen there and begins it. ONCE ON A RUN: never again after a death, nor
## when he is met again deeper in the same endless run (`may`).
##   HIS BACK, close: bent over something small, the hammer going up. Out, to the hero in the light he came down in.
##   THE WORD is torn off the hero's weapon (the first word set on his Tap or Hold; with none, a spark of its plain light), wobbles away over the
##   stones, its light under it, faster and faster, to the tongs held out behind him. SNAP. He never looks round.
##   THREE BLOWS on the iron that stands out of his saddle: after each the word is there to see: cyan and hurt; half and half; a thing with horns.
##   THE BRAND: pressed into the boar's brow with all his weight. Its eyes light, one and then the other.
##   THE STAMP: the stones of the floor run toward the hero like a wave and stop at his feet. His name. The hero's weapon flares: the word is still his.
## NOTHING IS TAKEN FROM HIM: his words, his moves and his buttons are not touched; what goes is a light, drawn here.
## Pictures: src/art/wordsmith_scene.ts, baked by tools/bake_wordsmith_entrance.ts; the word: ws_rune.gd.
extends RefCounted

static var WS_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/wsboss", "WS_INTRO", false)

const Iso := preload("res://scripts/iso.gd")
const Rune := preload("res://scripts/ws_rune.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/ws_entrance/"
## (him painted anew, behind its switch, off: the same scene on the greater pair, seen so much further off: tools/wsboss_anew_scene_bake.ts)
const AN := preload("res://scripts/act3/wsboss_anew.gd")

## (THE TIMES, seconds from the first picture; what is inside a clip is as src/art/wordsmith_scene.ts has it)
const OUT := 1.0
const TEAR := 1.46
const SLIP := 2.24
const SNAP := 3.47
const B0 := 3.72
const EACH := 1.1
const HIT := 0.44
const PRESS := B0 + 3.0 * EACH
const REAR := PRESS + 0.86
## (it wheels to its broad side, rears, stands there, and comes down)
const UP := REAR + 0.62
const DOWN := REAR + 1.13
const LONG := 10.0
## (seconds after he has come down that it begins: his name for the place is up meanwhile, the hero standing in the light)
const AFTER := 1.2

const ENTRANCE := {
	"switch": "WS_INTRO",
	"cam": "cam",
	"long": LONG,
	"breath": 1.2,
	"no_ring": true,
	"zoom": 1.0, "ease": 6.0,
	"beats": [
		{"t": 0.86, "do": "own", "fn": "low", "name": "anvil", "db": -9.0, "pitch": 1.5},
		{"t": TEAR, "do": "own", "fn": "low", "name": "rune_drive", "db": -2.0, "pitch": 0.9},
		{"t": SLIP, "do": "own", "fn": "low", "name": "swing", "db": 0.0, "pitch": 0.8},
		{"t": SLIP, "do": "own", "fn": "low", "name": "rune_write", "db": 0.0, "pitch": 1.0},
		{"t": SNAP, "do": "own", "fn": "low", "name": "atkSteel", "db": 3.0, "pitch": 0.9},
		{"t": SNAP, "do": "kick", "n": 3.0},
		{"t": B0 + HIT, "do": "own", "fn": "low", "name": "anvil", "db": 1.0, "pitch": 1.08},
		{"t": B0 + HIT, "do": "kick", "n": 4.0},
		{"t": B0 + EACH + HIT, "do": "own", "fn": "low", "name": "anvil", "db": 2.5, "pitch": 0.86},
		{"t": B0 + EACH + HIT, "do": "kick", "n": 6.5},
		{"t": B0 + 2.0 * EACH + HIT, "do": "own", "fn": "low", "name": "anvil", "db": 4.0, "pitch": 0.64},
		{"t": B0 + 2.0 * EACH + HIT + 0.02, "do": "own", "fn": "low", "name": "slam", "db": -4.0, "pitch": 0.9},
		{"t": B0 + 2.0 * EACH + HIT, "do": "kick", "n": 10.0},
		{"t": B0 + 2.0 * EACH + HIT + 0.034, "do": "hold", "secs": 0.08},
		{"t": PRESS + 0.24, "do": "own", "fn": "low", "name": "seal_burn", "db": 3.0, "pitch": 1.25},
		{"t": PRESS + 0.24, "do": "kick", "n": 2.5},
		{"t": PRESS + 0.62, "do": "own", "fn": "low", "name": "smoke_puff", "db": 4.0, "pitch": 0.55},
		{"t": REAR + 0.22, "do": "own", "fn": "low", "name": "smoke_puff", "db": 5.0, "pitch": 0.45},
		{"t": REAR + 0.34, "do": "own", "fn": "low", "name": "boss_roar", "db": -5.0, "pitch": 1.1},
		## (hud.gd NAME_AT: it comes up a second after it is asked for)
		## (low, as every boss's)
		{"t": DOWN - 0.6, "do": "name", "secs": 2.3, "at": 0.8},
		{"t": DOWN, "do": "own", "fn": "low", "name": "slam", "db": 2.0, "pitch": 0.75},
		{"t": DOWN + 0.01, "do": "own", "fn": "low", "name": "explode", "db": -5.0, "pitch": 0.8},
		{"t": DOWN, "do": "kick", "n": 11.0},
		{"t": DOWN + 0.034, "do": "hold", "secs": 0.07},
		{"t": DOWN + 0.16, "do": "own", "fn": "low", "name": "ledge_crumble", "db": 3.0, "pitch": 0.85},
		{"t": DOWN + 0.4, "do": "own", "fn": "low", "name": "word", "db": 0.0, "pitch": 1.0},
	],
}


## (a beat's name and time: the file that takes its place, "-" none)
static var OWN := {
	"swing %.2f" % SLIP: "wse_tear_1", "rune_write %.2f" % SLIP: "-", "atkSteel %.2f" % SNAP: "wse_catch_1",
	"anvil %.2f" % (B0 + HIT): "wse_stroke_1", "anvil %.2f" % (B0 + EACH + HIT): "wse_stroke_2", "anvil %.2f" % (B0 + 2.0 * EACH + HIT): "wse_stroke_3", "slam %.2f" % (B0 + 2.0 * EACH + HIT + 0.02): "-",
	"seal_burn %.2f" % (PRESS + 0.24): "wse_brand_1", "smoke_puff %.2f" % (PRESS + 0.62): "-", "smoke_puff %.2f" % (REAR + 0.22): "-",
	"slam %.2f" % DOWN: "wse_stone_down_1", "explode %.2f" % (DOWN + 0.01): "-", "ledge_crumble %.2f" % (DOWN + 0.16): "-",
}


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	# (painted anew the boar has a cry of its own)
	if str(b["name"]) == "boss_roar" and AN.WSBOSS_ANEW and ResourceLoader.exists("res://assets/sound/wsn_boar_rush_1.mp3"):
		# (and his own voice over it)
		sfx.play("wsn_boar_rush", -4.0)
		preload("res://scripts/boss_voices.gd").say(sfx, "wsboss_roar_1")
		return
	# (and sounds of its own for every beat, HOW.md of 25 December: one act one sound; what a beat had besides is in it)
	if AN.WSBOSS_ANEW and ResourceLoader.exists("res://assets/sound/wse_tear_1.mp3"):
		var its = OWN.get("%s %.2f" % [b["name"], float(b["t"])], "")
		if its != "-":
			if its != "":
				preload("res://scripts/act3/ws_anew_sounds.gd").take(sfx, str(its))
				return
		else:
			return
	sfx.last_player = null
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func scene_of(m):
	return m.get_meta("ws_scene") if m.has_meta("ws_scene") and is_instance_valid(m.get_meta("ws_scene")) else null


static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	return sc.cam(c, V) if sc != null else {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}


## Whether it plays now: its switch, the entrances' own, and that he has not been met on this run (kept on what the run carries, its loot).
static func may(main, boss) -> bool:
	return load("res://scripts/boss_cine.gd").takes(boss) and not main.loot.has_meta("ws_met") and FileAccess.file_exists(AN.scene_dir() + "scene.json")


## Him at his work, his back to us, till it begins: his pictures read, his fight's own not shown; nothing reaches him.
static func lay(main, hero, boss):
	main.loot.set_meta("ws_met", true)
	var sc := Scene.new()
	sc.m = boss
	sc.hero = hero
	sc.look = main.look
	sc.at = Iso.to_screen(boss.world.x, boss.world.y)
	sc.rows = rows_of(word_of(hero))
	boss.waits = true
	boss.set_meta("ws_scene", sc)
	boss.mgr.add_child(sc)
	return sc


## A cut, not a pan: the hero's camera on the scene's first picture at once.
static func cut_to(boss, hero) -> void:
	var sc = scene_of(boss)
	if sc == null or hero._cam == null:
		return
	var F: Dictionary = sc.cam(boss.cine, hero.get_viewport().get_visible_rect().size)
	hero.lean = Vector2(F["at"]) - hero.position - Vector2(0, -24)
	hero._cam.offset = Vector2(0, -24) + hero.lean
	hero._cam.zoom = Vector2.ONE * float(F["zoom"])
	if boss.mgr.main._hud != null:
		boss.mgr.main._hud.card_only = true
		boss.mgr.main._hud.queue_redraw()
	if boss.mgr.main._mini != null:
		boss.mgr.main._mini.visible = false


## The first word set on the hero's Tap or Hold ("" for none).
static func word_of(who) -> String:
	for i in 2:
		for side in [who.loadout.fronts(i), who.loadout.behinds(i)]:
			if not side.is_empty():
				return str(side[0])
	return ""


## Its rune, as the game draws it; for no word a plain spark.
static func rows_of(w: String) -> Array:
	if w != "":
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/fx/fx.json"))["tables"]["ph"]["glyph"]
		if g.has(w):
			return g[w]
		var own: Dictionary = load("res://scripts/class_words.gd").T()["glyph"]
		if own.has(w):
			return own[w]
	return ["...X...", "...X...", "..XoX..", "XXoooXX", "..XoX..", "...X...", "...X..."]


class Scene extends Node2D:
	const CYAN := Color("#48dcf0")
	const PINK := Color("#ff4f8a")
	const GOLD := Color("#ffc860")
	const FIRE := ["#fff0b8", "#ffc860", "#ff7a5c", "#ff4f8a", "#a01a5c"]
	const COLD := ["#f2ffff", "#a4f4ff", "#3fd0ea", "#1d9ab4", "#137a96"]
	const LIT := """shader_type canvas_item;
render_mode blend_add, unshaded;
uniform vec2 at;
uniform vec4 tint : source_color;
uniform float reach = 200.0;
uniform float gain = 0.0;
uniform vec2 shade_at;
uniform vec2 shade_r = vec2(1.0);
varying vec2 w;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 cell = floor(w / 2.0) * 2.0;
	vec2 d = (cell - at) * vec2(1.0, 1.9) / reach;
	float v = 1.0 / (1.0 + dot(d, d) * 2.2) - 0.1;
	// (in steps, their edges broken by the stones themselves, never a round line)
	float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	v += (h(cell) - 0.5) * 0.09 + (lum - 0.3) * 0.16;
	v = floor(clamp(v, 0.0, 1.0) * 7.0) / 7.0;
	vec2 s = (cell - shade_at) / shade_r;
	v *= mix(0.18, 1.0, smoothstep(0.75, 1.15, length(s) + (h(cell) - 0.5) * 0.2));
	COLOR = vec4(tint.rgb * (0.2 + 2.0 * lum) * v * gain, c.a);
}"""
	const MID := Vector2(12, 12)
	const SEAL := 2.3
	const RING := 0.9
	## (the wave in the floor: how fast it runs, tiles a second; how wide it is; how high)
	const RUN := 15.0
	const BROAD := 2.6
	const HIGH := 64.0

	var m
	var hero
	var look
	var at: Vector2
	var rows: Array
	var D: Dictionary
	var sheets := {}
	var done := false
	var _t := 0.0
	var _w0 := 0.0
	var _began := false
	var _body: Sprite2D
	var _lit: Sprite2D
	var _near: Sprite2D
	var _floor: Sprite2D
	var _fmat: ShaderMaterial
	var _word: Sprite2D
	var _pool: Sprite2D
	var _pool2: Sprite2D
	var _back: Sprite2D
	var _front: Sprite2D
	var _dust: Sprite2D
	var _dust2: Sprite2D
	var _jump: Node2D
	var _air: Node2D
	var _wake: Node2D
	var _glows: Node2D
	var _runes := {}
	var _clip := ""
	var _f := 0
	var _stones: Array = []
	var _hero_z := 0
	var _posed := false
	var _lean := Vector2.ZERO
	var _glow_list: Array = []

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50
		z_as_relative = false
		D = JSON.parse_string(FileAccess.get_file_as_string(AN.scene_dir() + "scene.json"))
		for k in D["clips"]:
			sheets[k] = load(AN.scene_dir() + k + ".png")
			if ResourceLoader.exists(AN.scene_dir() + k + "_lit.png"):
				sheets[k + "_lit"] = load(AN.scene_dir() + k + "_lit.png")
		sheets["fx"] = load(AN.scene_dir() + "fx.png")
		_floor = _sprite(51)
		var g: Dictionary = look._pics["0"]
		_floor.texture = g["sheet"]
		_floor.region_rect = g["rect"]
		_floor.position = Vector2(-360, -90) * 2.0
		_fmat = ShaderMaterial.new()
		_fmat.shader = Shader.new()
		_fmat.shader.code = LIT
		_fmat.set_shader_parameter("shade_at", at)
		_floor.material = _fmat
		_jump = _node(52, _draw_jump)
		_back = _sprite(52)
		_dust = _sprite(53)
		_body = _sprite(54)
		_lit = _sprite(55, true)
		_pool = _sprite(56, true)
		_word = _sprite(57)
		_near = _sprite(58)
		_front = _sprite(59)
		_dust2 = _sprite(59)
		_pool2 = _sprite(60, true)
		_glows = _node(60, _draw_glows, true)
		_air = _node(61, _draw_air)
		_wake = _node(56, _draw_wake)
		for p in [_pool, _pool2]:
			p.texture = Glow.tex()
			p.region_enabled = false
			p.centered = true
		# (the word in each of its shapes, painted once: whole, after each blow, and as it burns on the brow)
		for q in [["fly", 0.0, 0.0, 48.0, 1.0], ["0", 0.0, 0.0, 33.0, 1.0], ["1", 1.0, 0.22, 34.0, 1.0], ["2", 2.0, 0.55, 35.0, 1.0], ["3", 3.0, 0.86, 36.0, 1.0], ["brand", 3.0, 1.0, 34.0, 2.0], ["brow", 3.0, 1.0, 27.0, 2.0]]:
			_runes[q[0]] = Rune.paint(rows, q[1], q[2], q[3], Vector2(1, 0), Vector2(0, -1), q[4])
		_plan_stones()

	func _sprite(z: int, add := false) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.z_index = z
		s.z_as_relative = false
		s.visible = false
		if add:
			s.material = Glow.added()
		add_child(s)
		return s

	func _node(z: int, fn: Callable, add := false) -> Node2D:
		var n := Node2D.new()
		n.z_index = z
		n.z_as_relative = false
		if add:
			n.material = Glow.added()
		n.draw.connect(fn)
		add_child(n)
		return n

	static func e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	static func h(a: int, b: int) -> float:
		return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)

	# --- the frame ---

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead or not is_instance_valid(hero) or not hero.alive:
			_give_back()
			_clear()
			return
		var c = m.cine
		if c == null:
			if _began:
				_give_back()
				_clear()
				return
			# (not begun: him at his work, seen from where the hero stands)
			m._sprite.visible = false
			_w0 += _dt
			_show_him("work", fposmod(_w0, float(D["times"]["WORK_LONG"])), 1.0)
			_by_work(0.55)
			_glows.queue_redraw()
			return
		if not _began:
			_began = true
			_hero_z = hero.z_index
			# (a cut: no easing in)
			c._k = 1.0
			_lean = hero.lean
		_t = c.t
		# (the hero's camera goes by the lean it had a frame ago: hero.gd; brought up to now)
		if hero._cam != null:
			hero._cam.offset += hero.lean - _lean
			_lean = hero.lean
		if _t >= LONG:
			_give_back()
			_clear()
			return
		_frame(_t)

	func _frame(t: float) -> void:
		m._sprite.visible = false
		for s in [_word, _pool, _pool2, _back, _front, _dust, _dust2]:
			s.visible = false
		_glow_list = []
		_pose_hero(t)
		_hero_shown(t < B0 or t >= REAR)
		# (over the stones and the light on them, so that neither is laid on him)
		hero.z_index = 53
		if t < TEAR + 0.17:
			# (close, and out from him: his close pictures till the camera is so far off that a dot of them would be less than one of the screen's)
			if t < OUT + 0.28:
				_show_him("close", minf(t, 1.69), 1.0 / float(D["clips"]["close"]["K"]))
			else:
				_show_him("work", fposmod(t, float(D["times"]["WORK_LONG"])), 1.0)
			_by_work(1.0)
			_weapon_light(t, 0.5)
		elif t < B0:
			_word_flies(t)
		elif t < PRESS:
			_blows(t)
		elif t < REAR:
			_brand(t - PRESS)
		else:
			_stamp(t)
		_jump.queue_redraw()
		_air.queue_redraw()
		_wake.queue_redraw()
		_glows.queue_redraw()

	func _hero_shown(on: bool) -> void:
		if hero.visible != on:
			hero.visible = on

	## Him: the picture of `clip` at `t` seconds into it, `k` its size on the floor.
	func _show_him(clip: String, t: float, k: float, dim := Color(0.74, 0.66, 0.88)) -> void:
		var C: Dictionary = D["clips"][clip]
		var T: Array = C["t"]
		var i := T.size() - 1
		while i > 0 and float(T[i]) > t + 0.002:
			i -= 1
		_clip = clip
		_f = i
		_part(_body, sheets[clip], C["frames"][i], k)
		_body.modulate = dim
		_lit.visible = false
		if sheets.has(clip + "_lit"):
			_part(_lit, sheets[clip + "_lit"], C["frames"][i], k)
		_near.visible = false
		if not (C["near"] as Array).is_empty() and not (C["near"][i] as Array).is_empty():
			_part(_near, sheets[clip], C["near"][i], k)
			_near.modulate = dim * 1.1

	func _part(s: Sprite2D, tex: Texture2D, q: Array, k: float) -> void:
		s.visible = true
		s.texture = tex
		s.region_rect = Rect2(q[0], q[1], q[2], q[3])
		s.scale = Vector2(k, k)
		s.position = at + Vector2(q[4], q[5]) * k

	## A point of the frame he is in: 0 the word, 6 the hammer's head, 8 its right eye, 10 its left, 12 between its forefeet.
	func _pt(i: int, k := 1.0) -> Vector2:
		var p: Array = D["clips"][_clip]["points"][_f]
		return at + Vector2(p[i], p[i + 1]) * k

	func _way(i: int) -> Vector2:
		var p: Array = D["clips"][_clip]["points"][_f]
		return Vector2(p[i], p[i + 1]) / float(D["clips"][_clip]["K"])

	func _light(c: Color, him: float, where: Vector2, reach: float, gain: float, shade := Vector2(1, 1)) -> void:
		_lit.modulate = Color(c.r * him, c.g * him, c.b * him)
		_floor.visible = gain > 0.0
		_fmat.set_shader_parameter("at", where)
		_fmat.set_shader_parameter("tint", c)
		_fmat.set_shader_parameter("reach", reach)
		_fmat.set_shader_parameter("gain", gain)
		_fmat.set_shader_parameter("shade_r", shade)

	func _pool_at(s: Sprite2D, p: Vector2, r: float, c: Color, a: float, squash := 1.0) -> void:
		s.visible = a > 0.0
		s.position = p
		s.scale = Vector2(r, r * squash) / 32.0
		s.modulate = Color(c, a)

	func _fx(s: Sprite2D, name: String, i: int, p: Vector2, k := 1.0, mod := Color.WHITE) -> void:
		var q: Array = D["fx"][name][clampi(i, 0, D["fx"][name].size() - 1)]
		s.visible = true
		s.texture = sheets["fx"]
		s.region_rect = Rect2(q[0], q[1], q[2], q[3])
		s.scale = Vector2(k, k)
		s.position = p + Vector2(q[4], q[5]) * k
		s.modulate = mod

	## The word in one of its shapes, its foot's middle at `foot`; `ax`, `ay` its ways across and up; `k` its size.
	func _put_word(shape: String, foot: Vector2, k := 1.0, ax := Vector2(1, 0), ay := Vector2(0, -1)) -> void:
		var r: Dictionary = _runes[shape]
		_word.visible = true
		_word.region_enabled = false
		_word.texture = r["tex"]
		_word.transform = Transform2D(ax * k, -ay * k, foot + (ax * float(r["at"].x) - ay * float(r["at"].y)) * k)

	# --- his work ---

	func _by_work(near: float) -> void:
		var t: float = fposmod(_t if _began else _w0, float(D["times"]["WORK_LONG"]))
		var hot := 1.0 + 1.6 * maxf(0.0, 1.0 - absf(t - float(D["times"]["TAP_AT"]) - 0.02) / 0.14)
		var c := PINK.lerp(GOLD, 0.3)
		_light(c, 0.9 * hot, at + Vector2(10, -46), 150.0, 0.5 * hot, Vector2(52, 22))
		_glow_list.append([at + Vector2(12, -72) * AN.scene_big(), 40.0 + 10.0 * hot, c, 0.3 * near * minf(hot, 1.6)])

	# --- the hero: his weapon's light, and the word torn off it ---

	## Where each hero's weapon is, from the hero's feet, seen from behind as here: standing; and with the arm drawn out after the word.
	const WEAPON := {
		"warrior": [Vector2(18, -14), Vector2(-11, -60)],
		"ranger": [Vector2(3, -49), Vector2(4, -68)],
		"mage": [Vector2(8, -55), Vector2(18, -86)],
		"warlock": [Vector2(-16, -54), Vector2(-14, -65)],
		"tinkerer": [Vector2(-1, -41), Vector2(-2, -60)],
		"brawler": [Vector2(-14, -40), Vector2(-9, -60)],
	}

	func _hand() -> Vector2:
		var w: Array = WEAPON.get(str(hero.get("cls")), WEAPON["warrior"])
		return hero.position + (w[0] as Vector2).lerp(w[1], e(TEAR, TEAR + 0.3, _t) * (1.0 - e(SLIP, SLIP + 0.2, _t)))

	func _weapon_light(_time: float, a: float) -> void:
		_glow_list.append([_hand(), 26.0, CYAN, a * 0.6])

	func _pose_hero(t: float) -> void:
		var pic: Array = []
		if t >= TEAR and t < SLIP:
			# (his arm drawn out after it: his own blow's pictures, held at its reach, shaken; he hangs on)
			var u := (t - TEAR) / (SLIP - TEAR)
			pic = [14, clampf(0.2 + 0.32 * e(0.0, 0.55, u) + 0.035 * sin(t * 47.0) * u, 0.0, 0.99)]
		elif t >= SLIP and t < SLIP + 0.42:
			# (it slips, and he goes back with it)
			pic = [46, clampf((t - SLIP) / 0.42, 0.0, 0.99)]
		if not pic.is_empty() or _posed:
			hero.fling_pic = pic
			_posed = not pic.is_empty()

	## Where the word is, from when it stirs on the weapon to the tongs.
	func _path(t: float) -> Vector2:
		var hand := _hand()
		var held: Vector2 = hero.position + Vector2(-14, -104)
		if t < SLIP:
			var u := (t - TEAR) / (SLIP - TEAR)
			var pull := e(0.05, 0.6, u)
			var p := hand.lerp(held, pull)
			return p + Vector2(sin(t * 53.0), cos(t * 41.0)) * 2.6 * u
		var u2 := clampf((t - SLIP) / (SNAP - SLIP), 0.0, 1.0)
		var go := 0.16 * u2 + 0.84 * pow(u2, 2.5)
		var C: Dictionary = D["clips"]["reach"]
		var P: Array = C["points"][C["points"].size() - 5]
		var jaws := at + Vector2(P[0], P[1])
		var p2 := held.lerp(jaws, go)
		# (it goes unwillingly: out to one side, then the other, less the faster it is drawn)
		p2.x += -74.0 * sin(PI * pow(go, 0.8)) + 15.0 * sin(u2 * 17.0) * (1.0 - u2)
		p2.y += 9.0 * sin(u2 * 23.0) * (1.0 - u2) + 16.0 * sin(PI * go)
		return p2

	func _word_flies(t: float) -> void:
		_show_him("reach", clampf(t - (SNAP - float(D["times"]["REACH"]["snap"])), 0.0, 9.0), 1.0)
		var p := _path(minf(t, SNAP))
		var went := e(SLIP, SNAP, t)
		var k := lerpf(1.0, 0.44, pow(clampf((t - SLIP) / (SNAP - SLIP), 0.0, 1.0), 1.6)) * e(TEAR - 0.02, TEAR + 0.3, t)
		var shut := t >= SNAP
		if shut:
			p = _pt(0)
		var near := clampf(1.0 - p.distance_to(_pt(0)) / 150.0, 0.0, 1.0)
		# (its light on the stones under it, as low as it flies)
		var under := p + Vector2(0, lerpf(74.0, 96.0, went))
		var flick := 1.0 + 0.1 * sin(t * 31.0)
		_light(CYAN, (0.35 + 1.7 * near) * flick, under, 150.0 + 30.0 * went, (lerpf(0.4, 0.7, e(SLIP, SLIP + 0.5, t)) if not shut else 0.85) * flick * e(TEAR, TEAR + 0.3, t), Vector2(52, 22))
		_pool_at(_pool, p + Vector2(0, -2), 74.0 * maxf(k, 0.5), CYAN, lerpf(0.26, 0.5, went) * e(TEAR, TEAR + 0.25, t))
		var lean := 0.0
		if t >= SLIP and not shut:
			lean = clampf((_path(t + 0.02).x - _path(t - 0.02).x) * 0.05, -0.5, 0.5) + 0.12 * sin(t * 19.0) * (1.0 - went)
		elif t < SLIP:
			lean = 0.1 * sin(t * 37.0)
		var ax := Vector2.from_angle(lean)
		if t < SLIP:
			_weapon_light(t, 0.25)
		_put_word("fly", p - ax.orthogonal() * 24.0 * k, k, ax, ax.orthogonal())
		if t >= SLIP:
			_weapon_light(t, 0.5)
		# (SNAP: the last cyan thing)
		if shut and t < SNAP + 0.1:
			_pool_at(_pool2, p, 95.0, CYAN, 0.5 * (1.0 - (t - SNAP) / 0.1))

	# --- the three blows ---

	func _blows(t: float) -> void:
		var n := clampi(int((t - B0) / EACH), 0, 2)
		var u := t - B0 - n * EACH
		_show_him("blow%d" % (n + 1), u, 1.0)
		var struck := u >= HIT - 0.001
		var shape := n + 1 if struck else n
		var foot := _pt(0)
		var mid := foot + Vector2(0, -13)
		var c: Color = [CYAN, CYAN.lerp(PINK, 0.32), CYAN.lerp(PINK, 0.68), PINK.lerp(GOLD, 0.22)][shape]
		var heavy: float = [0.5, 0.75, 1.0][n]
		var since := u - HIT if struck else 9.0
		var flash := heavy * maxf(0.0, 1.0 - since / 0.2) if struck else 0.0
		var hot := c.lerp(PINK.lerp(GOLD, 0.45), 0.8 * clampf(flash * 1.6, 0.0, 1.0))
		_light(hot, 1.05 + 1.5 * flash, at + Vector2(-46, 4), 230.0 + 130.0 * flash, 0.95 + 1.0 * flash, Vector2(100, 34))
		_pool_at(_pool, mid, 80.0 + 150.0 * flash, hot, 0.34 + 0.2 * flash)
		_put_word(str(shape), foot)
		if struck:
			# (two pictures of fire, a frame and a half of the film each: behind him, so that the word and his face are not under it)
			var f := int(since / 0.05)
			if f < 2:
				_fx(_back, "burst%d" % n, f, mid + Vector2(0, -4))
		elif u > HIT - 0.12:
			_word.visible = true

	# --- the brand ---

	func _brand(u: float) -> void:
		_show_him("brand", u, 1.0)
		var w := _pt(0)
		var on: float = D["times"]["BRAND"]["on"]
		var burn := e(on - 0.02, on + 0.05, u) * (1.0 - 0.45 * e(on + 0.1, on + 0.6, u))
		var c := PINK.lerp(GOLD, 0.22 + 0.4 * burn)
		_light(c, 0.85 + 0.6 * burn, at + Vector2(-76, 30), 220.0 + 60.0 * burn, 0.9 + 0.5 * burn, Vector2(112, 38))
		_pool_at(_pool, w, 90.0 + 50.0 * burn, c, 0.26 + 0.2 * burn)
		var ax := _way(2)
		var ay := _way(4)
		_put_word("brand", w - ay * 17.0, 1.0, ax, ay)
		if u > on:
			var k := (u - on) / 0.75
			_fx(_back, "smoke", int(k * 9.0), w + Vector2(-10, 0), 1.3)
		for q in [["eye1", 8, 0.7], ["eye2", 10, 1.0]]:
			var s: float = u - float(D["times"]["BRAND"][q[0]])
			if s >= 0.0:
				var p := _pt(q[1])
				var a: float = q[2] * (0.75 + 0.6 * maxf(0.0, 1.0 - s / 0.14))
				_glow_list.append([p, 15.0 + 22.0 * maxf(0.0, 1.0 - s / 0.14), PINK, a])
				_glow_list.append([p, 6.0, GOLD, a])

	# --- the stamp ---

	func _stamp(t: float) -> void:
		var u := t - REAR
		var bright := e(LONG - 0.35, LONG - 0.02, t)
		_show_him("stamp", u, 1.0, Color(0.84, 0.74, 0.94).lerp(Color.WHITE, 0.25))
		var s := t - DOWN
		var feet := _pt(12)
		var burn := 1.0 - 0.75 * bright
		var flash := maxf(0.0, 1.0 - s / 0.35) if s >= 0.0 else 0.0
		_light(PINK.lerp(GOLD, 0.2 * flash), 0.0, feet if s >= 0.0 else at + Vector2(-20, 6), 190.0 + 120.0 * flash, (0.75 + 0.95 * flash) * burn)
		# (the word on its brow, gone wrong, its horns up whichever way its head is)
		var up := _way(4)
		up = up.normalized() if up.length() > 0.2 else Vector2(0, -1)
		up = (up + Vector2(0, -0.5)).normalized()
		# (seen from the side it stands off the brow, narrow, as a crest does: tusks and snout clear of it)
		var broad := clampf(_way(2).length() * 1.1, 0.5, 1.0)
		_put_word("brow", _pt(0) - up * lerpf(1.0, 9.0, (broad - 0.5) * 2.0), 0.9, Vector2(-up.y, up.x) * broad, up)
		_word.modulate = Color(1, 1, 1, 1.0 - bright)
		_pool_at(_pool, _pt(0), 44.0, PINK, 0.42 * burn)
		_glow_list.append([_pt(10), 13.0, PINK, 0.85 * burn])
		if s >= 0.0:
			var k := sqrt(s / 0.8)
			if k < 1.0:
				_fx(_dust, "dustFar", int(k * 7.0), feet, 1.0, Color(1, 1, 1, minf(1.0, (1.0 - k) * 3.0)))
				_fx(_dust2, "dustNear", int(k * 7.0), feet + Vector2(0, 14), 1.0, Color(1, 1, 1, minf(1.0, (1.0 - k) * 3.0)))
			if s < 0.1:
				_fx(_back, "burst2", int(s / 0.05), feet + Vector2(0, 6), 0.75)
			_pool_at(_pool2, feet, 190.0, PINK.lerp(GOLD, 0.4), 0.55 * flash, 0.5)
		# (AND THE HERO'S WEAPON FLARES: the wave stops at his feet, and his word is his)
		var fl := t - (DOWN + 0.4)
		_weapon_light(t, 0.5)
		if fl >= 0.0:
			var a := maxf(0.0, 1.0 - fl / 0.5)
			_glow_list.append([_hand(), 30.0 + 58.0 * sqrt(minf(1.0, fl * 6.0)), CYAN, 0.85 * a])
			_glow_list.append([_hand(), 20.0, Color("#f2ffff"), 0.9 * a])
		# (handed over: his fight's own picture comes up under this one, the same stand from the same side)
		if t > LONG - 0.22:
			m.face = (hero.world - m.world).normalized()
			m._sprite.visible = true
			_body.modulate.a = 1.0 - e(LONG - 0.2, LONG - 0.03, t)

	## The floor's own stones, whole, as the wave may lift them: worked out once.
	func _plan_stones() -> void:
		var o0 := Vector2(-720, -180)
		var g: Dictionary = look._pics["0"]
		var size: Vector2 = (g["sheet"] as Texture2D).get_size()
		var from: Vector2 = m.world
		for ring in 7:
			var n := int(D["flags"][ring][0])
			var off := float(D["flags"][ring][1])
			for c in n:
				var a0 := (c - off) / n * TAU
				var r0 := SEAL + ring * RING + 0.05
				var r1 := minf(SEAL + (ring + 1) * RING - 0.02, 8.0)
				var q: Array = []
				for k in 3:
					q.append(Vector2.from_angle(a0 + TAU / n * (0.04 + 0.95 * k / 2.0)) * r1 + MID)
				for k in 3:
					q.append(Vector2.from_angle(a0 + TAU / n * (0.99 - 0.95 * k / 2.0)) * r0 + MID)
				_stone(q, MID + Vector2.from_angle(a0 + TAU / n * 0.5) * (r0 + r1) / 2.0, from, o0, g, size, h(c, ring + 20), h(c + 3, ring + 70))
		# (and the seal's great slabs in the middle, art/final_arena.ts: two rings of them about a round stone)
		for ring in [[0.87, 1.53, 8], [1.57, 2.26, 12]]:
			for c in int(ring[2]):
				var w := TAU / float(ring[2])
				var q: Array = []
				for k in 3:
					q.append(MID + Vector2.from_angle(w * (c + 0.02 + 0.96 * k / 2.0)) * float(ring[1]))
				for k in 3:
					q.append(MID + Vector2.from_angle(w * (c + 0.98 - 0.96 * k / 2.0)) * float(ring[0]))
				_stone(q, MID + Vector2.from_angle(w * (c + 0.5)) * (float(ring[0]) + float(ring[1])) / 2.0, from, o0, g, size, h(c, 95), h(c, 96))
		_stones.sort_custom(func(a, b): return a["y"] < b["y"])

	func _stone(q: Array, mid: Vector2, from: Vector2, o0: Vector2, g: Dictionary, size: Vector2, tip: float, odd: float) -> void:
		var d := mid.distance_to(from)
		if d < 1.1 or d > 10.5:
			return
		# (all round him a little; toward the hero the whole of it, and just to his feet)
		var to: Vector2 = hero.world - from
		var side := absf((mid - from).cross(to.normalized()))
		var toward := (mid - from).dot(to.normalized())
		var full := e(2.6, 0.9, side) if toward > 0.0 else 0.0
		var share := maxf(0.55 * (1.0 - d / 5.0), full)
		if mid.distance_to(hero.world) < 1.15 or toward > to.length() - 0.7:
			share = 0.0
		if share <= 0.06:
			return
		var bed := PackedVector2Array()
		var uv := PackedVector2Array()
		for p in q:
			var s: Vector2 = Iso.to_screen(p.x, p.y)
			bed.append(s)
			uv.append((s - o0 + (g["rect"] as Rect2).position) / size)
		_stones.append({"bed": bed, "uv": uv, "d": d, "share": share, "tip": (tip - 0.5) * 0.8, "odd": odd, "x": Iso.to_screen(mid.x, mid.y).x, "y": mid.x + mid.y})

	func _draw_jump() -> void:
		var s := _t - DOWN
		if not _began or s < 0.0 or s > 1.0:
			return
		_draw_rock(s)
		var tex: Texture2D = look._pics["0"]["sheet"]
		var front := 0.8 + s * RUN
		for q in _stones:
			var u: float = (front - float(q["d"])) / BROAD
			if u <= 0.0 or u >= 1.0:
				continue
			var up: float = HIGH * float(q["share"]) * sin(PI * pow(u, 0.75)) * (0.7 + 0.5 * float(q["odd"]))
			if up < 2.0:
				continue
			var bed: PackedVector2Array = q["bed"]
			var top := PackedVector2Array()
			for p in bed:
				top.append((p - Vector2(0, up + (p.x - float(q["x"])) * float(q["tip"]) * minf(1.0, up / 24.0))).round())
			_jump.draw_colored_polygon(bed, Color("#0a0610"))
			if up > 12.0:
				_jump.draw_colored_polygon(bed, Color(1.0, 0.31, 0.54, 0.28 * minf(1.0, up / 40.0)))
			for k in top.size():
				var a: Vector2 = top[k]
				var b: Vector2 = top[(k + 1) % top.size()]
				if b.x < a.x:
					_jump.draw_colored_polygon(PackedVector2Array([a, b, b + Vector2(0, 10), a + Vector2(0, 10)]), Color("#1c1624") if b.y > a.y else Color("#120e1a"))
			var v := 0.85 + 0.5 * minf(1.0, up / 40.0)
			_jump.draw_colored_polygon(top, Color(v * 1.08, v * 0.88, v), q["uv"], tex)

	## His tongs, let go of as it comes down.
	func _draw_tongs(t: float) -> void:
		var s := t - (REAR + 1.06)
		if s < 0.0 or s > 0.8:
			return
		var P: Array = D["clips"]["stamp"]["points"][19]
		var p := at + Vector2(P[14], P[15]) + Vector2(-150.0 * s, -190.0 * s + 560.0 * s * s)
		if p.y > at.y - 6.0:
			return
		var q: Array = D["fx"]["tongs"][int(s * 22.0) % 8]
		_air.draw_texture_rect_region(sheets["fx"], Rect2((p + Vector2(q[4], q[5])).round(), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]), Color(0.9, 0.8, 1.0))

	func _draw_rock(s: float) -> void:
		var feet := _pt(12)
		var list: Array = D["fx"]["stone"]
		for i in 16:
			var a := TAU * (i + 0.7 * h(i, 7)) / 16.0
			# (none straight up behind him)
			if absf(cos(a)) < 0.35:
				continue
			var far := 60.0 + 190.0 * h(i, 8)
			var up := 190.0 + 190.0 * h(i, 9)
			var p := feet + Vector2(cos(a) * far * s * 1.5, sin(a) * far * 0.5 * s * 1.5 - up * s + 420.0 * s * s)
			var ground := feet.y + sin(a) * far * 0.5 * s * 1.5
			if p.y > ground and s > 0.1:
				continue
			var q: Array = list[i % list.size()]
			_jump.draw_texture_rect_region(sheets["fx"], Rect2(p + Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]), Color(1.15, 0.9, 1.05))

	# --- what flies ---

	func _draw_glows() -> void:
		if _began and _t >= B0 and _t < PRESS:
			var nb := clampi(int((_t - B0) / EACH), 0, 2)
			_draw_arc(nb, _t - B0 - nb * EACH)
		for g in _glow_list:
			var r: float = g[1]
			_glows.draw_texture_rect(Glow.tex(), Rect2(g[0] - Vector2(r, r), Vector2(r, r) * 2.0), false, Color(g[2], clampf(g[3], 0.0, 1.0)))

	## Hot iron thrown off a blow, `t` seconds ago: small and fast, each with a tail of itself along its own way, cooling to its end. `keep`: a place none
	## of them crosses (his face).
	func _sparks(n: int, from: Vector2, far: float, t: float, cols: Array, seed: int, keep := Rect2(), flat := 1.0, life := 0.5) -> void:
		if t < 0.0 or t > life:
			return
		for i in n:
			if h(i, seed + 8) * life < t - life * 0.35:
				continue
			var a := -PI * 0.55 + (h(i, seed) - 0.5) * PI * 1.7
			var v := far * (0.3 + 1.0 * h(i, seed + 1) * h(i, seed + 2) + 0.35 * h(i, seed + 3))
			var size := 4.0 if h(i, seed + 4) > 0.75 else 2.0
			var tail := int(3 + 6 * h(i, seed + 7))
			for j in tail:
				var u := t - 0.008 * j
				if u <= 0.0:
					break
				var p := from + Vector2(cos(a), sin(a) * 0.85 * flat) * v * (1.0 - exp(-4.0 * u)) * 1.6 + Vector2(0, 260.0 * u * u)
				if keep.has_point(p):
					continue
				var q := maxf(1.0, size * (1.0 - 0.75 * j / tail))
				_air.draw_rect(Rect2((p - Vector2(q, q) / 2.0).round(), Vector2(q, q)), Color(cols[clampi(int(h(i, seed + 6) * 1.6 + 3.2 * j / tail + 2.0 * t), 0, cols.size() - 1)], 1.0 - 0.7 * j / tail))

	func _draw_air() -> void:
		if not _began:
			return
		var t := _t
		var tap: float = D["times"]["TAP_AT"]
		if t < OUT + 0.6:
			# (pink sparks past his sleeve, from what he hides)
			for i in 26:
				var u := t - tap
				if u < 0.0 or u > 0.5:
					continue
				var side := 1.0 if i % 3 else -1.0
				var p := at + Vector2(8.0 + side * (4.0 + 46.0 * h(i, 3) * u * 2.0), -74.0 - 50.0 * h(i, 4) * u * 2.0 + 150.0 * u * u)
				_air.draw_rect(Rect2(p, Vector2(1.0, 1.0) * (1.5 if h(i, 5) > 0.6 else 0.9)), Color(FIRE[clampi(int(h(i, 6) * 2.0 + u * 5.0), 0, 4)], 1.0 - u * 1.6))
		if t >= SNAP and t < B0:
			_sparks(26, _pt(0), 110.0, t - SNAP, COLD, 23)
		if t >= B0 and t < PRESS + 0.4:
			for n in 3:
				var u := t - (B0 + n * EACH + HIT)
				var heavy: float = [0.45, 0.7, 1.0][n]
				var iron := at + Vector2(D["clips"]["blow1"]["points"][0][0], D["clips"]["blow1"]["points"][0][1] - 14.0)
				var face := Rect2(iron + Vector2(22, -66), Vector2(56, 60))
				_sparks(int(34 + 70 * heavy), iron, 190.0 + 150.0 * heavy, u, FIRE, 5 + n * 17, face)
				_sparks([40, 26, 12][n], iron, 170.0 + 110.0 * heavy, u, COLD, 95 + n * 13, face)
		if t >= PRESS:
			var w := t - PRESS - float(D["times"]["BRAND"]["on"])
			if t < REAR:
				_sparks(44, _pt(0), 130.0, w, FIRE, 71, Rect2(at + Vector2(-60, -190) * AN.scene_big(), Vector2(110, 90)))
		if t >= REAR:
			_draw_tongs(t)
		if t >= DOWN:
			var s := t - DOWN
			_sparks(60, _pt(12), 240.0, s, FIRE, 33, Rect2(), 0.6)
			_draw_broken(s)

	## The hammer's way down, torn: where its head has just been, thinning behind it.
	func _draw_arc(n: int, u: float) -> void:
		if u < HIT - 0.075 or u > HIT + 0.05:
			return
		var C: Dictionary = D["clips"]["blow%d" % (n + 1)]
		var pts: Array = []
		for i in (C["t"] as Array).size():
			var ti := float(C["t"][i])
			if ti >= HIT - 0.075 and ti <= u + 0.002 and ti <= HIT + 0.002:
				pts.append(at + Vector2(C["points"][i][6], C["points"][i][7]))
		if pts.size() < 2:
			return
		var steps := 14
		var was: Array = []
		for i in steps + 1:
			var k := float(i) / steps
			var f := k * (pts.size() - 1)
			var j := mini(int(f), pts.size() - 2)
			var a: Vector2 = pts[maxi(j - 1, 0)]
			var b: Vector2 = pts[j]
			var c: Vector2 = pts[j + 1]
			var d: Vector2 = pts[mini(j + 2, pts.size() - 1)]
			var p := b.cubic_interpolate(c, a, d, f - j)
			var ahead := b.cubic_interpolate(c, a, d, minf(1.0, f - j + 0.05))
			var dir := (ahead - p).normalized().orthogonal() if ahead.distance_to(p) > 0.1 else Vector2.RIGHT
			# (six strands of it, side by side, each torn off at its own place)
			var now: Array = []
			for w in 7:
				now.append(p + dir * (w - 3.0) * 4.4 * (0.35 + 0.65 * k))
			if not was.is_empty():
				for w in 6:
					if k < 0.3 + 0.62 * h(w, n + 40) or h(i * 5 + w, n) < 0.18 or absf((was[w + 1] - was[w]).cross(now[w] - was[w])) < 3.0:
						continue
					var col := Color(FIRE[clampi(int((1.0 - k) * 3.0 + 1.6 + h(w, n + 41) * 1.6), 2, 4)], 0.08 + 0.5 * k * k)
					_glows.draw_primitive(PackedVector2Array([was[w], was[w + 1], now[w + 1], now[w]]), PackedColorArray([col, col, col, col]), PackedVector2Array())
			was = now


	func _draw_wake() -> void:
		if _began and _t > TEAR and _t < B0:
			_draw_trail(_t)

	## The word's own light, left behind it along its way, thinning; and, while he holds on, the light drawn out taut between it and the weapon.
	func _draw_trail(t: float) -> void:
		var now := minf(t, SNAP)
		if t < SLIP + 0.06:
			var a := _hand()
			var b := _path(minf(t, SLIP)) + Vector2(0, 14)
			var u := e(TEAR + 0.1, SLIP, t)
			for i in 34:
				var k := (i + h(i, int(t * 30.0))) / 34.0
				var p := a.lerp(b, k) + (b - a).orthogonal().normalized() * sin(k * 9.0 + t * 40.0) * 3.0 * (1.0 - u) * sin(PI * k)
				var q := 4.0 if h(i, 7) > 0.35 + 0.5 * u * sin(PI * k) else 2.0
				_wake.draw_rect(Rect2((p / 2.0).floor() * 2.0 - Vector2(q, q) / 2.0, Vector2(q, q)), Color(COLD[int(h(i, 8) * 2.6)], 0.9))
		if t < SLIP:
			return
		for i in 150:
			var age := h(i, 41) * 0.42
			var born := now - age * (1.0 if t < SNAP else 1.0)
			if born < SLIP or t - born > 0.42:
				continue
			var k := (t - born) / 0.42
			var c := _path(born)
			var q := c + Vector2((h(i, 42) - 0.5) * 34.0 * (1.0 - 0.5 * k), (h(i, 43) - 0.5) * 30.0 + 22.0 * k * k)
			var s := 4.0 if h(i, 44) * (1.0 - k) > 0.35 else 2.0
			_wake.draw_rect(Rect2((q / 2.0).floor() * 2.0, Vector2(s, s)), Color(COLD[clampi(int(k * 3.2 + h(i, 45)), 0, 4)], 0.95 - 0.8 * k))

	## Stone and grit: broken up off the floor by the stamp; and let go of by the dark overhead.
	func _draw_broken(s: float) -> void:
		var fade := 1.0 - e(0.65, 0.9, s)
		for i in 90:
			var x := at.x - 380.0 + 760.0 * h(i, 50)
			var y := at.y - 330.0 + 300.0 * h(i, 51) + (s - 0.12 * h(i, 52)) * (180.0 + 160.0 * h(i, 53))
			if s < 0.12 * h(i, 52) or y > at.y + 150.0:
				continue
			for j in 3:
				_air.draw_rect(Rect2(Vector2(x, y - j * 7.0).floor(), Vector2(2, 2) if h(i, 54) > 0.3 else Vector2(3, 4)), Color(0.69, 0.54, 0.61, fade * (0.75 - 0.22 * j)))

	# --- the camera ---

	func cam(c, V: Vector2) -> Dictionary:
		# (by the stage's clock now, not by the frame before: a cut's picture and its camera come in the same frame)
		if c != null:
			_t = c.t
		# (a screen of another shape: as close as this one's 1266 by 585 has it)
		var k := minf(V.x / 1266.0, V.y / 585.0)
		var t := maxf(0.0, _t)
		var him: Vector2 = hero.position
		var both := Vector2(at.x, (at.y - 142.0 + him.y + 26.0) / 2.0)
		var wide := 1.24
		var B: float = AN.scene_big()
		var p := at + Vector2(0, -92) * B
		var z := (5.5 - 0.45 * e(0.0, OUT, t)) / B
		var b := e(OUT, OUT + 0.44, t)
		p = p.lerp(both, b)
		z = exp(lerpf(log(z), log(wide), b))
		# (in on the hero as it is torn from him; then along with it, all the way to the tongs)
		b = e(TEAR, TEAR + 0.45, t)
		p = p.lerp(him + Vector2(-4, -58), b)
		z = lerpf(z, 2.0, b)
		if t > SLIP - 0.05:
			var w := _path(minf(t, SNAP))
			var end := at + Vector2(-26, -78) * B
			var go := e(0.55, 1.0, (t - SLIP) / (SNAP - SLIP))
			p = p.lerp(w + Vector2(26, 22), e(SLIP - 0.05, SLIP + 0.35, t)).lerp(end, go)
			z = lerpf(z, 2.35 / B, go)
		if t >= B0:
			# (out as the hammer goes up, in as it comes down)
			var n := clampi(int((t - B0) / EACH), 0, 2)
			var u := t - B0 - n * EACH
			# (and most of the way in still while the word is there to be seen)
			var tight := e(HIT - 0.1, HIT, u) * (1.0 - 0.45 * e(HIT + 0.18, HIT + 0.46, u))
			if u < HIT - 0.1:
				tight = (0.55 if n > 0 else 0.0) * (1.0 - e(0.0, 0.3, u))
			var step := 0.04 * n
			p = at + Vector2(-8, lerpf(-114.0, -79.0, tight)) * B
			z = lerpf(1.62, 2.16 + step, tight) / B
		if t >= PRESS:
			p = at + Vector2(-14, -92) * B
			z = lerpf(1.86, 1.95, e(0.2, 0.9, t - PRESS)) / B
		if t >= REAR:
			# (close as it wheels, rears and comes down; then back along the wave to the hero, and there before it is: the two of them whole, over his name)
			b = e(DOWN + 0.02, DOWN + 0.4, t)
			var low := 1.08 if B == 1.0 else 1.0
			var end := Vector2(at.x, (at.y - 118.0 + him.y + 8.0) / 2.0 + 50.0 / low)
			p = (at + Vector2(lerpf(-8.0, 4.0, e(REAR, REAR + 0.3, t)), -73) * B).lerp(end, b)
			z = exp(lerpf(log(2.8 / B), log(low), b))
		return {"at": p, "zoom": z * k}

	# --- over ---

	## His fight's own again, and the hero's; asked as often as it likes.
	func _give_back() -> void:
		if done:
			return
		done = true
		if is_instance_valid(hero):
			hero.visible = true
			if _began:
				hero.z_index = _hero_z
			if _posed:
				hero.fling_pic = []
		if is_instance_valid(m) and not m.dead:
			m._sprite.visible = true
			m._set_list("idle", true)
			m._show()

	func _clear() -> void:
		sheets = {}
		if is_instance_valid(m) and m.has_meta("ws_scene"):
			m.remove_meta("ws_scene")
		queue_free()

	func _exit_tree() -> void:
		_give_back()
