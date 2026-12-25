## THE TURNKEY PAINTED ANEW, IN THE RUNNING GAME (`--only=turnkeyanew --turnkeyanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 2's Cell Row,
## his own room, his warders sent off (but for the fight). With `--turnkeyanew=0`: today's, in the same places at the same moments.
##   `--what=look`   him and the hero side by side, from four of his sides
##   `--what=poses`  each move begun and pictured at the seconds POSES says; then his death
##   `--what=piece`  ALL THAT IS HIS, for the table of old and new: his room with his warders, his desk and pegs, his gate, a cell let out; his fall, the vault's key, held
##   `--what=ails`   burning, poisoned, chilled, tinted by a word, cut off by a block: none lays a box over him
##   `--what=rules`  his numbers, his blow's reach and moment, his irons', as counted in the running game: TKANEW lines
##   `--what=hands`  how deadly he is: `--hand=fair` steps out of what he sees, half of it late; `--hand=never` never does. Six heroes, twice each
##   `--what=page`   BACK TO THE PAGE: eight moments of his fight, bare (`--signs=1`: every move at half its warning; `--which=<name>`: only that one)
##   `--what=fight`  a real fight, the hero played: `--secs=60`. Prints TKFIGHT lines. The film's: `--frames=<dir>` keeps every
##     picture as the phone shows it, by its number, the sound from --write-movie (30 a second, from picture 0)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const New := preload("res://scripts/turnkey_anew.gd")
const Turnkey := preload("res://scripts/turnkey.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["key_a", 0, [0.4, 0.7, 0.75, 0.784, 0.9, 1.1], Vector2(1.3, 0.1)], ["key_b", 0, [0.7, 0.75, 0.784, 0.9], Vector2(0.2, 1.3)], ["key_c", 4, [0.8, 0.9, 1.14, 1.3], Vector2(1.3, 0.1)],
	["haul_a", 1, [0.5, 0.8, 1.04, 1.12, 1.24, 1.4, 1.55, 1.7, 1.9, 2.3, 2.46, 2.8, 3.1, 3.3], Vector2(4.1, 0.3)], ["haul_b", 1, [0.8, 1.14, 1.55, 1.75, 2.46], Vector2(-0.6, 3.4)],
	["lock_a", 2, [0.3, 0.7, 0.9, 0.95, 1.2, 1.36, 1.45, 1.7, 1.95, 2.2], Vector2(2.6, -0.4)], ["lock_b", 2, [0.7, 0.95, 1.4, 1.7, 2.2], Vector2(-0.3, 1.2)],
	["lockout", 5, [0.2, 0.5, 0.85, 0.95, 1.1, 1.3, 1.7, 2.4], Vector2(2.6, 0.2)],
	["wake", 3, [0.2, 0.55, 0.9, 1.2, 1.5], Vector2(3.4, 0.6)],
]
## (`--pose=side`: the blows from six facings, thirty pictures a second round the blow: body and what it sends out side by side)
const SIDED := [Vector2(1.0, 1.0), Vector2(1.0, -1.0), Vector2(-1.0, 1.0), Vector2(-1.0, -1.0), Vector2(1.0, 0.0), Vector2(0.0, 1.0)]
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
	if not M._arg("what") in ["hands", "mask"]:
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
		"page":
			await _page()
		"piece":
			await _piece()
		"rules":
			await _rules()
		"hands":
			await _hands()
		"mask":
			await _mask()
		"padlock":
			await _padlock_film()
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
	tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
	tk.h2.woken = true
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
	if New.TURNKEY_ANEW:
		tk.h2._off = Vector2.INF
	tk.h2.act = null
	tk.state = "chase"
	tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
	tk.life = tk.max_life
	h.life = h.max_life


func _put(rel: Vector2) -> void:
	h.world = tk.world + rel
	h.auto_dir = Vector2.ZERO
	h._place()
	h._turn(-rel.normalized())
	tk.face = rel.normalized()


## EVERY SOUND OF A FIGHT, for sounds.json: [{t, name, file, pitch, db, who}] from the film's first picture on. `who`: he, his helpers (the skeletons), the game or the hero.
var _snd: Array = []
var _snd_from := -1
var _heard := 0
var _told := 0
const HELPERS := ["atkBones", "bones_aggro", "bones_hurt", "bones_death", "monster_die"]


func _sounds() -> void:
	var s = M.sfx
	if s == null:
		return
	var n := 0
	for k in s.played:
		n += int(s.played[k])
	var fresh: int = mini(n - _heard, s.heard.size())
	_heard = n
	var his: Array = New.said.slice(_told)
	_told = New.said.size()
	if _snd_from < 0:
		return
	for q in s.heard.slice(s.heard.size() - fresh) if fresh > 0 else []:
		var e := {"t": snappedf((Engine.get_process_frames() - _snd_from) / 30.0, 0.01), "name": q[0], "file": q[1], "pitch": 1.0, "db": 0.0, "who": "helpers" if q[0] in HELPERS else "hero and game"}
		for h2 in his:
			if h2[0] == q[0]:
				e["who"] = "turnkey"
				e["file"] = h2[1]
				e["pitch"] = h2[2]
				e["db"] = h2[3]
				his.erase(h2)
				break
		if e["who"] != "turnkey":
			for p in s._voices:
				if p.playing and p.stream != null and p.stream.resource_path.get_file() == q[1] and p.get_playback_position() < 0.1:
					e["pitch"] = snappedf(p.pitch_scale, 0.01)
					e["db"] = snappedf(p.volume_db, 0.1)
		_snd.append(e)


func _frame() -> void:
	await M.get_tree().process_frame
	_sounds()
	M.loot.offer = ""
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.95)


## [its name, his act (-1: he stands, -2: he walks, -3: he falls), the seconds into it, where the hero stands from him (tiles), which clip of the plain blow]
const PAGE := [
	["1_he_waits", -1, 0.0, Vector2(2.6, -2.2), 0], ["2_he_walks", -2, 0.5, Vector2(2.9, -2.5), 0], ["3_the_key", 0, 0.767, Vector2(1.15, -1.5), 0], ["4_the_irons", 1, 1.12, Vector2(2.5, -3.1), 0],
	["5_hauled_in", 1, 1.62, Vector2(2.5, -3.1), 0], ["6_the_key_comes_down", 1, 2.47, Vector2(2.5, -3.1), 0], ["7_the_lock", 2, 1.95, Vector2(2.3, -2.0), 0], ["8_his_end", -3, 2.6, Vector2(1.9, -1.7), 0]]
const SIGNS := [
	["sign_key_right", 0, 0.375, Vector2(0.95, -1.4), 0], ["sign_key_left", 0, 0.375, Vector2(0.95, -1.4), 1], ["sign_there_and_back", 4, 0.4, Vector2(0.95, -1.4), 0], ["sign_irons", 1, 0.52, Vector2(2.5, -3.1), 0],
	["sign_key_down", 1, 2.16, Vector2(2.5, -3.1), 0], ["sign_lock", 2, 1.31, Vector2(2.3, -2.0), 0], ["sign_padlock", 5, 0.55, Vector2(2.3, -2.0), 0]]


## Nothing of the game's own writing on the picture: no bars, no numbers, no buttons, no map, no names, no lines.
func _bare() -> void:
	M._hud.visible = false
	for n in [M._touch, M._mini]:
		if n != null:
			n.visible = false
	h.bar_off = true
	M.fx.floaters.clear()
	M.loot.msgs.clear()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.get("_over") != null and is_instance_valid(m._over):
			m._over.visible = false


func _page() -> void:
	_alone()
	tk.words = []
	tk.carries = []
	tk.set_meta("own_ring", true)
	await _runs()
	# (his room: its tiles, those one can walk, and the widest free piece of it)
	var rm: Rect2i = CR.rooms["turnkey"]
	var can := 0
	var most := Vector2i.ZERO
	for y in range(rm.position.y, rm.end.y):
		for x in range(rm.position.x, rm.end.x):
			can += 1 if M.map.walkable(x, y) else 0
			for w in range(1, rm.end.x - x + 1):
				var deep := 0
				while y + deep < rm.end.y and range(w).all(func(q): return M.map.walkable(x + q, y + deep)):
					deep += 1
				if w * deep > most.x * most.y:
					most = Vector2i(w, deep)
	print("TKPAGE his room %s, %d tiles to walk, the widest free piece %s" % [rm, can, most])
	var home: Vector2 = Vector2(CR.rooms["turnkey"].position) + Vector2(CR.rooms["turnkey"].size) * 0.5 + Vector2(-0.6, 0.4)
	for P in SIGNS if M._arg("signs") == "1" else PAGE:
		if M._arg("which") != "" and not str(P[0]).contains(M._arg("which")):
			continue
		var rel: Vector2 = P[3]
		_calm()
		tk.world = home - rel * 0.5
		for i in 60:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
			tk.h2._off = Vector2.INF
			tk.world = home - rel * 0.5
			_put(rel)
			_bare()
			await _frame()
		if P[1] == -2:
			var t := 0.0
			tk.world -= rel.normalized() * 1.8
			while t < P[2]:
				tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
				tk.h2._off = home - rel * 0.3
				tk.h2._off_t = 0.0
				h.world = home + rel * 0.5
				_bare()
				await _frame()
				t += M.get_process_delta_time()
		elif P[1] == -3:
			tk.damage(tk.life + 1.0)
			var t := 0.0
			while t < P[2]:
				h.auto_dir = Vector2.ZERO
				_bare()
				await _frame()
				t += M.get_process_delta_time()
		elif P[1] == -1:
			# (as he stands when nobody has come yet)
			tk.waits = true
			tk.face = rel.normalized()
			for i in 12:
				tk.h2._to("stand")
				h.world = tk.world + rel
				tk._set_list("idle", i == 0)
				_bare()
				await _frame()
		elif P[1] >= 0:
			tk.h2._side = P[4]
			tk.h2._start(tk, tk.h2.acts, P[1], h)
			# (`--far=`: how far into its warning, 0.5 being the half of it)
			var from: float = {"sign_key_down": 1.86, "sign_lock": 0.92}.get(P[0], 0.0)
			var till: float = from + (P[2] - from) * 2.0 * float(M._arg("far")) if M._arg("far") != "" else P[2]
			while tk.h2.act != null and float(tk.h2.act["t"]) < till - 1e-4:
				_bare()
				await _frame()
		_bare()
		# (`--outline=1`: and the same without him, everything held still meanwhile: what he stands before, dot for dot)
		if M._arg("outline") == "1":
			var tree: SceneTree = M.get_tree()
			tree.paused = true
			await _snap(P[0])
			tk.visible = false
			await RenderingServer.frame_post_draw
			await _snap("without_" + P[0])
			h.visible = false
			await RenderingServer.frame_post_draw
			await _snap("nobody_" + P[0])
			h.visible = true
			tk.visible = true
			tree.paused = false
		else:
			await _snap(P[0])
		print("TKPAGE %s: he at %s, the hero at %s, his lantern %s, the picture's middle %s" % [P[0], tk.world, h.world, New.lamp_of(tk), M.get_viewport().get_canvas_transform().affine_inverse() * (M.get_viewport().get_visible_rect().size * 0.5)])
		if P[1] == -1:
			tk.waits = false
		if P[1] >= 0:
			while tk.h2.act != null:
				await _frame()
			if tk.h2.lock != null:
				tk.h2.lock.open()
		if P[1] >= 0:
			for i in 40:
				tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
				await _frame()


func _look() -> void:
	_alone()
	tk.wake_up()
	for k in 4:
		var rel: Vector2 = [Vector2(1.5, -0.7), Vector2(-0.7, 1.5), Vector2(1.7, 0.5), Vector2(-1.6, 0.2)][k]
		_calm()
		_put(rel)
		for i in 40:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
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
			all.append(["side_c%d" % k, 0, [0.767, 0.8, 0.834, 0.867, 1.1, 1.134, 1.167], SIDED[k].normalized() * 1.35])
			all.append(["side_h%d" % k, 1, [1.07, 1.14, 1.2, 1.3, 1.6, 2.4, 2.434, 2.467], SIDED[k].normalized() * 3.4])
			all.append(["side_l%d" % k, 2, [0.867, 0.9, 0.934], SIDED[k].normalized() * 2.6])
	var home: Vector2 = tk.world
	for P in all:
		if M._arg("pose") != "" and not str(P[0]).begins_with(M._arg("pose")):
			continue
		# (each from the middle of his room, or he has walked himself against a wall)
		tk.world = home
		_calm()
		_put(P[3])
		for i in 12:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
			tk.face = P[3].normalized()
			await _frame()
		_put(P[3])
		tk.h2._start(tk, tk.h2.acts, P[1], h)
		if tk.h2.act == null:
			print("TKANEW WRONG: %s never began: %s" % [P[0], [tk.state, tk.stun_t, tk.stagger_t, tk.frozen_t, tk.waits, tk._cd, tk.h2.cds, tk.h2.mode, tk.world, h.world, tk.sees_hero(h), h.alive, M.get_tree().paused]])
			continue
		for s in P[2]:
			while tk.h2.act != null and float(tk.h2.act["t"]) < s - 1e-4:
				await _frame()
			await _snap("%s_%03d" % [P[0], roundi(s * 100.0)])
		if M._arg("pose").begins_with("side"):
			tk.h2._ended(tk, {})
			tk.h2.act = null
			if tk.h2.lock != null:
				tk.h2.lock.open()
		while tk.h2.act != null:
			await _frame()
		for i in 30:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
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


func _piece() -> void:
	var r: Rect2i = CR.rooms["turnkey"]
	var at := Vector2(r.position)
	h.unhurt = true
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	var stay := func(p: Vector2, secs: float) -> void:
		var t := 0.0
		while t < secs:
			h.world = p
			h._place()
			h.auto_dir = Vector2.ZERO
			for m in M._monsters.list:
				if is_instance_valid(m) and m.h2 is Turnkey:
					m.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
			await _frame()
			t += M.get_process_delta_time()
	await stay.call(at + Vector2(5.0, 6.5), 0.3)
	await _snap("room")
	# (the prisoners: a cell of the hall let out)
	if not CR.door_ks.is_empty():
		var d := Vector2(CR.door_ks[0]) + Vector2(0.5, 3.0)
		await stay.call(d, 0.6)
		await _snap("cell_shut")
		await stay.call(d, 2.2)
		await _snap("cell_out")
	_alone()
	await _runs()
	_calm()
	_put(Vector2(1.6, -0.8))
	await _frame()
	tk.damage(tk.life + 1.0)
	var key = CR.key_node
	await stay.call(tk.world + Vector2(1.9, 0.9), 4.2)
	await _snap("key")
	var where: Vector2 = key.at
	await stay.call(where, 0.6)
	print("TKPIECE the key is held: %s" % CR.key_held)
	await _snap("held")
	await stay.call(Vector2(CR.gate_x + 1.5, CR.gate_wall_y + 2.4), 0.6)
	await _snap("gate")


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


## His irons with one of his own warders in their way: the warder is hauled in, and the key comes down on him.
func _warder() -> void:
	var w = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m != tk and not m.dead and not m.held_in and m.state != "rise" and (w == null or m.world.distance_to(tk.world) < w.world.distance_to(tk.world)):
			w = m
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tk and m != w:
			M._monsters.list.erase(m)
			m.queue_free()
	_alone_but(w)
	await _runs()
	w.max_life = 500.0
	w.life = 500.0
	_calm()
	_put(Vector2(4.0, 0.3))
	tk.h2._start(tk, tk.h2.acts, 1, h)
	var t := 0.0
	var h0: float = h.life
	while tk.h2.act != null and t < 5.0:
		if t < 1.1:
			w.world = tk.world + Vector2(4.0, 0.3).normalized() * 2.4
			w._place()
		await _frame()
		t += M.get_process_delta_time()
	print("TKANEW his irons with a warder in the way: the warder %.2f tiles off him at the end, %d of his 500 taken; of the hero %d" % [w.world.distance_to(tk.world), 500 - w.life, h0 - h.life])


func _alone_but(w) -> void:
	var r: Rect2i = CR.rooms["turnkey"]
	tk.world = Vector2(r.position) + Vector2(r.size) * 0.5 + Vector2(-1.6, -0.6)
	tk._place()
	h.unhurt = false
	w.wake_up()


func _rules() -> void:
	if M._arg("part") == "3":
		await _warder()
		return
	_alone()
	preload("res://scripts/swipe_hold.gd").on = true
	print("TKANEW he: life %s, blow %.1f to %.1f, pace %.2f, top %.1f, figure %s" % [tk.max_life, tk.dmg_min, tk.dmg_max, tk.speed, tk._head(), tk.art.name])
	for l in (["idle", "walk", "wake", "right", "left", "cut", "haul", "miss", "lock", "reel", "die"] if New.TURNKEY_ANEW else ["idle", "walk", "attack", "irons", "reel", "die"]):
		print("TKANEW list %s: %.2f s" % [l, tk.art.length(l)])
	print("TKANEW acts: %s" % [tk.h2.acts.map(func(a): return [a["id"], snappedf(a["long"], 0.01), a["hit"], a["dmg"], a["near"], a["far"]])])
	if not New.TURNKEY_ANEW:
		return
	await _runs()
	h.unhurt = false
	var home: Vector2 = tk.world
	for d in ([1.0, 1.5, 1.85, 2.1] if M._arg("part") != "2" else []):
		await _one(home, 0, Vector2(d, 0))
		await _one(home, 4, Vector2(d, 0))
	for d in ([2.4, 3.0, 4.2, 4.7] if M._arg("part") != "2" else []):
		await _one(home, 1, Vector2(0.2, 1).normalized() * d)
	# (a roll as the irons shut; and the lock left at once, 0.3 s and 0.5 s after the bars rise, and not at all, his swings through it taken)
	await _one(home, 1, Vector2(0.2, 1).normalized() * 3.6, "roll")
	for w in ([1.0, 1.34 + 0.3, 1.34 + 0.4, 1.34 + 0.6, 99.0] if M._arg("part") != "2" else []):
		await _one(home, 2, Vector2(2.6, 0.2), "leave", w)
	await _one(home, 2, Vector2(2.6, 0.2), "bars")


## One of his moves made at the hero standing `rel` from him: what it takes, and when.
func _one(home: Vector2, i: int, rel: Vector2, how := "", when := 0.0) -> void:
	for k in 200:
		tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
		if tk.h2.act == null and tk.h2.lock == null:
			break
		await _frame()
	tk.world = home
	_calm()
	h.life = h.max_life
	h.barrier = 0.0
	h.root_t = 0.0
	if h.roll != null:
		h.roll.cd = 0.0
	_put(rel)
	await _frame()
	_put(rel)
	tk.h2._start(tk, tk.h2.acts, i, h)
	var t := 0.0
	var told: Array = []
	var was: float = h.life
	var out := ""
	var began := false
	while t < 7.0 and (tk.h2.act != null or tk.h2.lock != null):
		if i != 2:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
		var L = tk.h2.lock
		if how == "roll" and tk.h2.irons != null and is_instance_valid(tk.h2.irons) and tk.h2.irons.on and not began:
			began = true
			h.auto_roll = h.world + Vector2(-1, 0.2)
		if how == "leave" and L != null and L.t >= when and not L.caught and L.down < 0.0:
			_go(Vector2.from_angle(L.gap))
		elif how == "bars" and L != null and L.t > 1.4:
			_go(Vector2.ZERO)
			if h.world.distance_to(L.at) < 0.4:
				_go(Vector2(0, 1))
			else:
				h._turn(Vector2(0, 1))
				h.auto_attack = true
				h.auto_whirl = L.t > 1.8 and not L.broken
		else:
			_go(Vector2.ZERO)
		h._barrier_wait = 9.0
		await _frame()
		t += M.get_process_delta_time()
		if h.life < was - 0.5:
			told.append("%.1f at %.2f s" % [was - h.life, t])
		was = h.life
		if L != null and is_instance_valid(L):
			if L.t > L.SHUT and out == "":
				out = "caught" if L.caught else "out of it"
			if L.broken and not "broken" in out:
				out += ", its bars broken %.2f s after it shut" % (L.t - L.SHUT)
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("TKANEW %s, the hero at %.2f tiles%s: takes %s of %.0f%s; he ends %.2f tiles off" % [tk.h2.acts[i]["id"], rel.length(), (", " + how + (" at %.2f" % when if when > 0.0 else "")) if how != "" else "", told, h.max_life, ("; " + out) if out != "" else "", h.world.distance_to(tk.world)])


# --- THE FIGHT, played ----------------------------------------------------------------------------------------------------------------------------------

var _n := 0
var _late := 0
var fair := true
## (the film's: which of his irons and which of his locks take the hero, that it is seen what they do; he steps out of the others)
var film := false


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


func _open(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y))


## Whether what he is at comes down on `p` within `soon` seconds; or his irons are on their way to it.
func _hot(p: Vector2, soon: float) -> bool:
	if is_instance_valid(tk) and not tk.dead and tk.h2.act != null and tk.state == "act":
		var a: Dictionary = tk.h2.acts[tk.h2.act["i"]]
		var at: float = tk.h2.act["t"]
		var d: Vector2 = p - tk.world
		if a["id"] == "tk_key":
			for w in [0.75]:
				if w - at > -0.03 and w - at < soon and d.length() < 2.1 and d.dot(tk.face) > -0.25 * d.length():
					return true
		if a["id"] == "tk_twice":
			for w in [0.8, 1.14]:
				if w - at > -0.03 and w - at < soon and d.length() < 2.1 and d.dot(tk.face) > -0.25 * d.length():
					return true
		if a["id"] == "tk_haul" and not tk.h2.act.get("short", false):
			if at < 1.26 and not _takes(1) and 1.05 - at < soon and d.dot(tk.face) > 0.0 and absf(d.cross(tk.face)) < 0.6 + 0.15 * d.length():
				return true
			if at > 1.86 and at < 2.5 and 2.46 - at < soon and d.length() < 2.3 and d.dot(tk.face) > 0.0 and absf(d.cross(tk.face)) < 0.95:
				return true
	return false


## (the film: the first of his irons and every other after it; the second of his locks)
func _takes(i: int) -> bool:
	if not film:
		return false
	var n := int(M._monsters.used.get("tk_haul" if i == 1 else "tk_lock", 0))
	return n % 2 == (1 if i == 1 else 0)


## In his lock: out by the gap while there is one; shut in, to the far side from him as he swings, and else at the bars or at him. Whether it had a say.
func _locked(p: Vector2) -> bool:
	if not New.TURNKEY_ANEW:
		return false
	var L = tk.h2.lock if is_instance_valid(tk) else null
	if L == null or not is_instance_valid(L) or L.down >= 0.0 or p.distance_to(L.at) > L.R + 0.15:
		return false
	if L.t < L.SHUT:
		# (half of the time he is late to see it)
		if (fair and L.t > (1.05 if posmod(_n / 75, 2) == 0 else 1.45)) and not _takes(2):
			var out: Vector2 = L.at + Vector2.from_angle(L.gap) * 1.9 - p
			var by := out.normalized()
			# (past the Turnkey, not into him)
			_go(by)
			return true
		if _takes(2):
			# (the film's: caught in the middle of it)
			if p.distance_to(L.at) > 0.25:
				_go(L.at - p)
			return true
		return fair
	if fair and _hot(p, 0.45):
		var far: Vector2 = L.at + (L.at - tk.world).normalized() * 1.05
		if p.distance_to(far) > 0.12:
			_go(far - p)
		return true
	h._turn((tk.world - p).normalized())
	h.auto_attack = tk.world.distance_to(p) < 2.2
	return true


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
	if M._arg("hand") == "far" and not tk.dead:
		# (six tiles off, whatever comes, shooting; cornered, along the wall to where there is most room)
		var d: float = p.distance_to(tk.world)
		if d < 5.6:
			var best := Vector2.ZERO
			var most := -INF
			for i in 16:
				var w := Vector2.from_angle(i * TAU / 16.0)
				var q := p + w * 1.2
				if not _open(q) or not _open(p + w * 0.6):
					continue
				var v: float = q.distance_to(tk.world) + 0.25 * w.dot((Vector2(CR.rooms["turnkey"].position) + Vector2(5.5, 4.5) - p).normalized())
				if v > most:
					most = v
					best = w
			_go(best)
		h._turn((tk.world - p).normalized())
		h.auto_attack = d > 4.4
		return
	if _locked(p):
		return
	if fair and _hot(p, 0.5 if posmod(_n / 75, 2) == 0 else (0.05 if film else 0.16)):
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
	var far: bool = foe == tk and tk.h2.cds.size() > 1 and float(tk.h2.cds[1]) < 0.4 and (tk.h2.act == null or (int(tk.h2.act["i"]) == 1 and float(tk.h2.act["t"]) < 1.9) or int(tk.h2.act["i"]) == 3)
	if film and foe == tk and New.TURNKEY_ANEW:
		# (the film's: after his second swing he goes off, that the irons and the leap are seen from their own reach)
		var a = tk.h2.act
		# (while he walks off to another place, and when his irons are ready, he keeps to their reach)
		far = tk.h2._off != Vector2.INF or (a != null and ((int(a["i"]) == 1 and float(a["t"]) < 1.9) or int(a["i"]) == 3)) or tk.h2.made.is_empty() \
				or (a == null and tk.h2.cds.size() > 2 and tk.h2.made[-1] == 0 and (float(tk.h2.cds[1]) < 0.3 or float(tk.h2.cds[2]) < 0.3))
	var off := 3.7 if far else 1.35
	var way := (Vector2(1.0, -0.35) if posmod(_n / 570 + turn, 2) == 0 else Vector2(-0.35, 1.0)).normalized()
	if film and foe == tk:
		# (beside him on the picture, on the hand he is on already: neither hides the other)
		var o: Vector2 = p - foe.world
		way = Vector2(0.74, -0.67) if o.x - o.y > 0.0 else Vector2(-0.67, 0.74)
		off = 3.6 if far else 1.5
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


## How often each of his moves was used, and how often it took the hero, over all the fights of this run.
var _all_told := {}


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
	# (`--stats=1`: how often his moves take the hero: he six times as hard to kill, the hero never down; not how deadly he is)
	var stats: bool = M._arg("stats") == "1"
	if stats:
		tk.max_life *= 6.0
		tk.life = tk.max_life
	while t < most and is_instance_valid(tk) and not tk.dead and h.alive:
		await _frame()
		t += M.get_process_delta_time()
		var now := 0
		for s in tk.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		saw = maxi(saw, now)
		if stats:
			h.life = h.max_life
		# (`--dies=<seconds>`: he falls then, and not before)
		if M._arg("dies") != "":
			tk.life = maxf(tk.life, 50.0)
			if t >= float(M._arg("dies")):
				tk.damage(1e7)
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
		var doing: String = tk.h2.acts[tk.h2.act["i"]]["id"] if tk.h2.act != null else ""
		if tell and doing != was and doing != "":
			print("TKFIGHT %.1f s, picture %d: %s; his life %d, the hero's %d" % [t, Engine.get_process_frames(), doing, tk.life, h.life])
		was = doing
		_play()
	for k in tk.h2.tally if New.TURNKEY_ANEW else {}:
		var q: Array = _all_told.get(k, [0, 0])
		_all_told[k] = [q[0] + tk.h2.tally[k][0], q[1] + tk.h2.tally[k][1]]
	h.auto_attack = false
	_go(Vector2.ZERO)
	if tell:
		print("TKFIGHT over at %.1f s: %s; the most of his pictures held %.1f MB" % [t, "HE IS DEAD" if tk.dead else ("the hero fell" if not h.alive else "time"), saw / 1e6])

	return [tk.dead, t, maxf(0.0, h.life) / h.max_life]




## THE PADLOCK'S FILM: on his HOLD, opened by a blow; on his SWIPE, waited out. (`--frames=<dir>`)
func _padlock_film() -> void:
	const SwipeHold := preload("res://scripts/swipe_hold.gd")
	SwipeHold.on = false
	_alone()
	var home: Vector2 = tk.world + Vector2(0.6, 0.4)
	tk.world = home
	tk.wake_up()
	tk.h2.woken = true
	tk.set_meta("own_ring", true)
	tk.max_life = 2000.0
	tk.life = 2000.0
	h.unhurt = false
	film = true
	fair = true
	var side := Vector2(0.74, -0.67)
	h.world = home + side * 3.0
	h._place()
	for i in 24:
		tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
		tk.h2._off = Vector2.INF
		tk.world = home
		h.world = home + side * 3.0
		await _frame()
	_snd_from = Engine.get_process_frames()
	print("TKFIGHT FROM %d: the padlock" % _snd_from)
	# (each: which button; how long the hero holds back from striking him after it snaps; how long it goes on)
	for round_ in [[1, 1.7, 9.5], [2, 99.0, 11.0]]:
		tk.h2.choose = round_[0]
		tk.h2._off = Vector2.INF
		while tk.h2.act != null:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0, 99.0]
			await _frame()
		tk.h2._start(tk, tk.h2.acts, 5, h)
		print("TKFIGHT %.1f s, picture %d: tk_padlock; %d" % [(Engine.get_process_frames() - _snd_from) / 30.0, Engine.get_process_frames(), round_[0]])
		var t := 0.0
		var on := -1.0
		var off := -1.0
		var tried := 0
		while t < float(round_[2]):
			await _frame()
			t += M.get_process_delta_time()
			# (his everyday blow alone between)
			tk.h2.cds = [0.0, 99.0, 99.0, 99.0, 99.0, 99.0]
			_go(Vector2.ZERO)
			h.auto_attack = false
			h.auto_whirl = false
			var o: Vector2 = h.world - tk.world
			var hand := side if o.dot(side) >= 0.0 else -side
			if h.shut_i >= 0 and on < 0.0:
				on = t
				print("TKFIGHT %.1f s, picture %d: locked" % [(Engine.get_process_frames() - _snd_from) / 30.0, Engine.get_process_frames()])
			if on >= 0.0 and h.shut_i < 0 and off < 0.0:
				off = t
				print("TKFIGHT %.1f s, picture %d: open" % [(Engine.get_process_frames() - _snd_from) / 30.0, Engine.get_process_frames()])
			# (he presses the locked one, twice, and it does not answer)
			if on >= 0.0 and off < 0.0 and tried < 2 and t > on + 0.45 + 0.7 * tried:
				tried += 1
				if round_[0] == 1:
					h.auto_whirl = true
					Input.action_press("whirl")
					await _frame()
					Input.action_release("whirl")
				else:
					h.auto_lunge = h.world + hand * 3.0
				continue
			if on < 0.0:
				h._turn(-o.normalized())
				continue
			if off < 0.0 and t < on + float(round_[1]):
				# (out of his reach, waiting)
				if o.length() < 2.6:
					_go(o.normalized() if _open(h.world + o.normalized() * 0.8) else o.orthogonal().normalized())
				else:
					h._turn(-o.normalized())
				continue
			if off >= 0.0 and t > off + 0.25 and t < off + 1.7:
				# (and now it answers)
				if round_[0] == 1:
					var to: Vector2 = tk.world + hand * 1.2 - h.world
					if to.length() > 0.4:
						_go(to)
					h.auto_whirl = o.length() < 1.9
				elif t < off + 0.35:
					h.auto_lunge = tk.world
				continue
			_play()
	_go(Vector2.ZERO)
	h.auto_whirl = false
	for i in 20:
		await _frame()
	print("TKFIGHT TO %d" % Engine.get_process_frames())
	var f := FileAccess.open(dir + "/sounds.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(_snd))
	f.close()


## THE MASKS ON THE HERO'S BUTTONS, both of them, without a boss: a button locked (the Turnkey, hero.gd button_shut) and a word struck out (the Censor, hero.gd word_struck).
## Nothing of his is written, and both are off when their time is up, when he falls, when the floor is left, and in the game begun again.
var _bad := 0
func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("TKMASK %s  %s" % ["ok   " if ok else "WRONG", what])


func _secs(t: float) -> void:
	var s := 0.0
	while s < t:
		await _frame()
		s += M.get_process_delta_time()


func _mask() -> void:
	const SwipeHold := preload("res://scripts/swipe_hold.gd")
	for cls in ["warrior", "ranger", "brawler"]:
		await _arrive(cls)
		_alone()
		tk.set_process(false)
		tk.world += Vector2(0, 0)
		h.unhurt = true
		h.practice = false
		var L = h.loadout
		if L.front[0].size() > 0 and L.front[0][0] == null:
			L.put(0, "front", "fire")
		# (as a run saved and read again has him, to be measured against)
		Save.restore_run(M, JSON.parse_string(JSON.stringify(Save.run_of(M))))
		L = h.loadout
		var strip := func(s: String) -> String: return JSON.stringify([h.loadout.front, h.loadout.behind, h.loadout.id(0), h.loadout.id(1), h.loadout.id(2), Save.run_of(M)["front"], Save.run_of(M)["behind"], M.loot.words])
		var whole: String = strip.call("")
		# (what each button does: a count that goes up when it is used)
		var did := func(i: int) -> bool:
			h.world = tk.world + Vector2(1.6, 0.4)
			h.mana = h.max_mana
			if h.roll != null:
				h.roll.cd = 0.0
			var c0: int = h.casts_of(i) if h.has_method("casts_of") else 0
			var r0: int = h.roll.rolls if h.roll != null else 0
			var u0: Array = h.uses.duplicate() if h.get("uses") != null else [0, 0, 0]
			var used := false
			for k in 34:
				if i == 0:
					h.auto_attack = true
				elif i == 1:
					h.auto_whirl = true
				elif k == 2:
					h.auto_roll = h.world + Vector2(2, 0)
				await _frame()
				used = used or h._act != "" or (h.kit != null and (not h.kit.windup.is_empty() or not h.kit.channel.is_empty() or not h.kit.attack.is_empty() or (h.kit.get("mv") != null and not h.kit.mv.is_empty()))) \
						or (h.roll != null and h.roll.rolls > r0)
			h.auto_attack = false
			h.auto_whirl = false
			# (what the Brawler has waiting its turn played out first)
			var w := 0.0
			while w < 9.0 and (w < 1.4 or (h.kit != null and (not h.kit.attack.is_empty() or (h.kit.get("queue") != null and (not h.kit.queue.is_empty() or not h.kit._waiting.is_empty() or not h.kit.mv.is_empty()))))):
				await _frame()
				w += M.get_process_delta_time()
			return used
		SwipeHold.on = true
		await _secs(0.4)
		for i in 3:
			_is(await did.call(i), "%s: button %d answers before" % [cls, i])
			_is(h.button_shut(i, 9.0) and h.shut_i == i, "%s: button %d is locked" % [cls, i])
			await _secs(0.1)
			_is(not await did.call(i), "%s: locked, it does nothing" % cls)
			var other: int = (i + 1) % 3
			_is(await did.call(other), "%s: another one still answers" % cls)
			_is(strip.call("") == whole, "%s: nothing of his is written" % cls)
			h.button_home()
			await _secs(0.8)
			_is(await did.call(i), "%s: open again, it answers" % cls)
		if cls != "warrior":
			continue
		var t := 0.0
		h.button_shut(1, 5.0)
		while h.shut_i >= 0 and t < 9.0:
			await _frame()
			t += M.get_process_delta_time()
		_is(absf(t - 5.0) < 0.2, "off by itself after 5 s (%.2f)" % t)
		_is(L.strike_out(0, "front", 0), "a word struck out beside it")
		h.word_struck(0, "front", 0, 9.0)
		h.button_shut(1, 9.0)
		_is(strip.call("") == whole, "both on: his slots as they were")
		h.fresh_place()
		_is(h.shut_i < 0 and L.struck == null and strip.call("") == whole, "both off when the floor is left")
		h.word_struck(0, "front", 0, 9.0)
		h.button_shut(1, 9.0)
		var saved: String = JSON.stringify(Save.run_of(M))
		_is(not saved.contains("shut") and not saved.contains("struck"), "the save made while they are on knows of neither")
		Save.restore_run(M, JSON.parse_string(saved))
		if strip.call("") != whole:
			print("TKMASK was %s\nTKMASK now %s" % [whole.left(900), strip.call("").left(900)])
		_is(strip.call("") == whole, "the game closed and begun again from it: all as it was")
		h.button_home()
		h.word_home()
		h.button_shut(0, 9.0)
		h.word_struck(0, "front", 0, 9.0)
		h.unhurt = false
		h._fall()
		_is(h.shut_i < 0 and h.loadout.struck == null and not h.alive, "both off when the hero falls")
		await _secs(0.5)
		await _arrive(cls)
		_alone()
		# (his own rules: a blow opens it; not while it is not yet shut; never the same twice, his tap not first; off at his fall)
		tk.set_process(true)
		await _runs()
		h.unhurt = true
		await _secs(1.5)
		print("TKMASK his state: untouched %s, alive %s, answers %s" % [h.untouched(), h.alive, [h.answers(0), h.answers(1), h.answers(2)]])
		var seq := []
		for k in 7:
			tk.h2.lit_t = 0.0
			h.button_home()
			tk.h2._snap(tk, h)
			seq.append(h.shut_i)
		var twice := false
		for k in 6:
			twice = twice or seq[k] == seq[k + 1]
		_is(not twice and seq[0] != 0 and not seq.has(-1), "never the same twice running, his tap not the first: %s" % [seq])
		tk.damage(1.0)
		_is(h.shut_i < 0 and tk.h2.lit_t <= 0.0, "one blow on him while the key glows opens it")
		_calm()
		tk.h2._start(tk, tk.h2.acts, 5, h)
		await _secs(0.4)
		tk.damage(1.0)
		await _secs(1.0)
		_is(h.shut_i < 0, "a blow on him as he holds it up stops it")
		tk.h2._snap(tk, h)
		tk.damage(1e6)
		await _frame()
		_is(tk.dead and h.shut_i < 0, "off at his fall")
	print("TKMASK done: %d wrong" % _bad)


func _hands() -> void:
	fair = M._arg("hand") != "never"
	var fell := 0
	var fights := 0
	for cls in (M._arg("heroes").split(",") if M._arg("heroes") != "" else ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]):
		for k in (1 if M._arg("stats") == "1" else 2):
			seed(100 + k * 17 + 1000 * int(M._arg("seed")))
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
			if New.TURNKEY_ANEW:
				print("TKHANDS   the padlock begun and snapped shut: %s" % [tk.h2.tally.get("tk_padlock", [0, 0])])
			if not h.alive:
				h.life = h.max_life
				h.alive = true
	print("TKHANDS %s: fell in %d of %d" % [M._arg("hand"), fell, fights])
	print("TKTALLY %s %s" % [M._arg("hand"), JSON.stringify(_all_told)])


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
	# (`--music=1`: the same fight with its music alone: what else is heard silent)
	if M._arg("music") == "1":
		for b in ["Effects", "Voices"]:
			if AudioServer.get_bus_index(b) >= 0:
				AudioServer.set_bus_mute(AudioServer.get_bus_index(b), true)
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
	film = true
	if New.TURNKEY_ANEW:
		# (the game's ring of dots under every named foe, in the colour of its first word: shadows.gd)
		tk.set_meta("own_ring", true)
	M._monsters.used = {}
	# (for the film two of his four warders are sent off: all four at his elbow hide him; `--warders=4` keeps them)
	var keep := int(M._arg("warders")) if M._arg("warders") != "" else 2
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tk:
			keep -= 1
			if keep < 0:
				M._monsters.list.erase(m)
				m.queue_free()
	_snd_from = Engine.get_process_frames()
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
	var f := FileAccess.open(dir + "/sounds.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(_snd))
	f.close()
