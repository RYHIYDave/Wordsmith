## A BOSS'S ENTRANCE (BOSS INTROS), made from the Unfinished's opening (act1/unfinished_cine.gd) so that any boss can have one. His
## words, 20 Dec 2026: “I'd like intros like the unfinished gets for all the bosses when you enter the arenas”.
## As the boss's fight begins (doors.gd _intro: his gate fallen behind the hero, or out on his ground the hero come into it), for a
## kind in TABLE: the camera drawn over to him (the hero's own, its look leaned his way and closed in a little), black bars across
## the top and the bottom of the screen, the screen's writing put away but for his name; the hero held where he stands; the boss
## waiting all through it as a boss waits today (monster.gd `waits`: nothing reaches him, "Not yet", and he strikes nothing), but
## moving as his entrance has him (`pose`: his own drawn moves, his facing, where he ends up); his line said in his own voice as
## today, his name across the screen; then the fight begins as it does today, and the framing is eased back to the hero.
## OFF until his yes to its film (PICTURES FIRST): `static var BOSS_INTROS`, `--bossintros=1` for a run (main.gd). With it off, and
## for every kind not in TABLE, nothing of this is made and the game is as it was. The Unfinished keeps his own opening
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

## EACH BOSS'S ENTRANCE, made only of what is drawn for him: `long`, seconds till his fight begins (the framing eased back from
## then); `beats`, what happens when, seconds from the start:
##   line   his line (doors.gd LINES, one at random), over him and in his own voice, `secs` up (doors.gd SAY_FOR)
##   face   turned to the hero
##   clip   his drawn move `clip` played from its first frame (held on its last); `face` true: turned to the hero as it begins
##   idle   back to his stand
##   sound  the game's sound `name` at `db`
##   kick   the screen kicked `n`
##   hold   the game held `secs` (fx.gd hold_for: the art rulebook's Movement 7)
##   slam   the Headsman's slam on the floor (perils.gd vault_slam), `fwd` tiles before him and `left` to his left as he is drawn
##   name   his name across the screen, `secs` (main.gd boss_card: it comes up 1 s in, hud.gd NAME_AT)
##   move   he is where his move has carried him: `fwd`, `left` tiles (headsman.gd SHIFT), if he may stand there
## THE CAMERA, where his own: `ease` (how quickly the framing comes in and goes, else EASE); `zoom` (a whole number keeps his pixels whole: no blur, no shimmer), `toward` (how far of the way from the
## hero to him it looks), `up` (game pixels up from his feet); `follow` {from, to, fwd, left}: his move carries him so far on in his
## pictures between those seconds (his place moves only as the move ends), and the camera and his light go with him; `both`
## {from, to}: between those seconds the camera eases to look between him and the hero, so that both are in the frame.
## HIS LIGHT, where his own (`light`): a hole cut in the place's dark round him (look.gd spot: what the game's torches and his own
## lights do), `r` game pixels, `a` strong, `up` from his feet; and a pool on the floor under him in the enemy's colours (`pool`,
## `pool_a`; never cyan), for the entrance's length.
const TABLE := {
	## THE HEADSMAN (floor 2): the hero comes into the yard and the gate drops behind him. The camera is on the executioner, close, as
	## he is already going down into his crouch; he vaults over the yard's low wall on his axe and brings it down on the flags between
	## them, the yard shaken; his name as he rises over the cracked stone; he names what he wants ("Kneel.") as he swings the axe round
	## low before him; he comes on. (His line is said once the vault has set him down where it carried him, so that it stands over him.) His vault and his swing as the game draws them (headsman.gd ACTS "vault": 2.5 s, the slam at 1.44 s,
	## VAULT, SHIFT; "lunge", list `attack`, 1.53 s), their own sounds, and his line.
	"headsman": {
		"long": 4.4,
		"zoom": 2.0, "toward": 0.97, "up": 34.0, "ease": 10.0,
		"follow": {"from": 0.85, "to": 1.35, "fwd": 3.061862178478973, "left": 0.0},
		"both": {"from": 0.95, "to": 1.44},
		"light": {"r": 52.0, "a": 0.95, "up": 30.0, "pool": "#ffd27a", "pool_a": 0.35, "pool_r": 46.0},
		"beats": [
			{"t": 0.0, "do": "clip", "clip": "vault", "face": true},
			{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -6.0},
			{"t": 1.44, "do": "slam", "fwd": 6.121, "left": -0.102},
			{"t": 1.44, "do": "kick", "n": 7.0},
			{"t": 1.44, "do": "hold", "secs": 0.1},
			{"t": 1.44, "do": "sound", "name": "slam", "db": 0.0},
			{"t": 1.44, "do": "sound", "name": "explode", "db": -4.0},
			{"t": 2.0, "do": "name", "secs": 3.6},
			{"t": 2.5, "do": "line", "secs": 2.0},
			{"t": 2.5, "do": "move", "fwd": 3.061862178478973, "left": 0.0},
			{"t": 2.5, "do": "clip", "clip": "attack", "face": true},
			{"t": 2.5, "do": "sound", "name": "swing", "db": -2.0},
			{"t": 4.03, "do": "idle"},
		],
	},
}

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


## Whether this boss has an entrance now: the switch on and his kind in the table.
static func takes(boss) -> bool:
	return BOSS_INTROS and boss != null and not boss.dead and TABLE.has(str(boss.kind))


## His entrance begun as his fight begins (doors.gd _intro); how long till the fight begins, for his wait (doors.gd intro_t).
static func begin(boss, h, mn) -> float:
	if _on != null and is_instance_valid(_on):
		_on.queue_free()
	var c = load("res://scripts/boss_cine.gd").new()
	c.m = boss
	c.hero = h
	c.main = mn
	c.spec = TABLE[str(boss.kind)]
	c.long = float(c.spec["long"])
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
			c.a = float(L["pool_a"]) * _k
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
