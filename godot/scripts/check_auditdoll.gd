## AUDIT (art-heroes, 13 Dec 2026; report branch only, never merged): THE HERO ON THE GEAR SCREEN AGAINST THE SAME HERO IN THE
## WORLD. `--only=auditdoll --cls=<class> --shots=<dir>`. In town: 90 frames of him standing in the world, then the gear screen
## opened and 90 frames of it; each frame the picture shown (its sheet region) and the wall time the frame took, written to
## <dir>/auditdoll_<cls>.json; every 3rd frame of each saved as a still for the contact sheets.
extends RefCounted

const BakedHero := preload("res://scripts/baked_hero.gd")


func _region(hero) -> String:
	var t = hero._sprite.texture
	if t is AtlasTexture:
		return "%s|%s" % [str(t.atlas.get_rid().get_id()), str(t.region)]
	return str(t)


func h_still(hero) -> void:
	hero.unhurt = true


func run(M, hero, out: String) -> void:
	var cls: String = hero.cls
	var tag := cls
	var where := "town"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--unique="):
			var g: Dictionary = (M.loot.gear["mainhand"] as Dictionary).duplicate()
			g["rarity"] = 3
			g["unique"] = a.split("=", true, 1)[1]
			M.loot.gear["mainhand"] = g
			tag += "-" + str(g["unique"])
		if a.begins_with("--at="):
			where = a.split("=", true, 1)[1]
	if where == "town":
		await M.go_to("town", "gate")
	else:
		await M.go_to(where, "down")
		h_still(hero)
	await M._wait(1.0)
	tag += "-" + where
	cls = tag
	var rec := {"cls": cls, "world": [], "doll": [], "world_ms": [], "doll_ms": []}
	var last: int = Time.get_ticks_usec()
	for i in 90:
		await RenderingServer.frame_post_draw
		var now: int = Time.get_ticks_usec()
		rec["world"].append(_region(hero))
		rec["world_ms"].append((now - last) / 1000.0)
		last = now
		if i % 3 == 0 and i < 30:
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_png("%s/world_%s_%02d.png" % [out, cls, i])
	var inv = M._inv
	inv.toggle()
	inv._press("tab", "gear")
	await M._wait(0.3)
	last = Time.get_ticks_usec()
	var art = hero.art
	var side := 0 if art.sides() == 2 else BakedHero.SIDES.find("toward")
	var n: int = art.count(side, BakedHero.IDLE)
	for i in 90:
		await RenderingServer.frame_post_draw
		var now: int = Time.get_ticks_usec()
		rec["doll"].append(int(inv._t * 30.0) % n)
		rec["doll_ms"].append((now - last) / 1000.0)
		last = now
		if i < 30:
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_png("%s/doll_%s_%02d.png" % [out, cls, i])
	rec["idle_n"] = n
	rec["skin"] = str(hero.skin) if "skin" in hero else ""
	rec["in_town"] = hero.in_town
	rec["kit_idle_fps"] = float(hero.kit.C["idleFps"]) if hero.kit != null and hero.kit.C.has("idleFps") else -1.0
	var f := FileAccess.open("%s/auditdoll_%s.json" % [out, cls], FileAccess.WRITE)
	f.store_string(JSON.stringify(rec))
	f.close()
	print("AUDITDOLL %s done: idle %d frames, kit idleFps %s" % [cls, n, rec["kit_idle_fps"]])
	inv.toggle()
