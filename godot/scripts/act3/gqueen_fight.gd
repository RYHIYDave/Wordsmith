## THE QUEEN OF GLASS'S NEW FIGHT (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png, the owner's yes): behind GQUEEN_FIGHT, off; `--gqueenfight=1`
## for a run; it needs her painted anew (gqueen_anew.gd GQUEEN_ANEW, which it turns on). Her pictures: src/art/gqueen_fight.ts (gqueen_fight.json),
## painted without her train; the train: act3/gqueen_train.gd. What she lays on the floor: act3/gqueen_fight_marks.gd.
##   THE COMB (`rake`, her everyday blow): up like a statue, down at full length 0.74 s in; it carries her on; five furrows of poison stay.
##     Whoever stands on her train as she throws herself forward has jerked her back: she goes over backwards (`tug`), takes half again as much
##     harm while she lies, and the end of the train tears off. Three times, and there is no more of it to stand on.
##   THE QUEEN'S MOVE (`line`, `fly`, `land`): along the squares of her floor, straight or slanting, as the queen on the board. Her line is hers from
##     TURN seconds in; its squares freeze one after another, and she is over them in a blink. Off her lines (a knight's leap away) she has none
##     to him, and glides a step first. The ice stays a while.
## Her numbers here are her own; boss_fear.gd's entry gives her life (`life`), and what it says of today's moves does not touch these.
extends "res://scripts/act3/gqueen.gd"

const Glass := preload("res://scripts/gqueen_anew.gd")
const Train := preload("res://scripts/act3/gqueen_train.gd")
const DATA := "res://assets/monsters/gqueen_fight.json"

static var GQUEEN_FIGHT := false
static var _hems := {}

const RK := {"long": 1.2, "go": 0.67, "hit": 0.74, "reach": 2.5, "half": 0.62, "lunge": 1.15, "over": 0.16, "at": 1.0, "more": 3.4}
const LN := {"long": 0.95, "go": 0.86, "turn": 0.22, "each": 0.055, "past": 2, "most": 9, "least": 3, "half": 0.75, "speed": 26.0, "ahead": 0.45}
const TG := {"long": 2.7, "back": 0.7, "soft": 1.75, "more": 0.5, "tear": 4}
const FACTS := [
	{"id": "gqueen:rake", "clip": "rake", "long": 1.2, "hit": 0.74, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.12, "near": 0.0, "far": 3.1},
	{"id": "gqueen:line", "clip": "line", "long": 0.95, "hit": 0.86, "dmg": 1.25, "cooldown": 8.0, "first": 3.0, "after": 0.0, "near": 1.6, "far": 9.5},
	{"id": "gqueen:fly", "clip": "fly", "long": 0.6, "hit": 0.0, "dmg": 1.25, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:land", "clip": "land", "long": 0.8, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:tug", "clip": "tug", "long": 2.7, "hit": 0.13, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
]
const FLY_I := 2
const LAND_I := 3
const TUG_I := 4

var train = null


static func hems() -> Dictionary:
	if _hems.is_empty():
		_hems = JSON.parse_string(FileAccess.get_file_as_string(DATA))["hems"]
	return _hems


func acts() -> Array:
	return FACTS


## (how he goes, for where he will be; and the hall as it is today)
func tick(m, dt: float, dist: float, hero) -> bool:
	if dt > 0.0:
		var v: Vector2 = (hero.world - (a1.get("hw", hero.world) as Vector2)) / dt
		a1["hv"] = (a1.get("hv", Vector2.ZERO) as Vector2).lerp(v if v.length() < 7.0 else Vector2.ZERO, minf(1.0, 9.0 * dt))
		a1["hw"] = hero.world
	return super(m, dt, dist, hero)


# --- the train ---

## (every frame she is shown: where it hangs on her in this very picture)
func shown(m) -> Dictionary:
	_hall(m)
	if m.mgr == null or m.mgr.perils == null or m.art == null or m.art.name != Glass.DRAWN:
		return {}
	if train == null or not is_instance_valid(train):
		train = Train.new()
		train.map = m.mgr.map
		# (on the floor and all that lies there, under everybody and everything that stands)
		var st: Node = m.mgr.perils.stands
		st.get_parent().add_child(train)
		st.get_parent().move_child(train, st.get_index())
	var list: String = m._list
	var H: Array = hems().get(list, hems()["idle"])
	var i := int(m._anim_t * m.art.fps(list))
	i = posmod(i, H.size()) if list in ["idle", "walk", "fly"] else clampi(i, 0, H.size() - 1)
	var h: Array = H[i]
	var f := side_way(m.face)
	var root := beside(m.world, f, 1, float(h[0]) * Train.LEN, float(h[1]) * Train.LEN)
	train.visible = m.visible
	train.go(m.get_process_delta_time(), root, -f.rotated(-deg_to_rad(float(h[3]))), float(h[2]) * Train.HIGH)
	return {}


## The way the picture she is shown in faces: the nearest eighth.
static func side_way(f: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(f.angle() / (TAU / 8.0)) * TAU / 8.0)


## Whether the hero stands on it: how far down it, or -1.
func on_train(hero) -> int:
	return train.under(hero.world) if train != null and is_instance_valid(train) and train.left > int(TG["tear"]) and open_to(hero) else -1


func _jerked(m, hero) -> bool:
	if on_train(hero) < 0:
		return false
	a1["tug"] = 1
	# (over with what she was at: forced() brings the rest)
	act["t"] = float(FACTS[act["i"]]["long"])
	return true


# --- her line on the board ---

static func square(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x), floori(p.y))


## Which of her eight lines goes to `p` from her square, and how many squares off: [way, squares], or [] if none does (`any`: the nearest
## of them all the same).
static func line_to(from: Vector2, p: Vector2, any := false) -> Array:
	var c := Vector2(square(from)) + Vector2(0.5, 0.5)
	var d := p - c
	var best := []
	var off := INF if any else float(LN["half"]) - 0.1
	for w in [Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, 1), Vector2i(-1, 1), Vector2i(-1, 0), Vector2i(-1, -1), Vector2i(0, -1), Vector2i(1, -1)]:
		var u := Vector2(w).normalized()
		var along := d.dot(u)
		if along <= 0.4:
			continue
		var side := absf(d.x * u.y - d.y * u.x)
		if side < off:
			off = side
			best = [w, along / Vector2(w).length()]
	return best


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	return str(a["id"]) != "gqueen:line" or not line_to(m.world, m.mgr.hero.world).is_empty()


## Her line laid: the squares from her own on, two past him, as far as she can go.
func _lay_line(m, w: Vector2i, far: float) -> Array:
	var out: Array = []
	var q := square(m.world)
	var n := clampi(ceili(far) + int(LN["past"]), int(LN["least"]), int(LN["most"]))
	for i in range(0, n + 1):
		var s := q + w * i
		if i > 0 and not m.mgr.clear(s.x + 0.5, s.y + 0.5, 0.42, false):
			break
		out.append(s)
	return out


# --- what she does ---

func forced(_m) -> int:
	if int(a1.get("tug", 0)) == 1:
		return TUG_I
	if int(a1.get("fly", 0)) == 1:
		return FLY_I
	if int(a1.get("land", 0)) == 1:
		return LAND_I
	return -1


func reachable(_m) -> bool:
	return true


func start(m, a: Dictionary, hero) -> void:
	a1["struck"] = 0
	match str(a["id"]):
		"gqueen:rake":
			a1["from"] = m.world
			peril(m, "gqueen:f_rake", m.world, {"dur": 1e9, "dmg": 0.0, "act": act})
		"gqueen:line":
			a1["line"] = []
			_aim(m, hero)
		"gqueen:fly":
			a1["fly"] = 2
			if (a1.get("line", []) as Array).is_empty():
				# (begun by itself, a check's doing: where she faces)
				_aim(m, hero)
			m.face = a1.get("way", m.face)
			a1["from"] = m.world
			sound(m, "swing", 0.8)
		"gqueen:land":
			a1["land"] = 2
			m.face = a1.get("way", m.face)
		"gqueen:tug":
			a1["tug"] = 2
			m.face = a1.get("tug_face", m.face)
			a1["from"] = m.world
			m.hex_t = TG["soft"]
			m.hex_more = TG["more"]
			train.tear(int(TG["tear"]))
			sound(m, "shatter", 0.7)


func _aim(m, hero) -> void:
	var v: Vector2 = a1.get("hv", Vector2.ZERO)
	var got := line_to(m.world, hero.world + v * float(LN["ahead"]))
	if got.is_empty():
		# (he has stepped off them all: she goes by him)
		got = line_to(m.world, hero.world, true)
	if got.is_empty():
		a1["line"] = [square(m.world)]
		return
	a1["way"] = Vector2(got[0]).normalized()
	a1["line"] = _lay_line(m, got[0], got[1])
	m.face = a1["way"]


## (one goes straight over into the next: no picture of her standing between them)
func end(m, a: Dictionary, hero) -> void:
	match str(a["id"]):
		"gqueen:line":
			if int(a1.get("tug", 0)) != 1 and (a1["line"] as Array).size() > 1:
				start_act(m, FACTS, FLY_I, hero)
		"gqueen:fly":
			a1["fly"] = 0
			start_act(m, FACTS, LAND_I, hero)
		"gqueen:land":
			a1["land"] = 0
		"gqueen:tug":
			a1["tug"] = 0
	if int(a1.get("tug", 0)) == 1:
		start_act(m, FACTS, TUG_I, hero)


func broken(_m, _a: Dictionary, _hero) -> void:
	for k in ["fly", "land", "tug"]:
		a1[k] = 0


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match str(a["id"]):
		"gqueen:rake":
			# (from the moment she throws herself forward till the comb is down)
			if t1 >= float(RK["go"]) and t0 < float(RK["hit"]):
				a1["tug_face"] = m.face
				if _jerked(m, hero):
					return
			if crossed(t0, t1, RK["go"]):
				sound(m, "swing", 0.6)
			# (it carries her on, the whole of her behind it)
			_carry(m, float(RK["lunge"]) * (smooth((t1 - float(RK["go"])) / float(RK["over"])) - smooth((t0 - float(RK["go"])) / float(RK["over"]))))
			if crossed(t0, t1, a["hit"]):
				sound(m, "shatter", 0.35)
				var r := rel(m, hero)
				if r.length() <= float(RK["reach"]) and absf(atan2(r.y, r.x)) <= float(RK["half"]) * (1.0 if r.length() > 1.2 else 1.8) and open_to(hero):
					blow(m, hero, float(a["dmg"]))
				peril(m, "gqueen:f_furrow", m.world + m.face * float(RK["at"]), {"dur": RK["more"], "dmg": m._roll() * 0.16, "fx": m.face.x, "fy": m.face.y, "a": 0.0})
				hero.kick(3.0)
		"gqueen:line":
			if crossed(t0, t1, LN["turn"]):
				_aim(m, hero)
				if (a1["line"] as Array).size() > 1:
					peril(m, "gqueen:f_line", m.world, {"dur": 1e9, "dmg": 0.0, "act": act, "line": a1["line"], "left": -1.0})
					sound(m, "shatter", 0.3)
			if crossed(t0, t1, LN["go"]):
				a1["tug_face"] = m.face
				if _jerked(m, hero):
					return
		"gqueen:fly":
			var L: Array = a1["line"]
			var to := Vector2(L[-1]) + Vector2(0.5, 0.5)
			var was: Vector2 = m.world
			var go: Vector2 = to - was
			var step_ := float(LN["speed"]) * (t1 - t0)
			m.world = to if go.length() <= step_ else was + go.normalized() * step_
			if int(a1["struck"]) == 0 and open_to(hero) and _near(hero.world, was, m.world) <= float(LN["half"]):
				a1["struck"] = 1
				blow(m, hero, float(a["dmg"]))
				knock(hero, _beside_way(hero.world, was, m.face), 1.4)
			if m.world == to:
				act["t"] = float(a["long"])
		"gqueen:land":
			pass
		"gqueen:tug":
			var k := smooth(t1 / 0.5) - smooth(t0 / 0.5)
			_carry(m, -float(TG["back"]) * k)
			if crossed(t0, t1, 0.5):
				sound(m, "slam", 0.5)
				hero.kick(3.0)


## Carried over the floor the way she faces, as far as she fits.
func _carry(m, d: float) -> void:
	if absf(d) > 1e-5:
		slide(m, m.face * d)


static func _near(q: Vector2, a: Vector2, b: Vector2) -> float:
	var d := b - a
	return q.distance_to(a + d * clampf((q - a).dot(d) / maxf(1e-9, d.length_squared()), 0.0, 1.0))


## (thrown out of her way to the side he is on)
static func _beside_way(p: Vector2, on: Vector2, way: Vector2) -> Vector2:
	var side := (p - on).dot(Vector2(-way.y, way.x))
	return p - (Vector2(-way.y, way.x) * (1.0 if side >= 0.0 else -1.0) + way * 0.6)
