## CHECKS: THE FIRST RIDE UP INTO TOWN (town_cage_ride.gd, the Build agent's wiring of the town's cage: town.gd CAGE_RISES,
## town_cage.gd, save.gd `cageUp`). His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear
## when you ride the cage up from the fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the
## character rides up and steps out.  until that time, i dont want a cage in the main town.”
## The switch is off in the game: these put it on for themselves, and off again. Every ride here is the game's own: down in floor
## 5 the Fleshmancer is struck dead, the cage comes down, he walks into it (ways.gd _go) and main.gd go_to brings him up.
##   `--only=cageride --shots=<dir>` (with `--fixed-fps 30`): the switch off, the game as it is today (a ride up sets him down by
##     the look's own cage, nothing of the film; and the ride is kept all the same); on, a hero who has not been up (no cage, the
##     hatch shut, nothing naming or marking a cage); his first ride (the film begun under the curtain, each jolt told, each sound
##     begun on its frame, by the film's own list: nothing here knows how many jolts there are or what they are called); the cage
##     standing after, and kept in the save; a second ride (no film: set down in the standing cage); each kind of older save read;
##     a new hero; the switch off again. A line a thing, then the sum, CAGERIDE.
##   `--only=cageride_film --shots=<dir>` (with `--fixed-fps 30`, and Godot's `--write-movie` for its sound): the first ride and a
##     second as they play, every frame of the two kept in <dir> as f_00000.png and on, with the lines the film's maker reads
##     (docs/mockups/town_cage/film_with_sound.sh: which of the game's frames were kept, and the key frames for its sheet).
extends RefCounted

const Town := preload("res://scripts/town.gd")
const Save := preload("res://scripts/save.gd")
const Ride := preload("res://scripts/town_cage_ride.gd")
const Night := preload("res://scripts/night.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CAGERIDE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _shaft_items() -> int:
	if M.look == null:
		return -1
	return (M.look.data["items"] as Array).filter(func(it): return str(it.get("what", "")) == "the shaft").size()


func _frame() -> void:
	await M.get_tree().process_frame


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await _frame()
		t += M.get_process_delta_time()


## He walks the way `way` (the world's) until `until` holds or `secs` are gone, as a stick would walk him (hero.gd ride_way: the
## touch controls, on for the pictures, say each frame where the stick would have him go).
func _walk(way: Vector2, pace: float, secs: float, until: Callable) -> void:
	h.scene_pace = pace
	h.ride(0.0, PackedVector2Array())
	h.ride_way = way.normalized()
	var t := 0.0
	while t < secs and not until.call():
		await _frame()
		t += M.get_process_delta_time()
	if is_instance_valid(h):
		h.ride_end()
		h.scene_pace = 0.0


## Down in the Fleshmancer's lair, he struck dead, the cage come down the shaft; the hero set before it.
func _lair() -> bool:
	await M.go_to("floor5", "down")
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	var sh: Dictionary = M.map.ways["shaft"]
	h.world = M._free_near(Vector2(float(sh["x"]) + 0.5, float(sh["y"]) + 2.9))
	h.face = Vector2(0, -1)
	if boss != null:
		await M._d_kill(boss)
	var t := 0.0
	while M.ways.state != "open" and t < 8.0:
		await _frame()
		t += M.get_process_delta_time()
	return M.ways.state == "open"


## Into the cage, as he would walk into it: ways.gd takes him up. Back as the town is laid (the curtain still drawn).
func _ride_up() -> bool:
	var sh: Dictionary = M.map.ways["shaft"]
	var x: float = float(sh["x"]) + 0.5
	await _walk(Vector2(x - h.world.x, 0.0), 0.7, 1.5, func(): return absf(h.world.x - x) < 0.08)
	await _walk(Vector2(0, -1), 0.7, 3.0, func(): return M.place == "town" or M._going)
	var t := 0.0
	while M.place != "town" and t < 4.0:
		await _frame()
		t += M.get_process_delta_time()
	return M.place == "town"


func _rider():
	return M.town.cage.get_node_or_null("CageRide") if M.town != null and M.town.cage != null else null


## The names of the sounds the film may begin (town_cage_ride.gd's tables).
func _film_sounds() -> Array:
	var out: Array = []
	for table in [Ride.ON_JOLT, Ride.LEADS]:
		for k in table:
			for s in table[k]:
				if not out.has(str(s[0])):
					out.append(str(s[0]))
	return out


func _heard_of(names: Array) -> Array:
	var out: Array = []
	for e in M.sfx.heard:
		if names.has(str(e[0])) and not out.has(str(e[0])):
			out.append(str(e[0]))
	return out


## What the film should begin and on which frame, from its own list of jolts and the wiring's tables: [[frame, sound]].
func _want_sounds(film: Dictionary) -> Array:
	var fps := float(film.get("fps", 30.0))
	var out: Array = []
	var led := {}
	for j in film["jolts"]:
		var kind: String = Ride.kind_of(str(j[1]))
		for s in Ride.ON_JOLT.get(kind, []):
			out.append([int(j[0]), str(s[0])])
		if not led.has(kind):
			led[kind] = true
			for l in Ride.LEADS.get(kind, []):
				out.append([maxi(1, roundi(float(j[0]) - float(l[2]) * fps)), str(l[0])])
	out.sort_custom(func(a, b): return a[0] < b[0] or (a[0] == b[0] and a[1] < b[1]))
	return out


## An older save's reading: the run put back (save.gd restore_run), the town laid; what stands on the shaft's tile.
func _read_back(s: Dictionary) -> String:
	Save.restore_run(M, s)
	await M.go_to("town", "start")
	await _secs(0.2)
	return "%s, the cage %s" % ["up" if M.loot.cage_up else "not up", M.town.cage.state if M.town.cage != null else "none"]


func run(main, hero, dir: String) -> void:
	preload("res://scripts/heroes/ranger_bow.gd").off_for("check_cage_ride")
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	h.walked = 5.0
	var loot = M.loot
	var shaft := Vector2(20.5, 18.5)
	var film_sounds := _film_sounds()

	# --- THE SWITCH OFF: the game as it was before it
	# (the switch is on in the game since his yes, 29 Nov 2026: this check sets what it needs itself, and puts back what it found)
	var was := Town.CAGE_RISES
	Town.CAGE_RISES = false
	await M.go_to("town", "gate")
	await _secs(0.3)
	_line(not Town.CAGE_RISES and not loot.cage_up and M.town.cage == null and _shaft_items() == 2,
		"the switch off, a new hero (cage up %s): no town_cage, the look's shaft head drawn (%d layers)" % [loot.cage_up, _shaft_items()])
	var down := await _lair()
	M.sfx.heard.clear()
	var up := await _ride_up()
	await _secs(1.5)
	_line(down and up and M.town.cage == null and _shaft_items() == 2 and h.world.distance_to(shaft) < 0.05 and h.scene_pace == 0.0 and h.ride_lift == 0.0 and _heard_of(film_sounds).is_empty(),
		"off, the ride up from floor 5: set down in the look's cage at (%.2f, %.2f), his own (pace %.1f); nothing of the film (its sounds heard: %s)" % [h.world.x, h.world.y, h.scene_pace, _heard_of(film_sounds)])
	_line(loot.cage_up and loot.morning and Save.run_of(M).get("cageUp") == true,
		"off, the ride kept all the same, for when the switch goes on: cage up %s, the morning %s, in the save %s" % [loot.cage_up, loot.morning, Save.run_of(M).get("cageUp")])
	await M._snap(dir + "/r0_off_set_down_as_today.png")

	# --- ON: a hero who has not been up: no cage, the hatch shut
	Town.CAGE_RISES = true
	loot.cage_up = false
	loot.morning = false
	await M.go_to("town", "gate")
	await _secs(0.3)
	var cage = M.town.cage
	if cage == null:
		_line(false, "the switch on: no town_cage made")
		Town.CAGE_RISES = was
		print("CAGERIDE: %d checks, %d wrong %s" % [n, bad.size(), bad])
		return
	_line(cage.state == "before" and not cage._front.visible and _shaft_items() == 0 and _rider() == null,
		"on, a hero who has not been up: the hatch shut (%s), no cage, the look's shaft head not drawn (%d), no film" % [cage.state, _shaft_items()])
	# (nothing points at a cage that is not there: no service of the town is one, nothing is asked of E by the hatch, and the
	# small map marks only the town's services)
	h.world = Vector2(shaft.x, shaft.y + 1.0)
	await _secs(0.4)
	var kinds: Array = (M.town.data.get("stations", []) as Array).map(func(s): return str(s.get("kind", "")))
	_line(not kinds.has("cage") and not kinds.has("shaft") and str(M.prompt()[0]) == "" and M.map.walkable(floori(shaft.x), floori(shaft.y)),
		"nothing names, marks or offers a cage: the town's services %s, E by the hatch '%s'; the hatch's tile his to walk on" % [kinds, M.prompt()[0]])
	h.world = Vector2(18.5, 18.5)
	await _secs(0.4)
	await M._snap(dir + "/r1_not_up_hatch_shut.png")

	# --- THE FIRST RIDE: the film, begun as the town is laid under the curtain
	down = await _lair()
	M.sfx.heard.clear()
	up = await _ride_up()
	cage = M.town.cage
	var ride = _rider()
	_line(down and up and cage != null and cage.state == "rising" and ride != null and M._curtain.color.a > 0.9 and h.ride_lift < -100.0 and loot.cage_up,
		"the first ride up: as the town is laid, the curtain still drawn (%.2f), the film is begun (%s): he far down the shaft (lift %.0f), the cage his from now (%s)" % [M._curtain.color.a, cage.state if cage != null else "no cage", h.ride_lift, loot.cage_up])
	if ride == null:
		Town.CAGE_RISES = was
		print("CAGERIDE: %d checks, %d wrong %s" % [n, bad.size(), bad])
		return
	var film: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(cage.DIR + "/film.json"))
	var ended := [false]
	cage.done.connect(func(): ended[0] = true)
	var shot := {}
	var guard := 0
	var first_frame_lit := -1
	while not ended[0] and guard < 1200:
		await _frame()
		guard += 1
		if first_frame_lit < 0 and M._curtain.color.a <= 0.01:
			first_frame_lit = cage.frame
		for j in film["jolts"]:
			if cage.state == "rising" and cage.frame >= int(j[0]) and not shot.has(int(j[0])):
				shot[int(j[0])] = true
				await M._snap(dir + "/r2_film_%03d.png" % int(j[0]))
	var told: Array = ride.told.duplicate(true)
	var begun: Array = ride.begun.duplicate(true)
	_line(ended[0] and first_frame_lit == 0, "the film ran to its end; the curtain was up before its first frame (the film's frame as the curtain cleared: %d)" % first_frame_lit)
	var told_ok: bool = told.size() == (film["jolts"] as Array).size()
	for i in mini(told.size(), (film["jolts"] as Array).size()):
		if int(told[i][0]) != int(film["jolts"][i][0]) or str(told[i][1]) != str(film["jolts"][i][1]):
			told_ok = false
	_line(told_ok, "every jolt of the film's own list told, in order (%d of %d): %s" % [told.size(), (film["jolts"] as Array).size(), told.map(func(j): return "%d %s [%s]" % [j[0], j[1], j[2] if j[2] != "" else "no kind: silent"])])
	var want := _want_sounds(film)
	begun.sort_custom(func(a, b): return a[0] < b[0] or (a[0] == b[0] and a[1] < b[1]))
	_line(begun == want, "each sound begun on its frame, by the film's list and the wiring's tables: %s%s" % [begun.map(func(b): return "%d %s" % [b[0], b[1]]), "" if begun == want else "; WANTED %s" % [want.map(func(b): return "%d %s" % [b[0], b[1]])]])
	var missing: Array = film_sounds.filter(func(s): return M.sfx._takes_of(s).is_empty())
	var heard := _heard_of(film_sounds)
	_line(missing.is_empty() and heard.size() == film_sounds.size(), "every one of them a sound the game already has (not in assets/sound: %s), and heard: %s" % [missing, heard])
	_line(Ride.kind_of("a rope uncoils somewhere") == "" and not Ride.ON_JOLT.has("") and not Ride.LEADS.has(""),
		"a jolt of no kind known is silent ('a rope uncoils somewhere': kind '%s')" % Ride.kind_of("a rope uncoils somewhere"))
	await _secs(0.3)
	_line(cage.state == "after" and ride.over and h.ride_lift == 0.0 and h.scene_pace == 0.0 and absf(h.world.x - shaft.x) < 0.05 and h.world.y > shaft.y + 1.0 and h.world.y < shaft.y + 1.2 and M.map.walkable(floori(h.world.x), floori(h.world.y)),
		"done: the cage stands (%s); he is out on the hall's edge row at (%.2f, %.2f), his own again (pace %.1f, lift %.1f)" % [cage.state, h.world.x, h.world.y, h.scene_pace, h.ride_lift])
	await M._snap(dir + "/r3_done_stepped_out.png")
	# (the save: as it would be written, made into the file's text and read back)
	var text := JSON.stringify(Save.run_of(M))
	var back = JSON.parse_string(text)
	_line(loot.cage_up and loot.morning and back is Dictionary and back.get("cageUp") == true and Save.cage_up_of(back, back.get("morning") == true),
		"the save keeps it: `cageUp` %s in the run as written, read back up" % [back.get("cageUp") if back is Dictionary else "-"])

	# --- from then on the cage stands: into town another way
	await M.go_to("floor1", "stairs")
	await M.go_to("town", "gate")
	await _secs(0.3)
	_line(M.town.cage != null and M.town.cage.state == "after" and _rider() == null, "into town again by the stairs: the cage standing (%s), no film" % M.town.cage.state)

	# --- A SECOND RIDE: no film; set down in the standing cage, as the game does today
	down = await _lair()
	M.sfx.heard.clear()
	up = await _ride_up()
	cage = M.town.cage
	var state_laid: String = cage.state if cage != null else "no cage"
	var rider_laid = _rider()
	await _secs(1.5)
	_line(down and up and state_laid == "after" and rider_laid == null and cage.state == "after" and h.world.distance_to(shaft) < 0.05 and h.ride_lift == 0.0 and h.scene_pace == 0.0 and _heard_of(film_sounds).is_empty(),
		"a second ride up: no film (the cage %s as the town is laid, %s after); set down in it at (%.2f, %.2f), his own (pace %.1f); its sounds heard: %s" % [state_laid, cage.state, h.world.x, h.world.y, h.scene_pace, _heard_of(film_sounds)])
	await M._snap(dir + "/r4_second_ride_set_down_in_the_cage.png")

	# --- A RANGER'S COMPANION (companions.gd): not out in the hall before him; at his side once he is out of the cage
	M.set_class("ranger", true)
	h.talents.append("huntcompanion")
	h.talents_changed()
	loot.cage_up = false
	loot.morning = false
	await M.go_to("town", "gate")
	await _secs(0.8)
	var pets_before: int = M._companions.pets.size()
	down = await _lair()
	up = await _ride_up()
	cage = M.town.cage
	ended = [false]
	cage.done.connect(func(): ended[0] = true)
	var pets_in_film := 0
	guard = 0
	while not ended[0] and guard < 1200:
		await _frame()
		guard += 1
		if cage.state == "rising":
			pets_in_film = maxi(pets_in_film, M._companions.pets.size())
	await _secs(0.8)
	var pet_at: Vector2 = M._companions.pets[0]["at"] if M._companions.pets.size() > 0 else Vector2.INF
	_line(pets_before == 1 and down and up and ended[0] and pets_in_film == 0 and M._companions.pets.size() == 1 and pet_at.distance_to(h.world) < 2.0 and M.map.walkable(floori(pet_at.x), floori(pet_at.y)),
		"a Ranger's companion (out in town before: %d): none in the hall while the film has him (%d); at his side once he is out (%d, %.1f tiles from him)" % [pets_before, pets_in_film, M._companions.pets.size(), pet_at.distance_to(h.world) if pet_at != Vector2.INF else -1.0])
	await M._snap(dir + "/r6_ranger_out_his_companion_beside_him.png")

	# --- OLDER SAVES, each kind, put back as the app would (save.gd restore_run) and the town laid
	var base: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	var kinds_of_save := [
		["written with the cage (29 Nov on), `cageUp` true", {"cageUp": true, "morning": true, "way": 5, "cleared": 4}, [], true],
		["written with the cage, `cageUp` false, floor 5 reached, not ridden", {"cageUp": false, "morning": false, "way": 5, "cleared": 4}, [], false],
		["written with the cage, `cageUp` false, out of the prison by the waypoint (floor 8 reached), never ridden", {"cageUp": false, "morning": false, "way": 8, "cleared": 7}, [], false],
		["from before the cage, with the night (27 Nov on): `morning` true, the gate still barred (floor 5 reached)", {"morning": true, "way": 5, "cleared": 4}, ["cageUp"], true],
		["from before the cage, with the night: `morning` false, floor 4 reached", {"morning": false, "way": 4, "cleared": 3}, ["cageUp"], false],
		["from before the night (no `morning`): floor 6 reached (`way` 6)", {"way": 6, "cleared": 4}, ["cageUp", "morning"], true],
		["from before the night: come into floor 6 or deeper (`cleared` 5)", {"way": 5, "cleared": 5}, ["cageUp", "morning"], true],
		["from before the night: floor 5 reached, no further (`way` 5, `cleared` 4)", {"way": 5, "cleared": 4}, ["cageUp", "morning"], false],
		["from before the night: a hero just begun (`way` 1, `cleared` 0)", {"way": 1, "cleared": 0}, ["cageUp", "morning"], false],
	]
	for k in kinds_of_save:
		var s: Dictionary = base.duplicate(true)
		for key in k[1]:
			s[key] = k[1][key]
		for key in k[2]:
			s.erase(key)
		var got := await _read_back(s)
		var want_state: String = "after" if k[3] else "before"
		_line(loot.cage_up == k[3] and M.town.cage != null and M.town.cage.state == want_state and _rider() == null, "a save %s: %s" % [k[0], got])
	await M._snap(dir + "/r5_older_save_not_up.png")

	# --- A NEW HERO (a second character, a Hardcore hero's next: the game begun again, its loot new); the level select's heroes
	var fresh = load("res://scripts/loot.gd").new()
	var fresh_up: bool = fresh.cage_up
	fresh.free()
	var t3: Dictionary = M.trial_run(h.cls, 3)
	var t8: Dictionary = M.trial_run(h.cls, 8)
	var t3_up: bool = Save.cage_up_of(t3, t3.get("morning") == true or int(t3.get("way", 1)) >= 6 or int(t3.get("cleared", 0)) >= 5)
	var t8_up: bool = Save.cage_up_of(t8, t8.get("morning") == true or int(t8.get("way", 1)) >= 6 or int(t8.get("cleared", 0)) >= 5)
	_line(not fresh_up and not t3_up and t8_up, "a new hero begins with no cage (%s); the level select's hero for floor 3 none (%s), for floor 8 his cage standing (%s)" % [fresh_up, t3_up, t8_up])

	# --- OFF AGAIN: the town as it plays today, for a hero up or not
	Town.CAGE_RISES = false
	loot.cage_up = false
	await M.go_to("town", "gate")
	await _secs(0.3)
	_line(M.town.cage == null and _shaft_items() == 2, "the switch off again, a hero not up: the town as it was (the look's shaft head, %d layers; town_cage %s)" % [_shaft_items(), M.town.cage])
	Town.CAGE_RISES = was
	print("CAGERIDE: %d checks, %d wrong %s" % [n, bad.size(), bad])


## THE FILM FOR HIS YES, as the game plays it with the switch on: the first ride (in the lair, the Fleshmancer dead and the cage
## down; into it; up into town through the hatch; out, and off across the hall), then a second (set down in the standing cage; out).
## Every frame of the two kept; what else the game draws between them (the way down again, the Fleshmancer struck dead) is not.
## The lines it prints are read by docs/mockups/town_cage/film_with_sound.sh: FRAMES (how many frames the game drew from the
## first one this looked at, so that the sound Godot recorded can be laid under the kept ones in step), KEEP (each run of frames
## kept), KEY (a kept frame for the contact sheet, and what is in it).
func film(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	h.walked = 5.0
	var was := Town.CAGE_RISES
	Town.CAGE_RISES = true
	M.loot.cage_up = false
	M.loot.morning = false
	var shaft := Vector2(20.5, 18.5)
	# (every frame the game draws is counted; those of the two rides are kept, in order)
	var drawn := [0]
	var kept := [0]
	var rolling := [false]
	var from := [0]
	var keep := func():
		if rolling[0]:
			M.get_viewport().get_texture().get_image().save_png(dir + "/f_%05d.png" % kept[0])
			kept[0] += 1
		drawn[0] += 1
	RenderingServer.frame_post_draw.connect(keep)
	var roll := func(on: bool):
		if on and not rolling[0]:
			from[0] = drawn[0]
		if not on and rolling[0]:
			print("CAGERIDE FILM KEEP %d %d" % [from[0], drawn[0] - 1])
		rolling[0] = on
	var key := func(what: String):
		print("CAGERIDE FILM KEY %d %s" % [maxi(0, kept[0] - 1), what])

	# THE FIRST RIDE
	await _lair()
	roll.call(true)
	await _secs(0.8)
	key.call("In the lair: the Fleshmancer dead, the cage down")
	await _ride_up()
	var cage = M.town.cage
	var ride = _rider()
	var ended := [false]
	cage.done.connect(func(): ended[0] = true)
	var told := {}
	var film: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(cage.DIR + "/film.json"))
	var lit := false
	var t := 0.0
	while not ended[0] and t < 15.0:
		await _frame()
		t += M.get_process_delta_time()
		if not lit and M._curtain.color.a <= 0.01:
			lit = true
			key.call("Up in town, first ride: no cage, the hatch shut")
		for j in film["jolts"]:
			if cage.state == "rising" and cage.frame >= int(j[0]) + 1 and not told.has(int(j[0])):
				told[int(j[0])] = true
				key.call("%s (the film's frame %d)" % [str(j[1]).left(1).to_upper() + str(j[1]).substr(1), int(j[0])])
		if cage.state == "rising" and cage._stepping and not told.has("step") and h.world.y > shaft.y + 0.55:
			told["step"] = true
			key.call("He steps out")
	await _secs(0.9)
	key.call("The cage stands in town")
	await _walk(Vector2(-1, 0), 0.6, 1.6, func(): return h.world.x <= shaft.x - 2.2)
	await _secs(1.0)
	roll.call(false)
	print("CAGERIDE FILM: the first ride's sounds: %s" % [ride.begun if ride != null else []])

	# A SECOND RIDE
	await _lair()
	roll.call(true)
	await _secs(0.8)
	key.call("Second ride: in the lair again")
	await _ride_up()
	t = 0.0
	while M._curtain.color.a > 0.01 and t < 3.0:
		await _frame()
		t += M.get_process_delta_time()
	await _secs(0.4)
	key.call("Second ride: no film, set down in the standing cage")
	await _secs(0.8)
	await _walk(Vector2(0, 1), 0.6, 1.6, func(): return h.world.y >= shaft.y + 1.05)
	await _walk(Vector2(-1, 0), 0.6, 1.6, func(): return h.world.x <= shaft.x - 2.2)
	key.call("And out of it")
	await _secs(1.0)
	roll.call(false)
	RenderingServer.frame_post_draw.disconnect(keep)
	print("CAGERIDE FILM FRAMES %d drawn, %d kept" % [drawn[0], kept[0]])
	Town.CAGE_RISES = was
