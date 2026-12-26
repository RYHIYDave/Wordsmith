## THE MIST WOLF'S FIGHT THOUGHT ANEW (drawn first: docs/audit/2026-12-23/wolf-fight/), in place of mistwolf.gd's five moves. WOLF_FIGHT, off;
## `--wolffight=1` (it needs WOLF_ANEW: its pictures are that figure's). THE FOG IS ITS BODY: where there is none it cannot be (act1/wolf_ground.gd).
##   IT WALKS (`prowl`) round the hero through its fog, slowly, its nose along the ground, and not onto ground that is cut bare; it can be struck.
##   IT LIES DOWN IN IT (`sink`) and is not there (`under`): nothing reaches it. What is seen is its wake, coming: always at least a second.
##   THE SNAP, half of all it does: from where the fog reaches nearest him; a hump first, then head and forequarters out of it, teeth; and fog again. Struck
##     while its head is out it TUMBLES, whole; where the ground under it is cut bare it cannot slip away, and lies there more than twice as long.
##   THE RING OF EYES: the fog stands up round him like a wall and grows dark; six eyes open in it one after another. One of them blinks and breathes smoke:
##     that one is the wolf. Any blow of his that cuts the fog there, and it falls out of its own wall; else it springs from it.
##     FROM HALF ITS LIFE IT SPRINGS TWICE: out of the eye that blinked, over him and through all of the ring into the wall on its far side (`through`), and
##     0.7 s later back out of there, its own two eyes flaring first (`again`, and then its `leap`). Struck in the first it falls, and there is no second.
##   WINDED (`winded`): its snap missed one who keeps away from it: it stands in the open a second and a half on spread legs, its sides going, its tongue out,
##     before it goes back.
##   THE HOWL: it goes to its rock, stands on it whole and cries; the fog comes down over the glade in one great wave, wolves running in it. It splits on
##     what stands in the glade and on ground that is cut bare since it cried (its cry closes all older cuts): there he is safe.
##   BY THE LEG: a snap that keeps hold of him. It drags him backwards, faster and faster, to the dark under the trees, where other eyes are. Struck twice
##     on the muzzle, or come over bare ground, it lets go. Gets it there with him, it hurts.
##   FROM HALF ITS LIFE the fog stands CHEST-HIGH: only its ears, its back and one smoking eye go through it. It comes from farther. But ground that is cut is
##     a trench now: it must cross it, and there all of it is seen, and can be struck.
##   ITS END: the wind (act1/wolf_looks.gd Ending).
##   WHERE IT FIGHTS the fog opens round it for two tiles, and all of it is seen; where it hides it is gone, and only two eyes are there (`_open`, `_stare`).
##   HOW IT SAYS WHERE IT WILL STRIKE (`_sign`): the fog draws back to the bare ground in the blow's own shape, embers along its rim, before it comes. Before its
##     wave: behind every stone and trunk a lee opens in the fog; there he is safe.
extends "res://scripts/act1/f9_boss.gd"

const WolfAnew := preload("res://scripts/act1/mistwolf_anew.gd")
const Ground := preload("res://scripts/act1/wolf_ground.gd")
const Looks := preload("res://scripts/act1/wolf_looks.gd")

static var WOLF_FIGHT := false

## Its walk, tiles a second; a round of its pictures. How far off him it keeps.
const PROWL := {"pace": 1.5, "round": 1.0, "near": 3.4, "far": 4.8, "least": 1.2, "most": 2.3}
const SINK := 0.4
## Under the fog: how fast, how long at least; how far before him it comes up (tiles); the hump before the snap, seconds.
const UNDER := {"pace": 6.5, "least": 1.05, "off": 3.95, "hump": 0.24, "sign": 0.5}
## (its picture's: src/art/mist_wolf_anew_moves.ts SNAP, TUMBLE) When its jaws shut, when it is gone; between which it can be struck; how far before it, and
## how far to either side, they reach (tiles).
const SNAP := {"shut": 0.24, "gone": 0.75, "from": 0.06, "to": 0.56, "far": 4.65, "back": -0.6, "wide": 0.68, "again": 0.45, "body": 1.8}
const TUMBLE := {"kick": 0.45, "up": 1.25, "long": 2.15, "lies": 0.35, "bare": 1.5, "thrown": 0.8}
## Fog thinner than this is bare ground to it.
const BARE := 0.42

## Its life, times what its floor gives it.
const LIFE := 0.74
const BITE := 0.75
## THE RING: how far off the wall stands, in how long it is up; when the first eye opens, and each after it; when it springs, and how long its eye flares
## before that; how near his blow must cut to it. THE LEAP out of it (its picture's LEAP): off, down, gone; how near it strikes; so hard.
const RING := {"r": 3.9, "high": 142.0, "up": 0.9, "first": 0.5, "each": 0.17, "spring": 4.0, "flare": 0.4, "near": 0.55, "bare": 0.7}
const LEAP := {"off": 0.12, "down": 0.44, "gone": 0.95, "near": 1.15, "blow": 0.9}
## The first of its two leaps: in the wall on the far side after so long; half so wide it strikes as it goes over. Then it is in there `wait`, its eyes flare the last `flare` of it.
const THROUGH := {"in": 0.74, "wide": 0.62, "wait": 0.7, "flare": 0.45}
## Winded: its snap over (so far into it), he farther off than this: it stands so long.
const WINDED := {"at": 0.52, "off": 2.3, "long": 1.5}
## THE HOWL (its picture's CRY): when it cries; when the wave starts; how fast it comes, tiles a second; how high; how far it goes; so hard, and shoves so far.
const CRY := {"from": 0.75, "long": 3.1, "wave": 1.0, "pace": 6.6, "high": 106.0, "off": 8.8, "far": 21.0, "wide": 11.5, "blow": 0.85, "shove": 1.6, "lee": 3.2}
## BY THE LEG: the bite of it; how far before it he lies; its pace as it begins and as it ends; blows on the muzzle that free him; how far at most; what
## the dark does; how long he is thrown back out of it.
const LEG := {"bite": 0.3, "off": 2.72, "from": 1.3, "to": 4.6, "in": 1.7, "blows": 2, "far": 8.0, "blow": 0.95, "toss": 0.45}
## FROM HALF ITS LIFE: how deep the fog lies, times; how far its body is down in it, game px; how much farther off it comes up, tiles; its pace over a trench.
const HIGH := {"deep": 2.2, "down": 24.0, "off": 0.45, "cross": 4.4}

## Hurt enough it does not stay to be hurt: so much of its life lost and it lies down in its fog (as it walks; as it lies there, on fog and on bare ground).
const ENOUGH := {"prowl": 0.03, "tumble": 0.1, "bare": 0.115}

var ph := "prowl"
var life_at := -1.0
## (it has had enough: thin as its fog as it gets up, and a blow goes through it)
var thin := false
## (a blow of his has landed since its last step: a blow that stuns it keeps it from stepping, and is not forgotten)
var hit_new := false
var quarter := 4
var quiet := 0.0
var pt := 0.0
## (how long this one lasts; which way round him it walks; where it is going under the fog, and from where)
var lasts := 2.0
var turn := 1.0
var done := false
var loops := 0.0
var trail: Array = []
var ground = null
## How often each was done and how often it struck (the checks').
var tally := {"snap": [0, 0], "ring": [0, 0], "found": [0, 0], "howl": [0, 0], "leg": [0, 0], "dark": [0, 0], "freed": [0, 0], "cross": [0, 0], "tumble": [0, 0], "bare": [0, 0], "again": [0, 0], "winded": [0, 0]}
## What it does next as it goes under: a snap between any two of the others.
var plan: Array = ["snap", "ring", "snap", "leg", "howl"]
var now := "snap"
## (the last of its three great ones)
var big_was := ""
## The ring: its middle, where its eyes are (world), which of them is it; and the wave, while it runs.
var mid := Vector2.ZERO
var eyes: Array = []
var it_is := 0
var wave := {}
## The leg: which way it goes, how far it has gone, blows on its muzzle since.
var drag := Vector2.ZERO
var gone_by := 0.0
var blows := 0
var far_off := 6.0
var dark: Array = []
var trail_ = null
## How far the fog has opened round it, 0 to 1; its two eyes, while nothing else of it is to be seen.
var open_ := 0.0
var stare: Array = []



func gait() -> Dictionary:
	return {"pace": 2.4, "cycle": 0.625, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.6, "trueBack": true}


func flash_k(_m) -> float:
	return 0.0


func own_voice(m, what := "") -> bool:
	if what == "death":
		m.get_tree().create_timer(0.15).timeout.connect(func() -> void: if is_instance_valid(m): m.mgr.sfx.play("wolfn_death", 0.0))
	return true


## HIS SOUNDS (docs/audit/2026-12-24/sounds/wolf/HOW.md), each made for its moment, at 0 dB: assets/sound/wolfn_*. `left`: begun so late that only the last `left` seconds of its `long` are heard.
func hear(m, name: String, db := 0.0, long := 0.0, left := 0.0) -> void:
	m.mgr.sfx.play("wolfn_" + name, db)
	var p = m.mgr.sfx.last_player
	if left > 0.0 and long > left and p != null and p.playing:
		p.seek(long - left)
	# (on his lake the crust cracks before it, quicker and quicker, and is cut off where the teeth shut: half a second long)
	if name == "come" and left > 0.0 and ground != null and ground.icy:
		m.mgr.sfx.play("wolfn_crust", 0.0)
		p = m.mgr.sfx.last_player
		if left < 0.5 and p != null and p.playing:
			p.seek(0.5 - left)


## (while its wall stands all else is far off: sfx.gd mix "*")
func _far_off(m, on: bool) -> void:
	_it = m
	var its: Dictionary = preload("res://scripts/fight_mix.gd").MIX["mistwolf"]
	if on:
		var all: Dictionary = its.duplicate()
		all["*"] = ["wolfn_", -6.0, 1700]
		m.mgr.sfx.mix = all
	elif m.mgr.sfx.mix.has("*"):
		m.mgr.sfx.mix = its


var _dragging = null
var _it = null
var _cried := -99.0


func struck_voice(m) -> void:
	hit_new = true
	# (it cries as each quarter of its life goes; struck otherwise, only its fog gives, and not at every blow: the fight's own clock)
	var left := ceili(4.0 * m.life / m.max_life)
	if left < quarter:
		quarter = left
		if m.mgr.sfx._clock - _cried > 6.0:
			_cried = m.mgr.sfx._clock
			hear(m, "hurt")
		quiet = 1.0


func reachable(m) -> bool:
	if thin:
		return false
	match ph:
		"under":
			return crossing
		"ring", "away", "again":
			return false
		"through":
			return pt >= 0.06 and pt <= float(THROUGH["in"]) - 0.06
		"sink", "rise":
			return pt < 0.25 if ph == "sink" else pt > 0.15
		"snap":
			return pt >= float(SNAP["from"]) and pt <= float(SNAP["to"])
		"leap":
			return pt >= 0.06 and pt <= 0.66
	return true


## (monsters.gd nearest: nobody's blow finds by itself what he must find with his eyes)
func unaimed(_m) -> bool:
	return ph == "ring" or ph == "away" or ph == "again"


## (sight.gd: on its rock and at the trees it stands where nobody walks: seen all the same, while he is in its glade)
func seen_by(m) -> bool:
	return ph != "ring" and ph != "away" and ph != "again" and ground != null and is_instance_valid(ground) and m.mgr.hero.world.distance_to(ground.home) < 13.0


## (monster.gd: no lower than this, whatever strikes it: it is gone into its fog before the rest of it lands)
func life_floor(m) -> float:
	if life_at < 0.0 or not (ph in ["prowl", "tumble", "sink"]):
		return -INF
	var k: float = ENOUGH["prowl" if ph != "tumble" else "bare" if fog_at(m.world) < BARE else "tumble"]
	var least: float = life_at - m.max_life * (k + 0.005)
	return least if least > m.max_life * 0.01 else -INF


func aloft(_m) -> bool:
	return ph in ["under", "snap", "ring", "away", "leap", "through", "again"] and not crossing


## (solid_place.gd: it stands in fog, and fog takes no shadow of it)
func shadeless() -> bool:
	return ground != null and is_instance_valid(ground) and ground.amount > 0.5


## How far in the second half it is, 0 to 1 (how high the fog has come).
func high() -> float:
	return clampf((ground.deep - 1.0) / (float(HIGH["deep"]) - 1.0), 0.0, 1.0) if ground != null and is_instance_valid(ground) else 0.0


## Its body let down into the deep fog (all of it seen where that is cut away); up on its rock.
func lift(m) -> float:
	if m.dead:
		return 0.0
	# (nothing to sink into on the ice: he stands on it, all of him)
	if ground != null and is_instance_valid(ground) and ground.icy and ph != "cry":
		return 0.0
	match ph:
		"prowl", "rise", "sink":
			return -float(HIGH["down"]) * high() * smoothstep(0.35, 0.8, fog_at(m.world))
		"cry":
			var up := smoothstep(0.0, 0.35, pt)
			if ground.icy:
				# (one leap up onto the block)
				return 46.0 * sin(PI * up) * (1.0 - 0.5 * up)
			return (20.0 if ground.rock != Vector2.INF else 0.0) * up - 40.0 * (1.0 - up)
	return 0.0


## It is never drawn over him: standing before him on the screen, it is drawn behind him all the same.
func over(m) -> float:
	var hero = m.mgr.hero
	if hero == null or m.dead or ph in ["cry", "leap", "through"]:
		return 0.0
	var d := Iso.to_screen(m.world.x - hero.world.x, m.world.y - hero.world.y)
	if d.y > -10.0 and d.y < 120.0 and absf(d.x) < (170.0 if ph == "snap" else 120.0):
		return -(d.y + 2.0) / 16.0
	return 0.0


func to(next: String, secs := 0.0) -> void:
	ph = next
	pt = 0.0
	life_at = -1.0
	thin = false
	lasts = secs
	done = false


func shown(m) -> Dictionary:
	var out := _shown(m)
	# (what of it is down in the deep fog is not drawn: monster.gd `cut`)
	if not m.dead and out.has("list") and lift(m) < -1.0 and ph != "cry":
		out["cut"] = 3.0
	return out


func _shown(m) -> Dictionary:
	if m.dead:
		return {"list": "last", "i": posmod(floori(Time.get_ticks_msec() * 0.008), 12)}
	if m.frozen_t > 0.0:
		return {}
	match ph:
		"prowl":
			# (its nose along the ground; in the deep fog its head up, or nothing of it were seen)
			if lift(m) < -5.0:
				return {"list": "walk", "i": posmod(floori(gt * m.art.count(0, "walk")), m.art.count(0, "walk"))}
			return {"list": "nose", "i": posmod(floori(gt * 20.0), 20)}
		"sink":
			return {"list": "sink", "i": floori(pt * 20.0)}
		"rise":
			return {"list": "sink", "i": 8 - floori(pt * 20.0)}
		"under":
			return {"list": "cross", "i": posmod(floori(pt * 20.0), 10)} if crossing else {"hide": true}
		"ring", "away", "again":
			return {"hide": true}
		"through":
			# (off; and stretched out over him all the way)
			var k := clampf((pt - 0.24) / (float(THROUGH["in"]) - 0.24), 0.0, 1.0)
			return {"list": "leap", "i": floori(pt * 30.0) if pt < 0.24 else 7 + floori(k * 3.0)}
		"winded":
			return {"list": "pant", "i": posmod(floori(pt * 20.0), 14)}
		"leap":
			return {"list": "leap", "i": floori(pt * 30.0)}
		"cry":
			return {"list": "cry", "i": mini(floori(pt * 20.0), 62)}
		"haul":
			return {"list": "haul", "i": posmod(floori(gt * 20.0), 16)}
		"toss":
			return {"list": "sink", "i": floori(pt * 20.0)}
		"snap":
			return {"list": "snap", "i": floori(pt * 30.0)}
		"tumble":
			# (it kicks as long as it lies)
			var k := float(TUMBLE["kick"])
			var span := float(TUMBLE["up"]) - k
			var s := pt
			if pt > k:
				var over := pt - k
				var whole := float(lasts) - k
				s = k + fmod(over, span) if over < whole else float(TUMBLE["up"]) + over - whole
			return {"list": "tumble", "i": floori(s * 20.0)}
	return {}


func spawned(_m) -> void:
	to("prowl", 1.2)


func died(m) -> void:
	_fog(m)
	_let_go(m, m.mgr.hero)
	_shut()
	wave = _wave_over()
	_stare(m, false)
	if trail_ != null and is_instance_valid(trail_):
		trail_.queue_free()
	if ground == null:
		return
	ground.fresh()
	# (it stands there, side on to us and to him, and looks)
	var d := Iso.to_screen(m.mgr.hero.world.x - m.world.x, m.mgr.hero.world.y - m.world.y)
	m.face = Vector2(1, 0) if d.x >= 0.0 else Vector2(0, 1)
	var e = load("res://scripts/snow/wolf_end.gd").new() if ground.icy else Looks.Ending.new()
	e.m = m
	e.ground = ground
	e.hero = m.mgr.hero
	ground.add_child(e)


func broken(_m, _a: Dictionary, _hero) -> void:
	pass


func _fog(m):
	if ground == null or not is_instance_valid(ground):
		ground = Ground.of(m)
	return ground


func fog_at(p: Vector2) -> float:
	return ground.at(p) if ground != null and is_instance_valid(ground) else 1.0


## (mistwolf_anew.gd hold: while the hero is near) Its walk from the side it is seen from and those beside it, its snap from where it goes; its fall once low.
func holds(m) -> void:
	_fog(m)
	# (no ring of dots under it: it goes under the fog, and stands on a rock: shadows.gd)
	m.set_meta("own_ring", true)
	for turn_ in ([0.0, 0.785, -0.785] if ph == "prowl" or ph == "rise" else [0.0]):
		var f: Vector2 = m.face.rotated(turn_)
		m.art.want("walk" if high() > 0.2 else "nose", m.art.side_of(f.x, f.y)[0])
	var d: Vector2 = m.mgr.hero.world - (_along(path, 1.0, m.mgr.hero.world) if ph == "under" else m.world)
	if ph == "under" or ph == "sink":
		m.art.want("snap", m.art.side_of(d.x, d.y)[0])
	elif ph == "snap":
		m.art.want("pant", m.art.side_of(m.face.x, m.face.y)[0])
		var f: Vector2 = Stoker.FRAMES[Stoker.nearest_frame(m.face)]["f"]
		m.art.want("tumble", m.art.side_of(f.x, f.y)[0])
	elif ph in ["ring", "leap", "through", "again"]:
		m.art.want("leap", m.art.side_of(d.x, d.y)[0])
	if ph in ["ring", "haul", "leap", "through", "again"] or high() > 0.0 and ph == "under":
		# (its tumble from the one of the floor's four ways it would go over)
		var f: Vector2 = Stoker.FRAMES[Stoker.nearest_frame(d if ph != "under" else m.face)]["f"]
		m.art.want("tumble", m.art.side_of(f.x, f.y)[0])
	if now == "howl" or (not plan.is_empty() and plan[0] == "howl"):
		for f in [Vector2(1, 0), Vector2(0, 1)]:
			m.art.want("cry", m.art.side_of(f.x, f.y)[0])
	if not wave.is_empty() or ph == "cry" or ph == "away":
		m.art.want("rush", m.art.side_of(m.face.x, m.face.y)[0] if wave.is_empty() else m.art.side_of(wave["way"].x, wave["way"].y)[0])
	if now == "leg":
		m.art.want("haul", m.art.side_of(d.x if ph != "haul" else m.face.x, d.y if ph != "haul" else m.face.y)[0])
	if high() > 0.0 and ph == "under":
		m.art.want("cross", m.art.side_of(m.face.x, m.face.y)[0])
	if m.life < m.max_life * 0.2:
		for f in [Vector2(1, 0), Vector2(0, 1)]:
			m.art.want("last", m.art.side_of(f.x, f.y)[0])


func ok(m, p: Vector2) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y)) and m.mgr.clear(p.x, p.y, 0.4, false)


func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	m._cd = 0.5
	# (its head and its neck are far out before it as it snaps, and as it drags him: a blow finds it there)
	if own_r < 0.0:
		own_r = m.r
	m.r = own_r + (float(SNAP["body"]) if ph in ["snap", "haul"] else 0.0)
	m.state = "chase"
	act = null
	_fog(m)
	if ground != null:
		ground.fresh()
	quiet -= dt
	var was := pt
	pt += dt * (1.0 if ph == "tumble" else m.wind_chill())
	var d: Vector2 = hero.world - m.world
	if life_at < 0.0:
		life_at = m.life
	match ph:
		"prowl":
			_prowl(m, dt, hero, d)
		"sink":
			if pt >= SINK:
				_next(m, hero)
		"rise":
			if pt >= SINK:
				turn = _toward_us(m, hero)
				to("prowl", randf_range(PROWL["least"], PROWL["most"]))
		"under":
			_under(m, dt, hero)
		"ring":
			_ring(m, was, dt, hero)
		"leap":
			_leap(m, was, dt, hero)
		"through":
			_through(m, was, hero)
		"again":
			_again(m, was, hero)
		"winded":
			_winded(m, was)
		"away":
			_away(m, dt, hero)
		"cry":
			_cry(m, was, dt, hero)
		"haul":
			_haul(m, dt, hero)
		"toss":
			_toss(m, dt, hero)
		"snap":
			_snap(m, was, dt, hero)
		"tumble":
			_tumble(m, dt, hero)
	if ph != "under" and ph != "away":
		trail.clear()
	if ground != null and ground.icy:
		_ice(m, hero)
	if ph != "under":
		crossing = false
	if ground != null:
		_wave(m, dt, hero)
		# (he wades in it to the chest, no deeper: it is parted about him, and before him)
		if high() > 0.0:
			ground.part(hero.world + Vector2(0.55, 0.55), 1.7, 0.42 * high())
		# (from half its life the fog comes up)
		if m.life < m.max_life * 0.5 and ground.deep < float(HIGH["deep"]):
			if ground.deep <= 1.0:
				hear(m, "wall", 1.0)
				hero.kick(4.0)
			ground.deep = minf(float(HIGH["deep"]), ground.deep + dt * 0.5)
		var dark_ := (0.8 if ground.icy else 1.0) if ph in ["ring", "through", "again"] else 0.24 if ph == "cry" or not wave.is_empty() else 0.72 * smoothstep(0.15, 0.8, gone_by / maxf(1.0, far_off)) if ph == "haul" else 0.0
		ground.dusk = move_toward(ground.dusk, dark_, dt * (1.4 if dark_ > 0.0 else 2.2))
		_eye(m, hero)
		_own_colours(m)
		_smoke(m, dt)
		_open(m, dt)
		_stare(m, (ph == "under" and not crossing and pt > 0.12) or ph == "away" and pt < lasts - 0.2)
	hit_new = false
	m._set_list("idle")


## WHERE IT FIGHTS THE FOG OPENS ROUND IT, two tiles; down in the deep of its second half only as it comes out.
func _open(m, dt: float) -> void:
	var to_ := 0.0
	match ph:
		"prowl", "rise":
			to_ = 1.0 - 0.9 * high()
		"snap", "tumble", "leap", "haul", "through", "winded":
			to_ = 1.0
	# (down in the deep: it goes through it like a fin, the fog heaped before its breast and falling away behind)
	if ph == "prowl" and high() > 0.05:
		ground.hump(m.world + Vector2(0.55, 0.55) + m.face * 0.5, 1.6, 0.7, 24.0 * high(), Vector2(0.7071, -0.7071))
	open_ = move_toward(open_, to_, dt * (6.0 if ph in ["snap", "leap", "tumble"] else 2.6))
	if open_ > 0.01:
		ground.part(m.world, 2.75, open_)


## The place's night lies over whoever stands in it, blue: the wolf keeps the colours its page has, or its black is a blue and its smoke is violet.
func _own_colours(m) -> void:
	if m._sprite != null and m.frozen_t <= 0.0:
		var c: Color = m._sprite.modulate
		m.modulate = Color(lerpf(1.0, 1.0 / maxf(0.3, c.r), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.g), 0.85), lerpf(1.0, 1.0 / maxf(0.3, c.b), 0.85), m.modulate.a)


## THE PICTURE IS NEARER WHILE IT IS NEAR HIM, by a quarter, and lies between the two of them; nearer yet in its ring of eyes. Off him, or on its rock, as far off as ever.
const NEAR := {"fight": 1.28, "ring": 1.36, "at": 5.4, "off": 8.0}


func _eye(m, hero) -> void:
	if not hero.alive or ph == "cry" or ph == "away" or not wave.is_empty():
		return
	var far: float = m.world.distance_to(hero.world)
	var k: float = (1.18 if ground.icy else float(NEAR["ring"])) if ph in ["ring", "through", "again"] else lerpf(NEAR["fight"], 1.0, smoothstep(float(NEAR["at"]), float(NEAR["off"]), far))
	if ground.icy and not ph in ["ring", "through", "again"]:
		# (on his lake the hall is seen when he is far, the frozen fall and all; and always a little of it over them)
		var off_ := smoothstep(5.0, 8.6, far)
		hero.look_zoom_want = lerpf(1.16, 0.76, off_)
		var way_: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 46) - hero.position
		hero.look_pace = 1.8
		hero.look_want = Vector2(clampf(way_.x * 0.36, -150.0, 150.0), clampf(way_.y * 0.34, -92.0, 40.0) * (1.0 - off_) - lerpf(44.0, 0.0, off_) + off_ * clampf(ground.mid.y - 186.0 - hero.position.y, -330.0, 0.0))
		return
	hero.look_zoom_want = k
	if ph in ["ring", "through", "again"]:
		var q: Vector2 = Iso.to_screen(mid.x, mid.y) - hero.position
		hero.look_pace = 2.2
		hero.look_want = (q + Vector2(0, -52 if ground.icy else -34)).limit_length(110.0)
		return
	var to_: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 46) - hero.position
	hero.look_pace = 2.2
	hero.look_want = Vector2(clampf(to_.x * 0.36, -150.0, 150.0), clampf(to_.y * 0.34, -92.0, 40.0))


## TWO EYES, and nothing else of it: low over the hump it makes, going where it goes.
func _stare(m, on_: bool) -> void:
	if not on_:
		for e in stare:
			if is_instance_valid(e):
				e.want = 0.0
				# (seen whole, it has its own)
				if crossing or ph == "snap":
					e.queue_free()
		stare.clear()
		return
	if stare.is_empty():
		for i in 2:
			var e := Looks.Eye.new()
			e.k = 1.9
			e.quick = 0.12
			e.right = i == 0
			m.mgr.stands.add_child(e)
			stare.append(e)
	# (side by side, as it looks at him; on the ice they stay in the squall that hides him)
	var s := Iso.to_screen(m.world.x, m.world.y)
	if ground.icy and _hid != Vector2.INF:
		s = Iso.to_screen(_hid.x, _hid.y)
		for i in 2:
			var e = stare[i]
			if is_instance_valid(e):
				e.position = (s + Vector2((-17.0 if i == 0 else 17.0) + ground.squall_side * 44.0, 56.0)).round()
				e.up = 124.0
				e.k = 2.4
				e.want = 1.0 if pt < lasts * 0.92 else 0.0
		return
	var f := Iso.to_screen(m.face.x, m.face.y).normalized()
	var apart := Vector2(-14.0, -2.0 * f.x)
	for i in 2:
		var e = stare[i]
		if is_instance_valid(e):
			e.position = (s + f * 20.0 + apart * (1.0 if i == 0 else -1.0)).round() + Vector2(0, 14)
			e.up = 44.0 + 30.0 * high()


## ON HIS FROZEN LAKE (snow/wolf_snow.gd): the squall comes in from the edge, over him, and he is gone in it; his eyes burn there. Then his prints come running,
## one after the other, quicker and quicker, from its foot to where he bursts out.
const STRIDE := 2.1
var _hid := Vector2.INF
var _hid_at := Vector2.ZERO
var _paws := 0.0
var _foot := 1.0


func _ice(m, hero) -> void:
	var hides: bool = ph == "sink" and now != "ring" or ph == "under" and pt < lasts * 0.92 or ph == "away" and pt < lasts * 0.7
	if ph in ["sink", "under", "away"] and _hid == Vector2.INF:
		_hid = m.world
		_paws = 0.0
		var s := Iso.to_screen(m.world.x, m.world.y)
		ground.squall_side = -1.0 if s.x <= hero.position.x else 1.0
		_hid_at = s
	elif ph != "sink" and ph != "under" and ph != "away":
		_hid = Vector2.INF
	ground.squall_to = 1.0 if hides else 0.0
	# (over him and past him; gone from there, it draws back a little, and the floor he runs over lies open)
	if _hid != Vector2.INF:
		ground.squall_at = _hid_at + Vector2(-ground.squall_side * (165.0 - (120.0 * smoothstep(0.0, 0.4, pt / maxf(0.1, lasts)) if ph != "sink" else 0.0)), 30.0)
	if ph == "under" and trail.size() > 1:
		# (each paw where he has just come by)
		var d: float = (trail[-1][0] as Vector2).distance_to(trail[-2][0])
		_paws += d if trail.size() != _seen_trail else 0.0
		_seen_trail = trail.size()
		if _paws >= STRIDE:
			_paws = 0.0
			_foot = -_foot
			ground.press(m.world, m.face, _foot, clampf(pt / maxf(0.1, lasts), 0.0, 1.0))


var _seen_trail := 0


## ITS SIGN: from `a` to `b`, `wide` to either side, `k`: how near the blow is. (What is marked is what is struck: `_in_sign`.)
func _sign(a: Vector2, b: Vector2, wide: float, k: float) -> void:
	if k > 0.0:
		ground.mark(a, b, wide, minf(1.0, k))


## Whether he stands in it.
static func _in_sign(p: Vector2, a: Vector2, b: Vector2, wide: float) -> bool:
	return Geometry2D.get_closest_point_to_segment(p, a, b).distance_to(p) < wide


## The ground its jaws reach from `at`, its head to `f`: [from, to, half its width].
static func _jaws(at: Vector2, f: Vector2) -> Array:
	var wide: float = float(SNAP["wide"]) + HERO_R
	return [at + f * (wide - float(SNAP["back"])), at + f * (float(SNAP["far"]) - wide), wide]


## The ground it comes down on out of its wall.
static func _under_it(at: Vector2, f: Vector2) -> Array:
	return [at, at + f * 0.45, float(LEAP["near"]) + HERO_R]


var _puff := 0.0
var own_r := -1.0


## Its one eye smokes as it goes round him, down in the deep.
func _smoke(m, dt: float) -> void:
	if high() < 0.3 or ph != "prowl":
		return
	if trail_ == null or not is_instance_valid(trail_):
		trail_ = Looks.Trail.new()
		trail_.z_index = 1
		m.mgr.stands.add_child(trail_)
	_puff -= dt
	# (where its eye is in the picture it shows now)
	var ls: Array = m._lit_f.get("lights", [])
	if _puff <= 0.0 and not ls.is_empty():
		_puff = 0.045
		trail_.puff(m.position + m._sprite.position + Vector2(float(ls[0]["dx"]), float(ls[0]["dy"])) * 2.0 * float(m.look) + Vector2(0, -3), false)


# --- it walks ---

## Which way round him it goes: the way that brings its face round to us, not its back.
func _toward_us(m, hero) -> float:
	var o: Vector2 = (hero.world - m.world).orthogonal()
	var y := (o.x + o.y) / maxf(0.1, o.length())
	return (1.0 if y > 0.0 else -1.0) if absf(y) > 0.35 else (1.0 if randf() < 0.5 else -1.0)


func _prowl(m, dt: float, hero, d: Vector2) -> void:
	var far := d.length()
	var u := d / maxf(far, 0.01)
	var way := u.orthogonal() * turn + u * clampf((far - 3.4) * 0.7, -0.6, 1.0)
	way = way.normalized()
	# (it does not walk onto bare ground, nor against the trees: the other way round, or off to where its fog lies whole)
	var here := fog_at(m.world)
	var best := way
	var worth := -INF
	for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4, PI]:
		var w := way.rotated(a)
		var p: Vector2 = m.world + w * 0.9
		if not ok(m, p):
			continue
		var v := -absf(a) * 0.5 + 2.6 * minf(fog_at(p), 0.8) + 0.8 * fog_at(m.world + w * 1.8)
		if v > worth:
			worth = v
			best = w
	if best.dot(u.orthogonal() * turn) < -0.3 and here > BARE:
		turn = -turn
	# (it turns as a beast does, not at once)
	var to_: float = m.face.angle_to(best)
	m.face = m.face.rotated(clampf(to_, -3.2 * dt, 3.2 * dt)).normalized()
	# (one who comes close to it finds it standing its ground, its shoulder to him; off bare ground it runs)
	var hurry := 1.7 if here < BARE else 0.4 if far < 2.3 else 1.0
	var before: Vector2 = m.world
	slide(m, m.face * float(PROWL["pace"]) * hurry * m.slow() * dt)
	gt += maxf(m.world.distance_to(before) / float(PROWL["pace"]), 0.4 * dt) / float(PROWL["round"])
	# (only where its fog lies whole can it lie down in it)
	# (and not at the point of his blade; hunted long enough, wherever it is)
	var enough: bool = life_at - m.life > m.max_life * float(ENOUGH["prowl"]) and here > 0.4
	if hero.alive and (enough or (pt >= lasts and here > 0.7 and far > 2.0) or pt > lasts + 3.0):
		hear(m, "slip")
		to("sink")


# --- under the fog ---

## What it does now that it is gone.
func _next(m, hero) -> void:
	if plan.is_empty():
		var big := ["ring", "leg", "howl"]
		big.shuffle()
		# (never what it did last of the three: no howl, one snap, and a howl)
		if big[0] == big_was:
			big.reverse()
		plan = [big[0], "snap", big[1], "snap", big[2], "snap"]
	now = plan.pop_front()
	if now != "snap":
		big_was = now
	match now:
		"ring":
			if _ring_begins(m, hero):
				return
			now = "snap"
		"howl":
			if _to_rock(m, hero):
				return
			now = "snap"
	_dive(m, hero)


## Under it goes. It comes at him as a beast does at a fire: off first, round him, and in; never through him. Of the ways round, the one that lies most in its
## fog: its wake is to be seen.
func _dive(m, hero) -> void:
	to("under", UNDER["least"])
	hump_t = 0.0
	trail.clear()
	var deep := high()
	var near: float = float(UNDER["off"]) + float(HIGH["off"]) * deep
	var off: Vector2 = m.world - hero.world
	var r0 := off.length()
	var a0 := off.angle()
	var worth := -INF
	for k in 14:
		var a1 := a0 + [0.5, -0.5, 0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.4, -2.4, 2.9, -2.9, 0.1, -0.1][k] as float
		for out in [4.5, 3.5]:
			for r1 in [near, near + 0.75]:
				var w := [r0, a0, maxf(out, r0), a1, float(r1)]
				var end: Vector2 = _along(w, 1.0, hero.world)
				if not ok(m, end) or fog_at(end) < BARE:
					continue
				var got := randf() * 1.8 - (float(r1) - near) * 2.5
				# (and not up between him and us: it is not to stand before him)
				var e := end - (hero.world as Vector2)
				got -= maxf(0.0, e.x + e.y) * 1.1
				# (from the side, best of all: there he does not stand before its jaws, and both are seen)
				got += absf(e.x - e.y) / maxf(0.5, e.length()) * 1.7
				# (once the fog is deep it does not go round what he has cut: it crosses it)
				for i in range(1, 10):
					got += minf(fog_at(_along(w, i / 10.0, hero.world)), 0.8) * 1.6 * (1.0 - 0.85 * deep)
				if got > worth:
					worth = got
					path = w
	# (he has cut all round him away: it stays off)
	if worth == -INF:
		_up(m)
		return
	var L := 0.0
	var p: Vector2 = m.world
	for i in range(1, 11):
		var q := _along(path, i / 10.0, hero.world)
		L += p.distance_to(q)
		p = q
	lasts = maxf(float(UNDER["least"]), L / float(UNDER["pace"]))


## [how far off him it began, on which side of him; how far off it goes first; on which side it comes in, and how near] and where it is on that way, `u` of it.
var path: Array = [4.0, 0.0, 4.0, 0.0, 1.95]


func _along(w: Array, u: float, him: Vector2) -> Vector2:
	var r: float = lerpf(w[0], w[2], smoothstep(0.0, 0.42, u)) if u < 0.42 else lerpf(w[2], w[4], pow((u - 0.42) / 0.58, 1.25))
	var a: float = lerpf(w[1], w[3], smoothstep(0.0, 0.82, u))
	var p := him + Vector2.from_angle(a) * r
	if ground != null and p.distance_to(ground.home) > 7.0:
		p = ground.home + (p - ground.home).normalized() * 7.0
	return p


func _under(m, dt: float, hero) -> void:
	if hump_t > 0.0:
		hump_t -= dt
		_wake(dt)
		var k := 1.0 - hump_t / float(UNDER["hump"])
		ground.hump(m.world - m.face * 0.15, 1.75, 1.25, 27.0 + 15.0 * k, m.face)
		var j := _jaws(m.world, m.face)
		_sign(j[0], j[1], j[2], 0.5 + 0.3 * k)
		if hump_t <= 0.0:
			to("snap", SNAP["gone"])
			trail.clear()
			_count("leg" if now == "leg" else "snap", 0)
			m.mgr.used["mistwolf_snap"] = m.mgr.used.get("mistwolf_snap", 0) + 1
		return
	# (a trench, in the deep fog: it must cross it, and is seen, slower, all of it)
	var bare: bool = high() > 0.5 and pt > 0.15 and fog_at(m.world) < BARE
	if bare and not crossing:
		_count("cross", 0)
	crossing = bare
	if crossing:
		pt -= dt * (1.0 - float(HIGH["cross"]) / float(UNDER["pace"]))
		if _struck_now(m):
			crossing = false
			_count("cross", 1)
			_over(m, hero)
			return
	var v: Vector2 = _along(path, clampf(pt / lasts, 0.0, 1.0), hero.world) - m.world
	var p: Vector2 = m.world + v
	if v.length() > 0.002:
		m.face = v.normalized()
	# (nothing bars it: it is fog)
	m.world = p if v.length() < 0.5 else m.world + v.normalized() * 0.5
	if trail.is_empty() or (trail[-1][0] as Vector2).distance_to(m.world) > 0.2:
		trail.append([m.world, 0.0])
	_wake(dt)
	ground.hump(m.world + m.face * 0.15, 1.75, 1.25, 27.0 * (0.0 if crossing else 1.0), m.face)
	# (where it will come up, and what it will bite at: the fog begins to draw back there before it is there)
	if hero.alive and pt > lasts - float(UNDER["sign"]):
		var end := _along(path, 1.0, hero.world)
		var j := _jaws(end, (hero.world - end).normalized())
		_sign(j[0], j[1], j[2], 0.5 * (pt - lasts + float(UNDER["sign"])) / float(UNDER["sign"]))
	if pt >= lasts:
		var d: Vector2 = hero.world - m.world
		# (he has gone, or has cut all round him away: it goes off, and walks again)
		if not hero.alive or d.length() > 6.0 + float(HIGH["off"]) * high() or fog_at(m.world) < BARE * 0.7 or not ok(m, m.world):
			_up(m)
			return
		m.face = d.normalized()
		hump_t = UNDER["hump"]
		# (it ends where the teeth shut)
		hear(m, "come", 0.0, 1.5, float(UNDER["hump"]) + float(SNAP["shut"]))


var hump_t := 0.0
var crossing := false


## The wake behind it: a furrow that falls in again, its two lips thrown off it and wider as they go.
func _wake(dt: float) -> void:
	if ground == null:
		return
	for i in range(trail.size() - 1, -1, -1):
		trail[i][1] += dt
		if float(trail[i][1]) > 1.6:
			trail.remove_at(i)
	for i in range(1, trail.size()):
		var p: Vector2 = trail[i][0]
		var w: Vector2 = (p - (trail[i - 1][0] as Vector2)).normalized()
		var old: float = float(trail[i][1]) / 1.6
		var s := w.orthogonal() * (0.5 + 0.7 * old)
		# (open only once it has gone by: what it heaps before it stays whole)
		var k := (1.0 - old * old) * smoothstep(0.8, 1.7, p.distance_to(trail[-1][0]))
		ground.part(p, 0.58 + 0.3 * old, 0.5 * k)
		ground.hump(p + s, 1.0, 0.6, 8.0 * k, w)
		ground.hump(p - s, 1.0, 0.6, 8.0 * k, w)


func _up(m) -> void:
	# (up again where its fog lies whole, a little off)
	var hero = m.mgr.hero
	for i in 24:
		var p: Vector2 = hero.world + Vector2.from_angle(randf() * TAU) * randf_range(3.6, 5.0)
		if ok(m, p) and fog_at(p) > 0.7 and p.distance_to(ground.home) < 7.5:
			m.world = p
			break
	var d: Vector2 = hero.world - m.world
	m.face = d.orthogonal().normalized() * (1.0 if randf() < 0.5 else -1.0)
	hump_t = 0.0
	to("rise")


# --- the snap ---

## (a blow of his has landed on it since the step before)
func _struck_now(m) -> bool:
	return hit_new


func _snap(m, was: float, dt: float, hero) -> void:
	# (up out of the deep it comes on as far as it was off)
	if pt > 0.03 and pt < 0.24 and high() > 0.0:
		slide(m, m.face * float(HIGH["off"]) * high() / 0.21 * dt)
	# (what it comes up through: torn open round it, thrown up behind)
	var k := clampf(pt / 0.12, 0.0, 1.0) * (1.0 - clampf((pt - 0.45) / 0.3, 0.0, 1.0))
	ground.part(m.world + m.face * 0.9, 1.0, 0.8 * k)
	# (open along all its length, as far as its jaws)
	var open := smoothstep(0.0, 0.1, pt) * (1.0 - smoothstep(0.55, 0.75, pt))
	ground.part(m.world + m.face * 1.7, 1.9, open)
	ground.part(m.world + m.face * 3.2, 1.7, open)
	if pt < float(SNAP["shut"]):
		var j := _jaws(m.world, m.face)
		_sign(j[0], j[1], j[2], 0.8 + pt)
	if crossed(was, pt, SNAP["shut"]):
		bit = false
		if now != "leg":
			hear(m, "snap")
		var j := _jaws(m.world, m.face)
		if _in_sign(hero.world, j[0], j[1], j[2]) and open_to(hero):
			bit = true
			_blow(m, hero, float(LEG["bite"]) if now == "leg" else BITE, "bite")
			_count("leg" if now == "leg" else "snap", 1)
			if now == "leg" and hero.alive and _grab(m, hero):
				return
		if now == "leg":
			hear(m, "snap")
	# (struck while its head is out: over it goes)
	if _struck_now(m) and pt > float(SNAP["from"]) and pt < float(SNAP["to"]) + 0.1:
		_over(m, hero)
		return
	# (it threw itself at one who keeps away, and has nothing: it stands there and fights for breath)
	if crossed(was, pt, WINDED["at"]) and not bit and hero.alive and m.world.distance_to(hero.world) > float(WINDED["off"]):
		_count("winded", 0)
		to("winded")
		return
	if pt >= float(SNAP["gone"]):
		if hero.alive and now == "snap" and randf() < float(SNAP["again"]) and not done:
			_dive(m, hero)
		else:
			_up(m)


## (did its teeth find anything)
var bit := false


## It stands in the open, its sides going; a breath at each heave.
func _winded(m, was: float) -> void:
	for i in 2:
		if crossed(was, pt, 0.12 + 0.7 * i):
			hear(m, "breath", -3.0)
	var ls: Array = m._lit_f.get("lights", [])
	if fmod(pt + 0.35, 0.7) < 0.24 and not ls.is_empty():
		if trail_ == null or not is_instance_valid(trail_):
			trail_ = Looks.Trail.new()
			trail_.z_index = 1
			m.mgr.stands.add_child(trail_)
		var s := Iso.to_screen(m.face.x, m.face.y).normalized()
		trail_.puff(m.position + m._sprite.position + Vector2(float(ls[0]["dx"]), float(ls[0]["dy"])) * 2.0 * float(m.look) + Vector2(s.x * 26.0, 20.0 + s.y * 12.0), false)
	if pt >= float(WINDED["long"]):
		hear(m, "slip")
		to("sink")


## One blow of its own, `k` times its roll.
func _blow(m, hero, k: float, felt: String) -> void:
	m.fear_move = "bite"
	strike_hero(m, hero, {"dmg": m._roll(), "by": m.blow()}, k, m.world)
	m.fear_move = ""
	beat(m, hero, felt)


func _over(m, hero) -> void:
	# (its pictures of it are from the floor's four ways)
	var k := Stoker.nearest_frame(m.face)
	m.face = Stoker.FRAMES[k]["f"]
	thrown = (m.world - hero.world).normalized()
	to("tumble", float(TUMBLE["up"]) + float(TUMBLE["lies"]))
	_count("tumble", 0)
	hear(m, "tumble")
	m.mgr.used["mistwolf_tumble"] = m.mgr.used.get("mistwolf_tumble", 0) + 1
	hero.kick(5.0)
	if m.mgr.fx != null:
		m.mgr.fx.hold(0.09)


var thrown := Vector2.ZERO


func _tumble(m, dt: float, _hero) -> void:
	if pt < 0.36:
		slide(m, thrown * float(TUMBLE["thrown"]) / 0.36 * dt)
	# (its weight coming down throws the fog off either side; what lies round it stays pressed)
	var k := clampf((pt - 0.2) / 0.16, 0.0, 1.0) * (1.0 - clampf((pt - lasts) / 0.8, 0.0, 1.0))
	ground.part(m.world, 1.35, 0.5 * k)
	if pt > 0.3 and pt < 0.75:
		var q := (pt - 0.3) / 0.45
		for i in 18:
			ground.hump(m.world + Vector2.from_angle(i * TAU / 18.0 + 0.3) * (1.2 + 1.3 * q), 0.65 + 0.5 * q, 0.5, (17.0 + 6.0 * sin(i * 2.3)) * (1.0 - q), Vector2.from_angle(i * TAU / 18.0 + 1.87))
	# (does it lie on bare ground? then there is nothing to slip away into)
	if not done and pt > 0.5:
		done = true
		if fog_at(m.world) < BARE:
			lasts += float(TUMBLE["bare"])
			_count("bare", 0)
	# (hurt enough, it is up at once)
	if pt > 0.7 and life_at - m.life > m.max_life * float(ENOUGH["bare" if fog_at(m.world) < BARE else "tumble"]):
		# (up, and into its fog; on bare ground it must run for it)
		if fog_at(m.world) > BARE:
			to("sink")
			thin = true
			return
		thin = true
		if pt < lasts:
			lasts = pt
	if pt >= lasts + float(TUMBLE["long"]) - float(TUMBLE["up"]):
		# (where the ground is bare it cannot slip away: it must walk to its fog first)
		if fog_at(m.world) > 0.7:
			to("sink")
		else:
			to("prowl", 0.3)


func _count(what: String, i: int) -> void:
	tally[what][i] += 1


# --- the ring of eyes ---

func _ring_begins(m, hero) -> bool:
	# (round where he stands, but not past the glade's middle by more than lets the wall lie on open ground)
	mid = hero.world
	if ground.icy:
		# (his lake is wide: always round him, drawn in from the bank only as far as four of the six need ground, and never so far that he stands outside it)
		for k in 9:
			mid = hero.world + (ground.home - hero.world).limit_length(0.2 * k)
			var on := 0
			for i in 6:
				if ok(m, mid + Vector2.from_angle(PI * 0.25 + TAU * (0.13 + 0.74 * (i + 0.5) / 6.0)) * (float(RING["r"]) - 0.5)):
					on += 1
			if on >= 4:
				break
	elif mid.distance_to(ground.home) > 3.2:
		mid = ground.home + (mid - ground.home).normalized() * 3.2
	var fit: Array = []
	eyes.clear()
	var a0 := randf() * TAU
	for i in 6:
		# (six round him; none straight below him, where the wall is low and he stands before it)
		var a := PI * 0.25 + TAU * (0.13 + 0.74 * (i + 0.5) / 6.0) + 0.12 * sin(a0 + i * 2.4)
		var p := mid + Vector2.from_angle(a) * float(RING["r"])
		eyes.append({"at": p, "node": null, "out": false})
		if ok(m, mid + Vector2.from_angle(a) * (float(RING["r"]) - 0.5)):
			fit.append(i)
	if fit.is_empty():
		return false
	it_is = fit[randi() % fit.size()]
	to("ring")
	_count("ring", 0)
	m.mgr.used["mistwolf_ring"] = m.mgr.used.get("mistwolf_ring", 0) + 1
	m.world = eyes[it_is]["at"]
	_far_off(m, true)
	hear(m, "wall")
	return true


## The wall: one great body of it all round him, smooth, its lobes going slowly round; lower toward us, never up before him.
func _wall(up: float) -> void:
	if up <= 0.01:
		return
	ground.ring = {"mid": mid, "r": lerpf(float(RING["r"]) + 1.2, float(RING["r"]) + 0.1, up), "high": float(RING["high"]) * up}
	ground.part(mid, float(RING["r"]) * 0.95, up)


func _ring(m, was: float, dt: float, hero) -> void:
	gt += dt
	var up := smoothstep(0.0, float(RING["up"]), pt)
	_wall(up)
	for i in 6:
		var when: float = float(RING["first"]) + float(RING["each"]) * i
		var q: Dictionary = eyes[i]
		if crossed(was, pt, when):
			var e := Looks.Eye.new()
			var s := Iso.to_screen(q["at"].x, q["at"].y)
			var south: float = ((q["at"] - mid) as Vector2).normalized().dot(Vector2(1, 1).normalized())
			e.position = s.round() + Vector2(0, 4)
			e.up = lerpf(64.0, 24.0 if not ground.icy else 58.0, smoothstep(-0.2, 0.7, south))
			e.right = s.x < Iso.to_screen(mid.x, mid.y).x
			e.wolf = i == it_is
			m.mgr.stands.add_child(e)
			q["node"] = e
			if i == 0 or i == it_is:
				hear(m, "eye")
		if q["node"] == null or q["out"]:
			continue
		if pt > when + 0.25 and ground.cut_now(q["at"], float(RING["near"])):
			q["out"] = true
			if i == it_is:
				_found(m, hero)
				return
			q["node"].want = 0.0
	var node = eyes[it_is]["node"]
	if node != null and is_instance_valid(node):
		node.flare = clampf((pt - float(RING["spring"]) + float(RING["flare"])) / float(RING["flare"]), 0.0, 1.0)
	if crossed(was, pt, float(RING["spring"]) - float(RING["flare"])):
		hear(m, "breath")
	# (where it will come down: it follows him till it springs)
	if pt > float(RING["spring"]) - float(RING["flare"]) and hero.alive:
		var from_: Vector2 = mid + (m.world - mid).normalized() * (float(RING["r"]) - 0.5)
		var d_: Vector2 = hero.world - from_
		var j := _under_it(from_ + d_.limit_length(maxf(0.6, d_.length() - 0.7)), d_.normalized()) if not _twice(m) else [from_, _far_side(from_, hero.world), float(THROUGH["wide"]) + HERO_R]
		_sign(j[0], j[1], j[2], 0.55 * (pt - float(RING["spring"]) + float(RING["flare"])) / float(RING["flare"]))
	if pt >= float(RING["spring"]):
		# (it springs, out of its own eye)
		m.world = mid + (m.world - mid).normalized() * (float(RING["r"]) - 0.5)
		from = m.world
		at_him = hero.world
		var d: Vector2 = at_him - from
		at_him = from + d.limit_length(maxf(0.6, d.length() - 0.7))
		m.face = d.normalized()
		if _twice(m):
			at_him = _far_side(from, hero.world)
			m.face = (at_him - from).normalized()
			_shut()
			bit = false
			to("through")
			hear(m, "come", 0.0, 1.5, 0.12 + 0.62 * d.length() / maxf(0.1, from.distance_to(at_him)))
			return
		_shut()
		to("leap")
		hear(m, "come", 0.0, 1.5, float(LEAP["down"]))


## Does it spring twice now?
func _twice(m) -> bool:
	return m.life < m.max_life * 0.5


## Where it goes into the wall again, from `a` over `p`.
func _far_side(a: Vector2, p: Vector2) -> Vector2:
	var u := (p - a).normalized() if p.distance_to(a) > 0.05 else (mid - a).normalized()
	var r: float = float(RING["r"]) + 0.2
	var b := (a - mid).dot(u)
	return a + u * (-b + sqrt(maxf(0.0, b * b - (a - mid).length_squared() + r * r)))


## THE FIRST OF ITS TWO: over him, stretched out, and into the wall behind him.
func _through(m, was: float, hero) -> void:
	_wall(1.0)
	var u := clampf((pt - float(LEAP["off"])) / (float(THROUGH["in"]) - float(LEAP["off"])), 0.0, 1.0)
	var before: Vector2 = m.world
	m.world = from.lerp(at_him, u)
	var wide: float = float(THROUGH["wide"]) + HERO_R
	_sign(from.lerp(at_him, minf(0.95, u + 0.05)), at_him, wide, 0.55 + 0.45 * smoothstep(0.0, 0.3, pt))
	if not bit and u > 0.0 and hero.alive and _in_sign(hero.world, before, m.world + m.face * 0.7, wide):
		bit = true
		hear(m, "snap")
		hero.kick(5.0)
		_blow(m, hero, LEAP["blow"], "lunge")
		_count("ring", 1)
	if pt > 0.12 and pt < float(THROUGH["in"]) - 0.06 and _struck_now(m):
		_over(m, hero)
		return
	if pt >= float(THROUGH["in"]):
		_count("again", 0)
		to("again")
		hear(m, "slip")


var two: Array = []


## IT IS IN THE WALL BEHIND HIM: two eyes open there, side by side, and flare; what is under him cracks; out it comes. A blow into the snow there, and it falls out.
func _again(m, _was: float, hero) -> void:
	_wall(1.0)
	var at_: Vector2 = mid + (m.world - mid).normalized() * float(RING["r"])
	if two.is_empty():
		var s := Iso.to_screen(at_.x, at_.y)
		for i in 2:
			var e := Looks.Eye.new()
			e.k = 2.3
			e.quick = 0.10
			e.right = i == 0
			e.up = lerpf(64.0, 24.0 if not ground.icy else 58.0, smoothstep(-0.2, 0.7, (at_ - mid).normalized().dot(Vector2(0.7071, 0.7071))))
			e.position = s.round() + Vector2(-23.0 + 46.0 * i, 4)
			m.mgr.stands.add_child(e)
			two.append(e)
		hear(m, "eye")
	var k := clampf((pt - float(THROUGH["wait"]) + float(THROUGH["flare"])) / float(THROUGH["flare"]), 0.0, 1.0)
	for e in two:
		if is_instance_valid(e):
			e.flare = k
			# (shut as it springs: it brings its own along)
			if pt > float(THROUGH["wait"]) - 0.09:
				e.quick = 0.07
				e.want = 0.0
	if pt > 0.18 and ground.cut_now(at_, float(RING["near"])):
		_found(m, hero)
		return
	from = mid + (m.world - mid).normalized() * (float(RING["r"]) - 0.5)
	var d: Vector2 = hero.world - from
	at_him = from + d.limit_length(maxf(0.6, d.length() - 0.7))
	if k > 0.0 and hero.alive:
		var j := _under_it(at_him, d.normalized())
		_sign(j[0], j[1], j[2], 0.55 * k)
	if pt >= float(THROUGH["wait"]):
		m.world = from
		m.face = d.normalized()
		_shut()
		second = true
		to("leap")
		hear(m, "come", 0.0, 1.5, float(LEAP["down"]))


## (is this leap the second of two)
var second := false


var from := Vector2.ZERO
var at_him := Vector2.ZERO


func _shut() -> void:
	if _it != null and is_instance_valid(_it):
		_far_off(_it, false)
	for q in eyes:
		if q["node"] != null and is_instance_valid(q["node"]):
			# (at once: the eye and its smoke hung over it as it sprang)
			q["node"].quick = 0.07
			q["node"].want = 0.0
	for e in dark + two:
		if is_instance_valid(e):
			e.want = 0.0
	dark.clear()
	two.clear()
	second = false


func _found(m, hero) -> void:
	_count("found", 1)
	_shut()
	m.world = mid + (m.world - mid).normalized() * (float(RING["r"]) - 0.5)
	m.face = (hero.world - m.world).normalized()
	_over(m, hero)
	thrown = (mid - m.world).normalized()
	lasts += 0.9


func _leap(m, was: float, _dt: float, hero) -> void:
	_wall(1.0 - smoothstep(0.0, 0.5, pt))
	var u := smoothstep(0.0, 1.0, clampf((pt - float(LEAP["off"])) / (float(LEAP["down"]) - float(LEAP["off"])), 0.0, 1.0))
	m.world = from.lerp(at_him, u)
	if pt < float(LEAP["down"]):
		var s_ := _under_it(at_him, m.face)
		_sign(s_[0], s_[1], s_[2], 0.55 + 0.45 * pt / float(LEAP["down"]))
	if crossed(was, pt, LEAP["down"]):
		hear(m, "snap")
		hero.kick(6.0)
		var j := _under_it(m.world, m.face)
		if _in_sign(hero.world, j[0], j[1], j[2]):
			if hero.alive:
				_blow(m, hero, LEAP["blow"], "lunge")
				_count("again" if second else "ring", 1)
	if pt > float(LEAP["down"]):
		for i in 18:
			var w := Vector2.from_angle(i * TAU / 18.0)
			ground.hump(m.world + w * (0.9 + 2.6 * (pt - float(LEAP["down"]))), 0.6 + (pt - float(LEAP["down"])), 0.5, (20.0 + 6.0 * sin(i * 2.3)) * maxf(0.0, 1.0 - (pt - float(LEAP["down"])) / 0.4), w.orthogonal())
	if pt > 0.12 and pt < 0.66 and _struck_now(m):
		_over(m, hero)
		return
	if pt >= float(LEAP["gone"]):
		_up(m)


# --- the howl ---

func _rock(m) -> Vector2:
	if ground.rock != Vector2.INF:
		return ground.rock
	for r in [6.0, 5.0, 4.0, 3.0]:
		var p: Vector2 = ground.home - Vector2(0.7071, 0.7071) * r
		if ok(m, p):
			return p
	return ground.home


## (under the fog, straight to its rock)
func _to_rock(m, _hero) -> bool:
	from = m.world
	at_him = _rock(m)
	to("away", maxf(0.5, from.distance_to(at_him) / 9.0))
	_count("howl", 0)
	m.mgr.used["mistwolf_howl"] = m.mgr.used.get("mistwolf_howl", 0) + 1
	return true


func _away(m, dt: float, hero) -> void:
	var u := smoothstep(0.0, 1.0, clampf(pt / lasts, 0.0, 1.0))
	m.face = (at_him - from).normalized()
	m.world = from.lerp(at_him, u)
	if trail.is_empty() or (trail[-1][0] as Vector2).distance_to(m.world) > 0.2:
		trail.append([m.world, 0.0])
	_wake(dt)
	ground.hump(m.world, 1.75, 1.25, 25.0, m.face)
	_look_up(at_him, hero)
	if pt >= lasts:
		m.face = _way_over(hero)
		to("cry")
		if not ground.icy:
			var mist := Looks.Behind.new()
			mist.position = Iso.to_screen(at_him.x, at_him.y).round() - Vector2(0, 26)
			m.mgr.stands.add_child(mist)


## THE EYE DRAWS BACK AND UP, so that it on its rock, its raised head and all, and he are whole in the picture (hero.gd look_want).
func _look_up(at_: Vector2, hero) -> void:
	var p := Iso.to_screen(at_.x, at_.y)
	var see: Vector2 = hero.get_viewport_rect().size
	# (on his lake with the frozen fall behind him, up to its lip and the moon)
	var box := Rect2(p - (Vector2(270, 412) if ground.icy else Vector2(190, 238)), Vector2(540, 454) if ground.icy else Vector2(380, 280)).merge(Rect2(hero.position - Vector2(60, 80), Vector2(120, 112)))
	hero.look_zoom_want = clampf(minf(see.x / box.size.x, see.y / box.size.y), 0.68, 1.28)
	hero.look_pace = 3.0
	hero.look_want = box.get_center() - hero.position + Vector2(0, 24)


func _cry(m, was: float, _dt: float, hero) -> void:
	if pt < float(CRY["wave"]) + 0.7:
		_look_up(m.world, hero)
	_lees(m.face, smoothstep(0.5, 1.3, pt))
	# (up onto it out of the fog that climbs round it)
	var k := (1.0 - smoothstep(0.25, 0.8, pt)) + smoothstep(0.4, float(CRY["wave"]), pt) * (1.0 - smoothstep(float(CRY["wave"]), float(CRY["wave"]) + 0.6, pt))
	for i in 7:
		ground.hump(m.world + Vector2(i - 3, 3 - i) * 0.62 + Vector2(0.5, 0.5), 0.8, 0.6, 44.0 * k * (0.8 + 0.3 * sin(i * 2.6 + pt * 6.0)), Vector2(1, -1).normalized())
	if crossed(was, pt, 0.35):
		hear(m, "leap")
		# (as his head goes back a light runs up the frozen fall behind him)
		if ground.icy:
			ground.lake.howl()
	if crossed(was, pt, CRY["from"]):
		# (it calls its fog: all that was cut open closes; only what is cut from now on is bare as the wave comes)
		ground.heal()
		hear(m, "howl")
	if crossed(was, pt, CRY["wave"]):
		_wave_begins(m)
	if pt >= float(CRY["long"]):
		_up(m)


## Which way it sends its wave, down the picture to the right or to the left: the way that leaves him a lee within reach.
func _way_over(hero) -> Vector2:
	var best := Vector2(1, 0) if hero.world.x - ground.home.x >= hero.world.y - ground.home.y else Vector2(0, 1)
	var least := INF
	for way in [Vector2(1, 0), Vector2(0, 1)]:
		for q in ground.stands_at:
			var p: Vector2 = Vector2(q[0], q[1]) + way * 1.2
			if p.distance_to(ground.home) < 8.0 and p.distance_to(hero.world) < least - 0.5:
				least = p.distance_to(hero.world)
				best = way
	return best


## WHERE HE IS SAFE FROM IT: behind each stone and trunk of the glade the fog draws back, a calm strip of bare ground, before the wave is there.
func _lees(way: Vector2, k: float) -> void:
	if k <= 0.0:
		return
	for q in ground.stands_at:
		var p := Vector2(q[0], q[1])
		if p.distance_to(ground.home) > 8.6:
			continue
		for i in 4:
			ground.part(p + way * (0.5 + i * 0.55), 1.05 - 0.12 * i, k)


## The great wave: it comes over the glade the way its cry goes, to the right down the picture or to the left, its crest from one side of the wood to the other.
func _wave_begins(m) -> void:
	_wave_over()
	var way: Vector2 = Vector2(1, 0) if m.face.x >= m.face.y else Vector2(0, 1)
	wave = {"from": ground.home - way * float(CRY["off"]), "way": way, "s": 0.0, "cols": [], "wolves": [], "hit": false}
	for i in 47:
		wave["cols"].append(1.0)
	for l in [-4.9, -0.6, 3.9]:
		var s := Sprite2D.new()
		s.centered = false
		s.material = WolfAnew.pale()
		s.visible = false
		m.mgr.stands.add_child(s)
		wave["wolves"].append([s, l + randf_range(-0.3, 0.3), randi() % 10, randf_range(-0.2, 0.5)])
		ground.runners.append(s)
	if not ground.icy:
		hear(m, "wave")
		return
	# (over the lake one of its own: its one heavy fall, 1.24 s in, as it goes over him)
	var there: float = (m.mgr.hero.world - (wave["from"] as Vector2)).dot(way) / float(CRY["pace"]) - 1.24
	if there <= 0.0:
		hear(m, "wave_ice", 0.0, 2.5, maxf(1.3, 2.5 + there))
	else:
		m.get_tree().create_timer(there, false).timeout.connect(func() -> void: if is_instance_valid(m) and not m.dead: hear(m, "wave_ice"))


## How far to the side of its middle a column of it is, tiles; how far its crest hangs back there (wolf_ground.gd inwave has the same).
static func _col(i: int) -> float:
	return (i / 46.0 * 2.0 - 1.0) * float(CRY["wide"])


static func _bow(l: float) -> float:
	return 0.25 * sin(l * 0.9 + 1.0) + 0.018 * l * l


func _wave_over() -> Dictionary:
	if not wave.is_empty():
		for w in wave["wolves"]:
			if is_instance_valid(w[0]):
				w[0].queue_free()
		ground.runners = []
	return {}


## Is he sheltered, `p`: does something stand close before him, the way it comes?
func _behind(p: Vector2, way: Vector2, wide := 0.7, far := 2.2) -> bool:
	for q in ground.stands_at:
		var d := p - Vector2(q[0], q[1])
		if d.dot(way) > -0.3 and d.dot(way) < far and absf(d.dot(way.orthogonal())) < wide:
			return true
	return false


## Has he cut himself a lane toward it, or stands he only on the small ground he has cleared about his feet? (That the wave runs over.)
func _lane_before(p: Vector2, way: Vector2) -> bool:
	var n := 0
	for off in [0.6, 1.3, 2.0]:
		if ground.opened(p - way * off) > 0.55:
			n += 1
	return n >= 2


func _wave(m, dt: float, hero) -> void:
	if wave.is_empty():
		return
	var way: Vector2 = wave["way"]
	var side := Vector2(-way.y, way.x)
	var was: float = wave["s"]
	wave["s"] = was + float(CRY["pace"]) * dt
	var s: float = wave["s"]
	var start: Vector2 = wave["from"]
	var h: Vector2 = hero.world - start
	var hl := h.dot(side)
	var hs := h.dot(way) + _bow(hl)
	var all := smoothstep(0.0, 2.0, s) * (1.0 - smoothstep(float(CRY["far"]) - 4.0, float(CRY["far"]), s))
	var cols: Array = wave["cols"]
	var low: Array = []
	for i in cols.size():
		var l := _col(i)
		var p: Vector2 = start + side * l + way * (s - _bow(l) - 0.4)
		# (split: by a stone, a dead tree, ground that is bare; and it closes again behind it)
		var cut: bool = p.distance_to(ground.home) < 8.5 and ground.at(p + way * 0.5) < 0.4 and s > 2.0 or _behind(p, way, 0.75, 2.4)
		cols[i] = move_toward(float(cols[i]), 0.0 if cut else 1.0, dt * (9.0 if cut else 4.5))
		# (once by him it is between him and us: low there)
		low.append(float(cols[i]) * (0.3 if s > hs - 0.1 and s < hs + 5.0 and absf(l - hl) < 2.2 else 1.0))
	# (its torn ends fall off, not break off)
	for n in 2:
		for i in range(1, low.size() - 1):
			low[i] = (low[i - 1] + 2.0 * low[i] + low[i + 1]) / 4.0
	if s < hs + 1.0:
		_lees(way, 1.0)
	ground.wave = {"from": start, "way": way, "s": s, "high": float(CRY["high"]) * all, "wide": CRY["wide"], "cols": low}
	for w in wave["wolves"]:
		_runs(m, w, start, side, way, s, all, hs, hl)
	if crossed(was, s, hs) and not wave["hit"]:
		wave["hit"] = true
		var free: bool = _behind(hero.world, way) or _lane_before(hero.world, way)
		if hero.alive and absf(hl) < float(CRY["wide"]) and not free:
			_blow(m, hero, CRY["blow"], "howl")
			hero.knock(way, CRY["shove"])
			_count("howl", 1)
		hero.kick(4.0)
	if s > hs + 1.5 and was <= hs + 1.5:
		ground.heal()
	if s >= float(CRY["far"]):
		wave = _wave_over()


## One of the wolves that run in it: heads and forelegs out of its front.
func _runs(m, w: Array, start: Vector2, side: Vector2, way: Vector2, s: float, all: float, hs: float, hl: float) -> void:
	var sp: Sprite2D = w[0]
	var k := 1.0
	var cols: Array = wave["cols"]
	for i in cols.size():
		if absf(_col(i) - float(w[1])) < 0.6:
			k = minf(k, float(cols[i]))
	var p := start + side * float(w[1]) + way * (s - _bow(float(w[1])) + 0.75 + float(w[3]) + (0.35 if ground.icy else 0.0))
	var before: bool = s > hs - (2.6 if ground.icy else 1.2) and s < hs + 4.0 and absf(float(w[1]) - hl) < 1.7
	var seen_: bool = all > 0.5 and k > 0.6 and not before and ok(m, p) and m.art.count(m.art.side_of(way.x, way.y)[0], "rush") > 0
	if not seen_:
		sp.visible = false
		return
	var f: Dictionary = m.art.frame(way.x, way.y, "rush", posmod(floori(s * 3.2) + int(w[2]), 10))
	if f.get("tex") == null or (f["tex"] as AtlasTexture).atlas == null:
		sp.visible = false
		return
	sp.visible = true
	sp.texture = f["tex"]
	sp.offset = f["offset"]
	sp.flip_h = f["flip"]
	sp.scale = Vector2.ONE * float(f["scale"])
	sp.position = Iso.to_screen(p.x, p.y).round()


# --- by the leg ---

## It has him. Which way: to where the trees are, over fog, sideways on the screen sooner than up or down it (there he is best seen).
func _grab(m, hero) -> bool:
	if hero.untouched() or hero._act == "lunge" or hero.has("resolute"):
		return false
	var best := -INF
	for i in 24:
		var w := Vector2.from_angle(i * TAU / 24.0)
		var L := 0.0
		var fog := 0.0
		while L < float(LEG["far"]) and ok(m, m.world + w * (L + 0.5)):
			L += 0.5
			fog += fog_at(m.world + w * L) * 0.5
		var sc := Iso.to_screen(w.x, w.y).normalized()
		var v := absf(sc.x) * 3.0 + minf(L, 6.5) * 0.8 + fog * 0.15 - (2.0 if L < 3.5 else 0.0) + w.dot(-m.face) * 1.6
		# (and where the trees stand thick: the dark it drags him to)
		if ground.place != null and ground.place.has_method("region_at"):
			for q in [0.8, 1.8]:
				v += 1.6 * float(ground.place.region_at(m.world + w * (L + q)).r)
		if v > best:
			best = v
			drag = w
			far_off = L
	if far_off < 2.0:
		return false
	gone_by = 0.0
	blows = 0
	m.face = -drag
	to("haul")
	gt = 0.0
	hero.held = maxf(hero.held, 0.2)
	m.mgr.used["mistwolf_leg"] = m.mgr.used.get("mistwolf_leg", 0) + 1
	hear(m, "grip")
	m.get_tree().create_timer(0.12, false).timeout.connect(func() -> void:
		if is_instance_valid(m) and not m.dead and ph == "haul":
			m.mgr.sfx.last_player = null
			hear(m, "drag")
			_dragging = m.mgr.sfx.last_player)
	# (and in the dark there, others)
	var end: Vector2 = m.world + drag * (far_off + 1.6)
	for q in [[-1.3, 0.0, 22.0], [0.2, 0.8, 40.0], [1.4, 0.3, 26.0]]:
		var c: Vector2 = Iso.to_screen(end.x, end.y) + Vector2(float(q[0]) * 44.0, float(q[1]) * -14.0)
		for r in [false, true]:
			var e := Looks.Eye.new()
			e.position = c.round() + Vector2(-13 if r else 13, 0)
			e.up = q[2]
			e.k = 1.5
			e.right = r
			e.quick = 0.9
			e.z_index = 1
			m.mgr.stands.add_child(e)
			dark.append(e)
	return true


func _haul(m, dt: float, hero) -> void:
	var pace: float = lerpf(LEG["from"], LEG["to"], smoothstep(0.0, float(LEG["in"]), pt)) * m.slow()
	gt += dt * (0.7 + 0.5 * pace / float(LEG["to"]))
	m.world += drag * pace * dt
	gone_by += pace * dt
	m.face = -drag
	hero.held = maxf(hero.held, 0.1)
	hero.face = drag
	hero.dragged = {"way": -drag, "t": pt, "off": 0.75}
	# (he comes after it, feet first, a little to this side and that)
	var lies: Vector2 = m.world - drag * float(LEG["off"]) + drag.orthogonal() * 0.10 * sin(pt * 9.0)
	_pull(m, hero, hero.world.lerp(lies, minf(1.0, dt * 14.0)))
	# (the furrow he leaves in the fog)
	if trail.is_empty() or (trail[-1][0] as Vector2).distance_to(hero.world) > 0.25:
		trail.append([hero.world, 0.0])
	_wake(dt)
	# (pressed down under all his length, or he were hidden in it)
	for off in [-0.6, 0.3, 1.1]:
		ground.part(hero.world - drag * off + Vector2(0.25, 0.25), 1.05, 0.95)
	ground.part(m.world, 1.1, 0.45)
	if _struck_now(m):
		blows += 1
		if m.mgr.fx != null:
			m.mgr.fx.hold(0.04)
	var bare: bool = pt > 0.25 and ground.opened(m.world) > 0.5
	if blows >= int(LEG["blows"]) or bare or not hero.alive or pt > 5.0:
		_count("freed", 1 if blows >= int(LEG["blows"]) else 0)
		_let_go(m, hero)
		_shut()
		_over(m, hero)
		thrown = drag
		return
	if gone_by >= far_off:
		# (into the dark with him)
		# (its bite of the leg was a light one: this is the blow of the two, with no breath after that one: hero.gd BOSS_HIT_BREATH)
		m.hard_until = -1.0
		_blow(m, hero, LEG["blow"], "claw")
		_count("dark", 1)
		_quiet_drag()
		hear(m, "dark")
		hero.kick(9.0)
		_shut()
		from = hero.world
		to("toss")


## (thrown back out of it, and it is gone)
func _toss(m, dt: float, hero) -> void:
	var u := pt / float(LEG["toss"])
	if u < 1.0 and hero.alive:
		hero.held = maxf(hero.held, 0.1)
		_pull(m, hero, hero.world - drag * 5.2 * (1.0 - 0.6 * u) * dt)
		hero.dragged = {"way": -drag, "t": pt, "off": 0.0, "up": 34.0 * sin(PI * u)}
	else:
		_let_go(m, hero)
	if pt >= maxf(SINK, float(LEG["toss"])) + 0.05:
		_let_go(m, hero)
		_up(m)


func _quiet_drag() -> void:
	if _dragging != null and is_instance_valid(_dragging) and _dragging.stream != null and "wolfn_drag" in _dragging.stream.resource_path:
		_dragging.stop()
	_dragging = null


func _let_go(_m, hero) -> void:
	_quiet_drag()
	if hero != null and is_instance_valid(hero) and not hero.dragged.is_empty():
		hero.dragged = {}
		hero.held = 0.0


func _pull(m, hero, p: Vector2) -> void:
	var step_: Vector2 = p - hero.world
	if m.mgr.clear(hero.world.x + step_.x, hero.world.y, HERO_R, false):
		hero.world.x += step_.x
	if m.mgr.clear(hero.world.x, hero.world.y + step_.y, HERO_R, false):
		hero.world.y += step_.y
	hero.position = Iso.to_screen(hero.world.x, hero.world.y)
