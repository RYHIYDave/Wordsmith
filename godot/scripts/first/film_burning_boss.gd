## A BOSS THAT BURNS, AND WHAT STANDS ROUND HIM (`--only=firstfilm --of=burning_boss --cls=warrior|demon --floors=2,10,12 [--words=fire] [--many=6]`): no film. On each floor its own boss in his own hall, his
## entrance over, and some of its own folk beside him (a floor with no boss: they alone), set alight, nobody struck: <shots>/b_<hero>_<floor>_<n>.png, two with all of it, then him alone.
extends "res://scripts/check_demon_hero.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	for f in str(M._arg("floors")).split(","):
		await _one_floor(int(f))
	print("CHECK burning bosses seen")
	M.get_tree().quit()


func _one_floor(f: int) -> void:
	# (nothing is drawn till they burn: it would be thrown away. It wants --fixed-fps, as tools/first/game.sh runs it, and must go if the game ever gets GPU particles)
	RenderingServer.render_loop_enabled = false
	await _hero_at(str(M._arg("cls")), f)
	h.unhurt = true
	var boss = null
	var folk: Array = []
	for m in M._monsters.list:
		if m.boss:
			boss = m
		elif not m.kind in folk:
			folk.append(m.kind)
	_arena(boss)
	if boss != null:
		for o in M._monsters.list:
			if is_instance_valid(o) and o != boss:
				o.queue_free()
		M._monsters.list.assign([boss])
		h.world = M._free_near(boss.world + Vector2(2.4, 2.4))
		h._place()
		if h.cls == "demon":
			h.kit._roar_due = false
		var t := 0.0
		while t < 25.0 and (boss.waits or h.scene_pace > 0.0):
			_walk((boss.world - h.world).normalized() if boss.waits and boss.world.distance_to(h.world) > 2.5 else Vector2.ZERO)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_walk(Vector2.ZERO)
		home = h.world
	var them: Array = [boss] if boss != null else []
	var many := int(M._arg("many")) if M._arg("many") != "" else 6
	for i in many:
		var m = M._monsters.call_up(folk[i % mini(3, folk.size())], M._free_near(home + Vector2.from_angle(1.1 + i * TAU / many) * (2.6 + 0.5 * (i % 2))), 900, Vector2(0, -1))
		if m != null:
			m.speed = 0.0
			m.state = "recover"
			m._t = 1e9
			m._cd = 1e9
			them.append(m)
	for m in them:
		m.max_life = 1e7
		m.life = 1e7
	await _go(0.4)
	for m in them:
		m.set_alight(10.0, 60.0)
	await _go(1.2)
	RenderingServer.render_loop_enabled = true
	await _go(0.2)
	_feet()
	for n in 2:
		await M._snap("%s/b_%s_%d_%d.png" % [dir, h.cls, f, n])
		await _go(0.7)
	print("CHECK %s on floor %d: boss %s (%s) and %d others burn: band %d, %.1f told" % [h.cls, f, boss.kind if boss != null else "none", ("burning" if boss.burn_t > 0.0 else "NOT burning") if boss != null else "-", them.size() - (1 if boss != null else 0), h.fx.burns.band, h.fx.burns.many])
	if boss == null:
		return
	for m in them:
		if m != boss and is_instance_valid(m):
			M._monsters.take_off(m)
	RenderingServer.render_loop_enabled = false
	await _go(1.3)
	RenderingServer.render_loop_enabled = true
	await _go(0.2)
	await M._snap("%s/b_%s_%d_2.png" % [dir, h.cls, f])


## Each that burns: how many of its flames stand, and whether each stands on a dot of its body in the picture it is shown in (read back here, for the check alone).
func _feet() -> void:
	for q in h.fx.burns._on.values():
		var sp: Sprite2D = q.m._sprite
		var tex: Texture2D = sp.texture
		var img: Image = (tex as AtlasTexture).atlas.get_image() if tex is AtlasTexture else null
		var said := ""
		for k in 3:
			if q.at.is_empty() or q.at[k].y > 1e8 or img == null:
				continue
			var at: Vector2 = q.at[k] / sp.scale - sp.offset
			if sp.flip_h:
				at.x = tex.get_size().x - at.x
			var c := img.get_pixelv(Vector2i((tex as AtlasTexture).region.position + at.floor()))
			var on: bool = c.r > 0.0 if img.get_format() == Image.FORMAT_L8 else c.a > 0.5
			said += (" on him" if on else " IN THE AIR") if q.up[k] > 0.0 else " down"
		print("CHECK feet %s (%s, %s)%s:%s" % [q.m.kind, tex.get_meta(&"pic", ["?"])[0] if tex != null else "-", "large" if q.large else "small", "" if q.m.visible else " unseen", said if said != "" else " NONE"])
