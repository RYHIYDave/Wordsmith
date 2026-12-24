## FLOOR 5'S TWO KEYBEARERS AT THE TEMPLE DOOR, FOUGHT TOGETHER (main.gd KEY_HOLDERS_AT_GATE, off until his yes; its words
## KEY_HOLDERS_LINES, off until his yes). His words, 30 Nov 2026: “I want to fight both of the key holders outside of the cultist
## chained gate in floor 5.” The rules and numbers are Design's, docs/gameplay/key_holders_together.md (part d); the lines the Story
## lane's, docs/story/key_holders_at_the_gate.md. Made by main.gd's floor set-up on floor 5 in story mode only, after the floor's
## monsters are in.
##   WHERE THEY STAND: the Knife at (122.5, 116.5), the Flame at (125.5, 114.5), before the door (its middle (129.5, 115.5)), both
##     facing west, the way he comes, asleep and waiting. Room 10's packs (today the five shades, pack 20) are taken off the floor;
##     room 16 (the Knife's old room, its five daggers and two chests) and room 9's three packs are left as they are.
##   THE MEETING: when he comes within 9 tiles of either (Monster.AGGRO) with that one seeing him, or a blow of his lands on either
##     (its "Not yet"), both are woken in the same step and wait, unharmed, 3.2 s (doors.gd INTRO, a boss's own wait): the Knife's
##     line over him at once, the Flame's 1.0 s after, each up 1.9 s (doors.gd SAY_FOR), "The Keybearers" across the screen for the
##     3.2 s. Then they fight, as keybearers.gd has them; they follow him if he backs off, as every awake monster does.
##   THE ONE LEFT: as the first falls, the other says "One chain still holds." and his waits between moves and his moves' cooldowns
##     run 1.35 times as fast from then on (keybearers.gd Bearer.hurry; fleshmancer.gd HURRY.by, the floor's own number). The last,
##     as he falls: "He will raise me." over him where he fell. Their keys fall as ever (keybearers.gd died).
##   HE FALLS: those still standing are set back on their spots, facing west, asleep, with the life they had. Both standing: they
##     wait again, and the meeting is had again as he comes near (lines, name and wait). One standing: he waits for nothing, says
##     nothing, and wakes by the game's own rule, his hurry kept.
##   THE WORDS (`lines`, main.gd KEY_HOLDERS_LINES): off, nothing is said and no name comes up; the fight is the same, but for the
##     wait: the 3.2 s were for their lines and their name, and with neither they wait 1.0 s (WAIT_SILENT), the time a name card
##     takes to come up (hud.gd NAME_AT), then fight.
##   DRAWN APART (monster.gd `pair`, set here on both): their two names over their heads, side by side on their spots, the nearer's
##     lifted over the other's; their lines over all (no pillar over them), kept on the screen (the Flame's read from 12 tiles),
##     the later said over the earlier.
extends Node

const FloorMap := preload("res://scripts/floor_map.gd")
const Monster := preload("res://scripts/monster.gd")

## (Design's spots, and the way they face)
const SPOTS := {"keyblade": Vector2(122.5, 116.5), "keyflame": Vector2(125.5, 114.5)}
const FACE := Vector2(-1, 0)
## (the room whose packs are taken off the floor: room 10, the ground before the door)
const ROOM := 10
## FLOOR 5 LONGER (main.gd LONGER): the floor laid anew, the same ground before the door found where the door now is: the Knife 7
## tiles out from its middle and 1 to his right, the Flame 4 out and 1 to his left, facing the way he comes, the room before it the
## Flame's (layout.json `keyGate`, game/temple_door.ts keyGateSpots; on today's floor they give the spots above). Null: the above.
var gate = null
## (Monster.AGGRO; doors.gd INTRO, SAY_FOR; the Flame's line so long after the Knife's; fleshmancer.gd HURRY.by)
const MEET := 9.0
const WAIT := 3.2
## (the words off: no line, no name; the wait the time a name card takes to come up, hud.gd NAME_AT)
const WAIT_SILENT := 1.0
const SAY_FOR := 1.9
const SECOND_AT := 1.0
const HURRY := 1.35
## (the Story lane's words)
const NAME := "The Keybearers"
const KNIFE_LINE := "Far enough, thief."
const FLAME_LINE := "The door stays shut."
const LEFT_LINE := "One chain still holds."
const LAST_LINE := "He will raise me."

var main  # main.gd
var map: FloorMap
var hero
var monsters  # monsters.gd
## (their words on: main.gd KEY_HOLDERS_LINES)
var lines := false

## (THEIR ARRIVAL, boss_cines/keyblade.gd KEYS_ARRIVE, off) It takes the first meeting's place whole: its lines, its name and its wait. Had
## once; the meeting had again after a fall is the one above. Null: none, or had.
var arrives = null
## (how long the arrival now playing takes; 0: none)
var _scene := 0.0

## The two, by kind ("keyblade", "keyflame").
var two := {}
## Whether the meeting has been had (since he last fell, both standing); seconds since it began (less than 0: not begun).
var met := false
var t := -1.0
var _second_said := false
## Each one's state seen last step (awake or not), and whether he is known to have fallen.
var _awake := {}
var _fell := {}
## Which fell first (""), whether the one left is quickened.
var first_fell := ""
## (for the checks: what happened, in order, each [frame, what]; how many monsters of room 10 were taken off the floor)
var told: Array = []
var removed := 0


## The floor set up: both set on their spots, asleep and waiting; room 10's packs taken off the floor.
func setup() -> void:
	for m in monsters.list.duplicate():
		if not is_instance_valid(m):
			continue
		if SPOTS.has(m.kind) and not m.dead:
			two[m.kind] = m
		elif m.pack_id >= 0 and m.pack_id < map.packs.size() and int(map.packs[m.pack_id]) == room():
			monsters.list.erase(m)
			m.queue_free()
			removed += 1
	for k in two:
		_put_back(two[k], true)
		_awake[k] = false
		_fell[k] = false
	var Arr = load("res://scripts/arrival.gd")
	if two.size() == 2 and Arr.Cine.BOSS_INTROS and main != null and main.look != null and not Arr.Cine.spec_of("keyblade").is_empty():
		var s = load("res://scripts/boss_cines/keyblade.gd").Scene.new()
		s.m = two["keyblade"]
		s.other = two["keyflame"]
		s.main = main
		s.look = main.look
		s.hero = hero
		s.meet = float(Arr.Cine.spec_of("keyblade")["near"])
		if s.laid():
			s.m.set_meta("arrival", s)
			add_child(s)
			arrives = s
		else:
			s.free()
	# (their names and lines drawn apart, their lines over all and on the screen: monster.gd `pair`, _Lines)
	if two.size() == 2:
		two["keyblade"].pair = two["keyflame"]
		two["keyflame"].pair = two["keyblade"]
		var drawn := _Lines.new()
		drawn.two = two
		two["keyblade"].get_parent().add_child(drawn)


## Their lines, drawn over the dark and over all in front of them, each where monster.gd slip_box puts it (over him, on the
## screen, clear of the other's), whether or not he who says it is in sight.
class _Lines extends Node2D:
	const PF := preload("res://scripts/pixel_font.gd")
	var two := {}

	func _ready() -> void:
		z_index = 60

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var back := (get_global_transform_with_canvas() * Transform2D(0.0, Vector2(2, 2), 0.0, Vector2.ZERO)).affine_inverse()
		for k in ["keyblade", "keyflame"]:
			var m = two.get(k)
			if m == null or not is_instance_valid(m) or not m.says_over():
				continue
			var at: Rect2 = back * m.slip_box()
			var w: float = PF.width(m._said) + 10.0
			m._say_slip_at(self, roundf(at.position.x + floorf(w / 2.0)), roundf(at.position.y + 3.0))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Where one stands ("keyblade", "keyflame"): Design's spot, or the longer floor's (`gate`).
func spot(kind: String) -> Vector2:
	var g = _gate()
	if g == null:
		return SPOTS[kind]
	var p: Dictionary = g["knife" if kind == "keyblade" else "flame"]
	return Vector2(float(p["x"]), float(p["y"]))


## The way they face: west on today's floor, the longer floor's otherwise.
func face() -> Vector2:
	var g = _gate()
	return FACE if g == null else Vector2(float(g["face"]["x"]), float(g["face"]["y"]))


## The room before the door whose packs are taken off the floor.
func room() -> int:
	var g = _gate()
	return ROOM if g == null else int(g["room"])


func _gate():
	if gate == null and map != null and map.key_gate != null:
		gate = map.key_gate
	return gate


## How long they wait at the meeting: 3.2 s, their lines and name said; 1.0 s, the words off.
func wait() -> float:
	if _scene > 0.0:
		return _scene
	return WAIT if lines else WAIT_SILENT


## One set on his spot, facing west, asleep; `waiting`: nothing harms him until the meeting.
func _put_back(m, waiting: bool) -> void:
	m.world = spot(m.kind)
	m.face = face()
	m.state = "sleep"
	m.waits = waiting
	if m.h2 != null:
		m.h2.act = null
		m.h2._to("stand")
	m._set_list("idle", true)
	m._place()


func _note(what: String) -> void:
	told.append([Engine.get_process_frames(), what])


func _standing() -> Array:
	var out := []
	for k in ["keyblade", "keyflame"]:
		if two.has(k) and is_instance_valid(two[k]) and not two[k].dead:
			out.append(two[k])
	return out


func _process(dt: float) -> void:
	if hero == null or monsters == null or two.is_empty():
		return
	_deaths()
	_falls()
	var up := _standing()
	if up.is_empty():
		return
	# (BEFORE THE MEETING, both standing and waiting: he comes within 9 tiles of either in its sight, or a blow lands on either,
	# or anything else has woken one)
	if not met and up.size() == 2:
		for m in up:
			var near: bool = hero.alive and hero.world.distance_to(m.world) <= (arrives.meet if arrives != null and is_instance_valid(arrives) and not arrives.began else MEET) and monsters.sees(m.world, hero.world)
			# (their arrival still to be had: a blow from far off is only "Not yet": it is begun from no further than the hero can walk into it)
			var far_off: bool = arrives != null and is_instance_valid(arrives) and not arrives.began and hero.world.distance_to(m.world) > MEET + 3.0
			if near or (m._not_yet_t > 0.0 and not far_off) or m.state != "sleep":
				_meet(up)
				break
	# (THE MEETING: the wait, the second line, and the fight)
	if t >= 0.0:
		var t0 := t
		t += dt
		if lines and _scene <= 0.0 and not _second_said and t0 < SECOND_AT and t >= SECOND_AT:
			_second_said = true
			var fl = two.get("keyflame")
			if fl != null and is_instance_valid(fl) and not fl.dead:
				fl.call_line(FLAME_LINE, SAY_FOR)
				_note("line keyflame")
		if t >= wait():
			t = -1.0
			for m in _standing():
				m.waits = false
			_note("fight")
	for m in up:
		_awake[m.kind] = m.state != "sleep"


## Both woken in the same step, waiting; the Knife's line at once, the name across the screen.
func _meet(up: Array) -> void:
	met = true
	t = 0.0
	_second_said = false
	for m in up:
		m.waits = true
		if m.state == "sleep":
			monsters.wake(m)
		_awake[m.kind] = true
	_note("meet")
	if arrives != null and is_instance_valid(arrives) and not arrives.began and arrives.side != "":
		_scene = arrives.begin()
		_note("arrival")
		return
	_scene = 0.0
	if lines:
		var kn = two.get("keyblade")
		if kn != null and is_instance_valid(kn) and not kn.dead:
			kn.call_line(KNIFE_LINE, SAY_FOR)
			_note("line keyblade")
		if main != null:
			main.boss_card(NAME, WAIT)
			_note("card")


## As each falls: the first, the one left quickened and his line; the last, his line over him where he fell.
func _deaths() -> void:
	for k in two:
		var m = two[k]
		if _fell[k] or (is_instance_valid(m) and not m.dead):
			continue
		_fell[k] = true
		var other = _standing()
		if not other.is_empty():
			first_fell = k
			var o = other[0]
			if o.h2 != null:
				o.h2.hurry = HURRY
			_note("fell %s; %s quickened" % [k, o.kind])
			if lines:
				o.call_line(LEFT_LINE, SAY_FOR)
				_note("line left %s" % o.kind)
		else:
			_note("fell %s, the last" % k)
			if lines and is_instance_valid(m):
				m.say(LAST_LINE, SAY_FOR, Monster.SAY_LIFT, true)
				_note("line last %s" % k)


## HE FELL (hero.gd _back put those after him to sleep): those still standing set back on their spots, with the life they had.
func _falls() -> void:
	var up := _standing()
	var fell := false
	for m in up:
		if _awake.get(m.kind, false) and m.state == "sleep":
			fell = true
	if not fell:
		return
	t = -1.0
	_scene = 0.0
	_second_said = false
	if up.size() == 2:
		met = false
		for m in up:
			_put_back(m, true)
	else:
		for m in up:
			_put_back(m, false)
	for m in up:
		_awake[m.kind] = false
	_note("back %d" % up.size())
