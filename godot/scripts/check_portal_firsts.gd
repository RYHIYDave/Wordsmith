## THE FIRST WORDS, AND WHAT FALLS ON THE FIRST LEVELS (`--only=portalfirsts --portalrun=1 --cls=warrior`; the owner, 27 Dec 2026):
##   FIRST: a new hero of each of the twelve, level 1 won, his talk with the wordsmith to its end: the word he is given (loot.gd FIRST_WORDS), what
##     the wordsmith says of it, the tap's name with it on; and the armourer's pair for the Meldstone.
##   FALLS: 2,000 words a level, levels 1 to 6, for each of the twelve, every hero's own word unlocked: half as an ordinary monster or a chest leaves
##     them (_found), half as one who carries it does (drop_ok, main.gd); and every gift the bosses have (portal_gifts.gd prize), 200 of each a level.
##     WRONG: any word on levels 1 to 5 that is not one of the five damage words; none of the others on level 6.
extends RefCounted

const PR := preload("res://scripts/portal_run.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const Gifts := preload("res://scripts/portal_gifts.gd")
const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const PICKS := {"warrior": "power", "ranger": "poison", "mage": "frost", "brawler": "power", "tinkerer": "lightning", "demon": "fire", "necromancer": "fire",
	"assassin": "poison", "cannoneer": "fire", "gladiator": "power", "cleric": "frost", "spellslinger": "lightning"}
const FIVE := ["power", "fire", "frost", "lightning", "poison"]
const ROLLS := 2000

var M
var h
var bad := 0


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	if M._touch != null:
		M._touch.on = false
	var part: String = M._arg("part")
	if part in ["", "first"]:
		for c in HEROES:
			await _first(c)
	if part in ["", "falls"]:
		await _falls()
	if part == "orb":
		await _orb(_d)
	print("PORTALFIRSTS done: %d wrong" % bad)


func _first(c: String) -> void:
	# (the gear screen the last one's word opened, closed again: the town stands still under it)
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
		await M.get_tree().process_frame
	M.set_class(c, true)
	M.portal = {}
	M._one_life_new()
	var L = M.loot
	L.words = {}
	for i in 3:
		for side in ["front", "behind"]:
			while h.loadout.take(i, side, 0) != "":
				pass
	L.taught = false
	L.ring_lit = false
	L.quest = ""
	h.walked = 1000.0
	PR.of(M)["level"] = 2
	PR.of(M)["talk"] = {"met": true, "back": true, "life": true, "wheel": true}
	M._build("town", "start")
	M._arrived()
	await M._wait(0.4)
	var due: String = M.town.talker.due()
	PR.of(M)["talk"]["trip"] = true
	M.town.talker._heard()
	# (he asks first whether to show the word: word_lesson.gd)
	var asked := ""
	if M.talk_up() and M.talk._asks():
		asked = str(M.talk.lines[-1])
		M.talk._choose("NOT NOW")
	var said := ""
	var t := 0.0
	while t < 12.0 and L.words.is_empty():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if said == "" and M._speech != null:
			said = str(M._speech.talk_line.get("text", M._speech.talk_line)) if M._speech.talk_line is Dictionary and not M._speech.talk_line.is_empty() else ""
	await M.get_tree().process_frame
	if asked != "":
		said = asked
	M.talk_said.erase("word_no")
	var got: Array = L.words.keys()
	var w: String = str(got[0]) if got.size() == 1 else ""
	if w != "":
		h.loadout.put(0, "front", w)
	var tap := str(h.loadout.r(0)["name"]).to_upper()
	var nm := str(M.Words.word(PICKS[c])["name"]).to_upper()
	# (nobody is told of POWER who holds another word)
	var ok: bool = due == "trip" and w == PICKS[c] and said.contains(nm) and (w == "power" or not said.contains("is POWER"))
	if not ok:
		bad += 1
	print("PORTALFIRSTS %s FIRST %-12s given %s; the tap: %s; the Meldstone's pair %s; he said: %s" % ["OK" if ok else "WRONG", c, got, tap, L.meldstone_words(), said])


## (`--part=orb`, with a screen) The number in the red orb: three digits, four, and a barrier's under it.
func _orb(d: String) -> void:
	for q in [["107", 107.0, 0.0], ["1079", 1079.0, 0.0], ["1079_barrier", 1079.0, 1046.0]]:
		for i in 12:
			h.max_life = q[1]
			h.life = q[1]
			h.max_barrier = q[2]
			h.barrier = q[2]
			await M.get_tree().process_frame
		h.life = q[1]
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		print("PORTALFIRSTS orb %s: screen %s" % [q[0], im.get_size()])
		im.get_region(Rect2i(0, 0, im.get_width() / 3, im.get_height() / 3)).save_png(d.path_join("orb_%s.png" % q[0]))
	# (and the whole screen in town: neither his level nor his gold in the corner)
	M.loot.gold = 1234
	PR.of(M)["talk"] = {"met": true, "trip": true, "wheel": true, "life": true}
	M._build("town", "start")
	M._arrived()
	await M._wait(1.0)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(d.path_join("corner_town.png"))


func _falls() -> void:
	var all := {}
	for c in ClassWords.table():
		all[c] = true
	M.set_class("warrior", true)
	M.portal = {}
	M._one_life_new()
	var L = M.loot
	L.ring_lit = true
	L.taught = true
	PR.of(M)["level"] = 2
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor2")
	await M._wait(0.6)
	var was = ClassWords.bought
	ClassWords.bought = all
	print("PORTALFIRSTS own words unlocked: %s" % [ClassWords.owned_words()])
	for n in range(1, 7):
		M.portal["level"] = n
		if L.power() != n:
			bad += 1
			print("PORTALFIRSTS WRONG: level %d is reckoned %d" % [n, L.power()])
		for c in HEROES:
			L.set_class(c, false)
			L.words = {}
			var seen := {}
			for i in ROLLS:
				var w: String = L._found() if i % 2 == 0 else L.drop_ok(L.tilt_word(str(L.words_found_at(6).pick_random())))
				seen[w] = int(seen.get(w, 0)) + 1
			var gifts := {}
			for q in ["furnace", "feather", "jar", "bird"]:
				for i in 200:
					var g := str(Gifts.prize(M, q, n))
					gifts[g] = int(gifts.get(g, 0)) + 1
			var others: Array = seen.keys().filter(func(w): return not FIVE.has(w))
			var others_g: Array = gifts.keys().filter(func(w): return not FIVE.has(w))
			var ok: bool = others.is_empty() and others_g.is_empty() and seen.size() == 5 if n <= 5 else others.size() > 5
			if not ok:
				bad += 1
			if n <= 5:
				print("PORTALFIRSTS %s FALLS level %d %-12s %s other %s; gifts %s other %s" % ["OK" if ok else "WRONG", n, c, FIVE.map(func(w): return "%s %d" % [w, int(seen.get(w, 0))]), others, FIVE.map(func(w): return "%s %d" % [w, int(gifts.get(w, 0))]), others_g])
			else:
				print("PORTALFIRSTS %s FALLS level %d %-12s damage words %d of %d, %d other words: %s; gifts %s" % ["OK" if ok else "WRONG", n, c, FIVE.reduce(func(a, w): return a + int(seen.get(w, 0)), 0), ROLLS, others.size(), others, gifts.keys()])
	# (the wordsmith's shelf, as ever: what may be on it after each level)
	for n in range(1, 7):
		var pool := {}
		for v in 200:
			L.cleared = v
			L.roll_word_stock(n)
			for w in L.word_stock:
				pool[str(w)] = true
		print("PORTALFIRSTS the wordsmith's shelf after level %d, all unlocked: %s" % [n, pool.keys()])
	ClassWords.bought = was
