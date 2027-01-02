## THE SPELLSLINGER'S OWN UNIQUES (heroes/new_uniques.gd: what each is and says): five wands, a belt, a coat, a hat. Made by his kit (first/spellslinger_kit.gd `own_u`);
## it does nothing while none of them is worn. Every number of theirs stands in N.
##   SINGLE CHAMBER   one shot and a reload, each shot the great one (the kit's most, share_of).
##   ON THE BEAT      a fresh TAP in the last moments of the reload ends it, and his next six shots are harder. Only the first TAP of a reload counts (`_tapped`), so that
##                    beating away at the button is no answer; one right at its beginning is the last shot's own and is let pass.
##   FISTFUL          Scattershot is one blow, all it has at once, to everybody near in front (`blast`).
##   CAROUSEL         Scattershot's shots go round him (`lights`), each as if it flew: a shot that touches somebody hits him, once a round.
##   BANK SHOT        Quickdraw comes back off a wall, harder each time; he looks for the wall himself (`best_way`).
##   BANDOLIER        what Scattershot kills it has again (`again`).
##   DUSTER           while he dances nothing thrown reaches him (`_shoots_down`).
##   WIDE BRIM        a hit dodged is a shot more (`dodged`).
## What of it is seen: heroes/spellslinger_own_look.gd.
extends RefCounted

const N := {"single": 2.3,
	"beat": 0.25, "late": 0.45, "beat_shots": 6, "beat_more": 0.5,
	"fist_r": 4.0, "fist_cos": 0.42, "fist": 0.8,
	"ring_secs": 6.0, "ring_r": 2.0, "ring": 0.35, "ring_most": 12, "round": 2.5, "ring_wide": 0.35,
	"banks": 3, "bank": 0.35, "bank_more": 9.0,
	"coat": 6.0, "brim": 12, "again_most": 30}

var k   # first/spellslinger_kit.gd
var h
## ON THE BEAT: how many shots are the harder yet; whether this reload has had its TAP; since when it is hit (for the eye)
var hot := 0
var _tapped := false
var _was_down := false
var _loading := false
## CAROUSEL: {a: where on the round, t, left, met: {id: when last}, frac}
var lights: Array = []
## BANDOLIER: till when Scattershot's own shots go out (his kit's clock), how many it has had back
var _out_till := -1.0
var _had := 0
var _way := Vector2.RIGHT
## WIDE BRIM: dodged while he reloads
var owed := 0
var count := {"beats": 0, "missed": 0, "blast": 0, "ring": 0, "banked": 0, "again": 0, "downed": 0, "brim": 0}


func _init(kit) -> void:
	k = kit
	h = kit.h


func wears(id: String) -> bool:
	return h.uniques != null and not h.uniques.worn.is_empty() and h.uniques.wears(id)


func step(dt: float) -> void:
	_beat()
	_goes_round(dt)
	if k.holding() and wears("ssduster"):
		_shoots_down()


# --- ON THE BEAT ---

func _beat() -> void:
	var down: bool = Input.is_action_pressed("attack") or h.auto_attack
	var fresh: bool = down and not _was_down
	_was_down = down
	if k.reload_t <= 0.0:
		_loading = false
		_tapped = false
		return
	_loading = true
	if not wears("ssbeat") or not fresh or _tapped or k.reload_secs() - k.reload_t < float(N["late"]) * k.reload_secs() / 1.5:
		return
	_tapped = true
	if k.reload_t > float(N["beat"]):
		count["missed"] += 1
		k._say({"t": "ssMissed"})
		return
	count["beats"] += 1
	hot = int(N["beat_shots"])
	k._reloaded = true
	k.full_again()
	k.snd("ss_dance_out", "equip", linear_to_db(1.0))
	h.kick(2.0)
	k._say({"t": "ssBeaten", "x": h.world.x, "y": h.world.y})


## How much harder this shot is (`n`: how many go at once); they are gone.
func hot_k(n := 1) -> float:
	if hot <= 0:
		return 1.0
	var of := mini(hot, n)
	hot -= of
	return 1.0 + float(N["beat_more"]) * of / float(maxi(1, n))


# --- SCATTERSHOT: FISTFUL, CAROUSEL, BANDOLIER ---

## Whether the shots of it are another thing now; it is done here.
func scatters(from: Vector2, way: Vector2, frac: float, many: int, first: bool) -> bool:
	_way = way
	if first:
		_had = 0
	if wears("ssfist"):
		blast(from, way, frac, many, first)
		return true
	if wears("sscarousel"):
		for q in many:
			if lights.size() >= int(N["ring_most"]):
				lights.pop_front()
			lights.append({"a": way.angle() + TAU * q / maxf(1.0, many), "t": 0.0, "left": float(N["ring_secs"]) * float(h.loadout.r(1)["last"]), "met": {}, "frac": frac})
		k.snd("ss_fan_shot", "shot", linear_to_db(0.8))
		h.kick(1.0)
		return true
	_out_till = k._clock + float(k.N["beat"]) * many
	return false


func blast(from: Vector2, way: Vector2, frac: float, many: int, first: bool) -> void:
	count["blast"] += 1
	var each: float = float(N["fist"]) / float(k._def(1)["dmg"])
	_out_till = k._clock + 0.25
	k.swing(1, from, way, frac * each * many, 0, not first, float(N["fist_r"]), float(N["fist_cos"]))
	k.snd("ss_fan_shot", "shot", linear_to_db(1.0), "volley", linear_to_db(0.7))
	h.kick(1.5 + 0.35 * many)
	k._say({"t": "ssBlast", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "n": many, "r": float(N["fist_r"]) * float(h.loadout.r(1)["size"])})


func _goes_round(dt: float) -> void:
	if lights.is_empty():
		return
	var r: float = float(N["ring_r"])
	for q in lights:
		q["t"] = float(q["t"]) + dt
		q["left"] = float(q["left"]) - dt
		q["a"] = float(q["a"]) + TAU / float(N["round"]) * dt * clampf(float(h.loadout.r(1)["pace"]), 0.5, 2.0)
		var at: Vector2 = h.world + Vector2.from_angle(q["a"]) * r * clampf(float(q["t"]) * 5.0, 0.2, 1.0)
		for m in k.foes():
			var id: int = m.get_instance_id()
			if m.world.distance_to(at) > float(N["ring_wide"]) + m.r or k._clock - float((q["met"] as Dictionary).get(id, -9.0)) < float(N["round"]) * 0.5 or not h.monsters.friend_hurts(m):
				continue
			q["met"][id] = k._clock
			count["ring"] += 1
			h.hit_monster(m, 1, float(q["frac"]) * float(N["ring"]) / float(k._def(1)["dmg"]), true)
			k._say({"t": "ssHit", "big": false, "x": m.world.x, "y": m.world.y, "dx": -sin(float(q["a"])), "dy": cos(float(q["a"])), "el": str(h.loadout.r(1)["element"]), "pop": 0.0})
	lights = lights.filter(func(q): return float(q["left"]) > 0.0)


## (the kit's on_kill) Scattershot has killed one.
func again() -> void:
	if not wears("ssband") or _had >= int(N["again_most"]):
		return
	if wears("sscarousel"):
		if lights.size() < int(N["ring_most"]) and not lights.is_empty():
			_had += 1
			count["again"] += 1
			lights.append({"a": float(lights[-1]["a"]) + PI, "t": 0.0, "left": float(N["ring_secs"]), "met": {}, "frac": float(lights[-1]["frac"])})
		return
	if k._clock > _out_till + 0.4:
		return
	_had += 1
	count["again"] += 1
	var fist := wears("ssfist")
	_out_till = maxf(_out_till, k._clock) + float(k.N["beat"])
	if k.reload_t > 0.0:
		k.reload_t = maxf(k.reload_t, k.reload_secs() + _out_till - k._clock)
	k._say({"t": "ssAgain"})
	k._after(maxf(0.05, (0.25 if fist else 0.0) + _out_till - k._clock), func() -> void:
		if not h.alive:
			return
		if fist:
			blast(h.world, h.face, 1.0, 1, false)
			return
		var o = k.near_to(h.world, float(k._def(1)["range"]))
		var u: Vector2 = (o.world - h.world).normalized() if o != null else h.face
		k.bullet(1, h.world, u, float(k._def(1)["range"]), float(h.loadout.r(1)["count_dmg"]), 0, true)
		k.snd("ss_fan_shot", "shot", linear_to_db(0.8)))


# --- BANK SHOT ---

func banks() -> int:
	return (int(N["banks"]) + (1 if h.has("sswall") else 0)) if wears("ssbank") else 0


## (kit.gd) The shot has come off a wall.
func banked(p: Dictionary) -> void:
	p["dmg"] = float(p["dmg"]) * (1.0 + float(N["bank"]))
	p["dist"] = maxf(float(p["dist"]), float(N["bank_more"]))
	p["hit"] = []
	p["flats"] = int(p.get("flats", 0)) + 1
	if p.has("trace"):
		(p["trace"]["pts"] as Array).append(Vector2(p["x"], p["y"]))
	count["banked"] += 1
	k._say({"t": "ssBank", "x": p["x"], "y": p["y"], "n": p["flats"]})


## The places a shot of his turns at and the way it goes on from each, [place, way], and whom it is for: each time it has come off a wall it is where he saw it and goes the way he saw it go, so that
## a wall of steps and corners does not lead it astray.
var plan: Array = []
var aimed_at = null
## (for the eye: the way each such shot has gone, from wall to wall, {p: the shot, pts, t: how long it is over})
var traces: Array = []
var _seen_turns: Array = []


## Whether a shot flies from `a` to `b` with nothing in its way.
func _clear_way(a: Vector2, b: Vector2) -> bool:
	var n := ceili(a.distance_to(b) / 0.2)
	for i in range(1, n):
		var p := a.lerp(b, float(i) / n)
		if not h.shot_clear(p.x, p.y):
			return false
	return true


func on_plan(p: Dictionary) -> void:
	var i: int = int(p["flats"]) - 1
	var all: Array = p["plan"]
	if i >= all.size() or Vector2(p["x"], p["y"]).distance_to(all[i][0]) > 0.8:
		p.erase("plan")
		return
	var at: Vector2 = all[i][0]
	var d: Vector2 = all[i][1]
	# (the last stretch goes for where the other is now)
	var m = p.get("for")
	if i == all.size() - 1 and m != null and is_instance_valid(m) and not m.dead and _clear_way(at, m.world):
		d = (m.world - at).normalized()
	var sp := Vector2(p["vx"], p["vy"]).length()
	p.merge({"x": at.x, "y": at.y, "vx": d.x * sp, "vy": d.y * sp}, true)


## The way from `from` on which a shot is worth the most at whoever it meets first: straight at him, or off one, two or three walls. He looks at the walls about him and about
## whom he aims at, and sees the other as a mirror would show him; then follows that way as the shot will fly.
func best_way(from: Vector2, way: Vector2) -> Vector2:
	plan = []
	aimed_at = null
	var to = null
	var c0 := 0.9
	for m in k.foes():
		var d: Vector2 = m.world - from
		if d.length() < 0.6 or d.length() > float(k._def(0)["range"]) or m.state == "sleep" or not h.monsters.friend_hurts(m):
			continue
		if d.normalized().dot(way) > c0:
			c0 = d.normalized().dot(way)
			to = m
	aimed_at = to
	return best_way_to(from, to.world, to) if to != null else way


## (`to`: whom it is for: a body at `there`, for a look at a place)
func best_way_to(from: Vector2, there: Vector2, to = null) -> Vector2:
	if to == null:
		to = {"world": there, "r": 0.35}
	var way: Vector2 = (there - from).normalized()
	var X: Array = []
	var Y: Array = []
	for o: Vector2 in [from, to.world]:
		for u: Vector2 in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
			var at := _wall(o, u)
			if at == INF:
				continue
			var L: Array = X if u.x != 0.0 else Y
			if not L.any(func(v): return absf(v - at) < 0.3):
				L.append(at)
	var all: Array = []
	for x in X:
		all.append([_mx(to.world, x), 1])
		for y in Y:
			all.append([_my(_mx(to.world, x), y), 2])
		for x2 in X:
			if x2 != x:
				all.append([_mx(_mx(to.world, x), x2), 2])
				for y in Y:
					all.append([_my(_mx(_mx(to.world, x), x2), y), 3])
	for y in Y:
		all.append([_my(to.world, y), 1])
		for y2 in Y:
			if y2 != y:
				all.append([_my(_my(to.world, y), y2), 2])
				for x in X:
					all.append([_mx(_my(_my(to.world, y), y2), x), 3])
	all = all.filter(func(q): return (q[0] as Vector2).distance_to(from) < 20.0)
	all.sort_custom(func(a, b): return a[1] > b[1] or a[1] == b[1] and (a[0] as Vector2).distance_squared_to(from) < (b[0] as Vector2).distance_squared_to(from))
	var best := way
	var worth := 0
	# (the nearest few of each: off three walls, off two, off one)
	var tried := {1: 0, 2: 0, 3: 0}
	for q in all:
		if int(q[1]) <= worth:
			break
		if int(tried[q[1]]) >= TRIES:
			continue
		tried[q[1]] += 1
		# (a shot turns a little before the wall it turns at: a hair to either side too)
		var u: Vector2 = ((q[0] as Vector2) - from).normalized()
		for a: float in [0.0, 0.04, -0.04]:
			var n := _follow(from, u.rotated(a), to)
			if n > worth:
				worth = n
				best = u.rotated(a)
				plan = _seen_turns.duplicate()
				break
	return best


const TRIES := 5


static func _mx(p: Vector2, x: float) -> Vector2:
	return Vector2(2.0 * x - p.x, p.y)


static func _my(p: Vector2, y: float) -> Vector2:
	return Vector2(p.x, 2.0 * y - p.y)


## Where the wall is from `o` the way `u` (one of the four straight ones): its x or y, INF none within 9 m.
func _wall(o: Vector2, u: Vector2) -> float:
	var d := 0.0
	while d < 9.0:
		d += 0.25
		var p := o + u * d
		if not h.shot_clear(p.x, p.y):
			return p.x - u.x * 0.125 if u.x != 0.0 else p.y - u.y * 0.125
	return INF


## A shot from `p` the way `u`, as kit.gd lets it fly: off how many walls it has come when it meets `to`; -1 it does not.
func _follow(p: Vector2, u: Vector2, to) -> int:
	# (it begins at the wand: six_kit.gd shoot)
	p += u * 0.4
	_seen_turns = []
	var left := 11.0
	var n := 0
	while left > 0.0:
		left -= 0.25
		var q := p + u * 0.25
		if not h.shot_clear(q.x, q.y):
			if n >= banks():
				return -1
			var bx: bool = not h.shot_clear(q.x, p.y)
			var by: bool = not h.shot_clear(p.x, q.y)
			if bx or not by:
				u.x = -u.x
			if by or not bx:
				u.y = -u.y
			n += 1
			_seen_turns.append([p, u])
			left = maxf(left, float(N["bank_more"]))
			continue
		p = q
		if to.world.distance_to(p) <= 0.25 + to.r:
			# (straight at the middle of it: the shot's own steps are not quite these, and off each wall it is a little further aside)
			var past: float = absf((to.world - p).cross(u))
			return n if past <= (0.25 + to.r) * (1.0 - 0.22 * n) else -1
	return -1


# --- DUSTER, WIDE BRIM ---

func _shoots_down() -> void:
	if h.monsters == null:
		return
	for a in h.monsters._arrows:
		if bool(a["hit"]) or float(a["left"]) <= 0.0 or (a["pos"] as Vector2).distance_to(h.world) > float(N["coat"]):
			continue
		a["hit"] = true
		a["left"] = 0.0
		count["downed"] += 1
		k._say({"t": "ssDowned", "x": a["pos"].x, "y": a["pos"].y})
		k.snd("ss_dance_shot", "shot", linear_to_db(0.5))


## (uniques.gd dodged)
func dodged() -> void:
	if not wears("ssbrim"):
		return
	if k.reload_t > 0.0:
		owed = mini(int(N["brim"]) - k.most(), owed + 1)
	elif k.loaded < int(N["brim"]):
		k.loaded += 1
	else:
		return
	count["brim"] += 1
	k._say({"t": "ssBrim"})


## (as his wands are full again)
func filled() -> void:
	if owed > 0:
		k.loaded = mini(int(N["brim"]), k.loaded + owed)
		owed = 0


func clear() -> void:
	traces.clear()
	lights.clear()
	hot = 0
	owed = 0
