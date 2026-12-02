## A NEW WORD SLOT'S MOMENT: A FILM FOR HIM (words.gd SLOT_MOMENT_LOOK; docs/story/slot_moment.md; pictures first): `--only=slotmoment
## --shots=<dir>`, on floor 1, the Warrior. The look is turned on for the run (`--look=0` leaves it off: the proof that with it off
## the game draws as before) and put back after. The rule is not here: the second slots' levels (20 in front, 30 behind,
## docs/gameplay/word_slots_later.md, Build's SLOTS_LATER) are faked for the run by the words' own table, and the moment is begun
## by main.gd slot_moment as Build will begin it. For each of `--levels=4,20,30` (all three unless named): the hero set at the
## level below with words in his slots and a word held that fits; a level gained, the news, the moment; every picture kept
## (<dir>/frames_<level>/00001.png ..., 30 a second with --fixed-fps 30); stills of the moment; then the gear screen's ATTACKS page
## with the new slots marked, with the held word in hand, and with it set in the Strike's (its mark gone, the others' kept).
extends RefCounted

const Words := preload("res://scripts/words.gd")

var M
var h
var dir := ""
var _grab_n := 0
var _grab_dir := ""
var _at := Vector2.ZERO
var _hold := true

## (each moment: the level, the words in front and behind of each of the three moves at the level below, and the word he holds)
const SETS := {
	4: {"front": [["power"], ["fire"], []], "behind": [[], [], []], "held": "swift"},
	20: {"front": [["fire"], ["frost"], ["poison"]], "behind": [["swift"], ["power"], ["twin"]], "held": "heavy"},
	30: {"front": [["fire", "heavy"], ["frost", "swift"], ["poison", "precise"]], "behind": [["swift"], ["power"], ["twin"]], "held": "lightning"},
}


## (every frame: he is held where the film stands him)
func _keep() -> void:
	if _hold and h != null:
		h.world = _at


func _grab() -> void:
	if _grab_dir == "":
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%05d.png" % [_grab_dir, _grab_n])


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name])


## The hero at level `lv` (the ring lit), the words of SETS[at] in his slots and its word held: the slots are the faked table's.
func _set_up(lv: int, at: int) -> void:
	var loot = M.loot
	var L = h.loadout
	var s: Dictionary = SETS[at]
	loot.level = lv
	loot.xp = 0.0
	loot.ring_lit = true
	loot.taught = true
	loot.points = 0
	loot.offer = ""
	loot.offered = ""
	loot.words = {s["held"]: 1}
	L.front = [[], [], []]
	L.behind = [[], [], []]
	loot.derive()
	for i in 3:
		for side in ["front", "behind"]:
			var g: Array = L.front[i] if side == "front" else L.behind[i]
			var want: Array = s[side][i]
			for k in mini(g.size(), want.size()):
				g[k] = want[k]
	L.refresh()
	loot.derive()
	loot.msgs.clear()
	h.life = h.max_life
	if M.get("slot_fresh") != null:
		M.slot_fresh.clear()
		M.slot_toast = {}


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var look_was: bool = Words.SLOT_MOMENT_LOOK
	Words.SLOT_MOMENT_LOOK = M._arg("look") != "0"
	var table_was: Dictionary = Words.data()["slotOpens"]
	# (THE RULE, faked for the pictures: the second in front at 20, the second behind at 30; Build's SLOTS_LATER makes it)
	Words.data()["slotOpens"] = {"front": [1, 20], "behind": [4, 30]}
	var levels: Array = [4, 20, 30]
	if M._arg("levels") != "":
		levels = Array(M._arg("levels").split(",")).map(func(v): return int(v))
	# (the floor's name and the monsters near him out of the way: the moment alone)
	var t := 0.0
	while not M._hud.floor_card.is_empty() and t < 6.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.world.distance_to(h.world) < 18.0:
			m.queue_free()
	h.unhurt = true
	# (the guide's first lessons, how to move, out of the way: he has walked)
	h.walked = 5.0
	_at = h.world
	M.get_tree().process_frame.connect(_keep)
	RenderingServer.frame_post_draw.connect(_grab)
	print("SLOTMOMENT: the look %s, the table %s" % ["ON" if Words.SLOT_MOMENT_LOOK else "OFF", str(Words.data()["slotOpens"])])
	for lv in levels:
		await _moment(int(lv))
	_grab_dir = ""
	_hold = false
	Words.data()["slotOpens"] = table_was
	Words.SLOT_MOMENT_LOOK = look_was
	print("SLOTMOMENT: %d pictures kept" % _grab_n)


func _moment(lv: int) -> void:
	var loot = M.loot
	var L = h.loadout
	_set_up(lv - 1, lv)
	await M._wait(0.8)
	var had := [L.front[0].size(), L.behind[0].size()]
	_grab_dir = "%s/frames_%d" % [dir, lv]
	_grab_n = 0
	DirAccess.make_dir_recursive_absolute(_grab_dir)
	await M._wait(0.5)
	await _snap("%d_0_before" % lv)
	# (a level gained: the game's own level-up, its news line, its offer of the held word)
	loot.gain_xp(loot.xp_to_next(loot.level) - loot.xp + 0.5)
	var side := "front" if L.front[0].size() > int(had[0]) else ("behind" if L.behind[0].size() > int(had[1]) else "")
	# (the held word's offer waits for the moment to be over: Build's to make so; here the gear screen is opened after it)
	var held: String = loot.offer
	loot.offer = ""
	# (with Build's SLOT_MOMENT on, the game's own level-up has begun it already)
	if side != "" and not Words.SLOT_MOMENT and M.has_method("slot_moment"):
		M.slot_moment(side)
	print("SLOTMOMENT %d: level %d, slots %s/%s -> %s/%s, the new one %s; said: %s" % [lv, loot.level, had[0], had[1], L.front[0].size(), L.behind[0].size(), side, " | ".join(PackedStringArray(loot.msgs.map(func(m): return str(m["text"]))))])
	# (stills along the moment, by its own clock: 3.4 s from the level gained)
	var marks := [[0.08, "1_flash"], [0.45, "2_opening"], [0.75, "3_flourish"], [1.6, "4_lit"], [3.1, "5_going"], [3.9, "6_after"]]
	var at := 0.0
	for mk in marks:
		await M._wait(float(mk[0]) - at)
		at = float(mk[0])
		await _snap("%d_%s" % [lv, mk[1]])
	await M._wait(0.5)
	_grab_dir = ""
	# the gear screen: the new slots marked
	M._inv.toggle()
	M._inv._press("tab", "attacks")
	await M._wait(0.4)
	await _snap("%d_7_gear_marked" % lv)
	# with the word held in hand: where it can go lit, as ever
	if held != "":
		M._inv._press("word", held)
		await M._wait(0.3)
		await _snap("%d_8_gear_word_in_hand" % lv)
		# set in the Strike's new slot: its mark gone, the others' kept
		var k: int = (L.front[0] if side == "front" else L.behind[0]).size() - 1
		M._inv._press("slot", [0, side, k])
		M._inv._word = ""
		await M._wait(2.4)
		await _snap("%d_9_gear_one_filled" % lv)
		print("SLOTMOMENT %d: %s set in the Strike's new slot (%s %d): Strike reads %s; marked still: %s" % [lv, held.to_upper(), side, k, str(L.r(0)["name"]), str(M.slot_fresh.keys()) if M.get("slot_fresh") != null else "-"])
	M._inv.toggle()
	await M._wait(0.4)
