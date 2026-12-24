## FLOOR 2 LONGER WITH THE CELL ROW, ON THE FLOOR ITSELF (`--only=cellrowfloor --longer=2 --shots=<dir>`; main.gd LONGER 2, cell_row.gd
## lay_floor, turnkey.gd; docs/gameplay/cell_row_and_diggers_breach.md card 6). Floor 2 as it is with the switch off; laid longer: the
## row laid; every cell reached on foot (its door open); the row's table as the plan has it; the turnkey's numbers; his key, the vault
## and POWER; the yard and the Headsman as floor 2's are today; the pay held. Then the hero walks into the row from the first courtyard
## and on down it, the doors banging open as he passes, fights what comes out (the check's hand shortening each fight, his life kept
## full: what is watched is the row, not how hard it is), fights the turnkey, takes his key and goes out by his gate; filmed at the
## game's speed, 15 frames a second, <dir>/film/f*.jpg, with stills; then the key at the vault's door, stills of it opening; the floor
## laid again, POWER on the vault; the yard's gate falling behind him with the Headsman in it.
## A line a thing, OK or WRONG; then the sum, CELLROWFLOOR.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const CellRow := preload("res://scripts/cell_row.gd")
const Iso := preload("res://scripts/iso.gd")
const Keybearers := preload("res://scripts/keybearers.gd")
const Turnkey := preload("res://scripts/turnkey.gd")
## (painted anew he has a pace and irons of his own: check_turnkey_anew.gd)
const TurnkeyNew := preload("res://scripts/turnkey_anew.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var _filming := false
var _fdir := ""
var _fi := 0
var _k := 0
var _caps: Array = []
var _cap := ""
## (what the walk saw: each door as it banged open, how far he was; the halls lit; a rattle; the irons)
var banged := {}
var rattled := {}
var irons_seen := ""
var stuck: Array = []
var most_near := 0
## (the place's glows while he is inside the row: frames inside, and frames inside with one of them shown)
var glow_in := 0
var glow_shown_in := 0
var out_shown_in := 0
var out_who: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CELLROWFLOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


func _go(place: String) -> void:
	M.go_to(place, "start")
	await M._wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(0.6)


func _still(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name])
	print("CELLROWFLOOR still %s" % name)


## Frames go by, every second one kept for the film (15 a second); what the row does watched as they go.
func _roll(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		M.loot.offer = ""
		h.life = h.max_life
		_watch()
		_k += 1
		if _filming and _k % 2 == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_jpg("%s/f%04d.jpg" % [_fdir, _fi], 0.9)
			_caps.append("%04d\t%s" % [_fi, _cap])
			_fi += 1
		if until.is_valid() and until.call():
			return true
	return false


func _watch() -> void:
	var CR = M.cell_row
	if CR == null:
		return
	for dd in CR.doors:
		var k: Vector2i = dd["k"]
		if (dd["state"] == "bang" or dd["state"] == "open") and not banged.has(k):
			banged[k] = h.world.distance_to(CR.door_mid(dd))
		if dd["state"] == "rattle":
			rattled[k] = true
	if CR.inside and M.look != null:
		glow_in += 1
		for gs in M.look._glows1:
			if is_instance_valid(gs) and gs.is_visible_in_tree():
				glow_shown_in += 1
				break
		for m in M._monsters.list:
			# (those on the ground seen through its ways out, `apron`, are rightly seen: cell_row.gd _step_floor)
			var mk: Vector2i = Vector2i(floori(m.world.x), floori(m.world.y)) if is_instance_valid(m) else Vector2i.ZERO
			if is_instance_valid(m) and not m.dead and m.visible and not CR.rect.has_point(mk) and not int(CR.apron.get(mk, CellRow.APRON)) < CellRow.APRON - 1:
				out_shown_in += 1
				var who := "%s at %.0f,%.0f" % [m.title, m.world.x, m.world.y]
				if not out_who.has(who):
					out_who.append(who)
				break
	if not CR.irons.is_empty() and irons_seen.find(str(CR.irons["state"])) < 0:
		irons_seen += str(CR.irons["state"]) + " "
	# (no monster of the row in a wall or a shut door; and how many stand within 3 tiles of him at once)
	var near := 0
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.held_in:
			continue
		var tx := floori(m.world.x)
		var ty := floori(m.world.y)
		# (floor 2's wall climbers are no monsters of the row: they wait behind the wall over it, above everything, till he is in their yard)
		if m.h2 != null and m.h2.has_method("aloft") and m.h2.aloft(m):
			continue
		if CR.rect.has_point(Vector2i(tx, ty)) and not M.map.walkable(tx, ty) and stuck.size() < 6:
			stuck.append("%s at %.1f,%.1f" % [m.title, m.world.x, m.world.y])
		if m.state != "sleep" and m.world.distance_to(h.world) < 3.0:
			near += 1
	most_near = maxi(most_near, near)


## He walks the screen's way `s`: on a phone (touch.gd writes its stick's way over auto_dir each frame) the left thumb's stick
## held that way, else auto_dir (check_cell_row.gd `_walk`).
func _steer(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


## He walks (as a stick held) toward `to` until within `near` of it.
func _walk(to: Vector2, near: float, most: float, until := Callable()) -> void:
	var t := 0.0
	while h.world.distance_to(to) > near and t < most and not (until.is_valid() and until.call()):
		var w: Vector2 = (to - h.world).normalized()
		_steer(Iso.to_screen(w.x, w.y).normalized())
		await _roll(1.0 / 30.0)
		t += 1.0 / 30.0
	_steer(Vector2.ZERO)


## The nearest of the row's monsters awake and out within `reach` of him, in his sight.
func _foe(reach: float):
	var best = null
	var bd := reach
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.held_in or m.state == "sleep" or M._monsters.shut_in(m):
			continue
		var d: float = m.world.distance_to(h.world)
		if d < bd and M._monsters.sees(h.world, m.world):
			bd = d
			best = m
	return best


## He fights `m`: at it, his blows; the check's own taking its life down to nothing over `secs` so that the film goes on.
func _fight(m, secs: float) -> void:
	var t := 0.0
	var from: float = m.life
	while t < secs + 2.0 and is_instance_valid(m) and not m.dead:
		var w: Vector2 = m.world - h.world
		if w.length() > 1.5:
			_steer(Iso.to_screen(w.x, w.y).normalized())
			h.auto_attack = false
		else:
			_steer(Vector2.ZERO)
			h.auto_attack = true
		await _roll(0.1)
		t += 0.1
		var want: float = lerpf(from, 0.0, clampf(t / secs, 0.0, 1.0))
		if is_instance_valid(m) and not m.dead and m.life > want + 0.5:
			m.damage(roundf(m.life - want))
	h.auto_attack = false
	_steer(Vector2.ZERO)


## On down the row to `to`: whatever of it is awake and near him fought first.
func _through(to: Vector2, most: float) -> void:
	var t0 := Time.get_ticks_msec()
	while h.world.distance_to(to) > 0.6 and (Time.get_ticks_msec() - t0) < most * 1000.0 * 3.0:
		var m = _foe(5.0)
		if m != null:
			await _fight(m, 2.4 if m.title == CellRow.TURNKEY_NAME_SHOWN else 1.1)
			continue
		var w: Vector2 = (to - h.world).normalized()
		_steer(Iso.to_screen(w.x, w.y).normalized())
		await _roll(1.0 / 30.0)
	_steer(Vector2.ZERO)


## Every tile reached on foot from `from` over the walk grid, the row's doors and his gate taken as open.
func _reach(from: Vector2i, CR) -> PackedByteArray:
	var W: int = M.map.w
	var H: int = M.map.h
	var open := {}
	for k in CR.door_ks:
		open[k.y * W + k.x] = true
	for x in range(CR.gate_x, CR.gate_x + 3):
		open[CR.gate_wall_y * W + x] = true
	var got := PackedByteArray()
	got.resize(W * H)
	var q: Array[int] = [from.y * W + from.x]
	got[from.y * W + from.x] = 1
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		var x := c % W
		var y := c / W
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= H:
				continue
			var j := ny * W + nx
			if got[j] == 1 or not (M.map.walk[j] == 1 or open.has(j)):
				continue
			got[j] = 1
			q.append(j)
	return got


func _turnkey():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.h2 is Turnkey:
			return m
	return null


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	_fdir = d + "/film"
	DirAccess.make_dir_recursive_absolute(_fdir)
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 9999.0
	h.scene_pace = 1.0
	# THE SWITCH: floor 2's own, off; with it off floor 2 is laid as it is
	_line(bool(Main.LONGER[2]) and CellRow.CELL_ROW_LOOK, "the switches: LONGER 2 %s, CELL_ROW_LOOK %s (both on, at his yes, 3 Dec 2026)" % [Main.LONGER[2], CellRow.CELL_ROW_LOOK])
	var was_arg: Array = Main.longer_arg.duplicate()
	Main.longer_arg = []
	Main.longer_off = [2]
	_line(Main.files_of("floor2") == "floor2", "with the switch off, floor 2's files are floor 2's own: %s" % Main.files_of("floor2"))
	Main.longer_off = []
	Main.longer_arg = was_arg if not was_arg.is_empty() else [2]
	_line(Main.files_of("floor2") == "floor2v3", "with it on (--longer=2), floor2v3: %s" % Main.files_of("floor2"))
	await _go("floor2")
	var CR = M.cell_row
	_line(CR != null and CR.on_floor, "the row laid on the floor: %s" % [CR])
	if CR == null:
		_done()
		return
	var W: int = M.map.w
	var lay: Dictionary = _json(M.dir_of("floor2") + "/layout.json")
	var mon: Dictionary = _json(M.dir_of("floor2") + "/monsters.json")
	var old_lay: Dictionary = _json("res://assets/floor2/layout.json")
	var old_mon: Dictionary = _json("res://assets/floor2/monsters.json")
	print("CELLROWFLOOR the row: rect %s, halls %s %s, guard %s, turnkey's room %s, %d cells, gate %d,%d" % [CR.rect, CR.rooms["hallA"], CR.rooms["hallB"], CR.rooms["guard"], CR.rooms["turnkey"], CR.cell_rs.size(), CR.gate_x, CR.gate_wall_y])
	# EVERY CELL REACHED ON FOOT from where he comes in, its door open; and every monster of the row
	var got := _reach(Vector2i(floori(M.map.start.x), floori(M.map.start.y)), CR)
	var cells_out: Array = []
	for i in CR.cell_rs.size():
		var c: Rect2i = CR.cell_rs[i]
		for y in range(c.position.y, c.end.y):
			for x in range(c.position.x, c.end.x):
				if got[y * W + x] != 1:
					cells_out.append("cell %d at %d,%d" % [i, x, y])
	_line(cells_out.is_empty() and CR.cell_rs.size() == 8, "every cell reached on foot, every tile of all 8: %s" % ["yes" if cells_out.is_empty() else str(cells_out.slice(0, 6))])
	var rows := {}
	var row_far: Array = []
	for m in mon["monsters"]:
		if m.get("row") == null:
			continue
		rows[m["row"]] = int(rows.get(m["row"], 0)) + 1
		var at := Vector2(float(m["x"]), float(m["y"]))
		if got[floori(at.y) * W + floori(at.x)] != 1:
			row_far.append("%s at %.1f,%.1f" % [m["row"], at.x, at.y])
	_line(row_far.is_empty(), "every monster of the row stands on ground reached: %s" % ["yes" if row_far.is_empty() else str(row_far)])
	# THE ROW'S TABLE (1d): 11 dead in irons, 6 shades, 5 keepers, the turnkey and 4 warders; the first cell always 2 in irons
	_line(rows.get("irons", 0) == 11 and rows.get("shade", 0) == 6 and rows.get("keeper", 0) == 5 and rows.get("turnkey", 0) == 1 and rows.get("warder", 0) == 4,
		"the row's table: %s (the plan: irons 11, shade 6, keeper 5, turnkey 1, warder 4)" % [rows])
	var table: Array = []
	var held_ok := true
	for i in CR.doors.size():
		var dd: Dictionary = CR.doors[i]
		var c: Dictionary = CR.R["cells"][i]
		var ins: Array = dd["inside"]
		table.append("%s%d %s %d (held %d)" % [c["hall"], i % 4 + 1, c["what"], int(c["n"]), ins.size()])
		if ins.size() != (0 if c["what"] == "empty" else int(c["n"])):
			held_ok = false
		for m in ins:
			if not m.held_in or m.state != "sleep" or not M._monsters.shut_in(m):
				held_ok = false
		if CR.map.walk[dd["k"].y * W + dd["k"].x] != 0 or CR.map.shut[dd["k"].y * W + dd["k"].x] != 1:
			held_ok = false
	_line(held_ok and CR.R["cells"][0]["what"] == "irons" and int(CR.R["cells"][0]["n"]) == 2,
		"each cell's prisoners shut in it, asleep, out of reach, its door shut: %s" % [", ".join(table)])
	var tk = _turnkey()
	_line(tk != null and tk.title == CellRow.TURNKEY_NAME_SHOWN and absf(tk.max_life - 89.0) < 1.0 and absf(tk.dmg_min - 10.248) < 0.01 and absf(tk.speed - (3.0 if TurnkeyNew.TURNKEY_ANEW else 1.6)) < 0.01 and tk.rarity == "leader",
		"the turnkey: %s, life %s, blow %.1f to %.1f, pace %s, %s, his warders %d" % [tk.title if tk else "-", tk.max_life if tk else 0, tk.dmg_min if tk else 0, tk.dmg_max if tk else 0, tk.speed if tk else 0, tk.rarity if tk else "", M._monsters.list.filter(func(o): return is_instance_valid(o) and tk != null and o.pack_id == tk.pack_id and o != tk).size()])
	# THE YARD AND THE HEADSMAN AS TODAY
	var ob: Dictionary = (old_mon["monsters"] as Array).filter(func(m): return m.get("boss", false))[0]
	var nb: Dictionary = (mon["monsters"] as Array).filter(func(m): return m.get("boss", false))[0]
	var same_boss := true
	for k in ["kind", "name", "life", "maxLife", "dmgMin", "dmgMax", "speed", "r", "xp"]:
		if str(ob.get(k)) != str(nb.get(k)):
			same_boss = false
	var oy: Dictionary = (old_lay["rooms"] as Array).filter(func(r): return r["kind"] == "boss")[0]
	var ny: Dictionary = (lay["rooms"] as Array).filter(func(r): return r["kind"] == "boss")[0]
	_line(same_boss and int(oy["w"]) == int(ny["w"]) and int(oy["h"]) == int(ny["h"]), "the Headsman as today (%s, life %s, %s to %s) and his yard %dx%d (today %dx%d)" % [nb["name"], nb["life"], nb["dmgMin"], nb["dmgMax"], ny["w"], ny["h"], oy["w"], oy["h"]])
	# THE VAULT in the floor's last third: its sealed door POWER's, met far on along the way
	var vd: Dictionary = CR.vault
	var vmid := Vector2(float(vd["middle"]["x"]), float(vd["middle"]["y"])) if not vd.is_empty() else Vector2.ZERO
	_line(not vd.is_empty() and str(vd.get("word", "")) == "power", "the vault's sealed door wants %s, at %.1f,%.1f; the yard at %.1f,%.1f" % [vd.get("word", "-"), vmid.x, vmid.y, float(lay["boss"]["x"]), float(lay["boss"]["y"])])
	# THE PAY HELD (1i): the floor's file's own, its factor on every laid monster's pay but the boss's
	var held: float = M.loot.held_factor(mon)
	var irons_xp := -1.0
	for m in M._monsters.list:
		if is_instance_valid(m) and m.held_in:
			irons_xp = m.xp
			break
	_line(mon.has("payHeld") and held < 1.0 and absf(irons_xp - 8.0 * held) < 0.01 and absf(nb["xp"] - M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss)[0].xp) < 0.01,
		"pay held: %s, factor %.3f; a dead in irons pays %.2f (8 x %.3f); the Headsman %s, unheld" % [mon.get("payHeld"), held, irons_xp, held, nb["xp"]])
	await _walkthrough(CR, W)
	await _vault_by_key(CR)
	await _vault_by_power()
	await _yard()
	_done()


## THE WALK: from the first courtyard in by the row's door, down hall A, the guard room, hall B, to the turnkey; his key; out by his gate.
func _walkthrough(CR, W: int) -> void:
	var door: Dictionary = CR.R["door"]
	var dx := float(door["x"]) + 0.5
	# (between the door and the courtyard's stocks before it: the straight walk in is clear)
	h.world = M._free_near(Vector2(dx, float(CR.rect.end.y) + 1.3))
	h.face = Vector2(0, -1)
	# (the first courtyard as he would have it once he has fought through it: its own packs fallen, that the film is the row's)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not CR.rect.grow(1).has_point(Vector2i(floori(m.world.x), floori(m.world.y))) and m.world.distance_to(h.world) < 18.0:
			m.damage(m.life + 1.0)
	await M._wait(1.2)
	M._hud.card = {}
	M._hud.floor_card = {}
	await _still("01_before_the_row")
	_filming = true
	_cap = "The first courtyard: the row's door in its back wall."
	await _roll(0.8)
	var ha: Rect2i = CR.rooms["hallA"]
	var hb: Rect2i = CR.rooms["hallB"]
	var g: Rect2i = CR.rooms["guard"]
	var tkr: Rect2i = CR.rooms["turnkey"]
	var hy := float(ha.position.y) + 2.0
	_cap = "In by the door, up the way into hall A."
	await _walk(Vector2(dx, float(CR.rect.end.y) - 1.5), 0.4, 6.0)
	await _walk(Vector2(dx, hy), 0.4, 6.0)
	var lit := 0
	for dd in CR.halls[0]["doors"]:
		if float(dd["lit_at"]) >= 0.0:
			lit += 1
	await _roll(0.5)
	await _still("02_hall_a_wakes")
	_cap = "Hall A: the doors bang open as he passes; the prisoners come out one by one."
	await _through(Vector2(float(ha.end.x) - 1.0, hy), 40.0)
	await _still("03_hall_a_behind_him")
	_cap = "The guard room: the keepers."
	await _through(Vector2(float(g.position.x) + g.size.x * 0.5, hy - 1.0), 30.0)
	await _still("04_the_guard_room")
	_cap = "Hall B."
	await _through(Vector2(float(hb.position.x) + 1.0, hy), 20.0)
	var lit_b := 0
	await _roll(0.4)
	for dd in CR.halls[1]["doors"]:
		if float(dd["lit_at"]) >= 0.0:
			lit_b += 1
	await _still("05_hall_b_wakes")
	await _through(Vector2(float(hb.end.x) - 1.0, hy), 50.0)
	_cap = "The turnkey's room: the turnkey, his warders; his irons."
	var tk = _turnkey()
	var tk_at: Vector2 = tk.world if tk != null else Vector2(tkr.position) + Vector2(5, 4)
	# (he comes in toward the turnkey and stands off at his irons' reach, that the throw is seen)
	await _walk(Vector2(float(tkr.position.x) + 0.5, hy), 0.5, 4.0)
	await _roll(2.2, func(): return CR.irons.get("state", "") == "ankles")
	await _roll(0.8)
	await _still("06_the_turnkeys_irons")
	await _through(Vector2(float(tkr.position.x) + 3.0, hy - 1.0), 30.0)
	if tk != null and not tk.dead:
		await _fight(tk, 3.0)
	await _through(Vector2(float(tkr.position.x) + 3.0, hy - 1.0), 20.0)
	_line(tk != null and tk.dead, "the turnkey fought and fallen")
	await _roll(1.0)
	var keys: Array = Keybearers.keys_lying(M._monsters)
	# (or already taken: he stood where the turnkey fell, and walked over it as it dropped)
	_line((not keys.is_empty() and CR.key_node != null) or CR.key_held, "his key lies where he fell: %s%s" % [keys, " (already taken up as he stood over it)" if keys.is_empty() and CR.key_held else ""])
	_cap = "His key lies where he fell; his gate rises."
	await _still("07_his_key_and_his_gate")
	if not keys.is_empty():
		await _walk(keys[0], 0.3, 5.0, func(): return CR.key_held)
		await _roll(0.6)
	_line(CR.key_held, "the key taken: held %s" % CR.key_held)
	var gate_open := true
	for x in range(CR.gate_x, CR.gate_x + 3):
		if M.map.walk[CR.gate_wall_y * W + x] != 1:
			gate_open = false
	_line(gate_open, "his gate risen: its tiles walked on")
	_cap = "Out by his gate into the fifth courtyard."
	var gx := float(CR.gate_x) + 1.5
	await _walk(Vector2(gx, float(CR.rect.end.y) - 2.0), 0.5, 8.0)
	await _walk(Vector2(gx, float(CR.rect.end.y) + 3.0), 0.5, 6.0)
	await _roll(1.0)
	_filming = false
	await _still("08_out_by_his_gate")
	var glows_back := 0
	for gs in M.look._glows1:
		if is_instance_valid(gs) and gs.visible:
			glows_back += 1
	_line(glow_in > 0 and glow_shown_in == 0 and glows_back == M.look._glows1.size() and (M.look._glows1.size() > 0 or M.look.anew != null) and out_shown_in == 0,
		"the courtyards' glows hidden while he is inside the row (%d frames inside, %d with one shown), all %d shown again once he is out (%d); no monster outside its block shown while he is in it (%d frames with one%s)" % [glow_in, glow_shown_in, M.look._glows1.size(), glows_back, out_shown_in, "" if out_who.is_empty() else ": " + str(out_who)])
	h.auto_attack = false
	var far: Array = []
	for k in banged:
		if float(banged[k]) > CellRow.BANG_NEAR + 0.6:
			far.append("%s at %.1f" % [k, banged[k]])
	var full_doors := 0
	for dd in CR.doors:
		if not (dd["pairs"] as Array).is_empty():
			full_doors += 1
	_line(banged.size() == CR.doors.size() and far.is_empty(), "the doors open as he passes: %d of %d banged open, each as he came within %.1f tiles (%s)" % [banged.size(), CR.doors.size(), CellRow.BANG_NEAR, "none further" if far.is_empty() else str(far)])
	_line(lit == 3 and lit_b == 3 and rattled.size() >= 1, "the halls woke: hall A %d of 4 grilles lit, hall B %d of 4; doors seen rattling %d" % [lit, lit_b, rattled.size()])
	var out := 0
	var still_in := 0
	for dd in CR.doors:
		for m in dd["inside"]:
			if is_instance_valid(m) and m.held_in:
				still_in += 1
			else:
				out += 1
	_line(still_in == 0 and out == 17, "every prisoner came out: %d out, %d still in" % [out, still_in])
	_line(TurnkeyNew.TURNKEY_ANEW or irons_seen.find("fly") >= 0, "his irons thrown: %s" % irons_seen)
	_line(stuck.is_empty(), "no monster of the row in a wall or a shut door: %s" % ["none" if stuck.is_empty() else str(stuck)])
	print("CELLROWFLOOR the most of the row awake within 3 tiles of him at once: %d; film %d frames at 15 a second" % [most_near, _fi])
	var f := FileAccess.open(_fdir + "/captions.txt", FileAccess.WRITE)
	f.store_string("\n".join(_caps) + "\n")
	f.close()


## THE KEY AT THE VAULT'S DOOR: within 2.6 tiles of it with the key, it turns (0.6 s), and the door opens as a sealed door does.
func _vault_by_key(CR) -> void:
	var vd: Dictionary = CR.vault
	if vd.is_empty():
		_line(false, "no vault")
		return
	var mid := Vector2(float(vd["middle"]["x"]), float(vd["middle"]["y"]))
	var r: Dictionary = M.map.room(int(vd["room"]))
	var inner := Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
	var outward: Vector2 = (mid - inner)
	outward = Vector2(0, signf(outward.y)) if bool(vd["alongX"]) else Vector2(signf(outward.x), 0)
	h.world = M._free_near(mid + outward * 5.0)
	h.face = -outward
	await M._wait(1.0)
	M._hud.card = {}
	await _still("09_the_vault_sealed_the_key_held")
	_line(CR.key_held and int(vd["want"]) == 0, "at the vault, the key held (%s), the door sealed (%s)" % [CR.key_held, vd["want"]])
	_filming = true
	_fdir = dir + "/vault"
	DirAccess.make_dir_recursive_absolute(_fdir)
	_fi = 0
	await _walk(mid + outward * 2.0, 0.3, 4.0)
	await _roll(0.35)
	_filming = false
	await _still("10_the_key_turns")
	_filming = true
	await _roll(1.0)
	_filming = false
	await _still("11_the_vault_opened_by_the_key")
	var open_tiles := true
	for t in vd["way"]:
		if M.map.walk[int(t)] != 1:
			open_tiles = false
	_line(int(vd["want"]) == 1 and open_tiles and not CR.key_held, "the key opened the vault: open %s, its way walked on %s, the key gone %s" % [vd["want"], open_tiles, not CR.key_held])
	await _walk(inner, 0.6, 4.0)
	await _roll(0.4)
	await _still("12_inside_the_vault")


## The floor laid again: POWER still opens the vault.
func _vault_by_power() -> void:
	await _go("floor2")
	var CR = M.cell_row
	var vd: Dictionary = CR.vault if CR != null else {}
	if vd.is_empty():
		_line(false, "no vault, laid again")
		return
	var mid := Vector2(float(vd["middle"]["x"]), float(vd["middle"]["y"]))
	var sealed: bool = int(vd["want"]) == 0 and not CR.key_held
	M._doors.unseal({"front": ["power"], "behind": []}, mid, 1.0)
	await M._wait(0.6)
	_line(sealed and int(vd["want"]) == 1, "laid again, no key: POWER still opens the vault (sealed %s, then open %s)" % [sealed, vd["want"]])


## THE YARD: reached; its own gate falls behind him with the Headsman alive, as today.
func _yard() -> void:
	var bg: Dictionary = {}
	for d in M.map.doors:
		if d["kind"] == "bossgate":
			bg = d
	if bg.is_empty():
		_line(false, "no yard gate")
		return
	var mid := Vector2(float(bg["middle"]["x"]), float(bg["middle"]["y"]))
	var r: Dictionary = M.map.room(int(bg["room"]))
	var inner := Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
	var way: Vector2 = (inner - mid)
	way = Vector2(0, signf(way.y)) if bool(bg["alongX"]) else Vector2(signf(way.x), 0)
	h.world = M._free_near(mid - way * 3.0)
	await M._wait(0.8)
	await _walk(mid + way * 4.0, 0.4, 5.0)
	await M._wait(2.5)
	await M.scene_over()
	var boss = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss)
	_line(int(bg["want"]) == 0 and not boss.is_empty() and boss[0].kind == "headsman", "the yard reached: its gate fallen behind him (%s), the Headsman there (%s)" % [bg["want"], boss[0].kind if not boss.is_empty() else "-"])
	await _still("13_the_yard_and_the_headsman")


func _done() -> void:
	print("CELLROWFLOOR %d checks, %d wrong%s" % [n, bad.size(), (": " + str(bad)) if not bad.is_empty() else ""])
