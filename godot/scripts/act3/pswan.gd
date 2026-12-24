## ONE OF THE PRINCESS'S ELEVEN (floor 16, PRINCESS_FIGHT, off): a wild swan, awake as long as she is. The Princess says what the flock does (act3/princess_fight.gd)); this is how one bird does it. HER SHIELD: whatever is thrown, shot or swung at her meets the bird that stands in its way. It is never killed: two good
## blows, three quick ones or one great one and it sits down dazed, its head under its wing, DAZED seconds; then it is up again and back to its place. No loot, nothing
## learnt from it (it was called up: monster.gd summoned; it does not die: life_floor).
##   RING    round her, once in 4.5 s; whoever pushes into it gets a wing's blow and is thrown back a step
##   SPEAR   out of the ring at the hero, low, its neck a lance, and back in a curve
##   REAR, RUSH, WALK   the ring bursts: up, twice as tall; out five tiles; back
##   OFF, AWAY, VEE   off over the wall, gone, and back low in the arrowhead
##   HAUL    it has hold of her train
##   WATCH   sat on the lawn, its head to where she will rise
##   RIDE    beside the ghost horse
##   MOURN, LEAVE   her end
extends "res://scripts/act3/hc.gd"

const DAZED := 8.0
const GAIT := {"pace": 3.0, "cycle": 0.25, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.3, "trueBack": true}
## (tiles: how near a bird of the ring its wing reaches; the spear's bill and wings; one that runs out)
const WING := 0.62
const SPEAR := {"half": 0.72, "speed": 11.0, "over": 2.6, "back": 0.75}
const RUSH := {"half": 0.62, "speed": 8.5, "far": 5.0}
## (how far a list's bird is lifted when it flies low, game pixels)
const LOW := 9.0

var boss = null
var slot := 0
var doing := "ring"
var t := 0.0
var list := "run"
var lt := 0.0
var high := 0.0
var points := 0.0
var beat := 0.0
## (what the order said: from, to, way, wait, ...)
var o := {}
var hit := false
var _hit_t := 99.0
var _life := -1.0
var _shade: Node2D = null


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return []


## (never jostled, nor jostling: the ring keeps its own places)
func aloft(_m) -> bool:
	return true


func lift(_m) -> float:
	return high


func up() -> bool:
	return doing != "dazed"


func in_ring() -> bool:
	return doing == "ring"


## Whether a blow can reach it: while it is her ring, her spear, or rears up and runs out. Else (dazed, up in the air, standing out there while she is alone, at her end)
## what he strikes or shoots goes by it (monster.gd passed).
func reachable(_m) -> bool:
	return high < 26.0 and doing in ["ring", "spear", "rear", "rush"] and boss != null and is_instance_valid(boss) and not boss.dead and not boss.waits


## EACH BLOW ON IT, as monster.gd has taken it off its life (its life is only the clock of this): how much of a good one it was.
func life_floor(m) -> float:
	var took := maxf(0.0, _life - m.life)
	m.life = m.max_life
	# (no life's bar over it: it has none that goes down)
	m._bar = 0.0
	_life = m.life
	if doing == "dazed" or boss == null or not is_instance_valid(boss):
		return 1.0
	if t - _hit_t < 0.4 and _hit_t <= t:
		return 1.0
	_hit_t = t
	points += boss.h2.weigh(took)
	if points >= 0.95:
		daze(m)
	return 1.0


func daze(m) -> void:
	points = 0.0
	doing = "dazed"
	t = 0.0
	high = 0.0
	_play("fall")
	boss.h2.one_down(m)


func order(next: String, more := {}) -> void:
	if doing == "dazed" and not next in ["mourn", "leave"]:
		return
	doing = next
	t = 0.0
	_hit_t = 99.0
	o = more
	hit = false


func _play(l: String) -> void:
	if list != l:
		list = l
		# (each keeps a beat of its own)
		lt = 0.13 * ((slot * 5) % 11) if l in ["haul", "fly", "run", "runLow"] else 0.0


static func e(a: float, b: float, v: float) -> float:
	var u := clampf((v - a) / (b - a), 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


func _to_place(m, p: Vector2, sp: float, dt: float) -> float:
	var d: Vector2 = p - m.world
	var far := d.length()
	if far > 0.001:
		m.world += d / far * minf(far, sp * dt)
	return far


func step(m, dt: float, hero) -> void:
	_life = m.life
	# (nothing burns on in its feathers, nor chills nor poisons it: it has no life for that to eat, and it stays white)
	m.burn_t = 0.0
	m.chill_t = 0.0
	m.poison_t = 0.0
	m.passed = not reachable(m)
	if boss == null or not is_instance_valid(boss):
		m.mgr.take_off.call_deferred(m)
		return
	t += dt
	lt += dt * beat
	var B = boss.h2
	var c: Vector2 = boss.world
	var was: Vector2 = m.world
	match doing:
		"dazed":
			high = 0.0
			if t > 0.57:
				_play("dazed")
			if t >= DAZED:
				# (up again: to its place, or into what the others are at)
				doing = {"ring": "ring", "ride": "ride"}.get(B.plan, "walk")
				t = 0.0
				points = 0.0
		"ring":
			high = maxf(0.0, high - dt * 40.0)
			var p: Vector2 = B.place(slot)
			var far := _to_place(m, p, 3.9 if t < 0.5 else 9.5, dt)
			var way: Vector2 = B.way_round(slot) if far < 0.8 else p - m.world
			m.face = m.face.slerp(way.normalized(), minf(1.0, dt * 14.0)).normalized() if way.length() > 0.01 else m.face
			# (before her, its wings are held low: she is always seen)
			var rel: Vector2 = m.world - c
			if list != "attack" or lt > 0.4:
				_play("runLow" if rel.x + rel.y > 0.5 else "run")
			_wing_blow(m, hero, c)
		"spear":
			_spear(m, dt, hero)
		# HER ENTRANCE (princess_swan_cine.gd): asleep on the lawn; its neck comes up, and it looks at him; it hisses
		"bed", "wake", "hissing":
			m.world = o["at"]
			high = 0.0
			if doing == "bed" or (doing == "wake" and t < float(o["late"])):
				m.face = o["face"]
				_play("dazed")
			elif doing == "wake":
				_play("wake" if t < float(o["late"]) + 0.62 else "idle")
				m.face = m.face.slerp(((o["him"] as Vector2) - m.world).normalized(), minf(1.0, dt * 7.0)).normalized()
			else:
				_play("hiss")
				m.face = ((o["him"] as Vector2) - m.world).normalized()
		"rear":
			var out: Vector2 = (m.world - c).normalized()
			m.face = m.face.slerp(out, minf(1.0, dt * 9.0)).normalized()
			_play("rear")
			# (they press in on her as they rear up: from there it goes out through whoever stands with her too)
			if t > 0.35 and m.world.distance_to(c) > 1.45:
				m.world -= out * 2.6 * dt
			if o.has("at"):
				m.face = m.face.slerp((o["at"] as Vector2), minf(1.0, dt * 16.0)).normalized()
			_wing_blow(m, hero, c)
		"rush":
			var w: Vector2 = o["way"]
			m.face = w
			_play("rush")
			m.world += w * float(RUSH["speed"]) * dt * (1.0 - 0.75 * e(0.42, 0.62, t))
			_strike(m, hero, float(RUSH["half"]), "burst", w, 0.5)
			if t > 0.66:
				order("walk")
		"walk":
			# (out there, she alone: it stands and looks about, till it is called back)
			_play("idle")
			high = 0.0
		"off":
			var w: Vector2 = o["way"]
			var go := t - float(o["wait"])
			m.face = m.face.slerp(w, minf(1.0, dt * 8.0)).normalized()
			if go < 0.0:
				_play("run")
			else:
				_play("takeoff" if go < 0.5 else "fly")
				m.world += w * dt * lerpf(4.0, 12.0, e(0.0, 0.6, go))
				high = 130.0 * e(0.3, 1.5, go) ** 1.4
				if go > 1.6:
					order("away")
		"away":
			high = 200.0
		"vee", "vee_top":
			var w: Vector2 = o["way"]
			m.face = w
			var s: float = float(o["speed"]) * t - float(o["behind"])
			m.world = o["at"] + w * s + w.orthogonal() * float(o["side"])
			var rise := e(float(o["far"]) - 4.0, float(o["far"]) + 5.0, s)
			high = (LOW if doing == "vee" else 62.0) + 60.0 * (1.0 - e(-3.0, 3.0, s)) + 110.0 * rise
			_play("dart" if doing == "vee" and s < float(o["far"]) - 3.0 else "fly")
			if doing == "vee" and high < 16.0:
				_strike(m, hero, 0.68, "arrow", w, 0.6)
			if s > float(o["far"]) + 7.0:
				order("away")
		"home":
			# (down out of the air, back to its place)
			var p: Vector2 = B.place(slot)
			if t <= dt * 1.5 and high > 150.0:
				m.world = p - (o["way"] as Vector2) * 9.0
				high = 90.0
			var far := _to_place(m, p, 11.0, dt)
			high = move_toward(high, 0.0 if far < 2.0 else 34.0, dt * (90.0 if far < 2.0 else 60.0))
			m.face = m.face.slerp((p - was).normalized(), minf(1.0, dt * 9.0)).normalized() if far > 0.3 else m.face
			_play("land" if high < 22.0 and list == "fly" else ("fly" if high >= 22.0 else list))
			if far < 0.35 and high <= 1.0:
				order("ring")
		"haul":
			var q: Array = B.haul_place(slot)
			_to_place(m, q[0], 14.0 if t < 0.8 else 60.0, dt)
			high = move_toward(high, q[1], dt * (120.0 if t < 0.8 else 400.0))
			m.face = m.face.slerp(q[2], minf(1.0, dt * 10.0)).normalized()
			_play("haul" if t > 0.55 else "takeoff")
		"let_go":
			var w: Vector2 = o["way"]
			m.face = m.face.slerp(w, minf(1.0, dt * 7.0)).normalized()
			m.world += m.face * 7.0 * dt
			high += dt * 34.0
			_play("fly")
			if t > 0.9:
				order("home", {"way": w})
		"watch":
			var p: Vector2 = o["at"]
			var far := _to_place(m, p, 8.0, dt)
			high = maxf(0.0, high - dt * 60.0)
			var look: Vector2 = B.spot if B.spot != Vector2.INF else hero.world
			if far > 0.2:
				m.face = m.face.slerp((p - was).normalized(), minf(1.0, dt * 12.0)).normalized()
				_play("rush")
			else:
				# ALL THEIR HEADS TURN, a little one after another
				if B.spot != Vector2.INF and B.spot_t > 0.05 * (slot % 5):
					m.face = m.face.slerp((look - m.world).normalized(), minf(1.0, dt * 16.0)).normalized()
				_play("idle")
		"ride":
			var q: Array = B.ride_place(slot)
			_to_place(m, q[0], 13.0, dt)
			high = move_toward(high, q[1], dt * 70.0)
			var d: Vector2 = m.world - was
			m.face = m.face.slerp(d.normalized(), minf(1.0, dt * 8.0)).normalized() if d.length() > 0.01 else m.face
			_play("fly" if high > 6.0 else "takeoff")
		"mourn":
			var p: Vector2 = o["at"]
			# (first she falls, alone; they stand and look; then they come)
			if t < float(o["come"]):
				high = move_toward(high, 0.0, dt * 60.0)
				m.face = m.face.slerp((c - m.world).normalized(), minf(1.0, dt * 9.0)).normalized()
				_play("idle" if high < 4.0 else "fly")
				return
			var far := _to_place(m, p, 5.5, dt)
			high = move_toward(high, 0.0, dt * 60.0)
			var to: Vector2 = (c - m.world).normalized()
			m.face = m.face.slerp(to if far < 0.6 else (p - m.world).normalized(), minf(1.0, dt * 10.0)).normalized()
			if far > 0.25:
				_play("fly" if high > 8.0 else "rush")
			elif list != "lay":
				_play("idle" if t < float(o["lay"]) else "lay")
			if t > float(o["go"]):
				order("leave", {"way": o["away"]})
		"leave":
			var w: Vector2 = o["way"]
			m.face = m.face.slerp(w, minf(1.0, dt * 9.0)).normalized()
			_play("takeoff" if t < 0.5 else "fly")
			m.world += m.face * dt * lerpf(1.5, 9.5, e(0.0, 0.8, t))
			high = 150.0 * e(0.25, 2.4, t) ** 1.3
			m.modulate.a = 1.0 - e(2.0, 2.7, t)
			if t > 2.75:
				m.mgr.take_off.call_deferred(m)


## THE SPEAR: straight and low to where he will be, on past him, and back in a curve to its place, which has gone round meanwhile.
func _spear(m, dt: float, hero) -> void:
	var a: Vector2 = o["from"]
	var b: Vector2 = o["to"]
	var way := (b - a).normalized()
	var far := a.distance_to(b)
	var s := float(SPEAR["speed"]) * maxf(0.0, t - 0.08)
	if s < far:
		m.world = a + way * s
		m.face = m.face.slerp(way, minf(1.0, dt * 22.0)).normalized()
		high = LOW * e(0.0, 1.2, s)
		_play("dart")
		_strike(m, hero, float(SPEAR["half"]), "spear", way, 0.7)
		return
	# (round and home)
	if not o.has("turned"):
		o["turned"] = t
	var u := clampf((t - float(o["turned"])) / float(SPEAR["back"]), 0.0, 1.0)
	var home: Vector2 = boss.h2.place(slot)
	var c1 := b + way * 2.4 + way.orthogonal() * 2.6 * float(o["side"])
	var p := b.lerp(c1, u).lerp(c1.lerp(home, u), u)
	var d: Vector2 = p - m.world
	if d.length() > 0.001:
		m.face = m.face.slerp(d.normalized(), minf(1.0, dt * 14.0)).normalized()
	m.world = p
	high = LOW + 15.0 * sin(PI * u) - LOW * e(0.75, 1.0, u)
	_play("fly")
	if u >= 1.0:
		order("ring")


## It comes at him: within `half` tiles of it he is struck, once; thrown on along its way.
func _strike(m, hero, half: float, move: String, way: Vector2, knock_k: float) -> void:
	if hit or not hero.alive or not open_to(hero) or m.world.distance_to(hero.world) > half + HERO_R * 0.5:
		return
	hit = true
	boss.h2.swan_blow(boss, hero, move)
	knock(hero, hero.world - way, knock_k)


## Whoever pushes into the closed ring: a wing's blow, and a step back out. Not from inside: who is in, is in.
func _wing_blow(m, hero, c: Vector2) -> void:
	if not hero.alive or not open_to(hero) or m.world.distance_to(hero.world) > WING + HERO_R * 0.4:
		return
	if hero.world.distance_to(c) < float(boss.h2.R) - 0.25 or not boss.h2.wing_ready():
		return
	boss.h2.swan_blow(boss, hero, "wing")
	knock(hero, c, 1.1)
	list = "attack"
	lt = 0.12


# --- its picture ---

const LOOPS := ["idle", "run", "runLow", "rush", "fly", "dart", "dazed", "haul"]


func shown(m) -> Dictionary:
	_shadow(m)
	if boss == null or not is_instance_valid(boss) or doing == "away" or (boss.cine != null and boss.h2.scene == null):
		return {"hide": true}
	if beat == 0.0:
		beat = 0.88 + 0.04 * ((slot * 7) % 7)
		lt = 0.13 * ((slot * 5) % 11)
	var n: int = m.art.count(0, list)
	if n == 0:
		return {}
	var i := floori(lt * m.art.fps(list))
	return {"list": list, "i": posmod(i, n) if list in LOOPS else mini(i, n - 1)}


## Whether it is on the grass (there it throws its own picture as a shadow, on the floor anew: solid_place.gd).
func sat() -> bool:
	return wings(null) < 0


func lit_by_place() -> bool:
	return load("res://scripts/act3/princess_fight.gd").by_day()


## Which of the four shapes its wings throw on the grass as it flies (garden_anew.gd): up, level, down, level; -1: it does not fly.
func wings(m) -> int:
	if not (high > 5.0 or list in ["fly", "dart", "haul"]):
		return -1
	if m == null or not list in ["fly", "dart", "haul"]:
		return 1
	var n: int = maxi(1, m.art.count(0, list))
	return int(fposmod(float(floori(lt * m.art.fps(list))) / n * 4.0 + 0.5, 4.0))


## (its shade on the grass, smaller and fainter the higher it is)
func _shadow(m) -> void:
	# (the floor anew throws it: the light of the place)
	if lit_by_place():
		return
	if _shade == null:
		_shade = Shade.new()
		_shade.show_behind_parent = true
		m.add_child(_shade)
		m.move_child(_shade, 0)
	var k := clampf(1.0 - high / 90.0, 0.0, 1.0) * (0.35 if doing == "haul" else 1.0)
	_shade.visible = k > 0.0 and doing != "away" and not (boss == null or not is_instance_valid(boss) or (boss.cine != null and boss.h2.scene == null))
	_shade.scale = Vector2(1.0, 0.5) * lerpf(0.55, 1.0, k)
	_shade.modulate.a = 0.42 * k


class Shade extends Node2D:
	func _draw() -> void:
		draw_circle(Vector2(4, 0), 21.0, Color(0.035, 0.03, 0.11))
