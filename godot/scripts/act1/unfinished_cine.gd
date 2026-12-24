## THE UNFINISHED'S OPENING ON THE SCREEN (act1/unfinished.gd, made again, behind its switch `UF2`): as he tears himself out of the
## wall, the camera drawn over to him (the hero's own, its look leaned his way and closed in a little), black bars across the top and
## the bottom of the screen and the screen's writing put away, as the city's gate frames its moment (city_gate.gd); his name across
## the screen as he roars; all of it eased back as he is out. His words, 8 Dec 2026: “I want him to be in the wall as you walk up and
## tears himself out to start the fight.  And I want it to be cool and cinematic”.
extends Node

## (how long the framing takes to come in and to go; how much of the screen each bar takes, at most; how close the camera comes)
const FRAME_IN := 0.8
const FRAME_OUT := 0.9
const BARS := 0.09
const ZOOM := 1.06
## (where on him the camera looks: so far up from his feet, game pixels; and how far of the way from the hero to him)
const UP := 118.0
const TOWARD := 0.94
const EASE := 5.0
## (how long past his tearing out the camera stays on him)
const HOLD := 0.7

const SceneSafe := preload("res://scripts/scene_safe.gd")

static var _on: Node = null

var m
var hero
var main
var long := 0.0
var t := 0.0
var _k := 0.0
var _out := false
var _bars: CanvasLayer
var _rects: Array[ColorRect] = []
var _hud_was := [true, true]


## Begun as he begins to tear himself out (`long`: how long that takes).
static func begin(boss, h, secs: float) -> void:
	if _on != null and is_instance_valid(_on):
		_on.queue_free()
	var c = load("res://scripts/act1/unfinished_cine.gd").new()
	c.m = boss
	c.hero = h
	c.long = secs
	c.main = boss.mgr.main if boss.mgr != null else null
	boss.mgr.add_child(c)
	_on = c
	# (NOBODY TOUCHES HIM while his tearing out holds the hero, and the others give way: scene_safe.gd)
	SceneSafe.hold(c, boss, h)


## His name across the screen, as he roars.
static func name_card(boss, secs: float) -> void:
	var mn = boss.mgr.main if boss.mgr != null else null
	if mn != null:
		mn.boss_card(boss.title, secs)
		# (MENDED, act1/unfinished.gd UNF_INTRO_MENDS: low on the screen, just over the bottom bar, its band clear of him: hud.gd `at`)
		if load("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS and mn._hud != null:
			mn._hud.card["at"] = 0.8


## He is out: the framing held on him a moment more, then eased away (as `HOLD` says).
static func finish(_boss, _h) -> void:
	pass


func _ready() -> void:
	if main != null and main._hud != null:
		_hud_was = [main._hud.visible, main._mini.visible if main._mini != null else true]


func _exit_tree() -> void:
	if load("res://scripts/boss_cine.gd").HERO_BAR_OFF and is_instance_valid(hero):
		hero.bar_off = false
	SceneSafe.let_go(self)


func _process(dt: float) -> void:
	t += dt
	if t >= long or not is_instance_valid(m) or m.dead or not is_instance_valid(hero) or not hero.alive:
		SceneSafe.let_go(self)
	# (held on him a moment past his tearing out, as he settles and his name is read; then eased back to the hero)
	if not is_instance_valid(m) or m.dead or not is_instance_valid(hero) or not hero.alive or t >= long + HOLD:
		_out = true
	var want := 0.0 if _out else 1.0
	_k = lerpf(_k, want, 1.0 - exp(-dt * EASE))
	if _out and _k < 0.01:
		_k = 0.0
	var cam: Camera2D = hero._cam if is_instance_valid(hero) else null
	if cam != null:
		var z := lerpf(1.0, ZOOM, _k)
		cam.zoom = Vector2(z, z)
		var aim: Vector2 = hero.position.lerp(m.position + Vector2(0, -UP), TOWARD) if is_instance_valid(m) else hero.position
		hero.lean = (aim - hero.position - Vector2(0, -24)) * _k
	var V: Vector2 = get_viewport().get_visible_rect().size
	_bars_at(roundf(V.y * BARS * _k), V)
	if load("res://scripts/boss_cine.gd").HERO_BAR_OFF and is_instance_valid(hero):
		hero.bar_off = hero.scene_on and _k >= 0.05
	if main != null:
		if main._hud != null:
			# (MENDED, act1/unfinished.gd UNF_INTRO_MENDS: the screen's writing put away but for his name, hud.gd card_only)
			if load("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS:
				main._hud.card_only = _k >= 0.05
				main._hud.visible = bool(_hud_was[0])
				main._hud.queue_redraw()
			else:
				main._hud.visible = _k < 0.05 and bool(_hud_was[0])
		if main._mini != null:
			main._mini.visible = _k < 0.05 and bool(_hud_was[1])
	if _out and _k <= 0.0:
		if is_instance_valid(hero):
			hero.lean = Vector2.ZERO
			if hero._cam != null:
				hero._cam.zoom = Vector2.ONE
		if main != null:
			if main._hud != null:
				if load("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS:
					main._hud.card_only = false
				main._hud.visible = bool(_hud_was[0])
			if main._mini != null:
				main._mini.visible = bool(_hud_was[1])
		if _on == self:
			_on = null
		queue_free()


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
