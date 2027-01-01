## THE CHOICE OF HEROES WITH TWELVE (class_cards.gd, HEROES6 on; the Warlock a thirteenth for whoever has a save of his or bought him): two rows, each
## card a portrait: the name over it, the hero from the head down to the knee, one plain line under him, and whether he is FREE, has a price, is
## YOURS or has a save. The rest of the page (choosing, CONFIRM, BUY, the lines at the foot) is as it was.
extends RefCounted

const Six := preload("res://scripts/heroes/six.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Art := preload("res://scripts/heroes/six_art.gd")
const Words := preload("res://scripts/words.gd")
const PF := preload("res://scripts/pixel_font.gd")
const FREE := ["warrior", "ranger", "mage"]


## The six after the others, with their words and their numbers.
static func cards_in(C) -> void:
	Six.install()
	var ids: Array = (C.K["order"] as Array).duplicate()
	ids.append_array(Six.IDS.filter(func(c): return not ids.has(c) and c in Six.seats()))
	# (the Warlock bought once is never lost: his card stays, last)
	var sh = C._shop()
	if C.DemonHero.warlock_waits():
		ids.erase("warlock")
	elif not ids.has("warlock") and (C.saves.has("warlock") or (sh != null and (sh.owned as Dictionary).has("warlock"))):
		ids.append("warlock")
	elif ids.has("warlock") and C.DemonHero.on():
		ids.erase("warlock")
		ids.append("warlock")
	C.K["order"] = ids
	for c in Six.IDS:
		var k: Dictionary = Words.data()["classes"][c]
		C.K["classes"][c] = {"name": k["name"], "blurb": k["blurb"], "primary": k["primary"], "attrs": k["attrs"], "starts": k["starts"]}
		C.D[c] = {"card": _clips(C, c)}
		C.H["skillsOf"][c] = Six.hud_skills(c)


## His card's pictures: his own where they are baked (its "card" place, else as he stands in a dungeon), else his stand-in's card.
static func art(c: String):
	# (THE HEROES FIRST: as he is drawn new: first/still.gd)
	var new_ = load("res://scripts/first/still.gd").card(c)
	if new_ != null:
		return new_
	return Art.of(c, "card") if Art.is_here(c) else BakedHero.new("res://assets/heroes", "cards", "card", Six.OF[c]["body"][4])


static func _clips(C, c: String) -> Dictionary:
	if not Art.is_here(c):
		return (C.D[Six.OF[c]["body"][4]]["card"] as Dictionary).duplicate(true)
	var a = art(c)
	# (the pictures the card shows are his `stand`, list 0: its own count and pace; until 28 December his "card" list's were taken, and the Gladiator and the Necromancer stood still half the time, the
	# Assassin breathed half his breath: check_doll_pace.gd)
	var s: Dictionary = a.lists.get("stand", {"n": 1, "fps": 30.0})
	var r: Dictionary = a.lists.get("run", s)
	return {"idleFps": s["fps"], "walkFps": r["fps"], "idle": s["n"], "walk": r["n"], "stops": [], "idleA": null, "idleB": null, "ready": null}


## Where his foot is: his head clear of the name, his shins behind the words.
static func foot(r: Rect2, c: String) -> Vector2:
	return Vector2(r.position.x + floorf(r.size.x / 2.0) + (6.0 if c == "warlock" else 0.0), r.position.y + (r.size.y - 8.0 if c == "demon" else 104.0))


static func draw(C, ci: CanvasItem, c: String, r: Rect2) -> void:
	var cl: Dictionary = C.K["classes"][c]
	var mid := r.position.x + floorf(r.size.x / 2.0)
	var lit: bool = C.chosen == c
	# (the words on a dark band of their own, the hero standing behind it)
	var lines: Array = PF.wrap(str(cl["blurb"]), r.size.x - 6.0, "normal")
	var font := "normal"
	var step := 9.0
	if lines.size() > 3:
		lines = PF.wrap(str(cl["blurb"]), r.size.x - 6.0, "small")
		font = "small"
		step = 6.0
	var band := lines.size() * step + 4.0
	var y := r.end.y - band - 1.0
	C._rect(ci, r.position.x + 1.0, y, r.size.x - 2.0, band, C.T["hot"] if lit else C.T["ink"])
	for i in lines.size():
		C._text(ci, lines[i], mid, y + 3.0 + i * step, C.T["text"], {"align": "center", "font": font})
	C._rect(ci, r.position.x + 1.0, r.position.y + 1.0, r.size.x - 2.0, 11.0, C.T["hot"] if lit else C.T["ink"])
	C._text(ci, str(cl["name"]), mid, r.position.y + 3.0, C.Mixes.color(C.K, c), {"align": "center"})
	var top := Rect2(r.position + Vector2(0, 11), r.size)
	if C._locked(c):
		C._price_tag(ci, top, c, r.end.x)
	elif C._saved(c) and not C._unlocked.has(c):
		C._saved_tag(ci, top, c)
	else:
		var s := "UNLOCKED" if C._unlocked.has(c) else ("FREE" if FREE.has(c) else ("UNLOCKED" if C._shop() != null and bool(C._shop().get("on")) and not Six.OPEN else "OPEN"))
		var w: float = C._width(s, "small") + 7.0
		C._box(ci, r.position.x + 3.0, r.position.y + 14.0, w, 11.0, C.T["ink"], C.T["accent"] if s != "FREE" else C.T["edgeHi"])
		C._text(ci, s, r.position.x + 7.0, r.position.y + 17.0, C.T["accent"] if s != "FREE" else C.T["text"], {"font": "small"})
	if not C.entering.is_empty() and C.entering["cls"] != c:
		C._rect(ci, r.position.x, r.position.y, r.size.x, r.size.y, Color(C.P["black"], 0.62))
