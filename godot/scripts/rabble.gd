## ONE OF THE RABBLE (HORDES, horde.gd): a monster like the others to everything that strikes, burns, chills, throws or curses it (it is one
## of monsters.gd `list`, a monster.gd with all it has), but small, weak and one of very many, so its own step is another:
##   IT THINKS EVERY FOURTH FRAME (horde.gd `beat`): what has been done to it runs down, which way, whether to strike. Between, it only
##     walks on the way it goes, and its picture is changed only when the next one is due.
##   THE WAY TO HIM is read off the one map all monsters share (monsters.gd _flow), each tile's way worked out once for all of them.
##   ITS PLACE ROUND HIM (`seat`, horde.gd): right at him, or in a ring further out that goes slowly round him, till there is room nearer. It keeps
##     off the others by horde.gd's own grid, not by monsters.gd _part. The last few of a big crowd may run.
##   HOW IT COMES (`comes`): out of the ground, the water, the wood ... (horde.gd PLACE); nothing reaches it till it is out.
##   NO NAME, NO LIGHTS: one node and one picture. Its shadow is the one blot all share (shadows.gd); its little red bar, once it is hurt, one drawing for all of them (crowd_bars.gd).
##   IT FLIES when it falls (`fling`, given by horde.gd at the end of the frame it died in): the way of the blow, into those behind it, over
##     an edge if there is one, a wall stops it; then two or three pale pieces lie there a moment (horde.gd leave).
extends "res://scripts/monster.gd"

const EVERY := 4
const Looks2 := preload("res://scripts/crowd_looks.gd")

var horde
var crowd := {}
## (which of the four frames it thinks in)
var beat := 0
var vel := Vector2.ZERO
var room := 0.75
var seat := {}
## (a flier: over the drop and the water too)
var flies := false
## (the caller: it keeps so many tiles off)
var holds_off := 0.0
## (bait: the steps of the way it still runs ahead of him: [now, to])
var lead: Array = []
## (which way round him it goes)
var goes_round := 1.0
## (how it comes in: horde.gd _spot; how long it takes, how far it is)
var way_in := {}
var _in_all := 0.0
const UP_RATE := 2.3
const Patient := preload("res://scripts/act2/patient.gd")
const FreePlace2 := preload("res://scripts/free_place.gd")
var _quick := 1.0
## (how far its picture is let down, picture pixels: in a bed painted lower: act2/patient.gd LOWER)
var low := 0.0
var _tile := -1
var runs := 0.0
## (its picture as last drawn: list, number, side)
var _shown := -1
var _acc := 0.0
var _good := Vector2.INF
## (its fall: {v, t, dur, high, wait, turn})
var flung := {}
var _down := false
var _gone := -1.0


func _ready() -> void:
	_sprite = Sprite2D.new()
	_sprite.centered = false
	add_child(_sprite)
	_good = world
	_set_place()
	_picture()


## Where it is drawn, `up` over the floor. IT IS SORTED BY THE HALF TILE IT STANDS IN (BAND, picture pixels down the screen), its picture still
## exactly where it stands: every tree and wall on the screen on a row of its own between two of them would else break the one draw they share
## (floor 9: 100 of them were 112 draws).
const BAND := 16.0


func _put(up: float) -> void:
	var y := (world.x + world.y) * 16.0
	var band := roundf(y / BAND) * BAND
	position = Vector2((world.x - world.y) * 32.0, band)
	_sprite.position = Vector2(0.0, y - band - up) + shoved


func _set_place() -> void:
	_put(_lift + 2.0 * pop - low + _air())


## (a flier's height, picture pixels: lower as it strikes)
func _air() -> float:
	if not flies or dead:
		return 0.0
	return 20.0 + 5.0 * sin(_anim_t * 5.0 + id) if state != "windup" else 9.0


func _place() -> void:
	if mgr != null and mgr.map != null and not mgr.map.height.is_empty():
		_lift = mgr.map.lift_at(world.x, world.y)
	_set_place()


func _show() -> void:
	_picture()


func _draw() -> void:
	pass


func cut_lights(_dark) -> void:
	pass


## (nothing over its head by a node of its own: its bar is drawn with all the others': crowd_bars.gd)
func _shows_over() -> bool:
	return false


## (one drawn smaller than its kind is elsewhere has its head as much lower: horde.gd SMALL)
func _head() -> float:
	return super._head() * look


## (a trap's spikes, a dart: a share of a big one's life; one of the rabble is done with it)
func hurt(dmg: float) -> void:
	super.hurt(maxf(dmg, life))


## (a blow of his that left it standing is counted, for the checks: each is to fall at one)
func _take(dmg: float, el: String, crit: bool, heavy: bool, front: Array, poison: bool, dot: bool, skill := -1) -> void:
	super._take(dmg, el, crit, heavy, front, poison, dot, skill)
	if not dead and skill >= 0 and not dot and not poison and horde != null:
		horde.seen["held"] = int(horde.seen["held"]) + 1


func _picture() -> void:
	# (painted anew: whose pictures it is shown in, and its colours: crowd_looks.gd)
	var art = Looks2.art_of(self)
	if (art.near and not art.whole()) or art.lazy:
		art.fetch()
		_shown = -1
		Ink.wear(_sprite, null)
		return
	var list := _list
	var held := frozen_t > 0.0 and not dead
	if held:
		list = "idle"
	if not art.has(list) and art != self.art:
		list = "idle"
	var n: int = art.count(0, list)
	if n == 0:
		return
	var i := int(_anim_t * art.fps(list))
	i = 0 if held or state == "sleep" else (i % n if list == "walk" or list == "idle" else mini(i, n - 1))
	var side: Array = art.side_of(face.x, face.y)
	var key: int = hash(list) * 64 + i * 32 + int(side[0]) * 2 + (1 if side[1] else 0)
	if key == _shown:
		return
	_shown = key
	var f: Dictionary = art.frame(face.x, face.y, list, i)
	_lit_f = f
	Looks2.ink(self, _sprite)
	Ink.wear(_sprite, f["tex"])
	_sprite.offset = f["offset"]
	_sprite.flip_h = f["flip"]
	_sprite.scale = Vector2.ONE * float(f["scale"]) * look
	_sprite.region_enabled = false


## What the effects are told of a blow on it: of a sweep through many, a few numbers and marks a frame, not one each.
func _tell(e: Dictionary) -> void:
	if str(e.get("t", "")) == "hit" and horde != null and not horde.may_tell():
		return
	super._tell(e)


func step(dt: float, hero) -> void:
	if dead:
		_fall(dt)
		return
	if cut_still > 0.0:
		cut_still = maxf(0.0, cut_still - dt)
		vel = Vector2.ZERO
		return
	if state == "sleep":
		_picture()
		if horde.beat == beat and seen and world.distance_squared_to(hero.world) < 10.5:
			horde.wake(crowd)
		return
	_acc += dt
	_anim_t += dt * _tk
	if state == "rise":
		_anim_t += dt * _tk * (_quick - 1.0)
		_come_in(dt)
		return
	if _flash > 0.0:
		_flash = maxf(0.0, _flash - dt)
		var sided: bool = hero != null and is_instance_valid(hero) and hero.fx != null and hero.fx.Kit.ON
		_sprite.self_modulate = Color(2.4, 2.4, 2.4) if _flash > 0.0 and not sided else Color.WHITE
		if sided:
			StruckSide.show(self, _sprite, hero.world)
	# (a boss's entrance holds the hero: it gives way and looks on, as every other does: scene_safe.gd)
	if SceneSafe.stand_by(self, dt):
		vel = Vector2.ZERO
		_place()
		_picture()
		return
	if not thrown.is_empty():
		_fly(dt)
		if horde.beat == beat:
			_think(hero)
		_picture()
		return
	if horde.beat == beat:
		_think(hero)
	if vel != Vector2.ZERO:
		_walk_on(vel * dt * _tk)
	elif flies:
		_set_place()
	_picture()


## Nothing low in the way to `p`, `l` tiles off, that it would see over and run against (the next three tiles of it).
func _floor_to(p: Vector2, l: float) -> bool:
	if flies:
		return true
	var map = mgr.map
	var w: int = map.w
	var on := (p - world) / l * 0.45
	var q := world
	for i in mini(7, int(l / 0.45)):
		q += on
		if map.walk[int(q.y) * w + int(q.x)] == 0:
			return false
	return true


## So far on, along a wall where it meets one; never over a ledge.
var _held_up := 0.0

func _walk_on(d: Vector2) -> void:
	var was := world
	_walk(d)
	if not flies and world.distance_squared_to(was) < d.length_squared() * 0.06:
		_held_up = 0.7


func _walk(d: Vector2) -> void:
	var x := world.x + d.x
	var y := world.y + d.y
	if _may(x, y):
		world = Vector2(x, y)
	elif _may(x, world.y):
		world.x = x
	elif _may(world.x, y):
		world.y = y
	elif not flies and mgr.map.walk[int(world.y) * int(mgr.map.w) + int(world.x)] == 0:
		# (it stands in a solid: free_place.gd)
		world = FreePlace2.loose(self, d.length(), 0.2)
		_good = world
	if not mgr.map.height.is_empty():
		_lift = mgr.map.lift_at(world.x, world.y)
	_set_place()


func _may(x: float, y: float) -> bool:
	var map = mgr.map
	var w: int = map.w
	var i := int(y) * w + int(x)
	if map.walk[i] == 0 or map.shut[i] != 0:
		return flies and map.drop_at(int(x), int(y))
	if map.step.is_empty():
		return true
	var o := int(world.y) * w + int(world.x)
	return i == o or flies or map.may_overlap(o % w, o / w, int(x), int(y))


## HOW IT COMES IN (`s`, horde.gd _spot).
func comes(s: Dictionary) -> void:
	way_in = s
	state = "rise"
	var list := ""
	match str(s["how"]):
		"ground":
			list = "crawl"
		"scree":
			list = "emerge"
		"beds", "ink":
			list = "rise"
	_quick = 1.0
	if list != "" and art.has(list):
		_set_list(list, true)
		_t = art.length(list)
		if str(s["how"]) == "beds":
			# (up in a second, as the Physician's patients: act2/ph_hall.gd UP_RATE)
			_quick = UP_RATE
			_t /= _quick
	else:
		_set_list("walk", true)
		_t = maxf(0.4, (s["from"] as Vector2).distance_to(s["out"]) / maxf(1.0, speed)) if str(s["how"]) in ["wood", "corn", "hedge", "mirror"] else 0.62
	_in_all = _t
	if s.has("face"):
		face = s["face"]
	elif (s["from"] as Vector2).distance_to(s["out"]) > 0.05:
		face = ((s["out"] as Vector2) - s["from"]).normalized()


## (sleepers) It lies as the first picture of its coming out: a pile of chips, one in his bed.
func sleeps() -> void:
	state = "sleep"
	_anim_t = 0.0


func gets_up(wait: float) -> void:
	if state != "sleep":
		return
	state = "rise"
	_anim_t = -wait
	_t = _in_all + wait


func wake_up() -> void:
	if state == "sleep":
		horde.wake(crowd)
		if state == "sleep":
			gets_up(0.0)


## (bait) It runs ahead of him along his way, from step `a` of it to step `b`.
func leads(a: int, b: int) -> void:
	lead = [a, b]


func _come_in(dt: float) -> void:
	_t -= dt
	var k := clampf(1.0 - _t / maxf(0.01, _in_all), 0.0, 1.0)
	if _anim_t < 0.0:
		return
	var how := str(way_in.get("how", ""))
	var a: Vector2 = way_in.get("from", world)
	var b: Vector2 = way_in.get("out", world)
	if how == "beds" and _list == "rise":
		# (his feet on the floor, then up and off the bed: act2/patient.gd RISE; over its iron, not behind it, till then)
		low = Patient.lower(mgr) * (1.0 - clampf((k * 2.3 - 0.7) / 0.62, 0.0, 1.0))
		k = clampf((k * 2.3 - 1.32) / 0.64, 0.0, 1.0)
		_sprite.z_index = 1 if k < 0.3 else 0
	world = a.lerp(b, k)
	_picture()
	_set_place()
	_sprite.self_modulate = Color.WHITE
	match how:
		"wood", "corn", "hedge", "mirror":
			_sprite.self_modulate = Color("#10141c").lerp(Color.WHITE, clampf(k * 1.4, 0.0, 1.0))
			_sprite.self_modulate.a = clampf(k * 3.0, 0.0, 1.0)
		"water", "lip", "dark", "grass":
			# (up from below: what is still under is not drawn)
			_shown = -1
			_up(k)
			_sprite.self_modulate = (Color("#0a0812") if how == "dark" else Color("#7aa0a8") if how == "water" else Color("#5a7a48") if how == "grass" else Color("#8a8078")).lerp(Color.WHITE, k)
	if _t <= 0.0:
		_sprite.self_modulate = Color.WHITE
		_shown = -1
		state = "chase"
		world = b
		_good = world
		_cd = randf_range(0.1, 0.6)
		_set_list("walk")
		_place()


## Its picture's top `k` of it, let down by what is still under.
func _up(k: float) -> void:
	if _sprite.texture == null:
		return
	var size: Vector2 = _sprite.texture.get_size()
	var off: Vector2 = _lit_f["offset"]
	var above := roundf(-off.y * k)
	_sprite.visible = above > 1.0
	_sprite.region_enabled = true
	_sprite.region_rect = Rect2(0, 0, size.x, minf(size.y, above))
	_sprite.offset = Vector2(off.x, -above)
	if k >= 1.0:
		_sprite.region_enabled = false
		_sprite.offset = off


func _think(hero) -> void:
	var t := _acc
	_acc = 0.0
	if hex_t > 0.0:
		hex_t = maxf(0.0, hex_t - t)
	if still_t > 0.0:
		still_t = maxf(0.0, still_t - t)
	if bind_t > 0.0:
		bind_t = maxf(0.0, bind_t - t)
	if bind_again > 0.0:
		bind_again = maxf(0.0, bind_again - t)
	if snare_again > 0.0:
		snare_again = maxf(0.0, snare_again - t)
	struck_t += t
	_tk = time_of()
	if _afflicted(t):
		vel = Vector2.ZERO
		_shown = -1
		_place()
		return
	if mgr.fx != null and mgr.fx.get("w7") != null and (last_skill >= 0 or Ink.base(_sprite.material) != null):
		mgr.fx.w7.look_on(self, _sprite)
	if bind_t > 0.0:
		vel = Vector2.ZERO
	t *= _tk
	_cd -= t
	if not mgr.decoys.is_empty() or _decoy_swing:
		vel = Vector2.ZERO
		if _drawn_to_decoy(t, _reach()):
			_set_place()
			return
	var to: Vector2 = hero.world - world
	var dist := to.length()
	var on: Vector2 = to / dist if dist > 0.01 else face
	# (a kind of the crowd with ways of its own: junglefolk/finback.gd)
	if _own(hero, t, dist, on):
		return
	match state:
		"windup":
			_t -= t * wind_chill()
			face = on
			vel = Vector2.ZERO
			if _t <= 0.0:
				state = "recover"
				_t = RECOVER
				_cd = clampf(float(def["cooldown"]), 1.0, 1.8) * randf_range(0.9, 1.3)
				_blow(hero, dist, _far(), 1.0)
			return
		"recover":
			_t -= t
			if _t <= 0.0:
				state = "chase"
			return
	if not hero.alive:
		vel = Vector2.ZERO
		_set_list("idle")
		return
	if runs > 0.0:
		_run_off(t, on, dist)
		return
	var full: float = speed * slow() * nettle_k * horde.pace(crowd)
	var way := Vector2.ZERO
	var slows := 1.0
	var at_him: bool = not seat.is_empty() and int(seat["ring"]) == 0
	if horde.holds:
		# (a rift is open: it draws off, and waits)
		way = -on if dist < 8.0 else Vector2.ZERO
	elif not lead.is_empty():
		way = _ahead(dist)
		slows = 1.12
	elif holds_off > 0.0:
		way = -on if dist < holds_off - 0.8 else (horde.way(world) if dist > holds_off + 1.2 else Vector2(-on.y, on.x) * goes_round * 0.4)
	elif ClassWords.cannot_target(self, hero):
		pass
	elif not seat.is_empty():
		# TO ITS PLACE: round him, never through him, and slower the nearer it is
		var p: Vector2 = seat["at"]
		var g := p - world
		var l := g.length()
		if l > 0.16:
			var r: float = seat["r"]
			if dist < r + 1.6 and l > 0.9:
				var a := (-on).angle()
				var turn := angle_difference(a, (p - hero.world).angle())
				if absf(turn) > 2.2:
					turn = absf(turn) * goes_round
				way = Vector2(on.y, -on.x) * clampf(turn * dist, -1.0, 1.0) * -1.0 - on * clampf((r - dist) * 1.6, -1.0, 1.0)
				if way.length() > 1.0:
					way = way.normalized()
			elif l < 0.7 or mgr.sees(world, p) and _floor_to(p, l):
				way = g / l
			else:
				way = horde.way(world)
			slows = clampf(l * 1.6, 0.25, 1.0) if not at_him else clampf(l * 2.4, 0.4, 1.0)
	elif dist > 7.4 or not mgr.sees(world, hero.world):
		way = horde.way(world)
		if way == Vector2.ZERO:
			way = on
	elif dist > 3.4:
		# (no place for it, he stands where few can come at him: on to him all the same, it does not hang back where his blows do not reach)
		way = horde.way(world)
		if way == Vector2.ZERO:
			way = on
		slows = 0.7
	else:
		# (no place for it yet: it goes round, further out)
		way = Vector2(-on.y, on.x) * goes_round * 0.5
	if (at_him or dist < _reach() + 0.5) and _cd <= 0.0 and dist <= _reach() + HERO_R + 0.25 and lead.is_empty() and mgr.sees(world, hero.world) and horde.may_strike():
		state = "windup"
		_t = clampf(float(def["windup"]), 0.3, 0.8)
		_move = -1
		face = on
		vel = Vector2.ZERO
		_set_list("attack", true)
		return
	# (it ran against something low that it sees over, a bed, a table: a while by the floor's ways, round it)
	if _held_up > 0.0:
		_held_up -= t
		if dist > _reach() + 0.5 and lead.is_empty() and holds_off <= 0.0:
			var round_it: Vector2 = horde.way(world)
			if round_it != Vector2.ZERO:
				way = round_it
	var push: Vector2 = horde.push(self)
	vel = way * full * slows + push * 4.5
	var most := full * 1.35 + 0.4
	if vel.length() > most:
		vel = vel.normalized() * most
	# (never in him, never in another)
	var need := r * 0.8 + HERO_R
	if dist < need and dist > 0.01:
		vel = -on * 3.0
	if push.length() > 0.35 and thrown.is_empty():
		_walk_on(push.normalized() * minf(0.16, push.length() * room * 0.22))
	if bind_t > 0.0:
		vel = Vector2.ZERO
	if vel.length() > 0.4:
		face = vel.normalized() if dist > 1.7 and way != Vector2.ZERO else on
		_set_list("walk")
	else:
		vel = Vector2.ZERO
		face = on
		_set_list("walk" if flies else "idle")
	# (a wall that slants, a pier: back to where it last stood free)
	if flies or mgr.clear(world.x, world.y, 0.2):
		_good = world
	elif _good != Vector2.INF:
		var back := _good - world
		if back.length() > 1.2:
			_good = world
		else:
			vel = back * 5.0
			# (and not at the same edge again: a while by the floor's ways, which go by the middles of its tiles)
			_held_up = 0.7
	if not mgr.map.height.is_empty():
		_behind()


func _own(_hero, _t: float, _dist: float, _on: Vector2) -> bool:
	return false


## (on a floor with ledges: what stands behind raised ground cut off by it, as every monster is: monster.gd _place)
func _behind() -> void:
	if mgr.map != _relief_of:
		_relief_of = mgr.map
		_relief = HideClip.has_relief(mgr.map)
	if _relief:
		HideClip.apply(_sprite, HideClip.blocks(mgr.map, world.x, world.y, mgr.map.lift_at(world.x, world.y)))


## (bait) Which way: along his way to the boss, a few steps ahead of him, till it is where it leads him, or he has caught it.
func _ahead(dist: float) -> Vector2:
	var road: PackedInt32Array = horde.road
	if int(lead[0]) >= int(lead[1]) or int(lead[0]) >= road.size() or dist > 14.0:
		lead = []
		return Vector2.ZERO
	var i := road[int(lead[0])]
	var p := Vector2(i % int(mgr.map.w) + 0.5, i / int(mgr.map.w) + 0.5)
	if world.distance_to(p) < 0.8 or dist < 2.0 and p.distance_to(mgr.hero.world) < world.distance_to(p):
		lead[0] = int(lead[0]) + 1
	# (it waits for him a little)
	if dist > 7.5:
		return Vector2.ZERO
	return (p - world).normalized()


## The last of a big crowd, running: away from him, till he has lost sight of it; then it is gone.
func _run_off(t: float, on: Vector2, dist: float) -> void:
	runs -= t
	seat = {}
	var way: Vector2 = -on
	var best := -INF
	for k in 8:
		var d := Vector2.from_angle(k * TAU / 8.0)
		var p := world + d * 0.9
		if not mgr.map.passable(floori(p.x), floori(p.y)):
			continue
		var v: float = d.dot(-on) + 0.35 * d.dot(face)
		if v > best:
			best = v
			way = d
	face = way
	vel = way * speed * slow() * 1.15
	_set_list("walk")
	if (dist > 9.0 and not seen) or runs <= 0.0 and not seen:
		horde.gone(self)


# --- its fall ---

func _die() -> void:
	if dead:
		return
	vel = Vector2.ZERO
	if not seat.is_empty():
		seat["by"] = null
		seat = {}
	var was: Vector2 = world
	_sprite.region_enabled = false
	super._die()
	thrown = {}
	horde.fell(self, was)


## (monster.gd _die: its own cry left to horde.gd, one for the many)
func _death_sound() -> void:
	pass


## The fling of its fall: `v` tiles a second, `dur` in the air, `high` (game pixels) at its middle, `wait` before it begins.
func fling(v: Vector2, dur: float, high: float, wait: float) -> void:
	flung = {"v": v, "t": 0.0, "dur": dur, "high": high, "wait": wait, "turn": (1.0 if v.x - v.y > 0.0 else -1.0) * randf_range(0.5, 1.1), "hit": 0, "from": 20.0 if flies else 0.0}
	if v.length() > 0.1:
		face = -v.normalized()
	_sprite.self_modulate = Color(2.4, 2.4, 2.4)


func _fall(dt: float) -> void:
	_dead_for += dt
	if flung.is_empty():
		return
	if float(flung["wait"]) > 0.0:
		flung["wait"] = float(flung["wait"]) - dt
		return
	var t: float = float(flung["t"]) + dt
	flung["t"] = t
	var dur: float = flung["dur"]
	# (its fall played as fast as it flies: he is down when he lands, not a second after it)
	_anim_t += dt * maxf(1.0, art.length("die") / (dur + 0.2))
	if t < dur + 0.18:
		var air := clampf(t / dur, 0.0, 1.0)
		var v: Vector2 = flung["v"]
		var k := 1.0 if t < dur else 0.35
		var p := world + v * dt * k
		var map = mgr.map
		var open: bool = map.passable(floori(p.x), floori(p.y)) or map.drop_at(floori(p.x), floori(p.y))
		if open:
			world = p
		else:
			# (a wall: it strikes it and drops at its foot)
			flung["v"] = -v * 0.12
			if t < dur * 0.8:
				flung["t"] = dur * 0.8
				horde.thud(world)
		if not map.height.is_empty() and open and not map.drop_at(floori(world.x), floori(world.y)):
			_lift = map.lift_at(world.x, world.y)
		_put(_lift + 2.0 * float(flung["high"]) * 4.0 * air * (1.0 - air) + float(flung["from"]) * (1.0 - air))
		_sprite.rotation = float(flung["turn"]) * sin(PI * air) * minf(1.0, v.length() / 6.0)
		_sprite.self_modulate = Color.WHITE if t > 0.06 else Color(2.4, 2.4, 2.4)
		if t < dur and v.length() > 3.0 and int(flung["hit"]) < 3 and horde.beat == beat:
			flung["hit"] = int(flung["hit"]) + horde.bowl(self, v)
		_picture()
		return
	if not _down:
		_down = true
		_sprite.rotation = 0.0
		_put(_lift)
		if not mgr.map.passable(floori(world.x), floori(world.y)) and mgr.map.drop_at(floori(world.x), floori(world.y)):
			# (over the edge: it goes down past it)
			flung["over"] = true
	if flung.has("over"):
		_sprite.position.y += (300.0 + 900.0 * (t - dur)) * dt
		_sprite.self_modulate.a = clampf(1.0 - (t - dur - 0.18) / 0.45, 0.0, 1.0)
		if t > dur + 0.7:
			horde.rest(self)
		return
	# (down: what is left of it takes its place, horde.gd leave, and it is gone from there in an eighth of a second)
	if _gone < 0.0:
		if t < dur + 0.24:
			_picture()
			return
		_gone = 0.0
		horde.leave(self)
	_gone += dt
	_sprite.self_modulate.a = clampf(1.0 - _gone / 0.13, 0.0, 1.0)
	if _gone > 0.13:
		horde.rest(self)
