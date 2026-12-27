## NOTHING OLD IS FETCHED, ITS COUNTER: which files of pictures and sounds a place takes in, and which of them are ever drawn or heard while the playing hand
## (check_run_time.gd) goes from his town by the wheel into a level, through it, fights its boss to his end and goes home. Reads only.
##   tools/nothing_old/run.sh <level:card:class> <out dir> [flags]     (it lays tools/nothing_old/gl_seen.c before the engine: that is what sees what is drawn)
##   --only=nothingold --portalrun=1 --spec=3:furnace:warrior --shots=<dir>; the card "town": the town alone, walked round; WS_AUTORUN_CAP the most seconds on the way.
##   `--till=in`: no further than his first step there (marks way_in_secs).
##   `--lists=1`: no walk: what is held LISTS_AT seconds after he stands there, and after his boss woke, and no more (the same visit's number each time): to hold one state of the game against another.
## Writes <dir>/<level>_<card>_<class>.json: {"phases": {name: {file: {"mb", "from", "till", "held", "drawn"}}}, "marks": {...}}: seconds of the game's clock; `held` how long, `drawn` when first, -1 never.
extends "res://scripts/check_run_time.gd"

const PR := preload("res://scripts/portal_run.gd")
const N := 1 << 18
const EVERY := 30
## (only every so many of the game's frames is drawn: a walk goes faster, and a picture is shown for longer than that)
const DRAWN := 2
const LISTS_AT := 12.0
var files: PackedStringArray = []
var seen_path := OS.get_environment("GL_SEEN")
var phase := ""
var phases := {}
var marks := {}
## (what is in hand: file -> its number on the picture card, 0 a sound or none)
var _in := {}
var _n := 0
var _mb := {}
var _boss_was := false
var most := 0.0
## (what looking costs, microseconds of the wall's)
var cost := 0


func _list(at: String) -> void:
	for f in DirAccess.get_files_at(at):
		if f.ends_with(".import") and f.get_basename().get_extension() in ["png", "webp", "mp3", "ogg", "wav"]:
			files.append(at.path_join(f.get_basename()))
	for d in DirAccess.get_directories_at(at):
		_list(at.path_join(d))


static func _is_sound(p: String) -> bool:
	return p.get_extension() in ["mp3", "ogg", "wav"]


func _bytes(t: Texture2D) -> float:
	var f := -1
	if t is CompressedTexture2D or t is ImageTexture:
		f = RenderingServer.texture_get_format(t.get_rid())
	var k: float = {Image.FORMAT_L8: 1, Image.FORMAT_R8: 1, Image.FORMAT_LA8: 2, Image.FORMAT_RG8: 2, Image.FORMAT_RGB8: 3}.get(f, 4)
	return t.get_width() * t.get_height() * k / 1048576.0


func _to(name: String) -> void:
	_look(true)
	phase = name
	phases[name] = {}
	most = 0.0
	if seen_path != "":
		var f := FileAccess.open(seen_path, FileAccess.READ_WRITE)
		var z := PackedByteArray()
		z.resize(N)
		f.store_buffer(z)
		f.close()
	_look(true)


func _of(p: String) -> Dictionary:
	var P: Dictionary = phases[phase]
	if not P.has(p):
		P[p] = {"mb": snappedf(float(_mb.get(p, 0.0)), 0.01), "from": snappedf(_now(), 0.1), "till": 0.0, "held": 0.0, "drawn": -1.0}
	return P[p]


## Once a frame, before the next is stepped.
func _look(all := false) -> void:
	if phase == "":
		return
	var t0 := Time.get_ticks_usec()
	_n += 1
	RenderingServer.render_loop_enabled = _n % (30 if M._arg("pics") == "1" else DRAWN) == 0
	var now := _now()
	if all or _n % EVERY == 0:
		for p in files:
			if ResourceLoader.has_cached(p):
				if not _in.has(p):
					var r = ResourceLoader.get_cached_ref(p)
					if r == null:
						continue
					_in[p] = 0
					if r is Texture2D:
						_mb[p] = _bytes(r)
						_in[p] = RenderingServer.texture_get_native_handle(r.get_rid())
				var o := _of(p)
				o["held"] = snappedf(float(o["held"]) + EVERY / 30.0, 0.1)
				o["till"] = snappedf(now, 0.1)
			elif _in.has(p):
				_in.erase(p)
	most = maxf(most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
	if seen_path != "":
		var f := FileAccess.open(seen_path, FileAccess.READ)
		var b := f.get_buffer(N)
		f.close()
		var P: Dictionary = phases[phase]
		for p in P:
			if float(P[p]["drawn"]) < 0.0 and int(_in.get(p, 0)) > 0 and b[_in[p]] == 1 and ResourceLoader.has_cached(p):
				var r = ResourceLoader.get_cached_ref(p)
				# (let go of and taken in again: its number is another's now)
				if r != null and RenderingServer.texture_get_native_handle(r.get_rid()) != _in[p]:
					_in.erase(p)
					continue
				P[p]["drawn"] = snappedf(now, 0.1)
	for a in M.get_tree().root.find_children("*", "AudioStreamPlayer", true, false) if _n % EVERY == 0 else M.sfx.get_children():
		if a is AudioStreamPlayer and a.playing and a.stream != null and a.stream.resource_path != "":
			var o := _of(a.stream.resource_path)
			if float(o["drawn"]) < 0.0:
				o["drawn"] = snappedf(now, 0.1)
	if who != "" and _n % 4 == 0:
		_who_shows(M.get_tree().root)
	cost += Time.get_ticks_usec() - t0
	if phase == "level" and boss_met and not _boss_was:
		_boss_was = true
		marks["boss_wakes"] = now


## (`--who=ratking-`: every node that shows a picture whose file is called so, said once each: the node, its script, what is over it)
var who := ""
var _told := {}


func _who_shows(n: Node) -> void:
	if n is CanvasItem and not n.visible:
		return
	if n is Sprite2D and n.texture != null:
		var t: Texture2D = n.texture.atlas if n.texture is AtlasTexture else n.texture
		if t != null and t.resource_path.contains(who):
			var chain := ""
			var p := n
			for i in 4:
				if p == null:
					break
				chain += " < %s %s" % [p.name, p.get_script().resource_path.get_file() if p.get_script() != null else p.get_class()]
				p = p.get_parent()
			if not _told.has(chain):
				_told[chain] = true
				print("NOTHINGOLD shown %s at %.1f%s" % [t.resource_path.get_file(), _now(), chain])
	for c in n.get_children():
		_who_shows(c)


func _mark(k: String) -> void:
	marks[k] = {"at": snappedf(_now(), 0.1), "wall": Time.get_ticks_msec() / 1000, "pictures": roundi(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0), "most": roundi(most), "looking": cost / 1000000}
	print("NOTHINGOLD mark %s %s" % [k, marks[k]])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	evades = true
	who = M._arg("who")
	_list("res://assets")
	M.get_tree().process_frame.connect(_look)
	for spec in M._arg("spec").split(",", false):
		var q: PackedStringArray = spec.split(":")
		await _one_place(int(q[0]), q[1], q[2])
		var f := FileAccess.open("%s/%s.json" % [dir, spec.replace(":", "_")], FileAccess.WRITE)
		f.store_string(JSON.stringify({"spec": spec, "phases": phases, "marks": marks}, "", true))
		f.close()
	print("NOTHINGOLD DONE")


func _one_place(lv: int, card: String, cls: String) -> void:
	seed(4000 + lv)
	phases = {}
	marks = {}
	boss_met = false
	_boss_was = false
	var town_only := card == "town"
	var lists: bool = M._arg("lists") == "1"
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, clampi(lv, 1, 20))
	r["front"] = [["fire"], [], []] if lv < 6 else [["fire"], ["power"], []]
	r.merge({"oneLife": true, "asked": true, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20)}, true)
	M.in_endless = false
	SaveT.restore_run(M, r)
	M.endless = maxi(0, lv - 20)
	M.portal = {"level": lv, "card": "ward" if town_only else card, "deck": ["gate", "yard", "ledge"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
	M.loot.taught = true
	M.loot.burn_tut = "done"
	M.talk_said["burnLesson"] = [1]
	h.walked = 1000.0
	phase = ""
	# (the same visit's number, so that two states of the game lay the same floor)
	M.visit_next = 77000 + lv
	M._build(M.home_place(), "start")
	M._arrived()
	_to("town")
	await M._wait(0.5)
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	if town_only:
		await _round_town()
	else:
		await M._wait(LISTS_AT)
	_mark("town")
	if town_only:
		return
	_to("way in")
	# (a state of the game from before there was one: none)
	var ahead = M.get("ahead")
	var t0 := Time.get_ticks_usec()
	if ahead != null and PR.on():
		M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
		M.go_portal()
	else:
		M.go_warp("floor%d" % PR.card(card)["floor"])
	var t := 0.0
	while (M.is_home(M.place) or M._going or (ahead != null and ahead.going)) and t < 90.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	# (from the light's first step over the screen to his own first step there, by the wall clock: of use where the game runs by it, FPS= in run.sh)
	marks["way_in_secs"] = snappedf((Time.get_ticks_usec() - t0) / 1000000.0, 0.01)
	marks["laying"] = M.files_of(M.place)
	print("NOTHINGOLD in %s, %s" % [M.place, M.files_of(M.place)])
	# (`--till=in`: only the way in, for what is timed; several places after one another in one game)
	if M._arg("till") == "in":
		print("NOTHINGOLD WAY %s %s %.2f" % [card, cls, marks["way_in_secs"]])
		return
	_to("level")
	falls = 0
	last_ev = -99.0
	if lists:
		await M._wait(LISTS_AT)
		await _picture("%d_%s_way" % [lv, card])
		_mark("level")
		_to("boss")
		h.unhurt = true
		_to_boss()
		await M._wait(LISTS_AT)
		await _picture("%d_%s_boss" % [lv, card])
		_mark("boss")
		return
	if M.place.begins_with("floor"):
		await _play(int(M.place.trim_prefix("floor")), 1.0)
		_mark("way")
		for i in 3:
			if _boss_down():
				break
			# (the hand found no way, or its time is up: set down by him)
			print("NOTHINGOLD set down by the boss")
			_to_boss()
			await _play(int(M.place.trim_prefix("floor")), 1.0)
		# (one the hand does not get the better of, the queen among her mirrors: her end is wanted too, so what is left of her is made little)
		if not _boss_down():
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss and not m.dead:
					m.life = minf(m.life, m.max_life * 0.03)
			marks["helped"] = true
			await _play(int(M.place.trim_prefix("floor")), 1.0)
	else:
		await _hall()
	marks["falls"] = falls
	marks["boss_down"] = _boss_down()
	_mark("boss_down_at")
	await M._wait(8.0)
	if _boss_down() and M.place.begins_with("floor"):
		marks["home"] = await _home()
	_mark("end")


## (`--pics=1`, with PAINT=1: what one sees then, his boss's entrance over and he in his fight)
func _picture(name: String) -> void:
	if M._arg("pics") != "1":
		return
	if name.ends_with("boss"):
		var t := 0.0
		while (h.held > 0.0 or h.scene_pace > 0.0 or not boss_met) and t < 40.0:
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss and m.state != "sleep":
					boss_met = true
		await M._wait(5.0)
	RenderingServer.render_loop_enabled = true
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/%s.jpg" % [dir, name], 0.92)


func _to_boss() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			h.world = M._open_floor_near(m.world + Vector2(2.5, 2.5))
			h.home = h.world
			h._place()
			return


## The last hall: no floor of the twenty, the hand's way over floors is not known there: to him, and at him.
func _hall() -> void:
	if M._touch != null:
		M._touch.set_process(false)
	var t := 0.0
	while t < CAP and M.place == "final":
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if M.get_tree().paused:
			M.get_tree().paused = false
		var b = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and (b == null or m.boss):
				b = m
		if b == null:
			if t > 20.0:
				break
			continue
		boss_met = boss_met or b.boss and b.state != "sleep"
		if _mid(dt, t):
			continue
		var g: Vector2 = b.world - h.world
		h.auto_attack = g.length() < 1.8
		h.auto_whirl = g.length() < 1.8
		if g.length() < 1.8 and g.length() > 0.01:
			h._turn(g.normalized())
		h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized() if g.length() > 1.5 else Vector2.ZERO


## His town, walked through: to everyone who stands in it, and each page of theirs opened by him as he comes.
func _round_town() -> void:
	var at: Vector2 = h.world
	for i in 40:
		h.world = M._open_floor_near(at + Vector2.from_angle(i * 2.4) * (1.0 + i * 0.35))
		h._place()
		await M._wait(0.8)
	h.world = at
	h._place()


## (check_autorun.gd's, the same tiles in the same order; those already come to are passed over before anything is asked of the map: several times as fast)
func _flood_heights(from: Vector2i) -> Array:
	var mp = M.map
	if mp.step.is_empty() or not mp.passable(from.x, from.y):
		return super(from)
	var n: int = mp.w * mp.h
	var w: int = mp.w
	var dist := PackedInt32Array()
	dist.resize(n)
	dist.fill(-1)
	var came := dist.duplicate()
	var q := PackedInt32Array([from.y * w + from.x])
	dist[q[0]] = 0
	var head := 0
	while head < q.size():
		var c: int = q[head]
		head += 1
		var cx: int = c % w
		var cy: int = c / w
		for k in 8:
			var ox: int = AROUND_X[k]
			var oy: int = AROUND_Y[k]
			var nx: int = cx + ox
			var ny: int = cy + oy
			if nx < 0 or ny < 0 or nx >= w or ny >= mp.h:
				continue
			var j: int = ny * w + nx
			if dist[j] >= 0 or not mp.passable(nx, ny) or not mp.may_overlap(cx, cy, nx, ny):
				continue
			if ox != 0 and oy != 0 and (not mp.passable(cx + ox, cy) or not mp.passable(cx, cy + oy)):
				continue
			dist[j] = dist[c] + 1
			came[j] = c
			q.append(j)
	return [dist, came]


const AROUND_X := [1, -1, 0, 0, 1, 1, -1, -1]
const AROUND_Y := [0, 0, 1, -1, 1, -1, 1, -1]


## (check_run_time.gd's; but while the light has him the game is held by the trip itself, and is left so: portal_ahead.gd)
func _home() -> bool:
	h.unhurt = true
	var C := preload("res://scripts/check_one_floor.gd").new()
	C.M = M
	C.h = h
	var ahead = M.get("ahead")
	var t := 0.0
	while t < 60.0 and not (M.is_home(M.place) and (ahead == null or not ahead.going)):
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if ahead != null and ahead.going:
			continue
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		if M.get_tree().paused:
			M.get_tree().paused = false
		var w = M.home_way
		if w != null and is_instance_valid(w) and w.state == "open":
			C._walk(w)
	h.auto_dir = Vector2.ZERO
	while M._going:
		await M.get_tree().process_frame
	await M._wait(3.0)
	return M.is_home(M.place)
