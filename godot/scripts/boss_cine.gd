## A BOSS'S ENTRANCE (BOSS INTROS), made from the Unfinished's opening (act1/unfinished_cine.gd) so that any boss can have one. His
## words, 20 Dec 2026: “I'd like intros like the unfinished gets for all the bosses when you enter the arenas”.
## As the boss's fight begins (doors.gd _intro: his gate fallen behind the hero, or out on his ground the hero come into it), for a
## kind with a file of its own: the camera drawn over to him (the hero's own, its look leaned his way and closed in a little), black bars across
## the top and the bottom of the screen, the screen's writing put away but for his name; the hero held where he stands; the boss
## waiting all through it as a boss waits today (monster.gd `waits`: nothing reaches him, "Not yet", and he strikes nothing), but
## moving as his entrance has him (`pose`: his own drawn moves, his facing, where he ends up); his line said in his own voice as
## today, his name across the screen; then the fight begins as it does today, and the framing is eased back to the hero.
## OFF until his yes to its film (PICTURES FIRST): `static var BOSS_INTROS`, `--bossintros=1` for a run (main.gd). With it off, and
## for every kind with no file of its own (below), nothing of this is made and the game is as it was. The Unfinished keeps his own opening
## (act1/unfinished.gd cine_intro, which doors.gd asks first).
extends Node

static var BOSS_INTROS := false

const Glow := preload("res://scripts/figure_glow.gd")
const Iso := preload("res://scripts/iso.gd")

## (as unfinished_cine.gd: how long the framing takes to come in and to go; how much of the screen each bar takes; how close the
## camera comes; where on him it looks, game pixels up from his feet, and how far of the way from the hero to him)
const FRAME_IN := 0.8
const EASE := 5.0
const BARS := 0.09
const ZOOM := 1.06
const UP := 40.0
const TOWARD := 0.9

## EACH BOSS'S ENTRANCE IS A FILE OF ITS OWN, scripts/boss_cines/<kind>.gd (boss_cines/headsman.gd is the pattern; HOW TO ADD ONE:
## docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md). Nothing here names a boss: a kind has an entrance if its file is there. Its
## `ENTRANCE`, made only of what is drawn for him: `long`, seconds till his fight begins (the framing eased back from then);
## `beats`, what happens when, seconds from the start:
##   line   his line (doors.gd LINES, one at random), over him and in his own voice, `secs` up (doors.gd SAY_FOR); drawn over where
##          he is drawn (his move carrying him: `follow`), not where he stood
##   face   turned to the hero
##   clip   his drawn move `clip` played from its first frame (or `from` seconds into it; held on its last); `face` true: turned to
##          the hero as it begins
##   idle   back to his stand
##   sound  the game's sound `name` at `db`
##   kick   the screen kicked `n`
##   hold   the game held `secs` (fx.gd hold_for: the art rulebook's Movement 7)
##   slam   the Headsman's slam on the floor (perils.gd vault_slam), `fwd` tiles before him and `left` to his left as he is drawn
##   name   his name across the screen, `secs` (main.gd boss_card: it comes up 1 s in, hud.gd NAME_AT), low (`at`, 0.8 of the
##          screen down) so that its band is clear of him
##   move   he is where his move has carried him: `fwd`, `left` tiles (headsman.gd SHIFT), if he may stand there
##   own    a static function of his own file, `fn`, called with (this entrance, the beat): anything his alone (a mark of his own,
##          a sound of his own), without touching this file
## THE CAMERA, where his own: `ease` (how quickly the framing comes in and goes, else EASE); `zoom` (a whole number keeps his
## pixels whole: no blur, no shimmer), `toward` (how far of the way from the hero to him it looks), `up` (game pixels up from his
## feet); `follow` {from, to, fwd, left}: his move carries him so far on in his pictures between those seconds (his place moves
## only as the move ends), and the camera, his light and his line go with him; `both` {from, to}: between those seconds the camera
## eases to look between him and the hero, so that both are in the frame.
## HIS LIGHT, where his own (`light`): a hole cut in the place's dark round him (look.gd spot: what the game's torches and his own
## lights do), `r` game pixels, `a` strong, `up` from his feet; and a pool on the floor under him in the enemy's colours (`pool`,
## `pool_a`, `pool_r`; never cyan), from `pool_from` seconds (fading in over `pool_in`), so that it is never laid on a wall he
## stands behind.
const DIR := "res://scripts/boss_cines"

## AN ENTRANCE ON A RETRY (main.gd BOSS_RETRY: the hero fallen in a boss's fight and woken outside his hall). TRUE, as today: every
## entrance, the Unfinished's own opening too, plays in full each time. FALSE: on the game's own retry of that boss, the short
## opening of before (his line and his name over the 3.2 s wait, nobody held) in place of the entrance; the Unfinished out of his
## wall at once (act1/unfinished.gd cine_intro). `--bossintrosretry=0/1` for a run (main.gd).
static var BOSS_INTROS_ON_RETRY := true
## (the kinds the game has woken the hero outside of, fallen in their fight, on this floor: main.gd _retry_wake; let go of as the
## floor is laid again, doors.gd _ready)
static var again := {}


## Whether this boss's fight now is the game's own retry of it, and the short opening is to play.
static func short_now(boss) -> bool:
	return not BOSS_INTROS_ON_RETRY and boss != null and again.has(str(boss.kind))


## His entrance, from his own file; {} for a kind with none.
static func spec_of(kind: String) -> Dictionary:
	var path := "%s/%s.gd" % [DIR, kind]
	if not ResourceLoader.exists(path):
		return {}
	var sc = load(path)
	if sc == null:
		return {}
	var e = sc.get("ENTRANCE")
	return e if e is Dictionary else {}


## The kinds with an entrance: the files in the folder (for the checks and the films).
static func kinds() -> Array:
	var out: Array = []
	for f in DirAccess.get_files_at(DIR):
		var n := f.trim_suffix(".remap")
		if n.ends_with(".gd"):
			out.append(n.trim_suffix(".gd"))
	out.sort()
	return out


## (for the checks and the films: the frames drawn as the last entrance began and as its framing was gone)
static var frame_on := -1
static var frame_off := -1

static var _on: Node = null

var m
var hero
var main
var spec: Dictionary = {}
var long := 0.0
var t := 0.0
var _k := 0.0
var _out := false
var _bars: CanvasLayer
var _rects: Array[ColorRect] = []
var _hud_was := [true, true]
var _done: Dictionary = {}
var _hand := 1
## (his move's carry, as the camera and his light follow it: where it started, in screen units; whether it has ended)
var _from := Vector2.ZERO
var _moved := false
var _pool: Node2D
## (his own file, for `own` beats)
var own = null


## Whether this boss has an entrance now: the switch on, a file of his kind's, and not the short opening of a retry.
static func takes(boss) -> bool:
	return BOSS_INTROS and boss != null and not boss.dead and not short_now(boss) and not spec_of(str(boss.kind)).is_empty()


## His entrance begun as his fight begins (doors.gd _intro); how long till the fight begins, for his wait (doors.gd intro_t).
static func begin(boss, h, mn) -> float:
	if _on != null and is_instance_valid(_on):
		_on.queue_free()
	var c = load("res://scripts/boss_cine.gd").new()
	c.m = boss
	c.hero = h
	c.main = mn
	c.spec = spec_of(str(boss.kind))
	c.own = load("%s/%s.gd" % [DIR, str(boss.kind)])
	c.long = float(c.spec["long"])
	frame_on = Engine.get_frames_drawn()
	frame_off = -1
	boss.cine = c
	boss.mgr.add_child(c)
	_on = c
	return c.long


func _ready() -> void:
	if main != null and main._hud != null:
		_hud_was = [main._hud.visible, main._mini.visible if main._mini != null else true]


## (monster.gd, while he waits) He is posed by his entrance: true while it has him (his pictures, his facing are its own).
func pose(boss, _dt: float) -> bool:
	if boss != m or _out or t >= long:
		return false
	return true


func _beat(b: Dictionary) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	match str(b["do"]):
		"line":
			var D = load("res://scripts/doors.gd")
			var lines: Array = D.LINES.get(str(m.kind), [])
			if not lines.is_empty():
				m.call_line(lines.pick_random(), float(b.get("secs", D.SAY_FOR)))
		"face":
			_face_hero()
			m._set_list("idle")
		"clip":
			if b.get("face", false):
				_face_hero()
			_hand = -1 if m.face.x - m.face.y < 0.0 else 1
			m._set_list(str(b["clip"]), true)
			m._anim_t = float(b.get("from", 0.0))
		"idle":
			m._set_list("idle", true)
		"sound":
			m.mgr.sfx.play(str(b["name"]), float(b.get("db", 0.0)))
		"kick":
			hero.kick(float(b["n"]))
		"hold":
			if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
				m.mgr.fx.hold_for(float(b["secs"]))
		"slam":
			var p := _beside(float(b["fwd"]), float(b["left"]))
			m.mgr.perils.vault_slam(p.x, p.y)
		"name":
			if main != null:
				main.boss_card(m.title, float(b["secs"]))
				# (low on the screen, just over the bottom bar, so that its band is clear of him: hud.gd `at`)
				if main._hud != null:
					main._hud.card["at"] = float(b.get("at", 0.8))
		"move":
			var to := _beside(float(b["fwd"]), float(b["left"]))
			if m.mgr.map.walkable(floori(to.x), floori(to.y)) and m.mgr.clear(to.x, to.y, minf(m.r, 0.42)):
				m.world = to
			_moved = true
			m.say_off = Vector2.ZERO
		"own":
			if own != null and own.has_method(str(b["fn"])):
				own.call(str(b["fn"]), self, b)


func _face_hero() -> void:
	var d: Vector2 = hero.world - m.world
	if d.length() > 0.01:
		m.face = d.normalized()


## (headsman.gd beside) A point `fwd` tiles before him and `left` tiles to the left he is drawn with.
func _beside(fwd: float, left: float) -> Vector2:
	var f: Vector2 = m.face
	return Vector2(m.world.x + f.x * fwd + f.y * _hand * left, m.world.y + f.y * fwd - f.x * _hand * left)


func _process(dt: float) -> void:
	t += dt
	if not _out:
		for i in (spec["beats"] as Array).size():
			var b: Dictionary = spec["beats"][i]
			if not _done.has(i) and float(b["t"]) <= t:
				_done[i] = true
				_beat(b)
		if is_instance_valid(hero) and hero.alive and t < long:
			hero.held = maxf(hero.held, 0.25)
			# (the hero turned to face him, and held so)
			if is_instance_valid(m):
				var to_him: Vector2 = m.world - hero.world
				if to_him.length() > 0.01:
					hero.face = to_him.normalized()
	if not is_instance_valid(m) or m.dead or not is_instance_valid(hero) or not hero.alive or t >= long:
		if not _out and is_instance_valid(m):
			m.cine = null
		_out = true
	var want := 0.0 if _out else 1.0
	_k = lerpf(_k, want, 1.0 - exp(-dt * float(spec.get("ease", EASE))))
	if _out and _k < 0.01:
		_k = 0.0
	var cam: Camera2D = hero._cam if is_instance_valid(hero) else null
	if cam != null:
		var z := lerpf(1.0, float(spec.get("zoom", ZOOM)), _k)
		cam.zoom = Vector2(z, z)
		var aim: Vector2 = hero.position
		if is_instance_valid(m):
			var him := _drawn_at() + Vector2(0, -float(spec.get("up", UP)))
			aim = hero.position.lerp(him, float(spec.get("toward", TOWARD)))
			if spec.has("both"):
				var B: Dictionary = spec["both"]
				var k := _ease(clampf((t - float(B["from"])) / maxf(0.01, float(B["to"]) - float(B["from"])), 0.0, 1.0))
				aim = aim.lerp((him + hero.position + Vector2(0, -24)) / 2.0, k)
		hero.lean = (aim - hero.position - Vector2(0, -24)) * _k
	_pool_at()
	# (his line over where he is drawn, his move carrying him: monster.gd say_off)
	if is_instance_valid(m) and not _out and spec.has("follow") and not _moved:
		m.say_off = (_drawn_at() - m.position) / 2.0
	var V: Vector2 = get_viewport().get_visible_rect().size
	_bars_at(roundf(V.y * BARS * _k), V)
	if main != null:
		# (the screen's writing put away while the framing holds, his name alone drawn: hud.gd card_only)
		if main._hud != null:
			main._hud.card_only = _k >= 0.05
			main._hud.visible = bool(_hud_was[0])
			main._hud.queue_redraw()
		if main._mini != null:
			main._mini.visible = _k < 0.05 and bool(_hud_was[1])
	if _out and _k <= 0.0:
		if is_instance_valid(hero):
			hero.lean = Vector2.ZERO
			if hero._cam != null:
				hero._cam.zoom = Vector2.ONE
		if main != null:
			if main._hud != null:
				main._hud.card_only = false
				main._hud.visible = bool(_hud_was[0])
			if main._mini != null:
				main._mini.visible = bool(_hud_was[1])
		if _pool != null and is_instance_valid(_pool):
			_pool.queue_free()
		if is_instance_valid(m):
			m.say_off = Vector2.ZERO
		frame_off = Engine.get_frames_drawn()
		if _on == self:
			_on = null
		queue_free()


## Where he is drawn now, screen units: his place, or (his move carrying him, `follow`) as far on as it has carried him.
func _drawn_at() -> Vector2:
	if not spec.has("follow") or _moved:
		return m.position
	if t <= 0.0 or _from == Vector2.ZERO:
		_from = m.position
	var F: Dictionary = spec["follow"]
	var k := _ease(clampf((t - float(F["from"])) / maxf(0.01, float(F["to"]) - float(F["from"])), 0.0, 1.0))
	var w := _beside(float(F["fwd"]), float(F["left"]))
	var to: Vector2 = Iso.to_screen(w.x, w.y) + (m.position - Iso.to_screen(m.world.x, m.world.y))
	return _from.lerp(to, k)


static func _ease(v: float) -> float:
	return v * v * (3.0 - 2.0 * v)


## (monsters.gd, each frame, as his own lights cut the dark: monster.gd cut_lights) His light for the entrance: a hole in the dark
## round where he is drawn, as strong as the framing is in.
func cut(boss, dark) -> void:
	if boss != m or dark == null or not spec.has("light") or _k <= 0.01:
		return
	var L: Dictionary = spec["light"]
	var at: Vector2 = _drawn_at() / 2.0 + Vector2(0, -float(L["up"]))
	dark.spot(at, float(L["r"]), float(L["a"]) * _k)


## The pool on the floor under him, in the enemy's colour, laid on ADDED over the dark (figure_glow.gd), as strong as the framing.
func _pool_at() -> void:
	if not spec.has("light") or not is_instance_valid(m):
		return
	var L: Dictionary = spec["light"]
	if _pool == null:
		_pool = Node2D.new()
		_pool.z_index = 51
		_pool.material = Glow.added()
		_pool.draw.connect(func() -> void:
			var r: float = float(L["pool_r"]) * 2.0
			var c := Color(str(L["pool"]))
			var pin := clampf((t - float(L.get("pool_from", 0.0))) / maxf(0.01, float(L.get("pool_in", 0.01))), 0.0, 1.0)
			c.a = float(L["pool_a"]) * _k * pin
			_pool.draw_texture_rect(Glow.tex(), Rect2(-r, -r * 0.5, r * 2.0, r), false, c))
		m.get_parent().add_child(_pool)
	_pool.position = _drawn_at()
	_pool.queue_redraw()


func _bars_at(h: float, V: Vector2) -> void:
	if _bars == null:
		_bars = CanvasLayer.new()
		_bars.layer = 20
		add_child(_bars)
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_bars.add_child(r)
			_rects.append(r)
	for i in 2:
		var r: ColorRect = _rects[i]
		r.visible = h > 0.0
		r.size = Vector2(V.x, h)
		r.position = Vector2(0, 0 if i == 0 else V.y - h)
