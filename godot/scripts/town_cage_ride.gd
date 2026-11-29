## THE FIRST RIDE UP INTO TOWN (the Build agent's, 29 Nov 2026; the wiring of town_cage.gd, the Art agent's, behind town.gd
## CAGE_RISES, off until his yes). His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when
## you ride the cage up from the fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the
## character rides up and steps out.  until that time, i dont want a cage in the main town.”
##   THE RULE: `loot.cage_up`, saved with the run (`cageUp`: save.gd, which also says how a save from before it is read). Until it
##     is set the town is laid with no cage, its hatch shut (main.gd _build: town.cage_up). COMING INTO TOWN BY THE CAGE (ways.gd _go,
##     the ride up from floor 5: main.gd go_to("town", "cage")) sets it; the first time, as the town is laid under the drawn curtain,
##     the cage's film is begun (town_cage.gd play, the curtain's time waited on the shut hatch first): the trap door opens, the cage
##     comes up with him in it, he steps out. When the film is done the save is written at once. Every other coming in by the cage is
##     as it was: he is set down in the standing cage. A new hero's loot begins with it unset.
##     It is set as he arrives, not as the film ends: the app put away in the film's four seconds and closed must not leave a hero
##     who has ridden up with no cage in his town. And it is set with CAGE_RISES off too (nothing is shown of it then), so that a
##     hero who rides up before the switch goes on has his cage standing after, and never the film late.
##   THE FILM'S SOUND: town_cage.gd plays none and tells each jolt as its frame comes; each is given a sound the game already has
##     (assets/sound; none is new), the lair's cage's and winch's own first (SOUNDS). Some are begun a moment after their jolt, so
##     that the blow recorded in them lands on the picture's (the times in their README, assets/sound/README.md, by frames of 30 a
##     second). Nothing the game has is two wooden leaves sliding in stone: that moment is silent (the Sound lane's, if wanted).
## Checked: check_cage_ride.gd (`--only=cageride`); filmed with its sound, `--only=cageride_film`.
extends Node

const Town := preload("res://scripts/town.gd")

## Each jolt's sounds (town_cage.gd `jolt(what, hard)`, film.json `jolts`): [the sound, how loud (1 its own), seconds after the jolt].
##   the cable snaps taut (frame 2): `f5_winch`, the lair's winch ("the winch runs wild": quiet for its first 25 frames, the brake
##     slipping at 26, the drum spinning, a crash at 58, the lever at 66), begun 0.3 s on: its drum spins as the cage's roof is first
##     seen (36) and for the whole rise, its crash is the landing (69), its lever the bounce (74 and the landing's hold).
##   a knock under the leaves (6): `slam`, low; and `cage_up` begun, the lair's cage's own ride up ("the gate slams at 10, it
##     lurches at 30, gone by 64"): its gate's slam is the harder knock (15), its lurch the cage's first sight (36), its rattle the
##     rise, gone as it lands (69).
##   a harder knock (15): `cage_up`'s own slam, begun on the first knock; nothing more.
##   the latch lets go (22): `trap_plate` (a plate's click).
##   (the leaves slide, 26 to 34: silent; the game has no such sound)
##   the leaves strike their stops (34): `slam`.
##   the catches are thrown in (66): `crank_gear` (iron set into iron).
##   the cage lands on its catches (69): `gate_fall` (the game's own stand-in for the cage's blows: game.ts stepShaft), and
##     `f3_chains`, low, for its cable slumping in loops.
##   its bounce lands (74): `slam`, lower; and `portcullis` ("its chain falling first, so the slam lands at about 0.5 s") begun
##     0.2 s on, as the gate begins to run back (80): its chain is the gate rattling, its slam the gate striking its stop (96).
##   the gate strikes its stop (96): `portcullis`'s own slam; nothing more.
const SOUNDS := {
	"the cable snaps taut": [["f5_winch", 0.5, 0.3]],
	"a knock under the leaves": [["slam", 0.3, 0.0], ["cage_up", 0.8, 0.0]],
	"a harder knock": [],
	"the latch lets go": [["trap_plate", 0.5, 0.0]],
	"the leaves strike their stops": [["slam", 0.8, 0.0]],
	"the catches are thrown in": [["crank_gear", 0.45, 0.0]],
	"the cage lands on its catches": [["gate_fall", 1.0, 0.0], ["f3_chains", 0.3, 0.0]],
	"its bounce lands": [["slam", 0.45, 0.0], ["portcullis", 0.5, 0.2]],
	"the gate strikes its stop": [],
}

var main
var sfx
var cage
## (the sounds begun a moment after their jolt, still to come: [seconds left, name, how loud]; for the checks, each sound begun:
## [the film's frame, its name])
var _due: Array = []
var begun: Array = []
var _over := false


## He has come into the town by the cage (main.gd go_to, the town laid and the curtain still drawn): the cage is up from now on;
## the first time, with CAGE_RISES on, its film. True if the film was begun.
static func arrive(m) -> bool:
	var first: bool = not m.loot.cage_up
	m.loot.cage_up = true
	if not first or not Town.CAGE_RISES or m.town == null or m.town.cage == null:
		return false
	var ride = new()
	ride.main = m
	ride.sfx = m.sfx
	ride.cage = m.town.cage
	ride.name = "CageRide"
	m.town.cage.add_child(ride)
	m.town.cage.jolt.connect(ride._jolt)
	m.town.cage.done.connect(ride._done)
	m.town.cage.play(m.hero, m.CURTAIN)
	return true


func _jolt(what: String, _hard: float) -> void:
	for s in SOUNDS.get(what, []):
		if float(s[2]) <= 0.0:
			_play(str(s[0]), float(s[1]))
		else:
			_due.append([float(s[2]), str(s[0]), float(s[1])])


func _play(what: String, vol: float) -> void:
	begun.append([cage.frame if cage != null else -1, what])
	if sfx != null:
		sfx.play(what, linear_to_db(vol))


func _process(dt: float) -> void:
	var left: Array = []
	for d in _due:
		d[0] -= dt
		if d[0] <= 0.0:
			_play(d[1], d[2])
		else:
			left.append(d)
	_due = left
	if _over and _due.is_empty():
		queue_free()


## The film is done: the cage stands (town_cage.gd show_after), and the save is written at once.
func _done() -> void:
	_over = true
	if main != null:
		main.save_now()
