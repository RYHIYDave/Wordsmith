## IN PLAY, PAINTED ANEW (slate.gd ON: MENUS_ANEW): hud.gd's screen in the new look, called from its _draw in place of what stands there. What is
## shown, when, and what a press does are hud.gd's own; only where it stands and how it looks are here. Its places are kept in the HUD's own
## game pixels (two dots each), as every press and check reads them.
##   TOP LEFT: life, the flask, level and gold; the pack (the inventory), the rune of a spare word and how many; under it LEVEL UP or NEW
##     TALENT; the quests. AT THE FOOT, in one low row: each attack's slab, its words' stones in their sockets round its sign, its NAME over it
##     in the words' own colours, how it is made beside it. The three cover no more of the floor than the old plates did.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Talents := preload("res://scripts/talents.gd")
const Inv := preload("res://scripts/inventory.gd")
const Words := preload("res://scripts/words.gd")
const PF := preload("res://scripts/pixel_font.gd")
const Rings := preload("res://scripts/hold_rings.gd")

## how far everything stands from the screen's left and right edge, and from the top; the slabs over its foot
const SIDE := 40.0
const TOP := 12.0
const LIFT := 16.0
## a slab at the foot: how high, its sockets, its sign
const SLAB_H := 48.0
const HOLE := 40.0
const SIGN := 46.0

var H  # hud.gd


func _init(hud) -> void:
	H = hud


## (how far in from the HUD's own left and right edge, its phone's notch already taken off)
func left() -> float:
	return maxf(8.0, SIDE - H.position.x)


func right() -> float:
	var view: float = H.get_viewport_rect().size.x
	return H.size.x - maxf(8.0, SIDE - (view - H.position.x - H.size.x))


func _gp(r: Rect2) -> Rect2:
	return Rect2(r.position / 2.0, r.size / 2.0)


func _dots() -> void:
	H._ci.draw_set_transform(Vector2.ZERO)


func _game() -> void:
	H._ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))


func draw() -> void:
	var loot = H.loot
	var hero = H.hero
	var main = H.main
	var W := floorf(H.size.x / 2.0)
	var Ht := floorf(H.size.y / 2.0)
	var pulse := int(floorf(H._t * 3.0)) % 2 == 0
	var ink: Color = H.P["ink"]
	H.arrow_at = {}
	S.fit_to(H.get_viewport_rect().size.y)
	_dots()
	var log_end := _corner(pulse)
	# ---- the attacks ----
	H._moth_now()
	H._slot_full = true
	var row_top := _attacks(pulse)
	_dots()
	_prompt(row_top, pulse)
	# ---- the bosses' bars ----
	var bars: Array = _bosses(ink)
	var boss_up: bool = bars[0]
	var rows: int = bars[1]
	_game()
	var foot: float = 4.0 + 20.0 * rows if boss_up else 4.0
	var bells_up: bool = main != null and main.bells != null and main.bells.on() and main.bells.clock(H, W, foot, ink, H.T["ink"])
	# ---- the lines at the top (their own drawing, hud.gd) ----
	var card_up: bool = not H.floor_card.is_empty()
	var held: bool = H.get_tree().paused
	var toast_up: bool = loot != null and not loot.toast.is_empty() and not held and not card_up
	H._skip_button = Rect2()
	var b: Dictionary = main.guide.banner(not boss_up and not toast_up) if main != null and not card_up else {}
	H.shown_banner = b
	if card_up and main != null:
		main.guide.gesture = {}
		main.guide.point = -1
	var notice_y: float = foot + (22.0 if bells_up else 0.0) if W >= 380.0 else H.NARROW_TOP + (22.0 if bells_up else 0.0)
	H._notice_end = 0.0
	if toast_up:
		H._toast(loot.toast["word"], loot.toast["t"], notice_y, loot.toast["big"], W)
	elif main != null and not main.move_toast.is_empty() and not held and not card_up:
		H._notice_end = H._move_toast(int(main.move_toast["skill"]), float(main.move_toast["t"]), notice_y, W)
	elif Words.SLOT_MOMENT_LOOK and H._slot_on() and not held and not card_up:
		H._notice_end = H._slot_toast(float(main.slot_toast["t"]), notice_y, W)
	elif not card_up and not boss_up and not held and H.lesson_due():
		H._lesson_step(H.get_process_delta_time())
		H._notice_end = H._lesson_card(notice_y, W)
	elif not b.is_empty() and not boss_up and not bells_up and not (H.TALK_CLEAR and main != null and main._speech != null and not main._speech.talk_line.is_empty()):
		H._banner(b, W)
	_dots()
	# ---- the quests, then what has just happened ----
	if main != null and main.quest_talk_on() and H.card.is_empty() and H.floor_card.is_empty():
		log_end = _quests(log_end + 12.0)
	_said(log_end + 10.0, W)
	_game()
	if H.words != "":
		_dots()
		_talk()
		_game()
	if not H.card.is_empty():
		H._boss_card(W, Ht)
	elif not H.floor_card.is_empty():
		H._floor_card(W, Ht)


# --- top left ---

## Life, the flask, the level and the gold, the pack; LEVEL UP or NEW TALENT. Returns where it ends (dots).
func _corner(pulse: bool) -> float:
	var ci: CanvasItem = H._ci
	var loot = H.loot
	var hero = H.hero
	var main = H.main
	var x := left()
	var mid := Vector2(x + 42.0, TOP + 42.0)
	var bar: float = hero.barrier + (hero.shield if Words.DEFENCE_WORDS else 0.0)
	var barred: bool = hero.max_barrier > 0.0 or (Words.DEFENCE_WORDS and hero.shield > 0.0)
	S.globe(ci, mid, 42, hero.life / maxf(1.0, hero.max_life), S.LIFE, clampf(bar / maxf(1.0, maxf(hero.max_barrier, bar)), 0.0, 1.0) if barred else 0.0)
	var life := "%d" % ceili(hero.life)
	S.text(ci, mid + Vector2(1, -22 if barred else -10), life, Color.WHITE, S.fit(life, 64.0, [S.LINE, S.LOW]), "c", true)
	if barred:
		S.text(ci, mid + Vector2(1, 6), "%d" % ceili(bar), S.CYAN, S.LOW, "c", true)
	x += 96.0
	if hero.by_mana():
		S.globe(ci, Vector2(x + 33.0, TOP + 43.0), 33, hero.mana / maxf(1.0, hero.max_mana), S.MANA)
		S.text(ci, Vector2(x + 34.0, TOP + 36.0), "%d" % floori(hero.mana), Color.WHITE, S.LOW, "c", true)
		x += 76.0
	# the flask
	var potions: int = loot.potions if loot != null else 0
	var fr := Rect2(x, TOP + 10.0, S.THUMB, S.THUMB)
	H._flask = _gp(fr)
	S.slab(ci, fr, false, "slate" if potions > 0 else "dead")
	S.pic(ci, "flask", fr.get_center() - Vector2(3, 5), 1.0, Color.WHITE if potions > 0 else Color(0.5, 0.5, 0.6))
	S.text(ci, fr.end - Vector2(6, 31), "%d" % potions, Color.WHITE, S.LINE, "r", true)
	if H._pad() or not H._touching():
		S.text(ci, fr.position + Vector2(6, 8), "X" if H._pad() else "Q", S.DIM, S.LOW)
	if main != null and int(main.guide.point) == 3:
		_asked(fr, pulse, "left")
	x += S.THUMB + 12.0
	S.text(ci, Vector2(x, TOP + 16.0), "LV %d" % (loot.level if loot != null else 1), S.CYAN, S.LINE, "l", true)
	var gp: Array = H._data["pics"]["gold"]
	ci.draw_texture_rect_region(H._tex, Rect2(x, TOP + 46.0, gp[2] * 1.5, gp[3] * 1.5), Rect2(gp[0], gp[1], gp[2], gp[3]))
	S.text(ci, Vector2(x + gp[2] * 1.5 + 8.0, TOP + 46.0), "%d" % (loot.gold if loot != null else 0), S.GOLD, S.LINE, "l", true)
	# the pack
	x = left()
	var y := maxf(TOP + 94.0, H._flask.end.y * 2.0 + 10.0)
	var pr := Rect2(x, y, S.THUMB, S.THUMB)
	H._inv_button = _gp(pr)
	var spare: int = loot.spare() if loot != null else 0
	var pts: int = loot.points if loot != null and Inv.LEVELUP_GEAR else 0
	H.lv_badge = pts
	if pts > 0:
		var g := 0.5 + 0.5 * sin(H._t * 4.0)
		for k in [6.0, 4.0, 2.0]:
			S.cut(ci, pr.grow(k), Color(S.CYAN, (0.22 + 0.3 * g) * (8.0 - k) / 6.0), 5.0)
	var shown: bool = not H.FILM_CLEAR and not H.no_bag and not H.filmed
	if not shown:
		return pr.end.y
	S.slab(ci, pr, false, "slate", spare > 0 and int(floorf(H._t * 2.0)) % 2 == 0)
	S.pic(ci, "pack", pr.get_center() - Vector2(0, 3))
	if not H._touching() or H._pad():
		S.text(ci, pr.position + Vector2(6, 8), "Y" if H._pad() else "I", S.DIM, S.LOW)
	if main != null and int(main.guide.point) == 4:
		_asked(pr, pulse, "up")
	var lx := pr.end.x + 10.0
	if pts > 0:
		var s := "%d" % pts
		var bw := maxf(28.0, S.width(s) + 12.0)
		S.cut(ci, Rect2(pr.end.x - bw / 2.0 - 4.0, y - 8.0, bw, 29.0), S.CYAN, 3.0)
		S.text(ci, Vector2(pr.end.x - 4.0, y - 4.0), s, S.INK, S.LINE, "c")
		lx += 14.0
	if spare > 0:
		var w: String = loot.first_spare()
		S.stone(ci, Vector2(lx + 24.0, pr.get_center().y - 3.0), w, H._data["pics"], H._tex)
		lx += 54.0
		lx += S.text(ci, Vector2(lx, pr.get_center().y - 13.0), "%d" % spare, Color(H._data["word_color"][w]), S.LINE, "l", true) + 12.0
	for st in [["stone", loot != null and loot.quest != ""], ["meldstone", loot != null and loot.meld == "stone" and (loot._taken.is_empty() or float(loot._taken["g"]) >= 0.8)]]:
		if st[1]:
			var p: Array = H._data["pics"][st[0]]
			var z := Vector2(p[2], p[3])
			ci.draw_texture_rect_region(H._tex, Rect2((Vector2(lx + 24.0, pr.get_center().y - 3.0) - z / 2.0).round(), z), Rect2(p[0], p[1], p[2], p[3]))
			lx += 54.0
	y = pr.end.y
	# LEVEL UP, else NEW TALENT
	H._talent_button = Rect2()
	H._level_button = Rect2()
	var ask := ""
	if loot != null and loot.points > 0:
		ask = "LEVEL UP"
	elif loot != null and Talents.points(loot.talent_level()) > Talents.spent(hero.cls, hero.talents):
		ask = "NEW TALENT"
	if ask != "":
		var br := Rect2(left(), y + (34.0 if main != null and int(main.guide.point) == 4 else 10.0), maxf(196.0, S.width(ask) + 28.0), S.THUMB)
		if ask == "LEVEL UP":
			H._level_button = _gp(br)
		else:
			H._talent_button = _gp(br)
		S.button(ci, br, ask, false, "pink", pulse)
		y = br.end.y
	return y


## What the guide points at: its edge lit as it pulses, and the arrow (`way` it points).
func _asked(r: Rect2, pulse: bool, way: String) -> void:
	if pulse:
		for e in [Rect2(r.position, Vector2(r.size.x, 3)), Rect2(r.position.x, r.end.y - 3, r.size.x, 3), Rect2(r.position, Vector2(3, r.size.y)), Rect2(r.end.x - 3, r.position.y, 3, r.size.y)]:
			H._ci.draw_rect(e, S.CYAN)
	_game()
	var g := _gp(r)
	var c: Color = H.T["accent"]
	match way:
		"left":
			H._arrow_side(g.end.x, g.get_center().y, c, true)
			H.arrow_at = {"to": Vector2(g.end.x, g.get_center().y), "way": "left"}
		"up":
			H._arrow_up(g.get_center().x, g.end.y + 1.0, c)
			H.arrow_at = {"to": Vector2(g.get_center().x, g.end.y + 1.0), "way": "up"}
		_:
			H._arrow(g.get_center().x, g.position.y - 9.0, c)
			H.arrow_at = {"to": Vector2(g.get_center().x, g.position.y - 1.0), "way": "down"}
	_dots()


# --- the attacks, at the foot ---

## An attack's name as it is read, on one line or two: [[[text, colour], ...], ...] and how large its letters are. Never a third line: the second
## in smaller letters first, then all of it.
func name_lines(s: int, room: float) -> Array:
	var ps: Array = []
	if s == 1 and H.hero.rings != null and H.hero.rings.armed():
		var it = H.hero.rings.worn()
		ps = [[str(Rings.move_of(it)["verb"]), S.CYAN], ["x%d" % int(it["hold"]["n"]), Color.WHITE]]
	else:
		for p in H._name_parts(s):
			ps.append([str(p[0]).to_upper(), S.DIM if p[1] == H.T["dim"] else p[1]])
	if S.pieces(null, Vector2.ZERO, ps) <= room:
		return [[ps], [S.LINE]]
	# (broken where its own name ends: the words behind, and the "of" that leads them, go under it; with none behind, before the name)
	var name: String = String(H._skills()[s]["name"]).to_upper()
	var at := ps.size()
	for i in ps.size():
		if ps[i][0] == name:
			at = i + 1
	if at >= ps.size():
		at = ps.size() - 1
	var two := [ps.slice(0, at), ps.slice(at)]
	var ns := []
	for ln in two:
		ns.append(S.LINE if S.pieces(null, Vector2.ZERO, ln) <= room else S.LOW)
	return [two, ns]


## The three slabs in one low row over the screen's foot; returns the top of what stands there.
func _attacks(pulse: bool) -> float:
	var ci: CanvasItem = H._ci
	var hero = H.hero
	var main = H.main
	var L = hero.loadout
	var ready: Dictionary = hero.readiness()
	var skills: Array = H._skills()
	var big: bool = H.Aimed.ON
	H._wipe_job = {}
	H._flourishes = []
	var opening: Dictionary = main.move_toast if main != null and not main.move_toast.is_empty() and float(main.move_toast["t"]) < H.OPEN_END else {}
	var how := ["TAP", "HOLD", "SWIPE+HOLD" if H.SwipeHold.on else "SWIPE"]
	if H._pad():
		how = ["RT", "LT", "HOLD A" if H.SwipeHold.on else "A"]
	elif not H._touching():
		how = ["LEFT", "RIGHT", "HOLD SPACE" if H.SwipeHold.on else "SPACE"]
	# (what there is of them, how wide each slab is and what is written beside it)
	var it: Array = []
	var total := 0.0
	var says := 0.0
	for s in 3:
		if not hero.move_open(s):
			continue
		var w: float = 10.0 + (L.front[s].size() + L.behind[s].size()) * (HOLE + 2.0) + SIGN
		var hw: float = S.width(how[s]) + 10.0
		it.append([s, w, hw])
		total += w
		says += hw
	var x0 := left()
	var x1 := right()
	var gap := 22.0
	# (beside its slab where there is room, else over it, small)
	var beside: bool = total + says + gap * (it.size() - 1) <= x1 - x0
	var wide: float = total + (says if beside else 0.0) + gap * (it.size() - 1)
	if wide > x1 - x0:
		gap = maxf(6.0, gap - (wide - (x1 - x0)) / maxf(1.0, it.size() - 1))
		wide = total + (says if beside else 0.0) + gap * (it.size() - 1)
	var x := roundf((x0 + x1 - wide) / 2.0)
	var y: float = H.size.y - LIFT - SLAB_H
	var top := y
	H._plates = [Rect2(), Rect2()]
	H._lunge = Rect2()
	H._stacked = false
	var button: bool = main != null and not main._in_fight()
	var mouse: Vector2 = (H.pointer if H.pointer != null else H._here(H.get_viewport().get_mouse_position())) * 2.0
	var point: int = int(main.guide.point) if main != null else -1
	for i in it.size():
		var s: int = it[i][0]
		var w: float = it[i][1]
		var hw: float = it[i][2] if beside else 0.0
		var r := Rect2(x + hw, y, w, SLAB_H)
		# (its name over it: as wide as its own share of the row)
		var share: float = w + hw + gap - 6.0
		var nl := name_lines(s, share)
		var ny := y - 8.0
		for k in range(nl[0].size() - 1, -1, -1):
			var n: int = nl[1][k]
			ny -= 7.0 * n
			var nx := clampf(r.get_center().x - S.pieces(null, Vector2.ZERO, nl[0][k], n) / 2.0, x0, maxf(x0, x1 - S.pieces(null, Vector2.ZERO, nl[0][k], n)))
			if hw > 0.0 and nl[0].size() == 1 and S.pieces(null, Vector2.ZERO, nl[0][k], n) > w:
				nx = r.end.x - S.pieces(null, Vector2.ZERO, nl[0][k], n)
			S.pieces(ci, Vector2(nx, ny), nl[0][k], n, "l", true)
			ny -= 5.0
		top = minf(top, ny)
		# (the least a thumb is given, though the slab itself is lower)
		var hit := Rect2(r.position.x, minf(r.position.y, r.end.y + 10.0 - S.THUMB), r.size.x, S.THUMB)
		if s == 2:
			H._lunge = _gp(hit)
		else:
			H._plates[s] = _gp(hit)
		var hot: bool = (button or point == s) and hit.has_point(mouse) and not H._touching()
		var since: float = float(opening["t"]) if not opening.is_empty() and int(opening["skill"]) == s else -1.0
		if since >= 0.0:
			if since > 0.0:
				H._wipe_on(_gp(r), minf(1.0, since / H.OPEN_REVEAL), _wiped.bind(s, r, ready, skills, hot, pulse, big))
			H._flourishes.append([r.get_center().x / 2.0, r.get_center().y / 2.0, r.size.x / 2.0, r.size.y / 2.0, since])
		else:
			_slab(s, r, ready, skills, hot, pulse, big)
		if beside:
			S.text(ci, Vector2(x + hw - 10.0, y + 14.0), how[s], S.CYAN if point == s else S.DIM, S.LINE, "r", true)
		else:
			S.text(ci, Vector2(r.get_center().x, ny - 14.0), how[s], S.CYAN if point == s else S.DIM, S.LOW, "c", true)
			top = minf(top, ny - 16.0)
		if point == s:
			_asked(Rect2(r.position.x, ny, r.size.x, r.end.y - ny), false, "down")
			if pulse:
				ci.draw_rect(r.grow(2.0), S.CYAN, false, 3.0)
		if s == 2 and big and float(ready.get("roll", 1.0)) < 1.0:
			# (the plain roll, only while it waits: a small turning arrow that fills)
			S.runes(ci, Vector2(r.end.x + 16.0, r.get_center().y), H.ROLL_SIGN.map(func(q): return str(q).replace("#", "X")), Color(S.CYAN, 0.3 + 0.7 * float(ready["roll"])), S.CYAN, 3.0)
		x += w + hw + gap
	# (the first of the plates alone while no other is there: hud.gd reads two)
	if not hero.move_open(1):
		H._plates = [H._plates[0]]
	H._wipe.visible = not H._wipe_job.is_empty()
	H._wipe.queue_redraw()
	H._over.queue_redraw()
	# how far to the next level: a thin line under the row
	if H.loot != null:
		ci.draw_rect(Rect2(x0, H.size.y - 5.0, x1 - x0, 3), Color(S.INK, 0.8))
		ci.draw_rect(Rect2(x0, H.size.y - 5.0, roundf((x1 - x0) * H.loot.xp / maxf(1.0, H.loot.xp_to_next(H.loot.level))), 3), Color("#22a8c0"))
	return top


func _wiped(s: int, r: Rect2, ready: Dictionary, skills: Array, hot: bool, pulse: bool, big: bool) -> void:
	H._ci.draw_set_transform(-H._wipe.position)
	_slab(s, r, ready, skills, hot, pulse, big)


## One attack's slab: the sockets in front, its sign with its wait and its charges, the sockets behind.
func _slab(s: int, r: Rect2, ready: Dictionary, skills: Array, hot: bool, pulse: bool, big: bool) -> void:
	var ci: CanvasItem = H._ci
	var hero = H.hero
	var L = hero.loadout
	S.slab(ci, r, false, "slate", hot)
	var x := r.position.x + 5.0
	var y := r.position.y + 3.0
	for side in ["front", "sign", "behind"]:
		if side == "sign":
			_sign(s, Rect2(x, r.position.y + 1.0, SIGN, 42.0), ready, skills, big)
			_shut(s, Rect2(x, r.position.y + 1.0, SIGN, 42.0))
			x += SIGN
			continue
		var group: Array = L.front[s] if side == "front" else L.behind[s]
		var glow: bool = H._fits(group)
		var fresh: int = H._slot_new_k(side)
		for k in group.size():
			var hole := Rect2(x + 1.0, y, HOLE, HOLE)
			var w = group[k]
			var lit: bool = glow and w == null
			S.slot(ci, hole, (S.CYAN if pulse else Color("#22a8c0")) if lit or (k == fresh and w == null) else S.RIM, Color("#12506a") if lit and pulse else S.INK)
			if w != null:
				var dark: bool = hero.hush_t > 0.0 or H._moth_is(H._moth_dark, s, side, k)
				S.stone(ci, hole.get_center(), w, H._data["pics"], H._tex, 36.0, Color(0.45, 0.45, 0.5) if dark else Color.WHITE, Words.is_meld(w))
			else:
				S.plus(ci, hole.get_center(), S.CYAN if lit else S.LIT2)
			# (a word the Censor has struck out: his ink lies over it: act2/censor_word.gd)
			if L.struck != null and L.is_struck(s, side, k):
				_game_on(ci)
				H._ink_over(hole.position.x / 2.0, hole.position.y / 2.0, HOLE / 2.0, HOLE / 2.0, hero.word_age)
				_dots_on(ci)
			x += HOLE + 2.0


## (a button locked by the Turnkey: hero.gd `shut_i`)
func _shut(s: int, r: Rect2) -> void:
	if H.hero.shut_i == s or (H.hero.shut_back < 0.7 and H.hero.shut_was == s):
		_game_on(H._ci)
		H._padlock(_gp(r))
		_dots_on(H._ci)


## (the HUD's own game pixels, or dots, on the layer that is drawn on now)
func _game_on(ci: CanvasItem) -> void:
	ci.draw_set_transform(-H._wipe.position if ci == H._wipe else Vector2.ZERO, 0.0, Vector2(2, 2))


func _dots_on(ci: CanvasItem) -> void:
	ci.draw_set_transform(-H._wipe.position if ci == H._wipe else Vector2.ZERO)


func _sign(s: int, r: Rect2, ready: Dictionary, skills: Array, big: bool) -> void:
	var ci: CanvasItem = H._ci
	var hero = H.hero
	ability(ci, str(skills[s]["icon"]), r.get_center(), H._data["pics"], H._tex)
	var wait: float = clampf(1.0 - float(ready[["tap", "whirl", "lunge"][s]]), 0.0, 1.0) if s > 0 else 0.0
	var going: bool = s == 1 and hero._act == "whirl" and hero._spun >= 0.0
	if wait > 0.0 and not going:
		# (its wait: dark from the top, the light coming up; the seconds are not written)
		ci.draw_rect(Rect2(r.position + Vector2(1, 1), Vector2(r.size.x - 2, ceilf((r.size.y - 2) * wait))), Color(S.INK, 0.74))
		if big and s == 2:
			ci.draw_rect(Rect2(r.position.x + 2, r.end.y - 4, roundf((r.size.x - 4) * (1.0 - wait)), 3), S.CYAN)
	if going:
		var left_ := clampf(1.0 - hero._spun / float(skills[1]["channel"]), 0.0, 1.0)
		ci.draw_rect(Rect2(r.position.x + 2, r.end.y - 8, r.size.x - 4, 7), S.INK)
		ci.draw_rect(Rect2(r.position.x + 4, r.end.y - 6, roundf((r.size.x - 8) * left_), 3), S.CYAN)
	if ready.has("max") and int(ready["max"][s]) > 1:
		S.text(ci, r.end - Vector2(1, 19), "%d" % int(ready["have"][s]), Color.WHITE, S.LOW, "r", true)
	if s == 0 and hero.cls == "tinkerer" and hero.kit != null and hero.kit.TK.TINK_TURRETS:
		var lit: int = hero.kit.turrets_up()
		var most: int = int(hero.kit._C()["most"])
		for k in most:
			var beat: bool = k == 0 and lit >= most and fmod(Time.get_ticks_msec() / 1000.0, 0.3) < 0.15
			ci.draw_rect(Rect2(r.position.x + 1 + k * 11, r.end.y - 9, 10, 8), S.INK)
			ci.draw_rect(Rect2(r.position.x + 3 + k * 11, r.end.y - 7, 6, 4), Color.WHITE if beat else (S.CYAN if k < lit else S.EDGE))


## A move's sign: the new one where it is painted, else today's.
static func ability(ci: CanvasItem, icon: String, mid: Vector2, pics: Dictionary, sheet: Texture2D, large := false) -> void:
	# (his lunge as the page he said yes to has it: the blade going forward)
	if icon == "leap":
		S.pic(ci, "ab56:lunge" if large else "ab40:lunge", mid)
		return
	var big: Array = S.Items.large("ability:" + icon)
	if not big.is_empty():
		var q: Vector2 = big[1].size
		ci.draw_texture_rect_region(big[0], Rect2((mid - q / 2.0).round(), q), big[1])
		return
	var p: Array = pics.get("ability:" + icon, [])
	var t := sheet
	if p.is_empty():
		p = S.Six.at("ability:" + icon)
		t = S.Six.tex()
	if p.is_empty():
		return
	var z := Vector2(p[2], p[3]) * (1.5 if large else 1.0)
	ci.draw_texture_rect_region(t, Rect2((mid - z / 2.0).round(), z), Rect2(p[0], p[1], p[2], p[3]))


## What E would do here, as a slab over the attacks.
func _prompt(top: float, pulse: bool) -> void:
	H._use_button = Rect2()
	if H.main == null:
		return
	var p: Array = H.main.prompt()
	if p[0] == "":
		return
	var s: String = str(p[0]).trim_prefix("E: ")
	if p[1] != "" and (H._pad() or not H._touching()):
		s += " (B)" if H._pad() else " (E)"
	var w := maxf(196.0, S.width(s) + 36.0)
	var r := Rect2(roundf((H.size.x - w) / 2.0), top - 14.0 - S.THUMB, w, S.THUMB)
	if p[1] != "":
		H._use_button = _gp(r)
		S.button(H._ci, r, s, false, "slate", pulse)
	else:
		S.text(H._ci, r.get_center() + Vector2(0, 8), s, S.TEXT, S.LINE, "c", true)


# --- the top ---

func _bosses(_ink: Color) -> Array:
	var ci: CanvasItem = H._ci
	var boss = H._boss()
	var up: bool = boss != null and not boss.dead and boss.state != "sleep" and not boss.waits
	if up and boss.h2 != null and boss.h2.has_method("hittable"):
		up = boss.h2.hittable(boss)
	if not up:
		return [false, 0]
	var pair = H._partner(boss)
	var shown: Array = ([boss, pair] if boss.kind == "scraper" else [pair, boss]) if pair != null and pair.state != "sleep" else [boss]
	# (between the gold and the small map; two: one under the other, each its name and its bar)
	var x0 := left() + 330.0
	var x1 := right() - 240.0
	if x1 - x0 < 300.0:
		x0 = left()
		x1 = right()
	for i in shown.size():
		var b = shown[i]
		var y := TOP + i * 44.0
		var w := minf(420.0, x1 - x0)
		var mid := clampf(H.size.x / 2.0, x0 + w / 2.0, x1 - w / 2.0)
		var title: String = str(b.title)
		if S.width(title) > x1 - x0:
			title = str(b.def.get("name", title))
		S.text(ci, Vector2(mid, y), title, H.P["fr4"], S.fit(title, x1 - x0, [S.LINE, S.LOW]), "c", true)
		var r := Rect2(roundf(mid - w / 2.0), y + 26.0, w, 12.0)
		S.cut(ci, r.grow(2.0), S.INK, 3.0)
		ci.draw_rect(r, Color("#5a1030"))
		var f := roundf(w * maxf(0.0, b.life) / b.max_life)
		ci.draw_rect(Rect2(r.position, Vector2(f, 12)), Color("#e8344e"))
		ci.draw_rect(Rect2(r.position, Vector2(f, 3)), Color("#ff7a80"))
	# (hud.gd's rows are 20 game pixels: how many of them this takes)
	return [true, ceili((TOP + shown.size() * 44.0) / 40.0)]


# --- the left ---

func _quests(y: float) -> float:
	var ci: CanvasItem = H._ci
	var quests: Array = H.main.guide.quest_log()
	if quests.is_empty():
		return y - 12.0
	var x := left()
	var w := minf(420.0, H.size.x * 0.34)
	var top := y
	for q in quests:
		for ln in S.wrap(str(q[0]), w - 12.0):
			S.text(ci, Vector2(x + 12.0, y), ln, S.CYAN, S.LINE, "l", true)
			y += 28.0
		for ln in S.wrap(str(q[1]), w - 12.0, S.LOW):
			S.text(ci, Vector2(x + 12.0, y), ln, S.TEXT, S.LOW, "l", true)
			y += 20.0
		y += 8.0
	ci.draw_rect(Rect2(x, top, 4, y - top - 14.0), Color(S.CYAN, 0.8))
	return y - 8.0


func _said(y: float, W: float) -> void:
	var loot = H.loot
	if loot == null:
		return
	if H._notice_end > 0.0 and (W < 380.0 or loot.msgs.any(func(m): return bool(m.get("low", false)) and float(m["t"]) < float(m["life"]))):
		y = maxf(y, H._notice_end * 2.0 + 8.0)
	var place: String = H._place_name()
	var room: float = H.size.y - 190.0
	# (the same thing said again is said once, with how many times)
	var again := {}
	for i in range(loot.msgs.size() - 1, maxi(-1, loot.msgs.size() - 5), -1):
		if float(loot.msgs[i]["t"]) < float(loot.msgs[i]["life"]):
			again[str(loot.msgs[i]["text"])] = int(again.get(str(loot.msgs[i]["text"]), 0)) + 1
	for i in range(loot.msgs.size() - 1, maxi(-1, loot.msgs.size() - 5), -1):
		var m: Dictionary = loot.msgs[i]
		var many: int = again.get(str(m["text"]), 0)
		if str(m["text"]) == place or many <= 0:
			continue
		again[str(m["text"])] = 0
		var a := clampf(float(m["life"]) - float(m["t"]), 0.0, 1.0)
		if a <= 0.0:
			continue
		for ln in S.wrap(str(m["text"]) + ("  x%d" % many if many > 1 else ""), minf(440.0, H.size.x * 0.36), S.LINE):
			if y > room:
				return
			S.text(H._ci, Vector2(left(), y), ln, Color(m["color"], a), S.LINE, "l", true)
			y += 27.0


## What is said to him, till he taps.
func _talk() -> void:
	var w := minf(700.0, H.size.x - 80.0)
	var lines: Array = S.wrap(H.words, w - 44.0)
	var h := 40.0 + lines.size() * 29.0 + 34.0
	var r := Rect2(roundf((H.size.x - w) / 2.0), minf(H.size.y * 0.5, H.size.y - 150.0 - h), w, h)
	S.panel(H._ci, r)
	for i in lines.size():
		S.text(H._ci, r.position + Vector2(22, 22 + i * 29), lines[i])
	S.text(H._ci, r.end - Vector2(20, 36), "TAP TO GO ON" if H._touching() and not H._pad() else "E: ON", S.PINK_HI, S.LINE, "r")
