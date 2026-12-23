## THE TURNKEY PAINTED ANEW, IN THE RUNNING GAME (`--only=turnkeyanew --turnkeyanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 2's Cell Row,
## his own room, his warders sent off (but for the fight). With `--turnkeyanew=0`: today's, in the same places at the same moments.
##   `--what=look`   him and the hero side by side, from four of his sides
##   `--what=poses`  each move begun and pictured at the seconds POSES says; then his death
##   `--what=ails`   burning, poisoned, chilled, tinted by a word, cut off by a block: none lays a box over him
##   `--what=rules`  his numbers, his blow's reach and moment, his irons', as counted in the running game: TKANEW lines
##   `--what=hands`  how deadly he is: `--hand=fair` steps out of what he sees, half of it late; `--hand=never` never does. Six heroes, twice each
##   `--what=fight`  a real fight, the hero played: `--secs=60`. Prints TKFIGHT lines. The film's: `--frames=<dir>` keeps every
##     picture as the phone shows it, by its number, the sound from --write-movie (30 a second, from picture 0)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const New := preload("res://scripts/turnkey_anew.gd")
const Turnkey := preload("res://scripts/turnkey.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["cosh_a", 0, [0.0, 0.7, 0.767, 0.8, 0.9, 1.1], Vector2(0.4, 1.35)], ["cosh_b", 0, [0.7, 0.8, 0.9], Vector2(1.35, -0.2)], ["cosh_c", 0, [0.7, 0.8], Vector2(-1.2, -0.6)],
	["irons_a", 1, [0.2, 0.45, 0.6, 0.75, 0.9, 1.03, 1.1, 1.2, 1.6], Vector2(1.4, 4.2)], ["irons_b", 1, [0.5, 0.8, 1.0, 1.12], Vector2(4.4, 0.2)],
]
## (`--pose=side`: both blows from four facings, ten pictures a second round the blow: body and what it sends out side by side)
const SIDED := [Vector2(1.0, 1.0), Vector2(1.0, -1.0), Vector2(-1.0, 1.0), Vector2(-1.0, -1.0), Vector2(1.0, 0.35), Vector2(-0.4, 1.0)]
const FALLS := [0.1, 0.3, 0.6, 0.8, 1.0, 1.25, 1.45, 1.7, 2.1, 2.7, 3.6]

var M
var h
var tk
var CR
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	if not M._arg("what") == "hands":
		await _arrive("warrior")
		if tk == null:
			print("TKANEW WRONG: no turnkey on the floor")
			return
	match M._arg("what"):
		"poses":
			await _poses()
		"ails":
			await _ails()
		"plates":
			await _plates()
		"rules":
			await _rules()
		"hands":
			await _hands()
		"fight":
			await _fight()
		_:
			await _look()


## (the floor's chained foe, chained_rare.gd, is now and then he, and then he only stands: laid again till it is another)
func _arrive(cls: String) -> void:
	for k in 8:
		await _once(cls)
		if tk == null or tk.chained != 1:
			return
		print("TKANEW he is the floor's chained foe in this laying: laid again")
		seed(1000 + k * 31 + randi() % 1000)
		M.go_to("floor1", "start")
		await M._wait(1.5)


func _once(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 2))
	M.loot.derive()
	M.go_to("floor2", "start")
	await M._wait(0.4)
	var t := 0.0
	while (M.place != "floor2" or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(0.6)
	h = M.hero
	CR = M.cell_row
	tk = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.h2 is Turnkey:
			tk = m
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 9999.0
	M._hud.card = {}
	M._hud.floor_card = {}


## All others of the floor gone; he in the middle of his room.
func _alone() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tk and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	var r: Rect2i = CR.rooms["turnkey"]
	tk.world = Vector2(r.position) + Vector2(r.size) * 0.5 + Vector2(-0.4, -0.6)
	tk._place()
	h.unhurt = true
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


## Till his own rules have begun to run (the floor's first moments hold everybody).
func _runs() -> void:
	tk.wake_up()
	tk.h2.cds = [99.0, 99.0]
	var t := 0.0
	while t < 20.0 and float(tk.h2.cds[0]) > 98.9:
		_put(Vector2(2.2, 0.6))
		await _frame()
		t += M.get_process_delta_time()
	print("TKANEW his rules run after %.1f s: %s" % [t, tk.state])


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _calm() -> void:
	tk.h2.act = null
	tk.state = "chase"
	tk.h2.cds = [99.0, 99.0]
	tk.life = tk.max_life
	h.life = h.max_life


func _put(rel: Vector2) -> void:
	h.world = tk.world + rel
	h.auto_dir = Vector2.ZERO
	h._place()
	h._turn(-rel.normalized())
	tk.face = rel.normalized()


func _frame() -> void:
	await M.get_tree().process_frame
	M.loot.offer = ""
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.95)


func _look() -> void:
	_alone()
	tk.wake_up()
	for k in 4:
		var rel: Vector2 = [Vector2(1.5, -0.7), Vector2(-0.7, 1.5), Vector2(1.7, 0.5), Vector2(-1.6, 0.2)][k]
		_calm()
		_put(rel)
		for i in 40:
			tk.h2.cds = [99.0, 99.0]
			tk.world = h.world - rel
			tk.face = rel.normalized()
			await _frame()
		await _snap("look_%d" % k)


func _poses() -> void:
	_alone()
	await _runs()
	var all: Array = POSES.duplicate()
	if M._arg("pose").begins_with("side"):
		all = []
		for k in SIDED.size():
			all.append(["side_c%d" % k, 0, [0.7, 0.767, 0.8, 0.9], SIDED[k].normalized() * 1.35])
			all.append(["side_i%d" % k, 1, [1.0, 1.034, 1.067, 1.1, 1.134, 1.167, 1.2], SIDED[k].normalized() * 3.4])
	var home: Vector2 = tk.world
	for P in all:
		if M._arg("pose") != "" and not str(P[0]).begins_with(M._arg("pose")):
			continue
		# (each from the middle of his room, or he has walked himself against a wall)
		tk.world = home
		_calm()
		_put(P[3])
		for i in 12:
			tk.h2.cds = [99.0, 99.0]
			tk.face = P[3].normalized()
			await _frame()
		var cds := [99.0, 99.0]
		cds[P[1]] = 0.0
		tk.h2.cds = cds
		var t := 0.0
		while tk.h2.act == null and t < 3.0:
			_put(P[3])
			await _frame()
			t += M.get_process_delta_time()
		if tk.h2.act == null:
			print("TKANEW WRONG: %s never began: %s" % [P[0], [tk.state, tk.stun_t, tk.stagger_t, tk.frozen_t, tk.waits, tk._cd, tk.h2.cds, tk.h2.mode, tk.world, h.world, tk.sees_hero(h), h.alive, M.get_tree().paused]])
			continue
		for s in P[2]:
			while tk.h2.act != null and float(tk.h2.act["t"]) < s - 1e-4:
				await _frame()
			await _snap("%s_%03d" % [P[0], roundi(s * 100.0)])
		while tk.h2.act != null:
			await _frame()
		for i in 30:
			await _frame()
	if M._arg("pose") == "" or M._arg("pose") == "fall":
		_calm()
		_put(Vector2(2.9, -1.5))
		tk.face = Vector2(0.7, 0.7)
		await _frame()
		tk.face = Vector2(0.7, 0.7)
		tk.damage(tk.life + 1.0)
		var t := 0.0
		for s in FALLS:
			while t < s:
				await _frame()
				t += M.get_process_delta_time()
				if s > 0.5 and t < 1.0:
					h.auto_dir = Vector2.ZERO
			await _snap("fall_%03d" % roundi(s * 100.0))


## FOR STILLS LAID OVER THE FLOOR (tools/turnkey_key_scenes.py): the room without either; and with the hero alone, turned to where he would stand:
## [name, the way he faces, how far the hero is]. PLATE lines: where his feet and the hero's are on the picture.
const PLATES := [["cut", Vector2(1, -1), [1.6]], ["haul", Vector2(1, 0), [4.2, 3.0, 1.45]], ["lock", Vector2(1, -1), [2.9]]]


func _plates() -> void:
	_alone()
	var r: Rect2i = CR.rooms["turnkey"]
	tk.visible = false
	M._monsters.list.erase(tk)
	var mid := Vector2(r.position) + Vector2(r.size) * 0.5
	for P in PLATES:
		var way: Vector2 = P[1].normalized()
		var i := 0
		for d in P[2]:
			var his: Vector2 = mid - way * float(P[2][0]) * 0.5 + Vector2(1.5, 0.1)
			h.world = his + way * float(d)
			h._place()
			h._turn(-way)
			for q in 30:
				h.auto_dir = Vector2.ZERO
				h.visible = true
				await _frame()
			await _snap("%s_%d_hero" % [P[0], i])
			var X: Transform2D = M.get_viewport().get_canvas_transform()
			print("PLATE %s_%d %s %s" % [P[0], i, X * Iso.to_screen(his.x, his.y), X * Iso.to_screen(h.world.x, h.world.y)])
			h.visible = false
			for q in 3:
				await _frame()
			await _snap("%s_%d_bare" % [P[0], i])
			i += 1


func _ails() -> void:
	const All := preload("res://scripts/anew.gd")
	_alone()
	await _runs()
	_put(Vector2(2.6, -1.2))
	await _frame()
	tk.set_process(false)
	tk.set_physics_process(false)
	var S: Sprite2D = tk._sprite
	for q in ["plain", "burn_t", "poison_t", "chill_t", "word", "cut_off"]:
		for k in ["burn_t", "poison_t", "chill_t"]:
			tk.set(k, 4.0 if k == q else 0.0)
		tk._show()
		var o: Vector2 = S.global_position
		if q == "cut_off":
			All.clipped(S, PackedVector2Array([o + Vector2(-90, -30), o + Vector2(0, -30), o + Vector2(90, -30), o + Vector2(90, 40), o + Vector2(0, 40), o + Vector2(-90, 40)]))
		for i in 6:
			await _frame()
		if q == "word":
			All.strike(S, [Color("#ffd8e8"), 0.4])
		await _snap("ail_" + q)
		var over = M.fx.figures._tints.get(tk.get_instance_id())
		var ok: bool = over != null and over.visible and over.material == All.flat(S) if q.ends_with("_t") else All.listed(S)
		print("TKANEW %s: %s" % [q, "OK" if ok else "WRONG"])
		All.strike(S, null)
		All.clipped(S, PackedVector2Array())
	print("TKANEW his own picture, for the cull: %s" % All.picture(S).get_used_rect())


func _rules() -> void:
	_alone()
	print("TKANEW he: life %s, blow %.1f to %.1f, pace %.2f, top %.1f, figure %s" % [tk.max_life, tk.dmg_min, tk.dmg_max, tk.speed, tk._head(), tk.art.name])
	for l in ["idle", "walk", "attack", "irons", "reel", "die"]:
		print("TKANEW list %s: %.2f s" % [l, tk.art.length(l)])
	print("TKANEW acts: %s" % [tk.h2.acts.map(func(a): return [a["id"], snappedf(a["long"], 0.01), a["hit"], a["dmg"], a["near"], a["far"]])])
	await _runs()
	h.unhurt = false
	for d in [1.0, 1.5, 1.85, 2.1]:
		_calm()
		var landed := -1.0
		h.life = h.max_life
		h.barrier = 0.0
		_put(Vector2(d, 0))
		await _frame()
		tk.h2.cds = [0.0, 99.0]
		_put(Vector2(minf(d, 1.5), 0))
		var t := 0.0
		while tk.h2.act == null and t < 2.0:
			await _frame()
			t += M.get_process_delta_time()
		while tk.h2.act != null:
			h.world = tk.world + tk.face * d
			var was: float = h.life + h.barrier
			await _frame()
			if h.life + h.barrier < was - 0.5 and landed < 0.0 and tk.h2.act != null:
				landed = tk.h2.act["t"]
		print("TKANEW the cosh at %.2f tiles: %s" % [d, "lands at %.2f s" % landed if landed >= 0.0 else "misses"])
	for d in [3.0, 5.0]:
		_calm()
		h.life = h.max_life
		h.barrier = 0.0
		_put(Vector2(0, d))
		await _frame()
		tk.h2.cds = [99.0, 0.0]
		var t := 0.0
		while tk.h2.act == null and t < 2.0:
			_put(Vector2(0, d))
			await _frame()
			t += M.get_process_delta_time()
		var act = tk.h2.act
		var got := -1.0
		var took := 0.0
		t = 0.0
		while t < 2.5 and got < 0.0 and act != null:
			var was: float = h.life + h.barrier
			await _frame()
			t += M.get_process_delta_time()
			if h.life + h.barrier < was - 0.5:
				got = t
				took = was - h.life - h.barrier
		print("TKANEW the irons at %.1f tiles: %s" % [d, "on his ankles %.2f s after he reached for them, %.1f taken" % [got, took] if got >= 0.0 else "miss"])
		for i in 90:
			await _frame()


# --- THE FIGHT, played ----------------------------------------------------------------------------------------------------------------------------------

var _n := 0
var _late := 0
var fair := true
## (the film's: his first irons take the hero, that it is seen what they do; every later one he steps out of)
var takes_first := false


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


func _open(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y))


## Whether what he is at comes down on `p` within `soon` seconds; or his irons are on their way to it.
func _hot(p: Vector2, soon: float) -> bool:
	if is_instance_valid(tk) and not tk.dead and tk.h2.act != null and tk.state == "act":
		var a: Dictionary = tk.h2.acts[tk.h2.act["i"]]
		var left: float = float(a["hit"]) - float(tk.h2.act["t"])
		var d: Vector2 = p - tk.world
		if a["id"] == "tk_cosh" and left > -0.03 and left < soon and d.length() < 2.05 and d.dot(tk.face) > -0.2 * d.length():
			return true
		if a["id"] == "tk_irons" and not _first() and left > -0.03 and left < soon * 0.8 and d.dot(tk.face) > 0.0 and absf(d.cross(tk.face)) < 0.75:
			return true
	if not CR.irons.is_empty() and CR.irons["state"] == "fly" and not _first():
		var d2: Vector2 = p - Vector2(CR.irons["pos"])
		return d2.dot(CR.irons["dir"]) > 0.0 and absf(d2.cross(CR.irons["dir"])) < 0.65
	return false


func _first() -> bool:
	return takes_first and int(M._monsters.used.get("tk_irons", 0)) <= 1


func _nearest():
	var best = null
	var bd := 5.5
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and m.state != "sleep" and m != tk and not M._monsters.shut_in(m):
			var d: float = m.world.distance_to(h.world)
			if d < bd and M._monsters.sees(h.world, m.world):
				bd = d
				best = m
	return best


func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	_n += 1
	var p: Vector2 = h.world
	if fair and _hot(p, 0.5 if posmod(_n / 75, 2) == 0 else 0.16):
		var best := Vector2.ZERO
		var most := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 9):
				var q := p + w * 0.3 * k
				if not _open(q):
					break
				if not _hot(q, 0.6):
					if 0.3 * k < most:
						most = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var foe = _nearest()
	if foe == null or foe.world.distance_to(p) > 1.8:
		foe = tk if not tk.dead else foe
	if foe == null:
		return
	# (he keeps beside him on the screen, now on one hand and now on the other, that both are seen; and goes off to the irons' reach and comes in again)
	var turn := posmod(_n / 190, 3)
	# (once his irons are ready again he goes off to their reach, so that they are seen)
	var far: bool = foe == tk and tk.h2.cds.size() > 1 and float(tk.h2.cds[1]) < 0.5 and (tk.h2.act == null or int(tk.h2.act["i"]) == 1)
	var off := 4.2 if far else 1.35
	var way := (Vector2(1.0, -0.35) if posmod(_n / 570 + turn, 2) == 0 else Vector2(-0.35, 1.0)).normalized()
	var spot: Vector2 = foe.world + way * off
	if not _open(spot) or not M._monsters.sees(foe.world, spot):
		spot = foe.world + (p - foe.world).normalized() * minf(off, 1.35)
	# (a wall or a cell's corner between them: by the monsters' own way back, the middle of the room first)
	if not M._monsters.sees(p, spot):
		var r: Rect2i = CR.rooms["turnkey"]
		var mid := Vector2(r.position) + Vector2(r.size) * 0.5
		_go((mid if p.distance_to(mid) > 1.0 else spot) - p)
		return
	if p.distance_to(spot) > 0.45 and not (fair and _hot(spot, 0.35)):
		var to := spot - p
		var o: Vector2 = p - foe.world
		if o.length() < 1.15 and o.dot(way) < 0.2:
			to = to.normalized() + o.normalized() * 0.9
		_go(to)
		h.auto_attack = p.distance_to(foe.world) < 1.55
		return
	h._turn((foe.world - p).normalized())
	h.auto_attack = p.distance_to(foe.world) < 1.7


## One fight, from his room's way in to the end of one of them: [won, seconds, his life left].
func _bout(most: float, tell := false) -> Array:
	var r: Rect2i = CR.rooms["turnkey"]
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	var t := 0.0
	var was := ""
	var saw := 0
	while t < most and is_instance_valid(tk) and not tk.dead and h.alive:
		await _frame()
		t += M.get_process_delta_time()
		var now := 0
		for s in tk.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		saw = maxi(saw, now)
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
		var doing: String = tk.h2.acts[tk.h2.act["i"]]["id"] if tk.h2.act != null else ""
		if tell and doing != was and doing != "":
			print("TKFIGHT %.1f s, picture %d: %s; his life %d, the hero's %d" % [t, Engine.get_process_frames(), doing, tk.life, h.life])
		was = doing
		_play()
	h.auto_attack = false
	_go(Vector2.ZERO)
	if tell:
		print("TKFIGHT over at %.1f s: %s; the most of his pictures held %.1f MB" % [t, "HE IS DEAD" if tk.dead else ("the hero fell" if not h.alive else "time"), saw / 1e6])

	return [tk.dead, t, maxf(0.0, h.life) / h.max_life]




func _hands() -> void:
	fair = M._arg("hand") != "never"
	var fell := 0
	var fights := 0
	for cls in (M._arg("heroes").split(",") if M._arg("heroes") != "" else ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]):
		for k in 2:
			seed(100 + k * 17)
			await _arrive(cls)
			if tk == null:
				print("TKHANDS WRONG: no turnkey")
				return
			_stage()
			var got: Array = await _bout(90.0)
			fights += 1
			fell += 0 if h.alive else 1
			if not got[0] and h.alive:
				print("TKHANDS   (the clock ran out: the hero at %s, he at %s, %s, seen %s, his life %d, held in %s)" % [h.world, tk.world, tk.state, M._monsters.sees(h.world, tk.world), tk.life, tk.held_in])
			print("TKHANDS %s %s %d: %s in %.0f s, %d%% of his life left" % ["fair" if fair else "never", cls, k + 1, "won" if got[0] else ("FELL" if not h.alive else "time"), got[1], roundi(got[2] * 100.0)])
			if not h.alive:
				h.life = h.max_life
				h.alive = true
	print("TKHANDS %s: fell in %d of %d" % ["fair" if fair else "never", fell, fights])


## The rest of the floor gone but his warders; the hero at his room's way in.
func _stage() -> void:
	var r: Rect2i = CR.rooms["turnkey"]
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tk and not Rect2(r).grow(0.5).has_point(m.world):
			M._monsters.list.erase(m)
			m.queue_free()
	h.world = Vector2(r.position.x + 0.2, r.position.y + 2.0)
	h._place()


func _fight() -> void:
	_stage()
	var r: Rect2i = CR.rooms["turnkey"]
	# (down hall B's own middle, by its door into his room)
	var hy := float((CR.rooms["hallA"] as Rect2i).position.y) + 2.0
	h.world = Vector2(r.position.x - 5.0, hy)
	h._place()
	h.unhurt = true
	for i in 20:
		await _frame()
	_n = 380
	takes_first = true
	M._monsters.used = {}
	# (for the film two of his four warders are sent off: all four at his elbow hide him; `--warders=4` keeps them)
	var keep := int(M._arg("warders")) if M._arg("warders") != "" else 2
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tk:
			keep -= 1
			if keep < 0:
				M._monsters.list.erase(m)
				m.queue_free()
	print("TKFIGHT FROM %d: he walks in; the room %s, he at %s" % [Engine.get_process_frames(), r, tk.world])
	var t := 0.0
	while t < 5.0 and h.world.x < r.position.x + 1.2:
		_go(Vector2(1, 0))
		await _frame()
		t += M.get_process_delta_time()
	if M._arg("life") != "":
		tk.max_life *= float(M._arg("life"))
		tk.life = tk.max_life
	var got: Array = await _bout(float(M._arg("secs")) if M._arg("secs") != "" else 60.0, true)
	print("TKFIGHT %s" % [got])
	t = 0.0
	while t < 5.5:
		var off: Vector2 = h.world - tk.world
		_go(off.normalized() if off.length() < 2.0 and t < 1.0 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn(-off.normalized())
		h.unhurt = true
		await _frame()
		t += M.get_process_delta_time()
	print("TKFIGHT TO %d" % Engine.get_process_frames())
