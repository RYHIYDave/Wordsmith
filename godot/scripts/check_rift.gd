## THE RIFT PLAYED (`--only=rift --rift=1 --shots=<ABS dir> [--place=floor8] [--part=win|shut|deal|frames|cost]`; WS_LAYING=floor8v3 for one
## laying). The hero's hand is the check's (a plain hand: at the nearest, his swing as it is ready, his whirl when three are on him); what
## he meets is the game's.
##   sims   `--runs=N --cls=<hero> --trial=<floor> --headless`: played N times without pictures; `--hand=steady|stand|rooted|run` (steady: off
##          whoever is near, at the nearest; stand: in the middle, his strike alone, never a step;
##          rooted: the same with both his moves; run: round and round, striking nothing);
##          `--pull=<a,b,..>` the pull on him, each in turn, in place of his own; `--chiefpull=<n>`.
##   chest  its place's chest alone, shut to open (chest_<place>_<n>.png).
##   win    he finds it, opens it, holds it, meets the guardian, beats it, opens the chest.
##   shut   he opens it and stands off from it: it shuts, what came out melts; the floor's tiles and look are as they were.
##   after  as shut, and then the ten seconds after it: how much of the picture still moves where its stones lie (his words, 28 Dec 2026: “it left some jiggle rocks at the
##          end that looked very weird”): after_0.png, after_1.png.
##   deal   laid on many floors and visits: how many have one, where, how much of the circle is the floor's own; the time it took.
##   frames the opening, frame by frame (frames/<n>.png), and the moments (m_<name>.png).
##   cost   draws and what the shader covers with it open at its worst, beside the same place without it.
## `--quick=1`: a stronger hero, so that the whole of it takes a minute of the machine's; `--hold=<s>`: the guardian sooner, for a film.
extends RefCounted

const Rift := preload("res://scripts/rift.gd")
const Play := preload("res://scripts/rift_play.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""
var bad := 0
## (the checks run at `--fixed-fps 30`)
const DT := 1.0 / 30.0
var said := {}
var filming := false
var hand := "steady"


func _line(ok: bool, text: String) -> void:
	print("RIFT %s  %s" % ["ok " if ok else "BAD", text])
	if not ok:
		bad += 1


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + name + ".png")


func _keep() -> void:
	if filming:
		M.get_viewport().get_texture().get_image().save_jpg(dir + "/film/f%06d.jpg" % Engine.get_process_frames(), 0.94)


func _quiet() -> void:
	M.loot.offer = ""
	# (his way is the check's hand's, not the touch's, whose buttons are drawn still)
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}


func _go(where: String, seed: int) -> void:
	# (the page a word found has opened stops the game: shut first, or he never goes)
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M.visit_keep = {}
	M.go_to(where, "start")
	await M._wait(2.5)
	_quiet()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if dir != "":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.ring_lit = true
	Rift.RIFT = true
	# (`--film=1`: every frame kept from where it says RIFT FILM, the phone's size: film/f<frame>.jpg)
	if M._arg("film") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/film")
		RenderingServer.frame_post_draw.connect(_keep)
	if M._arg("hand") != "":
		hand = M._arg("hand")
	if M._arg("chiefpull") != "":
		Play.chief_pull_for = float(M._arg("chiefpull"))
	if M._arg("still") != "":
		Play.still_for = float(M._arg("still"))
	if M._arg("word") != "":
		Play.word_for = int(M._arg("word"))
	var part: String = M._arg("part") if M._arg("part") != "" else "all"
	if part == "deal" or part == "all":
		await _deal()
	Play.sure = true
	if part != "deal":
		var where: String = M._arg("place") if M._arg("place") != "" else "floor8"
		Play.place_for = M._arg("rift_place")
		if M._arg("hold") != "":
			Play.hold_for = float(M._arg("hold"))
		await _go(where, 1)
		_line(M.rift != null, "%s (%s): laid, at %.0f s of the clock" % [where, M.files_of(where), Time.get_ticks_msec() / 1000.0])
		if M.rift != null:
			var r = M.rift
			print("RIFT     at %.0f, %.0f; %.0f%% of its circle the floor's own ground; %.0f tiles from where he comes in" % [r.at.x, r.at.y, r.share_floor * 100.0, r.at.distance_to(M.map.start)])
			match part:
				"shut":
					await _shut(r)
				"after":
					await _shut(r)
					await _after(r)
				"frames":
					await _frames(r)
				"cost":
					await _cost(r)
				"win":
					await _win(r)
					if M._arg("still") == "1":
						await _after(r)
				"rest":
					await _rest(where)
				"sims":
					await _sims(where)
				"chest":
					await _chest_alone(r)
				"names":
					await _names(r)
				"look":
					await _look_at(r)
				"motion":
					await _motion(r)
				"blow":
					await _blow(r)
				_:
					await _win(r)
					await _go(where, 2)
					if M.rift != null:
						await _shut(M.rift)
	print("RIFT DONE: %s" % ("all as it should be" if bad == 0 else "%d BAD" % bad))


## He is set down a few tiles off it, on the floor's ground, the packs about it taken off (for the film and the time).
func _beside(r, far: float) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.world.distance_to(r.at) < 22.0:
			M._monsters.take_off(m)
	var best: Vector2 = r.at
	for k in 32:
		var a := TAU * k / 32.0
		for f in [far, far * 0.8, far * 0.6]:
			var p: Vector2 = r.at + Vector2.from_angle(a) * f
			if best == r.at and M.map.fits(p.x, p.y, 0.4) and M._monsters.sees(p, r.at):
				best = p
	h.world = best
	h.home = best


func _strong() -> void:
	# (`--trial=<floor>`: the level select's test hero for the floor, as strong as one who comes there; hurt as he would be, unless
	# `--safe=1`)
	if M.trial > 0:
		h.unhurt = M._arg("safe") == "1"
		return
	h.unhurt = true
	if M._arg("quick") != "0":
		M.loot.attrs = {"str": 60.0, "dex": 40.0, "int": 20.0}
		M.loot.derive()


func _hand() -> void:
	var r = M.rift
	# (with the touch's own hand put by, its last mark is put by too: he aims at the nearest, as its aim help would have him)
	h.touch_aim = {}
	if hand == "run":
		h.auto_attack = false
		h.auto_whirl = false
		var q: Vector2 = r.at + Vector2.from_angle(r.held * 1.1) * maxf(0.4, r.R() - 1.6)
		h.auto_dir = Iso.to_screen(q.x - h.world.x, q.y - h.world.y).normalized()
		return
	if hand in ["stand", "rooted"]:
		var to_c: Vector2 = Iso.to_screen(r.at.x - h.world.x, r.at.y - h.world.y)
		if h.world.distance_to(r.at) <= 0.5:
			r.set_meta("there", true)
		# (once there he never takes a step again, wherever his own blows carry him)
		h.auto_dir = to_c.normalized() if not r.has_meta("there") else Vector2.ZERO
		var n = null
		var by := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "rise" and m.visible and (n == null or m.world.distance_to(h.world) < n.world.distance_to(h.world)):
				n = m
			if is_instance_valid(m) and not m.dead and m.state != "rise" and m.world.distance_to(h.world) < 2.6:
				by += 1
		# (rooted: both his moves, as the steady hand has them: all he does not do is move; stand: his strike alone)
		h.auto_whirl = hand == "rooted" and by >= 3 if h.cls in ["warrior", "brawler", "demon"] else (hand == "rooted" and n != null and (by >= 2 or Engine.get_process_frames() % 40 == 0))
		h.auto_attack = n != null and n.world.distance_to(h.world) < (2.2 if h.cls in ["warrior", "brawler", "demon"] else 6.5)
		if h.auto_attack:
			h.face = (n.world - h.world).normalized()
		return
	var best = null
	var bd := 1e9
	var near := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "rise" and m.visible:
			var d: float = m.world.distance_to(h.world)
			if d < 2.6:
				near += 1
			if d < bd:
				bd = d
				best = m
	var to: Vector2 = h.world
	if r != null and r.phase in ["open", "chief"]:
		if best != null and bd < 9.0:
			to = best.world
		else:
			to = r.at
	h.auto_dir = Vector2.ZERO
	if not h.cls in ["warrior", "brawler", "demon"]:
		# (from afar: off whoever is near, round the middle; at the nearest, all the while)
		if best != null and bd < 6.5:
			h.face = (best.world - h.world).normalized()
			h.auto_attack = true
			h.auto_whirl = near >= 2 or Engine.get_process_frames() % 40 == 0
		if best != null and bd < 2.6 and r != null:
			var off: Vector2 = (h.world - best.world).normalized() + (r.at - h.world) * 0.35 + (h.world - best.world).normalized().rotated(1.3) * 0.5
			h.auto_dir = Iso.to_screen(off.x, off.y).normalized()
		elif r != null and h.world.distance_to(r.at) > 1.5:
			h.auto_dir = Iso.to_screen(r.at.x - h.world.x, r.at.y - h.world.y).normalized()
		return
	if best != null and bd > 1.5 or best == null and h.world.distance_to(to) > 1.0:
		var s: Vector2 = Iso.to_screen(to.x - h.world.x, to.y - h.world.y)
		h.auto_dir = s.normalized()
	if best != null and bd < 2.4:
		h.face = (best.world - h.world).normalized()
	h.auto_attack = best != null and bd < 2.2 and near < 3
	h.auto_whirl = near >= 3


func _walk_to(p: Vector2, near: float, most: float) -> bool:
	var t := 0.0
	while t < most and h.world.distance_to(p) > near:
		h.auto_dir = Iso.to_screen(p.x - h.world.x, p.y - h.world.y).normalized()
		await M.get_tree().process_frame
		t += DT
	h.auto_dir = Vector2.ZERO
	return h.world.distance_to(p) <= near


func _win(r) -> void:
	# (an easy pull, so that its end is seen whatever the luck of the day; how often it is held is `sims`' to say; a film has the real one)
	Play.pull_for = 0.0 if M._arg("calm") == "1" else 0.7
	_strong()
	_beside(r, 8.0)
	if M._arg("calm") == "1":
		# (for a film: what is said as he comes in, said and gone first)
		await M._wait(8.0)
		M.loot.msgs.clear()
	var lv: int = M.loot.level
	var xp0: float = M.loot.xp
	print("RIFT FILM from %d" % Engine.get_process_frames())
	filming = true
	await M._wait(1.2)
	var drops0: int = M.loot._drops.size()
	_line(await _walk_to(r.at, 1.2, 9.0), "he walks into it")
	var t := 0.0
	var most := 0
	var wide := 0.0
	var close := 0
	var seen := {}
	var hit_t := 0.0
	var low := 1.0
	var hurt := 0.0
	var was_life: float = h.life
	var flasks := 0
	var words0: int = M.loot.words.values().reduce(func(a, b): return a + b, 0)
	var pts := 0.0
	var names_n := 0
	var names_over := 0
	while t < 150.0 and not r.phase in ["chest", "done"]:
		var dt: float = DT
		t += dt
		hit_t -= dt
		low = minf(low, h.life / h.max_life)
		if h.life < was_life:
			hurt += was_life - h.life
		was_life = h.life
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if r.phase in ["open", "chief"]:
			_hand()
		else:
			h.auto_dir = Vector2.ZERO
		most = maxi(most, r.out.size())
		wide = maxf(wide, r.R())
		if not seen.has(r.phase):
			seen[r.phase] = t
			print("RIFT     %5.1f s: %s (R %.1f, %d fallen)" % [t, r.phase, r.R(), r.kills])
		if r.phase in ["open", "chief"]:
			var N: Array = r.out.map(func(o): return o["m"]).filter(func(m): return is_instance_valid(m) and m.name_shown()).map(func(m): return m.name_view_box())
			for i in N.size():
				for j in range(i + 1, N.size()):
					names_n += 1
					if (N[i] as Rect2).intersects(N[j]):
						names_over += 1
		if r.phase == "open" and r.held > 3.0 and Engine.get_process_frames() % 15 == 0:
			for i in r.out.size():
				for j in range(i + 1, r.out.size()):
					var a = r.out[i]["m"]
					var b = r.out[j]["m"]
					if is_instance_valid(a) and is_instance_valid(b) and a.state != "rise" and b.state != "rise":
						pts += 1.0
						if a.world.distance_to(b.world) < 0.45:
							close += 1
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	_line(r.ending == "sealed", "held %.0f s, its guardian beaten, sealed: %s; %d fallen" % [r.held, r.ending, r.kills])
	_line(most <= Play.AT_ONCE + 1, "never more than %d on their feet (%d)" % [most, Play.AT_ONCE])
	_line(wide <= Play.MOST + 0.01, "never wider than %.1f tiles" % wide)
	_line(pts == 0.0 or close / pts < 0.01, "standing in one another: %d of %d pairs looked at" % [close, int(pts)])
	_line(names_over == 0, "names lying over each other: %d of %d pairs looked at" % [names_over, names_n])
	await _as_it_was(r)
	await M._wait(0.6)
	if M._arg("calm") == "1" and r.ending != "sealed":
		await M._wait(3.0)
		print("RIFT FILM to %d" % Engine.get_process_frames())
		return
	# (for a film he stops as he has broken it, so that what it held is seen lying there)
	var calm: bool = M._arg("calm") == "1"
	var ok: bool = await _walk_to(r.at if calm else r.at + Vector2(0.4, 0.5), 1.5 if calm else 1.0, 8.0)
	await M._wait(2.0)
	var got: Array = M.loot._drops.slice(mini(drops0, M.loot._drops.size())).map(func(q): return str(q["kind"]))
	_line(ok and r.phase == "done", "the chest opened: %s lie by it; carried: %d" % [", ".join(got), M.loot.bag.size() if "bag" in M.loot else -1])
	print("RIFT FILM to %d" % (Engine.get_process_frames() + 45))
	var plain: float = r._plain["xp"]
	print("RIFT     he: level %d, life %.0f; lost %.0f in all, at the least %.0f%% of it left, %d flasks drunk, %s; words %d to %d" % [lv, h.max_life, hurt, low * 100.0, flasks, "alive" if h.alive else "FALLEN", words0, M.loot.words.values().reduce(func(a, b): return a + b, 0)])
	await M._wait(1.5 if M._arg("calm") == "1" else 0.0)
	print("RIFT     what it paid: level %d to %d, experience %.0f to %.0f; a plain one here gives %.0f" % [lv, M.loot.level, xp0, M.loot.xp, plain])
	await M._wait(1.5)


## The floor as it was: its tiles, its look's things; nothing of what came out left.
func _as_it_was(r) -> void:
	_line(r._was.is_empty(), "the floor's own ground given back (%d tiles still ice)" % r._was.size())
	var left: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.pack_id == 991000).size()
	_line(left == 0 and r.look == null and r.figs == null, "nothing of it left: %d of its own, its pictures let go of (%s)" % [left, r.figs == null])
	var marks: int = M._monsters.perils.list.filter(func(q): return q.get("src") != null and (not is_instance_valid(q["src"]) or q["src"].get("pack_id") == 991000)).size()
	_line(marks == 0, "no mark of theirs left on the floor (%d)" % marks)
	# (nor any loose picture of theirs, which without the ink's shader would be a dark block)
	var loose: int = M._monsters.stands.get_children().filter(func(q): return q is Sprite2D and q.texture is AtlasTexture and q.texture.atlas is ImageTexture and q.texture.atlas.get_format() == Image.FORMAT_R8).size()
	_line(loose == 0, "no loose picture of theirs left standing (%d)" % loose)
	_line(M.map.walkable(floori(h.world.x), floori(h.world.y)), "he stands on the floor")
	if r.lies != null:
		var shake = r.lies._mats[0].get_shader_parameter("shake")
		_line(shake == null or shake == 0.0, "its stones lie still (their shudder %s)" % [shake])


func _shut(r) -> void:
	Play.pull_for = 0.0
	h.unhurt = true
	_beside(r, 5.0)
	var before: PackedByteArray = M.map.walk.duplicate()
	var cut: PackedByteArray = M.map.cut.duplicate()
	var seen0 := _shown(r)
	if M._arg("part") == "after" and M._arg("film") == "1":
		_alone()
		await M._wait(1.0)
	print("RIFT FILM from %d" % Engine.get_process_frames())
	filming = true
	await M._wait(1.0)
	await _walk_to(r.at, 1.2, 9.0)
	var t := 0.0
	var tiles0 := 0
	while t < 60.0 and r.phase != "done":
		t += DT
		# (he fights the first seconds, then only runs round)
		if r.phase == "open" and r.held < 4.0:
			_hand()
		elif r.phase == "open":
			h.auto_attack = false
			h.auto_whirl = false
			var a: float = t * 0.9
			var p: Vector2 = r.at + Vector2.from_angle(a) * maxf(0.4, r.R() - 1.6)
			h.auto_dir = Iso.to_screen(p.x - h.world.x, p.y - h.world.y).normalized()
		else:
			h.auto_dir = Vector2.ZERO
		tiles0 = maxi(tiles0, r._was.size())
		for q in [[2.4, "small"], [1.3, "last"]]:
			if r.phase == "open" and r.held > 3.0 and r.R() < q[0] and not said.has(q[1]):
				said[q[1]] = true
				await _snap("m_" + q[1])
		if r.phase == "snapping" and r.t > 0.1 and int(r.t * 30) % 4 == 0 and r.t < 0.7:
			await _snap("m_snap_%02d" % int(r.t * 30))
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	print("RIFT FILM shut by %d" % Engine.get_process_frames())
	_line(r.ending == "shut" and r._chest == null, "left alone it shut after %.0f s: %s, no chest" % [r.held, r.ending])
	# (what barrels and urns the ripping smashed are open floor from then on, as when he breaks them himself)
	var smashed := 0
	for p in M.map.props:
		var i: int = int(p.get("ty", 0)) * M.map.w + int(p.get("tx", 0))
		if str(p["kind"]) in ["barrel", "urn"] and int(p.get("state", 0)) == 1 and before[i] == 0:
			before[i] = 1
			smashed += 1
	_line(M.map.walk == before and M.map.cut == cut, "the floor's ground is as it was (%d tiles had been ice over no floor; %d barrels and urns smashed as it ripped)" % [tiles0, smashed])
	await _as_it_was(r)
	var s1 := _shown(r)
	_line(s1 >= seen0 - smashed, "what the floor stands there is seen again: %d before, %d after" % [seen0, s1])
	await M._wait(1.5)


## (`--film=1`: he only steps aside and looks at it.) A box round them on the glass, ten seconds long.
func _after(r) -> void:
	if M._arg("film") == "1":
		await _walk_to(r.at + Vector2(1.0, 5.0), 0.6, 4.0)
		await M._wait(9.0)
		return
	_beside(r, 6.5)
	h.unhurt = true
	_alone()
	await M._wait(1.5)
	# (where they lie, on the glass: he stands still, so does the picture)
	var L = r.lies
	var o: Vector2 = L.get_global_transform_with_canvas().origin
	var k: float = L.get_global_transform_with_canvas().get_scale().x
	var box := Rect2i(Vector2i(o - Vector2(120, 66) * k), Vector2i(Vector2(240, 132) * k))
	var was: Image = null
	var most := 0
	var all := 0
	var n := 0
	for f in 300:
		await RenderingServer.frame_post_draw
		if f % 3 != 0:
			continue
		var now: Image = M.get_viewport().get_texture().get_image()
		now = now.get_region(box.intersection(Rect2i(Vector2i.ZERO, now.get_size())))
		now.convert(Image.FORMAT_L8)
		if f == 0 or f == 297:
			await _snap("after_%d" % (0 if f == 0 else 1))
		if was != null:
			var a := was.get_data()
			var b := now.get_data()
			var d := 0
			for i in range(0, a.size(), 2):
				if absi(a[i] - b[i]) > 14:
					d += 1
			most = maxi(most, d)
			all += d
			n += 1
		was = now
	var shake: float = L._mats[0].get_shader_parameter("shake") if L._mats[0].get_shader_parameter("shake") != null else 0.0
	_line(shake == 0.0 and float(all) / n < 200.0, "ten seconds after it shut, where its stones lie: %.1f dots of %d change from one look to the next, %d at the most; its shudder left at %.2f" % [float(all) / n, was.get_width() * was.get_height() / 2, most, shake])


## The level's own crowds taken off it.
func _alone() -> void:
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.take_off(m)
	# (a pool of fire of theirs burns on for a while, on the stones as anywhere)
	M._monsters.perils.clear()


func _shown(r) -> int:
	var near := {}
	for y in range(floori(r.at.y) - 8, floori(r.at.y) + 9):
		for x in range(floori(r.at.x) - 8, floori(r.at.x) + 9):
			near[y * M.map.w + x] = true
	var n := 0
	var S: Dictionary = M.look.stands_on(near) if M.look != null else {}
	for t in S:
		n += S[t].filter(func(q): return q.visible).size()
	return n


func _until(what: Callable, most: float) -> bool:
	var t := 0.0
	while t < most:
		if what.call():
			return true
		await M.get_tree().process_frame
		t += DT
	return what.call()


## Opened, and fought a moment.
func _opened(r, secs: float) -> bool:
	_beside(r, 3.0)
	await M._wait(0.8)
	await _walk_to(r.at, 1.2, 9.0)
	await _until(func(): return r.phase == "open", 6.0)
	if r.phase != "open":
		print("RIFT     (not opened: %s, he %.1f from it, figures %s, his way %s)" % [r.phase, h.world.distance_to(r.at), r.figs.whole() if r.figs != null else "-", h.auto_dir])
	var t := 0.0
	while t < secs and r.phase == "open" and h.alive:
		_hand()
		t += DT
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	return r.phase == "open"


## `--part=rest`: a tap on the shimmer; the app put away in the middle; the game brought back onto the floor; an endless level; his death in it.
func _rest(where: String) -> void:
	h.unhurt = true
	# A TAP
	var r = M.rift
	_beside(r, 5.0)
	# (the shimmer on the right of the screen, where a tap is a tap: the left is the stick's)
	for a in 24:
		var q: Vector2 = r.at + Vector2.from_angle(a * TAU / 24.0) * 4.0
		if M.map.fits(q.x, q.y, 0.4) and Iso.to_screen(r.at.x - q.x, r.at.y - q.y).x > 60.0 and M._monsters.sees(q, r.at):
			h.world = q
			h.home = q
			break
	await M._wait(1.0)
	M._touch.on = true
	M._touch.set_process(true)
	var p: Vector2 = M._touch.to_view(r.at) * 2.0 - Vector2(0, 60)
	print("RIFT     before the tap: mini '%s'" % M._mini.open)
	M._touch._down(3, p / 2.0)
	M._touch._up(3)
	print("RIFT     after it: tap %s, mini '%s'" % [M._touch._tap, M._mini.open])
	var went: bool = await _until(func(): return r.phase in ["ripping", "open"], 6.0)
	if not went:
		print("RIFT     mini %s talents %s" % [M._mini.open if M._mini != null else "-", M.get("_talents_page")])
		print("RIFT     (he is %.1f from it, his way %s, pace %s, held %s, paused %s, the gear %s, errand %s, touch on %s, at %s of %s)" % [h.world.distance_to(r.at), h.auto_dir, h.scene_pace, h.held, M.get_tree().paused, M._inv.visible if M._inv != null else "-", M._touch.errand, M._touch.on, p, M.get_viewport().get_visible_rect().size])
		if DisplayServer.get_name() != "headless":
			await _snap("tap")
	_line(went, "a tap on the shimmer from 5 tiles: he walks to it and it opens (%s; asked %s)" % [r.phase, M._touch.asked])
	M._touch.set_process(false)
	await _until(func(): return r.phase == "open" and r.held > 3.0, 6.0)
	# THE APP PUT AWAY
	r.notification(Node.NOTIFICATION_APPLICATION_PAUSED)
	r.notification(Node.NOTIFICATION_APPLICATION_RESUMED)
	_line(r.phase == "snapping", "the app put away and brought back in the middle of it: it shuts (%s)" % r.phase)
	await _until(func(): return r.phase == "done", 4.0)
	await _as_it_was(r)
	# THE GAME BROUGHT BACK from its save, in the middle of another
	await _go(where, 3)
	r = M.rift
	var was: bool = await _opened(r, 2.0)
	var run: Dictionary = preload("res://scripts/save.gd").run_of(M)
	var text := JSON.stringify(run)
	Play.sure = false
	var v: Dictionary = run.get("visit", {})
	M.visit_keep = {"place": str(v.get("place", "")), "seed": int(v.get("seed", -1)), "layout": str(v.get("layout", ""))}
	M.go_to(where, "start")
	await M._wait(2.5)
	_line(was and str(v.get("place", "")) == where and not text.contains("winterwolf") and M.rift == null, "brought back from a save made in the middle: the same floor (%s, visit %s), none on it" % [v.get("place", "-"), v.get("seed", "-")])
	_line(h.get_node_or_null("Him") == null and h.get_children().filter(func(q): return q.get_script() == Play.Him).is_empty(), "his rim gone with it")
	Play.sure = true
	# HE GOES HOME in the middle of it
	await _go(where, 6)
	r = M.rift
	await _opened(r, 3.0)
	M.go_to("town", "start")
	await M._wait(3.0)
	_line(M.is_home(M.place) and M.rift == null and not is_instance_valid(r), "home in the middle of it: he is in %s, and it is gone" % M.place)
	_line(h.get_children().filter(func(q): return q.get_script() == Play.Him).is_empty() and M._monsters.list.filter(func(m): return is_instance_valid(m) and m.pack_id == 991000).is_empty(), "nothing of it on him or about him there")
	# AN ENDLESS LEVEL
	M.endless = 6
	M.endless_floor = 8
	M.in_endless = true
	Play.place_for = ""
	await _go("floor8", 4)
	r = M.rift
	_line(r != null, "an endless level (6, made of floor 8): laid, %s" % (r.place if r != null else "-"))
	if r != null:
		var plain: float = r._plain["life"]
		var ok: bool = await _opened(r, 5.0)
		var small: Array = r.out.filter(func(o): return o["gives"] == "small").map(func(o): return o["m"].max_life)
		_line(ok and not small.is_empty() and small[0] > plain, "opened there: one of its small ones has %.0f life, a plain one on floor 8's file %.0f; the level's strength on them" % [small[0] if not small.is_empty() else 0.0, plain])
		r._snap()
		await _until(func(): return r.phase == "done", 4.0)
		await _as_it_was(r)
	M.in_endless = false
	# HIS DEATH IN IT
	await _go(where, 5)
	r = M.rift
	await _opened(r, 1.5)
	h.unhurt = false
	h.hurt_by(99999.0, "phys", [], {}, null, h.world, true)
	var fell: bool = await _until(func(): return not h.alive, 2.0)
	var card: bool = await _until(func(): return M._mini != null and M._mini.open == "death", 8.0)
	var pull0: float = r.R() if is_instance_valid(r) else 0.0
	_line(fell and card, "he falls in it: the card comes up; the ice draws in without him (%.1f tiles)" % pull0)
	# (a test hero's card begins the game again, and this check with it: pressed only for one who is not)
	if M.trial == 0:
		M._mini._press("death")
		await M._wait(4.0)
		_line(h.alive and M.rift == null and M.is_home(M.place), "he wakes in %s, nothing of it about him" % M.place)


## Played `--runs=N` times over, without pictures (run it `--headless`): how often he holds it, how it went.
func _sims(where: String) -> void:
	var n := maxi(1, int(M._arg("runs")))
	var won := 0
	var fell := 0
	var says: Array = []
	var pulls: PackedStringArray = M._arg("pull").split(",", false)
	for i in n:
		if not pulls.is_empty():
			Play.pull_for = float(pulls[i % pulls.size()])
		if i > 0:
			h.life = h.max_life
			M.loot.potions = 3
			M.visit_seed = -1
			await _go(where, i)
		var r = M.rift
		if r == null:
			continue
		h.unhurt = false
		# (the floor's own monsters are no part of it, and what is only seen is not worked out: the runs are as they would be, sooner)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss and m.pack_id != 991000:
				M._monsters.take_off(m)
		for q in [M._hud, M._mini, M.look, M._monsters.fx]:
			if q != null and is_instance_valid(q) and M._arg("whole") != "1" and q != M._monsters.fx:
				q.process_mode = Node.PROCESS_MODE_DISABLED
		_beside(r, 4.0)
		var t := 0.0
		var lo := 9.0
		var hi := 0.0
		var turns := 0
		var was := 0.0
		var way := 0
		var flasks := 0
		var held_r := 0.0
		var hurt := 0.0
		var had: float = h.life
		var chief_at := -1.0
		while t < 160.0 and not r.phase in ["chest", "done"] and h.alive:
			t += DT
			if r.phase == "shimmer":
				h.auto_dir = Iso.to_screen(r.at.x - h.world.x, r.at.y - h.world.y).normalized()
				if t > 6.0:
					# (caught on a thing that stands in his straight way: set down by it)
					h.world = r.at + Vector2(0.8, 0.0)
			elif r.phase in ["open", "chief"]:
				_hand()
			else:
				h.auto_dir = Vector2.ZERO
			if h.life < had:
				hurt += had - h.life
			had = h.life
			if h.life < h.max_life * 0.4 and M.loot.potions > 0:
				M.loot.drink()
				flasks += 1
			if r.phase == "open" and r.held > 2.0:
				lo = minf(lo, r.R())
				hi = maxf(hi, r.R())
				if absf(r.R() - was) > 0.5:
					var w := 1 if r.R() > was else -1
					if w != way:
						turns += 1
					way = w
					was = r.R()
			if r.phase == "chief" and chief_at < 0.0:
				chief_at = r.held
				held_r = r.R()
			await M.get_tree().process_frame
		var end: String = "FELL" if not h.alive else r.ending
		won += 1 if end == "sealed" else 0
		fell += 1 if end == "FELL" else 0
		says.append("%s %.0fs k%d R%.1f-%.1f turns%d hurt%.0f%% fl%d wolf%.0fs" % [end, r.held, r.kills, lo, hi, turns, hurt / h.max_life * 100.0, flasks, r.held - chief_at if chief_at >= 0.0 else 0.0])
		print("RIFT SIM  .. %s %s at %.0f s of the clock" % [h.cls, says[-1], Time.get_ticks_msec() / 1000.0])
		printerr("RIFTCSV %s,%s,%s,%s,%.2f,%s,%.1f,%d,%.1f,%.1f,%.0f" % [h.cls, where, r.place, hand, r.his_pull(), end, r.held, r.kills, lo, r.held - chief_at if chief_at >= 0.0 else -1.0, hurt / h.max_life * 100.0] + " %d ms, %d frames" % [Time.get_ticks_msec(), Engine.get_process_frames()])
		if not h.alive:
			# (up again for the next: only the count is wanted)
			h.revive(0.0)
		h.auto_attack = false
		h.auto_whirl = false
	print("RIFT SIM %s %s (%s) level %d life %.0f: held %d of %d%s | %s" % [h.cls, where, Play.place_for, M.loot.level, h.max_life, won, says.size(), ", FELL" if fell > 0 else "", " | ".join(says)])


func _frames(r) -> void:
	_strong()
	_beside(r, 4.0)
	await M._wait(1.2)
	await _snap("m_shimmer")
	await _walk_to(r.at, 1.2, 9.0)
	print("RIFT     he is %.1f from it; its figures %s whole %s" % [h.world.distance_to(r.at), r.figs.figs.keys() if r.figs != null else "-", r.figs != null and r.figs.whole()])
	var w := 0
	while r.phase == "shimmer" and w < 300:
		w += 1
		await M.get_tree().process_frame
	for i in 30:
		await _snap("frames/%02d" % i)
	var want := {"open": 5.0, "held": 12.0}
	var t := 0.0
	var took := {}
	var chief_t := 0.0
	while t < 90.0 and r.phase != "done":
		t += DT
		if r.phase in ["open", "chief"]:
			_hand()
		for k in want:
			if r.phase == "open" and r.held > want[k] and not took.has(k):
				took[k] = true
				await _snap("m_" + k)
		if r.phase == "chief":
			chief_t += DT
			for q in [0.45, 0.9, 1.3, 1.7, 2.1, 4.0, 6.0]:
				if chief_t > q and not took.has("c%s" % q):
					took["c%s" % q] = true
					await _snap("m_chief_%s" % q)
		if r.phase == "sealing" and r.R() < 3.0 and not took.has("seal"):
			took["seal"] = true
			await _snap("m_seal")
		if r._chest != null and not took.has("line"):
			took["line"] = true
			await M.get_tree().process_frame
			await _snap("m_line")
		if r.phase == "chest" and not took.has("chest"):
			took["chest"] = true
			await _snap("m_chest")
			break
		await M.get_tree().process_frame


## THE LOOK, for its stills: the crack before it opens, torn wide with its crowd, him at the rim, and shut (look_<n>.png).
func _look_at(r) -> void:
	h.unhurt = true
	_beside(r, 3.2)
	await M._wait(9.0)
	M.loot.msgs.clear()
	await _snap("look_crack")
	h.auto_dir = Vector2.ZERO
	await _walk_to(r.at, 1.2, 9.0)
	await _until(func(): return r.phase == "open", 6.0)
	for k in 4:
		await M._wait(0.12)
		await _snap("look_opens_%d" % k)
	var t := 0.0
	while t < 5.0:
		_hand()
		r.look.R = maxf(r.look.R, 5.6)
		# (he keeps to its middle, so that all of it is in the picture)
		if h.world.distance_to(r.at) > 1.4:
			h.world = r.at + (h.world - r.at).normalized() * 1.4
		t += DT
		await M.get_tree().process_frame
	await _snap("look_open")
	# (him outside it, in its light)
	r._lull = 99.0
	r._queue = []
	h.auto_attack = false
	h.auto_whirl = false
	var best := Vector2.ZERO
	for k in 24:
		var p: Vector2 = r.at + Vector2.from_angle(k * TAU / 24.0) * 8.0
		if M.map.fits(p.x, p.y, 0.4) and (best == Vector2.ZERO or Iso.to_screen(p.x - r.at.x, p.y - r.at.y).x < Iso.to_screen(best.x - r.at.x, best.y - r.at.y).x):
			best = p
	if best != Vector2.ZERO:
		h.world = best
	h.auto_dir = Vector2.ZERO
	t = 0.0
	while t < 1.6:
		r.look.R = 5.6
		t += DT
		await M.get_tree().process_frame
	await _snap("look_outside")
	r._melt_all()
	r.ending = "sealed"
	r._to("sealing")
	h.world = r.at + Vector2(-2.6, 0.4)
	await _until(func(): return r.has_meta("sealed_at"), 6.0)
	for k in 5:
		await _snap("look_shuts_%d" % k)
		await M._wait(0.3)
	await _until(func(): return r.phase == "chest", 6.0)
	await M._wait(1.0)
	await _snap("look_shut")


## THE MOTION, picture by picture (mo_<what>_<frame>.png; with `--hold=4` its guardian soon): the opening, the climbing in, its guardian's
## coming, and the end: won, or with `--lose=1` lost.
func _motion(r) -> void:
	h.unhurt = true
	_beside(r, 3.0)
	await M._wait(8.0)
	M.loot.msgs.clear()
	h.auto_dir = Vector2.ZERO
	await _walk_to(r.at, 1.2, 9.0)
	await _until(func(): return r.phase == "ripping", 6.0)
	h.auto_dir = Vector2.ZERO
	for f in 72:
		if f % 4 == 0 or (f > 16 and f < 34 and f % 2 == 0):
			await _snap("mo_open_%02d" % f)
		await M.get_tree().process_frame
	h.world = r.at
	var t := 0.0
	while r.phase == "open" and t < 40.0:
		r.look.R = maxf(r.look.R, 4.6)
		if h.world.distance_to(r.at) > 1.2:
			h.world = r.at
		_hand()
		h.auto_dir = Vector2.ZERO
		if M._arg("lose") == "1" and t > 2.0:
			r._snap()
		t += DT
		await M.get_tree().process_frame
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if r.phase == "chief":
		h.world = r.at + Vector2(0.8, 0.8)
		await M._wait(0.05)
		for f in 90:
			if f % 6 == 0:
				await _snap("mo_chief_%02d" % f)
			await M.get_tree().process_frame
		r.chief.damage(1.0e9)
		await M.get_tree().process_frame
	var f := 0
	while f < 220 and not r.phase in ["chest", "done"]:
		if f % (4 if M._arg("lose") == "1" else 12) == 0:
			await _snap("mo_end_%03d" % f)
		f += 1
		await M.get_tree().process_frame


## Its guardian alone with him, who only stands where it can strike him: what each blow of its costs him.
func _blow(r) -> void:
	h.unhurt = true
	await _opened(r, 0.6)
	r._queue = []
	for o in r.out:
		r._melts(o["m"])
	r.out = []
	# (nor any of the floor's own, who might come by)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.take_off(m)
	var c = r._make(r.P["chief"], r.at + Vector2(2.6, 0.0))
	h.unhurt = false
	h.home = h.world
	# (his barrier is his too: it takes a blow before his life does)
	var had: float = h.life + h.barrier
	var costs: Array = []
	for f in 1500:
		r._queue = []
		r._lull = 99.0
		r.held = 2.0
		r.look.R = 6.0
		c.life = c.max_life
		# (three tiles before it: under the giant's pillar, in the wolf's reach)
		var d: Vector2 = h.world - c.world
		if c.state != "act":
			var to: Vector2 = c.world + d.normalized() * 2.6 - h.world
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() > 0.4 else Vector2.ZERO
		else:
			h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
		if h.life + h.barrier < had - 1.0:
			costs.append((had - h.life - h.barrier) / h.max_life)
			h.life = h.max_life
		had = h.life + h.barrier
		if costs.size() >= 6:
			break
	_line(not costs.is_empty() and costs.min() >= 0.2 and costs.max() <= 0.345, "%s, %s on %s: a blow of its costs him %s of his life" % [r.P["chief"]["name"], h.cls, M.place, ", ".join(costs.map(func(q): return "%.0f%%" % (q * 100.0)))])


## Three of the great ones of a kind and its guardian, crowding him: no name over another, frame by frame (names_<n>.png).
func _names(r) -> void:
	h.unhurt = true
	await _opened(r, 0.6)
	r._queue = []
	for k in 3:
		r._make(r.P["rare"], r.at + Vector2.from_angle(k * 2.1) * 1.6)
	var n := 0
	var over := 0
	var said_n := 0
	for f in 300:
		r._queue = []
		r.held = 2.0
		r.look.R = 6.0
		if f == 120:
			# (coming, a moment, as in the game: its name is shown once it is here)
			var c = r._make(r.P["chief"], r.at + Vector2(2.0, 0.0))
			c.state = "rise"
			c._t = 0.2
		await RenderingServer.frame_post_draw
		var N: Array = r.out.map(func(o): return o["m"]).filter(func(m): return is_instance_valid(m) and m.name_shown())
		for i in N.size():
			for j in range(i + 1, N.size()):
				n += 1
				var a: Rect2 = N[i].name_view_box()
				var b: Rect2 = N[j].name_view_box()
				if a.intersects(b):
					over += 1
					if said_n < 6:
						said_n += 1
						print("RIFT     frame %d: %s %s over %s %s (lifts %.0f, %.0f)" % [f, N[i].title, a, N[j].title, b, N[i]._nlift, N[j]._nlift])
						await _snap("names_bad_%d" % said_n)
		if f in [60, 100, 200, 280]:
			await _snap("names_%d" % f)
	_line(n > 0 and over == 0, "names lying over each other: %d of %d pairs looked at" % [over, n])


## The chest alone: shut, giving, burst, open, its line said.
func _chest_alone(r) -> void:
	h.unhurt = true
	_beside(r, 4.0)
	r.rip.queue_free()
	r.rip = null
	r._chest = Play.Chest.new()
	r._chest.place = r.place
	r._chest.position = Iso.to_screen(r.at.x, r.at.y)
	M._monsters.stands.add_child(r._chest)
	r._to("chest")
	await M._wait(0.8)
	await _snap("chest_%s_0" % r.place)
	var n0: int = M.loot._drops.size()
	h.auto_dir = Vector2.ZERO
	while r._chest.breaking < 0.0:
		h.auto_dir = Iso.to_screen(r.at.x - h.world.x, r.at.y - h.world.y).normalized()
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	var k := 1
	for w in [0.2, 0.5, 0.68, 0.78, 1.0, 1.5]:
		while r._chest.breaking >= 0.0 and r._chest.breaking + r._chest._opened < w:
			await M.get_tree().process_frame
		await _snap("chest_%s_%d" % [r.place, k])
		k += 1
	await M._wait(1.0)
	_line(r.phase == "done" and M.loot._drops.size() > n0, "it held: %s" % r._strip.text)
	h.auto_dir = Iso.to_screen(r.at.x - h.world.x, r.at.y - h.world.y).normalized()
	await M._wait(1.0)
	h.auto_dir = Vector2.ZERO
	_line(h.world.distance_to(r.at) > Play.CHEST_R - 0.15, "he does not walk through it (%.2f tiles from its middle)" % h.world.distance_to(r.at))


func _draws() -> Array:
	var most := 0
	var ms := 0.0
	var n := 60
	for i in n:
		await RenderingServer.frame_post_draw
		most = maxi(most, int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)))
		ms += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
	return [most, ms / n, float(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)) / 1e6]


func _cost(r) -> void:
	h.unhurt = true
	# (the floor's own worst: its fullest dozen packs, he among them)
	var worst := [0, 0.0, 0.0]
	var spots: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss).map(func(m): return [M._monsters.list.filter(func(o): return is_instance_valid(o) and o.world.distance_to(m.world) < 9.0).size(), m.world])
	spots.sort_custom(func(a, b): return a[0] > b[0])
	for q in spots.slice(0, 40).filter(func(q): return true):
		if spots.find(q) % 10 == 0:
			h.world = q[1]
			await M._wait(1.0)
			var g: Array = await _draws()
			if g[0] > worst[0]:
				worst = g
	# (near, but its own pictures not yet read: what the place holds without it)
	r.set_process(false)
	_beside(r, 4.0)
	await M._wait(1.5)
	var bare: Array = await _draws()
	print("RIFT COST  the same place, its pictures not read: %.0f MB" % bare[2])
	r.set_process(true)
	await M._wait(1.5)
	var none: Array = await _draws()
	# (the longest frame, the game's own work and the whole of it: beside it, near it as its pictures are read, and through its opening)
	var worst_of := func(until: Callable) -> Array:
		var a := 0.0
		var b := 0.0
		var t0 := Time.get_ticks_usec()
		var n := 0
		while not until.call(n):
			await RenderingServer.frame_post_draw
			var t1 := Time.get_ticks_usec()
			if n > 1:
				a = maxf(a, Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
				b = maxf(b, (t1 - t0) / 1000.0)
			t0 = t1
			n += 1
		return [a, b]
	var calm: Array = await worst_of.call(func(n): return n > 90)
	h.world = r.at + Vector2(1.0, 0.0)
	var opens: Array = await worst_of.call(func(n): return r.phase == "open" and r.held > 3.0 or n > 400)
	print("RIFT COST  the longest frame on this machine, no graphics card: beside it %.0f ms of the game's own, %.0f in all; its opening and first 3 s %.0f and %.0f" % (calm + opens))
	var open: Array = await _draws()
	print("RIFT COST  the floor's own worst: %d draws, %.1f ms of the game's own a frame, %.0f MB of pictures" % worst)
	print("RIFT COST  the same place, none:  %d draws, %.1f ms, %.0f MB" % none)
	print("RIFT COST  open, %d on their feet: %d draws, %.1f ms, %.0f MB" % ([r.out.size()] + open))
	var t0 := Time.get_ticks_usec()
	for i in 100:
		r._process(0.0)
		r.look._process(0.0)
	print("RIFT COST  its own rules a frame, %d on their feet: %.2f ms on this machine" % [r.out.size(), (Time.get_ticks_usec() - t0) / 100000.0])
	var side: Vector2 = Iso.to_screen(9.4, 0) * 0.0 + Vector2(9.4 * sqrt(2.0) * 64.0, 9.4 * sqrt(2.0) * 32.0) * clampf((r.R() + 2.3) / 9.4, 0.0, 1.0)
	print("RIFT COST  its ground's quad at %.1f tiles %d by %d dots, %.0f%% of a 1266 by 585 screen; at the most, 7.5 tiles, 851 by 425, 49%%" % [r.R(), side.x, side.y, 100.0 * side.x * side.y / (1266.0 * 585.0)])


## Where it is dealt: floors 1 to 20, a dozen visits each, laid on the floor's map alone.
func _deal() -> void:
	Play.sure = false
	var had := 0
	var seeds := 3000
	for s in seeds:
		if absi(hash("rift %d %s" % [s, "floor8"])) % Play.ONE_IN == 0:
			had += 1
	_line(absf(float(had) / seeds - 1.0 / Play.ONE_IN) < 0.03, "one visit in %.1f of %d" % [float(seeds) / had, seeds])
	_line(not Play.allowed(1, false, 0) and not Play.allowed(2, false, 1) and Play.allowed(3, false, 2) and Play.allowed(1, false, 2) and Play.allowed(2, false, 5) and Play.allowed(1, true, 0),
		"none on floors 1 and 2 the first time through; from floor 3 on, and there after he has come so far")
	for f in [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 16]:
		var where := "floor%d" % f
		if not M.has_floor(f):
			continue
		M.go_to(where, "start")
		for i in 200:
			if M.place == where and not M._going and M.map != null and int(M.map.depth) == f:
				break
			await M.get_tree().process_frame
		var n := 0
		var full := 0
		var share := 0.0
		var worst := 0.0
		var near := 1e9
		var end := 1e9
		var ends: Array = []
		var tries := 5
		for s in tries:
			var rp := Play.new()
			rp.main = M
			rp.map = M.map
			rp.hero = h
			rp.monsters = M._monsters
			rp.loot = M.loot
			rp.sfx = M.sfx
			M._place.add_child(rp)
			var t0 := Time.get_ticks_usec()
			var ok: bool = await rp.lay(M.floor_mdata, 100 + s)
			worst = maxf(worst, (Time.get_ticks_usec() - t0) / 1000.0)
			if ok:
				n += 1
				full += 1 if rp.whole else 0
				share += rp.share_floor
				near = minf(near, rp.at.distance_to(M.map.start))
				ends = rp.ends()
				for q in ends + M.floor_mdata.get("monsters", []).filter(func(o): return bool(o.get("boss", false))).map(func(o): return Vector2(float(o["x"]), float(o["y"]))):
					end = minf(end, rp.at.distance_to(q))
			rp.free()
		print("RIFT     floor %2d (%s): a place in %d of %d; all floor in %d, of the circle %.0f%% floor; never nearer than %.0f to the way in, %.0f to the floor's end or its boss (%d such places); %.0f ms at most" % [f, M.files_of(where), n, tries, full, 100.0 * share / maxi(1, n), near, end, ends.size(), worst])
		_line(n == 0 or end >= 10.0, "floor %d: never within ten tiles of its end" % f)
	_line(true, "dealt")
