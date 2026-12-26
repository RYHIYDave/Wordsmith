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

var look
var kit
## id -> {at: where he is seen, kind, up: seconds since he began to climb out, way, still, hit: seconds into his blow (-1: none), from, to, side, gone: seconds since he is no more}
var by := {}
var _wound := false
var _stoop := -1.0
var _t := 0.0


func _init(look_) -> void:
	look = look_
	kit = look_.kit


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
		if s == null:
			s = {"at": r, "kind": kind, "up": float(d["age"]), "way": kit.h.face, "still": 9.0, "hit": -1.0, "side": 0, "gone": -1.0}
			by[id] = s
			if float(d["age"]) < 0.1:
				look.rises(kind, r)
		elif s["kind"] != kind:
			# (others have gone into him: he comes up anew, the giant, or is small again)
			s["kind"] = kind
			if kind == "giant":
				s["up"] = 0.0
				s["hit"] = -1.0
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
				s["to"] = was + way * maxf(off - float(KEEPS[kind]), -0.5)
				s["way"] = way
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
				p = r if was.distance_to(r) > 7.0 else was.move_toward(r, (BACK + (float(kit.N["run"]) if going else 0.0)) * dt)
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
		look.stand("dead%d" % id, f, p)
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
