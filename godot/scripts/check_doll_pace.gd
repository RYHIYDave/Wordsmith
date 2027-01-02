## EVERY HERO STANDS AT ONE PACE (`--only=dollpace --shots=<dir> --fixed-fps 60`; the owner: "The cannoneer's animation seems sped up in the inventory screen"): for each of the twelve the time of one whole
## breath, measured by the pictures shown one after the other: in a dungeon and in town, on the bag's figure at both (inventory.gd _draw_doll: GEAR, STATS, the shops beside it, the Practice room), on his
## card (class_cards.gd) and, for those who have a day, on the day's page (daily_panel.gd). A line a hero, DOLLPACE OK or WRONG: the same to a tenth of a second.
##   HIS CARD'S OWN STAND, no fault: the Tinkerer's without the vial in her hand is ten pictures shorter; the Warrior's is his town stance, held at 10 a second (hero.gd WARRIOR_TOWN_FPS), in town as on the card;
##   the Cleric's and the Necromancer's longer ones drawn for the card (175 and 120 pictures), at the
##   world's 30 a second.
extends RefCounted

const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const CARD_OWN := {"tinkerer": 5.0, "warrior": 1.2, "cleric": 5.83, "necromancer": 4.0}

var M
var h


## One breath: from one coming round of the pictures `at` gives (-1: not standing) to the next, by the game's own clock.
func _breath(at: Callable, most := 16.0) -> float:
	var t := 0.0
	var was := -1
	var from := -1.0
	while t < most:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var i: int = at.call()
		if i < 0:
			from = -1.0
		elif was >= 0 and i < was:
			if from >= 0.0:
				return t - from
			from = t
		was = i
	return -1.0


## The picture he stands in in the world, as drawn: his kit's, or the Warrior's by his own clock.
func _world() -> int:
	if h.kit == null:
		return int(h._t * h.idle_fps()) % h.art.count(h._side, 0)
	var p: Array = h.kit.picture(h._side)
	return int(p[1]) if int(p[0]) == 0 else -1


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	main.loot.taught = true
	main.loot.quest_given = true
	# (his first talk, which holds the game, heard)
	var told: Dictionary = preload("res://scripts/town_talk.gd").told(main)
	told["met"] = true
	told["trip"] = true
	var got := {}
	for place in ["floor1", "town"]:
		main.go_to(place, "gate" if place == "town" else "start")
		await main._wait(1.6)
		if main.talk_up():
			main.talk.hide()
		main.get_tree().paused = false
		if place != "town":
			for m in main._monsters.list.duplicate():
				main._monsters.take_off(m)
		for c in HEROES:
			main.set_class(c, true)
			main._kit_look()
			await main._wait(0.2)
			if not got.has(c):
				got[c] = {}
			got[c][place] = await _breath(_world)
			main._inv.toggle()
			main._inv.open_on(0)
			main._inv._page = "gear"
			await main._wait(0.1)
			got[c][place + " bag"] = await _breath(func(): return main._inv.doll_frame)
			main._inv.toggle()
	# --- the cards
	main.cards_up("floor1")
	var cc = main._cards.get_child(0)
	await main._wait(0.5)
	for c in HEROES:
		# (his own standing pictures there, by the rate the page plays them at; what he does now and then between two rounds is no breath)
		var card: Dictionary = cc.D[c]["card"]
		var n: int = cc._art[c].count(0, 0) - (10 if c == "tinkerer" and cc.TK.TINK_TURRETS else 0)
		got[c]["card"] = (n if c == "tinkerer" else int(card["idle"])) / float(card["idleFps"])
		# (as many pictures as it plays: one more would stand still on the last)
		if c != "tinkerer" and n != int(card["idle"]):
			got[c]["card"] = -1.0
	main._cards.queue_free()
	main._cards = null
	# --- the day's page
	for day in range(1, 47):
		var c := str(main.Daily.entry(day)["cls"])
		if not got.has(c) or got[c].has("day"):
			continue
		var p = load("res://scripts/daily/daily_panel.gd").open(main, day)
		await main.get_tree().process_frame
		var side: int = 0 if p._hero.sides() == 2 or p._demon else p.BakedHero.SIDES.find("toward")
		got[c]["day"] = p._hero.count(side, 0) / p._rate
		p.close()
		await main.get_tree().process_frame
	var wrong := 0
	for c in HEROES:
		var g: Dictionary = got[c]
		var ok := true
		for k in g:
			var want: float = CARD_OWN[c] if k == "card" and CARD_OWN.has(c) else (g["town"] if k.begins_with("town") else g["floor1"])
			ok = ok and g[k] > 0.0 and absf(g[k] - want) <= 0.1
		wrong += 0 if ok else 1
		print("DOLLPACE %s %s: %s" % ["OK" if ok else "WRONG", c, ", ".join(g.keys().map(func(k): return "%s %.2f" % [k, g[k]]))])
	print("DOLLPACE 12 heroes, %d wrong" % wrong)
