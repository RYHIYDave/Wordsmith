## THE CENSOR IN THE LIGHT: the great moments of his fight, each at one time, bare (`--only=censorlight --newfights=censor --placesanew=15 --warrioranew=1 --shots=<ABSOLUTE dir>
## --phone=1266x585 --touch=1`; `--censorlight=0`: as he was before). `--part=a,b`: some of them; `--turn=1`: his four sides too.
##   For the numbers of tools/censor_light_numbers.py each moment is taken once more with him, and once with the hero, not there (<name>_x.png, <name>_h.png), the clock standing.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const Anew := preload("res://scripts/censor_anew.gd")
var M
var h
var boss
var dir := ""
var _hold := true
## (where each stands, held there; INF: he goes by himself)
var _his := Vector2.INF
var _hers := Vector2.INF


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	seed(7)
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 15))
	for i in 3:
		M.hero.loadout.front[i] = []
		M.hero.loadout.behind[i] = []
	M.loot.derive()
	M.go_to("floor15", "down")
	await M._wait(1.0)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	boss.words = []
	boss.title = "The Censor"
	M.loot.taught = true
	M.loot.meld_taught = true
	h.walked = 9999.0
	h.unhurt = true
	M.get_tree().process_frame.connect(_bare)
	boss.waits = false
	boss.wake_up()
	boss.world = Vector2(33, 32)
	h.world = Vector2(35.5, 33.5)
	h._place()
	_hush()
	await M._wait(2.2)
	var L = boss.h2.light
	var parts: Array = str(M._arg("part")).split(",") if M._arg("part") != "" else ["stroke", "shafts", "dark", "back", "self", "blow", "eyes", "paint", "drawn", "flood", "lies", "end"]
	for q in parts:
		_posed = []
		match q:
			"stroke":
				# (act one, as it is and stays: the day on the floor)
				_put(Vector2(31.5, 33.2), Vector2(34.2, 33.6))
				await _act(0, [0.86], "stroke")
			"shafts":
				boss.h2.phase = 2
				_put(Vector2.INF, Vector2(24.6, 31.2))
				_begin(4)
				await _until(func(): return boss.h2.act != null and int(boss.h2.act["ph"]) == 1 and int(boss.h2.act["n"]) == 1 and float(boss.h2.act["s"]) > 0.82, 12.0)
				await _take("shafts")
				await _until(func(): return boss.h2.act == null or int(boss.h2.act["n"]) == 2 and float(boss.h2.act["s"]) > 0.6, 4.0)
				await _snap("shafts2")
				boss.h2.act = null
				boss.state = "chase"
				boss.h2._there(boss)
			"dark", "back":
				_night()
				# (gliding: seen from before, and from behind)
				var f := Vector2(0.9, 0.35) if q == "dark" else Vector2(-0.8, -0.45)
				_put(Vector2(32.6, 31.4), Vector2(34.9, 33.2) if q == "dark" else Vector2(34.6, 31.0))
				await _lay(1)
				await _glide(f, 1.1)
				await _take(q)
			"sides":
				_night()
				_put(Vector2(32.6, 31.4), Vector2(35.4, 33.4))
				for i in 8:
					await _glide(Vector2.from_angle(i * PI / 4.0), 0.5)
					await _snap("side%d" % i)
			"self":
				_night()
				_put(Vector2(32.6, 31.6), Vector2(35.4, 32.8))
				await _act(5, [0.74], "self")
			"blow":
				_night()
				_put(Vector2(32.0, 31.0), Vector2(35.0, 33.2))
				await _lay(2)
				await _act(0, [0.76, 0.9, 1.0], "blow")
			"eyes":
				_faces()
				# (a face looks at him, he covers his mask)
				L.wake(6, Vector2(31.5, 33.4))
				_put(Vector2(30.6, 33.4), Vector2(33.0, 34.9))
				await _lay(1)
				await M._wait(0.8)
				await _act(6, [0.55, 1.5], "eyes")
			"paint":
				_faces()
				L.wake(5, Vector2(34, 34))
				_put(Light.GROUPS[5][0] + Vector2(-1.35, 0.75), Light.GROUPS[5][0] + Vector2(-3.5, 1.7))
				await M._wait(0.9)
				await _clip("paint", Vector2(1.0, -0.5), 0.5)
				await _take("paint")
			"drawn":
				_faces()
				_put(Vector2(32.4, 31.2), Vector2(36.4, 34.2))
				await _lay(3)
				await _act(8, [1.05, 1.6], "drawn")
			"flood":
				_faces()
				L.wake(3, Vector2(30, 33))
				_put(Vector2(31.6, 30.6), Vector2(36.6, 34.6))
				await _act(8, [2.36, 2.62, 2.9], "flood")
			"lies":
				_faces()
				L.wake(1, Vector2(33.2, 34.0))
				_put(Vector2(31.0, 30.4), Vector2(34.4, 32.6))
				await _act(8, [2.3], "", false)
				await M._wait(2.2)
				await _take("lies")
			"end":
				_faces()
				_put(Vector2(31.6, 30.8), Vector2(35.8, 31.8))
				await M._wait(1.4)
				boss.life = 1.0
				_hold = false
				boss.hurt(1e9)
				var t := 0.0
				for T in [0.5, 1.2, 2.0, 2.8, 3.4, 4.0, 4.6, 5.4, 6.4]:
					while t < T:
						await M.get_tree().process_frame
						t += M.get_process_delta_time()
						_drops()
					if T in [1.2, 3.4]:
						await _take("end%d" % roundi(T * 10))
					else:
						await _snap("end%d" % roundi(T * 10))
	print("CENSORLIGHT done")


# --- the hall, as each act has it ---

func _night() -> void:
	var L = boss.h2.light
	boss.h2.phase = 2
	L.shafts = [0.0, 0.0, 0.0, 1.0, 0.0]
	L.night = true
	L.dark = 1.0
	L.beams = []
	_clear()


func _faces() -> void:
	_night()
	boss.h2.phase = 3


func _clear() -> void:
	boss.h2.act = null
	boss.state = "chase"
	boss.h2._there(boss)
	boss.h2.light.flood = {}
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) in ["cens:stroke", "cens:flood", "cens:drawn", "cens:shaft", "cens:bar", "cens:burst"]:
			p["dur"] = -9.0


func _put(his: Vector2, hers: Vector2) -> void:
	_his = his
	_hers = hers
	if his != Vector2.INF:
		boss.world = his
		boss.face = (hers - his).normalized()
	h.world = hers
	h._place()
	if his != Vector2.INF:
		h._turn((his - hers).normalized())
	boss.h2.hem = []


## Strokes of his that lie there already, wet.
func _lay(n: int) -> void:
	var by := [[Vector2(28.4, 33.6), Vector2(0.98, 0.2)], [Vector2(35.6, 28.6), Vector2(-0.35, 0.94)], [Vector2(36.6, 31.2), Vector2(0.75, 0.66)]]
	boss.h2.act = null
	for i in n:
		boss.h2.bar(boss, by[i][0], (by[i][1] as Vector2).normalized(), 5.0, 0.01, 0.0)
	await M._wait(0.7)


# --- him ---

func _hush() -> void:
	boss._cd = 99.0
	if boss.h2 != null:
		boss.h2.rest = 99.0
		boss.h2._blind_cd = 99.0
		boss.h2._paint_cd = 99.0


func _begin(i: int) -> void:
	if boss.h2.act != null:
		_clear()
	boss.h2.start_act(boss, boss.h2.acts(), i, h)


func _until(f: Callable, most: float) -> void:
	var t := 0.0
	while t < most and not f.call():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## A move of his begun, and taken at the seconds `at`: the first with its numbers.
func _act(i: int, at: Array, name: String, take := true) -> void:
	# (his pictures of it fetched first, as the fight itself has them ready: censor_anew.gd hold)
	var t0 := 0.0
	while t0 < 0.7:
		var to: Vector2 = h.world - boss.world
		for f in [boss.face, to, to.rotated(0.8), to.rotated(-0.8), Vector2(1, 1)]:
			boss.art.want(str(boss.h2.acts()[i]["clip"]), boss.art.side_of(f.x, f.y)[0])
			if i == 5:
				boss.art.want("attack", boss.art.side_of(f.x, f.y)[0])
		await M.get_tree().process_frame
		t0 += M.get_process_delta_time()
	_begin(i)
	var n := 0
	for T in at:
		await _until(func(): return boss.h2.act == null or float(boss.h2.act["s"] if i == 5 else boss.h2.act["t"]) >= T, 6.0)
		if take:
			if n == 0:
				await _take(name)
			else:
				await _snap("%s%d" % [name, n + 1])
		n += 1


## He glides on the spot, looking along `f`.
func _glide(f: Vector2, secs: float) -> void:
	await _clip("walk", f, secs)


func _clip(list: String, f: Vector2, secs: float) -> void:
	_posed = [list, f.normalized(), 0.0]
	if not RenderingServer.frame_pre_draw.is_connected(_pose):
		RenderingServer.frame_pre_draw.connect(_pose)
	while _posed[2] < secs:
		await M.get_tree().process_frame
		_posed[2] += M.get_process_delta_time()


## (told what to show: [list, face, seconds]; empty: as his fight has it)
var _posed: Array = []
func _pose() -> void:
	if _posed.is_empty() or not is_instance_valid(boss) or boss.dead:
		return
	boss.face = _posed[1]
	boss._set_list(_posed[0])
	boss._anim_t = _posed[2]
	boss._show()


# --- the picture alone ---

var _still := false
func _bare() -> void:
	if _still:
		return
	if not is_instance_valid(boss):
		return
	for q in [M._hud, M.get("_mini"), M._speech]:
		if q != null and is_instance_valid(q) and q.visible:
			q.visible = false
	h.bar_off = true
	h._invuln = 9.0
	h.chill_t = 0.0
	h._flash = 0.0
	boss.carries = []
	boss.words = []
	var fx_ = M.get("fx")
	if fx_ != null and is_instance_valid(fx_):
		fx_.floaters.clear()
	var T = M._touch
	if T != null and is_instance_valid(T):
		for q in [T] + T.get_children():
			if q is CanvasItem:
				q.modulate.a = 0.0
	if not is_instance_valid(boss):
		return
	boss._said_t = 0.0
	boss._bar = 0.0
	if _hold and not boss.dead:
		_hush()
		if _his != Vector2.INF and (boss.h2 == null or boss.h2.act == null or int(boss.h2.act["i"]) in [0, 5, 6, 8]):
			boss.world = _his
		if _hers != Vector2.INF:
			h.world = _hers
			h._place()


func _drops() -> void:
	for d in M.loot._drops:
		if d.get("node") != null and is_instance_valid(d["node"]):
			d["node"].visible = false


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## The moment; and twice more with the clock standing: without him, without the hero.
func _take(name: String) -> void:
	var tree: SceneTree = M.get_tree()
	var were := Engine.time_scale
	var posed := _posed
	# (nothing moves between the three: neither he, nor the place that throws his shadow and mirrors him)
	_posed = []
	_still = true
	var place = M.get("prison_anew")
	Engine.time_scale = 0.0
	tree.paused = true
	if place != null:
		place.set_process(false)
	for n in 2:
		await RenderingServer.frame_post_draw
	await _snap(name)
	for q in [[boss._sprite, "x"], [h._sprite, "h"]]:
		q[0].visible = false
		for n in 2:
			await RenderingServer.frame_post_draw
		await _snap("%s_%s" % [name, q[1]])
		q[0].visible = true
	if place != null:
		place.set_process(true)
	tree.paused = false
	Engine.time_scale = were
	_posed = posed
	_still = false
