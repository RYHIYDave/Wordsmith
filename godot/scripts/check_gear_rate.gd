## CHECKS: THE GEAR SCREEN'S FIGURE STANDS AS HE DOES IN THE WORLD (his words, 13 Dec 2026: “the tinkerer frame rate is really weird
## in the inventory screen”). `--only=gearrate --shots=<dir>`, in town. For each of the six heroes (and, `--unique=<id>` given, that
## unique in his hand): 60 frames of him standing in the world, the picture changes counted (his sprite's picture); then the gear
## screen opened, 60 frames, the changes of the standing picture its figure draws counted (inventory.gd doll_frame; before it, the
## formula it drew by, a fixed 30 a second). Each: changes a second in the world and on the gear screen, and whether they agree
## within 1.5. A line a hero (GEARRATE nn); a still of each gear screen.
extends RefCounted

const BakedHero := preload("res://scripts/baked_hero.gd")
const CLASSES := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]
var n := 0
var bad: Array = []


func _pic(h) -> String:
	var t = h._sprite.texture
	return str(t.region) + str(t.atlas.get_rid().get_id()) if t is AtlasTexture else str(t)


func _doll(inv, h) -> int:
	var v = inv.get("doll_frame")
	if v != null:
		return int(v)
	# (the code before: a fixed 30 a second)
	var art = h.art
	var side := 0 if art.sides() == 2 else BakedHero.SIDES.find("toward")
	return int(inv._t * 30.0) % maxi(1, art.count(side, BakedHero.IDLE))


func run(M, h, dir: String, unique: String) -> void:
	await M.go_to("town", "gate")
	await M._wait(0.8)
	var classes: Array = CLASSES if unique == "" else [h.cls]
	for c in classes:
		if unique == "":
			M.set_class(c, true)
		else:
			var g: Dictionary = (M.loot.gear["mainhand"] as Dictionary).duplicate()
			g["rarity"] = 3
			g["unique"] = unique
			M.loot.gear["mainhand"] = g
		await M._wait(1.0)
		var w := 0
		var last := _pic(h)
		for i in 60:
			await RenderingServer.frame_post_draw
			var p := _pic(h)
			if p != last:
				w += 1
			last = p
		var inv = M._inv
		inv.toggle()
		inv._press("tab", "gear")
		await M._wait(0.3)
		var g := 0
		var lf := _doll(inv, h)
		for i in 60:
			await RenderingServer.frame_post_draw
			var f := _doll(inv, h)
			if f != lf:
				g += 1
			lf = f
		await M._snap("%s/gearrate_%s%s.png" % [dir, c, "_" + unique if unique != "" else ""])
		inv.toggle()
		var ws := w * 30.0 / 60.0
		var gs := g * 30.0 / 60.0
		n += 1
		var ok := absf(ws - gs) <= 1.5
		if not ok:
			bad.append(n)
		print("GEARRATE %02d %s: %s%s, in the world %.1f picture changes a second, on the gear screen %.1f%s" % [n, "OK" if ok else "WRONG", c,
			" (" + h.skin + ")" if h.skin != "" else "", ws, gs, "" if ok else " (they should agree)"])
	print("GEARRATE: %d heroes, %d agree%s" % [n, n - bad.size(), "" if bad.is_empty() else "; NOT: " + str(bad)])
