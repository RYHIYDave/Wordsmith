## HOW STRONG THE BIG MOVES ARE (aimed.gd; `--only=bigstrength --cls=<class> --floor=<n> --trial=<n> [--swipeholdall=1] [--with=<talents>] --shots=<dir>`): the game's own player (check_autorun.gd) on
## a floor, nothing harming him: PACKS seconds among its monsters, then its boss alone, at their full life. With the switch on he makes his big move whenever it is ready and somebody
## is near, held to its second or third step by turns. Told: what each of his moves landed (no more than what was left of whom it struck), and how long the boss stood.
extends "res://scripts/check_autorun.gd"

const Aimed := preload("res://scripts/aimed.gd")
const PACKS := 60.0
const BOSS_MOST := 90.0

var _t0 := 0.0
var _to_boss := false
var _boss = null
var _boss_from := -1.0
var _boss_t := -1.0
var _boss_max := 0.0
var _packs := {}
var _n := 0
var _hold_to := 0.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	CAP = PACKS + BOSS_MOST + 30.0
	var f := int(M._arg("floor"))
	if M._arg("with") != "":
		h.talents = Array(M._arg("with").split(","))
		h.talents_changed()
	# (never below level 5, where the big move opens)
	if M.loot.level < 5:
		M.loot.level = 5
		M.loot.derive()
		h.loadout.set_level(5, false)
	await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(2.0)
	var Mon := preload("res://scripts/monster.gd")
	Mon.trace = {}
	Mon.tracing = true
	await _play(f, 1.0)
	var boss := _of(Mon.trace)
	for k in _packs:
		boss[k] = float(boss.get(k, 0.0)) - float(_packs[k])
	print("STRENGTH %s floor %d %s | packs: big %.1f%% of %.0f | boss: big %.1f%% of %.0f (life %.0f), stood %.0f s (%.0f%% gone) | %d big moves" % [Aimed.key_of(h), f, "ON" if Aimed.ON else "off",
		100.0 * float(_packs.get("2", 0.0)) / maxf(1.0, _sum(_packs)), _sum(_packs), 100.0 * float(boss.get("2", 0.0)) / maxf(1.0, _sum(boss)), _sum(boss), _boss_max, _boss_t,
		100.0 * (1.0 - (float(_boss.life) / _boss_max if is_instance_valid(_boss) and not _boss.dead else 0.0)) if _boss_max > 0.0 else -1.0, h.big.made if h.big != null else 0])


func _of(tr: Dictionary) -> Dictionary:
	var out := {}
	for k in tr:
		if str(k).begins_with("(landed) move "):
			var i := str(k).substr(14).split(" ")[0]
			out[i] = float(out.get(i, 0.0)) + float(tr[k])
	return out


func _sum(x: Dictionary) -> float:
	return x.values().reduce(func(a, b): return float(a) + float(b), 0.0)


func _done() -> bool:
	return _to_boss and (_boss == null or not is_instance_valid(_boss) or _boss.dead or _boss_t > BOSS_MOST)


func _mid(dt: float, t: float) -> bool:
	h.unhurt = true
	h.life = h.max_life
	if not _to_boss and t > PACKS:
		_to_boss = true
		_packs = _of(preload("res://scripts/monster.gd").trace)
		for m in M._monsters.list.duplicate():
			if not is_instance_valid(m) or m.dead:
				continue
			if m.boss and _boss == null:
				_boss = m
			elif not m.boss:
				m.world = Vector2(-60, -60)
				m.state = "sleep"
				m.dead = true
		if _boss != null:
			_boss_max = _boss.max_life
			h.world = _boss.world + (Vector2(1.5, 1.5) if M.map.open_at(floori(_boss.world.x + 1.5), floori(_boss.world.y + 1.5)) else Vector2(0.6, 0.6))
	if _boss != null and is_instance_valid(_boss):
		if _boss_t < 0.0 and _boss.life < _boss_max:
			_boss_t = 0.0
		elif _boss_t >= 0.0:
			_boss_t += dt
	# (the big move, as a hand would: begun at the nearest within its reach, turned after him, let go at its second or third step by turns)
	if Aimed.ON:
		var near_ = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "rise" and (near_ == null or m.world.distance_to(h.world) < near_.world.distance_to(h.world)):
				near_ = m
		if h.auto_lunge != Vector2.INF:
			h.auto_lunge = Vector2.INF
		if h.big != null and h.big.held():
			if near_ != null:
				var to: Vector2 = near_.world - h.world
				h.aim_hold.aim(to, -1.0, to.length())
			var salvo: bool = Aimed.key_of(h) == "tinkerer"
			if str(h.big.D["kind"]) == "charge" and h.big.t >= (2.2 if salvo else _hold_to):
				h.aim_hold.let_go()
		elif near_ != null and h.big != null and not h.big.active():
			var ready_: bool = h._lunge_cd <= 0.0 if h.kit == null else h.kit.charges[2] > 0
			var d_: float = near_.world.distance_to(h.world)
			var at_most: float = {"brawler": 1.8, "warrior_hammer": 4.0}.get(Aimed.key_of(h), 5.5)
			if ready_ and d_ < at_most and M._monsters.sees(h.world, near_.world):
				_n += 1
				_hold_to = 1.65 if _n % 2 == 0 else 2.45
				h.aim_hold.start(near_.world - h.world, "test", d_)
	return false
