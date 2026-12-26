## THE FLESHMANCER'S NEW FIGHT, ITS RULES (flesh_fight.gd FLESH_FIGHT, off: he is fleshmancer.gd's, to the dot). Ten moves, two changes and his end, as
## they were drawn first (docs/audit/2026-12-23/flesh-fight/). ONE RULE UNDER ALL OF IT: HE HAS ONLY WHAT HE CAN BORROW. Six bodies lie in the hall; each is
## a door, a meal and a soldier, and each is smashed with two or three plain blows. His flesh takes most of what strikes him (`takes`): what pays is to
## catch him without it, on his back, doubled over, on his face, stuck in the floor, or through his heart.
##   ACT 1 (to two thirds of his life)  THE ARM · BODY TO BODY · THE RIB · HE TAKES THE FLESH      no bodies left: act 2 comes sooner
##   ACT 2 (to a third)                 THE TWO HANDS · THE RING CLOSES · THE HAND THAT WALKS
##   ACT 3                              OUT OF THE FLOOR · THE BEAT · THE HALL BITES
## In each act its plain blow is about half of all he does; no great move comes twice within GREAT seconds; after every second attack he is somewhere else.
extends "res://scripts/fleshmancer.gd"

const Iso := preload("res://scripts/iso.gd")
const FF := preload("res://scripts/flesh_fight.gd")
const Things := preload("res://scripts/flesh_fight_things.gd")
const Fx := preload("res://scripts/flesh_fight_fx.gd")
## (his last act, drawn anew: the chest, the heart, the vessels)
const HeartFx := preload("res://scripts/flesh_heart_fx.gd")
const Workshop := preload("res://scripts/flesh_workshop.gd")

const BODIES := 6
const GREAT := 14.0
## (tiles a second: gliding; on his two hands, the pace they are painted for: src/art/fleshmancer_fight_moves.ts STEP2, CYC2)
const PACE1 := 2.5
const PACE2 := 2.4
## (his acts' lengths and moments are their pictures' own: src/art/fleshmancer_fight_moves.ts)
const LONG := {"arm": 2.0, "rib": 1.7, "call": 1.3, "takes": 2.6, "reel": 1.8, "sink": 0.9, "burst": 1.1, "onback": 2.5, "puts": 3.0, "slap": 1.8, "falls": 2.7, "calls": 1.4, "shakes": 1.5,
	"gives": 3.2, "swims": 1.7, "stuck": 2.5, "doubled": 2.9, "bids": 1.8}
const ARM_HIT := 0.85
const ARM_LIES := 1.55
const RIB_GOES := 1.0
const SLAP_HIT := 0.9
const HAND_GOES := 0.8
const PUTS_ON := 1.5
const HEART_GOES := 1.7
const POURS := [0.22, 0.95]
const BIDS := 0.8
## (the split that runs from his hand to a hero far off: how far, tiles; how fast, a second)
const CRACK := 8.0
const CRACK_PACE := 10.0
## What each does, a share of his own blow (his profile's `hit` on top: boss_fear.gd).
const DMG := {"arm": 0.62, "burst": 0.56, "rib": 0.66, "slap": 0.62, "crack": 0.5, "ring": 0.5, "clench": 0.72, "hand": 0.42, "swims": 0.6, "beat": 0.52, "bite": 0.74}
## How much of a blow reaches him, by what he is at.
const THROUGH := {"arm": 0.23, "lies": 0.38, "onback": 0.86, "reel": 0.76, "act2": 0.2, "falls": 0.6, "act3": 0.32, "stuck": 0.52, "doubled": 0.56, "heart": 0.43}

var phase := 0
var fx = null
var m_ = null
var hero_ = null
var fat := 1.0
var bare := false
var one := false
var bodies: Array = []  # [{s, at, i, up}]
var since := 0
var row := 0
var great := {}
var ribs: Array = []
var ring := {}
var hand_ = null
var hand_dead := -1.0
var crushed_at := Vector2.INF
var under := false
var away_to := Vector2.INF
var away_for := 0.0
var side := 1
var steady := 0
## (the last act)
var hall := Vector2.ZERO
var ribs_up := 0.0
var heart_at := Vector3.ZERO
var heart_in := 0.0
var heart = null
var bite := {}
var beats := {}
var swim := {}
var over := -1.0
var in_act := 0.0
var bodyless := 0.0
## (how the hero runs, tiles a second, smoothed: every aim is a little ahead of him; and how long he has kept far off)
var hv := Vector2.ZERO
var _hero_was := Vector2.INF
var far_for := 0.0
var _cut_heard := -9.0
const FAR := 4.4
var cords: Array = []
var log_: Array = []


func begun(m) -> void:
	m_ = m


# --- what the game asks of him ---------------------------------------------------------------------------------------------------------------------

func stand_list() -> String:
	if phase >= 3:
		return "bids"
	if phase == 2:
		return "idle1" if one else "idle2"
	return "idle" + ("T" if fat < 0.55 else "") + ("B" if bare else "")


func walk_list() -> String:
	if phase == 2:
		return "walk1" if one else "walk2"
	return "walk" + ("T" if fat < 0.55 else "") + ("B" if bare else "")


func next_lists() -> Array:
	if phase >= 3:
		return ["swims", "stuck", "doubled", "bids"] + (["die"] if m_ != null and m_.life < m_.max_life * 0.12 else [])
	if phase == 2:
		return [stand_list(), "slap1", "falls1"] if one else [stand_list(), "slapL", "slapR", "falls"]
	return [stand_list(), "arm" + stand_list().substr(4), "sink", "reel"]


func lit(_m) -> bool:
	return not under


func _nowhere() -> bool:
	return under


func reachable(_m) -> bool:
	return not under


## Under the floor nothing of him is shown, nor mirrored in the wet stone.
func shown(_m) -> Dictionary:
	return {"hide": true} if under else {}


func invulnerable(_m) -> bool:
	return act != null and act["id"] in ["puts", "gives"]


## His life stands still where an act ends, till the next has begun.
func life_floor(m) -> float:
	if phase <= 1:
		return m.max_life * 0.66
	return m.max_life * 0.33 if phase == 2 else 0.0


## How much of a blow reaches him; what it does to the flesh he wears.
func takes(m, dmg: float, _skill: int, over_time: bool) -> float:
	# (the longer an act of his lasts, the thinner what he wears: after its first forty seconds more of every blow comes through, up to twice)
	return _through(m, dmg, over_time) * clampf(1.0 + (in_act - 40.0) / 40.0, 1.0, 2.0)


func _through(m, dmg: float, over_time: bool) -> float:
	var id: String = "" if act == null else act["id"]
	var h: Vector2 = hero_.world if hero_ != null and is_instance_valid(hero_) else m.world
	if phase <= 1:
		if id in ["onback", "reel"]:
			return dmg * float(THROUGH[id])
		if id == "arm" and act["t"] > ARM_HIT and act["t"] < ARM_LIES + 0.2 and not over_time:
			_cut_arm(0.2, h)
			return dmg * THROUGH["lies"]
		if not over_time and fat > 0.4:
			fat = maxf(0.36, fat - 0.02)
		return dmg * lerpf(0.42, THROUGH["arm"], clampf((fat - 0.36) / 0.5, 0.0, 1.0))
	if phase == 2:
		if id == "falls":
			return dmg * THROUGH["falls"]
		if id == "slap" and not over_time and act["t"] > 0.25 and act["t"] < 1.6:
			# (the hand he stands on: struck twice while the other is up or down, it goes from under him)
			var st: Vector2 = _hand_at(m, -int(act["s"]), true)
			if h.distance_to(st) < h.distance_to(_hand_at(m, int(act["s"]), false)) and h.distance_to(st) < 2.3:
				act["cut"] = int(act.get("cut", 0)) + 1
				if act["cut"] >= 2:
					_note("stood hand struck")
					_do(m, "falls")
		return dmg * THROUGH["act2"]
	if id in ["stuck", "doubled"]:
		return dmg * float(THROUGH[id])
	return dmg * THROUGH["act3"]


func flash_k(m) -> float:
	# (struck, he is lit only in a patch where the blade lands, never more than a sixth of him: the ink's `hit`, fleshmancer_anew.gd)
	var mat = m._sprite.material
	if mat is ShaderMaterial and mat.has_meta("clips"):
		var k := 0.0
		var p := Vector2.ZERO
		if m._flash > 0.0 and hero_ != null and is_instance_valid(hero_):
			var h: Vector2 = Iso.to_screen(hero_.world.x, hero_.world.y)
			var b: Vector2 = Iso.to_screen(m.world.x, m.world.y)
			p = b + (h - b).limit_length(30.0 if phase != 2 else 58.0) + Vector2(0, -34.0)
			k = 0.8
		mat.set_shader_parameter("hit", Vector4(p.x, p.y, 13.0, k))
	return 0.0


## The place lies on him a little, and no more: its lamps and the pink of its cracks would bleach robe, arm and hood to one tone.
func own_light(want: Color) -> Color:
	var c := Color(1.2, 1.13, 1.2).lerp(want, 0.18)
	return Color(minf(c.r, 1.26), minf(c.g, 1.18), minf(c.b, 1.26))


func hurt_voice(m, dmg: float, _crit: bool) -> void:
	# (he does not cry out when struck: only as each quarter of his life goes)
	var q := floori(4.0 * m.life / m.max_life)
	if not has_meta("q"):
		set_meta("q", 4)
	if q < int(get_meta("q")) and dmg > 0.0:
		set_meta("q", q)
		preload("res://scripts/boss_voices.gd").cry(m, "hurt")


# --- his sounds: each a name of its own, borrowed till it has a file of its own (assets/sound/flesh3_<name>_1.mp3) ----------------------------------------

## [the game's own that stands in, db, how low it is played]
const SND := {
	"arm_blow": ["slam", -4.0, 0.62], "arm_up": ["step_carpet", -5.0, 0.7], "cut": ["flesh_hurt", -9.0, 1.0], "sink": ["step_earth", -4.0, 0.7], "swell": ["reap_rise", -8.0, 0.8], "burst": ["explode", -7.0, 0.62],
	"rib_off": ["break_bone", -5.0, 0.8], "rib_throw": ["haymaker", -6.0, 0.7], "rib_lands": ["atkSpear", -7.0, 0.7], "drink": ["leech", -7.0, 0.72], "body": ["break_bone", -8.0, 1.0], "breath": ["boss_roar", -4.0, 0.72],
	"slap": ["explode", -3.0, 0.55], "falls": ["slam", -5.0, 0.5], "ring": ["bones_aggro", -7.0, 0.8], "ring_opens": ["chain_snap", -12.0, 0.6], "shakes": ["flesh_tear", -8.0, 0.8], "hand_claw": ["step_earth", -6.0, 0.9],
	"crush": ["explode", -2.0, 0.5], "heart": ["flesh_tear", -5.0, 0.6], "ribs": ["ledge_crumble", -4.0, 0.6], "beat": ["slam", -3.0, 0.42], "runs": ["step_earth", -9.0, 0.6], "fire": ["fire", -5.0, 0.8], "bite": ["slam", -2.0, 0.5],
	"dead_blow": ["punchWhoosh", -9.0, 0.7], "chest": ["ledge_crumble", -4.0, 0.6], "heart_down": ["slam", -2.0, 0.5], "fire_out": ["fire", -12.0, 0.7],
	"rib_cracks": ["break_bone", -5.0, 0.8], "rib_down": ["atkSpear", -7.0, 0.7], "slips": ["step_earth", -8.0, 0.9],
	"struck": ["shock_beat", -6.0, 0.6], "stops": ["shock_beat", -3.0, 0.4], "hurt": ["flesh_hurt", -4.0, 0.72], "dies": ["flesh_death", -2.0, 0.7],
}


## WHILE HE FIGHTS the hero lies a little lower and what the game plays for his dead is duller (docs/audit/2026-12-24/sounds/flesh/HOW.md); no stock roar.
const STEAD := {"boss_roar": ["flesh3_breath", 0.0, false, 0, true], "step_stone": ["", -4.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["flesh3_x_crit", -3.0],
	"bones_hurt": ["flesh3_x_bones_hurt", -3.0], "bones_death": ["flesh3_x_bones_death", -3.0], "monster_die": ["flesh3_x_die", -3.0],
	"rare": ["flesh3_x_rare", -2.0], "gate_rise": ["flesh3_x_gate", -2.0], "thunder": ["flesh3_x_thunder", -2.0],
	"fleshmancer_roar_1": ["", -4.0]}
## (AS HE DIES: his cry, the gate and the thunder lower still: docs/audit/2026-12-25/sounds/flesh_heart/HOW.md)
static var STEAD_END: Dictionary = STEAD.merged({"gate_rise": ["flesh3_x_gate", -8.0], "thunder": ["flesh3_x_thunder", -8.0], "fleshmancer_death_1": ["", -4.0]}, true)
const STEAD_BEFORE := {"boss_roar": ["flesh3_breath", 0.0, false, 0, true]}


static func soften(sfx, how: Dictionary) -> void:
	if not is_same(sfx.mix, how):
		sfx.mix = how
	sfx.mix_till = sfx._clock + 0.4


## `take`: that one of its files (they take turns), 0: any.
func snd(id: String, take := 0) -> void:
	var sfx = m_.mgr.sfx
	var own := "flesh3_" + id
	if take > 0 and ResourceLoader.exists("res://assets/sound/%s_%d.mp3" % [own, take]):
		preload("res://scripts/boss_voices.gd").say(sfx, "%s_%d" % [own, take])
		return
	if not sfx._takes_of(own).is_empty():
		sfx.play(own, 0.0)
		return
	var q: Array = SND[id]
	var n: int = sfx.asked
	var was = sfx.last_player
	sfx.play(q[0], q[1])
	if sfx.last_player != null and (sfx.last_player != was or n != sfx.asked) and sfx.last_player.playing:
		sfx.last_player.pitch_scale = float(q[2]) * randf_range(0.97, 1.03)


## A line of his, over the runes he carries, however high he stands.
func _calls_out(m, text: String, secs: float) -> void:
	m.say(text, maxf(secs, m.mgr.speak(m.kind, text)), FleshAnew.top(m._sprite) + 30.0)


## (his badges are away while a line of his stands: monster.gd _badges_hidden)
func hides_badges(m) -> bool:
	return m._said_t > 0.0


func line_lift(m) -> float:
	return FleshAnew.top(m._sprite) + 30.0


## (high on the screen his line would lie under his name and his bar up there: it comes down as far as it must, and no farther)
var _line := [-1, 0.0]
func _line_clear(m) -> void:
	if m._said_t <= 0.0:
		return
	if _line[0] != m._said_frame:
		_line = [m._said_frame, m._said_lift]
	var x: Transform2D = m._to_view()
	var top: float = m.get_viewport_rect().size.y * 0.135
	m._said_lift = minf(_line[1], (x.origin.y - top) / maxf(0.01, x.get_scale().y))


func _note(what: String) -> void:
	log_.append([snappedf(_clock, 0.01), what])


## His blow lands on the hero: `from` it (himself, or one of his things).
func strike(_from, hero, id: String, share := -1.0, push := Vector2.ZERO) -> void:
	var m = m_
	var k: float = share if share >= 0.0 else float(DMG[id])
	var before: float = hero.life + hero.barrier
	m.fear_move = id
	m.harm_hero(hero, m._roll() * k)
	m.fear_move = ""
	if hero.life + hero.barrier < before:
		_note("HIT %s %.0f" % [id, before - hero.life - hero.barrier])
		if push != Vector2.ZERO:
			hero.knock(push.normalized(), push.length())
	hero.kick(3.0)


## Before his fight (he waits, or his entrance is to come): his bodies lie there already.
func held_still(m) -> bool:
	var h = m.mgr.hero
	if h == null or not is_instance_valid(h) or m.world.distance_to(h.world) > 26.0:
		return false
	m_ = m
	hero_ = h
	if fx == null:
		_lay(m)
	soften(m.mgr.sfx, STEAD_BEFORE)
	fx.begin(0.0)
	_draw_things(m, h)
	fx.end(0.0)
	return false


# --- his step ----------------------------------------------------------------------------------------------------------------------------------------

func step(m, dt: float, hero) -> void:
	_clock += dt
	m_ = m
	hero_ = hero
	if fx == null:
		_lay(m)
	soften(m.mgr.sfx, STEAD)
	_line_clear(m)
	in_act += dt
	if _hero_was != Vector2.INF and dt > 0.0:
		hv = hv.lerp(((hero.world - _hero_was) / dt).limit_length(6.0), clampf(dt * 9.0, 0.0, 1.0))
	_hero_was = hero.world
	fx.begin(dt)
	fx.lights.clear()
	_come_up(m, dt, hero)
	for k in great:
		great[k] = maxf(0.0, great[k] - dt)
	if act == null and not under:
		_turns(m)
	if act != null:
		_run(m, dt, hero)
	elif phase >= 3:
		_below(m, dt, hero)
	else:
		_about(m, dt, hero)
	_ribs(m, dt, hero)
	_ring(m, dt, hero)
	if phase >= 3:
		_hall(m, dt, hero)
	_draw_things(m, hero)
	if phase == 2 and not str(m._list).begins_with("walk") or phase == 1 and (str(m._list).begins_with("idle") or m._list in ["reel", "onback", "sink"]):
		_quarter(m)
	if not under:
		fx.lights.append({"at": m.world, "r": 270.0 if phase == 2 else 225.0, "col": Color("ff3038"), "k": 1.55 + 0.12 * sin(_clock * 5.3) + 0.08 * sin(_clock * 11.0)})
	_candles(m)
	fx.end(dt)
	m.modulate.a = 0.0 if under else 1.0


## THE CANDLES in the pits along the walls reach in over the wet stone; as he gives the hall his heart they go down.
var _pits = null
func _candles(m) -> void:
	if _pits == null:
		_pits = []
		var place = m.mgr.main.prison_anew if m.mgr.main != null else null
		if place != null and "head" in place and place.head.has("lamps"):
			for l in place.head["lamps"]:
				var p := Vector2(l[0], l[1])
				var d := p.distance_to(hall)
				if d < 15.0 and d > 4.0 and not _pits.any(func(q): return q.distance_to(p) < 3.2):
					_pits.append(p)
			_pits.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.distance_to(hall) < b.distance_to(hall))
	var k: float = 1.0 - 0.75 * clampf(fx.dark / 0.6, 0.0, 1.0)
	for i in mini(9, _pits.size()):
		var p: Vector2 = _pits[i]
		fx.lights.append({"at": p + (hall - p).normalized() * minf(4.2, p.distance_to(hall) * 0.45), "r": 260.0, "col": Color("ff9a3c"), "k": k * (0.85 + 0.06 * sin(_clock * (3.1 + i) + i * 2.0))})


## THE SIX BODIES, as far apart as his hall allows, none where he stands nor against a wall.
func _lay(m) -> void:
	phase = 1
	fx = _new_fx(m)
	hall = m.world
	for r in m.mgr.map.rooms:
		if r["kind"] == "boss":
			hall = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			Workshop.lay(self, m, r)
	fx.centre = hall
	great = {"rib": 3.0, "takes": 6.0, "body": 2.0}
	var got: Array = []
	for tries in 400:
		if got.size() >= BODIES:
			break
		var p := hall + Vector2.from_angle(TAU * randf()) * sqrt(randf_range(0.12, 1.0)) * 8.0
		if not _open(p, 0.9) or p.distance_to(m.world) < 2.2 or not m.mgr.sees(hall, p):
			continue
		if got.any(func(q): return q.distance_to(p) < 4.6 - tries * 0.006):
			continue
		got.append(p)
	for i in got.size():
		var s = Things.make(self, m, "body", got[i], 2.6, 0.5)
		if s != null:
			bodies.append({"s": s, "at": got[i], "i": i % 3, "up": -1.0})


func _new_fx(m):
	return HeartFx.new(m.mgr.perils)


func _open(p: Vector2, r: float) -> bool:
	var g = m_.mgr
	return g.map.walkable(floori(p.x), floori(p.y)) and g.clear(p.x, p.y, r) and g.clear(p.x + r, p.y, 0.2) and g.clear(p.x - r, p.y, 0.2) and g.clear(p.x, p.y + r, 0.2) and g.clear(p.x, p.y - r, 0.2)


## Is an act of his fight over?
func _turns(m) -> void:
	if phase == 1 and (m.life <= m.max_life * 0.661 or (bodies.is_empty() and bodyless > 5.0)):
		_do(m, "puts")
	elif phase == 2 and m.life <= m.max_life * 0.331:
		_do(m, "gives")


func _do(m, id: String, more := {}) -> void:
	act = {"id": id, "i": -1, "t": 0.0, "long": LONG[id]}
	act.merge(more)
	m.state = "act"
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	_note(id)
	var list: String = {"arm": "arm" + stand_list().substr(4), "slap": ("slap1" if one else ("slapL" if int(act.get("s", 1)) > 0 else "slapR")), "falls": "falls1" if one else "falls"}.get(id, id)
	act["list"] = list
	m._set_list(list, true)
	if id in ["puts", "gives"]:
		m.face = Vector2(1, 1).normalized()


func _done(m, wait := 0.3) -> void:
	act = null
	m.state = "chase"
	m._cd = wait
	m._set_list(stand_list(), true)


func _face(m, to: Vector2) -> void:
	if to.length() > 0.01:
		m.face = to.normalized()


## The way his picture shows him facing, and his left of it.
func way(m) -> Vector2:
	return Vector2.from_angle(roundf(m.face.angle() / (PI / 4.0)) * PI / 4.0)


## HE STANDS (and on two hands he strikes too) turned a quarter toward us, never quite sideways: there his staff, or the nearer arm, would hide his hood.
func _quarter(m) -> void:
	var k := posmod(roundi(m.face.angle() / (PI / 4.0)), 8)
	if k == 7:
		m.face = Vector2.from_angle(-0.36)
	elif k == 3:
		m.face = Vector2.from_angle(PI / 2.0 + 0.36)


static func left(f: Vector2) -> Vector2:
	return f.rotated(-PI / 2.0)


## Where one of the two hands is on the floor: the one he stands on, or where the other comes down.
func _hand_at(m, s: int, stands: bool) -> Vector2:
	var f := way(m)
	return m.world + f * (0.41 if stands else 2.98) + left(f) * s * (1.4 if stands else 0.82)


# --- GOING ABOUT (acts 1 and 2) -----------------------------------------------------------------------------------------------------------------------

func _about(m, dt: float, hero) -> void:
	bodyless = bodyless + dt if bodies.is_empty() else 0.0
	var hurry: float = m.frenzy()
	m._cd -= dt * hurry
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	var sees: bool = hero.alive and m.sees_hero(hero)
	if not hero.alive:
		m._set_list(stand_list())
		return
	# (after every second attack he is somewhere else: by a body, or over the floor)
	if since >= 2 and away_to == Vector2.INF:
		since = 0
		if phase == 1 and _hop(m, hero):
			return
		away_to = _elsewhere(m, hero)
		away_for = 2.6
	if away_to != Vector2.INF:
		away_for -= dt
		if away_for <= 0.0 or m.world.distance_to(away_to) < 0.5:
			away_to = Vector2.INF
			m._cd = minf(m._cd, 0.1)
		else:
			_go(m, away_to, dt)
			return
	far_for = far_for + dt if sees and d > FAR else (0.0 if d < FAR - 0.8 else far_for)
	if m._cd <= 0.0 and sees and far_for > 1.4 and _reaches(m, hero, to):
		far_for = 0.0
		return
	if m._cd <= 0.0 and sees and _choose(m, hero, to, d):
		return
	var near := (2.4 if fat >= 0.55 else 1.8) if phase == 1 else 2.7
	if d > near + 0.3 or not sees:
		_go(m, hero.world, dt, not sees)
	else:
		_face(m, to)
		m._set_list(stand_list())


## THE HERO KEEPS FAR OFF: his rib; or he comes up out of the body nearest the hero; on two hands, the ring, or a blow that splits the floor to him.
func _reaches(m, hero, to: Vector2) -> bool:
	if phase == 1:
		if great["rib"] <= 0.0 and ribs.is_empty() and not bare:
			great["rib"] = GREAT
			_face(m, to)
			_do(m, "rib")
			return true
		var b := {}
		for q in bodies:
			if b.is_empty() or q["at"].distance_to(hero.world) < b["at"].distance_to(hero.world):
				b = q
		# (a door nearer the hero by two tiles than he is himself; else his arm splits the floor to him)
		if not b.is_empty() and b["at"].distance_to(hero.world) < minf(4.0, to.length() - 2.0) and _hop(m, hero, true):
			return true
		_face(m, to)
		_do(m, "arm", {"far": true})
		snd("arm_up")
		return true
	_face(m, to)
	if great.get("ring", 0.0) <= 0.0 and ring.is_empty() and hand_ == null:
		great["ring"] = GREAT + 5.0
		_do(m, "calls")
	else:
		side = -1 if one else -side
		_do(m, "slap", {"s": side, "far": true})
	return true


## What he does now: true if he has begun it.
func _choose(m, hero, to: Vector2, d: float) -> bool:
	var plain := d < (3.4 if fat >= 0.55 else 2.5) if phase == 1 else d < 3.9
	var big := ""
	if row >= 1:
		if phase == 1:
			var b := _nearest_body(m.world, 8.0, 1.7)
			if great["rib"] <= 0.0 and d > 1.3 and ribs.is_empty() and not bare:
				big = "rib"
			elif great["takes"] <= 0.0 and not b.is_empty() and (fat < 0.75 or raised_by(m) < 2):
				big = "takes"
		else:
			if great.get("shakes", 0.0) <= 0.0 and not one:
				big = "shakes"
			elif great.get("ring", 0.0) <= 0.0 and ring.is_empty() and hand_ == null:
				big = "calls"
	if big != "":
		row = 0
		since += 1
		_face(m, to)
		match big:
			"takes":
				great["takes"] = GREAT
				var b := _nearest_body(m.world, 8.0, 1.7)
				_face(m, b["at"] - m.world)
				_do(m, "takes", {"b": b})
			"rib":
				great["rib"] = GREAT
				_do(m, "rib")
			"shakes":
				great["shakes"] = 999.0
				_do(m, "shakes")
			"calls":
				great["ring"] = GREAT + 5.0
				_do(m, "calls")
		return true
	if not plain:
		return false
	row += 1
	since += 1
	_face(m, to)
	if phase == 1:
		_do(m, "arm")
		snd("arm_up")
	else:
		side = -1 if one else (1 if to.dot(left(way(m))) > 0.0 else -1)
		_do(m, "slap", {"s": side})
	return true


func _go(m, at: Vector2, dt: float, by_flow := false) -> void:
	var to: Vector2 = at - m.world
	var v: Vector2 = to.normalized() if not by_flow else m.mgr.flow_dir(m.world)
	if v == Vector2.ZERO:
		v = to.normalized()
	var sp := (PACE1 if phase == 1 else PACE2) * float(m.slow()) * float(m.rage())
	m.face = m.face.slerp(v, clampf(dt * (7.0 if phase == 1 else 4.0), 0.0, 1.0)).normalized() if m.face.dot(v) > -0.98 else v
	var st := v * sp * dt
	var was: Vector2 = m.world
	if m.mgr.clear(m.world.x + st.x, m.world.y, 0.42):
		m.world.x += st.x
	if m.mgr.clear(m.world.x, m.world.y + st.y, 0.42):
		m.world.y += st.y
	if m.world.distance_to(was) < sp * dt * 0.2:
		away_to = Vector2.INF
	m._set_list(walk_list())
	# (his hands stand where they are put: his pictures go by the ground he covers)
	gt += m.world.distance_to(was) / (PACE1 if phase == 1 else PACE2)
	m._anim_t = fposmod(gt, m.art.length(m._list))


func _elsewhere(m, hero) -> Vector2:
	var best := Vector2.INF
	var v := -INF
	for i in 40:
		var p := hall + Vector2.from_angle(TAU * randf()) * randf_range(1.0, 7.5)
		if not _open(p, 0.8) or not m.mgr.sees(m.world, p):
			continue
		var far: float = p.distance_to(m.world)
		var k := -absf(far - 5.0) - absf(p.distance_to(hero.world) - 4.6) * 0.8
		if k > v and far > 2.6:
			v = k
			best = p
	return best


# --- HIS BODIES -------------------------------------------------------------------------------------------------------------------------------------

func _nearest_body(p: Vector2, far: float, least := 0.0) -> Dictionary:
	var out := {}
	for b in bodies:
		if b["up"] < 0.0 and b["at"].distance_to(p) < far and b["at"].distance_to(p) >= least and (out.is_empty() or b["at"].distance_to(p) < out["at"].distance_to(p)) and m_.mgr.sees(p, b["at"]):
			out = b
	return out


## BODY TO BODY: down where he stands, and out of one well away from the hero; none there: he must go over the floor.
func _hop(m, hero, near := false) -> bool:
	if great["body"] > 0.0:
		return false
	var pick := {}
	var v := -INF
	for b in bodies:
		var d: float = b["at"].distance_to(hero.world)
		# (never one out of the hero's sight: a body further off than that is no help to him)
		if d < (0.0 if near else 2.6) or d > 7.6 or b["at"].distance_to(m.world) < 2.5:
			continue
		var k := -absf(d - (1.8 if near else 3.9)) + randf()
		if k > v:
			v = k
			pick = b
	if pick.is_empty():
		return false
	great["body"] = 5.0
	_do(m, "sink", {"b": pick})
	snd("sink")
	return true


func thing_fell(h, s) -> void:
	match h.what:
		"body":
			for b in bodies:
				if b["s"] == s:
					bodies.erase(b)
					fx.marks.append({"k": "smash", "a": b["at"], "t": 0.0, "dur": 9.0})
					_note("body smashed")
					# (one he was drinking from, or coming out of)
					if act != null and act.get("b") == b:
						if act["id"] == "takes":
							_cut_drink(m_)
						elif act["id"] == "sink":
							act["gone"] = true
					break
			snd("body")
		"cord":
			if not ring.is_empty() and h.i >= 0:
				_open_ring(h.i)
			elif act != null and act["id"] == "takes":
				_cut_drink(m_)
		"rib":
			for r in ribs:
				if r["s"] == s:
					r["state"] = "broken"
					r["t"] = 0.0
					r["s"] = null
			bare = true
			snd("rib_off")
			_note("rib broken")
			if phase == 1 and (act == null or act["id"] in ["call", "arm"]):
				_do(m_, "reel")
		"hand":
			crushed_at = s.world
			hand_dead = 0.0
			hand_ = null
			_note("hand killed")


func _cut_arm(by: float, h: Vector2) -> void:
	var was := fat
	fat = maxf(0.36, fat - by)
	var f := way(m_)
	var at: Vector2 = m_.world + f * clampf((h - m_.world).dot(f), 0.8, 2.2)
	fx.marks.append({"k": "lumps", "a": at, "t": 0.0, "dur": 0.5, "s": randf() * 9.0})
	if _clock - _cut_heard > 1.6:
		_cut_heard = _clock
		snd("cut")
	if was >= 0.55 and fat < 0.55:
		_note("arm spent")


func _cut_drink(m) -> void:
	_end_cords()
	fat = 0.36
	_note("drink cut")
	_do(m, "reel")
	snd("cut")


func _end_cords() -> void:
	for c in cords:
		Things.away(c)
	cords = []


# --- HIS ACTS ---------------------------------------------------------------------------------------------------------------------------------------

func _run(m, dt: float, hero) -> void:
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage())
	var t1: float = A["t"]
	m._anim_t = t1
	var at := func(T: float) -> bool: return t0 < T and t1 >= T
	var f := way(m)
	var to: Vector2 = hero.world - m.world
	match A["id"]:
		"arm":
			if t1 < 0.52:
				_face(m, to + hv * 0.3 if (to + hv * 0.3).length() > 0.5 else to)
			var L := 3.35 * (0.62 + 0.38 * clampf(fat, 0.36, 1.0))
			if at.call(0.52):
				fx.shade(m.world + way(m) * 0.7, m.world + way(m) * (L - 0.5), 0.8, 0.28, 0.36)
			if at.call(ARM_HIT - 0.2):
				preload("res://scripts/boss_voices.gd").cry(m, "effort")
			if at.call(ARM_HIT):
				snd("arm_blow")
				fx.hole(m.world + f * (L - 0.75), 0.85)
				hero.kick(4.0)
				if _along(m.world, f, to, -0.3, L, 0.95):
					strike(m, hero, "arm", -1.0, f * 0.8)
				elif A.get("far", false):
					_splits(A, m.world + f * (L - 0.75), hero)
			_split_runs(m, A, dt, hero)
			if t1 >= A["long"]:
				_done(m, 0.25)
		"rib":
			if t1 < 0.76:
				_face(m, to)
				var ahead: Vector2 = to + hv * (0.24 + to.length() / 17.0)
				A["aim"] = ahead.normalized() if ahead.length() > 0.4 else to.normalized()
				A["far"] = clampf(to.length() + 1.6, 4.0, 10.5)
			if at.call(0.5):
				snd("rib_off")
			if at.call(0.76):
				var a: Vector2 = A["aim"]
				var far := 1.0
				while far < A["far"] and m.mgr.clear(m.world.x + a.x * (far + 0.4), m.world.y + a.y * (far + 0.4), 0.2):
					far += 0.25
				A["far"] = far
				fx.split(m.world, a, far, 0.22, 1.5)
			if at.call(RIB_GOES):
				snd("rib_throw")
				ribs.append({"state": "fly", "t": 0.0, "from": m.world + (A["aim"] as Vector2) * 1.1, "f": A["aim"], "far": A["far"] - 1.1, "x": 0.0, "hit": false, "s": null})
			if t1 >= A["long"]:
				_done(m, 0.3)
		"call":
			_face(m, A["at"] - m.world)
			if at.call(0.9):
				for r in ribs:
					if r["state"] == "stands":
						Things.away(r["s"])
						r["s"] = null
						r["state"] = "home"
						r["t"] = 0.0
						r["from"] = r["at"]
						r["hit"] = false
						snd("rib_throw")
			if t1 >= A["long"]:
				_done(m, 0.3)
		"takes":
			_drinks(m, A, t0, t1)
		"reel":
			if t1 >= A["long"]:
				_done(m, 0.2)
		"sink":
			if at.call(0.45):
				var b: Dictionary = A["b"]
				if bodies.has(b):
					b["up"] = 0.0
					snd("swell")
			if t1 >= A["long"]:
				under = true
				if t1 >= 1.4:
					_comes_out(m, A, hero)
		"burst", "onback":
			if at.call(0.1):
				snd("burst" if A["id"] == "burst" else "falls")
				hero.kick(4.0)
			if A["id"] == "burst":
				if t1 < 0.34:
					_face(m, to + hv * 0.12)
				if at.call(0.14) and to.length() < 2.0:
					A["hit"] = true
					strike(m, hero, "burst", -1.0, to.normalized() * 1.2)
				# (and the arm he comes out with falls before him)
				if at.call(0.34):
					fx.shade(m.world + way(m) * 0.8, m.world + way(m) * 2.5, 0.95, 0.2, 0.28)
				if at.call(0.6):
					fx.hole(m.world + f * 2.4, 0.85)
					if not A.get("hit", false) and _along(m.world, f, to, -0.2, 3.35, 1.25):
						strike(m, hero, "burst", -1.0, f * 0.8)
			if t1 >= A["long"]:
				# (out of a body, and the hero far off: his rib at once, if he may)
				_done(m, 0.02 if great["rib"] <= 0.0 else 0.25)
		"puts":
			_puts_on(m, A, t0, t1, hero)
		"slap":
			if t1 < 0.5:
				m.face = m.face.slerp(to.normalized(), clampf(dt * 6.0, 0.0, 1.0)).normalized() if to.length() > 0.1 and m.face.dot(to.normalized()) > -0.98 else m.face
			var p := _hand_at(m, A["s"], false)
			# (as he rears he shifts his weight, back or on, a tile and no more, so that the hand comes down where the hero is going)
			if not A.get("far", false) and t1 > 0.12 and t1 < 0.86:
				var on_: Vector2 = (A["p"] if A.has("p") else hero.world + hv * 0.3) - p
				var st: Vector2 = on_.limit_length(minf(2.6 * dt, 1.0 - float(A.get("gone", 0.0))))
				if m.mgr.clear(m.world.x + st.x, m.world.y + st.y, 0.42):
					m.world += st
					A["gone"] = float(A.get("gone", 0.0)) + st.length()
				p = _hand_at(m, A["s"], false)
			if at.call(0.5):
				A["p"] = p if A.get("far", false) else p + (hero.world + hv * 0.3 - p).limit_length(minf(0.9, 1.0 - float(A.get("gone", 0.0))))
				fx.shade(A["p"], A["p"], 1.25, 0.36, 0.42)
			if at.call(SLAP_HIT):
				p = A.get("p", p)
				snd("slap")
				hero.kick(6.0)
				fx.hole(p, 1.15, 26.0)
				# (the whole forearm comes down, from his shoulder out to the hand)
				var sh: Vector2 = m.world + f * 0.9 + left(f) * float(A["s"]) * 0.9
				if hero.world.distance_to(p) < 1.35 or hero.world.distance_to(Geometry2D.get_closest_point_to_segment(hero.world, sh, p)) < 0.95:
					strike(m, hero, "slap", -1.0, (hero.world - m.world).normalized() * 0.9)
				elif A.get("far", false):
					_splits(A, p, hero)
				if hand_ != null and is_instance_valid(hand_) and hand_.world.distance_to(p) < 1.45:
					_crush(m)
					return
			_split_runs(m, A, dt, hero)
			if t1 >= A["long"]:
				_done(m, 0.2)
		"falls":
			if at.call(0.42):
				snd("falls")
				hero.kick(4.0)
			if t1 >= A["long"]:
				_done(m, 0.2)
		"calls":
			if at.call(0.6):
				snd("ring")
				if _clock - _last_call <= CALL_GAP:
					# (not over his line)
					preload("res://scripts/boss_voices.gd").cry(m, "effort")
				_call_ring(m, hero)
				if _clock - _last_call > CALL_GAP:
					_last_call = _clock
					_calls_out(m, "The cult thanks you for the flesh.", 2.2)
			if t1 >= A["long"]:
				_done(m, 0.2)
		"shakes":
			if at.call(0.15):
				snd("shakes")
			if at.call(HAND_GOES):
				one = true
				var p: Vector2 = m.world + f * 1.9 + left(f) * 1.3
				if not m.mgr.clear(p.x, p.y, 0.4):
					p = m.world + f * 0.8
				hand_ = Things.make(self, m, "hand", p, 9.0, 0.5)
				if hand_ != null:
					hand_.face = f
			if t1 >= A["long"]:
				_done(m, 0.3)
		"gives":
			_gives(m, A, t0, t1, hero)
		"swims":
			if at.call(0.05):
				snd("fire")
			var u0 := clampf((t0 - POURS[0]) / (POURS[1] - POURS[0]), 0.0, 1.0)
			var u1 := clampf((t1 - POURS[0]) / (POURS[1] - POURS[0]), 0.0, 1.0)
			if t1 > POURS[0] and t1 < POURS[1] + 0.45:
				# (thrown round to his left, as he is painted: src/art/fleshmancer_fight_moves.ts swimSpin)
				var a0 := f.angle() - deg_to_rad(_spun(0.0))
				var a := f.angle() - deg_to_rad(_spun(u1))
				var from := f.angle() - deg_to_rad(maxf(_spun(0.0), _spun(u1) - 300.0))
				fx.curtain("fire", m.world, from, a, 1.95, 44.0 * clampf((POURS[1] + 0.45 - t1) / 0.4, 0.0, 1.0))
				if not A.get("hit", false) and u1 > u0 and to.length() < 2.3 and to.length() > 0.2:
					var h := fposmod(a0 - to.angle(), TAU)
					var s0 := deg_to_rad(_spun(u0) - _spun(0.0))
					var s1 := deg_to_rad(_spun(u1) - _spun(0.0))
					if (h > s0 - 0.12 and h <= s1 + 0.12) or (h + TAU > s0 and h + TAU <= s1):
						A["hit"] = true
						strike(m, hero, "swims")
			if at.call(POURS[1]):
				fx.flame(m.world, f, 0.0, TAU, 1.95)
			if t1 >= A["long"]:
				_goes_under(m, 0.55)
		"stuck":
			if at.call(0.28):
				snd("falls")
			if t1 >= A["long"]:
				_goes_under(m, 0.5)
		"doubled":
			if t1 >= A["long"]:
				_goes_under(m, 0.4)
		"bids":
			if at.call(BIDS):
				snd("beat")
				hero.kick(3.0)
				if A["what"] == "beat":
					beats = {"n": 0, "t": -0.35}
				else:
					_bite(hero)
			if t1 >= A["long"]:
				_goes_under(m, 0.4)


## FROM AFAR: the floor splits from under his hand to where the hero is going, and runs at him.
func _splits(A: Dictionary, p: Vector2, hero) -> void:
	var f: Vector2 = (hero.world + hv * 0.35 - p).normalized()
	A["run"] = {"from": p, "f": f, "x": 0.6}
	_note("crack")
	fx.split(p, f, CRACK, CRACK / CRACK_PACE, 1.6)


func _split_runs(m, A: Dictionary, dt: float, hero) -> void:
	if not A.has("run"):
		return
	var q: Dictionary = A["run"]
	var x0: float = q["x"]
	q["x"] = minf(CRACK, x0 + CRACK_PACE * dt)
	var o: Vector2 = hero.world - q["from"]
	if not q.has("hit") and x0 < CRACK and o.dot(q["f"]) > x0 - 0.4 and o.dot(q["f"]) < q["x"] + 0.4 and absf(o.cross(q["f"])) < 0.6:
		q["hit"] = true
		strike(m, hero, "crack")


static func _spun(u: float) -> float:
	return -100.0 + 400.0 * (1.0 - pow(1.0 - u, 1.5))


## Is `to` (from where he stands) between so far and so far along his way, and no further to a side than `wide`?
static func _along(_at: Vector2, f: Vector2, to: Vector2, near: float, far: float, wide: float) -> bool:
	var x := to.dot(f)
	return x > near and x < far + 0.25 and absf(to.cross(f)) < wide


## He tears his way out of the body, or, the hero there first, falls out of it on his back.
func _comes_out(m, A: Dictionary, hero) -> void:
	var b: Dictionary = A["b"]
	if A.get("gone", false) or not bodies.has(b):
		# (his door smashed while he was in it: out through what is left of it, on his back)
		m.world = b["at"]
		under = false
		_face(m, hero.world - m.world)
		_do(m, "onback")
		return
	b["up"] = -1.0
	m.world = b["at"]
	under = false
	_face(m, hero.world - m.world)
	var there: bool = hero.world.distance_to(b["at"]) < 1.55
	_note("hero there first" if there else "comes out")
	_do(m, "onback" if there else "burst")
	fx.hole(m.world, 0.9)


func _drinks(m, A: Dictionary, t0: float, t1: float) -> void:
	var b: Dictionary = A["b"]
	var f: Vector2 = (b["at"] - m.world).normalized()
	_face(m, f)
	if t1 >= A["long"]:
		fat = 1.0
		_done(m, 0.2)
		return
	if not bodies.has(b):
		fat = maxf(fat, clampf((t1 - 0.6) / 1.5, 0.0, 1.0))
		return
	var hand: Vector2 = m.world + way(m) * 1.9 + left(way(m)) * 0.4
	if t0 < 0.45 and t1 >= 0.45:
		snd("drink")
		if _clock - _last_call > CALL_GAP:
			_last_call = _clock
			_calls_out(m, "Fall, and rise for me.", 1.8)
		var c = Things.make(self, m, "cord", hand.lerp(b["at"], 0.5), 2.0, 0.55)
		if c != null:
			c.h2.i = -1
			cords.append(c)
	if t1 > 0.45 and t1 < 2.1:
		for k in 3:
			var o: Vector2 = f.orthogonal() * (k - 1) * 0.16
			fx.cord("drink%d" % k, Vector3(b["at"].x + o.x, b["at"].y + o.y, 8.0), Vector3(hand.x + o.x * 0.5, hand.y + o.y * 0.5, 70.0), fposmod(t1 * 1.4 + k * 0.33, 1.0), [4.2, 3.2, 2.8][k])
	if t0 < 2.1 and t1 >= 2.1:
		_end_cords()
		bodies.erase(b)
		Things.away(b["s"])
		fx.marks.append({"k": "stain", "a": b["at"], "t": 0.0, "dur": 30.0})
		if raised_by(m) < 4:
			raise_dead(m, b["at"], hero_, 0.9)
			var last = m.mgr.list.back()
			if last.kind == "skeleton":
				last.set_meta("raised_by", m)
		_note("drank")
	if t1 > 1.0:
		fat = maxf(fat, clampf((t1 - 0.6) / 1.5, 0.0, 1.0))


# --- THE RIB ----------------------------------------------------------------------------------------------------------------------------------------

func _ribs(m, dt: float, hero) -> void:
	for r in ribs.duplicate():
		r["t"] += dt
		match r["state"]:
			"fly", "home":
				var a: Vector2 = r["f"] if r["state"] == "fly" else (m.world - r["from"]).normalized()
				var far: float = r["far"] if r["state"] == "fly" else (m.world - r["from"]).length()
				var x0: float = r["t"] * 17.0 - dt * 17.0
				var x1 := minf(far, r["t"] * 17.0)
				var d: Vector2 = hero.world - r["from"]
				if not r["hit"] and d.dot(a) > x0 - 0.45 and d.dot(a) < x1 + 0.45 and absf(d.cross(a)) < 0.7:
					r["hit"] = true
					strike(m, hero, "rib", -1.0, a * 1.0)
				# (what of his own stands in its way takes it too)
				var at: Vector2 = r["from"] + a * x1
				# (painted the other way round: a turn to the left on the floor is one to the right in its pictures)
				fx.put("rib", "spear", posmod(roundi(-a.angle() / TAU * 32.0), 32), at, 0.0)
				if x1 >= far:
					if r["state"] == "home":
						ribs.erase(r)
						continue
					r["state"] = "stands"
					r["t"] = 0.0
					r["at"] = at
					snd("rib_lands")
					hero.kick(3.0)
					fx.hole(at, 0.5)
					r["s"] = Things.make(self, m, "rib", at, 2.0, 0.45)
			"stands":
				fx.put("rib", "planted", 0, r["at"])
				if r["t"] > 4.2 and act == null and phase == 1 and away_to == Vector2.INF:
					_do(m, "call", {"at": r["at"]})
			"broken":
				fx.put("rib", "broken", 0, r["at"], 0.0, 0.0, Color(1, 1, 1, clampf((8.0 - r["t"]) / 0.6, 0.0, 1.0)))
				if r["t"] > 8.0:
					ribs.erase(r)


func _drop_ribs() -> void:
	for r in ribs:
		Things.away(r["s"])
	ribs = []


# --- THE FIRST CHANGE: HE PUTS THE DEAD ON -----------------------------------------------------------------------------------------------------------

func _puts_on(m, A: Dictionary, t0: float, t1: float, hero) -> void:
	if t0 <= 0.0001:
		_drop_ribs()
		_end_cords()
		A["from"] = []
		for b in bodies:
			A["from"].append({"at": b["at"], "i": b["i"]})
			Things.away(b["s"])
		bodies = []
		# (the dead he raised go to him as well)
		for o in m.mgr.list:
			if is_instance_valid(o) and o != m and not o.dead and o.kind == "skeleton" and o.pack_id == m.pack_id:
				A["from"].append({"at": o.world, "i": -1})
				gone(o)
				o.dead = true
		snd("breath")
		_last_call = _clock
		_calls_out(m, "Your bones will serve.", 2.2)
	if t1 < PUTS_ON:
		for k in A["from"].size():
			var q: Dictionary = A["from"][k]
			var u := smooth((t1 - 0.55) / (PUTS_ON - 0.55))
			var p: Vector2 = q["at"].lerp(m.world, u * 0.93)
			fx.put("drag%d" % k, "lie%d" % q["i"] if q["i"] >= 0 else "fell", 0, p)
			if t1 > 0.3 and u < 0.9:
				var o := Vector2(0.18, -0.18) * (1.0 if k % 2 == 0 else -1.0)
				fx.cord("drag%d" % (100 + k), Vector3(p.x, p.y, 7.0), Vector3(m.world.x + o.x, m.world.y + o.y, 40.0), fposmod(t1 * 1.3 + k * 0.2, 1.0), 4.0)
	if t0 < PUTS_ON and t1 >= PUTS_ON:
		hero.kick(6.0)
		snd("slap")
		phase = 2
		in_act = 0.0
		row = 0
		since = 0
		great["ring"] = 7.0
		great["shakes"] = 17.0
		fx.hole(m.world + Vector2(1, 1) * 0.3 + Vector2(1, -1) * 0.95, 0.9, 26.0)
		fx.hole(m.world + Vector2(1, 1) * 0.3 - Vector2(1, -1) * 0.95, 0.9, 26.0)
	if t1 >= A["long"]:
		_done(m, 0.2)


# --- THE RING CLOSES --------------------------------------------------------------------------------------------------------------------------------

const LINKS := 10
const RING_FROM := 5.0
const TREAD := 0.62
const STRIDE := 0.44
func _call_ring(m, hero) -> void:
	var c: Vector2 = hero.world.lerp(hall, 0.45)
	ring = {"c": c, "r": RING_FROM, "t": 0.0, "open": -1.0, "again": 0.0, "from": m.world}
	for i in LINKS:
		var s = Things.make(self, m, "cord", _tie(i), 2.0, 0.5)
		if s != null:
			s.h2.i = i
			cords.append(s)


func _link(i: int, r := -1.0) -> Vector2:
	var q: float = ring["r"] if r < 0.0 else r
	return ring["c"] + Vector2.from_angle(TAU * i / LINKS) * q


func _tie(i: int) -> Vector2:
	return (_link(i) + _link((i + 1) % LINKS)) / 2.0


func _open_ring(i: int) -> void:
	if ring["open"] >= 0.0:
		return
	ring["open"] = 0.0
	ring["at"] = i
	_note("ring cut")
	snd("ring_opens")
	var keep: Array = cords
	cords = []
	for s in keep:
		if is_instance_valid(s) and s.h2.i != i:
			Things.away(s)
	if phase == 2 and (act == null or act["id"] in ["slap", "shakes"]):
		if act == null or act["id"] == "slap":
			_do(m_, "falls")


func _ring(m, dt: float, hero) -> void:
	if ring.is_empty():
		return
	ring["t"] += dt
	ring["again"] = maxf(0.0, ring["again"] - dt)
	var t: float = ring["t"]
	if ring["open"] >= 0.0:
		ring["open"] += dt
		var o: float = ring["open"]
		for i in LINKS:
			var away: float = clampf(o / 0.25, 0.0, 1.0) * 0.9
			var p := _link(i, ring["r"] + away)
			if _stands_there(p):
				fx.put("link%d" % i, "fell", 0 if o < 0.25 else 1, p, maxf(0.0, 26.0 * sin(PI * clampf(o / 0.25, 0.0, 1.0))), 0.0, Color(1, 1, 1, clampf((1.6 - o) / 0.4, 0.0, 1.0)))
		if o > 1.6:
			ring = {}
		return
	# (up out of the floor, then a tread at a time)
	var up := clampf(t / 0.7, 0.0, 1.0)
	var n := maxf(0.0, (t - 0.9) / TREAD)
	ring["r"] = RING_FROM - STRIDE * (floorf(n) + smooth(fposmod(n, 1.0) * 1.8)) if t > 0.9 else RING_FROM
	var r: float = ring["r"]
	for i in LINKS:
		var p := _link(i)
		if not _stands_there(p):
			continue
		var s: Sprite2D = fx.put("link%d" % i, "link%d" % posmod(roundi((TAU * i / LINKS + PI) / (PI / 4.0)), 8), int(fposmod(n * 3.0, 6.0)) if t > 0.9 else 0, p, -40.0 * (1.0 - up) if up < 1.0 else 0.0)
		s.modulate.a = up
		var j := (i + 1) % LINKS
		var q := _link(j)
		if up >= 1.0 and _stands_there(q):
			var e := (q - p) * minf(0.36, 0.45 / maxf(0.2, p.distance_to(q)))
			fx.cord("tie%d" % i, Vector3(p.x + e.x, p.y + e.y, 24.0), Vector3(q.x - e.x, q.y - e.y, 24.0), -1.0, 3.0, -1.0, 4.0)
	for s in cords:
		if is_instance_valid(s) and s.h2.i >= 0:
			s.world = _tie(s.h2.i)
	var d: Vector2 = hero.world - ring["c"]
	if up >= 1.0 and absf(d.length() - r) < 0.42 and ring["again"] <= 0.0 and hero.alive and r > 1.0:
		ring["again"] = 1.0
		strike(m, hero, "ring", -1.0, (-d if d.length() < r + 0.1 else d).normalized() * 0.7)
	if r <= 0.95:
		snd("ring")
		if d.length() < 1.5:
			strike(m, hero, "clench")
		_note("ring shut")
		for s in cords:
			Things.away(s)
		cords = []
		ring["open"] = 0.0
		ring["at"] = -1


func _stands_there(p: Vector2) -> bool:
	return m_.mgr.map.walkable(floori(p.x), floori(p.y))


# --- THE HAND THAT WALKS: under his own blow -------------------------------------------------------------------------------------------------------------

func _crush(m) -> void:
	crushed_at = hand_.world
	hand_dead = 0.0
	Things.away(hand_)
	hand_ = null
	_note("hand crushed by himself")
	snd("crush")
	hero_.kick(7.0)
	_do(m, "falls")


# --- THE SECOND CHANGE: HE GIVES THE HALL HIS HEART -----------------------------------------------------------------------------------------------------

const HEART_UP := 30.0
func _gives(m, A: Dictionary, t0: float, t1: float, hero) -> void:
	if t0 <= 0.0001:
		if hand_ != null:
			crushed_at = hand_.world
			hand_dead = 0.0
			Things.away(hand_)
			hand_ = null
		if not ring.is_empty() and ring["open"] < 0.0:
			_open_ring(-2)
		_end_cords()
		snd("falls")
	if t0 < 0.35 and t1 >= 0.35:
		hero.kick(5.0)
		fx.hole(m.world + Vector2(1, -1) * 1.1, 0.9, 40.0)
		fx.hole(m.world - Vector2(1, -1) * 1.1, 0.9, 40.0)
	# (it stretches for 0.98 s and gives way as the heart comes free)
	if t0 < HEART_GOES - 0.98 and t1 >= HEART_GOES - 0.98 or t0 <= 0.0001 and HEART_GOES < 0.98:
		snd("heart")
	if t0 < HEART_GOES + 0.15 and t1 >= HEART_GOES + 0.15:
		preload("res://scripts/boss_voices.gd").cry(m, "roar")
	if t0 < HEART_GOES and t1 >= HEART_GOES:
		phase = 3
		in_act = 0.0
		fx.lay_net(hall, m.mgr.map)
		fx.dark_to = 0.62
		heart_at = Vector3(m.world.x, m.world.y, 62.0)
		great["beat"] = 5.0
		great["bite"] = 10.0
	if t1 > HEART_GOES:
		var u := smooth((t1 - HEART_GOES) / 1.1)
		var from := Vector3(m.world.x, m.world.y, 62.0)
		heart_at = from.lerp(Vector3(hall.x, hall.y, HEART_UP), u)
		heart_at.z += 46.0 * sin(PI * u)
	if t0 < 2.1 and t1 >= 2.1:
		hero.kick(6.0)
	if t1 >= A["long"]:
		_goes_under(m, 0.7)


# --- ACT 3: THE HALL IS HIS BODY ---------------------------------------------------------------------------------------------------------------------------

const LURKS := 2.4
var lurk := 0.0
func _goes_under(m, wait: float) -> void:
	act = null
	under = true
	m.state = "chase"
	m._cd = wait
	swim = {}


## Under the floor: what he does next; the lump that runs to where he will come up.
func _below(m, dt: float, hero) -> void:
	m._cd -= dt * float(m.frenzy())
	fx.lump = Vector2(-1, 0)
	if not hero.alive:
		return
	if not swim.is_empty():
		swim["t"] += dt
		var u: float = clampf(swim["t"] / float(swim["long"]), 0.0, 1.0)
		# (the lump follows him along its cord till it is half way there)
		if str(swim["what"]) == "" and u < 0.55:
			var n: Dictionary = fx.on_cord(hero.world + hv * 0.35)
			if n["d"] < INF and n["path"] == swim["path"]:
				swim["k"] = n["k"]
				swim["at"] = n["at"]
		fx.lump = Vector2(swim["path"], lerpf(swim["k0"], swim["k"], u))
		if u >= 1.0:
			_comes_up(m, hero)
		return
	if m._cd > 0.0 or (not beats.is_empty() and (int(beats["n"]) < 1 or float(beats["t"]) < 0.9)) or bite.get("t", -1.0) >= 0.0 and bite["t"] < 1.2:
		return
	var big := ""
	if row >= 1:
		if not beats.is_empty():
			big = ""
		elif great["bite"] <= 0.0 and bite.is_empty():
			big = "bite"
		elif great["beat"] <= 0.0 and bite.is_empty():
			big = "beat"
	var q: Dictionary
	if big != "":
		row = 0
		great[big] = GREAT
		q = fx.on_cord(hero.world, hero.world, 3.6)
	else:
		q = fx.on_cord(hero.world)
		# (the hero on bare stone: he lies in wait at the nearest cord, his lump stirring there, and only after a while tries it all the same)
		if float(q["d"]) > 2.05 and float(q["d"]) < INF and lurk < LURKS:
			lurk += dt
			fx.lump = Vector2(q["path"], float(q["k"]) + 0.03 * sin(_clock * 6.0))
			return
		lurk = 0.0
		row += 1
	if q.get("d", INF) == INF:
		q = {"path": 0, "k": 0.4, "at": hall + Vector2(1, 0), "d": 3.0}
	swim = {"path": q["path"], "k": q["k"], "k0": float(q["k"]) + (0.42 if float(q["k"]) < 0.5 else -0.42), "at": q["at"], "t": 0.0, "long": 0.95 if big == "" else 0.6, "what": big}
	snd("runs")


func _comes_up(m, hero) -> void:
	var s := swim
	swim = {}
	fx.lump = Vector2(-1, 0)
	m.world = s["at"]
	under = false
	_face(m, hero.world - m.world)
	fx.hole(m.world, 0.7)
	hero.kick(2.0)
	if s["what"] != "":
		_do(m, "bids", {"what": s["what"]})
	elif m.world.distance_to(hero.world) <= 2.25:
		_do(m, "swims")
	else:
		# (the hero on bare stone, further from any cord than his fire goes)
		_note("fell short")
		_do(m, "stuck")


## THE HALL BITES: the rib nearest the hero bends over him.
func _bite(hero) -> void:
	var i := 0
	for k in HeartFx.BITERS:
		if fx.root(k).distance_to(hero.world) < fx.root(i).distance_to(hero.world):
			i = k
	var to: Vector2 = hero.world
	bite = {"i": i, "to": to, "t": 0.0, "down": 0.0}
	bite["shade"] = fx.shade(to, to, 1.3, 0.75, 0.86)
	_note("bites")


const BITE_AT := 0.85
const BITE_HOLDS := 5.4
const CHEST_AT := 0.52
var chest_up := false
func _hall(m, dt: float, hero) -> void:
	var grow := clampf((in_act - 0.35) / 0.9, 0.0, 1.0)
	fx.grown = grow
	if in_act > 4.0 and hand_dead < 0.0 and hand_ == null and fx._tex2 != null:
		fx.spare()
	# (heard as the first stone lifts; the ribs shut two thirds of a second later)
	if in_act >= CHEST_AT and not chest_up:
		chest_up = true
		snd("chest")
	ribs_up = smooth((in_act - 0.4) / 0.8)
	var spots: Array = [[hero.world, 30.0, 150.0, 1.0], [Vector2(heart_at.x, heart_at.y), heart_at.z, 250.0, 0.9]]
	if not under:
		spots.append([m.world, 40.0, 170.0, 1.0])
	if fx.lump.x >= 0.0 and not swim.is_empty():
		spots.append([swim["at"], 0.0, 110.0, 0.8])
	# --- the beat: it clenches, and runs out along every cord
	var clench := 0.0
	fx.beat = -1.0
	if not beats.is_empty():
		beats["t"] += dt
		var t: float = beats["t"]
		clench = clampf(1.0 - absf(t + 0.05) / 0.3, 0.0, 1.0)
		if t >= 0.0 and t - dt < 0.0:
			snd("beat")
			_note("one beat")
			hero.kick(4.0)
			beats["hit"] = false
		if t >= 0.0 and t < 1.05:
			fx.beat = t / 0.95
			var q: Dictionary = fx.on_cord(hero.world)
			if not beats["hit"] and hero.alive and q["d"] < 0.6 and absf(float(q["k"]) - fx.beat) < 0.11:
				beats["hit"] = true
				strike(m, hero, "beat")
				hero.kick(4.0)
		if t >= 2.0:
			beats["n"] += 1
			beats["t"] = -0.3
			if beats["n"] >= 3:
				beats = {}
	# --- the bite
	var bitten := -1
	var low := 0.0
	if not bite.is_empty():
		bite["t"] += dt
		var t: float = bite["t"]
		bitten = bite["i"]
		# (its shadow goes with him at first, and stands still for the last third of a second)
		if t < 0.5:
			bite["to"] = hero.world + hv * 0.3
			bite["shade"]["a"] = bite["to"]
			bite["shade"]["b"] = bite["to"]
		var down := 0.25 * smooth(t / 0.7) if t < BITE_AT - 0.1 else lerpf(0.25, 1.0, clampf((t - BITE_AT + 0.1) / 0.1, 0.0, 1.0))
		if t > BITE_HOLDS:
			down = 1.0 - smooth((t - BITE_HOLDS) / 0.8)
		bite["down"] = down
		if t >= BITE_AT and t - dt < BITE_AT:
			snd("bite")
			hero.kick(7.0)
			fx.hole(bite["to"], 1.0, 7.0)
			if hero.world.distance_to(bite["to"]) < 1.4:
				strike(m, hero, "bite", -1.0, (hero.world - bite["to"]).normalized() * 1.0)
		low = smooth((t - BITE_AT) / 0.55) * (1.0 - smooth((t - BITE_HOLDS) / 0.6))
		if t >= BITE_AT + 0.45 and heart == null and t < BITE_HOLDS:
			heart = Things.make(self, m, "heart", _heart_down(), 1.0, 0.75)
			heart_in = 0.0
		if t >= BITE_HOLDS and heart != null:
			Things.away(heart)
			heart = null
		if t > BITE_HOLDS + 0.9:
			bite = {}
			bitten = -1
	if act == null or act["id"] != "gives":
		var h: Vector2 = hall.lerp(_heart_down(), low) if not bite.is_empty() else hall
		heart_at = Vector3(h.x, h.y, lerpf(HEART_UP, 4.0, low) + 3.0 * sin(_clock * 1.7) * (1.0 - low))
	heart_in = maxf(0.0, heart_in - dt)
	# --- THE HEART: a quiet beat; when he bids it, it swells, holds full, and clenches on the very moment the floor is struck
	var film := "idle"
	var fr := int(fposmod(_clock * 0.8, 1.0) * 16.0)
	var hot := 0.5 + 0.5 * Workshop._bump(fposmod(_clock * 0.8, 1.0), 0.12)
	var jump := Workshop._bump(fposmod(_clock * 0.8, 1.0), 0.12) * 0.6
	if not beats.is_empty():
		var t: float = beats["t"]
		film = "hard"
		var to := 0.0 if t < 0.0 else 2.0 - t
		if t >= 0.0 and t < 0.75:
			fr = 7 if t < 0.05 else (8 if t < 0.2 else (9 if t < 0.34 else (10 if t < 0.5 else 11)))
			hot = 1.5 - 1.1 * smooth(t / 0.7)
			jump = 1.0 - smooth(t / 0.45)
		elif t < 0.0:
			fr = 4 if t < -0.24 else (5 if t < -0.16 else 6)
			hot = 0.5 - 0.2 * smooth((t + 0.35) / 0.3)
			jump = 0.0
		else:
			fr = clampi(int((1.0 - to / 1.25) * 5.0), 0, 4) if beats["n"] < 2 else 0
			hot = 0.4 + 0.12 * (1.0 - to / 1.25)
			jump = 0.0
	fx.glows = hot
	fx.light_at = Vector2(heart_at.x, heart_at.y)
	fx.foots = ribs_up
	fx.heart_scr = Fx.scr(Vector3(heart_at.x, heart_at.y, heart_at.z + HeartFx.MID))
	var hs: Sprite2D = fx.set_up("heart", film, fr, Vector2(heart_at.x, heart_at.y), heart_at.z, 0.1)
	# (the brightest thing there is on the clench; between two beats still brighter than bone and cloth)
	var lit := 1.2 + 0.4 * jump
	hs.self_modulate = Color(1.75, 1.3, 1.12) if heart_in > 0.0 else Color(lit, 1.0 + (lit - 1.0) * 0.5, 1.0 + (lit - 1.0) * 0.12)
	var who: Array = [hero.world] if under else [hero.world, m.world]
	hs.modulate.a = fx.thin(Vector2(heart_at.x, heart_at.y), heart_at.z + HeartFx.MID, 44.0, who)
	fx.dark_to = 0.86 + 0.14 * clench
	# --- the ribs; and what it hangs by: four slack sinews, to the middle pair and the near one; bitten by another, that one's own holds it down
	for i in HeartFx.FEET.size():
		fx.rib(i, clampf(ribs_up * 1.35 - 0.05 * (i % 7), 0.0, 1.0) if ribs_up < 1.0 else 1.0, bite["to"] if i == bitten else Vector2.INF, bite["down"] if i == bitten else 0.0)
	fx.thin_ribs(who)
	if ribs_up > 0.9:
		var heart3 := Vector3(heart_at.x, heart_at.y, heart_at.z)
		for q in HeartFx.HANGS:
			var tight: float = low if int(q[0]) == bitten else 0.0
			fx.sinew("hang%d" % q[0], fx.on_rib(int(q[0]), float(q[1])), heart3 + Vector3(0, 0, q[3]) + HeartFx.aside(float(q[2])), float(q[4]), float(q[5]) * (1.0 - tight), jump)
		if bitten in [0, 1] and low > 0.02:
			fx.sinew("hang%d" % bitten, fx.on_rib(bitten, 0.86), heart3 + Vector3(0, 0, 84.0) + HeartFx.aside(-30.0 if bitten == 0 else 30.0), 5.0, 0.05, jump)
	fx.shut_out(spots)


## Where the bitten rib drags the heart down to: between it and the middle of the hall, on open floor.
func _heart_down() -> Vector2:
	var to: Vector2 = bite["to"]
	var p: Vector2 = to + (hall - to).limit_length(1.9) if to.distance_to(hall) > 0.6 else to + (hall - fx.root(bite["i"])).normalized() * 1.7
	return p if _open(p, 0.5) else hall


## The heart struck: his own life; the first blow doubles him over wherever he is.
func heart_struck(dmg: float, over_time: bool) -> void:
	var m = m_
	if m == null or m.dead:
		return
	heart_in = 0.1
	if not over_time and (act == null or not act["id"] in ["doubled"]) and not bite.get("hurt", false):
		bite["hurt"] = true
		_note("heart struck")
		if under or act == null:
			var at: Vector2 = swim["at"] if not swim.is_empty() else (fx.on_cord(m.world)["at"] if fx.on_cord(m.world)["d"] < INF else hall)
			if at.distance_to(hero_.world) < 1.5:
				var q: Dictionary = fx.on_cord(hero_.world, hero_.world, 3.0)
				at = q["at"] if q["d"] < INF else at
			m.world = at
			under = false
			swim = {}
		_do(m, "doubled")
	if not over_time:
		snd("struck")
	m._bar = 4.0
	m.life -= maxf(1.0, roundf(dmg * THROUGH["heart"]))
	m._tell({"t": "hit", "x": heart_at.x, "y": heart_at.y, "amount": dmg * THROUGH["heart"], "crit": false, "el": "phys", "onHero": false, "heavy": false})
	hurt_voice(m, dmg, false)
	if m.life <= 0.0:
		m.life = 0.0
		m._die()


# --- his things, drawn --------------------------------------------------------------------------------------------------------------------------------------

func _draw_things(m, _hero) -> void:
	for k in bodies.size():
		var b: Dictionary = bodies[k]
		var s = b["s"]
		var flash: bool = is_instance_valid(s) and s._flash > 0.0
		if b["up"] >= 0.0:
			b["up"] += m.get_process_delta_time()
		if act != null and act["id"] in ["burst", "onback"] and act["t"] < 0.9 and b["at"].distance_to(m.world) < 0.1:
			continue
		var p: Sprite2D = fx.put("body%d" % b["i"] + str(b["at"]), ("swell%d" if b["up"] >= 0.0 else "lie%d") % b["i"], int(b["up"] * 12.5) if b["up"] >= 0.0 else 0, b["at"], 0.0, -0.1)
		p.self_modulate = Color(1.9, 1.9, 1.9) if flash else Color.WHITE
		if b["up"] >= 0.0:
			fx.lights.append({"at": b["at"], "r": 90.0, "col": Color("ff4a6a"), "k": 1.3})
	for q in fx.marks:
		match q["k"]:
			"smash":
				if q["t"] < 0.6:
					fx.put("s" + str(q["a"]), "smash", int(q["t"] * 15.0), q["a"], 0.0, -0.3)
				elif not q.has("ran"):
					q["ran"] = true
					fx.marks.append({"k": "stain", "a": q["a"], "t": 0.0, "dur": 12.0})
			"lumps":
				for k in 5:
					var an := TAU * Fx.h1(k, q["s"])
					var u: float = q["t"] / q["dur"]
					var o: Vector2 = q["a"] + Vector2.from_angle(an) * (0.2 + 1.1 * u)
					fx.put("l%d%s" % [k, q["s"]], "lump", k % 4, o, 14.0 + 74.0 * u * (1.0 - u) * 4.0 * (0.5 + 0.5 * Fx.h1(k, 2.0)) - 14.0 * u)
	if hand_ != null and is_instance_valid(hand_):
		var h = hand_.h2
		var si := posmod(roundi(hand_.face.angle() / (PI / 4.0)), 8)
		var p
		if h.act == "claw":
			var u: float = h.at
			p = fx.put("hand", "claw%d" % si, clampi(int(u / h.WIND * 4.0), 0, 4) if u < h.WIND else (5 if u < h.WIND + 0.3 else 7), hand_.world)
			if u < h.WIND:
				var tip: Vector2 = hand_.world + hand_.face * 0.75
				fx.marks.append({"k": "shade", "a": tip, "b": tip, "r": 0.5, "whole": 0.01, "dur": 0.05, "t": 0.0})
		else:
			p = fx.put("hand", "run%d" % si, int(fposmod(h.t * 13.0, 8.0)), hand_.world)
		p.self_modulate = Color(1.8, 1.8, 1.8) if hand_._flash > 0.0 else Color.WHITE
	if hand_dead >= 0.0:
		hand_dead += m.get_process_delta_time()
		fx.put("handdead", "crushed", mini(2, int(hand_dead * 12.0)), crushed_at, 0.0, -0.3, Color(1, 1, 1, clampf((3.0 - hand_dead) / 0.5, 0.0, 1.0)))
		if hand_dead > 3.0:
			hand_dead = -1.0


# --- HIS END -------------------------------------------------------------------------------------------------------------------------------------------------

## The heart stops, the light goes out, the ribs sink; and his own dead drag him down (that is his pictures' own, as it was).
func died(m) -> void:
	_note("dead")
	act = null
	if under:
		var q: Dictionary = fx.on_cord(m.world) if fx != null else {}
		if q.get("d", INF) < INF:
			m.world = q["at"]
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
	if fx == null:
		return
	# (what stands of his hall goes on by itself till it is down, and he with it: flesh_heart_end.gd)
	var end = preload("res://scripts/flesh_heart_end.gd").new()
	end.begin(self, m)
	m.mgr.perils.add_child(end)


## How long his end is: what he leaves, and the hero's word on it, wait till then (loot.gd boss_drops, monster.gd).
const END_SECS := 7.0
func end_secs() -> float:
	return END_SECS


func hush() -> float:
	# (no word of his till the fire on the staff is out, and well after: the end of it all)
	return END_SECS + 2.4
