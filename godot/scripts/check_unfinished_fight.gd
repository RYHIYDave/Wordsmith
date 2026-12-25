## THE UNFINISHED'S NEW FIGHT, IN THE RUNNING GAME (`--only=unfinishedfight --newfights=unfinished --shots=<dir> --phone=1266x585 --touch=1`): floor 6, his hall.
##   `--what=poses`  each of his moves begun and pictured at the seconds SHOTS says (`--pose=<name>[,<name>]`: only those)
##   `--what=fights` fights to the end, nothing drawn needed: `--heroes=warrior,mage`, `--players=good,careless,far`, `--n=2`. UFIGHT lines: how long, his
##                   life, the hero's, and for each move how often he used it and how often it hit; the biggest blow, as a share of a full life
##   `--what=film`   one fight played for a film, every frame kept (`--film=1`); `--script=first`: his first three bodies' moves; else all of it
##   `--what=opening`, `--what=end`: his opening, and his end, a picture every quarter second
extends "res://scripts/check_headsman_anew.gd"

const UF := preload("res://scripts/act1/unfinished_fight.gd")
## [where the hero stands from him, seconds of the act, his body, the blocks lying (from him)]
const SHOTS := {
	"back": [Vector2(1.2, 2.6), [0.3, 0.62, 0.74, 0.8, 0.87, 0.93, 1.1, 1.35], "r", []],
	"hurl": [Vector2(1.5, 5.4), [0.4, 0.6, 1.0, 1.3, 1.46, 1.6, 1.8, 2.0], "r", []],
	"both": [Vector2(2.2, 5.2), [0.5, 1.1, 1.34, 1.42, 1.7, 2.1, 2.5, 3.0], "r", [Vector2(1.4, 3.6)]],
	"shove": [Vector2(1.6, 5.6), [0.2, 0.6, 1.0, 1.5, 1.9, 2.3, 2.7, 3.2, 3.8, 4.4], "r", [Vector2(1.2, 4.0)]],
	"breakP": [Vector2(1.6, 3.2), [0.2, 0.45, 0.58, 0.8, 1.2, 1.7], "r", []],
	"wedge": [Vector2(0.8, 4.4), [0.3, 0.6, 1.05, 1.16, 1.26, 1.5, 1.84, 1.96, 2.1, 2.6, 2.95], "h", []],
	"stomp": [Vector2(2.0, 3.4), [0.4, 0.8, 0.94, 1.1, 1.3, 1.55, 1.75, 2.0], "h", [Vector2(3.0, 0.8), Vector2(-2.0, 3.0)]],
	"skim": [Vector2(1.0, 6.8), [0.4, 0.9, 1.06, 1.2, 1.35, 1.5, 1.7], "h", []],
	"breakD": [Vector2(1.6, 3.2), [0.2, 0.45, 0.6, 0.8, 1.2, 1.7], "h", []],
	"hand": [Vector2(1.0, 4.4), [0.3, 0.48, 0.52, 0.8, 1.14, 1.5, 1.76, 2.2, 2.9], "d", []],
	"take": [Vector2(1.0, 6.4), [0.3, 0.7, 1.1, 1.5, 1.9, 2.3, 2.7, 3.0, 3.4], "d", [Vector2(0.6, 5.0)]],
	"behind": [Vector2(1.0, 2.4), [0.4, 0.6], "d", [Vector2(2.0, 3.5)]],
	"floor": [Vector2(6.0, 6.0), [0.3, 1.5, 3.0, 5.9, 6.9, 7.3, 8.0, 9.5], "r", []],
	"walk": [Vector2(1.0, 7.5), [0.4, 0.6, 0.8, 1.0], "r", []],
}
const LIFE := {"r": 0.95, "p": 0.75, "h": 0.5, "d": 0.2}

var perch := Vector2.ZERO
var _hand := ""


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	if what == "fights":
		await _fights()
		return
	await _to_him(M._arg("heroes") if M._arg("heroes") != "" else "warrior")
	if M._arg("film") == "1":
		_from = Engine.get_process_frames()
		RenderingServer.frame_post_draw.connect(_keep)
	match what:
		"who":
			pass
		"film":
			await _film()
		"opening":
			await _opening(true)
		"end":
			await _end()
		_:
			await _shots()
	if RenderingServer.frame_post_draw.is_connected(_keep):
		RenderingServer.frame_post_draw.disconnect(_keep)


## Floor 6 come down to, with this hero as a run has him there; its boss found, everyone else gone.
func _to_him(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 6))
	M.loot.derive()
	M.go_to("floor6", "down")
	await M._wait(1.0)
	h = M.hero
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and m.kind == "unfinished":
			boss = m
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.take_off(o)
	if M._touch != null:
		M._touch.set_process(false)
	_taught()
	perch = boss.world
	# (his plain name; as a player that far on, no talent waiting)
	boss.title = "The Unfinished"
	M.loot.points = 0
	if M._arg("what") in ["film", "opening", "end"]:
		# (the plain one, no words of his own)
		boss.words = []
		boss.half = []
		boss.carries = []
	print("UFIGHT him: %s, %d sides, rules %s, at %s, life %d" % [boss.art.name, boss.art.sides, boss.h2.get_script().resource_path.get_file(), boss.world, boss.max_life])


## Out of the wall and awake, with no opening.
func _wake_him(at := Vector2(1.5, 5.5)) -> void:
	h.unhurt = true
	# (as on the game's own retry of him: out of the wall at once, no opening)
	Cine.again["unfinished"] = true
	h.world = M._free_near(perch + Vector2(0.5, 7.0))
	h._place()
	boss.h2.retry_out(boss)
	await M._wait(0.6)
	boss.waits = false
	boss.wake_up()
	# (his name's card over)
	await M._wait(4.6)
	h.held = 0.0
	h.world = M._free_near(boss.world + at)
	h._place()
	await M._wait(0.3)


func _calm(body := "r", blocks := []) -> void:
	var H = boss.h2
	H.act = null
	H.body = body
	H._breaking = ""
	boss.state = "chase"
	boss.life = boss.max_life * float(LIFE[body])
	for b in H.fx.blocks.duplicate():
		H.fx.crumble(b)
	H.fx.blocks.clear()
	for q in H.fx.rocks:
		H.fx._free(q["node"])
	H.fx.rocks.clear()
	H.fx.marks.clear()
	H.fx.drop_slab()
	for p in blocks:
		H.fx.lay_block(boss.world + p)
	boss._cd = 99.0


func _shots() -> void:
	await _wake_him()
	# (out in his hall, clear of the cliff)
	var home: Vector2 = M._free_near(perch + Vector2(0.0, 5.5))
	for name in SHOTS:
		if M._arg("pose") != "" and not (name in M._arg("pose").split(",")):
			continue
		var S: Array = SHOTS[name]
		boss.world = home
		_calm(S[2], S[3])
		var H = boss.h2
		var turn := float(M._arg("turn")) if M._arg("turn") != "" else 0.0
		h.world = M._free_near(boss.world + (S[0] as Vector2).rotated(turn))
		h._place()
		h.life = h.max_life
		boss.face = (h.world - boss.world).normalized()
		for i in 20:
			boss._cd = 99.0
			await M.get_tree().process_frame
		for q in H.fx.marks:
			H.fx._forget(q)
		H.fx.marks.clear()
		match name:
			"behind":
				pass
			"walk":
				h.world = M._free_near(boss.world + S[0])
			"floor":
				# (all that is left in the floor, side by side: three rocks' places, both fists', a block's, a finger's; the cleft)
				var F = H.fx
				for q in [[Vector2(-2.6, 4.2), 0.3], [Vector2(0.4, 5.6), 0.42], [Vector2(-4.6, 6.4), 0.45], [Vector2(-7.4, 4.0), 1.0]]:
					F.crater(home + q[0], q[1])
				F.pit(home + Vector2(-4.4, 2.0))
				F.hole(home + Vector2(1.9, 7.4), true)
				F.furrow_from(home + Vector2(-6.0, 9.4))
				for j in 11:
					F.pushed({"at": home + Vector2(-6.0, 9.4) + Vector2(0.62, -0.07) * j, "node": Node2D.new()}, Vector2(1, -0.1).normalized())
				F._way = {}
			"breakP", "breakD":
				boss.life = boss.max_life * (float(UF.MARKS[S[2]]) - 0.01)
			"shove", "take":
				if not H._start_great(boss, name, h):
					var b = H.fx.lying()[0] if not H.fx.lying().is_empty() else null
					print("UFIGHT %s COULD NOT BEGIN: him %s hero %s block %s st %s" % [name, boss.world, h.world, b["at"] if b != null else null, H._behind(b["at"], (h.world - b["at"]).normalized()) if b != null else null])
			_:
				H._do(boss, name, h)
		var t := 0.0
		var i := 0
		while i < S[1].size() and t < 14.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			boss._cd = 99.0
			if t >= float(S[1][i]) - 0.001:
				await _snap("%s_%d" % [name, i])
				i += 1
		print("UFIGHT %s: %d pictures; used %s landed %s" % [name, i, H.used, H.landed])
	print("UFIGHT POSES done")


func _opening(pics: bool) -> void:
	h.unhurt = true
	# (his arrival on the floor over: till then nobody is shown)
	var w := 0.0
	while not boss.visible or w < 1.0:
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
		if w > 15.0:
			print("UFIGHT THE FLOOR STILL HIDES HIM")
			break
	h.world = M._free_near(perch + Vector2(0.6, 15.0))
	h._place()
	print("UFIGHT OPENS AT FRAME %d" % Engine.get_process_frames())
	await M._wait(0.4)
	var t := 0.0
	while boss.h2.act == null and t < 14.0:
		_go(perch + Vector2(0.3, 4.0) - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if pics and fposmod(t, 0.8) < M.get_process_delta_time():
			await _snap("come_%02d" % int(t / 0.8))
	h.auto_dir = Vector2.ZERO
	# (`--nohim=1`: the wall alone)
	if M._arg("nohim") != "":
		boss.modulate.a = 0.0
		boss.h2.fx.visible = false
	print("UFIGHT the opening begun after %.1f s: act %s, wall %s" % [t, boss.h2.act != null, boss.h2.in_wall()])
	t = 0.0
	var i := 0
	while (boss.h2.in_wall() or t < 6.5) and t < 12.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if pics and fposmod(t, 0.25) < M.get_process_delta_time():
			await _snap("open_%02d" % i)
			if M._arg("tell") != "":
				var S = boss._sprite
				print("UFIGHT OPEN %.2f vis %s %s tex %s mod %s self %s pos %s off %s scale %s z %d sun %s shown %s world %s node %s" % [t, boss.visible, S.visible, S.texture, S.modulate, S.self_modulate, S.position, S.offset, S.scale, boss.z_index, boss.h2._sunny, boss.h2.shown(boss), boss.world, boss.position])
			i += 1
	print("UFIGHT the opening over at %.1f s" % t)


func _end() -> void:
	await _wake_him()
	boss.world = M._free_near(perch + Vector2(1.5, 6.5))
	_calm("d", [Vector2(2.5, 1.5)])
	h.world = M._free_near(boss.world + Vector2(1.6, 2.2))
	h._place()
	await M._wait(0.4)
	boss.h2.body = "d"
	boss.hurt(1e9)
	var t := 0.0
	var i := 0
	while t < 9.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if fposmod(t, 0.33) < M.get_process_delta_time():
			await _snap("end_%02d" % i)
			i += 1
		if t > 2.0:
			var there: Vector2 = M._free_near(perch + Vector2(0.8, 5.2))
			if h.world.distance_to(there) > 0.5:
				_go(there - h.world)
			else:
				h.auto_dir = Vector2.ZERO
	print("UFIGHT END %s; loot after %.1f s" % [boss.h2.fx.ending, boss.h2.fx.ends_in()])


# --- how hard he is -------------------------------------------------------------------------------------------------------------------------------------

func _fights() -> void:
	var fell := {}
	var all := {}
	for cls in (M._arg("heroes") if M._arg("heroes") != "" else "warrior").split(","):
		for who in (M._arg("players") if M._arg("players") != "" else "good").split(","):
			for n in int(M._arg("n")) if M._arg("n") != "" else 1:
				await _to_him(cls)
				if h.cls != cls:
					print("UFIGHT NO SUCH HERO: %s (the game put a %s in his place)" % [cls, h.cls])
					break
				await _wake_him()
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
				_seen = ""
				_dodge_in = 0.0
				var pots: int = M.loot.potions
				var t := 0.0
				var low := 1.0
				var top := 0.0
				var by := ""
				var was: float = h.life + h.barrier
				var hits := 0
				var taken := 0.0
				var most := float(M._arg("most")) if M._arg("most") != "" else 150.0
				var at_mark := {}
				while t < most and h.alive and is_instance_valid(boss) and not boss.dead:
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
					low = minf(low, h.life / h.max_life)
					if not at_mark.has(boss.h2.body):
						at_mark[boss.h2.body] = roundi(t)
					if M._arg("tell") != "" and int(t * 30.0) % 60 == 0:
						print("UFIGHT TELL %.0f %s act %s state %s cd %.1f at %s hero %s far %.1f sees %s blocks %d great %s" % [t, boss.h2.body, boss.h2.act["id"] if boss.h2.act != null else "-", boss.state, boss._cd, boss.world, h.world, h.world.distance_to(boss.world), boss.sees_hero(h), boss.h2.fx.lying().size(), boss.h2.great])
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
				print("UFIGHT %s %s: %.0f s, %s; his life %d, left %d%%; bodies at %s; the hero's lowest %d%%, flasks %d; struck %d times for %d%% in all, the biggest %d%% (%s); held %d MB; used %s; hit %s" % [cls, who, t, "THE HERO FELL" if not h.alive else ("won" if boss.dead else "time"), boss.max_life, roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), at_mark, roundi(low * 100.0), pots - M.loot.potions, hits, roundi(100.0 * taken / h.max_life), roundi(top * 100.0), by, _held(), H.used, H.landed])
				if not h.alive:
					fell[who] = fell.get(who, 0) + 1
				all[who] = all.get(who, 0) + 1
	print("UFIGHT DONE fell %s of %s" % [fell, all])


## His pictures held now, MB.
func _held() -> int:
	var n := 0
	for s in boss.art.sheets:
		if s != null and s is Texture2D:
			n += s.get_width() * s.get_height()
	return n / 1048576


## What a hero in a fight does now. `good`: a player with his wits about him, a quarter of a second behind what he sees; `careless`: at him, never a dodge;
## `far`: keeps six tiles off and shoots, and steps aside as anyone would.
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
	var ranged: bool = h.cls in ["ranger", "mage", "warlock", "tinkerer", "cannoneer", "spellslinger"]
	h.touch_aim[0] = boss.world
	var a: String = H.act["id"] if H.act != null else ""
	if a != _seen:
		_seen = a
		_seen_t = 0.0
	_seen_t += dt
	if who != "careless" and _seen_t > 0.25 and _good(H, a, p, to):
		h.auto_attack = ranged and h.auto_lunge == Vector2.INF
		if h.auto_attack:
			h._turn(to.normalized())
		return
	h._turn(to.normalized())
	if M._arg("what") == "film" and not ranged and _by_him(p):
		h.auto_attack = to.length() < 3.3
		return
	var want := 6.0 if who == "far" else (4.6 if ranged else 1.5)
	if who == "far" and to.length() < 5.4 or ranged and who == "good" and to.length() < 3.6:
		_away(p, -to.normalized())
		if who == "far":
			return
	elif to.length() > want + 0.3:
		var clear: bool = M._monsters.sees(p, boss.world) and M._monsters.clear(p.x + to.normalized().x * 0.6, p.y + to.normalized().y * 0.6, 0.25)
		_go(to.normalized() if clear else M._monsters.flow_dir(p, M._monsters.flow_to(H._floor_near(boss, boss.world))))
	if to.length() < want + 0.6 or ranged and to.length() < 7.8:
		h.auto_attack = true


## (a film: he fights where he is seen: before the giant or beside him, on the side of the one who looks, out in the open hall) Whether he is on his way there.
func _by_him(p: Vector2) -> bool:
	# (out of the corner by the cliff, into the open hall: he draws him after him)
	var home: Vector2 = perch + Vector2(-0.5, 8.0)
	if boss.world.distance_to(home) > 3.2 and p.distance_to(home) > 0.8 and (boss.h2.act == null or boss.h2.act["id"] in ["back", "goto", "hand"]) and p.distance_to(boss.world) < 5.0:
		var goal: Vector2 = M._free_near(home + (home - boss.world).normalized() * 1.5)
		_go(M._monsters.flow_dir(p, M._monsters.flow_to(boss.h2._floor_near(boss, goal))))
		return true
	var best := Vector2.INF
	var least := INF
	for a in [0.785, 0.1, 1.47, -0.5, 2.07]:
		var q: Vector2 = boss.world + Vector2.from_angle(a) * 2.1
		var d: float = p.distance_to(q) + 1.3 * absf(a - 0.785)
		if M._monsters.clear(q.x, q.y, 0.25) and d < least:
			least = d
			best = q
	if best == Vector2.INF or p.distance_to(best) < 0.4:
		return best != Vector2.INF
	var w: Vector2 = best - p
	var c: Vector2 = p - boss.world
	# (round him, not through him)
	if c.length() < 2.6 and w.normalized().dot(-c.normalized()) > 0.3:
		w = c.orthogonal() * (1.0 if c.orthogonal().dot(w) > 0.0 else -1.0) + c * 0.4
	_go(w.normalized())
	return true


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
	# (a wave of rock: behind a block, or between two, or through it)
	var near = null
	for q in H.fx.rocks:
		if float(q["wait"]) < 0.5:
			var at: Vector2 = q["at"] + q["way"] * float(q["d"])
			if (p - at).dot(q["way"]) > -0.4 and (p - at).dot(q["way"]) < 5.0:
				near = q
	if near != null:
		var w: Vector2 = near["way"]
		var b = H.fx.block_near(p, 5.0)
		if b != null:
			var hide: Vector2 = b["at"] + w * 1.35
			if p.distance_to(hide) > 0.25:
				_go(hide - p)
			return p.distance_to(hide) > 0.25
		for q in H.fx.rocks:
			var at2: Vector2 = q["at"] + q["way"] * float(q["d"])
			if float(q["wait"]) <= 0.0 and at2.distance_to(p) < 1.7 and (p - at2).dot(w) > 0.0:
				return _swipe(p, -w)
	for q in H.fx.blocks:
		if q["fly"] != null and (q["fly"]["to"] as Vector2).distance_to(p) < 1.7:
			_away(p, (p - (q["fly"]["to"] as Vector2)).normalized() if p.distance_to(q["fly"]["to"]) > 0.05 else Vector2(1, 0))
			if float(q["fly"]["t"]) > float(q["fly"]["secs"]) - 0.3 and p.distance_to(q["fly"]["to"]) < 1.2:
				_swipe(p, (p - (q["fly"]["to"] as Vector2)).normalized())
			return true
	var f: Vector2 = boss.face
	var r: Vector2 = H.rel(boss, h)
	match a:
		"back":
			if t < UF.BACK_["t1"] and to.length() < 4.6:
				# (behind the hand: round his side; too late, a swipe)
				if t > float(UF.BACK_["t0"]) - 0.2 and absf(atan2(r.y, r.x)) < 1.7:
					return _swipe(p, -to.normalized() if to.length() > 2.6 else to.normalized())
				var s := Vector2(f.y, -f.x) * (1.0 if r.y < 0.0 else -1.0)
				if (Vector2(f.y, -f.x)).dot(p - boss.world) < 0.0:
					s = -Vector2(f.y, -f.x)
				_go((s * 1.3 + to.normalized() * 0.4).normalized())
				return true
		"both", "stomp":
			var S: Dictionary = UF.BOTH_ if a == "both" else UF.STOMP_
			var at: Vector2 = H._p(boss, S["at"][0], -float(S["at"][1]) if a == "both" else float(S["at"][1]))
			if t < float(S["hit"]) and p.distance_to(at) < float(S["r"]) + 0.3:
				_away(p, (p - at).normalized())
				if t > float(S["hit"]) - 0.25:
					_swipe(p, (p - at).normalized())
				return true
		"set", "shove":
			var b: Dictionary = H.act["block"]
			var off: Vector2 = p - b["at"]
			var side := Vector2(-f.y, f.x)
			if off.dot(f) > -0.6 and absf(off.dot(side)) < 1.9:
				_away(p, side * (1.0 if off.dot(side) >= 0.0 else -1.0))
				if a == "shove" and off.length() < 2.0:
					_swipe(p, side * (1.0 if off.dot(side) >= 0.0 else -1.0))
				return true
		"wedge":
			if t > UF.WEDGE_["dig"] and t < UF.WEDGE_["down"] and r.x > 2.6 and r.x < 8.4 and absf(r.y) < 2.8:
				if r.x < 5.0:
					_go(to.normalized())
				else:
					_away(p, Vector2(-f.y, f.x) * (1.0 if (p - boss.world).dot(Vector2(-f.y, f.x)) > 0.0 else -1.0))
				if t > float(UF.WEDGE_["heave"]) - 0.25:
					_swipe(p, to.normalized())
				return true
		"skim":
			if t > float(UF.SKIM_["off"]) - 0.1 and not H.fx._skim.is_empty() or t > float(UF.SKIM_["off"]) - 0.25:
				var s := Vector2(-to.y, to.x).normalized()
				_away(p, s)
				_swipe(p, s)
				return true
		"hand":
			for x in UF.HAND_["hits"]:
				if t > float(x) - 0.28 and t < float(x):
					_away(p, Vector2(-to.y, to.x).normalized())
					if t > float(x) - 0.16:
						_swipe(p, Vector2(-to.y, to.x).normalized())
					return true
		"take":
			if t > 0.8 and t < UF.TAKE_["down"]:
				var at: Vector2 = H._p(boss, UF.TAKE_["at"][0], UF.TAKE_["at"][1])
				if p.distance_to(at) < 1.7 or to.length() > 2.0:
					_go(to.normalized())
					if t > float(UF.TAKE_["lock"]) - 0.05 and p.distance_to(at) < 1.6:
						_swipe(p, to.normalized())
					return true
	return false


# --- one fight for a film -------------------------------------------------------------------------------------------------------------------------------------

var _shot := 0
var _most := 0
func _frame() -> void:
	M.loot.points = 0
	M.loot.msgs.clear()
	await M.get_tree().process_frame
	_most = maxi(_most, _held())
	_shot += 1


## (the film: once, the rock off the giant's back, the hero goes behind a block, on the side of the one who looks: what the shove is his answer to)
var _hid_for := 0.0
func _hides() -> bool:
	var H = boss.h2
	if M._arg("what") != "film" or M._arg("script") == "first" or H.fx == null or H.body != "p" or H.used.get("shove", 0) > 0 or _hid_for > 5.0:
		return false
	if H.act != null and H.act["id"] not in ["goto", "breakP"]:
		return false
	var b = H.fx.block_near(h.world, 9.0)
	if b == null:
		return false
	_hid_for += M.get_process_delta_time()
	var to: Vector2 = b["at"] + Vector2(-0.3, 1.0).normalized() * 1.5
	if h.world.distance_to(to) > 0.3:
		_go(M._monsters.flow_dir(h.world, M._monsters.flow_to(H._floor_near(boss, to))) if h.world.distance_to(to) > 1.4 else to - h.world)
	else:
		h._turn((boss.world - h.world).normalized())
	return true


func _until(fn: Callable, most: float, who := "good") -> void:
	var t := 0.0
	while t < most and is_instance_valid(boss) and not fn.call():
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if who == "stand":
			h._turn((boss.world - h.world).normalized())
		elif who != "" and not _hides():
			_play_as(who)
		await _frame()
		t += M.get_process_delta_time()


func _film() -> void:
	load("res://scripts/hud.gd").no_bag = true
	load("res://scripts/hud.gd").filmed = true
	# (no name of the place over it)
	M._hud._data["places"][M.place] = ""
	M.map.title = {}
	var log = null
	if M._arg("soundlog") != "":
		log = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
		log.boss = boss
	await _play_film()
	if log != null:
		var its: Array = boss.h2.heard if is_instance_valid(boss) else []
		FileAccess.open(M._arg("soundlog") + ".his", FileAccess.WRITE).store_string(JSON.stringify(its))
		log.write(M._arg("soundlog"))


func _play_film() -> void:
	if M._arg("script") == "first":
		await _wake_him(Vector2(1.6, 4.6))
	else:
		await _opening(false)
	M._speech = null
	M.loot.points = 0
	load("res://scripts/hud.gd").no_bag = true
	load("res://scripts/hud.gd").filmed = true
	h.unhurt = M._arg("unhurt") == "1"
	# (`--tough=`: his life for a film, a share of what he has)
	if M._arg("tough") != "":
		boss.max_life *= float(M._arg("tough"))
		boss.life = boss.max_life
	h.life = h.max_life
	h.barrier = h.max_barrier
	print("UFIGHT FILM BEGINS AT FRAME %d" % (Engine.get_process_frames() - _from))
	if M._arg("script") == "first":
		await _first()
		return
	var most := float(M._arg("secs")) if M._arg("secs") != "" else 78.0
	await _until(func(): return boss.dead or not h.alive, most)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	if boss.dead:
		# (he steps out of the picture's middle and watches)
		var t := 0.0
		while t < 20.0 and not (boss.h2.fx.ending.get("how", "") == "turned" and float(boss.h2.fx.ending["t"]) > 5.0):
			var there: Vector2 = M._free_near(perch + Vector2(-1.6, 6.4))
			h.auto_dir = Vector2.ZERO
			if t > 1.6 and h.world.distance_to(there) > 0.6:
				_go(M._monsters.flow_dir(h.world, M._monsters.flow_to(there)) if h.world.distance_to(there) > 2.0 else there - h.world)
			elif t > 1.6:
				h._turn((boss.world - h.world).normalized())
			await _frame()
			t += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
	print("UFIGHT FILM ENDS AT FRAME %d; most held %d MB; waited %d, longest %.0f ms; used %s hit %s; life %d%%; hero %d%%" % [Engine.get_process_frames(), _most, BakedFigure.at_once, BakedFigure.at_once_ms, boss.h2.used, boss.h2.landed, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life)])


## THE FIRST STEP'S FILM, one run, half a minute: raw, his backhand and his block; the rock gone from his back, the shove, the crash; half done. His life is
## brought near each mark, that all three bodies come in it; nothing else is helped.
func _first() -> void:
	var H = boss.h2
	for k in ["both", "wedge", "stomp", "skim", "take", "shove"]:
		H.last[k] = 1e9
	boss.life = boss.max_life * 0.93
	boss._cd = 0.5
	# (out in his hall, his back to the hole he came from)
	boss.world = M._free_near(perch + Vector2(-5.0, 6.0))
	for b in H.fx.lying():
		H.fx._floor_again(b)
		b["at"] = M._free_near(b["at"] + Vector2(-4.0, 3.0))
		b["node"].position = Iso.to_screen(b["at"].x, b["at"].y)
	h.world = M._free_near(boss.world + Vector2(5.4, 4.6))
	h._place()
	await M._wait(0.8)
	print("UFIGHT FIRST FROM %d" % (Engine.get_process_frames() - _from))
	var t0: float = H._clock
	H.next_in = 1
	H.last["hurl"] = H._clock - 4.0
	# (he comes: his walk)
	await _until(func(): return h.world.distance_to(boss.world) < 4.3, 5.0, "stand")
	var keep := func(k: float) -> void: boss.life = maxf(boss.life, boss.max_life * k)
	await _until(func():
		keep.call(0.835)
		return H.used.get("hurl", 0) >= 1 and H.used.get("back", 0) >= 2 and H.act == null, 11.0)
	boss.life = boss.max_life * 0.83
	await _until(func(): return H.body == "p" and H.act == null, 7.0)
	H.last["hurl"] = H._clock if H.fx.lying().size() > 1 else -1000.0
	H.last["shove"] = 1e9
	await _until(func():
		keep.call(0.64)
		return H.used.get("back", 0) >= 3 and H.act == null, 4.5)
	# (he goes behind a block; the giant puts his shoulder to it)
	H.last["shove"] = -1000.0
	H.last["hurl"] = 1e9
	var t := 0.0
	while t < 7.0 and H.used.get("shove", 0) == 0:
		var b = H.fx.block_near(h.world, 12.0)
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if b != null:
			# (on the side of the one who looks: the giant comes down the picture with it)
			var off: Vector2 = Vector2(-0.3, 1.0).normalized() if t < 4.0 else (b["at"] - boss.world).normalized()
			var to: Vector2 = b["at"] + off * 1.5
			if h.world.distance_to(to) > 0.3:
				_go(M._monsters.flow_dir(h.world, M._monsters.flow_to(H._floor_near(boss, to))) if h.world.distance_to(to) > 1.4 else to - h.world)
			else:
				h._turn((boss.world - h.world).normalized())
		H.hidden_t = 2.0
		H.backs = 9
		await _frame()
		t += M.get_process_delta_time()
	await _until(func(): return H.act == null or H.act["id"] == "crash", 6.0)
	boss.life = minf(boss.life, boss.max_life * 0.62)
	await _until(func(): return H.body == "h" and H.act == null, 8.0)
	H.last["hurl"] = -1000.0
	var had: int = H.used.get("back", 0)
	await _until(func(): return H.used.get("back", 0) >= had + 2 and H.act == null or H._clock - t0 > 31.0, 9.0)
	print("UFIGHT FIRST STEP %.1f s; used %s hit %s; hero %d%%; most held %d MB; sheets waited for %d, the longest %.0f ms" % [H._clock - t0, H.used, H.landed, roundi(100.0 * h.life / h.max_life), _most, BakedFigure.at_once, BakedFigure.at_once_ms])
