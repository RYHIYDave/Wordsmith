## EACH OF A BOSS'S WARNINGS PICTURED (`--roomsigns=1 --signs=slam,fling:0.5:7,irons` beside his own check, which sets him up: tools/room_signs.sh). Of each move: the hero set down
## so many tiles before him, the move begun as his fight begins it, and at each share of its warning a picture, and the same picture without boss and hero:
## <shots>/<move>_<share>.png and <move>_<share>_bare.png. (`--signs=<move>[:<shares, with +>[:<how far off>]]`)
extends Node

const Iso := preload("res://scripts/iso.gd")
## Each move: how its fight is told to begin it, when its warning begins and ends, how far off the hero stands.
const MOVES := {
	"warden": {"slam": [0.0, 0.75, 3.0], "fling": [0.0, 0.8, 7.0], "irons": [0.0, 0.8, 7.0]},
	"unfinished": {"skim": [0.2, 1.24, 7.0], "hurl": [0.45, 1.98, 7.0], "both": [0.3, 1.4, 4.0], "wedge": [0.3, 1.12, 5.0], "stomp": [0.2, 0.92, 3.0], "set": [0.0, 0.62, 5.0], "take": [0.8, 1.84, 5.0]},
	"gking": {"curtains": [0.1, 1.4, 7.0], "decree": [0.1, 1.6, 7.0], "march": [1.33, 6.5, 7.0], "charge": [0.0, 0.8, 7.0], "weight": [1.1, 4.1, 6.0]},
	"stag": {"gore": [0.05, 0.9, 2.6]},
	"headsman": {"leap": [0.0, 0.8, 7.0], "axe": [0.0, 1.3, 7.0], "neck": [0.1, 1.0, 7.0]},
}

var M
var dir := ""
var want := []
var boss = null
var R = null
var h = null
var _busy := false


func begin(main, said: String, d: String) -> void:
	M = main
	dir = d
	want = Array(said.split(","))
	process_priority = -4000
	process_mode = Node.PROCESS_MODE_ALWAYS


func _process(_dt: float) -> void:
	if _busy and h != null and is_instance_valid(h) and is_instance_valid(boss):
		# (after his check has moved his thumbs, before he has: he stands)
		_hold()
	if _busy or M == null or M._monsters == null or M.hero == null or not is_instance_valid(M.hero):
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and MOVES.has(str(m.kind)) and not m.waits and str(m.state) != "sleep" and not M.hero.scene_on and not M._going:
			if m.h2 != null and m.h2.has_method("in_wall") and m.h2.in_wall():
				continue
			boss = m
			_busy = true
			_all()
			return


func _wait(n: int) -> void:
	for i in n:
		await get_tree().process_frame


func _hold() -> void:
	h.life = h.max_life
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	boss.life = maxf(boss.life, boss.max_life * 0.62)


func _all() -> void:
	R = boss.h2
	h = M.hero
	h.unhurt = true
	print("SIGNS begin: %s in %s, he at %s" % [boss.kind, M._where if "_where" in M else "?", boss.world])
	for q in M._monsters.list:
		if is_instance_valid(q) and not is_same(q, boss) and not q.boss:
			q.queue_free()
	var room := Rect2()
	for r in M.map.rooms:
		if str(r["kind"]) == "boss":
			room = Rect2(r["x"], r["y"], r["w"], r["h"])
	var mid: Vector2 = room.get_center() if room.has_area() else boss.world
	if M._arg("mid") != "":
		mid = Vector2(float(M._arg("mid").get_slice(":", 0)), float(M._arg("mid").get_slice(":", 1)))
	var i_n := -1
	for w in want:
		i_n += 1
		var P: PackedStringArray = w.split(":")
		var id := P[0]
		var T: Array = MOVES[str(boss.kind)][id]
		var shares: Array = [0.5]
		if P.size() > 1 and P[1] != "":
			shares = Array(P[1].split("+")).map(func(q): return float(q))
		var off: float = float(P[2]) if P.size() > 2 else float(T[2])
		var way := Vector2.from_angle(deg_to_rad(float(P[3]))) if P.size() > 3 else Vector2(0.3, 1.0).normalized()
		# (he stands behind the middle, the hero before it)
		await _quiet()
		_swept()
		if str(boss.kind) == "unfinished":
			# (the body he has this move in)
			R.body = {"wedge": "h", "stomp": "h", "skim": "h", "take": "d"}.get(id, "r")
		var b: Vector2 = M._free_near(mid - way * off * 0.5)
		boss.world = b
		h.world = M._free_near(b + way * off)
		h._place()
		boss.face = (h.world - b).normalized()
		if str(boss.kind) == "warden":
			R.look = boss.face
		# (the first time longer: what was shot before he was told to stand has gone)
		for i in 60 if i_n > 0 else 200:
			_hold()
			boss._cd = 9.0
			if R.act != null:
				R.act = null
			if str(boss.kind) == "headsman":
				R.up = 0.0
				R.fx.axe = {}
			if str(boss.kind) in ["gking", "stag"] and i % 20 == 19:
				M._perils.list = M._perils.list.filter(func(p): return not str(p.get("a1", "")) in ["gking:weight", "gking:decree", "gking:faces", "gking:sparks", "stag:lane", "stag:gore", "stag:pine", "stag:edge"])
			boss.world = b
			await get_tree().process_frame
		h.world = M._free_near(b + way * off)
		h._place()
		boss.face = (h.world - b).normalized()
		if str(boss.kind) == "warden":
			R.look = boss.face
		if h.kit != null:
			h.kit.clear()
		boss.burn_t = 0.0
		if not _begin(id):
			print("SIGNS WRONG: %s could not begin" % id)
			continue
		for s in shares:
			var at := lerpf(T[0], T[1], s)
			var n := 0
			while (R.act != null or id in ["leap", "axe"]) and _clock(id) < at and n < 900:
				_hold()
				n += 1
				await get_tree().process_frame
			await _pictures("%s_%s_%02d" % [boss.kind, id, roundi(s * 100.0)], id)
	print("SIGNS DONE %s" % boss.kind)
	get_tree().quit()


## (nothing left lying from the move before)
func _swept() -> void:
	if str(boss.kind) == "warden" and R.chain != null and is_instance_valid(R.chain):
		R.chain.broken("let go")
	if str(boss.kind) == "unfinished":
		for b in R.fx.blocks:
			R.fx.crumble(b)
		for q in R.fx.marks:
			R.fx._forget(q)
		R.fx.marks.clear()
		R.fx.rocks.clear()


func _quiet() -> void:
	var n := 0
	while R.act != null and n < 240:
		_hold()
		boss._cd = 9.0
		n += 1
		await get_tree().process_frame
	await _wait(12)


func _clock(id: String) -> float:
	if id == "march":
		for p in M._perils.list:
			if str(p.get("a1", "")) == "gking:decree":
				return 1.33 + float(p["t"])
	if id == "leap":
		return R.fx.clock - float(R.fx._line["t"]) if not R.fx._line.is_empty() else -1.0
	if id == "axe":
		return float(R.fx.axe["t"]) if not R.fx.axe.is_empty() else -1.0
	return float(R.act["t"]) if R.act != null else 99.0


func _begin(id: String) -> bool:
	match str(boss.kind):
		"warden":
			R._begin(boss, id)
			R.act["who"] = h.world
		"headsman":
			if id == "leap":
				R._along_far_wall(boss, h)
			else:
				R._do(boss, "cast" if id == "axe" else id, h)
		"unfinished":
			if id in ["set", "take"]:
				R.fx.lay_block(boss.world.lerp(h.world, 0.42 if id == "set" else 0.55))
				var bl: Dictionary = R.fx.lying()[-1]
				if id == "set":
					var w: Vector2 = (h.world - bl["at"]).normalized()
					boss.world = R._behind(bl["at"], w)
					boss.face = w
					R._do(boss, "set", h, {"block": bl, "way": w})
				else:
					boss.face = (bl["at"] - boss.world).normalized()
					boss.world = R._by(bl["at"], boss.face)
					R._do(boss, "take", h, {"block": bl})
			else:
				R._do(boss, id, h)
		_:
			var i := 0
			for a in R.acts():
				if str(a["id"]).get_slice(":", 1) == ("decree" if id == "march" else id):
					if str(boss.kind) == "gking":
						boss.face = R.square_of((h.world - boss.world).normalized())
					R.act = {"i": i, "id": a["id"], "t": 0.0, "hand": 1, "x": h.world.x, "y": h.world.y, "a": 0.0, "b": 0.0}
					boss.state = "act"
					R.start(boss, a, h)
					return true
				i += 1
			return false
	return true


func _pictures(name_: String, _id: String) -> void:
	get_tree().paused = true
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])
	var hid: Array = []
	for n in [boss, h]:
		if n.visible:
			hid.append(n)
	for n in M._place.get_children():
		if n.get_script() != null and str(n.get_script().resource_path).ends_with("shadows.gd") and n.visible:
			hid.append(n)
	if M.prison_anew != null and M.prison_anew.get("_cast") != null:
		hid.append(M.prison_anew._cast)
	for n in M.find_children("*", "Control", true, false):
		if n.visible and n.get_script() != null and str(n.get_script().resource_path).ends_with("hud.gd"):
			hid.append(n)
	for n in hid:
		n.visible = false
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s_bare.png" % [dir, name_])
	for n in hid:
		n.visible = true
	var S = M._perils.get_meta("room_signs") if M._perils.has_meta("room_signs") else null
	if S != null:
		for key in S._zones:
			var c: Array = S.covers(key)
			if not c.is_empty():
				print("SIGNCOVER %s %s: %d%% of what is struck, %d%% beside it" % [name_, key, roundi(c[0] * 100.0), roundi(c[1] * 100.0)])
	print("SIGN %s: act %.2f, the hero %.1f off" % [name_, float(R.act["t"]) if R.act != null else -1.0, h.world.distance_to(boss.world)])
	get_tree().paused = false
	await get_tree().process_frame
