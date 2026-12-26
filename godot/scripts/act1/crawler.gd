## THE CLIFF CRAWLERS (floor 7), as the game fights them (game/act1_rules/crawler.ts RULES, CRAWLER, underLip, lipDepth, lipFor;
## render/act1_fx/crawler.ts). His doc's table: "A swipe; a grab that drags you toward the drop. They climb up over the lip of
## the ledge." His pick of 31 Oct 2026, “Yes, no drop-pushes (Recommended)”: its grab drags him back with it, not to the drop.
##   ITS WALK, a tripod: 1.4 tiles a second, half a second round, looping from its stand; as near as 1.1 tiles, off again
##     beyond 1.5.
##   THE CLAW SWIPE (its basic blow, within 1.7 tiles; list `attack`, 0.9 s): its front claw reared up at its left, whipped
##     across before it at 0.38 s: a hero in the strip -0.2 to 1.75 tiles before it and -0.45 to 1.2 to its left is struck, x1.
##   THE LEAP (within 1.6 tiles; list `leap`, 1.3 s; every 7 s, first 2.5 s after waking): its crouch, a ring on the floor where
##     it will come down (0.85 tiles before it, 0.8 round; the game's sweep ring), the spring, and at 0.72 s it lands ON him:
##     a hero within the ring (not in the air of his lunge) is struck, x1.3, and GRABBED ("Grabbed"): held, and as it hops back
##     from 0.82 s to 1.3 s dragged 1.6 tiles back the way it came, along the floor (the floor's edge stops him), the floor
##     scraped behind him.
##   IT CLIMBS UP OVER THE LIP: one that comes into the world within 5 tiles of the drop waits under the lip, on the floor at
##     the lip (a tile of the road with the drop beside it down the screen, the nearest, not where another waits), out of sight
##     and out of reach; woken, it waits its moment (up to 0.7 s, by its seed), then springs up over the lip onto the road (its
##     leap's picture, let down 18 game pixels under the floor's edge until it springs, from 0.35 s to 0.72 s), and fights.
extends "res://scripts/act1/act1.gd"

## THE GIANT CENTIPEDE (the owner's yes, 26 Dec 2026; src/art/jungle_centipede.ts, its moves src/art/troll_way_clips.ts, baked by tools/troll_way_beasts_bake.ts centipede into assets/junglefolk/),
## one creature on every floor, blue and yellow here on the mountain, painted truly from four sides; what it shares with those of a crowd: junglefolk/centipede_look.gd. Its life, its harm, its pace and the round of its blows are what they were:
##   ITS BITE (`attack`, 1.33 s): up, higher, a moment's stillness (the warning), and at 0.53 s all of it down, its pincers into the ground; there they stick, and it tears them out by 1.0 s: the
##     opening. (Its round of 1.9 s as before; the swipe's place, reach and harm; it no longer skitters back.)
##   THE HOLD (`leap`): it crouches, springs with its whole length onto the ring, its legs shut round him, and goes backward with him; its feet go as far as the floor does (HAUL).
##   ITS CLIMB (`climb`): straight up over the lip and down on its feet.
##   STRUCK (`reel` from before, `reel2` from behind); DEAD it curls up on its side (`die` to its left, `die2` to its right), a soft shade under all of it.
const Look := preload("res://scripts/junglefolk/centipede_look.gd")
## (the figure it is drawn from)
const DRAWN := Look.DRAWN


## The figure it is drawn from (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	return DRAWN if figure == "crawler" else figure


static func its_figure():
	return Look.figure()


## (RULES.gait)
## (half a round of its legs: it may stop at every half; its pictures are turned by the way it goes, _show)
const GAIT := {"pace": 1.4, "cycle": Look.ROUND / 2.0 / 1.4, "setOff": 0.0, "halt": 0.0, "stopAt": 1.1, "slack": 0.4, "trueBack": true}
## (CRAWLER)
const SWIPE := {"fwd": [-0.2, 1.75], "left": [-0.45, 1.2]}
const LEAP := {"hit": 0.72, "at": 0.85, "r": 0.8, "from": 0.82, "to": 1.3, "drag": 1.6}
const LIP := {"near": 5.0, "below": 18.0, "spring": [0.35, 0.72], "stagger": 0.7}
const ACTS := [
	{"id": "crawler:swipe", "clip": "attack", "long": 1.33, "hit": Look.BITES, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.57, "near": 0.0, "far": 1.7},
	{"id": "crawler:leap", "clip": "leap", "long": 1.3, "hit": 0.72, "dmg": 1.3, "cooldown": 7.0, "first": 2.5, "after": 0.6, "near": 0.0, "far": 1.6},
	{"id": "crawler:climb", "clip": "climb", "long": 1.3, "hit": 0.72, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 0.0, "forced": true},
]
const CLIMB := 2
const HAUL := {"from": 0.82, "to": 1.26, "tiles": 1.6, "ramp": 0.25}
## (the colour of "Grabbed")
const GRABBED := Color("#ff8a80")


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## Its lists (monsters.gd load_floor).
static func lists_of() -> Dictionary:
	return Look.lists_of()


## retreatShare (art/centipede.ts): how much of the way back it has gone, `u` 0 to 1 through its time: its speed rising, held,
## falling.
static func retreat_share(u: float, r: float = 0.25) -> float:
	var v := clamp01(u)
	if v < r:
		return v * v / (2.0 * r * (1.0 - r))
	if v > 1.0 - r:
		return 1.0 - (1.0 - v) * (1.0 - v) / (2.0 * r * (1.0 - r))
	return (v - r / 2.0) / (1.0 - r)


## (keep: `hid` 1 while it waits under the lip, 2 as it climbs up; `wait` before it climbs; `ix`, `iy` the way in from the
## drop; `grab` 1 while it holds the hero, the way it drags him (`gx`, `gy`) and where it grabbed him (`ox`, `oy`))
func spawned(m) -> void:
	# (no two of a pack at one pace: six of a hundred about the kind's own)
	m.speed *= lerpf(0.94, 1.06, _own(m, 0.31))
	a1 = {"hid": 0, "wait": 0.0, "ix": 0.0, "iy": 0.0, "grab": 0, "gx": 0.0, "gy": 0.0, "ox": 0.0, "oy": 0.0, "stay": 0}
	var lip := _lip_for(m)
	if lip.is_empty():
		return
	m.world = Vector2(lip["x"], lip["y"])
	m.face = Vector2(lip["ix"], lip["iy"])
	a1["hid"] = 1
	a1["ix"] = lip["ix"]
	a1["iy"] = lip["iy"]
	# (its pack comes up one after another: each its own moment, by its own seed)
	a1["wait"] = float(LIP["stagger"]) * fmod(m.own_seed * 7.31, 1.0)


## lipFor: where one that comes into the world near the drop waits: on the floor at the lip, a tile of the road with the drop
## beside it down the screen (so the cliff's face it springs up from faces the camera), the nearest to where it was put, and not
## where another of them waits. Empty: not near the drop. (On the Ledge Road every pit is the drop: act1_layout.ts.)
func _lip_for(m) -> Dictionary:
	var map = m.mgr.map
	var near: float = LIP["near"]
	var taken: Array = []
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.kind == "crawler" and o.h2 != null and int(o.h2.a1.get("hid", 0)) == 1:
			taken.append(o.world)
	var best := {}
	var bd := near
	for ty in range(floori(m.world.y - near), floori(m.world.y + near) + 1):
		for tx in range(floori(m.world.x - near), floori(m.world.x + near) + 1):
			if map.tile(tx, ty) != map.FLOOR or not map.walkable(tx, ty) or (not map.cut.is_empty() and map.cut[ty * map.w + tx] != 0):
				continue
			var px: bool = map.tile(tx + 1, ty) == map.PIT
			var py: bool = map.tile(tx, ty + 1) == map.PIT
			if not px and not py:
				continue
			var q := Vector2(tx + 0.5, ty + 0.5)
			var d: float = q.distance_to(m.world)
			if d >= bd or not m.mgr.clear(q.x, q.y, 0.42):
				continue
			var crowded := false
			for w in taken:
				crowded = crowded or w.distance_to(q) < 1.1
			if crowded:
				continue
			var i := Vector2(-1.0 if px else 0.0, -1.0 if py else 0.0).normalized()
			bd = d
			best = {"x": q.x, "y": q.y, "ix": i.x, "iy": i.y}
	return best


## (under the lip, awake: it waits its moment, then springs: `forced`)
func tick(_m, dt: float, _dist: float, _hero) -> bool:
	if int(a1.get("hid", 0)) != 1:
		return false
	a1["wait"] = float(a1["wait"]) - dt
	return float(a1["wait"]) > 0.0


func forced(_m) -> int:
	return CLIMB if int(a1.get("hid", 0)) == 1 and float(a1["wait"]) <= 0.0 else -1


func start(m, a: Dictionary, _hero) -> void:
	if a["id"] == "crawler:climb":
		# (it springs up the way in from the drop, not at the hero)
		m.face = Vector2(a1["ix"], a1["iy"])
		act["hand"] = hand_of(true, m.face, m.art)
		a1["hid"] = 2
	elif a["id"] == "crawler:leap":
		# (its ring where it will come down, and the scrape of what it drags: marks.gd)
		peril(m, "crawler:leap", m.world, {"dur": 1e9})
	a1["grab"] = 0
	# (WHERE IT CANNOT GO BACK, the drop or a wall behind it (as it so often is, come up over the lip): it holds him where it is, its feet still: `leapStay`; he is dragged as the leap drags him)
	a1["stay"] = 0
	a1["went"] = 0.0
	if a["id"] == "crawler:leap" and not way_back(m, m.face, float(HAUL["tiles"])):
		a1["stay"] = 1
		m._set_list("leapStay", true)


## It goes back `tiles` from the way `f`, as far as the floor lets it (`went`: how far it has gone back in this move).
func _back(m, f: Vector2, tiles: float) -> void:
	var was: Vector2 = m.world
	slide(m, -f * tiles)
	a1["went"] = float(a1.get("went", 0.0)) + (was - m.world).dot(f)


## Whether the floor lets it go `tiles` back from the way `f` (it, as wide as it is, never over the drop nor into a wall).
static func way_back(m, f: Vector2, tiles: float) -> bool:
	var rr := minf(m.r, 0.42)
	for k in range(1, 7):
		var p: Vector2 = m.world - f * tiles * k / 6.0
		if not m.mgr.clear(p.x, p.y, rr):
			return false
	return true



## (broken off: what its end puts right, put right: act1.gd broken)
func broken(m, a: Dictionary, hero) -> void:
	end(m, a, hero)

func end(_m, a: Dictionary, hero) -> void:
	if a["id"] == "crawler:climb":
		a1["hid"] = 0
	if int(a1["grab"]) != 0:
		a1["grab"] = 0
		hero.held = 0.0


func died(m) -> void:
	if int(a1.get("grab", 0)) != 0 and m.mgr.hero != null:
		m.mgr.hero.held = 0.0


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match a["id"]:
		"crawler:swipe":
			if crossed(t0, t1, 28.0 / 30.0):
				Look.breaks(m, Look.jaws(m), 3, 12.0)
				Look.voice(m, "out")
			if not crossed(t0, t1, a["hit"]):
				return
			Look.breaks(m, Look.jaws(m), 5, 22.0)
			Look.voice(m, "bite")
			var r := rel(m, hero)
			if r.x >= SWIPE["fwd"][0] and r.x <= SWIPE["fwd"][1] and r.y >= SWIPE["left"][0] and r.y <= SWIPE["left"][1]:
				blow(m, hero, a["dmg"])
			hero.kick(1.0)
		"crawler:leap":
			if int(a1.get("stay", 0)) == 0 and t1 > float(HAUL["from"]) and t0 < float(HAUL["to"]):
				# THE HAUL BACK: back the way it drags him, as far as it drags him, its picture's feet carrying it
				var hs: float = float(HAUL["to"]) - float(HAUL["from"])
				var hb := float(HAUL["tiles"]) * (retreat_share((t1 - float(HAUL["from"])) / hs, HAUL["ramp"]) - retreat_share((t0 - float(HAUL["from"])) / hs, HAUL["ramp"]))
				_back(m, m.face, hb)
			if crossed(t0, t1, a["hit"]):
				# IT COMES DOWN ON HIM, and grabs what it comes down on
				var p := beside(m.world, m.face, act["hand"], LEAP["at"], 0.0)
				if hero.world.distance_to(p) <= float(LEAP["r"]) and open_to(hero):
					blow(m, hero, a["dmg"])
					a1["grab"] = 1
					a1["ox"] = hero.world.x
					a1["oy"] = hero.world.y
					# (back with it as it hops back, never toward the drop)
					a1["gx"] = -m.face.x
					a1["gy"] = -m.face.y
					hero.held = float(LEAP["to"]) - t1 + 0.05
					word(m, hero, "Grabbed", GRABBED)
				hero.kick(4.0)
				Look.breaks(m, p, 4, 18.0)
				Look.voice(m, "bite")
			if int(a1["grab"]) != 0 and t1 > float(LEAP["from"]):
				# THE DRAG, as it hops back, along the floor (the edge stops him: he cannot go over)
				if not hero.alive:
					a1["grab"] = 0
					return
				var step := float(LEAP["drag"]) * (minf(t1, LEAP["to"]) - maxf(t0, LEAP["from"])) / (float(LEAP["to"]) - float(LEAP["from"]))
				if step > 0.0:
					hero._slide(Vector2(a1["gx"], a1["gy"]) * step)
				hero.held = maxf(hero.held, 0.05)
				if t1 >= float(LEAP["to"]):
					a1["grab"] = 0
					hero.held = 0.0
		"crawler:climb":
			# (up over the lip: the scrape of its claws on the rock as it springs, and lands)
			if crossed(t0, t1, 0.35):
				Look.voice(m, "comes")
			if crossed(t0, t1, a["hit"]):
				hero.kick(1.0)
				Look.breaks(m, m.world, 3, 12.0)


func reachable(_m) -> bool:
	return int(a1.get("hid", 0)) == 0


## (lipDepth: let down under the floor's edge until it springs up over the lip)
func lift(m) -> float:
	var hid := int(a1.get("hid", 0))
	if hid == 0:
		return 0.0
	if hid == 1:
		return -float(LIP["below"])
	var t: float = act["t"] if act != null and acts()[act["i"]]["id"] == "crawler:climb" else 0.0
	return -float(LIP["below"]) * (1.0 - smooth((t - float(LIP["spring"][0])) / (float(LIP["spring"][1]) - float(LIP["spring"][0]))))


## ITS BITE DRAWN OVER HIM (the leech's latch's way, leech.gd over): while its pincers are down (0.5 to 0.93 s), and while its legs are shut round him in the hold (0.7 to 1.26 s), it is drawn over the hero, not
## hidden behind his legs.
const BITE_OVER := {"crawler:swipe": [0.5, 0.93], "crawler:leap": [0.7, 1.26]}


func over(m) -> float:
	if m.state != "act" or act == null:
		return 0.0
	var w = BITE_OVER.get(acts()[act["i"]]["id"])
	var t: float = act["t"]
	return 2.0 if w != null and t >= float(w[0]) and t < float(w[1]) else 0.0


## Its little red bar over its raised head.
func top(m) -> float:
	return Look.top(m)


## (a share, 0 to 1, that is its own: far from its neighbours' in the pack)
static func _own(m, salt := 0.0) -> float:
	return fposmod(m.own_seed * 7.31 + m.id * 0.618 + salt, 1.0)


## Its pictures by its rules, but its running, turned by the way it has gone; its running and its standing begun by each at a picture of its own.
func _show(m) -> void:
	super._show(m)
	if m._list == "walk":
		m._anim_t = (gt * float(GAIT["pace"]) / Look.ROUND + _own(m)) * Look.STEPS / Look.FPS
	elif m._list == "idle":
		m._anim_t = gt + _own(m) * 64.0 / Look.FPS


## (one waiting under the lip is not seen) Struck from behind it falls on its face, stunned it hangs there thrown back; dead, on its left side or its right, a soft shade under it.
var _behind := false
var _shade: Sprite2D = null


func shown(m) -> Dictionary:
	Look.ink(m)
	if m.dead:
		var list := "die" if int(m.id) % 2 == 0 else "die2"
		var i := int(m._anim_t * Look.FPS)
		if i >= 12 and _shade == null and m._lit_f.has("offset"):
			_shade = Look.shade(m.art.frame(m.face.x, m.face.y, list, 9999), 1.0)
			_shade.show_behind_parent = true
			m._sprite.add_child(_shade)
		if _shade != null and is_instance_valid(_shade):
			# (it lies where the picture's foot is, whatever that picture is scaled by)
			_shade.self_modulate.a = Look.DARK * clampf((m._anim_t - 0.4) * 4.0, 0.0, 1.0)
		var k := clampf((m._anim_t - 0.9) * 2.0, 0.0, 1.0)
		m._sprite.modulate = Color.WHITE.lerp(Look.COLD, k)
		return {"list": list, "i": i}
	if int(a1.get("hid", 0)) == 1:
		return {"hide": true}
	if m.struck_t < 0.05 and m.mgr.hero != null:
		_behind = (m.mgr.hero.world - m.world).dot(m.face) < 0.0
	if m.frozen_t > 0.0:
		return {}
	if m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty():
		return {"list": "reel2" if _behind else "reel", "i": 3}
	if m._list == "reel" and _behind:
		return {"list": "reel2", "i": int(m._anim_t * Look.FPS)}
	return {}


# --- its sounds (none while it runs) ---

func own_sound(m, id: String) -> bool:
	if id != "crawler:climb":
		Look.voice(m, "rear")
	return true


func own_voice(m, what := "") -> bool:
	if what == "hurt":
		Look.voice(m, "hurt")
	elif what == "death":
		Look.voice(m, "die")
	return true
