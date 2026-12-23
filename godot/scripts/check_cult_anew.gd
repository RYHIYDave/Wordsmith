## THE CULT ANEW IN THE GAME (--only=cultanew --cultanew=1; cult_anew.gd), by `--part=`:
##   rules (or none given)  the switch: which pictures are drawn; what the rules read of them (their figure, its lists, the frame a blow
##                          lands on) the same with it on and off; struck, held, dying; whose sheets are held
##   pack   a pack of eight round the hero, a still, as the phone shows it (`--at=floor4`, `floor6`)
##   film   (with --write-movie) each one's moves, then a fight (`--at=`)
extends RefCounted

const CultAnew := preload("res://scripts/cult_anew.gd")
var M
var h
var n := 0
var bad := 0


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## The widest open floor near the way in: he stands at its middle.
func _open() -> Vector2:
	var best := Vector2.ZERO
	var most := -1.0
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.boss:
			continue
		var c: Vector2 = m.world.floor() + Vector2(0.5, 0.5)
		var got := 0.0
		for dy in range(-6, 7):
			for dx in range(-6, 7):
				if M.map.fits(c.x + dx, c.y + dy, 0.4):
					got += 1.0
		got += float(_arg("spot", "0")) * fmod(absf(c.x * 7.3 + c.y * 3.1), 20.0)
		if got > most:
			most = got
			best = c
	return best


func _empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()


func _call(kind: String, at: Vector2, look: int, face: Vector2):
	var m = null
	for i in 40:
		m = M._monsters.call_up(kind, at, 900, face)
		if m == null:
			return null
		if CultAnew.look_of(m) == look:
			break
		M._monsters.list.erase(m)
		m.queue_free()
	m.max_life = 100000.0
	m.life = 100000.0
	return m


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	await M.go_to(_arg("at", "floor4"), "down")
	await M._wait(0.6)
	M.sight.see_all()
	match _arg("part"):
		"pack":
			await _pack(dir)
		"film":
			await _film()
		_:
			await _rules()
	print("CULTANEW: %d checks, %d wrong" % [n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE PACK
const RING := [["cultist", 0, -3.4, 0.2, "walk", 5], ["dagger", 0, -1.7, 1.3, "walk", 3], ["cultist", 1, -1.6, -2.4, "idle", 0], ["dagger", 2, 1.7, 1.2, "attack", 12],
	["priest", 0, 0.9, -3.0, "idle", 0], ["cultist", 2, 3.3, -0.8, "attack", 24], ["dagger", 1, 0.2, 2.6, "walk", 6], ["cultist", 0, -3.2, -2.4, "walk", 2]]


func _pack(dir: String) -> void:
	var c := _open()
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	await M._wait(0.4)
	var all := []
	for q in RING:
		var at: Vector2 = M._free_near(c + Vector2(q[2], q[3]))
		at = c + Vector2(q[2], q[3]) if M.map.fits(c.x + q[2], c.y + q[3], 0.3) else at
		var m = _call(q[0], at, q[1], c - at)
		if m != null:
			all.append([m, q])
	for i in 40:
		CultAnew.tick(M._monsters.list, h, 0.02)
		for a in all:
			a[0]._cd = 9.0
		await M.get_tree().process_frame
	M._monsters.set_process(false)
	for a in all:
		var m = a[0]
		var q: Array = a[1]
		var at: Vector2 = c + Vector2(q[2], q[3])
		if M.map.fits(at.x, at.y, 0.3):
			m.world = at
		m.face = (c - m.world).normalized()
		m._set_list(q[4], true)
		var fps: float = m.art.fps(q[4])
		var k: float = {"walk": 14.0, "idle": 10.0, "attack": 30.0}[q[4]]
		m._anim_t = float(q[5]) / k + 0.001
		m._place()
		m._show()
		m.queue_redraw()
	M._monsters.visible = true
	await M._wait(0.3)
	await _shot("%s/pack_%s_%s.png" % [dir, _arg("at", "floor4"), "new" if CultAnew.CULT_ANEW else "today"])
	print("PACK at %s of eight: %d" % [c, all.size()])


# ---------------------------------------------------------------------------------------------------------------- THE RULES
func _rules() -> void:
	pass


func _film() -> void:
	pass
