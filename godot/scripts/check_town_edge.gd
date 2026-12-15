## THE TOWNS' EDGES, ITS PICTURES (`--only=townedge --shots=<dir> --phone=1266x585 --touch=1 [--townedge=0|1]`): the castle hall
## (the first town) and the Shaft's Rim (the endless town) pictured as a phone shows them, at the nine spots across where he may walk
## that the places audit of 13 Dec 2026 took (a tenth and fraction of the way in from each side, the middle, and nine-tenths), with
## look.gd TOWN_EDGE off and on: <dir>/<place>_spot<k>_<off|on>.png. Last line: TOWNEDGE DONE (off|on).
extends RefCounted

var M
var h
var dir := ""
var tag := ""


func _clean() -> void:
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M._touch.on = true
	tag = "on" if preload("res://scripts/look.gd").TOWN_EDGE else "off"
	for where in ["town", "rim"]:
		M._build(where, "start")
		M._arrived()
		await M._wait(1.0)
		var x0 := 9999
		var y0 := 9999
		var x1 := -1
		var y1 := -1
		for ty in M.map.h:
			for tx in M.map.w:
				if M.map.walkable(tx, ty):
					x0 = mini(x0, tx)
					y0 = mini(y0, ty)
					x1 = maxi(x1, tx)
					y1 = maxi(y1, ty)
		var k := 0
		for fy in [0.12, 0.5, 0.88]:
			for fx in [0.12, 0.5, 0.88]:
				h.world = M._free_near(Vector2(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy))
				h._place()
				await M._wait(0.8)
				_clean()
				await M._wait(0.1)
				await M._snap("%s/%s_spot%d_%s.png" % [dir, where, k, tag])
				print("TOWNEDGE %s spot%d %s: at %s" % [where, k, tag, h.world])
				k += 1
	print("TOWNEDGE DONE (%s)" % tag)
