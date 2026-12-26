## NO WAITING BETWEEN HIS TOWN AND A LEVEL (`--portalahead=0|1`; on with the run: portal_run.gd). Three things, each of use without the others:
##   THE LIGHT GOES ON TURNING (`trip`): the light he walks into fills the screen from its own middle, and turns there while the place he goes to is laid; it
##     draws back into the light he comes out of. Nothing of the game steps meanwhile (`_hold`), nothing is saved, no page opens; the music goes on.
##   A PLACE IS LAID IN PIECES (`cut`): main.gd _build and all it calls stop for a frame wherever they say `await Ahead.breath()` and have used up their share of
##     this one; what is only reckoning (a file read, a picture unpacked) goes to another thread, `await Ahead.aside(work)`. While `cut` is false both are
##     nothing at all: every other way into a place lays it in one go, as ever. The dice are thrown in the same order either way: the same number, the
##     same floor (check_portal_wait.gd `same`).
##   WHAT THE NEXT PLACE NEEDS IS FETCHED WHILE HE IS WHERE HE IS (`_plan`): the level the wheel will choose from two seconds after he stands in town, his town
##     from the moment a level's boss falls. Its files read, its pictures unpacked and its figures' lists made on another thread, one after another (`_store`: whoever
##     needs one asks `have`, and makes it itself if it is not there); its pictures, sounds and scripts asked for the same way (`_held`), by the list
##     assets/portal/ahead.json (tools/portal_ahead_list.py writes it: what the game itself took in on its way there). Another card dealt: let go. There: let go.
extends Node

const PortalRun := preload("res://scripts/portal_run.gd")
const Iso := preload("res://scripts/iso.gd")
static var AHEAD := false

# --- a place in pieces ---

## A place is being laid under the light, piece by piece.
static var cut := false
## (how long a piece may be, microseconds: the rest of the frame is the light's)
const PIECE := 6000
static var _since := 0
## (for the check: what took longer than a piece, [milliseconds, what was being done])
static var watch := false
static var _last := ""
static var told: Array = []
static var waits: Array = []


## Room for a frame, if this one's share is used up. `what`: what has just been done.
static func breath(what := "") -> void:
	if not cut:
		return
	_last = what
	var took := Time.get_ticks_usec() - _since
	if took < PIECE:
		return
	if watch:
		told.append([took / 1000.0, what])
	var t1 := Time.get_ticks_usec()
	await Engine.get_main_loop().process_frame
	_since = Time.get_ticks_usec()
	if watch and _since - t1 > 60000:
		told.append([(_since - t1) / 1000.0, "the frame after " + what])


## (the work aside just now; the game closed in the midst of it waits for its end)
static var _beside := -1


## `work` done on another thread, the light turning; what it gives. Only what touches nothing that is seen or heard.
static func aside(work: Callable) -> Variant:
	if not cut:
		return work.call()
	if watch and Time.get_ticks_usec() - _since > PIECE:
		told.append([(Time.get_ticks_usec() - _since) / 1000.0, "before %s, after %s" % [work.get_method(), _last]])
	var t0 := Time.get_ticks_usec()
	var out := [null]
	var id := WorkerThreadPool.add_task(func() -> void: out[0] = work.call(), true)
	_beside = id
	while not WorkerThreadPool.is_task_completed(id):
		var t1 := Time.get_ticks_usec()
		await Engine.get_main_loop().process_frame
		_since = Time.get_ticks_usec()
		if watch and _since - t1 > 60000:
			told.append([(_since - t1) / 1000.0, "a frame beside %s, after %s" % [work.get_method(), _last]])
	WorkerThreadPool.wait_for_task_completion(id)
	_beside = -1
	if watch:
		waits.append([str(work.get_method()), (Time.get_ticks_usec() - t0) / 1000.0])
	return out[0]


## Something laid all in one go although a place is being laid in pieces: whoever calls it does not wait.
static func whole(work: Callable) -> Variant:
	var was := cut
	cut = false
	var out = work.call()
	cut = was
	return out


static func a_frame() -> void:
	await Engine.get_main_loop().process_frame
	_since = Time.get_ticks_usec()


## What was made ahead under that name; else `work` done aside.
static func ready(key: String, work: Callable) -> Variant:
	if not cut:
		return have(key, work)
	_lock.lock()
	var there := _store.has(key)
	_lock.unlock()
	if watch:
		waits.append([key if there else "NOT " + key, 0.0])
	return have(key, work) if there else await aside(work)


## Till `done` says so, a frame at a time (a thing of the place that lays itself in pieces of its own: town.gd). In one go it is done already.
static func till(done: Callable) -> void:
	while cut and not done.call():
		await Engine.get_main_loop().process_frame
		_since = Time.get_ticks_usec()


## A place let go of: its figures a handful at a time; the long lists and pictures they held, aside.
static func let_go(place: Node) -> void:
	if not cut:
		place.free()
		return
	var held: Array = []
	for n in place.get_children():
		if n.get_script() == null:
			continue
		for p in n.get_property_list():
			if int(p["usage"]) & PROPERTY_USAGE_SCRIPT_VARIABLE and int(p["type"]) in [TYPE_NIL, TYPE_OBJECT, TYPE_ARRAY, TYPE_DICTIONARY]:
				var v = n.get(p["name"])
				if typeof(v) in [TYPE_ARRAY, TYPE_DICTIONARY] or typeof(v) == TYPE_OBJECT and is_instance_valid(v) and v is RefCounted:
					held.append(v)
	await breath("what it held")
	# (first out of the game, all of them, the last laid first, everyone still there for the others' last looks round; only then gone)
	var out: Array = []
	for i in range(place.get_child_count() - 1, -1, -1):
		var c := place.get_child(i)
		while c.get_child_count() > 40:
			var q := c.get_child(c.get_child_count() - 1)
			c.remove_child(q)
			out.append(q)
			await breath("figures taken out")
		place.remove_child(c)
		out.append(c)
		await breath("taken out")
	for n in out:
		if is_instance_valid(n):
			n.free()
		await breath("let go")
	out = []
	place.free()
	var box := [held]
	held = []
	await aside(func() -> void: box.clear())


# --- fetched ahead ---

const Ink := preload("res://scripts/ink.gd")
const LIST := "res://assets/portal/ahead.json"
## (seconds he has stood in town before anything is fetched)
const STANDS := 2.0
static var _store := {}
static var _lock := Mutex.new()
## (what this trip was bound for: {key, place, seed}; the work still to do, one after another; the task at it now)
var plan := {}
var _jobs: Array = []
var _task := -1
var _asked := ""
var _held: Array = []
var _stood := 0.0
var _look_in := 0.0
## (for the check)
var fetched := 0.0


## What was made ahead under that name, his to keep; else it is made now. From any thread.
static func have(key: String, make: Callable) -> Variant:
	_lock.lock()
	var there := _store.has(key)
	var v = _store.get(key)
	_store.erase(key)
	_lock.unlock()
	return v if there else make.call()


static func _put(key: String, v) -> void:
	_lock.lock()
	_store[key] = v
	_lock.unlock()


## Where the trip that comes next goes: the level the portal has dealt, from his town; his town, from a level that is won. {} none yet.
func _next() -> Dictionary:
	if main.hero == null or main.map == null or main._title != null or main._cards != null or not main.hero.alive or not PortalRun._his(main):
		return {}
	if main.is_home(main.place):
		if main.town == null:
			return {}
		var to: String = "final" if PortalRun.last_hall(main) else "floor%d" % (main.endless_floor if int(main.endless) > 0 else main.way_down())
		if not preload("res://scripts/packed.gd").has("res://assets/%s/layout.json" % to):
			return {}
		return {"key": "%s %s %d" % [to, str(PortalRun.of(main)["card"]), PortalRun.level(main) + maxi(0, int(main.endless))], "place": to}
	# (the last hall has a way up of its own: final_arena.gd)
	if (main.home_way != null and is_instance_valid(main.home_way) and main.home_way.won) or (main.in_final and is_instance_valid(main.arena) and main.arena.won):
		# (where he moves on: the last floor there is won, the Rim opens to him as he goes home, main.gd go_home)
		var home: String = "rim" if PortalRun.home_name() == "" and PortalRun.counts(main) and not main.has_floor(PortalRun.level(main) + 1) else main.home_place()
		return {"key": "%s from %s" % [home, main.place], "place": home}
	return {}


func _fetch(dt: float) -> void:
	_stood = _stood + dt if not going and main.map != null else 0.0
	_look_in -= dt
	if _look_in <= 0.0 and not going:
		_look_in = 0.25
		var n := _next()
		if not plan.is_empty() and str(n.get("key", "")) != str(plan["key"]):
			forget()
			_stood = 0.0
		if plan.is_empty() and not n.is_empty() and _task < 0 and _asked == "" and (_stood >= STANDS or not main.is_home(main.place)):
			_plan(n)
	if _task >= 0 or _asked != "" or not _jobs.is_empty():
		_work()


## One thing at a time: what is being made; what is being taken in.
func _work() -> void:
	if _task >= 0:
		if not WorkerThreadPool.is_task_completed(_task):
			return
		WorkerThreadPool.wait_for_task_completion(_task)
		_task = -1
	if _asked != "":
		if ResourceLoader.load_threaded_get_status(_asked) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			return
		var r = ResourceLoader.load_threaded_get(_asked)
		_asked = ""
		if not plan.is_empty():
			_held.append(r)
		# (a frame to itself for what it brings to the picture card)
		return
	if _jobs.is_empty():
		return
	var j = _jobs.pop_front()
	if j is Callable:
		_task = WorkerThreadPool.add_task(j)
	elif j != "" and ResourceLoader.exists(j) and ResourceLoader.load_threaded_request(j) == OK:
		_asked = j
	if _jobs.is_empty():
		fetched = _stood


func _plan(n: Dictionary) -> void:
	plan = n
	fetched = 0.0
	var where: String = n["place"]
	var laying: String = main._files_today(where)
	if where.begins_with("floor") and main.NewFloor.on:
		# (the visit's number thrown now: the floor he will come to is the one that is fetched)
		plan["seed"] = main.visit_next if main.visit_next >= 0 else randi() & 0x7fffffff
		laying = main.NewFloor.choose(where, laying, plan["seed"], PortalRun.laying(main))
	var dir: String = main.TOWN_DIR if where == "town" else "res://assets/" + laying
	_jobs = [_make_map.bind(dir)]
	var home: bool = main.is_home(where)
	_jobs.append(_make_place.bind(where, laying, dir))
	if home:
		_jobs.append(_make_town.bind(where))
	else:
		_jobs.append(_make_folk.bind(dir, main.MONSTER_DIR))
	for p in listed(where, laying, str(main.hero.cls)):
		_jobs.append(p)


## The pictures, sounds and scripts of a place, by the list; a hero's own there.
static var _list = null
static func listed(where: String, laying: String, cls: String) -> Array:
	if _list == null:
		_list = JSON.parse_string(FileAccess.get_file_as_string(LIST)) if FileAccess.file_exists(LIST) else {}
	var out: Array = []
	for k in [where, cls + (" level" if where.begins_with("floor") or where == "final" else " town")]:
		for p in _list.get(k, []):
			# (a laying's own may be packed, or be another's: packed.gd)
			var its := str(p).replace("{laying}", laying)
			out.append(preload("res://scripts/packed.gd").pic_path(its) if its != str(p) else Ink.path(its))
	return out


static func _make_map(dir: String) -> void:
	_put("map " + dir, preload("res://scripts/floor_map.gd").new(dir + "/layout.json"))


## A place painted anew: its files' heads, the pictures all of it is cut from, the ground he comes to.
static func _make_place(where: String, laying: String, dir: String) -> void:
	var Solid = load("res://scripts/solid_place.gd")
	var Whole = load("res://scripts/prison_whole.gd")
	var from := ""
	if where in ["town", "camp", "rim"]:
		from = "res://assets/%s_anew/" % where
	elif Whole.is_on(where):
		var S = Whole.PLACES.get(where)
		if S == null:
			S = load(Whole.Places.SCRIPTS[Whole.Places.number(where)])
		from = S.HERE
	# (the last hall is one hall, all of it in one file: last_hall.gd)
	if where == "final" and from != "":
		var all: Array = Solid._open(from + "shared.solid")
		for k in load("res://scripts/last_hall.gd").PICS:
			_put(Solid.name_of(from + "shared.solid", all[0][k]["at"]), Solid._numbers(from + "shared.solid", all[1], all[0][k]["at"]))
		_put("head " + from + "shared.solid", all)
		return
	if from == "" or not Solid.made(from, laying):
		return
	var sh: Array = Solid._open(from + "shared.solid")
	for k in ["net", "bed", "clouds", "far", "near"]:
		if sh[0].get(k) is Dictionary and sh[0][k].has("at"):
			_put(Solid.name_of(from + "shared.solid", sh[0][k]["at"]), Solid._numbers(from + "shared.solid", sh[1], sh[0][k]["at"]))
	_put("head " + from + "shared.solid", sh)
	var path := from + laying + ".solid"
	var own: Array = Solid._open(path)
	for k in ["sheet", "floor"]:
		_put(Solid.name_of(path, own[0][k]["at"]), Solid._numbers(path, own[1], own[0][k]["at"]))
	# (and all he will see of its ground from where he comes in; a town's from its light)
	_lock.lock()
	var map = _store.get("map " + dir)
	_lock.unlock()
	if map != null and where.begins_with("floor"):
		var see := Rect2(Iso.to_screen(map.start.x, map.start.y) - Vector2(700, 380), Vector2(1400, 760)).grow(300.0)
		for b in own[0]["blocks"]:
			if Rect2(Vector2(b[0], b[1]), Vector2(Solid.BLOCK, Solid.BLOCK)).intersects(see):
				_put(Solid.name_of(path, [b[2], b[3]]), Solid._numbers(path, own[1], [b[2], b[3]]))
	_put("head " + path, own)


static func _make_town(where: String) -> void:
	var name: String = {"town": "hall", "camp": "camp", "rim": "rim"}[where]
	var P = load("res://scripts/portal.gd")
	if P.PORTAL and P.made(name):
		_put("portal " + name, P.unpack(name))
	_put("grounds res://assets/%s_anew/" % where, load("res://scripts/grounds.gd").read("res://assets/%s_anew/" % where))
	var F = load("res://scripts/town_folk.gd")
	if F.made("res://assets/%s_anew/" % where):
		_put("folk res://assets/%s_anew/" % where, F.new("res://assets/%s_anew/" % where))


## Who is on that floor, and the long lists of the figures they are drawn with.
static func _make_folk(dir: String, figures_dir: String) -> void:
	var mdata: Dictionary = JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/monsters.json"))
	_put("who " + dir, mdata.duplicate(true))
	load("res://scripts/monsters.gd").draw_up(mdata, dir + "/monsters.json", figures_dir)


## Everything fetched is let go of: another card is dealt, or he is there.
func forget() -> void:
	plan = {}
	_jobs = []
	_held = []
	_lock.lock()
	_store = {}
	_lock.unlock()


## He goes in: what is being made is waited for, the light turning; what has not been begun is made as it is needed. The visit's number is the one it was
## fetched for.
func _ready_for() -> void:
	_jobs = []
	while _task >= 0 or _asked != "":
		_work()
		await get_tree().process_frame
	if int(plan.get("seed", -1)) >= 0 and main.visit_next < 0:
		main.visit_next = plan["seed"]


# --- the light ---

const LIGHT := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D inks : filter_nearest;
uniform vec2 size = vec2(1266.0, 585.0);
uniform float each = 2.0;
uniform vec2 mid = vec2(633.0, 292.0);
uniform float reach = 0.0;
uniform float hot = 1.0;
uniform float t = 0.0;
float h1(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }
// (what lies round it, `w` pieces to a round: the last meets the first)
float rag(vec2 p, float w) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = mod(i.x, w), b = mod(i.x + 1.0, w);
	return mix(mix(h1(vec2(a, i.y)), h1(vec2(b, i.y)), f.x), mix(h1(vec2(a, i.y + 1.0)), h1(vec2(b, i.y + 1.0)), f.x), f.y);
}
void fragment() {
	vec2 q = floor(UV * size / each) - floor(mid / each) + 0.5;
	float r = length(q), l = log(r + 14.0), a = atan(q.y, q.x) / 6.2831853 + 0.5;
	// (its edge torn, as the wheel's own light is)
	float e = reach - r - reach * 0.16 * (rag(vec2(a * 17.0 + t * 0.4, floor(t * 12.0)), 17.0) - 0.2) - 10.0 * h1(vec2(floor(a * 60.0), floor(t * 14.0)));
	if (e < 0.0) discard;
	// (rags of light that wind in to its middle and go round it, the long ones slow, the short ones quick)
	float slow = rag(vec2(a * 5.0 + l * 1.7 - t * 0.55, l * 1.5 + t * 1.1), 5.0);
	float quick = rag(vec2(a * 9.0 + l * 3.1 - t * 1.25, l * 4.0 + t * 2.6), 9.0);
	float k = slow * 0.62 + quick * 0.38 + 0.34 * smoothstep(90.0, 8.0, r) + hot;
	int n = k > 0.66 ? 8 : k > 0.42 ? 7 : k > 0.27 ? 6 : 5;
	if (e < 5.0) n = 8;
	else if (e < 12.0) n = 7;
	COLOR = vec4(texelFetch(inks, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## (seconds: it fills the screen; its first white thins; it draws back)
const FILLS := 0.2
const THINS := 0.45
const BACK := 0.45

var main = null
## A trip is on: from the light's first step over the screen till it has drawn back.
var going := false
## (and nothing of the game steps: `_hold`)
var holding := false
var _layer: CanvasLayer
var _rect: ColorRect
var _mat: ShaderMaterial
var _lit := -1.0
var _kept: Array = []
var _hid: Array = []


static func on(main_) -> bool:
	return AHEAD and PortalRun.on() and main_.get("ahead") != null


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_layer = CanvasLayer.new()
	# (over the screen's own things and the curtain)
	_layer.layer = 60
	_layer.visible = false
	add_child(_layer)
	_rect = ColorRect.new()
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = LIGHT
	_rect.material = _mat
	_layer.add_child(_rect)


func _exit_tree() -> void:
	for id in [_beside, _task]:
		if id >= 0:
			WorkerThreadPool.wait_for_task_completion(id)
	_beside = -1
	_task = -1
	cut = false


func _process(dt: float) -> void:
	_fetch(dt)
	if _lit < 0.0:
		return
	_lit += dt
	var s := _lit
	_mat.set_shader_parameter("t", s)
	_mat.set_shader_parameter("hot", clampf(1.0 - (s - FILLS) / THINS, 0.0, 1.0))


func _far(mid: Vector2) -> float:
	var far := 0.0
	var each := _each()
	for c in [Vector2.ZERO, Vector2(1, 0), Vector2(0, 1), Vector2.ONE]:
		far = maxf(far, mid.distance_to(c * _rect.size))
	return far / each * 1.25 + 14.0


func _each() -> float:
	return maxf(1.0, absf(main.get_viewport().get_canvas_transform().x.x))


## A point of the place, in its own dots, on the glass.
func _glass(at: Vector2) -> Vector2:
	return main.get_viewport().get_canvas_transform() * at


func _frame(what: String) -> void:
	var t0 := Time.get_ticks_usec()
	await get_tree().process_frame
	if watch:
		told.append([(Time.get_ticks_usec() - t0) / 1000.0, what])


var _mid := Vector2.ZERO
## (`from`, `k`: so far from there to here)
func _set_mid(at: Vector2, from := Vector2.ZERO, k := 1.0) -> float:
	var mid := _glass(at) if at.is_finite() else _rect.size / 2.0
	mid = from.lerp(mid, k)
	_mid = mid
	_mat.set_shader_parameter("size", _rect.size)
	_mat.set_shader_parameter("each", _each())
	_mat.set_shader_parameter("mid", mid)
	return _far(mid)


## From the light at `from` (the place's own dots) to the place `lay` lays, out of the light at `out` there (asked once he is there).
func trip(from: Vector2, lay: Callable, out: Callable) -> void:
	going = true
	if not _mat.get_shader_parameter("inks") is Texture2D:
		preload("res://scripts/home_light.gd")._made()
		_mat.set_shader_parameter("inks", preload("res://scripts/home_light.gd")._tex["inks"])
	_layer.visible = true
	_lit = 0.0
	var far := _set_mid(from)
	await _run(FILLS, func(k: float) -> void: _mat.set_shader_parameter("reach", far * k * k))
	_hold(true)
	# (a frame to be seen whole before any work is begun)
	await get_tree().process_frame
	await _ready_for()
	_since = Time.get_ticks_usec()
	cut = true
	await lay.call()
	await breath("the last of it")
	# (a boss who is seen waiting at his work from the first step on: what his scene has to look for there, boss_cines/)
	if main._monsters != null and is_instance_valid(main._monsters) and not main.is_home(main.place):
		for m in main._monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead:
				var BossCine = await aside(func(): return load("res://scripts/boss_cine.gd"))
				var sc = await aside(BossCine.file_of.bind(BossCine.kind_of(m))) if BossCine.BOSS_INTROS else null
				if sc != null and sc.has_method("reckon_ahead"):
					await aside(sc.reckon_ahead.bind(m))
	cut = false
	# (seen for the first time under the light: what the picture card has never drawn is made ready there)
	if is_instance_valid(main._place):
		main._place.visible = true
	await _frame("first seen")
	# (it begins to go again one part after another, each a frame to itself, for the first step is everyone's longest: the screen's own things, the place,
	# he himself, the monsters)
	var last: Array = [main._place.get_children().filter(func(c): return c != main.hero.get_parent() and c != main._monsters), [main.hero.get_parent()], [main._monsters]]
	var was_so: Array = []
	for L in last:
		for c in L:
			if c != null and is_instance_valid(c):
				was_so.append([c, c.process_mode])
				c.process_mode = Node.PROCESS_MODE_DISABLED
	_hold(false)
	await _frame("the screen's first step")
	for L in last:
		for w in was_so:
			if is_instance_valid(w[0]) and w[0] in L:
				w[0].process_mode = w[1]
		await _frame("a first step")
	# (its middle goes over to the light he comes out of while there is still nothing else to be seen)
	var was_mid := _mid
	far = _set_mid(out.call())
	_mat.set_shader_parameter("reach", far)
	await _run(BACK, func(k: float) -> void:
		_set_mid(out.call(), was_mid, smoothstep(0.0, 0.45, k))
		_mat.set_shader_parameter("reach", far * (1.0 - k) * (1.0 - k)))
	_layer.visible = false
	_lit = -1.0
	forget()
	_stood = 0.0
	going = false


## `secs` of the game's clock, a frame of it never longer than a twentieth: what was late is not leapt over.
func _run(secs: float, tell: Callable) -> void:
	var s := 0.0
	while s < secs:
		tell.call(s / secs)
		await get_tree().process_frame
		s += clampf(get_process_delta_time(), 0.001, 0.05)
	tell.call(1.0)


## Nothing of the game steps while a place is laid: held as by a page over it, and what goes on under a page held too, its own things away. The music and
## what is heard go on; the thumbs are followed, but move nothing (touch.gd).
func _hold(on_: bool) -> void:
	holding = on_
	if on_:
		get_tree().paused = true
		_kept = []
		_hid = []
		_hold_in(main)
		if main._touch != null:
			main._touch.set_process(false)
		main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
		return
	for k in _kept:
		if is_instance_valid(k[0]):
			k[0].process_mode = k[1]
	for l in _hid:
		if is_instance_valid(l):
			l.visible = true
	_kept = []
	_hid = []
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	if main._touch != null:
		main._touch.set_process(true)
		# (what was tapped into the light is no blow there)
		for k in ["_tap", "_poke", "_flick", "_swipehold"]:
			main._touch.set(k, null)
	get_tree().paused = false


func _hold_in(n: Node) -> void:
	for c in n.get_children():
		if c == self or c == main._place or c == main.music or c == main.sfx or c == main._touch:
			continue
		if c.process_mode in [Node.PROCESS_MODE_ALWAYS, Node.PROCESS_MODE_WHEN_PAUSED]:
			_kept.append([c, c.process_mode])
			c.process_mode = Node.PROCESS_MODE_DISABLED
		if c is CanvasLayer and c.visible:
			_hid.append(c)
			c.visible = false
		_hold_in(c)
