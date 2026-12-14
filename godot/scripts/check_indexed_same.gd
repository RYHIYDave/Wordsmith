## CHECKS: A FIGURE DRAWN FROM ONE BYTE A DOT, DOT FOR DOT THE SAME (baked_figure.gd INDEXED_SHEETS; indexed.gd;
## tools/godot_index_sheets.py). `--only=indexedsame --part=frames|fight [--figure=<figure>] [--kind=<boss kind>] --shots=<dir>`;
## the Carrion Queen (`queen`) if neither is given.
##   frames: (a) EVERY PICTURE in the figure's file (each frame its bake holds, so every frame of every list from every side), drawn
##     from its own sheet and from its index sheet through its palette, plain and with a hit's flash (self_modulate 2.4), packed many
##     to a pass into two SubViewports, read back and compared byte for byte.
##   fight: (b) THE REAL DRAW PATHS, (c) ITS PICTURES IN HAND: the boss of that kind fought on its floor (as the profile run fights
##     it: the good player, a Warrior of that floor's test heroes), the switch ON, so that every place that draws an indexed figure
##     draws one; at every quarter second, and at its flash, behind a block, under the last words' tint, the Carrion Queen's fall copy
##     and its death, the game paused and its same frame drawn from its index sheets and from its own sheets (a second figure taken
##     in with the switch off), the two screens compared dot for dot within the rectangle its picture covers, the screen's own layers
##     (the HUD) hidden. (Two runs cannot be compared: the fight is not the same twice.) THE GUARD: every frame of the fight, every
##     sprite on the screen whose picture is cut from an index sheet and is not drawn through a palette is counted (a grey ghost of
##     index numbers), and said. (c): its sheets in hand at most, in pixels, one byte a dot, and the same sheets as its own, four.
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Indexed := preload("res://scripts/indexed.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const Profile := preload("res://scripts/check_boss_profile.gd")
const DIR := "res://assets/monsters"


func run(M, h, dir: String, part: String, figure: String, kind: String) -> void:
	if part == "frames":
		await _frames(M, dir, figure if figure != "" else "queen")
	elif part == "tour":
		await _tour(M, h, dir, kind)
	elif part == "shaders":
		await _shaders(M)
	else:
		await _fight(M, h, dir, kind if kind != "" else "queen")


# --- (a) ---

const PASS_W := 4096
const PASS_H := 2048


func _vp(M) -> SubViewport:
	var vp := SubViewport.new()
	vp.size = Vector2i(PASS_W, PASS_H)
	vp.transparent_bg = true
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	M.add_child(vp)
	return vp


func _frames(M, dir: String, figure: String) -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, figure]))
	var sp := "%s/%s.indexed.json" % [DIR, figure]
	if not FileAccess.file_exists(sp):
		print("INDEXEDSAME (a) WRONG: %s has no index sheets (tools/godot_index_sheets.py %s)" % [figure, figure])
		return
	var side: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(sp))
	var palette: Texture2D = load("%s/%s" % [DIR, side["palette"]])
	var frames: Array = data["frames"]
	var by_sheet := {}
	for idx in frames.size():
		var f: Array = frames[idx]
		if not by_sheet.has(int(f[0])):
			by_sheet[int(f[0])] = []
		by_sheet[int(f[0])].append(idx)
	var A := _vp(M)
	var B := _vp(M)
	var pool_a: Array = []
	var pool_b: Array = []
	var same := 0
	var differ := 0
	var shown := 0
	for si in by_sheet.keys():
		var to: Texture2D = load("%s/%s" % [DIR, data["sheets"][si]])
		var tn: Texture2D = load("%s/%s" % [DIR, side["sheets"][si]])
		var todo: Array = by_sheet[si].duplicate()
		while not todo.is_empty():
			# (a pass: as many of this sheet's pictures as fit, shelf by shelf, each twice side by side, plain and flashed)
			var placed: Array = []
			var x := 0
			var y := 0
			var row_h := 0
			while not todo.is_empty():
				var f: Array = frames[todo[0]]
				var w := int(f[3]) * 2 + 4
				var h := int(f[4]) + 2
				if x + w > PASS_W:
					x = 0
					y += row_h
					row_h = 0
				if y + h > PASS_H:
					break
				placed.append([todo.pop_front(), Vector2(x, y)])
				x += w
				row_h = maxi(row_h, h)
			if placed.is_empty():
				placed.append([todo.pop_front(), Vector2.ZERO])
			for k in placed.size() * 2:
				for pool in [pool_a, pool_b]:
					if pool.size() <= k:
						var s2 := Sprite2D.new()
						s2.centered = false
						(A if pool == pool_a else B).add_child(s2)
						pool.append(s2)
			for k in pool_a.size():
				pool_a[k].visible = k < placed.size() * 2
				pool_b[k].visible = k < placed.size() * 2
			for n in placed.size():
				var f: Array = frames[placed[n][0]]
				var r := Rect2(f[1], f[2], f[3], f[4])
				for j in 2:
					var sa: Sprite2D = pool_a[n * 2 + j]
					var sb: Sprite2D = pool_b[n * 2 + j]
					var pos: Vector2 = placed[n][1] + Vector2((float(f[3]) + 2.0) * j, 0.0)
					var ao := AtlasTexture.new()
					ao.atlas = to
					ao.region = r
					sa.texture = ao
					sa.position = pos
					sa.material = null
					sa.self_modulate = Color(2.4, 2.4, 2.4) if j == 1 else Color.WHITE
					var an := AtlasTexture.new()
					an.atlas = tn
					an.region = r
					sb.texture = an
					sb.position = pos
					sb.self_modulate = sa.self_modulate
					Indexed.dress(sb, palette)
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var io: Image = A.get_texture().get_image()
			var inn: Image = B.get_texture().get_image()
			if io.get_data() == inn.get_data():
				same += placed.size()
			else:
				# (which of them: each picture's own rectangle compared)
				for n in placed.size():
					var f: Array = frames[placed[n][0]]
					var rr := Rect2i(Vector2i(placed[n][1]), Vector2i(int(f[3]) * 2 + 2, int(f[4])))
					if io.get_region(rr).get_data() == inn.get_region(rr).get_data():
						same += 1
					else:
						differ += 1
						if differ <= 3:
							io.get_region(rr).save_png("%s/a_%s_differ_%d_old.png" % [dir, figure, placed[n][0]])
							inn.get_region(rr).save_png("%s/a_%s_differ_%d_new.png" % [dir, figure, placed[n][0]])
			shown += placed.size()
	A.queue_free()
	B.queue_free()
	print("INDEXEDSAME (a) %s %s: %d pictures (every frame of its file, %d sheets), each drawn plain and flashed, its own sheets against its index sheets: %d the same, %d different" % [
		figure, "OK" if differ == 0 and same == frames.size() else "WRONG", frames.size(), data["sheets"].size(), same, differ])


# --- (b), (c) ---

var _n := 0
var _same := 0
var _diff := 0
var _dir := ""
var _ghosts := 0
var _ghost_said := {}
const FLOOR_OF := {"chained": 3, "amalgam": 4, "unfinished": 6, "queen": 7, "cantor": 8, "stag": 9, "warchief": 9, "mistwolf": 9,
	"scraper": 13, "quill": 13, "censor": 15, "gqueen": 18, "moth": 20}


## The figure taken in with the switch off, of the same name as `art` (made once each: the Chained One's three forms each its own).
var _plain := {}
func _plain_of(M, art):
	if not _plain.has(art.name):
		var was := BakedFigure.INDEXED_SHEETS
		BakedFigure.INDEXED_SHEETS = false
		_plain[art.name] = BakedFigure.new(DIR, art.name, M._monsters._info)
		BakedFigure.INDEXED_SHEETS = was
	return _plain[art.name]


## THE GUARD: every sprite on the screen cut from an index sheet (a file in assets/monsters/indexed/) that is not drawn through a palette.
func _guard(M) -> void:
	for n in M.get_tree().root.find_children("*", "Sprite2D", true, false):
		var sp: Sprite2D = n
		if not sp.is_visible_in_tree() or not sp.texture is AtlasTexture:
			continue
		var at: Texture2D = (sp.texture as AtlasTexture).atlas
		if at == null or at.resource_path.find("/indexed/") < 0:
			continue
		if Indexed.palette_of(sp) == null:
			_ghosts += 1
			var key := str(sp.get_path())
			if int(_ghost_said.get(key, 0)) < 3:
				_ghost_said[key] = int(_ghost_said.get(key, 0)) + 1
				var par = sp.get_parent()
				print("INDEXEDSAME GUARD WRONG: %s drawn from %s without its palette (material %s, its owner %s, state %s, list %s, visible %s, at %d ms)" % [key,
					at.resource_path.get_file(), str(sp.material), par.get_class() if par != null else "-", str(par.get("state")) if par != null else "-",
					str(par.get("_list")) if par != null else "-", str(sp.visible), Time.get_ticks_msec()])


func _fight(M, h, dir: String, kind: String) -> void:
	_dir = dir
	var secs := float(OS.get_environment("WS_INDEXED_SECS")) if OS.has_environment("WS_INDEXED_SECS") else 20.0
	BakedFigure._indexed_read = true
	BakedFigure.INDEXED_SHEETS = true
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = kind
	var most := [0.0]
	var names := {}
	var tick := func() -> void:
		_guard(M)
		var bb = P._boss
		if bb == null or not is_instance_valid(bb) or bb.art == null:
			return
		if not _plain.values().has(bb.art):
			names[bb.art.name] = bb.art.palette != null
		var px := 0.0
		for t in bb.art.sheets:
			if t != null:
				px += float(t.get_width()) * float(t.get_height())
		most[0] = maxf(most[0], px)
	# (the guard looks as the frame is about to be drawn, after everything has been laid for it)
	RenderingServer.frame_pre_draw.connect(tick)
	seed(4242)
	P._fight("warrior", int(FLOOR_OF.get(kind, 7)), "good", secs + 60.0)
	var w := 0.0
	while (P._boss == null or not is_instance_valid(P._boss)) and w < 40.0:
		await M._wait(0.25)
		w += 0.25
	var b = P._boss
	if b == null:
		print("INDEXEDSAME (b) %s WRONG: no %s" % [kind, kind])
		RenderingServer.frame_pre_draw.disconnect(tick)
		return
	print("INDEXEDSAME (b) %s: its figure in the game %s, drawn through a palette: %s" % [kind, b.art.name, "yes" if b.art.palette != null else "NO"])
	await M._wait(3.0)
	await _pair(M, b, b.art, "control_same_figure_both_times")
	var t := 0.0
	while t < secs and is_instance_valid(b) and not b.dead:
		await M._wait(0.25)
		t += 0.25
		await _pair(M, b, _plain_of(M, b.art), "fight_%05.2f_%s_%s_%d" % [t, b.art.name, str(b._list), int(b.art.side_of(b.face.x, b.face.y)[0])])
	if is_instance_valid(b) and not b.dead:
		h.unhurt = true
		b._flash = 0.12
		await _pair(M, b, _plain_of(M, b.art), "flash")
		await M._wait(0.3)
		var p0: Vector2 = b.position
		HideClip.apply(b._sprite, PackedVector2Array([p0 + Vector2(-200, -60), p0 + Vector2(0, -160), p0 + Vector2(200, -60), p0 + Vector2(200, 100), p0 + Vector2(0, 200), p0 + Vector2(-200, 100)]))
		await _pair(M, b, _plain_of(M, b.art), "behind_block")
		HideClip.apply(b._sprite, PackedVector2Array())
		var W7 = load("res://scripts/fx_words7.gd")
		var sh := Shader.new()
		sh.code = W7.TINT
		var tm := ShaderMaterial.new()
		tm.shader = sh
		# (as the game lays it: fx_words7.gd look_on sets the material from monster.gd _show, which dresses it in the same call; here the
		# same, _show at once, so that no frame is drawn between)
		b._sprite.material = tm
		b._sprite.self_modulate = Color(Color("#ffd8e8"), 0.4)
		b._show()
		await _pair(M, b, _plain_of(M, b.art), "tint")
		b._sprite.material = null
		b._sprite.self_modulate = Color.WHITE
		b._show()
		if kind == "queen":
			var QM = load("res://scripts/act1/queen_marks.gd")
			var Pr = M._monsters.perils
			for when in [0.2, 2.0]:
				var q := {"kind": "a1", "a1": "queen:fall", "x": b.world.x + 1.0, "y": b.world.y + 1.0, "fx": 0.7, "fy": 0.7, "t": when, "fig": b.art}
				M.get_tree().paused = true
				var hid := _hide_layers(M)
				await RenderingServer.frame_post_draw
				QM.stands(Pr, q)
				await RenderingServer.frame_post_draw
				var ia: Image = M.get_viewport().get_texture().get_image()
				q["fig"] = _plain_of(M, b.art)
				QM.stands(Pr, q)
				await RenderingServer.frame_post_draw
				var ib: Image = M.get_viewport().get_texture().get_image()
				_tally(ia, ib, "fall_copy_t%.1f" % when, _rect_of(q["fx_stand"]) if q.get("fx_stand") != null else Rect2i())
				if q.get("fx_stand") != null and is_instance_valid(q["fx_stand"]):
					q["fx_stand"].queue_free()
				_show_layers(hid)
				M.get_tree().paused = false
		b.hurt(1e9)
		for i in 12:
			await M._wait(0.25)
			if not is_instance_valid(b):
				break
			await _pair(M, b, _plain_of(M, b.art), "death_%02d" % i)
	RenderingServer.frame_pre_draw.disconnect(tick)
	BakedFigure.INDEXED_SHEETS = false
	print("INDEXEDSAME (b) %s %s: %d pairs, its index sheets against its own sheets: %d the same dot for dot, %d different; figures seen %s" % [kind,
		"OK" if _diff == 0 and _same > 0 else "WRONG", _n, _same, _diff, str(names)])
	print("INDEXEDSAME GUARD %s %s: %d sprite frames drawn from an index sheet without its palette" % [kind, "OK" if _ghosts == 0 else "WRONG", _ghosts])
	print("INDEXEDSAME THREAD %s %s: dress() called off the game's thread %d times; frames drawn from the own sheet for want of an exact twin %d" % [kind,
		"OK" if Indexed.off_thread == 0 and Indexed.fell_back == 0 else "WRONG", Indexed.off_thread, Indexed.fell_back])
	print("INDEXEDSAME (c) %s: its sheets in hand at most %.1f MB as index sheets (one byte a dot); the same sheets as its own %.1f MB (four bytes a dot)" % [kind, most[0] / 1048576.0, most[0] * 4.0 / 1048576.0])


## One moment, paused: her drawn from `own` (what she has) and the screen kept, then from `other`, and the screen kept; compared.
func _pair(M, b, other, name: String, show := true) -> void:
	var tree = M.get_tree()
	tree.paused = true
	var hid := _hide_layers(M)
	await RenderingServer.frame_post_draw
	var own = b.art
	b._show()
	await RenderingServer.frame_post_draw
	var ia: Image = M.get_viewport().get_texture().get_image()
	b.art = other
	b._show()
	await RenderingServer.frame_post_draw
	var ib: Image = M.get_viewport().get_texture().get_image()
	var r := _rect_of(b._sprite)
	b.art = own
	b._show()
	_show_layers(hid)
	tree.paused = false
	_tally(ia, ib, name, r)


## (the screen's own layers, the HUD and the touch buttons, hidden while a pair is drawn: they move of themselves while the game is
## paused, the swipe button's blink, NEW TALENT's pulse; the world, where she is, is not on a layer of its own)
func _hide_layers(M) -> Array:
	var out: Array = []
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		if n.visible:
			n.visible = false
			out.append(n)
	return out


func _show_layers(hid: Array) -> void:
	for n in hid:
		if is_instance_valid(n):
			n.visible = true


## Where on the screen a sprite's picture lies (its rect through its transform to the screen), 8 dots more all round.
func _rect_of(sp: Sprite2D) -> Rect2i:
	if sp == null or not is_instance_valid(sp) or sp.texture == null or not sp.is_visible_in_tree():
		return Rect2i()
	var r := sp.get_rect()
	var xf := sp.get_global_transform_with_canvas()
	var a := xf * r.position
	var c := xf * (r.position + r.size)
	var lo := Vector2(minf(a.x, c.x), minf(a.y, c.y)) - Vector2(8, 8)
	var hi := Vector2(maxf(a.x, c.x), maxf(a.y, c.y)) + Vector2(8, 8)
	return Rect2i(Vector2i(lo.floor()), Vector2i((hi - lo).ceil()))


## Her dots compared: within `r` (where her picture lies) every dot must be the same; what differs outside it (the HUD's own motion
## while the game is paused: the swipe button's blink) is counted and said, not held against her.
func _tally(ia: Image, ib: Image, name: String, r: Rect2i) -> void:
	_n += 1
	var w := ia.get_width()
	var full := Rect2i(0, 0, w, ia.get_height())
	r = r.intersection(full)
	var inside := 0
	var outside := 0
	if ia.get_data() != ib.get_data():
		var da := ia.get_data()
		var db := ib.get_data()
		for i in range(0, da.size(), 4):
			if da[i] != db[i] or da[i + 1] != db[i + 1] or da[i + 2] != db[i + 2] or da[i + 3] != db[i + 3]:
				var px := (i / 4) % w
				var py := (i / 4) / w
				if r.has_point(Vector2i(px, py)):
					inside += 1
				else:
					outside += 1
	if r.size.x <= 0:
		# (she is not drawn at this moment: gone after her death, or hidden; nothing of hers to compare)
		_n -= 1
		print("INDEXEDSAME (b) %s: not drawn (nothing of hers on the screen), not counted" % name)
		return
	if inside == 0:
		_same += 1
	else:
		_diff += 1
		if _diff <= 4:
			ia.save_png("%s/b_%s_own.png" % [_dir, name])
			ib.save_png("%s/b_%s_idx.png" % [_dir, name])
	print("INDEXEDSAME (b) %s: %s; her %d x %d dots at %d,%d: %d different%s" % [name, "same" if inside == 0 else "DIFFERENT", r.size.x, r.size.y, r.position.x, r.position.y,
		inside, (", %d dots different elsewhere on the screen" % outside) if outside > 0 else ""])


## (the tour) The Chained One taken down through both his breaks while he is fought: 70%, 60% (the first, chained1), 37%, 30% (the
## second, chained2), three seconds apart, his next form made on the worker thread before each.
func _break_him(M, P) -> void:
	var w := 0.0
	while (P._boss == null or not is_instance_valid(P._boss)) and w < 40.0:
		await M._wait(0.25)
		w += 0.25
	var b = P._boss
	for f in [0.70, 0.60, 0.37, 0.30]:
		await M._wait(3.0)
		if b != null and is_instance_valid(b) and not b.dead:
			b.life = b.max_life * f


# --- the tour: the game as it would ship, from an exported pack ---

## `--part=tour [--kind=a,b,...]`, meant to be run from an exported pack (--main-pack) whose figures' own sheets have been left
## out, the switch on (--indexedsheets=1): each boss of FLOOR_OF fought on its floor for TOUR_SECS (the Chained One taken down
## through both his breaks, so that all three of his forms are made: chained1 and chained2 on the worker thread), THE GUARD on;
## and every frame the boss is drawn near him with no picture (its sprite visible and empty) counted. A sheet missing from the
## pack shows as an empty frame or as Godot's own error in the log.
func _tour(M, h, dir: String, kinds: String) -> void:
	var secs := float(OS.get_environment("WS_INDEXED_SECS")) if OS.has_environment("WS_INDEXED_SECS") else 15.0
	BakedFigure._indexed_read = true
	BakedFigure.INDEXED_SHEETS = true
	var want: Array = kinds.split(",", false) if kinds != "" else FLOOR_OF.keys()
	for kind in want:
		_ghosts = 0
		var P = Profile.new()
		P.M = M
		P.h = h
		P.dir = dir
		P.kind = kind
		# (empty frames: all of them, and after its first second near him, as check_queen_mem.gd counts them: a figure held only near
		# him waits unseen the few frames till its sheets come in, by design: monster.gd _show)
		var empty := [0, 0, 0.0]
		var seen := {}
		var tick := func() -> void:
			_guard(M)
			var bb = P._boss
			if bb == null or not is_instance_valid(bb) or bb.art == null or bb.dead:
				return
			seen[bb.art.name] = bb.art.palette != null
			var near: bool = bb.world.distance_to(h.world) <= bb.NEAR_SHOW
			if near:
				empty[2] += M.get_process_delta_time()
			if bb._sprite.visible and bb._sprite.texture == null and near:
				empty[0] += 1
				if empty[2] >= 1.0:
					empty[1] += 1
		RenderingServer.frame_pre_draw.connect(tick)
		seed(4242)
		if kind == "chained":
			_break_him(M, P)
		# (each fight to its end before the next floor: the profile run's own fight, secs long)
		await P._fight("warrior", int(FLOOR_OF[kind]), "good", secs)
		RenderingServer.frame_pre_draw.disconnect(tick)
		var b = P._boss
		print("INDEXEDSAME TOUR %s %s: floor %d, figures seen %s, frames near him with no picture %d (after its first second near him %d), sprites drawn from an index sheet without its palette %d" % [kind,
			"OK" if b != null and empty[1] == 0 and _ghosts == 0 and not seen.is_empty() and not seen.values().has(false) else "WRONG", int(FLOOR_OF[kind]), str(seen), empty[0], empty[1], _ghosts])
	BakedFigure.INDEXED_SHEETS = false



# --- THE TWINS (--part=shaders) ---

## Every shader a monster's sprite can wear as it is dressed (monster.gd _show and every place that draws a figure's frames: the
## plain one, the hiding behind higher ground, the last words' tint, the risen elite, the Carrion Queen's bury), each with whether
## its twin is exact (Indexed.twin_fault); then shaders made to fail (a neighbour read for an outline, textureLod, texelFetch on
## TEXTURE, COLOR written in vertex(), no code, no shader_type, vertex() written otherwise), each must be refused; then one refused
## shader worn by a sprite cut from an index sheet: dress() must give it its own sheet back and its own material; and dress() called
## from a worker thread must be refused.
func _shaders(M) -> void:
	var known := {
		"plain (no material)": Indexed.PLAIN,
		"hide_clip.gd (behind higher ground)": HideClip.shader().code,
		"fx_words7.gd TINT (the last words' tint)": preload("res://scripts/fx_words7.gd").TINT,
		"fx_uniques.gd RISEN_SHADER (a risen elite)": preload("res://scripts/fx_uniques.gd").RISEN_SHADER,
		"act1/queen_marks.gd bury (the Carrion Queen gone over)": preload("res://scripts/act1/queen_marks.gd")._bury_shader().code,
	}
	var bad := 0
	for k in known:
		var f := Indexed.twin_fault(known[k])
		var ok := f == ""
		if ok:
			var sh := Shader.new()
			sh.code = Indexed.twin_code(known[k])
			# (it compiles: a material of it drawn once, its errors in the log)
			ok = sh.code != ""
		if not ok:
			bad += 1
		print("INDEXEDSAME SHADER %s: %s" % [k, "twin exact" if ok else "NO EXACT TWIN: " + f])
	var made := {
		"an outline reading its neighbour": "shader_type canvas_item;\nvoid fragment() {\n\tvec4 c = texture(TEXTURE, UV);\n\tfloat n = texture(TEXTURE, UV + vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).a;\n\tCOLOR = c + n;\n}\n",
		"textureLod": "shader_type canvas_item;\nvoid fragment() {\n\tCOLOR = textureLod(TEXTURE, UV, 0.0);\n}\n",
		"texelFetch on TEXTURE": "shader_type canvas_item;\nvoid fragment() {\n\tCOLOR = texelFetch(TEXTURE, ivec2(UV), 0);\n}\n",
		"texture(TEXTURE,UV) spaced otherwise": "shader_type canvas_item;\nvoid fragment() {\n\tCOLOR = texture(TEXTURE,UV);\n}\n",
		"COLOR written in vertex()": "shader_type canvas_item;\nvoid vertex() {\n\tCOLOR = vec4(1.0, 0.0, 0.0, 1.0);\n}\n",
		"COLOR.a multiplied in vertex()": "shader_type canvas_item;\nvoid vertex() {\n\tCOLOR.a *= 0.5;\n}\n",
		"no code": "",
		"no shader_type line": "void fragment() {\n\tCOLOR = texture(TEXTURE, UV);\n}\n",
		"vertex() written another way": "shader_type canvas_item;\nvoid vertex(){\n\tVERTEX.x += 1.0;\n}\n",
	}
	for k in made:
		var f := Indexed.twin_fault(made[k])
		if f == "":
			bad += 1
		print("INDEXEDSAME SHADER made to fail, %s: %s" % [k, "refused (" + f + ")" if f != "" else "WRONG: let through"])
	# (vertex() reading COLOR, as the tint does, is no fault)
	if Indexed.twin_fault("shader_type canvas_item;\nvarying vec4 t;\nvoid vertex() {\n\tt = COLOR;\n}\nvoid fragment() {\n\tCOLOR = texture(TEXTURE, UV) * t;\n}\n") != "":
		bad += 1
		print("INDEXEDSAME SHADER WRONG: a vertex() that only reads COLOR refused")
	# (a refused shader worn by a frame of the Queen's index sheets: her own sheet given back)
	var BF := BakedFigure
	var was: bool = BF.INDEXED_SHEETS
	BF.INDEXED_SHEETS = true
	var art = BakedFigure.new(DIR, "queen", JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json")))
	BF.INDEXED_SHEETS = was
	if art.palette == null:
		bad += 1
		print("INDEXEDSAME SHADER WRONG: the Queen's figure was not made from her index sheets")
	else:
		var fr: Dictionary = art.frame(1.0, 0.0, "idle", 0)
		var s := Sprite2D.new()
		s.texture = fr["tex"]
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = made["an outline reading its neighbour"]
		s.material = m
		var n0 := Indexed.fell_back
		Indexed.dress(s, art.palette)
		var path: String = (s.texture as AtlasTexture).atlas.resource_path
		var ok := s.material == m and path.find("/indexed/") < 0 and Indexed.fell_back == n0 + 1 and (s.texture as AtlasTexture).region == (fr["tex"] as AtlasTexture).region
		if not ok:
			bad += 1
		print("INDEXEDSAME SHADER a refused shader on her frame: %s (sheet now %s, material its own %s)" % ["OK, her own sheet" if ok else "WRONG", path, s.material == m])
		s.free()
	# (dress() from a worker thread: refused, nothing changed)
	var s2 := Sprite2D.new()
	var n1 := Indexed.off_thread
	var pal = art.palette if art != null else null
	var id := WorkerThreadPool.add_task(func() -> void: Indexed.dress(s2, pal))
	WorkerThreadPool.wait_for_task_completion(id)
	var ok2 := Indexed.off_thread == n1 + 1 and s2.material == null
	if not ok2:
		bad += 1
	print("INDEXEDSAME SHADER dress() from a worker thread: %s" % ("refused, nothing changed" if ok2 else "WRONG"))
	s2.free()
	print("INDEXEDSAME SHADERS %s: %d wrong" % ["OK" if bad == 0 else "WRONG", bad])
