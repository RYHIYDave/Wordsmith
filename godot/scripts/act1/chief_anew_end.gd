## THE TROLL CHIEFTAIN'S END (CHIEF_ANEW, chief_anew.gd; painted: src/art/chief_anew_moves.ts END): a hill that got up lies down again, and is a hill.
##   The last blow: two heavy steps back, his left hand to a pine to hold himself; it gives with a crack and comes down beside him. Where none stands that he can come to, it is
##     his own tree: stood on its roots, leaned on, broken (lists `endown`, `lainown`).
##   He sits, hard: the ground jumps once, skulls roll off their heaps.
##   He sinks forward on his fists, his antlers go into the ground, one long breath: his turf goes up and settles, seeds and leaves rise into the low sun and drift down.
##   Quiet. What he had rolls out at his side; a jay comes down on his antler; one deer of the herd lifts its head, and grazes on. He stays, in his own colours.
##   FELLED WHILE HE ROLLS AS THE HILL he does not get up: he rolls out and comes to rest, the ground jumps, an arm and his head come out of the hill, and he sinks as above
##     (list `endhill`).
## Whatever way he faced he ends so, painted from all eight sides; at a wall or in his camp he goes to where there is room behind him.
## warchief.gd makes it as he falls (died) and hands it every frame after (lying).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const Fight := preload("res://scripts/act1/chief_anew_fight.gd")
const Anew := preload("res://scripts/chief_anew.gd")

## (the painter's: END, END_BACK, END_PINE; a tile is 26.13 of his own lengths)
const AT := {"step1": 0.15, "turns": 0.1, "turns2": 0.4, "step2": 0.65, "pine": 0.9, "gives": 1.52, "lies": 2.2, "sits": 2.3, "breath": 3.1, "settles": 4.1, "still": 6.0}
const BACK := 48.0 / 26.13
const PINE := Vector2(-4.0, 72.0) / 26.13
const LOOT := 6.1
const BIRD := {"comes": 5.2, "lands": 6.5, "stays": 26.0}
const DEER := {"calm": 3.0, "looks": 7.0, "grazes": 8.6}

var m
var F
var t := 0.0
var from := Vector2.ZERO
var to := Vector2.ZERO
var turned := Vector2.ZERO
## (the pine under his hand: {at, node, mover, way}; {} none)
var pine := {}
var trunk: Sprite2D = null
var air: Air = null
var bird: Sprite2D = null
var skulls: Array = []
var pots: Array = []
var kept: Array = []
var herd: Array = []
var hero
var look
## (rolling out: {v, far, gone, t, long, angle}; {} not, or no more)
var rolls := {}
const HILL_FROM := 2.2
## (which of his ends: "" the pine, "own" his own tree, "hill" felled as he rolled)
var which := "own"
static var _at := {}
static var _sheet: Texture2D = null
static var _of := ""


## (null: for check_chief_anew.gd, which asks only where he would go)
## An eighth of a turn nearer to `b`.
static func _toward(a: Vector2, b: Vector2) -> Vector2:
	return eighth(a.rotated(clampf(a.angle_to(b), -PI / 4.0, PI / 4.0)))


func _init(boss = null, fight = null, act := "") -> void:
	if boss == null:
		return
	m = boss
	F = fight
	hero = m.mgr.hero
	look = m.mgr.perils.look
	m.tug = Vector2.ZERO
	Anew.bare(m, false, 0.0, 9.0, Vector2.DOWN)
	if m._sprite.material != null:
		m._sprite.material.set_shader_parameter("bare", Vector4.ZERO)
	# (felled with a torn-out tree over his head: it comes down behind him)
	if str(F.s.get("ph", "")) == "up" and F.s.has("tree") and float(F.s["t"]) > float(Fight.UP["out"]) and float(F.s["t"]) < float(Fight.UP["thrown"]):
		var at: Vector2 = m.world - m.face * 1.7
		F.burst("tree", at)
		F._lies(at, m.face.orthogonal(), hero)
	var was: Dictionary = F.s
	F.s = {"ph": "", "t": 0.0, "hit": false, "last": 0.0, "rolls": was.get("rolls")}
	from = m.world
	if act == "warchief:hill" and (str(was.get("ph", "")) == "roll" or (str(was.get("ph", "")) == "in" and float(was["t"]) > 0.44)):
		_rolls_to_rest(was)
	else:
		_where()
	which = "hill" if not rolls.is_empty() else ("own" if pine.is_empty() else "")
	if rolls.is_empty():
		m._set_list("end" + which, true)
	else:
		m._set_list("roll", true)
		m._anim_t = float(rolls["angle"])
	m.art.want("end" + which, m.art.side_of(m.face.x, m.face.y, true)[0])
	var stays := "own" if which == "own" else ""
	var mid := _toward(m.face, turned)
	m.art.want("end" + which, m.art.side_of(mid.x, mid.y, true)[0])
	m.art.want("end" + which, m.art.side_of(turned.x, turned.y, true)[0])
	m.art.want("lain" + stays, m.art.side_of(turned.x, turned.y, true)[0])
	if look != null and look.stands != null:
		air = Air.new()
		air.end = self
		air.z_index = 51
		look.stands.add_child(air)


## Felled as he rolls: how far on he still goes the way he faces, slower and slower, till he lies: as far as there is room.
func _rolls_to_rest(was: Dictionary) -> void:
	turned = eighth(m.face)
	var v: float = float(was.get("v", 0.0)) if str(was["ph"]) == "roll" else 0.0
	var room := 0.0
	while room < 3.0 and not F._hard(from + m.face * (room + 1.1)):
		room += 0.1
	var far: float = minf(minf(3.0, v * 0.35), room)
	to = from + m.face * far
	rolls = {"far": far, "long": 0.3 if far < 0.2 else clampf(2.0 * far / maxf(v, 1.0), 0.35, 0.95), "t": 0.0, "gone": float(was.get("gone", 0.0)), "angle": float(was.get("gone", 0.0)) / float(Fight.HILL["turn"]) * 14.0 / 24.0}


## (true: he still rolls, or rocks back once)
func _rolling(dt: float) -> bool:
	if rolls.is_empty():
		return false
	var a: float = float(rolls["t"]) / float(rolls["long"])
	rolls["t"] = float(rolls["t"]) + dt
	var b: float = float(rolls["t"]) / float(rolls["long"])
	var go := float(rolls["far"]) * (1.0 - (1.0 - minf(1.0, b)) ** 2.0)
	m.world = from + m.face * go
	m._place()
	F._breaks(m.world, float(Fight.HILL["body"]))
	if a < 1.0 and b >= 1.0:
		F._hush_roll()
	# (past his rest a little, and back)
	var rock: float = 0.45 * sin(clampf((float(rolls["t"]) - float(rolls["long"])) / 0.3, 0.0, 1.0) * PI)
	m._anim_t = fposmod((float(rolls["gone"]) + go + rock) / float(Fight.HILL["turn"]), 1.0) * 14.0 / 24.0
	if fmod(float(rolls["t"]), 0.12) < dt and b < 1.0 and float(rolls["far"]) > 0.3:
		F.burst("trail", m.world - m.face * 0.8)
	if float(rolls["t"]) < float(rolls["long"]) + 0.3:
		return true
	rolls = {}
	m.face = turned
	m._set_list("endhill", true)
	t = HILL_FROM
	return false


static func eighth(f: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0)


## WHERE HE GOES: to a pine of the wood's edge that his hand comes to, a stride or two behind him; none there, straight back; no room there, where there is. He turns by an
## eighth with each of his two steps, no more, as the foot is off the ground.
func _where() -> void:
	var f0 := eighth(m.face)
	var best := INF
	turned = f0
	to = from
	m.face = f0
	for k in [0, 1, -1, 2, -2]:
		var f := f0.rotated(k * PI / 4.0)
		var left := Vector2(f.y, -f.x)
		# (only those that can be taken out: behind any other of the wood's trees the picture has nothing)
		for q in F.edge:
			if q.get("gone", false) or not is_instance_valid(q["node"]) or not q["node"].visible:
				continue
			# (his hand on this side of the trunk, or a little past it)
			for off in [Vector2.ZERO, Vector2(0.25, 0), Vector2(-0.25, 0), Vector2(0, 0.2)]:
				var st: Vector2 = q["at"] - f * (PINE.x + off.x) - left * (PINE.y - off.y)
				var go := st - from
				if go.length() < 0.7 or go.length() > 3.4 or go.normalized().dot(-f) < 0.0 or not _room(st, f) or not F._straight(from, st):
					continue
				var c: float = absf(go.length() - BACK) + go.normalized().angle_to(-f) ** 2.0 * 0.6 + absf(k) * 0.5 + F._hidden(st) * 0.9 + off.length()
				if c < best:
					best = c
					turned = f
					to = st
					pine = {"at": q["at"], "node": q["node"], "of": q}
	if not pine.is_empty():
		pine["way"] = _falls(pine["at"])
		return
	for k in [0, 1, -1]:
		var f := f0.rotated(k * PI / 4.0)
		for a in [0.0, 0.5, -0.5, 1.1, -1.1]:
			for far in [1.0, 1.35, 0.7, 0.4, 0.0]:
				var st: Vector2 = from - f.rotated(a) * BACK * far
				var c: float = absf(far - 1.0) * 1.6 + absf(a) * 0.7 + absf(k) * 0.6 + F._hidden(st) * 0.9 + (0.0 if _room(st, f) else 3.0)
				if c < best and (far == 0.0 or F._straight(from, st)):
					best = c
					turned = f
					to = st


## Room for him to sit at `p` facing `f`: ground under him, before him and at both his sides; not in his fire.
func _room(p: Vector2, f: Vector2) -> bool:
	var left := Vector2(f.y, -f.x)
	if not F._fits(p) or (F.fire != null and F.fire["at"].distance_to(p) < 1.9):
		return false
	for o in [f * 1.3, f * 0.7 + left * 0.9, f * 0.7 - left * 0.9, -f * 0.6]:
		if F._hard(p + o):
			return false
	return true


## Which of eight ways the pine at `p` comes down (the world's +x first, by 45 degrees): over the open ground beside him, never on him, nor the hero if another will do.
func _falls(p: Vector2) -> int:
	var best := -INF
	var out := 0
	var home := eighth(turned)
	for k in 8:
		var d := Vector2.from_angle(k * PI / 4.0)
		var c := d.dot(home) * 1.2
		for i in range(1, 9):
			var q := p + d * 0.5 * i
			c += (-0.5 if F._hard(q) else 0.6)
			c -= 6.0 if q.distance_to(to) < 1.5 else 0.0
			c -= 1.2 if q.distance_to(hero.world) < 0.9 else 0.0
		# (seen: not away behind the trees)
		c += (d.x + d.y) * 0.5
		if c > best:
			best = c
			out = k
	return out


static func _pic(name: String) -> Sprite2D:
	# (in the trolls' city a tree of the jungle gives, not a pine)
	var of := "chief_jungle_fall" if Fight.in_jungle else "chief_anew_fall"
	if _of != of:
		_of = of
		_at = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/%s.json" % of))
		_sheet = load("res://assets/monsters/%s.png" % of)
	var n := Sprite2D.new()
	n.texture = _sheet
	n.region_enabled = true
	n.centered = false
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_turn(n, name)
	return n


static func _turn(n: Sprite2D, name: String) -> void:
	var q: Array = _at[name]
	n.region_rect = Rect2(q[0], q[1], q[2], q[3])
	n.offset = -Vector2(q[4], q[5])


func _past(at: float, t0: float) -> bool:
	return t0 < at and t >= at


func _kick(k: float) -> void:
	hero.kick(k * clampf(1.4 - hero.world.distance_to(m.world) / 12.0, 0.0, 1.0))


func _what_flies(dt: float) -> void:
	# (what flew and rolled as he fell goes on to its end)
	for q in F.bursts:
		q["t"] = float(q["t"]) + dt
	F.bursts = F.bursts.filter(func(q): return float(q["t"]) < float(q["dur"]))
	if F.over != null and is_instance_valid(F.over) and (not F.bursts.is_empty() or t < 9.0):
		F.over.queue_redraw()


func tick(dt: float) -> void:
	if _rolling(dt):
		_what_flies(dt)
		return
	var t0 := t
	t += dt
	_what_flies(dt)
	if t0 < 0.7:
		m.world = from.lerp(to, 0.42 * smoothstep(0.0, 1.0, clampf(t / 0.2, 0.0, 1.0)) + 0.58 * smoothstep(0.0, 1.0, clampf((t - 0.28) / 0.4, 0.0, 1.0)))
		m._place()
	if _past(AT["turns"], t0) or _past(AT["turns2"], t0):
		m.face = _toward(m.face, turned)
	var left := Vector2(turned.y, -turned.x)
	if _past(AT["step1"], t0):
		_say("chief_end_first")
		_kick(5.0)
		F.burst("dust", m.world - m.face * 0.6 - left * 0.6)
		F.burst("trail", m.world)
	if _past(AT["step2"], t0):
		_say("chief_end_second")
		_kick(7.0)
		F.burst("dust", m.world - m.face * 0.2 + left * 0.7)
		F.burst("trail", m.world)
	_pine(t0)
	if _past(AT["sits"], t0):
		_say("chief_end_sits")
		_sits()
	if _past(AT["breath"], t0):
		_say("chief_end_breath")
	if _past(AT["settles"], t0):
		_say("chief_end_settles")
		F.burst("dust", m.world + turned * 1.2)
		_kick(2.5)
	if _past(AT["still"], t0):
		m._set_list("lain" + ("own" if which == "own" else ""), true)
	_swing()
	_roll(dt)
	_herd(t0)
	if _past(LOOT, t0):
		_rolls_out()
	_out(dt)
	_bird()
	if air != null and is_instance_valid(air):
		air.queue_redraw()
		if t > 14.0:
			air.queue_free()
			air = null


func _say(name: String) -> void:
	Fight.say(m, name)


# --- the pine -----------------------------------------------------------------------------------------------------------------------------------------------------

func _pine(t0: float) -> void:
	# (his jungle's tree gives slowly: its piece begins before his hand is on it)
	if _past(float(AT["gives"]) - Fight.BREAKS_IN, t0):
		_say("chiefj_end_tree")
	if pine.is_empty():
		# (his own tree: it groans under him, breaks, and its lower half goes over at his right hand)
		var at: Vector2 = m.world + turned * 1.26 + Vector2(-turned.y, turned.x) * 1.45
		if _past(AT["pine"], t0):
			_say("chief_end_pine")
			_kick(3.0)
			F.burst("dust", at)
		if _past(AT["gives"], t0):
			_kick(4.0)
			F.burst("sticks", at)
		if _past(float(AT["gives"]) + 0.5, t0):
			_kick(4.0)
			F.burst("dust", at + Vector2(-turned.y, turned.x) * 1.2)
		return
	var n: Sprite2D = pine["node"]
	if _past(AT["pine"], t0):
		_say("chief_end_pine")
		_kick(2.0)
		F.burst("needles", pine["at"])
	# (his whole weight on it: it shakes, more and more)
	if t > float(AT["pine"]) and t < float(AT["gives"]) and is_instance_valid(n):
		if not pine.has("stood"):
			pine["stood"] = n.position
		var k: float = (t - float(AT["pine"])) / (float(AT["gives"]) - float(AT["pine"]))
		n.position = pine["stood"] + Vector2(roundf(sin(t * 47.0) * (1.0 + 2.5 * k)), 0.0)
	if _past(AT["gives"], t0):
		_kick(4.0)
		pine["of"]["gone"] = true
		if is_instance_valid(n):
			n.visible = false
			if pine["of"].has("mover"):
				look.anew.camp_down(pine["of"]["mover"])
				n.visible = false
		var at: Vector2 = Iso.to_screen(pine["at"].x, pine["at"].y)
		trunk = _pic("fall%d_0" % pine["way"])
		trunk.position = at
		look.stands.add_child(trunk)
		var stump := _pic("stump")
		stump.position = at
		look.stands.add_child(stump)
		F.burst("needles", pine["at"])
		F.burst("sticks", pine["at"])
	if trunk != null and t0 < float(AT["lies"]):
		# (slowly over, and then not slowly)
		var k: float = clampf((t - float(AT["gives"])) / (float(AT["lies"]) - float(AT["gives"])), 0.0, 1.0)
		_turn(trunk, "fall%d_%d" % [pine["way"], mini(4, int(pow(k, 1.6) * 4.0 + 0.02)) if k < 1.0 else 4])
	if _past(AT["lies"], t0):
		var d := Vector2.from_angle(int(pine["way"]) * PI / 4.0)
		_kick(6.0)
		F.burst("tree", pine["at"] + d * 2.2)
		F.burst("dust", pine["at"] + d * 3.4)


# --- he sits; what stands about feels it -----------------------------------------------------------------------------------------------------------------------------

func _sits() -> void:
	_kick(15.0)
	hero.kick_down = true
	if m.mgr.fx != null:
		m.mgr.fx.hold(0.07)
	F._breaks(m.world, 1.1)
	for q in F.lying.duplicate():
		if q["at"].distance_to(m.world) < 1.5:
			F._tree_breaks(q)
	F.burst("crash", m.world)
	F.scars.append({"kind": "hole", "a": m.world, "b": m.world, "w": 1.0})
	if F.ground != null:
		F.ground.queue_redraw()
	for q in F.edge:
		if is_instance_valid(q["node"]) and not q.get("gone", false) and q["at"].distance_to(m.world) < 7.0:
			F.burst("needles", q["at"])
	var anew = look.get("anew")
	if anew == null or not anew.has_method("camp_pieces"):
		return
	# (THE POT on its three trunks: what of it hangs swings from where the trunks meet)
	if F.fire != null:
		var foot: Vector2 = Iso.to_screen(F.fire["at"].x, F.fire["at"].y)
		for n in anew._own:
			if not is_instance_valid(n) or absf(n.position.y - foot.y) > 3.0:
				continue
			var box := Rect2(n.position + n.offset, n.region_rect.size)
			if absf(box.get_center().x - foot.x) < 20.0 and box.size.x < 90.0 and box.end.y < foot.y + 2.0 and box.end.y > foot.y - 40.0 and box.size.y < 70.0:
				pots.append([n, n.offset, foot - Vector2(0.0, 1.98 * anew.ZPX)])
	# (THE HEAPS: three or four skulls off each that is near)
	var all: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/chief_anew_camp.json"))
	for h in all.get(anew.laying, []):
		var at := Vector2(h[0], h[1])
		if at.distance_to(m.world) > 13.0:
			continue
		var home: Vector2 = (F.fire["at"] if F.fire != null else m.world) - at
		for i in 4:
			var n := Fight.thing("skull%d" % i)
			look.stands.add_child(n)
			n.visible = false
			if i == 0:
				_say("chiefj_skulls")
			skulls.append({"node": n, "home": at, "at": at + Vector2(randf() - 0.5, randf() - 0.5) * 0.4, "v": home.normalized().rotated(randf_range(-0.9, 0.9)) * randf_range(1.3, 2.6), "up": randf_range(15.0, 34.0), "vz": randf_range(40.0, 90.0), "wait": 0.05 + 0.09 * i, "gone": randf() * 6.0})


func _swing() -> void:
	var u: float = t - float(AT["sits"]) - 0.05
	if pots.is_empty() or u < 0.0:
		return
	var a: float = 0.3 * sin(u * 5.2) * exp(-u * 0.62)
	for q in pots:
		if not is_instance_valid(q[0]):
			continue
		var n: Sprite2D = q[0]
		n.rotation = a
		n.offset = q[1] + n.position - q[2] + (q[2] - n.position).rotated(-a)
	if u > 7.0:
		for q in pots:
			if is_instance_valid(q[0]):
				q[0].rotation = 0.0
				q[0].offset = q[1]
		pots = []


func _roll(dt: float) -> void:
	for s in skulls:
		var n: Sprite2D = s["node"]
		s["wait"] = float(s["wait"]) - dt
		if float(s["wait"]) > 0.0 or not is_instance_valid(n) or s.get("still", false):
			continue
		n.visible = true
		s["vz"] = float(s["vz"]) - 420.0 * dt
		s["up"] = float(s["up"]) + float(s["vz"]) * dt
		if float(s["up"]) < 0.0:
			s["up"] = 0.0
			s["vz"] = -float(s["vz"]) * 0.36 if float(s["vz"]) < -40.0 else 0.0
			s["v"] = s["v"] * 0.86
		s["v"] = s["v"] * (1.0 - 1.1 * dt)
		var v: Vector2 = s["v"]
		var p: Vector2 = s["at"] + v * dt
		# (off the heap at the wood's edge, over open ground; never in among the trees)
		if m.mgr.map.walkable(floori(p.x), floori(p.y)) or p.distance_to(s["home"]) < 0.9:
			s["at"] = p
			s["gone"] = float(s["gone"]) + v.length() * dt * 5.0
		else:
			s["v"] = v * -0.2
		if v.length() < 0.12 and float(s["up"]) <= 0.0 and float(s["vz"]) == 0.0:
			s["still"] = true
		Fight.turn_to(n, "skull%d" % (int(s["gone"]) % 6))
		n.position = Iso.to_screen(s["at"].x, s["at"].y)
		n.offset.y -= roundf(s["up"])


# --- the herd -----------------------------------------------------------------------------------------------------------------------------------------------------------

## Their heads were up while he fought. They graze again, one after another; one lifts its head, and looks over, and goes on.
func _herd(t0: float) -> void:
	var anew = look.get("anew") if look != null else null
	if anew == null or not anew.has_method("camp_pieces") or not anew._movers.has("herd0"):
		return
	var steps: Array = anew._movers["herd0"]["steps"]
	if steps.size() < 2:
		return
	if anew.herd_led == false:
		if t > 12.0:
			return
		anew.herd_led = true
	for i in mini(steps[0].size(), steps[1].size()):
		var up: bool = t < float(DEER["calm"]) + 0.55 * i and anew._movers["herd0"]["shown"] == 1
		if i == 1 % steps[0].size() and t > float(DEER["looks"]) and t < float(DEER["grazes"]):
			up = true
		steps[0][i].visible = not up and not anew.rests
		steps[1][i].visible = up and not anew.rests
	# (theirs again once nobody is by)
	if t > 12.0 and Vector2(anew.head["more"]["herd"][0], anew.head["more"]["herd"][1]).distance_to(hero.world) > 13.0:
		anew._movers["herd0"]["shown"] = 0
		anew.herd_led = false


# --- what he leaves ------------------------------------------------------------------------------------------------------------------------------------------------------

## All he drops is kept till he lies (monster.gd): it was his, and under him.
func keeps(first: int) -> void:
	var L = m.mgr.loot
	var before: Array = L._drops.slice(first)
	# (each its place on open floor round where he will lie; before him and at his sides)
	for i in before.size():
		var d: Dictionary = before[i]
		if str(d["kind"]) == "stone":
			continue
		d["held"] = true
		d["age"] = float(d["age"]) - LOOT - 60.0
		d["node"].visible = false
		var left := Vector2(turned.y, -turned.x)
		var side: float = -1.0 if i % 2 == 0 else 1.0
		var put := Vector2.INF
		# (on our side of him first: behind him nobody sees it)
		for seen in [0.3, -9.0]:
			for r in [2.0, 2.4, 1.7, 2.9]:
				for a in [0.0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, PI, 2.4]:
					var p: Vector2 = to + (left * side * 0.75 + turned * 0.66).normalized().rotated(a + 0.22 * (i / 2)) * r
					if put == Vector2.INF and p.x + p.y - to.x - to.y > seen and L._on_floor(p) and m.mgr.clear(p.x, p.y, 0.2) and kept.all(func(k): return k["to"].distance_to(p) > 0.6):
						put = p
		if put == Vector2.INF:
			put = L.floor_near(to)
		# (the light and the taking of it are where it will lie from the first: whoever leaves early finds it there)
		d["at"] = put
		d["node"].position = Iso.to_screen(put.x, put.y)
		kept.append({"d": d, "to": put, "t": -0.12 * i})


func _rolls_out() -> void:
	for k in kept:
		k["go"] = true


func _out(dt: float) -> void:
	for k in kept:
		if not k.has("go"):
			continue
		var d: Dictionary = k["d"]
		var n = d["node"]
		k["t"] = float(k["t"]) + dt
		if float(k["t"]) < 0.0 or not is_instance_valid(n):
			continue
		n.visible = true
		var u: float = minf(1.0, float(k["t"]) / 0.65)
		var a: Vector2 = to.lerp(k["to"], 0.42)
		var w: Vector2 = a.lerp(k["to"], 1.0 - (1.0 - u) * (1.0 - u))
		n.position = Iso.to_screen(w.x, w.y) - Vector2(0.0, roundf(26.0 * absf(cos(u * PI * 1.5)) * (1.0 - u)))
		if u >= 1.0:
			d["age"] = 0.0
			k["done"] = true
	kept = kept.filter(func(k): return not k.has("done") and is_instance_valid(k["d"]["node"]))


# --- the bird --------------------------------------------------------------------------------------------------------------------------------------------------------------

## Down out of the trees onto the tip of his antler; it looks about, its tail bobs; off again as somebody comes close, or after a while.
func _bird() -> void:
	var u: float = t - float(BIRD["comes"])
	if u < 0.0 or (bird == null and t > float(BIRD["lands"])):
		return
	if bird == null:
		bird = Fight.thing("fly_l0")
		m.add_child(bird)
	if not is_instance_valid(bird):
		return
	var tip: Vector2 = m._sprite.position + Anew.limb(m, 6)[0]
	if t < float(BIRD["lands"]):
		var k: float = u / (float(BIRD["lands"]) - float(BIRD["comes"]))
		var e := 1.0 - (1.0 - k) * (1.0 - k)
		bird.position = (tip + Vector2(430.0 * (1.0 - e), -210.0 * (1.0 - e) - 26.0 * sin(k * PI) * k)).round()
		# (gliding, then beating as it stops itself)
		Fight.turn_to(bird, "fly_l%d" % (1 if k > 0.25 and k < 0.6 else int(t * (18.0 if k > 0.7 else 13.0)) % 4))
		return
	if not bird.has_meta("goes") and (t > float(BIRD["stays"]) or (t > 9.0 and hero.world.distance_to(m.world) < 1.7)):
		bird.set_meta("goes", t)
	if bird.has_meta("goes"):
		var g: float = t - float(bird.get_meta("goes"))
		bird.position = (tip + Vector2(-330.0 * g * (0.4 + g), -70.0 * g - 190.0 * g * g)).round()
		Fight.turn_to(bird, "fly_l%d" % (int(t * 17.0) % 4))
		if g > 2.2:
			bird.queue_free()
			bird = null
		return
	bird.position = tip.round()
	var s: float = t - float(BIRD["lands"])
	Fight.turn_to(bird, "sit_l%d" % ([1, 0, 1, 0, 0, 0, 2, 2, 2, 0, 0, 3, 3, 0, 1, 0][int(s * 5.0) % 16]))


# --- his last breath in the air ------------------------------------------------------------------------------------------------------------------------------------------------

## SEEDS AND LEAVES off his back: up on his breath, into the low sun, and down again, slowly, swinging, away with the evening's air.
class Air extends Node2D:
	const LEAF := [Color("#cd5849"), Color("#e17b40"), Color("#e3b254"), Color("#a72c36"), Color("#f9d67c")]
	const SEED := [Color("#fce6a4"), Color("#ecdfb8"), Color("#ffd694")]
	var end

	func _draw() -> void:
		var t: float = end.t - 3.0
		if t < 0.0:
			return
		var foot: Vector2 = Iso.to_screen(end.to.x, end.to.y)
		for i in 54:
			var born: float = 0.1 + 1.9 * Marks.h(i, 1.0)
			var u := t - born
			var life: float = 4.2 + 2.6 * Marks.h(i, 2.0)
			if u < 0.0 or u > life:
				continue
			var leaf := i % 3 == 0
			var top: float = (70.0 + 110.0 * Marks.h(i, 3.0)) * (0.8 if leaf else 1.15)
			# (up quickly, slower; hanging; down)
			var up: float = 78.0 + top * (1.0 - exp(-u * 1.7)) - (15.0 if leaf else 9.0) * maxf(0.0, u - 1.3) ** 1.7
			if up < 0.0:
				if u > life - 1.0 or not leaf:
					continue
				up = 0.0
			var a := TAU * Marks.h(i, 4.0)
			var on := 0.0 if up <= 0.0 else 1.0
			var p := foot + Vector2(cos(a) * 62.0 * Marks.h(i, 5.0) + 9.0 * u + 13.0 * sin(u * 2.3 + i) * minf(1.0, u), sin(a) * 20.0 - up)
			var c: Color = LEAF[i % 5] if leaf else SEED[i % 3]
			c.a = clampf((life - u) / 0.7, 0.0, 1.0) * minf(1.0, u * 5.0)
			p = p.round()
			if leaf:
				var b := u * (2.6 + 2.0 * Marks.h(i, 6.0)) * on + i
				var x := Vector2(cos(b), sin(b) * 0.6) * 5.5
				var y := Vector2(-sin(b), cos(b) * 0.6) * (2.6 * absf(cos(u * 3.1 * on + i)) + 0.7)
				Marks._poly(self, PackedVector2Array([p - x, p + y, p + x, p - y]), c)
				Marks._poly(self, PackedVector2Array([p - x, p + x, p - y]), Color(c.darkened(0.25), c.a))
			else:
				# (a seed on its tuft)
				draw_rect(Rect2(p, Vector2(2, 2)), Color(c.darkened(0.35), c.a))
				draw_rect(Rect2(p + Vector2(-2, -4), Vector2(2, 2)), c)
				draw_rect(Rect2(p + Vector2(2, -4), Vector2(2, 2)), c)
				draw_rect(Rect2(p + Vector2(0, -6), Vector2(2, 2)), c)
