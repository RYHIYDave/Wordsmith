## THE WAY TO THE LAST MOORING, ALIVE (ship_shore.gd makes one of these where the whole way is laid, `--lastmooring=1`; its pictures: src/art/shore_rooms.ts, the movers of mooring.solid):
##   THE CHAIN jerks, once as he first comes near it, then now and then, harder and oftener the nearer he is to him who pulls: a wave that runs along it out of his hall, sand off its links.
##     THE SAME CHAIN SHUTS THE WAY behind him (the floor's boss gate, its mover `door0`), and lies slack when he who pulled is gone (`slack0`).
##   THE BOAT, struck, turns over; under it a chest.    THE TIDE: the lid of the chest on the sandbank brings the sea back over the bank for eight seconds, two eels in it: it drags him toward the beach.
##   HER HOLD ROLLS every nine seconds or so while he is in it: the lamp swings out first, the beams groan, then casks cross her deck in one or two of three lanes: they knock down whoever is there.
##   THE CAPSTAN (the floor's lever) winds her stern door up.    THE BOARDS over the captain's cabin break.
##   THE WRECKERS' ROW: carved lions that turn their heads after him, only while he looks away; three of them are alive (shorefolk/figurehead.gd).
##   THE CHEST IN THE WRECK that stands up lies on the sand when it has fallen.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Drowned := preload("res://scripts/act1/drowned.gd")
const Folk := preload("res://scripts/shorefolk/folk.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
## (the chain's wave: links a second; how long one is in the air; how high, picture dots, by how far along the way he is; how long between two)
const RUNS := 30.0
const LIFTS := 0.42
const HIGH := [26.0, 44.0]
const EVERY := [24.0, 11.0]
## (the tide: how long it comes, stands, goes; how much slower he is in it, how hard it drags, tiles a second; what it does to him, a share of his life, how often)
const COMES := 2.2
const HOLDS := 8.0
const GOES := 3.0
const DRAGS := 1.25
const COLD := [0.03, 1.3]
## (she rolls: how often; the lamp's warning; how long a cask takes across her; what it does to him, a share of his life; to a monster, a share of its own)
const ROLLS := [8.0, 10.5]
const WARNS := 1.05
const CROSSES := 1.45
const HITS := 0.11
const CRUSH := 0.35

var place
var main
var more: Dictionary
var _t := 0.0
var _links: Array = []
var _waves: Array = []
var _next_pull := 1e9
var _met := false
var _shades: Shades = null
var _was_shut := false
var _fought := false
var _tide := -1.0
var _bit := 0.0
var _boat := -1.0
var _winds := -1.0
var _roll := {"next": 5.0, "t": -1.0, "side": 1, "lanes": [], "hit": {}}
var _casks: Array = []
var _lamp := 0.0
var _row: Array = []
var _fig = null
var _spilled := false
var _known := {}


func begin(p) -> void:
	place = p
	main = p.main
	more = p.head["more"]
	for i in 400:
		var m = place._movers.get("link%d" % i)
		if m == null:
			break
		var all: Array = m["steps"][0]
		_links.append({"at": m["at"], "s": all, "y": all.map(func(s): return s.position.y), "up": false})
	# (what is under the boat, what is in the wreck: not to be seen yet)
	for i in [0, 4]:
		_hide("prop%d" % i)
	_row_up()


func _hide(key: String) -> void:
	var m = place._movers.get(key)
	if m == null:
		return
	for st in m["steps"]:
		for s in st:
			s.visible = false
	m["shown"] = -1
	if m["shadow"] != null:
		m["shadow"].visible = false


func _prop(i: int) -> Dictionary:
	for p in main.map.props:
		if int(p.get("i", -1)) == i:
			return p
	return {}


func _mark(what: String, at: Vector2, q := {}) -> void:
	if main._monsters == null or main._monsters.perils == null:
		return
	var d := {"kind": "a1", "a1": what, "x": at.x, "y": at.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": 0.0, "dur": 0.9, "dmg": 0.0, "done": 0, "a": 12.0, "b": randf() * 100.0, "c": 0.0, "d": 0.0, "hand": 1, "src": null, "by": {}, "fig": null}
	d.merge(q, true)
	main._monsters.perils.list.append(d)


func _sound(name: String, vol: float) -> void:
	if main._monsters != null and main._monsters.sfx != null:
		main._monsters.sfx.play(name, linear_to_db(maxf(0.01, vol)))


func _process(dt: float) -> void:
	if place == null or not is_instance_valid(place) or main.map == null or main.hero == null or main._monsters == null:
		return
	_t += dt
	var h = main.hero
	_chain(dt, h)
	_gate(h)
	_things(dt)
	_drowned()
	_sea(dt, h)
	_hold(dt, h)
	_heads(dt, h)
	_wreck()


# --- the chain ---

## How far along the way a place is: the link nearest it, 0 where he comes in, 1 at his hall.
func along(at: Vector2) -> float:
	var best := 0
	var bd := 1e9
	for i in _links.size():
		var d: float = (_links[i]["at"] as Vector2).distance_squared_to(at)
		if d < bd:
			bd = d
			best = i
	return best / maxf(1.0, _links.size() - 1.0)


## (what a lifted link leaves on the sand under it: its shade, smaller and paler the higher it is)
class Shades extends Node2D:
	var at: Array = []
	func _draw() -> void:
		for q in at:
			var k: float = q[1]
			for y in range(-6, 7, 2):
				var w := roundf((19.0 - 5.0 * k) * sqrt(1.0 - y * y / 49.0) / 2.0) * 2.0
				draw_rect(Rect2((q[0] as Vector2).round() + Vector2(-w, y), Vector2(2.0 * w, 2.0)), Color(0.13, 0.1, 0.22, 0.62 - 0.2 * k))


## THE CHAIN JERKS: far off in the first two rooms, nearer in the hold, before his hall the whole weight of it (three takes of one name to sfx.gd: here it is said which).
func _pulls(k: float) -> void:
	if main._monsters != null and main._monsters.sfx != null:
		main._monsters.sfx.play_file("moor_jerk_%d" % (1 if k < 0.4 else 2 if k < 0.62 else 3))


func _chain(dt: float, h) -> void:
	if _links.is_empty():
		return
	if not _met:
		for l in _links:
			if (l["at"] as Vector2).distance_to(h.world) < 3.0:
				_met = true
				_next_pull = 0.5
				break
	if _met and not _fought:
		_next_pull -= dt
		if _next_pull <= 0.0:
			var k := along(h.world)
			_waves.append({"t": 0.0, "k": k, "from": mini(_links.size() - 1, int(k * _links.size()) + 26)})
			_next_pull = lerpf(EVERY[0], EVERY[1], k) * randf_range(0.8, 1.2)
			_pulls(k)
	for l in _links:
		if l["up"]:
			l["up"] = false
			for j in l["s"].size():
				l["s"][j].position.y = l["y"][j]
	if _shades == null and not _waves.is_empty():
		_shades = Shades.new()
		main._perils.get_parent().add_child(_shades)
		main._perils.get_parent().move_child(_shades, main._perils.get_index())
	if _shades != null and (not _waves.is_empty() or not _shades.at.is_empty()):
		_shades.at.clear()
		_shades.queue_redraw()
	for w in _waves.duplicate():
		var was: float = w["t"]
		w["t"] = was + dt
		var high: float = lerpf(HIGH[0], HIGH[1], w["k"])
		var over := true
		for i in range(int(w["from"]), -1, -1):
			var u: float = (float(w["t"]) - (int(w["from"]) - i) / RUNS) / LIFTS
			if u < 0.0:
				over = false
				break
			if u > 1.0:
				continue
			over = false
			var l: Dictionary = _links[i]
			if (l["at"] as Vector2).distance_squared_to(h.world) > 260.0:
				continue
			var up := roundf(high * sin(u * PI) * (1.0 if i % 2 else 0.8) / 2.0) * 2.0
			l["up"] = true
			if up >= 4.0:
				_shades.at.append([Iso.to_screen(l["at"].x, l["at"].y), up / HIGH[1]])
			for j in l["s"].size():
				l["s"][j].position.y = l["y"][j] - up
			if i % 3 == 0 and u * LIFTS < dt * 1.01:
				_mark("shore:puff", l["at"], {"a": 13.0 + 11.0 * float(w["k"])})
				if (l["at"] as Vector2).distance_to(h.world) < 2.5:
					h.kick(1.0 + 3.0 * float(w["k"]))
					if not w.has("told"):
						w["told"] = true
						_sound("moor_links", 1.0)
		if over:
			_waves.erase(w)


## IT SHUTS THE WAY: tight across the gap as he is met, slack on the sand when the sea has him.
func _gate(h) -> void:
	if main.map.doors.is_empty():
		return
	var d: Dictionary = main.map.doors[0]
	var shut: bool = int(d["want"]) == 0
	if shut and not _was_shut:
		_fought = true
		for i in 5:
			_mark("shore:puff", Vector2(52.7, 32.6 + i * 1.0), {"a": 26.0})
		_sound("moor_chain_shuts", 1.0)
		h.kick(4.0)
	if _was_shut and not shut:
		place._show("slack0", 1)
		for i in 4:
			_mark("shore:puff", Vector2(52.6, 32.8 + i * 1.2), {"a": 14.0})
		_sound("moor_chain_slack", 1.0)
	_was_shut = shut


# --- the drowned men ---

## What they retch up and what is left of them is the sea's here, not the Fen's black: thin water in the sand's own wet tones, a rim of light on it, soon gone; of the man a string of weed and a boot.
const POOL := 1.5
func _drowned() -> void:
	var M = main._monsters
	if M == null or M.perils == null:
		return
	for p in M.perils.list:
		if str(p.get("a1", "")) == "drowned:slick" and not p.has("ashore"):
			p["ashore"] = true
			var lands: float = float(Drowned.SLICK["lands"])
			p["dur"] = minf(float(p["dur"]), lands + POOL)
			_mark("shore:pool", Vector2(p["x"], p["y"]), {"t": float(p["t"]) - lands, "dur": POOL, "a": 1.0, "fx": p["fx"], "fy": p["fy"]})
	for m in M.list:
		if is_instance_valid(m) and m.kind == "drowned" and m.dead and m._dead_for > 0.5 and m.modulate.a > 0.0:
			m.modulate.a = 0.0
			_mark("shore:pool", m.world, {"dur": 2.6, "a": 0.0})


# --- what he strikes, winds, turns over ---

## (ship_shore.gd prop_broken, prop_opened hand it on; true: it is shown here)
func broken(i: int) -> bool:
	if i == 10:
		_boat = 0.0
		_hide("prop10")
		var b: Array = more["boat"]
		for y in range(int(b[1]) - 5, int(b[1]) + 6):
			for x in range(int(b[0]) - 5, int(b[0]) + 6):
				var a := Vector2(x + 0.5 - float(b[0]), y + 0.5 - float(b[1])).rotated(-float(b[2]))
				if Vector2(a.x / 2.9, a.y / 1.15).length() < 1.0 and not (x == 48 and y == 118):
					main.map.walk[y * main.map.w + x] = 1
		for k in 4:
			_mark("shore:puff", Vector2(float(b[0]), float(b[1])) + Vector2.from_angle(float(b[2])) * (k - 1.5) * 1.3, {"a": 24.0})
		_sound("moor_boat", 1.0)
		return true
	if i == 11:
		main.map.walk[79 * main.map.w + 74] = 1
		_mark("shore:chips", Vector2(74, 79.7), {"dur": 3.2, "a": 16.0, "c": 30.0})
		_sound("moor_boards", 1.0)
	return false


func opened(i: int) -> bool:
	if i == 1:
		_tide = 0.0
		_sound("moor_tide_in", 1.0)
		for q in [Vector2(20.4, 90.4), Vector2(24.4, 92.9)]:
			var e = main._monsters.call_up("shore_eel", main._free_near(q), -1, main.hero.world - q)
			if e != null:
				e.wake_up()
	if i == 12:
		_winds = 0.0
		_hide("prop12")
		_sound("moor_capstan", 1.0)
		return true
	return false


func _things(dt: float) -> void:
	if _boat >= 0.0 and _boat < 9.0:
		_boat += dt
		var k := int(_boat / 0.13)
		if k < 3:
			place._show("boat0", k + 1)
		else:
			place._show("boat0", 0)
			place._show("prop10", 1)
			_boat = 99.0
			var c := _prop(0)
			c["state"] = 0
			c["solid"] = true
			place._show("prop0", 0)
			_mark("shore:puff", Vector2(46.6, 117.0), {"a": 40.0})
			main.hero.kick(3.0)
	if _winds >= 0.0 and _winds < 90.0:
		_winds += dt
		place._show("capstan0", 1 + int(_winds * 13.0) % 6)
		if _winds > 2.6:
			_winds = 99.0


# --- the tide ---

func _sea(dt: float, h) -> void:
	if _tide < 0.0:
		return
	if _tide < HOLDS and _tide + dt >= HOLDS:
		_sound("moor_tide_out", 1.0)
	_tide += dt
	var k := smoothstep(0.0, COMES, _tide) * (1.0 - smoothstep(HOLDS, HOLDS + GOES, _tide))
	var front := lerpf(16.0, 29.4, k)
	place.tide = front if k > 0.0 else -99.0
	if k <= 0.0:
		_tide = -1.0
		main.map.set_meta("steps", "moor_step")
		return
	# (his steps while it stands about him)
	main.map.set_meta("steps", "moor_wade" if h.world.x < front - 0.4 and h.world.x < 28.4 else "moor_step")
	if h.alive and h.world.x < front - 0.4 and h.world.x < 28.4 and absf(h.world.y - 92.0) < 5.0:
		h.chill(0.2, 0.35)
		var to: Vector2 = h.world + Vector2(DRAGS * dt * (1.0 if _tide < HOLDS else -0.4), 0)
		if main._monsters.clear(to.x, to.y, 0.3):
			h.world = to
		_bit -= dt
		if _bit <= 0.0:
			_bit = COLD[1]
			h.hurt_by(h.max_life * float(COLD[0]), "frost")
			_mark("shore:puff", h.world, {"a": 12.0})
			_sound("moor_wade", 1.0)


# --- she rolls ---

func _in_hold(p: Vector2) -> bool:
	return p.x > 54.0 and p.x < 76.0 and p.y > 75.4 and p.y < 86.8


func _hold(dt: float, h) -> void:
	var here := _in_hold(h.world)
	var R := _roll
	# (the lamp: a little always; out to one side before she goes)
	var want := 0.16 * sin(_t * 1.5)
	if float(R["t"]) >= 0.0:
		R["t"] = float(R["t"]) + dt
		var t: float = R["t"]
		want = float(R["side"]) * (minf(1.0, t / 0.5) if t < WARNS + CROSSES * 0.7 else maxf(-0.6, 1.0 - (t - WARNS - CROSSES * 0.7) * 2.2))
		_cross(t - WARNS, t - WARNS - dt, h)
		if t > WARNS + CROSSES + 0.8:
			R["t"] = -1.0
			R["next"] = randf_range(ROLLS[0], ROLLS[1])
			for c in _casks:
				c["s"].queue_free()
			_casks.clear()
	elif here:
		R["next"] = float(R["next"]) - dt
		if float(R["next"]) <= 0.0:
			_heels()
	_lamp = move_toward(_lamp, want, dt * 5.0)
	if h.world.distance_squared_to(Vector2(64.6, 81.0)) < 600.0:
		place._show("lamp0", clampi(roundi(3.0 + 3.0 * _lamp), 0, 6))
		place.lamp(Vector2(64.6, 81.0 + 2.6 * _lamp), 0.7, 4.4)


## The lamp swings out: in a second the casks come from the other side.
func _heels() -> void:
	var R := _roll
	R["t"] = 0.0
	R["side"] = -int(R["side"])
	R["hit"] = {}
	var L: Array = more["lanes"].duplicate()
	L.shuffle()
	R["lanes"] = L.slice(0, 2 if randf() < 0.6 else 1)
	_sound("moor_ship_groan", 1.0)
	_sound("moor_lamp", 1.0)
	main.hero.kick(1.6)
	for x in R["lanes"]:
		var s: int = R["side"]
		main._monsters.perils.lane(self, Vector2(x, 81.0 - s * 5.1), Vector2(x, 81.0 + s * 5.1), 0.95, WARNS)
	var from: Array = place._movers["roll0"]["steps"]
	for x in R["lanes"]:
		for q: float in [-0.46, 0.46]:
			var c := Sprite2D.new()
			var f: Sprite2D = from[0][0]
			c.centered = f.centered
			c.texture = f.texture
			c.material = f.material
			c.region_enabled = true
			c.visible = false
			f.get_parent().add_child(c)
			_casks.append({"s": c, "x": float(x) + q, "late": randf() * 0.12, "of": from})


## (perils.gd asks this of whoever lays a lane)
var dead := false
## (whoever a warning is of is asked whether he is a boss: boss_fallen.gd)
var boss := false
var state := "act"
var act := {"t": 0.0, "i": 0}


func _cross(t: float, was: float, h) -> void:
	if t < 0.0:
		return
	var s: int = _roll["side"]
	if was < 0.0:
		_sound("moor_cask_roll", 1.0)
		if _roll["lanes"].size() > 1:
			main._monsters.after(0.12, _sound.bind("moor_cask_roll", 0.63))
		main._monsters.perils.drop(self, ["lane"])
	for c in _casks:
		var k := clampf((t - float(c["late"])) / CROSSES, 0.0, 1.0)
		var go := k * k * (0.55 + 0.45 * k)
		var y: float = 81.0 + s * lerpf(-4.7, 4.7, go)
		# (at her side they knock, and come back a little)
		if k >= 1.0:
			y -= s * 0.5 * sin(minf(1.0, (t - CROSSES) / 0.6) * PI)
		var turn := int(posmod(roundi((y - 81.0) / 0.38 / (PI / 4.0)), 8))
		var f: Sprite2D = c["of"][turn][0]
		var sp: Sprite2D = c["s"]
		sp.visible = t > float(c["late"]) - 0.02
		sp.region_rect = f.region_rect
		sp.offset = f.offset
		sp.position = f.position + Iso.to_screen(float(c["x"]) - 60.0, y - 81.0)
		var at := Vector2(float(c["x"]), y)
		if k > 0.02 and k < 1.0:
			if h.alive and not _roll["hit"].has(0) and absf(h.world.x - at.x) < 0.72 and absf(h.world.y - at.y) < 0.62:
				_roll["hit"][0] = true
				h.hurt_by((h.max_life + h.max_barrier) * HITS, "phys")
				h.knock(Vector2(signf(h.world.x - at.x) * 0.35, s).normalized(), 1.5)
				h.kick(5.0)
				_sound("moor_cask_hit", 1.0)
			for m in main._monsters.list:
				if is_instance_valid(m) and not m.dead and not _roll["hit"].has(m.get_instance_id()) and absf(m.world.x - at.x) < 0.75 and absf(m.world.y - at.y) < 0.6 and not m.boss:
					_roll["hit"][m.get_instance_id()] = true
					m.hurt(maxf(1.0, m.max_life * CRUSH))
					_mark("shore:chips", m.world, {"dur": 3.2, "a": 5.0, "c": 20.0})
	if t >= CROSSES and was < CROSSES:
		_sound("moor_cask_hit", 1.0)
		h.kick(3.0)
		for x in _roll["lanes"]:
			_mark("shore:chips", Vector2(float(x), 81.0 + s * 5.0), {"dur": 3.2, "a": 7.0, "c": 16.0})


# --- the row that looks after him ---

func _row_up() -> void:
	var r: Dictionary = more.get("row", {})
	if r.is_empty() or not FileAccess.file_exists("res://assets/shorefolk/shore_figurehead.json"):
		return
	_fig = main._monsters._figures.get("shore_figurehead") if main._monsters != null else null
	if _fig == null:
		_fig = BakedFigure.new(Folk.DIR, "shore_figurehead", Folk.info(), false, true)
	for k in int(r["n"]):
		if (r["alive"] as Array).any(func(a): return int(a) == k):
			continue
		var s := Sprite2D.new()
		s.centered = false
		s.material = Ink.ink(Folk.DIR, "shore_figurehead")
		place.stands.add_child(s)
		_row.append({"s": s, "at": Vector2(float(r["x"]), float(r["y0"]) + k * float(r["step"])), "look": 0.0, "wait": randf()})


## Which of its five pictures a carved head shows that looks toward `to` from `at`, facing east.
static func head_at(at: Vector2, to: Vector2) -> float:
	return clampf(-wrapf((to - at).angle(), -PI, PI) / 0.9, -1.0, 1.0)


## One of the heads turns behind his back: hardly to be heard, and never two at once.
var _turned := -9.0
func _turns() -> void:
	if _t - _turned < 0.55 or main.hero.world.distance_to(Vector2(67.4, 44.0)) > 12.0:
		return
	_turned = _t
	_sound("moor_head_turn", 1.0)


func _heads(dt: float, h) -> void:
	for q in _row:
		var at: Vector2 = q["at"]
		var s: Sprite2D = q["s"]
		s.visible = at.distance_to(h.world) < 24.0
		if not s.visible:
			continue
		if looks_away(h, at):
			q["wait"] = float(q["wait"]) - dt
			if float(q["wait"]) <= 0.0:
				var was: float = q["look"]
				q["look"] = move_toward(was, head_at(at, h.world), dt * 1.6)
				if absf(float(q["look"]) - was) > 0.004:
					_turns()
		else:
			q["wait"] = 0.3 + 0.4 * randf()
		var f: Dictionary = _fig.frame(1.0, 0.0, "look", clampi(roundi((float(q["look"]) + 1.0) * 2.0), 0, 4))
		s.texture = f["tex"]
		s.scale = Vector2.ONE * float(f["scale"])
		var o := Iso.to_screen(at.x, at.y).round()
		s.position = o
		s.offset = f["offset"]


## Whether he has his back, or his shoulder, to a place.
static func looks_away(h, at: Vector2) -> bool:
	return (h.face as Vector2).dot((at - h.world).normalized()) < 0.15


# --- the wreck's own chest ---

func _wreck() -> void:
	if _spilled:
		return
	for m in main._monsters.list:
		if is_instance_valid(m) and m.kind == "shore_hulkback" and m.dead and m._dead_for > 3.2:
			_spilled = true
			var c := _prop(4)
			if c.is_empty():
				return
			var to: Vector2 = main._free_near(m.world + m.face * 2.4)
			var by := Iso.to_screen(to.x - float(c["x"]), to.y - float(c["y"]))
			var mv = place._movers.get("prop4")
			if mv != null:
				for st in mv["steps"]:
					for s in st:
						s.position += by
				mv["at"] = to
			c["x"] = to.x
			c["y"] = to.y
			c["tx"] = int(to.x)
			c["ty"] = int(to.y)
			c["state"] = 0
			place._show("prop4", 0)
			_mark("shore:puff", to, {"a": 26.0})
			_mark("shore:chips", to, {"dur": 3.2, "a": 12.0, "c": 40.0, "d": 0.6})
			_sound("moor_fig_drag", 0.9)
			return
