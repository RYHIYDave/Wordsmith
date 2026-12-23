## WHERE THE FOREST'S CREEPERS COME OUT OF THE GROUND while they have the Foreman's far grip (foreman.gd TWO PULL): a place torn open, moving, clear to be struck. Struck enough,
## it lets go. It strikes nobody.
extends RefCounted

const Gear := preload("res://scripts/jungle/foreman_gear.gd")

var S = null
var F = null
var t := 0.0
var node: Node2D
var H = Gear.Heap.new()
var gone := -1.0
var hurt_t := 0.0


func draws_itself() -> bool:
	return true


func head() -> float:
	return 34.0


## (not before it has pulled once: till then it has the whole forest behind it)
func reachable(_m) -> bool:
	return gone < 0.0 and int(F.taut.get("swept", 0)) > 0


func step(_m, dt: float, _h) -> void:
	t += dt
	hurt_t = maxf(0.0, hurt_t - dt)


func takes(m) -> float:
	hurt_t = 0.25
	S.leaves(m.world, 5)
	return 1.0


func sink() -> void:
	gone = 0.0


func died(m) -> void:
	gone = 0.0
	S.leaves(m.world, 44)
	S.sfx.play("princess_vine", 2.0)
	F.root_dead()


func shown(m) -> Dictionary:
	if node == null:
		node = Node2D.new()
		node.material = Gear.mat()
		node.draw.connect(func():
			H.draw(node))
		m.add_child(node)
		m.move_child(node, 0)
	var dt: float = m.get_process_delta_time()
	if gone >= 0.0:
		gone += dt
		if not m.dead and gone > 0.5:
			m.mgr.list.erase(m)
			m.queue_free()
		if m.dead:
			m._dead_for = maxf(m._dead_for, 28.6)
	H.clear()
	var up := clampf(t / 0.4, 0.0, 1.0) * (1.0 if gone < 0.0 else clampf(1.0 - gone / 0.5, 0.0, 1.0))
	var a: float = 0.0
	if F.me != null and is_instance_valid(F.me):
		a = (Gear.plane(F.me.world) - Gear.plane(m.world)).angle()
	# (thick roots standing out of the torn ground on every side, bent back into it; the pull leans them toward him)
	for i in 7:
		var b := i * TAU / 7.0 + 0.3
		var lean := Vector2.from_angle(a) * (10.0 + 3.0 * sin(t * 15.0 + i))
		var d := Vector2.from_angle(b)
		var h := (30.0 + 12.0 * sin(i * 2.4)) * up + (5.0 * sin(t * 40.0 + i) if hurt_t > 0.0 else 0.0)
		var pts: Array = []
		for k in 7:
			var s := k / 6.0
			var p := d * (30.0 - 34.0 * s) + lean * sin(s * PI) * 1.2
			pts.append(Vector3(p.x, p.y, h * sin(minf(1.0, s * 1.15) * PI * 0.62)))
		Gear.strip(H, pts, 5.6, "creeper%d" % [1, 0, 2, 1, 0, 1, 2][i], 96.0, 16.0, 0.8, false, 1.6 if hurt_t > 0.12 else 1.0)
	for i in 9:
		var b := i * 0.698 + 0.2
		var q := Vector2.from_angle(b) * (34.0 + 5.0 * sin(i * 3.0))
		if up > 0.3:
			Gear.sprite(H, "leaf%d" % posmod(int(roundf(b / (TAU / 8.0))), 8), Vector2(q.x, q.y * 0.5 - 3.0))
	node.queue_redraw()
	return {"hide": true}
