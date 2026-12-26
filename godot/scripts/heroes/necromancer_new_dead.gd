## HER DEAD DESIGNED NEW (six_art.gd NECRO_NEW), AS THEY ARE SEEN (pictures: src/art/necro_new_dead_moves.ts). The rules (necromancer.gd) have each where he counts from the moment he is hers, and
## nothing of that is touched here: no reach, no time, no harm. What one sees: he climbs out of the ground where the foe fell, runs to his place by her, goes at whom he strikes, stays in his blow
## till it is done and runs back; she lifts her hand and they stoop; sent, they run, leap and burst; when his time is over he falls in a heap.
extends RefCounted

const Sets := preload("res://scripts/heroes/six_set.gd")
## Three kinds, never two alike side by side: one with a rib of the dragon as a sword, one behind its shoulder blade, one with a long bone of its wing.
const KINDS := ["rib", "wall", "lance"]
## (tiles a second he makes up what he is behind; how long he stays in his blow; the picture it lands on, seconds)
const BACK := 15.0
const STAYS := {"dead_": 0.47, "giant_": 0.86}
const LANDS := 0.267
## How far from him he keeps whom he strikes: a little within the point of what he has (src/art/necro_new_dead_moves.ts KEEPS; tiles).
const KEEPS := {"rib": 1.55, "wall": 1.05, "lance": 1.35, "giant": 1.45}

## ROOM ROUND HER, as it is seen (tiles, in the picture's own ways: along it, down it): by her they stand in two flanks, a body's width off at her sides and back from there, the second of a
## side further out than the first; nobody before her, toward who looks, and nobody at her back, where his skull would grow out of her crown. Whoever would come up right before her comes up
## half a step aside. Where each counts from is the rules' (necromancer.gd by_her).
const FLANK := [1.95, 2.55]
const HIS_FLANK := 2.45
const ASIDE := 1.3
const TOWARD_US := Vector2(0.7071, 0.7071)

var look
var kit
## id -> {at: where he is seen, kind, up: seconds since he began to climb out, way, still, hit: seconds into his blow (-1: none), from, to, side, gone: seconds since he is no more}
var by := {}
var _wound := false
var _stoop := -1.0
var _t := 0.0
## Seconds since her wheel is home again; from HOME on the giant may climb.
var _home := 9.0
const HOME := 0.3


func _init(look_) -> void:
	look = look_
	kit = look_.kit


static func _seen(v: Vector2) -> Vector2:
	return Vector2(v.x - v.y, v.x + v.y) * 0.7071


static func _way(right: float, down: float) -> Vector2:
	return Vector2(right + down, down - right) * 0.7071


## His place in her flank, from her.
func _flank(d: Dictionary, giant := false) -> Vector2:
	var most: int = kit.most()
	var slot := int(d["slot"])
	var p := _seen(kit.by_her(slot, most))
	var left := p.x < 0.0
	var out: float = HIS_FLANK if giant else FLANK[(slot if left else most - 1 - slot) % 2]
	return _way(-out if left else out, clampf(p.y * 1.4, -1.9, 0.1))


## Where he is seen who counts from `r`: at his place in her flank as soon as he is about her; else where he counts from.
func _by_her(d: Dictionary, r: Vector2, giant: bool) -> Vector2:
	var her: Vector2 = kit.h.world
	var k := clampf(1.6 - r.distance_to(her + kit.by_her(int(d["slot"]), kit.most())), 0.0, 1.0)
	var p := r.lerp(her + _flank(d, giant), k)
	return p if k > 0.0 and kit.h._clear(p.x, p.y) else r


## On his way from `a` to `b`, from one side of her to the other, he goes round behind her: where he goes first.
func _round_her(a: Vector2, b: Vector2) -> Vector2:
	var her: Vector2 = kit.h.world
	var p := _seen(a - her)
	var q := _seen(b - her)
	if p.y < -1.0 and absf(p.x) < 1.3 and absf(q.x) > 1.3:
		return her + _way(1.35 * signf(q.x), -1.15)
	if p.x * q.x >= 0.0 or absf(p.x) > 7.0 or p.y < -1.0:
		return b
	# (where the straight way crosses the line through her)
	return b if lerpf(p.y, q.y, absf(p.x) / maxf(0.01, absf(p.x - q.x))) < -1.3 else her + _way(1.2 * signf(p.x), -1.15)


## In his blow too nobody stands on her: whom she strikes he goes at from beside her, as far off him as ever, rather from behind her than from before.
func _beside(foe: Vector2, to: Vector2) -> Vector2:
	var best := to
	var least := INF
	for k in [0, 25, -25, 50, -50, 75, -75, 100, -100]:
		var p := foe + (to - foe).rotated(deg_to_rad(k))
		var q := _seen(p - kit.h.world)
		var on_her := absf(q.x) < 1.0 and q.y > -1.2 and q.y < 1.6
		var worth := absf(k) + (400.0 if on_her else 0.0) + (30.0 if q.y > 0.3 and absf(q.x) < 1.5 else 0.0) + (0.0 if kit.h._clear(p.x, p.y) else 200.0)
		if worth < least:
			least = worth
			best = p
	return best


## Where he comes up who fell at `r`.
func _comes_up(d: Dictionary, r: Vector2) -> Vector2:
	var p := _seen(r - kit.h.world)
	if p.y < -0.4 or absf(p.x) >= ASIDE or p.length() > 2.6:
		return r
	var q: Vector2 = kit.h.world + _way(ASIDE * (signf(p.x) if absf(p.x) > 0.25 else signf(_seen(_flank(d)).x)), p.y)
	return q if kit.h._clear(q.x, q.y) else r


## One of them for the light of the place (solid_place.gd _light_one): lit, and his shade thrown, as everybody's.
class Lit extends RefCounted:
	var _sprite: Sprite2D = null
	var world := Vector2.ZERO
	var boss := false
	var h2 = null
var _lit := {}


func in_light() -> Array:
	return _lit.values()


func kind_of(d: Dictionary) -> String:
	return "giant" if kit.h.has("ncgiant") and int(d["n"]) >= 2 else KINDS[int(d["slot"]) % 3]


func seen_at(d: Dictionary) -> Vector2:
	return by[int(d["id"])]["at"] if by.has(int(d["id"])) else Vector2(d["x"], d["y"])


## How far he is out of the ground (0 to 1): for the dark under his feet.
func out_of(d: Dictionary) -> float:
	return clampf(float(by[int(d["id"])]["up"]) / 0.8, 0.0, 1.0) if by.has(int(d["id"])) else 1.0


## Whom he will strike: as the rules choose (necromancer.gd _dead_strike): first who is beyond her own scythe, then who is near.
func _whom(at: Vector2):
	var off: Array = kit.foes().filter(func(m): return m.world.distance_to(kit.h.world) - m.r > float(kit._def(0)["range"]))
	var m = kit.near_to(at, float(kit.N["reach"]) + 1.0, off)
	return m if m != null else kit.near_to(at, float(kit.N["reach"]))


func go(dt: float) -> void:
	_t += dt
	_home = _home + dt if kit.wheels.is_empty() else 0.0
	var skill: int = -1 if kit.windup.is_empty() else int(kit.windup["skill"])
	var begins := skill == 0 and not _wound
	_wound = skill == 0
	_stoop = maxf(0.0, _stoop) + dt if skill == 1 else -1.0
	var struck: Array = []
	var here := {}
	for d in kit.dead:
		var id := int(d["id"])
		here[id] = true
		var r := Vector2(d["x"], d["y"])
		var kind := kind_of(d)
		var S = Sets.get_set("necromancer_anew_" + kind)
		if S == null:
			continue
		var pre := "giant_" if kind == "giant" else "dead_"
		var s = by.get(id)
		# (THE GIANT HAS HIS OWN MOMENT: out of whom her wheel fells he climbs only when it is home again, her hand has closed round the haft and its bones have fallen; till then the ground is still)
		if kit.h.has("ncgiant") and _home < HOME and (s == null or s.has("waits")):
			by[id] = {"at": r, "kind": kind, "up": 0.0, "way": kit.h.face, "still": 9.0, "hit": -1.0, "side": 0, "gone": -1.0, "waits": true}
			continue
		if s != null and s.has("waits"):
			s = null
			r = kit.h.world + _flank(d, kind == "giant")
		if s == null:
			var fresh: bool = float(d["age"]) < 0.1 or by.has(id)
			s = {"at": _comes_up(d, r) if fresh and not by.has(id) else r, "kind": kind, "up": 0.0 if by.has(id) else float(d["age"]), "way": TOWARD_US if kind == "giant" else kit.h.face, "still": 9.0, "hit": -1.0,
				"side": 0, "gone": -1.0}
			by[id] = s
			if fresh:
				look.rises(kind, s["at"])
		elif s["kind"] != kind:
			if kind == "giant" and _home < HOME:
				kind = s["kind"]
				S = Sets.get_set("necromancer_anew_" + kind)
				pre = "dead_"
			else:
				# (others have gone into him: he comes up anew, the giant, toward us; or is small again)
				s["kind"] = kind
				if kind == "giant":
					s["up"] = 0.0
					s["hit"] = -1.0
					s["way"] = TOWARD_US
					look.rises(kind, s["at"])
		var was: Vector2 = s["at"]
		s["up"] = float(s["up"]) + dt
		var p := was
		var f := {}
		var going: bool = d["st"] == "run"
		if d.has("stands_so"):
			# (a film has him stand so)
			p = r
			s["way"] = d["stands_so"]
			s["still"] = 9.0
		if begins and not going:
			var m = _whom(r)
			if m != null:
				var lands: float = float(kit.windup.get("t", LANDS))
				s["hit"] = LANDS - lands
				s["from"] = was
				var off: float = m.world.distance_to(was)
				var way: Vector2 = (m.world - was) / off if off > 0.05 else (s["way"] as Vector2).normalized()
				# (who stands nearer than that is struck with half a step back)
				s["to"] = _beside(m.world, was + way * maxf(off - float(KEEPS[kind]), -0.5))
				s["way"] = (m.world - s["to"]).normalized() if m.world.distance_to(s["to"]) > 0.05 else way
				struck.append([was.distance_to(kit.h.world), kind])
		if going:
			s["hit"] = -1.0
		if float(s["hit"]) > -0.9:
			s["hit"] = float(s["hit"]) + dt
			if float(s["hit"]) < float(STAYS[pre]):
				p = (s["from"] as Vector2).lerp(s["to"], ease(clampf(float(s["hit"]) / 0.24, 0.0, 1.0), 0.6))
				f = S.pic(pre + "strike", maxf(0.0, float(s["hit"])), look.side_of(s["way"]))
				s["still"] = 9.0
				s["up"] = 9.0
			else:
				s["hit"] = -1.0
		if f.is_empty() and not going and float(s["up"]) < S.secs(pre + "rise"):
			f = S.pic(pre + "rise", s["up"], look.side_of(s["way"]))
		if f.is_empty():
			if not d.has("stands_so"):
				var place := r if going else _round_her(was, _by_her(d, r, kind == "giant"))
				p = place if was.distance_to(place) > 7.0 else was.move_toward(place, (BACK + (float(kit.N["run"]) if going else 0.0)) * dt)
			var went := p - was
			s["still"] = 0.0 if went.length() > 0.012 else float(s["still"]) + dt
			if went.length() > 0.012 and went.length() < 2.0:
				s["way"] = went
			var side: int = look.side_of(s["way"])
			if going and pre == "dead_":
				var left: float = r.distance_to(Vector2(d["tx"], d["ty"])) / float(kit.N["run"])
				if left < 0.367:
					f = S.pic("dead_leap", 0.367 - left, side)
			if f.is_empty() and (going or float(s["still"]) < 0.08):
				f = S.pic(pre + "run", _t + float(id) * 0.21, side)
				if kind == "giant":
					look.steps(s, int((_t + float(id) * 0.21) / S.secs("giant_run") * 2.0))
			if f.is_empty() and _stoop >= 0.0:
				s["way"] = kit.h.face
				f = S.pic(pre + "stoop", _stoop, look.side_of(s["way"]))
			if f.is_empty():
				# (by her he stands as she stands, looking where she looks, his skull turned to her)
				if float(s["still"]) > 0.2 and not d.has("stands_so") and absf((s["way"] as Vector2).angle_to(kit.h.face)) > 1.0:
					s["way"] = kit.h.face
				f = S.pic(look._turned(S, pre + "stand", s["way"], p), _t + float(id) * 0.21, look.side_of(s["way"]))
		s["at"] = p
		s["side"] = look.side_of(s["way"])
		# (in the light he was last seen in: the place says it, solid_place.gd)
		var key := "dead%d" % id
		var sp = look._stands.get(key)
		look.stand(key, f, p, 0.0, sp.modulate if sp != null and is_instance_valid(sp) else Color.WHITE)
		if not _lit.has(id):
			_lit[id] = Lit.new()
		_lit[id]._sprite = look._stands.get(key)
		_lit[id].world = p
	for id in _lit.keys():
		if not here.has(id):
			_lit.erase(id)
	if not struck.is_empty():
		look._blows_aloud(struck, float(kit.windup.get("t", LANDS)))
	for id in by.keys():
		if here.has(id):
			continue
		by[id]["gone"] = maxf(0.0, float(by[id]["gone"])) + dt
		# (the oldest, gone for a younger one, or all of them with her: the rules tell of none of these; he falls in a heap too)
		if float(by[id]["gone"]) > 0.03 and not by[id].has("told"):
			by[id]["told"] = true
			_falls_apart(by[id], "crumble", by[id]["at"])
			if look._may_ring():
				kit.snd("nc_dead_gone", "", linear_to_db(0.8))
		if float(by[id]["gone"]) > 0.4:
			by.erase(id)


## Who has just ceased nearest to `p`: he comes apart as himself, where he was seen.
func _ceased(p: Vector2):
	var best = null
	for id in by:
		var s: Dictionary = by[id]
		if s.has("told") or kit.dead.any(func(d): return int(d["id"]) == id):
			continue
		if best == null or p.distance_to(s["at"]) < p.distance_to(best["at"]):
			best = s
	if best != null:
		best["told"] = true
	return best


func comes_apart(p: Vector2, how: String) -> void:
	var s = _ceased(p)
	_falls_apart(s, how, p if how == "burst" or s == null else s["at"])


func _falls_apart(s, how: String, at: Vector2) -> void:
	var kind: String = s["kind"] if s != null else "rib"
	var S = Sets.get_set("necromancer_anew_" + kind)
	if S != null:
		look.play(S, ("giant_" if kind == "giant" else "dead_") + how, at, int(s["side"]) if s != null else 0, {"stands": true})
