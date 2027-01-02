## THE BOSS DOOR (the practice room's): a door in the arena where he picks any boss and fights him with a strong hero of his own
## class. His words, 10 Dec 2026, of the Warped Wordsmith: “Id like to fight him myself”; asked how, by pop-up, his pick: “Boss door
## in practice room (Recommended)”, told: “In tonight's update. The practice room gets a door where you pick any boss, the Warped
## Wordsmith included, and fight him with a strong hero. Nothing is saved. There he's the newest tuned version, so you can judge him
## before he goes into the real game.”
##   THE DOOR   stands at the back of the arena, cyan (a friend's), BOSSES over it. Walked to (or touched: touch.gd walks him to it),
##              its use button opens THE LIST (boss_list.gd): every floor's boss by name, grouped by the floors' parts of the way
##              down, floor 9's side bosses, floor 13's pair as one fight, and the Warped Wordsmith last, marked as the finale. BACK
##              (or Escape) closes it.
##   THE FIGHT  (boss_fight.gd) A boss picked: the game begun again (as the practice room and the level select begin it), the hero
##              his class made strong for that floor (the level select's test hero of the floor after it, his flasks full), in the
##              boss's own hall as the real floor lays it (the rest of the floor's monsters sent away). HE CAN FALL THERE. Won or
##              fallen, he is back in the practice room with a line: how long, how many flasks, and the boss's life left if he fell.
##              Nothing is saved; nothing found there is kept.
##   THE BOSS   as in the real game, his own switch (boss_fear.gd LIVE) as it stands; but A BOSS WHOSE SWITCH IS OFF AND WHO HAS AN
##              ENTRY IN THE TABLE (the tuned version waiting for his yes) fights by his entry in the boss door alone: his switch
##              turned on for that fight (`lift`), and put back off as the game begins again from it, whatever way it ends (`put_back`,
##              main.gd _ready). By kind, for any boss: the Warped Wordsmith's once build/tune-wsboss is in, with nothing changed here.
## PICTURES FIRST: the whole door is behind BOSS_DOOR, the one switch (off: the practice room as before, no door, no list).
## `--bossdoor=0` / `--bossdoor=1` turns it for a run.
extends Node2D

const Fear := preload("res://scripts/boss_fear.gd")
const Iso := preload("res://scripts/iso.gd")
const PF := preload("res://scripts/pixel_font.gd")

## THE SWITCH: the boss door in the practice room. ON in the code for tonight's update at his pick; the main chat turns it off here.
const BOSS_DOOR := true

## Where the door stands (tiles, the middle of its threshold), at the back of the arena (assets/practice: its floor 6 to 23), by
## its back right wall, up and to the right of where he comes in, clear of the arena's pillars and torches; and how near its
## threshold he is to use it.
const AT := Vector2(13.0, 7.0)
const USE := 1.7

## THE LIST: every boss by his floor: [kind, floor, name]. Floor 3's Stoker and two of floor 9's are side bosses; floor 13's pair is one fight (the Scraper the floor's boss,
## the Quill with him). How it is laid out: `rows`.
const BOSSES := [["warden", 1, "The Warden"], ["headsman", 2, "The Headsman"], ["stoker", 3, "The Stoker"], ["chained", 3, "The Chained One"], ["amalgam", 4, "The Ossuary Amalgamation"],
	["fleshmancer", 5, "The Fleshmancer"], ["unfinished", 6, "The Unfinished"], ["queen", 7, "The Carrion Queen"], ["drummer", 7, "The Drummer"], ["cantor", 8, "The Cantor"], ["stag", 9, "The Hollow Stag"],
	["warchief", 9, "The Troll Chieftain"], ["mistwolf", 9, "The Mist Wolf"], ["eye", 10, "The Drowned Eye"], ["crier", 11, "The Crier"], ["ratking", 12, "The Rat King"],
	["scraper", 13, "The Scraper and the Quill"], ["physician", 14, "The Physician"], ["censor", 15, "The Censor"], ["princess", 16, "The Princess"], ["prince", 17, "The Prince"],
	["gqueen", 18, "The Queen"], ["gking", 19, "The King"], ["moth", 20, "The Moth"]]
## THE FINALE, last and marked: the Warped Wordsmith at the bottom of the shaft (final_arena.gd), fought by floor 20's hero.
const FINALE := ["wsboss", 0, "The Warped Wordsmith"]
## (side bosses, not their floor's own; the pair: one fight of two)
const SIDE := ["stoker", "warchief", "mistwolf"]
const PAIR := {"scraper": "quill", "quill": "scraper"}
const LAST_FLOOR := 20

## THE BOSS DOOR FOR TESTERS ONLY (his pick, 15 Dec 2026, by pop-up, asked what should happen to the Boss Door at launch: “Testers
## only (Recommended)”; the option read: "It moves to the hidden testers' page beside LEVEL SELECT, so you and your testers keep it
## and players do not see it. The practice room itself stays for everyone."). ON: no door in the practice room; the hidden page
## (diag_page.gd) has a BOSSES button that opens the same list (boss_list.gd) and the same fight (boss_fight.gd). OFF: as before.
## ON since 15 Dec 2026: shown its pictures and asked whether to switch it on, his pick: “Yes, switch it on (Recommended)”.
## `--bossdoortesters=0` / `--bossdoortesters=1` turns it for a run (main._arg).
static var BOSS_DOOR_TESTERS := true


## Whether the Boss Door is the testers' alone (the door itself on, BOSS_DOOR_TESTERS on).
static func testers(m) -> bool:
	if not on():
		return false
	if m != null and m.has_method("_arg") and m._arg("bossdoortesters") != "":
		return m._arg("bossdoortesters") == "1"
	return BOSS_DOOR_TESTERS


## The kinds whose switch the door turned on for its fight, to be put back off.
static var lifted: Array = []


## Whether the door is in the practice room (BOSS_DOOR; `--bossdoor=` for a run).
static func on() -> bool:
	for a in preload("res://scripts/test_switches.gd").args():
		if a == "--bossdoor=0":
			return false
		if a == "--bossdoor=1":
			return true
	return BOSS_DOOR


## Whether his fight is a new one in this start of the game (anew.gd).
static func is_new(kind: String) -> bool:
	var A := preload("res://scripts/anew.gd")
	return A.on_now.has(A.fight_of(kind))


## Whether his hall is in a level with a switch of its own, and this list opens it for him (anew.gd BY_THE_LIST).
static func by_himself(kind: String) -> bool:
	var A := preload("res://scripts/anew.gd")
	return is_new(kind) and A.BY_THE_LIST.has(A.fight_of(kind))


## The list as it is laid out, few rows, by the floors: [what stands beside the row ("": it goes on with the one above), its bosses]. With the new fights on, those that are new
## first, then the others, who are as today; that on a tester's page alone (test_page.gd): else by the floors.
static func rows() -> Array:
	var out: Array = []
	# (not one whose land is not dealt yet: wild_lands.gd DEALT)
	var those: Array = BOSSES.filter(func(b): return not preload("res://scripts/wild_lands.gd").hidden(str(b[0])))
	var fresh: Array = those.filter(func(b): return is_new(b[0]))
	var groups: Array = [["NEW", fresh], ["STILL AS TODAY", those.filter(func(b): return not is_new(b[0]))]] if not fresh.is_empty() and preload("res://scripts/test_page.gd").gate() else [["BY FLOOR", those]]
	for g in groups:
		var n: int = (g[1] as Array).size()
		if n == 0:
			continue
		var per := ceili(n / float(ceili(n / 6.0)))
		for i in range(0, n, per):
			out.append([g[0] if i == 0 else "", (g[1] as Array).slice(i, i + per)])
	return out


## Every boss of the list, in order, the finale last: [kind, floor, name].
static func all() -> Array:
	var out: Array = []
	for r in rows():
		out.append_array(r[1])
	out.append(FINALE)
	return out


static func entry(kind: String) -> Array:
	for b in all():
		if b[0] == kind:
			return b
	return []


## What the list calls a hero.
static func hero_name(c: String) -> String:
	return str(preload("res://scripts/inventory.gd").CLASS_NAME.get(c, c)).to_upper()


## The heroes he may be fought with: every one this start of the game has (the Demon in the Warlock's place where he is in it; the six new ones).
static func heroes() -> Array:
	var out := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon" if preload("res://scripts/heroes/demon.gd").on() else "warlock"]
	var Six = preload("res://scripts/heroes/six.gd")
	# (the new ones first)
	return Six.seats() + out if Six.on() else out


## Where his fight is: his floor, or the bottom of the shaft, or a hall that is a place of its own.
static func place_of(kind: String) -> String:
	# (the Mist Wolf with his new fight: on his frozen lake: snow/wolf_lake.gd)
	if kind == "mistwolf" and preload("res://scripts/snow/wolf_lake.gd").WOLF_ICE:
		return "wolf_lake"
	var b := entry(kind)
	return "final" if b.is_empty() or int(b[1]) == 0 else "floor%d" % int(b[1])


## The floor his hero is made for: the floor after his (a strong one), the last floor at most; the finale's, the last floor's.
static func hero_floor(kind: String) -> int:
	var b := entry(kind)
	var f := LAST_FLOOR if b.is_empty() or int(b[1]) == 0 else int(b[1])
	return clampi(f + 1, 2, LAST_FLOOR)


## The kinds of his fight: him, and floor 13's other of the pair.
static func kinds_of(kind: String) -> Array:
	return [kind, PAIR[kind]] if PAIR.has(kind) else [kind]


## Whether his fight here would be by the tuned version waiting for the owner's yes: his switch off, an entry in the table.
static func waiting_tuned(kind: String) -> bool:
	for k in kinds_of(kind):
		if Fear.on() and Fear.TABLE.has(k) and not Fear.live(k):
			return true
	return false


## TWO HALLS ON ONE FLOOR, now that all of them are on: whose the newer one is, [its script, its switch]. The floor's other bosses are met in the other one: it goes off for their
## fight alone, and on again after it. (The Hollow Stag and the Mist Wolf in the Pinewood, the Stoker in his furnace.)
const OWN_HALL := {"warchief": ["jungle/troll_city", "ON"], "chained": ["shore/ship_shore", "SHORE"]}
static var _shut: Array = []


## `kind` "day": today's level (daily/daily_run.gd), whose days were dealt on the floors as they are without them: all of them off.
static func _halls(kind: String) -> void:
	for w in _shut:
		load("res://scripts/%s.gd" % w[0]).set(w[1], true)
	_shut = []
	for k in OWN_HALL:
		var w: Array = OWN_HALL[k]
		if kind == "" or kind == k or (kind != "day" and (entry(kind).is_empty() or entry(k)[1] != entry(kind)[1])) or not ResourceLoader.exists("res://scripts/%s.gd" % w[0]):
			continue
		if load("res://scripts/%s.gd" % w[0]).get(w[1]) == true:
			load("res://scripts/%s.gd" % w[0]).set(w[1], false)
			_shut.append(w)


## (THE FIGHT) His tuned version for this fight: each kind of it whose switch is off and who has an entry, his switch turned on.
static func lift(kind: String) -> void:
	preload("res://scripts/wild_lands.gd").alone = kind
	_halls(kind)
	# (and the one whose new hall is no floor yet: it and he, for this fight)
	preload("res://scripts/anew.gd").by_the_list("", false)
	preload("res://scripts/anew.gd").by_the_list(kind, true)
	for k in kinds_of(kind):
		if Fear.TABLE.has(k) and not Fear.live(k):
			Fear.set_live(k, true)
			if not lifted.has(k):
				lifted.append(k)
			print("BOSSDOOR %s fights by his table entry here (his switch off in the game)" % k)


## Every switch the door turned on, put back off.
static func put_back() -> void:
	preload("res://scripts/wild_lands.gd").alone = ""
	_halls("")
	preload("res://scripts/anew.gd").by_the_list("", false)
	for k in lifted:
		Fear.set_live(k, false)
	lifted = []


## The hero for his fight, as a run to be put back (main.gd trial_run, the level select's): of his class, made for the floor after
## the boss's; set on the boss's floor, the floors before it cleared.
static func hero_run(main, cls: String, kind: String) -> Dictionary:
	var run: Dictionary = main.trial_run(cls, hero_floor(kind))
	var b := entry(kind)
	var f: int = LAST_FLOOR if b.is_empty() or int(b[1]) == 0 else int(b[1])
	run["depth"] = f
	run["cleared"] = f - 1
	run["way"] = f
	return run


# --- THE DOOR, in the arena ---------------------------------------------------------------------------------------------------

var main
var hero
var t := 0.0


## (its light over the place's dark, added, as the game's glows are: look.gd)
var _light: Node2D


func _ready() -> void:
	position = Iso.to_screen(AT.x, AT.y)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_light = Node2D.new()
	_light.z_index = 51
	_light.material = preload("res://scripts/figure_glow.gd").added()
	_light.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(_light)
	_light.draw.connect(_draw_light)


func _process(dt: float) -> void:
	t += dt
	queue_redraw()
	_light.queue_redraw()
	if here() and not get_tree().paused and Input.is_action_just_pressed("interact"):
		open_list()


## Where he stands to use it (before its threshold, toward the arena).
static func spot() -> Vector2:
	return AT + Vector2(0.9, 0.9)


## Is he at it?
func here() -> bool:
	return hero != null and hero.alive and hero.world.distance_to(spot()) < USE


## What the use button does here (main.gd prompt).
func prompt() -> Array:
	return ["E: Boss door", "bossdoor"] if here() else ["", ""]


## THE LIST up (boss_list.gd), the game held behind it.
func open_list():
	return list_for(main)


## THE LIST opened over the game, held behind it (the door's use; the hidden page's BOSSES: diag_page.gd bosses); over the start
## screen (its layer 50) when it is up. Returns the list (null: one is up already).
static func list_for(main):
	if main == null or main.get("door_list") != null:
		return null
	var layer := CanvasLayer.new()
	layer.layer = 55 if main.get("_title") != null else 45
	var L = preload("res://scripts/boss_list.gd").new()
	L.main = main
	layer.add_child(L)
	main.add_child(layer)
	main.door_list = layer
	main.sfx.play("click")
	main.get_tree().paused = true
	return L


# Its picture, in game pixels (two picture pixels each), its threshold's middle at the origin: two stone posts and a lintel, a
# stone sill, the doorway dark and filled with a cyan veil (a friend's glow) that breathes, motes rising in it, BOSSES over it.
const STONE := [Color("#1c1722"), Color("#2a2331"), Color("#3a3040"), Color("#4d4252"), Color("#655868"), Color("#857888")]
const CYAN := Color("#7af8f0")
const CYAN_LO := Color("#22a8c0")
const CYAN_HI := Color("#d8fffb")
const VOID := Color("#07141c")


func _r(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x, y, w, h), c)


func _draw() -> void:
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var breath := 0.5 + 0.5 * sin(t * 2.2)
	# (its glow on the floor before it)
	for k in 4:
		var rr := 22.0 - k * 4.0
		_ellipse(Vector2(0, 2), rr, rr * 0.5, Color(CYAN, (0.05 + 0.04 * breath) * (k + 1) / 4.0))
	# (the sill: a slab on the floor, its top face a flat diamond, its front edge)
	_r(-17, -2, 34, 3, STONE[2])
	_r(-17, 1, 34, 2, STONE[1])
	_r(-16, -3, 32, 1, STONE[4])
	# (the doorway, dark, then the veil)
	var dw := 22.0
	var dh := 38.0
	_r(-dw / 2.0, -dh - 2, dw, dh, VOID)
	for y in int(dh):
		var k: float = float(y) / dh
		var a: float = (0.18 + 0.32 * k) * (0.75 + 0.25 * breath)
		_r(-dw / 2.0, -2 - y - 1, dw, 1, Color(CYAN_LO, a))
	# (the veil's ripples, slow, up the doorway)
	for i in 5:
		var ph: float = fmod(t * 0.35 + i * 0.2, 1.0)
		var yy: float = -3.0 - ph * (dh - 2.0)
		var wob: float = sin(t * 3.0 + i * 1.7) * 2.0
		_r(-dw / 2.0 + 2 + wob, roundf(yy), dw - 4, 1, Color(CYAN, 0.35 * sin(ph * PI)))
	# (motes rising in it)
	for i in 9:
		var ph2: float = fmod(t * (0.22 + 0.05 * (i % 3)) + i * 0.137, 1.0)
		var mx: float = -dw / 2.0 + 2.0 + fmod(i * 7.3, dw - 4.0) + sin(t * 2.0 + i) * 1.0
		var my: float = -3.0 - ph2 * (dh - 4.0)
		_r(roundf(mx), roundf(my), 1, 1, Color(CYAN_HI, 0.9 * sin(ph2 * PI)))
	# (the posts: stone blocks, lit on their inner edge by the veil)
	for side in [-1.0, 1.0]:
		var x0: float = -dw / 2.0 - 6.0 if side < 0.0 else dw / 2.0
		for b in 5:
			var by: float = -2.0 - (b + 1) * 8.0
			_r(x0, by, 6, 8, STONE[3 if b % 2 == 0 else 2])
			_r(x0, by, 6, 1, STONE[4])
			_r(x0, by + 7, 6, 1, STONE[1])
		var inner: float = x0 + 5.0 if side < 0.0 else x0
		_r(inner, -dh - 2, 1, dh, Color(CYAN, 0.35 + 0.25 * breath))
		_r(x0 + (0.0 if side < 0.0 else 5.0), -dh - 2, 1, dh, STONE[1])
	# (the lintel, and its keystone)
	_r(-dw / 2.0 - 8, -dh - 10, dw + 16, 8, STONE[3])
	_r(-dw / 2.0 - 8, -dh - 10, dw + 16, 1, STONE[5])
	_r(-dw / 2.0 - 8, -dh - 3, dw + 16, 1, STONE[1])
	_r(-4, -dh - 12, 8, 11, STONE[4])
	_r(-4, -dh - 12, 8, 1, STONE[5])
	_r(-1, -dh - 9, 2, 5, Color(CYAN, 0.6 + 0.4 * breath))
	# (BOSSES over it)
	var label := "BOSSES"
	var lw := PF.width(label, "small")
	_r(-floorf(lw / 2.0) - 3, -dh - 22, lw + 6, 9, Color(STONE[0], 0.85))
	PF.draw(self, label, 0, -dh - 20, CYAN, {"font": "small", "align": "center"})
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Its light, added over the dark: the veil's glow, a halo round the doorway, the pool on the floor before it, its word.
func _draw_light() -> void:
	var L := _light
	L.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var breath := 0.5 + 0.5 * sin(t * 2.2)
	var dh := 38.0
	for k in 5:
		var rr := 30.0 - k * 5.0
		_ellipse_on(L, Vector2(0, 1), rr, rr * 0.45, Color(CYAN_LO, (0.035 + 0.025 * breath)))
	for k in 4:
		var g := float(k + 1)
		L.draw_rect(Rect2(-11.0 - g * 2.0, -dh - 2.0 - g * 2.0, 22.0 + g * 4.0, dh + g * 2.0), Color(CYAN_LO, 0.035 + 0.02 * breath))
	L.draw_rect(Rect2(-11, -dh - 2, 22, dh), Color(CYAN_LO, 0.16 + 0.08 * breath))
	PF.draw(L, "BOSSES", 0, -dh - 20, Color(CYAN, 0.55), {"font": "small", "align": "center"})
	L.draw_rect(Rect2(-1, -dh - 9, 2, 5), Color(CYAN, 0.4 + 0.3 * breath))
	L.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _ellipse_on(ci: CanvasItem, c: Vector2, rx: float, ry: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for i in 24:
		var a := float(i) / 24.0 * TAU
		pts.append(c + Vector2(cos(a) * rx, sin(a) * ry))
	ci.draw_colored_polygon(pts, col)


func _ellipse(c: Vector2, rx: float, ry: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for i in 24:
		var a := float(i) / 24.0 * TAU
		pts.append(c + Vector2(cos(a) * rx, sin(a) * ry))
	draw_colored_polygon(pts, col)
