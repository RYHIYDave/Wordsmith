## THE CITY TOWN CLEARED, CHECKED (--only=citytown): the camp inside Vellum's gate, his town from floor 10 on. His words, 3 Dec 2026,
## by 21:15: “Also it's kind of hard to get around in the city town.  Just a lot of stuff in the way and you can't get between the
## guy on the log and the mystic's shop”; by 21:17: “And there's issues with the ceiling and walls which I think got fixed in floor
## 11 that didn't get fixed in the town.  And the second waypoint is super awkward.”
## (--survey=1: pictures only, for the work: the hero set at spots round the camp, `--at=x,y;x,y` for others)
extends RefCounted

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CITYTOWN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _into_camp() -> void:
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 20
	loot.derive()
	M.way_depth = 11
	loot.cleared = 10
	await M.go_to("camp", "in_gate")
	await M._wait(1.2)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	await _into_camp()
	if M._arg("survey") == "1":
		await _survey()
		return


## Pictures for the work: the hero at each spot.
func _survey() -> void:
	var spots: Array = []
	if M._arg("at") != "":
		for s in M._arg("at").split(";"):
			var xy: PackedStringArray = s.split(",")
			spots.append(Vector2(float(xy[0]), float(xy[1])))
	else:
		spots = [Vector2(25.2, 19.5), Vector2(28.5, 31.3), Vector2(35.3, 22.5), Vector2(20.5, 31.5), Vector2(23.5, 33.5), Vector2(39.5, 27.3), Vector2(17.0, 30.5), Vector2(34.5, 15.0)]
	for p in spots:
		h.world = p
		h.position = M.Iso.to_screen(p.x, p.y)
		await M._wait(0.8)
		await M._snap("%s/s_%s_%s.png" % [dir, str(p.x), str(p.y)])
		print("CITYTOWN survey %s: seen through %d, covering %s, tall %d" % [p, M.look.seen_through(), M.look.covering(h.world), M.look._tall.size()])
