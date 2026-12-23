## WHAT THE GAME HOLDS IN PICTURES, PLACE BY PLACE (docs/audit/2026-12-23/memory/MEMORY.md). Reads only: nothing of the game is changed.
##   --only=memheld --shots=<dir>     WS_HELD="town rim floor3 endless cards" the places (all of them if not given); WS_HELD_WALK the
##       most seconds walked on each floor (60); WS_HELD_FIGHT the seconds fought with its boss (30; 0: none).
##   --only=memtruth --shots=<dir>    whether the engine's count of a picture is the memory it takes: forty pictures of 2048 x 2048 made,
##       the process's own memory and the engine's count before and after; at four bytes a dot, two and one.
##   --only=memformats --shots=<dir> WS_FORMATS=<the folder tools/sheet_formats.py wrote>: the time to take each sheet in, four ways.
##       WS_HELD_WHOLE=1: a boss's life left as the fight has it (else brought down evenly, so that all his forms are met).
##       WS_HELD_STAND=1: no fight: the hero stands by the boss, unhurt, that long.
##       WS_HELD_LEFT=1: each boss's floor left for the next, and what is still held of him there said ("LEFT").
## The true bytes: every picture file of the game the engine now has in hand (ResourceLoader.has_cached), its width x height x the
## bytes a dot of its own format. What is made while the game runs (light maps, the fog, letters) is not in it.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Profile := preload("res://scripts/check_boss_profile.gd")
const BYTES := {Image.FORMAT_L8: 1, Image.FORMAT_LA8: 2, Image.FORMAT_R8: 1, Image.FORMAT_RG8: 2, Image.FORMAT_RGB8: 3, Image.FORMAT_RGBA8: 4}

var M
var h
var dir := ""
var files: Array[String] = []
var size_of := {}
var out: Array = []


func _put(s: String) -> void:
	print("HELD " + s)
	out.append(s)


func _list(at: String) -> void:
	for f in DirAccess.get_files_at(at):
		if f.ends_with(".import") and (f.get_basename().get_extension() in ["png", "webp"]):
			files.append(at + "/" + f.get_basename())
		elif f.ends_with(".ink"):
			# (a packed sheet, told by its PNG's name, which a build may no longer have: ink.gd)
			var png := at.replace("res://assets/ink", "res://assets") + "/" + f.get_basename() + ".png"
			if not ResourceLoader.exists(png):
				files.append(png)
	for d in DirAccess.get_directories_at(at):
		_list(at + "/" + d)


## (the process's own memory, MB: held now, and the most it has held)
static func rss() -> Vector2:
	var o: Array = []
	OS.execute("grep", ["-E", "VmRSS|VmHWM", "/proc/%d/status" % OS.get_process_id()], o)
	var r := RegEx.create_from_string("(VmHWM|VmRSS):\\s+(\\d+)")
	var v := Vector2.ZERO
	for m in r.search_all(str(o[0]) if not o.is_empty() else ""):
		if m.get_string(1) == "VmRSS":
			v.x = float(m.get_string(2)) / 1024.0
		else:
			v.y = float(m.get_string(2)) / 1024.0
	return v


static func engine() -> float:
	return Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0


## {file: bytes} of all in hand.
func held() -> Dictionary:
	var by := {}
	for png in files:
		# (its packed file, where there is one and they are used: ink.gd)
		var p := png
		if not ResourceLoader.has_cached(p):
			p = Ink.path(png)
		if ResourceLoader.has_cached(p):
			if not size_of.has(p):
				var t = ResourceLoader.load(p)
				if not (t is Texture2D):
					continue
				var fm := RenderingServer.texture_get_format((t as Texture2D).get_rid())
				size_of[p] = t.get_width() * t.get_height() * int(BYTES.get(fm, 4))
			by[p] = size_of[p]
	return by


static func sum(by: Dictionary) -> float:
	var n := 0
	for k in by:
		n += int(by[k])
	return n / 1048576.0


## A file's figure or folder: monsters/<figure>, heroes/<look>, looks/<place>'s sheets or its ground, colossus, any other folder.
static func family(p: String) -> String:
	var rel := p.trim_prefix("res://assets/ink/").trim_prefix("res://assets/")
	var top := rel.get_slice("/", 0)
	var f := rel.get_file().get_basename()
	if top == "monsters" or top == "heroes":
		return top + "/" + RegEx.create_from_string("-\\d+$").sub(f, "")
	if top == "looks":
		return "looks/" + RegEx.create_from_string("_g_.*$").sub(f, " ground") if f.contains("_g_") else "looks/" + RegEx.create_from_string("[-_]?\\d+$").sub(f, "")
	return top


func row(label: String, by: Dictionary, eng: float) -> void:
	var fam := {}
	var num := {}
	for p in by:
		var k := family(p)
		fam[k] = int(fam.get(k, 0)) + int(by[p])
		num[k] = int(num.get(k, 0)) + 1
	var keys := fam.keys()
	keys.sort_custom(func(a, b): return fam[a] > fam[b])
	var r := rss()
	_put("%s | files %.0f MB | engine %.0f MB | process %.0f MB" % [label, sum(by), eng, r.x])
	_put("    " + ", ".join(PackedStringArray(keys.slice(0, 10).map(func(k): return "%s %.0f (%d)" % [k, fam[k] / 1048576.0, num[k]]))))


var _unread := {}


func _sample(best: Dictionary, label: String) -> void:
	# (a packed sheet shown by something that does not read it: ink.gd unread)
	if Ink.any:
		for u in Ink.unread(M.get_tree().root):
			if not _unread.has(u):
				_unread[u] = true
				print("HELD UNREAD %s: %s" % [label, u])
	var by := held()
	if sum(by) > float(best.get("mb", -1.0)):
		best["mb"] = sum(by)
		best["by"] = by
		best["eng"] = engine()
		best["at"] = label


func _save() -> void:
	var f := FileAccess.open(dir + "/memheld.txt", FileAccess.WRITE)
	f.store_string("\n".join(PackedStringArray(out)) + "\n")
	f.close()


func _walk(place: String, secs: float) -> void:
	var rooms: Array = M.map.rooms if M.map != null else []
	if rooms.is_empty():
		return
	var best := {}
	var t := 0.0
	var k := 0
	var next_at := 0.0
	while t < secs and k < rooms.size():
		await M.get_tree().process_frame
		var dt: float = minf(0.1, M.get_process_delta_time())
		t += dt
		var r: Dictionary = rooms[k]
		var to := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		var way: Vector2 = to - h.world
		if way.length() < 0.8:
			k += 1
			continue
		var next: Vector2 = h.world + way.normalized() * minf(way.length(), h.SPEED * 2.0 * dt)
		if not M.map.walkable(floori(next.x), floori(next.y)):
			next = M._free_near(next)
			if next.distance_to(h.world) < 0.05:
				next = M._free_near(to)
		h.world = next
		h.life = h.max_life
		if t >= next_at:
			next_at = t + 0.5
			_sample(best, "%.0f s in, room %d of %d, (%.0f, %.0f)" % [t, k + 1, rooms.size(), h.world.x, h.world.y])
	if best.has("by"):
		row("%s, the most on the way (%s)" % [place, best["at"]], best["by"], best["eng"])


func _fight(kind: String, f: int, secs: float) -> void:
	if OS.get_environment("WS_HELD_STAND") == "1":
		# (without the profile run's player: the hero set down by him, unhurt, and left standing)
		h.unhurt = true
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.5)
		var him = M._d_boss()
		h.world = M._free_near(him.world + him.face * 4.0)
		him.wake_up()
		await M._wait(secs)
		row("floor%d, stood by %s" % [f, kind], held(), engine())
		return
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = kind
	var best := {}
	var rec := {"n": 0, "t": 0.0, "from": Time.get_ticks_msec(), "keep": -1, "set": -1}
	var tick := func() -> void:
		rec["n"] += 1
		h.life = h.max_life
		var b = P._boss
		if b == null or not is_instance_valid(b):
			rec["from"] = Time.get_ticks_msec()
		else:
			rec["t"] += M.get_process_delta_time()
			# (his life brought down evenly through the fight, so that every form and phase of his is met)
			if OS.get_environment("WS_HELD_WHOLE") != "1":
				b.life = minf(b.life, b.max_life * maxf(0.04, 1.0 - 0.96 * float(rec["t"]) / secs))
			# (a figure held a move at a time lets go by the real clock; this machine is slower than the game's own time, so the wait is
			# made as much longer: what a phone at full speed holds)
			if b.get("art") != null and b.art != null and b.art.lazy:
				if b.art.keep_ms != rec["set"]:
					rec["keep"] = b.art.keep_ms
				var slow: float = clampf((Time.get_ticks_msec() - rec["from"]) / 1000.0 / maxf(0.5, float(rec["t"])), 0.25, 8.0)
				rec["set"] = int(rec["keep"] * slow)
				b.art.keep_ms = rec["set"]
		if rec["n"] % 10 == 0 and P._boss != null and is_instance_valid(P._boss):
			_sample(best, "his fight")
	M.get_tree().process_frame.connect(tick)
	await P._fight("warrior", f, "good", secs)
	M.get_tree().process_frame.disconnect(tick)
	_put("(%s: %.0f s of his fight in %.0f real seconds)" % [kind, rec["t"], (Time.get_ticks_msec() - rec["from"]) / 1000.0])
	if best.has("by"):
		row("floor%d with %s" % [f, kind], best["by"], best["eng"])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	_list("res://assets")
	var walk := float(OS.get_environment("WS_HELD_WALK")) if OS.has_environment("WS_HELD_WALK") else 60.0
	var fight := float(OS.get_environment("WS_HELD_FIGHT")) if OS.has_environment("WS_HELD_FIGHT") else 30.0
	var places: Array = ["town", "gear", "rim", "endless", "final"]
	for k in range(1, 21):
		places.append("floor%d" % k)
	if OS.has_environment("WS_HELD"):
		places = Array(OS.get_environment("WS_HELD").split(" ", false))
	for place in places:
		if place == "cards":
			await cards()
			continue
		if place == "final":
			await _fight("wsboss", 20, fight)
			continue
		if place == "gear":
			M._inv.toggle()
			await M._wait(1.5)
			row("the gear screen, in %s" % M.place, held(), engine())
			M._inv.toggle()
			await M._wait(0.5)
			continue
		if place == "endless":
			if M.endless <= 0:
				M.open_endless(20)
			M.in_endless = true
			M.next_endless()
		else:
			M.go_to(place, "start")
		await M._wait(3.0)
		row("%s, the start" % place, held(), engine())
		await _walk(place, walk)
		if str(place).begins_with("floor") and fight > 0.0:
			var f := int(str(place).substr(5))
			for kind in Profile.FLOOR_OF:
				if int(Profile.FLOOR_OF[kind]) == f and kind != "wsboss":
					await _fight(kind, f, fight)
			h.unhurt = true
			if OS.get_environment("WS_HELD_LEFT") == "1":
				var refs: Array = []
				for x in M._monsters.list:
					if is_instance_valid(x) and x.boss and x.art != null:
						refs.append([str(x.kind), weakref(x), weakref(x.art), weakref(x.h2) if x.h2 is RefCounted else null])
				M.go_to("town", "start")
				await M._wait(4.0)
				for x in refs:
					var fig = x[2].get_ref()
					var own = x[3].get_ref() if x[3] != null else null
					if fig != null or own != null:
						_put("still there: %s himself %s, his figure held by %d, his rules held by %d; orphans %d" % [x[0], x[1].get_ref() != null,
							fig.get_reference_count() - 1 if fig != null else 0, own.get_reference_count() - 1 if own != null else 0, Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)])
				row("LEFT %s, in town" % place, held(), engine())
		_save()
	_save()
	print("MEMHELD DONE")


## (the game stands still behind them: main.gd cards_up)
func cards() -> void:
	var before := held()
	M.cards_up("town")
	for i in 90:
		await M.get_tree().process_frame
	var by := held()
	row("the class cards, with the place behind them", by, engine())
	for p in before:
		by.erase(p)
	row("the class cards alone (what they add)", by, engine())


func truth(main, d: String) -> void:
	M = main
	dir = d
	for spec in [[Image.FORMAT_RGBA8, "four bytes"], [Image.FORMAT_LA8, "two bytes (LA8)"], [Image.FORMAT_RG8, "two bytes (RG8)"], [Image.FORMAT_L8, "one byte (L8)"], [Image.FORMAT_R8, "one byte (R8)"]]:
		await M._wait(0.5)
		var r0 := rss().x
		var e0 := engine()
		var kept: Array = []
		for i in 40:
			var img := Image.create(2048, 2048, false, spec[0])
			img.fill(Color(0.1 + i * 0.02, 0.5, 0.3, 0.7))
			kept.append(ImageTexture.create_from_image(img))
			img = null
		await M._wait(0.5)
		var true_mb: float = 40.0 * 4.0 * int(BYTES[spec[0]])
		_put("%s a dot: true %.0f MB | engine says %.0f | the process grew %.0f" % [spec[1], true_mb, engine() - e0, rss().x - r0])
		kept.clear()
	var f := FileAccess.open(dir + "/memtruth.txt", FileAccess.WRITE)
	f.store_string("\n".join(PackedStringArray(out)) + "\n")
	f.close()
	print("MEMTRUTH DONE")


## Each sheet read and made a texture, five times over, the middle time kept: as the game has it now (its imported file), from a PNG
## with a list of colours, from a PNG in grey, from the deflated bytes, and from the same bytes squeezed by zstd.
func formats(main, d: String) -> void:
	M = main
	dir = d
	var from := OS.get_environment("WS_FORMATS")
	var tot := [0.0, 0.0, 0.0, 0.0, 0.0]
	var size := [0, 0, 0, 0, 0]
	for f in DirAccess.get_files_at(from):
		if not f.ends_with(".bin"):
			continue
		var stem: String = f.get_basename()
		var res := "res://assets/" + stem.replace("__", "/") + ".png"
		var bin := FileAccess.get_file_as_bytes(from + "/" + f)
		var w := bin.decode_u32(0)
		var hh := bin.decode_u32(4)
		var at := 12 + bin.decode_u32(8) * 4
		var raw := bin.slice(at).decompress(w * hh, FileAccess.COMPRESSION_DEFLATE)
		var z := raw.compress(FileAccess.COMPRESSION_ZSTD)
		var zf := FileAccess.open(dir + "/z.tmp", FileAccess.WRITE)
		zf.store_buffer(z)
		zf.close()
		var cfg := ConfigFile.new()
		cfg.load(res + ".import")
		var ctex: String = cfg.get_value("remap", "path", "")
		var sizes := [FileAccess.get_file_as_bytes(ctex).size(), FileAccess.get_file_as_bytes(from + "/" + stem + ".pal.png").size(),
			FileAccess.get_file_as_bytes(from + "/" + stem + ".grey.png").size(), bin.size(), z.size() + at]
		var ms: Array = []
		var kinds: Array = []
		for way in 5:
			var ts: Array = []
			var fm := -1
			for n in 5:
				var t0 := Time.get_ticks_usec()
				var t: Texture2D
				if way == 0:
					t = ResourceLoader.load(res, "Texture2D", ResourceLoader.CACHE_MODE_IGNORE)
				else:
					var img: Image
					if way <= 2:
						img = Image.new()
						img.load_png_from_buffer(FileAccess.get_file_as_bytes(from + "/" + stem + (".pal.png" if way == 1 else ".grey.png")))
					elif way == 3:
						img = Image.create_from_data(w, hh, false, Image.FORMAT_L8, FileAccess.get_file_as_bytes(from + "/" + f).slice(at).decompress(w * hh, FileAccess.COMPRESSION_DEFLATE))
					else:
						img = Image.create_from_data(w, hh, false, Image.FORMAT_L8, FileAccess.get_file_as_bytes(dir + "/z.tmp").decompress(w * hh, FileAccess.COMPRESSION_ZSTD))
					t = ImageTexture.create_from_image(img)
				ts.append((Time.get_ticks_usec() - t0) / 1000.0)
				fm = RenderingServer.texture_get_format(t.get_rid())
			ts.sort()
			ms.append(ts[2])
			kinds.append(int(BYTES.get(fm, 0)))
			tot[way] += ts[2]
			size[way] += sizes[way]
		_put("%s | %d x %d | KB %s | ms %s | bytes a dot %s" % [stem, w, hh, "/".join(sizes.map(func(x): return str(int(x / 1024.0)))),
			"/".join(ms.map(func(x): return "%.1f" % x)), str(kinds)])
		await M.get_tree().process_frame
	_put("ALL: KB %s | ms %s (now / PNG list / PNG grey / deflated / zstd)" % ["/".join(size.map(func(x): return str(int(x / 1024.0)))), "/".join(tot.map(func(x): return "%.0f" % x))])
	var f := FileAccess.open(dir + "/memformats.txt", FileAccess.WRITE)
	f.store_string("\n".join(PackedStringArray(out)) + "\n")
	f.close()
	print("MEMFORMATS DONE")


## NOTHING OF A FLOOR LEFT BEHIND (--only=memleft, WS_LEFT="3 15" the floors, all twenty if not given; WS_LEFT_SECS how long he stands by
## each boss, 8): the hero to each floor, its boss woken, he beside him unhurt; home; what the town holds then against what it held
## first. Right when within 30 MB, each time and at the end. Printed: "MEMLEFT: right <n> / wrong <n>".
func left(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	_list("res://assets")
	var secs := float(OS.get_environment("WS_LEFT_SECS")) if OS.has_environment("WS_LEFT_SECS") else 8.0
	var floors: Array = Array(OS.get_environment("WS_LEFT").split(" ", false)).map(func(x): return int(x)) if OS.has_environment("WS_LEFT") else range(1, 21)
	await M.go_to("town", "start")
	await M._wait(2.0)
	var first := sum(held())
	var right := 0
	var wrong := 0
	_put("town, fresh: %.0f MB, process %.0f" % [first, rss().x])
	for f in floors:
		await M.go_to("floor%d" % f if f <= 20 else "final", "down")
		await M._wait(1.0)
		var him = M._d_boss()
		var there := "no boss"
		if him != null:
			there = str(him.kind)
			h.world = M._free_near(him.world + him.face * 4.0)
			him.wake_up()
		await M._wait(secs)
		var most := sum(held())
		await M.go_to("town", "start")
		await M._wait(1.5)
		var by := held()
		var ok: bool = absf(sum(by) - first) <= 30.0
		right += 1 if ok else 0
		wrong += 0 if ok else 1
		var fam := {}
		for p in by:
			fam[family(p)] = int(fam.get(family(p), 0)) + int(by[p])
		_put("%s floor %d (%s): %.0f MB there, town after %.0f (%+.0f), process %.0f%s" % ["OK" if ok else "WRONG", f, there, most, sum(by), sum(by) - first, rss().x,
			"" if ok else " | " + str(fam)])
	print("MEMLEFT: right %d / wrong %d" % [right, wrong])


## THE CHAINED ONE'S CHANGES (--only=memforms): the hero stands by him unhurt; his life brought under 0.66, later under 0.33. (a) The
## longest frame from half a second before each change to a second after, against the middle frame, and what is held; WS_FORMS_WAIT the
## seconds of fight before each (12; short: the change comes before his next form is read). WS_FORMS_ROUNDS times over (2). (b) The
## floor left at each stage (WS_FORMS_LEAVE=1). (c) no frame of his missing where he is seen. "MEMFORMS: right <n> / wrong <n>".
func forms(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	_list("res://assets")
	var wait_for := float(OS.get_environment("WS_FORMS_WAIT")) if OS.has_environment("WS_FORMS_WAIT") else 12.0
	var rounds := int(OS.get_environment("WS_FORMS_ROUNDS")) if OS.has_environment("WS_FORMS_ROUNDS") else 2
	var stages: Array = [99]
	if OS.get_environment("WS_FORMS_LEAVE") == "1":
		stages = [0, 1, 2, 3, 4, 5]
		rounds = 1
	await M.go_to("town", "start")
	await M._wait(2.0)
	var first := sum(held())
	var right := 0
	var wrong := 0
	for r in rounds:
		for leave in stages:
			await M.go_to("floor3", "down")
			await M._wait(1.0)
			var him = M._d_boss()
			h.world = M._free_near(him.world + him.face * 4.0)
			him.wake_up()
			var empty := 0
			var most := 0.0
			var stage := 0
			for form in [0, 1]:
				# (stage 0, 2: while the next form is being read; 1, 3: just after the change; 4: the last form; 5: at once)
				if leave == 5 and form == 0:
					stage = 5
					break
				var t := 0.0
				var times: Array = []
				while t < (1.5 if leave == form * 2 else wait_for):
					var a := Time.get_ticks_usec()
					await M.get_tree().process_frame
					times.append((Time.get_ticks_usec() - a) / 1000.0)
					t += M.get_process_delta_time()
					him.life = maxf(him.life, him.max_life * [0.7, 0.4][form])
				if leave == form * 2:
					stage = leave
					break
				var reading: float = times.max()
				most = maxf(most, sum(held()))
				him.life = him.max_life * [0.6, 0.3][form]
				var name: String = him.art.name
				var ring: Array = []
				var after := -1.0
				t = 0.0
				while t < 25.0 and after < 1.0:
					var a := Time.get_ticks_usec()
					await M.get_tree().process_frame
					ring.append((Time.get_ticks_usec() - a) / 1000.0)
					var dt: float = M.get_process_delta_time()
					t += dt
					if after < 0.0 and ring.size() > 15:
						ring.pop_front()
					if after >= 0.0:
						after += dt
					elif him.art.name != name:
						after = 0.0
						if leave == form * 2 + 1:
							break
					if him._sprite.visible and him._sprite.texture == null:
						empty += 1
				times.sort()
				_put("change %d (%s to %s): longest frame round it %.0f ms, middle %.0f, longest before it %.0f; held %.0f MB" % [form + 1, name, him.art.name,
					ring.max(), times[times.size() / 2], reading, sum(held())])
				if leave == form * 2 + 1:
					stage = leave
					break
			if leave == 4:
				await M._wait(3.0)
			await M.go_to("town", "start")
			await M._wait(1.5)
			var over := sum(held()) - first
			var ok: bool = absf(over) <= 30.0 and empty == 0
			right += 1 if ok else 0
			wrong += 0 if ok else 1
			_put("%s left at stage %d: most before a change %.0f MB, town after %+.0f MB, frames missing %d" % ["OK" if ok else "WRONG", leave, most, over, empty])
	print("MEMFORMS: right %d / wrong %d" % [right, wrong])
