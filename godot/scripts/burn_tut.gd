## THE FIRST BURN, TAUGHT AT THE ARMOURER (loot.gd BURN_TUT): its steps on the gear screen, and what points at each. His words, 10 Dec
## 2026, 22:17: “I don’t want to force the player to burn the word they get for completing the task, but I do want the game to show
## the player that you can burn a word onto an item.  So maybe give the player a white version of their main weapon along with the
## word.  Go into the inventory, select a word, select a piece of gear, point out the crafting possibilities, show the burn it button,
## then the tutorial ends, not forcing them to actually press the button if they don’t want to.”
##   1 (the screen closed, in town: guide.gd its banner, "Burn a word onto gear", hud.gd the INVENTORY button lit, SKIP under it)
##   2 "word": PRESS <WORD> IN YOUR WORDS. Its tile pointed at (on another page first: PRESS GEAR AT THE TOP., the GEAR tab).
##   3 "gear": NOW PRESS YOUR PLAIN <WEAPON>. The armourer's plain weapon pointed at in the bag (a piece marked `tutor`; else his
##     weapon, else whatever the word in hand will burn onto).
##   4 "could": what it could become, on the card, pointed out; NEXT.
##   5 "burn": BURN IT pointed at: pressed or not, the lesson is over (GOT IT, CANCEL, BURN IT, or the screen closed).
## Its line, SKIP, and NEXT or GOT IT, in a box at the top of the game's half, in the guide's cyan on the gear screen's ink (with the
## new menus on their slate, in their letters: _box_anew); the
## pointer is the guide's own (guide.gd point_edge, point_arrow), cyan, by his rule: what glows on a friend is cyan. Each step is read
## from what the screen shows, never kept, as the first meld's are (inventory.gd fm_now), save whether NEXT has been pressed; closed
## before step 5 and opened again, it is wherever the screen is. With no spare word that will burn onto anything he has: its line
## says so, and GOT IT ends it.
extends RefCounted

const Guide := preload("res://scripts/guide.gd")
const Words := preload("res://scripts/words.gd")
const S := preload("res://scripts/slate.gd")

## (the step number each step shows, of five)
const NUMBER := {"page": 2, "word": 2, "gear": 3, "could": 4, "burn": 5, "none": 2}
const LINES := {
	"page": "PRESS GEAR AT THE TOP.",
	"word": "PRESS %s IN YOUR WORDS.",
	"gear": "NOW PRESS YOUR %s.",
	"could": "BURNING THE WORD GIVES THE PIECE ONE OF THE PROPERTIES BELOW. WHICH ONE, AND HOW STRONG, IS RANDOM.",
	"burn": "PRESS BURN IT TO BURN THE WORD ON, OR KEEP THE WORD FOR LATER.",
	"none": "A SPARE WORD CAN BE BURNED ONTO GEAR. FIND A SPARE WORD, THEN TRY HERE.",
}

var inv  # inventory.gd
## (NEXT pressed on what it could become: BURN IT is pointed at, while the question waits)
var next := false
## (BURN IT has been pointed at: the lesson is over as the question goes, however it goes)
var reached := false
## (the step shown last: for the checks)
var shown := {}
## (the box's place and its buttons, as last drawn, laid out as the game's half is: for the checks)
var box := Rect2()
var buttons: Array = []


func _init(owner) -> void:
	inv = owner


## The step the gear screen is on now: {step, line, point, word, where}; {} when the lesson is not waiting or the screen is elsewhere
## (a vendor's, the wordsmith's, an altar's, a service's half beside it).
func now() -> Dictionary:
	var st := _now()
	# (each step heard as it comes up: the new sound batch, sfx.gd NEW_SOUNDS)
	var step := str(st.get("step", ""))
	if step != _heard:
		_heard = step
		if step != "" and inv.loot != null and inv.loot.sfx != null:
			inv.loot.sfx.play_new("tut_step", -2.0)
	return st


## (the step last heard)
var _heard := ""


func _now() -> Dictionary:
	var L = inv.loot
	if L == null or not inv.visible or not L.burn_tut_due():
		return {}
	if inv.shop != "" or inv.altar >= 0 or inv.wsmith != "" or inv.svc != "" or L.first_word_waits():
		return {}
	var p: Dictionary = inv._pending
	if reached and p.is_empty():
		# (BURN IT shown, and the question gone: burned, cancelled, or put down)
		L.burn_tut_end()
		reached = false
		next = false
		return {}
	if inv._page != "gear":
		return {"step": "page", "line": LINES["page"], "point": "tab"}
	if not p.is_empty() and not (str(p["word"]) in ["splitting", "binding"]):
		if next:
			reached = true
			return {"step": "burn", "line": LINES["burn"], "point": "yes"}
		return {"step": "could", "line": LINES["could"], "point": "could"}
	next = false
	var held: String = inv._word
	if held != "":
		for where in _pieces():
			if L.burn_problem(held, where) == "":
				return {"step": "gear", "line": LINES["gear"] % _piece_name(where), "point": "cell", "word": held, "where": where}
	var pair := pick()
	if pair.is_empty():
		return {"step": "none", "line": LINES["none"], "point": ""}
	return {"step": "word", "line": LINES["word"] % str(Words.word(pair[0])["name"]).to_upper(), "point": "tile", "word": pair[0], "where": pair[1]}


## The word and the piece to show it with: the armourer's plain weapon first, and on it his word (the quest's) where it shows among
## his words and will burn onto it, else the first that will; [] if no word he can see will burn onto anything.
func pick() -> Array:
	var L = inv.loot
	var seen: Array = []
	for c in inv._pouch:
		if not c.get("lex", false) and int(L.words.get(c["w"], 0)) > 0:
			seen.append(str(c["w"]))
	var first := str(L.quest_text.get("word", ""))
	if seen.has(first):
		seen.erase(first)
		seen.push_front(first)
	for where in _pieces():
		for w in seen:
			if L.burn_problem(w, where) == "":
				return [w, where]
	return []


## The pieces, in the order they are offered: the armourer's (marked `tutor`), his weapon, the bag, what he wears.
func _pieces() -> Array:
	var L = inv.loot
	var out: Array = []
	for i in L.bag.size():
		if L.bag[i] is Dictionary and L.bag[i].get("tutor", false):
			out.append(i)
	if L.gear.get("mainhand") != null:
		out.append("mainhand")
	for i in L.bag.size():
		if not out.has(i):
			out.append(i)
	for s in L.gear:
		if L.gear[s] != null and not out.has(s):
			out.append(s)
	return out


func _piece_name(where) -> String:
	var it = inv.loot.piece(where)
	if it == null:
		return "GEAR"
	var nm := str(it["name"]).to_upper()
	return ("PLAIN " + nm) if it.get("tutor", false) and int(it["rarity"]) == 0 else nm


## A button of its box pressed (inventory.gd _press): NEXT on to BURN IT; SKIP or GOT IT, the lesson over; the box itself, nothing
## (a press on it is not a press on the game behind it).
func press(action: String) -> void:
	match action:
		"bt_next":
			next = true
		"bt_skip", "bt_end":
			inv.loot.burn_tut_end()
			next = false
			reached = false


## The gear screen closed: with BURN IT pointed at, the lesson is over; before it, it waits (the banner again in town).
func closed() -> void:
	if reached and inv.loot != null:
		inv.loot.burn_tut_end()
	reached = false
	next = false
	shown = {}


## Drawn last on the gear screen: the pointer at the step's thing, and the box with its line and buttons.
func draw(st: Dictionary) -> void:
	shown = st
	box = Rect2()
	buttons = []
	if st.is_empty():
		return
	var K: float = inv.K
	match str(st["point"]):
		"tab":
			# (the GEAR tab: its edge pulsing, the arrow up at it from under it, there being no room over it at the screen's top)
			for tb in inv._tabs:
				if tb["page"] == "gear":
					_on_panel(tb["r"], "under")
		"tile":
			for c in inv._pouch:
				if not c.get("lex", false) and c["w"] == st["word"]:
					# (from below: over it the YOUR WORDS heading would be under the arrow, as the muster roll's altar points)
					_on_panel(c["r"], "under")
					break
		"cell":
			var r = inv._cell_rect(st["where"])
			if r != null:
				_on_panel(r, "over")
		"could":
			if inv._bt_could.has_area():
				_on_card(inv._bt_could, true)
		"yes":
			for b in inv._card_buttons:
				if b[1] == "yes":
					_on_card(b[0], false)
	if S.ON:
		_box_anew(st)
	else:
		_box(st)
	inv._half(0)


## The guide's pointer on a thing of the panel's half: its edge pulsing, the arrow over it pointing down or under it pointing up.
func _on_panel(r: Rect2, side: String) -> void:
	var K: float = inv.K
	inv._half(1)
	inv.draw_set_transform(inv._xf, 0.0, Vector2(K, K))
	Guide.point_edge(inv, Rect2(r.position / K, r.size / K), inv._t)
	var mx := roundf((r.position.x + r.size.x / 2.0) / K)
	if side == "under":
		Guide.point_arrow(inv, mx, r.end.y / K + 1.0, inv._t, true)
	else:
		Guide.point_arrow(inv, mx, r.position.y / K - 1.0, inv._t)
	inv.draw_set_transform(inv._xf)


## The pointer on the card over the game's half: from its left, the arrow pointing right at it; `bar`, lines of the card marked too
## by a cyan bar down their left, pulsing as the guide's edge does (an edge round them would run through the card's close-set
## letters); BURN IT keeps its own colour and pulse, as the first meld's MELD does: the arrow only.
func _on_card(r: Rect2, bar: bool) -> void:
	var K: float = inv.K
	inv._half(-1)
	inv.draw_set_transform(inv._xf, 0.0, Vector2(K, K))
	if bar and int(floorf(inv._t * 3.0)) % 2 == 0:
		inv.draw_rect(Rect2(roundf(r.position.x / K) - 3.0, roundf(r.position.y / K) - 1.0, 1.0, roundf(r.size.y / K)), Guide.POINT_C)
	var left: float = minf(r.position.x, inv._bt_card.position.x) if inv._bt_card.has_area() else r.position.x
	Guide.point_arrow_right(inv, roundf(left / K) - 2.0, roundf((r.position.y + r.size.y / 2.0) / K), inv._t)
	inv.draw_set_transform(inv._xf)


## The box at the top of the game's half: WORDSMITHING and the step of five, the line in the guide's cyan, and on the right NEXT or
## GOT IT over SKIP (at BURN IT and with nothing to burn, GOT IT alone: the lesson ends there).
func _box(st: Dictionary) -> void:
	var K: float = inv.K
	inv._half(-1)
	var W: float = inv._hw()
	var m := 6.0 * K
	var bw := W - 2.0 * m
	var x0 := W + m
	var y0 := m
	var step := str(st["step"])
	var go := "NEXT" if step == "could" else ("GOT IT" if step in ["burn", "none"] else "")
	var skip := not (step in ["burn", "none"])
	var bt_w := 50.0 * K
	var bt_h := 15.0 * K
	var text_w: float = bw - 10.0 * K - (bt_w + 6.0 * K if go != "" or skip else 0.0)
	var lines: Array = inv._wrap(str(st["line"]), text_w, inv.NORMAL)
	var text_h: float = inv.CAP + 3.0 * K + lines.size() * 9.0 * K
	var btn_n := (1 if go != "" else 0) + (1 if skip else 0)
	var btns_h: float = btn_n * bt_h + maxf(0.0, btn_n - 1) * 3.0 * K
	var bh: float = 5.0 * K + maxf(text_h, btns_h) + 5.0 * K
	box = Rect2(x0, y0, bw, bh)
	# (a soft shadow under it, the panel's ink, its rim the guide's cyan at its softer)
	inv.draw_rect(Rect2(box.position + Vector2(2.0 * K, 2.0 * K), box.size), Color(Color("#07050a"), 0.55))
	inv._gbox(box, Color(inv.INK, 0.94), inv.PICK_LO)
	var tx: float = x0 + 5.0 * K
	var ty: float = y0 + 5.0 * K + maxf(0.0, floorf((maxf(text_h, btns_h) - text_h) / (2.0 * K)) * K)
	inv._small(Vector2(tx, ty), "WORDSMITHING", inv.DIM)
	inv._small(Vector2(tx + inv._width("WORDSMITHING", inv.SMALL) + 5.0 * K, ty), "STEP %d OF 5" % int(NUMBER.get(step, 2)), inv.FAINT)
	var ly: float = ty + inv.CAP + 3.0 * K
	for l in lines:
		inv._top(Vector2(tx, ly), l, inv.NORMAL, inv.PICK)
		ly += 9.0 * K
	var bx: float = x0 + bw - 5.0 * K - bt_w
	var by: float = y0 + 5.0 * K + maxf(0.0, floorf((maxf(text_h, btns_h) - btns_h) / (2.0 * K)) * K)
	var mouse: Vector2 = inv._mouse
	if go != "":
		var r := Rect2(bx, by, bt_w, bt_h)
		var lit: bool = r.has_point(mouse)
		inv._gbox(r, inv.HOT if lit else inv.BG2, Color.WHITE if lit else inv.PICK)
		inv._mid(r, go, inv.NORMAL, Color.WHITE)
		_button(r, "bt_next" if go == "NEXT" else "bt_end")
		by += bt_h + 3.0 * K
	if skip:
		var r := Rect2(bx, by, bt_w, bt_h)
		var lit: bool = r.has_point(mouse)
		inv._gbox(r, inv.HOT if lit else inv.BOX, inv.EDGE_HI if lit else inv.EDGE)
		inv._mid(r, "SKIP", inv.SMALL, inv.TEXT if lit else inv.DIM)
		_button(r, "bt_skip")
	# (the box itself, last: a press on it is its own, not the game's behind it)
	inv._card_buttons.append([box, "bt_box"])


## THE SAME ON THE NEW MENUS' SLATE (slate.gd ON), in their letters, as large as the page beside it: WORDSMITHING and the step, the line under it, and at the
## right NEXT or GOT IT, and SKIP, each a thumb's height. The same words, written as the cards write theirs.
func _box_anew(st: Dictionary) -> void:
	inv._half(-1)
	var step := str(st["step"])
	var go := "NEXT" if step == "could" else ("GOT IT" if step in ["burn", "none"] else "")
	var buttons_: Array = []
	if go != "":
		buttons_.append([go, "bt_next" if go == "NEXT" else "bt_end"])
	if not step in ["burn", "none"]:
		buttons_.append(["SKIP", "bt_skip"])
	var x: float = inv._nu.g0
	var w: float = inv._nu.g1 - x
	var bw: float = S.u(124.0)
	var bh: float = S.TALL
	var room := w - 36.0 - bw - 16.0
	var lines: Array = S.wrap_even(_said(st), room, S.LINE)
	# (the phone upright: the step on a line of its own)
	var steps := "STEP %d OF 5" % int(NUMBER.get(step, 2))
	var beside: bool = S.width("WORDSMITHING", S.LINE) + 16.0 + S.width(steps, S.LINE) <= room + 8.0
	var step_: float = S.STEP + 2.0
	var text_h: float = (step_ + 3.0) + (0.0 if beside else step_) + lines.size() * step_
	var row_h: float = buttons_.size() * bh + (buttons_.size() - 1) * 14.0
	var h := 30.0 + maxf(text_h, row_h)
	box = Rect2(x, 8.0, w, h)
	S.panel(inv, box, false)
	var ty := box.position.y + 16.0 + roundf((maxf(text_h, row_h) - text_h) / 2.0)
	var tx := S.text(inv, Vector2(x + 20.0, ty), "WORDSMITHING", S.PINK_HI, S.LINE)
	if not beside:
		ty += step_
	S.text(inv, Vector2(x + 20.0 + (tx + 16.0 if beside else 0.0), ty), steps, S.DIM, S.LINE)
	ty += step_ + 3.0
	for l in lines:
		S.text(inv, Vector2(x + 20.0, ty), l, S.CYAN, S.LINE)
		ty += step_
	var by := box.position.y + 15.0 + roundf((maxf(text_h, row_h) - row_h) / 2.0)
	for b in buttons_:
		var br := Rect2(box.end.x - 16.0 - bw, by, bw, bh)
		S.button(inv, br, b[0])
		_button(S.spot(br).intersection(Rect2(br.position.x - 40.0, br.position.y - 7.0, 400.0, bh + 14.0)), b[1])
		by += bh + 14.0
	# (the box itself, last: a press on it is its own, not the game's behind it)
	inv._card_buttons.append([box, "bt_box"])


## A step's line as the new menus write it: capitals only for a name, a word, a button.
func _said(st: Dictionary) -> String:
	match str(st["step"]):
		"page":
			return "Press GEAR at the top."
		"word":
			return "Press %s in your words." % str(Words.word(st["word"])["name"]).to_upper()
		"gear":
			var it = inv.loot.piece(st["where"])
			var plain: bool = it != null and it.get("tutor", false) and int(it["rarity"]) == 0
			return "Now press your %s%s." % ["plain " if plain else "", str(it["name"]) if it != null else "gear"]
		"could":
			return "Burning the word gives the piece one of the properties below. Which one, and how strong, is random."
		"burn":
			return "Press BURN IT to burn the word on, or keep the word for later."
	return "A spare word can be burned onto gear. Find a spare word, then try here."


func _button(r: Rect2, action: String) -> void:
	inv._card_buttons.append([r, action])
	buttons.append([r, action])
