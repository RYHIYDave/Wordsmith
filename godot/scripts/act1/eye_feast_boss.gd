## THE DROWNED EYE, HE EATS THE FLOOR (eye_feast.gd its rules, EYE_FIGHT), run on floor 10: he in the place of act1/colossus.gd's boss. The fight stepped, its
## blows put on the hero, the stone taken out of the floor's own map and put back, his one life, his sounds.
##   HIS LIFE is one bar for the whole fight. He is struck where he lies out of the water: an arm of his on the stone, his eye stuck in it, his jammed mouth.
##   THE FLOOR: the stone's fence (floor_map.gd `fence`, asked by `fits`) asks the fight too; the tiles that lie in a hole are water while it is there.
##     All of it is put back as he is met again, as the floor is left (`put_back`, act1/stone.gd), and as he is dead, but for his bites.
extends "res://scripts/act1/colossus.gd"

const Feast := preload("res://scripts/act1/eye_feast.gd")
const Show := preload("res://scripts/act1/eye_feast_draw.gd")
const Inside := preload("res://scripts/act1/eye_belly_draw.gd")
const B := preload("res://scripts/act1/eye_belly.gd")

## (each blow of his that landed in the last LATELY seconds makes the next so much lighter, down to LEAST: eye_anew.gd's way)
const LATELY := 9.0
const EACH := 0.16
const LEAST := 0.55
const MOST := 0.29
## (so much of the floor file's life: his three acts take about two minutes)
const LIFE_K := 0.9
## (for the trials: the table of who comes, that the join lays on every boss)
static var tried := 1.0

## What is changed of the floor: {map, fence, tiles, walk, nav}.
static var floor_was := {}


static func put_back() -> void:
	if floor_was.is_empty():
		return
	var map = floor_was["map"]
	if map != null:
		for k in ["tiles", "walk", "nav"]:
			map.set(k, floor_was[k])
		map.fence = floor_was["fence"]
	floor_was = {}


func _lay(m, S: Vector2, f) -> void:
	put_back()
	var map = m.mgr.map
	floor_was = {"map": map, "tiles": map.tiles.duplicate(), "walk": map.walk.duplicate(), "nav": map.nav.duplicate(), "fence": map.fence, "f": f}
	var old = map.fence
	map.fence = func(x: float, y: float, r: float) -> bool:
		if old != null and not old.call(x, y, r):
			return false
		var p := F.world_to_stone(S, x, y)
		return p.x < -1.0 or p.x > 18.0 or p.y < -1.0 or p.y > 11.6 or f.holds(p, r)


## The tiles under what is gone: water, as nothing walks or lies there.
func _tiles(S: Vector2, f) -> void:
	var map = floor_was.get("map")
	if map == null:
		return
	map.tiles = floor_was["tiles"].duplicate()
	map.walk = floor_was["walk"].duplicate()
	map.nav = floor_was["nav"].duplicate()
	for dy in range(-13, 14):
		for dx in range(-13, 14):
			var c := Vector2i(floori(S.x) + dx, floori(S.y) + dy)
			if c.x < 0 or c.y < 0 or c.x >= map.w or c.y >= map.h:
				continue
			var p := F.world_to_stone(S, c.x + 0.5, c.y + 0.5)
			if p.x < 0.0 or p.x > 17.0 or p.y < 0.0 or p.y > 11.0:
				continue
			var gone := false
			for i in f.bites:
				gone = gone or Feast.out_of(Feast.bite_at(i), p.x, p.y) < -0.2
			if gone:
				var i: int = c.y * map.w + c.x
				map.tiles[i] = 0
				map.walk[i] = 0
				if i < map.nav.size():
					map.nav[i] = 0


# --- what the game asks of him ---

func begun(m) -> void:
	super(m)
	m.max_life = roundf(m.max_life * LIFE_K * tried)
	m.life = m.max_life


func reachable(m) -> bool:
	if a1.has("man"):
		return super(m)
	var f = a1.get("fight")
	return f != null and (a1.has("checked") or not f.body_struck().is_empty())


func ward_up(_m) -> bool:
	var f = a1.get("fight")
	return not a1.has("man") and f != null and f.shielded and not f.bare()


func absorbs(_m) -> bool:
	if not ward_up(_m):
		return false
	a1["wardHit"] = a1["fight"].time
	return true


func _bite(now: float) -> float:
	var late: Array = a1.get("landed", []).filter(func(t): return now - float(t) < LATELY)
	var k: float = maxf(LEAST, 1.0 - EACH * late.size())
	late.append(now)
	a1["landed"] = late
	return k


func most_k() -> float:
	return MOST


func hittable(_m) -> bool:
	var f = a1.get("fight")
	return f != null and f.mode != "idle" and f.time > 1.4


func shadowless(_m) -> bool:
	return true


## (touch.gd: the ring of him aimed at) None while there is nothing of him to strike.
func own_ring() -> bool:
	var f = a1.get("fight")
	return load("res://scripts/hud.gd").filmed or not a1.has("man") and (f == null or f.body_struck().is_empty())


## (anew.gd top: where his word signs stand, game pixels over where the fight says his body is)
func head_now() -> float:
	var f = a1.get("fight")
	if f == null or a1.has("man"):
		return 30.0
	match f.mv.get("k", ""):
		"jam":
			return 118.0
		"rake":
			return 150.0
	return 46.0


## (life_floor) His acts end each at their mark: his second half begins, he closes over the hero; within, he can be felled.
func life_floor(m) -> float:
	var f = a1.get("fight")
	if f == null or a1.has("man") or f.mode in ["belly", "won"]:
		return 0.0
	if f.ph == 1 and f.mode == "fight":
		return m.max_life * (Feast.HALF - 0.01)
	return m.max_life * (Feast.CLOSES - 0.01)


func tick(m, dt: float, _dist: float, hero) -> bool:
	if a1.has("man"):
		return true
	var S := stone_of(m)
	if S == Vector2.INF:
		return true
	if not a1.has("fight"):
		a1["fight"] = Feast.new()
		_lay(m, S, a1["fight"])
	var f = a1["fight"]
	if floor_was.is_empty() and f.mode == "idle":
		_lay(m, S, f)
	# (his entrance made ready, and not yet begun)
	if f.mode == "comes":
		if not f.mv["scene"].begun and F.on_stone(F.world_to_stone(S, hero.world.x, hero.world.y)):
			a1["cined"] = true
			load("res://scripts/boss_cines/eye_anew.gd").begin(m, S)
		return true
	m._bar = 0.0
	hero.surge_k = 1.0
	_shove(hero, dt)
	var p := F.world_to_stone(S, hero.world.x, hero.world.y)
	if f.mode == "idle":
		if not F.on_stone(p):
			return true
		# (BOSS INTROS: his entrance in place of his waking, his fight begun out of its end: boss_cines/eye_anew.gd)
		if BossCine.takes(m) and not a1.has("cined"):
			a1["cined"] = true
			if load("res://scripts/boss_cines/eye_anew.gd").begin(m, S):
				return true
		_handle(m, S, f.begin())
	# THE CULT'S OBELISKS (act1/pillars.gd): they burn from his second act on; while one does he is warded but in his own mouth
	var P = _quest_pillars(m)
	if P != null and f.ph == 2 and f.mode == "fight" and P.pillars.is_empty():
		var feet: Array = []
		for uv in F.EYE3["pillars"]:
			feet.append(F.stone_to_world(S, uv.x, uv.y))
		P.light_at(feet)
	var burns := 0
	pillars = []
	if P != null:
		for q in P.pillars:
			pillars.append({"burning": bool(q["lit"])})
			f.burns[pillars.size() - 1] = bool(q["lit"])
			burns += 1 if q["lit"] else 0
	f.shielded = f.ph == 2 and burns > 0
	_ward_sounds2(m, f, burns)
	# (struck)
	if a1.has("life0") and m.life < float(a1["life0"]):
		f.struck = 1.0
		a1["hitAt"] = f.time
		if f.mode == "belly":
			m.life = maxf(1.0, m.life - (float(a1["life0"]) - m.life) * (B.RAW - 1.0))
	a1["life0"] = m.life
	var ev: Array = f.step(dt, p, hero._invuln > 0.0)
	if hero.alive and f.mode == "fight" and f.mv.get("k", "") not in ["drink", "close", "bite"]:
		if f.ph == 1 and m.life <= m.max_life * Feast.HALF + 1.0 and f.ph_t > 4.0:
			f.second_half(ev)
		elif f.ph == 2 and m.life <= m.max_life * Feast.CLOSES + 1.0 and f.ph_t > 4.0:
			f.turn_over("close", p, ev)
			# (what still burns goes out with the stone it stood on)
			if P != null:
				for i in P.pillars.size():
					_out(P, i, m)
	_handle(m, S, ev)
	_goes(m, f, dt)
	_inside(m, S, f, hero)
	m.world = _where(S, f)
	var bs: Dictionary = f.body_struck()
	m.r = float(bs.get("r", 1.2))
	# (nothing of him is out to be struck: he is under the water, and leaves no drops of blood on it: fx_words7.gd)
	if bs.is_empty() and f.mode == "fight":
		m.set_meta("unseen", true)
	elif m.has_meta("unseen"):
		m.remove_meta("unseen")
	Show.show(m, S, f, dt, hero)
	return true


static func _where(S: Vector2, f) -> Vector2:
	var bs: Dictionary = f.body_struck()
	var at: Vector2 = bs["at"] if not bs.is_empty() else f.light
	return F.stone_to_world(S, at.x, at.y)


func _ward_sounds2(m, f, burns: int) -> void:
	var sfx = m.mgr.sfx
	if sfx == null or f.ph != 2:
		return
	if burns > 0 and not a1.get("wardUp", false):
		a1["wardUp"] = true
		sfx.play("colossus_ward_on", 0.0)
	if a1.has("wardHit") and (not a1.has("wardHeard") or float(a1["wardHit"]) - float(a1["wardHeard"]) > 0.6):
		a1["wardHeard"] = a1["wardHit"]
		sfx.play("colossus_ward_ping", linear_to_db(0.7))
	if burns == 0 and a1.get("wardUp", false) and not a1.get("wardBroke", false):
		a1["wardBroke"] = true
		sfx.play("colossus_ward_break", 0.0)


## An obelisk out, broken (act1/pillars.gd's own way of it).
func _out(P, i: int, _m) -> void:
	if i < P.pillars.size() and P.pillars[i]["lit"]:
		P.pillars[i]["hits"] = 11
		P.pillars[i]["last"] = -99.0
		P.struck(Vector2(P.pillars[i]["x"], P.pillars[i]["y"]), 0.1)


## (the hero carried; lifted by the folds of his stomach; the drowned where the fight has them: as colossus.gd, his stone here)
func _inside(m, S: Vector2, f, hero) -> void:
	if f.mode == "belly" or a1.get("men", {}).size() > 0:
		super(m, S, f, hero)
		return
	if not f.carry.is_empty() and hero.alive:
		hero.world = F.stone_to_world(S, f.carry[0].x, f.carry[0].y)
		hero._knock_t = 0.0
		hero._invuln = maxf(hero._invuln, 0.1)
		hero.ride_lift = float(f.carry[1]) * 2.0
		a1["rode"] = true
	elif a1.get("rode", false):
		hero.ride_lift = 0.0
		a1["rode"] = false


func _handle(m, S: Vector2, ev: Array) -> void:
	var hero = m.mgr.hero
	var f = a1["fight"]
	var P = _quest_pillars(m)
	for e in ev:
		var t := str(e["t"])
		match t:
			"hurt":
				var by := str(e["by"])
				m.mgr.used["eye_hurt_" + by] = m.mgr.used.get("eye_hurt_" + by, 0) + 1
				var was_off: bool = hero.harder_off
				hero.harder_off = hero.harder_off or by in ["bath", "man", "surge", "wavelow"]
				m.fear_move = by
				a1["lastBy"] = by
				blow(m, hero, float(e["mult"]) * (_bite(f.time) if by != "bath" else 1.0))
				m.fear_move = ""
				hero.harder_off = was_off
				if Vector2(e["du"], e["dv"]) != Vector2.ZERO and hero.life > 0.0:
					var o := F.stone_to_world(S, 0.0, 0.0)
					a1["shove"] = {"d": F.stone_to_world(S, float(e["du"]), float(e["dv"])) - o, "t": maxf(0.05, float(e["secs"]))}
				if by == "bite":
					hero.kick(16.0)
			"shoved":
				var o2 := F.stone_to_world(S, 0.0, 0.0)
				a1["shove"] = {"d": F.stone_to_world(S, float(e["du"]), 0.0) - o2, "t": 0.45}
			"pull":
				if hero.alive:
					hero._slide(F.stone_to_world(S, e["du"], e["dv"]) - F.stone_to_world(S, 0.0, 0.0))
			"gone":
				_tiles(S, f)
			"breaks":
				if P != null and int(e["i"]) < P.pillars.size() and P.pillars[int(e["i"])]["lit"]:
					_out(P, int(e["i"]), m)
					m.mgr.used["eye_obelisk"] = m.mgr.used.get("eye_obelisk", 0) + 1
			"manUp":
				_man_up(m, S, f, int(e["id"]))
			"crushed":
				var cr = a1.get("men", {}).get(int(e["id"]))
				if cr != null and is_instance_valid(cr) and not cr.dead:
					cr.hurt(cr.life + 1.0)
			"gulp":
				a1["lifted"] = 0.0
				Show.gulp(f)
				Inside.open(m, S)
		if not t in ["hurt", "pull"]:
			m.mgr.used["eye_" + t] = m.mgr.used.get("eye_" + t, 0) + 1
		Show.told(m, S, f, e)
		_heard(m, e)
		var by2 := {"armHit": 11.0, "bites": 18.0, "falls": 12.0, "wreck": 12.0, "spits": 5.0, "jams": 15.0, "clamps": 10.0, "cracks": 5.0, "eyeStrikes": 17.0, "laserBurns": 15.0, "eyeFalls": 5.0, "sinks": 14.0, "biteWarn": 4.0, "drinks": 5.0, "waveRolls": 12.0,
			"gulp": 14.0, "eyeHit": 17.0, "rakeSlams": 13.0, "breaksUp": 7.0, "swallow": 6.0}
		if by2.has(t):
			hero.kick(by2[t])
		# (his arm, and what he spat, come down, his teeth meet, on the floor or on what holds them: the game holds its breath for a tenth of a second)
		if (t in ["armHit", "wreck", "bites", "clamps", "eyeStrikes", "eyeHit"] or t == "rakeSlams" and int(e["i"]) == 1) and m.mgr.fx != null and is_instance_valid(m.mgr.fx):
			m.mgr.fx.hold_for(0.1)


## HIS SOUNDS (docs/audit/2026-12-24/sounds/eye/HOW.md on the branch they came from): what is told -> [the sound, dB, seconds after it is told]. They carry
## their own level. Loops, and what must begin before it is told: `_goes`.
const SAYS := {"armUp2": [["eyf_armup", 0.0, 0.0]], "armHit": [["eyf_armfall", 0.0, 0.0]], "armSweeps": [["eyf_drag", 0.0, 0.0]], "biteWarn": [["eyf_knock", 0.0, 0.0]], "teeth": [["eyf_bite", 0.0, 0.0]],
	"falls": [["eyf_fallback", 0.0, 0.0]], "jams": [["eyf_bite", -4.2, 0.0], ["eyf_jam", 0.0, 0.12]], "cracks": [["eyf_snap", 0.0, 0.23]], "chews": [["eyf_chew", 0.0, 0.0]], "throws": [["eyf_spit", 0.0, 0.0]],
	"wreck": [["eyf_wreck", 0.0, 0.0], ["eyf_timber", -5.0, 0.10]], "eyeStrikes": [["eyf_strike", 0.0, 0.0]], "rakes": [["eyf_rake", 0.0, 0.0]], "rakeSlams": [["eyf_armfall", -2.0, 0.0]], "drinks": [["eyf_drink", 0.0, 0.0]], "waveComes": [["eyf_wavelow", 0.0, 0.0]],
	"waveComes2": [["eyf_wave", 0.0, 0.0]], "breaksUp": [["eyf_knock", 0.0, 0.0]], "sinks": [["eyf_breakup", 0.0, 0.0]], "swallow": [["eyf_loom", 0.0, 0.0], ["eyf_swallow", 0.0, 1.12]],
	"beats": [["eyf_stomach", 0.0, 0.0]], "eyeWarn": [["eyf_aim", 0.0, 0.42]], "eyeHit": [["eyf_strike", 0.0, 0.0]],
	"laserLoads": [["colossus_gaze_charge", 1.0, 0.18]], "laserBurns": [["eyf_laser", 0.0, 0.0]], "laserEnds": [["eyf_limp", -2.0, 0.10]], "eyeFalls": [["eyf_strike", -9.0, 0.0]]}
## IN HIS BELLY, where his eye comes down in his own flesh (docs/audit/2026-12-25/sounds/eye_belly/HOW.md on the branch they came from): in place of what is said above of the same moments; and as he
## pulls at it, and as it comes out: `_goes`. The pop is OUT_AT into its sound.
const IN_FLESH := {"eyeHit": 0.0, "eyeFalls": -8.0}
const OUT_AT := 0.225
## The hero's own noise and the hall's air stand back while he fights.
var _mixed := {}
## (sfx.gd mix)
const SOFTER := {"step_stone": ["", -4.0], "step_water": ["", -4.0], "dodge": ["", -3.0], "lunge": ["", -3.0], "swing": ["", -3.0], "slam": ["", -6.0], "hit": ["", -2.0], "crit": ["", -3.0], "bleed_open": ["", -1.0], "monster_die": ["", -5.0], "amb_f10": ["", -5.0], "amb_f10_bog": ["", -5.0]}
static var _late: Array = []
## (when in his drinking the great wave's lip begins to fall)
const CREST := 9.25


static func says(sfx, name: String, db := 0.0, after := 0.0) -> void:
	if sfx == null:
		return
	if after > 0.0:
		_late.append([after, name, db])
	else:
		sfx.play(name, db)


## (each frame of his fight: what is due; the light as it sets off; the beam groaning; his eye drawn back before it strikes)
func _goes(m, f, dt: float) -> void:
	var sfx = m.mgr.sfx
	for q in _late:
		q[0] -= dt
		if q[0] <= 0.0:
			sfx.play(q[1], q[2])
	_late = _late.filter(func(q): return q[0] > 0.0)
	var its: Dictionary = SOFTER if f.mode != "won" else {}
	if not is_same(_mixed, its) and not (_mixed.is_empty() and its.is_empty()):
		_mixed = its
		m.mgr.sfx.mix = its
	if load("res://scripts/hud.gd").filmed:
		for q in a1.get("men", {}).values():
			if is_instance_valid(q):
				q.set_meta("own_ring", true)
	var k: String = f.mv.get("k", "") if f.mode == "fight" else "-"
	var t: float = f.mv.get("t", 0.0)
	a1["glide"] = float(a1.get("glide", 0.0)) - dt
	if k == "" and str(a1.get("wasK", "-")) != "" and float(a1["glide"]) <= 0.0:
		a1["glide"] = 4.0
		sfx.play("eyf_glide", 0.0)
	a1["wasK"] = k
	var jams: bool = k == "jam" and not f.mv.get("cracks", false) or k == "rake" and f.mv.get("jam", false) and not f.mv.get("cracks", false) and t > float(f.mv["shuts"])
	a1["groan"] = float(a1.get("groan", 0.9)) - dt if jams else 0.9
	if jams and float(a1["groan"]) <= 0.0:
		a1["groan"] = 2.0
		sfx.play("eyf_jamloop", 0.0)
	# (his heart is heard with the first light in him: its first beat was before it, so it is begun as far in, and goes on with every fourth beat)
	if f.mode == "belly" and f.belly != null and not a1.get("heart", false) and f.ph_t >= 0.36:
		a1["heart"] = true
		sfx.play("eyf_stomach", 0.0)
		if sfx.last_player != null and sfx.last_player.playing:
			sfx.last_player.seek(fmod(f.belly.t, 6.0))
	if f.mode != "belly":
		a1["heart"] = false
	# (and walks on wet flesh)
	if f.mode == "belly" and not m.mgr.hero.has_meta("treads"):
		m.mgr.hero.set_meta("treads", "step_water")
	elif f.mode != "belly" and m.mgr.hero.has_meta("treads"):
		m.mgr.hero.remove_meta("treads")
	# (the great wave's crest comes down)
	if k == "drink" and t >= CREST and not f.mv.get("falls_", false):
		f.mv["falls_"] = true
		sfx.play("eyf_wavefall", 0.0)
	if k == "eye" and t >= float(f.mv["hit"]) - 0.44 and not f.mv.get("drawn", false):
		f.mv["drawn"] = true
		sfx.play("eyf_aim", 0.0)
	# (the stone breaks up under one: a rumble, harder and harder; and as his jaws come up round what is left)
	if k == "close" or f.mode == "swallow":
		a1["shakes"] = float(a1.get("shakes", 0.0)) - dt
		if a1["shakes"] <= 0.0:
			a1["shakes"] = 0.09
			m.mgr.hero.kick(1.2 + 2.6 * smoothstep(0.2, 2.0, t) if k == "close" else (6.0 if f.ph_t < 0.35 else 1.8))
	# (while his laser burns the ground trembles under it)
	if k == "laser" and t >= float(f.mv["fires"]) + 0.1 and t < float(f.mv["ends"]) or f.mode == "belly" and f.belly != null and f.belly.eye == "burn":
		a1["shakes"] = float(a1.get("shakes", 0.0)) - dt
		if a1["shakes"] <= 0.0:
			a1["shakes"] = 0.09
			m.mgr.hero.kick(2.6)
	# (stuck in his own flesh: it creaks at each pull, and does not give; and it is sucked out of it)
	if f.mode == "belly" and f.belly != null and f.belly.eye == "stuck" and not f.belly.spent and Show.sticks_in(f.belly) == "flesh":
		var due: Array = Show.pulls_at(f.belly) + [f.belly.stays() - OUT_AT + 0.06]
		var n_ := int(a1.get("pulled", 0)) if float(a1.get("pullT", 0.0)) <= f.belly.eye_t else 0
		if n_ < due.size() and f.belly.eye_t >= float(due[n_]):
			sfx.play("eyf_pull" if n_ < due.size() - 1 else "eyf_out", 0.0)
			n_ += 1
		a1["pulled"] = n_
		a1["pullT"] = f.belly.eye_t
	# (it is stuck: he pulls, and pulls again; and it comes out of the stone)
	if k == "eye" and int(f.mv.get("pulled", 0)) < 3:
		var n := int(f.mv.get("pulled", 0))
		if t >= float(f.mv["hit"]) + [0.56, 1.04, float(Feast.EYE["stuck"])][n]:
			f.mv["pulled"] = n + 1
			sfx.play(["eyf_clench", "eyf_clench", "eyf_wreck"][n], [-8.0, -6.0, -8.0][n])


## (his voice is made by somebody else: here its places, silent till then: as he comes up the first time, at his first bite, jammed, as he drinks, at his end)
const VOICE := {"armUp2": "", "bites": "", "jams": "", "drinks": "", "won": ""}
static func _heard(m, e: Dictionary) -> void:
	var f = m.h2.a1["fight"]
	if f.mode == "belly" and f.belly != null and str(e["t"]) in IN_FLESH and Show.sticks_in(f.belly) == "flesh":
		# (into his own flesh, not onto stone: a wet slam; spent it only drops there)
		says(m.mgr.sfx, "eyf_flesh", IN_FLESH[str(e["t"])])
		return
	for q in SAYS.get(str(e["t"]), []):
		says(m.mgr.sfx, q[0], q[1], q[2])
	# (shut on nothing, at the end of a rake or as a beam gave)
	if str(e["t"]) == "bites" and m.h2.a1["fight"].mv.get("k", "") in ["rake", "jam"]:
		says(m.mgr.sfx, "eyf_bite", -2.5)


func hurt_voice(_m, _dmg: float, _crit: bool) -> void:
	pass


func died(m) -> void:
	if a1.has("man"):
		var mf = a1.get("manOf")
		if mf != null and mf.belly != null:
			mf.belly.fell(int(a1["man"]))
		return
	var f = a1.get("fight")
	if f == null:
		return
	var was: String = f.mode
	f.body_killed()
	_late = []
	_mixed = {}
	m.mgr.sfx.mix = {}
	m.mgr.used["colossus_death"] = m.mgr.used.get("colossus_death", 0) + 1
	# (whoever of the drowned still walks in him falls with him)
	for q in a1.get("men", {}).values():
		if is_instance_valid(q) and not q.dead:
			q.hurt(q.life + 1.0)
	# (the hero says nothing till his end has played)
	if m.mgr.main != null and m.mgr.main.get("_speech") != null:
		m.mgr.main._speech.hushed(dies_for() + 1.0)
	Show.end(m, stone_of(m), f, was, m.mgr.hero)
	Show.tells_end(m.mgr.sfx)
	# (what he leaves lies on the island he hangs before, not where his eye was in him)
	if not Inside.now.is_empty():
		# (and on what is left of the stone, not where his stomach's floor was)
		m.mgr.map.tiles = Inside.now["was"]["tiles"].duplicate()
		m.mgr.map.walk = Inside.now["was"]["walk"].duplicate()
	m.world = F.stone_to_world(stone_of(m), float(f.isle.get("u", 8.5)), float(f.isle.get("v", 6.0)) + 0.4)


## How long his end takes, from the killing blow till the stone is up again: what he drops is held back till then (monster.gd).
func dies_for() -> float:
	return 8.7


## (the checks strike him dead: his fight brought to where he can be)
func to_the_end(m) -> void:
	var S := stone_of(m)
	if S == Vector2.INF:
		return
	if not a1.has("fight"):
		a1["fight"] = Feast.new()
		_lay(m, S, a1["fight"])
	var f = a1["fight"]
	if f.mode == "idle":
		f.begin()
	f.mode = "belly" if f.belly != null else "won"
	f.mv = {}
	# (nothing of him is up to be struck now; the check's blow lands all the same)
	a1["checked"] = true
	m.state = "chase"
	var P = _quest_pillars(m)
	if P != null and P.pillars.is_empty():
		for uv in F.EYE3["pillars"]:
			var at := F.stone_to_world(S, uv.x, uv.y)
			P.pillars.append({"x": at.x, "y": at.y, "lit": false, "by": "blows", "hits": 12, "last": -99.0, "out_at": -1.0, "from": Vector2.ZERO})
