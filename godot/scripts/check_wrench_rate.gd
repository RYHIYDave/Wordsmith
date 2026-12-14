## CHECKS: THE RUSTY AND GOLD-PLATED WRENCHES STAND AT THE RATE THEY WERE DRAWN FOR (hero.gd WRENCH_OWN_RATE). `--only=wrenchrate
## --wrenchownrate=1 --shots=<dir> [--film=1]`, in town, the Tinkerer. For the Rusty Wrench and the Gold-Plated Wrench in her hand
## (their looks, 180 standing pictures drawn for 30 a second), and the Sticky Wrench (60, drawn for 10): 60 frames standing in the
## world and 60 on the gear screen, picture changes counted (her sprite's picture; inventory.gd doll_frame). Right: the two at 30
## in both (a 6 s loop), the Sticky Wrench at 10 in both; with the switch off (`--wrenchownrate=0`) the two at 10 (as before).
## `--film=1`: 6 s of her standing in the world, every frame, cut round her: <dir>/film_<unique>_NNN.png (for the side-by-side).
## A line a wrench (WRENCHRATE nn).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
var n := 0
var bad: Array = []


func _pic(h) -> String:
	var t = h._sprite.texture
	return str(t.region) + str(t.atlas.get_rid().get_id()) if t is AtlasTexture else str(t)


func _doll(inv, h) -> int:
	var v = inv.get("doll_frame")
	if v != null:
		return int(v)
	var art = h.art
	var side := 0 if art.sides() == 2 else BakedHero.SIDES.find("toward")
	return int(inv._t * 30.0) % maxi(1, art.count(side, BakedHero.IDLE))


func _count(get_it: Callable) -> float:
	var c := 0
	var last = get_it.call()
	for i in 60:
		await RenderingServer.frame_post_draw
		var v = get_it.call()
		if v != last:
			c += 1
		last = v
	return c * 30.0 / 60.0


func run(M, h, dir: String, film: bool) -> void:
	await M.go_to("town", "gate")
	await M._wait(0.8)
	M.set_class("tinkerer", true)
	await M._wait(0.5)
	var on: bool = bool(h.get("WRENCH_OWN_RATE")) if h.get("WRENCH_OWN_RATE") != null else false
	# (ON at his yes, 13 Dec 2026: asked on unless --wrenchownrate=0)
	var asked_on := not OS.get_cmdline_user_args().has("--wrenchownrate=0")
	for u in ["rustywrench", "goldplatedwrench", "stickywrench"]:
		var g: Dictionary = (M.loot.gear["mainhand"] as Dictionary).duplicate()
		g["rarity"] = 3
		g["unique"] = u
		M.loot.gear["mainhand"] = g
		await M._wait(1.0)
		if film:
			for i in 180:
				await RenderingServer.frame_post_draw
				var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(h.world.x, h.world.y)
				M.get_viewport().get_texture().get_image().get_region(Rect2i(int(p.x) - 60, int(p.y) - 110, 120, 130)).save_png("%s/film_%s_%03d.png" % [dir, u, i])
		var ws: float = await _count(func(): return _pic(h))
		var inv = M._inv
		inv.toggle()
		inv._press("tab", "gear")
		await M._wait(0.3)
		var gs: float = await _count(func(): return _doll(inv, h))
		await M._snap("%s/wrenchrate_%s.png" % [dir, u])
		inv.toggle()
		var side := 0 if h.art.sides() == 2 else BakedHero.SIDES.find("toward")
		var pics: int = h.art.count(side, BakedHero.IDLE)
		var want := 30.0 if asked_on and u != "stickywrench" else 10.0
		var ok := absf(ws - want) <= 1.5 and absf(gs - want) <= 1.5
		n += 1
		if not ok:
			bad.append(n)
		print("WRENCHRATE %02d %s: %s (%s, %d standing pictures), in the world %.1f picture changes a second, on the gear screen %.1f (want %.0f: a loop of %.1f s)" % [
			n, "OK" if ok else "WRONG", u, h.skin, pics, ws, gs, want, pics / want])
	print("WRENCHRATE: switch asked %s, %d wrenches, %d right%s" % ["on" if asked_on else "off", n, n - bad.size(), "" if bad.is_empty() else "; NOT: " + str(bad)])
