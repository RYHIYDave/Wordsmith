## THE UNIQUE ITEMS' TEXTS IN THE NEW STYLE, CHECKED (`--only=uniquetexts --shots=<dir>`): the Story chat's texts, set by him
## (docs/story/unique_texts.md), in the game (unique_texts.gd; inventory.gd does_of). At a phone's size (the window 1266 by 585, as
## the checks' --phone=1266x585: the view 1266 by 584):
##   every unique whose card said what it does has its new text, and none other; each text is the doc's, word for word, its numbers
##     aside (the doc's are one piece's; each card's are its own);
##   every piece the game makes of every unique shows its new text (inventory.gd does_of), those set elsewhere too (the Tinkerer's,
##     the Brawler's);
##   every number on every piece is the piece's own as the game has it worn (uniques.gd set_gear: its tune as the piece rolled it,
##     its halves, a leveling unique's own rolls; the game's own numbers a text names, each held to what the game does), each rolled
##     one the same as the piece's old card said, and no other figure in the text;
##   the doc's own numbers held to the game's: a number that is not rolled as the card shows it, a rolled one within what a piece
##     can roll (one that is not is the doc's to put right, never the game's);
##   no text runs out of its card at the phone's size: no line wider than the card, the card and its buttons within the screen.
## Pictured (`--shots`): one sheet, every unique's card, the old at the left of each pair and the new at its right (sheet.png).
extends RefCounted

const UT := preload("res://scripts/unique_texts.gd")
const Words := preload("res://scripts/words.gd")
const BRAWLER3 := preload("res://scripts/heroes/brawler3.gd")
const BRAWLER4 := preload("res://scripts/heroes/brawler4.gd")
const TINKERER_B := preload("res://scripts/heroes/tinkerer_builds.gd")

## The cards as they said it before (for the old side of the sheet): those set elsewhere, and the Warden's Keys' line he had said
## plainer (28 Nov 2026).
const OLD_SET := {
	"lastround": ["Swipe with 3 globes lit: your flying blow costs no jump."],
	"fourthglobe": ["Your combos hold four globes: the fourth punch is the spinning elbow, the fourth kick the jumping knee."],
	"stickywrench": ["Bombs stick to what they hit and burst a moment later, twice as wide."],
	"foremanswrench": ["Whenever you toss a bomb, each of your Golems lobs one as well."],
}
const OLD_REWORDED := {"Every chest holds one more piece.": "Every chest drops {keys.more|n} more item."}

var M
var h
var L
var U
var inv
var dir := ""
var n := 0
var bad: Array = []
var defs := {}
var pieces := {}
## (his gear as it was, each piece tried put back after)
var keep := {}
var figure := RegEx.create_from_string("[0-9][0-9,]*(\\.[0-9]+)?")


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("UNIQUETEXTS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## The piece of `id` whose rolls are nearest the tune's own (the one pictured and in the doc).
func _mid(id: String) -> Dictionary:
	var best: Dictionary = {}
	var gap := 1e9
	for it in pieces[id]:
		var g := 0.0
		for k in (it.get("uroll", {}) as Dictionary):
			var v: float = float(it["uroll"][k])
			g += absf(v - 1.0) if v < 10.0 else 0.0
		if g < gap:
			gap = g
			best = it
	return best


func _slot_of(it: Dictionary) -> String:
	return "ring1" if it["slot"] == "ring" else str(it["slot"])


## Piece `it` worn alone (the rest of his gear as it was), as the game works it out; `cls` the hero it is worn by.
func _worn(it: Dictionary, cls: String) -> void:
	L.gear[_slot_of(it)] = it
	U.set_gear(L.gear, cls)


## His gear as it was, piece `it` taken off again.
func _unworn(it: Dictionary, cls: String) -> void:
	L.gear[_slot_of(it)] = keep.get(_slot_of(it))
	U.set_gear(L.gear, cls)


func _keep() -> void:
	keep = L.gear.duplicate()


## A number the text names, as the game has it with piece `it` worn: the tune's as rolled, a half, a leveling unique's roll, or a
## fact held against what the game does.
func _real(src: String, it: Dictionary) -> float:
	var id := str(it["unique"])
	if src == "half":
		return float(U.halves.get(id, float(L._uniques["tune"]["half"])))
	if src.begins_with("roll."):
		return U.worn_roll(id, src.trim_prefix("roll."))
	if src.begins_with("fact."):
		return float(facts.get(src.trim_prefix("fact."), -1.0))
	var ks := src.split(".")
	return float(U.ut[ks[0]]) if ks.size() == 1 else float(U.ut[ks[0]][ks[1]])


## The game's own numbers the texts name, each read from what the game does (filled by _facts).
var facts := {}


func _facts() -> void:
	var T: Dictionary = L._uniques["tune"]
	# (the Polyglot's Mantle: two damage words a side worn, one without)
	var it: Dictionary = _mid("polyglotsmantle")
	_worn(it, h.cls)
	var two: int = U.damage_a_side()
	_unworn(it, h.cls)
	var one: int = U.damage_a_side()
	facts["polyglot"] = float(two)
	_line(two == 2 and one == 1 and UT.fact("polyglot") == float(two), "the Polyglot's Mantle: %d damage words a side worn, %d without" % [two, one])
	# (Quickglass: a barrier's wait without it, as the game asks it)
	var wait: float = U.barrier_wait(float(load("res://scripts/hero.gd").BARRIER_WAIT))
	facts["barrierWait"] = wait
	_line(wait == UT.fact("barrierWait"), "Quickglass: without it a barrier waits %.1f seconds" % wait)
	# (the Rot Axe: how long a poison works)
	facts["poisonTime"] = float(Words.data()["poison"]["time"])
	_line(facts["poisonTime"] == UT.fact("poisonTime"), "the Rot Axe: a poison works %.0f seconds" % facts["poisonTime"])
	# (Afterimage: a dodge, and the haste it gives is so much dodge)
	it = _mid("afterimage")
	_worn(it, h.cls)
	h.haste = 0.0
	h.haste_t = 0.0
	U.dodged()
	var dodge: float = h.haste * Words.SWIFT_DODGE if Words.DEFENCE_WORDS else 0.0
	facts["afterDodge"] = dodge
	_line(Words.DEFENCE_WORDS and h.haste == float(T["after"]["haste"]) and dodge == UT.fact("afterDodge"), "Afterimage: a dodge gives haste %.0f, +%.0f dodge" % [h.haste, dodge])
	h.haste = 0.0
	h.haste_t = 0.0
	_unworn(it, h.cls)
	# (the Last Round: the Brawler's combo holds three globes without the Fourth Globe, the Fourth Globe's with it)
	M.set_class("brawler", true)
	await _run(0.2)
	_keep()
	var most: int = h.kit.most()
	it = _mid("fourthglobe")
	_worn(it, "brawler")
	var most4: int = h.kit.most()
	_unworn(it, "brawler")
	facts["globes"] = float(most)
	_line(most == 3 and most4 == int(T["fourth"]["globes"]) and UT.fact("globes") == float(most), "the Brawler: %d globes a combo, %d with the Fourth Globe" % [most, most4])
	M.set_class("warrior", true)
	await _run(0.2)
	_keep()
	# (Starbreaker: an Earthquake with Tremors shakes so many times, heroes/warrior_arms.gd)
	var Tal = load("res://scripts/talents.gd")
	Tal.ready_up()
	facts["tremors"] = float(Tal.D["warriorTune"]["tremors"]["n"])
	_line(facts["tremors"] == UT.fact("tremors"), "Starbreaker: with Tremors an Earthquake shakes %d times" % int(facts["tremors"]))
	# (the Crier's Hush: not a Boss's words, as its text says)
	_line(L._uniques["tune"]["hush"]["bosses"] == false, "the Crier's Hush: a Boss's words are not turned off (hush.bosses false)")


## What piece `it`'s card said before (its old lines; the Brawler's and the Tinkerer's as they were).
func _old(it: Dictionary) -> Array:
	var id := str(it.get("unique", ""))
	if OLD_SET.has(id):
		return OLD_SET[id]
	return (it.get("does", []) as Array).map(func(l): return OLD_REWORDED.get(l, l))


## The figures in a text, each as written ("1,000", "3.4"), without a "%" or an "rd".
func _figures(text: String) -> Array:
	return figure.search_all(text).map(func(m): return m.get_string())


## A figure as a number ("1,000": 1000).
func _num(f: String) -> float:
	return float(f.replace(",", ""))


## A template as a pattern: its words as written, each {source|format} a figure (the doc's), caught in order.
func _pattern(tmpl: String) -> RegEx:
	var out := "^"
	var at := 0
	while true:
		var a := tmpl.find("{", at)
		if a < 0:
			break
		out += _quote(tmpl.substr(at, a - at)) + "([0-9][0-9,.]*(?:st|nd|rd|th)?%?)"
		at = tmpl.find("}", a) + 1
	return RegEx.create_from_string(out + _quote(tmpl.substr(at)) + "$")


func _quote(s: String) -> String:
	var out := ""
	for c in s:
		out += ("\\" + c) if ".+*?()[]{}^$|\\".contains(c) else c
	return out


## The doc's rows: {id: new text}, read from docs/story/unique_texts.md.
func _doc() -> Dictionary:
	var path := ProjectSettings.globalize_path("res://").path_join("../docs/story/unique_texts.md")
	var out := {}
	var re := RegEx.create_from_string("^\\| .*\\(`([a-z]+)`\\) \\| (.*) \\| (.*) \\|$")
	for l in FileAccess.get_file_as_string(path).split("\n"):
		var m := re.search(l)
		if m != null:
			out[m.get_string(1)] = m.get_string(2)
	return out


## Whether source `src` of unique `id` is a number the piece rolls.
func _rolled(id: String, src: String) -> bool:
	return src == "half" or src.begins_with("roll.") or (defs[id].get("rolled", []) as Array).has(src)


## Every number of the text of `id` on every piece of it, against the game's with that piece worn, and against its old card.
func _numbers(id: String) -> Array:
	var cls: String = str(defs[id]["cls"]) if defs[id]["cls"] != null else h.cls
	var wrong: Array = []
	var checked := 0
	for it in pieces[id]:
		_worn(it, cls)
		if not U.worn.has(id):
			wrong.append("not worn")
		var old_figs: Array = _figures(" ".join(_old(it))).map(func(f): return _num(f))
		for tmpl in UT.TEXTS[id]:
			var text: String = UT.fill(str(tmpl), it)
			var rest := text
			for u in UT.UNITS.get(id, []):
				rest = rest.replace(str(u), "")
			for sl in UT.slots(str(tmpl)):
				var shown: String = UT.fmt(UT.value(sl[0], it), sl[1])
				var real: String = UT.fmt(_real(sl[0], it), sl[1])
				checked += 1
				if shown != real:
					wrong.append("%s: %s shown, %s worn" % [sl[0], shown, real])
				if _rolled(id, sl[0]) and not old_figs.has(_num(_figures(shown)[0])):
					wrong.append("%s: %s shown, the old card %s" % [sl[0], shown, _old(it)])
				var k := rest.find(shown)
				if k >= 0:
					rest = rest.substr(0, k) + rest.substr(k + shown.length())
			if not _figures(rest).is_empty() or text.contains("{"):
				wrong.append("a figure not the piece's: %s" % text)
		_unworn(it, h.cls)
	return [wrong, checked]


## The doc's numbers for `id` against the game's: [lines of what differs].
func _doc_numbers(id: String, doc_text: String) -> Array:
	var out: Array = []
	var tmpl := " ".join(UT.TEXTS[id])
	var m := _pattern(tmpl).search(doc_text)
	if m == null:
		return ["the text is not the doc's"]
	var sl := UT.slots(tmpl)
	for i in sl.size():
		var said: String = m.get_string(i + 1)
		var src: String = sl[i][0]
		var f: String = sl[i][1]
		if _rolled(id, src):
			# (a rolled number: within what a piece can roll, the tune's from a fifth under to a fifth over, as any piece made has it)
			var lo := INF
			var hi := -INF
			for it in pieces[id]:
				var v := _num(_figures(UT.fmt(UT.value(src, it), f))[0])
				lo = minf(lo, v)
				hi = maxf(hi, v)
			var d := _num(_figures(said)[0])
			if d < lo - 0.051 or d > hi + 0.051:
				out.append("%s: the doc %s, the pieces %s to %s" % [src, said, lo, hi])
		else:
			var game: String = UT.fmt(UT.value(src, pieces[id][0]), f)
			if said != game:
				out.append("%s: the doc %s, the game %s" % [src, said, game])
	return out


## How the card of `it` sits at this size: [the card's height, its height with the buttons a finger has under it, the widest line,
## the card's room for one, the screen's height].
func _fit(it: Dictionary) -> Array:
	var K: float = inv.K
	var h0: float = inv._card(it, Vector2.ZERO, true, true)
	var foot: float = 2.0 * (3.0 * K + inv.GB_H)
	var inner := 150.0 * K - 10.0 * K
	var widest := 0.0
	var ls: Array = inv.does_of(it).duplicate()
	if it.get("price") != null:
		ls.append(str(it["price"]))
	for l in ls:
		for part in inv._wrap(str(l), inner, inv.NORMAL):
			widest = maxf(widest, inv._width(part, inv.NORMAL))
	return [h0, h0 + foot + 8.0 * K, widest, inner, inv.size.y]


## The card of `it` as the game shows it under the pointer, cut out of the screen: [image, its rect on screen].
func _card_image(it: Dictionary) -> Image:
	var at := Vector2(20, 8)
	inv._hover = {"item": it, "at": at}
	inv.queue_redraw()
	await _run(0.12)
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.convert(Image.FORMAT_RGBA8)
	inv._hover = {}
	# (where inventory.gd _card puts it: the pointer on the right half, the card to its left)
	var K: float = inv.K
	var w := 150.0 * K
	var hh: float = inv._card(it, Vector2.ZERO, false, true)
	var s: Vector2 = inv._to_screen(at)
	var p: Vector2 = s + Vector2(16, 0) if s.x < inv.size.x / 2.0 else s - Vector2(w + 16.0, 0)
	p.x = clampf(p.x, 4.0, inv.size.x - w - 4)
	p.y = clampf(p.y, 4.0, inv.size.y - hh - 4)
	p += inv.get_global_rect().position
	var r := Rect2i(Vector2i(p) - Vector2i(3, 3), Vector2i(int(w) + 6, int(hh) + 6)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
	return img.get_region(r)


## Pairs of [old, new] card pictures on one sheet, `per` pairs a row, a line between the pairs.
func _sheet(pairs: Array, per: int, path: String) -> void:
	var gap := 6
	var pair_gap := 22
	var cw := 0
	for p in pairs:
		cw = maxi(cw, maxi(p[0].get_width(), p[1].get_width()))
	var pw := cw * 2 + gap
	var w := per * pw + (per - 1) * pair_gap + gap * 2
	var heights: Array = []
	var hh := gap
	for r in range(0, pairs.size(), per):
		var rh := 0
		for p in pairs.slice(r, r + per):
			rh = maxi(rh, maxi(p[0].get_height(), p[1].get_height()))
		heights.append(rh)
		hh += rh + pair_gap
	var out := Image.create(w, hh, false, Image.FORMAT_RGBA8)
	out.fill(Color("#07061a"))
	var y := gap
	for r in heights.size():
		var x := gap
		for p in pairs.slice(r * per, r * per + per):
			out.blit_rect(p[0], Rect2i(Vector2i.ZERO, p[0].get_size()), Vector2i(x, y))
			out.blit_rect(p[1], Rect2i(Vector2i.ZERO, p[1].get_size()), Vector2i(x + cw + gap, y))
			x += pw + pair_gap
			if x < w - gap:
				out.fill_rect(Rect2i(x - pair_gap / 2 - 1, y, 2, heights[r]), Color("#3a3560"))
		y += heights[r] + pair_gap
	out.save_png(path)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	L = M.loot
	U = h.uniques
	inv = M._inv
	defs = L._uniques["defs"]
	for id in L._uniques["defs"]:
		pieces[id] = L.unique_pieces(id)
	h.unhurt = true
	# THE PHONE'S SIZE: the window of the checks' --phone=1266x585, the view 1266 by 584
	DisplayServer.window_set_size(Vector2i(1266, 585))
	await _run(0.5)
	if M.get_tree().root.content_scale_size != Vector2i(1266, 584):
		M.get_tree().root.content_scale_size = Vector2i(1266, 584)
		await _run(0.3)
	M.go_to("floor1", "start")
	await _run(1.2)
	M.set_class("warrior", true)
	L.level = 30
	await _run(0.3)
	_keep()
	_line(M.get_tree().root.content_scale_size == Vector2i(1266, 584), "the phone's size: the view %s, the gear screen %s" % [M.get_tree().root.content_scale_size, inv.size])

	# EVERY UNIQUE THAT SAID WHAT IT DOES HAS ITS NEW TEXT, AND NONE OTHER; EACH THE DOC'S, WORD FOR WORD
	var with_text: Array = []
	for id in defs:
		if not _old(_mid(id)).is_empty():
			with_text.append(id)
	var missing: Array = with_text.filter(func(id): return not UT.has(id))
	var extra: Array = UT.TEXTS.keys().filter(func(id): return not with_text.has(id))
	_line(missing.is_empty() and extra.is_empty(), "%d of the %d uniques said what they do on their cards; every one has its new text, and no other (missing %s, extra %s)" % [with_text.size(), defs.size(), missing, extra])
	var doc := _doc()
	var not_doc: Array = []
	var doc_nums: Array = []
	for id in UT.TEXTS:
		if not doc.has(id):
			not_doc.append(id + " (not in the doc)")
			continue
		var r := _doc_numbers(id, str(doc[id]))
		if not r.is_empty() and r[0] == "the text is not the doc's":
			not_doc.append(id)
		elif not r.is_empty():
			doc_nums.append("%s: %s" % [id, "; ".join(r)])
	_line(not_doc.is_empty() and doc.size() == UT.TEXTS.size(), "the doc's %d texts, each in the game word for word, its numbers aside%s" % [doc.size(), "" if not_doc.is_empty() else " (not: %s)" % [not_doc]])
	var grouped := {}
	for g in UT.GROUPS:
		for id in g[1]:
			grouped[id] = g[0]
	_line(UT.TEXTS.keys().all(func(id): return grouped.has(id)) and grouped.size() == UT.TEXTS.size(), "every unique with a text in one kind of piece (%d)" % grouped.size())

	# EVERY PIECE SHOWS ITS NEW TEXT (those set elsewhere too)
	var shows_old: Array = []
	var seen := 0
	for id in UT.TEXTS:
		for it in pieces[id]:
			seen += 1
			if inv.does_of(it) != UT.lines(it):
				shows_old.append("%s: %s" % [id, inv.does_of(it)])
				break
	_line(shows_old.is_empty(), "all %d pieces of the %d uniques with a text show the new text on their cards%s" % [seen, UT.TEXTS.size(), "" if shows_old.is_empty() else " (not: %s)" % [shows_old]])
	var set_there: bool = BRAWLER3.LAST_ROUND == UT.lines(_mid("lastround"))[0] and BRAWLER4.CARDS["lastround"] == UT.lines(_mid("lastround"))[0] and BRAWLER4.CARDS["fourthglobe"] == UT.lines(_mid("fourthglobe"))[0] and TINKERER_B.DOES["stickywrench"] == UT.lines(_mid("stickywrench")) and TINKERER_B.DOES["foremanswrench"] == UT.lines(_mid("foremanswrench"))
	_line(set_there, "the texts set elsewhere, as the doc says (brawler3.gd LAST_ROUND, brawler4.gd CARDS, tinkerer_builds.gd DOES): \"%s\" / \"%s\" / \"%s\" / \"%s\"" % [BRAWLER3.LAST_ROUND, BRAWLER4.CARDS["fourthglobe"], TINKERER_B.DOES["stickywrench"][0], TINKERER_B.DOES["foremanswrench"][0]])

	# THE GAME'S OWN NUMBERS THE TEXTS NAME
	await _facts()

	# EVERY NUMBER IS THE PIECE'S OWN
	var total := 0
	var all_wrong: Array = []
	for id in UT.TEXTS:
		var r := _numbers(id)
		total += int(r[1])
		if not (r[0] as Array).is_empty():
			all_wrong.append("%s: %s" % [id, r[0].slice(0, 3)])
	_line(all_wrong.is_empty(), "every number of every new text on every piece the game makes (%d numbers read) is the piece's own as the game has it worn, each rolled one as its old card said it, and no other figure%s" % [total, "" if all_wrong.is_empty() else ": %s" % [all_wrong]])

	# THE DOC'S NUMBERS AGAINST THE GAME'S (the doc's are one piece's: each one not rolled the game's, each rolled one within what a
	# piece rolls; one that is not is the doc's to put right, never the game's)
	_line(doc_nums.is_empty(), "the doc's numbers: each one not rolled as the card shows it, each rolled one within what a piece can roll%s" % ("" if doc_nums.is_empty() else ": %s" % [doc_nums]))

	# NO TEXT RUNS OUT OF ITS CARD AT THE PHONE'S SIZE
	var over: Array = []
	var tallest := [0.0, ""]
	for id in UT.TEXTS:
		for it in pieces[id]:
			var f := _fit(it)
			if f[2] > f[3] or f[1] > f[4]:
				over.append("%s (card %d, with buttons %d, screen %d; widest line %d of %d)" % [id, f[0], f[1], f[4], f[2], f[3]])
				break
			if f[1] > tallest[0]:
				tallest = [f[1], id]
	_line(over.is_empty(), "no new text runs out of its card at the phone's size, on any piece: every line within the card, every card with its buttons within the screen (the tallest, %s, %d of %d)%s" % [tallest[1], tallest[0], inv.size.y, "" if over.is_empty() else ": %s" % [over]])

	# PRINTED: each new text on the piece pictured, the old beside it
	for g in UT.GROUPS:
		for id in g[1]:
			var it: Dictionary = _mid(id)
			print("UNIQUETEXTS OLD %s %s | %s" % [g[0], id, " / ".join(_old(it))])
			print("UNIQUETEXTS NEW %s %s | %s" % [g[0], id, " / ".join(inv.does_of(it))])

	# THE PICTURE: one sheet, every unique's card, the old beside the new
	if dir != "":
		if not inv.visible:
			inv.toggle()
		await _run(0.4)
		var pairs: Array = []
		for g in UT.GROUPS:
			for id in g[1]:
				var it: Dictionary = _mid(id)
				# (the old card: the same piece, saying what it said)
				var was: Dictionary = it.duplicate(true)
				was["unique"] = id + "~old"
				was["does"] = _old(it)
				var old_img: Image = await _card_image(was)
				var new_img: Image = await _card_image(it)
				pairs.append([old_img, new_img])
		_sheet(pairs, 3, "%s/sheet.png" % dir)
		if inv.visible:
			inv.toggle()
	print("UNIQUETEXTS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
