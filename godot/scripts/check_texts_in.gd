## THE STORY CHAT'S MOVE AND TALENT TEXTS IN THE GAME (--only=textsin): every class's moves on the gear screen's ATTACKS page, a card
## each, and every talent of every class read on the TALENTS page, its card within the screen. Each move's first line and each
## talent's card printed (TEXTSIN MOVE / TEXTSIN TALENT) to be held against docs/story/move_texts.md and talent_texts.md; a line a
## step (OK or WRONG); pictured: a card for each move, and each class's longest talent cards.
extends RefCounted

const Talents := preload("res://scripts/talents.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TEXTSIN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## The ATTACKS page read at each of his three moves, pictured, its first line printed.
func _moves(inv, tag: String) -> void:
	inv._page = "attacks"
	for i in 3:
		inv._focus = i
		inv.queue_redraw()
		await _run(0.25)
		var id: String = h.loadout.id(i)
		var first: String = str(h.loadout.r(i)["lines"][0])
		print("TEXTSIN MOVE %s %s: %s" % [h.cls, id, first])
		var fit := _fits(inv, i)
		_line(first == str(Words.skill(id)["desc"]) and fit[0], "%s: %s's card begins with its move's text, written whole on the page (%d of %d lines' room)" % [tag, id, fit[1], fit[2]])
		await M._snap("%s/m_%s_%d_%s.png" % [dir, tag, i, id])


## (inventory.gd, the ATTACKS page's foot, a sentence written whole or not at all) Whether the move's text in place `i` is written
## on the page under its damage line; the small lines it takes, and the small lines there is room for under the damage line.
func _fits(inv, i: int) -> Array:
	var K: float = inv.K
	var w: float = inv._hw() - 2.0 * inv.M
	var y: float = inv._rows_end + 4.0 * K
	var end: float = inv._page_y + inv._page_h
	y += 10.0 * K * inv._name_lines(inv._name_parts(i, h.loadout.front[i], h.loadout.behind[i]), w, inv.NORMAL).size()
	if h.move_choices(i).size() > 1:
		end -= 14.0 * K / 2.0 + 8.0 + 2.0
	# (the damage line, one line)
	y += 6.0 * K
	var parts: Array = inv._wrap(str(h.loadout.r(i)["lines"][0]), w, inv.SMALL)
	return [y + parts.size() * 6.0 * K <= end, parts.size(), floori((end - y) / (6.0 * K))]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	await _run(0.8)
	var inv = M._inv
	for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		M.set_class(cls, true)
		M.loot.level = 50
		M.loot.points = 0
		if not inv.visible:
			inv.toggle()
		await _run(0.3)
		await _moves(inv, cls)
		# (the moves his tree swaps in: the Warrior's axe and hammer, the Mage's Ball, Spear and Beam, the Ranger's Snare and Snipe,
		# the Tinkerer's Contraption; the Warlock's demon)
		if cls == "warrior":
			for w in ["battleaxe", "warhammer"]:
				h.talents = [w]
				h.talents_changed()
				await _run(0.2)
				await _moves(inv, w)
		elif cls == "mage":
			h.talents = ["kindling", "ball", "bittercold", "spear", "charged", "beam"]
			h.picks["@tap"] = "ball"
			h.picks["@hold"] = "beam"
			h.talents_changed()
			await _run(0.2)
			await _moves(inv, "mage_ball_beam")
			h.picks["@tap"] = "spear"
			h.talents_changed()
			await _run(0.2)
			await _moves(inv, "mage_spear")
		elif cls == "ranger":
			h.talents = ["widetraps", "snare", "splitshot", "snipe"]
			h.talents_changed()
			await _run(0.2)
			await _moves(inv, "ranger_snare_snipe")
		elif cls == "tinkerer":
			h.talents = ["clustervials", "contraptions"]
			h.talents_changed()
			await _run(0.2)
			await _moves(inv, "tinkerer_contraption")
		elif cls == "warlock":
			h.kit._become("demon")
			await _run(0.2)
			await _moves(inv, "warlock_demon")
			h.kit._become("man")
		# (a long name over it, four words in its slots: as many of its sentences as fit, each whole)
		if cls in ["warlock", "brawler"]:
			inv._page = "attacks"
			var i := 1 if cls == "warlock" else 0
			h.loadout.front[i] = ["volatile", "frenzied"]
			h.loadout.behind[i] = ["lasting", "piercing"]
			h.loadout.refresh()
			inv._focus = i
			inv.queue_redraw()
			await _run(0.25)
			var fit := _fits(inv, i)
			var shown: Array = inv._sentences_in(str(h.loadout.r(i)["lines"][0]), inv._hw() - 2.0 * inv.M, fit[2] * 6.0 * inv.K)
			# (on a screen where it all fits, written whole; where it does not, its first sentences, each whole, and never nothing)
			_line(fit[0] or not shown.is_empty(), "%s: under a name of two lines, %s's text (%d lines) has room for %d: %s" % [cls, h.loadout.id(i), fit[1], fit[2],
				"written whole" if fit[0] else "its first sentences written whole, %d lines" % shown.size()])
			await M._snap("%s/m_%s_long_name_%s.png" % [dir, cls, h.loadout.id(i)])
			h.loadout.front[i] = []
			h.loadout.behind[i] = []
			h.loadout.refresh()
		# THE TALENTS PAGE: every talent's card read, within the screen
		h.talents = Talents.starting(cls)
		h.talents_changed()
		inv._page = "talents"
		var tree := Talents.tree(cls)
		var all_in := true
		var outside: Array = []
		var longest: Array = []
		for t in tree["talents"]:
			inv._tal.sel = t["id"]
			inv.queue_redraw()
			await M.get_tree().process_frame
			await M.get_tree().process_frame
			print("TEXTSIN TALENT %s %s: %s" % [cls, t["id"], t["text"]])
			var r: Rect2 = inv._tal.card.get("r", Rect2())
			var hh: float = inv._vh() / inv.K
			var inside: bool = r.size.y > 0.0 and r.position.y >= 0.0 and r.end.y <= hh + 0.5
			all_in = all_in and inside
			if not inside:
				outside.append("%s %s" % [t["id"], r])
			longest.append([str(t["text"]).length(), t["id"]])
		_line(all_in, "%s: every talent's card (%d) within the screen%s" % [cls, tree["talents"].size(), "" if outside.is_empty() else " (not: %s)" % [outside]])
		longest.sort_custom(func(a, b): return a[0] > b[0])
		for k in 2:
			inv._tal.sel = longest[k][1]
			inv.queue_redraw()
			await _run(0.25)
			await M._snap("%s/t_%s_%d_%s.png" % [dir, cls, k, longest[k][1]])
		inv._page = "gear"
		if inv.visible:
			inv.toggle()
	print("TEXTSIN DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
