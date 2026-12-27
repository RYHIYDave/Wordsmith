## THE STAGE FOR THE MAGE (tools/first/mage_stage.sh): her three casts at the pace the game gives them (a cast every 14 pictures, the blow on the 5th), her Wave flying by the rules' own numbers
## (half a tile before her, a tile to either side, 9 tiles a second, 6 far, through everybody). Everything else is stage/stage.gd.
extends "res://stage.gd"

const HIT := 5.0 / 30.0
const NEXT := 14.0 / 30.0

class Kit extends RefCounted:
	var shots: Array = []
	var C := {"lists": {"14": {"hit": HIT, "fps": 30}, "19": {"hit": HIT, "fps": 30}, "20": {"hit": HIT, "fps": 30}}}

class Made extends RefCounted:
	func of_shot(_p: Dictionary) -> String:
		return ""

class FxM extends "res://stage.gd".Fx:
	var kit := Made.new()
	func glow(_x: float, _y: float, _r: float, _dur: float, _most := 24) -> void:
		pass

var waves := {}


func _ready() -> void:
	super()
	fx.queue_free()
	fx = FxM.new()
	add_child(fx)
	move_child(fx, 1)
	h.fx = fx
	h.kit = Kit.new()


func _process(dt0: float) -> void:
	var dt := dt0 * (0.06 if fx.held > 0.0 else 1.0)
	_fly(dt)
	if plan.is_empty() or plan[0][0] != "chain":
		super(dt0)
		return
	var p: Array = plan[0]
	fx._since_hold += dt0
	if fx.held > 0.0:
		fx.held -= dt0
	h._clock += dt
	t += dt
	if cut < 0:
		cut = 0
		cut_t = 0.0
		landed = false
		h.turn(Vector2(1, 0).rotated(deg_to_rad(float(p[2]))))
		if arg.get("foes", "1") == "1":
			for q in [[2.4, 0.2], [3.3, 0.8], [3.4, -0.7], [4.6, 0.1], [5.2, -0.9], [5.6, 0.7]]:
				_foe(h.world + h.face * float(q[0]) + h.face.orthogonal() * float(q[1]), "small" if q[0] != 4.6 else "medium")
	else:
		cut_t += dt
	if cut_t >= NEXT and t < float(p[1]) - 1.2:
		cut_t -= NEXT
		cut = (cut + 1) % 3
		landed = false
	var list: int = [14, 19, 20][cut]
	var i := int(cut_t * 30.0 + 0.001)
	if i >= 28:
		list = 0
	if cut_t >= HIT and not landed:
		landed = true
		h.kit.shots.append({"x": h.world.x + h.face.x * 0.5, "y": h.world.y + h.face.y * 0.5, "vx": h.face.x * 9.0, "vy": h.face.y * 9.0, "r": 1.0, "dist": 6.0, "element": arg.get("el", "phys"), "look": "wave", "hit": [], "words": [],
			"age": 0.0, "n": 0, "flown": 0.0})
	h.position = Iso.to_screen(h.world.x, h.world.y)
	h.show_(list, i, dt)
	if h.first != null and h.first.shows() and h.first.now["name"].begins_with("tap") and (marks.is_empty() or marks[-1][1] != "%s %d" % [h.first.now["name"], h.first.now["i"]]):
		marks.append([n, "%s %d" % [h.first.now["name"], h.first.now["i"]]])
	for m in foes.duplicate():
		m.step(dt)
		if m.dead and m.t > 2.4:
			foes.erase(m)
			m.queue_free()
	cam.position = (h.position + h.face_seen() * 70.0 + Vector2(0, -24) - h.nudged).round() if h.has_method("face_seen") else (h.position + Iso.to_screen(h.face.x, h.face.y).normalized() * 70.0 + Vector2(0, -24) - h.nudged).round()
	get_node("Shade").queue_redraw()
	if t >= float(p[1]):
		t = 0.0
		plan.pop_front()


func _fly(dt: float) -> void:
	for p in h.kit.shots.duplicate():
		p["age"] += dt
		var by := 9.0 * dt
		p["x"] += p["vx"] / 9.0 * by
		p["y"] += p["vy"] / 9.0 * by
		p["dist"] -= by
		p["flown"] += by
		for m in foes:
			if m.dead or p["hit"].has(m) or m.world.distance_to(Vector2(p["x"], p["y"])) > 1.35:
				continue
			p["hit"].append(m)
			m.life -= 1
			if m.life <= 0:
				m.dead = true
				m.t = 0.0
			h.first.Answers.met(h, m, 0, false)
		if p["dist"] <= 0.0:
			h.kit.shots.erase(p)
