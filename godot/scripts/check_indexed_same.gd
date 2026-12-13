## CHECKS: THE CARRION QUEEN DRAWN FROM ONE BYTE A DOT, DOT FOR DOT THE SAME (baked_figure.gd INDEXED_SHEETS; indexed.gd;
## tools/godot_index_sheets.py). `--only=indexedsame --part=frames|fight --shots=<dir>`.
##   frames: (a) EVERY PICTURE: her figure taken in twice, its own sheets (the switch off) and its index sheets with her palette (on);
##     every frame of every list from every side (her lists' frames, each side of nine, her true back among them, gone through to
##     the pictures they name, each once), drawn the old way into one SubViewport and the new way into another, plain and with a
##     hit's flash (self_modulate 2.4), read back and compared byte for byte. Prints INDEXEDSAME (a) ... and the count different.
##   fight: (b) THE REAL DRAW PATHS, (c) HER PICTURES IN HAND: floor 7, the good player's Warrior against her (as the profile run fights
##     her), the switch off; at every quarter second, and at her flash, behind a block, under the last words' tint, her fall copy and
##     her death, the game paused and her same frame drawn from her own sheets and from her index sheets, the two screens compared
##     dot for dot (below). (Two runs, off and on, cannot be compared: the fight is not the same twice, two runs both off differed by
##     some 450,000 dots a still.)
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Indexed := preload("res://scripts/indexed.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const Profile := preload("res://scripts/check_boss_profile.gd")
const DIR := "res://assets/monsters"


func run(M, h, dir: String, part: String) -> void:
	if part == "frames":
		await _frames(M, dir)
	else:
		await _fight(M, h, dir)


# --- (a) ---

func _vp(M) -> Array:
	var vp := SubViewport.new()
	vp.size = Vector2i(1600, 800)
	vp.transparent_bg = true
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	M.add_child(vp)
	var a := Sprite2D.new()
	a.centered = false
	vp.add_child(a)
	var b := Sprite2D.new()
	b.centered = false
	b.position = Vector2(800, 0)
	b.self_modulate = Color(2.4, 2.4, 2.4)
	vp.add_child(b)
	return [vp, a, b]


func _frames(M, dir: String) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	BakedFigure._indexed_read = true
	BakedFigure.INDEXED_SHEETS = false
	var old = BakedFigure.new(DIR, "queen", info)
	BakedFigure.INDEXED_SHEETS = true
	var new = BakedFigure.new(DIR, "queen", info)
	BakedFigure.INDEXED_SHEETS = false
	if new.palette == null:
		print("INDEXEDSAME (a) WRONG: no index sheets for her (tools/godot_index_sheets.py queen)")
		return
	# (every frame of every list from every side, to the pictures they name: each picture once, and how many list frames name it)
	var named := {}
	var slots := 0
	for side in old._lists.size():
		for li in old._lists[side].size():
			for idx in old._lists[side][li]:
				named[int(idx)] = int(named.get(int(idx), 0)) + 1
				slots += 1
	# (grouped by sheet, each sheet pair taken in once and let go of after)
	var by_sheet := {}
	for idx in named:
		var f: Array = old._frames[idx]
		if not by_sheet.has(int(f[0])):
			by_sheet[int(f[0])] = []
		by_sheet[int(f[0])].append(idx)
	var A := _vp(M)
	var B := _vp(M)
	var same := 0
	var differ := 0
	var shown := 0
	for si in by_sheet.keys():
		var to: Texture2D = load(old._paths[si])
		var tn: Texture2D = load(new._paths[si])
		for idx in by_sheet[si]:
			var f: Array = old._frames[idx]
			var r := Rect2(f[1], f[2], f[3], f[4])
			for k in [1, 2]:
				var ao := AtlasTexture.new()
				ao.atlas = to
				ao.region = r
				A[k].texture = ao
				A[k].material = null
				var an := AtlasTexture.new()
				an.atlas = tn
				an.region = r
				B[k].texture = an
				Indexed.dress(B[k], new.palette)
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var io: Image = A[0].get_texture().get_image()
			var inn: Image = B[0].get_texture().get_image()
			if io.get_data() == inn.get_data():
				same += 1
			else:
				differ += 1
				if differ <= 3:
					io.save_png("%s/a_differ_%d_old.png" % [dir, idx])
					inn.save_png("%s/a_differ_%d_new.png" % [dir, idx])
			shown += 1
			if shown % 500 == 0:
				print("INDEXEDSAME (a) %d of %d pictures, %d different so far" % [shown, named.size(), differ])
	print("INDEXEDSAME (a) %s: %d list frames over %d sides (%d lists), %d pictures, each drawn plain and flashed, old against new: %d the same, %d different" % [
		"OK" if differ == 0 and same == named.size() else "WRONG", slots, old._lists.size(), old._lists[0].size(), named.size(), same, differ])


# --- (b), (c) ---

## (b) In one run, the switch off (her own sheets in the game), her figure taken in a second time from her index sheets (`alt`).
## Through FRAMES s of the fight, every QUARTER s: the game paused, her drawn as she is (her own sheets) and the screen kept, then the
## same frame drawn from the index sheets through her palette and the screen kept, the two compared dot for dot (with the same
## figure both times first, to show that the screen holds still while paused: 0 different); then the moments, each so: her hit
## flash, behind a block (hide_clip.gd's shader on her), the last words' tint (fx_words7.gd's), her fall copy (act1/queen_marks.gd's,
## buried behind the drop's edge and not), and her death's own fall. A pair that differs is kept (<dir>/b_<n>_own.png, _idx.png).
## (c) Two runs' worth in one: through the fight, her sheets in hand counted in pixels, as they are (four bytes a dot) and as her
## index sheets would be for the same sheets (one byte a dot).
var _n := 0
var _same := 0
var _diff := 0
var _dir := ""


func _fight(M, h, dir: String) -> void:
	_dir = dir
	var secs := float(OS.get_environment("WS_INDEXED_SECS")) if OS.has_environment("WS_INDEXED_SECS") else 20.0
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	BakedFigure._indexed_read = true
	BakedFigure.INDEXED_SHEETS = false
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = "queen"
	var most := [0.0]
	var tick := func() -> void:
		var bb = P._boss
		if bb == null or not is_instance_valid(bb) or bb.art == null:
			return
		var px := 0.0
		for t in bb.art.sheets:
			if t != null:
				px += float(t.get_width()) * float(t.get_height())
		most[0] = maxf(most[0], px)
	M.get_tree().process_frame.connect(tick)
	seed(4242)
	P._fight("warrior", 7, "good", secs + 30.0)
	var w := 0.0
	while (P._boss == null or not is_instance_valid(P._boss)) and w < 30.0:
		await M._wait(0.25)
		w += 0.25
	var b = P._boss
	if b == null:
		print("INDEXEDSAME (b) WRONG: no queen")
		return
	BakedFigure.INDEXED_SHEETS = true
	var alt = BakedFigure.new(DIR, "queen", info)
	BakedFigure.INDEXED_SHEETS = false
	print("INDEXEDSAME (b) her figure in the game: palette %s; the second: palette %s" % ["yes" if b.art.palette != null else "no", "yes" if alt.palette != null else "no"])
	await M._wait(3.0)
	await _pair(M, b, b.art, "control_same_figure_both_times")
	var t := 0.0
	while t < secs and is_instance_valid(b) and not b.dead:
		await M._wait(0.25)
		t += 0.25
		await _pair(M, b, alt, "fight_%05.2f_%s_%d" % [t, str(b._list), int(b.art.side_of(b.face.x, b.face.y)[0])])
	M.get_tree().process_frame.disconnect(tick)
	if is_instance_valid(b) and not b.dead:
		h.unhurt = true
		b._flash = 0.12
		await _pair(M, b, alt, "flash")
		await M._wait(0.3)
		var p0: Vector2 = b.position
		HideClip.apply(b._sprite, PackedVector2Array([p0 + Vector2(-200, -60), p0 + Vector2(0, -160), p0 + Vector2(200, -60), p0 + Vector2(200, 100), p0 + Vector2(0, 200), p0 + Vector2(-200, 100)]))
		await _pair(M, b, alt, "behind_block")
		HideClip.apply(b._sprite, PackedVector2Array())
		var W7 = load("res://scripts/fx_words7.gd")
		var sh := Shader.new()
		sh.code = W7.TINT
		var tm := ShaderMaterial.new()
		tm.shader = sh
		b._sprite.material = tm
		b._sprite.self_modulate = Color(Color("#ffd8e8"), 0.4)
		await _pair(M, b, alt, "tint", false)
		b._sprite.material = null
		b._sprite.self_modulate = Color.WHITE
		# (her fall copy, as her fall off the edge lays it: queen_marks.gd stands, from in front, buried and not)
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
			q["fig"] = alt
			QM.stands(Pr, q)
			await RenderingServer.frame_post_draw
			var ib: Image = M.get_viewport().get_texture().get_image()
			_tally(ia, ib, "fall_copy_t%.1f" % when, _rect_of(q["fx_stand"]) if q.get("fx_stand") != null else Rect2i())
			if q.get("fx_stand") != null and is_instance_valid(q["fx_stand"]):
				q["fx_stand"].queue_free()
			_show_layers(hid)
			M.get_tree().paused = false
		# (her death's own fall)
		b.hurt(1e9)
		for i in 12:
			await M._wait(0.25)
			if not is_instance_valid(b):
				break
			await _pair(M, b, alt, "death_%02d" % i)
	print("INDEXEDSAME (b) %s: %d pairs, her own sheets against her index sheets: %d the same dot for dot, %d different" % ["OK" if _diff == 0 and _same > 0 else "WRONG", _n, _same, _diff])
	print("INDEXEDSAME (c): her sheets in hand at most %.1f MB as her own sheets (four bytes a dot); the same sheets as index sheets %.1f MB (one byte a dot)" % [most[0] * 4.0 / 1048576.0, most[0] / 1048576.0])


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
