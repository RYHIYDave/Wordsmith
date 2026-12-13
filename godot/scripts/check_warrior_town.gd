## CHECKS: THE WARRIOR'S TOWN STANCE AT 10 A SECOND (hero.gd WARRIOR_TOWN_SLOW). `--only=warriortown --warriortownslow=1
## --shots=<dir> [--film=1]`. The Warrior in town (his 12-picture town stance), then on floor 1 (his 60-picture stand): 60 frames
## standing in the world and 60 on the gear screen each, picture changes counted (his sprite's picture; inventory.gd doll_frame).
## Right: in town 10 a second in both with the switch on (30 with it off), on floor 1 30 in both either way. `--film=1`: 4 s of
## him standing in town, every frame, cut round him: <dir>/film_town_NNN.png. A line a place (WARRIORTOWN nn).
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
	var asked_on := OS.get_cmdline_user_args().has("--warriortownslow=1")
	h.unhurt = true
	for place in ["town", "floor1"]:
		if place == "town":
			await M.go_to("town", "gate")
		else:
			await M.go_to("floor1", "down")
		await M._wait(1.0)
		M.set_class("warrior", true)
		await M._wait(1.0)
		if film and place == "town":
			for i in 120:
				await RenderingServer.frame_post_draw
				var p: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(h.world.x, h.world.y)
				M.get_viewport().get_texture().get_image().get_region(Rect2i(int(p.x) - 60, int(p.y) - 110, 120, 130)).save_png("%s/film_town_%03d.png" % [dir, i])
		var ws: float = await _count(func(): return _pic(h))
		var inv = M._inv
		inv.toggle()
		inv._press("tab", "gear")
		await M._wait(0.3)
		var gs: float = await _count(func(): return _doll(inv, h))
		await M._snap("%s/warriortown_%s.png" % [dir, place])
		inv.toggle()
		var side := 0 if h.art.sides() == 2 else BakedHero.SIDES.find("toward")
		var pics: int = h.art.count(side, BakedHero.IDLE)
		var want := 10.0 if asked_on and place == "town" else 30.0
		var ok := absf(ws - want) <= 1.5 and absf(gs - want) <= 1.5
		n += 1
		if not ok:
			bad.append(n)
		print("WARRIORTOWN %02d %s: %s (%d standing pictures), in the world %.1f picture changes a second, on the gear screen %.1f (want %.0f: a loop of %.1f s)" % [
			n, "OK" if ok else "WRONG", place, pics, ws, gs, want, pics / want])
	print("WARRIORTOWN: switch asked %s, %d places, %d right%s" % ["on" if asked_on else "off", n, n - bad.size(), "" if bad.is_empty() else "; NOT: " + str(bad)])
