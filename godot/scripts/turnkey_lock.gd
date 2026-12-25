## THE TURNKEY'S LOCK (turnkey_key.gd): his key turned in the floor, the stones turning under the hero, the light running to them from the keyhole, and a cage of
## bars shooting up round them, a gap in it toward him that shuts last. Who is in it is in it, who is out is out, but by the gap, or by a place where three blows
## have fallen on one bar. Its pictures: tools/turnkey_key_fx_bake.ts.
extends Node

const Iso := preload("res://scripts/iso.gd")
const New := preload("res://scripts/turnkey_anew.gd")
## The ring its bars stand on, tiles; how far to either side of it a body is held; how many bars.
const R := 1.4
const HOLD := 0.28
const N := 18
const CAUGHT := 1.6
## When (his act's clock) the bars beside the gap come up, and the last two, which shut it.
const NARROW := 1.55
const SHUT := 1.7
const FADE := 0.55
const BLOWS := 3
## (the one that stands, for the hero's blows: perils.gd floor_blow)
static var stands = null
static var _data := {}
static var _tex := {}

var at := Vector2.ZERO
var t := 0.0
var K := {}
var gap := 0.0
var hole := Vector2.ZERO
var m
var row
var hero
## Whether the hero was in it when it shut; when it began to go down (-1: not yet).
var caught := false
var down := -1.0
var _decided := false
var _inside := {}
var _bars: Array = []
var _floor: Node2D
var _light := []
var _struck_at := -1.0
var broken := false


## Where the lock may stand nearest to `near`: floor all round it; not under `off` (he who turns it). INF: nowhere.
static func spot(map, near: Vector2, off: Vector2) -> Vector2:
	var best := Vector2.INF
	var bd := 1.7
	if map == null:
		return best
	for y in range(-5, 6):
		for x in range(-5, 6):
			var p := near + Vector2(x, y) * 0.3
			var d := p.distance_to(near)
			if d >= bd or (off != Vector2.INF and p.distance_to(off) < R + 0.45):
				continue
			var ok := true
			for i in 12:
				var q := p + Vector2.from_angle(TAU * i / 12.0) * (R + 0.25)
				if not map.walkable(floori(q.x), floori(q.y)):
					ok = false
					break
			if ok:
				bd = d
				best = p
	return best


func begun(his, r, h, c: Vector2, keyhole: Vector2, moments: Dictionary) -> void:
	m = his
	row = r
	hero = h
	at = c
	hole = keyhole
	K = moments
	t = float(K["in"])
	gap = (hole - at).angle()
	process_priority = 200
	r.add_child(self)
	stands = self
	if _data.is_empty():
		_data = JSON.parse_string(FileAccess.get_file_as_string(New.ROW + "lock_anew.json"))
		for n in ["lock_anew_floor", "lock_anew_bar"]:
			_tex[n] = load(New.ROW + n + ".png")
	_floor = Node2D.new()
	_floor.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	r.floor_node.add_child(_floor)
	_floor.draw.connect(_draw_floor)
	for i in N:
		var a := (i + 0.5) * TAU / N
		var off := absf(rad_to_deg(angle_difference(0.0, a)))
		var p := at + Vector2.from_angle(gap + a) * R
		var node := Node2D.new()
		node.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		node.position = Iso.to_screen(p.x, p.y)
		r.stands.add_child(node)
		var b := {"at": p, "node": node, "up": 0.0, "from": (SHUT - 0.1 if off < 15.0 else (NARROW - 0.1 if off < 35.0 else float(K["bars"]) + 0.14 * New._h(i, 31))),
			"kind": i % int(_data["bar"]["n"]), "hits": 0, "cut": false, "i": i, "shake": 0.0, "peep": 0.0}
		node.draw.connect(_draw_bar.bind(b))
		_bars.append(b)
	_light = [Iso.to_screen(at.x, at.y), 130.0, 0.1, Color("#ff6a50"), 0.06]
	r.lit.append(_light)


func over() -> bool:
	return down >= 0.0 and t - down > FADE


## Whether the hero is shut in it.
func holds() -> bool:
	return caught and down < 0.0 and not broken


## It goes down: its time is out, nobody is in it, or he who turned it is dead.
func open() -> void:
	if down < 0.0:
		down = t


## How wide the way through its gap is, to either side of its middle (radians); 0: shut.
func _gap_half() -> float:
	return deg_to_rad(40.0) if t < NARROW else (deg_to_rad(20.0) if t < SHUT else 0.0)


func _through(p: Vector2) -> bool:
	var a := angle_difference(gap, (p - at).angle())
	if absf(a) < _gap_half():
		return true
	if broken:
		for b in _bars:
			if b["cut"] and absf(angle_difference((p - at).angle(), (Vector2(b["at"]) - at).angle())) < 0.24:
				return true
	return false


func _process(dt: float) -> void:
	var was := t
	t += dt
	if not is_instance_valid(m) or not is_instance_valid(row):
		queue_free()
		return
	var s = m.mgr.sfx
	if was < float(K["bars"]) and t >= float(K["bars"]):
		New.say_new(s, "turnkey_bars", 0.0, "portcullis", -6.0, 0.6, 2)
		hero.kick(4.0)
	if was < SHUT and t >= SHUT:
		caught = bool(_inside.get(hero.get_instance_id(), false)) and hero.alive
		if caught and m.h2 != null and m.h2.has_method("caged"):
			m.h2.caged()
		if not caught:
			open()
	if down < 0.0 and ((caught and t >= SHUT + CAUGHT) or not hero.alive or m.dead):
		open()
	if over():
		queue_free()
		return
	if t >= float(K["bars"]) + 0.08 and (down < 0.0 or t < down + 0.08):
		_hold(hero, 0.28)
		for o in m.mgr.list:
			if is_instance_valid(o) and not o.dead and not o.held_in and o.state != "rise":
				_hold(o, minf(o.r, 0.42))
	for b in _bars:
		var up := clampf((t - float(b["from"])) / 0.1, 0.0, 1.0)
		if down >= 0.0:
			up = minf(up, 1.0 - clampf((t - down - 0.06 * New._h(b["i"], 8)) / 0.16, 0.0, 1.0))
		if b["up"] <= 0.0 and up > 0.0 and b["i"] % 3 == 0:
			row.thuds.append({"at": b["at"], "t": 0.0})
		b["up"] = up
		b["shake"] = maxf(0.0, float(b["shake"]) - dt)
		# (before they shoot they rattle in their holes, a finger high, then a hand: so one sees where the cage will stand)
		var w := clampf((t - float(K["in"]) - 0.1 * New._h(b["i"], 33)) / (float(b["from"]) - float(K["in"])), 0.0, 1.0)
		b["peep"] = (0.1 + 0.26 * w + 0.07 * absf(sin(t * (31.0 + 9.0 * New._h(b["i"], 34)) + b["i"] * 1.7)) * (0.4 + w)) if w > 0.0 and down < 0.0 else 0.0
		b["node"].queue_redraw()
	_light[2] = 0.55 * clampf((t - float(K["in"])) / 0.6, 0.1, 1.0) * (1.0 if down < 0.0 else 1.0 - clampf((t - down) / FADE, 0.0, 1.0))
	_floor.queue_redraw()


## One held to the side of the bars it is on.
func _hold(o, r: float) -> void:
	var id: int = o.get_instance_id()
	var d: Vector2 = o.world - at
	var l := d.length()
	if not _inside.has(id):
		_inside[id] = l < R
	if o != hero and l > R + 1.5:
		_inside[id] = false
		return
	# (by the gap, or where the bars are broken, from the one side to the other)
	if _through(o.world):
		if l > R - 0.6 and l < R + 0.9:
			_inside[id] = l < R
			return
	var into: bool = _inside[id]
	if into and l > R - HOLD:
		o.world = at + d / maxf(l, 0.01) * (R - HOLD)
		o._place()
	elif not into and l < R + HOLD:
		# (never into a wall: round the ring to the nearest place there is floor)
		var a := d.angle() if l > 0.01 else gap
		for k in 24:
			var q := at + Vector2.from_angle(a + (1.0 if k % 2 == 0 else -1.0) * ceilf(k / 2.0) * 0.13) * (R + HOLD)
			if row.map.fits(q.x, q.y, r):
				o.world = q
				o._place()
				break


## A blow of the hero's falls at `p`, `rad` round: on the bar nearest it.
static func struck(p: Vector2, rad: float) -> void:
	if stands != null and is_instance_valid(stands):
		stands._blow(p, rad)


func _blow(p: Vector2, rad: float) -> void:
	if broken or down >= 0.0 or t < float(K["bars"]) + 0.15 or t - _struck_at < 0.1 or not _inside.get(hero.get_instance_id(), false):
		return
	var best = null
	var bd := rad + 0.35
	for b in _bars:
		var d: float = Vector2(b["at"]).distance_to(p)
		if d < bd and not b["cut"]:
			bd = d
			best = b
	if best == null:
		return
	_struck_at = t
	New.say(m.mgr.sfx, "atkSteel", -8.0, 0.55, 2)
	# (three blows on one, a hand's breadth to either side of it no matter)
	var most := 0
	for k in [-1, 0, 1]:
		var b: Dictionary = _bars[posmod(int(best["i"]) + k, N)]
		b["hits"] += 1
		b["shake"] = 0.16
		most = maxi(most, b["hits"])
	if most >= BLOWS:
		broken = true
		for k in [-1, 0, 1]:
			_bars[posmod(int(best["i"]) + k, N)]["cut"] = true
		row.thuds.append({"at": best["at"], "t": 0.0})
		New.say(m.mgr.sfx, "gate_fall", -2.0, 0.75, 1)
		hero.kick(4.0)


func _exit_tree() -> void:
	if stands == self:
		stands = null
	if is_instance_valid(row):
		row.lit.erase(_light)
	for b in _bars:
		if is_instance_valid(b["node"]):
			b["node"].queue_free()
	if is_instance_valid(_floor):
		_floor.queue_free()


func _draw_floor() -> void:
	var F: Dictionary = _data["floor"]
	var u := smoothstep(float(K["turn0"]), float(K["turn1"]), t)
	var a := clampf((t - float(K["in"])) / 0.1, 0.0, 1.0)
	if down >= 0.0:
		a = 1.0 - clampf((t - down) / FADE, 0.0, 1.0)
	var k := clampi(roundi(u * (int(F["n"]) - 1)), 0, int(F["n"]) - 1)
	var o := Iso.to_screen(at.x, at.y)
	_floor.draw_texture_rect_region(_tex["lock_anew_floor"], Rect2(o - Vector2(F["ax"], F["ay"]), Vector2(F["w"], F["h"])), Rect2(k * float(F["w"]), 0, F["w"], F["h"]), Color(1, 1, 1, a))
	# THE CRACK the light runs along, from his key to the lock
	var A := Iso.to_screen(hole.x, hole.y)
	var edge := at + (hole - at).normalized() * 1.62
	var B := Iso.to_screen(edge.x, edge.y)
	var full := A.distance_to(B)
	if (hole - at).length() < 1.7 or full < 8.0:
		return
	var run := clampf((t - float(K["in"])) / 0.22, 0.0, 1.0)
	var n := maxi(3, int(full / 9.0))
	var w := (B - A) / full
	var v := Vector2(-w.y, w.x)
	var last := A
	var heat := 1.0 if t < SHUT else maxf(0.35, 1.0 - (t - SHUT))
	for i in range(1, n + 1):
		if float(i - 1) / n > run:
			break
		var c := (A.lerp(B, float(i) / n) + v * ((New._h(i, 41) - 0.5) * 11.0 if i < n else 0.0)).round()
		var wide := 2.0 + 3.0 * New._h(i, 43) * (1.0 - 0.5 * float(i) / n)
		_floor.draw_line(last, c, Color(0.03, 0.02, 0.08, a), wide + 3.0)
		_floor.draw_line(last, c, Color(New.PINK[1 + int(heat * 1.4)], a), wide)
		if New._h(i, 47) > 0.3:
			_floor.draw_line(last.lerp(c, 0.15), last.lerp(c, 0.8), Color(New.PINK[4] if heat > 0.6 else New.PINK[3], a), maxf(1.0, wide - 2.0))
		if i % 3 == 1:
			var q := (c + v * (6.0 if i % 2 == 0 else -7.0) + w * 5.0).round()
			_floor.draw_line(c, q, Color(New.PINK[1], 0.9 * a), 2.0)
		last = c


func _draw_bar(b: Dictionary) -> void:
	var up: float = maxf(b["up"], b["peep"])
	if up <= 0.0:
		return
	var B: Dictionary = _data["bar"]
	var node: Node2D = b["node"]
	var w := float(B["w"])
	var ay := float(B["ay"])
	var dx := roundf(sin(t * 90.0) * 2.0) if b["shake"] > 0.0 else 0.0
	if b["cut"]:
		node.draw_texture_rect_region(_tex["lock_anew_bar"], Rect2(-float(B["ax"]), -ay, w, B["h"]), Rect2(int(B["n"]) * w, 0, w, B["h"]))
		return
	var high := roundf(ay * up)
	var tail := float(B["h"]) - ay if up >= 1.0 else 0.0
	# (a hoop low and a hoop high from each bar to the next, once both stand)
	var next: Dictionary = _bars[posmod(int(b["i"]) + 1, N)]
	if up >= 1.0 and float(next["up"]) >= 1.0 and not next["cut"]:
		var to: Vector2 = next["node"].position - node.position
		for h in [22.0, 47.0]:
			node.draw_line(Vector2(dx, -h), to + Vector2(0, -h), Color("#07060f"), 5.0)
			node.draw_line(Vector2(dx, -h), to + Vector2(0, -h), Color("#333a52"), 3.0)
			node.draw_line(Vector2(dx, -h - 1.0), to + Vector2(0, -h - 1.0), Color("#74889c"), 1.0)
	node.draw_texture_rect_region(_tex["lock_anew_bar"], Rect2(-float(B["ax"]) + dx, -high, w, high + tail), Rect2(int(b["kind"]) * w, 0, w, high + tail))
