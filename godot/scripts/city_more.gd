## THE CITY TOWN'S OTHER FOUR MOMENTS (the page City Town Moments, the four left after the first four; main.gd CITY_MOMENTS_MORE,
## OFF until his yes to the pictures). His words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison
## town, have moments that interact with the town to move the story and the levels around.  Like the stairs crumbling, the cage
## coming up, the gate opening, all that stuff.  We don't have it for the city town.” Made as the four live ones are (city_gate.gd,
## city_stair.gd, words_home.gd): before and after pictures over the camp's recorded look, a film the first time only (his hands off
## him, the eye drawn in on it, black bars, one line as it ends), one flag each in the save. Nothing new stands in the way: each is
## on a house front or in the street off the yard.
##
##   WATER IN THE CAMP (`loot.city_water`, saved `cityWater`: "" dry, "due" the Rat King beaten (ways.gd, floor 12's boss), "on"):
##     on the left-hand house front between two of its low windows, a stone panel with the city's open book carved over a bronze
##     spout, a stone trough under it, cracked and dry. The first time home after: it coughs dust, spits brown, runs brown, then
##     runs clear and fills the trough, and keeps running from then on.
##   THE BREAD OVEN LIT (`loot.city_oven`, `cityOven`; floor 13's Palimpsest beaten: the mill on the Millrace turns again): in the
##     back row between the tents, a cold clay oven on a stone plinth against a house front, its flue up the wall, a bare board on
##     the plinth's ledge. The first time home after: fire catches in its mouth, smoke rises from its flue, loaves are set out on the
##     board one after another; lit from then on.
##   THE CARTS HAULED OPEN (`loot.city_carts`, `cityCarts`): until then two handcarts stand lashed across the mouth of the street
##     off the yard's right-hand corner, and the way on (the dais in the yard's corner) lies asleep, its light out. The first time he
##     walks toward the way on: the ropes are cut, the carts roll off down the street and aside against its house fronts, and the
##     way on lights. Taking the way on any other way (the switch off) sets it too: no film is seen late.
##   THE SHUTTERS THROWN OPEN (`loot.city_shutters`, `cityShutters`; floor 14's Physician beaten): nine windows round the yard's
##     corner, the back row's and the left-hand front's, stand shuttered and dark until then. The first time home after: the
##     shutters are thrown open one after another and lamplight comes on behind them.
## THE PICTURES: src/art/city_more_moments.ts (the spout, the oven, the carts), brought by tools/godot_city_more.ts
## (assets/city_more/pics.png, .json); the windows the look's own, cut from it and told again by tools/godot_city_more_shutters.py
## (assets/city_more/shutters.png, .json). The smoke, steam, firelight, lamplight, the ropes and the knife's glint are drawn here.
## The flags are kept whether the switch is on or off (arrive), so a hero who comes in before it goes on never sees a film late.
## Checked and filmed: check_city_more.gd (`--only=citymore`, `--film=1`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/city_more/"
const LINES := {
	"water": "The spout runs clear. There is water in the camp again.",
	"oven": "The bread oven is lit. The mill on the Millrace turns again.",
	"carts": "The ropes are cut. The way on into the city is open.",
	"shutters": "The shutters are thrown open, and lamps are lit in the houses again.",
}
const LINE_COLOR := Color("#f0e8ff")
## (which floor's boss beaten makes each due; the story's order when more than one is due at once)
const FLOOR := {"water": 12, "oven": 13, "shutters": 14}
const ORDER := ["water", "oven", "shutters"]
## Where each piece sorts among the figures (tiles of depth, x + y).
const SPOUT_D := 34.0
const OVEN_D := 34.6
const BOARD_D := 34.65
## THE EYE ON IT, as city_gate.gd's films: the view drawn in (zoom) so that the thing's middle (`at`, tiles; `up`, Godot units above
## its foot) stands at `on` of the screen; the bars.
const FRAME := {
	"water": {"at": Vector2(15.47, 16.72), "up": 0.0, "zoom": 3.0, "on": Vector2(0.5, 0.5)},
	"oven": {"at": Vector2(18.83, 13.05), "up": 0.0, "zoom": 3.0, "on": Vector2(0.5, 0.5)},
	"shutters": {"at": Vector2(15.53, 13.53), "up": 28.0, "zoom": 2.6, "on": Vector2(0.5, 0.5)},
	"carts": {"at": Vector2(35.8, 25.9), "up": 20.0, "zoom": 1.6, "on": Vector2(0.5, 0.5)},
}
const FRAME_EASE := 2.5
const BARS := 0.11
## THE FILMS' BEATS (seconds): the eye drawn in before it begins (LEAD); its own length; held after, the line said (HOLD).
const LEAD := 0.9
const HOLD := 1.1
## THE CARTS: how near the way on (tiles) he comes before they are hauled open; the ropes cut (each at its time); the carts set
## rolling (each at its time, for ROLL seconds); the way on lit; the film's end. The street's mouth seen through the houses before it.
const CARTS_NEAR := 4.5
const CUTS := [0.35, 0.6, 0.85, 1.05]
const ROLL_AT := [1.25, 1.45]
const ROLL := [1.5, 2.0]
const WAKE_AT := 3.6
const CARTS_SECS := 4.3
const SPOT_R := Vector2(260, 180)
## THE SHUTTERS: the first thrown open at SHUT_FROM, one every SHUT_EVERY; each swings open in SWING; the lamp lit LAMP after.
const SHUT_FROM := 0.2
const SHUT_EVERY := 0.32
const SWING := 0.3
const LAMP := 0.4
## The way on asleep: its dais dimmed to this, its motes and light gone.
const ASLEEP := Color(0.42, 0.44, 0.52)
## Honest light: a fire's orange, a lamp's; the way on's light the words' cyan (a friend's).
const EMBER := Color("#ffb070")
const LAMPLIGHT := Color("#ffc888")
const CYAN := Color("#7ff6ff")

## (main.gd _build sets it as the camp is laid, before its look is read: the look's own carts hauled aside are not drawn)
static var laid := false

var main
## (THE CAMP PAINTED ANEW, camp_anew.gd: the spout, the oven, the carts, the windows and the way on are its own, told here what to show; or null)
var anew = null
var hero
var loot
var look
var stands: Node2D
var sfx
var J := {}
var W := {}
## (each piece as it stands: "dry"/"running", "cold"/"lit", "shut"/"open" (the carts), "shut"/"open" (the shutters))
var water := "dry"
var oven := "cold"
var carts := "shut"
var shutters := "shut"
## (the films waiting their turn, and the one playing: "" none; seconds into it; for the checks: what was said, the most of the
## eye's lean, the sounds played)
var queue: Array = []
var film := ""
var film_t := 0.0
var said: Array = []
var played: Array = []
var _wait := 0.0
var _tex: Texture2D
var _stex: Texture2D
var _pics := {}
var _spout: Sprite2D
var _oven: Sprite2D
var _board: Sprite2D
var _carts: Array = []
var _cart_at: Array = []
var _cart_ph: Array = []
var _windows: Array = []
var _glows: Node2D
var _smoke: Node2D
var _ropes: Node2D
var _puffs: Array = []
var _t := 0.0
var _puff_t := 0.0
var _steam_t := 0.0
var _loaves := 0
var _heat := 0.0
## (the way on: its dais, motes and light in the look; its light's own strength)
var _dais = null
var _motes = null
var _way_glow = null
var _way_glow_a := 0.0
var _wake := 1.0
## (the film's eye, as city_gate.gd's)
var _k := 0.0
var _fr := {}
var _framing := false
var _hud_was := [true, true]
var _bars: CanvasLayer
var _bar_rects: Array = []


static func on_now(m) -> bool:
	return m != null and m.city_more_on()


## (look.gd, as the camp's look is read, with `laid`) The look's own carts hauled aside up the street (its picture of them, the
## barricade's, at (38.6, 25.4)) not drawn: the carts are this script's. Returns how many of the look's pictures were left out.
static func lay(lk) -> int:
	var before: int = (lk.data["items"] as Array).size()
	lk.data["items"] = (lk.data["items"] as Array).filter(func(it):
		return not (absf(float(it.get("x", 0)) - 212.0) <= 2.0 and absf(float(it.get("y", 0)) - 512.0) <= 2.0 and absf(float(it.get("d", 0)) - 63.95) <= 0.2))
	return before - (lk.data["items"] as Array).size()


## Whether `which` (water, oven, shutters) is yet to be seen: its floor's boss beaten (ways.gd), or a hero past it from before the
## flag (as city_gate.gd banner_due).
static func due(m, which: String) -> bool:
	var f: String = str(m.loot.get("city_" + which))
	var n: int = FLOOR[which]
	return f == "due" or (f == "" and (int(m.loot.cleared) >= n or int(m.way_depth) >= n + 1))


## He has come into the camp (main.gd go_to, the camp laid, the curtain still drawn): the flags as they now are, kept whether the
## switch is on or not; with it on, what is due waiting its turn to be seen, in the story's order, once the curtain is up.
static func arrive(m, _how: String) -> void:
	var loot = m.loot
	# (a hero who has been into floor 11 has been down the street: `cleared` 10 or more)
	if not loot.city_carts and (int(loot.cleared) >= 10 or int(m.way_depth) >= 12):
		loot.city_carts = true
	var c = m.town.city_more if m.town != null else null
	for w in ORDER:
		if not due(m, w):
			continue
		if not on_now(m) or c == null:
			loot.set("city_" + w, "on")
		else:
			c.queue.append(w)
	if c != null and not c.queue.is_empty():
		c._wait = m.CURTAIN + 0.35


func _ready() -> void:
	process_priority = 10
	J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pics.json"))
	W = JSON.parse_string(FileAccess.get_file_as_string(DIR + "shutters.json"))
	if anew != null:
		anew.city_places(J, W)
	else:
		_tex = load(DIR + "pics.png")
		_stex = load(DIR + "shutters.png")
	for p in J["pics"]:
		_pics[p["name"]] = p
	water = "running" if loot.city_water == "on" else "dry"
	oven = "lit" if loot.city_oven == "on" else "cold"
	carts = "open" if loot.city_carts else "shut"
	shutters = "open" if loot.city_shutters == "on" else "shut"
	_loaves = 4 if oven == "lit" else 0
	_heat = 1.0 if oven == "lit" else 0.0
	# THE SPOUT AND THE OVEN, standing among the figures
	_spout = _sprite(_at("spout"), SPOUT_D)
	_oven = _sprite(_at("oven"), OVEN_D)
	_board = _sprite(_at("oven"), BOARD_D)
	_block(J["spout"]["tiles"], true)
	_block(J["oven"]["tiles"], true)
	# THE CARTS, across the street's mouth or aside
	for i in (J["carts"] as Array).size():
		var c: Dictionary = J["carts"][i]
		var p: Array = c["to"] if carts == "open" else c["from"]
		_cart_at.append(Vector2(float(p[0]), float(p[1])))
		_cart_ph.append(0.0)
		_carts.append(_sprite(_cart_at[i], _cart_at[i].x + _cart_at[i].y + 0.3))
		_block(c["tilesTo"] if carts == "open" else c["tilesFrom"], true)
	# THE WINDOWS, over the look's ground
	for w in W["windows"]:
		var s: Sprite2D = null
		if anew == null:
			s = Sprite2D.new()
			s.texture = _stex
			s.region_enabled = true
			s.centered = false
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.position = Vector2(float(w["at"][0]), float(w["at"][1]))
			look.floor_layer.add_child(s)
		_windows.append({"s": s, "w": w, "f": -1, "lamp": 1.0 if shutters == "open" else 0.0})
	# (the glows over the dusk: firelight, lamplight, the knife's glint, the way on's waking; the smoke and steam; the ropes)
	_glows = Node2D.new()
	_glows.material = Glow.added()
	_glows.z_index = 51
	_glows.draw.connect(_draw_glows)
	add_child(_glows)
	_smoke = Node2D.new()
	_smoke.z_index = 52
	_smoke.draw.connect(_draw_smoke)
	add_child(_smoke)
	_ropes = Node2D.new()
	_ropes.position = Vector2(0, 64.6 * Iso.HH)
	_ropes.draw.connect(_draw_ropes)
	stands.add_child(_ropes)
	_find_way_on()
	_still()


## Where a piece is (tiles).
func _at(which: String) -> Vector2:
	return Vector2(float(J[which]["at"][0]), float(J[which]["at"][1]))


func _sprite(at: Vector2, d: float) -> Sprite2D:
	if anew != null:
		return null
	var s := Sprite2D.new()
	s.texture = _tex
	s.region_enabled = true
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_place(s, at, d)
	stands.add_child(s)
	return s


func _place(s: Sprite2D, at: Vector2, d: float) -> void:
	if s == null:
		return
	var top := Iso.to_screen(at.x, at.y)
	s.position = Vector2(top.x, d * Iso.HH)
	s.set_meta("dy", top.y - d * Iso.HH)


func _show(s: Sprite2D, name: String) -> void:
	if anew != null:
		anew.city_shows(name, _cart_at, film_t if film == "water" else -1.0)
		return
	var p: Dictionary = _pics.get(name, {})
	s.visible = not p.is_empty()
	if p.is_empty():
		return
	s.region_rect = Rect2(p["x"], p["y"], p["w"], p["h"])
	s.offset = Vector2(-float(p["ax"]), -float(p["ay"]) + float(s.get_meta("dy")))


## Tiles shut (or opened) in the walk grid.
func _block(tiles: Array, shut: bool) -> void:
	var M = main.map
	for t in tiles:
		M.walk[int(t[1]) * int(M.w) + int(t[0])] = 0 if shut else 1


## The way on's dais, its motes and its light, as the look has them (found by where they are: the onward's tile, (33.5, 23)).
func _find_way_on() -> void:
	if anew != null:
		_way_on(1.0 if carts == "open" else 0.0)
		return
	var o := Vector2((33.5 - 23.0) * 16.0, (33.5 + 23.0) * 8.0)
	var gi := 0
	for run in look.data["ground"]:
		for e in run["list"]:
			if e is Dictionary and (e["f"] as Array).size() > 1 and absf(float(e["x"]) - o.x) < 40.0 and absf(float(e["y"]) - o.y) < 30.0:
				_dais = look._g_node[gi] if gi < look._g_node.size() else null
			gi += 1
	var items: Array = look.data["items"]
	for i in items.size():
		var it: Dictionary = items[i]
		if it.has("f") and (it["f"] as Array).size() > 1 and absf(float(it["x"]) - o.x) <= 2.0 and absf(float(it["y"]) - o.y) <= 2.0:
			_motes = look._s_node[i] if i < look._s_node.size() else null
	var gl: Array = look.data.get("glows", [])
	for i in gl.size():
		if absf(float(gl[i][1]) - o.x) <= 4.0 and absf(float(gl[i][2]) - (o.y - 3.0)) <= 4.0 and i < look._glow_at.size():
			_way_glow = look._glow_at[i]
			if _way_glow != null:
				_way_glow_a = _way_glow.modulate.a
	_way_on(1.0 if carts == "open" else 0.0)


## The way on asleep (0) or lit (1), or waking between.
func _way_on(k: float) -> void:
	_wake = k
	if anew != null:
		anew.show_onward(k)
		return
	if _dais != null and is_instance_valid(_dais):
		_dais.modulate = ASLEEP.lerp(Color.WHITE, k)
	if _motes != null and is_instance_valid(_motes):
		_motes.set_meta("hid", k < 0.5)
		_motes.visible = k >= 0.5 and not _motes.get_meta("blank", false)
		_motes.modulate.a = clampf(k * 2.0 - 1.0, 0.0, 1.0)
	if _way_glow != null and is_instance_valid(_way_glow):
		_way_glow.modulate.a = _way_glow_a * k
		_way_glow.visible = k > 0.0


## Is the way on open to him (town.gd _camp_onward): the carts hauled aside.
func carts_open() -> bool:
	return carts == "open"


## Every piece as it stands now (the stills, and the loops of what runs).
func _still() -> void:
	if water == "running":
		_show(_spout, "spout run %d" % (int(_t * 8.0) % int(J["spout"]["loop"])))
	elif film != "water":
		_show(_spout, "spout 0")
	if film != "oven":
		if oven == "lit":
			_show(_oven, "oven heat 4 %d" % (int(_t * 8.0) % int(J["oven"]["flicker"])))
		else:
			_show(_oven, "oven cold")
		_show(_board, "board %d" % _loaves)
	if film != "carts":
		for i in _carts.size():
			_show(_carts[i], "cart %d %d" % [int(J["carts"][i]["load"]), 0])
	if film != "shutters":
		for w in _windows:
			_window(w, int(W["lit"]) if shutters == "open" else int(W["shut"]))


func _window(w: Dictionary, f: int) -> void:
	if int(w["f"]) == f:
		return
	w["f"] = f
	if anew != null:
		anew.show_window(_windows.find(w), 0 if f == int(W["shut"]) else 3 if f == int(W["lit"]) else 2 if f == int(W["open"]) else 1)
		return
	var r: Array = w["w"]["frames"][f]
	(w["s"] as Sprite2D).region_rect = Rect2(r[0], r[1], r[2], r[3])


func _process(dt: float) -> void:
	_t += dt
	if hero == null or main == null or not is_instance_valid(hero):
		return
	if film == "":
		if not queue.is_empty() and _free():
			if _wait > 0.0:
				_wait -= dt
			else:
				_begin(str(queue.pop_front()))
		elif carts == "shut" and _free() and hero.alive and hero.world.distance_to(Vector2(33.5, 23.0)) <= CARTS_NEAR:
			_begin("carts")
	else:
		film_t += dt
		match film:
			"water":
				_film_water()
			"oven":
				_film_oven()
			"carts":
				_film_carts()
			"shutters":
				_film_shutters()
	if film == "" or film == "water":
		if water == "running":
			_show(_spout, "spout run %d" % (int(_t * 8.0) % int(J["spout"]["loop"])))
	if film == "" and oven == "lit":
		_show(_oven, "oven heat 4 %d" % (int(_t * 8.0) % int(J["oven"]["flicker"])))
	_smoke_on(dt)
	_frame(dt)
	_glows.queue_redraw()
	_smoke.queue_redraw()
	_ropes.queue_redraw()


## Whether a film may begin: the curtain up, him free, none of the other moments playing (the gate's films, the words flying home).
func _free() -> bool:
	if main._going or not hero.alive:
		return false
	var t = main.town
	if t == null:
		return true
	var g = t.city_gate
	if g != null and is_instance_valid(g):
		if g.film != "" or g._framing:
			return false
		if g.fall_due and hero.world.distance_to(g.GATE_AT) <= g.FALL_SEEN + 0.5:
			return false
	var wh = t.words_home
	if wh != null and is_instance_valid(wh) and not wh.over:
		return false
	return true


func _begin(which: String) -> void:
	film = which
	film_t = -LEAD
	hero.scene_pace = 0.0001
	hero.auto_dir = Vector2.ZERO


func _end() -> void:
	var what := film
	_say(LINES[what])
	match what:
		"water":
			water = "running"
			loot.city_water = "on"
		"oven":
			oven = "lit"
			loot.city_oven = "on"
		"carts":
			carts = "open"
			loot.city_carts = true
		"shutters":
			shutters = "open"
			loot.city_shutters = "on"
	film = ""
	if hero != null and is_instance_valid(hero):
		hero.scene_pace = 0.0
		hero.auto_dir = Vector2.ZERO
	_still()
	if main != null:
		main.save_now()


# --- WATER IN THE CAMP ---

func _film_water() -> void:
	var S: Dictionary = J["spout"]
	var secs: float = S["secs"]
	var t := film_t
	if t < 0.0:
		return
	if t <= secs:
		_show(_spout, "spout %d" % mini(int(S["frames"]) - 1, int(t * float(S["fps"]))))
		_cue(t, 0.1, "gust", 0.25)
		_cue(t, 0.45, "gust", 0.4)
		_cue(t, 0.8, "step_water", 0.45)
		_cue(t, 1.0, "step_water", 0.4)
		_cue(t, float(S["run"]), "pitch_pour", 0.5)
	else:
		water = "running"
		if t >= secs + HOLD:
			_end()


# --- THE BREAD OVEN LIT ---

func _film_oven() -> void:
	var F: Dictionary = J["oven"]["film"]
	var t := film_t
	if t < 0.0:
		return
	_heat = clampf((t - float(F["spark"])) / (float(F["caught"]) - float(F["spark"])), 0.0, 1.0)
	var k := int(_t * 8.0) % int(J["oven"]["flicker"])
	if _heat <= 0.0:
		_show(_oven, "oven cold")
	else:
		_show(_oven, "oven heat %d %d" % [clampi(int(ceil(_heat * 4.0)), 1, 4), k])
	_cue(t, float(F["spark"]), "fire_pop", 0.5)
	_cue(t, float(F["caught"]) - 0.3, "fire", 0.45)
	var L: Array = F["loaves"]
	for i in L.size():
		if t >= float(L[i]) and _loaves < i + 1:
			_loaves = i + 1
			_show(_board, "board %d" % _loaves)
			_play("click", 0.35)
	if t >= float(F["secs"]):
		oven = "lit"
		if t >= float(F["secs"]) + HOLD:
			_end()


# --- THE CARTS HAULED OPEN ---

func _film_carts() -> void:
	var t := film_t
	if t < 0.0:
		return
	for i in CUTS.size():
		_cue(t, CUTS[i], "bleed_cut", 0.4)
	for i in _carts.size():
		_cue(t, ROLL_AT[i], "f4_cart", 0.55)
		var c: Dictionary = J["carts"][i]
		var a := Vector2(float(c["from"][0]), float(c["from"][1]))
		var b := Vector2(float(c["to"][0]), float(c["to"][1]))
		var u := clampf((t - float(ROLL_AT[i])) / float(ROLL[i]), 0.0, 1.0)
		# (pushed off, rolling, slowing to a stop against the house front)
		var e := u * u * (3.0 - 2.0 * u)
		var p := a.lerp(b, e)
		var gone: float = p.distance_to(a)
		_cart_at[i] = p
		_place(_carts[i], p, p.x + p.y + 0.3)
		var ph := fposmod(gone / float(J["wheel"]["sixth"]), 1.0)
		_show(_carts[i], "cart %d %d" % [int(c["load"]), int(ph * float(J["wheel"]["phases"])) % int(J["wheel"]["phases"])])
		if u >= 1.0 and not played.has("rest %d" % i):
			played.append("rest %d" % i)
			_play("slam", 0.3)
			hero.kick(2.0)
			if i == _carts.size() - 1:
				for j in _carts.size():
					_block(J["carts"][j]["tilesFrom"], false)
					_block(J["carts"][j]["tilesTo"], true)
	if t >= WAKE_AT:
		_cue(t, WAKE_AT, "cull_kindle", 0.5)
		_way_on(clampf((t - WAKE_AT) / 0.6, 0.0, 1.0))
	if t >= CARTS_SECS:
		carts = "open"
		_way_on(1.0)
		if t >= CARTS_SECS + HOLD * 0.5:
			_end()


# --- THE SHUTTERS THROWN OPEN ---

func _film_shutters() -> void:
	var t := film_t
	if t < 0.0:
		return
	var swing: Array = W["swing"]
	for i in _windows.size():
		var w: Dictionary = _windows[i]
		var s := SHUT_FROM + SHUT_EVERY * float(i)
		var u := t - s
		if u < 0.0:
			_window(w, int(W["shut"]))
		elif u < SWING:
			_window(w, int(swing[mini(swing.size() - 1, int(u / SWING * float(swing.size())))]))
			_cue(t, s + SWING * 0.8, "door", 0.18)
		elif u < SWING + LAMP:
			_window(w, int(W["open"]))
		else:
			_window(w, int(W["lit"]))
			w["lamp"] = clampf((u - SWING - LAMP) / 0.45, 0.0, 1.0)
			_cue(t, s + SWING + LAMP, "click", 0.12)
	var last := SHUT_FROM + SHUT_EVERY * float(_windows.size() - 1) + SWING + LAMP + 0.45
	if t >= last:
		shutters = "open"
		if t >= last + HOLD:
			_end()


## A sound at its moment of the film (`at` seconds), once.
func _cue(t: float, at: float, what: String, vol: float) -> void:
	var key := "%s %s %.2f" % [film, what, at]
	if t >= at and not played.has(key):
		played.append(key)
		_play(what, vol)


func _play(what: String, vol: float) -> void:
	if sfx != null:
		sfx.play(what, linear_to_db(vol))


func _say(line: String) -> void:
	said.append(line)
	if main != null and main.loot != null:
		main.loot.say(line, LINE_COLOR)


# --- THE SMOKE, THE STEAM, THE GLOWS, THE ROPES ---

func _smoke_on(dt: float) -> void:
	var base := Iso.to_screen(_at("oven").x, _at("oven").y)
	if oven == "lit" or (film == "oven" and film_t >= float(J["oven"]["film"]["smoke"])):
		_puff_t -= dt
		if _puff_t <= 0.0:
			_puff_t = 0.32
			var f: Array = J["oven"]["flue"]
			_puffs.append({"at": base + Vector2(float(f[0]), float(f[1])), "t": 0.0, "life": 3.0, "r": 5.0, "grow": 15.0, "rise": 64.0, "drift": 14.0 + randf() * 8.0, "a": 0.7, "c": Color(0.30, 0.28, 0.30)})
	if _loaves > 0:
		_steam_t -= dt
		if _steam_t <= 0.0:
			_steam_t = 0.55
			var L: Array = J["oven"]["loaves"]
			var l: Array = L[randi() % mini(_loaves, L.size())]
			_puffs.append({"at": base + Vector2(float(l[0]), float(l[1])), "t": 0.0, "life": 1.4, "r": 1.5, "grow": 3.0, "rise": 16.0, "drift": 3.0, "a": 0.4, "c": Color(0.86, 0.84, 0.82)})
	for p in _puffs:
		p["t"] = float(p["t"]) + dt
	_puffs = _puffs.filter(func(p): return float(p["t"]) < float(p["life"]))


func _draw_smoke() -> void:
	for p in _puffs:
		var u: float = float(p["t"]) / float(p["life"])
		if anew != null:
			anew.puff(_smoke, p, u)
			continue
		var c: Vector2 = p["at"] + Vector2(float(p["drift"]) * u, -float(p["rise"]) * u)
		var r: float = float(p["r"]) + float(p["grow"]) * u
		var col: Color = p["c"]
		col.a = float(p["a"]) * minf(1.0, u * 5.0) * (1.0 - u)
		# (a soft puff: three rings laid one in another, thickest at its heart)
		col.a *= 0.65
		for k in [1.0, 0.72, 0.45]:
			_smoke.draw_circle(c, r * float(k), col)


func _draw_glows() -> void:
	# THE OVEN'S FIRE, thrown out of its mouth
	if _heat > 0.0:
		var base := Iso.to_screen(_at("oven").x, _at("oven").y)
		var m: Array = J["oven"]["mouth"]
		var mc := base + Vector2(float(m[0]), float(m[1]))
		_glow(mc, 30.0 + 4.0 * sin(_t * 9.0), EMBER, (0.3 + 0.05 * sin(_t * 13.0)) * _heat)
	# THE LAMPS BEHIND THE WINDOWS
	for w in _windows:
		var a: float = w["lamp"]
		if a > 0.0:
			var g: Array = w["w"]["glass"]
			_glow(Vector2(float(g[0]), float(g[1])), 22.0, LAMPLIGHT, 0.22 * a)
	# THE KNIFE'S GLINT at each rope as it is cut
	if film == "carts":
		var pts := _rope_cuts()
		for i in mini(CUTS.size(), pts.size()):
			var u := (film_t - float(CUTS[i])) / 0.18
			if u >= 0.0 and u < 1.0:
				var c: Vector2 = pts[i]
				var s := 1.0 - u
				_glow(c, 10.0 + 10.0 * u, Color.WHITE, 0.7 * s)
				_glows.draw_line(c + Vector2(-6, 0) * s, c + Vector2(6, 0) * s, Color(1, 1, 1, 0.9 * s), 1.0)
				_glows.draw_line(c + Vector2(0, -6) * s, c + Vector2(0, 6) * s, Color(1, 1, 1, 0.9 * s), 1.0)
	# THE WAY ON WAKING: its light flaring as it comes back
	if film == "carts" and film_t >= WAKE_AT and film_t < WAKE_AT + 1.0:
		var u2 := (film_t - WAKE_AT) / 1.0
		_glow(Iso.to_screen(33.5, 23.0), 40.0 + 60.0 * u2, CYAN, 0.55 * (1.0 - u2))


func _glow(c: Vector2, r: float, col: Color, a: float) -> void:
	var cc := col
	cc.a = clampf(a, 0.0, 1.0)
	_glows.draw_texture_rect(Glow.tex(), Rect2(c.x - r, c.y - r * 0.8, r * 2.0, r * 1.6), false, cc)


## THE ROPES: where each is made fast (Godot units): the stake by the north house's corner to the first cart, the first to the
## second, the second to the stake by the south house's corner; each [from, to].
func _rope_ends() -> Array:
	var tie: Array = J["tie"]
	var T := func(i: int, k: int) -> Vector2:
		var p: Vector2 = Iso.to_screen(_cart_at[i].x, _cart_at[i].y)
		return p + Vector2(float(tie[k][0]), float(tie[k][1]))
	var n := Iso.to_screen(36.3, 25.0) + Vector2(0, -9)
	var s := Iso.to_screen(36.3, 28.0) + Vector2(0, -9)
	return [[n, T.call(0, 0)], [T.call(0, 1), T.call(1, 0)], [T.call(0, 3), T.call(1, 2)], [T.call(1, 1), s]]


func _rope_cuts() -> Array:
	var out: Array = []
	for r in _rope_ends():
		out.append(((r[0] as Vector2) + (r[1] as Vector2)) * 0.5)
	return out


func _draw_ropes() -> void:
	if carts == "open" and film != "carts":
		return
	var off := Vector2(0, -_ropes.position.y)
	var rope := Color("#9a8766")
	var stake := Color("#3a2c24")
	# (the stakes at the house corners)
	for c in [Iso.to_screen(36.3, 25.0), Iso.to_screen(36.3, 28.0)]:
		_ropes.draw_line(c + off, c + off + Vector2(0, -11), stake, 2.0)
	var ends := _rope_ends()
	for i in ends.size():
		var a: Vector2 = ends[i][0]
		var b: Vector2 = ends[i][1]
		var mid := (a + b) * 0.5
		var cut_at: float = CUTS[i] if i < CUTS.size() else 0.0
		var u := (film_t - cut_at) if film == "carts" else -1.0
		if u < 0.0:
			# (taut, a little sag)
			var sag := mid + Vector2(0, 3.0)
			_ropes.draw_polyline(PackedVector2Array([a + off, sag + off, b + off]), rope, 2.0)
		else:
			# (cut: each half falls slack, and is gone as the carts go)
			var fall := minf(1.0, u / 0.35)
			var fade := clampf(1.0 - (u - 0.6) / 0.6, 0.0, 1.0)
			if fade <= 0.0:
				continue
			var c2 := rope
			c2.a = fade
			for half in [[a, mid], [b, mid]]:
				var from: Vector2 = half[0]
				var to: Vector2 = half[1]
				var down := to + Vector2((from.x - to.x) * 0.3 * fall, 18.0 * fall)
				_ropes.draw_polyline(PackedVector2Array([from + off, (from + down) * 0.5 + Vector2(0, 4.0 * fall) + off, down + off]), c2, 2.0)


# --- THE EYE ON IT (as city_gate.gd's) ---

func _frame(dt: float) -> void:
	var on := film
	if on != "":
		_fr = FRAME[on] if anew == null else anew.FRAME.get(on, FRAME[on])
	var want := 1.0 if on != "" else 0.0
	_k = lerpf(_k, want, 1.0 - exp(-dt * FRAME_EASE))
	if want == 0.0 and _k < 0.01:
		_k = 0.0
	# (the street's mouth seen through the houses before it while the carts are hauled open)
	if film == "carts" and look != null and is_instance_valid(look):
		var mouth := Iso.to_screen(38.5, 26.9)
		look.spot_window = {"mid": mouth - Vector2(0, 30), "r": SPOT_R, "d": 63.0, "on": true}
	if _k <= 0.0:
		_unframe()
		return
	var cam: Camera2D = hero._cam
	if cam == null:
		return
	if not _framing:
		_framing = true
		_hud_was = [main._hud.visible if main._hud != null else true, main._mini.visible if main._mini != null else true]
	var V: Vector2 = get_viewport().get_visible_rect().size
	var z := lerpf(1.0, float(_fr["zoom"]), _k)
	cam.zoom = Vector2(z, z)
	var at: Vector2 = _fr["at"]
	var foot := Iso.to_screen(at.x, at.y) - Vector2(0, float(_fr["up"]))
	var mid: Vector2 = foot - (V * (_fr["on"] as Vector2) - V / 2.0) / z
	hero.lean = (mid - hero.position - Vector2(0, -24)) * _k
	var showing := want == 0.0
	if main._hud != null:
		main._hud.visible = showing and bool(_hud_was[0])
	if main._mini != null:
		main._mini.visible = showing and bool(_hud_was[1])
	_bars_at(roundf(V.y * BARS * _k), V)


func _bars_at(h: float, V: Vector2) -> void:
	if _bars == null:
		_bars = CanvasLayer.new()
		_bars.layer = 20
		add_child(_bars)
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_bars.add_child(r)
			_bar_rects.append(r)
	for i in 2:
		var r: ColorRect = _bar_rects[i]
		r.visible = h > 0.0
		r.position = Vector2(0, 0 if i == 0 else V.y - h)
		r.size = Vector2(V.x, h)


func _unframe() -> void:
	if not _framing:
		return
	_framing = false
	if hero != null and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		if hero._cam != null:
			hero._cam.zoom = Vector2.ONE
	if main != null:
		if main._hud != null:
			main._hud.visible = bool(_hud_was[0])
		if main._mini != null:
			main._mini.visible = bool(_hud_was[1])
	if _bars != null:
		_bars_at(0.0, Vector2.ZERO)


func _exit_tree() -> void:
	_unframe()
