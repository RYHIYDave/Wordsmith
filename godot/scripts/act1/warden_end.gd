## THE WARDEN'S END (act1/warden_anew.gd; his pictures `fled`, `haul`, `end`). The ones he locked up have waited a long time: chains out of one of his own
## cells take him by the gate on his back and haul him off across his hall, his heels ploughing the floor; arms come out of the dark and take him in; the
## door falls shut. His lantern lies there. Then the key turns by itself.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Chain := preload("res://scripts/act1/warden_chain.gd")

const FLED := 0.5
const LAMP_AT := 1.75
const IN_AT := 1.8
const END := 34.0 / 15.0
const SHUTS := 0.14

var boss
var gate
var mgr
var door
var t := 0.0
var phase := "fled"
var foot := Vector2.ZERO
var out := Vector2(1, 0)
var from := Vector2.ZERO
var pace := 0.0
var lean := Vector2.ZERO
var zoom := 1.0
var _links: Node2D
var _furrow: Node2D
var _ploughed: Array = []
var _lamp: Sprite2D
var _glow: Node2D
var _key: Sprite2D
var _turned := false
var _clicks := false
var _dust := 0.0


func _ready() -> void:
	process_priority = 101
	_links = Node2D.new()
	_links.draw.connect(_draw_links)
	mgr.stands.add_child(_links)
	_furrow = Node2D.new()
	_furrow.draw.connect(_draw_furrow)
	mgr.main.look.flat_layer.add_child(_furrow)
	from = boss.world
	# (killed by his own wall, or while it stands: he lies there till it has gone up; then they come for him)
	if gate.phase != "none":
		phase = "lies"
		boss.h2.look = boss.h2.look
		return
	_let_go()


func _let_go() -> void:
	boss.h2.look = out
	boss.face = out
	# (his hammer lies where he let go of it)
	var side := Vector2(-out.y, out.x)
	gate.lie(boss.world + out * 0.9 + side * 0.8, "hammer", false)
	gate.dust(boss.world + out * 0.9 + side * 0.8, 6, 0.8)
	mgr.sfx.play("warden_stoneA", -0.9)
	door.open = 0.0
	door.again()


func shown() -> Dictionary:
	match phase:
		"lies":
			return {"list": "pinned", "i": mini(12, int(t * 30.0))}
		"fled":
			return {"list": "fled", "i": mini(9, int(t * 20.0))}
		"haul":
			return {"list": "haul", "i": int(t * 14.0) % 8}
		"end":
			return {"list": "end", "i": mini(33, int(t * 15.0))}
	return {"hide": true}


func _process(dt: float) -> void:
	if get_tree().paused:
		return
	if not is_instance_valid(boss):
		_camera(dt, false)
		return
	t += dt
	match phase:
		"lies":
			if gate.phase == "none":
				t = 0.25
				phase = "fled"
				_let_go()
		"fled":
			door.open = clampf((t - 0.1) / 0.2, 0.0, 1.0)
			door.again()
			if t >= FLED:
				phase = "haul"
				t = 0.0
				mgr.sfx.play("warden_haul")
				boss.h2.later(self, 1.05, mgr.sfx, "warden_haul", -1.4)
				boss.h2.later(self, 2.1, mgr.sfx, "warden_haul", -3.1)
		"haul":
			pace = minf(13.0, pace + 30.0 * dt)
			var to: Vector2 = foot - boss.world
			var step := pace * dt
			_ploughed.append(boss.world)
			_furrow.queue_redraw()
			_dust -= step
			if _dust <= 0.0:
				_dust = 0.8
				gate.dust(boss.world + out * 0.7, 4, 0.6)
			if to.length() <= step:
				boss.world = foot
				phase = "end"
				t = 0.0
				mgr.hero.kick(5.0)
				mgr.sfx.play("warden_death")
				gate.dust(foot, 8, 1.0)
			else:
				boss.world += to.normalized() * step
			boss._place()
		"end":
			var k := clampf((t - IN_AT) / (END - IN_AT), 0.0, 1.0)
			boss.world = foot - out * 0.75 * k * k
			boss._place()
			var d := 1.0 - 0.94 * k
			boss.modulate = Color(d, d, d * 1.02 + 0.02, 1.0 if k < 0.6 else 1.0 - (k - 0.6) / 0.4)
			if _lamp == null and t >= LAMP_AT:
				_lay_lamp()
			if t >= END:
				phase = "shuts"
				t = 0.0
		"shuts":
			var k := clampf(t / SHUTS, 0.0, 1.0)
			door.open = 1.0 - k * k
			door.again()
			if k >= 1.0:
				phase = "still"
				t = 0.0
				mgr.hero.kick(6.0)
				mgr.sfx.play("warden_gate", -4.2)
				gate.dust(foot - out * 0.4, 8, 0.9)
				_key = gate._pic("key")
				# (in the lock at the leaf's free edge)
				# (it stands before the leaf, whose place it has: a hair nearer)
				var on := Node2D.new()
				on.position = door.position + Vector2(0, 3)
				mgr.stands.add_child(on)
				_key.position = door._leaf(26, 34.0) - Vector2(0, 3)
				_key.offset = -_key.region_rect.size / 2.0
				_key.scale = Vector2(1.5, 1.5)
				on.add_child(_key)
		"still":
			# (nobody near it. It goes round, once, with a click)
			if t > 1.0:
				if not _clicks:
					_clicks = true
					mgr.sfx.play("warden_lastkey")
				var k := clampf((t - 1.0) / 0.55, 0.0, 1.0)
				_key.modulate = Color(1, 1, 1).lerp(Color(2.4, 2.0, 1.4), sin(k * PI))
				_key.scale.x = 1.5 * [1.0, 0.6, 0.2, -0.2, -0.6, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0][int(k * 10.0)]
				if k >= 1.0 and not _turned:
					_turned = true
					boss.h2.dress_sounds(boss, false)
					boss.h2._tell("the key turns")
	_links.queue_redraw()
	_camera(dt, phase != "lies" and (phase != "still" or t < 2.8))


func _lay_lamp() -> void:
	var p := foot + out * 1.25 + Vector2(-out.y, out.x) * 0.5
	_lamp = gate.lie(p, "lamp", false)
	_glow = gate.Lamp.new()
	_glow.k = 1.6
	_glow.position = Iso.to_screen(p.x, p.y)
	mgr.main.look.flat_layer.add_child(_glow)


func _draw_links() -> void:
	if phase != "haul" and not (phase == "fled" and t > 0.22):
		return
	var c := Iso.to_screen(foot.x - out.x * 0.85, foot.y - out.y * 0.85) - Vector2(0, 30)
	var b: Vector2 = boss.position
	var k := clampf((t - 0.22) / 0.2, 0.0, 1.0) if phase == "fled" else 1.0
	for q in [Vector2(-16, -96), Vector2(14, -70), Vector2(-6, -44)]:
		Chain.links(_links, c, c.lerp(b + q, k), 5.0)


## (two furrows, his heels': dark, their far edge lit)
func _draw_furrow() -> void:
	var side := Vector2(-out.y, out.x) * 0.5
	for s: float in [1.0, -1.0]:
		for i in _ploughed.size():
			if i % 2 and i < _ploughed.size() - 1:
				continue
			var w: Vector2 = _ploughed[i] + side * s + out * 0.75
			var p := Iso.to_screen(w.x, w.y)
			var r := 3.0 + 2.0 * absf(sin(i * 1.7 + s))
			_furrow.draw_rect(Rect2((p - Vector2(8, r / 2.0)).snapped(Vector2(2, 2)), Vector2(16, maxf(2.0, r)).snapped(Vector2(2, 2))), Color("#15153a"))
			_furrow.draw_rect(Rect2((p - Vector2(8, r / 2.0 + 2.0)).snapped(Vector2(2, 2)), Vector2(16, 2)), Color(0.55, 0.62, 0.8, 0.5))


func _camera(dt: float, on: bool) -> void:
	var h = mgr.hero
	var to := Vector2.ZERO
	if on:
		var at: Vector2 = Iso.to_screen(foot.x, foot.y) if phase in ["shuts", "still"] or not is_instance_valid(boss) else boss.position
		to = (at + Vector2(0, -50) - Iso.to_screen(h.world.x, h.world.y)) * 0.62
		var view: Vector2 = h.get_viewport().get_visible_rect().size
		to = to.clamp(-view * 0.36 / zoom, view * 0.36 / zoom)
	elif lean.length() < 1.0:
		_near(dt, 1.6)
		if phase == "still" and t > 4.0 and lean != Vector2.ZERO:
			lean = Vector2.ZERO
			h.lean = lean
		return
	lean += (to - lean) * (1.0 - exp(-dt * 3.0))
	h.lean = lean
	_near(dt, 1.0)


## (closer and closer on the door, until the key has turned)
func _near(dt: float, slow: float) -> void:
	var want := 2.0 if phase in ["end", "shuts"] or (phase == "still" and t < 2.6) else 1.0
	if zoom == want:
		return
	zoom += (want - zoom) * (1.0 - exp(-dt * 1.5 * slow))
	if absf(zoom - want) < 0.004:
		zoom = want
	mgr.hero._cam.zoom = Vector2(zoom, zoom)


func _exit_tree() -> void:
	if mgr != null and is_instance_valid(mgr) and mgr.hero != null and is_instance_valid(mgr.hero):
		mgr.hero.lean = Vector2.ZERO
		if mgr.hero._cam != null and zoom != 1.0:
			mgr.hero._cam.zoom = Vector2.ONE
