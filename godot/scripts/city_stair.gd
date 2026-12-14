## THE CITY TOWN'S HILL STAIR UNCHAINED (moment 8 of docs/gameplay/city_town_moments.md; main.gd CITY_MOMENTS_STAIR, off). His
## words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison town, have moments that interact with the
## town to move the story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.
## We don't have it for the city town.”; 4 Dec 2026: “There's no way to get to the high city from town after you've defeated level
## 15”; his pick of the note's four, 4 Dec 2026: “Our 4 picks (Recommended)”.
##
## WHERE: in the back row of the camp's houses (the row y = 13, its front on the line y = 14), its middle at x 28.4, between the
## mystic's caravan and the armourer's forge, where the yard already leaves a lane two tiles wide (x 28 and 29) up to the houses; its
## opening x 27.6 to 29.2, clear of the forge's flue (which stands before x 29 and on).
## (The note's spot, between the tents and the caravan, has one tile between the sacks and the caravan and lies behind the caravan's
## roof from where the eye is.)
##
## WHAT HE SEES (src/art/hill_stair.ts, made for here by tools/godot_hill_stair.ts: assets/hill_stair/pics.png, .json): from his
## first time in the camp an archway through the house front with a flight of steps climbing away up the hill, the Silent Order's
## black chains crossed over it and its seal glowing pink where they cross; once a visit, as he comes near it, LINE. THE SEAL BROKEN
## (`break_seal`, by the words flying home, words_home.gd: FILM's two seconds): its pink flares and goes pale, it cracks and bursts,
## the chains drop and lie heaped at the jambs' feet from then on. Then its two tiles are open ground, and walking up its first
## step takes him up the hill to floor 16, where that floor begins (as a floor's way on does). The waypoint still goes there too.
##
## THE RULE: `loot.hill_stair`, saved with the run (`hillStair`, save.gd), set as the seal breaks. The pictures are laid over the
## camp's recorded look (`lay`, from look.gd as it is read: the wall lantern that hung on that stretch of front not drawn: the arch
## has its own), as town_stairs.gd lays the prison town's rubble; the tiles opened in the walk grid only once it is unchained.
## Checked: check_city_stair.gd (`--only=citystair`).
extends Node2D

signal broken

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/hill_stair/"
const LINE := "The hill stair is chained. The Order's seal holds it."
const LINE_COLOR := Color("#f0e8ff")
## How near (tiles, from the archway's middle on the front) he comes before the line is said.
const TOLD_NEAR := 3.2
## Where on the stair he goes up: past this line of the front (y), within the opening (x).
const UP_Y := 14.3
const UP_X := Vector2(27.5, 29.7)
## Where each picture sorts among the figures (tiles of depth, x + y): the archway with the front at its left end (so that he and
## all of the yard before it are drawn over it), the chains and their heap a little before it.
const ARCH_D := 41.9
const CHAINS_D := 42.2
## The Order's pink; the words' cyan (a friend's colour) as the seal fails; the lantern's honest orange.
const PINK := Color("#ff4f8a")
const PALE := Color("#ffe8f2")
const CYAN := Color("#7ff6ff")
const EMBER := Color("#ffb070")

## (main.gd _build sets it as the camp is laid, before its look is read: the camp has its hill stair)
static var laid := false

var main
var hero
var loot
var stands: Node2D
## "chained", "breaking" (its film), "open"
var state := "chained"
var told := false
## (TOWN IS NO WAY ROUND THE WAYS ON, quest_guard.gd WAYHOME_OPEN: gone home from one of floors 11 to 15 with a quest piece of it not
## his (main.gd way_back), the stair up to 16 refuses as that floor's way on would, once an approach, its line said)
const HELD_LINE := "A quest piece still lies on dungeon %d. The waypoint will take you there."
var held_told := false
var at := Vector2(28.4, 14)
## (the film: seconds into it; its frame shown)
var film_t := 0.0
var frame := 0

var _J: Dictionary = {}
var _tex: Texture2D
var _pics := {}
var _arch: Sprite2D
var _chains: Sprite2D
var _glows: Node2D
var _t := 0.0
var _going := false


## (look.gd, as the camp's look is read, with `laid`) The wall lantern that hung on the archway's stretch of front not drawn: the
## archway has its own, hung from its keystone. Returns how many of the look's pictures were left out.
static func lay(look) -> int:
	var lay_file := "res://assets/%s/layout.json" % look.place
	if not FileAccess.file_exists(lay_file):
		return 0
	var L = JSON.parse_string(FileAccess.get_file_as_string(lay_file))
	var out: Array = []
	for p in (L.get("props", []) if L is Dictionary else []):
		if str(p.get("name", "")) == "wall lantern" and absf(float(p["y"]) - 14.0) < 0.01 and float(p["x"]) > 27.9 and float(p["x"]) < 30.1:
			out.append([(float(p["x"]) - float(p["y"])) * 16.0, (float(p["x"]) + float(p["y"])) * 8.0, float(p["x"]) + float(p["y"])])
	var before: int = (look.data["items"] as Array).size()
	look.data["items"] = (look.data["items"] as Array).filter(func(it):
		for o in out:
			if absf(float(it.get("x", 0)) - o[0]) <= 2.0 and absf(float(it.get("y", 0)) - o[1]) <= 2.0 and absf(float(it.get("d", 0)) - o[2]) <= 0.2:
				return false
		return true)
	return before - (look.data["items"] as Array).size()


func _ready() -> void:
	_J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "pics.json"))
	_tex = load(DIR + "pics.png")
	for p in _J["pics"]:
		_pics[p["name"]] = p
	at = Vector2(float(_J["at"][0]), float(_J["at"][1]))
	_arch = _sprite(ARCH_D)
	_chains = _sprite(CHAINS_D)
	_show(_arch, "arch")
	# (the glows over the place's dark: the seal's pink, the lantern's orange, the words' light as the seal fails)
	_glows = Node2D.new()
	_glows.material = Glow.added()
	_glows.z_index = 51
	_glows.draw.connect(_draw_glows)
	add_child(_glows)
	if loot.hill_stair:
		_open()
	else:
		state = "chained"
		_show(_chains, "chains 0")


func _sprite(d: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _tex
	s.region_enabled = true
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var top := Iso.to_screen(at.x, at.y)
	s.position = Vector2(top.x, d * Iso.HH)
	s.set_meta("dy", top.y - d * Iso.HH)
	stands.add_child(s)
	return s


func _show(s: Sprite2D, name: String) -> void:
	var p: Dictionary = _pics.get(name, {})
	s.visible = not p.is_empty()
	if p.is_empty():
		return
	s.region_rect = Rect2(p["x"], p["y"], p["w"], p["h"])
	s.offset = Vector2(-float(p["ax"]), -float(p["ay"]) + float(s.get_meta("dy")))


func frames() -> int:
	return int(_J["film"]["frames"])


## Unchained, as it stands from then on: the chains heaped at the jambs' feet, its two tiles open ground.
func _open() -> void:
	state = "open"
	_show(_chains, "chains %d" % (frames() - 1))
	var M = main.map
	for t in _J.get("tiles", [[28, 13], [29, 13]]):
		M.walk[int(t[1]) * int(M.w) + int(t[0])] = 1


## THE SEAL BROKEN: its film begun (two seconds); at its end the stair open, `loot.hill_stair` set and `broken` told.
func break_seal() -> void:
	if state != "chained":
		return
	state = "breaking"
	film_t = 0.0
	frame = 0
	main.sfx.play("seal_burn", linear_to_db(0.6))


## Seconds the film lasts.
func film_secs() -> float:
	return float(_J["film"]["secs"])


func _process(dt: float) -> void:
	_t += dt
	if hero == null or main == null:
		return
	if state == "breaking":
		var was := film_t / film_secs()
		film_t += dt
		var k := film_t / film_secs()
		var F: Dictionary = _J["film"]
		# (its sounds as their moments come: the burst, the chains let go, the chains landing)
		if was < float(F["burst"]) and k >= float(F["burst"]):
			main.sfx.play("shatter", linear_to_db(0.55))
			hero.kick(4.0)
		if was < float(F["drop"]) and k >= float(F["drop"]):
			main.sfx.play("f3_chains", linear_to_db(0.7))
		if was < 0.8 and k >= 0.8:
			main.sfx.play("slam", linear_to_db(0.35))
		frame = mini(frames() - 1, int(k * frames()))
		_show(_chains, "chains %d" % frame)
		if film_t >= film_secs():
			loot.hill_stair = true
			_open()
			broken.emit()
	elif state == "chained":
		# (once a visit, as he comes near it: the line)
		if not told and hero.alive and hero.world.distance_to(at + Vector2(0, 0.4)) < TOLD_NEAR:
			told = true
			loot.say(LINE, LINE_COLOR)
	elif state == "open" and hero.alive and not _going and not main._going and hero.scene_pace <= 0.0:
		if hero.world.y > UP_Y + 1.0:
			held_told = false
		# UP THE STAIR: on its first step he goes up the hill, to where floor 16 begins
		if hero.world.y < UP_Y and hero.world.x > UP_X.x and hero.world.x < UP_X.y:
			var back := int(main.way_back)
			if preload("res://scripts/quest_guard.gd").WAYHOME_OPEN and back >= 11 and back < 16:
				if not held_told:
					held_told = true
					loot.say(HELD_LINE % back, preload("res://scripts/quest_guard.gd").MSG)
			else:
				_going = true
				if main.has_floor(16):
					main.sfx.play("step_stone", linear_to_db(0.6))
					main.go_to("floor16", "down")
				else:
					loot.say("The stair climbs to the High City. (Floor 16 is not in the Godot version yet.)", Color(0.55, 0.6, 0.8))
	_glows.queue_redraw()


func _draw_glows() -> void:
	var base := Iso.to_screen(at.x, at.y)
	var seal: Vector2 = base + Vector2(float(_J["seal"][0]), float(_J["seal"][1]))
	var lamp: Vector2 = base + Vector2(float(_J["lantern"][0]), float(_J["lantern"][1]))
	_glow(lamp, 26.0, EMBER, 0.16 + 0.03 * sin(_t * 7.0))
	if state == "chained":
		_glow(seal, 34.0, PINK, 0.34 + 0.08 * sin(_t * 2.2))
	elif state == "breaking":
		var F: Dictionary = _J["film"]
		var k := film_t / film_secs()
		if k < float(F["pale"]):
			# (struck: the pink flaring, the words' light on it)
			var u := k / float(F["pale"])
			_glow(seal, 34.0 + 30.0 * u, PINK, 0.4 + 0.4 * u)
			_glow(seal, 50.0, CYAN, 0.5 * (1.0 - u))
		elif k < float(F["burst"]):
			var u := (k - float(F["pale"])) / (float(F["burst"]) - float(F["pale"]))
			_glow(seal, 64.0 - 20.0 * u, PALE, 0.7 - 0.3 * u)
		elif k < float(F["burst"]) + 0.25:
			# (the burst: a flash of the words' light, gone in half a second)
			var u := (k - float(F["burst"])) / 0.25
			_glow(seal, 40.0 + 120.0 * u, CYAN, 0.85 * (1.0 - u))
			_glow(seal, 30.0 + 40.0 * u, Color.WHITE, 0.6 * (1.0 - u) * (1.0 - u))


func _glow(c: Vector2, r: float, col: Color, a: float) -> void:
	var cc := col
	cc.a = clampf(a, 0.0, 1.0)
	_glows.draw_texture_rect(Glow.tex(), Rect2(c.x - r, c.y - r * 0.8, r * 2.0, r * 1.6), false, cc)


## Where the seal is on the screen (Godot units), for the words striking it.
func seal_at() -> Vector2:
	return Iso.to_screen(at.x, at.y) + Vector2(float(_J["seal"][0]), float(_J["seal"][1]))
