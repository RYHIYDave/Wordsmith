## THE LEXICON'S MELDS (lexicon_book.gd, lexicon_melds.gd): `--only=lexmelds --touch=1 --phone=1266x585 --shots=<dir> --part=look,every,finger,keep,old,speed`
##   look    the page with 0, 3, 14 and 200 melds, the WORDS page, where it opens from; no letters over others, over an edge or on a button's rim
##   every   each meld there is, read: no letters over others, shrunk or off their panel
##   finger  by touches: out of the bag and the stash; a tap on a meld, on one of its words, back; a drag scrolls and picks nothing; both sorts; CLOSE, Esc; the bag as it was
##   doors   by touches alone: in from the start screen, the bag's RUNES panel and the stash, for a player with no meld, 14 and 200, to MELDS, to the last of them, out
##   keep    a meld made at the stone is in it, once; a hero lost takes none along; written and read; the shops' version leaves one made in it
##   old     a save from before the list, many heroes: filled from what it knows; a save without anything; one that is broken
##   speed   opened, drawn and scrolled through with every meld there is; the memory before and after
##   write   a save as it was before the list, five heroes in it; then the game started for real on it, twice, on the same files:
## `--only=lexmelds_live --part=first`: filled; a meld made; the app put away. `--part=back`: opened again; the hero falls for good, the melds stay.
## Last line: "LEXMELDS DONE: N checks, WRONG: [...]".
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Book := preload("res://scripts/lexicon_book.gd")
const Made := preload("res://scripts/lexicon_melds.gd")
const Save := preload("res://scripts/save.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var L
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LEXMELDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _snap(name_: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await _frames(3)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])


func _touch(at: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = M.get_viewport().get_final_transform() * at
	e.pressed = down
	Input.parse_input_event(e)
	await _frames(2)


func _tap(at: Vector2) -> void:
	await _touch(at, true)
	await _touch(at, false)
	await _frames(3)


func _drag(from: Vector2, to: Vector2, steps := 12) -> void:
	await _touch(from, true)
	for i in steps:
		var e := InputEventScreenDrag.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * from.lerp(to, (i + 1.0) / steps)
		Input.parse_input_event(e)
		await _frames(1)
	await _touch(to, false)


func _page():
	var l = M.get_node_or_null("DailyPanel")
	return l.get_child(0) if l != null and not l.is_queued_for_deletion() else null


func _press(what: String) -> bool:
	var p = _page()
	if p == null:
		return false
	for q in p._hits:
		if q[1] == what:
			await _tap((q[0] as Rect2).get_center() * 2.0)
			return true
	return false


## Every meld there is, in the tables' order.
static func all() -> Array:
	return Words.data()["words"].keys().filter(func(w): return Made.is_one(w))


## So many of them, from all over the table, and their words found.
func _give(k: int) -> void:
	var a := all()
	L.melds_made = []
	for i in mini(k, a.size()):
		Made.add(L, a[(i * 89) % a.size()] if k < a.size() else a[i])
	for w in L.melds_made:
		for p in Words.parts_of(w):
			for s in ["found", "front", "behind", "gear"]:
				L._know(p)[s] = true


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	dir = d
	for part in M._arg("part").split(","):
		match part:
			"look": await _look()
			"every": await _every()
			"finger": await _finger()
			"doors": await _doors()
			"keep": await _keep()
			"old": _old()
			"speed": await _speed()
			"write": _write()
			"first": await _first()
			"back": await _back()
	print("LEXMELDS DONE: %d checks, WRONG: %s" % [n, str(bad)])


# --- what is drawn has its room ---

var _said: Array = []


func _ear(kind: String, _ci, r: Rect2, s: String, size_: int, _align: String, _c: Color, _shift: Vector2) -> void:
	_said.append([kind, r, s, size_])


## The page heard while it is drawn once: [letters over others, letters out of the glass or the panel, letters smaller than the least].
func _heard(p) -> Array:
	_said = []
	S.ear = _ear
	p.queue_redraw()
	await _frames(2)
	S.ear = Callable()
	var wrong: Array = []
	var words: Array = []
	for i in _said.size():
		var q: Array = _said[i]
		# (what is covered again is not seen)
		if q[0] == "cover":
			words = words.filter(func(w): return not (q[1] as Rect2).encloses((w[1] as Rect2).intersection(Rect2(Vector2.ZERO, p.size))))
		if q[0] != "text" or q[2] == "":
			continue
		words.append(q + [i])
		# (the head's count is drawn last of all: one drawing is enough)
		if str(q[2]).contains(" FOUND: "):
			break
	for q in words:
		for k in range(q[4] + 1, _said.size()):
			if _said[k][0] == "slab" and (_said[k][1] as Rect2).intersects(q[1]) and k < words[-1][4]:
				wrong.append("under a button: " + q[2])
		if q[3] < S.LOW:
			wrong.append("too small: " + q[2])
		if not Rect2(Vector2.ZERO, p.size).encloses(q[1]):
			wrong.append("off the glass: " + q[2])
		# (the slab or panel it lies on, the last one drawn round its middle, holds it)
		for k in range(q[4] - 1, -1, -1):
			if _said[k][0] in ["slab", "panel"] and (_said[k][1] as Rect2).has_point((q[1] as Rect2).get_center()):
				if (q[1] as Rect2).position.x < (_said[k][1] as Rect2).position.x + 4.0 or (q[1] as Rect2).end.x > (_said[k][1] as Rect2).end.x - 4.0:
					wrong.append("over its edge: " + q[2])
				break
	for i in words.size():
		for j in i:
			if (words[i][1] as Rect2).grow(-1.0).intersects((words[j][1] as Rect2).grow(-1.0)):
				wrong.append("%s on %s" % [words[i][2], words[j][2]])
	return wrong


func _look() -> void:
	for k in [0, 3, 14, 200]:
		_give(k)
		var p = Book.open(M, "melds")
		await _frames(3)
		await _snap("melds_%d" % k)
		var w: Array = await _heard(p)
		_line(w.is_empty(), "%d melds: every word has its room %s" % [k, str(w.slice(0, 5))])
		if k == 200:
			p._at = 900.0
			await _snap("melds_200_down")
		if k == 14:
			p.do("word:" + str(Words.parts_of(p.open_)[0]))
			await _snap("word")
			w = await _heard(p)
			_line(w.is_empty(), "the WORDS page: every word has its room %s" % str(w.slice(0, 5)))
		p.close()
		await _frames(2)
	await _from()


func _every() -> void:
	# (nothing need be seen: only the letters are listened to)
	# (needs --fixed-fps)
	RenderingServer.render_loop_enabled = false
	# (every meld there is, read once: is any too long for its panel, any name too wide)
	_give(100000)
	var p = Book.open(M, "melds")
	await _frames(3)
	var long: Array = []
	var wrong: Array = []
	for w in p._list:
		p.open_ = w
		p._text_at = 0.0
		var q: Array = await _heard(p)
		if p._read_most > 0.0:
			long.append([roundi(p._read_most), w])
		for s in q:
			wrong.append([w, s])
	long.sort()
	long.reverse()
	_line(wrong.is_empty(), "each of the %d melds read: %d without room %s" % [p._list.size(), wrong.size(), str(wrong.slice(0, 5))])
	RenderingServer.render_loop_enabled = true
	print("LEXMELDS longer than the panel, scrolled: %d %s" % [long.size(), str(long.slice(0, 4))])
	if not long.is_empty():
		p.open_ = long[0][1]
		await _snap("longest")
	p.close()
	await _frames(2)


## Where it opens from.
func _from() -> void:
	_give(14)
	L.ring_lit = true
	L.taught = true
	for w in ["power", "frost", "twin", "swift", "fire"]:
		L.words[w] = 2
	L.words[L.melds_made[0]] = 1
	M._inv.toggle()
	await _frames(4)
	M._inv._press("lex", null)
	await M._wait(0.6)
	await _snap("bag")
	M._inv.toggle()
	await _frames(4)
	M._inv.open_service("lexicon")
	M._inv.visible = true
	await _frames(6)
	await _snap("stash")


func _finger() -> void:
	_give(200)
	L.ring_lit = true
	L.taught = true
	for w in ["power", "frost", "twin"]:
		L.words[w] = 2
	# out of the bag
	M._inv.toggle()
	await _frames(4)
	M._inv._press("lex", null)
	await M._wait(0.6)
	var at := Vector2(-1, -1)
	for q in M._inv._rb.hits:
		if q[1] == "lexicon":
			at = M._inv._to_screen((q[0] as Rect2).get_center()) + M._inv.global_position
	_line(at.x > 0.0, "the RUNES panel has a LEXICON button")
	await _tap(at)
	var p = _page()
	_line(p != null and p.page == "words", "touched: the Lexicon opens on WORDS")
	if p == null:
		return
	await _press("page:melds")
	_line(p.page == "melds" and p._list.size() == 200 and p.open_ == L.melds_made[-1], "MELDS: 200, the newest first and read")
	# a meld, its word, and back
	var second: String = p._list[1]
	await _press("meld:" + second)
	_line(p.open_ == second, "a tap on the second: read")
	var part: String = Words.parts_of(second)[0]
	await _press("word:" + part)
	var L_: Dictionary = p._lex_layout()
	_line(p.page == "words" and p.lx_sel == part and L_["open"] == part, "a tap on %s: its page" % part)
	await _press("page:melds")
	_line(p.page == "melds" and p.open_ == second, "MELDS: back at the same meld")
	# a drag on the list
	var v: Rect2 = p._view
	await _drag(v.get_center() + Vector2(0, 100), v.get_center() - Vector2(0, 100))
	_line(p._at > 150.0 and p._vel > 0.0 and p.open_ == second, "a finger drawn up 200 dots: scrolled %d, nothing picked" % p._at)
	var let: float = p._at
	await _frames(60)
	_line(p._at > let and absf(p._vel) < 60.0, "let go, it runs on the same way and comes to rest: %d, %d" % [let, p._at])
	for i in 60:
		await _drag(v.get_center() + Vector2(0, 150), v.get_center() - Vector2(0, 150), 4)
		if p._at >= p._most:
			break
	_line(p._at == p._most and p._hits.any(func(q): return q[1] == "meld:" + str(p._list[-1])), "drawn on to the end: the first meld ever made is there (%.1f of %.1f)" % [p._at, p._most])
	await _drag(Vector2(v.end.x + 10.0, v.end.y - 10.0), Vector2(v.end.x + 10.0, v.position.y))
	_line(p._at == 0.0, "the bar held and drawn up: at the top (%d)" % p._at)
	await _press("sort:NAME")
	var names: Array = p._list.map(func(w): return str(Words.word(w)["name"]).to_lower())
	var want := names.duplicate()
	want.sort()
	_line(names == want and p.open_ == second, "NAME: %s first, %s last, the same meld read" % [names[0], names[-1]])
	await _press("sort:NEWEST")
	_line(p._list[0] == L.melds_made[-1], "NEWEST: the last one made is first again")
	await _press("close")
	_line(_page() == null and M._inv.visible and M.get_tree().paused and M._inv._lex, "CLOSE: the bag as it was")
	# Esc closes the book alone
	Book.open(M, "melds")
	await _frames(3)
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = KEY_ESCAPE
		e.physical_keycode = KEY_ESCAPE
		e.pressed = down
		Input.parse_input_event(e)
		await _frames(2)
	_line(_page() == null and M._inv.visible, "Esc, or Android's back: the Lexicon closed, the bag still open")
	M._inv.toggle()
	await _frames(4)
	# out of the stash
	M._inv.open_service("lexicon")
	await _frames(6)
	at = Vector2(-1, -1)
	for q in M._inv._hits:
		if str(q[1]) == "lx_melds":
			at = M._inv._to_screen((q[0] as Rect2).get_center()) + M._inv.global_position
	await _tap(at)
	p = _page()
	_line(p != null and p.page == "melds", "the stash's Lexicon: MELDS opens the melds")
	if p != null:
		p.close()
	M._inv.toggle()
	# from the start screen
	var ts = M.title_up("town")
	await _frames(20)
	ts.open_lexicon()
	await _frames(4)
	p = _page()
	_line(p != null and p.page == "words", "the start screen's LEXICON: the same book")
	if p != null:
		await _press("page:melds")
		await _snap("title_melds")
		await _press("close")
		_line(_page() == null and M._title != null and M.get_tree().paused, "CLOSE: the start screen as it was")


func _doors() -> void:
	L.ring_lit = true
	L.taught = true
	for k in [0, 14, 200]:
		_give(k)
		M._inv.toggle()
		await M._wait(0.3)
		await _tap_in_bag("lex", M._inv._hits)
		await M._wait(0.6)
		await _tap_in_bag("lexicon", M._inv._rb.hits)
		await _inside("the bag's RUNES panel", k)
		_line(M._inv.visible, "the bag still open")
		M._inv.toggle()
		await _frames(3)
		M._inv.open_service("stash")
		await M._wait(0.3)
		await _tap_in_bag("svc_swap", M._inv._hits)
		await _tap_in_bag("lx_melds", M._inv._hits)
		await _inside("the stash's Lexicon", k)
		M._inv.toggle()
		await _frames(3)
		var ts = M.title_up("town")
		await M._wait(0.6)
		var items: Array = ts._items()
		for i in items.size():
			if items[i][0] == "lexicon":
				await _tap((ts.layout()["rects"][i] as Rect2).get_center() * 2.0 + ts.global_position)
				break
		await _inside("the start screen", k)
		_line(M._title != null and M.get_tree().paused, "the start screen still up")
		M._title_down()
		await _frames(3)


func _tap_in_bag(what: String, hits: Array) -> void:
	for q in hits:
		if str(q[1]) == what:
			await _tap(M._inv._to_screen((q[0] as Rect2).get_center()) + M._inv.global_position)
			return
	_line(false, "no button %s" % what)


## Open now: to MELDS, the last of them read, CLOSE.
func _inside(from: String, k: int) -> void:
	await _frames(3)
	var p = _page()
	if p == null:
		_line(false, "%s, %d melds: the Lexicon opens" % [from, k])
		return
	if p.page != "melds":
		await _press("page:melds")
	var ok: bool = p.page == "melds" and p._list.size() == k
	if k > 0:
		var v: Rect2 = p._view
		if p._most > 0.0:
			await _drag(Vector2(v.end.x + 10.0, v.position.y + 10.0), Vector2(v.end.x + 10.0, v.end.y))
		await _press("meld:" + str(p._list[-1]))
		ok = ok and p.open_ == L.melds_made[0]
		await _snap("doors_%s_%d" % [from.get_slice(" ", 1), k])
	else:
		ok = ok and p._hits.size() == 3
	await _press("close")
	_line(ok and _page() == null, "%s, %d melds: opened, the first ever made found and read, closed" % [from, k])


func _keep() -> void:
	L.melds_made = []
	L.known = {}
	L.ring_lit = true
	L.meld = "open"
	L.gold = 100000
	M.quest610.dust = 1000
	var done: Array = []
	for q in [["power", "frost"], ["fire", "lightning"], ["power", "frost"], ["lurking", "power"], ["power", "power"]]:
		for w in q:
			L.words[w] = int(L.words.get(w, 0)) + 1
		var why: String = L.meld_words(q[0], q[1], true)
		if why != "":
			print("LEXMELDS not melded: %s: %s" % [q, why])
		elif Words.is_meld(L.melded["word"]) and not done.has(L.melded["word"]):
			done.append(L.melded["word"])
	_line(done.size() == 3 and L.melds_made == done, "melded at the stone, one of them twice, and a Rank II: in the book %s" % str(L.melds_made))
	# a hero lost takes none along
	for w in done:
		L.words.erase(w)
	_line(Save.write(M, null), "the hero lost for good, the file written without one")
	var f: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	L.melds_made = []
	L.known = {}
	Save.restore_meta(M, f["meta"])
	_line(f["run"] == null and L.melds_made == done, "read again: %s" % str(L.melds_made))
	_line(Made.list(L) == [done[2], done[1], done[0]], "the newest first")
	# the shops' version: no Assassin bought
	var CW = load("res://scripts/class_words.gd")
	var Rel = load("res://scripts/release.gd")
	Rel._on = true
	var held: bool = CW.withheld(done[2])
	_line(Made.list(L).has(done[2]), "the shops' version, %s held back from this player: %s; made once, it stays" % [done[2], held])
	Rel._on = false


func _old() -> void:
	var a := all()
	var w := func(i: int) -> String: return a[i]
	L.known = {"power": {"found": true}, w.call(5): {"found": true, "front": true}, w.call(9): {"found": false}, w.call(2): {"found": true}}
	L.stash.fill(null)
	L.stash[0] = {"name": "x", "imbues": [{"word": w.call(30)}]}
	L.lexicon = {"power": 1}
	var runs: Array = []
	for i in 12:
		runs.append({"cls": "x%d" % i, "words": {"power": 3, w.call(40 + i): 1, w.call(60 + i): 0}, "front": [[w.call(80 + i), null], [], []], "behind": [["frost"], [], [w.call(100 + i)]],
			"gear": {"weapon": {"name": "y", "imbues": [{"word": w.call(120 + i)}, {"word": "power"}]}, "ring1": null}, "bag": [null, {"name": "z"}, {"imbues": [{"word": w.call(140 + i)}]}], "talents": {w.call(200): 2}})
	runs.append(null)
	L.melds_made = []
	Made.fill(L, runs)
	var want: Array = [w.call(5), w.call(2)]
	for i in 12:
		want.append_array([w.call(40 + i), w.call(80 + i), w.call(100 + i), w.call(120 + i), w.call(140 + i)])
	want.append(w.call(30))
	_line(L.melds_made == want, "twelve heroes' save from before: %d melds, first those known, then those on attacks, in bags, in gear, in the stash (wanted %d)" % [L.melds_made.size(), want.size()])
	Save.restore_meta(M, {})
	_line(L.melds_made == [], "a save without the list: none")
	Save.restore_meta(M, {"meldsMade": [w.call(1), 5, null, w.call(1), "no_such_meld", ""]})
	_line(L.melds_made == [w.call(1), "no_such_meld"] and Made.list(L) == [w.call(1)], "a broken list: what can be read; one the game does not have is kept and not shown")
	var meta: Dictionary = JSON.parse_string(JSON.stringify(Save.meta_of(M)))
	_line(meta["meldsMade"] == L.melds_made, "written as it is")
	# a new player
	L.known = {}
	L.lexicon = {}
	L.stash.fill(null)
	L.melds_made = []
	Made.fill(L, [null])
	_line(L.melds_made.is_empty(), "a new game: none")


func _speed() -> void:
	var mb := func() -> float: return OS.get_static_memory_usage() / 1048576.0
	_give(100000)
	M._inv.toggle()
	await _frames(10)
	var m0: float = mb.call()
	var t := Time.get_ticks_usec()
	var p = Book.open(M, "melds")
	await _frames(1)
	var opened := (Time.get_ticks_usec() - t) / 1000.0
	await _frames(5)
	var m1: float = mb.call()
	var worst := 0.0
	while p._at < p._most:
		p._at += 120.0
		t = Time.get_ticks_usec()
		await _frames(1)
		worst = maxf(worst, (Time.get_ticks_usec() - t) / 1000.0)
	var m2: float = mb.call()
	p.close()
	await _frames(5)
	_line(opened < 300.0 and m2 - m0 < 12.0, "%d melds: open in %.0f ms; scrolled through, the slowest frame %.0f ms; memory in the bag %.1f MB, open %.1f, scrolled through %.1f, closed %.1f" % [p._list.size() if is_instance_valid(p) else all().size(), opened, worst, m0, m1, m2, mb.call()])
	M._inv.toggle()


# --- the game started for real ---

func _file() -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))


## (the five heroes' melds: known, in a bag, on an attack, in gear; the last is with one hero alone)
const OLD := ["avalanche", "wildfire", "pentup", "thunder", "scald"]


## (the one known to be made comes first; among the heroes the save tells no order, and writes them by their names)
func _same(had: Array, want: Array) -> bool:
	return had.size() == want.size() and had[0] == want[0] and want.all(func(w): return had.has(w))


func _write() -> void:
	var runs := {}
	for i in 5:
		var c: String = ["warrior", "mage", "ranger", "cleric", "gladiator"][i]
		M.set_class(c, true)
		L.words = {"power": 1}
		M.hero.loadout.front = [[], [], []]
		if i == 1:
			L.words["wildfire"] = 1
		if i == 2:
			M.hero.loadout.front = [["pentup"], [], []]
		runs[c] = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		if i == 3:
			runs[c]["bag"] = [{"name": "x", "slot": "ring", "imbues": [{"word": "thunder", "lines": [], "stats": [], "mods": []}]}]
		if i == 4:
			runs[c]["words"]["scald"] = 2
	L.known = {"power": {"found": true}, "avalanche": {"found": true, "front": true, "behind": true, "gear": false}}
	var meta: Dictionary = Save.meta_of(M)
	meta.erase("meldsMade")
	var first: Dictionary = runs["warrior"]
	runs.erase("warrior")
	_line(Save.write_text(JSON.stringify({"v": Save.V, "run": first, "meta": meta, Save.HEROES: runs})), "a save as it was before, five heroes")


func _first() -> void:
	_line(_same(L.melds_made, OLD), "the first start: filled from the save: %s" % str(L.melds_made))
	if M._title != null:
		M._resume()
	await _frames(20)
	L.ring_lit = true
	L.meld = "open"
	L.gold = 100000
	M.quest610.dust = 1000
	L.words["fire"] = 1
	L.words["poison"] = 1
	var why: String = L.meld_words("fire", "poison", true)
	_line(why == "" and L.melds_made.size() == 6, "one more made at the stone (%s): %s" % [why, str(L.melds_made.slice(-1))])
	M._notification(Node.NOTIFICATION_APPLICATION_PAUSED)
	_line(_file()["meta"]["meldsMade"] == L.melds_made, "the app put away: all six in the file")


func _back() -> void:
	_line(L.melds_made.size() == 6 and _same(L.melds_made.slice(0, 5), OLD), "opened again: %s" % str(L.melds_made))
	if M._title != null:
		M._resume()
	await _frames(20)
	var last: String = L.melds_made[-1]
	h = M.hero
	h.unhurt = false
	M.one_told = true
	M._build("floor4", "start")
	M._arrived()
	await _frames(20)
	M._revive = null
	h.life = 0.0
	h._fall()
	await _frames(10)
	var d := _file()
	_line(d["run"] == null and (d["meta"]["meldsMade"] as Array).has(last) and not JSON.stringify(d.get(Save.HEROES, {})).contains('"%s"' % last),
		"the hero dead, nobody else has %s: still in the file's list" % last)
