## CHECKS: THE LEXICON'S OWN WORDS (class_words.gd LEXICON_OWN_WORDS, lex_hidden; the launch audit's `lexicon-hexing`;
## docs/audit/2026-12-15/lexicon-own-words/), `--only=lexiconownwords --shots=<dir> [--phone=1266x585 --touch=1]`: the switch thrown
## here both ways and put back. A line a step (OK or WRONG), pictured, then LEXICONOWNWORDS.
##   OFF: the Lexicon as before (Hexing a "?" on CONTROL to one who has not found it). ON: a paid hero's word (class_words.gd's table;
##   a word changed there, the Lexicon follows) whose hero he has not bought and that he has not found is not in the Lexicon: no "?",
##   not counted. Bought, or found all the same: on its page, counted (Smoking and Charging, on no page of the game's, laid on the page
##   class_words.gd LEX_PAGE gives their hero). The town's Lexicon and the start screen's alike.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var inv
var loot
var dir := ""
var n := 0
var bad: Array = []
var shot := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LEXICONOWNWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _pic(name: String) -> void:
	if dir == "" or DisplayServer.get_name() == "headless":
		return  # (no pictures without a screen: a headless run never draws, and would wait for ever)
	var t := 0.0
	while t < 0.8:
		inv.queue_redraw()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	shot += 1
	await M._snap("%s/lx_%02d_%s.png" % [dir, shot, name])


func _open(tab: int, sel: String) -> void:
	if inv.visible:
		inv.toggle()
		await M._wait(0.2)
	inv.open_service("lexicon")
	inv.lx_tab = tab
	inv.lx_sel = sel
	await M._wait(0.2)


func _tframes(ts, k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## The start screen's Lexicon opened at page `at`, the word `sel` chosen; its layout.
func _topen(ts, at: int, sel: String) -> Dictionary:
	if not M.has_node("DailyPanel"):
		ts.open_lexicon()
	var bk = M.get_node("DailyPanel").get_child(0)
	bk.lx_tab = at
	bk.lx_sel = sel
	await _tframes(ts, 3)
	return bk._lex_layout()


func _tpic(ts, name: String) -> void:
	if dir == "" or DisplayServer.get_name() == "headless":
		return
	await _tframes(ts, 6)
	shot += 1
	await M._snap("%s/lx_%02d_%s.png" % [dir, shot, name])


## (the page `p` of these pages holds `w`)
func _has(pages: Array, w: String) -> bool:
	for p in pages:
		if (p["words"] as Array).has(w):
			return true
	return false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	inv = M._inv
	loot = M.loot
	var was_on: bool = CW.lexicon_own_on()
	var was_bought: Dictionary = CW.bought.duplicate()
	M.last_floor = 12
	loot.cleared = 11
	await M.go_to("town", "gate")
	await M._wait(0.8)
	loot.ring_lit = true
	loot.taught = true
	for w in ["power", "frost", "fire", "twin", "pulling", "binding"]:
		loot._know(w)["found"] = true
	var words: Array = CW.all_words()
	var table_words: Array = []
	for c in CW.table():
		table_words.append(str(CW.table()[c]))
	_line(CW.on() and words == table_words.filter(func(w): return Words.data()["words"].has(w)), "the paid heroes' words, from class_words.gd's own table: %s" % [words])
	var game_pages: Array = Words.data()["lexPages"]
	var total0: int = int(Words.data()["allWords"])
	# (Hexing's page in the game's own pages, whatever the switch: CONTROL today)
	var ctl := 0
	for i in game_pages.size():
		if (game_pages[i]["words"] as Array).has("hexing"):
			ctl = i
	var ctl_name := str(game_pages[ctl]["name"])
	# (the paid words on the game's pages: today Hexing; the others on none)
	var on_pages: Array = words.filter(func(w): return _has(game_pages, w))
	var none := {}
	var warlock := {"warlock": true}

	# --- OFF: as before ---
	CW.set_lexicon_own(false)
	CW.bought = none
	loot._know("hexing")["found"] = false
	var on_game_pages := 0
	for p in game_pages:
		on_game_pages += (p["words"] as Array).size()
	_line(inv._lx_pages() == game_pages and inv._lx_total() == total0 and total0 == on_game_pages and (inv._lx_pages()[ctl]["words"] as Array).has("hexing"),
		"OFF, none bought: the game's pages (%d), %d words to find (the words on them); Hexing a \"?\" on %s as before" % [game_pages.size(), total0, ctl_name])
	await _open(ctl, "")
	await _pic("town_today_none_bought")
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in words:
		loot._know(w)["found"] = true
	await _open(ctl, "hexing")
	await _pic("town_today_all_bought")
	for w in words:
		loot._know(w)["found"] = false

	# --- ON, none bought, the words not found ---
	CW.set_lexicon_own(true)
	CW.bought = none
	loot._know("hexing")["found"] = false
	var pg: Array = inv._lx_pages()
	var gone := true
	for w in words:
		if _has(pg, w):
			gone = false
	_line(gone and pg.size() == game_pages.size() and (pg[ctl]["words"] as Array).size() == (game_pages[ctl]["words"] as Array).size() - 1 and inv._lx_total() == total0 - on_pages.size(),
		"ON, none bought, none found: %s on no page (%s one word fewer, no \"?\" for Hexing); %d words to find (the game's %d, less %s)" % [words, ctl_name, inv._lx_total(), total0, on_pages])
	await _open(ctl, "")
	await _pic("town_after_none_bought")
	# (an old save's Hexing: found, so shown and counted)
	loot._know("hexing")["found"] = true
	_line((inv._lx_pages()[ctl]["words"] as Array).has("hexing") and inv._lx_total() == total0,
		"ON, none bought, Hexing found all the same (a save from before): on %s as any found word, counted (%d to find)" % [ctl_name, inv._lx_total()])

	# --- ON, the Warlock bought: as today ---
	CW.bought = warlock
	loot._know("hexing")["found"] = false
	var unfound_ok: bool = inv._lx_pages() == game_pages and inv._lx_total() == total0
	loot._know("hexing")["found"] = true
	_line(unfound_ok and inv._lx_pages() == game_pages and inv._lx_total() == total0,
		"ON, the Warlock bought: as today, Hexing on %s (a \"?\" until found, its page once found), %d to find" % [ctl_name, inv._lx_total()])
	await _open(ctl, "hexing")
	await _pic("town_after_warlock_bought")

	# --- ON, all three bought: Smoking and Charging laid on their pages (class_words.gd LEX_PAGE), counted ---
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in words:
		loot._know(w)["found"] = true
		loot._know(w)["front"] = true
		loot._know(w)["behind"] = true
	pg = inv._lx_pages()
	var where := {}
	var laid_ok := true
	for c in CW.LEX_PAGE:
		var w := str(CW.table()[c])
		var at := -1
		for i in pg.size():
			if (pg[i]["words"] as Array).has(w):
				at = i
		where[w] = str(pg[at]["name"]) if at >= 0 else "none"
		laid_ok = laid_ok and at >= 0 and str(pg[at]["name"]) == str(CW.LEX_PAGE[c])
	_line(laid_ok and (pg[ctl]["words"] as Array).has("hexing") and inv._lx_total() == total0 + CW.LEX_PAGE.size(),
		"ON, all three bought: Hexing on %s; %s; %d words to find (the game's %d and these %d)" % [ctl_name, where, inv._lx_total(), total0, CW.LEX_PAGE.size()])
	for w in words:
		await _open(inv._lx_page_of(w), w)
		await _pic("town_after_all_bought_%s" % w)
	for w in words.filter(func(x): return x != "hexing"):
		loot._know(w)["found"] = false

	# --- a word held back, no hero's now (Charging, the Brawler's combos on): not in the Lexicon unless this save has found it ---
	var held: Array = CW.held_back().filter(func(x): return not words.has(x) and Words.data()["words"].has(x))
	if held.is_empty():
		_line(not CW.T()["of"].values().has("finisher"), "no word held back (the Brawler's combos off): nothing more to show")
	else:
		var hw := str(held[0])
		CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
		var t_all: int = inv._lx_total()
		loot._know(hw)["found"] = false
		var hidden_ok: bool = not _has(inv._lx_pages(), hw)
		loot._know(hw)["found"] = true
		var hp: Array = inv._lx_pages()
		var hat := -1
		for i in hp.size():
			if (hp[i]["words"] as Array).has(hw):
				hat = i
		var shown_ok: bool = hat >= 0 and str(hp[hat]["name"]) == str(CW.LEX_PAGE["brawler"]) and inv._lx_total() == t_all + 1
		_line(hidden_ok and shown_ok, "%s held back (the Brawler's word now %s): not found, in no page and not counted (%d to find); found in an old save, on %s and counted (%d)" % [hw.capitalize(), str(CW.table()["brawler"]).capitalize(), t_all, str(hp[hat]["name"]) if hat >= 0 else "none", inv._lx_total()])
		if shown_ok:
			await _open(hat, hw)
			await _pic("town_after_old_save_%s" % hw)
		loot._know(hw)["found"] = false
		CW.bought = none

	# --- the page goes by the hero, not the word: the Tinkerer's and the Brawler's words swapped in the table, their pages swap ---
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var was_t: String = str(CW.T()["of"]["tinkerer"])
	var was_b: String = str(CW.T()["of"]["brawler"])
	CW.T()["of"]["tinkerer"] = was_b
	CW.T()["of"]["brawler"] = was_t
	var sw: Array = inv._lx_pages()
	var swapped: bool = (sw[inv._lx_page_of(was_b)]["name"]) == CW.LEX_PAGE["tinkerer"] and (sw[inv._lx_page_of(was_t)]["name"]) == CW.LEX_PAGE["brawler"]
	CW.T()["of"]["tinkerer"] = was_t
	CW.T()["of"]["brawler"] = was_b
	_line(swapped, "the page goes by the hero: the two words swapped in class_words.gd's table, %s stands on %s and %s on %s (so the Brawler's Finisher stands on %s)" % [was_b, CW.LEX_PAGE["tinkerer"], was_t, CW.LEX_PAGE["brawler"], CW.LEX_PAGE["brawler"]])
	# --- the Lexicon follows the table: the Brawler's word changed in it (to Lasting, a word of the game's pages, for the test) ---
	CW.bought = none
	var was_w: String = str(CW.T()["of"]["brawler"])
	var lasting_found: bool = loot._know("lasting")["found"]
	loot._know("lasting")["found"] = false
	CW.T()["of"]["brawler"] = "lasting"
	var follows: bool = not _has(inv._lx_pages(), "lasting")
	CW.T()["of"]["brawler"] = was_w
	loot._know("lasting")["found"] = lasting_found
	CW.bought = {"brawler": true}
	CW.T()["of"]["brawler"] = "lasting"
	var once := 0
	for p in inv._lx_pages():
		once += (p["words"] as Array).count("lasting")
	CW.T()["of"]["brawler"] = was_w
	_line(follows and once == 1 and _has(inv._lx_pages(), "lasting"), "the Brawler's word changed in class_words.gd's table (to Lasting, for the test): not bought, Lasting leaves the Lexicon with it; bought, it stands once, on its own page (TIME), not twice")

	# --- THE START SCREEN'S LEXICON (title.gd): the same pages and the same count, by the same code ---
	if inv.visible:
		inv.toggle()
		await M._wait(0.2)
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _tframes(ts, 3)
	CW.set_lexicon_own(false)
	CW.bought = none
	loot._know("hexing")["found"] = false
	var LT: Dictionary = await _topen(ts, ctl, "")
	await _tpic(ts, "title_today_none_bought")
	var t_off: bool = LT["pages"] == game_pages and (LT["pages"][ctl]["words"] as Array).has("hexing")
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in words:
		loot._know(w)["found"] = true
	LT = await _topen(ts, ctl, "hexing")
	await _tpic(ts, "title_today_all_bought")
	for w in words.filter(func(x): return x != "hexing"):
		loot._know(w)["found"] = false
	CW.bought = warlock
	_line(t_off and LT["pages"] == game_pages and LT["open"] == "hexing", "START SCREEN, OFF: the game's pages, Hexing a \"? ? ?\" on %s to one who has not found it, its page once found" % ctl_name)
	CW.set_lexicon_own(true)
	CW.bought = none
	loot._know("hexing")["found"] = false
	LT = await _topen(ts, ctl, "")
	await _tpic(ts, "title_after_none_bought")
	_line(LT["pages"] == inv._lx_pages() and not _has(LT["pages"], "hexing") and CW.lex_total(inv._lx_found) == inv._lx_total() and CW.lex_found_count(inv._lx_found) == CW.lex_found_count(inv._lx_found),
		"START SCREEN, ON, none bought: the town's pages (no Hexing, no \"? ? ?\" for it), %d of %d found, as the town's" % [CW.lex_found_count(inv._lx_found), CW.lex_total(inv._lx_found)])
	CW.bought = warlock
	loot._know("hexing")["found"] = true
	LT = await _topen(ts, ctl, "hexing")
	await _tpic(ts, "title_after_warlock_bought")
	_line(LT["pages"] == game_pages and LT["open"] == "hexing" and CW.lex_total(inv._lx_found) == total0,
		"START SCREEN, ON, the Warlock bought: as today, Hexing's page on %s, %d to find" % [ctl_name, CW.lex_total(inv._lx_found)])
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in words:
		loot._know(w)["found"] = true
	var t_all := true
	for w in words:
		LT = await _topen(ts, inv._lx_page_of(w), w)
		await _tpic(ts, "title_after_all_bought_%s" % w)
		t_all = t_all and LT["open"] == w and LT["pages"] == inv._lx_pages()
	_line(t_all and CW.lex_total(inv._lx_found) == inv._lx_total() and CW.lex_found_count(inv._lx_found) == CW.lex_found_count(inv._lx_found),
		"START SCREEN, ON, all three bought: the town's pages (%s on %s, %s on %s), each its page; %d of %d found, as the town's" % [str(CW.table()["tinkerer"]).capitalize(), CW.LEX_PAGE["tinkerer"], str(CW.table()["brawler"]).capitalize(), CW.LEX_PAGE["brawler"], CW.lex_found_count(inv._lx_found), CW.lex_total(inv._lx_found)])
	M.get_node("DailyPanel").get_child(0).close()
	M._title_down()
	await _tframes(null, 3)

	CW.set_lexicon_own(was_on)
	CW.bought = was_bought
	print("LEXICONOWNWORDS: %d checks, %d wrong %s" % [n, bad.size(), bad])
