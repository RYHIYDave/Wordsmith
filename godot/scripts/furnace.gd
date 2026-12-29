## FLOOR 3'S FURNACE (QUESTS15, game/quests15.ts; game.ts furnaceMade, furnaceStep, furnaceBar, furnaceGearTaken, turnCrank). His
## words, 4 Nov 2026: "a side area you go into, it can be pretty short, then a flamey boss guy who drops a missing gear to the
## forge crank to turn it off, allowing you access to the chained one's boss area which was blocked by fire".
##   THE FIRE: while the furnace burns, fire bars the way into the Chained One's hall: its gateway is not to be walked through
##     (sight passes), its portcullis held up. The first time he comes within 9 tiles of it, a line says so.
##     NO MORE: his words, 27 Dec 2026: “Also, there's still a fire wall in the stokers level”. That hall and its gateway are gone from the floor's files (tools/close_hall.ts; the door
##     `walled`, no tiles of its own): there is nothing to bar, no line of it, no sound.
##   THE STOKER (stoker.gd), in his arena at the end of its short hallway: fallen, he leaves the crank's gear where he fell; it
##     is taken up as the hero comes to it (monsters.gd quest_item "gear"), and the crank shows its gear set in.
##   THE CRANK, beside the furnace: walked up to (within 1.5 tiles) without the gear, a line says a gear is missing, once; with
##     it, it is turned: its one turn (1.2 s), then the furnace goes out (1.6 s) and the fire in the hall's way with it (1.5 s);
##     2.7 s after the turn the way is open.
##   THE ARMOURER'S QUEST (quests15.ts; game.ts hero.furnace): the gear taken and the furnace put out are told to the hero's
##     own record of the quest (loot.gd furnace_gear, furnace_out), which outlasts this floor: back in town the armourer has
##     his word for it (town.gd).
## Their pictures are the look's own, recorded from the game (tools/godot_record.mjs: the states "crank_set" and "furnace").
##   STEP BY STEP (main.gd furnace_steps_on, his of 29 Nov 2026): what he is to do next on this floor (floor_step), told at the top
##     for a while as it changes (banner: guide.gd) and kept on the left (guide.gd quest_log): DEFEAT THE STOKER once he has come
##     near him (in sight and within MEET tiles, or the Stoker woken); GRAB THE CRANK GEAR once the Stoker has fallen, its name
##     over it where it lies; USE THE CRANK once it is in hand; THE WAY CLEAR once the fire is out, while the floor's boss lives.
extends Node

const FloorMap := preload("res://scripts/floor_map.gd")
const Stoker := preload("res://scripts/stoker.gd")
const Loot := preload("res://scripts/loot.gd")
const QuestLook := preload("res://scripts/quest_look.gd")

## (quests15.ts CRANK_TIMES, FIRE_GONE; doors.ts LEVER_NEAR; scene_sounds.ts CRANK_SOUND)
const TURN := 1.2
const FURNACE_OUT := 1.6
const FIRE_OUT := 1.5
const FIRE_GONE := TURN + FIRE_OUT
const NEAR := 1.5
const AGGRO := 9.0
const TURN_SOUND_AT := 0.3
const GATE_SOUND_AFTER := 0.8
const GATE_SOUND_FAR := 0.4
const QUEST := Color("#7af8f0")
## (STEP BY STEP: how near the Stoker he is to have come, tiles; how long each step's line stays at the top, the quest givers'
## own speakSecs; the colour of a quest thing's name where it lies, quest610.gd PIECE)
const MEET := 10.0
const SHOW := 6.0
const PIECE := Color("#e8dcc0")
const BANNER := {
	"stoker": ["Defeat the STOKER.", ""],
	"grab": ["Grab the CRANK GEAR.", ""],
	"crank": ["Use the CRANK to shut down the furnace.", ""],
	"open": ["The way is clear.", "Go on into the hall."],
}

var main
var map: FloorMap
var look
var hero
var monsters
var sfx

## ("": the furnace burns and he has no gear; "gear": he carries it; "out": the crank is turned)
var step := ""
## (seconds since the crank was turned; less than 0: not yet)
var turned := -1.0
var gone := false
var told := false
var told_crank := false
var _door := {}
var _crank := {}
var _sounds: Array = []
## (STEP BY STEP: the Stoker, whether he has been come near, whether he has fallen; the step last told at the top and how long it
## has yet to stay; the name over his gear where it lies)
var keeper = null
var met := false
var down := false
var _shown := ""
var _show_t := 0.0
var _tag = null


func _ready() -> void:
	var F: Dictionary = map.furnace
	var gate := int(F.get("gate", -1))
	if gate >= 0 and gate < map.doors.size() and map.doors[gate]["kind"] != "walled":
		_door = map.doors[gate]
	for p in map.props:
		if int(p["i"]) == int(F.get("crank", -1)):
			_crank = p
	# (THE GEAR ALREADY HIS: the floor laid again after a trip home and back starts where his quest stands: the gear held, set in the
	# crank as he comes to it; the crank already turned, the furnace out and its fire gone. No second gear falls: stoker.gd died)
	var held := ""
	if main != null and main.loot != null:
		held = str(main.loot.furnace)
	# (THE PORTAL RUN, portal_run.gd: no errand here: the Stoker is the floor's boss, and as long as he stands it burns. No crank and no gear)
	if main != null and main.PortalRun.active(main):
		_no_crank()
		his = true
		if look != null:
			look.show_variant("crank_set", 1.0)
			_crank_away()
		return
	if held == "gear":
		step = "gear"
		if look != null:
			look.show_variant("crank_set", 1.0)
	elif held == "out" or held == "done":
		step = "out"
		turned = TURN + maxf(FURNACE_OUT, FIRE_OUT) + FIRE_GONE
		gone = true
		told = true
		told_crank = true
		if not _crank.is_empty():
			_crank["state"] = 1
		if monsters != null:
			monsters.quest_item.connect(_taken)
		return
	_bar(true)
	if monsters != null:
		monsters.quest_item.connect(_taken)


## (THE PORTAL RUN: the fire is the Stoker's, the floor's boss, and goes out as he falls: AFTER seconds later, or at once where he lay already)
var his := false
var _he = null
var _since := 0.0
const AFTER := 0.9


func _his(dt: float) -> void:
	_since += dt
	if is_instance_valid(_he) and not _he.dead:
		_since = 0.0
		return
	for m in monsters.list if _he == null and monsters != null else []:
		if is_instance_valid(m) and m.kind == "stoker" and not m.dead:
			_he = m
			return
	if _since < AFTER:
		return
	his = false
	told = true
	told_crank = true
	step = "out"
	# (no crank to turn first)
	turned = TURN if _he != null else TURN + maxf(FURNACE_OUT, FIRE_OUT) + FIRE_GONE
	if _he != null:
		sfx.play("furnace_out")
	if look != null:
		look.clear_variant("crank_set")
		look.show_variant("furnace", 0.0)


## The crank's picture taken out of the look's states (the wall behind it stays), or put away where the place is made solid.
func _no_crank() -> void:
	if look == null or _crank.is_empty() or look.anew != null:
		return
	var at := Vector2((float(_crank["x"]) - float(_crank["y"])) * 16.0, (float(_crank["x"]) + float(_crank["y"])) * 8.0)
	for v in ["crank_set", "furnace"]:
		for f in look.data.get("variants", {}).get(v, {}).get("frames", []):
			f["s"] = (f["s"] as Array).filter(func(it): return Vector2(float(it.get("x", 0)), float(it.get("y", 0))).distance_to(at) > 10.0)


func _crank_away() -> void:
	if look != null and look.anew != null:
		look.anew._show("crank0", -1)


## The Chained One's gateway barred by the furnace's fire, or open again (furnaceBar): not to be walked through.
## THE FIRE A WALL (his words, 15 Dec 2026, asked whether the fire should stop a leap: “Just make it an invisible wall it's such an
## easy fix”): while it burns, its tiles are also shut (floor_map.gd shut, as a shut door's): nothing walks, sees, is shot, leaps or
## blinks through it (FloorMap.open_at, sight_at, flies, passable; monsters.gd sees; hero.gd _begin_lunge, heroes/kit.gd
## _reach_point), and no monster comes through. Nothing is drawn otherwise: the fire is what is seen. Put out, each tile's shut is
## what it was before the fire (a shut door's own), at once. `FIRE_WALL := false`: the fire as it was, sight passing.
static var FIRE_WALL := true
var _shut_was := {}
func _bar(on: bool) -> void:
	if _door.is_empty():
		return
	for t in _door["tiles"]:
		var i := int(t)
		map.walk[i] = 0 if on else 1
		if on and FIRE_WALL:
			if not _shut_was.has(i):
				_shut_was[i] = int(map.shut[i])
			map.shut[i] = 1
		elif not on and _shut_was.has(i):
			map.shut[i] = int(_shut_was[i])
	if not on:
		_shut_was = {}


## The crank's gear, taken up where the Stoker fell (furnaceGearTaken).
func _taken(what: String, _at: Vector2) -> void:
	if what != "gear" or step != "":
		return
	step = "gear"
	# (the armourer's quest is the hero's own, and outlasts the floor: loot.gd `furnace`)
	if main != null and main.loot != null:
		main.loot.furnace_gear()
	sfx.play("rare")
	_say("You take the CRANK GEAR. Set the gear in the forge crank.")
	if look != null:
		look.show_variant("crank_set", 1.0)


func _process(dt: float) -> void:
	if map == null or hero == null:
		return
	if his:
		_his(dt)
		return
	_keeper_step()
	# (what is heard of the crank, each at its moment)
	for q in _sounds.duplicate():
		q[0] -= dt
		if q[0] <= 0.0:
			_sounds.erase(q)
			sfx.play(q[1], linear_to_db(maxf(0.05, q[2])))
	if step == "out":
		turned += dt
		if look != null:
			look.show_variant("furnace", clampf(turned / (TURN + maxf(FURNACE_OUT, FIRE_OUT)), 0.0, 1.0))
			if main != null and main.PortalRun.active(main):
				_crank_away()
		# (the fire gone: the way open, once)
		# (and in the place made solid not before the last of it is seen to die, iron_anew.gd: so the words never come while it burns)
		if not gone and turned >= FIRE_GONE and (look == null or look.anew == null or not look.anew.has_method("fire_is_out") or look.anew.fire_is_out()):
			gone = true
			_bar(false)
		return
	# (burning: the way barred, whatever the door would have it; the fire said the first time he is near)
	_bar(true)
	if not _door.is_empty() and not told and hero.alive and hero.world.distance_to(Vector2(_door["middle"]["x"], _door["middle"]["y"])) < AGGRO:
		told = true
		_say("Fire bars the way into the hall. Find the furnace that feeds the fire.")
	# (the forge crank, walked up to: with its gear, turned; without, said once)
	if _crank.is_empty() or not hero.alive or hero.world.distance_to(Vector2(_crank["x"], _crank["y"])) >= NEAR:
		return
	if step != "gear":
		if not told_crank:
			told_crank = true
			_say("A gear is missing.")
		return
	_crank["state"] = 1
	step = "out"
	# (the furnace is out: the armourer has his word for it when the hero is back in town)
	if main != null and main.loot != null:
		main.loot.furnace_out()
	turned = 0.0
	hero.kick(2.0)
	sfx.play("crank_gear")
	_sounds.append([TURN_SOUND_AT, "crank_turn", 0.9])
	_sounds.append([TURN, "furnace_out", 1.0])
	if not _door.is_empty():
		# (its gateway is a long way from the crank: heard far off, quieter, a moment after the furnace begins to die)
		var d: float = hero.world.distance_to(Vector2(_door["middle"]["x"], _door["middle"]["y"]))
		_sounds.append([TURN + GATE_SOUND_AFTER, "gate_fire_out", maxf(GATE_SOUND_FAR, clampf(1.0 - (d - 3.0) / 13.0, 0.0, 1.0))])
	_say("The gear turns the crank. The furnace shuts down, and the fire in the doorway goes out.")
	if look != null:
		look.clear_variant("crank_set")
		look.show_variant("furnace", 0.0)


# --- step by step (main.gd furnace_steps_on) ---

## The Stoker: found on the floor, come near, fallen; his gear's name over it as it lies.
func _keeper_step() -> void:
	if main == null or not main.furnace_steps_on() or monsters == null:
		return
	if keeper == null and not down:
		for m in monsters.list:
			if is_instance_valid(m) and m.kind == "stoker":
				keeper = m
	if keeper != null and (not is_instance_valid(keeper) or keeper.dead):
		keeper = null
		down = true
	if keeper != null and not met and hero.alive:
		met = keeper.state != "sleep" or (keeper.seen and hero.world.distance_to(keeper.world) <= MEET)
	# (his gear, lying where he fell until it is taken: its name over it once it is seen lying still)
	if down and step == "" and monsters.perils != null:
		if _tag == null or not is_instance_valid(_tag):
			_tag = null
			for g in monsters.perils.get_children():
				if g is Stoker.Gear:
					_tag = Loot._Tag.new()
					_tag.text = "Crank gear"
					_tag.color = PIECE
					_tag.z_index = 60
					g.add_child(_tag)
					# (QUEST_ITEM_LOOK: its name in the quests' green, its light and its shaft, once its name shows)
					QuestLook.mark(g, _tag, look)
		if _tag != null:
			_tag.visible = float(_tag.get_parent().t) >= Stoker.DIES_LONG


## What he is to do next on this floor: "stoker", "grab", "crank", "open"; "" before he has come near the Stoker, and once the
## floor's boss has fallen.
func floor_step() -> String:
	if main == null or not main.furnace_steps_on():
		return ""
	if step == "out":
		if not gone:
			return "crank"
		if _door.is_empty():
			return ""
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead:
				return "open"
		return ""
	if step == "gear":
		return "crank"
	if down:
		return "grab"
	return "stoker" if met else ""


## The line at the top for SHOW seconds each time the step changes; {} else. `seen`: the line is on the screen (it counts down only
## then), `dt` this frame's time.
func banner(seen: bool, dt: float) -> Dictionary:
	var s := floor_step()
	if s != _shown:
		_shown = s
		_show_t = SHOW if BANNER.has(s) else 0.0
	if _show_t <= 0.0:
		return {}
	# (it waits behind the floor's name across the screen, as every line at the top does: main.ts FLOOR_CARD_FIRST)
	if main._hud != null and not main._hud.floor_card.is_empty():
		return {}
	if seen:
		_show_t -= dt
	return {"caption": "QUEST", "text": BANNER[s][0], "sub": BANNER[s][1]}


func _say(text: String) -> void:
	if main != null and main.loot != null:
		main.loot.say(text, QUEST)
