## WHAT THE HERO AND THE TOWN'S PEOPLE SAY, shown on a dark slip over whoever says it and heard in their own voice (render/fx.ts
## quip, say, tag; main.ts speak, `arrived`; game.ts quip, tags). The voices are the game's own made in code, said by it offline into
## files (tools/godot_voices.mjs: assets/voices/hero, assets/voices/town; voices.json their tables, QUIPS, ARRIVAL_LINES, TAGS).
##   THE HERO'S WORD ON A BIG KILL (game.ts quip): a boss always earns one; an elite or a champion now and then (3 in 10), never
##   within 45 s of the last. The lists that fit the kill: the boss's own, one of the words on the move that killed it, the move's
##   own, his weapon's, his highest attribute's, his class's, any; one picked by their weights (3, 3, 2, 2, 2, 2, 2), no line said
##   again till every line that fits has been. Over his head for 2.6 s, white (gold its first tenth of a second).
##   HIS LINE AS HE COMES INTO A DUNGEON (main.ts `arrived`): a new run begun in a dungeon, 0.75 s after he is there; up for
##   1.3 s and 0.065 s a letter, 2.6 at least.
##   WHAT THE TOWN'S PEOPLE SAY (game.ts tags, TAGS): as he comes within 3.2 tiles of one, 4 times in 10, never within 90 s of their
##   last nor 30 s of anyone's; a line of theirs not said yet. Over their head for 3 s; their voice at 0.55.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const PF := preload("res://scripts/pixel_font.gd")
const DIR := "res://assets/voices/"
const INK := Color("#120d18")
const GD5 := Color("#fff6c0")
const QUIP_TIME := 2.6
const TAG_TIME := 3.0
const ARRIVAL_SAYS := 0.75
## (render/fx.ts TAG_LIFT: how far over where each stands their line is)
const TAG_LIFT := {"armourer": 66.0, "mystic": 102.0, "wordsmith": 62.0, "stranger": 56.0}

var main
var V := {}
var _run := 0.0
var _quip_at := -1e9
var _said := {}
## (the hero's line up now: text, how long it has been up, for how long)
var quip := {}
## (the town's line up now: who, text, where, how long)
var tag := {}
var _tag_near := {}
var _tag_at := {}
var _tag_all := -1e9
var _tag_said := {}
var _arrival := {}
## (for the checks: each line said aloud, [who, text])
var heard: Array = []
## QUEST TALK (main.gd quest_talk_on). His words, 29 Nov 2026, 01:02 (Eastern): “id like their longer quest giving dialogue to be in
## text boxes about their head with a summary as the quest test on the left side of the screen”. What a quest giver says as he
## gives a quest or takes it back, in a box over his head, as wide as TALK_W and up for as long as it takes to read (TALK_MIN, then
## TALK_PER a letter); the quest's own short line stands on the left of the screen (guide.gd quest_log, hud.gd). Off until his yes
## to pictures of it.
## THE TOWN AFTER FLOOR 20 (his yes to the story's lines, 15 Dec 2026, by pop-up: “Yes, all 17 (Recommended)”): once THIS hero has
## cleared floor 20 (loot.cleared 20 or more, or endless open to him), the first passing line each of the town's four says to him is
## their new one (voices.json `townAfter20`, each in their own voice: town/<who>_6.ogg), once each, remembered in his own run
## (loot.town20_said, saved as `town20Said`); after that it is one more among their lines, as likely as the others. Before floor 20,
## and with the switch off, exactly as before. THE SWITCH, TOWN_AFTER_20: ON since 15 Dec 2026, on his yes to the lines (above);
## the four are said in the townsfolk's own voices, made by the game's voice tool as their other lines are (`--townafter20=1` or 0).
static var TOWN_AFTER_20 := true
static var _after20 = null


static func after20_on() -> bool:
	if _after20 == null:
		_after20 = TOWN_AFTER_20
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--townafter20="):
				_after20 = a.split("=", true, 1)[1] == "1"
	return bool(_after20)


## (for the checks: the switch set for this run)
static func set_after20(on: bool) -> void:
	_after20 = on


## Whether the new line of `who` is to be had now: the switch on, this hero past floor 20, the line and its voice there.
func _after20_line(who: String) -> String:
	if not after20_on() or main == null or main.loot == null:
		return ""
	if int(main.loot.cleared) < 20 and int(main.endless) <= 0:
		return ""
	var line := str(V.get("townAfter20", {}).get(who, ""))
	if line == "" or V.get("town", {}).get(who, {}).get(line) == null:
		return ""
	return line


const TALK_W := 150.0
const TALK_MIN := 4.0
const TALK_PER := 0.06
## (the quest giver's words up now: who, text, where, how long up, for how long)
var talk_line := {}


func _ready() -> void:
	z_index = 60
	process_mode = Node.PROCESS_MODE_PAUSABLE
	if FileAccess.file_exists(DIR + "voices.json"):
		V = JSON.parse_string(FileAccess.get_file_as_string(DIR + "voices.json"))
		# (THE DEMON's lines, text alone: heroes/demon.gd LINES)
		var DH := preload("res://scripts/heroes/demon.gd")
		if DH.on():
			for k in ["arrival", "cavein", "eyrie", "holdFalls"]:
				V[k]["demon"] = DH.LINES[k]
			V["quips"]["cls"]["demon"] = DH.LINES["quips"]
		preload("res://scripts/heroes/six.gd").lines_in(V)


func _hero():
	return main.hero if main != null else null


## (main.ts lineTime) How long a line is up.
static func line_time(text: String) -> float:
	return maxf(2.6, 1.3 + text.length() * 0.065)


## A BOSS'S END PLAYS (boss_end.gd): seconds left of it, and what the hero says of him once it is over.
var _end_t := 0.0
var _late := ""
var _end_at := ""


func hushed() -> bool:
	return _end_t > 0.0


## He has been struck dead (monster.gd _die).
func boss_ends(m) -> void:
	var BE := preload("res://scripts/boss_end.gd")
	_late = "" if BE.not_the_last(m) else _word_on(m, true)
	_end_t = maxf(_end_t, BE.secs(m))
	_end_at = str(main.place)
	quip = {}
	if OS.has_environment("WS_HEARD"):
		print("BOSSEND %s: %.2f s, then \"%s\"" % [m.kind, _end_t, _late])


## The hero says a line: over his head (render/fx.ts say), and in his voice.
func say(text: String, secs := QUIP_TIME) -> void:
	var h = _hero()
	if h == null or text == "" or hushed() or preload("res://scripts/bare_film.gd").ON:
		return
	quip = {"text": text, "t": 0.0, "long": secs}
	var f = V.get("hero", {}).get(h.cls, {}).get(text)
	if f != null:
		main.sfx.play_path(DIR + str(f))
	heard.append([h.cls, text])


## A new run begun in a dungeon: his line once he has come together (main.ts enter, `arrived`).
func arrived() -> void:
	_end_t = 0.0
	_late = ""
	var h = _hero()
	if h == null or main.is_home(main.place):
		return
	var lines: Array = V.get("arrival", {}).get(h.cls, [])
	if not lines.is_empty():
		_arrival = {"t": 0.0, "line": lines.pick_random()}


## (QUEST TALK) A quest giver's words, in his box over his head: game pixels wide as TALK_W at most, up TALK_MIN s at least.
func talk(who: String, text: String) -> bool:
	var town = main.town
	var at = _where(town, who) if town != null and is_instance_valid(town) else null
	if at == null:
		return false
	talk_line = {"who": who, "text": text, "at": at, "t": 0.0, "long": maxf(TALK_MIN, 1.5 + text.length() * TALK_PER)}
	heard.append([who, text])
	return true
	# (a townsperson's passing line gives way to it)
	tag = {}


## THE STAIRS CAVE IN behind him on floor 1 (cave_in.gd, main.gd _cave_in): his own line a second after the rocks are down
## (defs.ts CAVE_IN_LINES; his ask, 29 Nov 2026: “id also like a line for each class when the rocks block the stairs when you enter
## floor 1”). `after`: seconds from now.
func caved_in(after: float) -> void:
	var h = _hero()
	if h == null:
		return
	var line := str(V.get("cavein", {}).get(h.cls, ""))
	if line != "":
		_arrival = {"t": 0.0, "line": line, "at": after}


## game.ts quip: the hero's word on killing something big.
func killed(m) -> void:
	if not hushed():
		say(_word_on(m))


## His word on it, "" for none (`sure`: a boss's end: always one).
func _word_on(m, sure := false) -> String:
	var h = _hero()
	if h == null or V.is_empty() or not (sure or m.boss or m.elite or m.champion):
		return ""
	var Q: Dictionary = V["quips"]
	if not sure and not m.boss and (_run - _quip_at < float(Q["gap"]) or randf() >= float(Q["chance"])):
		return ""
	var W: Dictionary = Q["weight"]
	var lists: Array = []
	if m.boss or sure:
		lists.append([float(W["boss"]), Q["boss"]])
	var i: int = m.last_skill
	if i >= 0 and i <= 2 and h.loadout != null:
		var words: Array = (h.loadout.fronts(i) as Array) + (h.loadout.behinds(i) as Array)
		words = words.filter(func(w): return w != null and str(w) != "")
		if not words.is_empty():
			var w := str(words.pick_random()).split(":")[0]
			if Q["word"].has(w):
				lists.append([float(W["word"]), Q["word"][w]])
		var sk := str(h.loadout.id(i))
		if Q["skill"].has(sk):
			lists.append([float(W["skill"]), Q["skill"][sk]])
	var mh = main.loot.gear.get("mainhand") if main.loot != null else null
	if mh != null and mh.get("weapon", false):
		var wk := str(mh.get("kind", "")).to_lower().replace(" ", "")
		if Q["weapon"].has(wk):
			lists.append([float(W["weapon"]), Q["weapon"][wk]])
	lists.append([float(W["attr"]), Q["attr"][_top_attr()]])
	lists.append([float(W["cls"]), Q["cls"].get(h.cls, [])])
	lists.append([float(W["any"]), Q["any"]])
	var open: Array = []
	for l in lists:
		var left: Array = (l[1] as Array).filter(func(t): return not _said.has(t))
		if not left.is_empty():
			open.append([l[0], left])
	if open.is_empty():
		# (every line that fits has been said: they may all be said again)
		for l in lists:
			for t in l[1]:
				_said.erase(t)
		for l in lists:
			if not (l[1] as Array).is_empty():
				open.append([l[0], (l[1] as Array).duplicate()])
	if open.is_empty():
		return ""
	var total := 0.0
	for l in open:
		total += float(l[0])
	var r := randf() * total
	var pick: Array = open[open.size() - 1]
	for l in open:
		r -= float(l[0])
		if r < 0.0:
			pick = l
			break
	var line: String = (pick[1] as Array).pick_random()
	_said[line] = true
	_quip_at = _run
	return line


## (game.ts topAttr) His highest attribute, his class's own first where it ties.
func _top_attr() -> String:
	var h = _hero()
	var s: Dictionary = h.stats
	var best := maxf(float(s["str"]), maxf(float(s["dex"]), float(s["int"])))
	var cls_def = preload("res://scripts/words.gd").data()["classes"].get(h.cls)
	var own := str(cls_def.get("primary", "str")) if cls_def != null else "str"
	if float(s.get(own, 0.0)) == best:
		return own
	return "str" if float(s["str"]) == best else ("dex" if float(s["dex"]) == best else "int")


func _process(dt: float) -> void:
	var h = _hero()
	if h == null:
		return
	_run += dt
	if _end_t > 0.0:
		_end_t -= dt
		if str(main.place) != _end_at:
			# (he has left)
			_end_t = 0.0
			_late = ""
		elif _end_t <= 0.0:
			_quip_at = _run
			_end_t = 0.0
			if h.alive:
				say(_late)
			_late = ""
	if not quip.is_empty():
		quip["t"] = float(quip["t"]) + dt
		if float(quip["t"]) > float(quip["long"]):
			quip = {}
	if not tag.is_empty():
		tag["t"] = float(tag["t"]) + dt
		# (a townsperson's line ends as he leaves the town: THE BUG HUNT, 24 Nov 2026, it followed him down the waypoint)
		if float(tag["t"]) > TAG_TIME or main.town == null or not is_instance_valid(main.town):
			tag = {}
	if not talk_line.is_empty():
		talk_line["t"] = float(talk_line["t"]) + dt
		if float(talk_line["t"]) > float(talk_line["long"]) or main.town == null or not is_instance_valid(main.town) or not main.is_home(main.place):
			talk_line = {}
	if not _arrival.is_empty():
		_arrival["t"] = float(_arrival["t"]) + dt
		if float(_arrival["t"]) >= float(_arrival.get("at", ARRIVAL_SAYS)):
			var line: String = _arrival["line"]
			_arrival = {}
			if h.alive:
				say(line, line_time(line))
	_tags()
	queue_redraw()


## game.ts tags: one of the town's people has a word for him as he comes up.
func _tags() -> void:
	var h = _hero()
	var town = main.town
	if town == null or not main.is_home(main.place) or V.is_empty() or not talk_line.is_empty():
		return
	# (THE PORTAL RUN: their lines are others: town_talk.gd)
	if town.talker != null:
		return
	var T: Dictionary = V["tags"]
	for who in T["lines"]:
		var at = _where(town, who)
		if at == null:
			continue
		var near: bool = h.world.distance_to(at) < float(T["near"])
		var was: bool = _tag_near.get(who, false)
		_tag_near[who] = near
		if not near or was:
			continue
		if _run - _tag_all < float(T["gapAll"]) or _run - float(_tag_at.get(who, -1e9)) < float(T["gapOne"]):
			continue
		if randf() >= float(T["chance"]):
			continue
		if not _tag_said.has(who):
			_tag_said[who] = []
		var said: Array = _tag_said[who]
		var all: Array = T["lines"][who]
		# (THE TOWN AFTER FLOOR 20: their new line first, once; then one more among theirs)
		var new20 := _after20_line(who)
		if new20 != "":
			all = all + [new20]
		var open: Array = all.filter(func(l): return not said.has(l))
		if open.is_empty():
			# (every line of theirs has been said: they may all be said again, but not the last one first)
			var last = said.back() if not said.is_empty() else null
			said.clear()
			open = all.filter(func(l): return l != last or all.size() == 1)
		if open.is_empty():
			continue
		var line: String = open.pick_random()
		if new20 != "" and not main.loot.town20_said.has(who):
			line = new20
			main.loot.town20_said.append(who)
		said.append(line)
		_tag_at[who] = _run
		_tag_all = _run
		tag = {"who": who, "text": line, "at": at, "t": 0.0}
		var f = V.get("town", {}).get(who, {}).get(line)
		if f != null:
			main.sfx.play_path(DIR + str(f))
		heard.append([who, line])


## Where one of the town's people stands: the person drawn there (town.gd's folk), else where their service is.
func _where(town, who: String):
	for f in town.get("_folk"):
		if str(f.get("kind", "")) == who:
			return Vector2(float(f["x"]), float(f["y"]))
	for s in town.data.get("stations", []):
		if str(s["kind"]) == who:
			return Vector2(float(s["x"]), float(s["y"]))
	return null


# --- the slips (render/fx.ts: the hero's word, a townsperson's), in game pixels ---

func _draw() -> void:
	var h = _hero()
	if h == null:
		return
	var cam := get_viewport().get_camera_2d()
	var tl: Vector2 = (cam.get_screen_center_position() - get_viewport_rect().size / 2.0) / 2.0 if cam != null else Vector2.ZERO
	var view_w: float = get_viewport_rect().size.x / 2.0
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	if not quip.is_empty():
		var q := quip
		var long: float = q["long"]
		var t: float = q["t"]
		var a: float = 1.0 if t < long - 0.4 else maxf(0.0, (long - t) / 0.4)
		var text: String = q["text"]
		var rows: Array = _wrap(text, view_w - 16.0) if PF.width(text) + 10.0 > view_w - 4.0 else [text]
		var w := 0.0
		for r in rows:
			w = maxf(w, PF.width(r))
		w += 10.0
		var hp: Vector2 = Iso.to_screen(h.world.x, h.world.y) / 2.0
		var px := roundf(hp.x)
		var x := px
		if rows.size() > 1 or w > view_w - 4.0:
			x = clampf(px, tl.x + ceilf(w / 2.0) + 2.0, tl.x + view_w - ceilf(w / 2.0) - 2.0)
		var y := roundf(hp.y) - 52.0 - roundf(minf(1.0, t / 0.12) * 4.0) - (rows.size() - 1) * 10.0
		_slip(x, y, px, w, rows, Color(INK, 0.72 * a), GD5 if t < 0.1 else Color.WHITE, a)
	if not tag.is_empty():
		var g := tag
		var t: float = g["t"]
		var a: float = 1.0 if t < TAG_TIME - 0.4 else maxf(0.0, (TAG_TIME - t) / 0.4)
		var text: String = g["text"]
		var w := PF.width(text) + 10.0
		var p: Vector2 = Iso.to_screen(g["at"].x, g["at"].y) / 2.0
		var px := roundf(p.x)
		var x := clampf(px, tl.x + ceilf(w / 2.0) + 2.0, tl.x + view_w - ceilf(w / 2.0) - 2.0) if view_w > w + 4.0 else px
		var y := maxf(tl.y + 4.0, roundf(p.y) - float(TAG_LIFT.get(g["who"], 60.0)) - roundf(minf(1.0, t / 0.12) * 4.0))
		_slip(x, y, px, w, [text], Color(INK, 0.72 * a), GD5 if t < 0.1 else Color.WHITE, a)
	# (QUEST TALK: the giver's words over his head, wrapped, the box kept on the screen, its tail at him)
	boxed = Rect2()
	if not talk_line.is_empty() and main.PortalRun.on():
		_said_large()
	elif not talk_line.is_empty():
		var g := talk_line
		var t: float = g["t"]
		var long: float = g["long"]
		var a: float = 1.0 if t < long - 0.4 else maxf(0.0, (long - t) / 0.4)
		var rows: Array = _wrap(str(g["text"]), minf(TALK_W, view_w - 16.0))
		var w := 0.0
		for r in rows:
			w = maxf(w, PF.width(r))
		w += 10.0
		var p: Vector2 = Iso.to_screen(g["at"].x, g["at"].y) / 2.0
		var px := roundf(p.x)
		var x := clampf(px, tl.x + ceilf(w / 2.0) + 2.0, tl.x + view_w - ceilf(w / 2.0) - 2.0)
		var y := maxf(tl.y + 4.0, roundf(p.y) - float(TAG_LIFT.get(g["who"], 60.0)) - (rows.size() - 1) * 10.0 - roundf(minf(1.0, t / 0.12) * 4.0))
		_slip(x, y, px, w, rows, Color(INK, 0.8 * a), GD5 if t < 0.1 else Color.WHITE, a)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## (THE PORTAL RUN, town_talk.gd) The same in the talk's own letters, half as large again; heard from wherever in town he stands: over the head of whoever
## speaks, whole on the screen however near the camera is; never over the wheel, nor over whoever speaks or hears it, the map, the moves, the buttons at the left and what is said
## there: then beside whoever speaks, or as near as there is room. It stays where it began as long as nothing comes under it.
const LARGE_W := 430.0
## (where it lies now, the view's dots; empty: nothing is being said)
var boxed := Rect2()
func _said_large() -> void:
	var S := preload("res://scripts/slate.gd")
	var g := talk_line
	var t: float = g["t"]
	var long: float = g["long"]
	var a: float = 1.0 if t < long - 0.4 else maxf(0.0, (long - t) / 0.4)
	var view := get_viewport_rect().size
	var cam := get_viewport().get_camera_2d()
	var near: float = cam.zoom.x if cam != null else 1.0
	var tl: Vector2 = cam.get_screen_center_position() - view / 2.0 / near if cam != null else Vector2.ZERO
	# (the screen's own dots from here on)
	draw_set_transform(tl, 0.0, Vector2.ONE / near)
	# (its place is found for the camera as it will stand: while it draws back from the wheel, he just home, the line does not wander)
	var was := near
	var from_ := tl
	if cam != null and near != 1.0:
		var h = _hero()
		tl = cam.get_screen_center_position() - (h.look_up.round() if h != null else Vector2.ZERO) - view / 2.0
		near = 1.0
	var p: Vector2 = (Iso.to_screen(g["at"].x, g["at"].y) - tl) * near
	var box := _box_of(S, str(g["text"]), LARGE_W, view)
	var size_ := Vector2(box["w"], box["h"])
	var full: Array = _taken(view, tl, near)
	var town = main.town
	if town != null and is_instance_valid(town) and town.portal != null:
		var wheel: Rect2 = town.way_out.on_screen()
		full.append([wheel, 1000.0])
		full.append([Rect2((wheel.position / was + from_ - tl) * near, wheel.size / was * near), 1000.0])
	# (nor over whoever says it)
	full.append([Rect2(p - Vector2(24, 86) * near, Vector2(48, 90) * near), 3.0])
	var spots: Array = _spots(p, size_, view, near)
	var from := p.clamp(Vector2.ZERO, view) - Vector2(0, 40.0 * near)
	var costs: Array = []
	var best := 0
	for i in spots.size():
		costs.append(_over(spots[i], full) + maxf(0.0, spots[i].get_center().distance_to(from) - 150.0) / 400.0)
		if costs[i] < costs[best] - 0.001:
			best = i
	# (it stays where it is until that has become a good deal worse than another place)
	var k := int(g.get("spot", -1))
	if k < 0 or k >= costs.size() or costs[k] > costs[best] + 0.4:
		k = best
		g["spot"] = k
	var r: Rect2 = spots[k]
	var x := roundf(r.position.x)
	var y := roundf(r.position.y - roundf(minf(1.0, t / 0.12) * 8.0) + 8.0)
	var ink := Color(INK, 0.86 * a)
	S.cut(self, Rect2(x, y, box["w"], box["h"]), ink, 6.0)
	boxed = Rect2(x, y, box["w"], box["h"]) if a > 0.5 else Rect2()
	if y + box["h"] < p.y - 60.0 * near and p.x > x + 10.0 and p.x < x + box["w"] - 10.0:
		for i in 6:
			draw_rect(Rect2(roundf(p.x) - 6.0 + i, y + box["h"] + i * 2.0, 12.0 - 2.0 * i, 2), ink)
	for i in box["rows"].size():
		S.text(self, Vector2(x + box["w"] / 2.0, y + 9.0 + i * (S.STEP + 1.0)), box["rows"][i], Color(GD5 if t < 0.1 else Color.WHITE, a), S.LINE, "c")


## What a line keeps clear of, the screen's dots, and how much each counts (the wheel, never, is _said_large's): him; and while they are to be seen, what stands in the corners and at the foot.
func _taken(view: Vector2, tl: Vector2, near: float) -> Array:
	var out: Array = []
	var h = _hero()
	if h != null:
		out.append([Rect2((Iso.to_screen(h.world.x, h.world.y) - tl) * near - Vector2(34, 84) * near, Vector2(68, 96) * near), 3.0])
	if main.town_bare():
		return out
	var s: Dictionary = main.safe_insets()
	var in_l: float = float(s["l"]) * 2.0
	var loot = main.loot
	var low: float = main._hud.corner_end if main._hud != null else 172.0
	var S := preload("res://scripts/slate.gd")
	out.append([Rect2(0, 0, in_l + S.u(372.0), S.u(112.0)), 4.0])
	out.append([Rect2(0, 0, in_l + S.u(250.0), low + 8.0), 4.0])
	if loot != null:
		var rows := 0
		var wide := 0.0
		for m in loot.msgs.slice(-4):
			if float(m["t"]) < float(m["life"]):
				var w := S.width(str(m["text"]), S.LINE)
				rows += maxi(1, ceili(w / S.u(480.0)))
				wide = maxf(wide, minf(w, S.u(480.0)))
		if rows > 0:
			out.append([Rect2(0, low, in_l + wide + 40.0, rows * S.STEP + 14.0), 4.0])
	out.append([Rect2(view.x - float(s["r"]) * 2.0 - 262.0, 0, 262.0, 112.0), 4.0])
	var hud = main._hud
	var foot: float = hud.position.y + hud.foot_top - 6.0 if hud != null and hud.foot_top > 0.0 else view.y - 112.0
	out.append([Rect2(view.x * 0.17, foot, view.x * 0.66, view.y - foot), 8.0])
	if hud != null and hud._use_button.size.x > 0.0:
		out.append([Rect2(hud.position + hud._use_button.position * 2.0, hud._use_button.size * 2.0).grow(6.0), 6.0])
	return out


## How much of them a line's slip covers (1: the whole of a thing that counts one, or the whole slip on it).
func _over(r: Rect2, full: Array) -> float:
	var o := 0.0
	for q in full:
		o += r.intersection(q[0]).get_area() / maxf(1.0, minf(r.get_area(), q[0].get_area())) * float(q[1])
	return o


## Where it may stand, the best first: over the head, a little to either side, beside, under; then anywhere, and the nearer the better (whoever stands outside the picture: along its edge, on their side).
func _spots(p: Vector2, z: Vector2, view: Vector2, near: float) -> Array:
	var out: Array = []
	var may := Rect2(10, 8, view.x - 20.0 - z.x, view.y - 16.0 - z.y)
	var here: bool = Rect2(Vector2.ZERO, view).grow(-20.0).has_point(p - Vector2(0, 40.0 * near))
	var at: Array = []
	if here:
		var head := p.y - 138.0 * near - 12.0 - z.y
		for k in [0.5, 0.35, 0.65, 0.2, 0.8, 0.07, 0.93]:
			at.append(Vector2(p.x - z.x * k, head))
		for y in [p.y - 120.0 * near, p.y - 70.0 * near - z.y / 2.0, p.y - z.y]:
			at.append(Vector2(p.x + 62.0 * near, y))
			at.append(Vector2(p.x - 62.0 * near - z.x, y))
		for k in [0.5, 0.2, 0.8]:
			at.append(Vector2(p.x - z.x * k, p.y + 34.0 * near))
	# (these stand still on the screen while the camera moves)
	var more: Array = []
	for i in 9:
		for j in 7:
			more.append(may.position + may.size * Vector2(i / 8.0, j / 6.0))
	for v in at:
		out.append(Rect2(v.clamp(may.position, may.end), z))
	for v in more:
		out.append(Rect2(v, z))
	return out


func _box_of(S, text: String, wide: float, view: Vector2) -> Dictionary:
	var rows: Array = S.wrap_even(text, minf(wide, view.x - 60.0), S.LINE)
	var w := 0.0
	for r in rows:
		w = maxf(w, S.width(r, S.LINE))
	return {"rows": rows, "w": roundf(w + 24.0), "h": rows.size() * (S.STEP + 1.0) + 12.0}


## A dark slip under the rows, its little tail pointing down at whoever says it (render/fx.ts).
func _slip(x: float, y: float, px: float, w: float, rows: Array, ink: Color, color: Color, a: float) -> void:
	var foot := y + 1.0 + rows.size() * 10.0
	draw_rect(Rect2(x - floorf(w / 2.0), y - 3.0, w, 4.0 + rows.size() * 10.0), ink)
	var tx := clampf(px, x - floorf(w / 2.0) + 3.0, x + floorf(w / 2.0) - 4.0)
	draw_rect(Rect2(tx - 2.0, foot, 5, 1), ink)
	draw_rect(Rect2(tx - 1.0, foot + 1.0, 3, 1), ink)
	draw_rect(Rect2(tx, foot + 2.0, 1, 1), ink)
	for i in rows.size():
		PF.draw(self, rows[i], x, y + i * 10.0, Color(color, a), {"align": "center", "shadow": Color(INK, a)})


func _wrap(text: String, width: float) -> Array:
	var out: Array = []
	var line := ""
	for word in text.split(" "):
		var next := word if line == "" else line + " " + word
		if line != "" and PF.width(next) > width:
			out.append(line)
			line = word
		else:
			line = next
	if line != "":
		out.append(line)
	return out
