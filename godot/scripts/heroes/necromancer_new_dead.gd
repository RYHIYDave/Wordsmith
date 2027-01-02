## HER DEAD, THE DEAD COURT (six_art.gd NECRO_NEW), AS THEY ARE SEEN: old knights, every one of them with his sword, and the giant (pictures: src/art/necro_dead_court.ts, what they do: necro_dead_court_moves.ts). The rules
## (necromancer.gd) have each where he counts from the moment he is hers, and nothing of that is touched here: no reach, no time, no harm. What one sees: the floor breaks where the foe fell, his bones
## find one another, the helmet last; he runs to his place by her, or walks there if it is near; goes at whom he strikes with one of his two blows, stays in it till it is done and goes back; she lifts
## her hand and they drop on their haunches; sent, they run, leap and burst; the Harvest draws him bone by bone up her blade; when his time is over he falls to pieces in one of three ways.
extends RefCounted

const Sets := preload("res://scripts/heroes/six_set.gd")
## Who comes at which of her places: the old knight with his sword, at every one of them. (His brothers rest: "claws", "spear", "guard". They are painted and have their numbers below, but
## their pictures are not in the game; tools/necro_new_b_bake.sh bakes them by name.)
const KINDS := ["blade"]
## ALL ALIKE ARE NO DRILL: no two of them ever begin a step, a blow, a leap, a fall or their climb out of the ground in the same picture (thirty a second). Who would, waits for the next one free, and
## so is that much behind the other from then on. Their blows follow one another so far apart (seconds; as she strikes faster, closer), and whoever begins later winds up quicker, so that all of them
## land close by hers: the harm is done as hers lands (the rules).
const APART_BLOWS := 0.05
const CATCH_UP := 0.6
## (so many pictures at least between two of them, where one alone would still look like twins: the climb out of the ground is long and the same for all)
const BETWEEN := {"rise": 5, "stoop": 2, "burst": 2}
## (tiles a second he makes up what he is behind; how long he stays in his blow; the picture it lands on, seconds)
const BACK := 10.0
const STAYS := {"dead_": 0.6, "giant_": 0.9}
const LANDS := 0.267
## How far from him he keeps whom he strikes: a little within the point of what he has (src/art/necro_dead_court_moves.ts KEEPS; tiles).
const KEEPS := {"blade": 1.75, "claws": 1.7, "spear": 2.55, "guard": 1.75, "giant": 3.8}
## His walk, tiles a second (as his feet have it: necro_dead_court_moves.ts GO): to a place no further than NEAR from him, while she stands; and how far one round of his walk and of his run (two
## steps) carries him, tiles. He leaves his place only for one further off than LEAVE. Where in the round he begins: with the foot ahead that is ahead as he stands.
const WALKS := {"blade": 1.48, "claws": 1.59, "spear": 1.57, "guard": 1.3, "giant": 1.5}
const WALK_ROUND := {"blade": 1.38, "claws": 1.38, "spear": 1.46, "guard": 1.3, "giant": 2.02}
const RUN_ROUND := {"blade": 2.39, "claws": 2.39, "spear": 2.49, "guard": 2.19, "giant": 3.26}
const BEGINS := {"blade": 0.5, "claws": 0.0, "spear": 0.5, "guard": 0.0, "giant": 0.5}
const NEAR := 1.3
const LEAVE := 0.55
## Slower than this (tiles a second) he is seen walking, faster running.
const SLOW := 2.6
## So long he is let find himself together (seconds) before a blow of hers takes him along: till the helmet is on.
const WHOLE := 1.1
## (the helmet drops on his neck: so long after the ground broke)
const HELM := 1.07
## IN THE THICK OF A CROWD she fells seven a second: each gets up as hers and the oldest goes for him, and nobody would be there as long as it takes to climb out. So whoever is on his feet stays, and
## IS the new one (the rules go round her places in turn: he has the same place by her, and is of the same kind); only once in so many seconds the old one falls to pieces and the new one is seen to
## climb out where the foe fell. One who is still climbing out climbs on.
const FRESH := 0.7
const HARDLY := 0.3
## NEVER FOUR AT ONCE: so many of them are seen falling to pieces together, at least so many seconds apart; who is over while they do stands till it is his turn.
const FALL_AT_ONCE := 3
const APART := 0.13

## ROOM ROUND HER, as it is seen (tiles, in the picture's own ways: along it, down it): by her they stand in two flanks, a body's width off at her sides and back from there, the second of a
## side further out than the first; nobody before her, toward who looks, and nobody at her back, where his skull would grow out of her crown. Whoever would come up right before her comes up
## half a step aside. Where each counts from is the rules' (necromancer.gd by_her).
const FLANK := [[1.75, 0.05], [2.8, -0.4], [2.15, -1.3], [3.25, -1.6]]
const HIS_FLANK := [2.75, -0.95]
const ASIDE := 1.3
const TOWARD_US := Vector2(0.7071, 0.7071)

var look
var kit
## id -> {at: where he is seen, kind, up: seconds since he began to climb out, way, still, hit: seconds into his blow (-1: none), from, to, side, gone: seconds since he is no more}
var by := {}
var _wound := false
var _stoop := -1.0
## (what kind of thing was last begun in which picture; the blows she has led)
var _begun := {}
var _led := 0
var _t := 0.0
## (since when nobody has begun to climb out; how many have been seen: each body has a number of its own, whomever he counts for)
var _rose := 9.0
var _bodies := 0
## (whether she goes, and where she was a picture ago)
var _she_goes := false
var _her_was := Vector2.INF
## Seconds since her wheel is home again; from HOME on the giant may climb.
var _home := 9.0
const HOME := 0.3


func _init(look_) -> void:
	look = look_
	kit = look_.kit


## Whether he whose number is `body` may begin `what` in this picture: only if nobody else has in it (BETWEEN: nor in the last few).
func _first(what: String, body: int) -> bool:
	var now := int(_t * 30.0 + 0.01)
	var q = _begun.get(what)
	if q != null and now - int(q[0]) < int(BETWEEN.get(what, 1)) and int(q[1]) != body:
		return false
	_begun[what] = [now, body]
	return true


## The picture of list `n` at `t` seconds, and that he is seen in it (`seen`: the list and which picture of it: the check reads it).
static func _pic(S, s: Dictionary, n: String, t: float, side: int) -> Dictionary:
	var f: Dictionary = S.pic(n, t, side)
	if not f.is_empty():
		s["seen"] = [n, int(t * 30.0 + 0.001)]
	return f


static func _seen(v: Vector2) -> Vector2:
	return Vector2(v.x - v.y, v.x + v.y) * 0.7071


static func _way(right: float, down: float) -> Vector2:
	return Vector2(right + down, down - right) * 0.7071


## Which place of her flanks is his: [on her left, the how manieth there]. The giant's is on the side of her where he came up (`s`).
func _place_of(d: Dictionary, s := {}) -> Array:
	var most: int = kit.most()
	var slot := int(d["slot"])
	var p := _seen(kit.by_her(slot, most))
	var left := p.x < 0.0
	if str(s.get("kind", "")) == "giant":
		if not s.has("lee"):
			var x := _seen((s["at"] as Vector2) - kit.h.world).x
			s["lee"] = signf(x) if absf(x) > 0.3 else signf(p.x)
		return [float(s["lee"]) < 0.0, 0]
	var his := _his_side()
	if his != 0.0:
		# (THEY MAKE ROOM FOR THE GIANT: on his side only the first of them stays, close by her; whoever else would stand before his legs goes over to her other side)
		var at_ := {true: 0, false: 0}
		for k in _small_slots():
			var l := _seen(kit.by_her(k, most)).x < 0.0
			l = not l if l == (his < 0.0) and at_[l] >= 1 else l
			if k == slot:
				return [l, at_[l]]
			at_[l] += 1
	return [left, slot if left else most - 1 - slot]


## His place in her flank, from her.
func _flank(d: Dictionary, s := {}) -> Vector2:
	var at_ := _place_of(d, s)
	var o: Array = HIS_FLANK if str(s.get("kind", "")) == "giant" else FLANK[mini(at_[1], FLANK.size() - 1)]
	return _way(-o[0] if at_[0] else o[0], o[1])


## Which way he looks who stands there: the first of each side and the giant as she does, the next an eighth of the round outward, the third inward: a guard sees to all sides, and no two neighbours stand alike.
func _looks(d: Dictionary, s: Dictionary) -> Vector2:
	var f: Vector2 = kit.h.face
	var out := 1.0 if f.cross(_flank(d, s)) >= 0.0 else -1.0
	return f.rotated(deg_to_rad([0.0, 45.0, -45.0, 45.0][mini(_place_of(d, s)[1], 3)] * out))


## On which side of her the giant has his place: -1 left, 1 right; 0: there is none.
func _his_side() -> float:
	for d in kit.dead:
		var s = by.get(int(d["id"]))
		if s != null and s["kind"] == "giant" and s.has("lee"):
			return float(s["lee"])
	return 0.0


## The places of the small ones, in order.
func _small_slots() -> Array:
	var all: Array = kit.dead.filter(func(d): return kind_of(d) != "giant").map(func(d): return int(d["slot"]))
	all.sort()
	return all


## Where he is seen who counts from `r`: at his place in her flank as soon as he is about her; else where he counts from.
func _by_her(d: Dictionary, r: Vector2, s: Dictionary) -> Vector2:
	var her: Vector2 = kit.h.world
	var k := clampf(1.6 - r.distance_to(her + kit.by_her(int(d["slot"]), kit.most())), 0.0, 1.0)
	var p := r.lerp(her + _flank(d, s), k)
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


## The giant climbs out beside her, not behind her back and not before her: from where the small one stood, as far aside as he is broad.
func _room_for_him(r: Vector2) -> Vector2:
	var p := _seen(r - kit.h.world)
	if absf(p.x) >= HIS_FLANK[0] - 0.4 or p.length() > 4.0:
		return r
	for x in [signf(p.x) if absf(p.x) > 0.05 else 1.0, -signf(p.x) if absf(p.x) > 0.05 else -1.0]:
		var q: Vector2 = kit.h.world + _way(HIS_FLANK[0] * x, clampf(p.y, HIS_FLANK[1], 0.4))
		if kit.h._clear(q.x, q.y):
			return q
	return r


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
	return "giant" if kit.h.has("ncgiant") and int(d["n"]) >= 2 else KINDS[int(d["slot"]) % KINDS.size()]


func seen_at(d: Dictionary) -> Vector2:
	return by[int(d["id"])]["at"] if by.has(int(d["id"])) else Vector2(d["x"], d["y"])


## How high the floor is there (screen pixels): on raised ground he stands on it.
func raised(p: Vector2) -> float:
	var map = kit.h.monsters.map if kit.h.monsters != null else null
	return map.lift_at(p.x, p.y) if map != null and not map.height.is_empty() else 0.0


## How far he is out of the ground (0 to 1): for the dark under his feet.
func out_of(d: Dictionary) -> float:
	return clampf(float(by[int(d["id"])]["up"]) / 1.1, 0.0, 1.0) if by.has(int(d["id"])) else 1.0


## Whom he will strike: as the rules choose (necromancer.gd _dead_strike): first who is beyond her own scythe, then who is near.
func _whom(at: Vector2):
	var off: Array = kit.foes().filter(func(m): return m.world.distance_to(kit.h.world) - m.r > float(kit._def(0)["range"]))
	var m = kit.near_to(at, float(kit.N["reach"]) + 1.0, off)
	return m if m != null else kit.near_to(at, float(kit.N["reach"]))


func go(dt: float) -> void:
	_t += dt
	var her: Vector2 = kit.h.world
	# (another place: whoever stood or fell about her stays behind in the old one)
	if _her_was != Vector2.INF and her.distance_to(_her_was) > 9.0 and kit.dead.is_empty():
		by.clear()
		_due.clear()
		_bursts.clear()
	_she_goes = _her_was != Vector2.INF and her.distance_to(_her_was) > 0.4 * dt
	_her_was = her
	_home = _home + dt if kit.wheels.is_empty() else 0.0
	var skill: int = -1 if kit.windup.is_empty() else int(kit.windup["skill"])
	var begins := skill == 0 and not _wound
	_wound = skill == 0
	_stoop = maxf(0.0, _stoop) + dt if skill == 1 else -1.0
	var struck: Array = []
	var here := {}
	var stood := {}
	_rose += dt
	_called_again()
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
			r = kit.h.world + _flank(d, {"kind": kind, "at": s["at"], "lee": signf(_seen(kit.by_her(int(d["slot"]), kit.most())).x)})
			s = null
		if s == null:
			var fresh: bool = float(d["age"]) < 0.1 or by.has(id)
			_bodies += 1
			s = {"body": _bodies, "at": _comes_up(d, r) if fresh and not by.has(id) else r, "kind": kind, "up": 0.0 if fresh else float(d["age"]), "way": TOWARD_US if kind == "giant" else kit.h.face, "still": 9.0, "hit": -1.0,
				"side": 0, "gone": -1.0, "slot": int(d["slot"])}
			by[id] = s
			if fresh:
				_rose = 0.0
		elif s["kind"] != kind:
			if kind == "giant" and _home < HOME:
				kind = s["kind"]
				S = Sets.get_set("necromancer_anew_" + kind)
				pre = "dead_"
			elif kind == "giant":
				# (others have gone into him: he falls to pieces, and out of the same ground climbs the giant, toward us)
				if float(s["up"]) > 0.6 and not s.has("inside"):
					_falls_apart(s, "crumble", s["at"])
				s.erase("inside")
				s.erase("lee")
				s.merge({"kind": kind, "at": _room_for_him(s["at"]), "up": 0.0, "hit": -1.0, "way": TOWARD_US, "moves": false}, true)
				s.erase("next")
			else:
				# (the Harvest has drawn all of him but the last up her blade: he goes whole, as the giant he is)
				s["kind"] = kind
				s["inside"] = true
				_falls_apart({"kind": "giant", "side": s["side"], "at": s["at"]}, "climb", s["at"])
		if s.has("inside"):
			if kit.holding():
				s["left"] = float(d["t"])
				continue
			# (she has let go before the last of him was up: he is one of them again, and climbs out as one)
			s.erase("inside")
			s["up"] = 0.0
		if float(s["up"]) <= 0.0:
			# (the ground breaks for one of them at a time; till then there is nothing of him to be seen)
			if not _first("rise", s["body"]):
				continue
			look.rises(kind, s["at"])
		var was: Vector2 = s["at"]
		var up_was: float = s["up"]
		s["up"] = up_was + dt
		if up_was < HELM and float(s["up"]) >= HELM and float(s["up"]) < HELM + 0.2:
			look.helm_on(kind)
		# (Cold Flesh: a blow meant for her has struck him; it costs him two seconds of his time, and that is how it is known here)
		if s.has("left") and float(s["left"]) - float(d["t"]) > 1.0 and float(s["hit"]) < 0.0 and float(s["up"]) > WHOLE:
			s["struck"] = 0.0
		s["left"] = float(d["t"])
		var p := was
		var f := {}
		var going: bool = d["st"] == "run"
		if d.has("stands_so"):
			# (a film has him stand so)
			p = r
			s["way"] = d["stands_so"]
			s["still"] = 9.0
		if begins and not going and float(s["up"]) >= WHOLE:
			var m = _whom(r)
			if m != null:
				var lands: float = float(kit.windup.get("t", LANDS))
				var j := struck.size()
				var after := j * clampf(lands * 0.2, 0.034, APART_BLOWS)
				var place := _place_of(d, s)
				# (who begins it: in so many seconds, from where in the list, how quickly; one from above, his neighbour flat, and each of them the other way the next time)
				s["next"] = {"in": maxf(0.0, lands - LANDS) + after, "skip": maxf(0.0, LANDS - lands), "pace": minf(LANDS, lands) / maxf(0.06, minf(LANDS, lands) - CATCH_UP * after), "foe": m, "at": m.world,
					"blow": "strike" if (int(place[1]) + (0 if place[0] else 1) + _led) % 2 == 0 else "strike2"}
				struck.append([was.distance_to(kit.h.world), kind, s["next"]["blow"]])
		if going:
			s["hit"] = -1.0
			s.erase("next")
		if s.has("next"):
			var q: Dictionary = s["next"]
			q["in"] = float(q["in"]) - dt
			if float(q["in"]) <= 0.0 and _first("blow", s["body"]):
				s.erase("next")
				if is_instance_valid(q["foe"]):
					q["at"] = q["foe"].world
				var foe: Vector2 = q["at"]
				var off: float = foe.distance_to(was)
				var way: Vector2 = (foe - was) / off if off > 0.05 else (s["way"] as Vector2).normalized()
				s["hit"] = float(q["skip"]) - dt * float(q["pace"])
				s["pace"] = q["pace"]
				s["blow"] = q["blow"]
				s["from"] = was
				# (who stands nearer than that is struck with half a step back)
				s["to"] = _beside(foe, was + way * maxf(off - float(KEEPS[kind]), -0.5))
				s["way"] = (foe - s["to"]).normalized() if foe.distance_to(s["to"]) > 0.05 else way
		if float(s["hit"]) > -0.9:
			s["hit"] = float(s["hit"]) + dt * (float(s.get("pace", 1.0)) if float(s["hit"]) < LANDS else 1.0)
			if float(s["hit"]) < float(STAYS[pre]):
				p = (s["from"] as Vector2).lerp(s["to"], ease(clampf(float(s["hit"]) / 0.24, 0.0, 1.0), 0.6))
				f = _pic(S, s, pre + str(s.get("blow", "strike")), maxf(0.0, float(s["hit"])), look.side_of(s["way"]))
				s.erase("struck")
				s["still"] = 9.0
				s["up"] = 9.0
			else:
				s["hit"] = -1.0
		if f.is_empty() and not going and float(s["up"]) < S.secs(pre + "rise"):
			f = _pic(S, s, pre + "rise", s["up"], look.side_of(s["way"]))
		if f.is_empty() and not going and s.has("struck"):
			f = _pic(S, s, pre + "struck", s["struck"], look.side_of(s["way"]))
			s["struck"] = float(s["struck"]) + dt
			if f.is_empty():
				s.erase("struck")
		if f.is_empty():
			var walks := false
			if not d.has("stands_so"):
				var by_her := _by_her(d, r, s)
				if s.has("again"):
					# (called again: he stays by her; where the foe fell from whom he counts, nobody has climbed out)
					var own: Vector2 = her + _flank(d)
					if going or r.distance_to(her + kit.by_her(int(d["slot"]), kit.most())) < 0.6:
						s.erase("again")
					elif kit.h._clear(own.x, own.y):
						by_her = own
				# (he stands till his place is a real step from him, else he would twitch at each of hers; then he goes all the way, and while she goes he keeps up with her)
				var off := was.distance_to(r if going else by_her)
				var moves: bool = going or s.get("moves", false) or off > LEAVE
				# (one after another they set out, and each with his first step)
				if moves and not s.get("moves", false) and not s.get("sent", false) and not _first("step", s["body"]):
					moves = false
				if moves:
					var place := r if going else _round_her(was, by_her)
					# (she stands and it is but a step or two: he walks; whoever has begun to walk walks on; round her he runs)
					walks = not going and off < (NEAR + 0.6 if s.get("walks", false) else NEAR) and not _she_goes and place == by_her
					p = place if off > 7.0 else was.move_toward(place, (float(WALKS[kind]) if walks else BACK + (float(kit.N["run"]) if going else 0.0)) * dt)
					moves = _she_goes or p.distance_to(by_her) > 0.04
				if moves and not s.get("moves", false) and not s.get("sent", false):
					s["gait"] = float(BEGINS[kind])
				s["moves"] = moves and not going
				s["sent"] = moves and going
			s["walks"] = walks
			var went := p - was
			if went.length() > 0.012:
				s["posted"] = false
			s["still"] = 0.0 if went.length() > 0.012 else float(s["still"]) + dt
			if went.length() > 0.012 and went.length() < 2.0:
				s["way"] = went
			var side: int = look.side_of(s["way"])
			if going and pre == "dead_":
				var left: float = r.distance_to(Vector2(d["tx"], d["ty"])) / float(kit.N["run"])
				if left < 0.367 and (s.has("leaps") or _first("leap", s["body"])):
					s["leaps"] = true
					f = _pic(S, s, "dead_leap", 0.367 - left, side)
			if f.is_empty() and ((going and s.get("sent", false)) or float(s["still"]) < 0.08):
				# (whether he walks or runs is seen by how fast he goes: beside her as she goes slowly he walks. His feet go as fast as he does, so that they do not slide)
				walks = not going and went.length() < (SLOW + (0.4 if s.get("slow", false) else -0.4)) * dt
				s["slow"] = walks
				var gait: String = pre + ("walk" if walks else "run")
				var round_: float = S.secs(gait)
				var g: float = s.get("gait", 0.0)
				var on: float = g + minf(went.length() / float((WALK_ROUND if walks else RUN_ROUND)[kind]), 2.0 * dt / round_)
				# (a foot comes down at every half round, and with the first picture of it after a blow, too: two of them never in the same picture. Who has to wait stays in the picture he is in)
				var seen: Array = s.get("seen", ["", 0])
				var sets_out: bool = not str(seen[0]).ends_with("walk") and not str(seen[0]).ends_with("run")
				# (a hair before the edge between two steps counts as over it: what is shown there is the next one's picture)
				var half := floorf(g * 2.0 + 0.001)
				var next := floorf(on * 2.0 + 0.001)
				if next > half:
					on = maxf(on, next / 2.0 + 0.0001)
				if (sets_out or next > half) and not _first("step", s["body"]):
					on = g if sets_out else (half + 1.0) / 2.0 - 0.002
					if sets_out:
						f = S.pic(seen[0], (int(seen[1]) + 0.5) / 30.0, side)
				s["gait"] = on
				if f.is_empty():
					f = _pic(S, s, gait, fposmod(on, 1.0) * round_, side)
				if kind == "giant":
					look.steps(s, int(float(s["gait"]) * 2.0))
			if f.is_empty() and _stoop >= 0.0:
				# (at her hand they go down one after another)
				if s.get("low", -1.0) < 0.0 and _first("stoop", s["body"]):
					s["low"] = _stoop
				if s.get("low", -1.0) >= 0.0:
					s["way"] = kit.h.face
					f = _pic(S, s, pre + "stoop", _stoop - float(s["low"]), look.side_of(s["way"]))
			if f.is_empty():
				# (by her he stands and looks out as his place has it, his head turned to her; at every little turn of hers he does not turn)
				if float(s["still"]) > 0.2 and not d.has("stands_so"):
					var looks := _looks(d, s)
					if not s.get("posted", false) or absf((s["way"] as Vector2).angle_to(looks)) > 1.0:
						s["way"] = looks
						s["posted"] = true
				f = _pic(S, s, look._turned(S, pre + "stand", s["way"], p), _t + float(s["body"]) * 0.21, look.side_of(s["way"]))
		if _stoop < 0.0:
			s["low"] = -1.0
		s["at"] = p
		s["going"] = going
		s["slot"] = int(d["slot"])
		s["side"] = look.side_of(s["way"])
		# (in the light he was last seen in: the place says it, solid_place.gd)
		var key := "dead%d" % int(s["body"])
		var sp = look._stands.get(key)
		look.stand(key, f, p, raised(p), sp.modulate if sp != null and is_instance_valid(sp) else Color.WHITE)
		if not _lit.has(key):
			_lit[key] = Lit.new()
		_lit[key]._sprite = look._stands.get(key)
		_lit[key].world = p
		stood[key] = true
	for key in _lit.keys():
		if not stood.has(key):
			_lit.erase(key)
	_go_off()
	_go_down(dt)
	if not struck.is_empty():
		_led += 1
		look._blows_aloud(struck, float(kit.windup.get("t", LANDS)))
	for id in by.keys():
		if here.has(id):
			continue
		by[id]["gone"] = maxf(0.0, float(by[id]["gone"])) + dt
		# (the oldest, gone for a younger one, or all of them with her: the rules tell of none of these; he falls in a heap too)
		if float(by[id]["gone"]) > 0.03 and not by[id].has("told"):
			by[id]["told"] = true
			_falls_apart(by[id], "burst" if by[id].get("going", false) else "crumble", by[id]["at"])
		if float(by[id]["gone"]) > 0.4:
			by.erase(id)


## Who has gone for a younger one because she has as many as she can: he is the younger one from now on (FRESH).
func _called_again() -> void:
	if kit.dead.size() < kit.most():
		return
	var turn := _rose >= FRESH
	for d in kit.dead:
		if by.has(int(d["id"])):
			continue
		for id in by.keys():
			var s: Dictionary = by[id]
			if s.has("told") or s.has("waits") or s.get("going", false) or s["kind"] == "giant" or int(s.get("slot", -1)) != int(d["slot"]) or kit.dead.any(func(o): return int(o["id"]) == id):
				continue
			if float(s["up"]) < HARDLY:
				# (nothing of him was out yet but a stone or two: it is where the younger one fell that the ground breaks)
				by.erase(id)
				break
			if float(s["up"]) >= WHOLE and turn:
				# (his turn: he falls to pieces, and the new one climbs out)
				turn = false
				break
			by.erase(id)
			by[int(d["id"])] = s
			s["again"] = true
			s["left"] = float(d["t"])
			s["gone"] = -1.0
			break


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
	if s != null and s.has("inside"):
		return
	_falls_apart(s, how, p if how == "burst" or s == null else s["at"])


## (which of the three ways was last; since when the last one falls; who waits for his turn: [kind, side, at, seconds he has waited])
var _way_down := -1
var _fell := 9.0
var _due: Array = []
## (who bursts, one in a picture; the next is seen in the last of his leap till then)
var _bursts: Array = []
var _off := 0
var _fallen := 0


func _go_off() -> void:
	while not _bursts.is_empty() and _first("burst", _bursts[0][4]):
		var q: Array = _bursts.pop_front()
		if look._raven():
			# (drawn new, the Raven Queen: his bones thrown, and raw light where he goes off: first/necromancer.gd)
			_fallen += 1
			var how: Array = ["crumble3", "crumble", "crumble2"].filter(func(w): return q[0].lists.has(q[1] + w))
			look.play(q[0], q[1] + how[_fallen % how.size()], q[2], q[3], {"stands": true, "up": raised(q[2])})
			kit.h.first.goes_off(q[2], float(kit._def(1)["radius"]) * float(kit.h.loadout.r(1)["size"]))
			kit.h.fx.spray(q[2].x, q[2].y, 14, PackedColorArray([look.BONE[0], look.BONE[1], look.BONE[2]]), 3.4, 90.0, 10.0)
			continue
		look.play(q[0], q[1] + "burst", q[2], q[3], {"stands": true, "up": raised(q[2])})
	for i in _bursts.size():
		var q: Array = _bursts[i]
		look.stand("off%d" % i, q[0].pic(q[1] + ("leap" if q[1] == "dead_" else "stoop"), 0.36 if q[1] == "dead_" else 0.2, q[3]), q[2], raised(q[2]))


func _falls_apart(s, how: String, at: Vector2) -> void:
	var kind: String = s["kind"] if s != null else KINDS[0]
	var S = Sets.get_set("necromancer_anew_" + kind)
	if S == null:
		return
	var pre := "giant_" if kind == "giant" else "dead_"
	var side: int = int(s["side"]) if s != null else 0
	if how == "climb":
		# (bone by bone up her blade: he looks at her)
		var to_her: Vector2 = kit.h.world - at
		look.play(S, pre + "climb", at, look.side_of(to_her) if to_her.length() > 0.05 else side, {"stands": true, "up": raised(at)})
	elif how == "burst":
		_off += 1
		_bursts.append([S, pre, at, side, -_off])
		_go_off()
	else:
		_due.append([kind, side, at, 0.0])
		_go_down(0.0)


## Who is over falls to pieces, each another way than the one before him; never more than so many at once, and never two in the same moment.
func _go_down(dt: float) -> void:
	_fell += dt
	while not _due.is_empty() and _fell >= APART and look.plays.filter(func(q): return str(q["n"]).contains("_crumble")).size() < FALL_AT_ONCE:
		var q: Array = _due.pop_front()
		_way_down += 1
		var S = Sets.get_set("necromancer_anew_" + str(q[0]))
		var pre := "giant_" if q[0] == "giant" else "dead_"
		var ways: Array = ["crumble", "crumble3", "crumble2"].filter(func(w): return S.lists.has(pre + w))
		look.play(S, pre + ways[_way_down % ways.size()], q[2], q[1], {"stands": true, "up": raised(q[2])})
		if look._may_ring():
			kit.snd("nc_heap", "nc_dead_gone", 3.0 if q[0] == "giant" else 0.0)
		_fell = 0.0
	for i in _due.size():
		var q: Array = _due[i]
		q[3] = float(q[3]) + dt
		look.stand("due%d" % i, Sets.get_set("necromancer_anew_" + str(q[0])).pic(("giant_" if q[0] == "giant" else "dead_") + "stand", 0.0, q[1]), q[2], raised(q[2]))
