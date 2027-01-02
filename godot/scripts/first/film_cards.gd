## WHAT THE HEROES' CARDS HOLD IN THE MEMORY (`--only=firstfilm --of=cards`, nothing is filmed): before the page, as it opens, with every hero chosen once, and after it is shut and, of the heroes drawn new,
## which of their sheets. CARDS <when>: <all pictures, MB> (+<since before the page>).
extends RefCounted

var M
var was := 0.0


func _told(when: String, kinds := false) -> void:
	var now: float = Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
	print("CARDS %s: %.1f MB (%+.1f)" % [when, now, now - was])
	if kinds:
		var F = load("res://scripts/first/first.gd")
		for n in F._files:
			var f = F._files[n].get_ref() if F._files[n] != null else null
			if f != null and f.has_method("held"):
				print("CARDS    %.1f MB of %s: %s" % [f.held(), n, ", ".join(f._hand.keys().map(func(k): return "%d%s" % [k, " hot" if f.hot.has(k) else ""]))])


func run(main, hero, dir: String) -> void:
	M = main
	M.go_to("town", "start")
	await M._wait(4.0)
	was = Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
	_told("before", true)
	var layer := CanvasLayer.new()
	layer.layer = 95
	var cc = preload("res://scripts/class_cards.gd").new()
	cc.main = M
	cc.sfx = M.sfx
	layer.add_child(cc)
	M.add_child(layer)
	await M._wait(1.5)
	_told("open", true)
	M.get_viewport().get_texture().get_image().save_png(dir + "/cards.png")
	var most := 0.0
	for c in cc.saves.keys() + ["warrior", "brawler", "ranger", "tinkerer", "mage", "demon", "cannoneer", "gladiator", "assassin", "spellslinger", "necromancer", "cleric"]:
		cc.chosen = c
		await M._wait(0.8)
		most = maxf(most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
	_told("every hero chosen")
	print("CARDS most: %.1f MB (%+.1f)" % [most, most - was])
	layer.queue_free()
	cc = null
	await M._wait(1.0)
	_told("shut")
	for i in 9:
		await M.get_tree().create_timer(1.0, true, false, true).timeout
	_told("shut, ten seconds on", true)
