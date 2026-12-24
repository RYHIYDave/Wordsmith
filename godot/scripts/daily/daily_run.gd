## THE DAILY FLOOR, THE TRY (daily.gd): the game begun again with the day's ready-made hero on the day's floor, never saved in the save.
## main.gd holds it as `daily` (null in any other game) and asks it where a run of his own would go to the save:
##   begin       (main.gd _ready) the hero as a run to be put back: fresh, or from the middle, as he left it
##   save        (main.gd save_now) into the day's own file: the run, the floor as it stands (floor_keep.gd), the clock
##   fell        (main.gd _fallen) fallen and not risen: the try is over
##   home        (main.gd go_home) taken by the waypoint at the end
##   leave       (main.gd end_run) back to his own town, the try kept as it stands
## THE CLOCK counts what the game steps, not the wall's time: it starts with his first step or blow and stops as the waypoint takes him.
## It stands still while the game is held (paused, the gear screen, the question after a fall, an ad) and while a scene holds him.
## While the game is held the floor is covered (`_cover`): there is nothing to be read off it for free.
## NOTHING DROPS: loot.gd asks `daily` (gold, gear, words, levels: none). Life orbs do, being the fight's; a chest gives one.
extends Node

const Daily := preload("res://scripts/daily/daily.gd")
const Save := preload("res://scripts/save.gd")
const FloorKeep := preload("res://scripts/floor_keep.gd")
const OneLife := preload("res://scripts/one_life.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const BossCine := preload("res://scripts/boss_cine.gd")
const UnfCine := preload("res://scripts/act1/unfinished_cine.gd")
const PF := preload("res://scripts/pixel_font.gd")

var main
var n := 0
var e := {}
var run := {}
var clock := 0.0
var begun := false
## (over: his time kept, the end's panel up or coming)
var done := false
var panel = null
var _from := Vector2.INF
var _uses := 0
var _t := 0.0
var _asks := {}
var _fell_kept := false
var _cover: ColorRect
var _face: Control

## (the last laying each floor had for his own hero: a day's floor is not one of his visits)
static var _last_was := {}


## The day `n` begun, or gone on with: the game begins again with it (from the panel, daily_panel.gd).
static func go(main, day: int) -> void:
	# (his own hero as he stands in his town; on the start screen, or on a floor picked up, there is nothing new to keep)
	if main._title == null and main.saving:
		main.save_now()
	var e0 := Daily.entry(day)
	main.new_hero = {"cls": e0["cls"], "daily": day, "trial": int(e0["floor"])}
	main.get_tree().paused = false
	main._begin_again()


## (main.gd _ready, before the hero is put back)
static func begin(m, day: int) -> Node:
	var r = load("res://scripts/daily/daily_run.gd").new()
	r.main = m
	r.n = day
	r.e = Daily.entry(day)
	var h := Daily.held()
	if not h.is_empty() and int(h["n"]) == day:
		r.run = JSON.parse_string(JSON.stringify(h))
		r.clock = float(h.get("clock", 0.0))
		r.begun = h.get("begun", false) == true
		r._asks = r.run["fallen"] if r.run.get("fallen") is Dictionary else {}
	else:
		r.run = Daily.run_of(day)
	# (the same for everyone, whatever heroes he owns)
	ClassWords.forced = {}
	ClassWords.bought = {}
	_last_was = NewFloor.last.duplicate()
	return r


## (main.gd _build) The game's running dice set by the day's number before each part of the floor is laid, so that nothing drawn
## before it, which may differ from phone to phone, moves what is dealt.
func dice(part: String) -> void:
	seed(hash("%s, day %d" % [part, n]))


## (main.gd _build) None of them carries a word to be won: nothing drops, and none is marked as if it would.
func bare(mdata: Dictionary) -> void:
	for d in mdata.get("monsters", []):
		d["carries"] = []


## (bells.gd) What is dealt while he plays: a number of the day's own.
func die(what: String, i: int) -> float:
	return Daily.die(n, what, i)


## (main.gd _ready, the floor laid and he put on it)
func ready_up() -> void:
	NewFloor.last = _last_was
	main.risen_on = str(run.get("risenOn", ""))
	main.fallen_run = {}
	name = "Daily"
	# (floor 3 without its story: no furnace burns, so no fire bars its boss's gateway: the floor's file has those tiles shut, and only
	# furnace.gd opened them)
	var F = main.map.furnace
	if F is Dictionary and main.furnace == null and int(F.get("gate", -1)) >= 0:
		for i in main.map.doors[int(F["gate"])]["tiles"]:
			main.map.walk[int(i)] = 1
			main.map.shut[int(i)] = 0
		if main.look != null:
			main.look.show_variant("furnace", 1.0)
	main.add_child(self)
	var hud = main._hud
	_cover = ColorRect.new()
	_cover.set_anchors_preset(Control.PRESET_FULL_RECT)
	_cover.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_cover.color = Color("#07060f")
	_cover.visible = false
	hud.get_parent().add_child(_cover)
	hud.get_parent().move_child(_cover, hud.get_index())
	_face = Control.new()
	_face.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_face.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_face.process_mode = Node.PROCESS_MODE_ALWAYS
	_face.draw.connect(_draw_clock)
	hud.add_child(_face)
	var w := Watch.new()
	w.of = self
	add_child(w)
	_from = main.hero.world
	_uses = _used()
	save()


## (what goes on while the game is held: the floor covered, the clock drawn)
class Watch extends Node:
	var of
	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
	func _process(_dt: float) -> void:
		of._held_look()


func _held_look() -> void:
	# (the question after a fall and the end are asked over the floor he lies on: there the fight is over)
	var asked: bool = main._revive != null and main._revive.up()
	_cover.visible = get_tree().paused and not done and not asked
	_face.queue_redraw()


func _used() -> int:
	var h = main.hero
	return int(h.uses[0]) + int(h.uses[1]) + int(h.uses[2])


## A scene holds him: a boss's entrance, the Unfinished's opening, a walk walked for him.
func in_scene() -> bool:
	if main.hero.scene_pace > 0.0:
		return true
	var c = BossCine._on
	if c != null and is_instance_valid(c) and not c.waiting and not c._out:
		return true
	var u = UnfCine._on
	return u != null and is_instance_valid(u) and not u._out


func risen() -> bool:
	return main.risen_on != ""


## His time as it counts: the clock, and what rising again adds.
func time() -> float:
	return clock + (Daily.RISE_ADDS if risen() else 0.0)


func _process(dt: float) -> void:
	if done:
		return
	var h = main.hero
	if not _asks.is_empty():
		# (closed on the question: asked again where he fell)
		if not main._going and main._revive != null:
			var f := _asks
			_asks = {}
			_fell_kept = true
			main._revive.take_up(f)
		return
	if main.home_way != null and is_instance_valid(main.home_way) and main.home_way.state in ["taking", "gone"]:
		_over(true)
		return
	if begun and h.alive and not in_scene():
		clock += dt
	if not begun and (h.world.distance_to(_from) > 0.02 or _used() > _uses):
		begun = true
	if h.alive:
		_fell_kept = false
	elif not _fell_kept and main._revive != null and main._revive.state == "falling":
		# (from the moment he falls: closed before the question is up, it is the question that he opens on)
		save_fallen()
	_t += dt
	if _t > 5.0:
		_t = 0.0
		save()


## Into the day's own file, as it stands.
func save() -> bool:
	if done or not main.hero.alive or main._going or not _asks.is_empty():
		return false
	return _keep({})


## (main.gd revive_hold_save) The question up: the fall kept with it.
func save_fallen() -> void:
	if done or main._revive == null:
		return
	_fell_kept = true
	_keep(main._revive.fall_now())


func _keep(fallen: Dictionary) -> bool:
	var r := Save.run_of(main)
	var k: Dictionary = FloorKeep.of(main)
	if k.is_empty():
		return false
	r["keep"] = k
	r["n"] = n
	r["clock"] = snappedf(clock, 0.001)
	r["begun"] = begun
	if not fallen.is_empty():
		r["fallen"] = fallen
	Daily.book()["run"] = r
	return Daily.write()


## Late: begun yesterday and ended more than the hour after.
func late() -> bool:
	return Daily.now() >= Daily.begins(n + 1) + Daily.GRACE


func _over(won: bool) -> void:
	if done:
		return
	done = true
	var r := {"home": won and not late(), "ms": roundi(time() * 1000.0), "clean": not risen()}
	if won and late():
		r["late"] = true
	if not won:
		r["at"] = fell_at()
	r["cls"] = e["cls"]
	Daily.over(n, r)


## "Fell at the Unfinished": the boss whose fight he was in; else what killed him; else the floor.
func fell_at() -> String:
	for m in main._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and not m.waits and m.state != "sleep" and m.world.distance_to(main.hero.world) < 24.0:
			# (by his own name, without the words he was dealt)
			return "at the " + str(m.def.get("name", m.title)).trim_prefix("The ")
	var by := str(main.hero.struck_by)
	return "to " + by if by != "" else "on " + str(e["name"])


## (main.gd _fallen) He fell, and does not rise.
func fell(dt: float) -> void:
	if main._fell_for < 0.0:
		main._fell_for = 0.0
		_over(false)
		return
	main._fell_for += dt
	if panel == null and main._fell_for >= (0.6 if main._revive != null and main._revive.state == "declined" else main.FALL_SEEN):
		_end_up()


## (main.gd go_home) The light has him.
func home() -> void:
	_over(true)
	main.hero.visible = false
	_end_up()


func _end_up() -> void:
	panel = load("res://scripts/daily/daily_panel.gd").open(main, n, true)


## (main.gd end_run) LEAVE in the pause panel: his own town, the try kept.
func leave() -> void:
	save()
	back(main)


## The game begun again with his own hero: in his town; or, with a floor of his own left halfway or no hero, on the start screen.
static func back(m) -> void:
	ClassWords.forced = null
	m.new_hero = {}
	m.trial_file = {}
	var f: Dictionary = Save.read()
	if f.get("run") is Dictionary and not f["run"].has("keep"):
		m.carry_on = str(f["run"].get("cls", ""))
	m.get_tree().paused = false
	m._begin_again()


# --- the clock on the screen: small and quiet, each digit in a cell of its own width, so that none moves another ---

func _draw_clock() -> void:
	if done or main == null:
		return
	_face.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	draw_digits(_face, Daily.told(time()), clock_at(), Color("#f0e8ff") if begun else Color("#9c96dc"), 1, "normal", true)


func clock_at() -> Vector2:
	# (under the small map, beside the pause button: clear of a boss's life and of every notice at the top)
	return Vector2(floorf(_face.size.x / 2.0) - 24.0, 56.0)


## `s` drawn with its middle (`right`: its end) at `at`, each digit in a cell as wide as the widest.
static func draw_digits(ci: CanvasItem, s: String, at: Vector2, c: Color, k: int, font := "normal", right := false) -> void:
	var cell := 0.0
	for i in 10:
		cell = maxf(cell, PF.width(str(i), font, k))
	cell += k
	var gap := PF.width(":", font, k) + k
	var w := 0.0
	for ch in s:
		w += gap if ch == ":" else cell
	var x := roundf(at.x - (w if right else w / 2.0))
	for ch in s:
		var cw := gap if ch == ":" else cell
		PF.draw(ci, ch, x + floorf((cw - PF.width(ch, font, k)) / 2.0), at.y, c, {"font": font, "scale": k, "shadow": Color("#07050a")})
		x += cw
