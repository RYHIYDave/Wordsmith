## THE LOBSTER AND THE CRANE (floor 13's double boss, painted anew, behind pair_anew.gd PAIR_ANEW). His words, 25 Dec 2026: “a giant lobster and a giant crane. He grabs, she stabs.”
## HE HOLDS THE GROUND, SHE HOLDS THE SKY, AND ONE THING HAPPENS AT A TIME. This one script runs it all, a scene after a scene; while one of the two strikes, the other steps back, circles, gets ready
## (`_waits`). The two things they do together are one thing done by two.
##   HIS: snap (the cutter opens as wide as the hero is tall, he lunges, it shuts); smash (up on his tail, down with everything, two waves of broken stones run out in a V, his claws are stuck);
##     shot (his tail to the hero, drawn together like a spring; backwards right across the yard, through the washing; he crashes and lies on his side).
##   HERS: stabs (tap, tap, TAP, and the third is stuck in the paving); dive (gone upward; her shadow circles, comes over him, stands; she falls beak first); wind (three slow beats push him, toward HIM).
##   TOGETHER: wind goes over into his open claw: it has you, it holds you up, she takes aim, she runs; swipe, and you drop out, and her beak is in his claw; drop (she takes him by the back, up they go,
##     one great shadow follows you, stands: a lobster falls out of the sky).
##   ONE DEAD, the other goes wild, by more of the same: he shoots there and back, he smashes three times running; she dives three times running, and the last sticks.
## EVERY SIGN IS SOMETHING THAT HAPPENS IN THE YARD (`_sign`): its own stones tremble, a shadow falls and grows, dust, the washing shivers. The blow is reckoned with the very shape the stones trembled in
## (room_signs.gd `off`): who stands beside it is not touched. `now`: what threatens at this moment, for the checks' hands.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const Pair := preload("res://scripts/pair_anew.gd")
const At := preload("res://scripts/pair_at.gd")
const Room := preload("res://scripts/room_signs.gd")
const Yard := preload("res://scripts/act2/pair/yard.gd")
const Burst := preload("res://scripts/act2/pair/burst.gd")
const Dents := preload("res://scripts/act2/pair/dents.gd")
const Baked := preload("res://scripts/baked_hero.gd")
const EndLook := preload("res://scripts/end_look.gd")

## THE FIRST ROUND: every scene once, what is plain before what is great, his and hers by turns, and the two together while both still live; for one who keeps off, what comes to him.
const FIRST := {"near": ["snap", "dive", "shot", "wind", "stabs", "smash", "drop"], "far": ["dive", "shot", "wind", "smash", "stabs", "drop", "snap"]}
## AFTER IT, each: whose it is; how long till it is due again; how it is for one who keeps his distance (more: sooner).
const SCENES := {
	"snap": {"who": "sa", "each": 10.0, "far": -0.7},
	"dive": {"who": "ql", "each": 13.0, "far": 0.25},
	"smash": {"who": "sa", "each": 14.0, "far": 0.0},
	"shot": {"who": "sa", "each": 14.0, "far": 0.35},
	"stabs": {"who": "ql", "each": 11.0, "far": -0.1},
	"drop": {"who": "both", "each": 24.0, "far": 0.2},
	"wind": {"who": "both", "each": 23.0, "far": 0.0},
}
## (the everyday ones: at most a third of all, and never two running)
const PLAIN := ["snap", "stabs"]
## ONE ALONE, wild: [how long till it is due again, how long since it was as the other falls].
const ALONE := {
	"sa": {"shot2": [9.0, 1.3], "smash3": [9.0, 1.1], "snap": [6.0, 0.6]},
	"ql": {"dive3": [9.0, 1.3], "stabs": [6.5, 1.0], "wind": [11.0, 0.7]},
}
## What each weighs, times their blow as it is; none ever more than MOST of all his life.
const HARM := {"snap": 0.75, "smash": 1.1, "waves": 0.65, "shot": 1.2, "stab": 0.45, "STAB": 0.8, "dive": 1.1, "grab": 0.15, "aimed": 1.5, "drop": 1.5}
const MOST := 0.28
## When it is open, how much more a blow of the hero's counts.
const OPEN := {"stuckin": 1.15, "back": 1.3, "stuck": 1.3, "tug": 1.5, "crater": 1.3, "struck": 1.15}

const SNAP := {"long": 1.5, "lock": 0.52, "go": 0.7, "hit": 0.8, "lunge": 2.5}
const SMASH := {"half": 1.45, "long": 2.5, "shows": 0.25, "lock": 0.72, "go": 0.95, "hit": 1.05, "out": 1.98}
const SMASH3 := {"long": 4.0, "hits": [0.95, 1.65, 2.35], "out": 3.28}
const WAVE := {"from": 3.3, "far": 7.4, "pace": 16.0, "half": 0.8, "wide": 2.1, "turn": 0.46, "late": 0.205}
const SHOT := {"turn": 0.34, "coil": 1.05, "lock": 0.80, "shows": 0.36, "shows_far": 0.50, "again": 0.42, "pace": 24.0, "half": 1.2, "crash": 0.62, "back": 2.0, "right": 0.66}
const TAIL := 3.2
const STABS := {"first": 0.68, "long": 1.84, "from": [0.0, 0.667, 1.167], "go": [0.5, 1.0, 1.63], "hit": [0.567, 1.067, 1.7], "stuck": 1.8, "pop": 0.7}
const STAB_AT := 122.0 / 39.19
const DIVE := {"r": 2.5, "led": 0.05, "rise": 0.62, "off": 0.4, "up": 0.42, "sky": 1.6, "still": 0.35, "fall": 0.15, "strike": 1.3, "behind": 2.5}
const DIVE_TIP := 25.0
## (what comes out of the sky is heard this long before it strikes)
const FALLS := 0.62
const WIND := {"beat": 0.95, "hit": 0.62, "beats": 3, "push": 1.2}
const CREEP := {"from": 6.0, "pace": 4.8, "secs": 1.5, "grab": 0.62, "hit": 0.2, "lift": 0.6, "shown": 1.6, "run": 9.5, "tug": 3.0, "free": 0.7, "hurl": 0.9, "go": 0.4}
const DROP := {"r": 3.3, "led": 0.14, "fetch": 0.75, "heave": 1.0, "up": 0.7, "sky": 2.2, "still": 0.45, "fall": 0.15, "crater": 2.5}
const SKY := 250.0
const GRIEF := 2.7
const LOOK := 1.0

var mgr
var sa = null
var ql = null
var hero
var room = null
var dents = null
var _finger: Sprite2D = null
var yard = null
var mid := Vector2.ZERO
var clock := 0.0
## The scene, how long it has run; its phase, how long that has.
var at := ""
var ph := ""
var t := 0.0
var pt := 0.0
var quiet := 1.0
var last := ""
var last_who := ""
var done_at := {}
## (which of the first round he has seen)
var _shown := {}
var _put_off := {}
var now: Array = []
var alone := false
## (for a check's picture: it does nothing of itself)
var rests := false
var told: Array = []
## (each move: [how often used, how often it struck him]; the scene under way struck him already)
var count := {}
var _has_struck := {}
## (each blow of theirs that came to him, by the sign it had: whatever his armour or his luck made of it: the checks')
var dealt: Array = []
var _left_at := -1.0
var _lies := Vector2.ZERO
var _lay := Vector2.RIGHT
var _frame := -1
var _o := Vector2.ZERO
var _u := Vector2.RIGHT
var _to := Vector2.ZERO
var _far := 0.0
var _gone_by := 0.0
var _n := 0
var _hit_him := false
var _waves: Array = []
var _spots := {}
var _flits := {}
var _him := {}            # (in his claw, dropped out of it, flung: {what, t, ...})
var _him_was := Vector2.INF
var _him_goes := Vector2.ZERO
var _off_k := 0.0


static func of(m):
	var got = m.mgr.get_meta("duet") if m.mgr.has_meta("duet") else null
	if got == null or got.gone():
		if got != null:
			got.done()
		got = load("res://scripts/act2/pair/duet.gd").new()
		got.mgr = m.mgr
		m.mgr.set_meta("duet", got)
	if m.kind == "scraper":
		got.sa = m
	else:
		got.ql = m
	return got


func gone() -> bool:
	return (sa == null or not is_instance_valid(sa)) and (ql == null or not is_instance_valid(ql))


func done() -> void:
	if yard != null:
		yard.gone()
	yard = null
	if _finger != null and is_instance_valid(_finger):
		_finger.queue_free()
	_finger = null
	if dents != null and is_instance_valid(dents):
		dents.each = Callable()
		dents.queue_free()
	dents = null
	_ovals.clear()


static func up(m) -> bool:
	return m != null and is_instance_valid(m) and not m.dead and m.state != "sleep"


## Whether it can do anything just now (not frozen, stunned, staggered).
static func able(m) -> bool:
	return up(m) and not m.waits and m.frozen_t <= 0.0 and m.stun_t <= 0.0 and m.stagger_t <= 0.0


## (to its left as the art has it)
static func left(u: Vector2) -> Vector2:
	return Vector2(u.y, -u.x)


## The nearest of the eight ways they are painted from.
static func axis(v: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(v.angle() / (PI / 4.0)) * PI / 4.0) if v.length() > 0.001 else Vector2.RIGHT


static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


# --- THE FRAME'S STEP ------------------------------------------------------------------------------------------------------------------------------------------

func step(dt: float, h) -> void:
	var f := Engine.get_process_frames()
	if f == _frame or rests:
		return
	_frame = f
	hero = h
	clock += dt
	if yard == null and (up(sa) or up(ql)) or room == null:
		sets_up()
	now = []
	_watch_him(dt)
	yard.step(dt)
	_step_waves(dt)
	_step_him(dt)
	if not hero.alive:
		_let_him_go()
		if at != "" and not ph in ["sky", "fall", "up", "fly", "crash"]:
			_over(1.0)
	_run(dt)
	# (whoever hangs in his claw hangs on OUR side of it, from whichever side one looks: the one who holds is drawn first, by half a tile: the claw moves, and the hero's own place comes a
	# picture later; and so as long as he falls or flies out of it. After `_run`, which sets every depth back)
	if not _him.is_empty() and up(sa):
		sa.h2.later = minf(0.0, (hero.world.x + hero.world.y) - (sa.world.x + sa.world.y) - 0.5)
	_dulls()
	_keeps_out(dt)
	_air_shades()
	_see()


## The yard with its washing, and what moves its stones (their entrance has them made as the floor is laid: boss_cines/scraper_anew.gd).
func sets_up() -> void:
	if yard == null:
		_find_mid()
		yard = Yard.of(mgr, mid)
	if room == null and mgr.perils != null:
		room = Room.of(mgr.perils, "setts")
		# (what hops out of its joints, in its own tones)
		room.grit = [Color8(90, 86, 118), Color8(132, 122, 138), Color8(174, 160, 160)] as Array[Color]
		_over_the_shades.call_deferred()
	if dents == null and room != null:
		dents = Dents.under(room)
		# (as long as either of them is there, dead or not)
		dents.each = _step_ovals


## (their entrance: the paving hops a little round `p`)
func scar_at(p: Vector2, r: float, secs: float) -> void:
	_dent("tap", disc(p, r), 2.5, secs)


## (for the checks, seconds: each alive, and of that in the picture; one of them open to him; and that for long, on his side, stuck, dizzy)
var spent := {"scraper": 0.0, "quill": 0.0, "scraper seen": 0.0, "quill seen": 0.0, "all": 0.0, "open": 0.0, "helpless": 0.0}

func _counts(dt: float) -> void:
	spent["all"] += dt
	var open_ := false
	for m in [sa, ql]:
		if up(m):
			spent[m.kind] += dt
			if not m.h2.gone and m.h2.high < 150.0:
				spent[m.kind + " seen"] += dt
			open_ = open_ or open_k(m) > 1.0
	if open_:
		spent["open"] += dt
		if ph in ["back", "stuck", "laststuck", "tug", "crater"]:
			spent["helpless"] += dt


func _run(dt: float) -> void:
	_counts(dt)
	for m in [sa, ql]:
		if up(m):
			m.h2.later = 0.0
	if alone and clock - _left_at < GRIEF:
		_grieves(dt)
		return
	if at == "":
		quiet -= dt
		for m in [sa, ql]:
			if able(m):
				if alone:
					_stays(m, dt)
				else:
					_waits(m, dt)
		if quiet <= 0.0 and hero.alive:
			_next()
		return
	# (the one whose scene it is, chilled, is slower; held fast, it all stands still)
	var lead = _lead()
	if not up(lead):
		_over(0.4)
		return
	if not able(lead):
		return
	var d: float = dt * clampf(lead.slow(), 0.4, 1.0)
	t += d
	pt += d
	call("_s_" + at, d)
	# (the other gets out of its way)
	var o = ql if lead == sa else sa
	if at != "" and able(o) and not _busy(o):
		_waits(o, dt)


func _lead():
	return (ql if up(ql) and at in ["dive", "dive3", "stabs", "wind"] else sa) if at != "drop" or up(sa) else ql


## Whether the other has a part in this scene now.
func _busy(o) -> bool:
	if at == "drop":
		return true
	if at == "wind":
		return o == sa
	return at == "claw"


func _ph(next: String) -> void:
	ph = next
	pt = 0.0
	_hit_him = false
	if next in SEEN:
		_uncovers()


## WHOEVER STRIKES, OR LIES OPEN, IS SEEN: as such a part of a move begins, the washing that hangs before that one, or cream right behind her white, comes down (yard.gd uncovers).
const SEEN := ["do", "turn", "coil", "back", "rise", "beat", "stuck", "laststuck", "grab", "lift", "shown", "runs", "tug", "heave"]

func _uncovers() -> void:
	if yard == null:
		return
	for m in ([sa, ql] if at in ["claw", "wind", "drop"] else [_lead()]):
		if up(m) and not m.h2.gone and m.h2.high < 40.0 and yard.uncovers(m.world, 84.0 if m == sa else 36.0, m == ql):
			_sound("wash")


func _over(wait: float) -> void:
	if at != "":
		done_at[at] = clock
		last = at
		_raged = _raged or alone and t > 2.0
		# (whoever has struck stays where that left it, if it stands well there: not back to where it stood before)
		for m in ([sa, ql] if at in ["claw", "wind"] else [_lead()]):
			if up(m) and not _flits.has(m.kind):
				_stand(m, m.world, 0.9)
	at = ""
	ph = ""
	t = 0.0
	quiet = wait
	for m in [sa, ql]:
		if up(m) and not m.h2.gone:
			m.h2.high = 0.0 if not _flits.has(m.kind) else m.h2.high


## It cannot be done as they stand just now: something else first, and this again a little later.
var _not_yet := {}

func _cannot() -> void:
	var k := at
	_over(0.1)
	_not_yet[k] = clock + 3.0
	_shown.erase(k)
	var due: float = float(ALONE["sa" if up(sa) else "ql"][k][0]) if alone else float(SCENES[k]["each"]) if SCENES.has(k) else 9.0
	done_at[k + "!" if alone else k] = clock - due
	if not k in BLOWS:
		count[k][0] -= 1
		mgr.used[k] = int(mgr.used[k]) - 1
	told.pop_back()


func _may(k: String) -> bool:
	return clock >= float(_not_yet.get(k, 0.0))


## WHAT COMES NEXT: what has waited longest for its turn, he and she by turns, never the same twice.
func _next() -> void:
	quiet = 0.15
	if alone:
		var o = sa if up(sa) else (ql if up(ql) else null)
		if o == null or not able(o) or o.h2.gone or _flits.has(o.kind):
			return
		var A: Dictionary = ALONE["sa" if o == sa else "ql"]
		var best := ""
		var most := -INF
		for k in A:
			if not _may(k):
				continue
			var s: float = (clock - float(done_at.get(k + "!", _left_at - float(A[k][0]) * float(A[k][1])))) / float(A[k][0]) - (1.0 if k == last else 0.0)
			if s > most:
				most = s
				best = k
		if best != "":
			done_at[best + "!"] = clock + 3.0
			_begin(best)
		return
	if not able(sa) or not able(ql) or ql.h2.gone or not _flits.is_empty():
		return
	var far: bool = keeps_off() or hero.world.distance_to(mid) > YARD
	# (he stands before the hero, as we see it: then rather a thing of his own now, and hers after it)
	var ill: bool = _covers(sa, sa.world, hero.world, 40.0) or _in_a_body(ql, ql.world)
	for k in FIRST["far" if far else "near"]:
		if not _shown.has(k) and _may(k):
			if ill and k in ["stabs", "wind"] and not _put_off.has(k):
				_put_off[k] = true
				continue
			_shown[k] = true
			last_who = SCENES[k]["who"]
			_begin(k)
			return
	var pick := ""
	var high := -INF
	for k in SCENES:
		if not _may(k):
			continue
		var S: Dictionary = SCENES[k]
		var s: float = (clock - float(done_at.get(k, 0.0))) / float(S["each"]) + (float(S["far"]) if far else 0.0)
		s -= 1.0 if k == last else 0.0
		s -= 0.35 if str(S["who"]) == last_who else 0.0
		# (never two plain ones in a row: between two great moves there is one at most)
		s -= 1.2 if k in PLAIN and last in PLAIN else 0.0
		s -= 0.7 if ill and k in ["stabs", "wind"] else 0.0
		if s > high:
			high = s
			pick = k
	if pick != "":
		last_who = SCENES[pick]["who"]
		_begin(pick)


func _begin(k: String) -> void:
	at = k
	t = 0.0
	if not k in BLOWS:
		_uses(k)
	told.append("%.1f %s" % [clock, k])
	_n = 0
	_ph("")


## (every blow of a kind is one use of it: three dives in a row are three, and one of `dive3`)
const BLOWS := ["shot", "smash", "dive"]

func _uses(k: String) -> void:
	(count.get_or_add(k, [0, 0]) as Array)[0] += 1
	mgr.used[k] = int(mgr.used.get(k, 0)) + 1
	_has_struck.erase(k)


func _struck_by(k: String) -> void:
	if not _has_struck.has(k):
		_has_struck[k] = true
		(count.get_or_add(k, [0, 0]) as Array)[1] += 1


# --- WHERE HE IS ------------------------------------------------------------------------------------------------------------------------------------------------

func _find_mid() -> void:
	var one = sa if up(sa) else ql
	mid = one.world
	for r in mgr.map.rooms:
		if Rect2(r["x"], r["y"], r["w"], r["h"]).has_point(one.world):
			mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)


func _watch_him(dt: float) -> void:
	if _him_was != Vector2.INF and dt > 0.0:
		_him_goes = _him_goes.lerp((hero.world - _him_was).limit_length(5.0 * dt) / dt, clampf(dt * 8.0, 0.0, 1.0))
	_him_was = hero.world
	var near := INF
	for m in [sa, ql]:
		if up(m) and not m.h2.gone:
			near = minf(near, hero.world.distance_to(m.world))
	_off_k = lerpf(_off_k, 1.0 if near > 4.4 else 0.0, clampf(dt / 2.5, 0.0, 1.0))


func keeps_off() -> bool:
	return _off_k > 0.5


## Where he will be in `secs`, if he goes on as he goes (not through walls).
func ahead(secs: float) -> Vector2:
	var p: Vector2 = hero.world + _him_goes * secs * 0.8
	return p if mgr.clear(p.x, p.y, 0.25) else hero.world


## A SHADOW THAT IS OVER HIM leads him, the way he goes, by so many seconds: who runs straight on runs under what falls; who turns about as it stands still, or swipes, is out of it.
var _led := Vector2.ZERO

func _before_him(secs: float, dt: float) -> Vector2:
	var to := Vector2.ZERO
	for f in [1.0, 0.6, 0.3]:
		var by: Vector2 = _him_goes * secs * float(f)
		if mgr.clear(hero.world.x + by.x, hero.world.y + by.y, 0.3):
			to = by
			break
	_led = _led.lerp(to, clampf(dt * 7.0, 0.0, 1.0))
	return hero.world + _led


## (her beak comes down no farther out than this: she is to stand behind it)
func _in_reach(p: Vector2) -> Vector2:
	return mid + (p - mid).limit_length(8.8)


## The nearest place to `p` where he can come down: on the paving, where nothing stands about, and clear (who has gone further out is still under him, or as good as out of the yard).
func _room_for(p: Vector2) -> Vector2:
	var q: Vector2 = mid + (p - mid).limit_length(6.9)
	if mgr.clear(q.x, q.y, 0.45):
		return q
	for r in [0.25, 0.5, 0.8, 1.1, 1.5, 2.0]:
		for i in 12:
			var o := q + Vector2.from_angle(TAU * i / 12.0) * float(r)
			if o.distance_to(mid) < 7.4 and mgr.clear(o.x, o.y, 0.45):
				return o
	return q


func fits(p: Vector2, r := 0.45) -> bool:
	return p.distance_to(mid) < 7.0 and mgr.clear(p.x, p.y, r)


## How far one gets from `a` along `u`.
func clear_run(a: Vector2, u: Vector2, far: float, r := 0.3) -> float:
	var d := 0.0
	while d < far:
		d += 0.2
		if not mgr.clear(a.x + u.x * d, a.y + u.y * d, r):
			return d - 0.2
	return far


## THE PICTURE leans to where the three of them are, only as far as it must, and goes back a little if they would not fit in it. The one who strikes is seen whole (up on his tail, her wings
## out), and the hero always; the other as far as there is room.
const WIDE := ["rise", "climb", "glide", "wind", "haul", "strike", "stuck", "cwild"]
const TALL := {"smash": 262.0, "smash3": 262.0, "lift": 215.0, "hold": 215.0, "tug": 200.0, "wild": 170.0, "rise": 225.0, "wind": 215.0, "stabs": 170.0, "cwild": 200.0}

func _see() -> void:
	# (the fallen one is looked at first; then the one that is left)
	if alone and clock - _left_at < LOOK or hero.scene_on or not hero.alive:
		return
	var must := Rect2(hero.position - Vector2(44, 100), Vector2(88, 124))
	var all := must
	for m in [sa, ql]:
		if not up(m) or m.h2.gone or m.h2.high > 60.0:
			continue
		var l: String = m.h2.pic[0]
		var w: float = 132.0 if m == sa or l in WIDE else 58.0
		var top: float = float(TALL.get(l, 105.0 if m == sa else 165.0)) + 2.0 * m.h2.high
		var r := Rect2(m.position - Vector2(w, top), Vector2(w * 2.0, top + (62.0 if m == sa else 22.0)))
		all = all.merge(r)
		if alone or at != "" and m == _lead() or at in ["wind", "claw", "drop"]:
			must = must.merge(r)
	if at in ["shot", "shot2"] and ph in ["coil", "fly"]:
		must = must.merge(Rect2(Iso.to_screen((_o + _u * _far).x, (_o + _u * _far).y) - Vector2(60, 90), Vector2(120, 130)))
		all = all.merge(must)
	var glass: Vector2 = hero.get_viewport_rect().size - Vector2(40, 72)
	var zoom := clampf(minf(glass.x / all.size.x, glass.y / all.size.y), 0.86, 1.0)
	if at == "claw" and ph in ["lift", "shown", "late", "runs", "runs_late", "tug"]:
		# (HE HAS YOU: all of the picture is the claw, the hero in it, and her beak)
		zoom = clampf(minf(glass.x / must.size.x, glass.y / must.size.y), 1.0, NEAR_BY)
	var see := glass / zoom
	# (where the picture would be by itself; the two together: in the middle of it)
	var c: Vector2 = hero.position + Vector2(0, -24)
	# (a little higher than by itself: they are tall, and the near corn is not what one looks at)
	var to := c + Vector2(0, -26) if not at in ["claw", "wind"] else must.get_center()
	for r in [all, must]:
		for i in 2:
			to[i] = r.get_center()[i] if r.size[i] >= see[i] else clampf(to[i], r.end[i] - see[i] * 0.5, r.position[i] + see[i] * 0.5)
	to.x = clampf(to.x, hero.position.x - see.x * 0.5 + 60.0, hero.position.x + see.x * 0.5 - 60.0)
	to.y = clampf(to.y, hero.position.y - see.y * 0.5 + 30.0, hero.position.y + see.y * 0.5 - 100.0)
	if to.distance_to(c) < 2.0 and zoom > 0.995:
		return
	# (the names and lives along the top cover a strip of it)
	hero.look_pace = 3.4
	hero.look_want = to - c + Vector2(0.01, -10.0 / zoom)
	hero.look_zoom_want = zoom


# --- HOW THEY GO ABOUT ---------------------------------------------------------------------------------------------------------------------------------------------

func _turn(m, want: Vector2, dt: float, rate := 9.0) -> void:
	if want.length() < 0.001:
		return
	var a: float = m.face.angle_to(want)
	m.face = m.face.rotated(clampf(a, -rate * dt, rate * dt)).normalized()


## So much closer while he has the hero in his claw.
const NEAR_BY := 1.15

## NOBODY WALKS THROUGH THEM: the hero who stands in his long body, or between her legs, is moved aside, no faster than he runs himself (his roll carries him over); behind him, as we see it, a
## little farther off, where he is still to be seen.
func _keeps_out(dt: float) -> void:
	if not hero.alive or hero.scene_on or not _him.is_empty() or hero._act == "lunge" or hero.fling_lift > 0.0 or hero.roll != null and hero.roll.active():
		return
	for by in [_out_of(sa, hero.world), _out_of(ql, hero.world), _off_the_dead(hero.world)]:
		if by != Vector2.ZERO:
			hero.world = mgr.map.slide(hero.world, 0.3, by.limit_length(4.6 * dt))


## (nor through the lobster as he lies there: he is as long as a cart, dead too)
func _off_the_dead(p: Vector2) -> Vector2:
	if not alone or not up(ql) or sa == null or not is_instance_valid(sa) or clock - _left_at < 0.5:
		return Vector2.ZERO
	var on := Geometry2D.get_closest_point_to_segment(p, _lies - _lay * 2.6, _lies + _lay * 2.2)
	var out := p - on
	var n: Vector2 = out.normalized() if out.length() > 0.02 else left(_lay) * (1.0 if left(_lay).x + left(_lay).y >= 0.0 else -1.0)
	return n * maxf(0.0, 0.85 + 0.35 * maxf(0.0, -(n.x + n.y) * 0.7071) - out.length())


## How far, and which way, one at `p` must go to stand no longer in `m`.
func _out_of(m, p: Vector2) -> Vector2:
	# (as he lunges he goes over whoever stands before him: the claws shut on him, he is not shoved out of them)
	if not up(m) or m.h2.gone or m.h2.high > 6.0 or passes(m) or m == sa and at == "snap" and ph == "do" and pt > float(SNAP["go"]) - 0.12 and pt < float(SNAP["hit"]) + 0.05:
		return Vector2.ZERO
	var on := Geometry2D.get_closest_point_to_segment(p, m.world - m.face * 2.5, m.world + m.face * 1.2) if m == sa else m.world as Vector2
	var out := p - on
	if m == sa and at in ["", "dive", "dive3", "stabs"]:
		# (as he only waits: nor behind his claws, where nobody would see him)
		var c := Geometry2D.get_closest_point_to_segment(p, m.world + m.face * 1.2, m.world + m.face * 3.3)
		if (p - c).x + (p - c).y < 0.0:
			on = c
			out = p - c
	var n: Vector2 = out.normalized() if out.length() > 0.02 else left(m.face) * (1.0 if left(m.face).x + left(m.face).y >= 0.0 else -1.0)
	var room_ := (1.0 + 0.5 * maxf(0.0, -(n.x + n.y) * 0.7071)) if m == sa else 0.45
	return n * maxf(0.0, room_ - out.length())


## (neither follows him out of the yard into the straw: what shoots, dives and drops finds him there too)
const YARD := 6.6

func _slide(m, by: Vector2) -> void:
	var was: float = m.world.distance_to(mid)
	var out: Vector2 = m.world + by - mid
	if out.length() > YARD and out.length() > was:
		by -= out.normalized() * (out.length() - maxf(YARD, was))
	# (set down where nobody can stand, by a crash or a fall: straight back toward the middle, till it can)
	if not mgr.clear(m.world.x, m.world.y, 0.42):
		m.world = m.world.move_toward(mid, by.length())
		return
	A1.slide(m, by, 0.42)


## On its legs toward `to`, looking at `look`: true once it is there.
func _goes(m, to: Vector2, pace: float, dt: float, look := Vector2.ZERO, rate := 9.0) -> bool:
	var way: Vector2 = to - m.world
	var d := way.length()
	if d < 0.12:
		return true
	var was: Vector2 = m.world
	var by: float = minf(pace * m.slow() * dt, d)
	_slide(m, way / d * by)
	var on: float = m.world.distance_to(was)
	var L: Vector2 = look if look != Vector2.ZERO else way
	_turn(m, L, dt, rate)
	m.h2.treads(m, on if m == sa or m.face.dot(way) >= 0.0 else -on)
	return m.world.distance_to(to) < 0.12


## She flies over to `to`, low: a few wingbeats.
func _flit(m, to: Vector2, pace := 8.5) -> void:
	_flits[m.kind] = {"t": 0.0, "from": m.world, "to": to, "dur": clampf(m.world.distance_to(to) / pace, 0.35, 11.0 / pace), "from_high": m.h2.high}
	# (and there she stays a while, once she is down)
	_stand(m, to, randf_range(2.2, 3.0), -0.5)
	# (one thing at a time for the ear too: as she only gets out of the way she is not heard)
	if m == _lead() or at in ["", "claw"]:
		_sound("wings")


func _flies(m, dt: float) -> bool:
	var F = _flits.get(m.kind)
	if F == null:
		return false
	F["t"] = float(F["t"]) + dt
	var u := clampf(float(F["t"]) / float(F["dur"]), 0.0, 1.0)
	var to: Vector2 = F["to"]
	m.world = (F["from"] as Vector2).lerp(to, u * u * (3.0 - 2.0 * u))
	m.h2.high = maxf(26.0 * sin(PI * u), lerpf(float(F["from_high"]), 0.0, minf(1.0, u * 1.6)))
	m.h2.gone = false
	var way: Vector2 = to - (F["from"] as Vector2)
	_turn(m, way if u < 0.75 and way.length() > 0.5 else hero.world - m.world, dt, 12.0)
	m.h2.round_of(m, "glide", m.h2.clock)
	if u >= 1.0:
		m.h2.high = 0.0
		_flits.erase(m.kind)
		Burst.dust(mgr.stands, m.world, 0.9, 8)
	return true


## Where it stands and waits, and for how long (unless it has to go sooner). (`old`: since when, in seconds.)
func _stand(m, p: Vector2, secs: float, old := 0.0) -> void:
	_spots[m.kind] = {"t": secs, "p": p, "still": 0.0, "old": old}


## THE OTHER ONE, while one strikes: it steps back out of the way, walks round, looks on. Never between the two, never where it will strike. And QUIETLY: it goes on its feet, she takes to her
## wings only to get out of what comes or over him; and it leaves its place when it has to, not at every step the hero takes.
func _waits(m, dt: float) -> void:
	if _flies(m, dt):
		return
	if m.h2.gone or m.h2.high > 0.0:
		m.h2.gone = false
		_flit(m, _standoff(m))
		return
	var S: Dictionary = _spots.get(m.kind, {"t": 0.0, "p": m.world, "still": 0.0, "old": 9.0})
	S["t"] = float(S["t"]) - dt
	S["old"] = float(S["old"]) + dt
	# (nor before or behind the other, as we see them: black and white in one heap)
	var bad: bool = not _good_spot(m, S["p"], true) or _mix(m, S["p"]) > 0.16
	if bad and float(S["old"]) > 0.4 or float(S["t"]) <= 0.0 or float(S["old"]) > 0.2 and _in_what_comes(m):
		# (it stands a moment, then goes a few steps on, round him: a few, no more, if it need not)
		var p := _standoff(m, not bad)
		if not bad and m.world.distance_to(p) > 3.2:
			p = S["p"]
		S["p"] = p
		S["t"] = randf_range(1.9, 2.9)
		S["old"] = 0.0
	_spots[m.kind] = S
	var to: Vector2 = S["p"]
	var d: float = m.world.distance_to(to)
	if m == ql and d > 1.6 and (d > 5.6 or _in_haste(to)):
		_flit(m, to)
		return
	if d > 0.3:
		var was: Vector2 = m.world
		# (whoever stands in the way of what goes on is out of it quickly)
		var ill := not _good_spot(m, m.world, true)
		var way := _round_him(m, to, Vector2.INF, 2.2)
		if m == sa and up(ql) and not ql.h2.gone and ql.h2.high < 6.0:
			way = _round_him(m, way, ql.world, 1.7)
		_goes(m, way, ((5.4 if ill else 3.6) if m == sa else 3.3 if ill or d > 2.2 else 2.4) if d > 1.4 else m.h2.pace(), dt, hero.world - m.world if m == sa or d < 1.4 else Vector2.ZERO, 2.6 if m == sa else 9.0)
		S["still"] = float(S["still"]) + dt if m.world.distance_to(was) < 0.3 * dt else 0.0
		if float(S["still"]) > 0.3:
			# (something stands in its way: a step or two to where there is room, and then on)
			S["p"] = _step_aside(m)
			S["t"] = 0.7
			S["still"] = 0.0
	else:
		_turn(m, hero.world - m.world, dt, 2.6 if m == sa else 5.0)
		m.h2.stands(m)


## Whether what comes would strike it where it stands, or she stands where all he does goes. (Behind him as he flies nothing comes any more.)
func _in_what_comes(m) -> bool:
	if _behind_him(m.world):
		return false
	return now.any(func(q): return Room.off(q["shape"], m.world) < 0.9) or m == ql and at in HIS and up(sa) and (Room.off(_his_way(), m.world) < 0.0 or at in ["shot", "shot2"] and ph != "" and Room.off(_lane(), m.world) < 1.2)


func _behind_him(p: Vector2) -> bool:
	return at in ["shot", "shot2"] and ph in ["fly", "crash", "back", "right"] and up(sa) and (p - sa.world).dot(_u) < -2.6


## (the moves he does by himself)
const HIS := ["snap", "smash", "smash3", "shot", "shot2"]

## Where he strikes from: for the shot the place he walks to first.
func _he_at() -> Vector2:
	return _to if at in ["shot", "shot2"] and ph == "go" else sa.world


## From the lobster to the hero and on: a broad strip.
func _his_way() -> Dictionary:
	var u: Vector2 = hero.world - _he_at()
	return box(_he_at(), u.normalized() if u.length() > 0.2 else sa.face, 0.5, 8.0, 1.5)


## Whether she must be off where she is on her wings: what comes would strike her, the hero is upon her, or the lobster lies across her way.
func _in_haste(to: Vector2) -> bool:
	if ql.world.distance_to(hero.world) < 1.8 or _in_what_comes(ql):
		return true
	if not up(sa) or sa.h2.gone:
		return false
	var B := body(sa.world, sa.face)
	var N := Geometry2D.get_closest_points_between_segments(ql.world, to, B[0], B[1])
	return N[0].distance_to(N[1]) < 1.0


## (behind the washing neither waits, nor lands, nor takes its stand if it need not; nor she behind him as he lies there dead)
func _hidden(m, p: Vector2) -> bool:
	if alone and m == ql:
		var d := Iso.to_screen(p.x, p.y) - Iso.to_screen(_lies.x, _lies.y)
		if absf(d.x) < 110.0 and d.y < 0.0 and d.y > -66.0:
			return true
	return yard.hides(p, 90.0 if m == sa else 34.0)


## His body lies long: from the end of his tail to his claws. The ends of it, he being at `p` and looking along `f`.
static func body(p: Vector2, f: Vector2) -> Array:
	return [p - f * 2.9, p + f * 2.5]


## Whether one of them at `p` would stand in the other (the dead one too).
func _in_a_body(m, p: Vector2) -> bool:
	var o = ql if m == sa else sa
	if alone:
		var B := body(_lies, _lay) if m == ql else [_lies, _lies]
		return Geometry2D.get_closest_point_to_segment(p, B[0], B[1]).distance_to(p) < (1.1 if m == ql else 1.6)
	if not up(o) or o.h2.gone or o.h2.high > 6.0:
		return false
	var one := body(o.world, o.face) if m == ql else body(p, (hero.world - p).normalized())
	return Geometry2D.get_closest_point_to_segment(p if m == ql else o.world, one[0], one[1]).distance_to(p if m == ql else o.world) < 1.2


func _step_aside(m) -> Vector2:
	var best: Vector2 = m.world
	var most := -INF
	for i in 8:
		var u := Vector2.from_angle(i * PI / 4.0 + 0.2)
		var run_ := clear_run(m.world, u, 2.0, 0.42)
		var p: Vector2 = m.world + u * run_
		var s := run_ - 0.12 * p.distance_to(mid) + 0.3 * minf(4.0, p.distance_to(hero.world))
		if s > most:
			most = s
			best = p
	return best


## Whether it is out of the way at `p`. (`held`: she has chosen that place already and leaves it only when she must; he, as long as a cart, is always well out of the way.)
func _good_spot(m, p: Vector2, held := false) -> bool:
	held = held and m == ql
	if _hidden(m, p) or _in_a_body(m, p):
		return false
	# (nor he between us and the hero while she comes down on him)
	if m == sa and at in ["dive", "dive3"]:
		var d := Iso.to_screen(p.x, p.y) - Iso.to_screen(hero.world.x, hero.world.y)
		if absf(d.x) < 150.0 and d.y > 0.0 and d.y < 175.0:
			return false
	var lead = _lead() if at != "" else null
	# (from one who keeps off it keeps off too: it is not its turn, and he is to have room to stand and shoot)
	if p.distance_to(hero.world) < ((4.8 if keeps_off() else 2.4) if held else 6.2 if keeps_off() else 5.0 if m == sa else 3.9) or _covers(m, p, hero.world, 10.0 if held else 40.0):
		return false
	if lead != null and lead != m and up(lead) and not lead.h2.gone and (p.distance_to(lead.world) < (3.2 if held else 4.2) or _covers(m, p, lead.world, 50.0 if held else 90.0)):
		return false
	if m == ql and held and _behind_him(p):
		return true
	# (nor she between him and the hero, nor beyond the hero, while it is HIS turn: whatever he does goes there)
	if m == ql and lead == sa and up(sa) and (Room.off(_his_way(), p) < (0.2 if held else 0.7) or p.distance_to(_he_at()) < (3.2 if held else 4.2)):
		return false
	# (nor where he will fly along, nor before the place where he will lie)
	if at in ["shot", "shot2"] and m == ql and ph != "":
		var end: Vector2 = _o + _u * (_far - TAIL)
		var early := ph in ["go", "turn"]
		if Room.off(_lane(), p) < ((1.8 if held else 3.0) if early else 1.1) or p.distance_to(end) < (3.4 if held else 4.4) or mixed(p, end, _u) > (0.2 if held else 0.1) or early and _covers(m, p, end, 90.0 if held else 130.0):
			return false
	return now.all(func(q): return Room.off(q["shape"], p) > 1.3)


## (one alone gets out of nobody's way: a breath, and on)
func _stays(m, dt: float) -> void:
	if _flies(m, dt):
		return
	_turn(m, hero.world - m.world, dt, 7.0)
	m.h2.stands(m)


## HOW MUCH OF HER PICTURE LIES OVER OR UNDER HIS (0: they are seen apart), she at `p`, he at `q` looking along `f`; `open_`: her wings are out.
static func mixed(p: Vector2, q: Vector2, f: Vector2, open_ := false) -> float:
	var at_ := Iso.to_screen(p.x, p.y)
	var w := 96.0 if open_ else 42.0
	var hers := Rect2(at_.x - w, at_.y - 156.0, 2.0 * w, 162.0)
	var B := body(q, f)
	var his := Rect2(Iso.to_screen(B[0].x, B[0].y), Vector2.ZERO).expand(Iso.to_screen(B[1].x, B[1].y)).grow_individual(30.0, 62.0, 30.0, 16.0)
	return hers.intersection(his).get_area() / hers.get_area()


## The same for one of them, standing at `p`, and the other where it is now.
func _mix(m, p: Vector2, open_ := false) -> float:
	var o = ql if m == sa else sa
	if alone:
		return mixed(p, _lies, _lay, open_) if m == ql else 0.0
	if not up(o) or o.h2.gone or o.h2.high > 60.0:
		return 0.0
	return mixed(p, o.world, o.face, open_) if m == ql else mixed(o.world, p, axis(hero.world - p), o.h2.pic[0] in WIDE)


## Her white before the cream of a hanging sheet (0 to 1): there one hardly sees her.
func _pale(m, p: Vector2) -> float:
	return yard.before_a_sheet(p) if m == ql else 0.0


## Whether, standing at `p`, it would stand before `what` as we see it (`wide`: half as broad as that is, dots).
func _covers(m, p: Vector2, what: Vector2, wide: float) -> bool:
	var d := Iso.to_screen(p.x, p.y) - Iso.to_screen(what.x, what.y)
	return absf(d.x) < wide + (100.0 if m == sa else 40.0) and d.y > 0.0 and d.y < (110.0 if m == sa else 160.0)


func _standoff(m, on := false) -> Vector2:
	var o = ql if m == sa else sa
	var best: Vector2 = m.world
	var most := -INF
	var away: Vector2 = (m.world - hero.world).normalized()
	var off: float = m.world.distance_to(hero.world)
	var begun: Vector2 = (((_spots.get(m.kind, {"p": m.world}) as Dictionary)["p"] as Vector2) - m.world).normalized()
	# (while it is his turn she stands about HIM, on the side away from the hero: wherever the hero runs, what he does never goes there)
	var beyond: bool = m == ql and up(sa) and at in HIS and not ph in ["fly", "crash", "back", "right"]
	for i in 24:
		for r in ([4.8, 5.6, 6.4] if beyond else [6.5, 7.2, 8.0] if keeps_off() else [5.3, 6.1, 7.0] if m == sa else [4.6, 5.4, 6.4]):
			var p: Vector2 = (_he_at() if beyond else hero.world) + Vector2.from_angle(TAU * i / 24.0) * float(r)
			if not fits(p, 0.5):
				continue
			var s: float = -0.45 * p.distance_to(m.world) - 0.24 * p.distance_to(mid) - (0.0 if _good_spot(m, p) else 9.0)
			if beyond:
				s -= 0.7 * maxf(0.0, (p - _he_at()).dot((hero.world - _he_at()).normalized()) + 1.0)
				if at in ["shot", "shot2"]:
					# (as he takes aim he steps aside with the hero: well behind him, not to one side)
					s -= 1.2 * maxf(0.0, 4.4 - Geometry2D.get_closest_point_to_segment(p, _he_at() - left(_u) * 3.5, _he_at() + left(_u) * 3.5).distance_to(p))
			# (and not across his lane, before his tail)
			elif at in ["shot", "shot2"] and m == ql and ph != "" and signf((p - _o).cross(_u)) != signf((m.world - _o).cross(_u)):
				s -= 5.0
			# (rather to one side of him as we see it than behind or before him)
			s -= 0.5 * maxf(0.0, (p.x + p.y - hero.world.x - hero.world.y) - 1.6) - 0.22 * absf((p.x - p.y) - (hero.world.x - hero.world.y))
			if on and p.distance_to(m.world) < 1.3:
				s -= 1.6
			# (one who is upon him: straight off from him, and on the way he has begun: not round and round)
			if off < 4.6:
				s += 1.7 * (p - m.world).normalized().dot(away) + 0.9 * (p - m.world).normalized().dot(begun)
			if up(o):
				s += 0.35 * minf(6.0, p.distance_to(o.world)) - 5.0 * _mix(m, p) - 1.0 * _pale(m, p)
			if s > most:
				most = s
				best = p
	return best


## IN THE AIR each throws its own outline on the floor (shadows.gd shadowless: no round one), the larger and the darker the lower.
func _air_shades() -> void:
	if room == null:
		return
	if up(ql) and not ql.h2.gone and ql.h2.high > 3.0 and at != "drop" and not ph in ["fall"]:
		var low := 1.0 - clampf(ql.h2.high / SKY, 0.0, 1.0)
		room.shade("sky", crane_shade(ql.world, ql.face, SHADE_S * (0.86 + 0.14 * low), 0.94 + 0.06 * sin(clock * 9.0)), 0.26)


## A SOFT OVAL UNDER EACH, as long and as broad as its body (the game's round one, shadows.gd, is as small as a man's): paler the higher it is; and under the dead.
## [half as long, half as broad: tiles; how far before its middle], alive and dead.
const OVAL := {"scraper": [2.0, 0.85, 0.0], "quill": [0.85, 0.6, 0.1], "scraper dead": [2.1, 0.95, 0.0], "quill dead": [1.7, 0.8, 0.1]}
var _ovals := {}

func _step_ovals() -> void:
	if dents == null:
		return
	for k in _ovals:
		_ovals[k].visible = false
	for m in [sa, ql]:
		if m == null or not is_instance_valid(m) or m.h2 == null:
			continue
		var z: float = m.h2.high
		if m.h2.gone or m.h2.no_round or z >= 130.0 or not m.visible:
			continue
		var L: Array = OVAL[m.kind + (" dead" if m.dead else "")]
		var small := 1.0 - 0.35 * clampf(z / 130.0, 0.0, 1.0)
		var pale: float = (1.0 - clampf(z / 130.0, 0.0, 1.0)) * m.modulate.a
		# (the lobster on his flank: it lies on the belly's side of him, darker, for all of him is down; and one more under the claws that have flopped down there)
		var k: float = _on_his_flank() if m == sa else 0.0
		var out := _belly_way() if k > 0.0 else Vector2.ZERO
		_oval(m.kind, m.world + m.face * (float(L[2]) - 0.35 * k) + out * 0.38 * k, m.face * float(L[0]) * small, left(m.face) * float(L[1]) * small, lerpf(0.46, 0.68, k) * pale)
		if k > 0.0:
			_oval("claws", m.world + m.face * 2.15 + out * 1.15, m.face * 1.25, left(m.face) * 1.0, 0.5 * k * pale)


func _oval(id: String, c: Vector2, along: Vector2, across: Vector2, a: float) -> void:
	if not _ovals.has(id):
		var n := Sprite2D.new()
		n.texture = preload("res://scripts/heroes/mage_look.gd").blot()
		dents.add_child(n)
		dents.move_child(n, 0)
		_ovals[id] = n
	var s: Sprite2D = _ovals[id]
	s.visible = true
	s.transform = Transform2D(Iso.to_screen(along.x, along.y) / 32.0, Iso.to_screen(across.x, across.y) / 32.0, Iso.to_screen(c.x, c.y))
	s.modulate = Color(1, 1, 1, a)


## How far over on his side the lobster is, by the picture he is in: 0 on his feet, 1 flat on his flank.
func _on_his_flank() -> float:
	var p: Array = sa.h2.pic
	if p.is_empty():
		return 0.0
	var t: float = float(p[1]) / maxf(1.0, sa.art.fps(p[0]))
	match str(p[0]):
		"back":
			return 1.0
		"crash":
			return smoothstep(0.26, 0.46, t)
		"right":
			return 1.0 - smoothstep(0.1, 0.36, t)
		"die":
			return smoothstep(0.8, 1.05, t)
	return 0.0


## Where his belly looks as he lies: of his two sides the one toward us (src/art/pair_moves.ts fallOf: so he is painted).
func _belly_way() -> Vector2:
	var l := left(Vector2.from_angle(snappedf(sa.face.angle(), PI / 4.0)))
	return left(sa.face) if l.dot(Vector2(1, 1)) > -0.01 else -left(sa.face)


const SHADE_S := 0.96

# --- WHERE IT WILL STRIKE, AND THAT IT DOES ----------------------------------------------------------------------------------------------------------------------------

static func box(o: Vector2, u: Vector2, from: float, to: float, half: float, half1 := -1.0) -> Dictionary:
	return {"kind": Room.BOX, "at": o, "way": u, "size": [from, to, half, half if half1 < 0.0 else half1], "from": o + u * from, "run": [0.0, to - from]}


static func disc(o: Vector2, r: float) -> Dictionary:
	return {"kind": Room.DISC, "at": o, "size": [r], "from": o, "run": [0.0, r]}


## The stones there tremble: `k` how far on the warning is (whole at six tenths of it), `secs` till it strikes. `hard`: how much. `seen`: it has come to where the hero is (for the hand that measures).
func _sign(id: String, shape: Dictionary, k: float, secs: float, hard := 1.0, seen := true) -> void:
	now.append({"id": id, "shape": shape, "k": k, "in": secs})
	if seen:
		_tells(id, secs)
	if room == null:
		return
	var g := clampf(k / 0.6, 0.0, 1.0)
	room.stones(id, shape, 0.25 + 0.75 * g, {"sink": 1.0, "hop": (3.0 + 8.0 * k) * hard, "tilt": (2.5 + 2.5 * k) * hard, "open": (0.006 + 0.012 * k) * hard, "beat": 17.0, "wave": 0.0, "warm": 0.0, "splits": 0.0, "dust": (20.0 + 50.0 * k) * hard})


## The paving pressed down there, so many dots deep; it lies quiet after a second, and closes after `stays` (dents.gd).
func _dent(plan: String, shape: Dictionary, deep: float, stays: float) -> void:
	if dents != null and is_instance_valid(dents):
		dents.dent(plan, shape, deep, stays)


func inside(shape: Dictionary, p: Vector2) -> bool:
	return Room.off(shape, p) <= 0.0


## A blow over `shape`: whether it had him. Never more than MOST of all his life.
func _strikes(m, id: String, shape: Dictionary, harm: String, knock := 0.8, from := Vector2.INF) -> bool:
	if not up(m) or not inside(shape, hero.world) or not _him.is_empty() and _him["what"] != "dropped" or not A1.finds(hero):
		return false
	dealt.append(id)
	_struck_by({"stab": "stabs", "STAB": "stabs"}.get(id, id))
	if at in ["shot2", "smash3", "dive3"]:
		_struck_by(at)
	m.harm_hero(hero, minf(m._roll() * float(HARM[harm]), hero.max_life * MOST))
	A1.knock(hero, from if from != Vector2.INF else m.world, knock)
	hero.kick(5.0)
	return true


## Thrown out of where it came down, `far` tiles from the middle of it: the way he stands from it; in the middle of it, where there is most room, rather to the side or toward us.
func _thrown_out(from: Vector2, far: float) -> void:
	var way: Vector2 = hero.world - from
	if way.length() < 0.5:
		var best := -INF
		for i in 8:
			var u := Vector2.from_angle(i * PI / 4.0 + 0.2)
			var s := clear_run(hero.world, u, 3.4) + 0.6 * (u.x + u.y) + 0.5 * absf(u.x - u.y)
			if s > best:
				best = s
				way = u
	hero.knock(way.normalized(), maxf(0.6, far - (hero.world as Vector2).distance_to(from)))


## The two waves of broken stones: they run out from where his claws came down.
func _step_waves(dt: float) -> void:
	for w in _waves:
		var was: float = w["gone"]
		w["gone"] = minf(float(w["far"]), was + float(WAVE["pace"]) * dt)
		var g: float = w["gone"]
		# (as wide at each place as its sign was there)
		var wide_at := func(x: float) -> float: return lerpf(float(WAVE["half"]), float(WAVE["wide"]), clampf(x / float(w["far"]), 0.0, 1.0))
		var half: float = wide_at.call(g)
		var front := box(w["o"], w["u"], maxf(0.0, was - 0.5), minf(float(w["far"]), g + 0.25), wide_at.call(was - 0.5), wide_at.call(g + 0.25))
		if room != null:
			room.stones(w["id"], box(w["o"], w["u"], maxf(0.0, g - 1.5), g, wide_at.call(g - 1.5), half), 1.0, {"sink": -6.0, "hop": 9.0, "tilt": 5.0, "open": 0.016, "beat": 0.0, "wave": 0.0, "splits": 0.0, "warm": 0.0, "dust": 40.0})
		var tip: Vector2 = (w["o"] as Vector2) + (w["u"] as Vector2) * g
		if int(g / 0.8) != int(was / 0.8):
			Burst.dust(mgr.stands, tip, 1.0, 6, w["u"], 1.2)
			if int(g / 0.8) % 2 == 1:
				Burst.slabs(mgr.stands, tip, 1, 1.4, 0.75, w["u"])
		if yard != null:
			yard.through((w["o"] as Vector2) + (w["u"] as Vector2) * was, tip, w["u"], half)
		if not w["hit"] and _strikes(sa, "waves", front, "waves", 0.7, (w["o"] as Vector2)):
			w["hit"] = true
			for v in _waves:
				v["hit"] = true
	_waves = _waves.filter(func(w): return float(w["gone"]) < float(w["far"]) - 0.01)


## It lines up with him on one of its eight ways: `want` tiles before it he is to be; so fast sideways, so fast on.
func _line_up(m, u: Vector2, want: float, dt: float, side: float, on: float, secs := 0.3) -> void:
	var h := ahead(secs) - (m.world as Vector2)
	var was: Vector2 = m.world
	_slide(m, left(u) * clampf(h.dot(left(u)), -side * dt, side * dt) + u * clampf(h.dot(u) - want, -on * dt, on * dt))
	m.h2.trod += m.world.distance_to(was)


## For the smash: one near him has the claws before him; one far off has one of the two waves run at him, not both past him.
func _line_up_smash(m, dt: float, side: float, on: float, secs: float) -> void:
	var to := ahead(secs) - (m.world as Vector2)
	if hero.world.distance_to(m.world) < 5.5:
		_line_up(m, _u, 3.2, dt, side, on, secs)
		return
	var x := maxf(3.6, to.dot(_u))
	var y := to.dot(left(_u))
	var out := (0.55 + (x - float(WAVE["from"]) + 0.4) * tan(float(WAVE["turn"]))) * (1.0 if y >= 0.0 else -1.0)
	var was: Vector2 = m.world
	_slide(m, left(_u) * clampf(y - out, -side * dt, side * dt) + _u * clampf(x - 6.5, -on * dt, on * dt))
	m.h2.trod += m.world.distance_to(was)


# ================================================================ HIS ================================================================

# --- 1. THE SNAP ---

func _s_snap(dt: float) -> void:
	var m = sa
	match ph:
		"":
			_ph("go")
		"go":
			# (he comes on, till he has him at the end of his lunge)
			var to: Vector2 = hero.world - m.world
			var d := to.length()
			# (one who runs from him: only from where it still reaches him)
			if d < minf(6.3, 8.6 - 0.8 * _him_goes.dot(to / maxf(d, 0.01))) and d > 3.4 and m.sees_hero(hero) and pt > 0.12:
				_u = axis(to)
				_ph("do")
			elif pt > 1.5:
				_cannot()
			else:
				_goes(m, hero.world - to.normalized() * (5.2 if d > 3.4 else 4.6), 5.0, dt, to)
		"do":
			var S := SNAP
			m.h2.at_(m, "snap", pt)
			_turn(m, _u, dt, 16.0)
			if pt < float(S["lock"]):
				_line_up(m, _u, 5.1, dt, 3.6, 2.6, float(S["hit"]) - pt)
				_o = m.world
			var shape := box(_o, _u, 1.5, 7.55, 0.85, 1.0)
			if pt < float(S["hit"]):
				_sign("snap", shape, pt / float(S["hit"]), float(S["hit"]) - pt, 0.8)
				if pt - dt < 0.02:
					_sound("claw_opens")
			var run := clampf((pt - float(S["go"])) / (float(S["hit"]) - float(S["go"])), 0.0, 1.0)
			if pt >= float(S["go"]) and _gone_by < float(S["lunge"]) and run > 0.0:
				var on := run * float(S["lunge"]) - _gone_by
				_gone_by += on
				_slide(m, _u * on)
			if pt < float(S["go"]):
				_gone_by = 0.0
			if pt >= float(S["hit"]) and _n == 0:
				_n = 1
				var tip: Vector2 = m.world + _u * 4.6 + left(_u) * 0.2
				_sound("snap")
				# (chips off the paving under it, a spark or two)
				Burst.sparks(mgr.stands, tip, 22.0, 2)
				Burst.stones(mgr.stands, tip, 5, 1.3, 150.0, 0.55)
				Burst.dust(mgr.stands, m.world + _u * 2.2, 1.3, 8, _u, 0.9)
				hero.kick(4.0)
				if _strikes(m, "snap", shape, "snap", 1.0):
					_hold(0.05)
			if pt >= float(S["long"]):
				_over(0.25)


# --- 2. THE SMASH ---

func _v_waves(o: Vector2, u: Vector2) -> Array:
	var out: Array = []
	for s in [1.0, -1.0]:
		var w := u.rotated(float(WAVE["turn"]) * float(s))
		var a := o + u * (float(WAVE["from"]) - 0.4) + left(u) * (-0.55 * float(s))
		out.append([a, w, clear_run(a, w, float(WAVE["far"]), 0.1)])
	return out


## (`_o`: where he stood as he had chosen the place; sign and blow are both reckoned from there)
func _smash_signs(u: Vector2, k: float, secs: float) -> void:
	_sign("smash", box(_o, u, 0.5, 4.9, SMASH["half"]), k, secs)
	# (the trembling runs out in two arms from where his claws will come down, whole at seven tenths of the warning)
	var W := _v_waves(_o, u)
	# (as long before they come as one needs who sees it: about two thirds of a second, wherever he stands)
	var run := _sm((k - float(WAVE["late"])) / 0.5)
	if run > 0.08:
		for i in 2:
			var arm := box(W[i][0], W[i][1], 0.0, float(W[i][2]) * run, WAVE["half"], lerpf(WAVE["half"], WAVE["wide"], run))
			_sign("wave%d" % i, arm, k, secs + 0.12, 0.75, run >= 1.0 or Room.off(arm, hero.world) < 0.5)
	# (and the shadow of what is over him falls there)
	if room != null and k > 0.2:
		var a: Vector2 = _o + u * 3.3
		var g := _sm((k - 0.2) / 0.5)
		room.shade("smash_shade", [_claw_shade(a - left(u) * 0.62, u, 1.0 * g), _claw_shade(a + left(u) * 0.66, u, 0.72 * g)], 0.75 * g)


static func _claw_shade(c: Vector2, u: Vector2, r: float) -> PackedVector2Array:
	var P := PackedVector2Array()
	var l := left(u)
	for q in [[-0.9, 0.35], [-0.4, 0.62], [0.3, 0.66], [0.95, 0.42], [1.35, 0.1], [0.75, 0.0], [1.3, -0.12], [0.9, -0.46], [0.3, -0.62], [-0.4, -0.55], [-0.9, -0.3]]:
		P.append(c + u * float(q[0]) * r + l * float(q[1]) * r)
	return P


func _smash_lands(m, u: Vector2, big: bool) -> void:
	_sound("smash")
	hero.kick(9.0)
	_hold(0.06)
	var c: Vector2 = _o + u * 3.3
	_dent("claws", box(_o, u, 1.9, 4.9, 1.45), 6.5, 1.9 if big else 1.2)
	Burst.slabs(mgr.stands, c, 5, 3.4, 1.05, Vector2.ZERO, 1.3)
	Burst.dust(mgr.stands, c, 2.6, 16)
	yard.jumps(c, 1.7)
	_uses("smash")
	_uses("waves")
	for w in _v_waves(_o, u):
		_waves.append({"o": w[0], "u": w[1], "far": w[2], "gone": 0.0, "hit": false, "id": "run%d_%d" % [_waves.size(), int(clock * 10.0)]})
	if _strikes(m, "smash", box(_o, u, 0.5, 4.9, SMASH["half"]), "smash", 1.4):
		for w in _waves:
			w["hit"] = true


func _s_smash(dt: float) -> void:
	var m = sa
	match ph:
		"":
			_ph("go")
		"go":
			var to: Vector2 = hero.world - m.world
			var d := to.length()
			# (one who keeps off: from where he is, the waves reach him)
			if (d < 4.6 and d > 2.0 or keeps_off() and d < 8.5) and m.sees_hero(hero) or pt > 1.1:
				_u = axis(to)
				_ph("do")
			else:
				_goes(m, hero.world - to.normalized() * (3.2 if d > 2.0 else 3.4), 4.8, dt, to)
		"do":
			var S := SMASH
			m.h2.at_(m, "smash", pt)
			_turn(m, _u, dt, 16.0)
			if pt < float(S["lock"]):
				_line_up_smash(m, dt, 2.6, 2.0, float(S["hit"]) - pt)
				_o = m.world
			if pt < float(S["hit"]):
				if pt - dt < 0.02:
					_sound("rears")
				if pt > float(S["shows"]):
					_smash_signs(_u, (pt - float(S["shows"])) / (float(S["hit"]) - float(S["shows"])), float(S["hit"]) - pt)
			elif _n == 0:
				_n = 1
				_smash_lands(m, _u, true)
				_ph_keep("stuckin")
		"stuckin":
			m.h2.at_(m, "smash", pt)
			for q in [1.42, 1.74]:
				if A1.crossed(pt - dt, pt, float(q)):
					_sound("tugs")
					Burst.dust(mgr.stands, m.world + _u * 3.0, 0.8, 7)
			if A1.crossed(pt - dt, pt, float(SMASH["out"])):
				Burst.stones(mgr.stands, m.world + _u * 3.0, 4, 1.4, 150.0, 0.7)
				_ph_keep("out")
		"out":
			m.h2.at_(m, "smash", pt)
			if pt >= float(SMASH["long"]):
				_over(0.25)


## (another phase of the same clip: its clock goes on)
func _ph_keep(next: String) -> void:
	var was := pt
	_ph(next)
	pt = was


## Alone and wild: three times running; after the last he is stuck.
func _s_smash3(dt: float) -> void:
	var m = sa
	var H: Array = SMASH3["hits"]
	match ph:
		"":
			_ph("go")
		"go":
			var to: Vector2 = hero.world - m.world
			var d := to.length()
			if d < 4.6 and d > 2.0 or keeps_off() and d < 8.5 or pt > 1.2:
				_u = axis(to)
				_ph("do")
			else:
				_goes(m, hero.world - to.normalized() * 3.2, 5.2, dt, to)
		"do":
			m.h2.at_(m, "smash3", pt)
			var hit: float = H[_n]
			var from: float = 0.0 if _n == 0 else float(H[_n - 1])
			if pt > from + 0.12 and pt < hit - 0.3:
				# (between two of them he turns to him, and comes on)
				if pt - dt <= from + 0.13:
					_u = axis(hero.world - m.world)
				_line_up_smash(m, dt, 3.4, 3.6, hit - pt)
			if pt < hit - 0.3:
				_o = m.world
			_turn(m, _u, dt, 14.0)
			if pt < hit:
				_smash_signs(_u, (pt - from) / (hit - from), hit - pt)
			else:
				_n += 1
				_smash_lands(m, _u, _n == 3)
				if _n == 3:
					_ph_keep("stuckin3")
		"stuckin3":
			m.h2.at_(m, "smash3", pt)
			if pt >= float(SMASH3["out"]):
				_ph_keep("out3")
		"out3":
			m.h2.at_(m, "smash3", pt)
			if pt >= float(SMASH3["long"]):
				_over(0.3)


# --- 3. THE SHOT ---

## From where, and which way he shoots: through the hero, right across the yard, best through the washing.
func _shot_way(m) -> bool:
	var best := -INF
	var h := ahead(0.6)
	for i in 8:
		var b := Vector2.from_angle(i * PI / 4.0)
		for off in [4.8, 5.8, 4.2]:
			var p: Vector2 = h - b * float(off)
			# (one far off: he shoots from where he stands, if he only has to step aside)
			if keeps_off():
				p = m.world + left(b) * (h - m.world).dot(left(b))
				if (h - p).dot(b) < 3.6:
					continue
			if not fits(p, 0.5):
				continue
			var far := _to_the_edge(p, b)
			if far < float(off) + 2.4 or far < 6.5:
				continue
			var s: float = 0.16 * far + 0.9 * yard.hangs_across(p, b, far, float(SHOT["half"])) - 0.42 * p.distance_to(m.world) - (0.5 if b.x + b.y > 0.5 else 0.0)
			if up(ql) and not ql.h2.gone and Room.off(box(p, b, 0.0, far, 1.2), ql.world) < 0.4:
				s -= 0.5
			# (nor does he take aim from behind the washing: one is to see it)
			if _hidden(m, p):
				s -= 2.5
			if s > best:
				best = s
				_u = b
				_to = p
			if keeps_off():
				break
	# (his lane, as far as it is known yet: she gets out of it now, not as he is about to fly)
	if best > -INF:
		_o = _to
		_far = _to_the_edge(_o, _u)
	return best > -INF


## Right across the yard: to its far edge, or to what stands there.
func _to_the_edge(o: Vector2, u: Vector2) -> float:
	var d := 1.0
	var edge := maxf(7.6, hero.world.distance_to(mid) + 2.6)
	while d < 15.0 and ((o + u * d).distance_to(mid) < edge or (o + u * d - mid).dot(u) < 0.0):
		d += 0.2
	d = clear_run(o, u, d, 0.2)
	# (where he comes to rest he can stand)
	for i in 12:
		var e := o + u * (d - TAIL)
		if d < TAIL + 1.0 or mgr.clear(e.x, e.y, 0.42):
			break
		d -= 0.2
	return d


func _lane() -> Dictionary:
	return box(_o, _u, 0.6, _far, SHOT["half"])


func _s_shot(dt: float) -> void:
	_shoots(dt, 1)


func _s_shot2(dt: float) -> void:
	_shoots(dt, 2)


func _shoots(dt: float, times: int) -> void:
	var m = sa
	var S := SHOT
	match ph:
		"":
			if not _shot_way(m):
				_cannot()
				return
			_ph("go")
		"go":
			if _goes(m, _to, 5.4, dt, hero.world - m.world) or pt > 1.3:
				_u = axis(hero.world - m.world) if pt > 1.3 else _u
				_ph("turn")
				_sound("scrapes")
		"turn":
			# (HIS TAIL TO THE HERO)
			_turn(m, -_u, dt, PI / float(S["turn"]))
			_line_up(m, -_u, -4.8 if not keeps_off() else (hero.world - m.world).dot(-_u), dt, 3.0, 1.5)
			m.h2.treads(m, 2.4 * dt)
			if pt >= float(S["turn"]):
				m.face = -_u
				_n += 1
				_ph("coil")
				_sound("coils")
		"coil":
			var quick: float = 1.0 if _n == 1 else float(S["coil"]) / (float(S["coil"]) - float(S["again"]))
			var c := pt * quick
			m.h2.at_(m, "coil", c)
			_turn(m, -_u, dt, 16.0)
			# (from then on his lane is what it is, wherever the hero goes)
			if c < float(S["lock"]) or c - dt * quick < 0.02:
				_line_up(m, -_u, (hero.world - m.world).dot(-_u), dt, 3.2, 0.0, 0.25)
				_o = m.world
				_far = _to_the_edge(_o, _u)
			# (one far off has the length of the yard to see it coming: his stones tremble a little later)
			var shows: float = float(S["shows_far"]) if hero.world.distance_to(m.world) > 5.6 and times == 1 else float(S["shows"])
			var k := clampf((c - shows) / (float(S["coil"]) - shows), 0.0, 1.0)
			if k > 0.0:
				_sign("shot", _lane(), k, (float(S["coil"]) - c) / quick, 0.9)
			yard.trembles(_o, _u, _far, S["half"], k)
			if c >= float(S["coil"]):
				_gone_by = 0.0
				_ph("fly")
				_uses("shot")
				_sound("shot")
				Burst.slabs(mgr.stands, m.world - _u * 0.6, 3, 2.2, 0.8, -_u)
				Burst.dust(mgr.stands, m.world, 2.2, 14, -_u, 0.7)
				hero.kick(4.0)
		"fly":
			m.h2.round_of(m, "fly", pt)
			var on := minf(float(S["pace"]) * dt, maxf(0.0, _far - TAIL - _gone_by))
			var was: Vector2 = m.world
			m.world += _u * on
			_gone_by += on
			var broke: String = yard.through(was + _u * (TAIL - 0.4), m.world + _u * TAIL, _u, S["half"])
			if broke != "":
				_sound(broke)
			if room != null:
				room.stones("rut", box(m.world, _u, -1.6, 0.4, 0.75), 1.0, {"sink": 1.5, "hop": 5.0, "tilt": 4.0, "open": 0.016, "beat": 0.0, "wave": 0.0, "splits": 0.0, "warm": 0.0, "dust": 0.0})
			Burst.dust(mgr.stands, m.world - _u * 0.4, 1.1, 4, -_u, 1.1)
			if not _hit_him and _strikes(m, "shot", box(_o, _u, maxf(0.6, _gone_by - on - 1.4), minf(_far, _gone_by + TAIL + 0.3), S["half"]), "shot", 1.5, m.world - _u * 0.4 + left(_u) * signf(0.01 - (hero.world - m.world).dot(left(_u))) * 0.8):
				_hit_him = true
				_hold(0.07)
			now.append({"id": "shot", "shape": _lane(), "k": 1.0, "in": 0.0})
			if _gone_by >= _far - TAIL - 0.01:
				_ph("crash")
				_sound("crash")
				hero.kick(10.0)
				_hold(0.08)
				var c: Vector2 = m.world + _u * (TAIL - 0.3)
				_shots += 1
				_washing_goes(c, _u)
				Burst.slabs(mgr.stands, c, 5, 3.2, 1.0, -_u, 1.0)
				Burst.dust(mgr.stands, c, 2.2, 14)
				_dent("body", disc(c, 1.25), 5.5, 1.8)
		"crash":
			m.h2.at_(m, "crash", pt)
			if _n < times and pt > 0.2:
				# (wild: he does not even fall over; round, and back again)
				m.world -= _u * 0.4
				_u = -_u
				_ph("turn")
				return
			if A1.crossed(pt - dt, pt, 0.46):
				_sound("on_back")
				Burst.dust(mgr.stands, m.world, 1.8, 14)
				hero.kick(4.0)
			if pt >= float(S["crash"]):
				_raged = true
				told.append("%.1f on his side" % clock)
				_ph("back")
		"back":
			m.h2.round_of(m, "back", pt)
			if pt >= float(S["back"]):
				_ph("right")
		"right":
			m.h2.at_(m, "right", pt)
			if pt >= float(S["right"]):
				_over(0.25)


# ================================================================ HERS ================================================================

# --- 4. THREE STABS ---

func _s_stabs(dt: float) -> void:
	var m = ql
	var S := STABS
	match ph:
		"":
			_ph("go")
		"go":
			var to: Vector2 = hero.world - m.world
			var d := to.length()
			if _flies(m, dt):
				return
			var well := _awkward(m, m.world) < 1.0 and _apart(m.world) or _n > 0
			if d < 5.2 and d > (3.0 if _n == 0 else 2.6) and m.sees_hero(hero) and pt > 0.1 and well:
				_u = axis(to)
				_n = 0
				_ph("do")
			elif (d > 5.8 or d < 2.8 or not well) and _n < 2:
				# (she is there in a few wingbeats; upon her, he sees her hop back from him)
				var p := _beside(m, 4.4)
				if p == Vector2.INF:
					_cannot()
				else:
					# (once, or once more if he is after her: then she strikes from there)
					_n += 1
					_flit(m, p, 11.5)
			elif pt > 2.6:
				_cannot()
			else:
				_goes(m, hero.world - to.normalized() * 4.4, 3.4, dt, to)
		"do":
			# (the first is drawn back slowly, and struck as fast as the others)
			if pt < float(S["go"][0]):
				pt -= dt * (1.0 - float(S["first"]))
			m.h2.at_(m, "stabs", pt)
			var i := _n
			if i < 3:
				var go: float = S["go"][i]
				var hit: float = S["hit"][i]
				var from: float = S["from"][i]
				var secs: float = (maxf(0.0, go - pt) / float(S["first"]) + hit - maxf(go, pt)) if i == 0 else hit - pt
				if pt < go:
					# (all three along ONE line: who steps out of it is out of all three, who backs away has her after him)
					_line_up(m, _u, STAB_AT + 1.3, dt, 3.2 if i == 0 else 1.5, 2.4, secs)
					# (a long step into it: as far as he is)
					_far = clampf((ahead(secs) - m.world).dot(_u) - STAB_AT, 0.5, 1.9)
					_o = m.world
				_turn(m, _u, dt, 15.0)
				var big := i == 2
				var shape := box(_o, _u, _far + 1.7, _far + STAB_AT + (1.05 if big else 0.8), 0.7 if not big else 0.85, 0.95 if not big else 1.3)
				if pt < hit:
					_sign("STAB" if big else "stab", shape, (pt - from) / (hit - from), secs, 0.9 if big else 0.6)
					if pt >= go:
						m.world = _o + _u * _far * clampf((pt - go) / (hit - go), 0.0, 1.0)
				else:
					m.world = _o + _u * _far
					_n += 1
					var p: Vector2 = m.world + _u * STAB_AT
					_sound("tapbig" if big else "tap")
					if big:
						Burst.slabs(mgr.stands, p, 4, 1.7, 0.85)
					else:
						Burst.stones(mgr.stands, p, 3, 1.1, 130.0, 0.6)
					Burst.dust(mgr.stands, p, 1.4 if big else 0.8, 10 if big else 6)
					hero.kick(5.0 if big else 2.0)
					_dent("beak" if big else "tap", disc(p, 0.8 if big else 0.55), 5.0 if big else 3.0, 2.2 if big else 0.8)
					_strikes(m, "STAB" if big else "stab", shape, "STAB" if big else "stab", 0.9 if big else 0.35)
					if big:
						told.append("%.1f her beak is stuck" % clock)
			elif pt >= float(S["long"]):
				_ph("stuck")
		"stuck":
			m.h2.round_of(m, "stuck", pt)
			# (heard once a heave, as they pull: HEAVE)
			if int(pt / HEAVE) != int((pt - dt) / HEAVE):
				_sound("wings")
			if int(pt / 0.45) != int((pt - dt) / 0.45):
				Burst.dust(mgr.stands, m.world + _u * STAB_AT, 0.7, 5)
				if randf() < 0.6:
					Burst.feathers(mgr.stands, m.world, 70.0, 2)
			if pt >= float(S["stuck"]):
				_ph("pop")
				_sound("pop")
				Burst.stones(mgr.stands, m.world + _u * STAB_AT, 4, 1.3, 170.0, 0.7)
		"pop":
			m.h2.at_(m, "pop", pt)
			if pt < 0.2:
				_slide(m, -_u * 2.2 * dt)
			if pt >= float(S["pop"]):
				_over(0.25)


## A place `r` from him, clear, from which she has him along one of her eight ways: on her own side of him and on the yard's side rather than across it; not before him as we see it, not behind
## washing, not in the lobster. INF: none.
func _beside(m, r: float) -> Vector2:
	var best := Vector2.INF
	var least := INF
	var h := ahead(0.35)
	for i in 8:
		var u := Vector2.from_angle(i * PI / 4.0)
		var p: Vector2 = h + u * r
		if not fits(p, 0.45) or not mgr.sees(p, hero.world) or not _apart(p):
			continue
		var s: float = 0.4 * absf(u.angle_to(m.world - hero.world)) + 0.2 * p.distance_to(mid)
		s += _awkward(m, p) + 2.0 * _mix(m, p)
		# (and not under his claws)
		if up(sa) and m == ql:
			s += 0.5 * maxf(0.0, 5.2 - p.distance_to(sa.world))
		if s < least:
			least = s
			best = p
	return best


## Whether she, standing at `p`, is seen apart from him, and not under his claws.
func _apart(p: Vector2) -> bool:
	return not up(sa) or sa.h2.gone or _mix(ql, p) < 0.22 and p.distance_to(sa.world) > 3.6


## How ill it stands there for one who looks on: before the hero, behind something, in the other's body.
func _awkward(m, p: Vector2) -> float:
	return (1.6 if _covers(m, p, hero.world, 40.0) else 0.0) + (2.5 if _hidden(m, p) else 0.0) + (4.0 if _in_a_body(m, p) else 0.0) + 3.0 * _mix(m, p) + 0.8 * _pale(m, p)


# --- 5. THE DIVE ---

## HER SHADOW from above: wings spread, neck and beak before her, legs behind (tiles; `s` how large, `flap` how far her wings are out).
static func crane_shade(p: Vector2, u: Vector2, s: float, flap := 1.0) -> Array:
	var l := left(u)
	var at_ := func(q: Array) -> PackedVector2Array:
		var P := PackedVector2Array()
		for v in q:
			P.append(p + (u * float(v[0]) + l * float(v[1])) * s)
		return P
	var W := flap
	var wing := func(e: float) -> Array:
		return [[0.42, 0.18 * e], [0.62, 0.9 * W * e], [0.5, 1.5 * W * e], [0.18, 2.3 * W * e], [-0.22, 2.95 * W * e], [-0.26, 2.6 * W * e], [-0.52, 2.62 * W * e], [-0.46, 2.25 * W * e], [-0.72, 2.18 * W * e], [-0.6, 1.8 * W * e], [-0.8, 1.6 * W * e], [-0.62, 1.2 * W * e], [-0.72, 0.7 * W * e], [-0.5, 0.18 * e]]
	return [at_.call([[0.75, 0.14], [0.3, 0.34], [-0.5, 0.3], [-1.15, 0.24], [-1.15, -0.24], [-0.5, -0.3], [0.3, -0.34], [0.75, -0.14]]), at_.call(wing.call(1.0)), at_.call(wing.call(-1.0)),
		at_.call([[0.6, 0.12], [1.7, 0.09], [1.95, 0.15], [2.15, 0.1], [3.1, 0.0], [2.15, -0.1], [1.95, -0.15], [1.7, -0.09], [0.6, -0.12]]), at_.call([[-1.0, 0.16], [-2.3, 0.13], [-2.3, 0.04], [-1.0, 0.03]]), at_.call([[-1.0, -0.03], [-2.3, -0.04], [-2.3, -0.13], [-1.0, -0.16]])]


## HIS from above: head, back, the tail in joints with its fan of five, the two claws open (the crusher on his right), legs and feelers.
const FROM_ABOVE := {
	"half": [[1.75, 0.0], [1.3, 0.16], [1.15, 0.36], [0.6, 0.66], [-0.2, 0.74], [-0.95, 0.66], [-1.02, 0.8], [-1.36, 0.6], [-1.42, 0.72], [-1.76, 0.52], [-1.82, 0.63], [-2.14, 0.45], [-2.2, 0.55], [-2.5, 0.38], [-2.62, 0.55],
		[-2.85, 1.12], [-3.3, 1.32], [-3.52, 1.0], [-3.3, 0.72], [-3.72, 0.86], [-4.02, 0.52], [-3.6, 0.3], [-4.05, 0.3], [-4.2, 0.0]],
	"crusher": [[0.75, -0.45], [1.1, -1.05], [1.55, -1.5], [2.0, -1.98], [2.7, -2.2], [3.4, -2.1], [4.05, -1.62], [4.2, -1.3], [3.5, -1.5], [3.02, -1.42], [3.35, -1.12], [3.95, -0.92], [3.6, -0.66], [2.95, -0.62], [2.35, -0.78],
		[1.95, -1.02], [1.6, -0.85], [1.25, -0.42]],
	"cutter": [[0.75, 0.45], [1.05, 1.05], [1.5, 1.55], [2.05, 1.95], [2.8, 2.1], [3.7, 1.95], [4.65, 1.4], [3.9, 1.55], [3.15, 1.5], [3.6, 1.2], [4.35, 0.92], [3.7, 0.82], [2.95, 0.9], [2.3, 0.95], [1.9, 1.05], [1.55, 0.8], [1.25, 0.42]],
	"feeler": [[1.45, 0.12], [2.3, 0.36], [3.4, 0.46], [4.7, 0.34], [3.4, 0.36], [2.3, 0.25], [1.5, 0.03]],
}

static func lobster_shade(p: Vector2, u: Vector2, s: float) -> Array:
	var l := left(u)
	var at_ := func(q: Array, e := 1.0) -> PackedVector2Array:
		var P := PackedVector2Array()
		for v in q:
			P.append(p + (u * float(v[0]) + l * float(v[1]) * e) * s)
		return P
	var other: Array = FROM_ABOVE["half"].slice(1, -1).map(func(v): return [v[0], -float(v[1])])
	other.reverse()
	var out: Array = [at_.call(FROM_ABOVE["half"] + other), at_.call(FROM_ABOVE["crusher"]), at_.call(FROM_ABOVE["cutter"]), at_.call(FROM_ABOVE["feeler"]), at_.call(FROM_ABOVE["feeler"], -1.0)]
	for i in 4:
		var x := 0.45 - 0.42 * i
		var sp := 0.55 - 0.42 * i
		for e in [1.0, -1.0]:
			out.append(at_.call([[x + 0.1, 0.5], [x + sp * 0.55 + 0.1, 1.12], [x + sp * 0.95, 1.72], [x + sp * 0.55 - 0.07, 1.02], [x - 0.1, 0.5]], e))
	return out


func _s_dive(dt: float) -> void:
	_dives(dt, 1)


func _s_dive3(dt: float) -> void:
	_dives(dt, 3)


func _dives(dt: float, times: int) -> void:
	var m = ql
	var S := DIVE
	match ph:
		"":
			if _flies(m, dt):
				return
			# (before or behind him as we see it: first a wingbeat aside, that one sees who goes up)
			if t < 0.1 and _mix(m, m.world, true) > 0.25:
				_flit(m, _standoff(m), 11.5)
				return
			_ph("rise")
		"rise":
			m.h2.at_(m, "rise", pt * (1.0 if _n == 0 else 1.5))
			_turn(m, hero.world - m.world, dt, 6.0)
			var q := pt * (1.0 if _n == 0 else 1.5)
			if A1.crossed(q - dt * 1.5, q, float(S["off"])):
				_beat_down(m)
			if q > float(S["off"]):
				m.h2.high = 40.0 * ((q - float(S["off"])) / 0.22) ** 1.5
			if q >= float(S["rise"]):
				_ph("up")
		"up":
			m.h2.round_of(m, "climb", pt)
			m.h2.high = lerpf(40.0, SKY, (pt / float(S["up"])) ** 1.4)
			if A1.crossed(pt - dt, pt, 0.2):
				_sound("calls")
			if pt >= float(S["up"]):
				m.h2.gone = true
				_o = m.world
				_u = m.face
				_to = _o - hero.world
				_led = Vector2.ZERO
				_ph("sky")
		"sky":
			# (her shadow, where she went up: it comes round him, comes over him, grows, goes with him; then it stands)
			var long: float = float(S["sky"]) * (1.0 if _n == 0 else 0.72)
			var still: float = S["still"]
			var u := pt / long
			if pt < long - still:
				var k := clampf(pt / (long - still), 0.0, 1.0)
				var r0 := clampf(_to.length(), 2.4, 5.0)
				var want: Vector2 = _in_reach(_before_him(float(S["led"]) * k, dt)) + Vector2.from_angle(_to.angle() + 4.4 * k) * lerpf(_to.length(), r0, minf(1.0, k * 3.0)) * (1.0 - _sm(k * 1.3))
				var was := _o
				_o = want
				var on := want - was
				if on.length() > 0.02:
					_u = Vector2.from_angle(lerp_angle(_u.angle(), on.angle(), clampf(dt * 8.0, 0.0, 1.0)))
			m.world = _o
			var g := _sm(u * 1.15)
			if room != null:
				room.shade("sky", crane_shade(_o, _u, SHADE_S * (0.86 + 0.44 * g), 0.94 + 0.06 * sin(pt * 9.0)), 0.55 + 0.38 * g)
			var shape := disc(_o, S["r"])
			if pt > long * 0.42:
				_sign("dive", shape, clampf((u - 0.42) / 0.58, 0.0, 1.0), long + float(S["fall"]) - pt, 0.55)
			if A1.crossed(pt - dt, pt, long + float(S["fall"]) - FALLS):
				_sound("falls")
			if pt >= long:
				# (she comes down seen from before, beak in the middle of it)
				_u = _landing(_o)
				m.face = _u
				m.h2.gone = false
				_ph("fall")
		"fall":
			m.h2.round_of(m, "dive", pt)
			m.world = _o
			m.h2.high = lerpf(SKY * 0.8, -DIVE_TIP, clampf(pt / float(S["fall"]), 0.0, 1.0))
			if room != null:
				room.shade("sky", crane_shade(_o, _u, SHADE_S * 1.3, 0.25), 0.95)
			now.append({"id": "dive", "shape": disc(_o, S["r"]), "k": 1.0, "in": maxf(0.0, float(S["fall"]) - pt)})
			if pt >= float(S["fall"]):
				_n += 1
				_uses("dive")
				m.h2.high = 0.0
				_sound("dive")
				hero.kick(8.0)
				_hold(0.07)
				Burst.slabs(mgr.stands, _o, 6, 3.0, 0.95, Vector2.ZERO, 0.7)
				Burst.dust(mgr.stands, _o, 3.0, 20)
				Burst.feathers(mgr.stands, _o, 60.0, 5)
				_dent("beak", disc(_o, 1.25), 7.0, 1.8)
				yard.breaks(_o, S["r"] - 0.3)
				yard.wind((yard.blow if yard.blow != Vector2.ZERO else Vector2(0.7, -0.7)), 0.35)
				_strikes(m, "dive", disc(_o, S["r"]), "dive", 1.5, _o - _u * 0.2)
				_ph("struck" if _n >= times else "again")
		"again":
			# (wild: hardly down, she is up again)
			m.h2.at_(m, "strike", pt)
			if pt > 0.44:
				m.world = _o - _u * 1.0
				_ph("rise")
		"struck":
			m.h2.at_(m, "strike", pt if times == 1 else minf(pt, 0.5))
			if times > 1 and pt >= 0.5:
				# (the last of three sticks)
				m.world = _o - _u * STAB_AT
				told.append("%.1f her beak is stuck" % clock)
				_raged = true
				_ph("laststuck")
			elif pt >= float(S["strike"]):
				m.world = _o - _u * float(S["behind"])
				_over(0.25)
		"laststuck":
			m.h2.round_of(m, "stuck", pt)
			# (heard once a heave, as they pull: HEAVE)
			if int(pt / HEAVE) != int((pt - dt) / HEAVE):
				_sound("wings")
			if int(pt / 0.45) != int((pt - dt) / 0.45):
				Burst.dust(mgr.stands, m.world + _u * STAB_AT, 0.7, 5)
			if pt >= float(STABS["stuck"]):
				_sound("pop")
				_ph("pop")
		"pop":
			m.h2.at_(m, "pop", pt)
			if pt >= float(STABS["pop"]):
				_over(0.25)


## One great beat: the dust flies from under her.
func _beat_down(m) -> void:
	_sound("beat")
	Burst.dust(mgr.stands, m.world, 2.4, 20)
	Burst.feathers(mgr.stands, m.world, 50.0, 4)
	yard.wind(((mid - m.world).normalized() if m.world.distance_to(mid) > 0.5 else Vector2(0.7, -0.7)), 0.5)


## Which way she looks as she comes down at `p`: rather down the picture, with room behind her to stand, and seen apart from him.
func _landing(p: Vector2) -> Vector2:
	var best := Vector2.ZERO
	var least := INF
	var k := 0
	for u in [Vector2(1, 0), Vector2(0, 1), Vector2(0.7071, 0.7071), Vector2(0.7071, -0.7071), Vector2(-0.7071, 0.7071), Vector2(0, -1), Vector2(-1, 0), Vector2(-0.7071, -0.7071)]:
		k += 1
		var q: Vector2 = p - u * float(DIVE["behind"])
		if not fits(q, 0.4):
			continue
		var c := 0.13 * k + (3.0 if _hidden(ql, q) else 0.0) + 4.0 * _mix(ql, q, true) + 0.8 * _pale(ql, q)
		if c < least:
			least = c
			best = u
	if best != Vector2.ZERO:
		return best
	# (nowhere so: then only where she can stand, the nearer to the middle the better)
	best = axis(p - mid)
	for i in 8:
		var u := Vector2.from_angle(i * PI / 4.0)
		var q: Vector2 = p - u * float(DIVE["behind"])
		if mgr.clear(q.x, q.y, 0.42) and q.distance_to(mid) < least:
			least = q.distance_to(mid)
			best = u
	return best


# --- 6. THE WIND, AND 7. HE HAS YOU ---

func _s_wind(dt: float) -> void:
	var m = ql
	var S := WIND
	var both := up(sa)
	match ph:
		"":
			if both and not able(sa):
				_cannot()
				return
			# (the hero between her and HIM; rather across the picture, that neither of them ever stands before him)
			var best := -INF
			for i in 8:
				var u := Vector2.from_angle(i * PI / 4.0)
				var p: Vector2 = hero.world - u * 4.6
				if not fits(p, 0.45):
					continue
				var room_ := clear_run(hero.world, u, 7.0, 0.4)
				# (and only so: he stands between the two, and she not before HIM. Else something else first)
				if both and (room_ < 4.4 or u.dot((sa.world - hero.world).normalized()) < 0.1 or _mix(m, p, true) > 0.3):
					continue
				var s: float = -0.14 * p.distance_to(m.world) + 0.25 * room_ - 1.7 * maxf(0.0, (u.x + u.y) * 0.7071)
				if both:
					s += 0.9 * u.dot((sa.world - hero.world).normalized())
				if _hidden(m, p):
					s -= 1.5
				if _in_a_body(m, p):
					s -= 3.0
				s -= 2.0 * _mix(m, p, true) + 1.4 * _pale(m, p)
				# (into the yard rather than out of it: what comes then is to be seen)
				s -= 0.3 * maxf(0.0, (hero.world + u * 5.0).distance_to(mid) - 4.0)
				if s > best:
					best = s
					_u = u
					_to = p
					_lair = hero.world + u * minf(room_, float(CREEP["from"]))
			if best == -INF:
				_cannot()
				return
			_flit(m, _to)
			_ph("go")
		"go":
			if not _flies(m, dt):
				m.face = _u
				_n = 0
				_ph("beat")
				_sound("opens")
			if both:
				_lurks(dt)
		"beat":
			var i := int(pt / float(S["beat"]))
			var q := pt - i * float(S["beat"])
			m.h2.round_of(m, "wind", pt)
			_turn(m, _u, dt, 12.0)
			if i == _n and q >= float(S["hit"]):
				_n += 1
				_sound("gust")
				yard.wind(_u, 1.0)
				if _n == 1:
					_winds += 1
					_washing_goes(m.world + _u * 5.0, _u)
				Burst.front(mgr.stands, m.world, _u)
				Burst.blown(mgr.stands, m.world, _u, 8)
				_gust = 0.4
			_gust -= dt
			var o: Vector2 = m.world
			var cone := {"kind": Room.FAN, "at": o, "way": _u, "size": [1.0, 10.0, 0.62], "from": o, "run": [0.0, 9.0]}
			if room != null and i < int(S["beats"]):
				room.wind("wind", box(o, _u, 1.0, 9.0, 1.4, 4.4), clampf(0.2 + (q / float(S["hit"]) * 0.5 if q < float(S["hit"]) else 0.8), 0.0, 1.0), {"dust": 90.0 if _gust > 0.0 else 16.0})
			if _gust > 0.0 and inside(cone, hero.world) and _him.is_empty() and A1.open_to(hero):
				# (he is carried off, against the way he runs or with it)
				var by: Vector2 = _u * float(S["push"]) * dt / 0.4 * (0.0 if hero._shrugs() else 1.0)
				_struck_by("wind")
				if hero._clear(hero.world.x + by.x, hero.world.y):
					hero.world.x += by.x
				if hero._clear(hero.world.x, hero.world.y + by.y):
					hero.world.y += by.y
			if both:
				_lurks(dt)
				# (blown right into it, or it has come up behind him)
				# (his warning is that he comes: three beats long, low, the claw open, for all to see; near enough, he pounces)
				if _n > 0 and pt > 0.8 and able(sa) and _in_the_claw(4.3):
					done_at["wind"] = clock
					at = "claw"
					_uses("claw")
					_u = axis(sa.face)
					_ph("grab")
					return
			if pt >= float(S["beat"]) * int(S["beats"]):
				if both and able(sa):
					# (and there he is)
					done_at["wind"] = clock
					at = "claw"
					_uses("claw")
					_ph("")
				else:
					_over(0.2)


var _gust := 0.0

## (seconds a heave of theirs, stuck: src/art/crane_moves.ts STUCK, lobster_moves.ts TUG)
const HEAVE := 0.9

## THE WASHING COMES DOWN as they fight, and by the end of the first act none of it hangs: his first two shots take a line each (what he flies through, or the nearest to where he strikes: its poles
## snap), her first wind the last; and what still hangs as he comes down out of the sky, or as one of the two falls, comes down then. After that nothing stands inside the ring that hides anybody.
var _shots := 0
var _winds := 0
var _dropped := false

func _washing_goes(p: Vector2, u: Vector2) -> void:
	if yard.leaves(0 if alone or _dropped else maxi(0, 3 - mini(2, _shots) - mini(1, _winds)), p, u):
		_sound("wash")


## Downwind of the hero, low, his claw open; and with every beat of hers he comes a little nearer behind him: whoever looks sees him come.
func _lurks(dt: float) -> void:
	if not able(sa):
		return
	var k := clampf(pt / (float(WIND["beat"]) * int(WIND["beats"])), 0.0, 1.0) if ph == "beat" else 0.0
	var far_: float = minf(clear_run(hero.world, _u, float(CREEP["from"]), 0.4), lerpf(float(CREEP["from"]), 3.0, _sm(k)))
	_lair = hero.world + _u * maxf(2.6, far_)
	var to := _round_him(sa, _lair)
	var d: float = sa.world.distance_to(_lair)
	if d > 0.25:
		var was: Vector2 = sa.world
		_slide(sa, (to - sa.world).normalized() * minf(4.6 * dt, d))
		_creep_t += dt * clampf(sa.world.distance_to(was) / maxf(0.001, 3.3 * dt), 0.2, 1.4)
	else:
		_creep_t += dt * 0.25
	_turn(sa, hero.world - sa.world, dt, 7.0)
	sa.h2.round_of(sa, "creep", _creep_t)


var _lair := Vector2.ZERO

## On its way to `to` it goes round the hero, not through him.
func _round_him(m, to: Vector2, what := Vector2.INF, r := 2.6) -> Vector2:
	var o: Vector2 = hero.world if what == Vector2.INF else what
	var near := Geometry2D.get_closest_point_to_segment(o, m.world, to)
	# (going off from it he need not go round it)
	if near.distance_to(o) > r or m.world.distance_to(to) < 1.0 or (to - m.world).dot(o - m.world) <= 0.0:
		return to
	var side: Vector2 = left((to - m.world).normalized())
	if side.dot(near - o) < 0.0:
		side = -side
	return o + side * (r + 0.6)


## Whether the hero is between the fingers of his open claw.
func _in_the_claw(reach := 3.8) -> bool:
	var to: Vector2 = hero.world - sa.world
	var x: float = to.dot(sa.face)
	var y: float = to.dot(left(sa.face))
	return x > 1.6 and x < reach and absf(y + 0.3) < 0.85 and A1.open_to(hero)


var _creep_t := 0.0

func _s_claw(dt: float) -> void:
	var m = sa
	var S := CREEP
	match ph:
		"":
			_ph("creep")
			_sound("creeps")
		"creep":
			_she_looks(dt)
			_creep_t += dt * m.slow()
			m.h2.round_of(m, "creep", _creep_t)
			var to: Vector2 = hero.world - m.world
			var d := to.length()
			var f := m.face as Vector2
			_turn(m, to, dt, 3.4)
			if d > 2.7:
				_slide(m, f * float(S["pace"]) * dt)
			elif d < 2.2:
				_slide(m, -f * 2.6 * dt)
			# (the claw is over the ground before him, on his right: its stones scrape)
			_sign("claw", box(m.world, f, 1.6, 3.9, 0.85), clampf(pt / 0.5, 0.0, 0.8), 0.5, 0.45)
			if _in_the_claw(4.2) and pt > 0.12:
				_u = axis(f)
				_ph("grab")
			elif pt > float(S["secs"]):
				_u = axis(f)
				_ph("grab")
		"grab":
			_she_looks(dt)
			m.h2.at_(m, "grab", pt)
			_turn(m, _u, dt, 14.0)
			var shape := box(m.world, _u, 1.5, 4.1, 0.95)
			if pt < float(S["hit"]):
				# (he throws himself after him, a good half tile)
				_slide(m, _u * 4.0 * dt)
				_sign("claw", shape, 1.0, float(S["hit"]) - pt, 0.6)
			elif not _hit_him and _n != 9:
				_n = 9
				_sound("clack")
				hero.kick(3.0)
				if inside(shape, hero.world) and _him.is_empty() and up(ql) and A1.finds(hero):
					_struck_by("claw")
					_uses("aimed")
					told.append("%.1f he has him" % clock)
					m.harm_hero(hero, minf(m._roll() * float(HARM["grab"]), hero.max_life * 0.06))
					if hero.alive:
						m.face = _u
						_u = _show_way()
						_him = {"what": "held", "t": 0.0}
						_ph("lift")
						return
			if pt >= float(S["grab"]):
				_over(0.25)
		"lift":
			# (he turns to her with it: look what I have)
			_turn(m, _u, dt, 6.5)
			m.h2.at_(m, "lift", pt)
			if pt - dt < 0.01:
				_sound("lifts")
				_her_mark()
			_her_steps(dt, false)
			if _breaks_out():
				return
			if pt >= float(S["lift"]):
				_ph("shown")
		"shown":
			# (held up, shown to her: she lowers her beak, one eye glitters, she runs)
			m.h2.round_of(m, "hold", pt)
			_her_steps(dt, true)
			if _breaks_out():
				return
			if pt >= float(S["shown"]) - _run_time() and (_her_at_mark() or pt > float(S["shown"]) + 0.8):
				_ph("runs")
		"late":
			# (the claw is empty; she has not seen it: to her mark, beak down, and on)
			m.face = _u
			m.h2.round_of(m, "hold", pt)
			_her_steps(dt, true)
			_n = _n + 1 if _her_at_mark() else 0
			# (no longer than a second and a half, whatever stands in her way)
			if _n > 7 or pt > 1.5:
				_flits.erase("quill")
				ql.h2.high = 0.0
				_ph("runs_late")
		"runs", "runs_late":
			m.h2.round_of(m, "hold", pt)
			_n = 0
			if ph == "runs" and _breaks_out():
				return
			if _she_runs(dt):
				if ph == "runs" and not _him.is_empty():
					_aimed_true()
				else:
					_beak_in_claw()
		"tug":
			m.h2.round_of(m, "tug", pt)
			ql.h2.round_of(ql, "tugged", pt)
			if int(pt / HEAVE) != int((pt - dt) / HEAVE):
				_sound("tugs")
			if int(pt / 0.45) != int((pt - dt) / 0.45):
				if randf() < 0.7:
					Burst.feathers(mgr.stands, ql.world, 80.0, 2)
			if pt >= float(S["tug"]):
				_sound("pop")
				_ph("free")
		"free":
			m.h2.at_(m, "free", pt)
			ql.h2.at_(ql, "pop", pt)
			if pt < 0.2:
				_slide(ql, -ql.face * 2.0 * dt)
			if pt >= float(S["free"]):
				_over(0.3)
		"hurl":
			m.h2.at_(m, "hurl", pt)
			# (she draws back from it, and only then goes)
			if pt < 0.6:
				ql.h2.at_(ql, "pop", pt)
			else:
				_waits(ql, dt)
			if pt >= float(S["hurl"]):
				_over(0.3)


## Where she takes aim from: before him, on his own line, her beak as high as his claw.
func _grip() -> Vector3:
	var g: Array = At.GRIP["hold"]
	return g[0]


func _her_mark() -> void:
	var g := _grip()
	var side: Vector2 = sa.world + left(_u) * g.y
	_far = 0.0
	for d in [8.2, 7.6, 7.0, 6.4, 5.8]:
		_to = side + _u * float(d)
		if fits(_to, 0.45):
			break


func _run_end() -> Vector2:
	var g := _grip()
	return (sa.world as Vector2) + left(_u) * g.y + _u * (g.x + 124.0 / 39.19 + 0.12)


func _run_time() -> float:
	return _to.distance_to(_run_end()) / float(CREEP["run"])


func _her_at_mark() -> bool:
	return not _flits.has("quill") and ql.world.distance_to(_to) < 0.15


func _her_steps(dt: float, aims: bool) -> void:
	if _flies(ql, dt):
		return
	var d: float = ql.world.distance_to(_to)
	if d > 1.6:
		_flit(ql, _to)
	elif d > 0.12:
		_goes(ql, _to, 3.6, dt, -_u)
	else:
		_turn(ql, -_u, dt, 14.0)
		if aims:
			ql.h2.round_of(ql, "aim", ql.h2.clock)
			if _aim_t <= 0.0:
				_sound("aims")
			_aim_t = 0.4
		else:
			ql.h2.stands(ql)
	_aim_t -= dt


var _aim_t := 0.0

## True once her beak is there.
func _she_runs(dt: float) -> bool:
	if pt - dt < 0.01:
		_sound("runs")
		ql.face = -_u
	var to := _run_end()
	ql.h2.round_of(ql, "run", ql.h2.clock)
	ql.world = ql.world.move_toward(to, float(CREEP["run"]) * dt)
	return ql.world.distance_to(to) < 0.02


## A swipe, and he drops out of the claw.
const HELD := 0.85

func _breaks_out() -> bool:
	if _him.is_empty() or _him["what"] != "held":
		return false
	# (a swipe made while the claw still goes up is kept: he drops out once he is up there and all have seen it)
	if _swiped(hero):
		var asked: Vector2 = Vector2.ZERO
		if hero.auto_roll != Vector2.INF:
			asked = hero.auto_roll - hero.world
		elif hero.roll != null and not hero.roll.want.is_empty():
			# (roll.gd keeps the way he wants to go)
			asked = hero.roll.want.get("way", Vector2.ZERO)
		_him["asked"] = asked
		hero.auto_roll = Vector2.INF
		hero.auto_lunge = Vector2.INF
		if hero.roll != null:
			hero.roll.want = {}
	if not _him.has("asked") or float(_him["t"]) < HELD:
		return false
	var way := _near_side((_him["asked"] as Vector2))
	var to: Vector2 = sa.world + _u * 1.4 + way * 2.7
	for q in [2.7, 2.1, -2.7, -2.1]:
		to = sa.world + _u * 1.4 + way * float(q)
		if hero._clear(to.x, to.y):
			break
	told.append("%.1f he swipes, and drops out of the claw" % clock)
	_him = {"what": "dropped", "t": 0.0, "from": hero.world, "to": to, "z": hero.fling_lift, "for": 0.3}
	hero.fling_pic = []
	hero._invuln = maxf(hero._invuln, 0.7)
	_sound("slips")
	# (she is on her way, or comes now: she cannot stop)
	_n = 0
	if ph != "runs":
		_ph("late")
	else:
		ph = "runs_late"
	return true


## He comes out of it on the side toward us, wherever he wanted to go: behind the long body he would seem to stand on its back. (Both sides as near: where he asked to go.)
func _near_side(asked: Vector2) -> Vector2:
	var way := left(_u)
	if absf(way.x + way.y) > 0.25:
		return way if way.x + way.y > 0.0 else -way
	return way if asked.dot(way) > 0.0 or asked == Vector2.ZERO and randf() < 0.5 else -way


## Which way he turns with the hero in his claw: to where she has room for her run, she herself rather on that side; best straight across the picture, that neither of them stands before the other.
func _show_way() -> Vector2:
	var best := _u
	var most := -INF
	for i in 8:
		var u := Vector2.from_angle(i * PI / 4.0)
		var p: Vector2 = sa.world + u * 7.2
		var s: float = clear_run(sa.world + u * 2.6, u, 5.4, 0.35) + (1.6 if fits(p, 0.35) else 0.0) - 0.22 * p.distance_to(ql.world)
		s += 2.6 * absf(u.x - u.y) * 0.7071 - 1.6 * maxf(0.0, -(u.x + u.y) * 0.7071 - 0.1) - 1.2 * maxf(0.0, (u.x + u.y) * 0.7071 - 0.1) - 0.2 * absf(_u.angle_to(u))
		if _hidden(ql, p):
			s -= 1.5
		# (where the two will stand stuck together: against the paving, not against the washing)
		s -= 1.4 * _pale(ql, sa.world + u * 5.0)
		if s > most:
			most = s
			best = u
	return best


func _she_looks(dt: float) -> void:
	if not up(ql) or _flies(ql, dt):
		return
	_turn(ql, hero.world - ql.world, dt, 6.0)
	ql.h2.stands(ql)


func _beak_in_claw() -> void:
	told.append("%.1f her beak is in his claw" % clock)
	ql.world = _run_end()
	ql.face = -_u
	_sound("stuck_fast")
	hero.kick(6.0)
	_hold(0.08)
	Burst.sparks(mgr.stands, sa.world + _u * _grip().x + left(_u) * _grip().y, _grip().z, 2)
	Burst.feathers(mgr.stands, ql.world, 90.0, 6)
	_ph("tug")


## Not freed in time: a hard blow, and he is flung across the yard.
func _aimed_true() -> void:
	told.append("%.1f her beak finds him" % clock)
	_struck_by("aimed")
	hero._invuln = 0.0
	ql.harm_hero(hero, minf(ql._roll() * float(HARM["aimed"]), hero.max_life * MOST))
	_sound("stuck_fast")
	hero.kick(9.0)
	_hold(0.09)
	var way := _near_side(Vector2.ZERO)
	if clear_run(sa.world + _u * 1.5, way, 6.0) < 2.2:
		way = -way
	var from: Vector2 = sa.world + _u * 1.2
	_him = {"what": "flung", "t": 0.0, "from": hero.world, "to": from + way * maxf(1.4, clear_run(from, way, 5.6) - 0.2), "z": hero.fling_lift, "for": 0.55}
	hero.fling_pic = []
	_flits.erase("quill")
	_spots.erase("quill")
	_ph("hurl")


static func _swiped(h) -> bool:
	if h.scene_pace > 0.0:
		return false
	return Input.is_action_just_pressed("lunge") or h.auto_roll != Vector2.INF or h.auto_lunge != Vector2.INF or (h.roll != null and not h.roll.want.is_empty())


## THE HERO IN HIS CLAW, falling out of it, flung out of it.
func _step_him(dt: float) -> void:
	if _him.is_empty():
		return
	_him["t"] = float(_him["t"]) + dt
	hero.held = maxf(hero.held, 0.08)
	hero.auto_attack = false
	match str(_him["what"]):
		"held":
			if not up(sa) or not at == "claw":
				_let_him_go()
				return
			var L: String = sa.h2.pic[0]
			var G: Array = At.GRIP.get(L, At.GRIP["hold"])
			var g: Vector3 = G[clampi(int(sa.h2.pic[1]), 0, G.size() - 1)]
			var in_: Vector2 = (sa.world as Vector2) + sa.face * g.x + left(sa.face) * g.y
			if not _him.has("from"):
				_him["from"] = hero.world
			var k := _sm(float(_him["t"]) / 0.12)
			# (he hangs on OUR side of it, one slim finger round his waist: head, arms and weapon over it, his legs kicking under it. At every swipe the finger gives way a little)
			if _swiped(hero):
				_him["gives"] = 1.0
			var gives := float(_him.get("gives", 0.0))
			_him["gives"] = move_toward(gives, 0.0, dt * 3.5)
			var swing: float = (0.05 + 0.1 * gives) * sin(float(_him["t"]) * (8.0 + 14.0 * gives)) * k
			hero.world = (_him["from"] as Vector2).lerp(in_, k) + Vector2(swing, -swing)
			hero.fling_lift = maxf(0.0, g.z - 36.0 - 4.0 * gives) * k
			var to_her: Vector2 = (ql.world - sa.world).normalized() if up(ql) else sa.face
			hero.face = (to_her * 0.8 + Vector2(0.7071, 0.7071)).normalized()
			hero.fling_pic = [Baked.WALK, fposmod(float(_him["t"]) * 2.1, 1.0)]
			_show_finger(L, gives)
			return
		"dropped", "flung":
			var u := clampf(float(_him["t"]) / float(_him["for"]), 0.0, 1.0)
			hero.world = (_him["from"] as Vector2).lerp(_him["to"], u)
			hero.fling_lift = maxf(0.0, float(_him["z"]) * (1.0 - u * u) + (34.0 if _him["what"] == "flung" else 6.0) * sin(PI * u))
			hero._invuln = maxf(hero._invuln, 0.2)
			if u >= 1.0:
				Burst.dust(mgr.stands, hero.world, 0.9, 9)
				if _him["what"] == "flung":
					hero.kick(4.0)
				_let_him_go()
	_hide_finger()


func _hide_finger() -> void:
	if _finger != null and is_instance_valid(_finger):
		_finger.visible = false


## The finger round him (src/art/lobster.ts, the `f_` lists: a picture for each of the claw's own), over him.
func _show_finger(l: String, gives: float) -> void:
	if not sa.art.has("f_" + l):
		_hide_finger()
		return
	if _finger == null or not is_instance_valid(_finger):
		_finger = Sprite2D.new()
		_finger.centered = false
		_finger.material = Pair.ink("lobster").duplicate()
		mgr.stands.add_child(_finger)
	var f: Dictionary = sa.art.frame(sa.face.x, sa.face.y, "f_" + l, int(sa.h2.pic[1]))
	var here := Iso.to_screen(sa.world.x, sa.world.y)
	var y := Iso.to_screen(hero.world.x, hero.world.y).y + 5.0
	_finger.visible = true
	_finger.texture = f["tex"]
	_finger.scale = Vector2.ONE * float(f["scale"])
	_finger.position = Vector2(here.x, y)
	_finger.offset = (f["offset"] as Vector2) + Vector2(roundf(2.0 * gives * (1.0 if sa.face.x - sa.face.y >= 0.0 else -1.0)), (here.y - y) / float(f["scale"]) + roundf(3.0 * gives))


func _let_him_go() -> void:
	_hide_finger()
	if _him.is_empty():
		return
	_him = {}
	hero.held = 0.0
	hero.fling_lift = 0.0
	hero.fling_pic = []


# --- 8. SHE DROPS HIM ON YOU ---

func _s_drop(dt: float) -> void:
	var S := DROP
	match ph:
		"":
			if not able(ql) or not able(sa):
				_cannot()
				return
			_flits["quill"] = {"t": 0.0, "from": ql.world, "to": sa.world, "dur": S["fetch"], "from_high": 0.0}
			_sound("wings")
			_ph("fetch")
		"fetch":
			# (she comes over him, her feet on his back)
			_turn(sa, axis(sa.face), dt, 6.0)
			sa.h2.stands(sa)
			var u := clampf(pt / float(S["fetch"]), 0.0, 1.0)
			ql.world = (_flits["quill"]["from"] as Vector2).lerp(sa.world, _sm(u))
			ql.h2.high = 27.0 * sin(PI * 0.5 * minf(1.0, u * 1.6)) if u < 0.92 else 0.0
			_turn(ql, sa.world - ql.world if u < 0.7 else axis(sa.face), dt, 12.0)
			ql.h2.round_of(ql, "glide" if u < 0.92 else "haul", ql.h2.clock)
			ql.h2.later = _over_him()
			if u >= 1.0:
				_flits.erase("quill")
				ql.face = axis(sa.face)
				sa.face = ql.face
				_ph("heave")
				_sound("grips")
				Burst.dust(mgr.stands, sa.world, 1.6, 12)
		"heave":
			# (she beats, he paddles; an inch, and down; and up they go)
			var u := pt / float(S["heave"])
			ql.world = sa.world
			ql.h2.round_of(ql, "haul", pt)
			sa.h2.round_of(sa, "paddle", pt * 1.3)
			var h_ := 5.0 * maxf(0.0, sin(pt * 9.0)) * u + 8.0 * maxf(0.0, u - 0.6) / 0.4
			sa.h2.high = h_
			ql.h2.high = h_
			ql.h2.later = _over_him()
			if int(pt / 0.42) != int((pt - dt) / 0.42):
				_sound("beat")
				Burst.dust(mgr.stands, sa.world, 2.6, 16)
				yard.wind((mid - sa.world).normalized() if sa.world.distance_to(mid) > 0.5 else Vector2(0.7, -0.7), 0.55)
			if pt >= float(S["heave"]):
				_ph("lift_off")
		"lift_off":
			var u := clampf(pt / float(S["up"]), 0.0, 1.0)
			ql.h2.round_of(ql, "haul", pt + 1.0)
			sa.h2.round_of(sa, "paddle", pt * 1.6)
			var h_ := lerpf(8.0, SKY + 30.0, u ** 2.0)
			sa.h2.high = h_
			ql.h2.high = h_
			ql.h2.later = _over_him()
			_both_shade(sa.world, sa.face, 0.80, 0.6)
			if u >= 1.0:
				sa.h2.gone = true
				ql.h2.gone = true
				_o = sa.world
				_u = axis(sa.face)
				_led = Vector2.ZERO
				_ph("sky")
		"sky":
			# (ONE ENORMOUS SHADOW comes after him, grows, darkens, stands)
			var long: float = S["sky"]
			var still: float = S["still"]
			var u := pt / long
			if pt < long - still:
				var k := clampf(pt / (long - still), 0.0, 1.0)
				var over := _room_for(_before_him(float(S["led"]) * k, dt))
				_o = _o.lerp(over, clampf(dt * lerpf(2.2, 9.0, k), 0.0, 1.0))
				if k > 0.9:
					_o = _o.move_toward(over, 6.0 * dt)
			sa.world = _o
			ql.world = _o
			var g := _sm(u * 1.1)
			var s := 0.84 + 0.36 * g
			_both_shade(_o + Vector2.from_angle(pt * 40.0) * 0.03, _u, s, 0.6 + 0.35 * g)
			_sign("drop", disc(_o, DROP["r"]), clampf((u - 0.25) / 0.75, 0.0, 1.0), long + float(S["fall"]) - pt, 0.5)
			if A1.crossed(pt - dt, pt, long - still):
				_o = _room_for(_o)
			if A1.crossed(pt - dt, pt, long + float(S["fall"]) - FALLS):
				_sound("falls")
			if pt >= long:
				sa.h2.gone = false
				sa.face = _u
				_ph("fall")
		"fall":
			sa.h2.round_of(sa, "fall", pt)
			sa.world = _o
			sa.h2.high = lerpf(SKY, 0.0, clampf(pt / float(S["fall"]), 0.0, 1.0))
			if room != null:
				room.shade("sky", lobster_shade(_o, _u, 1.05), 0.96)
			now.append({"id": "drop", "shape": disc(_o, DROP["r"]), "k": 1.0, "in": maxf(0.0, float(S["fall"]) - pt)})
			if pt >= float(S["fall"]):
				sa.h2.high = 0.0
				_sound("drop")
				hero.kick(14.0)
				hero.shake()
				_hold(0.1)
				Burst.slabs(mgr.stands, _o, 6, 4.4, 1.2, Vector2.ZERO, 1.9)
				Burst.dust(mgr.stands, _o, 3.6, 24)
				_dent("body", disc(_o, 2.2), 8.0, float(S["crater"]) - 0.2)
				# (every pole in the yard jumps)
				_dropped = true
				_washing_goes(_o, Vector2.ZERO)
				yard.jumps(_o, S["r"] - 0.4)
				if _strikes(sa, "drop", disc(_o, DROP["r"]), "drop", 0.0, _o):
					_thrown_out(_o, S["r"] + 0.9)
				ql.world = _o
				_ph("crater")
		"crater":
			sa.h2.at_(sa, "crater", pt)
			# (she comes down by herself, a little way off)
			if pt > 0.35 and able(ql):
				if ql.h2.gone:
					var p := _standoff(ql)
					ql.world = p + (p - _o).normalized() * 1.5
					ql.h2.gone = false
					ql.h2.high = 120.0
					_flits["quill"] = {"t": 0.0, "from": ql.world, "to": p, "dur": 0.95, "from_high": 120.0}
					_stand(ql, p, 2.4)
				else:
					_waits(ql, dt)
			if pt >= float(S["crater"]):
				_over(0.3)


## Her wings over all of him: the one enormous shadow.
func _both_shade(p: Vector2, u: Vector2, s: float, dark: float) -> void:
	if room != null:
		room.shade("sky", crane_shade(p, u, s * 1.15, 0.9 + 0.1 * sin(clock * 13.0)).slice(1, 3) + lobster_shade(p, u, s), dark)


func _over_him() -> float:
	return maxf(0.0, (sa.world.x + sa.world.y) - (ql.world.x + ql.world.y) + 0.5)


# ================================================================ ONE OF THEM IS DEAD ================================================================

func passes(m) -> bool:
	return at == "claw" and not ph in ["creep", "grab"] or at == "drop" or at in ["shot", "shot2"] and m == sa and ph in ["fly", "crash", "back"]


## How open it is now: stuck, on his side, dizzy.
func open_k(m) -> float:
	match ph:
		"stuckin", "stuckin3":
			return OPEN["stuckin"] if m == sa else 1.0
		"back":
			return OPEN["back"] if m == sa else 1.0
		"stuck", "laststuck":
			return OPEN["stuck"] if m == ql else 1.0
		"struck":
			return OPEN["struck"] if m == ql else 1.0
		"tug":
			return OPEN["tug"]
		"crater":
			return OPEN["crater"] if m == sa and pt < 2.1 else 1.0
	return 1.0


## (for the checks: where the hero's harm goes: at the one whose turn it is, at one that lies open, at one that waits; and what goes on by itself)
var took := {}

func weighed(m, dmg: float, over_time: bool) -> void:
	var k := "of itself" if over_time else "open" if open_k(m) > 1.0 else "between" if at == "" else "its turn" if m == _lead() or at in ["claw", "drop"] else "waits"
	took[k] = float(took.get(k, 0.0)) + dmg


func fell(m) -> void:
	_let_him_go()
	_flits.erase(m.kind)
	var o = ql if m == sa else sa
	at = ""
	ph = ""
	alone = true
	_raged = false
	_left_at = clock
	_lies = m.world
	_lay = m.face
	_waves = []
	quiet = 0.15
	_to = Vector2.INF
	if o != null and is_instance_valid(o) and not o.dead:
		o.h2.later = 0.0
		_flits.erase(o.kind)
		# (she comes down out of the sky to him: `_grieves`)
		o.h2.high = 0.0 if o == sa else 170.0 if o.h2.gone else o.h2.high
		o.h2.gone = false
	told.append("%.1f %s falls" % [clock, m.kind])
	if not up(o):
		told.append("%.1f of 100 he is seen %d she %d open %d long %d" % [clock, roundi(100.0 * spent["scraper seen"] / maxf(1.0, spent["scraper"])), roundi(100.0 * spent["quill seen"] / maxf(1.0, spent["quill"])), roundi(100.0 * spent["open"] / maxf(1.0, spent["all"])), roundi(100.0 * spent["helpless"] / maxf(1.0, spent["all"]))])
	var where: Vector2 = _lies
	# (he has to get onto his feet first: what he cries and what he breaks as he goes over, so much later)
	var later_: float = m.h2._ending[3] if m == sa else 0.0
	mgr.after(0.3 + later_, func():
		if yard != null:
			yard.breaks(where, 1.9 if m == sa else 1.3)
			_washing_goes(where, Vector2.ZERO))
	mgr.after(later_, func(): _cry("lobster_falls" if m == sa else "crane_falls"))
	_Under.of(m)
	if up(o):
		EndLook.on(m, hero, 1.25, LOOK, 40.0, 0.4)
	else:
		EndLook.on(m, hero, 1.35, 4.2, 40.0, 0.8)
		# (the last one too, half as much: nobody runs this fight any more)
		var w: Tween = m.create_tween()
		w.tween_interval(1.8)
		w.tween_method(func(k: float) -> void: _dull(m, k), 0.0, 0.5, 1.6)


## THE ONE THAT IS LEFT GOES WILD ONCE AT LEAST, however little life it has: it cannot fall before he lies on his side after his two shots, or her beak is stuck after her three dives.
var _raged := false

func rages_yet(m) -> bool:
	return alone and up(m) and not _raged


func grieves(m) -> bool:
	return alone and up(m) and clock - _left_at < GRIEF


## WHO LIES THERE IS DEAD, and is not taken for one that flies: once it has been looked at it goes dull and cold, down to the light of the stones it lies on.
func _dulls() -> void:
	var m = sa if up(ql) else ql
	if not alone or m == null or not is_instance_valid(m) or not m.dead:
		return
	_dull(m, _sm((clock - _left_at - 1.0) / 1.6))


static func _dull(m, k: float) -> void:
	if is_instance_valid(m):
		var c := Color.WHITE.lerp(Color(0.80, 0.81, 0.86) if m.kind == "quill" else Color(0.74, 0.72, 0.80), k)
		m.modulate = Color(c.r, c.g, c.b, m.modulate.a)


## It lies ON the stones: its own outline dark under it, a little to where every shadow of this yard falls, as long as the body is there.
class _Under extends Sprite2D:
	var m = null
	var look = null
	var t := 0.0

	static func of(m_) -> void:
		var look_ = m_.mgr.main.look if m_.mgr != null and m_.mgr.main != null else null
		if look_ == null or not look_.has_method("_cast_mat") or look_._cast == null:
			return
		var n := _Under.new()
		n.m = m_
		n.look = look_
		look_._cast.add_child(n)

	func _process(dt: float) -> void:
		t += dt
		if m == null or not is_instance_valid(m) or m._sprite == null or m._sprite.texture == null:
			queue_free()
			return
		var s: Sprite2D = m._sprite
		material = look._cast_mat(s, false)
		texture = s.texture
		region_enabled = s.region_enabled
		region_rect = s.region_rect
		offset = s.offset
		centered = s.centered
		flip_h = s.flip_h
		self_modulate = Color(0.5, 0.62 * clampf((t - 0.7) / 0.6, 0.0, 1.0) * m.modulate.a, 1)
		transform = Transform2D(0.0, Vector2(7, 4)) * (look._cast.global_transform.affine_inverse() * s.global_transform)


## The one that is left: it draws back a step from where the other lies and looks; then up, and it says so.
func _grieves(dt: float) -> void:
	var o = sa if up(sa) else (ql if up(ql) else null)
	if o == null or not able(o):
		return
	var a := clock - _left_at
	var to: Vector2 = _lies - o.world
	if _flies(o, dt):
		return
	if _to == Vector2.INF:
		_to = _by_the_dead(o)
		if o == ql and (_to.distance_to(o.world) > 1.2 or o.h2.high > 0.0):
			_flit(o, _to)
			return
	var up_ := 1.15
	if a < up_ - 0.2 and _to.distance_to(o.world) > 0.15:
		_goes(o, _to, 4.0, dt, to)
	elif a < up_:
		_turn(o, to, dt, 7.0)
		o.h2.stands(o)
	else:
		_turn(o, hero.world - o.world, dt, 9.0)
		o.h2.at_(o, "wild" if o == sa else "cwild", a - up_)
		if A1.crossed(a - up_ - dt, a - up_, 0.42):
			_cry("goes_wild_him" if o == sa else "goes_wild_her")


## Where the one that is left stands and looks at the other: as near to where it is as may be, not on it, not behind the washing, not before the hero.
func _by_the_dead(o) -> Vector2:
	var best: Vector2 = o.world
	var least := INF
	for r in [0.0, 1.0, 2.0, 3.0, 4.0]:
		for i in (1 if r == 0.0 else 16):
			var p: Vector2 = o.world + Vector2.from_angle(TAU * i / 16.0) * float(r)
			if r > 0.0 and not fits(p, 0.45):
				continue
			var s: float = p.distance_to(o.world) + 3.0 * maxf(0.0, 3.6 - p.distance_to(_lies)) + (6.0 if _hidden(o, p) else 0.0) + (3.0 if _covers(o, p, hero.world, 40.0) else 0.0) + 2.0 * maxf(0.0, 2.6 - p.distance_to(hero.world))
			if s < least:
				least = s
				best = p
	return best


# --- WHAT THE CHECKS READ (check_boss_profile.gd: the hands that measure every fight) ------------------------------------------------------------------------------

## The moves of each by name; the one it is at, the same dictionary as long as it lasts.
const READ := {"scraper": ["snap", "smash", "smash3", "shot", "shot2", "claw", "drop"], "quill": ["stabs", "dive", "dive3", "wind"]}
var _reads := {}
var _born := {"scraper": [], "quill": []}
var _seen_signs := {}

static func acts_of(kind: String) -> Array:
	return READ[kind].map(func(k): return {"id": "%s:%s" % [kind, k], "hit": 1.0, "long": 2.0})


func act_of(kind: String):
	var i: int = READ[kind].find(at)
	if i < 0 or ph in ["", "go"]:
		_reads.erase(kind)
		return null
	if not _reads.has(kind) or int(_reads[kind]["i"]) != i:
		_reads[kind] = {"i": i}
	return _reads[kind]


## (a hand of the checks that goes out of a shadow's way only once that stands still, not from its first moment on: `--late=1`)
static var LATE := false

## A sign that has only now shown: told once, with the shape it has at any moment while it stands.
func _tells(id: String, secs: float) -> void:
	if LATE and (id == "dive" and secs > float(DIVE["still"]) + float(DIVE["fall"]) + 0.02 or id == "drop" and secs > float(DROP["still"]) + float(DROP["fall"]) + 0.02):
		return
	var key := "%s %d %d" % [id, int(done_at.size()), _n]
	if clock - float(_seen_signs.get(key, -9.0)) > 0.4:
		var k := "quill" if id in ["stab", "STAB", "dive"] else "scraper"
		var again := {"shot": 0.7, "claw": 2.2, "drop": 0.25}
		(_born[k] as Array).append({"shape": "fn", "fn": _threatened.bind(id), "len": secs, "lasts": secs + float(again.get(id, 0.15)) + (0.5 if id.begins_with("wave") else 0.0), "label": "%s:%s" % [k, id]})
	_seen_signs[key] = clock


func _threatened(p: Vector2, id: String) -> bool:
	for q in now:
		if q["id"] == id and Room.off(q["shape"], p) < 0.3:
			return true
	if id.begins_with("wave"):
		for w in _waves:
			if Room.off(box(w["o"], w["u"], float(w["gone"]) - 0.4, w["far"], WAVE["wide"]), p) < 0.3:
				return true
	return false


func born_now(kind: String) -> Array:
	var out: Array = _born[kind]
	_born[kind] = []
	return out


## Held in the claw: a swipe frees him (it takes a hand half as long again as a dodge: it is a surprise).
func asks_swipe(react: float) -> bool:
	return not _him.is_empty() and _him["what"] == "held" and float(_him["t"]) > maxf(0.25, react * 1.5)


# --- WHAT IS HEARD ----------------------------------------------------------------------------------------------------------------------------------------------------

func _hold(secs: float) -> void:
	if mgr.fx != null:
		mgr.fx.hold(secs)


## Each by a name of its own: a file of that name (assets/sound/pair_snap_1.mp3) is played as it is; till there is one, what stands here, borrowed: [the game's own, dB, pitch].
var _rang: Array = []

func _cry(name: String) -> void:
	_rang = []
	_sound(name)


## Never more than three of theirs in a second, nor two within a sixth of one.
func _sound(name: String) -> void:
	_rang = _rang.filter(func(x): return clock - float(x) < 1.0)
	if _rang.size() >= 3 or not _rang.is_empty() and clock - float(_rang.back()) < 0.16 and not name in ["smash", "crash", "drop", "dive", "stuck_fast", "tapbig", "snap"]:
		return
	_rang.append(clock)
	mgr.sfx.play("pair_" + name)


## Over the long shades of those who fight (the sun is low here), under whoever stands.
func _over_the_shades() -> void:
	if room == null or not is_instance_valid(room) or mgr.perils == null:
		return
	var place: Node = mgr.perils.get_parent()
	var on: Node = mgr.stands
	while on != null and on.get_parent() != place:
		on = on.get_parent()
	if on == null:
		return
	if room.get_parent() != place:
		room.get_parent().remove_child(room)
		place.add_child(room)
	place.move_child(room, on.get_index() - (1 if room.get_index() < on.get_index() else 0))
	if dents != null and is_instance_valid(dents):
		dents.keeps_under()
