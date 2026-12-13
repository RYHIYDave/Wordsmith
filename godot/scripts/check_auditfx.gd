## AUDIT (art-heroes, 13 Dec 2026; report branch only, never merged): HOW BIG EACH WORD'S LOOK IS. `--only=auditfx --shots=<dir>
## [--cases=a,b,...]`, run from main.gd's words set-up (floor 2, the pack of six before him). For each word, in front and behind, his
## Strike with it and 24 frames filmed from the blow (0.8 s); the same with no word as the baseline. Each frame against the
## baseline's frame of the same number: the pixels changed (any channel summed over 90), the most of them in any frame, and the
## box they fill, written to <dir>/auditfx.json; the frame with the most kept as a still.
extends RefCounted

var M
var h
var out := ""
var rec := {}


func _film(name: String) -> Array:
	var imgs: Array = []
	await M._w_strike(h)
	for i in 24:
		await RenderingServer.frame_post_draw
		imgs.append(M.get_viewport().get_texture().get_image())
	return imgs


func _setw(side: String, words: Array) -> void:
	M._w_set(h, 0, side, words)
	await M._wait(0.6)


func run(main, hero, dir: String, cases: String) -> void:
	M = main
	h = hero
	out = dir
	var words: Array = hero.Words.ids().filter(func(w): return not hero.Words.data()["wilds"].has(w) and not hero.Words.data().get("city", {}).get("ids", []).has(w))
	if cases != "":
		words = cases.split(",", false)
	DirAccess.make_dir_recursive_absolute(out + "/fx")
	await _setw("front", [])
	await _save(await _film("none"), "none")
	for side in ["front", "behind"]:
		for w in words:
			await _setw(side, [w])
			await _save(await _film(w), "%s_%s" % [side, w])
			print("AUDITFX %s %s filmed" % [side, w])
	var sp: Sprite2D = h._sprite
	var f := FileAccess.open("%s/auditfx.json" % out, FileAccess.WRITE)
	f.store_string(JSON.stringify({"hero_tex": [sp.texture.get_size().x, sp.texture.get_size().y] if sp.texture != null else [], "hero_scale": sp.scale.x, "words": words}))
	f.close()


func _save(imgs: Array, name: String) -> void:
	for i in imgs.size():
		var im: Image = imgs[i]
		im.save_jpg("%s/fx/%s_%02d.jpg" % [out, name, i], 0.92)
