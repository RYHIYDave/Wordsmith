## THE HEADSMAN'S NEW FIGHT, IN THE RUNNING GAME (`--only=headsmanfight --headsmanfight=1 --prisonanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 2, his yard.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says (`--pose=<name>[,<name>]`: only those; `--laying=`: WS_LAYING)
##   `--what=fights` fights to the end, nothing drawn needed: `--heroes=warrior,mage`, `--players=good,careless,far`, `--n=2`. HFIGHT lines: how long, his
##                   life, the hero's, and for each move how often he used it and how often it hit; the biggest blow, as a share of a full life
##   `--what=film`   (his entrance, and then) one fight played for a film, every frame kept (`--film=1`), `--secs=`
##   `--what=ways`   whether he can be led before his great gallows, and all he needs is there
##   `--what=ailing` burning, poisoned, chilled
extends "res://scripts/check_headsman_anew.gd"

const HF := preload("res://scripts/headsman_fight.gd")
## [name, where the hero stands from him, seconds of the act, how it is begun]
const SHOTS := {"stroke": [Vector2(2.9, 0.4), [0.3, 0.68, 0.74, 0.78, 0.84, 0.92, 1.05]], "strokeD": [Vector2(1.6, 0.3), [0.5, 0.74, 0.82]], "leap": [Vector2(1.0, -4.0), [0.3, 0.75, 1.3, 1.7, 1.95, 2.13, 2.22, 2.5, 3.0]],
	"heads": [Vector2(4.0, 1.5), [0.3, 0.7, 1.2, 1.7, 2.2, 3.0, 4.0]], "hone": [Vector2(2.0, 2.5), [0.35, 0.8, 1.8, 3.5, 5.3, 5.9]], "axe": [Vector2(3.0, 1.0), [0.3, 0.5, 0.62, 1.0, 1.5, 2.1, 2.6, 2.9, 3.1]],
	"neck": [Vector2(2.9, 0.3), [0.4, 0.9, 1.03, 1.09, 1.15, 1.22, 1.5, 1.66, 2.0, 3.0]], "wood": [Vector2(0, 0), [1.6, 2.2, 2.6, 3.4]], "bitten": [Vector2(2.4, 0.6), [0.2, 0.6]], "die": [Vector2(2.4, 1.0), [0.3, 0.7, 1.2, 1.7, 2.6]], "walk": [Vector2(5.5, 1.5), [0.4, 0.6, 0.8]]}

var rm := Rect2()


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	if what == "fights":
		await _fights()
		return
	await _to_him("warrior")
	if M._arg("film") == "1":
		_from = Engine.get_process_frames()
		print("HFIGHT FILM FROM %d" % _from)
		RenderingServer.frame_post_draw.connect(_keep)
	match what:
		"film":
			await _film()
		"ways":
			await _ways()
		"ailing":
			await _ails()
		_:
			await _shots()
	if RenderingServer.frame_post_draw.is_connected(_keep):
		RenderingServer.frame_post_draw.disconnect(_keep)


## Floor 2 come down to, with this hero as a run has him there; his yard's boss found, everyone else gone.
func _to_him(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 2))
	M.loot.derive()
	M.go_to("floor2", "down")
	await M._wait(1.0)
	h = M.hero
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	for r in M.map.rooms:
		if r["kind"] == "boss":
			rm = Rect2(r["x"], r["y"], r["w"], r["h"])
	if M._touch != null:
		M._touch.set_process(false)
	_taught()


## Awake and in the yard, with no entrance.
func _wake_him(at := Vector2(4.5, 2.0)) -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			o.world = Vector2(-50, -50)
	h.world = M._spot_near(boss.world, 4.0, boss.world)
	h._place()
	h.unhurt = true
	var t := 0.0
	while boss.waits and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.waits = false
	boss.wake_up()
	boss.world = M._free_near(rm.position + Vector2(5.0, 9.5))
	h.world = M._free_near(boss.world + at)
	h._place()
	await M._wait(0.3)


func _calm() -> void:
	var H = boss.h2
	H.act = null
	H.up = 0.0
	H.shine = 8.0
	H.dark = false
	H.broke_at = H._clock - 30.0
	H._last_call = H._clock
	for q in H.heads:
		if is_instance_valid(q):
			M._monsters.take_off(q)
	H.heads = []
	if H.fx != null:
		H.fx.axe = {}
		H.fx._cuts.clear()
	boss._cd = 99.0


func _shots() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	var home: Vector2 = M._free_near(rm.position + Vector2(5.5, 10.2))
	for name in SHOTS:
		if M._arg("pose") != "" and not (name in M._arg("pose").split(",")):
			continue
		_calm()
		var H = boss.h2
		boss.world = home if name != "neck" else M._free_near(rm.position + Vector2(2.9, 8.8))
		h.world = M._free_near(boss.world + SHOTS[name][0])
		if name == "wood":
			h.world = H.fx.scaffold + Vector2(-0.6, 2.0)
		h._place()
		h.life = h.max_life
		H._mode_reset(boss) if H.has_method("_mode_reset") else null
		for i in 12:
			boss._cd = 99.0
			await M.get_tree().process_frame
		H._hero_was = Vector2.INF
		H._speed_of_hero = Vector2.ZERO
		match name:
			"stroke":
				H._start(boss, 0, h)
			"strokeD":
				H.dark = true
				H.shine = 0.0
				H._start(boss, 0, h)
			"leap", "wood":
				H.great = "leap"
				H._start(boss, 2, h)
			"die":
				boss.hurt(1e9)
			"bitten":
				H.bitten(boss)
			"walk":
				pass
			_:
				if name == "hone":
					H.dark = true
					H.shine = 0.0
				H.great = name
				H._start(boss, 2, h)
		var t := 0.0
		var i := 0
		while i < SHOTS[name][1].size() and t < 12.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			boss._cd = 99.0 if boss.h2.act == null and name != "walk" else boss._cd
			if t >= float(SHOTS[name][1][i]) - 0.001:
				await _snap("%s_%d" % [name, i])
				i += 1
		print("HFIGHT %s: %d pictures; used %s landed %s; edge %.1f, dark %s, wood %s" % [name, i, H.used, H.landed, H.shine, H.dark, H.stuck_at > H._clock - 6.0])
	print("HFIGHT POSES done")


# --- how hard he is ---------------------------------------------------------------------------------------------------------------------------------------------

func _fights() -> void:
	Cine.BOSS_INTROS = false
	var fell := {}
	var all := {}
	for cls in (M._arg("heroes") if M._arg("heroes") != "" else "warrior").split(","):
		for who in (M._arg("players") if M._arg("players") != "" else "good").split(","):
			for n in int(M._arg("n")) if M._arg("n") != "" else 1:
				await _to_him(cls)
				await _wake_him()
				h.life = h.max_life
				h.barrier = h.max_barrier
				h.unhurt = false
				h.blow_log = []
				var pots: int = M.loot.potions
				var t := 0.0
				var low := 1.0
				while t < 150.0 and h.alive and is_instance_valid(boss) and not boss.dead:
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					low = minf(low, h.life / h.max_life)
					if h.life < h.max_life * 0.35 and M.loot.potions > 0:
						M.loot.drink()
					_play_as(who)
				h.auto_dir = Vector2.ZERO
				h.auto_attack = false
				var top := 0.0
				var by := ""
				for b in h.blow_log:
					if float(b.get("dmg", 0.0)) / h.max_life > top:
						top = float(b.get("dmg", 0.0)) / h.max_life
						by = str(b.get("fm", ""))
				var H = boss.h2
				print("HFIGHT %s %s: %.0f s, %s; his life %d%%, the hero's lowest %d%%, flasks %d; the biggest blow %d%% (%s); used %s; hit %s; tapped %s" % [cls, who, t, "THE HERO FELL" if not h.alive else ("won" if boss.dead else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(low * 100.0), pots - M.loot.potions, roundi(top * 100.0), by, H.used, H.landed, h.uses])
				if not h.alive:
					fell[who] = fell.get(who, 0) + 1
				all[who] = all.get(who, 0) + 1
	print("HFIGHT DONE fell %s of %s" % [fell, all])


## What a hero in a fight does now. `good`: a player with his wits about him, a quarter of a second behind what he sees; `careless`: at him, never a dodge;
## `far`: keeps six tiles off and shoots.
var _seen := ""
var _seen_t := 0.0
var _dodge_in := 0.0
func _play_as(who: String) -> void:
	var dt: float = M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	_dodge_in -= dt
	var H = boss.h2
	var p: Vector2 = h.world
	var to: Vector2 = boss.world - p
	var ranged: bool = h.cls in ["ranger", "mage", "warlock", "tinkerer"] if h.get("cls") != null else false
	var a: String = H.act["id"] if H.act != null else ""
	if a != _seen:
		_seen = a
		_seen_t = 0.0
	_seen_t += dt
	if who == "good" and _seen_t > 0.25 and _good(H, a, p, to):
		return
	# (a head near: strike it, toward him if it may be)
	if who != "careless":
		for q in H.heads:
			if is_instance_valid(q) and q.h2.how in ["hops", "holds"] and q.world.distance_to(p) < 1.6:
				h._turn((q.world - p).normalized() if q.world.distance_to(p) > 0.1 else h.face)
				h.auto_attack = true
				return
	h._turn(to.normalized())
	var want := 6.0 if who == "far" else (4.6 if ranged else 1.3)
	if who == "far" and to.length() < 5.4 or ranged and who == "good" and to.length() < 3.4:
		_away(p, -to.normalized())
		if who == "far":
			return
	elif to.length() > want + 0.3:
		var way: Vector2 = to.normalized() if M._monsters.sees(p, boss.world) and M._monsters.clear(p.x + to.normalized().x * 0.6, p.y + to.normalized().y * 0.6, 0.25) else M._monsters.flow_dir(p, M._monsters.flow_to(H._floor_near(boss, boss.world)))
		_go(way)
	if to.length() < want + 0.5 or ranged and to.length() < 7.5:
		h.auto_attack = true


func _away(p: Vector2, off: Vector2) -> void:
	for turn in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0]:
		var w: Vector2 = off.rotated(turn)
		if M._monsters.clear(p.x + w.x * 0.5, p.y + w.y * 0.5, 0.25) and M._monsters.clear(p.x + w.x, p.y + w.y, 0.25):
			_go(w)
			return


func _swipe(p: Vector2, way: Vector2) -> bool:
	if _dodge_in > 0.0:
		return false
	for turn in [0.0, 0.6, -0.6, 1.2, -1.2, 2.0, -2.0, 3.0]:
		var q := p + way.rotated(turn) * 2.4
		if M._monsters.clear(q.x, q.y, 0.25):
			h.auto_lunge = q
			_dodge_in = 1.0
			return true
	return false


## He sees what is coming and does something about it: whether he is busy with it.
func _good(H, a: String, p: Vector2, to: Vector2) -> bool:
	var t: float = H.act["t"] if H.act != null else 0.0
	match a:
		"stroke", "strokeD":
			var s: Dictionary = HF.STROKE_D if a == "strokeD" else HF.STROKE
			if t < float(s["done"]) and to.length() < float(s["reach"]) + 0.4:
				var rel: Vector2 = HF.from_figure(boss.world, boss.face, 1, p)
				if absf(atan2(rel.y, rel.x)) < 1.9:
					# (round his right side, behind him; too late for it, a swipe)
					var side := -1.0 if rel.y < 0.4 else 1.0
					var r := Vector2(boss.face.y, -boss.face.x) * -side
					if t > float(s["blow"]) - 0.22 and randf() < 0.5:
						return _swipe(p, r)
					_go((r * 1.2 + to.normalized() * 0.5).normalized())
					return true
		"run", "leap":
			if not H.act.has("spot") or a == "leap" and t > HF.LEAP["slam"]:
				return false
			var d: Vector2 = p - (H.act["spot"][0] as Vector2)
			if d.length() < 2.5:
				var w: Vector2 = H.act["spot"][1]
				var s := Vector2(-w.y, w.x)
				_away(p, s if d.dot(s) >= 0.0 else -s)
				if a == "leap" and t > 0.36 and d.length() < 1.7:
					_swipe(p, s if d.dot(s) >= 0.0 else -s)
				return true
		"neck":
			if t > HF.NECK["from"] - 0.06 + randf_range(-0.05, 0.12) and t < HF.NECK["to"]:
				_swipe(p, to.normalized())
				return true
		"cast", "chase", "claw", "reach":
			if not H.fx.axe.is_empty() and H.fx.axe["how"] == "round" and (H.fx.axe["at"] as Vector2).distance_to(p) < 3.0 and a != "reach":
				_away(p, (rm.get_center() - p).normalized())
				return true
	return false


# --- the rest -----------------------------------------------------------------------------------------------------------------------------------------------------

func _ways() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	await M._wait(0.3)
	var F = boss.h2.fx
	var n := 0
	for y in range(int(rm.position.y), int(rm.end.y)):
		for x in range(int(rm.position.x), int(rm.end.x)):
			if M.map.walkable(x, y) and boss.h2._by_gallows(Vector2(x + 0.5, y + 0.5)):
				n += 1
	print("HFIGHT WAYS %s: the yard %s, scaffold %s, baskets %s, post %s, stand %s, gallows %s at %.1f, %d tiles before it; its pieces %d" % [M.look.place if M.look != null else "", rm, F.scaffold, F.baskets.map(func(b): return [b["at"], b["stand"]]), F.post, F.post_stand, F.has_gallows, F.gallows_y, n, F.place.pieces_at(F.gallows_x - 0.1 + F.gallows_y - 2.0).size() if F.place != null else -1])


func _ails() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him(Vector2(2.4, 0.6))
	for q in ["burn_t", "poison_t", "chill_t"]:
		_calm()
		for k in ["burn_t", "poison_t", "chill_t"]:
			boss.set(k, 4.0 if k == q else 0.0)
		for i in 15:
			boss._cd = 99.0
			await M.get_tree().process_frame
		await _snap("ails_%s" % q)
	print("HFIGHT AILS done")


func _film() -> void:
	pass
