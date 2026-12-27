## THE HEROES DRAWN LARGE, FILMED AND PICTURED (check_heroes_first.gd --film=1; tools/heroes_first_film.sh): the same hand, the same crowd at the same places of level 4,
## the same camera: first the Warrior as he is, then the new one, who stands two seconds at the end. Nothing is on the glass (--barefilm=1).
##   KEEP <from> <to> <what>   the pictures of the film that are kept
##   `--stills=1`              in place of it the pictures for the two side by side: <dir>/now_stand.png, new_stand.png, .._run.png, .._peak.png, one dot to a dot
extends RefCounted

const First := preload("res://scripts/heroes_first.gd")
const Iso := preload("res://scripts/iso.gd")
const SPOT := Vector2(80.9, 131.6)
## Where he comes from, and who waits: [kind, where from the spot, life].
## (he runs across the picture into the first of them; the great one and the rest come up behind him from the other side)
const FROM := Vector2(-1.9, 1.9)
## Three whole chains of three: four small ones, two more, and the great one, who takes three blows: the last of the chain fells him.
const CROWD := [["skeleton", Vector2(0.4, -0.6)], ["skeleton", Vector2(0.8, -1.9)], ["skeleton", Vector2(2.0, -1.2)], ["skeleton", Vector2(2.2, -2.8)],
	["skeleton", Vector2(-4.6, 6.2)], ["skeleton", Vector2(-6.2, 4.6)], ["golem", Vector2(-6.0, 6.2)]]
const LIFE := {"skeleton": 10.0, "golem": 40.0}
var M
var h
var dir := ""
var _n := 0


func run(main, hero, dir_: String) -> void:
	M = main
	h = hero
	dir = dir_
	M.trial = 1
	if M.get("_hud") != null and M._hud != null:
		M._hud._lesson_told = true
		M._hud.lesson_t = -1.0
	await M._wait(5.0)
	_clear()
	if M.sight != null:
		M.sight.see_all()
	# (everybody's sheets taken in once, before a picture is kept)
	for on in [false, true]:
		_wear(on)
		_lay()
		h.world = SPOT + FROM
		h._place()
		await M._wait(1.2)
		_clear()
	if M._arg("stills") == "1":
		await _stills()
		return
	for on in [false, true]:
		_clear()
		_wear(on)
		seed(23)
		h.world = SPOT + FROM
		h._place()
		h._turn(Vector2(1, -1).normalized())
		h._combo_next = false
		h._last_swing = -10.0
		# (till his scarf hangs as he stands)
		await M._wait(2.4)
		_lay()
		await M._wait(0.12)
		var a := Engine.get_process_frames()
		await _hand(8.3)
		_stop()
		# (the last blow plays out)
		for k in 45 if on else 14:
			if h._act == "" and not h._landing:
				break
			await M.get_tree().process_frame
		if on:
			h._turn(Vector2(1, 0))
			await M._wait(2.1)
		print("KEEP %d %d %s" % [a, Engine.get_process_frames(), "NEW" if on else "NOW"])
		_stop()
	print("FILM done")


func _wear(on: bool) -> void:
	First.ON = on
	h._lay_arts({})
	if h.first != null:
		h.first.shown({"part": {}}, 0)
	h._act = ""
	h._landing = false
	h._set_list(0)
	h._show()


func _clear() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()


func _lay() -> void:
	for q in CROWD:
		var m = _one(q[0], SPOT + q[1], LIFE[q[0]])
		# (those behind him take their time: he has the first four to himself)
		if m != null and (q[1] as Vector2).x < -3.0:
			m.set_meta("late", true)
			m.speed *= 0.62


func _one(kind: String, at: Vector2, life: float):
	_n += 1
	var m = M._monsters.call_up(kind, at, 900 + _n, (h.world - at).normalized())
	if m == null:
		print("FILM none of ", kind)
		return null
	m.seen = true
	m.max_life = life
	m.life = life
	# (they come at him and fall; none of them lays a hand on him, whose red would hide what is to be looked at)
	m._cd = 1e9
	return m


## (the thumb: to whoever is nearest, and strikes as soon as the blade would reach him: the same for both of them)
func _hand(secs: float) -> void:
	var t := 0.0
	# (no blow is begun that would not be over in time)
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		var near = null
		var best := INF
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o.state != "rise":
				var d: float = o.world.distance_to(h.world) - (1.2 if str(o.kind) == "skeleton" else 0.0) + (20.0 if o.has_meta("late") else 0.0)
				if d < best:
					best = d
					near = o
		if near == null:
			_walk(Vector2.ZERO)
			return
		var to: Vector2 = near.world - h.world
		if to.length() > First.near(h, h.STRIKE["reach"]) * 0.9 + float(near.r):
			if h._act == "":
				_walk(Iso.to_screen(to.x, to.y).normalized())
		else:
			_walk(Vector2.ZERO)
			h._turn(to.normalized())
			h.auto_attack = true


func _stop() -> void:
	h.auto_attack = false
	_walk(Vector2.ZERO)


func _walk(way: Vector2) -> void:
	h.auto_dir = way
	var T = M.get("_touch")
	if T != null and is_instance_valid(T):
		T.stick = {"active": way != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": way.x, "dy": way.y, "t0": 0, "moved": 40.0}


func _snap(name_: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])


## The same three moments of each, at the same places: he stands; he runs; the last of his three blows goes through a crowd.
func _stills() -> void:
	load("res://scripts/monster.gd").RED_BARS = false
	for on in [false, true]:
		var who := "new" if on else "now"
		_clear()
		_wear(on)
		seed(23)
		h.world = SPOT
		h._place()
		h._turn(Vector2(1, 0))
		await M._wait(2.0)
		for k in 14:
			await _snap("%s_stand%02d" % [who, k])
			for q in 9:
				await M.get_tree().process_frame
		# --- in full run, the same way
		h.world = SPOT - Vector2(4.0, 0.0)
		h._place()
		for k in 40:
			_walk(Iso.to_screen(1.0, 0.0).normalized())
			await M.get_tree().process_frame
			if k >= 20 and k < 35:
				await _snap("%s_run%02d" % [who, k - 20])
		_stop()
		await M._wait(0.6)
		# --- the last blow at its peak
		for way in {"front": Vector2(1, 0), "frontL": Vector2(0, 1)}:
			var ahead: Vector2 = {"front": Vector2(1, 0), "frontL": Vector2(0, 1)}[way]
			var left_: Vector2 = Vector2(ahead.y, -ahead.x)
			_clear()
			h.world = SPOT
			h._place()
			h._turn(ahead)
			h._combo_next = false
			h._last_swing = -10.0
			h._act = ""
			await M._wait(1.0)
			# (three steps on he stands a tile nearer: the first of them is then in reach of either blade)
			for q in [[1.65, -0.75], [3.1, 0.7], [2.6, -1.9], [-0.2, 3.1], [1.0, -2.6], [3.6, -0.5]]:
				var m = _one("skeleton", SPOT + ahead * (q[0] + 1.0) + left_ * q[1], 400.0)
				m.speed = 0.0
				m._cd = 1e9
			var g = _one("golem", SPOT + ahead * 5.7 + left_ * 0.2, 4000.0)
			g.speed = 0.0
			g._cd = 1e9
			var shot := 0
			var was := -1
			for k in 120:
				h.life = h.max_life
				h.auto_attack = k < 70
				h._turn(ahead)
				await M.get_tree().process_frame
				if h._act == "strike" and h._list == 20:
					var i: int = h._strike_frame()
					if i >= 8 and i <= 14:
						await _snap("%s_peak_%s_%02d_%d" % [who, way, i, shot])
						shot += 1
					was = i
				elif was > 0:
					break
	print("FILM stills done")
