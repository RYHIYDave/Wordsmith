## THE FIRST RIDE UP INTO TOWN (the Build agent's, 29 Nov 2026; the wiring of town_cage.gd, the Art agent's, behind town.gd
## CAGE_RISES, on at his yes, 29 Nov 2026, by 15:37). His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when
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
##   THE FILM'S SOUND: town_cage.gd plays none and tells each jolt as its frame comes (`jolt(what, hard)`). Each jolt is given a
##     sound the game already has (assets/sound; none is new) BY ITS KIND, read out of the words of its name (KINDS), so that the
##     film may be drawn again, its jolts more or fewer, earlier or later or told in other words, and nothing here changes; a
##     jolt of no kind known here is silent. The lair's cage's and winch's own recordings, and the gate's, have their blow some way
##     into them (assets/sound/README.md gives each one's frames, of 30 a second): those are begun ahead of the jolt they belong
##     to (LEADS), by the film's own list of its jolts (film.json, read as the film begins), so that the blow recorded lands on the
##     picture's. Nothing the game has is two wooden leaves sliding in stone: that moment is silent (the Sound lane's, if wanted).
##     No cable is drawn at any time (his word on the first pictures: “No cable before the ride”): the cage is driven up the
##     shaft's guides from under the floor, and the chains heard at the landing are the bridle chains on its roof.
## Checked: check_cage_ride.gd (`--only=cageride`); filmed with its sound, `--only=cageride_film` (docs/mockups/town_cage).
extends Node

const Town := preload("res://scripts/town.gd")

## A jolt's kind, by the words of its name (town_cage.gd `jolt(what, hard)`, film.json `jolts`): the first row all of whose words
## are in it. A name none fits is of no kind: silent.
const KINDS := [
	[["bounce"], "bounce"],
	[["cage", "lands"], "lands"],
	[["catches"], "catches"],
	[["harder", "knock"], "knock_hard"],
	[["knock"], "knock"],
	[["latch"], "latch"],
	[["leaves", "stop"], "leaves_stop"],
	[["gate"], "gate_stop"],
]
## What is begun on a jolt of each kind: [the sound, how loud (1 its own)].
##   knock, a knock under the leaves: `slam`, low; knock_hard, the harder one: `slam`.
##   latch, the latch lets go: `trap_plate` (a plate's click).
##   leaves_stop, the leaves strike their stops: `slam`. (Their slide before it: silent, the game has no such sound.)
##   catches, the catches thrown in: `crank_gear` (iron set into iron).
##   lands, the cage lands on its catches: `gate_fall` (the game's own stand-in for the cage's blows: game.ts stepShaft), and
##     `f3_chains`, low, for the bridle chains on its roof.
##   bounce, its bounce lands: `slam`, lower.
##   gate_stop, the gate strikes its stop: nothing begun here: `portcullis`'s own slam, begun ahead (LEADS).
const ON_JOLT := {
	"knock": [["slam", 0.3]],
	"knock_hard": [["slam", 0.45]],
	"latch": [["trap_plate", 0.5]],
	"leaves_stop": [["slam", 0.8]],
	"catches": [["crank_gear", 0.45]],
	"lands": [["gate_fall", 1.0], ["f3_chains", 0.3]],
	"bounce": [["slam", 0.45]],
}
## What is begun AHEAD of a jolt of a kind: [the sound, how loud, how many seconds ahead of the jolt's frame].
##   lands: `cage_up`, the lair's cage's own ride up ("the gate slams at 10, it lurches at 30, gone by 64"), 2.1 s ahead: its
##     rattle is the rise, gone as the cage lands (in the film as first drawn its gate's slam is the harder knock too, and its lurch
##     the cage's first sight); and `f5_winch`, the lair's winch ("the winch runs wild": quiet for its first 25 frames, the brake
##     slipping at 26, the drum spinning, a crash at 58, the lever at 66), lower, 58 frames ahead (the winch under the floor, unseen: no cable is drawn): its drum spins through the rise,
##     its crash is the landing, its lever the bounce.
##   gate_stop: `portcullis` ("its chain falling first, so the slam lands at about 0.5 s"), 0.5 s ahead: its chain is the gate
##     rattling back, its slam the gate striking its stop.
const LEADS := {
	"lands": [["cage_up", 0.8, 63.0 / 30.0], ["f5_winch", 0.5, 58.0 / 30.0]],
	"gate_stop": [["portcullis", 0.5, 0.5]],
}

var main
var sfx
var cage
## (what is begun ahead, still to come, earliest first: [the film's frame, the sound, how loud]; for the checks, each sound begun:
## [the film's frame, its name], and each jolt told: [its frame, its name, its kind or ""])
var _plan: Array = []
var begun: Array = []
var told: Array = []
var over := false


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
	ride._lay_plan()
	return true


static func kind_of(what: String) -> String:
	var w := what.to_lower()
	for k in KINDS:
		if (k[0] as Array).all(func(word): return w.contains(word)):
			return str(k[1])
	return ""


## What is begun ahead of its jolt, from the film's own list of them (film.json: `fps`, `jolts` [frame, name, how hard]): each on
## the frame its lead comes to, never before the film's first (a jolt too early for its lead: begun as the film begins).
func _lay_plan() -> void:
	_plan = []
	var film = JSON.parse_string(FileAccess.get_file_as_string(cage.DIR + "/film.json"))
	if not (film is Dictionary) or not (film.get("jolts") is Array):
		return
	var fps := float(film.get("fps", 30.0))
	var seen := {}
	for j in film["jolts"]:
		if not (j is Array) or j.size() < 2:
			continue
		var kind := kind_of(str(j[1]))
		# (a kind's lead once, on the first jolt of that kind)
		if seen.has(kind):
			continue
		seen[kind] = true
		for l in LEADS.get(kind, []):
			_plan.append([maxi(1, roundi(float(j[0]) - float(l[2]) * fps)), str(l[0]), float(l[1])])
	_plan.sort_custom(func(a, b): return a[0] < b[0])


func _jolt(what: String, _hard: float) -> void:
	var kind := kind_of(what)
	told.append([cage.frame, what, kind])
	for s in ON_JOLT.get(kind, []):
		_play(str(s[0]), float(s[1]))


func _play(what: String, vol: float) -> void:
	begun.append([cage.frame, what])
	if sfx != null:
		sfx.play(what, linear_to_db(vol))


func _process(_dt: float) -> void:
	if over or cage.state != "rising":
		return
	while not _plan.is_empty() and cage.frame >= int(_plan[0][0]):
		var p: Array = _plan.pop_front()
		_play(p[1], p[2])


## The film is done: the cage stands (town_cage.gd show_after), and the save is written at once.
func _done() -> void:
	over = true
	if main != null:
		main.save_now()
