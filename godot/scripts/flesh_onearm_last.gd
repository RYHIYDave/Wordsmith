## THE FLESHMANCER'S LAST ACT WITH ONE GREAT ARM, ITS RULES (flesh_onearm.gd ONE_ARM, off): THE HALL IS OPEN. His ribs, the bars and the cords that hung across it are gone; what is there is his
## heart, three heroes high, in the hole it has broken through the middle of the floor, and five great vessels that run out flat to the walls.
##   HE GIVES IT TO THE HALL: it goes down into the floor. Quiet. One beat, deep under the stone; the paving heaves; it comes up through it, and beats, and the light of that runs over the whole hall
##     and the vessels grow out before it.
##   OUT OF THE FLOOR: he swims in the vessels, a lump under their skin, and comes up to the waist, his skull's fire once round him. The hero on bare stone: he falls short, and is stuck.
##   THE BEAT: it clenches, the hall goes dark; the light runs out along every vessel, and the paving beside them leaps as it passes. Between two beats they lie flat: that is when to cross.
##   A VESSEL TEARS LOOSE, whichever can reach the hero, wherever that is: its shade lies on the floor first, where it will come down; it comes down, and lies there, stuck; and it has dragged the heart
##     over with it: strike that, and he doubles over wherever he is.
##   HIS END: one beat that does not come (flesh_onearm_end.gd).
extends "res://scripts/flesh_onearm_rules.gd"

const Open := preload("res://scripts/flesh_onearm_heart.gd")
const Vessel := preload("res://scripts/flesh_onearm_vessel.gd")
const Side := preload("res://scripts/flesh_onearm_sidelight.gd")

## (seconds from when his heart has left his hand: it is in the floor; the one beat under it; the paving heaves; it breaks through; it beats, and they grow; all of it is there)
const INTO := 0.85
const DEEP := 1.5
const HEAVES := 1.8
const BREAKS := 2.6
const FIRST := 3.15
const GROWS := 1.0
const THERE := 4.2
## (he goes after it)
const FOLLOWS := 3.55
## (the beat runs out so many tiles a second; so long from one to the next; how near a vessel it strikes, tiles)
const RUNS := 17.0
const APART := 2.3
const STRIPE := 0.8
## (a vessel torn loose: from where on, tiles from the hole; how long it is; how near its line it strikes; how long it lies)
const FOOT := [4.6, 6.9, 4.4, 4.6, 6.7]
const LONG_ := 7.6
const LINE := 0.62
const LIES_ := 4.3
## (against one who keeps away something comes at least so often, seconds)
const ANSWERS := 9.0
## (how far the hall's own light is down while the heart is there: 0 as ever, 1 all of it)
const DUSK := 0.32

var H = null
var given := -1.0
var gave_from := Vector2.ZERO
var tube = null
var tube_way := -1
var pull := 0.0
var side_ = null
var _hall_was = null
var _cells: Array = []
var answered := 0.0
## (the last great thing of his was the beat)
var beaten := false
var _go_to := Vector2.INF
var _rest_t := 0.0
var _lump_t := 0.0
## (how strong the heart's own light is, 0 to 1 and over)
var shine := 0.0


func next_lists() -> Array:
	if phase == 2 and m_ != null and m_.life < m_.max_life * 0.42:
		return super() + ["gives1" if one else "gives"]
	return super()


# --- THE CHANGE ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## (the heart comes up in the middle of the hall: he does not stand there as he gives it, but to one side, where he is seen)
func _turns(m) -> void:
	if phase == 2 and m.life <= m.max_life * 0.331 and m.world.distance_to(hall) < 3.9 or phase == 2 and _go_to != Vector2.INF:
		if _go_to == Vector2.INF:
			_go_to = _aside(m)
			away_for = 4.0
		if m.world.distance_to(_go_to) < 1.3 or m.world.distance_to(hall) > 4.4 or away_for <= 0.0:
			_go_to = Vector2.INF
			_do(m, "gives")
		return
	super(m)


func _aside(m) -> Vector2:
	var best := Vector2.INF
	var v := INF
	for q in [Vector2(-4.9, 0.3), Vector2(4.9, 0.4), Vector2(-4.4, 2.4), Vector2(4.4, 2.6), Vector2(-4.2, -2.2), Vector2(4.2, -2.4)]:
		var p: Vector2 = hall + Vector2(0.70711, -0.70711) * q.x + Vector2(-0.70711, -0.70711) * q.y
		if _open(p, 0.7) and p.distance_to(m.world) < v:
			v = p.distance_to(m.world)
			best = p
	return best if best != Vector2.INF else m.world


func _about(m, dt: float, hero) -> void:
	if phase == 2:
		Open.ask()
	if phase == 2 and _go_to != Vector2.INF:
		away_for -= dt
		if on_one():
			bid = "walk"
			bid_way = _go_to - m.world
		else:
			_go(m, _go_to, dt)
			return
		super(m, dt, hero)
		bid = ""
		return
	super(m, dt, hero)


## (on his way there he turns to it, and goes)
func _stands(m, hero) -> void:
	if phase != 2 or _go_to == Vector2.INF:
		super(m, hero)
		return
	var to: Vector2 = _go_to - m.world
	var turn: int = clampi(roundi(w8.angle_to(to) / (PI / 4.0)), -1, 1)
	if turn != 0:
		play(m, "turn1R" if turn > 0 else "turn1L", 0.0, w8.rotated(turn * PI / 4.0))
	elif to.length() > 1.3:
		play(m, "walk1", 0.13, w8)


## HE STANDS THERE AND BIDS IT: his staff goes up and comes down on the vessel, and the heart beats; three times; and only then he is gone into it. When a vessel is to tear loose he holds his staff down on it
## till that one lies. (He is to be seen: it was his heart's fight alone, he gone all the while.)
const HOLDS_IT := 2.2
const BOWED := 1.34
func _bids_at(A: Dictionary, t: float) -> float:
	var goes: float = (float(A["long"]) - (1.8 - BOWED))
	if t >= goes:
		return BOWED + t - goes
	if A["what"] == "beat" and t > BIDS:
		# (since his last stroke; and on to the next)
		var since_ := fposmod(t - BIDS, APART)
		var on := APART - since_
		if since_ < BOWED - BIDS:
			return BIDS + since_
		if t < BIDS + 2.0 * APART and on < 0.72:
			# (he hauls it up out of the floor again, the way it came down; and holds it up there a moment)
			return lerpf(0.66, 0.94, clampf((on - 0.38) / 0.34, 0.0, 1.0)) if on > 0.14 else BIDS - on
	return t if t < BOWED else BOWED - 0.05 + 0.05 * sin(t * 7.0)


## (behind a leap of the vessels he hangs in the stone no longer than it takes to strike him twice or three times)
const TEARS_FREE := 1.55
## (and struck through his heart he is himself again a little sooner)
const STRAIGHTENS := 1.4
func _run(m, dt: float, hero) -> void:
	if act == null or act["id"] != "bids":
		super(m, dt * (1.0 if act == null else {"stuck": TEARS_FREE, "doubled": STRAIGHTENS}.get(act["id"], 1.0)), hero)
		return
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage())
	if A["what"] == "beat" and not beats.is_empty():
		# (his staff and the heart keep one time)
		A["t"] = maxf(t0, BIDS + 0.35 + APART * int(beats["n"]) + float(beats["t"]))
	var t1: float = A["t"]
	m._anim_t = _bids_at(A, t1)
	for k in (3 if A["what"] == "beat" else 1):
		if t0 < BIDS + k * APART and t1 >= BIDS + k * APART:
			snd("stroke")
	if t0 < BIDS and t1 >= BIDS:
		hero.kick(3.0)
		if A["what"] == "beat":
			beats = {"n": 0, "t": -0.35}
		else:
			_bite(hero)
	if t1 >= float(A["long"]):
		_goes_under(m, 0.4)


func _do(m, id: String, more := {}) -> void:
	super(m, id, more)
	if id == "gives":
		# (his pictures go on after the heart has left him: he waits for it, his hands up, and goes after it)
		act["long"] = HEART_GOES + FOLLOWS + 0.76
	elif id == "bids" and act.get("what", "") == "beat":
		act["long"] = BIDS + 2.0 * APART + 1.0
		_warn(_beside(), 0.12, BIDS + 0.35, 1.15, 1.2)
	elif id == "bids":
		act["long"] = BIDS + HOLDS_IT + 0.45


func _gives(m, A: Dictionary, t0: float, t1: float, hero) -> void:
	var goes: float = HEART_GOES
	if t0 <= 0.0001:
		if hand_ != null:
			crushed_at = hand_.world
			hand_dead = 0.0
			Things.away(hand_)
			hand_ = null
		if not ring.is_empty() and ring["open"] < 0.0:
			_open_ring(-2)
		_end_cords()
		fx.sign_off()
		snd("falls")
	if t0 < 0.35 and t1 >= 0.35:
		hero.kick(5.0)
		for s in ([1.0, -1.0] if not one else [-1.0]):
			var p: Vector2 = m.world - Vector2(1, -1) * s * 1.1
			fx.press(p, 60.0, 1.4, 1.6)
			fx.burst(p, 110.0, 46.0, 1.1, -0.4)
			fx.cracks(p, 24.0, 70.0, 5, 1.6)
	if t0 < goes - 0.98 and t1 >= goes - 0.98 or t0 <= 0.0001 and goes < 0.98:
		snd("tears_out")
	if t0 < goes + 0.15 and t1 >= goes + 0.15:
		preload("res://scripts/boss_voices.gd").cry(m, "roar")
	if t0 < goes and t1 >= goes:
		phase = 3
		in_act = 0.0
		row = 0
		given = 0.0
		gave_from = m.world
		Open.fetch()
		H = Open.new(fx, hall, m.mgr.map)
		_cells = []
		_by = {}
		_sought = 0
		great["beat"] = 3.0
		great["bite"] = 6.0
		answered = 0.0
	# (it comes out from under his robe, in his hand, and up)
	if t1 > goes - 0.42 and t1 < goes:
		var u := smooth((t1 - goes + 0.42) / 0.42)
		_small_heart(m.world + Vector2(0.18, 0.18), lerpf(22.0, 66.0, u), lerpf(0.22, 0.8, u), 4)
	# (his pictures: up to where his hands are held out; there he stands till it is up; and down)
	var held := 3.2 - 0.06
	m._anim_t = t1 if t1 < held else (held if t1 < goes + FOLLOWS else 3.2 + 0.02 + (t1 - goes - FOLLOWS))
	if t0 < goes + FOLLOWS and t1 >= goes + FOLLOWS:
		snd("sink")
		fx.burst(m.world, 90.0, 38.0, 0.8, -0.5)
		fx.bits(m.world, 10, 60.0, 30.0)
	if t1 >= A["long"]:
		_goes_under(m, 0.35)


# --- THE HEART COMES UP -----------------------------------------------------------------------------------------------------------------------------------------------------------------------

func _comes(m, dt: float, hero) -> void:
	var t0 := given
	given += dt
	var t := given
	var at := func(T: float) -> bool: return t0 < T and t >= T
	var c: Vector2 = Iso.to_screen(hall.x, hall.y)
	# --- his own, out of his hand and over, and into the stone
	if t < INTO:
		var u := smooth(t / INTO)
		var p := gave_from.lerp(hall, u)
		_small_heart(p, lerpf(66.0, -6.0, u * u) + 52.0 * sin(PI * u), lerpf(0.8, 0.62, u), int(fposmod(t * 1.4, 1.0) * 16.0))
	if at.call(INTO):
		snd("heart_down")
		hero.kick(4.0)
		fx.cracks(hall, 14.0, 74.0, 6, 3.0)
		fx.burst(hall, 84.0, 36.0, 0.9)
		fx.bits(hall, 12, 60.0, 30.0)
		fx.press(hall, 44.0, 2.4, 1.0)
	# --- quiet; and one beat, deep under it
	if at.call(DEEP):
		snd("deep")
		hero.kick(3.0)
		fx._heave(hall, 96.0, 0.5, 0.0, 1.3, 0.1, func(d: float, a: float) -> Array: return [3.0 + 7.0 * (1.3 - d) * randf(), Vector2(6.0 * cos(a) * randf(), 5.0 * sin(a) * randf())], 0.2, 0.75)
	var deep_ := maxf(0.0, 1.0 - absf(t - DEEP - 0.08) / 0.3) if t > DEEP - 0.1 else 0.0
	if deep_ > 0.0:
		fx.lamp(c, 260.0, 1.1 * deep_, Open.ROSE)
	# --- the paving heaves: highest in the middle, each flag sliding off the top of it; the light in every crack
	if at.call(HEAVES):
		snd("heaves")
		var n := BREAKS - HEAVES
		fx._heave(hall, 92.0, n + 0.3, 0.0, 1.3, 0.12, func(d: float, a: float) -> Array:
			var h := 35.0 * maxf(0.0, 1.0 - pow(d / 1.12, 2.0))
			var k := 9.0 + 9.0 * randf()
			return [maxf(1.5, h + 7.0 * (randf() - 0.4)), Vector2(-k * cos(a) * minf(1.0, d * 1.5) + 11.0 * (randf() - 0.5), -k * sin(a) * minf(1.0, d * 1.5) + 9.0 * (randf() - 0.5))], 0.5, 0.3)
		for q in fx.events:
			if q["k"] == "flags" and q["t"] <= 0.0001 and is_instance_valid(q["n"]):
				q["n"].material.set_shader_parameter("rise", 0.3)
				q["n"].material.set_shader_parameter("beyond", 0.12)
		fx.burst(hall, 178.0, 84.0, 0.9)
	if t > HEAVES and t < BREAKS + 0.05:
		var k := clampf((t - HEAVES) / 0.5, 0.0, 1.0)
		var m8: Vector2i = fx.flag_at(hall)
		for i in range(-6, 7):
			for j in range(-6, 7):
				var o: Vector2 = (fx.corner(m8.x + i + 0.5, m8.y + j + 0.5) - c) / Vector2(84.0, 42.0)
				if o.length() < 0.98:
					fx._lows.append([3, m8 + Vector2i(i, j), Color(0.69, 0.17, 0.29, k * clampf(1.2 - o.length(), 0.3, 1.0)), Vector2i.ONE])
		fx.lamp(c, 200.0, 1.9 * k * (0.8 + 0.2 * sin(t * 40.0)), Open.ROSE)
		fx.lamp(c, 96.0, 1.6 * k, Open.GOLD)
		hero.kick(0.9)
	# --- IT BREAKS THROUGH
	if at.call(BREAKS):
		snd("rises")
		hero.kick(9.0)
		H.rim(1.6)
		fx.cracks(hall, 92.0, 230.0, 11, 2.6)
		fx.fly(hall, 12, 180.0, 150.0, -0.2, 0.0, PI)
		fx.burst(hall, 270.0, 124.0, 1.5, -1.2)
		fx.burst(hall, 230.0, 104.0, 1.2, 1.4, PI / 2.0, 1.2)
		fx.bits(hall, 40, 170.0, 130.0, 0.6, INF, 0.7, 6.0)
		_fence(m)
	if t > BREAKS:
		H.open = smooth((t - BREAKS) / 0.12)
		H.there = true
		H.sunk = 120.0 * pow(1.0 - clampf((t - BREAKS) / 0.42, 0.0, 1.0), 2.0) - 9.0 * sin(PI * clampf((t - BREAKS - 0.3) / 0.35, 0.0, 1.0))
		H.film = "hard"
		H.pic = clampi(int((t - BREAKS) / (FIRST - BREAKS) * 6.0), 0, 5)
		H.lit = Color(1.02, 0.86, 0.9)
		H.glow = 1.6
		fx.lamp(c, 330.0, 1.7, Open.ROSE)
		fx.lamp(c, 170.0, 1.2, Open.GOLD)
	# --- and beats: the light of it over the whole hall, and before it they grow out to the walls
	if t > INTO:
		_seeks()
	if at.call(FIRST):
		snd("first")
		snd("grows")
		hero.kick(7.0)
		var when := func(k: float) -> float: return k / (16.0 / GROWS)
		H.heaved(when)
		H.beds(when)
	if t > FIRST:
		var u := t - FIRST
		H.pic = 6 if u < 0.05 else (7 if u < 0.2 else (8 if u < 0.32 else (9 if u < 0.46 else (10 if u < 0.62 else 11))))
		H.sunk = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 9.0, 16.0, 15.0, 11.0, 6.0, 2.0][H.pic]
		H.beat = u * 16.0 / GROWS
		H.grown = maxf(0.0, u * 16.0 / GROWS + 0.4)
		H.lit = Color(1.12, 1.05, 1.0)
		var k := 1.0 - smooth((u - 0.25) / 0.8)
		fx.lamp(c, 760.0, 1.35 * k, Open.ROSE)
		_beat_lamps(H.beat, k)
	var dusk_ := lerpf(0.0, 0.42, smooth(t / 1.2))
	if t > FIRST:
		dusk_ = lerpf(0.12, DUSK, smooth((t - FIRST) / 0.9))
	fx.dusk = dusk_
	_push(m, hero, 2.35 if t > HEAVES and t < BREAKS else (Open.HOLE + 0.32 if t >= BREAKS else 0.0), dt)


## HIS HEART as he has it, in his hand and over it: `k`: how large.
func _small_heart(p: Vector2, high: float, k: float, i: int) -> void:
	var s: Sprite2D = fx.set_up("given", "idle", i, p, 0.0, 0.1)
	var c := Iso.to_screen(p.x, p.y)
	s.scale = Vector2(k, k)
	# (its lowest point over the place, so high)
	s.offset = Vector2(s.offset.x, -float(s.region_rect.size.y) + (c.y - high - s.position.y) / k)
	s.self_modulate = Color(1.25, 1.08, 1.04)
	fx.lamp(c, 190.0 * k, 1.2, Open.ROSE)


## THE WHOLE OF IT IS SEEN, and the hero with it: the view goes up toward it as he stands before it.
func _looks(hero) -> void:
	var v: Transform2D = hero.get_viewport().get_canvas_transform()
	var half: Vector2 = hero.get_viewport_rect().size / (2.0 * v.get_scale().x)
	var to := Iso.to_screen(hall.x, hall.y) - Iso.to_screen(hero.world.x, hero.world.y)
	var y := clampf(to.y - HIGH_ + half.y + 14.0, -half.y * 0.44, 0.0)
	var x := signf(to.x) * clampf(absf(to.x) + 120.0 - half.x, 0.0, half.x * 0.4)
	if absf(x) + absf(y) > 1.0:
		hero.look_want = Vector2(x, y)


const HIGH_ := 236.0
## Nobody's foot goes into its hole.
func _fence(m) -> void:
	var map = m.mgr.map
	_hall_was = {"map": map, "fence": map.fence}
	var old = map.fence
	var c := hall
	map.fence = func(x: float, y: float, r: float) -> bool: return Vector2(x, y).distance_to(c) >= Open.HOLE + r * 0.8 and (old == null or old.call(x, y, r))


func _unfence() -> void:
	if _hall_was != null:
		_hall_was["map"].fence = _hall_was["fence"]
		_hall_was = null


## Who stands where it comes up is thrown off it; who is in the hole's edge is set beside it.
func _push(m, hero, r: float, dt: float) -> void:
	if r <= 0.0:
		return
	for o in [hero] + m.mgr.list:
		if o == null or not is_instance_valid(o) or o == m or o.get("h2") != null and o.h2.get("what") == "heart":
			continue
		var d: Vector2 = o.world - hall
		if d.length() >= r:
			continue
		var out: Vector2 = hall + (d.normalized() if d.length() > 0.05 else Vector2(1, 0)) * r
		o.world = o.world.move_toward(out, dt * (4.0 if _hall_was == null else 30.0))


# --- WHERE THE VESSELS ARE: he swims there, the beat runs there -----------------------------------------------------------------------------------------------------------------------------------------

## The stones beside every vessel, struck as the light passes them. (Found one vessel a picture, while the heart comes: `_seeks`.)
var _by := {}
var _sought := 0
func _seeks() -> void:
	if H == null or _sought > 5:
		return
	if _sought < 5:
		var q: Dictionary = H.ways[_sought]
		for i in range(1, q["p"].size()):
			var a: Vector2 = q["p"][i - 1]
			var b: Vector2 = q["p"][i]
			if a.distance_to(hall) < Open.HOLE - 0.1:
				continue
			var box := Rect2(a, Vector2.ZERO).expand(b).grow(1.35)
			for x in range(floori(box.position.x * 2.0), ceili(box.end.x * 2.0) + 1):
				for y in range(floori(box.position.y * 2.0), ceili(box.end.y * 2.0) + 1):
					var p := Vector2(x + 0.5, y + 0.5) / 2.0
					var c := Geometry2D.get_closest_point_to_segment(p, a, b)
					var d := p.distance_to(c)
					var cell := Vector2i(x, y)
					if d > 1.25 or _by.has(cell) and float(_by[cell][0]) <= d or not _stands_there(p):
						continue
					_by[cell] = [d, lerpf(float(q["k"][i - 1]), float(q["k"][i]), a.distance_to(c) / maxf(0.01, a.distance_to(b)))]
	else:
		for cell in _by:
			var d: float = _by[cell][0]
			var luck: float = ArmFx.h1(cell.x * 3.7, cell.y * 9.1)
			if luck > (0.97 if d < STRIPE + 0.05 else (0.42 if d < STRIPE + 0.2 else 0.12)):
				continue
			_cells.append([cell.x, cell.y, clampf(float(_by[cell][1]) / 17.0, 0.0, 1.0) * 0.85, clampf(1.2 - 0.5 * d, 0.3, 1.0), BIDS + 0.35 + float(_by[cell][1]) / RUNS, Vector2i.ONE])
		_by = {}
	_sought += 1


func _beside() -> Array:
	while H != null and _sought < 6:
		_seeks()
	return _cells.map(func(q): return q.duplicate())


func _beat_lamps(at: float, k: float) -> void:
	for w in 5:
		if at > 0.6 and at < H.long(w) + 0.8 and at < float(H.gone[w]):
			var p: Vector2 = H.out_at(w, at)
			var s := Iso.to_screen(p.x, p.y)
			fx.lamp(s, 150.0, 1.9 * k, Open.GOLD)
			fx.lamp(s, 250.0, 0.9 * k, Open.ROSE)


## (he is not long out of sight)
func _goes_under(m, wait: float) -> void:
	super(m, minf(wait, 0.18))
	gait = ""


## UNDER THE FLOOR: what he does next, and the lump that runs to where he will come up.
func _below(m, dt: float, hero) -> void:
	m._cd -= dt * float(m.frenzy())
	if H == null:
		return
	H.lump = Vector2(-1, 0)
	if not hero.alive or given < THERE:
		return
	answered += dt
	if not swim.is_empty():
		swim["t"] += dt
		var u: float = clampf(swim["t"] / float(swim["long"]), 0.0, 1.0)
		if str(swim["what"]) == "" and u < 0.5:
			var n: Dictionary = H.near(hero.world + hv * 0.35)
			if n["d"] < INF and n["path"] == swim["path"]:
				swim["k"] = n["k"]
				swim["at"] = n["at"]
		H.lump = Vector2(swim["path"], lerpf(swim["k0"], swim["k"], smooth(u)))
		_lump_t -= dt
		if _lump_t <= 0.0:
			# (the flags beside it stir as he goes by)
			_lump_t = 0.11
			fx.press(H.out_at(int(H.lump.x), H.lump.y), 40.0, 0.3, 0.9)
		if not swim.has("told") and u >= 0.5:
			swim["told"] = true
			if str(swim["what"]) == "":
				act = null
				_warned = {}
				var left_: float = (1.0 - u) * float(swim["long"])
				_warn(_ring_of(swim["at"], 2.3, left_ + POURS[0]), 0.0, left_ + POURS[0], 1.25, 0.9)
		if u >= 1.0:
			_comes_up(m, hero)
		return
	if m._cd > 0.0 or not beats.is_empty() and (int(beats["n"]) < 1 or float(beats["t"]) < 0.9) or tube != null and tube.t < tube.falls + 0.7:
		return
	# (the torn vessel comes right behind the beat: he waits till the last light of it has run out)
	if beaten and not beats.is_empty() and great["bite"] <= 0.0:
		return
	var big := ""
	if beats.is_empty() and tube == null and (row >= 1 or beaten and great["bite"] <= 0.0 or answered > ANSWERS - 2.0):
		# (one after the other, the beat first and the torn vessel right behind it, so that no fight ends without both; the one that is ready where the other is not for a while; who stands by a
		#  vessel gets the beat)
		var by_it: bool = float(H.near(hero.world)["d"]) < 2.4
		if great["beat"] <= 0.0 and (not beaten or by_it and great["bite"] > 0.0 or great["bite"] > 4.0):
			big = "beat"
			beaten = true
		elif great["bite"] <= 0.0:
			big = "bite"
			beaten = false
	var q: Dictionary
	if big != "":
		row = 0
		great[big] = 11.0 if big == "bite" else 12.0
		q = H.near(hero.world, hero.world, 3.4)
	else:
		q = H.near(hero.world)
		# (the hero on bare stone: he lies in wait at the nearest vessel, and only after a while tries it all the same)
		if float(q["d"]) > 2.0 and float(q["d"]) < INF and lurk < 0.35:
			lurk += dt
			H.lump = Vector2(q["path"], float(q["k"]) + 0.25 * sin(_clock * 6.0))
			return
		lurk = 0.0
		row += 1
	if q.get("d", INF) == INF:
		return
	var from: float = float(q["k"]) + (4.6 if float(q["k"]) < 8.0 else -4.6)
	swim = {"path": q["path"], "k": q["k"], "k0": clampf(from, 1.0, H.long(int(q["path"])) - 0.3), "at": q["at"], "t": 0.0, "long": 0.95 if big == "" else 0.6, "what": big}
	snd("runs")


func _comes_up(m, hero) -> void:
	var s := swim
	swim = {}
	H.lump = Vector2(-1, 0)
	m.world = s["at"]
	under = false
	_face(m, hero.world - m.world)
	hero.kick(2.0)
	fx.burst(m.world, 96.0, 40.0, 1.0, -0.6)
	fx.bits(m.world, 14, 70.0, 38.0, -0.3)
	fx.press(m.world, 44.0, 1.4, 1.6)
	if s["what"] != "":
		fx.sign_off()
		_do(m, "bids", {"what": s["what"], "path": s["path"], "k": s["k"]})
	elif m.world.distance_to(hero.world) <= 2.25:
		var L: Array = fx.sign_
		_do(m, "swims")
		if not L.is_empty():
			_warn(L.map(func(q): return [q[0], q[1], 0.0, q[3], POURS[0] + 0.5 * ArmFx.h1(q[0], q[1]), q[5]]), -0.5, POURS[0], 1.25, 1.0)
	else:
		fx.sign_off()
		_note("fell short")
		_do(m, "stuck")
	answered = 0.0


# --- A VESSEL TEARS LOOSE ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func _bite(hero) -> void:
	var to: Vector2 = hero.world + hv * 0.3
	var w := -1
	var v := INF
	for k in 5:
		var f: Vector2 = H.out_at(k, FOOT[k])
		var L: float = minf(LONG_, H.long(k) - FOOT[k] - 0.2)
		var d := to.distance_to(f)
		var by := hall.distance_to(Geometry2D.get_closest_point_to_segment(hall, f, to))
		# (not the one he stands on himself)
		var his: bool = act != null and int(act.get("path", -1)) == k and float(act.get("k", 0.0)) > FOOT[k] - 0.8
		var cost := absf(d - 4.4) + (6.0 if his else 0.0) + (4.0 if by < Open.HOLE + 0.7 else 0.0) + (5.0 if d > L - 0.2 or d < 1.5 else 0.0) + (9.0 if L < 3.0 else 0.0)
		if cost < v:
			v = cost
			w = k
	tube_way = w
	tube = Vessel.new()
	tube.c = Iso.to_screen(hall.x, hall.y)
	var foot: Vector2 = H.out_at(w, FOOT[w])
	var L: float = minf(LONG_, H.long(w) - FOOT[w] - 0.2)
	tube.length = L * Vessel.U
	tube.from_r = _thick_at(w, FOOT[w]) / 1.155
	tube.thick = lerpf(float(H.ways[w]["r"][H.ways[w]["r"].size() / 2]) / 1.155, 19.0, 0.6)
	tube.foot = Vessel.of_world(foot, hall)
	for i in 33:
		tube.bed.append(Vessel.of_world(H.out_at(w, FOOT[w] + L * i / 32.0), hall))
	fx.stands.add_child(tube)
	tube.begin(fx, 3.0 + w * 7.0)
	tube.falls = 1.12
	tube.back = tube.falls + Vessel.FALL + LIES_
	bite = {"t": 0.0, "to": to, "hurt": false, "w": w}
	_aim_tube(to)
	H.gone[w] = FOOT[w]
	snd("tears")
	hero.kick(4.0)
	fx.bits(foot, 14, 80.0, 40.0)
	fx.burst(foot, 100.0, 44.0, 1.0)
	_note("tears loose")


func _thick_at(w: int, k: float) -> float:
	var q: Dictionary = H.ways[w]
	for i in q["k"].size():
		if float(q["k"][i]) >= k:
			return float(q["r"][i])
	return 22.0


## (it does not lie straight: turned till it lies over the hero)
func _aim_tube(to: Vector2) -> void:
	var foot := Vessel.to_world(tube.foot, hall)
	var d := to - foot
	var way_ := d.normalized()
	for k in 5:
		var q := Vessel.of_world(hall + way_, hall)
		tube.way_ = q.normalized()
		var P: PackedVector2Array = tube.lies(hall)
		var best := INF
		var there := way_
		for p in P:
			var e := absf(p.distance_to(foot) - d.length())
			if e < best:
				best = e
				there = (p - foot).normalized()
		way_ = way_.rotated(there.angle_to(d))
	bite["line"] = tube.lies(hall)
	bite["to"] = to


## (where it will come down is settled so many seconds after it has torn loose)
const AIMED := 0.42
## WHERE THE HERO WILL BE in so many seconds: on as he goes; if he is going for him who bids it, no farther than to him.
func _will_be(m, hero, secs: float) -> Vector2:
	var on := hv * minf(0.85, secs * 0.8)
	var to: Vector2 = m.world - hero.world
	if not under and on.length() > 0.1 and on.angle_to(to) < 0.7 and on.angle_to(to) > -0.7:
		on = on.limit_length(maxf(0.0, to.length() - 1.2))
	return hero.world + on


func _tube(m, dt: float, hero) -> void:
	if tube == null:
		return
	var t0: float = tube.t
	var lands: float = tube.falls + Vessel.FALL
	var c3 := Vector3(0.0, 0.0, Open.MID + 10.0)
	if t0 < AIMED:
		_aim_tube(_will_be(m, hero, lands - AIMED))
	tube.heart_k = 0.62 * clampf(shine, 0.4, 1.5)
	tube.show_(dt, c3)
	var t: float = tube.t
	bite["t"] = t
	if t0 < AIMED and t >= AIMED:
		_warn(_along_line(bite["line"], lands), AIMED, lands, 1.45, 0.7)
		_warned["t"] = t
	var run := clampf((t - AIMED) / (0.6 * (lands - AIMED)), 0.0, 1.0)
	tube.shade_ahead(run, 0.9 * clampf((t - AIMED) / 0.1, 0.0, 1.0) * clampf((lands - t) / 0.05, 0.0, 1.0))
	# (what it spurts is a light on the floor under it)
	if t > 0.35 and t < tube.back:
		var e: Vector4 = tube._ways[Vessel.N]
		var p := Vessel.to_world(Vector3(e.x, e.y, 0.0), hall)
		fx.lamp(Iso.to_screen(p.x, p.y), 190.0, 1.1, Open.GOLD)
	if t0 < tube.falls and t >= tube.falls:
		snd("whips")
	if t0 < lands and t >= lands:
		snd("lash")
		snd("leans")
		hero.kick(9.0)
		var P: PackedVector2Array = bite["line"]
		for i in range(8, P.size(), 10):
			fx.burst(P[i], 104.0, 46.0, 1.0, -0.5)
			fx.bits(P[i], 9, 74.0, 34.0)
		fx.crater(P[P.size() - 6], 40.0, LIES_)
		fx.cracks(P[P.size() / 2], 30.0, 110.0, 7, LIES_)
		if _off_line(hero.world) < LINE + 0.1:
			var q: Vector2 = _near_line(hero.world)
			strike(m, hero, "bite", -1.0, (hero.world - q).normalized() * 1.1 if hero.world.distance_to(q) > 0.05 else w8)
		# (HE STANDS UNDER IT HIMSELF: the hero was beside him as it was aimed, and is not now)
		if not under and act != null and act["id"] in ["bids", "stuck"] and _off_line(m.world) < LINE + 0.2:
			_note("struck by his own")
			bite["hurt"] = true
			fx.sign_off()
			_do(m, "doubled")
			snd("struck")
	# --- it has dragged the heart over
	var hold: float = tube.back
	pull = smooth((t - lands) / 0.3) * (1.0 - smooth((t - hold) / 0.5))
	if t >= lands + 0.4 and heart == null and t < hold and pull > 0.5:
		var o: Vector2 = H.out_at(tube_way, 1.0) - hall
		heart = Things.make(self, m, "heart", hall + o.normalized() * 1.25, 1.0, 0.95)
		heart_in = 0.0
	# (it can be struck from any side: what is struck is the side of it that is turned to him)
	if heart != null and is_instance_valid(heart):
		var on: Vector2 = hero.world - hall
		heart.world = hall + (on.normalized() if on.length() > 0.2 else Vector2(0.7, 0.7)) * 1.2
	if t >= hold and heart != null:
		Things.away(heart)
		heart = null
	if t0 < hold and t >= hold:
		snd("hauled")
	if bite.get("hurt", false) and tube.back > t + 1.6:
		# (struck in the heart, it goes limp)
		tube.back = t + 1.6
	if tube.done():
		H.gone[tube_way] = 99.0
		tube.over()
		tube = null
		bite = {}
		pull = 0.0


func _near_line(p: Vector2) -> Vector2:
	var L: PackedVector2Array = bite["line"]
	var best := L[0]
	for i in range(1, L.size()):
		var q := Geometry2D.get_closest_point_to_segment(p, L[i - 1], L[i])
		if q.distance_to(p) < best.distance_to(p):
			best = q
	return best


func _off_line(p: Vector2) -> float:
	return p.distance_to(_near_line(p))


## The stones it will lie on, from its foot out.
func _along_line(P: PackedVector2Array, when: float) -> Array:
	var out: Array = []
	var by := {}
	var sd := float(randi() % 97)
	for i in range(4, P.size()):
		for x in range(floori((P[i].x - 1.0) * 2.0), ceili((P[i].x + 1.0) * 2.0) + 1):
			for y in range(floori((P[i].y - 1.0) * 2.0), ceili((P[i].y + 1.0) * 2.0) + 1):
				var p := Vector2(x + 0.5, y + 0.5) / 2.0
				var d := p.distance_to(P[i])
				var cell := Vector2i(x, y)
				if d < 1.0 and (not by.has(cell) or float(by[cell][0]) > d):
					by[cell] = [d, float(i) / P.size()]
	for cell in by:
		var d: float = by[cell][0]
		if ArmFx.h1(cell.x * 3.7 + sd, cell.y * 9.1 - sd) > (0.97 if d < LINE + 0.12 else (0.4 if d < LINE + 0.3 else 0.12)) or not _stands_there(Vector2(cell.x + 0.5, cell.y + 0.5) / 2.0):
			continue
		out.append([cell.x, cell.y, 0.85 * float(by[cell][1]), clampf(1.05 - 0.5 * d, 0.3, 1.0), when + 0.05 * float(by[cell][1]), Vector2i.ONE])
	return out


## The heart struck: his own life; the first blow doubles him over wherever he is.
func heart_struck(dmg: float, over_time: bool) -> void:
	var m = m_
	if m == null or m.dead or H == null:
		return
	heart_in = 0.1
	if not over_time:
		# (where the blade meets it: the side of it that is turned to him, at the height of his chest)
		var on: Vector2 = Iso.to_screen(hero_.world.x - hall.x, hero_.world.y - hall.y)
		H.hurt_at = Iso.to_screen(hall.x, hall.y) + Vector2(clampf(on.x, -74.0, 74.0), -74.0 + clampf(on.y, -40.0, 34.0))
	if not over_time and (act == null or not act["id"] in ["doubled"]) and not bite.get("hurt", false):
		bite["hurt"] = true
		_note("heart struck")
		if under or act == null:
			var at: Vector2 = swim["at"] if not swim.is_empty() else m.world
			# (where he is seen: not behind the heart, nor under the hero)
			if at.distance_to(hero_.world) < 1.5 or _hidden(at) or _under_it(at) or at.distance_to(hall) < Open.HOLE + 0.7:
				at = _in_sight(hero_.world, 2.2)
			m.world = at
			under = false
			swim = {}
		fx.sign_off()
		_do(m, "doubled")
	if not over_time:
		snd("heart_hit")
		snd("struck")
	m._bar = 4.0
	m.life -= maxf(1.0, roundf(dmg * THROUGH["heart"]))
	m._tell({"t": "hit", "x": heart.world.x if heart != null and is_instance_valid(heart) else hall.x, "y": heart.world.y if heart != null and is_instance_valid(heart) else hall.y, "amount": dmg * THROUGH["heart"], "crit": false, "el": "phys", "onHero": false, "heavy": false})
	hurt_voice(m, dmg, false)
	if m.life <= 0.0:
		m.life = 0.0
		m._die()


## Would the heart hide him there?
func _hidden(p: Vector2) -> bool:
	var o := p - hall
	var r := (o.x - o.y) * 0.70711
	var u := -(o.x + o.y) * 0.70711
	return absf(r) < 2.5 and u > 0.0 and u < 6.5


## Would that which has torn loose hide him there, lying before him?
func _under_it(p: Vector2) -> bool:
	if tube == null or not bite.has("line"):
		return false
	for q in bite["line"]:
		var on := Iso.to_screen(q.x - p.x, q.y - p.y)
		if absf(on.x) < 36.0 and on.y > -6.0 and on.y < 58.0:
			return true
	return false


## A place on a vessel, `off` from the hero, where he is seen.
func _in_sight(p: Vector2, off: float) -> Vector2:
	var best := Vector2.INF
	var v := INF
	for w in 5:
		var q: Dictionary = H.ways[w]
		for i in range(0, q["p"].size(), 2):
			var o: Vector2 = q["p"][i]
			if float(q["k"][i]) > float(H.gone[w]) or o.distance_to(hall) < Open.HOLE + 1.0 or o.distance_to(p) < off or _hidden(o):
				continue
			# (nor behind who stands at `p`)
			var on := Iso.to_screen(o.x - p.x, o.y - p.y)
			var k := o.distance_to(p) + (3.0 if absf(on.x) < 62.0 and on.y < 8.0 and on.y > -130.0 else 0.0) + (6.0 if _under_it(o) else 0.0)
			if k < v:
				v = k
				best = o
	return best if best != Vector2.INF else p + Vector2(off, 0.0)


# --- THE HALL, EACH MOMENT ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func _hall(m, dt: float, hero) -> void:
	if H == null:
		return
	_looks(hero)
	H.behind = [hero.world] + ([] if under else [m.world])
	heart_in = maxf(0.0, heart_in - dt)
	H.hurt = 0.75 if heart_in > 0.0 else 0.0
	var c: Vector2 = Iso.to_screen(hall.x, hall.y)
	fx.dark_to = 0.0
	if given < THERE:
		_comes(m, dt, hero)
		shine = 1.2 if given > BREAKS else (0.5 if given > HEAVES else 0.0)
		_lights(m, hero)
		H.show(dt)
		return
	given += dt
	_push(m, hero, Open.HOLE + 0.3, dt)
	H.open = 1.0
	H.there = true
	H.grown = 99.0
	H.beat = -1.0
	# --- a quiet beat
	_rest_t += dt * 0.78
	var u := fposmod(_rest_t, 1.0)
	var jump := exp(-pow((u - 0.14) / 0.07, 2.0)) + 0.5 * exp(-pow((u - 0.33) / 0.06, 2.0))
	H.film = "rest"
	H.pic = int(u * Open.long_of("rest"))
	H.sunk = 0.0
	H.glow = 0.6 + 0.5 * jump
	H.lit = Color(1, 1, 1) * (1.0 + 0.1 * jump)
	var dusk_ := DUSK
	shine = 0.85 + 0.25 * jump
	# --- the hard one
	if not beats.is_empty():
		_beats(m, dt, hero)
		dusk_ = DUSK + 0.55 * float(beats.get("dark", 0.0))
	else:
		if act != null and act["id"] == "bids" and act.get("what", "") == "beat" and float(act["t"]) > BIDS - 0.55 and not act.has("swells"):
			act["swells"] = true
			snd("swells")
		fx.lamp(c, 520.0, 0.7, Open.MILD)
		fx.lamp(c, 300.0, 0.95 + 0.25 * jump, Open.ROSE)
	# --- the one that has torn loose
	_tube(m, dt, hero)
	H.drag = tube_way if pull > 0.01 else -1
	H.dragged = pull
	if pull > 0.01 and beats.is_empty():
		H.film = "pull%d" % tube_way
		H.pic = 5 if heart_in > 0.0 else (0 if pull < 0.45 else (1 if pull < 0.8 else (2 if tube.t < tube.falls + Vessel.FALL + 0.34 else (4 if u > 0.1 and u < 0.3 else 3))))
		H.glow = 0.9
	fx.dusk = move_toward(fx.dusk, dusk_, dt * 3.0)
	_darkens(m, hero, 0.6 * float(beats.get("dark", 0.0)) if not beats.is_empty() else 0.0)
	_lights(m, hero)
	H.show(dt)
	# (its beat runs through the seams of the giants along the walls: flesh_workshop.gd)
	heart_at = Vector3(hall.x, hall.y, 2.0)


## THE HALL GOES DARK, walls and all, but for the heart and who is there.
func _darkens(m, hero, k: float) -> void:
	fx.dark = k
	fx.dark_to = k
	if k > 0.005 or fx.veil != null and fx.veil.visible:
		var L: Array = [[hall, Open.MID, 330.0, 1.0], [hero.world, 30.0, 170.0, 0.9]] + ([] if under else [[m.world, 40.0, 170.0, 0.9]])
		# (and what runs in the vessels shines through it)
		for w in 5:
			if H.beat > 0.5 and H.beat < H.long(w) + 1.0 and H.beat < float(H.gone[w]):
				L.append([H.out_at(w, H.beat), 0.0, 190.0, 1.0])
		fx.shut_out(L)
		fx.veil.visible = k > 0.005


## THE BEAT: it swells and swells; clenches, and the hall is dark; and the light is on its way.
func _beats(m, dt: float, hero) -> void:
	beats["t"] += dt
	var t: float = beats["t"]
	var c: Vector2 = Iso.to_screen(hall.x, hall.y)
	if t >= 0.0 and t - dt < 0.0:
		snd("beat", int(beats["n"]) + 1)
		snd("beat_runs")
		_note("one beat")
		hero.kick(6.0)
		beats["hit"] = false
	beats["dark"] = clampf((t + 0.3) / 0.25, 0.0, 1.0) if t < 1.0 else 1.0 - smooth((t - 1.0) / 0.4)
	H.film = "hard"
	if t < 0.0:
		H.pic = clampi(int((t + 0.6) / 0.55 * 6.0), 0, 5)
		H.sunk = 0.0
		H.lit = Color(1.05, 1.0, 1.0)
		shine = 0.8
	elif t < 0.75:
		H.pic = 6 if t < 0.05 else (7 if t < 0.2 else (8 if t < 0.32 else (9 if t < 0.46 else (10 if t < 0.6 else 11))))
		H.sunk = [9.0, 16.0, 15.0, 11.0, 6.0, 2.0][H.pic - 6]
		H.lit = Color(1.12, 1.05, 1.0) if t < 0.1 else Color(0.98, 0.92, 0.94)
		shine = 1.6 - 0.9 * smooth(t / 0.6)
	else:
		H.film = "rest"
		shine = 0.7
	H.glow = 1.2 if t > -0.1 and t < 0.4 else 0.6
	fx.lamp(c, 160.0 + 360.0 * maxf(0.0, 1.0 - absf(t - 0.05) / 0.2), 0.95, Open.ROSE)
	if t >= 0.0 and t < 18.0 / RUNS:
		H.beat = 0.6 + t * RUNS
		_beat_lamps(H.beat, 1.0)
		var q: Dictionary = H.near(hero.world)
		if not beats["hit"] and hero.alive and float(q["d"]) < STRIPE and absf(float(q["k"]) - H.beat) < 1.0:
			beats["hit"] = true
			strike(m, hero, "beat")
			hero.kick(5.0)
	if t >= APART - 0.9 and t - dt < APART - 0.9 and int(beats["n"]) < 2:
		snd("swells")
	# (the paving beside them stirs again well before the next)
	if t >= 1.15 and t - dt < 1.15 and int(beats["n"]) < 2:
		_warn(_beside(), 0.0, APART - 1.15, 1.15, 1.2)
		var by: float = BIDS + 0.35 - (APART - 1.15)
		for q in fx.sign_:
			q[4] = float(q[4]) - by
		fx.sign_on(fx.sign_, 1.15)
		_warned["t"] = 0.0
	if t >= (APART - 0.3 if int(beats["n"]) < 2 else 1.4):
		beats["n"] += 1
		beats["t"] = -0.3
		if int(beats["n"]) >= 3:
			beats = {}


## THE HEART'S LIGHT ON WHO IS IN THE HALL: on the side of each that is turned to it.
func _lights(m, hero) -> void:
	if side_ == null:
		side_ = Side.new()
	var c: Vector2 = Iso.to_screen(hall.x, hall.y) - Vector2(0.0, Open.MID)
	var L: Array = []
	if hero != null and is_instance_valid(hero):
		L.append([hero._sprite, false])
	if not under and is_instance_valid(m):
		L.append([m._sprite, true])
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.get("_sprite") != null and o.visible and (o.h2 == null or not o.h2.get("what") is String):
			L.append([o._sprite, false])
	# (and on his giants along the walls)
	var shop = m.mgr.stands.get_node_or_null("FleshWorkshop")
	if shop != null and hero != null and is_instance_valid(hero):
		var v: Transform2D = hero.get_viewport().get_canvas_transform()
		var see: Rect2 = (v.affine_inverse() * hero.get_viewport_rect()).grow(40.0)
		for p in shop._put:
			if p["what"] in shop.GIANTS and is_instance_valid(p["s"]) and see.has_point(p["scr"]):
				L.append([p["s"], true])
	side_.show(L, c, 1.4 * shine if given > BREAKS else 0.0, WARM.lerp(Open.GOLD, clampf(shine - 0.9, 0.0, 0.5)))


const WARM := Color8(255, 78, 80)


func died(m) -> void:
	if phase < 3 or H == null:
		super(m)
		return
	_note("dead")
	act = null
	var on := Iso.to_screen(m.world.x - hero_.world.x, m.world.y - hero_.world.y)
	if under or _hidden(m.world) or _under_it(m.world) or m.world.distance_to(hall) < Open.HOLE + 1.0 or absf(on.x) < 48.0 and on.y < 6.0 and on.y > -110.0:
		m.world = _in_sight(hero_.world, 1.6)
	under = false
	m.modulate.a = 1.0
	_coming.clear()
	fall_with(m)
	for s in [heart, hand_]:
		Things.away(s)
	for b in bodies:
		Things.away(b["s"])
	bodies = []
	_drop_ribs()
	_end_cords()
	ring = {}
	hand_ = null
	heart = null
	for s in [arm] + _was:
		if s != null and is_instance_valid(s):
			s.queue_free()
	arm = null
	_was = []
	fx.sign_off()
	fx.shade_.visible = false
	fx.ahead.visible = false
	soften(m.mgr.sfx, STEAD_END)
	snd("stops")
	m.get_tree().create_timer(0.35).timeout.connect(func() -> void:
		if is_instance_valid(m):
			preload("res://scripts/boss_voices.gd").cry(m, "death"))
	var spot: Vector2 = m.world
	var loot = m.mgr.loot
	m.get_tree().create_timer(END_SECS).timeout.connect(func() -> void:
		if loot != null and is_instance_valid(loot):
			loot.meldstone_rises(spot))
	var end = preload("res://scripts/flesh_onearm_end.gd").new()
	end.begin(self, m)
	m.mgr.perils.add_child(end)
