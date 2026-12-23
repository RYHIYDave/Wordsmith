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
	["key_a", 0, [0.4, 0.7, 0.75, 0.784, 0.9, 1.1], Vector2(1.3, 0.1)], ["key_b", 0, [0.7, 0.75, 0.784, 0.9], Vector2(0.2, 1.3)], ["key_c", 4, [0.8, 0.9, 1.14, 1.3], Vector2(1.3, 0.1)],
	["haul_a", 1, [0.5, 0.8, 1.04, 1.12, 1.24, 1.4, 1.55, 1.7, 1.9, 2.3, 2.46, 2.8, 3.1, 3.3], Vector2(4.1, 0.3)], ["haul_b", 1, [0.8, 1.14, 1.55, 1.75, 2.46], Vector2(-0.6, 3.4)],
	["lock_a", 2, [0.3, 0.7, 0.9, 0.95, 1.2, 1.36, 1.45, 1.7, 1.95, 2.2], Vector2(2.6, -0.4)], ["lock_b", 2, [0.7, 0.95, 1.4, 1.7, 2.2], Vector2(-0.3, 1.2)],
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
	tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
	tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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


func _look() -> void:
	_alone()
	tk.wake_up()
	for k in 4:
		var rel: Vector2 = [Vector2(1.5, -0.7), Vector2(-0.7, 1.5), Vector2(1.7, 0.5), Vector2(-1.6, 0.2)][k]
		_calm()
		_put(rel)
		for i in 40:
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
		tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
			tk.h2.cds = [99.0, 99.0, 99.0, 99.0, 99.0]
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
			if at < 1.26 and not _takes(1) and 1.05 - at < soon and d.dot(tk.face) > 0.0 and absf(d.cross(tk.face)) < 0.75:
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
