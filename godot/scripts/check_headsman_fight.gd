## THE HEADSMAN'S NEW FIGHT, IN THE RUNNING GAME (`--only=headsmanfight --headsmanfight=1 --prisonanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 2, his yard.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says (`--pose=<name>[,<name>]`: only those; `--laying=`: WS_LAYING)
##   `--what=fights` fights to the end, nothing drawn needed: `--heroes=warrior,mage`, `--players=good,careless,far`, `--n=2`. HFIGHT lines: how long, his
##                   life, the hero's, and for each move how often he used it and how often it hit; the biggest blow, as a share of a full life
##   `--what=film`   (his entrance, and then) one fight played for a film, every frame kept (`--film=1`), `--secs=`
##   `--what=whole`  THE FILM FOR THE OWNER, one run uncut: in at the gate, his entrance, the fight, his end; nothing of the HUD's but the lives (`--life=0.8`)
##   `--what=ways`   whether he can be led before his great gallows, and all he needs is there
##   `--what=honing` how long he hones with nobody at him, and that the third blow brings him down with a stroke at the one who struck
##   `--what=out`    he falls: the stairs down open in his yard (a picture of them)
##   `--what=ailing` burning, poisoned, chilled
extends "res://scripts/check_headsman_anew.gd"

const HF := preload("res://scripts/headsman_fight.gd")
## [name, where the hero stands from him, seconds of the act, how it is begun]
const SHOTS := {"stroke": [Vector2(2.9, 0.4), [0.3, 0.68, 0.74, 0.78, 0.84, 0.92, 1.05]], "strokeD": [Vector2(1.6, 0.3), [0.5, 0.74, 0.82]], "leap": [Vector2(1.0, -4.0), [0.3, 0.75, 1.3, 1.7, 1.95, 2.13, 2.22, 2.5, 3.0]],
	"heads": [Vector2(4.0, 1.5), [0.3, 0.7, 1.2, 1.7, 2.2, 3.0, 4.0]], "hone": [Vector2(2.0, 2.5), [0.35, 0.8, 1.8, 3.5, 5.3, 5.9]], "axe": [Vector2(3.0, 1.0), [0.3, 0.5, 0.62, 1.0, 1.5, 2.1, 2.6, 2.9, 3.1]],
	"neck": [Vector2(2.9, 0.3), [0.4, 0.9, 1.03, 1.09, 1.15, 1.22, 1.5, 1.66, 2.0, 3.0]], "wood": [Vector2(0, 0), [1.6, 2.2, 2.6, 3.4]], "bitten": [Vector2(2.4, 0.6), [0.2, 0.6]], "diehigh": [Vector2(3.4, 1.0), [0.05, 0.15, 0.25, 0.35, 0.45, 0.8, 1.2, 2.2]], "die": [Vector2(2.4, 1.0), [0.3, 0.7, 1.2, 1.7, 2.6]], "walk": [Vector2(5.5, 1.5), [0.4, 0.6, 0.8]]}

var rm := Rect2()


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	# (off before his floor is made, or his scene is there and waits)
	Cine.BOSS_INTROS = what in ["entrance", "whole", "woken"] and M._arg("bossintros") != "0"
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
		"whole":
			await _in_one()
		"ways":
			await _ways()
		"out":
			await _out()
		"honing":
			await _honing()
		"woken":
			await _woken()
		"ailing":
			await _ails()
		"speed":
			await _speed()
		"entrance":
			await _entrance()
		"sounds":
			await _own_sounds()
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
			"diehigh":
				H.dark = true
				H.shine = 0.0
				H.great = "hone"
				H._start(boss, 2, h)
				await M._wait(1.4)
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
				# (a name the game does not know becomes a Warrior without a word: not to be measured as somebody else)
				if h.cls != cls:
					print("HFIGHT NO SUCH HERO: %s (the game put a %s in his place)" % [cls, h.cls])
					break
				await _wake_him()
				# (nothing is looked at here: the floor's others gone, what only paints stilled)
				for o in M._monsters.list.duplicate():
					if is_instance_valid(o) and o != boss:
						M._monsters.take_off(o)
				if M.look != null:
					M.look.process_mode = Node.PROCESS_MODE_DISABLED
					M.look.visible = false
				for q in M.find_children("*", "Control", true, false):
					if q.get_script() != null and str(q.get_script().resource_path).ends_with("hud.gd"):
						q.process_mode = Node.PROCESS_MODE_DISABLED
						q.visible = false
				h.life = h.max_life
				h.barrier = h.max_barrier
				h.unhurt = false
				h.blow_log = []
				var pots: int = M.loot.potions
				var t := 0.0
				var low := 1.0
				var top := 0.0
				var by := ""
				var was: float = h.life + h.barrier
				var hits := 0
				var ms := 0.0
				var fr := 0
				var taken := 0.0
				var most := float(M._arg("most")) if M._arg("most") != "" else 150.0
				_room_begin()
				while t < most and h.alive and is_instance_valid(boss) and not boss.dead:
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					low = minf(low, h.life / h.max_life)
					if int(t * 30.0) % 90 == 0 and not Engine.is_editor_hint() and M._arg("tell") != "":
						print("HFIGHT TELL %.0f %s %s act %s state %s cd %.1f at %s hero %s far %.1f sees %s up %.0f far_t %.1f strokes %d/%d mode %s" % [boss.h2._clock, "dark" if boss.h2.dark else "white", boss.h2.great, boss.h2.act["id"] if boss.h2.act != null else "-", boss.state, boss._cd, boss.world, h.world, h.world.distance_to(boss.world), boss.sees_hero(h), boss.h2.up, boss.h2.far_t, boss.h2.strokes, boss.h2.next_in, boss.h2.mode])
					_room_step(M.get_process_delta_time())
					ms += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
					fr += 1
					var now: float = h.life + h.barrier
					if now < was - 0.5:
						taken += was - now
						hits += 1
						if (was - now) / h.max_life > top:
							top = (was - now) / h.max_life
							by = str(boss.h2.act["id"]) if is_instance_valid(boss) and boss.h2.act != null else "-"
					was = now
					if h.life < h.max_life * 0.35 and M.loot.potions > 0:
						M.loot.drink()
					_play_as(who)
				h.auto_dir = Vector2.ZERO
				h.auto_attack = false
				var H = boss.h2
				print("HFIGHT %s %s: %.0f s, %s; (blows that reached him %d, his life %d in all) his life %d%%, the hero's lowest %d%%, flasks %d; struck %d times for %d%% in all, the biggest %d%% (%s); %.0f ms a frame; used %s; hit %s; tapped %s" % [cls, who, t, "THE HERO FELL" if not h.alive else ("won" if boss.dead else "time"), H.struck, boss.max_life, roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(low * 100.0), pots - M.loot.potions, hits, roundi(100.0 * taken / h.max_life), roundi(top * 100.0), by, ms / maxi(1, fr), H.used, H.landed, h.uses])
				print("HFIGHT ROOM %s %s: %.1f s; he covers %.0f tiles a minute; %d of his %d moves end against a thing or a wall; pressed: he %.1f s, the hero %.1f s; stopped as he walked %.1f s" % [cls, who, t, _far * 60.0 / maxf(t, 1.0), _against, _ends, _tight, _tight_hero, _stopped])
				if not h.alive:
					fell[who] = fell.get(who, 0) + 1
				all[who] = all.get(who, 0) + 1
	print("HFIGHT DONE fell %s of %s" % [fell, all])


## HOW MUCH ROOM HE HAS: the tiles he covers; how many of his moves end with him against a thing or a wall (within a hand, AGAINST, of what he cannot go
## through); how long he, and the hero, stand so near one (PRESSED); how long he walks and gets nowhere.
const AGAINST := 0.15
const PRESSED := 0.1
var _far := 0.0
var _ends := 0
var _against := 0
var _tight := 0.0
var _tight_hero := 0.0
var _stopped := 0.0
var _him := Vector2.ZERO
var _doing = null
func _room_begin() -> void:
	_far = 0.0
	_ends = 0
	_against = 0
	_tight = 0.0
	_tight_hero = 0.0
	_stopped = 0.0
	_him = boss.world
	_doing = null


func _room_step(dt: float) -> void:
	if not is_instance_valid(boss) or boss.dead:
		return
	var H = boss.h2
	var up: bool = H.up > 4.0
	var step: float = boss.world.distance_to(_him)
	_far += step
	_him = boss.world
	var doing = H.act["id"] if H.act != null else null
	if _doing != null and doing != _doing and not up and not (_doing in ["spring", "run", "sit"]):
		_ends += 1
		_against += 0 if M._monsters.clear(boss.world.x, boss.world.y, 0.3 + AGAINST) else 1
	_doing = doing
	if not up and not M._monsters.clear(boss.world.x, boss.world.y, 0.3 + PRESSED):
		_tight += dt
	if not M._monsters.clear(h.world.x, h.world.y, 0.25 + PRESSED):
		_tight_hero += dt
	if doing == null and H.mode == "walk" and step < dt * 0.6:
		_stopped += dt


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
	var ranged: bool = h.cls in ["ranger", "mage", "warlock", "tinkerer", "cannoneer", "spellslinger"] if h.get("cls") != null else false
	# (his thumb gives the aim, as on a phone: at him, unless a head is what he strikes at)
	h.touch_aim[0] = boss.world
	var a: String = H.act["id"] if H.act != null else ""
	if a != _seen:
		_seen = a
		_seen_t = 0.0
	_seen_t += dt
	# (a film: he knows the great gallows, and leads him before it)
	if M._arg("what") in ["film", "whole"] and boss.life < boss.max_life * 0.62 and boss.life > boss.max_life * 0.12 and not H.fallen and H.fx.has_gallows and not H.dark and (H.act == null or a in ["stroke", "dashL", "dashR", "spring"]) and H._ready_for("neck", 0.0) and not H._by_gallows(boss.world):
		var there := Vector2(rm.position.x + (2.2 if H.wide else 1.2), H.fx.gallows_y)
		if p.distance_to(there) > 0.5:
			_go(M._monsters.flow_dir(p, M._monsters.flow_to(H._floor_near(boss, there))))
			return
	if who == "good" and _seen_t > 0.25 and _good(H, a, p, to):
		h.auto_attack = ranged and h.auto_lunge == Vector2.INF and H.reachable(boss)
		if h.auto_attack:
			h._turn(to.normalized())
		return
	# (a head near: strike it, toward him if it may be)
	if who != "careless":
		for q in H.heads:
			if is_instance_valid(q) and q.h2.how in ["hops", "holds"] and q.world.distance_to(p) < 1.6:
				h._turn((q.world - p).normalized() if q.world.distance_to(p) > 0.1 else h.face)
				h.touch_aim[0] = q.world
				h.auto_attack = true
				return
	h._turn(to.normalized())
	var want := 6.0 if who == "far" else (4.6 if ranged else 1.3)
	if who == "far" and to.length() < 5.4 or ranged and who == "good" and to.length() < 3.4:
		_away(p, -to.normalized())
		if who == "far":
			return
	elif M._arg("what") in ["film", "whole"] and not ranged and to.length() < 5.0:
		# (a film: he draws him back into the open yard, and fights beside him there, not between him and the one who looks)
		var home := rm.get_center() if H.get("wide") else rm.position + Vector2(3.4, 6.6)
		var beside_him := Vector2(1, -1).normalized() * (want + 0.2)
		var best := Vector2.INF
		for q in [boss.world + beside_him, boss.world - beside_him]:
			if M._monsters.clear(q.x, q.y, 0.25) and q.distance_to(home) * 0.6 + q.distance_to(p) < best.distance_to(home) * 0.6 + best.distance_to(p):
				best = q
		if boss.world.distance_to(home) > 3.0 and p.distance_to(home) > 1.0 and (H.act == null or a in ["kick", "goto", "spring", "run"]):
			_go(M._monsters.flow_dir(p, M._monsters.flow_to(H._floor_near(boss, home))))
		elif best != Vector2.INF and p.distance_to(best) > 0.35:
			# (round him, not through him)
			var w: Vector2 = (best - p).normalized()
			_go((w - to.normalized() * 0.5).normalized() if to.length() < 1.1 else w)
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
	print("HFIGHT WAYS %s: the yard %s, scaffold %s, baskets %s, post %s, stand %s, gallows %s at %.1f, %d tiles before it; its pieces %d" % [M.look.place if M.look != null else "", rm, F.scaffold, F.baskets.map(func(b): return [b["at"], b["stand"]]), F.post, F.post_stand, F.has_gallows, F.gallows_y, n, F._depths.reduce(func(a, d): return a + F.place.pieces_at(d).size(), 0) if F.place != null else -1])


## His fight begun before his entrance (struck from afar): the entrance must still find its own movements, and his fight begin again after it.
func _woken() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.take_off(o)
	h.unhurt = true
	boss.h2._begin(boss)
	print("HFIGHT WOKEN: before his entrance he has %s" % boss.art.name)
	var gate := Vector2(rm.position.x + 7.5, rm.position.y)
	h.world = gate + Vector2(0, -2.4)
	h._place()
	var t := 0.0
	var seen := {}
	while t < 30.0 and not (boss.h2.begun_here and seen.size() > 3):
		_go(((gate + Vector2(0, 3.0)) - h.world).normalized() if h.world.distance_to(gate + Vector2(0, 3.0)) > 0.3 and (boss.cine == null or not is_instance_valid(boss.cine) or boss.cine.waiting) else Vector2.ZERO)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		seen["%s/%s" % [boss.art.name, boss._list]] = true
	print("HFIGHT WOKEN: after %.1f s his fight is on: %s; seen %s" % [t, boss.h2.begun_here, seen.keys()])


func _honing() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	var H = boss.h2
	for blows in [0, 3]:
		_calm()
		H.dark = true
		H.shine = 0.0
		H.great = "hone"
		H._start(boss, 2, h)
		var sat := 0.0
		var given := 0
		var after := ""
		var t := 0.0
		while t < 7.0 and after == "":
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var a: String = H.act["id"] if H.act != null else "-"
			if a == "sit":
				sat += M.get_process_delta_time()
				if given < blows and sat > 0.4 * (given + 1):
					boss.hurt(1.0)
					given += 1
			elif sat > 0.0 and a != "spring":
				after = a
		print("HFIGHT HONING with %d blows: he sat %.2f s, then: %s; his edge %.0f of 8, dark %s" % [given, sat, after, H.shine, H.dark])


func _out() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	boss.hurt(1e9)
	var t := 0.0
	while t < 16.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var wrong := 0
	for s in M.map.stairs:
		for q in [Vector2(0.2, 0.2), Vector2(2.2, 0.2), Vector2(0.2, 1.05), Vector2(2.2, 1.05)]:
			if not rm.has_point(Vector2(s["x"], s["y"]) + q):
				wrong += 1
	for n in M.find_children("*", "", true, false):
		if n.get_script() != null and str(n.get_script().resource_path).ends_with("/stairs.gd"):
			print("HFIGHT OUT stairs.gd: open %s, at %s" % [n.get("opened"), n.get("t")])
	print("HFIGHT OUT %s: %d places for the stairs, %d corners of them not in the yard: %s" % [M.look.place, M.map.stairs.size(), wrong, M.map.stairs.map(func(q): return Vector2(q["x"], q["y"]) - rm.position)])
	h.world = M._free_near(rm.get_center() + Vector2(2.5, 2.5))
	h._place()
	await M._wait(1.0)
	await _snap("out_%s" % M.look.place)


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


## One fight for a film (tools: `--write-movie`), the hero beside him; `--script=edge`: 30 s of the stroke, the wall onto stone and onto wood, the honing.
var _shot := 0
var _heard = null
func _frame() -> void:
	await M.get_tree().process_frame
	_shot += 1


func _film() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	M._speech = null
	M.loot.points = 0
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	print("HFIGHT FILM BEGINS AT FRAME %d" % Engine.get_process_frames())
	if M._arg("soundlog") != "":
		_heard = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot)
		_heard.boss = boss
	if M._arg("script") == "edge":
		await _edge()
	else:
		await _whole()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	if _heard != null:
		_heard.write(M._arg("soundlog"))
	print("HFIGHT FILM ENDS AT FRAME %d; %d pictures; used %s hit %s" % [Engine.get_process_frames(), _shot, boss.h2.used if is_instance_valid(boss) else {}, boss.h2.landed if is_instance_valid(boss) else {}])


## His entrance, the fight and his end in one run: he has his plain name and no word, the hero none either; no bag's button, no lesson, no line.
func _in_one() -> void:
	const King := preload("res://scripts/check_amalgam_king.gd")
	preload("res://scripts/hud.gd").no_bag = true
	# (the film without the ring under him, and without the dark scraps a blow takes off his coat)
	preload("res://scripts/shadows.gd").NO_RING = true
	var Looks := preload("res://scripts/fx_looks.gd")
	Looks.ready_up()
	Looks.MATTER["headsman_fight"]["bits"] = PackedColorArray([Color(0, 0, 0, 0)])
	var quiet := King.Quiet.new()
	quiet.loot = M.loot
	quiet.speech = M._speech
	if M._speech != null:
		M._speech.V.erase("hero")
	quiet.process_priority = 4000
	M.add_child(quiet)
	M._speech = null
	M.loot.taught = true
	for i in 3:
		h.loadout.front[i] = []
		h.loadout.behind[i] = []
	M.loot.words = {}
	M.loot.points = 0
	M.loot.derive()
	boss.words = []
	boss.half = []
	boss.carries = []
	boss.title = str(boss.def.get("name", boss.title))
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.take_off(o)
	var gate := Vector2(rm.position.x + 7.5, rm.position.y)
	h.world = gate + Vector2(0, -2.4)
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h._turn(Vector2(0, 1))
	await M._wait(0.6)
	print("HFIGHT FILM BEGINS AT FRAME %d" % Engine.get_process_frames())
	_heard = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot)
	_heard.boss = boss
	var t := 0.0
	while t < 40.0 and not boss.h2.begun_here:
		var c = boss.cine
		h.auto_dir = Vector2.ZERO
		if c == null or not is_instance_valid(c) or c.waiting:
			_go(((gate + Vector2(0, 3.0)) - h.world).normalized() if h.world.distance_to(gate + Vector2(0, 3.0)) > 0.3 else Vector2.ZERO)
		await _frame()
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	print("HFIGHT WHOLE: his fight begins %.1f s into it" % t)
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	await _whole()
	_heard.write(M._arg("soundlog"))
	print("HFIGHT FILM ENDS AT FRAME %d; %d pictures; used %s hit %s" % [Engine.get_process_frames(), _shot, boss.h2.used if is_instance_valid(boss) else {}, boss.h2.landed if is_instance_valid(boss) else {}])


func _until(fn: Callable, most: float, who := "stand") -> void:
	var t := 0.0
	while t < most and not fn.call():
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if who == "stand":
			h._turn((boss.world - h.world).normalized())
		elif who != "":
			_play_as(who)
		await _frame()
		t += M.get_process_delta_time()


func _edge() -> void:
	var H = boss.h2
	h.unhurt = true
	boss.world = M._free_near(rm.position + Vector2(5.0, 9.8))
	h.world = M._free_near(boss.world + Vector2(4.6, -1.6))
	h._place()
	H.broke_at = H._clock + 100.0
	H.last = {"heads": 1e9, "leap": 1e9, "axe": 1e9, "neck": 1e9}
	# (two strokes: one that strikes, one the hero walks round)
	await _until(func(): return H.used.get("stroke", 0) >= 2 and H.act == null, 8.0, "good")
	# (from the wall, onto stone: it breaks; he hones)
	H.act = null
	H.up = 0.0
	H.broke_at = -1000.0
	H.great = "leap"
	H._start(boss, 2, h)
	await _until(func(): return H.dark, 5.0, "good")
	await _until(func(): return H.used.get("hone", 0) >= 1, 7.0, "good")
	await _until(func(): return H.act["t"] > 2.4 if H.act != null else false, 4.0, "stand")
	await _until(func(): return not H.dark and H.act == null, 9.0, "good")
	await _until(func(): return H.act == null and H.used.get("stroke", 0) >= 3, 3.0, "good")
	# (from the wall once more, the hero before the scaffold: wood)
	H.act = null
	H.up = 0.0
	h.world = M._free_near(H.fx.scaffold + Vector2(-0.6, 2.2))
	h._place()
	H._hero_was = Vector2.INF
	H._speed_of_hero = Vector2.ZERO
	H.great = "leap"
	H._start(boss, 2, h)
	await _until(func(): return H.act != null and H.act["id"] == "leap" and H.act["t"] > 0.35, 5.0, "stand")
	_swipe(h.world, Vector2(1, 0.4).normalized())
	await _until(func(): return H.act != null and H.act["id"] == "stuck", 2.0, "")
	await _until(func(): return H.act == null, 3.0, "careless")
	await _until(func(): return false, 1.5, "good")


var _most := 0
var _front := 0
var _wall := 0.0
var _wall_over := 0
var _all := 0
var _last_a := ""
var _told := []
func _whole() -> void:
	var t := 0.0
	var most := float(M._arg("secs")) if M._arg("secs") != "" else 80.0
	while t < most and h.alive and not boss.dead:
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
		_play_as("good")
		await _frame()
		t += M.get_process_delta_time()
		# (how much of his pictures is held, a byte a dot; what he began, and when)
		var now := 0
		for q in boss.art.sheets:
			if q != null:
				now += q.get_width() * q.get_height()
		_most = maxi(_most, now)
		_front += 1 if h.world.y > rm.end.y - 2.6 or h.world.x > rm.end.x - 2.6 else 0
		_all += 1
		var out := _outside()
		_wall += out
		_wall_over += 1 if out > 0.2 else 0
		var a: String = boss.h2.act["id"] if boss.h2.act != null else "-"
		if a != _last_a:
			_last_a = a
			_told.append("%.1f %s" % [t, a])
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("HFIGHT FILM %.1f s, %s; his life %d%%; flasks %d; of his pictures held at the most %.1f MB; by the near walls %d%% of it; the outside of the walls %.1f%% of the picture, over a fifth in %d%% of the pictures; %s" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), 3 - M.loot.potions, _most / 1e6, 100 * _front / maxi(1, _all), 100.0 * _wall / maxi(1, _all), 100 * _wall_over / maxi(1, _all), ", ".join(_told)])
	# (his end to its last: the coat down, the hood empty on it; what he leaves is held back from the picture)
	for i in 165:
		for d in M.loot._drops:
			if is_instance_valid(d.get("node")):
				d["node"].visible = false
		await _frame()


## Milliseconds a frame of the game's own work: him awake and near, then with this fight's own things let go.
func _speed() -> void:
	Cine.BOSS_INTROS = false
	await _wake_him()
	if M._arg("probe") != "":
		await _probe(M, "")
		return
	for what in ["he fights", "he stands", "his own things still", "he is away"]:
		if what == "he stands":
			boss._cd = 99.0
		if what == "his own things still" and boss.h2.get("fx") != null:
			boss.h2.fx.process_mode = Node.PROCESS_MODE_DISABLED
			boss.h2.fx.visible = false
		if what == "he is away":
			boss.world = Vector2(-50, -50)
		h.unhurt = true
		var ms := 0.0
		var a := Time.get_ticks_usec()
		for i in 90:
			await M.get_tree().process_frame
			ms += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
		print("HFIGHT SPEED %s: %.1f ms of work, %.1f ms by the clock" % [what, ms / 90.0, (Time.get_ticks_usec() - a) / 90000.0])


## (which of the game's parts takes the time: each stilled for ten frames)
func _probe(n: Node, path: String) -> void:
	for q in n.get_children():
		var was: Node.ProcessMode = q.process_mode
		var tot := []
		for mode in [was, Node.PROCESS_MODE_DISABLED]:
			q.process_mode = mode
			await M.get_tree().process_frame
			var a := Time.get_ticks_usec()
			for i in 6:
				await M.get_tree().process_frame
			tot.append((Time.get_ticks_usec() - a) / 6000.0)
		q.process_mode = was
		if tot[0] - tot[1] > 4.0:
			print("HFIGHT PROBE %s/%s %s: %.0f of %.0f ms" % [path, q.name, str(q.get_script().resource_path).get_file() if q.get_script() != null else q.get_class(), tot[0] - tot[1], tot[0]])
			if path.count("/") < 5:
				await _probe(q, path + "/" + q.name)



## Walked in to him as a player walks in, his entrance on or off (`--bossintros=0`): that his new fight begins after it, with his new pictures.
func _entrance() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.take_off(o)
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	h.unhurt = true
	var t := 0.0
	var n := 0
	var said := ""
	while t < 40.0 and (not boss.h2.begun_here or boss.h2._clock < 3.0):
		if boss.cine == null or not is_instance_valid(boss.cine) or boss.cine.waiting:
			_go(M._monsters.flow_dir(h.world, M._monsters.flow_to(boss.h2._floor_near(boss, boss.world))) if h.world.distance_to(boss.world) > 2.0 else Vector2.ZERO)
		else:
			h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var now := "%s/%s%s" % [boss.art.name, boss._list, " (scene)" if boss.cine != null and is_instance_valid(boss.cine) else ""]
		if now != said:
			said = now
			print("HFIGHT ENTRANCE %.2f s: %s" % [t, now])
			if n < 40:
				await _snap("entrance_%02d" % n)
				n += 1
	h.auto_dir = Vector2.ZERO
	print("HFIGHT ENTRANCE %s after %.1f s: his pictures %s, his fight's clock %.1f, lights left behind %d" % ["HIS FIGHT IS ON" if boss.h2.begun_here else "NO FIGHT", t, boss.art.name, boss.h2._clock, boss.get_children().filter(func(q): return q.get_class() == "Node2D" and q.get_script() == null).size()])


## How much of the picture is the outside of the yard's two near walls: all below their battlements' foot, from corner to corner.
func _outside() -> float:
	var T: Transform2D = M.get_viewport().get_canvas_transform()
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var up := Vector2(0, -2.0 * HF.WALL_UP)
	var a: Vector2 = T * (Iso.to_screen(rm.position.x, rm.end.y) + up)
	var b: Vector2 = T * (Iso.to_screen(rm.end.x, rm.end.y) + up)
	var c: Vector2 = T * (Iso.to_screen(rm.end.x, rm.position.y) + up)
	var sum := 0.0
	for p in Geometry2D.intersect_polygons(PackedVector2Array([a, b, c, Vector2(c.x, 9999), Vector2(a.x, 9999)]), PackedVector2Array([Vector2.ZERO, Vector2(V.x, 0), V, Vector2(0, V.y)])):
		for i in p.size():
			sum += p[i].cross(p[(i + 1) % p.size()]) * 0.5
	return absf(sum) / (V.x * V.y)


## Every sound of his fight lies there and is played; and the fight's mix is laid as it begins and gone after it.
func _own_sounds() -> void:
	await _wake_him()
	_calm()
	var S = M._monsters.sfx
	var bad := 0
	for k in HF.SOUNDS:
		var name: String = HF.SOUNDS[k][0]
		var n: int = S.played.get(name, 0)
		boss.h2.snd(boss, k)
		await M._wait(0.2)
		if S._takes_of(name).is_empty() or int(S.played.get(name, 0)) <= n:
			bad += 1
			print("HFIGHT SOUND %s: %s IS NOT PLAYED" % [k, name])
	var laid: int = S.mix.size()
	boss.hurt(1e9)
	await M._wait(7.0)
	print("HFIGHT SOUNDS %d names, %d wrong; the mix: %d while he fights, %d after; the bosses' roar heard %d times" % [HF.SOUNDS.size(), bad, laid, S.mix.size(), S.played.get("boss_roar", 0)])
