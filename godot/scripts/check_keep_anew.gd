## FLOOR 19 ANEW, LOOKED AT (`--only=keepanew --placesanew=19 --shots=<dir> --phone=1266x585 --touch=1`; without --placesanew the same places as they are today):
##   --view=first,fight,vigil,hall    the stills (all, if none is named)
##   --at=x,y;x,y                     any other places (`--king=1`: the King with him there)
##   --part=walk                      every screen of the way from where he comes in to the King, and the side rooms, without the HUD; the most draw calls of any
##   --part=work                      what is alive: a head that turns, the gold that goes out, the knights who get up, the wall not drawn, the portcullis
##   --part=stroll                    the castle by the sea walked through for its film: nobody else in it (the frames each piece begins and ends at are printed)
##   --part=rooms                     each of the castle's rooms in the order one walks through them, some of its men round him (`--rooms=0,3`: only those), without the HUD
##   --part=play --cls=warrior       the whole level played, every room in its order, to the King's door (`--far=1`: by one who stands off and shoots); a line a room
##   --part=film                      the film's walk (its frames are written by --write-movie)
extends RefCounted

const Save := preload("res://scripts/save.gd")

const VIEWS := {"first": Vector2(41.5, 130.5), "fight": Vector2(31.5, 50.5), "vigil": Vector2(28.0, 65.0), "hall": Vector2(51.5, 32.5)}
const PACK := [["order", -3.4, 0.6], ["order", 2.7, -2.2], ["order", 0.6, 3.1], ["kknight", 3.4, 0.9], ["kknight", -1.6, -2.8], ["xbow", -5.4, -1.8], ["xbow", 5.4, 2.6], ["kknight", -2.4, 3.2]]
const SIDE := [Vector2(70, 53), Vector2(14.5, 73.5), Vector2(56, 60), Vector2(31.5, 38), Vector2(45, 60), Vector2(48.5, 12.5), Vector2(47, 36)]

var _m
var _h
var _dir := ""


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	await M.go_to("floor19", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag: String = "new" if M.prison_anew != null else "today"
	match M._arg("part"):
		"walk":
			await _walk(tag)
			return
		"work":
			await _work()
			return
		"rooms":
			await _rooms(tag)
			return
		"play":
			await _play()
			return
		"twenty":
			await _twenty()
			return
		"film":
			await _film()
			return
		"stroll":
			await _stroll()
			return
	var spots: Dictionary = VIEWS.duplicate()
	if M._arg("at") != "":
		spots = {}
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	for v in spots:
		if M._arg("view") != "" and not M._arg("view").split(",").has(v):
			continue
		await _still(v, spots[v], tag)
	print("KEEP DONE (%s)" % tag)


func _kinds(k: String) -> Array:
	return _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and (m.kind == k or str(m.kind).contains(k)))


func _away(at: Vector2) -> void:
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.state = "sleep"
			if m.world.distance_to(at) < 26.0:
				m.world = Vector2(38.5, 131.0) if at.distance_to(Vector2(38.5, 131.0)) > 40.0 else Vector2(47.0, 60.0)
				m._place()


func _quiet() -> void:
	if _m._hud != null:
		_m._hud.card = {}
		_m._hud.floor_card = {}
	if _m.guide != null:
		_m.guide._speak = {}


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_dir, name])


func _calls() -> int:
	var vp: Viewport = _m.get_viewport()
	return vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)


func _bare(on: bool) -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = not on


func _still(v: String, at: Vector2, tag: String) -> void:
	_h.world = at
	_h.face = Vector2(1, 0) if v != "hall" else Vector2(0.3, -0.9)
	_h._place()
	_away(at)
	await _m._wait(1.6)
	_quiet()
	if v == "vigil":
		_go(_screen(Vector2(0, -1)))
	elif v == "hall" or _m._arg("king") != "":
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.boss:
				m.world = at + Vector2(2.2, -4.4)
				if _m._arg("king").contains(","):
					m.world = Vector2(float(_m._arg("king").get_slice(",", 0)), float(_m._arg("king").get_slice(",", 1)))
				m.face = (at - m.world).normalized()
				m._place()
	elif v == "fight":
		var used: Array = []
		for w in PACK:
			for m in _kinds(w[0]):
				if not used.has(m) and not m.boss and not (m.has_meta("wall")):
					used.append(m)
					m.world = at + Vector2(w[1], w[2])
					m.face = (at - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		print("KEEP the pack: %d" % used.size())
	for i in 6:
		await _m._wait(0.07)
		await _shot("%s_%s_%d" % [v, tag, i])
	_go(Vector2.ZERO)
	print("KEEP %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
	_bare(true)
	await RenderingServer.frame_post_draw
	await _shot("%s_%s_bare" % [v, tag])
	_bare(false)


## (each room: its number on the map, where he stands, where they stand round him: [kind, x, y])
const ROOMS := [
	[0, Vector2(38.4, 127.8), [["order", 41.6, 128.6], ["kknight", 44.0, 131.6], ["xbow", 39.0, 131.6]]],
	[1, Vector2(38.2, 110.9), [["order", 37.0, 113.6], ["order", 39.4, 113.8], ["xbow", 37.6, 116.6]]],
	[2, Vector2(22.0, 109.8), [["order", 24.8, 109.4], ["order", 23.4, 112.2], ["xbow", 27.8, 110.4]]],
	[3, Vector2(26.8, 94.8), [["order", 25.8, 91.8], ["order", 27.6, 98.2], ["xbow", 27.0, 88.4]]],
	[4, Vector2(27.2, 67.2), [["order", 28.4, 65.0], ["order", 25.6, 69.0], ["xbow", 27.4, 73.0]]],
	[10, Vector2(11.4, 73.6), [["order", 10.6, 70.8], ["order", 13.4, 75.6], ["xbow", 17.4, 73.4]]],
	[5, Vector2(28.2, 51.0), [["order", 31.4, 51.8], ["kknight", 33.8, 54.2], ["xbow", 34.6, 47.4]]],
	[11, Vector2(32.2, 37.6), [["order", 30.2, 38.6], ["order", 34.6, 38.8]]],
	[6, Vector2(45.4, 47.4), [["order", 48.4, 47.2], ["order", 46.0, 50.0], ["xbow", 52.6, 48.6]]],
	[12, Vector2(43.6, 60.2), [["order", 45.6, 57.8], ["order", 43.8, 63.0], ["xbow", 46.6, 55.6]]],
	[9, Vector2(55.4, 60.4), [["order", 58.4, 61.6], ["order", 56.0, 63.4], ["xbow", 60.4, 59.4]]],
	[13, Vector2(69.4, 49.0), [["order", 66.8, 49.6], ["kknight", 68.0, 54.4], ["xbow", 73.0, 50.6]]],
	[8, Vector2(48.3, 11.2), [["order", 50.6, 12.4], ["order", 47.0, 13.8]]],
]

func _rooms(tag: String) -> void:
	for q in ROOMS:
		if _m._arg("rooms") != "" and not _m._arg("rooms").split(",").has(str(q[0])):
			continue
		var at: Vector2 = q[1]
		_h.world = at
		_h.face = Vector2(1, 0)
		_h._place()
		_away(at)
		# (what is not looked at is not drawn: it needs --fixed-fps)
		RenderingServer.render_loop_enabled = false
		await _m._wait(1.4)
		RenderingServer.render_loop_enabled = true
		var used: Array = []
		for w in q[2]:
			for m in _kinds(w[0]):
				if not used.has(m) and not m.boss and not (m.has_meta("wall")):
					used.append(m)
					m.world = Vector2(w[1], w[2])
					m.face = (at - m.world).normalized()
					m.state = "chase"
					m._place()
					break
		# (nobody else in it: the rest wait far off, unseen)
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.visible = used.has(m)
				if not used.has(m):
					m.state = "sleep"
					m.world = Vector2(70.0, 56.0) if at.y > 40.0 and at.x < 50.0 else Vector2(38.5, 131.0)
					m._place()
		await _m._wait(0.2)
		_quiet()
		_bare(true)
		for i in 3:
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.boss:
					m.visible = used.has(m)
			await _shot("room_%d_%s_%d" % [q[0], tag, i])
			await _m._wait(0.2)
		_bare(false)
	print("KEEP ROOMS (%s): draw calls %d; textures %.1f MB" % [tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])


func _way(from: Vector2, to: Vector2) -> Array:
	var map = _m.map
	var a: int = int(from.y) * map.w + int(from.x)
	var b: int = int(to.y) * map.w + int(to.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size() and q[i] != b:
		var c: int = q[i]
		i += 1
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n >= 0 and n < map.walk.size() and not came.has(n) and map.tiles[n] == 1 and (map.walk[n] != 0 or n == b):
				came[n] = c
				q.append(n)
	if not came.has(b):
		return []
	var out: Array = []
	var c := b
	while c != a:
		out.push_front(Vector2(c % map.w + 0.5, c / map.w + 0.5))
		c = came[c]
	return out


func _walk(tag: String) -> void:
	var way := _way(_m.map.start, Vector2(53.5, 32.5))
	_bare(true)
	var most := 0
	var where := Vector2.ZERO
	var k := 0
	var spots: Array = []
	for i in range(0, way.size(), 12):
		spots.append(way[i])
	spots.append_array(SIDE)
	for at in spots:
		_h.world = at
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
		await _m._wait(0.45)
		await _shot("walk_%s_%02d" % [tag, k])
		if _calls() > most:
			most = _calls()
			where = at
		k += 1
	print("KEEP WALK %s: %d tiles, %d screens; most draw calls %d, at %s" % [tag, way.size(), k, most, where])
	if _m.prison_anew != null:
		print("KEEP WALK held: ", _m.prison_anew.held())


func _go(d: Vector2) -> void:
	var t = _m._touch
	t.stick["active"] = d != Vector2.ZERO
	t.stick["ox"] = 88.0
	t.stick["oy"] = 226.0
	t.stick["dx"] = d.x * 40.0
	t.stick["dy"] = d.y * 40.0
	_h.auto_dir = d


func _screen(d: Vector2) -> Vector2:
	return Vector2((d.x - d.y) * 32.0, (d.x + d.y) * 16.0).normalized()


## A FIGHT OF TWENTY in a room, as the phone shows it: the hero as he comes to this floor, its own people round him, the buttons on. One picture every fifth of a second.
const TWENTY := [["order", 12], ["xbow", 4], ["pguard", 3], ["kknight", 1]]
const Talents := preload("res://scripts/talents.gd")
## (a player that far on: his lessons done, his talent points spent: check_foreman.gd)
func _seasoned() -> void:
	_h.walked = 1000.0
	_m.loot.taught = true
	_m.loot.meld_taught = true
	_m.loot.points = 0
	for n in 40:
		var took := false
		if Talents.spent(_h.cls, _h.talents) >= Talents.points(_m.loot.talent_level()):
			break
		for tl in Talents.tree(_h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(_h.cls, id) and not _h.talents.has(id) and Talents.take_problem(_h.cls, _m.loot.talent_level(), _h.talents, id) == "":
				_h.talents.append(id)
				took = true
				break
		if not took:
			break
	_h.talents_changed()


func _twenty() -> void:
	var cls: String = _m._arg("cls") if _m._arg("cls") != "" else "warrior"
	_m.set_class(cls, true)
	Save.restore_run(_m, _m.trial_run(cls, 19))
	_m.loot.derive()
	_m.loot.taught = true
	_m.trial = 0
	await _m.go_to("floor19", "down")
	await _m._wait(1.0)
	_h.unhurt = false
	_seasoned()
	for id in _m._arg("rooms").split(","):
		var r: Dictionary = {}
		for q in _m.map.rooms:
			if int(q["id"]) == int(id):
				r = q
		var box := Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
		var at: Vector2 = box.get_center() + Vector2(0.3, 0.3)
		if _m._arg("spot") != "":
			at = Vector2(float(_m._arg("spot").get_slice(",", 0)), float(_m._arg("spot").get_slice(",", 1)))
		_h.world = at
		_h.face = Vector2(1, 0)
		_h._place()
		for m in _m._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss and box.grow(9.0).has_point(m.world):
				m.state = "sleep"
				m.world = Vector2(38.5, 131.0)
				m._place()
		await _m._wait(1.4)
		_quiet()
		var who: Array = []
		for w in TWENTY:
			for i in int(w[1]):
				# (the small room has no space for the commander's horse)
				who.append(w[0] if box.size.x > 9.0 or w[0] != "kknight" else "order")
		var mine: Array = []
		var rng := RandomNumberGenerator.new()
		rng.seed = 19 + int(id)
		var taken: Array = [at]
		for k in who.size():
			var kind: String = who[k]
			for tries in 400:
				var p := Vector2(rng.randf_range(box.position.x + 0.5, box.end.x - 0.5), rng.randf_range(box.position.y + 0.5, box.end.y - 0.5))
				var gap: float = 0.95 if tries < 250 else 0.7
				if p.distance_to(at) < (3.2 if kind == "xbow" else 1.3) or not _m._monsters.clear(p.x, p.y, 0.35) or taken.any(func(q): return q.distance_to(p) < gap):
					continue
				var m = _m._monsters.call_up(kind, p, -1, (at - p).normalized())
				if m == null:
					break
				taken.append(p)
				mine.append(m)
				m.world = p
				m.state = "chase"
				m._place()
				break
		print("KEEP TWENTY room %s: %d of %d stand" % [id, taken.size() - 1, who.size()])
		var t := 0.0
		var shot := 0
		while t < 3.6:
			var foe = null
			var bd := 9.0
			# (twenty and no more: the level's own crowds stay where they are)
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.boss and not mine.has(m) and m.world.distance_to(at) < 30.0:
					m.state = "sleep"
					m.world = Vector2(38.5, 131.0)
					m._place()
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(_h.world) < bd:
					bd = m.world.distance_to(_h.world)
					foe = m
			_h.auto_attack = foe != null and bd < 2.2 and t > 0.5
			if foe != null:
				_h._turn((foe.world - _h.world).normalized())
			_h.life = maxf(_h.life, _h.max_life * 0.6)
			await _m.get_tree().process_frame
			t += _m.get_process_delta_time()
			if t > 0.15 + shot * 0.13:
				_quiet()
				await _shot("twenty_%s_%02d" % [id, shot])
				shot += 1
		_h.auto_attack = false
		print("KEEP TWENTY room %s DONE: draw calls %d" % [id, _calls()])


func _place_him(at: Vector2) -> void:
	_h.world = at
	_h._place()
	_away(at)
	_quiet()


## WHAT IS ALIVE, each looked at where it happens.
func _work() -> void:
	var P = _m.prison_anew
	if P == null:
		print("KEEP WORK: the switch is off")
		return
	# a head that turns as he goes by, one at a time
	# (by the castle's gate, where they kneel beside the way)
	_place_him(Vector2(37.6, 120.4) if P.by_the_sea() else Vector2(27.5, 78.0))
	var turned: Array = []
	var most := 0
	for i in 300:
		_go(_screen(Vector2(0, -1)))
		await _m.get_tree().process_frame
		var now: Array = P._kneels.filter(func(k): return P._movers[k["key"]]["shown"] == 1)
		most = maxi(most, now.size())
		if not now.is_empty() and not turned.has(now[0]["key"]):
			turned.append(now[0]["key"])
			await _shot("work_turn_%d" % turned.size())
	_go(Vector2.ZERO)
	print("KEEP WORK heads: %d turned in 10 s, at most %d at once" % [turned.size(), most])
	# the gold out, all of them up; then lit again
	_place_him(Vector2(49.0, 31.0))
	await _m._wait(0.6)
	await _shot("work_gold_0")
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.waits = false
			m.state = "chase"
	_h.max_life = 90000.0
	_h.life = 90000.0
	for i in 5:
		await _m._wait(0.9)
		await _shot("work_gold_%d" % (i + 1))
	print("KEEP WORK the King up: lamp %.2f, %d of %d in the hall on their feet" % [P.lamp, P._kneels.filter(func(k): return k["hall"] and P._movers[k["key"]]["shown"] == 2).size(), P._kneels.filter(func(k): return k["hall"]).size()])
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.hurt(1e9)
	await _m._wait(1.0)
	for m in _m._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			m.hurt(1e9)
	await _m._wait(9.0)
	await _shot("work_gold_back")
	print("KEEP WORK he has fallen: lamp %.2f, %d on their feet" % [P.lamp, P._kneels.filter(func(k): return P._movers[k["key"]]["shown"] == 2).size()])
	_place_him(Vector2(48.5, 12.5))
	await _m._wait(0.5)
	await _shot("work_beyond")
	print("KEEP WORK DONE")


var _on := false


## A frame of the film, kept while it is on.
func _frame() -> float:
	if _on:
		await RenderingServer.frame_post_draw
		_m.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [_dir, Engine.get_frames_drawn()], 0.95)
	else:
		await _m.get_tree().process_frame
	# (a new level reckons his life anew: the film's own, every frame)
	if _m._arg("part") == "film":
		_h.max_life = 1400.0
	_clock += _m.get_process_delta_time()
	# (in the level played his life is his own)
	if _m._arg("part") != "play":
		_h.life = maxf(_h.life, _h.max_life * 0.6)
	else:
		_least = minf(_least, _h.life / _h.max_life)
		# (this player is no good one: the common men have a quarter of their lives, so that he gets through; the way, the traps, the gates are what is looked at)
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss and not m.has_meta("thin"):
				m.set_meta("thin", true)
				m.life *= 0.25
		if _h.life < _h.max_life * 0.5:
			_drunk += 1
			_h.life = _h.max_life
	return _m.get_process_delta_time()


func _mark(name: String) -> void:
	_on = name not in ["cut", "end"]
	print("FILM %s %d" % [name, Engine.get_frames_drawn()])


func _for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		t += await _frame()


## He walks to a place; whoever comes at him on the way is fought first.
## (how near he goes to strike, how far off he sees them)
var _reach := 1.5
var _sees := 5.0

## THE LEVEL PLAYED from where he comes in to the King's door, the side rooms too: how long each room took him, how many fell to him, what it cost him, whether he stood stuck.
func _play() -> void:
	var cls: String = _m._arg("cls") if _m._arg("cls") != "" else "warrior"
	_m.set_class(cls, true)
	Save.restore_run(_m, _m.trial_run(cls, 19))
	_m.loot.derive()
	_m.loot.taught = true
	_m.trial = 0
	await _m.go_to("floor19", "down")
	await _m._wait(1.0)
	_h.life = _h.max_life
	_h.unhurt = false
	if _m._arg("far") == "1":
		_reach = 6.0
		_sees = 8.5
	var fell := 0
	var all0: int = _alive()
	for q in ROOMS:
		if _m._arg("rooms") != "" and not _m._arg("rooms").split(",").has(str(q[0])):
			continue
		if q[0] == 8:
			continue # (the last terrace lies behind the King)
		var t0 := _clock
		var n0 := _alive()
		_least = 1.0
		var goes := 0
		while _h.world.distance_to(q[1]) > 1.6 and goes < 40:
			goes += 1
			var was: Vector2 = _h.world
			# (now and then he only runs on: past a shield he cannot shoot through)
			await _to(q[1], goes % 3 != 0, 6.0)
			if not _h.alive:
				fell += 1
				_h.revive(0.0)
				_m._mini.show_panel("")
			if _m._arg("tell") == "1":
				print("KEEP PLAY   go %d: at %s, life %.0f, act %s, near %d, clock %.0f" % [goes, _h.world, _h.life, _h.get("_act"), _near(), _clock])
			if was.distance_to(_h.world) < 0.3 and _near() == 0:
				print("KEEP PLAY   stood still at %s on the way to %s: %d steps of it, panel '%s', act '%s', scene %s, alive %s, dir %s, round him %s" % [_h.world, q[1], _way(_h.world, q[1]).size(), _m._mini.get("open"), _h.get("_act"), _h.get("scene_on"), _h.alive, _h.auto_dir, range(-1, 2).map(func(b): return range(-1, 2).map(func(c): return 1 if _m.map.walkable(floori(_h.world.x) + c, floori(_h.world.y) + b) else 0))])
		# (whoever is left of them in it)
		var till := _clock + 18.0
		while _near() > 0 and _clock < till:
			await _to(q[1] + Vector2(0.6, 0.6), true, 3.0)
		print("KEEP PLAY %s room %d: %.0f s, %d down, his life never under %d%%, he is %.1f from its middle" % [cls, q[0], _clock - t0, n0 - _alive(), roundi(_least * 100.0), _h.world.distance_to(q[1])])
	await _to(Vector2(49.5, 43.0), false, 20.0)
	print("KEEP PLAY %s DONE: %.0f s, %d of %d down; drank %d times, fell %d times; at the King's door %s" % [cls, _clock, all0 - _alive(), all0, _drunk, fell, _h.world])


var _clock := 0.0
var _least := 1.0
var _drunk := 0

func _alive() -> int:
	return _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss).size()


## (nothing but floor between him and there: nobody is fought through a wall)
func _clear(to: Vector2) -> bool:
	if _m._arg("part") != "play":
		return true
	var n := maxi(1, ceili(to.distance_to(_h.world) / 0.35))
	for i in range(1, n):
		var p: Vector2 = _h.world.lerp(to, float(i) / n)
		if not _m.map.walkable(floori(p.x), floori(p.y)):
			return false
	return true


func _near() -> int:
	return _m._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and m.state not in ["sleep", "rise"] and m.world.distance_to(_h.world) < _sees and _clear(m.world)).size()


func _to(at: Vector2, fight := true, most := 14.0) -> void:
	var way := _way(_h.world, at)
	var t := 0.0
	# (in the level played a fallen portcullis may bar the way: then he fights till it is up)
	var plays: bool = _m._arg("part") == "play"
	while (plays or not way.is_empty()) and t < most:
		t += await _frame()
		var foe = null
		var bd := _sees
		if fight:
			for m in _m._monsters.list:
				if is_instance_valid(m) and not m.dead and m.state not in ["sleep", "rise"] and m.world.distance_to(_h.world) < bd and _clear(m.world):
					bd = m.world.distance_to(_h.world)
					foe = m
		_h.auto_attack = false
		if foe != null:
			if bd > _reach:
				_go(_screen(foe.world - _h.world))
			else:
				_go(Vector2.ZERO)
				_h._turn((foe.world - _h.world).normalized())
				_h.auto_attack = true
			if int(t * 60.0) % 30 == 0:
				way = _way(_h.world, at)
			continue
		if way.is_empty():
			_go(Vector2.ZERO)
			if _h.world.distance_to(at) < 1.0:
				break
			way = _way(_h.world, at)
			continue
		# (he cuts corners: whatever of the way he has come by is behind him)
		for k in range(mini(4, way.size() - 1) - 1, -1, -1):
			if _h.world.distance_to(way[k]) < 1.1:
				way = way.slice(k + 1)
				break
		if way.size() == 1 and _h.world.distance_to(way[0]) < 1.0:
			break
		_go(_screen(way[mini(2, way.size() - 1)] - _h.world))
	_go(Vector2.ZERO)
	_h.auto_attack = false


func _pack(at: Vector2, who: Array) -> void:
	for w in who:
		var L := _kinds(w[0])
		L.sort_custom(func(a, b): return a.max_life < b.max_life)
		for m in L:
			if not m.boss and not m.has_meta("used"):
				m.set_meta("used", true)
				m.life = minf(m.life, 150.0)
				m.world = at + Vector2(w[1], w[2])
				m.face = (_h.world - m.world).normalized()
				m.state = "sleep"
				m._place()
				break


## One run, cut where a FILM line says so (tools/keep_film.sh): in; a fight among the kneeling; the wall walk; a second fight; the gold door; the King.
func _film() -> void:
	_h.unhurt = false
	_h.max_life = 1400.0
	_h.life = 1400.0
	_place_him(Vector2(41.5, 130.5))
	await _for(4.6)
	_quiet()
	_mark("in")
	await _for(1.2)
	await _to(Vector2(38.5, 126.5), false)
	await _to(Vector2(38.5, 116.5), false)
	_mark("cut")
	_place_him(Vector2(27.5, 69.4))
	await _for(0.7)
	_mark("vigil")
	await _to(Vector2(26.5, 65.5), false, 4.0)
	await _for(2.2)
	await _to(Vector2(27.5, 56.5), false, 6.0)
	_mark("cut")
	_place_him(Vector2(26.5, 99.0))
	await _for(0.6)
	_mark("walk")
	await _to(Vector2(26.5, 87.0), false, 5.0)
	_mark("cut")
	_place_him(Vector2(27.5, 53.5))
	_pack(Vector2(32.0, 49.0), [["footman", 0, 0], ["order", 1.5, 1.3], ["footman", -1.4, 1.6], ["order", 0.5, -2.4], ["footman", 3.0, 2.0]])
	await _for(0.7)
	_mark("fight")
	await _to(Vector2(33.0, 50.0), true, 12.0)
	_mark("cut")
	_place_him(Vector2(56.5, 48.0))
	_pack(Vector2(51.5, 47.5), [["order", 0, 0], ["footman", 1.5, 1.3], ["kknight", -2.4, 0.6], ["order", 0.5, -1.6]])
	await _for(0.7)
	_mark("fight2")
	await _to(Vector2(49.5, 47.5), true, 11.0)
	_mark("cut")
	_place_him(Vector2(44.0, 47.5))
	await _for(0.7)
	_mark("door")
	await _to(Vector2(49.5, 46.0), false, 5.0)
	await _to(Vector2(49.5, 39.0), false, 4.0)
	await _to(Vector2(52.5, 32.5), false, 5.0)
	var t := 0.0
	while t < 24.0:
		t += await _frame()
		var boss: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
		if t > 3.0 and not boss.is_empty() and boss[0].cine == null and boss[0].state != "sleep" and not boss[0].waits:
			break
	await _to(Vector2(53.0, 28.0), true, 14.0)
	_mark("end")
	print("KEEP FILM DONE")


## A WALK THROUGH THE WHOLE OF IT, nobody else there: court, gate, loggia, wall, his fathers' hall, armoury, chamber, the throne hall, the terrace over the sea.
const STROLL := [
	[Vector2(41.5, 130.0), Vector2(38.4, 126.4)],
	[Vector2(38.2, 115.4), Vector2(38.2, 110.6)],
	[Vector2(27.0, 110.3), Vector2(21.8, 109.8)],
	[Vector2(26.6, 98.6), Vector2(26.6, 93.6)],
	[Vector2(26.8, 71.6), Vector2(27.0, 66.8)],
	[Vector2(16.6, 74.2), Vector2(11.8, 73.4)],
	[Vector2(33.0, 50.8), Vector2(28.4, 51.2)],
	[Vector2(31.6, 40.4), Vector2(31.8, 37.6)],
	[Vector2(50.6, 48.2), Vector2(45.8, 47.4)],
	[Vector2(45.6, 56.4), Vector2(43.8, 60.4)],
	[Vector2(55.5, 57.0), Vector2(55.0, 60.8)],
	[Vector2(66.4, 48.4), Vector2(69.6, 49.4)],
	[Vector2(49.8, 36.6), Vector2(52.6, 30.4)],
	[Vector2(48.5, 15.4), Vector2(48.5, 11.0)],
]

func _stroll() -> void:
	_h.unhurt = true
	# (whoever is there or comes, gone each frame anew; and no name over the picture)
	_m.get_tree().process_frame.connect(func() -> void:
		_quiet()
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.visible:
				m.world = Vector2(4.0, 4.0)
				m._place()
				m.visible = false
				m.process_mode = Node.PROCESS_MODE_DISABLED)
	for way in STROLL:
		_h.world = way[0]
		_h._place()
		_quiet()
		await _for(0.9)
		_mark("piece")
		for i in range(1, way.size()):
			await _to(way[i], false, 6.0)
		# (and stands a moment before what the room is about)
		await _for(0.75)
		_mark("cut")
	print("KEEP STROLL DONE: %d draw calls at the last, %.1f MB of pictures" % [_calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
