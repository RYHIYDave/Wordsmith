## THE GUARDIAN'S SWING, SEEN (--only=guardianswing; docs/audit/2026-12-26/queue/guardians_swing.md): floor 1's own red troll, as a player meets him, the hero
## beside him; one blow after another, every frame of each kept as the phone shows it and told in a line: his list, his picture, his side, its size, what is drawn.
##   --sides=0,2,4,6   where the hero stands round him, eighths of a turn     --blow=swing|slam|charge     --walks=1  the hero goes round him as he winds up
##   --wall=1  he stands with his back to a wall     --words=vast   his words     --level=40  as deep as that     --as=brute3 ...  another kind in his place (its own blow)
extends RefCounted

var M
var h
var _dir := ""
var _on := false
var _tag := ""
var g


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _keep() -> void:
	if _on and is_instance_valid(g):
		var im: Image = M.get_viewport().get_texture().get_image()
		im.save_jpg("%s/%s_%05d.jpg" % [_dir, _tag, Engine.get_frames_drawn()], 0.95)


func _tell() -> void:
	var S: Sprite2D = g._sprite
	var sz := Vector2.ZERO
	if S.texture != null:
		sz = S.texture.get_size() * S.scale
	var at: Vector2 = g.get_global_transform_with_canvas().origin
	print("GS %s f%05d %s %s t%.3f list %s shown %s side %s pic %dx%d scale %.2f at %.0f,%.0f face %.2f,%.2f mat %s vis %s" % [_tag, Engine.get_frames_drawn(), g.state, g._move, g._t, g._list,
		str(g.trolls.get("key", "-")), str(g.art.side_of(g.face.x, g.face.y)), sz.x, sz.y, S.scale.x, at.x, at.y, g.face.x, g.face.y, str(S.material.get_meta("figure", "?")) if S.material != null else "none", S.visible])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	_dir = dir
	DirAccess.make_dir_recursive_absolute(dir)
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var floor_: String = _arg("on", "floor1")
	if _arg("level") != "":
		M.way_depth = int(_arg("level"))
	await M.go_to(floor_, "down")
	var t := 0.0
	while M._going and t < 10.0:
		await M._wait(0.1)
		t += 0.1
	await M._wait(0.8)
	M.sight.see_all()
	if M._hud != null:
		M._hud.floor_card = {}
	for o in M._monsters.list.duplicate():
		if not is_instance_valid(o):
			continue
		print("ON THE FLOOR %s champion %s figure %s words %s r %.2f range %s scale" % [o.kind, o.champion, o.art.name if o.art != null else "-", o.carries, o.r, o.def.get("range")])
		if g == null and o.champion and o.kind == "brute":
			g = o
		else:
			M._monsters.list.erase(o)
			o.queue_free()
	if g == null:
		print("NO GUARDIAN")
		return
	if _arg("words") != "":
		g.carries = Array(_arg("words").split(","))
	g.max_life = 1e6
	g.life = 1e6
	if _arg("home") != "1":
		var c := _place_for(_arg("wall") == "1")
		g.world = c
	RenderingServer.frame_post_draw.connect(_keep)
	var want: String = _arg("blow", "swing")
	var n := -1
	for i in g._moves.size():
		if g._moves[i]["id"] == want:
			n = i
	print("HIS MOVES ", g._moves.map(func(q): return q["id"]), " far ", g._far(), " vast ", g.vast())
	for s in _arg("sides", "0,2,4,6").split(","):
		await _one(int(s), n)
	print("GUARDIANSWING DONE")


## The widest floor (or the widest with a wall behind him).
func _place_for(wall: bool) -> Vector2:
	var best := Vector2.ZERO
	var most := -1
	for ty in range(4, M.map.h - 4):
		for tx in range(4, M.map.w - 4):
			if not M.map.fits(tx + 0.5, ty + 0.5, 0.5):
				continue
			if wall and M.map.walkable(tx - 1, ty) :
				continue
			var got := 0
			for dy in range(-4, 5):
				for dx in range(-4, 5):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4):
						got += 1
			if got > most:
				most = got
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _one(s: int, n: int) -> void:
	var a := s * PI / 4.0
	var way := Vector2.from_angle(a)
	var c: Vector2 = g.world
	var off: float = float(_arg("off", "1.35"))
	g.state = "chase"
	g._cd = 9.0
	h.world = c + way * off
	h.face = -way
	for i in 40:
		g._cd = 9.0
		g.world = c
		h.world = c + way * off
		await M.get_tree().process_frame
	_tag = "s%d" % s
	_on = true
	for i in 3:
		await M.get_tree().process_frame
	g._start(n, h, off)
	var i := 0
	while i < 50:
		if _arg("walks") == "1" and g.state == "windup":
			h.world = c + Vector2.from_angle(a + i * 0.06) * off
		await M.get_tree().process_frame
		_tell()
		i += 1
		g._cd = 9.0
	_on = false
	g.world = c
