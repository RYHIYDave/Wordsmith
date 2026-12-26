## THE FLESHMANCER'S END in his last act with one great arm (flesh_onearm.gd ONE_ARM, off): ONE BEAT THAT DOES NOT COME. The heart fills, and stands, and nothing; its colour goes; the vessels go grey
## from the walls in, and lie flat; the light goes out of the hall; and it stays the heart, its own outline, its vessels and all, as the air goes out of it, a step and a stop, a step and a stop, till
## it lies over its hole like a glove of itself. Meanwhile his own dead come for him, as they always did: he holds on to his staff and is drawn down past it. It is left standing.
## His pictures' moments: src/art/fleshmancer_end.ts END. Begun by flesh_onearm_last.gd died.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Open := preload("res://scripts/flesh_onearm_heart.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
## (when each picture of its dying is shown, seconds: src/art/fleshmancer_open_moves.ts `dies`)
const DIES := [0.0, 0.55, 1.05, 1.3, 1.62, 1.72, 1.8, 2.25, 2.35, 2.43, 2.95, 3.05, 3.13, 3.7, 3.82, 3.95]
const SLIPS := [4.6, 4.8]
const FIRE_SINKS := 5.33

var ai
var fx
var H
var m
var at := Vector2.ZERO
var t := 0.0
var E: Dictionary
var him: Sprite2D
var _done := {}
var _step := -1


func begin(rules, who) -> void:
	ai = rules
	fx = rules.fx
	H = rules.H
	m = who
	at = m.world
	E = Open.J["end"]
	ai.beats = {}
	him = Sprite2D.new()
	him.centered = false
	him.region_enabled = true
	him.texture = load(Open.DIR + "openend.png")
	him.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	him.material = Anew.ink(Open.DIR + "openend_ink.png")
	fx.stands.add_child(him)
	him.position = Iso.to_screen(at.x, at.y)
	m.modulate.a = 0.0


func _once(what: String, when: float) -> bool:
	if t < when or _done.has(what):
		return false
	_done[what] = true
	return true


func _process(dt: float) -> void:
	t += dt
	if not is_instance_valid(fx):
		queue_free()
		return
	var there := is_instance_valid(m)
	if there:
		m.modulate.a = 0.0
		ai.soften(m.mgr.sfx, ai.STEAD_END)
	var hero = ai.hero_ if is_instance_valid(ai.hero_) else null
	var c: Vector2 = Iso.to_screen(H.at.x, H.at.y)
	if hero != null and t < 9.0:
		ai._looks(hero)
	H.behind = [at] + ([hero.world] if hero != null else [])
	fx.begin(dt)
	fx.lights.clear()
	# --- the light: it stands full, and waits; then there is only his skull's
	var live: float = 1.0 - ai.smooth((t - 1.0) / 0.5)
	if fx.veil != null and fx.veil.visible:
		# (he died as it beat: the dark of that beat goes out within the first second, or the hall would never come back out of it)
		fx.dark_to = 0.0
		fx.dark = move_toward(fx.dark, 0.0, dt * 1.6)
		fx.shut_out([[ai.hall, Open.MID, 330.0, 1.0], [at, 40.0, 170.0, 0.9]] + ([[hero.world, 30.0, 170.0, 0.9]] if hero != null else []))
		fx.veil.visible = fx.dark > 0.005
	fx.dusk = move_toward(fx.dusk, lerpf(0.45, 0.94, ai.smooth((t - 0.9) / 0.6)) - 0.66 * ai.smooth((t - 5.6) / 1.4), dt * 2.0)
	fx.lamp(c, 420.0, 0.95 * live, Open.ROSE)
	fx.lamp(c, 240.0, 0.4 * (1.0 - live), Color8(170, 150, 200))
	# --- the vessels, grey from the walls in
	H.beat = -1.0
	H.lump = Vector2(-1, 0)
	H.alive = lerpf(17.0, -0.5, clampf((t - 1.15) / 1.9, 0.0, 1.0))
	H.tone = Color(0.72, 0.62, 0.8).lerp(Color(0.56, 0.5, 0.64), 1.0 - live)
	H.glow = lerpf(-1.0, 0.6, live)
	H.open = 1.0
	# --- the heart
	H.film = "dies"
	H.drag = -1
	H.dragged = move_toward(H.dragged, 0.0, dt * 4.0)
	H.sunk = 0.0
	H.hurt = 0.0
	var n := 0
	while n + 1 < DIES.size() and t >= float(DIES[n + 1]):
		n += 1
	H.pic = n
	H.lit = Color(1.0, 0.96, 0.98).lerp(Color(0.72, 0.68, 0.78), ai.smooth((t - 1.0) / 1.4))
	if n != _step:
		_step = n
		# (each time the air goes out of it a little dust runs from under its hem, and one hears it)
		if n in [4, 7, 10, 13]:
			fx.burst(H.at + Vector2(1.2, 1.2), 120.0, 48.0, 0.7, 0.4, PI / 2.0, 1.4)
			ai.snd("sags", [4, 7, 10, 13].find(n) + 1)
			if hero != null:
				hero.kick(1.6)
	# --- one that was loose goes limp, and is grey
	if ai.tube != null and is_instance_valid(ai.tube):
		ai.tube.back = 1e6
		ai.tube.falls = minf(ai.tube.falls, maxf(ai.tube.t, 0.5))
		ai.tube.grey = clampf((t - 1.1) / 0.9, 0.0, 0.9)
		ai.tube.heart_k = live
		ai.tube.show_(dt, Vector3(0, 0, Open.MID))
		ai.tube.shade_ahead(0.0, 0.0)
	# --- him
	var i := mini(int(t * float(E["fps"])), E["step"].size() - 1)
	Open._put(him, E["pics"][int(E["step"][i])])
	var fire := clampf((float(E["out"]) - t) / 0.4, 0.0, 1.0)
	if fire > 0.0:
		var s: Array = E["skull"][i]
		fx.skull_light(him.position + Vector2(float(s[0]) * 0.5, 6.0), (0.95 + 0.06 * sin(t * 9.0) + 0.05 * sin(t * 23.0)) * fire)
	if there:
		if _once("greys", 1.15):
			ai.snd("greys")
		if _once("slip1", SLIPS[0]):
			ai.snd("slips", 1)
		if _once("slip2", SLIPS[1]):
			ai.snd("slips", 2)
		if _once("sinks", FIRE_SINKS):
			ai.snd("fire_out")
	if ai.side_ != null:
		ai.side_.show([[hero._sprite, false]] if hero != null else [], c - Vector2(0, Open.MID), 0.9 * live, Open.ROSE)
	H.show(dt)
	fx.end(dt)
