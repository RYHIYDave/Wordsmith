## CHECKS: THE LEXICON'S OWN WORDS (class_words.gd LEXICON_OWN_WORDS; inventory.gd _lx_pages; the launch audit's `lexicon-hexing`;
## docs/audit/2026-12-15/lexicon-own-words/), `--only=lexiconownwords --shots=<dir> [--phone=1266x585 --touch=1]`: the switch thrown
## here both ways and put back. A line a step (OK or WRONG), pictured, then LEXICONOWNWORDS.
##   OFF: the Lexicon as before (its pages the game's, Hexing a "?" on CONTROL to one who has not found it, Smoking and Charging on
##   no page). ON: a page OWN WORDS holding each paid hero's word as class_words.gd's table has it (a word changed there, the page
##   follows); to one who has not bought the hero, its stone and name and whose it is, never a "?", not counted among the words to
##   find; to an owner, its page as any word's he has found, counted.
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


func _open(tab_name: String, sel: String) -> void:
	if inv.visible:
		inv.toggle()
		await M._wait(0.2)
	inv.open_service("lexicon")
	var pages: Array = inv._lx_pages()
	for i in pages.size():
		if str(pages[i]["name"]) == tab_name:
			inv.lx_tab = i
	inv.lx_sel = sel
	await M._wait(0.2)


func _tframes(ts, k: int) -> void:
	for i in k:
		if ts != null:
			ts._lex.queue_redraw()
		await M.get_tree().process_frame


## The start screen's Lexicon opened at page `at`, the word `sel` chosen; its layout.
func _topen(ts, at: int, sel: String) -> Dictionary:
	ts.open_lexicon()
	ts.lx_tab = at
	ts.lx_sel = sel
	await _tframes(ts, 3)
	return ts._lex_layout()


func _tpic(ts, name: String) -> void:
	if dir == "" or DisplayServer.get_name() == "headless":
		return
	await _tframes(ts, 6)
	shot += 1
	await M._snap("%s/lx_%02d_%s.png" % [dir, shot, name])


func _own_tab(pages: Array) -> Array:
	for p in pages:
		if str(p["name"]) == inv.LX_OWN_TAB:
			return p["words"]
	return []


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
	var total0: int = int(Words.data()["allWords"])

	# --- OFF: as before ---
	CW.set_lexicon_own(false)
	CW.bought = {}
	loot._know("hexing")["found"] = false
	var pages_off: Array = inv._lx_pages()
	_line(pages_off == Words.data()["lexPages"] and inv._lx_total() == total0 and not inv._lx_not_his("hexing"), "OFF: the Lexicon's pages the game's (%d), %d words to find; Hexing on %s as before" % [pages_off.size(), inv._lx_total(), pages_off[inv._lx_page_of("hexing")]["name"]])
	await _open(str(pages_off[inv._lx_page_of("hexing")]["name"]), "")
	await _pic("before_not_bought_control_page")
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	loot._know("hexing")["found"] = true
	await _open(str(pages_off[inv._lx_page_of("hexing")]["name"]), "hexing")
	await _pic("before_bought_hexing_page")

	# --- ON, a player who has bought none of the three ---
	CW.set_lexicon_own(true)
	CW.bought = {}
	loot._know("hexing")["found"] = false
	var pages_on: Array = inv._lx_pages()
	var own: Array = _own_tab(pages_on)
	var elsewhere := false
	for p in pages_on.slice(0, pages_on.size() - 1):
		for w in words:
			if (p["words"] as Array).has(w):
				elsewhere = true
	var hex_was: int = 1 if Words.data()["lexPages"].any(func(p): return (p["words"] as Array).has("hexing")) else 0
	_line(own == words and not elsewhere and pages_on.size() == pages_off.size() + 1 and inv._lx_total() == total0 - hex_was,
		"ON, none bought: a page %s after the rest holding %s, on no other page; %d words to find (the game's %d, less Hexing)" % [inv.LX_OWN_TAB, own, inv._lx_total(), total0])
	var whose_ok := true
	for w in words:
		if not inv._lx_not_his(w):
			whose_ok = false
		await _open(inv.LX_OWN_TAB, w)
		await _pic("after_not_bought_%s" % w)
	_line(whose_ok, "ON, none bought: each shown by its stone and name and whose it is (%s), never a \"?\"" % [", ".join(words.map(func(w): return CW.LEX_WHOSE % CW.hero_name(CW.hero_of(w)).to_upper()))])
	# (found one, still not his: not counted)
	loot._know("hexing")["found"] = true
	var found_not_counted: bool = inv._lx_not_his("hexing") and inv._lx_total() == total0 - hex_was
	_line(found_not_counted, "ON, none bought, Hexing found all the same (a save from before): still the Warlock's, not counted (%d to find)" % inv._lx_total())

	# --- ON, a player who has bought all three ---
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in words:
		loot._know(w)["found"] = true
		# (for the pictures: each used in front and behind once, so that its page reads out what it does, as a word's does once known)
		loot._know(w)["front"] = true
		loot._know(w)["behind"] = true
	var mine := true
	for w in words:
		if inv._lx_not_his(w) or not inv._lx_found(w):
			mine = false
		await _open(inv.LX_OWN_TAB, w)
		await _pic("after_bought_%s" % w)
	_line(mine and inv._lx_total() == total0 - hex_was + words.size(), "ON, all three bought: each its page as any word found (%s), counted: %d words to find" % [words, inv._lx_total()])
	# --- the page follows the table: the Brawler's word changed in it, his page changes with it ---
	var was_w: String = str(CW.T()["of"]["brawler"])
	CW.T()["of"]["brawler"] = "lasting"
	var follows: Array = _own_tab(inv._lx_pages())
	CW.T()["of"]["brawler"] = was_w
	_line(follows.has("lasting") and not follows.has(was_w), "the Brawler's word changed in class_words.gd's table (to Lasting, for the test): OWN WORDS follows it: %s" % [follows])

	# --- THE START SCREEN'S LEXICON (title.gd): the same pages, the same count, the same lines, by the same code ---
	if inv.visible:
		inv.toggle()
		await M._wait(0.2)
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _tframes(ts, 3)
	var all3 := {"warlock": true, "tinkerer": true, "brawler": true}
	# (before: the switch off; one who has bought none, Hexing not found; one who has bought all three, Hexing found)
	CW.set_lexicon_own(false)
	CW.bought = {}
	loot._know("hexing")["found"] = false
	var LT: Dictionary = await _topen(ts, inv._lx_page_of("hexing"), "")
	await _tpic(ts, "title_before_not_bought")
	var t_off_ok: bool = LT["pages"] == Words.data()["lexPages"] and not (LT["found"] as Array).has("hexing") and not CW.lex_not_his("hexing")
	CW.bought = all3
	loot._know("hexing")["found"] = true
	LT = await _topen(ts, inv._lx_page_of("hexing"), "hexing")
	await _tpic(ts, "title_before_bought")
	_line(t_off_ok and LT["pages"] == Words.data()["lexPages"] and LT["open"] == "hexing" and int(LT["at"]) == inv._lx_page_of("hexing"),
		"START SCREEN, OFF: its pages the game's (%d), Hexing on %s as before, a \"? ? ?\" to one who has not found it" % [(LT["pages"] as Array).size(), LT["pages"][LT["at"]]["name"]])
	# (after: the switch on; none bought, then all three)
	CW.set_lexicon_own(true)
	CW.bought = {}
	loot._know("hexing")["found"] = false
	var own_at := (inv._lx_pages() as Array).size() - 1
	var counts_same := true
	var none_ok := true
	for w in words:
		LT = await _topen(ts, own_at, w)
		await _tpic(ts, "title_after_not_bought_%s" % w)
		none_ok = none_ok and LT["open"] == w and CW.lex_not_his(w) and not (LT["found"] as Array).has(w)
	counts_same = counts_same and LT["pages"] == inv._lx_pages() and CW.lex_found_count(ts._found) == CW.lex_found_count(inv._lx_found)
	_line(none_ok and counts_same and CW.lex_total() == inv._lx_total() and str(LT["pages"][own_at]["name"]) == CW.LEX_OWN_TAB,
		"START SCREEN, ON, none bought: the town's pages (%s last), each paid word opens on its name and whose it is, never \"? ? ?\"; %d of %d found, as the town's" % [CW.LEX_OWN_TAB, CW.lex_found_count(ts._found), CW.lex_total()])
	CW.bought = all3
	for w in words:
		loot._know(w)["found"] = true
	var all_ok := true
	for w in words:
		LT = await _topen(ts, own_at, w)
		await _tpic(ts, "title_after_bought_%s" % w)
		all_ok = all_ok and LT["open"] == w and not CW.lex_not_his(w) and ts._found(w)
	_line(all_ok and LT["pages"] == inv._lx_pages() and CW.lex_found_count(ts._found) == CW.lex_found_count(inv._lx_found) and CW.lex_total() == inv._lx_total(),
		"START SCREEN, ON, all three bought: each its word page as any found; %d of %d found, as the town's" % [CW.lex_found_count(ts._found), CW.lex_total()])
	ts.lex_open = false
	M._title_down()
	await _tframes(null, 3)

	CW.set_lexicon_own(was_on)
	CW.bought = was_bought
	print("LEXICONOWNWORDS: %d checks, %d wrong %s" % [n, bad.size(), bad])
