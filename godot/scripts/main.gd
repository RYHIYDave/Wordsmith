## WORDSMITH IN GODOT: a new Warrior's game, as the TypeScript game has it. He begins in the TOWN (town.gd), its wordsmith
## asking for the Master Rune-stone; the stairs take him down to FLOOR 1 of the Crypt (its layout, its stone and its
## monsters the game's own: tools/godot_export.ts), where the fallen wordsmith lies with the stone; floor 1's gate takes
## him back up. What he carries, wears and knows goes with him (loot.gd); a floor is laid again, its monsters fresh, each
## time it is come into (game.ts enterDungeon).
##   Keys: WASD or the arrows to walk; the left button to strike, the right to whirl, Space to lunge; E to use; Q a flask;
##   I or Tab the gear screen (main.gd _inputs). A controller: the left stick; RT, LT, A; B to use; X a flask.
## Shot mode, for checking it without anyone at the keys:  godot --path godot -- --shots=<folder> [--only=loot|town]
## ANY FLOOR: a place is "town" or "floor<N>"; a floor's files are assets/floor<N>/ (tools/godot_export.ts <seed> <N>) and
## its look assets/looks/floor<N>.* (tools/godot_record.mjs <N>). THE WAYS ON (game/ways.ts; ways.gd): the stairwell that
## opens in the boss's hall when he dies, and the other floors' own ways down. `--place=floor3` begins there (to look at a
## floor); `--only=floors` pictures every floor that is in.
extends Node2D

const AltarRooms := preload("res://scripts/act1/altar_rooms.gd")
const DiagPage := preload("res://scripts/diag_page.gd")
const F10Walk := preload("res://scripts/act1/f10_walkways.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
## (THE DOOR WORDS: Chains, Siege, Toll and Crown burned into the Rim's door, more of their encounters on that level)
const DoorWords := preload("res://scripts/door_words.gd")
const GroundArt := preload("res://scripts/ground_art.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Sfx := preload("res://scripts/sfx.gd")
const Music := preload("res://scripts/music.gd")
const AudioOpts := preload("res://scripts/audio_opts.gd")
const FloorLayer := preload("res://scripts/floor_layer.gd")
const Stands := preload("res://scripts/stands.gd")
const Hero := preload("res://scripts/hero.gd")
const Iso := preload("res://scripts/iso.gd")

const Monsters := preload("res://scripts/monsters.gd")
const Monster := preload("res://scripts/monster.gd")
const Perils := preload("res://scripts/perils.gd")
const Hud := preload("res://scripts/hud.gd")
const Loot := preload("res://scripts/loot.gd")
const Inventory := preload("res://scripts/inventory.gd")
const Minimap := preload("res://scripts/minimap.gd")
const Temple := preload("res://scripts/temple.gd")
const KeyGate := preload("res://scripts/key_gate.gd")
## (FLOOR 2 LONGER, THE CELL ROW: cell_row.gd lay_floor)
const CellRow := preload("res://scripts/cell_row.gd")
## (FLOOR 4 LONGER, THE DIGGERS' BREACH: diggers_breach.gd lay_floor)
const DiggersBreach := preload("res://scripts/diggers_breach.gd")
const Furnace := preload("res://scripts/furnace.gd")
## (FLOOR 2'S WALL CLIMBERS, behind WALL_CLIMBERS: climbers.gd lays them)
const WhoLives := preload("res://scripts/who_lives.gd")
const Climbers := preload("res://scripts/climbers.gd")
const ChainedRare := preload("res://scripts/chained_rare.gd")
## (THE RIFT, another place torn open on the floor: rift.gd its look and its switch, rift_play.gd)
const Rift := preload("res://scripts/rift.gd")
const RiftPlay := preload("res://scripts/rift_play.gd")
var rift = null
const BellsAny := preload("res://scripts/act2/bells_any.gd")
const ShuffleVisit := preload("res://scripts/shuffle_visit.gd")
const QuestsOneFloor := preload("res://scripts/quests_one_floor.gd")
const NewFloor := preload("res://scripts/new_floor.gd")
## (the checks: the Bells made on an endless level whatever its luck, by this seed; less, the level's own luck)
var bells_seed := -1
const Fx := preload("res://scripts/fx.gd")
const Wakes := preload("res://scripts/wakes.gd")
const Shadows := preload("res://scripts/shadows.gd")
const Town := preload("res://scripts/town.gd")
## THE SAVED GAME (save.gd: main.ts writeSave, readSave; game.ts save, restore)
const Save := preload("res://scripts/save.gd")
const Words := preload("res://scripts/words.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const FoeWords := preload("res://scripts/foe_words.gd")
const PrizeCarry := preload("res://scripts/prize_carry.gd")
const Guide := preload("res://scripts/guide.gd")
const Look := preload("res://scripts/look.gd")
const Doors := preload("res://scripts/doors.gd")
const Props := preload("res://scripts/props.gd")
const Stairs := preload("res://scripts/stairs.gd")
const BossDoor := preload("res://scripts/boss_door.gd")
const Waypoint := preload("res://scripts/waypoint.gd")
const Traps := preload("res://scripts/traps.gd")

const FLOOR_DIR := "res://assets/floor1"
const Ways := preload("res://scripts/ways.gd")
const Sight := preload("res://scripts/sight.gd")
## (floor 10: the Swamp Colossus's stone, and his fight's check)
const F10Gate := preload("res://scripts/act1/f10_gate.gd")
const TownStairs := preload("res://scripts/town_stairs.gd")
const TOWN_DIR := "res://assets/town"
const HERO_DIR := "res://assets/heroes"
const MONSTER_DIR := "res://assets/monsters"
## (game.ts leave: the curtain drawn as he goes from one place to the next)
const CURTAIN := 0.35

## The dark round the edges of the screen (an approximation of render.ts's dark and vignette: the dungeon's deep, the
## town's lighter, VIGNETTE_TOWN), to be replaced by the game's own lighting. Under it, where a floor of the descent has no
## look of its own yet, the day's veil over everything (render.ts light: its tint at its `dark`).
const DARK := """
shader_type canvas_item;
uniform vec4 dark : source_color = vec4(0.02, 0.022, 0.03, 1.0);
uniform float deep = 0.82;
uniform vec4 veil_rgb : source_color = vec4(0.0, 0.0, 0.0, 1.0);
uniform float veil_a = 0.0;
void fragment() {
	vec2 p = (UV - vec2(0.5, 0.53)) * vec2(1.7778, 1.0);
	float v = smoothstep(0.32, 0.98, length(p)) * deep;
	float a = v + veil_a * (1.0 - v);
	vec3 c = a > 0.0 ? (dark.rgb * v + veil_rgb.rgb * veil_a * (1.0 - v)) / a : dark.rgb;
	COLOR = vec4(c, a);
}
"""
## THE DESCENT'S LIGHT (game/act1.ts ACT1_FLOORS light; render.ts light): out on the open ground the day, thin or none, the
## dusk deepening toward the Fen: how thick the veil over the world (`dark`), its colour, how strong the screen's darkened
## corners. (Its pool of light round the hero, 0.08 at most, is too faint to draw here.) Where a floor has its recorded look,
## the look's own dark is drawn.
const DESCENT_LIGHT := {
	6: {"dark": 0.03, "tint": [40, 30, 60], "vignette": 0.26},
	7: {"dark": 0.0, "tint": [30, 30, 60], "vignette": 0.26},
	8: {"dark": 0.03, "tint": [50, 24, 30], "vignette": 0.26},
	9: {"dark": 0.06, "tint": [30, 22, 40], "vignette": 0.3},
	10: {"dark": 0.1, "tint": [14, 10, 26], "vignette": 0.32},
}

var place := ""
var hero: Hero
var loot: Loot
var sfx: Sfx
## THE HEROES FOR SALE (shop.gd: the Warlock, the Tinkerer and the Brawler, bought in the app; PAID_HEROES off until his yes)
var shop: Node
var music: Music
var guide: Guide
var town: Town
var map: FloorMap
var _place: Node2D
var _monsters: Monsters
var _doors: Doors
var _stairs: Stairs
var _way: Waypoint
## THE WAYS: the deepest floor whose waypoint he has reached (game.ts wayDepth): the town's waypoint takes him back down to it.
## Under 6, the town's gate down the mountain is barred (town.gd).
var way_depth := 1
## ONE FLOOR IS ONE RUN (one_floor.gd ONE_FLOOR, off): the waypoint home at the floor's end (home_way.gd), null off a floor.
const OneFloor := preload("res://scripts/one_floor.gd")
var home_way = null
## (THE TOWN'S TALK, town_talk.gd: the talk one taps through, null but while one is up)
var talk = null
## (what of the town's lines the player has heard, list by list: town_talk.gd pick; kept with the stash)
var talk_said := {}
## (a floor left halfway, as the save has it, while it is being put back: floor_keep.gd; {} none)
const FloorKeep := preload("res://scripts/floor_keep.gd")
var kept_floor := {}
## THE DAILY FLOOR (daily/daily.gd, its switch off): the day's try while this game is one (daily/daily_run.gd), else null
const Daily := preload("res://scripts/daily/daily.gd")
var daily = null
## (THE SAVED GAME: written while he plays (never by the checks and shot modes, but the saved game's own); the run read back as
## the app opened, for what is put back once his town is laid out)
var saving := false
var _save_t := 0.0
var _restored := {}
## THE CLASS CARDS while they are up (their layer), and the mode the hero was made in (game/modes.ts: "normal" or "hardcore", kept
## in the save; what a death does in each is not in the port yet)
var _cards: CanvasLayer = null
## THE START SCREEN up over the game held behind it (title.gd), or null
var _title: CanvasLayer = null
## NORMAL OR HARDCORE for the next hero made: the class cards remember it (main.ts meta.mode), kept with the Lexicon
var next_mode := "normal"
## (A NEW HERO OVER A SAVED ONE: the game begun again from its save, the saved run dropped, with this hero, {cls, mode}; once. A TEST
## HERO, the level select's: {cls, trial: the floor})
const DemonHero := preload("res://scripts/heroes/demon.gd")
const SixHeroes := preload("res://scripts/heroes/six.gd")
static var new_hero := {}
## (A SAVE EACH, save.gd SAVE_EACH: another hero's own save made the one in play, the game begun again to bring him back as a save is
## brought back at the start: his class, carried over the begin-again; "" none)
static var carry_on := ""
## THE LEVEL SELECT'S TEST HERO (game.ts forTrial, trial): the floor he was made for (0: a hero of one's own). Never saved: a fall
## wakes him in town from `trial_file`, kept in memory as the game began again, never from the save; his Lexicon and stash his own.
var trial := 0
static var trial_file := {}
## THE PRACTICE ROOM (game.ts forPractice, practice): a seasoned throwaway hero in the arena, packs coming on and on; nothing there
## can kill him, nothing drops but life orbs, nothing is saved (practice.gd)
var practice := false
## THE BOSS DOOR (boss_door.gd, behind BossDoor.BOSS_DOOR): the practice room's door (null none), its list while it is up (a
## CanvasLayer, null none), and a boss's fight picked from it (boss_fight.gd, null none: there the hero can fall).
var practice_door = null
## THE TEST PAGE (test_page.gd TEST_PAGE): its board in the practice room (null none)
const TestPage := preload("res://scripts/test_page.gd")
var practice_board = null
var door_list = null
var boss_fight = null
## THE FIRST LEVELS' MOMENT: a move just opened with a level, {skill, t} (main.ts moveToast: the HUD's NEW MOVE and its plate's
## reveal), {} none
var move_toast := {}
## A NEW WORD SLOT'S MOMENT (words.gd SLOT_MOMENT_LOOK, off; docs/story/slot_moment.md): the slot just opened, {side, k, n, t}
## (the side, "front" or "behind"; k, the new slot's place on that side; n, how many that side has now; t, its age), {} none.
## After a new move's moment, never over it. And the slots opened and not yet filled, marked on the gear screen till a word is
## first set in one: {"<move>:<side>:<k>": true}: the hero's own (loadout.gd `fresh`: cleared where a word is set, loadout.gd put,
## and kept in the save with him).
var slot_toast := {}
## THE SECOND SLOTS LATER (words.gd SLOTS_LATER): the lines an old save's closed slot is told with, once, as he comes into town
## (save.gd restore_run, slot_lines), [] none.
var slot_note: Array = []
var slot_fresh: Dictionary:
	get:
		return hero.loadout.fresh if hero != null and hero.loadout != null else {}
	set(v):
		if hero != null and hero.loadout != null:
			hero.loadout.fresh = v
var hero_mode := "normal"
## NORMAL OR HARDCORE (game/modes.ts; game.ts die, wakes, wakeSave, losses; main.ts wake; ui/panels.ts drawDeath, wakeLine): his
## rulebook's “Every hero is made in one of two modes, picked at the start and kept for life.” A NORMAL hero who falls in a dungeon
## wakes in town as he went into that floor (`entry`), without what he found there and a quarter of the gold he carried in
## (NORMAL.goldShare, his “A quarter (Recommended)”), but with his level and what it brought; a HARDCORE hero is lost, the
## Lexicon and the stash kept for the next. Fallen, the screen darkens round him, then says what it cost (minimap.gd "death").
## `entry`: the run as he came into this floor ({} in town); `deaths`: the heroes lost (meta); `wake_note`: the line he wakes to.
var entry := {}
var deaths := 0
## THE CHALK ON THE START SCREEN'S WALL: the levels brought to their end by the heroes of this save, the lost ones' too (title_anew.gd chalk; meta).
var chalk := {}


## ENDLESS MODE (game/endless.ts; game.ts endless, endlessFloor, inEndless, nextEndless, power, tough, storyHere): past the last
## floor built, the floors already built again, chosen at random, each harder than the last, for as long as the hero lives. His
## words, 20 Oct 2026: “I’d like once you beat whatever the last level we have built, it picks a random leveled scaled up so you
## can go in an endless mode of harder and harder levels until you want to stop.  Or until you die?”; his picks: the waypoint “Pick
## up where you left off (Recommended)”, dying there “The hero too”, “10% more each level (Recommended)”, “All 15 floors” (now all
## twenty). `endless`: the endless level he has reached (0: not open to him yet; it opens as the last floor's way home is taken);
## `endless_floor` the floor it is; `in_endless` whether the floor he is on is it. On it the floor is as it is (its ground, pieces,
## monsters, boss, event), but its monsters as strong as its level's depth (one past the last floor, and one more for each level
## after: `endless_power`), and 10% more life and damage for each endless level before it (`endless_tough`); no story on it
## (`story_here`: no quest people or pieces, floor 5's temple open with no key-bearers, no fallen wordsmith, floor 1 without its
## lesson); every way on leads to the next; a death there is the hero's end, Normal or Hardcore. `best_endless` (the account's):
## the deepest endless level any hero of his has cleared.
const ENDLESS_GROW := 0.1
## (past this endless level its monsters grow more slowly: ENDLESS_GROW_PAST a level; his pick, "Soften it")
const ENDLESS_SOFT_FROM := 20
const ENDLESS_GROW_PAST := 0.03
const ENDLESS_WARN := "Hardcore"
const ENDLESS_CARD_MORE := 1.5
## (ONE LIFE, one_life.gd: whether this hero has been told of it; the floor he last rose on; a fall the game was closed on, to be
## asked of again: {place, depth, by, of}, {} none)
const OneLife := preload("res://scripts/one_life.gd")
const OneRun := preload("res://scripts/one_run.gd")
## (THE PORTAL RUN, behind its switch PORTAL_RUN, off: which place a level is, how strong: portal_run.gd; `portal` the hero's own of it)
const PortalRun := preload("res://scripts/portal_run.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
var portal := {}
## (THE HORDE, the floor's crowds, behind its switch HORDES, off: horde.gd)
const Horde := preload("res://scripts/horde.gd")
## (ONE RUN, one_run.gd: [a level past the last floor, the step of difficulty it was for him]: each level after it a step more)
var steps := [1, 1]
var one_told := false
var risen_on := ""
var fallen_run := {}
const ENDLESS_OPENS := "Endless mode is open: the waypoint leads to endless floors, each floor harder than the last. Hardcore."
const ENDLESS_OPENS_DELVE := "Endless mode is open: the waypoint leads to endless floors. Delve deeper at the gate in the Shaft's Rim for harder monsters, rarer gear and more magic find. Hardcore."
var endless := 0
var endless_floor := 0
var in_endless := false
var best_endless := 0
## DELVE DEEPER (his words, 25 Nov 2026: “I think I want endless to have a button that says delve deeper that makes the content
## harder and more rewarding.  It can't be reverted, so going to a harder difficulty is permanent.  You can stay on one difficulty
## as long as you want, but the deeper you go, the better the loot.  I want players to be able to fight the end end boss multiple
## times”; his picks: the button “At the Shaft's Rim (Recommended)”, the step “Medium (Recommended)”, the shards “Any boss, 1 in 3
## (Recommended)”). On, an endless level is no harder than the one before it: how hard is the hero's DEPTH (`delve`, from 1), raised
## only at the Shaft's Rim's record stone (town.gd "delve", asked twice: it is for good). Each step: its monsters a third stronger,
## life and damage (`tough`, on each step before), its finds as good as three endless levels deeper (`power`) and 15 more magic find
## (`mf`); the experience as its finds. The Tablet Shards stay the bosses' of floors 5, 10, 15 and 20 (his word, after picking “Any
## boss, 1 in 3”: “Wait no I want that to stay on just the 5,10,15, and 20 bosses”); the Warped Wordsmith may be fought again and
## again at the depth the hero can bear. `best_delve` (the account's): the deepest any of his heroes has gone. PICTURES FIRST: off
## until his yes to how it is shown (his word on the first pictures, the record stone used: “I think we can do better than that”).
##   HOW IT IS SHOWN, his words, 26 Nov 2026: “Maybe some sort of UI on the stone that shows the leaderboard for depth per class.  And
## a delve deeper button on the door?  So when you're putting in your words you can make the choice”; the leaderboard, his pick: “My
## bests now, online later (Recommended)”. So the depth is chosen at the Rim's gate, on its page where the words are burned in (DELVE
## DEEPER, pressed twice: inventory.gd _gate_side), and the record stone opens his deepest with each hero (`delve_best_by`, the
## account's, kept with the meta: inventory.gd _rec_side).
##   ON at his yes to its pictures (docs/mockups/delve/delve_door_and_stone.jpg), 26 Nov 2026: “Yes, and the first time you use the
## door, I’d like it to explain the delve and the door mechanics.  Or have a “speak to the wordsmith” to explain what’s going on”: the
## first time the gate's page opens the wordsmith says how the gate works, its words and the depth (inventory.gd _gate_help; `gate_taught`,
## the account's), and its ? says it again.
const DELVE := {"on": true, "tough": 4.0 / 3.0, "power": 3, "mf": 15.0, "confirm": 5.0}
var delve := 1
var best_delve := 1
## (each hero's deepest: class -> {"depth": the deepest depth he has delved to, "endless": the last endless level cleared at it}; the
## record stone's leaderboard)
var delve_best_by := {}
## THE RECORD STONE (record_page.gd): the deepest level beaten with each hero, {cls: level}, the player's for good: a hero who falls or is begun anew takes nothing of it away
## (save.gd meta `deepest`). Counted as a level's boss falls, on a level of the portal's alone. `deepest_new`: whose is new since the stone's page was last open.
var deepest := {}
var deepest_new := {}
## (the gate's DELVE DEEPER pressed once, waiting for the second press that delves: seconds left, by the clock, for the game stands
## still while the gate's page is open)
var _delve_ask_until := 0
var delve_ask: float:
	get:
		return maxf(0.0, float(_delve_ask_until - Time.get_ticks_msec()) / 1000.0)
	set(v):
		_delve_ask_until = Time.get_ticks_msec() + int(v * 1000.0) if v > 0.0 else 0


## Whether Delve Deeper is on (the switch, or `--delve=1` for its check and pictures).
func delve_on() -> bool:
	# (ONE RUN: the floors grow harder by themselves)
	if OneRun.on():
		return false
	return bool(DELVE["on"]) or _arg("delve") == "1"


## (DELVE DEEPER) The record stone used: once, what it does and that it is for good; again within DELVE.confirm seconds, the hero
## goes a depth deeper. Returns the line said.
func delve_deeper() -> String:
	if not delve_on() or endless <= 0:
		return ""
	if delve_ask <= 0.0:
		delve_ask = float(DELVE["confirm"])
		# (PERCENT_WORDS: percent_words.gd)
		var line := preload("res://scripts/percent_words.gd").say("Delve to Depth %d? Monsters gain another 33%% life and damage, and gear drops as if %d floors deeper. You cannot return to a lower depth. Press again to delve." % [delve + 1, int(DELVE["power"]) * delve])
		loot.say(line, Color("#7af8f0"))
		sfx.play("click")
		return line
	delve_ask = 0.0
	delve += 1
	best_delve = maxi(best_delve, delve)
	delve_note(0)
	var said := "Depth %d. The floors below are harder now, and richer." % delve
	loot.say(said, Color("#7af8f0"))
	sfx.play("power", linear_to_db(0.9))
	if hero != null:
		hero.kick(2.0)
		fx.float_text(hero.world.x, hero.world.y, "DEPTH %d" % delve, Color("#7fe8ff"))
	if town != null and town.rim_node != null:
		town.rim_node.depth = delve
		town.rim_node.show_state()
	if saving:
		Save.write(self)
	return said


## (DELVE DEEPER) His hero's record on the stone kept: a depth he is the first to reach with this hero, or `cleared` (an endless
## level) the furthest at the deepest he has been with him.
func delve_note(cleared: int) -> void:
	if not delve_on() or hero == null:
		return
	var cls := str(hero.cls)
	var r: Dictionary = delve_best_by.get(cls, {"depth": 0, "endless": 0})
	if delve > int(r["depth"]):
		r = {"depth": delve, "endless": cleared}
	elif delve == int(r["depth"]):
		r["endless"] = maxi(int(r["endless"]), cleared)
	delve_best_by[cls] = r


## (DELVE DEEPER) The magic find a depth gives, on an endless level.
func delve_mf() -> float:
	# (ONE RUN: a depth's, a third of it for each step)
	if OneRun.on():
		return float(DELVE["mf"]) / float(DELVE["power"]) * (OneRun.step(self) - 1) if in_endless else 0.0
	return float(DELVE["mf"]) * (delve - 1) if delve_on() and in_endless else 0.0
## (the run's own number, game.ts `seed`: which floor each endless level is, the same for the same hero and level)
var run_seed: int = randi()


## (act1.ts lastFloor) The last floor built: the deepest this copy has.
static func last_built() -> int:
	var n := 1
	while has_floor(n + 1):
		n += 1
	return n


## (endless.ts endlessPower) The depth an endless level's strength and finds are of.
func endless_power() -> int:
	# (DELVE DEEPER: by the hero's depth, not the level: each depth as three levels deeper)
	if delve_on():
		return last_built() + 1 + int(DELVE["power"]) * (maxi(1, delve) - 1)
	return last_built() + (OneRun.step(self) if OneRun.on() else maxi(1, endless))


## PACKS AS BIG AS THE GAME MAKES THEM (game.ts fillPack; defs.ts PACK_GROWTH, GATE_TWIN_PACKS). A floor's packs were laid at its
## own depth (assets/floorN/monsters.json: 5% bigger for each level past the first); on an endless level they are as big as its
## level has them (his pick, 20 Oct 2026: “Every floor, on into endless (Recommended)”, “5% each level (Recommended)”; held at
## double), and with Twin burned in at the gate or laid on the altar half as big again, rounded; the part of one over rounded up
## as often as it is. Each one more is one of its own pack's (not its leader, carrying nothing), laid near it, asleep.
const PACK_GROWTH := {"each": 0.05, "most": 2.0}
const GATE_TWIN_PACKS := 1.5
static func pack_growth(level: int) -> float:
	return minf(float(PACK_GROWTH["most"]), 1.0 + float(PACK_GROWTH["each"]) * (maxi(1, level) - 1))


## ENDLESS ANY LEVEL (his words, 23 Nov 2026: “I want these random encounters, (chained, stronghold, muffled bells, and royal cards)
## to show up in any level.  So it's more random.”): on an endless level of a floor outside the High City, one time in
## ROYAL_ENDLESS.level a share of its packs (`share`, as floor 16's, 12 of its 51) is touched by a royal, the Princess likeliest and the
## King least (`weights`); each of the pack wears its crest, and the last of it to fall drops its card (loot.gd). Returns how many packs.
const ROYAL_ENDLESS := {"on": true, "level": 2, "share": 0.25, "weights": {"princess": 4, "prince": 3, "queen": 2, "king": 1}}
var royal_seed := -1
func royal_packs(data: Dictionary) -> int:
	var d := int(map.depth)
	# (THE DOOR WORDS: Crown burned in, the royals' packs for sure and twice as many; on the High City's floors, their own royals
	# kept, a quarter more of its packs touched: door_words.gd)
	var crown: bool = DoorWords.burned(self, "crown") > 0
	var own: bool = d >= 16 and d <= 20
	if not bool(ROYAL_ENDLESS["on"]) or (own and not crown):
		return 0
	var rng := RandomNumberGenerator.new()
	if royal_seed >= 0:
		rng.seed = royal_seed
	# (A FLOOR BROUGHT BACK IS THE SAME FLOOR: on a visit with its number (an endless level is one), the royals' dice by it, so that a
	# game brought back onto the level touches the same packs: fix/visit-same, check_visit_same.gd)
	elif visit_seed >= 0:
		rng.seed = hash("royals %d %s" % [visit_seed, place])
	else:
		rng.randomize()
	if royal_seed < 0 and not crown and rng.randi_range(1, int(ROYAL_ENDLESS["level"])) != 1:
		return 0
	# (DOOR_ROLL, words.gd: a quarter x (1 + the roll), and on the High City's floors a quarter x the roll's hundredths: door_words.gd)
	var share: float = DoorWords.crown_share(self, own, float(ROYAL_ENDLESS["share"])) if crown else float(ROYAL_ENDLESS["share"])
	var packs := {}
	for m in data.get("monsters", []):
		if bool(m.get("boss", false)) or int(m.get("packId", -1)) < 0:
			continue
		var k := int(m["packId"])
		if not packs.has(k):
			packs[k] = []
		packs[k].append(m)
	var W: Dictionary = ROYAL_ENDLESS["weights"]
	var total := 0
	for r in W:
		total += int(W[r])
	var n := 0
	for k in packs:
		# (a pack a royal touches already, the High City's own, kept as it is)
		if (packs[k] as Array).any(func(o): return str(o.get("royal", "")) not in ["", "<null>"]):
			continue
		if rng.randf() >= share:
			continue
		var roll := rng.randi_range(1, total)
		var r := ""
		for q in W:
			roll -= int(W[q])
			if roll <= 0:
				r = q
				break
		for m in packs[k]:
			m["royal"] = r
		n += 1
	return n


## A FLOOR'S PACKS LAID ANEW EACH VISIT: the number this visit to `where` lays its packs by: the saved one, if the game was brought
## back onto this very floor; the one given (the checks); else a new one.
var _visit_kept := {}
func _visit_seed_for(where: String) -> int:
	if str(_visit_kept.get("place", "")) == where and int(_visit_kept.get("seed", -1)) >= 0:
		return int(_visit_kept["seed"])
	if visit_next >= 0:
		var s := visit_next
		visit_next = -1
		return s
	return randi() & 0x7fffffff


func grow_packs(data: Dictionary, level: int, rng: RandomNumberGenerator = null) -> int:
	# (THE PORTAL RUN: a floor laid as strong as another's number: its packs as big as that level's; fewer already, portal_run.gd suit)
	var twin: bool = FoeWords.foe_words_of(dungeon_words).has("twin")
	var g0 := pack_growth(int(map.depth))
	var g1 := pack_growth(level)
	if not twin and g1 <= g0:
		return 0
	var packs := {}
	var top := 0
	for m in data["monsters"]:
		top = maxi(top, int(m.get("id", 0)))
		var pid := int(m.get("packId", -1))
		if bool(m["boss"]) or pid < 0:
			continue
		if not packs.has(pid):
			packs[pid] = []
		packs[pid].append(m)
	var added := 0
	for pid in packs:
		var L: Array = packs[pid]
		var size := maxi(1, roundi(L.size() / g0))
		var tw := roundi(size * GATE_TWIN_PACKS) if twin else size
		var big := tw * g1
		var n := floori(big) + (1 if (rng.randf() if rng != null else randf()) < big - floorf(big) else 0) if big > tw else tw
		var from: Dictionary = L[L.size() - 1]
		var mid := Vector2.ZERO
		for m in L:
			mid += Vector2(float(m["x"]), float(m["y"]))
			if m.get("rarity") != "leader" and (m.get("carries", []) as Array).is_empty():
				from = m
		mid /= L.size()
		for i in range(L.size(), n):
			var d: Dictionary = from.duplicate(true)
			top += 1
			d["id"] = top
			var at := _free_near(mid + (Vector2(rng.randf_range(-1.6, 1.6), rng.randf_range(-1.6, 1.6)) if rng != null else Vector2(randf_range(-1.6, 1.6), randf_range(-1.6, 1.6))))
			d["x"] = at.x
			d["y"] = at.y
			d["carries"] = []
			d["seed"] = rng.randf() if rng != null else randf()
			data["monsters"].append(d)
			added += 1
	return added


## (endless.ts endlessTough) How much more life and damage its monsters have than its depth gives: 10% more on each after the first,
## up to Endless 20; past it, ENDLESS_GROW_PAST more on each (his pick, 25 Nov 2026, "Soften it": at 10% all the way, past Endless 30
## a level-50 hero died in seconds and past 50 a monster took minutes to kill, gear stopping at floor 20's; at 3%, Endless 30's
## monsters are about half as strong as they were, Endless 50's a seventh).
func endless_tough() -> float:
	# (DELVE DEEPER: a third more on each depth before, whatever the level)
	if delve_on():
		return pow(float(DELVE["tough"]), maxi(1, delve) - 1)
	var e := OneRun.step(self) if OneRun.on() else maxi(1, endless)
	return pow(1.0 + ENDLESS_GROW, mini(e, ENDLESS_SOFT_FROM) - 1) * pow(1.0 + ENDLESS_GROW_PAST, maxi(0, e - ENDLESS_SOFT_FROM))


## (endless.ts endlessName)
static func endless_name(level: int) -> String:
	# (ONE RUN: simply the next floor)
	if OneRun.on():
		return "Floor %d" % (last_built() + maxi(1, level))
	return "Endless %d" % maxi(1, level)


## (endless.ts endlessFloorFor) Which floor an endless level is: one of 1 to the last built, at random (the same for the same hero
## and level), never `prev`.
func endless_floor_for(level: int, prev: int) -> int:
	# (THE PORTAL RUN: dealt, not thrown for)
	if PortalRun.on() and not portal.is_empty():
		PortalRun.home(self, last_built() + level - 1)
		return PortalRun.floor_of(self)
	var from: Array = []
	for d in range(1, last_built() + 1):
		if d != prev:
			from.append(d)
	if from.is_empty():
		return 1
	var rng := RandomNumberGenerator.new()
	rng.seed = hash([run_seed, maxi(1, level), 0x5eed])
	return from[rng.randi_range(0, from.size() - 1)]


## (game.ts storyHere) Where the story and the quests are played: every floor but an endless level, and town.
func story_here() -> bool:
	return not in_endless and daily == null


## ENDLESS MODE'S FANFARE (endless_splash.gd; main.ts the panel 'endless', on the event endlessOpens): once he is in his town (as the
## game holds the splash's clock while its loading screen is up), the splash, then the card; the game waits under both.
var fanfare: CanvasLayer = null
## (the ending's own card while it is up: story_lines.gd ENDING_CARD)
var ending_card: CanvasLayer = null
func endless_fanfare() -> void:
	while _going:
		await get_tree().process_frame
	if fanfare != null:
		return
	# (THE ENDING'S OWN CARD, story_lines.gd ENDING_CARD: the story's ending on a card of its own, before endless mode's; once)
	if preload("res://scripts/story_lines.gd").ending_on_card() and preload("res://scripts/story_lines.gd").once(loot, "ending"):
		var el := CanvasLayer.new()
		el.layer = 45
		var ec := preload("res://scripts/ending_card.gd").new()
		ec.main = self
		ec.sfx = sfx
		ec.paras = preload("res://scripts/story_lines.gd").lines("ending")
		el.add_child(ec)
		add_child(el)
		ending_card = el
		sfx.process_mode = Node.PROCESS_MODE_ALWAYS
		get_tree().paused = true
		await ec.done
		el.queue_free()
		ending_card = null
		get_tree().paused = false
		sfx.play("click")
	# (ONE RUN: no other mode begins, so nothing to announce: the next floor waits)
	if OneRun.on():
		sfx.process_mode = Node.PROCESS_MODE_INHERIT
		return
	var layer := CanvasLayer.new()
	layer.layer = 45
	var s := preload("res://scripts/endless_splash.gd").new()
	s.main = self
	s.sfx = sfx
	layer.add_child(s)
	add_child(layer)
	fanfare = layer
	sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().paused = true
	s.done.connect(func() -> void:
		fanfare.queue_free()
		fanfare = null
		sfx.process_mode = Node.PROCESS_MODE_INHERIT
		get_tree().paused = false
		sfx.play("click"))


## (game.ts takeWay 'on' from the last floor) The last floor built beaten: the endless levels open to him; the waypoint takes him on.
func open_endless(from: int) -> bool:
	if endless > 0 or in_endless or from < last_built():
		return false
	endless = 1
	endless_floor = endless_floor_for(1, from)
	# (THE STORY'S LINES, the ending: between the last floor's "cleared" and endless mode's line; once)
	if not preload("res://scripts/story_lines.gd").ending_on_card():
		preload("res://scripts/story_lines.gd").say_once(loot, "ending", Loot.MSG_QUEST)
	if OneRun.on():
		steps = [1, 1]
		loot.say("The way goes on, deeper: %s." % OneRun.way_name(self), Color("#7af8f0"))
		return true
	loot.say((OneLife.ENDLESS_OPENS_DELVE if delve_on() else OneLife.ENDLESS_OPENS) if OneLife.on() else (ENDLESS_OPENS_DELVE if delve_on() else ENDLESS_OPENS), Color("#7af8f0"))
	return true


## (game.ts nextEndless) From an endless level, every way on: on to the next, another floor at random, never the one just beaten;
## 10% harder.
func next_endless() -> void:
	var was := endless
	best_endless = maxi(best_endless, was)
	delve_note(was)
	loot.cleared += 1
	endless = was + 1
	endless_floor = endless_floor_for(endless, map.depth if map != null else 0)
	in_endless = true
	loot.say("%s cleared" % endless_name(was), Color("#8af078"))
	go_to("floor%d" % endless_floor, "down" if endless_floor > 1 else "start")


## (game.ts takeWay, the town's waypoint) Back to the endless level he reached: his pick, “Pick up where you left off”. The words on
## the Rim's gate burned into it (game.ts enterDungeon: used up, for good; known in the Lexicon).
func go_endless() -> void:
	in_endless = true
	if at_last_hall():
		# (NO WAITING: laid under the light, as any level)
		if Ahead.cut:
			dungeon_words = []
			door_rolls = {}
			await _build("final", "start")
			_arrived()
			return
		go_final()
		return
	_burn_plan()
	await go_warp("floor%d" % endless_floor)


## (game.ts enterEndless) THE SHAFT'S RIM: in at the gate's panel, down to the endless level he has reached, as its waypoint takes
## him (the words on the gate burned into it).
func enter_endless() -> void:
	if endless <= 0:
		return
	in_endless = true
	if at_last_hall():
		go_final()
		return
	_burn_plan()
	go_to("floor%d" % endless_floor, "down" if endless_floor > 1 else "start")


func _burn_plan() -> void:
	dungeon_words = plan
	plan = []
	door_rolls = {}
	for w in dungeon_words:
		loot.learn(w)
		# (DOOR_ROLL, words.gd: each door word rolls its number as the door opens: door_words.gd)
		if Words.DOOR_ROLL and DoorWords.is_door(w) and not door_rolls.has(str(w)):
			door_rolls[str(w)] = DoorWords.roll()
	if not dungeon_words.is_empty():
		loot.say("Burned in: %s" % ", ".join(dungeon_words.map(func(w): return DoorWords.rolled(str(w), int(door_rolls[str(w)])) if door_rolls.has(str(w)) else str(Words.word(w)["name"]))), Color("#7af8f0"))


# --- THE SHAFT'S RIM (game/rim.ts; main.gd's part: its record stone as he comes in, the gate's words, the shards held) ---

## The words laid on the Rim's gate (game.ts plan): burned into the next endless level he goes into; and those burned into the one
## he is on (`dungeon_words`): every monster there carries them (FOE_WORDS), and they pay: +30% items, +25 rarity, +10% experience
## for each, likelier words (game.ts rollGear, dropLoot, gainXp: wordsWeight).
var plan: Array = []
var dungeon_words: Array = []
## (DOOR_ROLL, words.gd: each door word's roll as the door opened, 100 to 200, kept beside dungeon_words and gone with them; never
## saved, as they are not)
var door_rolls := {}
## The endless level his record stone was last cut to (game.ts rimSeen); the shards of the tablet held, the account's, bits 0 to 3
## (game.ts meta.quarters: the bosses of floors 5, 10, 15 and 20).
var rim_seen := 0
var quarters := 0
## (the wordsmith has said how the Rim's gate works, the first time its page opened: inventory.gd _gate_help; the account's)
var gate_taught := false
## (THE POTION SHOWN, potion_lesson.gd: whether this player has drunk the one it asks for; the account's, as the gate's; and the lesson itself)
var potion_told := false
## (HIT THE BELL TO BREAK OUT, once: act2/crier_fight_fx.gd; the account's too)
var bell_told := false
var potion_lesson = null
## (THE FIRST BURN SHOWN, burn_lesson.gd)
var burn_lesson = null
## (THE FIRST WORD AND THE FIRST MELD SHOWN, word_lesson.gd, meld_lesson.gd)
var word_lesson = null
var meld_lesson = null
## (THE FIRST HAND OF ROYAL CARDS SHOWN, hand_lesson.gd)
var hand_lesson = null
## (THE FIRST ROYAL CARD, royal_lesson.gd)
var royal_lesson = null
const PLAN_MAX := 3
## (ENDLESS_KEY, game/endless_key.ts) The shards lying on the floor (shards.gd); the landing at the Rim open for this hero, the four
## set in the bench (game.ts hero.finalOpen: open until he goes through and wins below).
var shards
var final_open := false


## (game.ts tabletDue) At the Shaft's Rim, the four held and the landing not yet open for him: the wordsmith can set them.
func tablet_due() -> bool:
	# (THE PORTAL RUN: the portal leads there: portal_run.gd)
	return place == "rim" and (quarters & 15) == 15 and not final_open and not PortalRun.on()


## (game.ts setTablet) THE FOUR SET IN THE BENCH: they burn (the art's moment), and as its flare goes up the shaft the landing opens.
## The tablet is used up (his pick, “Used up, collect again (Recommended)”): the account holds none after; the landing stays open for
## this hero until he goes through.
func set_tablet() -> void:
	if not tablet_due() or town == null or town.rim_node == null:
		return
	var R = town.rim_node
	quarters = 0
	final_open = true
	R.key = {"age": 0.0, "open": false}
	R.held = quarters_held()
	R.show_state()
	hero.kick(3.0)
	fx.float_text(hero.world.x, hero.world.y, "THE TABLET", Color("#7fe8ff"))
	sfx.play("power", linear_to_db(0.9))
	loot.say("The four shards are set in the bench. The landing opens.", Loot.MSG_QUEST)


## (game.ts enterFinal) Down through the open landing, into its light, to the bottom of the shaft.
func enter_final() -> void:
	if _going:
		return
	loot.say("Down into the light.", Loot.MSG_QUEST)
	go_final()


## (game.ts enterArena) THE BOTTOM OF THE SHAFT (final_arena.gd): an endless level to the rest of the game, its own place.
var in_final := false
var final_data := {}
var arena = null
func go_final() -> void:
	in_endless = true
	dungeon_words = []
	door_rolls = {}
	go_to("final", "start")
	sfx.play("portal")


## (game.ts comeToRim) Its record stone cut to the endless level he has reached, a notch for each, the newest glowing if any was cut
## this time; its trophies wall hung by the shards he holds.
func come_to_rim(R) -> void:
	var room: int = int(R.P["room"])
	var was := mini(rim_seen, room)
	R.notches = mini(endless, room)
	R.fresh = endless > rim_seen
	R.reached = endless
	R.best = best_endless + 1 if best_endless > 0 else 0
	R.depth = delve if delve_on() else 0
	R.held = quarters_held()
	if R.fresh:
		sfx.play("notch", linear_to_db(0.9))
		if R.notches > was:
			loot.say("A notch is cut in the record stone: %s." % (endless_name(endless).to_lower() if OneRun.on() and not PortalRun.on() else endless_name(endless)), Color("#7af8f0"))
	rim_seen = endless
	R.show_state()


## (game.ts quartersHeld) Which of the four shards he holds.
func quarters_held() -> Array:
	return [0, 1, 2, 3].map(func(k): return (quarters & (1 << k)) != 0)


## (game.ts planProblem) Why a word cannot be laid on the gate, or "".
func plan_problem(w: String) -> String:
	if int(loot.words.get(w, 0)) <= 0:
		return "You have no spare word of this kind"
	if plan.size() >= PLAN_MAX:
		return "The gate takes %d runes at most" % PLAN_MAX
	if plan.has(w):
		return "The gate already holds the %s rune" % str(Words.word(w)["name"]).to_upper()
	var why: String = FoeWords.lay_problem(plan, w, "level")
	return "The gate already holds a rune with the same effect" if why == "A rune with the same effect is already burning" else why


## (game.ts planWord) Lay a spare word on the gate: used up when he steps in.
func plan_word(w: String) -> String:
	var why := plan_problem(w)
	if why != "":
		return why
	loot.words[w] = int(loot.words[w]) - 1
	plan.append(w)
	sfx.play("word")
	return ""


## (game.ts unplanWord) Take a word back off the gate (free until the dungeon is entered).
func unplan_word(i: int) -> void:
	if i < 0 or i >= plan.size():
		return
	var w: String = plan[i]
	plan.remove_at(i)
	loot.words[w] = int(loot.words.get(w, 0)) + 1
	sfx.play("click")


## (game.ts wordsWeight(dungeonWords)) How many words are burned into the dungeon he is on (a melded or ranked word two).
func burned_weight() -> float:
	return float(FoeWords.words_weight(dungeon_words)) if not dungeon_words.is_empty() else 0.0


## (game.ts spawn under ENDLESS) What an endless level does to its monsters, against the floor's own (the records are its depth's):
## life as its level's depth (a boss's by its own rule) times `tough`, damage the same, experience by its depth; words as many as
## its level's depth gives an elite (two) and a guardian (three), drawn from all there are.
func endless_strength(depth: int) -> Dictionary:
	var P := float(endless_power())
	# (DELVE DEEPER: life and damage as at the first endless level, times its depth's `tough`; experience by its finds' depth)
	return strength_at(depth, float(last_built() + 1) if delve_on() else P, endless_tough(), P)


## What a floor laid at `depth` is made to be as strong as depth `S` is, times `T`, its experience depth `P`'s (upward on an endless
## level; either way on a level of the portal's: portal_run.gd strength).
func strength_at(depth: int, S: float, T: float, P: float) -> Dictionary:
	var D := float(maxi(1, depth))
	var L: Dictionary = Words.data().get("depthScale", {"life": 0.35, "dmg": 0.22})
	var life := func(d: float) -> float: return 1.0 + float(L["life"]) * (d - 1.0)
	var dmg := func(d: float) -> float: return 1.0 + float(L["dmg"]) * (d - 1.0)
	return {"life": life.call(S) / life.call(D) * T, "boss": (1.0 + 0.4 * (S - 1.0)) / (1.0 + 0.4 * (D - 1.0)) * T,
		"dmg": dmg.call(S) / dmg.call(D) * T, "xp": (1.0 + 0.25 * (P - 1.0)) / (1.0 + 0.25 * (D - 1.0)),
		"words": loot.words_found_at(20)}
static var wake_note := ""
## (he has just woken in town from a fall: no start screen)
var woke := false
var _fell_for := -1.0
var fall_lost := {}
## (THE TOWN'S STAIRS BLOCKED: that fall wakes him at floor 1's start, not in town: wakes_below)
var fall_below := false
var fall_depth := 0
## (the endless level he fell on, 0 on the story's floors: the death screen names it, as panels.ts drawDeath)
var fall_endless := 0
## (main.ts FALL_SEEN: how long he is seen falling before the screen says what it cost; a press after 0.4 s brings it at once)
const FALL_SEEN := 2.0
## (game/modes.ts NORMAL.goldShare)
const GOLD_SHARE := 0.25
## THE BOSS FOUGHT AGAIN (his idea, 15 Dec 2026: “If you die to a boss, I'd like you to spawn right outside the boss's room with the
## boss reset at full life, so you don't have to go through the entire level to fight the boss again.”). ON since 15 Dec 2026:
## asked what a death to a boss should cost, his pick: “A quarter of his gold (Recommended)”; shown its pictures for the first
## three bosses and asked, his pick: “Switch on, build the rest (Recommended)” (`--bossretry=1`, or `0`, for a run).
## On: a NORMAL hero who falls in a boss's fight (begun: the boss's gate fallen behind
## him, or out on the open ground the boss met: doors.gd boss_fight_begun) wakes just outside the boss's hall, not in town: his life
## and flasks full, what he found on the floor kept, the floor's dead still dead; the boss made again as the floor laid him (at his
## own place, at full life, asleep; his own rules' state new: monsters.gd remake), what he called up gone, his gate up; the cost,
## the share of the gold he carried into the floor that assets/boss_retry.json `goldShare` says (0 none). A HARDCORE hero is lost,
## and a hero on an endless level, as before. The bosses of RETRY_KINDS; the rest wake in town as before.
static var BOSS_RETRY := true
## (each put here only once its check has it right, every row: check_boss_retry.gd; not: floor 9's side bosses (an ordinary fall), the
## Warped Wordsmith (the bottom of the shaft is an endless level: a death there is the hero's end, as before))
const RETRY_KINDS := ["warden", "headsman", "amalgam", "chained", "fleshmancer", "unfinished", "queen", "cantor", "stag", "crier",
	"eye", "ratking", "scraper", "quill", "physician", "censor", "princess", "prince", "gqueen", "gking", "moth"]
## (for the check only: kinds tried before they are put among RETRY_KINDS: check_boss_retry.gd)
static var RETRY_TRY: Array = []
## (for the check only: what the search for where he wakes found, printed)
static var RETRY_DBG := false
## (where he wakes, kept clear: nothing living of the floor's that could see him within WAKE_CLEAR tiles of it, more than a sleeping
## monster's reach (monster.gd AGGRO 9: it wakes to one it sees so near), and nothing at all within WAKE_NEAR; looked for out from
## the spot, a tile at a time over the floor a body can stand on, up to WAKE_LOOK tiles)
const WAKE_CLEAR := 10.0
const WAKE_LOOK := 60
## (nothing of the floor's within WAKE_NEAR of it, seen or not)
const WAKE_NEAR := 4.0
## (the line of what it cost, said as he wakes: _wake_lines)
var _wake_say: Array = []
var _wake_wait := 0.0
## (THE WAY HE CAME: the spots on this floor he stood on with nothing of the floor's near enough to wake to him, newest last, a spot
## each CRUMB_EVERY s, CRUMB_GAP tiles apart, CRUMBS kept: where he wakes on a floor too crowded round the boss for a spot near
## him: _retry_wake)
const CRUMB_EVERY := 1.0
const CRUMB_GAP := 3.0
const CRUMBS := 80
var _crumbs: Array = []
var _crumb_t := 0.0
## (the fight begun: {spot: where he wakes, before: the ids of the monsters there were as it began}; {} none)
var retry := {}
## (fallen in a boss's fight, to be fought again: _fallen; death_info, death_done)
var fall_retry := false
## (the last floor he was on: game.ts `depth`, which is still that floor's while he is in town; a new game's is floor 1)
var last_floor := 1
## (the town's gate to be unbarred as he comes in sight of it, the next time the town is laid: the ride up from floor 5 with the
## Meldstone already given, game.ts takeWay 'up'; and whether he came into town through the gate, from floor 10)
var unbar_due := false
var came_in_gate := false
var _hud
var _loot: Loot
var _inv
## (TOUCH, for a phone: touch.gd)
var _touch = null
## (NO WAITING between his town and a level: portal_ahead.gd; null with its switch off)
var ahead = null
## (A GAME CONTROLLER: pad.gd) and whether one is being played with now (gamepad.ts PAD_USE.live): the prompts name its buttons
var _pad = null
var pad_live := false
## (what the hero and the town's people say: speech.gd)
var _speech = null
var _uniques = null
var _companions = null
var _foe = null
## (the small map top right, the large one and the pause panel: minimap.gd)
var _mini
## (THE AD REVIVE, ad_revive.gd: made only with its switch on; else null)
var _revive = null
var _veil: ColorRect
var _curtain: ColorRect
var _going := false
var _gate := {}
## (the place's recorded look, where it has one, and the hero's own pool of light it gave him)
var look: Look
var _hero_light: Node
## (the floor's ways on: ways.gd)
var ways: Ways
## (what he has seen of the floor: sight.gd)
var sight: Sight
## (floor 10's stone: act1/stone.gd; null elsewhere)
var stone = null
## (floor 10's way in to its boss, its look: act1/f10_gate.gd; null elsewhere or with it off)
var f10gate = null
## (floor 5's temple door, its chains and keys: temple.gd; null elsewhere)
var temple: Temple
## (FLOOR 2 LONGER, THE CELL ROW, on floor 2 laid longer with it: cell_row.gd; null elsewhere)
var cell_row = null
## (FLOOR 4 LONGER, THE DIGGERS' BREACH, on floor 4 laid longer with it: diggers_breach.gd; null elsewhere)
var breach = null
## (floor 5's two keybearers at the temple door, with KEY_HOLDERS_AT_GATE on: key_gate.gd; null elsewhere)
var key_gate = null
## (floor 3's furnace, its crank and the fire in the Chained One's way: furnace.gd; null elsewhere)
var furnace: Furnace
## (what the fight shows of a blow and of a word: fx.gd; a place's own)
var fx: Fx
## (the ground his moves leave: wakes.gd; a place's own)
var wakes: Wakes
## (FLOORS 6 TO 10 BESIDES THEIR FIGHTS: the quest line, what lies of it, the quest marks, floor 10's pillars: act1/quest610.gd,
## the hero's own and kept from place to place; the floor's strongholds: act1/holds.gd, its own)
var quest610
## (FLOORS 11 TO 15 BESIDES THEIR FIGHTS: the Crier's jar, the unstruck pages, the clapper: act2/quest1115.gd)
var quest1115
## THE CHAINED RARE, floors 2 to 5 and an endless level of floors 1 to 5 (chained_rare.gd): the floor's own, null where none.
## `chained_seed`: 0 or more, the same one in the same place each time (the checks); less, the floor's own luck.
var chained_rare = null
## (ENDLESS ANY LEVEL: every one laid on this level, chained_rare the first of them)
var chained_rares: Array = []
var chained_seed := -1
var _chained_mdata := {}
## (STRONGHOLDS ON ANY ENDLESS LEVEL: the floor's monsters, the altar rooms' waves made of their packs, kept until they are laid;
## the level's luck for them, or -1: act1/altar_rooms.gd)
var floor_mdata := {}
var altar_seed := -1
## A FLOOR'S PACKS LAID ANEW EACH VISIT (shuffle_visit.gd; his words, 3 Dec 2026: “Can I get a different seed for a level if I die
## or leave it?”, and “If the monsters and chests can be done easily that would be nice, then add the floors changing to the list for
## later”): each time he comes onto a floor, story or endless, its ordinary packs dealt out afresh among its ordinary pack spots, by
## the visit's own number; its map, bosses, keybearers, quest pieces and set rooms as they are. Gameplay, no look of its own: ON.
const SHUFFLE_EACH_VISIT := true
## NEW KINDS AND NEW WORDS EACH VISIT (shuffle_visit.gd; his question, 4 Dec 2026, “Will the monsters have different words?”, his pick
## “Yes, new words each visit (Recommended)”, and his next, “And different mob type as well”): with the deal, every pack it may move made
## anew by the visit's number: a kind (and its pack) of the floor's own for that kind of place, and new words from the level's own.
## Gameplay; their pictures the floor's own: ON. (`visit_roll`: the checks of the deal alone turn it off, check_shuffle_each_visit.gd)
const NEW_EACH_VISIT := true
var visit_roll := NEW_EACH_VISIT
## THE BOSSES' WORDS NEW EACH VISIT (shuffle_visit.gd bosses_anew; his words, 4 Dec 2026: “I want the boss's words to be randomized as
## well”): with the roll, every floor boss (story floors and endless levels) keeps his kind, place, fight and story and rolls new words
## from the level's own, as many as he had, his name, life, blows, pace, shield and carried word made by them as spawn makes a boss's.
## Gameplay, no look of its own: ON.
const BOSS_WORDS_EACH_VISIT := true
## (the visit's number and the floor it is of, kept with the run (save.gd `visit`), so that a game brought back onto that floor lays
## it as before; any other coming onto a floor rolls a new one. `visit_next`: the next visit's number, given (the checks), or -1;
## `visit_keep`: the saved one, {place, seed}, good for the first place laid after the game is brought back. `visit_lay`: what was
## dealt where: shuffle_visit.gd lay; `visit_mdata`, the monsters as dealt)
var visit_place := ""
var visit_seed := -1
## A FLOOR LAID NEW ON EACH VISIT (new_floor.gd; the queue's card "Lay a floor's map new on each visit (later)", his words, 3 Dec 2026:
## “If the monsters and chests can be done easily that would be nice, then add the floors changing to the list for later”; the plan:
## docs/design/floor_each_visit.md): each time he comes onto a floor, its map itself one of its several layings made as the game is
## built (tools/godot_new_floors.mjs, assets/newfloor/layouts.json), by the visit's own number; the floor that laying while he is on
## it, and kept with the visit in the save. PICTURES FIRST: off until his yes. Off, every floor is laid from today's files, as today.
## `--newfloor=1` (or `=0`) for a run.
## ON for floors 1 to 3 at his yes to the maps, 11 Dec 2026: “Yes, on; keep going (Recommended)”; `--newfloor=0` turns it off for a run.
## Floors 4 and 5's layings in the list too (the same day, “keep going”): with it on, they are laid one of four as floors 1 to 3 are.
static var NEW_FLOOR := true
## (the visit's number drawn as he came onto the floor, before its files were read: the packs are dealt by the same: -1, none)
var _visit_early := -1
var visit_next := -1
var visit_keep := {}
var visit_lay := {}
var visit_mdata := {}
## (FLOORS 16 TO 20 BESIDES THEIR FIGHTS: the clockwork songbird, the whole court, the captain's voice: act3/quest1620.gd)
var quest1620
## (QUEST PIECES NOT LEFT BEHIND: no way out of a floor while a quest piece lies on it: quest_guard.gd, QUEST_PIECE_GUARD)
var quest_guard
## (ACT 2, THE BELLS, the city floors' event: act2/bells.gd)
var bells
## (THE HIGH CITY, FLOOR 16: the Swan Gardens' nettle beds and her vine in the yew: act3/garden.gd)
var garden = null
## (THE HIGH CITY, FLOOR 17: the Masque's great ebony clock: act3/masque.gd)
var masque = null
## (THE HIGH CITY, FLOOR 18: the Glass Gallery's tall mirrors: act3/gallery.gd)
var gallery = null
## (THE HIGH CITY, FLOOR 19: the Keep's portcullises: act3/keep.gd)
var keep = null
## (FLOOR 20: the Quiet Tower's stair up to its top and its trapdoor down, shut while the Moth lives: act3/tower.gd)
var tower = null
var holds:
	get:
		return quest610.holds if quest610 != null else null


## Which floor a place is (0: the town).
static func depth_of(where: String) -> int:
	return int(where.substr(5)) if where.begins_with("floor") else 0


## THE FIVE WEAKEST FLOORS REMADE (his words, 25 Nov 2026: “And I'd like you to look at our level design, find the five weakest
## levels, and make changes”; his pick of the five and their changes, “Yes, these five (Recommended)”: floor 7 two side ledges and
## more fights on the trail; floor 1 more fights on its long corridors and a side crypt; floor 19 twice the fights, two more kinds
## and an armoury wing; floor 10 a second way across the fen and a sunken shrine; floor 8 a side cave and a high and a low way).
## PICTURES FIRST: off until his yes. On, each of these floors' files (and its recorded look) are its remade ones,
## assets/floor<N>v2/ and assets/looks/floor<N>v2.*, laid by the game's own map-maker (src/game/levels2.ts, tools/godot_export.ts,
## tools/godot_record.mjs); the place keeps its name ("floor7"). `--levels2=1` for the checks and pictures.
##   ON at his yes to their pictures (docs/mockups/levels/five_remade_sheet.jpg), 26 Nov 2026: “Yes, all five (Recommended)”.
const LEVELS2 := {"on": true, "floors": [1, 7, 8, 10, 19]}
static var levels2_arg := false

## FLOORS 7, 8 AND 10 LONGER (docs/gameplay/floors_1_to_10.md, cards 3, 4 and 5; his words, 30 Nov 2026: “The quarry is way too
## small of a level.  You aren’t in it long enough.  I could say that about most levels besides maybe the first”; his picks: floors
## “13–15 minutes (Recommended)”, and asked what to start next, “Longer floors 1–10”). Each its remade floor made longer by the
## game's own map-maker (src/game/longer_floors.ts), its packs half as many again, each of today's size along more road: 7, the
## Ledge Road's trail 15 legs to 31, and three LOOKOUTS at its turns (a wider ledge over the drop, no monster within 12 tiles, a
## chest; their dressing and the sky at each the art lane's, layout.json `lookouts`); 8, Echo Canyon's way 14 areas to 23, and a
## SECOND HOLLOW where the canyon turns across, a champion's pack in it; 10, the Sunken Fen's way 16 islands to 26, the Colossus's
## stone, jetty and fight untouched. PICTURES FIRST: each floor's own switch, off until his yes. On, the floor's files
## and its recorded look are assets/floor<N>v3/ and assets/looks/floor<N>v3*; its kills pay as THE FLOOR'S PAY HELD sets them
## (loot.gd PAY_HELD, which comes on with any of them). `--longer=7,8,10` (or any of them) for the checks and pictures.
## FLOOR 2 LONGER, WITH THE CELL ROW (docs/gameplay/cell_row_and_diggers_breach.md, card 6; his words, 30 Nov 2026: “Level 9 is
## absolutely the best level.  It's really big”, “I just like being in the levels for a while and getting a feel for them.”; and to
## the plan's films of the cell row: “Yes, build it in (Recommended)”): the prison's grounds five courtyards across and three deep,
## the yard at the far corner, and the condemned's block along the first row's north side, its cells' doors banging open as he
## passes, the turnkey and his four warders in the last room, his key opening the vault (cell_row.gd lay_floor). Its own switch,
## 2, off until his yes to its pictures; with it the cell row's look comes on (cell_row.gd CELL_ROW_LOOK). `--longer=2`.
## FLOORS 3 AND 5 LONGER (the same document, card 7; his words, 4 Dec 2026: “3 and 5 are easy.  Extend the stoker area, and the
## cultist area in floor 5”, and “No more cultists room after the door”, his pick then “Yes, after the door (Recommended)”): 3, the
## Chained One's pit, THE STOKER'S WAY, nine rooms more on the way to the Stoker's arena, its hall carved off the last of them; 5,
## the Fleshmancer's lair, THE CULT'S TEMPLE beyond the chained door five rooms longer, with three side ways, its packs the cult's
## own (dagger cultists and cultists), the way up to the door and the keybearers at the gate as today (their spots: layout.json
## `keyGate`, key_gate.gd). Each its own switch, off until his yes; `--longer=3,5` for the checks and pictures.
## FLOOR 4 LONGER, WITH THE DIGGERS' BREACH (the same document, card 8: “Bigger as card 7 (rooms, budget, span)”, and the diggers'
## breach a place of its own; his picks “13–15 minutes (Recommended)”, and, 4 Dec 2026, of what the lesser fleshmancer raises: “Isn't
## there a bigger ossuary golem type guy we can put there?  Two skeletons isn't really substantial”): the Ossuary's main way six rooms
## longer, its monster budget 1.6 times, one side way more; in the north wall of a room of its main way, the chapel's wall broken
## into the miners' drift, the pass-by and its watch, and the gallery where the lesser fleshmancer raises an Ossuary Golem out of the
## heap of bones and slides it, the tide of the dead coming out of the breach onto the main way until he falls, the miners' strongbox
## opening as he does (diggers_breach.gd lay_floor, minifm.gd `breach`; its look the art lane's, not yet seen by him). The boss and
## the lever gates as today. Its own switch, on at his yes to its pictures (4 Dec 2026: “Yes, put it in (Recommended)”); `--longer=4`.
## FLOOR 6 LONGER, THE BIGGER QUARRY (docs/gameplay/quarry_bigger.md; his words, 30 Nov 2026: “The quarry is way too small of a
## level.  You aren’t in it long enough.”; 7 Dec 2026: “Quarry back on (Recommended)”): the Unfinished Cut laid as three long reaches
## of the quarry joined by two bends, an S (src/game/act1_layout.ts planWinding), the spoil pit off the first reach, the stronghold's
## yard as today, THE CARVERS' FLOOR off the second bend (the half-cut golems in its walls, the foreman at its back on the cutting bed,
## his strongbox behind him: act1/quarry_carvers.gd), a lookout before the boss's cut; the Unfinished, his terrace and fight as today.
## Its pay held (loot.gd PAY_HELD). The switch the design calls LEVELS3. PICTURES FIRST: off until his yes; `--longer=6`.
const LONGER := {2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 10: true}
static var longer_arg := []
## (the checks' own: floors laid as today in a run whatever LONGER says, to set today's floor beside the longer one)
static var longer_off := []
## THE PRISON'S FLOORS OPENED UP: FEWER HALLWAYS, BIGGER ROOMS (his words, 9 Dec 2026: “I want less hallways and bigger rooms for
## these indoor levels.  The wall problem is still bothering me.  Give the player more room and less constriction.  Less time spent
## close to the front wall, more time in the "open".”). The walled floors 1, 3, 4 and 5 laid again by the game's own map-maker with
## its OPEN_ROOMS on (src/game/open_rooms.ts): rooms about three times the size (a side 17 to 27 tiles, from 7 to 14), fewer of them
## along the way so the walk to the stairs is about today's; most rooms next door to the last and BREACHED, the rock between knocked
## out along most of the side they share, the rest a short hallway (4 or 5 tiles, three wide) away; a great room's pillars in two
## rows down its length. The same fights (the budget, the packs, the bosses as today), the same pieces (the lever's gate, the room
## that locks, the side crypt, the Stoker's way and arena, the diggers' breach, the temple's door and its keybearers, the boss's
## halls). Floor 2, the prison's grounds, is laid as it is (its courtyards already open ground under the sky). PICTURES FIRST: off
## until his yes. On, each floor's files and its look are assets/floor<N>v4/ and assets/looks/floor<N>v4*, laid by tools/
## godot_export.ts, godot_record.mjs and (floor 1) godot_looks.ts with WS_OPEN_ROOMS=1. `--openrooms=1` for the checks and pictures
## (check_open_rooms.gd, `--only=openrooms`).
const OPEN_ROOMS := true
static var open_rooms_arg := false
## (its floors)
const OPEN_ROOMS_FLOORS := [1, 3, 4, 5]


## Whether floor `n` is laid opened up: its switch, or `--openrooms=1`; and its files there.
static func open_rooms_on(n: int) -> bool:
	return (OPEN_ROOMS or open_rooms_arg) and OPEN_ROOMS_FLOORS.has(n) and FileAccess.file_exists("res://assets/floor%dv4/layout.json" % n)


## THE LEDGE ROAD'S LOOKOUTS' LOOK (the art lane's: src/game/longer_floors.ts LOOKOUT_ART, src/art/lookouts.ts; his pick of 13 Oct
## 2026 for the Ledge Road, “Mostly one way, views at turns (Recommended)”). With floor 7 longer, each of its three lookouts dressed
## as a place to stop: a rail of bleached timber along its lip, a cairn, a viewing stone, its own pieces (a wind-bent pine; a cold
## hearth and a coil of rope; a streamer on the wind and the rail broken); under its lip the cliff's face falls into cloud and the
## sky opens, the town far below in it (look.gd _Sky `views`). Its recorded look is assets/looks/floor7v3_lookouts* (the pictures
## that are the same as floor7v3's are that look's own). PICTURES FIRST: off until his yes. `--lookouts=1` for the checks and pictures.
const LOOKOUT_ART := true
static var lookout_art_arg := false
## THE CITY TOWN CLEARED (his words, 3 Dec 2026, by 21:15: “Also it's kind of hard to get around in the city town.  Just a lot of
## stuff in the way and you can't get between the guy on the log and the mystic's shop”; by 21:17: “And there's issues with the
## ceiling and walls which I think got fixed in floor 11 that didn't get fixed in the town.  And the second waypoint is super
## awkward.”): the camp inside Vellum's gate laid and recorded with the web game's CITY_TOWN_CLEAR on (art/hub2_camp.ts): its
## houses toward the eye standing whole, roofs and all, seen through round him, as floor 11's (render/act2_walls.ts), not cut
## down with their roofs lying flat on the ground; what stood in his way moved, lanes two tiles wide at least to every service,
## the stash, the waypoint and the ways out; the way on into the city (drawn as a waypoint) out of the narrow street behind the
## carts. Its files assets/campclear/layout.json (tools/godot_camp_clear.ts) and assets/looks/campclear* (tools/godot_record.mjs
## camp --suffix clear). ON at his yes to its pictures (4 Dec 2026: “Yes, put it in (Recommended)”); off, the camp as it was.
## `--citytownclear=1` for the checks and pictures (check_city_town.gd, --only=citytown).
const CITY_TOWN_CLEAR := true
static var city_town_clear_arg := false
## (the checks' own: the camp laid as it was in a run whatever CITY_TOWN_CLEAR says, to set it beside the cleared one)
static var city_town_clear_off := false
## THE CITY TOWN'S MOMENTS: THE WORDS FLY HOME AND THE HILL STAIR UNCHAINED (moments 7 and 8 of docs/gameplay/city_town_moments.md;
## his words, 3 Dec 2026: “I'd like to get some ideas for the city town and, like the prison town, have moments that interact with
## the town to move the story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that
## stuff.  We don't have it for the city town.”; his pick of the note's four, 4 Dec 2026: “Our 4 picks (Recommended)”). In the back
## row of the camp's houses, between the mystic's caravan and the armourer's forge, an archway with a stair climbing away up the hill,
## the Order's black chains and pink seal across it until the Censor falls: city_stair.gd (moment 8). The first time home after
## floor 15, the city's words fly home over the camp, swirl round the wordsmith's ring and break the seal: words_home.gd (moment 7).
## From then on the stair takes him up to floor 16. PICTURES FIRST: ON at his yes to the pictures (5 Dec 2026: “Yes, that's it
## (Recommended)”); off, the camp as it was. `--citystair=1` for the checks and pictures while it was off (check_city_stair.gd,
## --only=citystair).
const CITY_MOMENTS_STAIR := true
static var city_moments_stair_arg := false
## (the checks' own: the camp laid without its hill stair in a run whatever CITY_MOMENTS_STAIR says, to set it beside the stair)
static var city_moments_stair_off := false
## THE CITY TOWN'S OTHER FOUR MOMENTS (the four left of the page City Town Moments; his words, 3 Dec 2026: “I'd like to get some
## ideas for the city town and, like the prison town, have moments that interact with the town to move the story and the levels
## around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it for the city town.”;
## the four live ones are the gate, the banner, the words and the hill stair): WATER IN THE CAMP (floor 12 beaten, the Rat King: a
## stone spout on a house front coughs, spits brown and runs clear), THE BREAD OVEN LIT (floor 13 beaten, the Palimpsest: a cold
## clay oven by the tents lit, smoke from its flue, loaves cooling), THE CARTS HAULED OPEN (the first time he walks toward the
## way on, before floor 11: the ropes cut, the carts roll aside, the way on lights only then), THE SHUTTERS THROWN OPEN (floor 14
## beaten, the Physician: the shuttered windows round the yard thrown open one after another, lamplight behind them):
## city_more.gd. ON at his yes to the film (10 Dec 2026: “Yes, put them in (Recommended)”); off, the camp as it was.
## `--citymore=1` on for a run (the checks and the film: check_city_more.gd, --only=citymore).
const CITY_MOMENTS_MORE := true
static var city_moments_more_arg := false
## (the checks' own: the camp laid without them in a run whatever CITY_MOMENTS_MORE says, to set it beside them)
static var city_moments_more_off := false
## (THE FLOOR'S PAY HELD's check: a `payHeld` given a place's records in memory as it is laid, {place: {from, old, new}}:
## check_pay_held.gd)
var pay_held_given := {}


## Whether floor `n` is laid longer: its own switch, or `--longer`.
static func longer_on(n: int) -> bool:
	if longer_off.has(n):
		return false
	return bool(LONGER.get(n, false)) or longer_arg.has(n)


## Whether any floor is laid longer (THE FLOOR'S PAY HELD comes on with the first of them: loot.gd pay_held_on).
static func any_longer() -> bool:
	for n in LONGER:
		if longer_on(int(n)):
			return true
	return false


## The name a place's files go by: "floor3v4" for a Prison floor opened up while OPEN_ROOMS is on, "floor7v3" for a longer floor
## while its switch is on, "floor7v2" for a remade floor while LEVELS2 is on, else the place's own.
static func files_of(where: String) -> String:
	# (A FLOOR LAID NEW ON EACH VISIT: the laying picked for this visit, named after today's files: new_floor.gd)
	return NewFloor.files(where, _files_today(where))


## The name a place's files go by as the floors are laid today (files_of, the laying of this visit aside).
static func _files_today(where: String) -> String:
	# (THE DESERT'S FIVE FLOORS, laid by their cards: desert.gd)
	if Desert.files(where) != "":
		return Desert.files(where)
	if where == "floor3" and ChainedShore.on():
		return ChainedShore.files()
	# (THE TROLLS' CITY, the Troll Chieftain's hall in the jungle, off: jungle/troll_city.gd)
	if where == "floor9" and TrollCity.ON and not PortalRun.another("tusk"):
		return TrollCity.FILES
	if where == "camp" and not city_town_clear_off and (CITY_TOWN_CLEAR or city_town_clear_arg) and FileAccess.file_exists("res://assets/campclear/layout.json"):
		return "campclear"
	if where.begins_with("floor") and where.substr(5).is_valid_int() and open_rooms_on(int(where.substr(5))):
		return where + "v4"
	if where.begins_with("floor") and longer_on(int(where.substr(5))) and FileAccess.file_exists("res://assets/%sv3/layout.json" % where):
		return where + "v3"
	if (bool(LEVELS2["on"]) or levels2_arg) and where.begins_with("floor") and (LEVELS2["floors"] as Array).has(int(where.substr(5))):
		if FileAccess.file_exists("res://assets/%sv2/layout.json" % where):
			return where + "v2"
	return where


## The name a place's recorded look goes by: its files' (files_of), or with THE LOOKOUTS' LOOK on (LOOKOUT_ART, `--lookouts=1`)
## and the Ledge Road laid longer, its look with the lookouts dressed, where it is recorded.
static func look_of(where: String) -> String:
	var f := files_of(where)
	if f == "floor7v3" and (LOOKOUT_ART or lookout_art_arg) and Look.has_look(f + "_lookouts"):
		return f + "_lookouts"
	return f


## The folder of a place's files.
static func dir_of(where: String) -> String:
	return TOWN_DIR if where == "town" else "res://assets/" + files_of(where)


## (THE CITY TOWN'S MOMENTS, CITY_MOMENTS_STAIR or `--citystair=1`) Whether the camp has its hill stair and its words flying home.
static func city_stair_on() -> bool:
	return not city_moments_stair_off and (CITY_MOMENTS_STAIR or city_moments_stair_arg)


## (THE CITY TOWN'S OTHER FOUR MOMENTS, CITY_MOMENTS_MORE or `--citymore=1`) Whether the camp has its spout, its oven, its carts
## across the street and its shutters, and their moments.
static func city_more_on() -> bool:
	return not city_moments_more_off and (CITY_MOMENTS_MORE or city_moments_more_arg)


## A place that is his town: the prison town, or the camp inside Vellum's gate (game/camp.ts).
static func is_home(where: String) -> bool:
	return where == "town" or where == "camp" or where == "rim"


## His town now: from floor 10 on, once he has come through into it, the camp inside Vellum's gate (game.ts campTown, wayDepth 11
## or more: his pick, “Yes, the camp from then on (Recommended)”); before, the prison town.
func home_place() -> String:
	# (THE PORTAL RUN: one town, always: portal_run.gd HOME)
	if PortalRun.home_name() != "":
		return PortalRun.home_name()
	# (THE ENDLESS TOWN, game.ts rimTown: once endless is open to him, his town is the Shaft's Rim: his pick, “Once endless opens”)
	if endless > 0 and FileAccess.file_exists("res://assets/rim/layout.json"):
		return "rim"
	return "camp" if way_depth >= 11 and FileAccess.file_exists("res://assets/camp/layout.json") else "town"


## Whether a floor's files are there.
static func has_floor(n: int) -> bool:
	return FileAccess.file_exists("res://assets/floor%d/layout.json" % n)


## A COPY NOT YET IMPORTED (his computer, 27 Nov 2026: a fresh download run before Godot had imported its pictures and sounds, the game
## all but empty: “floor 1 has nothing except torch glow”, “i dont think i heard an music or sounds at all”): said plainly, over
## everything, in place of a game that looks broken.
## WHERE HE IS SET DOWN, ALWAYS ON OPEN FLOOR (his words, 27 Nov 2026: “Coming back up the town from level 1 gets me stuck and I can't
## move”: by the top of the town's stairs, the spot the game gives, 1.1 tiles off the stair, fell on a tile something in the hall
## stands on): where an arrival's spot is not ground he may walk, the middle of the nearest tile that is.
func _open_floor_near(at: Vector2) -> Vector2:
	if map == null or map.walkable(floori(at.x), floori(at.y)):
		return at
	var best := at
	var bd := INF
	for r in range(1, 7):
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var tx := floori(at.x) + dx
				var ty := floori(at.y) + dy
				if not map.walkable(tx, ty):
					continue
				var c := Vector2(tx + 0.5, ty + 0.5)
				if c.distance_to(at) < bd:
					bd = c.distance_to(at)
					best = c
		if bd < INF:
			return best
	return at


## Floor 1's gate up to the town as he comes down the stairs: the opened floor's own (assets/floor1v4/gate.json) while floor 1 is
## laid opened up (OPEN_ROOMS), else today's (town/floor1_gate.json, tools/godot_town.ts).
func _floor1_gate() -> Dictionary:
	var own := dir_of("floor1") + "/gate.json"
	var path := own if FileAccess.file_exists(own) else TOWN_DIR + "/floor1_gate.json"
	return JSON.parse_string(FileAccess.get_file_as_string(path))


## (how far the gate's stairwell stands from today's, in the look's pixels: its daylight put out with the stairs caved in)
func _gate_shift() -> Vector2:
	var up := Vector2(float(_gate["up"]["x"]), float(_gate["up"]["y"]))
	return (Iso.to_screen(up.x, up.y) - Iso.to_screen(22.0, 130.625)) * 0.5


## Where he may be set down by floor 1's fallen stairs: the nearest place where his whole body fits clear of the rocks and from
## which the floor goes on (at least ROOMY tiles reached by walking), not a pocket of floor shut in by the heap.
const ROOMY := 200


func _clear_of_heap(at: Vector2) -> Vector2:
	if map == null:
		return at
	if map.fits(at.x, at.y, hero.RADIUS) and _reach(floori(at.x), floori(at.y)) >= ROOMY:
		return at
	var best := Vector2.INF
	for r in range(0, 14):
		var bd := INF
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var tx := floori(at.x) + dx
				var ty := floori(at.y) + dy
				var c := Vector2(tx + 0.5, ty + 0.5)
				if c.distance_to(at) >= bd or not map.fits(c.x, c.y, hero.RADIUS) or _reach(tx, ty) < ROOMY:
					continue
				bd = c.distance_to(at)
				best = c
		if bd < INF:
			return best
	return _open_floor_near(at)


## How many tiles of open floor are reached walking from (tx, ty), counted up to ROOMY.
func _reach(tx: int, ty: int) -> int:
	if not map.walkable(tx, ty):
		return 0
	var seen := {Vector2i(tx, ty): true}
	var todo: Array[Vector2i] = [Vector2i(tx, ty)]
	while not todo.is_empty() and seen.size() < ROOMY:
		var p: Vector2i = todo.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var q: Vector2i = p + d
			if not seen.has(q) and map.walkable(q.x, q.y):
				seen[q] = true
				todo.append(q)
	return seen.size()


func _not_imported() -> bool:
	if load("res://assets/hud/hud.png") == null:
		return true
	# (or imported from an older copy and not since: a new download unzipped over the old and run without Godot's editor, the
	# heroes' cards out of step with their numbers, the floors' new pictures missing. Run from the project's own files, each of a
	# few the game leans on is checked against what Godot last imported of it; a built app has no such files, and is never stale.)
	for f in IMPORT_SAMPLE:
		var src: String = "res://" + str(f)
		if not FileAccess.file_exists(src) or not FileAccess.file_exists(src + ".import"):
			continue
		var cf := ConfigFile.new()
		if cf.load(src + ".import") != OK:
			continue
		var dest := str(cf.get_value("remap", "path", ""))
		if dest == "":
			continue
		var md5_at := dest.get_basename() + ".md5"
		if not FileAccess.file_exists(md5_at):
			return true
		var told := FileAccess.get_file_as_string(md5_at)
		if not told.contains('source_md5="%s"' % FileAccess.get_md5(src)):
			return true
	return false


## (the files a stale or missing import shows in at once: the HUD, the heroes' cards, the title, floor 1, the title's music)
const IMPORT_SAMPLE := ["assets/hud/hud.png", "assets/heroes/cards-0.png", "assets/heroes/cards-1.png", "assets/title/ring.png",
	"assets/looks/floor1v2.png", "assets/music/music_title.ogg"]


func _say_not_imported() -> void:
	set_process(false)
	set_physics_process(false)
	set_process_input(false)
	set_process_unhandled_input(false)
	var cl := CanvasLayer.new()
	cl.layer = 100
	add_child(cl)
	var bg := ColorRect.new()
	bg.color = Color(0.05, 0.04, 0.09)
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	cl.add_child(bg)
	var l := Label.new()
	l.text = "This copy of Wordsmith has not been imported yet, or not since it was updated.\n\nClose it. In Godot's project list, click Wordsmith, then EDIT (not Run).\nWait for the import bar to finish (a few minutes the first time),\nthen press Play (F5)."
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.add_theme_font_size_override("font_size", 14)
	l.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	cl.add_child(l)


## A run of the tests (`--shots=`, the switches open) has the tests' own script in this one's place (main_tests.gd, which extends this): put on before anything is begun.
func _as_test() -> void:
	set_script(load("res://scripts/main_tests.gd"))
	set_process(true)
	set_process_input(true)
	_ready()


## (the tests: main_tests.gd)
func _shoot(_hero: Hero, _dir: String) -> void:
	pass


func _ready() -> void:
	if _arg("shots") != "" and get_script().resource_path == "res://scripts/main.gd":
		set_process(false)
		set_process_input(false)
		_as_test.call_deferred()
		return
	# (THE FRAME CAP, on at 60 on Android since 17 Dec 2026 (an iPhone, a computer, a --touch=1 check: none): frame_cap.gd)
	preload("res://scripts/frame_cap.gd").apply(self)
	# (THE CRESTS THAT READ, monster.gd CREST_FEW, on at 2: `--crestfew=0` for today's way, `1` or `3` for the others)
	# (THE MAGE PAINTED ANEW, baked_hero.gd MAGE_ANEW, off: --mageanew=1 on for a run)
	if _arg("mageanew") != "":
		BakedHero.MAGE_ANEW = _arg("mageanew") == "1"
	# (THE BRAWLER PAINTED ANEW, baked_hero.gd BRAWLER_ANEW, off: --brawleranew=1 on for a run)
	if _arg("brawleranew") != "":
		BakedHero.BRAWLER_ANEW = _arg("brawleranew") == "1"
	# (HIS LIGHT BEHIND HIM, hero.gd HERO_GLOW_BEHIND, off: --heroglowbehind=1 on for a run)
	if _arg("heroglowbehind") != "":
		preload("res://scripts/hero.gd").HERO_GLOW_BEHIND = _arg("heroglowbehind") == "1"
	if _arg("crestfew") != "":
		preload("res://scripts/monster.gd").CREST_FEW = int(_arg("crestfew"))
	# (THE BOSSES' DEATHS SEEN WHOLE, monster.gd BOSS_DEATHS, on at 3: `--bossdeaths=0` for today's way, `1` (held back) or `2` (laid clear))
	if _arg("bossdeaths") != "":
		preload("res://scripts/monster.gd").BOSS_DEATHS = int(_arg("bossdeaths"))
	# (THE KNIGHT-CAPTAIN IN A FRIEND'S CYAN, act3/quest1620.gd CAPTAIN_CYAN, on: `--captaincyan=0` for today's way)
	if _arg("captaincyan") == "1":
		preload("res://scripts/act3/quest1620.gd").CAPTAIN_CYAN = true
	elif _arg("captaincyan") == "0":
		preload("res://scripts/act3/quest1620.gd").CAPTAIN_CYAN = false
	# (THE HIDDEN DIAGNOSTICS PAGE, its switch on: the frame times and the picture counter sampled from the start: diag_page.gd)
	if DiagPage.on():
		add_child(DiagPage.Sampler.new())
	# (THE BOSS FOUGHT AGAIN, BOSS_RETRY: `--bossretry=1` for its check and film, `=0` off)
	# (THE PORTAL RUN: `--portalrun=1` turns it on, and RUN with it: portal_run.gd)
	PortalRun.begin(self)
	# (its portal is the painted wheel, and that stands only in the towns painted anew: both on with it; `--townanew=0`, `--portal=0` without)
	if PortalRun.on():
		TownAnew.TOWN_ANEW = true
		preload("res://scripts/portal.gd").PORTAL = true
	# (NO WAITING between his town and a level, on with it: portal_ahead.gd; `--portalahead=0` off, `=1` on)
	Ahead.AHEAD = PortalRun.on() and _arg("portalahead") != "0"
	if Ahead.AHEAD:
		ahead = Ahead.new()
		ahead.main = self
		add_child(ahead)
	# (ONE RUN, ONE LIFE: `--run=1` turns on both: one_run.gd)
	preload("res://scripts/one_run.gd").begin(self)
	# (HORDES: the way to the boss is a crowd: RUN turns it on, one_run.gd; `--hordes=1` alone on, `=0` alone off: horde.gd)
	if _arg("hordes") != "":
		Horde.HORDES = _arg("hordes") == "1"
	# (how many of a crowd stand at once is the phone's to say: `--crowdpace=0` as many as the floor has: crowd_pace.gd)
	if _arg("crowdpace") != "":
		Horde.Pace.ON = _arg("crowdpace") == "1"
	if _arg("onelife") != "":
		OneLife.ONE_LIFE = _arg("onelife") == "1"
	if _arg("bossretry") != "":
		BOSS_RETRY = _arg("bossretry") == "1"
	# (THE MONSTERS' TRUE FACINGS, facings.gd FACINGS: `--facings=1` for its checks and films, set before any figure is drawn)
	# (THE CULT ANEW: cult_anew.gd)
	if _arg("cultanew") == "1":
		preload("res://scripts/cult_anew.gd").CULT_ANEW = true
	if _arg("facings") == "1":
		preload("res://scripts/facings.gd").FACINGS = true
	elif _arg("facings") == "0":
		preload("res://scripts/facings.gd").FACINGS = false
	# (LEFT AND RIGHT: a blow counts on the side it is drawn on, facings.gd TRUE_HAND: `--truehand=1`)
	if _arg("truehand") != "":
		preload("res://scripts/facings.gd").TRUE_HAND = _arg("truehand") == "1"
	# (THE ALTAR'S WORDS IN ITS MONSTERS' NAMES, act1/holds.gd ALTAR_NAMES: `--altarnames=1` for its check and films)
	if _arg("altarnames") == "1":
		preload("res://scripts/act1/holds.gd").ALTAR_NAMES = true
	elif _arg("altarnames") == "0":
		preload("res://scripts/act1/holds.gd").ALTAR_NAMES = false
	# (THE STRONGHOLDS' DOORS ONE SEES OPEN, act1/hold_gate.gd, and the hint of the first one, act1/hold_hint.gd: `--strongdoor=1` or 0)
	if _arg("strongdoor") != "":
		preload("res://scripts/act1/hold_gate.gd").ON = _arg("strongdoor") == "1"
	# (THE HUD'S WORDS EDGED, hud.gd, off: `--hudwordsedged=1` for a run)
	if _arg("hudwordsedged") != "":
		Hud.HUD_WORDS_EDGED = _arg("hudwordsedged") == "1"
	# (THE PRISON'S DEAD ANEW, act1/dead2.gd DEAD_ANEW, off: `--deadanew=1` for a run)
	# (THE HOLD LIST, those whose new paint is not to be seen yet: hold_list.gd; `--holdlist=0` for whoever paints them)
	if _arg("holdlist") != "":
		preload("res://scripts/hold_list.gd").ON = _arg("holdlist") == "1"
	if _arg("deadanew") != "":
		preload("res://scripts/act1/dead2.gd").DEAD_ANEW = _arg("deadanew") == "1"
	# (THE KING'S KNIGHT'S LOW SWEEP, act3/kknight.gd KNIGHT_SWEEP: `--knightsweep=0` leaves him his cleave and his banner)
	if _arg("knightsweep") != "":
		preload("res://scripts/act3/kknight.gd").KNIGHT_SWEEP = _arg("knightsweep") == "1"
	# (THE OSSUARY GOLEM'S SKELETON HURL, act1/golem_hurl.gd GOLEM_HURL, off: `--golemhurl=1` for a run, with `--deadanew=1`)
	if _arg("golemhurl") != "":
		preload("res://scripts/act1/golem_hurl.gd").GOLEM_HURL = _arg("golemhurl") == "1"
	# (FLOOR 6'S UNFINISHED MADE AGAIN, act1/unfinished.gd UF2: `--uf2=1` for its films, set before any floor is laid)
	if _arg("uf2") == "1":
		preload("res://scripts/act1/unfinished.gd").UF2 = true
	elif _arg("uf2") == "0":
		preload("res://scripts/act1/unfinished.gd").UF2 = false
	# (THE SPLASH FROM THE LOADING SCREEN, splash.gd SPLASH_FROM_BOOT: `--splashfromboot=0/1`)
	if _arg("splashfromboot") == "1":
		preload("res://scripts/splash.gd").SPLASH_FROM_BOOT = true
	elif _arg("splashfromboot") == "0":
		preload("res://scripts/splash.gd").SPLASH_FROM_BOOT = false
	# (ON A COMPUTER THE WINDOW FITS THE SCREEN: opened maximized, its title bar and the taskbar given their room; the game fitted to
	# it as to any window (fit_screen). His words, 27 Nov 2026, the game opened 1920 by 1080 on his computer: “k it runs but the
	# aspect ratio is off”, asked how: “Cut off”. Not in the checks' runs, nor a phone's.)
	if not OS.has_feature("mobile") and DisplayServer.get_name() != "headless" and _arg("shots") == "" and _arg("only") == "" \
			and _arg("phone") == "" and _arg("upright") == "":
		# (A PLAIN WINDOW THAT FITS: his “it still doesnt fit.  please.  this has been days.  just fix it.  make it phone screen
		# sized.  anything.  just let me play my game”, 28 Nov 2026, after maximized and full screen both left its edges cut off
		# on his computer. A window of a phone's shape, a whole number of the game's own 480 by 270 to its size, the biggest of
		# them that fits inside the screen's room with its title bar, set there in its middle; not maximized, not full screen.
		# Alt+Enter or F11 still gives full screen and back: _input)
		_computer_window()
	if _not_imported():
		_say_not_imported()
		return
	# (THE FIVE WEAKEST FLOORS REMADE: `--levels2=1` for their checks and pictures, LEVELS2 off)
	levels2_arg = _arg("levels2") == "1"
	# (FLOORS 7, 8 AND 10 LONGER: `--longer=7,8,10`, those floors laid longer for a run; `--payheld=1` or `=0`, THE FLOOR'S PAY HELD
	# on or off for a run: loot.gd PAY_HELD)
	longer_arg = []
	for n in _arg("longer").split(",", false):
		longer_arg.append(int(n))
	# (THE PRISON'S FLOORS OPENED UP: `--openrooms=1`, floors 1, 3, 4 and 5 laid with bigger rooms and fewer hallways for a run)
	open_rooms_arg = _arg("openrooms") == "1"
	# (ONE FLOOR IS ONE RUN: `--onefloor=1` or `=2`, its two endings, `=0` off: one_floor.gd)
	if _arg("onefloor") != "":
		OneFloor.ONE_FLOOR = int(_arg("onefloor"))
	# (A FLOOR LAID NEW ON EACH VISIT: `--newfloor=1` or `=0`, the switch on or off for a run: new_floor.gd)
	NewFloor.on = NEW_FLOOR if _arg("newfloor") == "" else _arg("newfloor") == "1"
	# (THE CANYON WALLS ROUND, floors 6 to 10: `--canyonwalls=0` for a run without it: floor_map.gd ROUND_ROCK)
	if _arg("canyonwalls") != "":
		FloorMap.ROUND_ROCK = _arg("canyonwalls") == "1"
	# (THE CANTOR'S CHOIR, boss_shapes.gd: `--shape_cantor=0/1`, its switch off or on for a run)
	preload("res://scripts/boss_shapes.gd").read_args(_arg)
	# (THE QUARRY'S FOREMAN: `--foreman=1` his switch on for a run, act1/foreman.gd FOREMAN; on the carvers' floor, him himself)
	if _arg("foreman") == "1":
		load("res://scripts/act1/foreman.gd").FOREMAN = true
	Loot.pay_held_arg = int(_arg("payheld")) if _arg("payheld") != "" else -1
	# (THE LEDGE ROAD'S LOOKOUTS' LOOK: `--lookouts=1` on for a run)
	lookout_art_arg = _arg("lookouts") == "1"
	city_town_clear_arg = _arg("citytownclear") == "1"
	# (THE RANGER PAINTED ANEW: `--rangeranew=1` on for a run: hero.gd RANGER_ANEW)
	# (set either way: its setter tells the feather, tails.gd BARBS, which a new first value of its own would not)
	Hero.RANGER_ANEW = Hero.RANGER_ANEW if _arg("rangeranew") == "" else _arg("rangeranew") == "1"
	# (THE FEN'S WALKWAYS REMADE, floor 10: `--f10walk=1` on for a run, `=0` off: act1/f10_walkways.gd F10_WALKWAYS)
	F10Walk.arg = int(_arg("f10walk")) if _arg("f10walk") != "" else -1
	# (FLOOR 10'S WAY IN TO ITS BOSS: `--f10gate=1` on for a run, `=0` off: act1/f10_gate.gd F10_GATE)
	F10Gate.arg = int(_arg("f10gate")) if _arg("f10gate") != "" else -1
	# (THE CITY TOWN'S MOMENTS, the gatehouse's: `--citymomentsgate=1` on for a run: city_gate.gd CITY_MOMENTS_GATE)
	preload("res://scripts/city_gate.gd").arg = _arg("citymomentsgate") == "1"
	city_moments_stair_arg = _arg("citystair") == "1"
	# (THE CITY TOWN'S OTHER FOUR MOMENTS: `--citymore=1` on for a run: city_more.gd, CITY_MOMENTS_MORE)
	city_moments_more_arg = _arg("citymore") == "1"
	# (A HERO LEVEL FOR EVERY FLOOR: `--xpbylevel=1` the rule on for a run, `--xplevelshown=1` the floor's level on its card;
	# loot.gd XP_BY_LEVEL, XP_BY_LEVEL_SHOWN)
	Loot.xp_by_level_arg = int(_arg("xpbylevel")) if _arg("xpbylevel") != "" else -1
	Loot.xp_by_level_shown_arg = int(_arg("xplevelshown")) if _arg("xplevelshown") != "" else -1
	# (THE SECOND SLOTS LATER: `--slotslater=1` the rule on for a run, `=0` off: words.gd SLOTS_LATER)
	Words.slots_later_arg = int(_arg("slotslater")) if _arg("slotslater") != "" else -1
	# (the checks written for the Warrior's Whirlwind give him its talent; `--whirl1`, his one-spin Whirl as he starts: talents.gd)
	preload("res://scripts/talents.gd").checks_whirlwind = _arg("shots") != "" and _arg("whirl1") == ""
	# (SWIPE+HOLD AND THE PLAIN ROLL, off till he has tried it on his phone and said yes: `--swipehold=1` on for a run, `=0` off:
	# swipe_hold.gd; the trees read again with it, its talents in them)
	# (HIS TRY SWITCH in the pause panel, kept with the device: as he left it; the checks are not held to a choice kept on this
	# machine by an earlier one, and `--swipehold` is over it)
	# (SWIPE AND HOLD FOR EVERY HERO, off: `--swipeholdall=1` on for a run, or the test page's row; it takes the TRY row's place: aimed.gd SWIPE_HOLD_ALL)
	const AimedAll := preload("res://scripts/aimed.gd")
	# (THE TINKERER'S SALVO MADE ANEW, her clockwork dragons, off: `--tinkdragons=1` on for a run: aimed.gd TINK_DRAGONS)
	if _arg("tinkdragons") != "":
		AimedAll.TINK_DRAGONS = _arg("tinkdragons") == "1"
	if _arg("swipeholdall") != "":
		AimedAll.SWIPE_HOLD_ALL = _arg("swipeholdall") == "1"
	# (THE SIX NEW HEROES are played with it, so their switch turns it on with it: heroes/six.gd)
	elif _arg("heroes6") == "1":
		AimedAll.SWIPE_HOLD_ALL = true
	var sh_on: bool = AimedAll.SWIPE_HOLD_ALL or preload("res://scripts/swipe_hold.gd").at_start(_arg("swipehold"), _arg("shots") != "")
	if _arg("swipehold") != "" or sh_on:
		preload("res://scripts/swipe_hold.gd").on = sh_on
		preload("res://scripts/talents.gd").D = {}
		preload("res://scripts/talents.gd")._b2_tree = {}
	# (the big moves with the TRY row kept: `--aimed=1`)
	AimedAll.ON = AimedAll.SWIPE_HOLD_ALL if _arg("aimed") == "" else _arg("aimed") == "1"
	if AimedAll.SWIPE_HOLD_ALL:
		AimedAll.install()
	# (THE ROLL IS FREE, and what a talent turns it into: with SWIPE_HOLD_ALL; `--freeroll=0` off for a run, `=1` on: roll.gd FREE, free_roll.gd)
	preload("res://scripts/roll.gd").FREE = AimedAll.SWIPE_HOLD_ALL if _arg("freeroll") == "" else _arg("freeroll") == "1"
	# (DEFENCE IN EVERY TREE, off till his yes: `--deftal=1` on: talents.gd DEFENCE_TALENTS; the trees read again with it)
	if _arg("deftal") != "":
		preload("res://scripts/talents.gd").DEFENCE_TALENTS = _arg("deftal") == "1"
		preload("res://scripts/talents.gd").D = {}
	# (NIGHT IN THE TOWN AND ON FLOOR 1, night.gd: `--night=1` on for a run, `--night=0` off)
	if _arg("night") != "":
		preload("res://scripts/night.gd").on = _arg("night") == "1"
	# (THE TINKERER'S BUILDS, heroes/tinkerer_builds.gd: `--tbuilds=1` on for a run, the trees made again)
	if _arg("tbuilds") != "":
		preload("res://scripts/heroes/tinkerer_builds.gd").on = _arg("tbuilds") == "1"
		preload("res://scripts/talents.gd").D = {}
	# (THE TINKERER A TURRET HERO, heroes/tinkerer_turrets.gd: `--tinkturrets=1` on for a run)
	if _arg("tinkturrets") != "":
		preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS = _arg("tinkturrets") == "1"
		preload("res://scripts/heroes/tinkerer_turrets.gd").EYES_ON = _arg("tinkeyes") != "0"
		preload("res://scripts/talents.gd").D = {}
	# (THE DEMON, a hero of his own, off: `--demonhero=1` on for a run, then `--cls=demon`: heroes/demon.gd)
	if _arg("demonhero") != "":
		DemonHero.DEMON_HERO = _arg("demonhero") == "1"
	if _arg("demonanew") != "":
		DemonHero.ANEW = _arg("demonanew") == "1"
	# (THE SIX NEW HEROES, off: `--heroes6=1` on for a run, then `--cls=<id>`; `--heroes6open=1` none of them for sale: heroes/six.gd)
	if _arg("heroes6") != "":
		SixHeroes.HEROES6 = _arg("heroes6") == "1"
	# (THE NECROMANCER DESIGNED NEW, off: heroes/six_art.gd NECRO_NEW)
	preload("res://scripts/heroes/six_art.gd").NECRO_NEW = _arg("necronew") == "1"
	SixHeroes.OPEN = _arg("heroes6open") == "1"
	if _arg("sixshut") == "0":
		SixHeroes.SHUT = []
	SixHeroes.install()
	# (THE WARLOCK'S BUILDS, heroes/warlock_builds.gd: `--wbuilds=1` on for a run, the trees made again)
	if _arg("wbuilds") != "":
		preload("res://scripts/heroes/warlock_builds.gd").on = _arg("wbuilds") == "1"
		preload("res://scripts/talents.gd").D = {}
	# (THE BRAWLER'S BUILDS, heroes/brawler3.gd: `--bbuilds=1` on for a run, his tree made again)
	if _arg("bbuilds") != "":
		preload("res://scripts/heroes/brawler3.gd").on = _arg("bbuilds") == "1"
		preload("res://scripts/talents.gd")._b2_tree = {}
	# (THE GLOBE COMBO, heroes/brawler4.gd: `--globecombo=1` on for a run, his cards made again)
	if _arg("globecombo") != "":
		preload("res://scripts/heroes/brawler4.gd").on = _arg("globecombo") == "1"
		preload("res://scripts/talents.gd")._b2_tree = {}
	# (THE THREE DEFENCES, on at his yes: `--defence=0` to run without them: loot.gd DEFENCE_LAYERS)
	if _arg("defence") == "0":
		preload("res://scripts/loot.gd").DEFENCE_LAYERS = false
	# (THREE RINGS THAT CHANGE THE HOLD, OFF until his yes to the pictures: `--holdrings=1` turns them on for a run: hold_rings.gd)
	if _arg("holdrings") != "":
		preload("res://scripts/hold_rings.gd").ON = _arg("holdrings") == "1"
	# (THE FIFTEEN OF THE THREE DEFENCES, on at his yes: `--defuniques=0` to run without them dropping: loot.gd DEFENCE_UNIQUES)
	if _arg("defuniques") == "0":
		preload("res://scripts/loot.gd").DEFENCE_UNIQUES = false
	# (FIFTEEN MORE LEVELING UNIQUES, on at his yes: `--level2=0` to run without them dropping: loot.gd LEVEL2_UNIQUES)
	if _arg("level2") == "0":
		preload("res://scripts/loot.gd").LEVEL2_UNIQUES = false
	# (TWELVE LEVELING WEAPONS, on at his yes: `--level3=0` to run without them dropping: loot.gd LEVEL3_UNIQUES)
	if _arg("level3") == "0":
		preload("res://scripts/loot.gd").LEVEL3_UNIQUES = false
	# (THE FIFTEEN'S OWN PICTURES, on at his yes: `--defart=0` to run without them)
	# (THE STORM CLOUDS MADE AGAIN, on at his “All good”: `--clouds2=0` shows them as they were, fx_cloud.gd)
	# (THE NEW MELDS KEEP LEECH'S OWN DRAIN, on at his “All good”: `--leechsame=0` shows it as it was, fx_m52kit.gd)
	if _arg("leechsame") != "":
		preload("res://scripts/fx_m52kit.gd").LEECH_SAME = _arg("leechsame") == "1"
	# (THE MELDS USE THEIR WORDS' OWN LOOKS, on at his “All good”: `--wordsown=0` shows them as they were: fx_m52kit.gd OWN)
	if _arg("wordsown") != "":
		preload("res://scripts/fx_m52kit.gd").set_own(_arg("wordsown") == "1")
		preload("res://scripts/fx_m52kit.gd").LEECH_SAME = _arg("wordsown") == "1" if _arg("leechsame") == "" else _arg("leechsame") == "1"
	if _arg("clouds2") != "":
		preload("res://scripts/fx_cloud.gd").ON = _arg("clouds2") == "1"
	if _arg("defart") == "0":
		preload("res://scripts/loot.gd").DEFENCE_ART = false
	# (THE FIRST BURN, SHOWN AT THE ARMOURER: `--burntut=0` off for a run: loot.gd BURN_TUT)
	if _arg("burntut") != "":
		Loot.BURN_TUT = _arg("burntut") == "1"
	# (HIS CURSE THROWN, on at his yes to its pictures: `--curse=round` to run without it: heroes/warlock.gd CURSE_RANGED)
	if _arg("curse") == "round":
		load("res://scripts/heroes/warlock.gd").CURSE_RANGED = false
	_screen_start()
	_inputs()
	sfx = Sfx.new()
	add_child(sfx)
	shop = preload("res://scripts/shop.gd").new()
	add_child(shop)
	# (THE WORDS THE PAID HEROES UNLOCK: what is bought, kept by the words' rules)
	ClassWords.sync(shop)
	shop.changed.connect(func() -> void: ClassWords.sync(shop))
	shop.bought.connect(func(_c: String) -> void: ClassWords.sync(shop))
	music = Music.new()
	add_child(music)
	# (THE AUDIO OPTIONS, audio_opts.gd: the sliders' levels read back from the device's settings, with its switch on; `--audio=1`
	# turns it on for a run)
	if _arg("audio") != "":
		AudioOpts.AUDIO_OPTIONS = _arg("audio") == "1"
	AudioOpts.restore()
	# (QUEST ITEMS IN THEIR OWN GREEN, quest_look.gd QUEST_ITEM_LOOK, off: `--questlook=1` turns it on for a run)
	if _arg("questlook") != "":
		preload("res://scripts/quest_look.gd").QUEST_ITEM_LOOK = _arg("questlook") == "1"
	# (FLOOR 3'S FIRE A WALL, furnace.gd FIRE_WALL, on at his word of 15 Dec 2026: `--firewall=0` the fire as it was, sight passing)
	if _arg("firewall") != "":
		preload("res://scripts/furnace.gd").FIRE_WALL = _arg("firewall") == "1"
	# (THE CAVE-IN AND THE KEEP'S PORTCULLISES WALLS TO EVERYTHING, main.gd CAVE_SHUT, act3/keep.gd PORT_SHUT: `--caveshut=0`,
	# `--portshut=0` each as it was, for a run)
	if _arg("caveshut") != "":
		CAVE_SHUT = _arg("caveshut") == "1"
	if _arg("portshut") != "":
		preload("res://scripts/act3/keep.gd").PORT_SHUT = _arg("portshut") == "1"
	# (QUEST PIECES NOT LEFT BEHIND, quest_guard.gd QUEST_PIECE_GUARD, ON at his yes, 10 Dec 2026: `--questguard=0` turns it off for a run)
	if _arg("questguard") != "":
		preload("res://scripts/quest_guard.gd").QUEST_PIECE_GUARD = _arg("questguard") == "1"
	# (THE WAYPOINT HOME IS NEVER HELD, quest_guard.gd WAYHOME_OPEN, on at his word: `--wayhomeopen=0` sets it off for a run; and
	# A FOUND PIECE COMES WITH HIM, PIECES_COME, on at his pick of 13 Dec 2026: `--piecescome=0` sets it off for a run)
	# (THE NEW GUARDIAN'S OWN TOP, off: `--guardiantop=1` sets it on for a run: bars_by_figure.gd GUARDIAN_TOP)
	if _arg("guardiantop") != "":
		preload("res://scripts/bars_by_figure.gd").GUARDIAN_TOP = _arg("guardiantop") == "1"
	# (MOVE ON LEARN, on: `--moveonlearn=0` for the game as before: hero.gd MOVE_ON_LEARN; the CHANGE button's words, on: `--changereads=0`: inventory.gd)
	if _arg("moveonlearn") != "":
		preload("res://scripts/hero.gd").MOVE_ON_LEARN = _arg("moveonlearn") == "1"
	if _arg("changereads") != "":
		preload("res://scripts/inventory.gd").CHANGE_READS = _arg("changereads") == "1"
	# (A KEYBEARER'S NAME CLEAR OF THE OTHER'S LINE, off: `--keynameclear=1` sets it on for a run: monster.gd KEY_NAME_CLEAR)
	if _arg("keynameclear") != "":
		preload("res://scripts/monster.gd").KEY_NAME_CLEAR = _arg("keynameclear") == "1"
	# ("A THIRD", "A QUARTER" AS PERCENTAGES, on since the update of 20 Dec 2026: `--percentwords=0` sets it off for a run (read before this too, as the game
	# starts: percent_words.gd _static_init))
	if _arg("percentwords") != "":
		preload("res://scripts/percent_words.gd").PERCENT_WORDS = _arg("percentwords") == "1"
	# (THE CARDS TELL THE TRUTH, off: `--cardstrue=1` sets it on for a run: cards_true.gd (read before this too, its _static_init))
	if _arg("cardstrue") != "":
		preload("res://scripts/cards_true.gd").CARDS_TRUE = _arg("cardstrue") == "1"
	# (THE TALENTS DO WHAT THEIR CARDS SAY, off: `--talentstrue=1` sets it on for a run: talents_true.gd (read before this too))
	if _arg("talentstrue") != "":
		preload("res://scripts/talents_true.gd").TALENTS_TRUE = _arg("talentstrue") == "1"
	# (THE UNDO ASKS, on since the update of 20 Dec 2026: `--undoasks=0` sets it off for a run: talents_page.gd UNDO_ASKS)
	if _arg("undoasks") != "":
		preload("res://scripts/talents_page.gd").UNDO_ASKS = _arg("undoasks") == "1"
	# (MORE TOPS, on since the update of 20 Dec 2026: `--moretops=0` sets it off for a run: bars_by_figure.gd MORE_TOPS)
	# (LITTLE RED BARS over whoever is hurt, on: monster.gd RED_BARS; `--redbars=0` as before)
	if _arg("redbars") != "":
		preload("res://scripts/monster.gd").RED_BARS = _arg("redbars") == "1"
	if _arg("moretops") != "":
		preload("res://scripts/bars_by_figure.gd").MORE_TOPS = _arg("moretops") == "1"
	# (THE CHAINED ONE PAINTED ANEW, off: `--chainedanew=1`: chained_anew.gd CHAINED_ANEW)
	if _arg("chainedanew") != "":
		load("res://scripts/chained_anew.gd").CHAINED_ANEW = _arg("chainedanew") == "1"
	# (HIS NEW FIGHT, off: `--chainedfight=1`, which puts his new look on too: chained_fight.gd)
	if _arg("chainedfight") != "":
		load("res://scripts/chained_anew.gd").CHAINED_FIGHT = _arg("chainedfight") == "1"
		if _arg("chainedfight") == "1":
			load("res://scripts/chained_anew.gd").CHAINED_ANEW = true
	# (HIS SHORE, a graveyard of ships, off: `--chainedshore=1`, which puts his new fight on too: shore/ship_shore.gd)
	if _arg("chainedshore") != "":
		ChainedShore.SHORE = _arg("chainedshore") == "1"
		# (and the whole way to him before it: `--lastmooring=1`; its rats and its drowned men in the paint made for them)
		ChainedShore.WAY = ChainedShore.SHORE and _arg("lastmooring") == "1"
		if _arg("chainedshore") == "1":
			load("res://scripts/chained_anew.gd").CHAINED_ANEW = true
			load("res://scripts/chained_anew.gd").CHAINED_FIGHT = true
			preload("res://scripts/city_small.gd").CITY_SMALL_ANEW = true
			preload("res://scripts/act1/mountain_two.gd").MOUNTAIN_TWO_ANEW = true
	# (THE UNFINISHED'S OPENING MENDED, on since 21 Dec 2026 at his yes to its film: `--unfintro=0` sets it off for a run: act1/unfinished.gd UNF_INTRO_MENDS)
	if _arg("unfintro") != "":
		preload("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS = _arg("unfintro") == "1"
	# (THE UNFINISHED'S OPENING NOT PLAYED AGAIN ON A RETRY, on since 21 Dec 2026 at his yes to its film: `--unfnoreplay=0` sets it off for a run: act1/unfinished.gd UNF_NO_REPLAY)
	if _arg("unfnoreplay") != "":
		preload("res://scripts/act1/unfinished.gd").UNF_NO_REPLAY = _arg("unfnoreplay") == "1"
	# (THE WARDEN DRAWN ANEW, off: `--wardenredraw=1`: act1/warden2.gd)
	if _arg("wardenredraw") != "":
		preload("res://scripts/act1/warden2.gd").WARDEN_REDRAW = _arg("wardenredraw") == "1"
	# (WHERE A BOSS WILL STRIKE, SAID BY THE ROOM ITSELF, off: `--roomsigns=1`: room_signs.gd)
	# (AN ANSWER TO ONE WHO KEEPS AWAY, off: `--fromfar=1`: from_far.gd)
	if _arg("fromfar") != "":
		preload("res://scripts/from_far.gd").ON = _arg("fromfar") == "1"
	if _arg("roomsigns") != "":
		preload("res://scripts/room_signs.gd").ON = _arg("roomsigns") == "1"
	# (THE WARDEN WEARS THE PRISON, his new body and his new fight, off: `--wardenanew=1`: act1/warden_anew.gd)
	if _arg("wardenanew") != "":
		preload("res://scripts/act1/warden_anew.gd").WARDEN_ANEW = _arg("wardenanew") == "1"
	# (and his new entrance, off: `--wardenanewintro=1`: boss_cines/warden_anew.gd)
	if _arg("wardenanewintro") != "":
		load("res://scripts/boss_cines/warden_anew.gd").WARDEN_ANEW_INTRO = _arg("wardenanewintro") == "1"
	# (the Queen of glass and the Drowned Eye coming in with their new fights' bodies, off: boss_cines/gqueen_anew.gd, eye_anew.gd)
	if _arg("gqueenanewintro") != "":
		load("res://scripts/boss_cines/gqueen_anew.gd").GQUEEN_ANEW_INTRO = _arg("gqueenanewintro") == "1"
	if _arg("eyeanewintro") != "":
		load("res://scripts/boss_cines/eye_anew.gd").EYE_ANEW_INTRO = _arg("eyeanewintro") == "1"
	# (his entrance, off, and only with him drawn anew: `--wardenintro=1`: boss_cines/warden.gd)
	if _arg("wardenintro") != "":
		load("res://scripts/boss_cines/warden.gd").WARDEN_INTRO = _arg("wardenintro") == "1"
	# (THE BOSSES OF FLOORS 8 TO 19 PAINTED AGAIN, their entrances, the side bosses' arrivals, the city's small ones, all off: `--bossesanew=1` turns
	# them on, and each its own flag: anew.gd ROWS, WITH)
	preload("res://scripts/anew.gd").flags(_arg)
	if _arg("mothlight") == "1":
		load("res://scripts/act3/moth_anew_rig.gd").LIGHT = true
	# (THE PRINCE'S NEW FIGHT, act3/prince_fight.gd PRINCE_FIGHT, off: `--princefight=1` for a run; needs PRINCE_ANEW)
	if _arg("princefight") != "":
		preload("res://scripts/prince_anew.gd").PRINCE_FIGHT = _arg("princefight") == "1"
	# (THE HEADSMAN PAINTED ANEW, off till his yes: `--headsmananew=1`: headsman_anew.gd HEADSMAN_ANEW)
	if _arg("headsmananew") != "":
		preload("res://scripts/headsman_anew.gd").HEADSMAN_ANEW = _arg("headsmananew") == "1"
	# (HIS FIGHT, NEW, off, and only with him painted anew: `--headsmanfight=1`: headsman_fight.gd HEADSMAN_FIGHT)
	if _arg("headsmanfight") != "":
		load("res://scripts/headsman_fight.gd").HEADSMAN_FIGHT = _arg("headsmanfight") == "1"
	# (THE UNFINISHED'S NEW FIGHT, off: `--unfinishedfight=1`; with floor 6 painted anew: `--newfights=unfinished`: act1/unfinished_fight.gd)
	if _arg("unfinishedfight") != "":
		load("res://scripts/act1/unfinished_fight.gd").UNFINISHED_FIGHT = _arg("unfinishedfight") == "1"
	# (THE CRIER'S NEW FIGHT, off; it needs --crieranew=1: act2/crier_fight.gd)
	if _arg("crierfight") != "":
		load("res://scripts/act2/crier_fight.gd").CRIER_FIGHT = _arg("crierfight") == "1"
	# (THE PHYSICIAN'S NEW FIGHT, off: `--physicianfight=1`: physician_fight.gd)
	preload("res://scripts/physician_fight.gd").flags(_arg)
	# (BOSS INTROS ON A RETRY, off at his word: `--bossintrosretry=1` plays a boss's entrance whole on the game's own retry: boss_cine.gd)
	if _arg("bossintrosretry") != "":
		preload("res://scripts/boss_cine.gd").BOSS_INTROS_ON_RETRY = _arg("bossintrosretry") == "1"
	# (THE CANTOR'S ENTRANCE, ON: `--cantorintro=0` for a run without: boss_cines/cantor.gd)
	if _arg("cantorintro") != "":
		load("res://scripts/boss_cines/cantor.gd").CANTOR_INTRO = _arg("cantorintro") == "1"
	# (THE CRIER'S ENTRANCE, ON: `--crierintro=0` for a run without: boss_cines/crier.gd)
	if _arg("crierintro") != "":
		load("res://scripts/boss_cines/crier.gd").CRIER_INTRO = _arg("crierintro") == "1"
	# (THE PRINCESS'S ENTRANCE, off, held back, her pictures not in the game: boss_cines/princess.gd)
	if _arg("princessintro") != "":
		load("res://scripts/boss_cines/princess.gd").PRINCESS_INTRO = _arg("princessintro") == "1"
	# (THE PRINCE'S ENTRANCE, ON: `--princeintro=0` for a run without: boss_cines/prince.gd)
	if _arg("princeintro") != "":
		load("res://scripts/boss_cines/prince.gd").PRINCE_INTRO = _arg("princeintro") == "1"
	# (THE MIST WOLF'S FROZEN LAKE, off: `--wolfice=1`, with `--place=wolf_lake`: snow/wolf_lake.gd)
	if _arg("wolfice") != "":
		WolfLake.WOLF_ICE = _arg("wolfice") == "1"
	# (THE CARRION QUEEN'S ENTRANCE, ON: `--queenintro=0` for a run without: boss_cines/queen.gd)
	if _arg("queenintro") != "":
		load("res://scripts/boss_cines/queen.gd").QUEEN_INTRO = _arg("queenintro") == "1"
	# (WIND, FOG AND DARK PAINTED, in the Carrion Queen's fight anew and the end boss's: `--windanew=0` for a run as they were: wind_anew.gd)
	if _arg("windanew") != "":
		load("res://scripts/wind_anew.gd").WIND_ANEW = _arg("windanew") == "1"
	# (THE FLESHMANCER'S ENTRANCE, ON: `--fleshintro=0` for a run without: boss_cines/fleshmancer.gd)
	if _arg("fleshintro") != "":
		load("res://scripts/boss_cines/fleshmancer.gd").FLESH_INTRO = _arg("fleshintro") == "1"
	# (THE PHYSICIAN'S ENTRANCE, ON: `--physicianintro=0` for a run without: boss_cines/physician.gd)
	if _arg("physicianintro") != "":
		load("res://scripts/boss_cines/physician.gd").PHYSICIAN_INTRO = _arg("physicianintro") == "1"
	# (THE CENSOR'S ENTRANCE, ON: `--censorintro=0` for a run without: boss_cines/censor.gd)
	if _arg("censorintro") != "":
		load("res://scripts/boss_cines/censor.gd").CENSOR_INTRO = _arg("censorintro") == "1"
	# (THE RAT KING'S ENTRANCE, off till his yes: `--ratkingintro=1`: boss_cines/ratking.gd)
	if _arg("ratkingintro") != "":
		load("res://scripts/boss_cines/ratking.gd").RATKING_INTRO = _arg("ratkingintro") == "1"
	# (THE DROWNED EYE'S ENTRANCE, off till his yes: `--eyeintro=1`: boss_cines/eye.gd)
	if _arg("eyeintro") != "":
		load("res://scripts/boss_cines/eye.gd").EYE_INTRO = _arg("eyeintro") == "1"
	# (HIM PAINTED AGAIN, off: `--eyeanew=1`: act1/eye_anew.gd)
	if _arg("eyeanew") != "":
		load("res://scripts/act1/eye_anew.gd").EYE_ANEW = _arg("eyeanew") == "1"
	# (its pictures read ahead; `--eyeahead=0` for a run without, to time it)
	if _arg("eyeahead") != "":
		load("res://scripts/boss_cines/eye.gd").READ_AHEAD = _arg("eyeahead") == "1"
	# (THE QUEEN OF THE HIGH CITY'S ENTRANCE, off till his yes: `--gqueenintro=1`: boss_cines/gqueen.gd)
	if _arg("gqueenintro") != "":
		load("res://scripts/boss_cines/gqueen.gd").GQUEEN_INTRO = _arg("gqueenintro") == "1"
	# (THE HOLLOW STAG'S ENTRANCE, off till the owner has seen it: `--stagintro=1`: boss_cines/stag.gd ON)
	if _arg("stagintro") != "":
		load("res://scripts/boss_cines/stag.gd").ON = _arg("stagintro") == "1"
	# (and his rear painted anew, off: `--stagrear=1`: boss_cines/stag.gd REAR)
	if _arg("stagrear") != "":
		load("res://scripts/boss_cines/stag.gd").REAR = _arg("stagrear") == "1"
	# (THE PAIR'S ENTRANCE, the Scraper and the Quill, off till his yes: `--pairintro=1`: boss_cines/scraper.gd)
	if _arg("pairintro") != "":
		load("res://scripts/boss_cines/scraper.gd").PAIR_INTRO = _arg("pairintro") == "1"
	# (THE MOTH'S ENTRANCE, off till his yes: `--mothintro=1`: boss_cines/moth.gd)
	if _arg("mothintro") != "":
		load("res://scripts/boss_cines/moth.gd").MOTH_INTRO = _arg("mothintro") == "1"
	# (BOSS INTROS, on since 22 Dec 2026, his yes to the Headsman's film: `--bossintros=0` sets it off for a run: boss_cine.gd BOSS_INTROS)
	if _arg("bossintros") != "":
		preload("res://scripts/boss_cine.gd").BOSS_INTROS = _arg("bossintros") == "1"
	# (the figures' pictures at a byte a dot, on: `--picturelists=0` the PNGs: ink.gd PICTURE_LISTS)
	if _arg("picturelists") != "":
		preload("res://scripts/ink.gd").PICTURE_LISTS = _arg("picturelists") == "1"
	if _arg("inkwatch") == "1":
		load("res://scripts/check_ink.gd").watch(self)
	# (one size on the glass for every line said in an entrance, off: `--lineonesize=1` for a run with it: boss_cine.gd LINE_ONE_SIZE)
	if _arg("lineonesize") != "":
		preload("res://scripts/boss_cine.gd").LINE_ONE_SIZE = _arg("lineonesize") == "1"
	# (his life bar and his thumb's mark put away in every entrance, ON: `--herobaroff=0` for a run with them: boss_cine.gd HERO_BAR_OFF)
	if _arg("herobaroff") != "":
		preload("res://scripts/boss_cine.gd").HERO_BAR_OFF = _arg("herobaroff") == "1"
	# (a film with nothing on the glass: bare_film.gd)
	if _arg("barefilm") != "":
		preload("res://scripts/bare_film.gd").ON = _arg("barefilm") == "1"
	# (THE FLESHMANCER PAINTED ANEW, off: `--fleshanew=1`: fleshmancer_anew.gd FLESH_ANEW)
	if _arg("fleshanew") != "":
		preload("res://scripts/fleshmancer_anew.gd").FLESH_ANEW = _arg("fleshanew") == "1"
	# (HIS NEW FIGHT, off: `--fleshfight=1`, with him painted anew: flesh_fight.gd FLESH_FIGHT)
	if _arg("fleshfight") != "":
		preload("res://scripts/flesh_fight.gd").FLESH_FIGHT = _arg("fleshfight") == "1"
	# (HE WITH ONE GREAT ARM, off: `--onearm=1`, with his new fight on: flesh_onearm.gd ONE_ARM)
	if _arg("onearm") != "":
		preload("res://scripts/flesh_onearm.gd").ONE_ARM = _arg("onearm") == "1"
	# (THE OSSUARY AMALGAMATION'S ENTRANCE, off: `--amalgamintro=1`: boss_cines/amalgam.gd)
	if _arg("amalgamintro") != "":
		load("res://scripts/boss_cines/amalgam.gd").AMALGAM_INTRO = _arg("amalgamintro") == "1"
	# (IT FIGHTS AS THE GIANT IT ARRIVES AS, off: `--amalgamgiant=1`: amalgam.gd AMALGAM_GIANT)
	if _arg("amalgamgiant") != "":
		load("res://scripts/amalgam.gd").AMALGAM_GIANT = _arg("amalgamgiant") == "1"
	# (THE LIGHT OF ITS MOUTH in its fight, off: `--mawlight=1`: amalgam.gd MAW_LIGHT)
	if _arg("mawlight") != "":
		preload("res://scripts/amalgam.gd").MAW_LIGHT = _arg("mawlight") == "1"
	# (THE WARPED WORDSMITH'S ENTRANCE, off till his yes: `--wsintro=1`: boss_cines/wsboss.gd)
	if _arg("wsintro") != "":
		load("res://scripts/boss_cines/wsboss.gd").WS_INTRO = _arg("wsintro") == "1"
	if _arg("wayhomeopen") != "":
		preload("res://scripts/quest_guard.gd").WAYHOME_OPEN = _arg("wayhomeopen") == "1"
	if _arg("piecescome") != "":
		preload("res://scripts/quest_guard.gd").PIECES_COME = _arg("piecescome") == "1"
	# (A CALL ON A FLOOR WHOSE FILE LAYS NO PLAIN ONE, off: `--criercalls=1` sets it on for a run: monsters.gd CRIER_CALLS)
	if _arg("criercalls") != "":
		preload("res://scripts/monsters.gd").CRIER_CALLS = _arg("criercalls") == "1"
	# (THE AIM CHANGES AT ONCE, on since the update of 20 Dec 2026: `--aimreach=0` sets it off for a run: touch.gd AIM_REACH)
	if _arg("aimreach") != "":
		preload("res://scripts/touch.gd").AIM_REACH = _arg("aimreach") == "1"
	# (THE VIAL AT THE LOCK, off: `--vialatlock=1` sets it on for a run: touch.gd VIAL_AT_LOCK)
	if _arg("vialatlock") != "":
		preload("res://scripts/touch.gd").VIAL_AT_LOCK = _arg("vialatlock") == "1"
	# (A WALL CUT AWAY SHOWS WHAT IS BEHIND IT, look.gd CUTAWAY_CLEAN, off till his yes to its pictures: `--cutawayclean=1` for a run)
	if _arg("cutawayclean") != "":
		preload("res://scripts/look.gd").CUTAWAY_CLEAN = _arg("cutawayclean") == "1"
	# (THE TOWNS' EDGES, look.gd TOWN_EDGE, off till his yes to its pictures: `--townedge=1` for a run)
	if _arg("townedge") != "":
		preload("res://scripts/look.gd").TOWN_EDGE = _arg("townedge") == "1"
	# (SHOTS OVER THE GAPS, floor_map.gd SHOOT_OVER, off till he has seen its pictures: `--shootover=1` turns it on for a run)
	if _arg("shootover") != "":
		FloorMap.SHOOT_OVER = _arg("shootover") == "1"
	# (THE DESERT, off till the yes: `--desert=1` turns it on for a run; here, its first floor's own monsters: dunefolk/folk.gd)
	if _arg("desert") != "":
		preload("res://scripts/dunefolk/folk.gd").ON = _arg("desert") == "1"
	# (THE PHONE'S WORDS, phone_words.gd PHONE_WORDS, off till his yes: `--phonewords=1` turns them on for a run)
	if _arg("phonewords") != "":
		preload("res://scripts/phone_words.gd").PHONE_WORDS = _arg("phonewords") == "1"
	# (THE STORY'S LINES, story_lines.gd STORY_LINES, off till he has read them and said yes: `--storylines=1` turns them on for a run)
	if _arg("storylines") != "":
		preload("res://scripts/story_lines.gd").STORY_LINES = _arg("storylines") == "1"
	# (THE ENDING'S OWN CARD, story_lines.gd ENDING_CARD, and A GIVER'S BOX NEVER UNDER THE BANNER, hud.gd TALK_CLEAR: off till his yes)
	if _arg("endingcard") != "":
		preload("res://scripts/story_lines.gd").ENDING_CARD = _arg("endingcard") == "1"
	if _arg("talkclear") != "":
		preload("res://scripts/hud.gd").TALK_CLEAR = _arg("talkclear") == "1"
	# (THE WARRIOR PAINTED ANEW, warrior_anew.gd: off till his yes)
	# (THE MENUS PAINTED ANEW, off till they are all there: slate.gd)
	if _arg("menusanew") != "":
		preload("res://scripts/slate.gd").ON = _arg("menusanew") == "1"
	# (THE TALENT TREES SHAPED LIKE THEIR HEROES, on with the new menus: tree_shapes.gd; `--treeshapes=0`: the painted things)
	if _arg("treeshapes") != "":
		preload("res://scripts/tree_shapes.gd").ON = _arg("treeshapes") == "1"
	# (THE START SCREEN PAINTED ANEW, four stills to choose from, title_anew.gd: off; `--titleanew=1` to `4`)
	if _arg("titleanew") != "":
		preload("res://scripts/title_anew.gd").PIC = clampi(int(_arg("titleanew")), 0, 4)
	if _arg("titlealive") != "":
		preload("res://scripts/title_anew.gd").LIVE = _arg("titlealive") == "1"
	if _arg("warrioranew") != "":
		preload("res://scripts/warrior_anew.gd").ON = _arg("warrioranew") == "1"
	# (THE WARRIOR MOVES ANEW, warrior_moves.gd: off till his yes)
	if _arg("warriormoves") != "":
		preload("res://scripts/warrior_moves.gd").ON = _arg("warriormoves") == "1"
	# (FIRE ANEW, attack_kit.gd: off till his yes; with the swipe's own switch)
	if _arg("fireanew") != "":
		preload("res://scripts/attack_kit.gd").ON = _arg("fireanew") == "1"
	# (THE SWIPE IS THE SHEET THE BLADE SWEEPS, swipe_true.gd: off till his yes)
	if _arg("swipetrue") != "":
		preload("res://scripts/swipe_true.gd").ON = _arg("swipetrue") == "1"
	# (THE PAINTED MOVES of every hero, painted_moves.gd: off, on with the heroes' row of the test page)
	if _arg("paintedmoves") != "":
		preload("res://scripts/painted_moves.gd").ON = _arg("paintedmoves") == "1"
	# (THE THINGS IN THE BAG PAINTED ANEW, items_anew.gd: off; it belongs to the test page's "Everything new")
	if _arg("itemsanew") != "":
		preload("res://scripts/items_anew.gd").ON = _arg("itemsanew") == "1"
	# (HE IS SEEN IN A CROWD, hero_edge.gd; A CROWD'S BLOWS TOLD APART, sfx.gd CROWD_BLOWS: off, on with the heroes' rows of the test page)
	if _arg("heroedge") != "":
		preload("res://scripts/hero_edge.gd").ON = _arg("heroedge") == "1"
	if _arg("crowdblows") != "":
		Sfx.CROWD_BLOWS = _arg("crowdblows") == "1"
	# (THE TINKERER PAINTED ANEW, heroes/tinkerer_anew.gd: off till his yes)
	if _arg("tinkereranew") != "":
		preload("res://scripts/heroes/tinkerer_anew.gd").ON = _arg("tinkereranew") == "1"
	# (THE ROLLER, her Golem with her new look, moves and turrets, heroes/tinkerer_roller.gd: `--roller=0` today's in his place, to measure him against)
	if _arg("roller") != "":
		load("res://scripts/heroes/tinkerer_roller.gd").ON = _arg("roller") == "1"
	# (THE RAT KING'S NEW FIGHT, a heap of rats tied by their tails, off: act2/ratking_fight.gd)
	if _arg("ratkingfight") != "":
		load("res://scripts/act2/ratking_fight.gd").RATKING_FIGHT = _arg("ratkingfight") == "1"
	# (EVERY PLACE PAINTED ANEW, off till his yes: places_anew.gd, `--placesanew=all`, or a list of floors, for a run; floors 1 to 5 with their dead,
	# their cult and their bosses: prison_whole.gd)
	PrisonWhole.turn_on(self)
	# (THE TROLLS' CITY, off: `--chiefjungle=1`: floor 9 is then the Troll Chieftain's hall in the jungle, and he alone in it: jungle/troll_city.gd)
	if _arg("wholives") != "":
		WhoLives.ON = _arg("wholives") == "1"
	if _arg("chiefjungle") != "":
		TrollCity.ON = _arg("chiefjungle") == "1"
		# (and its card is dealt with the others: portal_run.gd CARDS)
		if TrollCity.ON:
			PortalRun.shut.erase("tusk")
			# (he is met there as he was made for it: painted anew, his new fight, his arrival; `--chiefanew=0`, `--chiefarrives=0` without)
			if _arg("chiefanew") == "":
				preload("res://scripts/chief_anew.gd").CHIEF_ANEW = true
			if _arg("chiefarrives") == "":
				load("res://scripts/boss_cines/warchief.gd").CHIEF_ARRIVES = true
			# (nothing old beside what is new: his trolls and the centipedes in the paint made for them)
			if _arg("smalltrolls") == "":
				preload("res://scripts/small_trolls.gd").SMALL_TROLLS_ANEW = true
			if _arg("mountaintwo") == "":
				preload("res://scripts/act1/mountain_two.gd").MOUNTAIN_TWO_ANEW = true
	# (THE QUEEN OF GLASS'S NEW FIGHT, off: `--gqueenfight=1`: act3/gqueen_fight.gd)
	if _arg("gqueenfight") == "1":
		preload("res://scripts/gqueen_anew.gd").fight_on()
	# (THE SIGNS OF THE FINISHED BOSSES, for one who stands far off, off: `--farsigns=1`: boss_signs.gd)
	if _arg("farsigns") != "":
		preload("res://scripts/boss_signs.gd").FAR_SIGNS = _arg("farsigns") == "1"
	if _arg("laying") != "":
		preload("res://scripts/boss_signs.gd").LAID = int(_arg("laying"))
	# (THE NEW FIGHTS, all of them by one switch, off: `--newfights=1`, or a list of names: anew.gd FIGHTS)
	preload("res://scripts/anew.gd").fights_flag(_arg)
	# (THE DROWNED EYE, HE EATS THE FLOOR, alone for a run: `--eyefight=1`, and floor 10 painted anew under it: act1/eye_feast.gd)
	if _arg("eyefight") == "1":
		load("res://scripts/act1/eye_feast.gd").EYE_FIGHT = true
		if not PrisonWhole.Places.ON.has(10):
			PrisonWhole.Places.ON = PrisonWhole.Places.ON + [10]
	# (his water is his fight's, whichever flag turned it on)
	preload("res://scripts/act1/fen_water.gd").turn_on(preload("res://scripts/late_flags.gd").said("act1/eye_feast", "EYE_FIGHT"))
	# (their life by which hero comes: `--whocomes=0` without: who_comes.gd)
	# (and how long they last: `--bosslife=0`, for measuring, the life their makers gave them: who_comes.gd LIFE_FOR_LENGTH)
	if _arg("bosslife") != "":
		preload("res://scripts/who_comes.gd").LIFE_FOR_LENGTH = _arg("bosslife") == "1"
	if _arg("whocomes") != "":
		preload("res://scripts/who_comes.gd").ON = _arg("whocomes") == "1"
	# (THE PRISON TOWN PAINTED ANEW, off till his yes: town_anew.gd, `--townanew=1` for a run)
	if _arg("townanew") != "":
		TownAnew.TOWN_ANEW = _arg("townanew") == "1"
	# (THE PORTAL in the gate's place, off till his yes: portal.gd, `--portal=1` for a run, with `--townanew=1`)
	if _arg("portal") != "":
		preload("res://scripts/portal.gd").PORTAL = _arg("portal") == "1"
		preload("res://scripts/portal.gd").HUM = _arg("portalhum") == "1"
	hero = Hero.new()
	# (his pictures come with who he is: set_class, below. The Warrior's were read here first for every hero, and thrown away)
	hero.sfx = sfx
	# (what he carries, wears and knows, from place to place: loot.gd)
	loot = Loot.new()
	loot.hero = hero
	loot.sfx = sfx
	loot.main = self
	add_child(loot)
	_loot = loot
	# (UNIQUE ITEMS: what the uniques he wears do: uniques.gd)
	_uniques = preload("res://scripts/uniques.gd").new()
	_uniques.main = self
	_uniques.hero = hero
	_uniques.loot = loot
	add_child(_uniques)
	hero.uniques = _uniques
	hero.loadout.uq = _uniques
	# (THE SIX ANIMALS, companions.gd, kept for a later hero: nobody has them now, and they are not in the build: `_companions` stays null)
	# (EVERY WORD ON A DUNGEON: melded and ranked words on the monsters: foe_words.gd)
	_foe = preload("res://scripts/foe_words.gd").new()
	_foe.main = self
	add_child(_foe)
	guide = Guide.new()
	guide.main = self
	_gate = JSON.parse_string(FileAccess.get_file_as_string(TOWN_DIR + "/floor1_gate.json"))

	var layer := CanvasLayer.new()
	_veil = ColorRect.new()
	_veil.set_anchors_preset(Control.PRESET_FULL_RECT)
	_veil.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = DARK
	_veil.material = mat
	layer.add_child(_veil)
	var hud := Hud.new()
	hud.hero = hero
	hud.loot = loot
	hud.main = self
	layer.add_child(hud)
	_hud = hud
	var mini := Minimap.new()
	mini.main = self
	mini.hud = hud
	layer.add_child(mini)
	_mini = mini
	# (THE AD REVIVE, off till his yes to its pictures: ad_revive.gd AD_REVIVE; `--adrevive=1` on for a run. Off, nothing of it made)
	if preload("res://scripts/ad_revive.gd").switched(self):
		_revive = preload("res://scripts/ad_revive.gd").new()
		_revive.main = self
		_revive.hud = hud
		layer.add_child(_revive)
	# (TOUCH, for a phone: the stick, the thumb's taps, holds and swipes; touches on the screen's own things as presses)
	if _touch == null:
		_touch = preload("res://scripts/touch.gd").new()
		_touch.main = self
		add_child(_touch)
		# (`--touch=1`, for pictures, the store's among them: as if a finger had touched the game, the HUD as a phone shows it)
		if _arg("touch") == "1":
			_touch.on = true
		# (THE PHONE'S WORDS: a phone counts as touched from the start, so no key or mouse button is named before the first touch)
		if preload("res://scripts/phone_words.gd").phone_from_start():
			_touch.on = true
	if _pad == null:
		_pad = preload("res://scripts/pad.gd").new()
		_pad.main = self
		add_child(_pad)
	if _speech == null:
		_speech = preload("res://scripts/speech.gd").new()
		_speech.main = self
		add_child(_speech)
	var inv := Inventory.new()
	inv.loot = loot
	inv.hero = hero
	inv.main = self
	layer.add_child(inv)
	_inv = inv
	mini.inv = inv
	# (HURT, THE GAME STOPS AND SHOWS THE POTION, once: potion_lesson.gd)
	potion_lesson = preload("res://scripts/potion_lesson.gd").new()
	potion_lesson.main = self
	layer.add_child(potion_lesson)
	# (THE FIRST BURN, SHOWN AT THE ARMOURER: burn_lesson.gd)
	burn_lesson = preload("res://scripts/burn_lesson.gd").new()
	burn_lesson.main = self
	layer.add_child(burn_lesson)
	# (AND AT THE WORDSMITH: word_lesson.gd, meld_lesson.gd)
	word_lesson = preload("res://scripts/word_lesson.gd").new()
	meld_lesson = preload("res://scripts/meld_lesson.gd").new()
	hand_lesson = preload("res://scripts/hand_lesson.gd").new()
	for l in [word_lesson, meld_lesson, hand_lesson]:
		l.main = self
		layer.add_child(l)
	# (THE FIRST ROYAL CARD CALLS ONE TO THE STRANGER: royal_lesson.gd)
	royal_lesson = preload("res://scripts/royal_lesson.gd").new()
	royal_lesson.main = self
	layer.add_child(royal_lesson)
	_curtain = ColorRect.new()
	_curtain.set_anchors_preset(Control.PRESET_FULL_RECT)
	_curtain.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_curtain.color = Color(0, 0, 0, 0)
	layer.add_child(_curtain)
	add_child(layer)
	place_safe()
	# (FLOORS 6 TO 10 BESIDES THEIR FIGHTS: act1/quest610.gd)
	quest610 = preload("res://scripts/act1/quest610.gd").new()
	quest610.main = self
	add_child(quest610)
	quest1115 = preload("res://scripts/act2/quest1115.gd").new()
	quest1115.main = self
	add_child(quest1115)
	quest1620 = preload("res://scripts/act3/quest1620.gd").new()
	quest1620.main = self
	add_child(quest1620)
	quest_guard = preload("res://scripts/quest_guard.gd").new()
	quest_guard.main = self
	add_child(quest_guard)
	# (ENDLESS_KEY: the tablet's shards, dropped by the endless levels' bosses of floors 5, 10, 15 and 20: shards.gd)
	shards = preload("res://scripts/shards.gd").new()
	shards.main = self
	add_child(shards)
	bells = preload("res://scripts/act2/bells.gd").new()
	bells.main = self
	add_child(bells)
	garden = preload("res://scripts/act3/garden.gd").new()
	garden.main = self
	add_child(garden)
	masque = preload("res://scripts/act3/masque.gd").new()
	masque.main = self
	add_child(masque)
	gallery = preload("res://scripts/act3/gallery.gd").new()
	gallery.main = self
	add_child(gallery)
	keep = preload("res://scripts/act3/keep.gd").new()
	keep.main = self
	add_child(keep)
	tower = preload("res://scripts/act3/tower.gd").new()
	tower.main = self
	add_child(tower)

	var shots := _arg("shots")
	# (a new game begins in town: game.ts constructor, enterTown; shot mode's fights begin on floor 1)
	var first := _arg("place")
	# (how he arrives there: at the place's start; beginning below, as by floor 1's fallen stairs: open_at)
	var arrive := "start"
	# (floor 4's diggers' breach, its test room laid in floor 4's rock: check_breach.gd)
	if first == "" and _arg("only") == "breach":
		first = "floor4"
	if first == "":
		first = "floor2" if _arg("only") in ["floor2", "cellrow", "climber", "climbers", "demonfilm", "f2moves", "f2ways", "glows", "fxleft", "yardgate", "bossrage", "veil", "lairfetch", "chieftain", "chieftainfilm", "voices", "wallsee", "behind", "touch", "speech", "uniques", "uniquesdo", "uniqueslook", "uniqueswar", "uniquescls", "lesson", "upright", "pad", "foemelds", "sounds14", "skins"] else "floor1" if shots != "" and not _arg("only") in ["testpage", "release", "releaseround", "testers", "town", "night", "questtalk", "townpots", "cavein", "cavein_film", "music", "floors", "descent", "title", "title_live", "titlealive", "saveeach_live", "brawlersave_live", "nowords", "meldfloor3", "trial", "practice", "townnames", "compare", "menus", "runebag", "companions", "endless", "rim", "shards", "final", "lasthall", "allplaces", "lightdeep", "picked", "wsintro", "fanfare", "packs", "finalmusic", "memfloors", "bigpics", "smooth", "towncage", "towncage_film", "stairsrule", "fleshdust", "smithlessons", "stonequest", "handlesson", "burntut", "musterquest", "obelisks", "summontargets", "audiooptions", "hitbuzz", "highcityfromtown", "citytown", "citystair", "citymore"] else "town"
	# (THE SAVED GAME: the Lexicon and the stash, and the run in progress, read back; he comes back in his town: game.ts restore)
	saving = (_arg("only") == "" and shots == "" and _arg("place") == "") or _arg("only").begins_with("daily") or _arg("only") in ["save_write", "save_read", "onefloor_read", "fall_live", "title_live", "saveeach_live", "brawlersave_live", "nowords", "meldfloor3", "stairsrule", "death610", "bossretry_live", "onelife_live", "onerun", "portalsave", "onerunfilm", "runsaves", "saveover", "pageswalk", "threeweapons", "runfilm", "playjoin", "playfilm", "testpage", "releaseround", "recordstone_live"]
	var fresh := new_hero.duplicate()
	new_hero = {}
	var carried := carry_on
	carry_on = ""
	# (a test hero: never saved, and nothing of the save read; one fallen, woken from what was kept of him in memory)
	var tf := trial_file.duplicate()
	trial_file = {}
	trial = int(fresh.get("trial", tf.get("trial", 0)))
	# (THE BOSS DOOR'S FIGHT: a test hero made for the floor after the boss's; any other game begun, the switches its fight turned
	# put back: boss_door.gd)
	var door_kind := str(fresh.get("bossdoor", ""))
	if door_kind == "":
		BossDoor.put_back()
	else:
		trial = BossDoor.hero_floor(door_kind)
	# (THE AUTOPILOT RUN through every floor: `--trial=N`, the level select's test hero for floor N, so that he comes to it as ready
	# for it as the game makes him: check_autorun.gd)
	if trial == 0 and _arg("only") in ["autorun", "rift", "bigstrength"] and int(_arg("trial")) > 0:
		trial = int(_arg("trial"))
		fresh = {"cls": _arg("cls") if _arg("cls") != "" else "warrior", "trial": trial}
	practice = fresh.get("practice", false) == true
	if fresh.has("daily"):
		# (floor 9 is the Pinewood on its days, whichever place else lies on it: boss_door.gd OWN_HALL)
		BossDoor._halls("day")
		daily = preload("res://scripts/daily/daily_run.gd").begin(self, int(fresh["daily"]))
	hero.practice = practice
	# (THE FIRST LEVELS: in play, for a test hero, and in their own check; a check of anything else has every move open)
	hero.first_levels = saving or trial > 0 or _arg("only") in ["openings"]
	hero.loadout.practice = practice
	if trial > 0 or practice:
		saving = false
	if saving and _arg("only") != "save_write" and not (_arg("only") == "fall_live" and load("res://scripts/check_fall.gd").stage == 0) \
			and not (_arg("only") == "title_live" and load("res://scripts/check_title.gd").stage == 0) \
			and not (_arg("only") == "saveeach_live" and load("res://scripts/check_save_each_live.gd").stage == 0) \
			and not (_arg("only") == "brawlersave_live" and load("res://scripts/check_brawler_save_live.gd").stage == 0) \
			and not (_arg("only") == "stairsrule" and load("res://scripts/check_stairs_rule.gd").stage == 0) \
			and not (_arg("only") == "death610" and not load("res://scripts/check_death_610.gd").started) \
			and not (_arg("only") == "onelife_live" and load("res://scripts/check_one_life.gd").stage == 0) \
			and not (_arg("only") == "bossretry_live" and load("res://scripts/check_boss_retry.gd").stage == 0):
		var file := Save.read()
		if file.get("meta") is Dictionary:
			Save.restore_meta(self, file["meta"])
		if not (file.get("meta") is Dictionary and file["meta"].get("deepest") is Dictionary):
			Save.fill_deepest(self, [file.get("run")] + Save.others.values())
		if file.get("run") is Dictionary and fresh.is_empty():
			Save.restore_run(self, file["run"])
			_restored = file["run"]
			# (in his town; or, THE TOWN'S STAIRS BLOCKED, his stairs fallen and floor 2 not reached, at floor 1's start: open_at)
			first = open_at()[0]
			arrive = open_at()[1]
			# (ONE FLOOR IS ONE RUN: a floor left halfway, picked up again where he stood: floor_keep.gd)
			kept_floor = FloorKeep.begin(self, file["run"])
			if not kept_floor.is_empty():
				first = str(kept_floor["place"])
				arrive = "start"
			elif OneRun.on() and file["run"].get("atBottom", false) == true and (final_open or (PortalRun.on() and PortalRun.last_hall(self))) and endless > 0:
				# (ONE RUN: closed at the bottom of the shaft, he comes back into its landing, its boss waiting as at first)
				first = "final"
				arrive = "start"
				in_endless = true
	if not tf.is_empty():
		Save.restore_meta(self, tf["meta"])
		if tf.get("run") is Dictionary:
			Save.restore_run(self, tf["run"])
			_restored = tf["run"]
			first = open_at()[0]
			arrive = open_at()[1]
	elif _arg("only") == "death610" and not load("res://scripts/check_death_610.gd").started:
		# (A NORMAL HERO FALLEN ON FLOORS 6 TO 10, as in play: check_death_610.gd; a hero made for the first floor of it, as the level
		# select makes one, saved as he goes)
		var D610 := load("res://scripts/check_death_610.gd")
		D610.started = true
		D610.cases = D610.make_cases(_arg("floors"), _arg("ways"))
		_restored = trial_run(_arg("cls") if _arg("cls") != "" else "warrior", D610.first_floor())
		Save.restore_run(self, _restored)
		first = "floor%d" % D610.first_floor()
		arrive = "start"
	elif door_kind != "":
		BossDoor.lift(door_kind)
		_restored = BossDoor.hero_run(self, str(fresh["cls"]), door_kind)
		Save.restore_run(self, _restored)
		first = BossDoor.place_of(door_kind)
	elif trial >= 2:
		_restored = trial_run(str(fresh["cls"]), trial) if daily == null else daily.run
		Save.restore_run(self, _restored)
		first = "floor%d" % trial
		if daily != null:
			kept_floor = FloorKeep.begin(self, _restored)
	elif trial == 1:
		first = "floor1"
	elif practice:
		_restored = practice_run(str(fresh["cls"]))
		Save.restore_run(self, _restored)
		first = "practice"
	if (trial > 0 or practice) and tf.is_empty():
		# (a test hero is not taught: the game's forTrial has no lessons, its Game made without a guide)
		loot.taught = true
	# (HIS CLASS: the saved hero's, or for a check the one asked for (--cls=ranger); a new game's the Warrior until the hero choice)
	var cls := _arg("cls")
	# (a check of the Tinkerer's Golem in its new look, its switch left off: --look=wheel, heroes/tinkerer_look.gd WHEEL_LOOK)
	if _arg("look") == "wheel":
		load("res://scripts/heroes/tinkerer_look.gd").wheel_look_now = true
	if cls == "":
		cls = str(_restored.get("cls", fresh.get("cls", "warrior")))
	if not fresh.is_empty():
		hero_mode = str(fresh.get("mode", "normal"))
		_one_life_new()
	set_class(cls, _restored.is_empty())
	var mended := false
	if not _restored.is_empty():
		restore_talents(_restored)
		if trial <= 0 and not practice:
			ClassWords.take_back(self)
		# (THE BRAWLER'S COMBOS: a saved Brawler's talent points handed back once, his Charging made Finisher: heroes/brawler5.gd)
		mended = preload("res://scripts/heroes/brawler5.gd").mend_save(self, _restored)
		# (A TREE THAT HAS CHANGED since he was saved: the points of what is gone back, told once: tree_change.gd)
		if preload("res://scripts/tree_change.gd").mend_save(self, _restored):
			mended = true
	# (THE PORTAL RUN: a new hero begins on level 1: begins_below)
	if PortalRun.on() and not fresh.is_empty() and tf.is_empty() and door_kind == "" and begins_below():
		first = open_at()[0]
		arrive = open_at()[1]
	_build(first, arrive)
	if not kept_floor.is_empty():
		FloorKeep.put_back(self, kept_floor)
	if not _restored.is_empty():
		Save.restore_bought(self, _restored)
		# (and written at once, so that it is done once only, whatever comes next)
		if mended and saving:
			Save.write(self)
		# (a run brought back below, at floor 1's start: his life and his flasks full, as a run brought back in his town has them)
		if not is_home(first) and kept_floor.is_empty():
			hero.life = hero.max_life
			loot.potions = loot.POTIONS
	# (THE BOSS DOOR'S FIGHT: set down in the boss's hall, the rest of the floor sent away: boss_fight.gd)
	if door_kind != "":
		boss_fight = load("res://scripts/boss_fight.gd").new()
		boss_fight.main = self
		boss_fight.hero = hero
		boss_fight.kind = door_kind
		_place.add_child(boss_fight)
		boss_fight.begin()
	# (NORMAL OR HARDCORE: fallen, he stays down and the screen says what comes of it; in a check of something else he is up again
	# where he came in. Woken in town from a fall, the line of what it cost: main.ts wake)
	hero.stays_down = saving or trial > 0 or _arg("only") in ["fall", "fall_live", "bossretry", "bossretry_live", "smallmends", "soak", "leaks", "onelife", "onelife_live"]
	if wake_note != "":
		loot.say(wake_note, hud.T.get("text", Color.WHITE) if hud != null and hud.T is Dictionary else Color.WHITE)
		wake_note = ""
		woke = true
	# (THE SECOND SLOTS LATER, words.gd SLOTS_LATER: an old save's closed slot told once, as he comes in, in the word colour)
	say_slot_note()
	# (THE START SCREEN, every time the game begins (title.gd): the game waiting behind it, a saved hero in his town, till CONTINUE
	# or a new hero; not as a fallen hero wakes, nor as a new hero picked over a saved one begins, warping in)
	if not fresh.is_empty():
		_warp_in()
		if saving:
			Save.write(self)
		if practice:
			# (game.ts beginPractice: what he is told)
			loot.say("No monster in the practice room can kill you, and nothing you do in the practice room is saved.", Color("#f0e8ff"))
			loot.say("Practice room. You own every word: open the INVENTORY.", Color("#7af8f0"))
			# (back from THE BOSS DOOR'S FIGHT: how it went)
			if str(fresh.get("doorline", "")) != "":
				var dl := str(fresh["doorline"])
				loot.say(dl, Color("#ff6e80") if dl.begins_with("Fell") else (Color("#8af078") if dl.contains("beaten") else Color("#f0e8ff")))
		if boss_fight != null:
			loot.say("Boss door: %s. Your hero can die in the boss fight. The game saves nothing from the fight." % boss_fight.name_of, Color("#7af8f0"))
		elif trial > 0 and daily == null:
			# (game.ts readyFor: what he is told)
			loot.say("Test hero, hero level %d. Not saved. Your words are in the INVENTORY." % loot.level if trial >= 2 else "Test hero. Not saved.", Color("#7af8f0"))
	elif carried != "" and not _restored.is_empty():
		# (A SAVE EACH: another hero carried on from his card: in his town as CONTINUE leaves him, the start screen not raised again)
		_resume()
	elif saving and _arg("cls") == "" and (_arg("only").begins_with("daily") or _arg("only") in ["", "title_live", "saveeach_live", "brawlersave_live", "nowords", "meldfloor3", "onerun", "portalsave", "onerunfilm", "runsaves", "saveover", "pageswalk", "threeweapons", "runfilm", "playjoin", "playfilm", "testpage", "releaseround", "recordstone_live"] + (["onelife_live"] if load("res://scripts/check_one_life.gd").stage > 0 else [])) and wake_note == "" and not woke:
		# (THE HANNAR MANOR GAMES SPLASH first, as the game begins for him: splash.gd; not in the checks' runs)
		if OneLife.to_cards:
			# (ONE LIFE: from a lost hero straight to the hero cards, for the next)
			OneLife.to_cards = false
			title_up(first).open_cards()
		elif SPLASH and _arg("only") == "" and _arg("splash") != "0":
			_splash_up(first)
		else:
			title_up(first)
	woke = false
	TestPage.settled()
	if daily != null:
		daily.ready_up()
	if shots != "":
		_shoot(hero, shots)


## THE HANNAR MANOR GAMES SPLASH before the start screen (splash.gd), his ask and his pick (White), 26 Nov 2026: `--splash=0` to
## begin without it.
const SPLASH := true


## The splash over everything, the game held still behind it; the start screen raised as it ends, coming up from its black.
func _splash_up(first: String) -> Node:
	get_tree().paused = true
	var sp := preload("res://scripts/splash.gd").new()
	add_child(sp)
	sp.done.connect(func() -> void: title_up(first))
	return sp


## THE START SCREEN over everything (title.gd), the game held behind it (main.ts mode 'title'), its theme playing: CONTINUE, where a
## hero is saved, takes him on from his town; a new hero picked (NEW GAME, the class cards) begins the run where `first` is,
## warping in, or, over a saved hero, the game begins again from its save without him. Returns the screen.
func title_up(first: String) -> Node:
	var layer := CanvasLayer.new()
	layer.layer = 50
	var ts := preload("res://scripts/title.gd").new()
	ts.main = self
	ts.sfx = sfx
	ts.music = music
	ts.mode = next_mode
	if not _restored.is_empty():
		var cn: Dictionary = Words.data()["classes"].get(hero.cls, {})
		ts.saved_cls = hero.cls
		ts.resume = "%s, %s" % [cn.get("name", hero.cls.capitalize()), OneRun.line_of(self, _restored)] if OneRun.on() else preload("res://scripts/phone_words.gd").f("%s, level %d, dungeon %d%s", [cn.get("name", hero.cls.capitalize()), loot.level, maxi(1, last_floor), ", Hardcore" if hero_mode == "hardcore" and not OneLife.on() else ""])
	# (A SAVE EACH, its switch on: every hero with a save of his own, the one in play among them, for the class cards)
	if Save.each_on(self):
		for c in Save.others:
			# (a hero whose seat is shut: kept in the file, on no card)
			if SixHeroes.not_here(str(c)):
				continue
			ts.saves[c] = OneRun.line_of(self, Save.others[c]) if OneRun.on() else Save.line_of(Save.others[c])
		if not _restored.is_empty():
			ts.saves[hero.cls] = OneRun.line_of(self, _restored) if OneRun.on() else Save.line_of(_restored)
		ts.carried.connect(_title_carried)
	layer.add_child(ts)
	add_child(layer)
	_title = layer
	sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().paused = true
	ts.resumed.connect(_resume)
	ts.picked.connect(func(c: String, m: String) -> void: _title_picked(c, m, first, ts.trial, ts.practice))
	return ts


## THE SKILL TREES: a saved hero's talents put back once his class is his (game.ts restore, cleanTalents), and the picks made on
## them (_ready, as a save is brought back; the checks of a save each).
func restore_talents(r: Dictionary) -> void:
	if hero.cls == "mage":
		r = preload("res://scripts/heroes/mage.gd").beam_to_nova(r)
	hero.talents = preload("res://scripts/talents.gd").clean(hero.cls, loot.level, preload("res://scripts/tree_change.gd").sift(hero.cls, r))
	hero.picks = {}
	if r.get("picks") is Dictionary:
		for k in r["picks"]:
			# (a talent's pick; and THE MOVES TO LEARN, the move set in his tap's or his hold's place: game.ts restore, MOVE_PICK)
			if hero.talents.has(k) or (k in hero.MOVE_PICK and Words.data()["skills"].has(str(r["picks"][k]))):
				hero.picks[k] = str(r["picks"][k])
	hero.talents_changed()


## A SAVE EACH (save.gd SAVE_EACH): another hero's own save carried on, from his card's CONTINUE: the one in play put among the
## others, his made the one in play, written, and the game begun again, which brings him back as any save is brought back at the
## start (_ready: Save.read, restore_meta, restore_run, open_at, set_class, the talents, restore_bought). The one in play: CONTINUE.
func _title_carried(c: String) -> void:
	if not _restored.is_empty() and str(_restored.get("cls", "")) == c:
		_resume()
		return
	var run = Save.others.get(c)
	if not (run is Dictionary):
		return
	if not _restored.is_empty():
		Save.others[str(_restored.get("cls", ""))] = _restored
	Save.others.erase(c)
	if saving:
		Save.write(self, run)
	carry_on = c
	get_tree().paused = false
	_begin_again()


func _title_down() -> void:
	if _title != null:
		# (THE TITLE THEME LET GO OF FOR GOOD: the screen is freed only at the frame's end, and its _process asks for its theme each
		# frame (title.gd title_music(true)); begun from a script's coroutine its last frame would start the theme again and leave it
		# playing under the game: so the screen's music is taken from it first. The launch audit's sound part; check_title_theme.gd)
		for c in _title.get_children():
			if "music" in c:
				c.music = null
		_title.queue_free()
		_title = null
	music.title_music(false)
	sfx.process_mode = Node.PROCESS_MODE_INHERIT
	get_tree().paused = false
	_drop_held_clicks()


## THE CLICK THAT BEGAN THE GAME: CONTINUE (or a hero's card) is taken as the mouse goes down, so that button was still held as the
## game began, and the hero read it as a blow (his words, 28 Nov 2026: “clicking continue always enters the game with an attack in
## town like the left click carries over”). The mouse's actions are let go here: held or not, they count again from his next press.
func _drop_held_clicks() -> void:
	for a in ["attack", "whirl"]:
		if InputMap.has_action(a):
			Input.action_release(a)
	# (a press in this very frame is still told as "just pressed" once let go: the hero told to take none this frame)
	if hero != null:
		hero.click_dropped_frame = Engine.get_process_frames()


## CONTINUE (main.ts continueRun): the saved hero carries on from his town, told where the gate leads.
func _resume() -> void:
	_title_down()
	loot.say(welcome_line(), _hud.T.get("text", Color.WHITE) if _hud != null and _hud.T is Dictionary else Color.WHITE)


## The line he is welcomed back with. THE TOWN'S STAIRS BLOCKED (the Story lane's lines, docs/gameplay/town_stairs_lines.md, B):
## opened at the start of floor 1; opened in town with floor 2 or deeper reached, where the town's waypoint leads (waypoint.gd
## target; a hero of endless mode, to his endless level, as its own prompt names it); opened in town, his stairs still leading
## down. With the switch off, the line as it was.
func welcome_line() -> String:
	# (ONE FLOOR IS ONE RUN: a floor left halfway, picked up again)
	if not kept_floor.is_empty() and not is_home(place):
		return "Welcome back. You stand where you left off." if OneRun.on() else "Welcome back. Your run goes on where you left the floor."
	if not stairs_blocked_on() and not OneFloor.on():
		return preload("res://scripts/phone_words.gd").f("Welcome back. The gate leads to dungeon %d.", [maxi(1, last_floor)])
	# (THE PORTAL RUN: where he goes next, no more)
	if PortalRun.on():
		return "Welcome back. %s." % OneRun.way_name(self)
	if not is_home(place) and begins_below() and kept_floor.is_empty():
		return "Welcome back. The stairs have caved in. Push deeper into the prison."
	if OneRun.on() and is_home(place) and (endless > 0 or way_depth >= 2):
		return "Welcome back. The waypoint leads to %s." % OneRun.way_name(self)
	if endless > 0 and (is_home(place) or not OneFloor.on()):
		return "Welcome back. The waypoint leads to %s." % endless_name(endless)
	if way_depth >= 2:
		var n := way_down() if OneFloor.on() else maxi(2, way_depth)
		while n > 2 and not has_floor(n):
			n -= 1
		return preload("res://scripts/phone_words.gd").f("Welcome back. The waypoint leads to dungeon %d.", [n])
	return preload("res://scripts/phone_words.gd").f("Welcome back. The stairs lead to dungeon 1.")


## A new hero picked on the start screen's class cards (main.ts pickClass, newRun): with no hero saved, the run begins here; over a
## saved one, the save keeps the Lexicon and the stash and drops his run, and the game begins again from it with the new hero.
func _title_picked(c: String, m: String, first: String, floor := 0, room := false) -> void:
	if room:
		# (THE PRACTICE ROOM: the game begun again with the practice hero in the arena; never saved)
		new_hero = {"cls": c, "practice": true}
		get_tree().paused = false
		_begin_again()
		return
	if floor > 0:
		# (THE LEVEL SELECT: the game begun again with the test hero made ready for the floor picked, straight to it; never saved)
		new_hero = {"cls": c, "trial": floor}
		get_tree().paused = false
		_begin_again()
		return
	next_mode = m
	# (A SAVE EACH, its switch on: the hero picked begins (with no save, or started over); every other hero's save kept: the one in
	# play put among them, the one picked's own gone)
	if Save.each_on(self):
		Save.others.erase(c)
		if not _restored.is_empty() and str(_restored.get("cls", "")) != c:
			Save.others[str(_restored.get("cls", ""))] = _restored
	if _restored.is_empty():
		_title_down()
		set_class(c, true)
		hero_mode = m
		_one_life_new()
		# (THE PORTAL RUN: a new hero begins on level 1: begins_below)
		if PortalRun.on() and begins_below():
			_build(open_at()[0], open_at()[1])
		else:
			_build(first, "start")
		# (THE PORTAL RUN: where a hero begins, portal_town.gd)
		if town != null and is_instance_valid(town) and town.way_out != null:
			town.way_out._place()
		_warp_in()
		if saving:
			Save.write(self)
		return
	new_hero = {"cls": c, "mode": m}
	if saving:
		Save.write(self, null)
	get_tree().paused = false
	_begin_again()


## THE LEVEL SELECT'S TEST HERO for a class and a floor from the second (game.ts forTrial, readyFor: made by the game itself,
## assets/loot/trials.json), as a run to be put back: his level, his points spent, the ring lit, his gear, every word down to the
## floor in his pouch; the floors before it cleared, the way open to it.
func trial_run(c: String, d: int) -> Dictionary:
	var T: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["trials"]
	# (WS_LEVEL, a check's: whichever floor he is made for, the hero of that level, the floor as strong as it: portal_run.gd as_level)
	if PortalRun.as_level > 0 and d >= 1 and d <= 20:
		d = mini(PortalRun.as_level, PortalRun.DEEPEST)
	# (WS_REAL=1, a check's: no hero made for the floor but one who has played his way to its door: check_real_hero.gd, checks/real_heroes_check.json)
	if preload("res://scripts/test_switches.gd").env("WS_REAL") == "1":
		var real := _real_hero(c, d)
		if not real.is_empty():
			return real
	var h: Dictionary = T.get(c, T.get(made_as(c), T["warrior"])).get(str(d), {})
	return {"cls": c, "mode": "normal", "level": h.get("level", 1), "xp": 0, "points": 0, "attrs": h.get("attrs", {}), "gear": h.get("gear", {}),
		"bag": [], "words": h.get("words", {}), "gold": 0, "depth": d, "cleared": d - 1, "way": d, "ring": true}


## (WS_REAL) The hero `c` at the door of level `d`, as his own save has him; past the deepest that was played, the deepest.
static func _real_hero(c: String, d: int) -> Dictionary:
	const AT := "res://checks/real_heroes_check.json"
	if not FileAccess.file_exists(AT):
		return {}
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(AT)).get(c, {})
	while d > 1 and not all.has(str(d)):
		d -= 1
	return (all.get(str(d), {}) as Dictionary).duplicate(true).merged({"real": true, "oneLife": true, "asked": true, "ring": true}, true) if all.has(str(d)) else {}


## Whose test hero one of the six new heroes is made like (trials.json has none of theirs yet): the hero whose body and weapon stood in for his.
static func made_as(c: String) -> String:
	return str(SixHeroes.OF[c]["body"][0]).get_slice("-", 0) if SixHeroes.is_six(c) else c


## THE PRACTICE ROOM'S HERO for a class (game.ts forPractice, beginPractice: made by the game itself, assets/loot/trials.json
## `practice`), as a run to be put back: level 10, the ring lit, his gear, one of every other weapon in his bag, six of every word.
func practice_run(c: String) -> Dictionary:
	var P: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["practice"]
	var h: Dictionary = P.get(c, P.get(made_as(c), P["warrior"]))
	return {"cls": c, "mode": "normal", "level": h.get("level", 10), "xp": 0, "points": 0, "attrs": h.get("attrs", {}), "gear": h.get("gear", {}),
		"bag": (h.get("bag", []) as Array).filter(func(it): return it is Dictionary), "words": h.get("words", {}), "gold": 0, "depth": 4, "cleared": 0, "way": 1, "ring": true}


# --- THE SCREEN (engine/screen.ts) ---
## The game is laid out on a small screen of game pixels, about 270 tall, made bigger by a whole number so that every pixel stays
## square; the picture holds two picture pixels to a game pixel (RES). On a phone the app is held sideways and turns with it;
## PLAY UPRIGHT (the pause panel, the start screen's OPTIONS; main.ts turnLabel, flipTurn) holds it upright instead and lays the
## game out for that (a phone upright: about 295 by 543), kept with the device. `--upright=1`, for the checks: a window the shape
## of a phone held upright.
const TARGET_H := 270.0
const MIN_W := 270.0
const MIN_H := 200.0
## (EVEN_PIXELS: on a phone an odd number made one fewer, even, where the view stays within this many game pixels tall)
const MAX_H := 324.0
const SCREEN_KEEP := "user://touch.cfg"
## The player's choice: held upright (true) or sideways.
var upright := false
## PLAY UPRIGHT offered (the start screen's OPTIONS, the pause panel): OFF at his word, 22 Nov 2026: “I appreciate the work but no
## one is going to play this game upright”, then “Take upright out”. The game held sideways always (a choice kept from before
## is not read); the upright layout stays in the code, for `--upright=1` alone.
const UPRIGHT_ON := false


func _screen_start() -> void:
	var cf := ConfigFile.new()
	# (the checks are not held to a choice kept on this machine by an earlier one)
	if UPRIGHT_ON and cf.load(SCREEN_KEEP) == OK and _arg("shots") == "":
		upright = cf.get_value("screen", "upright", false) == true
	if _arg("upright") != "":
		upright = true
		DisplayServer.window_set_size(Vector2i(590, 1086))
	# (`--phone=WxH`, for the checks: a window a phone's screen's size in its own pixels, as 2532x1170)
	if _arg("phone") != "":
		var wh := _arg("phone").split("x")
		if wh.size() == 2:
			# (set on the root window itself: under the checks' X server, with no window manager, a window sized by the display server
			# alone left the root window believing it was still 960 by 540, and everything sized from it (the splash's pictures,
			# the stretch, a finger's place on the screen) was worked out for a window that was not there)
			get_tree().root.size = Vector2i(int(wh[0]), int(wh[1]))
	_turn()
	get_tree().root.size_changed.connect(fit_screen)
	get_tree().process_frame.connect(_watch_window)
	# (a check's: `--unread=1` names any packed picture shown through a material that does not read it: a black box)
	if _arg("unread") == "1":
		get_tree().process_frame.connect(_watch_unread)
	fit_screen()


## The phone held the chosen way (on a computer, nothing: its window is as it is).
func _turn() -> void:
	if not OS.has_feature("mobile"):
		return
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_PORTRAIT if upright else DisplayServer.SCREEN_SENSOR_LANDSCAPE)


## (engine/screen.ts resize) The game's screen, in game pixels, for the window as it is: the whole number of screen pixels to a
## game pixel that makes it about 270 tall (a phone's a little bigger), no narrower than 270 nor shorter than 200 if a smaller one
## can help it, and on a phone an even number where it may be.
func fit_screen() -> void:
	var win: Vector2i = DisplayServer.window_get_size()
	var dw := float(maxi(1, win.x))
	var dh := float(maxi(1, win.y))
	# (`--touchfit=1`, for the checks: sized as a phone sizes itself, a touchscreen there: check_android_screen.gd)
	var touch := DisplayServer.is_touchscreen_available() or _arg("touchfit") == "1"
	var s: int = maxi(1, ceili(dh / TARGET_H - 0.15) if touch else roundi(dh / TARGET_H))
	while s > 1 and (dw / s < MIN_W or dh / s < MIN_H):
		s -= 1
	if touch and s > 2 and s % 2 == 1 and dh / (s - 1) <= MAX_H:
		s -= 1
	# (two picture pixels to a game pixel: the screen pixels to a picture pixel, a whole number. ROUNDED DOWN, so that the picture
	# at that whole number never comes out bigger than the window: rounded up, a maximized window a few pixels off a multiple
	# (1920 by 1009 under a title bar and the taskbar) drew it at half the size in the middle of the window, and on a smaller screen
	# (1366 by 705) bigger than the window, cut off; his “the screen size still doesnt fit”, 28 Nov 2026)
	var k: int = maxi(1, s / 2)
	# (ANDROID'S SCREEN FITTED, on at his pick of 13 Dec 2026: android_fit.gd)
	k = preload("res://scripts/android_fit.gd").scale(self, k, dw, dh)
	var w: int = floori(dw / (2.0 * k)) * 2
	var h: int = floori(dh / (2.0 * k)) * 2
	get_tree().root.content_scale_size = Vector2i(w, h)
	place_safe()


## A PHONE'S NOTCH AND ROUNDED CORNERS (engine/screen.ts: the browser game kept its whole canvas within the page's
## env(safe-area-inset-*)): the screen's own things (the HUD, the small map and its panels, the gear screen) kept within the
## part of the screen the phone calls safe, the world still drawn out to every edge. How far in from each edge, in game pixels
## (l, t, r, b): none on a computer; `--safe=L,T,R,B`, in screen pixels, for the checks: a phone's as if.
func safe_insets() -> Dictionary:
	var out := {"l": 0.0, "t": 0.0, "r": 0.0, "b": 0.0}
	var win: Vector2i = DisplayServer.window_get_size()
	if win.x <= 0 or win.y <= 0:
		return out
	var cut := [0, 0, 0, 0]
	if _arg("safe") != "":
		var parts := _arg("safe").split(",")
		for i in mini(4, parts.size()):
			cut[i] = int(parts[i])
	elif OS.has_feature("mobile"):
		var safe: Rect2i = DisplayServer.get_display_safe_area()
		if safe.size.x > 0 and safe.size.y > 0:
			cut = [safe.position.x, safe.position.y, win.x - safe.end.x, win.y - safe.end.y]
	# (ANDROID'S SCREEN FITTED, on at his pick of 13 Dec 2026: both sides kept clear of the camera and the rounded corners: android_fit.gd)
	cut = preload("res://scripts/android_fit.gd").cut(self, cut, win)
	# (screen pixels to game pixels: the view is content_scale_size picture pixels across, two to a game pixel)
	var k: float = float(get_tree().root.content_scale_size.x) / float(win.x) / 2.0
	var keys := ["l", "t", "r", "b"]
	for i in 4:
		out[keys[i]] = ceilf(maxf(0.0, float(cut[i])) * k)
	return out


## The HUD, the small map and the gear screen set within the safe part of the screen (safe_insets), as the screen is now.
func place_safe() -> void:
	var s := safe_insets()
	for c in [_hud, _mini, _inv, _revive, potion_lesson, burn_lesson, word_lesson, meld_lesson, hand_lesson, royal_lesson]:
		if c != null and is_instance_valid(c):
			c.offset_left = s["l"] * 2.0
			c.offset_top = s["t"] * 2.0
			c.offset_right = -s["r"] * 2.0
			c.offset_bottom = -s["b"] * 2.0


## (main.ts turnLabel) The switch's words, on a phone: the other way to hold it.
func turn_label() -> String:
	return "PLAY SIDEWAYS" if upright else "PLAY UPRIGHT"


## (main.ts flipTurn) Held the other way, kept with the device. (On a computer, for the checks, the window turned.)
func flip_turn() -> void:
	upright = not upright
	var cf := ConfigFile.new()
	cf.load(SCREEN_KEEP)
	cf.set_value("screen", "upright", upright)
	cf.save(SCREEN_KEEP)
	_turn()
	if not OS.has_feature("mobile"):
		var win: Vector2i = DisplayServer.window_get_size()
		if (win.y > win.x) != upright:
			DisplayServer.window_set_size(Vector2i(win.y, win.x))
	fit_screen()


## ABILITIES: COOLDOWNS or MANA turned (main.ts flipLimit): the device's choice, kept; his moves made again under the other.
func flip_limit() -> void:
	loot.set_limit("cooldown" if loot.limit == "mana" else "mana")
	save_now()
	sfx.play("click")


## HIS TRY SWITCH, TRY: SWIPE+HOLD in the pause panel (swipe_hold.gd; his pick, 11 Dec 2026: “Yes, add a try switch
## (Recommended)”): turned at once and kept with the device. All the switch rules follows it as it is read: the gesture (touch.gd),
## A and Space (pad.gd, hero.gd), the roll (roll.gd), the HUD's and the guide's words; the trees are read again, the stones in them or
## not. A STONE TAKEN, THE SWITCH TURNED OFF: it sleeps (talents.gd asleep): kept in his list, out of the tree, doing nothing, and its
## point free to spend meanwhile; turned on again it is back, if a point is still free for it, else it goes and the point stays where
## he put it. No point is ever lost.
func flip_swipehold() -> void:
	var SH := preload("res://scripts/swipe_hold.gd")
	set_swipehold(not SH.on)
	SH.keep(SH.on)
	sfx.play("click")


func set_swipehold(v: bool) -> void:
	var SH := preload("res://scripts/swipe_hold.gd")
	var Tal := preload("res://scripts/talents.gd")
	SH.on = v
	Tal.D = {}
	Tal._b2_tree = {}
	Tal.ready_up()
	if _touch != null:
		_touch._release_all()
		_touch._swipehold = null
		_touch._last_flick = {}
	if _pad != null:
		_pad._a.reset()
	if hero != null:
		hero._space.reset()
		hero.auto_roll = Vector2.INF
		if hero.roll != null:
			hero.roll.stop()
		hero.aim_hold.clear()
		if hero.big != null:
			hero.big.stop()
		var was: Array = hero.talents.duplicate()
		hero.talents = Tal.clean(hero.cls, loot.talent_level(), hero.talents)
		hero.talents_changed()
		if hero.talents != was:
			save_now()


## THE PAUSE PANEL'S THIRD BUTTON (main.ts: "End run", or for a test hero "Leave"): back to the start screen. A hero of one's own is
## given up (main.ts clearSave: the run gone from the save, the Lexicon and the stash kept); a test hero leaves the save as it was.
func end_run() -> void:
	if daily != null:
		daily.leave()
		return
	# (THE BOSS DOOR'S FIGHT left: back in the practice room)
	if boss_fight != null:
		door_back("You left the fight.")
		return
	if saving and trial == 0 and not practice:
		Save.write(self, null)
	trial_file = {}
	new_hero = {}
	wake_note = ""
	get_tree().paused = false
	_begin_again()


## SAVE AND EXIT (the pause panel, in a level and in town; his words, 26 Dec 2026: “There’s no way to exit the game when you’re in a dungeon”): the
## hero and his level written as they stand, as when the app is closed (floor_keep.gd), then the start screen; CONTINUE there brings him back to the
## very place. It ends nothing and loses nothing. false: it could not be written, and he stays where he is.
func can_exit() -> bool:
	return saving and trial == 0 and not practice and boss_fight == null and daily == null


func save_and_exit() -> bool:
	if not can_exit() or _beginning_again or not save_now():
		return false
	trial_file = {}
	new_hero = {}
	wake_note = ""
	get_tree().paused = false
	_begin_again()
	return true


## THE GAME BEGUN AGAIN (its scene loaded afresh: a fallen hero's "Back to town" or "New run", END RUN, a new hero over a saved
## one, the practice room, the level select), ONCE THE PRESS THAT ASKED FOR IT IS OVER, never in the middle of it. The engine takes
## the old game off the screen the moment it is asked (SceneTree.change_scene_to_node), so a press handled where it asked found
## itself off the screen: touch.gd and minimap.gd then call get_viewport().set_input_as_handled() on no screen at all. On a
## computer that is only a script error; in the app's build (a release build: Godot checks no null there) it reads memory at
## nothing, and the app closes: the likeliest cause of his iPhone's closing as he tapped "Back to town" on the death screen (his
## words, 1 Dec 2026: “The game crashed when I died”). `--only=death610 --tap=1` (check_death_610.gd) taps it as a finger does.
## Asked twice before it is done, once.
var _beginning_again := false


func _begin_again() -> void:
	if _beginning_again:
		return
	_beginning_again = true
	get_tree().reload_current_scene.call_deferred()


## THE BOSS DOOR (boss_door.gd): a boss picked from its list: the game begun again with the hero of the practice room's class made
## for that boss's fight, in his hall (boss_fight.gd); never saved.
func door_fight(kind: String, cls := "") -> void:
	if _beginning_again:
		return
	new_hero = {"cls": cls if cls != "" else hero.cls, "bossdoor": kind}
	door_list = null
	get_tree().paused = false
	_begin_again()


## (THE BOSS DOOR'S FIGHT over: won, fallen or left) Back in the practice room, the game begun again there, told `line`.
func door_back(line: String) -> void:
	if _beginning_again:
		return
	new_hero = {"cls": hero.cls, "practice": true, "doorline": line}
	trial_file = {}
	get_tree().paused = false
	_begin_again()


func _picked(c: String, m: String, first: String) -> void:
	if _cards != null:
		_cards.queue_free()
		_cards = null
	_drop_held_clicks()
	sfx.process_mode = Node.PROCESS_MODE_INHERIT
	get_tree().paused = false
	set_class(c, true)
	hero_mode = m
	_one_life_new()
	_build(first, "start")
	_warp_in()


## (main.ts enter: they warp in where the run begins: fx.arrive, the ring and the motes of a warp, the figure coming together)
func _warp_in() -> void:
	hero.arrive()
	# (and a line of his own as he comes into a dungeon; in town there is nothing to say it about: speech.gd)
	if _speech != null:
		_speech.arrived()
	if fx != null:
		var C := preload("res://scripts/fx_looks.gd").P
		var cols := PackedColorArray([C["tl5"], C["tl4"], C["white"]])
		fx.ring(hero.world.x, hero.world.y, 0.9, 0.3, cols, false)
		for i in 18:
			fx.mote(hero.world.x, hero.world.y, cols)
	sfx.play("portal")


## HIS CLASS (game/defs.ts CLASSES): his pictures, his three moves (the Warrior's in hero.gd, any other's by its kit,
## scripts/heroes/<class>.gd), the attribute they grow with; and for a new hero (`fresh`) his starting attributes and weapon
## (items.ts starterWeapon).
func set_class(c: String, fresh: bool) -> void:
	# (THE DEMON, a hero of his own: heroes/demon.gd DEMON_HERO, off)
	if DemonHero.on():
		DemonHero.install(loot)
		if preload("res://scripts/aimed.gd").SWIPE_HOLD_ALL:
			preload("res://scripts/aimed.gd").install()
	SixHeroes.install()
	if not Words.data()["classes"].has(c):
		c = "warrior"
	if hero.cls != c or fresh:
		hero.talents = preload("res://scripts/talents.gd").starting(c)
		hero.picks = {}
	hero.cls = c
	# (in his town, the camp and the rim, his weapon on his back: render.ts, the heroes' art `town: game.level.town`; the bake's
	# `town` key, art/heroes3.ts; anywhere else, the dungeon's)
	if c == "demon":
		# (his pictures the Warlock's demon's, the same in a town)
		var dm = DemonHero.pictures()
		hero.arts = {"dungeon": dm, "town": dm}
	elif SixHeroes.is_six(c):
		# (his moves' names, texts and times as he is before he has anything in his other hand: hero.gd _lay_arts lays them on again when that changes)
		hero._six_way = ""
		SixHeroes.named_for(c, "")
		hero.arts = SixHeroes.arts(c)
	else:
		hero.arts = {"dungeon": BakedHero.new(HERO_DIR, Hero.group_of(c)), "town": BakedHero.new(HERO_DIR, Hero.group_of(c), "town")}
	# (THE WARLOCK: his arm blazing while his pact is full, the bake's `blaze` key; and the demon, a group of its own since 25.3.22)
	if c == "warlock":
		hero.arts["blaze"] = BakedHero.new(HERO_DIR, c, "blaze")
		hero.arts["demon"] = BakedHero.new(HERO_DIR, "warlock-demon", "demon")
	# (his own pictures: a unique weapon he holds is looked at again next frame, hero.gd dress)
	hero.skin = ""
	hero.art = hero.arts["town" if is_home(place) else "dungeon"]
	hero.loadout.cls = c
	hero.loadout.refresh()
	hero.kit = null
	hero.loadout.form_moves = []
	hero.weapon = "greatsword"
	if c != "warrior" and ResourceLoader.exists("res://scripts/heroes/%s.gd" % c):
		# (THE HEROES FIRST: his rules, where they are others with him drawn new: first/first.gd kit_of)
		hero.kit = load(hero.First.kit_of(c, "res://scripts/heroes/%s.gd" % c)).new(hero)
	# (THE WARRIOR'S WEAPON: the battle axe's or the warhammer's moves and pictures, where his tree has picked one: hero.gd arm)
	hero.on_armed = _armed
	hero.arm()
	loot.set_class(c, fresh)


## (the place's perils, after which his kit's look is laid: _kit_look)
var _perils: Node = null
var _kit_lookn: Node = null


## His kit's own look of what he sends and lays (heroes/<class>_look.gd; the Warrior's axe and hammer, the kit's look_path), laid in
## the place under everyone, just after its perils; laid afresh when his kit changes in the place (hero.gd arm).
func _kit_look() -> void:
	if _kit_lookn != null and is_instance_valid(_kit_lookn):
		_kit_lookn.queue_free()
	_kit_lookn = null
	if hero.kit == null or _place == null or _perils == null or not is_instance_valid(_perils):
		return
	var look_path: String = hero.kit.look_path() if hero.kit.has_method("look_path") else "res://scripts/heroes/%s_look.gd" % hero.cls
	if not ResourceLoader.exists(look_path):
		return
	var kl = load(look_path).new()
	kl.kit = hero.kit
	kl.loot = loot
	_place.add_child(kl)
	_place.move_child(kl, _perils.get_index() + 1)
	hero.kit.look = kl
	_kit_lookn = kl


## (THE WARRIOR'S WEAPON picked or changed: hero.gd arm) His kit's look laid afresh; every greatsword, axe or hammer he has made it.
func _armed() -> void:
	_kit_look()
	if loot != null:
		loot.all_for_him()


## THE PLACES PAINTED ANEW (places_anew.gd, off; `--placesanew=all`): the new place of the floor he is on; null where there is none, or none wanted.
const PrisonWhole := preload("res://scripts/prison_whole.gd")
const TownAnew := preload("res://scripts/town_anew.gd")
const CampAnew := preload("res://scripts/camp_anew.gd")
const RimAnew := preload("res://scripts/rim_anew.gd")
const ChainedShore := preload("res://scripts/shore/ship_shore.gd")
const TrollCity := preload("res://scripts/jungle/troll_city.gd")
var prison_anew = null


## WHAT A PLACE LEAVES BEHIND IS LET GO OF WITH IT: what the bosses' own scripts keep between frames, not in the place itself, and so not
## gone with it: the Censor's ink (each of its marks holds his whole figure, 663 MB: act2/censor.gd pool), the Colossus's pictures, those
## asked for and not yet come too (act1/colossus_art.gd), the Unfinished's and the Warped Wordsmith's sheets of pieces.
const Late := preload("res://scripts/late_flags.gd")
func _leave_nothing() -> void:
	Late.tell("act2/censor", "forget")
	Late.tell("act1/colossus_art", "let_go_all")
	Late.tell("act1/colossus_draw", "forget")
	preload("res://scripts/headsman_anew.gd").drop()
	Late.tell("act1/unfinished_marks", "forget")
	Late.tell("act3/ws_paint", "forget")
	# (from a floor only: what is fetched ahead for the next one while he is in town lies in the same places)
	if place != "" and not is_home(place):
		Late.leave()


## Lay a place out, and set him down in it: `arrive` says where (the town's start, the foot of floor 1's gate, the top of
## the town's stairs).
## THE MIST WOLF'S FROZEN LAKE (snow/wolf_lake.gd WOLF_ICE, off; `--wolfice=1 --place=wolf_lake` for a run), while he is on it; null anywhere else.
## THE DESERT'S FIVE FLOORS (desert.gd), whichever of them he is on; null anywhere else.
const Desert := preload("res://scripts/desert.gd")
var desert = null
var pyramid:
	get: return desert if desert != null and Desert.card == "pyramid_floor" else null
var salt:
	get: return desert if desert != null and Desert.card == "salt" else null
const WolfLake := preload("res://scripts/snow/wolf_lake.gd")
var lake = null


func _build(where: String, arrive: String) -> void:
	# (the first word still on its way out of the ring's light: his before the town goes)
	if town != null and is_instance_valid(town):
		town.word_now()
	lake = null
	desert = null
	load("res://scripts/act1/mistwolf_anew.gd").on_ice = WolfLake.WOLF_ICE and where == "wolf_lake"
	# (THE BOSS FOUGHT AGAIN: a boss's fight is of the floor it was begun on; a new place, none begun)
	retry = {}
	fall_retry = false
	_crumbs = []
	# (words laid on a stronghold's altar and not burned go back to him as he leaves the floor: act1/holds.gd)
	if holds != null and is_instance_valid(holds):
		holds.give_back()
	# (and the altar rooms Siege laid beside a floor's own strongholds: door_words.gd)
	if quest610 != null and quest610.rooms != null and is_instance_valid(quest610.rooms):
		quest610.rooms.give_back()
	if hero.get_parent() != null:
		hero.get_parent().remove_child(hero)
	if _place != null:
		await Ahead.let_go(_place)
	_leave_nothing()
	# (THE SKILL TREES: Unbreakable once in each dungeon: game.ts enterDungeon, from his town or the camp into a floor)
	if is_home(place) and not is_home(where):
		hero.unbroken = false
	place = where
	# (A FLOOR'S PACKS LAID ANEW EACH VISIT: no visit's number while he is anywhere but a floor; the saved one good only for the first
	# place laid after the game is brought back)
	visit_place = ""
	visit_seed = -1
	visit_lay = {}
	visit_mdata = {}
	_visit_kept = visit_keep
	visit_keep = {}
	# (A FLOOR LAID NEW ON EACH VISIT: which of the floor's layings this visit is, by the visit's own number, before anything of it is
	# read; a game brought back onto this floor lays the one it was on: new_floor.gd)
	_visit_early = -1
	ChainedShore.called(PortalRun.active(self), PortalRun.laying(self))
	Desert.called(self)
	NewFloor.pick = {}
	if NewFloor.on and where.begins_with("floor"):
		_visit_early = _visit_seed_for(where)
		var kept := str(_visit_kept.get("layout", "")) if str(_visit_kept.get("place", "")) == where else ""
		if kept == "" and PortalRun.laying(self) != "" and Desert.files(where) == "":
			kept = PortalRun.laying(self)
		NewFloor.enter(where, _files_today(where), _visit_early, kept)
	# (ONE FLOOR IS ONE RUN: everything random as this floor is laid goes by its visit's number, so that one left halfway is laid the
	# same when it is picked up again: floor_keep.gd)
	var one: bool = OneFloor.on() and where.begins_with("floor")
	# (ONE RUN: home, the run over, he may rise again on the next)
	if OneFloor.on() and (not one or (place != "" and is_home(place) and kept_floor.is_empty())) \
			and not (OneRun.on() and risen_on == "final" and (final_open or (PortalRun.on() and endless > 0 and PortalRun.last_hall(self)))):
		# (ONE RUN: at the bottom of the shaft once too, for as long as its landing is open to him)
		risen_on = ""
	if one:
		if _visit_early < 0:
			_visit_early = _visit_seed_for(where)
		FloorKeep.dice(where, _visit_early)
	# (floor 1's gate up to the town: today's, or the opened floor's own beside its files: OPEN_ROOMS, tools/godot_export.ts)
	if where == "floor1":
		_gate = _floor1_gate()
	hero.in_town = is_home(where)
	# (ENDLESS MODE: in town he is on no endless level; the waypoint takes him back to the one he reached)
	if not where.begins_with("floor") and where != "final":
		in_endless = false
	# (THE BOTTOM OF THE SHAFT: an endless level to the rest of the game, its own place)
	in_final = where == "final"
	if not hero.arts.is_empty():
		hero.art = hero.arts["town" if is_home(where) else "dungeon"]
	_place = Node2D.new()
	# (NO WAITING: laid in pieces under the light, nothing of it is seen till it is whole: portal_ahead.gd)
	_place.visible = not Ahead.cut
	add_child(_place)
	move_child(_place, 0)
	var dir := dir_of(where)
	PortalRun.most = float(PortalRun.MOST["boss"]) if PortalRun.active(self) else 0.0
	# (the floor he is leaving: in town the game's depth is still that floor's, and the wordsmith's shelf is drawn from its words)
	if map != null and int(map.depth) >= 1:
		last_floor = int(map.depth)
		# (THE PORTAL RUN: the level it was, whichever floor it was laid as: what the town sells after it goes by that)
		if PortalRun.counts(self):
			last_floor = PortalRun.played
	map = await Ahead.ready("map " + dir, func(): return FloorMap.new(dir + "/layout.json"))
	# (THE PORTAL RUN: a level's own name, where its floor's is another's: portal_run.gd)
	if where.begins_with("floor"):
		await Ahead.aside(PortalRun.on_map.bind(self, map))
	# (ROOM TO FIGHT, floors painted anew: what stood in the way of a boss's fight stands by the wall: room_to_fight.gd)
	await Ahead.breath("the map's own")
	await Ahead.aside(preload("res://scripts/room_to_fight.gd").lay.bind(map, where, files_of(where)))
	# (THE HEADSMAN'S YARD, ROOM TO FIGHT: floor 2 painted anew, his room laid wider: headsman_yard.gd)
	if where == "floor2":
		await Ahead.aside(preload("res://scripts/headsman_yard.gd").lay.bind(map, files_of(where)))
	# (STRONGHOLDS ON ANY ENDLESS LEVEL, THE CULT'S GATES AT THE MAP'S EDGE: rows past its south edge for the halls beyond them,
	# before anything sizes itself by the floor: act1/altar_rooms.gd)
	var gates: int = AltarRooms.gates_for(self, where)
	if gates > 0:
		map.grow_south(AltarRooms.band_rows(gates, map.w))
	# (THE FEN'S WALKWAYS REMADE, floor 10, its switch on: their ground laid before anything sizes itself by the floor:
	# act1/f10_walkways.gd)
	await Ahead.aside(F10Walk.lay.bind(map, dir))
	# (FLOOR 10'S WAY IN TO ITS BOSS, its switch on: the causeway's ground, after the walkways': act1/f10_gate.gd)
	await Ahead.aside(F10Gate.lay.bind(map))
	# (the camp has its look and no stone of its own: the town's stands in for the walls it never builds)
	var ground := GroundArt.new(dir if preload("res://scripts/packed.gd").has(dir + "/ground.json") else TOWN_DIR, preload("res://scripts/nothing_old.gd").place(where, look_of(where)))
	# (THE WORDSMITH'S TRADE: coming into town, his shelf for this visit, and nothing of the hero's sold him yet: game.ts rollShop)
	await Ahead.breath("its ground's picture")
	if is_home(where):
		# (THE VENDORS' NEW STOCK, loot.gd VENDOR_REFRESH: the Armourer's and the Mystic's shelves anew if he has gained a level since
		# they were last stocked; only here, as he comes in, never during a visit)
		if loot.restock_due():
			loot.roll_shops()
		loot.roll_word_stock(last_floor)

	# THE PLACE'S LOOK as the game draws it (look.gd), where tools/godot_looks.ts has recorded one; else the plain ground
	await Ahead.breath("the shelves")
	var looked := Look.has_look(look_of(where))
	var back := Node2D.new()
	_place.add_child(back)
	var floor_layer: Node2D
	if WolfLake.WOLF_ICE and where == "wolf_lake":
		lake = WolfLake.new()
	if Desert.files(where) != "":
		desert = Desert.open(Desert.card, dir)
	if looked or lake != null or desert != null:
		floor_layer = Node2D.new()
	else:
		var fl := FloorLayer.new()
		fl.map = map
		fl.art = ground
		floor_layer = fl
	_place.add_child(floor_layer)
	var look_flats := Node2D.new()
	_place.add_child(look_flats)
	# (what lies flat on the floor: a rug, the circle of runes, stairs; then the moves' marks; then everyone, in order)
	var flats := Node2D.new()
	_place.add_child(flats)
	var perils := Perils.new()
	perils.map = map
	_place.add_child(perils)
	# (a class's own look of what he sends and lays: heroes/<class>_look.gd)
	if hero.kit != null:
		hero.kit.clear()
	_perils = perils
	_kit_look()
	await Ahead.breath("the hero's own look")
	var stands := Stands.new()
	# (THE FRONT WALL'S END SEEN THROUGH WITH THE REST, stands.gd FRONT_CORNER; `--frontcorner=1` for its pictures)
	Stands.front_corner = Stands.FRONT_CORNER or _arg("frontcorner") == "1"
	perils.stands = stands
	stands.map = map
	stands.art = ground
	stands.build_walls = not looked and lake == null and desert == null
	# (every wall stands and fades round him on floors 1 to 5; the town's hall leaves its near walls out)
	stands.fade = not is_home(where)
	_place.add_child(stands)
	if _hero_light != null:
		_hero_light.queue_free()
		_hero_light = null
	look = null
	prison_anew = null
	# (NIGHT, night.gd: night until the ride up from floor 5 brings the morning)
	preload("res://scripts/night.gd").morning = loot.morning
	# (THE TOWN'S STAIRS BLOCKED: shown filled with the fall where the rule says so, town_stairs_blocked (never with the switch
	# off); the look reads it as it is laid, the town as it is made (town.gd: the top step shut, no walk down). Not in the look's
	# own check (--only=townstairs), which sets it for itself)
	if _arg("only") != "townstairs":
		TownStairs.blocked = where == "town" and town_stairs_blocked()
	# (THE CITY TOWN'S MOMENTS: the camp's look read with its hill stair's stretch of front made ready for it: city_stair.gd lay)
	preload("res://scripts/city_stair.gd").laid = where == "camp" and city_stair_on()
	# (THE CITY TOWN'S OTHER FOUR MOMENTS: the look's own carts hauled aside not drawn: city_more.gd lay)
	preload("res://scripts/city_more.gd").laid = where == "camp" and city_more_on()
	await Ahead.breath("stands")
	if looked:
		look = Look.new()
		look.place = look_of(where)
		# (floor 2 under one night sky, look.gd F2_SKY; `--f2sky=1` for its pictures)
		look.f2_sky = look.F2_SKY or _arg("f2sky") == "1"
		look.f2_keep = look.F2_KEEP or _arg("f2keep") == "1"
		look.wall_tops = look.WALL_TOPS or _arg("walltops") == "1"
		look.mend = look.MEND or _arg("mend") == "1"
		# (seen through the same way on every floor, look.gd SEE_ONE; `--seeone=1` for its films)
		look.see_one = look.SEE_ONE or _arg("seeone") == "1"
		# (FLOOR 6'S UNFINISHED MADE AGAIN, act1/unfinished.gd UF2: `--uf2=1` for its films)
		if _arg("uf2") == "1":
			preload("res://scripts/act1/unfinished.gd").UF2 = true
		elif _arg("uf2") == "0":
			preload("res://scripts/act1/unfinished.gd").UF2 = false
		# (full walls on floors 1 to 5 as the city's, look.gd FULL_WALLS; `--fullwalls=1` for its films: it brings SEE_ONE with it)
		look.full_walls = look.FULL_WALLS or _arg("fullwalls") == "1"
		if look.full_walls:
			look.see_one = true
		# (THE CHAINED FOE MADE PLAIN: `--chainsigns=1` for its pictures: chained_rare.gd)
		if _arg("chainsigns") == "1":
			preload("res://scripts/chained_rare.gd").signs_now = true
		# (THE SONGBIRD MADE PLAIN: `--songbirdsigns=1` for its pictures and the other checks with it on: act3/quest1620.gd)
		if _arg("songbirdsigns") == "1":
			preload("res://scripts/act3/quest1620.gd").signs_now = true
		look.back_layer = back
		look.floor_layer = floor_layer
		look.flat_layer = look_flats
		look.stands = stands
		# (EVERY PLACE PAINTED ANEW, places_anew.gd, off: a floor made solid under one light stands in for its look)
		await Ahead.aside(PrisonWhole.take_in.bind(where))
		prison_anew = PrisonWhole.place(where, look.place)
		if TownAnew.here(where, look.place):
			prison_anew = TownAnew.new()
		if CampAnew.here(where, look.place):
			prison_anew = CampAnew.new()
		if RimAnew.here(where, look.place):
			prison_anew = RimAnew.new()
		if ChainedShore.here(where, look.place):
			prison_anew = ChainedShore.new()
		if TrollCity.here(where, look.place):
			prison_anew = TrollCity.new()
		if prison_anew != null:
			prison_anew.main = self
			prison_anew.hero = hero
			prison_anew.stands = stands
			prison_anew.laying = look.place
			prison_anew.by_day = loot.morning
			look.anew = prison_anew
			_place.add_child(prison_anew)
		# (THE STAIRS CAVED IN: floor 1's stairwell's daylight out, its light and the pool of it on the floor: cave_in.gd)
		if where == "floor1" and cave_in_on() and loot.stairs_caved:
			look.lights_out = [Vector2(-1758.4, 1234.8) + _gate_shift(), Vector2(-1758.0, 1241.0) + _gate_shift()]
		await Ahead.breath("the place's script")
		# (what the look asks of it as it comes in: reckoned aside)
		if Ahead.cut and prison_anew != null:
			await Ahead.aside(look.ask_anew)
		_place.add_child(look)
		await Ahead.breath("the look")
		# (THE FEN'S WALKWAYS REMADE: their pictures under all that stands, the look's own things where they now are not drawn)
		if prison_anew == null:
			F10Walk.dress(self, look, look_flats, dir)
		# (FLOOR 10'S WAY IN TO ITS BOSS: the causeway under all that stands, the gate among it, the mist over: act1/f10_gate.gd)
		f10gate = F10Gate.dress(self, look, look_flats, stands)

	if lake != null:
		lake.flats = flats
		lake.stands = stands
		lake.hero = hero
		lake.main = self
		lake.lay(floor_layer, map)
		_place.add_child(lake)
	if desert != null:
		Desert.put(self, floor_layer, {"flats": flats, "stands": stands, "hero": hero, "main": self, "sfx": sfx})
	await Ahead.breath("the look's own")
	hero.map = map
	# (what of the look stands behind raised ground, cut off by it: look.gd clip_behind)
	if look != null:
		look.clip_behind(map)
	var at := map.start
	var face := Vector2(1, 0)
	match arrive:
		"start":
			if where == "town":
				face = Vector2(-0.7071, -0.7071)
			elif where == "rim":
				# (game/rim.ts RIM_ARRIVE: before the gate, the pit before him)
				face = Vector2(0.7071, 0.7071)
			elif where == "final":
				# (final_arena.ts FINAL_ARRIVE: in the portal's light, looking across at him)
				face = Vector2(-0.7071, -0.7071)
		"stairs":
			# (game.ts enterDungeon('gate'): 1.7 tiles inside floor 1's gate, facing into the room)
			at = Vector2(_gate["hero"]["x"], _gate["hero"]["y"])
			face = Vector2(_gate["hero"]["fx"], _gate["hero"]["fy"])
		"way":
			# (game.ts enterTown('way'), enterDungeon('way'): out of the waypoint's column of light)
			if is_home(where) and looked and look.data.has("waypoint"):
				at = Vector2(look.data["waypoint"]["wx"], look.data["waypoint"]["wy"])
				face = Vector2(0.7071, 0.7071)
			elif one:
				# (ONE FLOOR IS ONE RUN: out of the light at the floor's own start)
				if map.start_face != Vector2.ZERO:
					face = map.start_face
			elif map.waypoint != null:
				at = Vector2(map.waypoint["x"], map.waypoint["y"])
		"gate":
			# (game.ts enterTown('stairs'): by the top step of the town's stairs, facing away from them)
			var st: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(TOWN_DIR + "/layout.json"))["stair"]
			at = Vector2(st["x"] - 1.1, st["y"] + 1.0)
			face = Vector2(-1, 0)
		"down":
			# (game.ts enterDungeon: where the floor's way in sets him down, facing as the game has him)
			if map.start_face != Vector2.ZERO:
				face = map.start_face
		"cage":
			# (game.ts enterTown('cage'): up the shaft from floor 5, in the cage in the hall's near corner, looking out of it;
			# ways.ts TOWN_SHAFT)
			at = Vector2(20.5, 18.5)
			face = Vector2(-0.7071, -0.7071)
		"in_gate" when where == "camp":
			# (game.ts enterTown('gate') into the camp, from floor 10: in through its city gate, at its mouth, looking in: CAMP.arrive)
			at = map.start
			if map.start_face != Vector2.ZERO:
				face = map.start_face
		"in_gate":
			# (game.ts enterTown('gate'), from floor 10: just inside the gate, which is up behind him as he comes through it and
			# falls once he has walked off (town.gd); ways.ts TOWN_GATE, its doorway's first tile and its line)
			var g = JSON.parse_string(FileAccess.get_file_as_string(TOWN_DIR + "/layout.json")).get("gate")
			if g != null:
				at = Vector2(float(g["a"]) + 1.5, float(g["face"]) - 1.0 + 2.2)
			face = Vector2(0.7071, 0.7071)
	came_in_gate = arrive == "in_gate"
	at = _open_floor_near(at)
	hero.world = at
	hero.home = at
	hero.face = face
	stands.add_child(hero)
	stands.hero = hero
	if prison_anew != null:
		await prison_anew.lay(_place, back, floor_layer)
		await Ahead.breath("the place laid")
	if look != null:
		_hero_light = look.lighting(_place, hero, 170.0 if where == "town" else 165.0)

	await Ahead.breath("his light")
	var monsters := Monsters.new()
	monsters.map = map
	monsters.sfx = sfx
	monsters.hero = hero
	monsters.stands = stands
	monsters.perils = perils
	monsters.loot = loot
	monsters.main = self
	perils.hero = hero
	perils.sfx = sfx
	perils.look = look if looked else null
	# (what the fight shows of a blow and of a word: the rules tell it, fx.gd draws it. Over the floor and its marks, under
	# what stands)
	await Ahead.breath("monsters")
	fx = Fx.new()
	# (its lights are cut in the place's dark; the monsters' state is shown off them, and through them the hero and the floor)
	fx.look = look if looked else null
	fx.monsters = monsters
	_place.add_child(fx)
	_place.move_child(fx, perils.get_index() + 1)
	hero.fx = fx
	monsters.fx = fx
	# (the ground his moves leave, and what it does to the monsters on it: wakes.gd. On the floor, under the monsters' own
	# marks and under what stands)
	wakes = Wakes.new()
	wakes.map = map
	wakes.monsters = monsters
	wakes.sfx = sfx
	wakes.fx = fx
	wakes.foe = _foe
	fx.wakes = wakes
	_place.add_child(wakes)
	_place.move_child(wakes, perils.get_index())
	hero.wakes = wakes
	await Ahead.breath("fx")
	_place.add_child(monsters)
	if prison_anew != null:
		prison_anew.monsters = monsters
		prison_anew.loot = loot
	# (the soft shadow under every figure, the hero's and each monster's: shadows.gd. Over the floor and its marks, under what
	# stands)
	var shadows := Shadows.new()
	shadows.hero = hero
	shadows.monsters = monsters
	_place.add_child(shadows)
	_place.move_child(shadows, fx.get_index() + 1)
	if not is_home(where):
		# (ENDLESS MODE: an endless level's monsters as strong as its level: endless_strength)
		# (the arena's boss was made for Endless 1, at its depth: monsters.json `power`)
		monsters.strength = endless_strength(last_built() + 1 if where == "final" else map.depth) if in_endless else {}
		# (THE PORTAL RUN: a level as strong as its number, whichever floor it is laid as: portal_run.gd)
		var as_n: int = PortalRun.other_level(self, map.depth) if where.begins_with("floor") else 0
		if as_n > 0:
			monsters.strength = PortalRun.strength(self, map.depth, as_n)
		# (FOE_WORDS: the words burned in at the gate, every monster's, a melded word its two words and itself: foe_melds.ts)
		if not dungeon_words.is_empty():
			if monsters.strength.is_empty():
				monsters.strength = {"life": 1.0, "boss": 1.0, "dmg": 1.0, "xp": 1.0, "words": []}
			# (Plundering burned in is carried by none of them: its gold is the level's instead, loot.gd DOOR_GOLD_WORDS)
			monsters.strength["laid"] = FoeWords.foe_words_of(dungeon_words.filter(func(w): return not loot.DOOR_WORDS.has(str(w))))
		await Ahead.breath("shadows")
		var mdata: Dictionary = await Ahead.ready("who " + dir, func(): return JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/monsters.json")))
		# (NO ENEMY IS CALLED GUARDIAN: a treasure's keeper by his own name: foe_names.gd)
		preload("res://scripts/foe_names.gd").read(mdata, files_of(where))
		if where == "floor2":
			preload("res://scripts/headsman_yard.gd").his_place(mdata, files_of(where))
		if desert != null:
			Desert.before(self, monsters, mdata)
		# (THE PORTAL RUN: one level has one boss: portal_run.gd one_boss)
		if where.begins_with("floor") and PortalRun.active(self):
			PortalRun.one_boss(self, mdata, map)
		# (THE MIST WOLF IS MET ON HIS LAKE, WHERE HE HAS IT, AND NOWHERE ELSE: none in the pinewood's glade then: snow/wolf_lake.gd)
		if where == "floor9" and WolfLake.WOLF_ICE:
			mdata["monsters"] = (mdata["monsters"] as Array).filter(func(d): return str(d["kind"]) != "mistwolf")
		# (the kinds of which the floor's file itself lays a plain one, before this visit's rolls: monsters.gd CRIER_CALLS)
		monsters.file_plain = Monsters.plain_kinds(mdata)
		# (A FLOOR'S PACKS LAID ANEW EACH VISIT: its ordinary packs dealt out afresh by the visit's number, before any grows: shuffle_visit.gd)
		if SHUFFLE_EACH_VISIT and where.begins_with("floor"):
			visit_seed = _visit_early if _visit_early >= 0 else _visit_seed_for(where)
			visit_place = where
			if as_n > 0:
				PortalRun.suit(self, mdata, map.depth, as_n, visit_seed)
			# (NEW KINDS AND NEW WORDS EACH VISIT: the words found at this level, as grow_packs reckons it: an endless level's, the floor's)
			var roll := {}
			if visit_roll:
				roll = {"pool": loot.words_found_at(endless_power() if in_endless else (as_n if as_n > 0 else int(map.depth))), "depth": int(map.depth), "kinds": true, "bosses": BOSS_WORDS_EACH_VISIT, "royals": QuestsOneFloor.on() and not in_endless}
			# (the desert's packs wait each in a place of its own: dunefolk/waiting.gd)
			if desert == null:
				visit_lay = await Ahead.aside(ShuffleVisit.lay.bind(mdata, map, visit_seed, roll))
			visit_mdata = mdata
		await Ahead.breath("the packs dealt")
		# (A FLOOR BROUGHT BACK IS THE SAME FLOOR: on a floor's visit with its number, the dice of what is laid after the deal by the
		# visit's number: an endless level's packs growing and its prize carriers, and on any floor the word put in place of a carried
		# one that may not drop there (loot.gd drop_ok, tilt_word), so that a game brought back onto it lays the same: fix/visit-same.
		# Dice of their own: the game's own are left as they were)
		var vrng: RandomNumberGenerator = null
		if where.begins_with("floor") and visit_seed >= 0:
			vrng = RandomNumberGenerator.new()
			vrng.seed = hash("laid after %d %s" % [visit_seed, where])
		if where != "final" and desert == null:
			grow_packs(mdata, endless_power() if in_endless else (as_n if as_n > 0 else int(map.depth)), vrng)
		# (ENDLESS ANY LEVEL: the royals' packs on an endless level of any floor, by the level's luck: royal_packs)
		if in_endless and where != "final":
			royal_packs(mdata)
		await Ahead.breath("the packs grown")
		# (THE RIM'S DOOR: what each monster carries tilted toward the runes burned in, as every rune that drops there is: loot.gd
		# tilt_word)
		# (THE RARE RUNES: what may not drop here carried by none, another in its place: loot.gd drop_ok)
		if where != "final":
			# (what may drop here asked of the floor being laid, not of the place he comes from: loot's own map is set only as he
			# comes in (loot.gd enter_place), and till then loot.gd power() is the last place's depth: fix/visit-same)
			if map != null:
				loot.map = map
			# (WHAT HIS NAME SAYS, WHAT HE FIGHTS WITH, WHAT HE CARRIES: one roll for all three, and for his pack: foe_runes.gd)
			preload("res://scripts/foe_runes.gd").settle(self, mdata, vrng)
		await Ahead.breath("what they carry")
		# (THE FLOOR'S PAY HELD: a longer floor's laid monsters pay its factor of their file's pay, never on an endless level or the
		# final arena: loot.gd PAY_HELD)
		if pay_held_given.has(where) and not mdata.has("payHeld"):
			mdata["payHeld"] = pay_held_given[where]
		var held: float = 1.0 if in_endless or where == "final" else loot.held_factor(mdata)
		# (FLOOR 2'S WALL CLIMBERS, behind WALL_CLIMBERS: on its courtyards' outer walls, laid after its packs: climbers.gd)
		if where == "floor2" and wall_climbers_on():
			await Ahead.aside(Climbers.lay.bind(mdata, map, "res://assets/looks/%s_tops.json" % files_of(where)))
		if daily != null:
			daily.dice("the foes")
			daily.bare(mdata)
		# (A PLACE THAT SAYS ITSELF WHO WAITS IN IT, off with its switch: jungle/troll_city.gd folk)
		if prison_anew != null and prison_anew.has_method("folk"):
			prison_anew.folk(mdata)
			# (the first five levels' foes named by the damage words alone, these too: foe_runes.gd)
			if where != "final":
				preload("res://scripts/foe_runes.gd").early(loot, mdata.get("monsters", []), vrng)
		# (WHO LIVES ON WHICH FLOOR: whoever is not of this one's row gives his place to one who is: who_lives.gd)
		WhoLives.settle(mdata, files_of(where), visit_seed)
		await monsters.load_floor(dir + "/monsters.json", MONSTER_DIR, mdata, held)
		await Ahead.breath("the monsters")
		# (HORDES: the floor's crowds laid out along the way, their share taken from its packs: horde.gd)
		loot.thin = 1.0
		if Horde.HORDES and where.begins_with("floor") and desert == null:
			await Horde.lay(self, monsters, map, visit_seed)
		_chained_mdata = mdata
		floor_mdata = mdata
		await Ahead.breath("the crowds")
		# (THE PRIZE CARRIERS: one carrying Plundering or Greed stands out, its pillar of light, its finding told: prize_carry.gd)
		if monsters.stands != null and monsters.stands.get_node_or_null("PrizeCarry") == null:
			var pc = PrizeCarry.new()
			pc.name = "PrizeCarry"
			pc.mgr = monsters
			monsters.stands.add_child(pc)
		if PrizeCarry.ON:
			for m in monsters.list:
				var pz: String = PrizeCarry.prize_of(m)
				if pz != "":
					loot.say("A monster on this floor carries %s." % PrizeCarry.NAME[pz], PrizeCarry.COL[pz][2])
					break
		# (ENDLESS ANY LEVEL: the Bells on an endless level of a floor that has none of its own, by the level's luck: bells_any.gd)
		if in_endless and where != "final" and monsters.bells.is_empty() and BellsAny.ON:
			var br := RandomNumberGenerator.new()
			if bells_seed >= 0:
				br.seed = bells_seed
			elif one:
				br.seed = hash("bells %d" % _visit_early)
			else:
				br.randomize()
			# (THE DOOR WORDS: Toll burned in, the Bells for sure: door_words.gd)
			if bells_seed >= 0 or DoorWords.burned(self, "toll") > 0 or br.randi_range(1, BellsAny.LEVEL) == 1:
				monsters.bells = BellsAny.make(self, mdata, br, DoorWords.burned(self, "toll") > 0)
		# (THE BOTTOM OF THE SHAFT: its arena's rules, its round, its way back up: final_arena.gd)
		arena = null
		if where == "final":
			final_data = JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/layout.json"))
			var R: Dictionary = final_data["round"]
			var c := Vector2(float(R["cx"]), float(R["cy"]))
			var reach := float(R["floor"])
			map.fence = func(x: float, y: float, r: float) -> bool: return Vector2(x, y).distance_to(c) <= reach - r
			arena = load("res://scripts/final_arena.gd").new()
			arena.main = self
			arena.hero = hero
			arena.monsters = monsters
			arena.D = final_data
			_place.add_child(arena)
		# (ENDLESS MODE, NO STORY: floor 5's temple open, with no key-bearers)
		if in_endless:
			for m in monsters.list.filter(func(o): return is_instance_valid(o) and (o.kind == "keyblade" or o.kind == "keyflame")):
				monsters.list.erase(m)
				m.queue_free()
	await Ahead.breath("the bells")
	# (THE PRACTICE ROOM: its packs coming on and on, up out of rifts: practice.gd)
	if where == "practice":
		var pr := preload("res://scripts/practice.gd").new()
		pr.main = self
		pr.hero = hero
		pr.monsters = monsters
		pr.map = map
		pr.stands = stands
		pr.flats = flats
		_place.add_child(pr)
		# (THE BOSS DOOR at the back of the arena, behind its switch: boss_door.gd)
		practice_door = null
		# (the testers' alone, BOSS_DOOR_TESTERS: no door here; the hidden page's BOSSES opens its list: diag_page.gd)
		if BossDoor.on() and not BossDoor.testers(self):
			practice_door = BossDoor.new()
			practice_door.main = self
			practice_door.hero = hero
			stands.add_child(practice_door)
		# (THE TEST PAGE's board, on a tester's phone only: test_page.gd, its switch off)
		practice_board = null
		if TestPage.tester():
			practice_board = preload("res://scripts/test_board.gd").new()
			practice_board.main = self
			practice_board.hero = hero
			stands.add_child(practice_board)
	# (the films of what this floor's kinds mark and throw up: fetched now, behind the game; the other floors' let go)
	var kinds := {}
	for m in monsters.list:
		kinds[m.kind] = true
	perils.warm(kinds.keys())
	preload("res://scripts/room_signs.gd").learn(perils, kinds.keys(), hero)
	await Ahead.breath("films asked for")
	hero.monsters = monsters
	_monsters = monsters
	if OS.has_environment("WS_OPEN"):
		# (a check's: how much of a fight the boss can be struck: open_meter.gd)
		var meter = load("res://scripts/open_meter.gd").new()
		meter.mgr = monsters
		monsters.add_child(meter)
	# (the floor's doors and the boss's gate: doors.gd)
	_doors = null
	hero.doors = null
	# (and on the descent's open ground, where the boss waits for the hero to come into his ground: doors.gd, meetOutdoorBoss)
	if not map.doors.is_empty() or map.land != null or (map.ways is Dictionary and map.ways.get("a1") != null):
		_doors = Doors.new()
		_doors.main = self
		_doors.map = map
		_doors.look = look if looked else null
		_doors.hero = hero
		_doors.monsters = monsters
		_doors.sfx = sfx
		_place.add_child(_doors)
		hero.doors = _doors
	# (FLOOR 2 LONGER, THE CELL ROW: on floor 2 laid longer with it, the row laid on the floor, its doors, prisoners, turnkey, his gate and
	# the vault's key: cell_row.gd lay_floor)
	await Ahead.breath("doors")
	cell_row = null
	if where == "floor2" and files_of(where) != where and CellRow.look_on(self):
		var lj = await Ahead.aside(func(): return JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/layout.json")))
		if lj is Dictionary and lj.has("cellRow"):
			cell_row = CellRow.new()
			cell_row.name = "CellRow"
			_place.add_child(cell_row)
			await Ahead.aside(cell_row.load_art)
			cell_row.lay_floor(self, lj["cellRow"])
			await Ahead.breath("the cell row")
	# (FLOOR 4 LONGER, THE DIGGERS' BREACH: on floor 4 laid longer with it, the breach laid on the floor, the lesser fleshmancer at his
	# heap, the tide, the strongbox: diggers_breach.gd lay_floor)
	breach = null
	if where == "floor4" and files_of(where) != where and DiggersBreach.look_on(self):
		var bj = await Ahead.aside(func(): return JSON.parse_string(preload("res://scripts/packed.gd").text(dir + "/layout.json")))
		if bj is Dictionary and bj.get("breach") is Dictionary:
			breach = DiggersBreach.new()
			breach.name = "DiggersBreach"
			_place.add_child(breach)
			await Ahead.aside(breach.load_art)
			breach.lay_floor(self, bj["breach"])
			await Ahead.breath("the breach")
	# (floor 5: the temple's door, barred by two chains until both keys are brought: temple.gd)
	await Ahead.breath("the row, the breach")
	temple = null
	if map.temple != null:
		temple = Temple.new()
		temple.main = self
		temple.map = map
		temple.look = look if looked else null
		temple.hero = hero
		temple.monsters = monsters
		temple.sfx = sfx
		# (with both keybearers at the door, the door's first line says its keepers hold the keys: key_gate.gd)
		temple.keepers = key_holders_on() and key_holder_lines_on()
		_place.add_child(temple)
		# (THE PORTAL RUN: no keybearers, and nothing between him and the boss)
		if not story_here() or PortalRun.active(self):
			temple.open_now()
	# (floor 5 in story mode, KEY_HOLDERS_AT_GATE on: both keybearers before the temple door, fought together: key_gate.gd)
	await Ahead.breath("the temple")
	key_gate = null
	if key_holders_on():
		key_gate = KeyGate.new()
		key_gate.main = self
		key_gate.map = map
		key_gate.hero = hero
		key_gate.monsters = monsters
		key_gate.lines = key_holder_lines_on()
		key_gate.setup()
		_place.add_child(key_gate)
	# (floor 3 while its furnace burns: the fire in the Chained One's gateway, the forge crank: furnace.gd)
	await Ahead.breath("the keys")
	furnace = null
	# (ENDLESS MODE, NO STORY: an endless level's floor 3 without its furnace burning: game.ts furnaceBurns, storyHere)
	# (THE CHAINED ONE'S GATEWAY IS OPEN GROUND TILL A FIRE BARS IT: floor 3's files were taken down with the furnace burning, the
	# gateway's three tiles shut. Laid again with the furnace already out (a trip home and back), and on an endless level, whose
	# furnace is never lit, nobody opened them: nothing to be seen, and no way in. A burning furnace bars them itself: furnace.gd _bar)
	if map.furnace != null:
		var fire_gate := int(map.furnace.get("gate", -1))
		if fire_gate >= 0 and fire_gate < map.doors.size():
			for t in map.doors[fire_gate]["tiles"]:
				map.walk[int(t)] = 1
	# (THE PORTAL RUN: out from the start, or burning for good: past 20 too, and furnace.gd knows which)
	if map.furnace != null and (story_here() or PortalRun.active(self)):
		furnace = Furnace.new()
		furnace.main = self
		furnace.map = map
		furnace.look = look if looked else null
		furnace.hero = hero
		furnace.monsters = monsters
		furnace.sfx = sfx
		_place.add_child(furnace)
	# (the side bosses' arrivals, each with its switch on: arrival.gd)
	await Ahead.breath("the furnace")
	preload("res://scripts/arrival.gd").setup(self, _place)
	await Ahead.breath("arrivals")
	# (THE PORTAL RUN: the troll camp's chest, one of the floor's from here on: camp_chest.gd)
	if where.begins_with("floor") and PortalRun.active(self) and PortalRun.chest_at != Vector2.INF:
		preload("res://scripts/camp_chest.gd").lay(self, PortalRun.chest_at)
	PortalRun.Furnace.furnish(self)
	# (the floor's chests, barrels and urns: props.gd)
	await Ahead.breath("the forge's stones")
	hero.props = null
	if not map.props.is_empty():
		var props := Props.new()
		props.map = map
		props.look = look if looked else null
		props.hero = hero
		props.loot = loot
		props.sfx = sfx
		_place.add_child(props)
		hero.props = props
	# (the stairwell down in the boss's hall, shut until he falls: stairs.gd)
	await Ahead.breath("props")
	hero.surge_k = 1.0
	_stairs = null
	if not map.stairs.is_empty():
		var stairs := Stairs.new()
		_stairs = stairs
		stairs.main = self
		stairs.map = map
		stairs.look = look if looked else null
		stairs.hero = hero
		stairs.monsters = monsters
		stairs.loot = loot
		stairs.sfx = sfx
		_place.add_child(stairs)
	# (the floor's traps: traps.gd)
	if looked and not map.hazards.is_empty() and look.data.has("traps"):
		var traps := Traps.new()
		traps.map = map
		traps.look = look
		traps.hero = hero
		traps.monsters = monsters
		traps.sfx = sfx
		_place.add_child(traps)
	# (THE WAYS: the waypoint, at the start of every floor but the first and in town: waypoint.gd)
	await Ahead.breath("stairs and traps")
	_way = null
	# (ONE FLOOR IS ONE RUN: none at a floor's start: once in, he is in it)
	if one:
		if not in_endless:
			floor_reached(PortalRun.level(self) if PortalRun.counts(self) else int(map.depth))
		if PortalRun.counts(self):
			PortalRun.played = PortalRun.level(self)
		if looked:
			look.no_waypoint()
		if PortalRun.active(self):
			PortalRun.no_rings(self)
	elif is_home(where) and preload("res://scripts/portal_town.gd").painted(self, where):
		# (THE PORTAL RUN: the wheel, no pad)
		if looked:
			look.no_waypoint()
	elif looked and look.data.has("waypoint"):
		_way = Waypoint.new()
		_way.main = self
		_way.look = look
		_way.hero = hero
		_way.sfx = sfx
		_way.in_town = is_home(where)
		_place.add_child(_way)
		if not is_home(where):
			way_depth = maxi(way_depth, map.depth)
		if arrive == "way":
			_way.awake = true
			look.wake_waypoint()
			look.play_warp(0.25)
	elif not is_home(where) and map.waypoint != null:
		# (game.ts enterDungeon: a floor with a waypoint is reached as he comes into it, its look or none)
		way_depth = maxi(way_depth, map.depth)
	# (THE TOWN'S STAIRS BLOCKED: floor 2 reached, his stairs count as fallen, however he came by it (the level select's test hero
	# for floor 1 is set down on the floor itself, and may reach floor 2 with no cave-in): the two never disagree)
	if stairs_blocked_on() and way_depth >= 2:
		loot.stairs_caved = true
	# (FLOOR_NAMES: the floor's own name across the screen as he comes into it, its level under it: ui/cards.ts drawFloorCard;
	# gone with the floor if he leaves it while it is still up)
	# (none in the practice room: game.ts, FLOOR_NAMES `!this.practice`)
	if not is_home(where) and _hud != null and not practice:
		_hud.floor_card_for(where)
		# (ENDLESS MODE: the floor's own name, the level under it, and the warning: his pick, a death here is the hero's end)
		if in_endless and not _hud.floor_card.is_empty():
			if where == "final":
				_hud.floor_card["name"] = str(map.title.get("name", "The Bottom of the Shaft"))
			_hud.floor_card["level"] = endless_name(endless)
			# (ONE RUN: he may rise there as anywhere: nothing to warn of)
			if not OneRun.on():
				_hud.floor_card["warn"] = endless_warn()
			else:
				_hud.floor_card["slip"] = true
			_hud.floor_card["secs"] = float(_hud.floor_card["secs"]) + ENDLESS_CARD_MORE
	elif _hud != null:
		_hud.floor_card = {}
	await Ahead.breath("the ways")
	loot.enter_place(map, stands, monsters, where == "floor1")
	await Ahead.breath("loot")
	if daily != null:
		daily.dice("what else is laid")
	# (THE PORTAL RUN: the level's number, its name, and its boss's, the one thing said on arrival: portal_run.gd arrive)
	if where.begins_with("floor") and _hud != null and not _hud.floor_card.is_empty() and PortalRun.active(self):
		PortalRun.arrive(self, _hud.floor_card)
	# (XP_BY_LEVEL_SHOWN: the floor's hero level on its card, the endless level's too, by the depth loot counts it at: loot.gd)
	if _hud != null and not _hud.floor_card.is_empty() and Loot.xp_by_level_shown() and not PortalRun.active(self):
		_hud.floor_card["hero"] = str(Loot.XP_BY_LEVEL_SHOWN["line"]) % Loot.level_target(loot.power())
	# (THE CHAINED RARE: floors 2 to 5 once words fall, and an endless level that is one of floors 1 to 5: chained_rare.gd)
	chained_rare = null
	chained_rares = []
	if not is_home(where) and ChainedRare.wanted(self, where):
		var nr := RandomNumberGenerator.new()
		if chained_seed >= 0:
			nr.seed = chained_seed + 7
		elif one:
			nr.seed = hash("chained %d" % _visit_early)
		else:
			nr.randomize()
		var count: int = ChainedRare.endless_n(nr) if in_endless else 1
		# (THE DOOR WORDS: Chains burned in, twice as many: door_words.gd; DOOR_ROLL, its roll, rounded)
		if DoorWords.burned(self, "chains") > 0:
			count = DoorWords.times(self, "chains", count)
		for i in count:
			var cr := ChainedRare.new()
			cr.main = self
			cr.monsters = monsters
			cr.map = map
			cr.hero = hero
			cr.loot = loot
			cr.sfx = sfx
			# (Chains burned in: twice as many, standing nearer each other on a floor no bigger: chained_rare.gd APART_CHAINS)
			if DoorWords.burned(self, "chains") > 0:
				cr.apart = ChainedRare.APART_CHAINS
			_place.add_child(cr)
			if cr.lay(_chained_mdata, chained_seed + i if chained_seed >= 0 else ((hash("chain %d %d" % [_visit_early, i]) & 0xffffff) if one else -1)):
				chained_rares.append(cr)
			else:
				cr.queue_free()
		chained_rare = chained_rares[0] if not chained_rares.is_empty() else null
	# (THE RIFT, behind rift.gd RIFT, off: one visit in three from floor 2 on, after the other encounters, clear of them: rift_play.gd)
	await Ahead.breath("the chained")
	rift = null
	if not is_home(where) and Rift.RIFT and RiftPlay.wanted(self, where, visit_seed):
		var rp := RiftPlay.new()
		rp.main = self
		rp.map = map
		rp.hero = hero
		rp.monsters = monsters
		rp.loot = loot
		rp.sfx = sfx
		_place.add_child(rp)
		if await rp.lay(_chained_mdata, visit_seed):
			rift = rp
		else:
			rp.queue_free()
	await Ahead.breath("the rift")
	_chained_mdata = {}
	# (the ways on from a floor that has no stairwell: floor 3's door, floor 4's cave, floor 5's cage: ways.gd)
	ways = null
	if not is_home(where) and map.stairs.is_empty():
		ways = Ways.new()
		ways.main = self
		ways.map = map
		ways.hero = hero
		ways.monsters = monsters
		ways.look = look if looked else null
		ways.sfx = sfx
		_place.add_child(ways)
	# (ONE FLOOR IS ONE RUN, its switch on: the waypoint home at the floor's end: home_way.gd)
	await Ahead.breath("ways on")
	home_way = null
	if OneFloor.here(self):
		home_way = (preload("res://scripts/home_light.gd") if PortalRun.active(self) and OneFloor.ONE_FLOOR == 2 else preload("res://scripts/home_way.gd")).new()
		home_way.main = self
		home_way.map = map
		home_way.hero = hero
		home_way.monsters = monsters
		home_way.look = look if looked else null
		home_way.sfx = sfx
		_place.add_child(home_way)
	# (THE EXITS' NAMES over the way out once it opens: exit_names.gd)
	if not is_home(where):
		var names := preload("res://scripts/exit_names.gd").new()
		names.main = self
		names.z_index = 46
		_place.add_child(names)
		# (GATE LEVERS NOBODY CAN MISS: over the dark too: lever_names.gd)
		var levers_ := preload("res://scripts/lever_names.gd").new()
		levers_.name = "LeverNames"
		levers_.main = self
		levers_.z_index = 52
		_place.add_child(levers_)
	# (floor 10: THE SWAMP COLOSSUS'S STONE, the landing that carries him across to it, the picture drawn back on it: act1/stone.gd)
	await Ahead.breath("the way home")
	stone = null
	if not is_home(where) and map.stone != null:
		stone = load("res://scripts/act1/stone.gd").new()
		stone.main = self
		stone.map = map
		stone.hero = hero
		stone.monsters = monsters
		_place.add_child(stone)
	# (what he has seen: sight.gd; the town is seen whole; --seeall, a floor too)
	await Ahead.breath("the stone")
	sight = null
	if not is_home(where):
		sight = Sight.new()
		sight.map = map
		sight.hero = hero
		sight.look = look if looked else null
		sight.monsters = monsters
		# (who may be behind a tall thing of the look, and seen through it: look.gd _see_through2)
		if looked:
			look.foes = monsters
			# (and what lies dropped behind a wall, seen through it: look.gd SEE_ONE's small windows)
			look.loot = loot
		# (and who may be behind a wall, and see it through: stands.gd)
		stands.foes = monsters
		sight.all = _arg("seeall") != "" or not (looked and look._fogged)
		if desert != null:
			Desert.seen(sight, _arg("seeall") != "")
		_place.add_child(sight)
		if looked:
			look.sight = sight
			# (F2_SKY: the prison's grounds drawn whole from the first; the small map still fills as he goes)
			if look.f2_sky and look.is_floor2():
				look.reveal_all()

	await Ahead.breath("sight")
	town = null
	if is_home(where):
		# (game.ts enterTown: life and flasks filled)
		hero.life = hero.max_life
		loot.potions = loot.POTIONS
		if loot.quest != "":
			loot.prompt_t = 6.0
		town = Town.new()
		town.main = self
		town.hero = hero
		town.loot = loot
		town.sfx = sfx
		town.stands = stands
		town.flats = flats
		town.looked = looked
		town.camp = where == "camp"
		town.rim = where == "rim"
		# (game.ts enterTown: the words burned into a dungeon are gone with it)
		dungeon_words = []
		door_rolls = {}
		# (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR, town.gd CAGE_RISES: no cage until he has ridden it up, town_cage_ride.gd)
		town.cage_up = loot.cage_up
		_place.add_child(town)
		await Ahead.till(func(): return town.laid)
		# (NO CONSTANT SOUND BUT THE MUSIC, game/world_sounds.ts WORLD_LOOPS off: no loop under either; the camp's breeze now and
		# then, and in both a brazier's pop heard right beside it: ambientWants; the castle hall's breeze not, CASTLE_HALL off)
		# (the Shaft's Rim: its loops off too, the rumble, the draught, the torches: a brazier's pop beside one)
		sfx.ambient([sfx.AMBIENT["camp"], sfx.AMBIENT["fire"]] if where == "camp" else [sfx.AMBIENT["fire"]])
		# (the camp at dusk: its vignette game/camp.ts CAMP_DUSK's, its dark and tint in its look)
		_veil.material.set_shader_parameter("deep", Look._num(look.data.get("vignette"), 0.32 if where == "camp" else 0.26) if looked else 0.45)
	else:
		if not looked and where == "floor1":
			_floor_gate(flats)
		# (THE STAIRS CAVE IN behind him, the first time he comes down them; after that the rubble lies there: cave_in.gd)
		if where == "floor1" and cave_in_on() and (loot.stairs_caved or arrive == "stairs"):
			_cave_in(flats, stands, not loot.stairs_caved)
			# (the rubble's tiles are shut only now, after he was set down: coming down the town's stairs again once they had caved
			# in set him down on the heap itself, every way shut to him; his “i am stuck the second i walk down the stairs into floor
			# 1”. So he is set down again on the nearest open floor, in the room before the heap)
			# (and NEVER IN THE ROCKS, his “fix the game so i dont get stuck in the rocks ever.”: where he stands must hold his
			# whole body clear of the heap, and lead out to the floor beyond it, not to a pocket of floor shut in by the rocks)
			var clear := _clear_of_heap(hero.world)
			if clear != hero.world:
				hero.world = clear
				hero.home = clear
		# (the stone carried below with the stairs caved in: the quest's line again on each floor he comes into)
		if loot.quest != "" and cave_in_on() and loot.stairs_caved:
			loot.prompt_t = 6.0
		var n := depth_of(where)
		# (no loop under it, WORLD_LOOPS off: its own sounds now and then, world_sounds.ts AMBIENT_FLOORS)
		sfx.ambient(sfx.AMBIENT_FLOORS.get(n, []))
		_veil.material.set_shader_parameter("deep", Look._num(look.data.get("vignette"), 0.62) if looked else 0.82)
		# (THE DESCENT, its look not yet in: the day's veil and vignette, game/act1.ts)
		var day: Dictionary = DESCENT_LIGHT.get(n, {}) if not looked else {}
		if not day.is_empty():
			_veil.material.set_shader_parameter("deep", day["vignette"])
			_veil.material.set_shader_parameter("veil_rgb", Color8(day["tint"][0], day["tint"][1], day["tint"][2]))
		_veil.material.set_shader_parameter("veil_a", float(day.get("dark", 0.0)))
		if lake != null:
			_veil.material.set_shader_parameter("deep", 0.22)
		if desert != null:
			Desert.begun(self, monsters, _veil.material)
	if is_home(where):
		_veil.material.set_shader_parameter("veil_a", 0.0)
	await Ahead.breath("the town")
	# (FLOORS 6 TO 10 BESIDES THEIR FIGHTS: the floor's strongholds, its part of the quest line, the quest marks: act1/quest610.gd)
	# (the desert's floors are laid as another's number: nothing of that one's own is there)
	var own := where if desert == null else "town"
	if quest610 != null:
		quest610.enter(own)
	await Ahead.breath("strongholds")
	floor_mdata = {}
	# (ENDLESS MODE, NO STORY: the city's and the High City's quest pieces and people not on an endless level: story_here)
	if quest1115 != null:
		quest1115.enter(own if story_here() else "town")
	# (after the city's: floor 12's second jar is these quests')
	if quest1620 != null:
		quest1620.enter(own if story_here() else "town")
	await Ahead.breath("quests")
	if quest_guard != null:
		quest_guard.enter()
	if shards != null:
		shards.enter()
	if bells != null:
		bells.enter(own)
	if garden != null:
		garden.enter(own)
	if masque != null:
		masque.enter(own)
	if gallery != null:
		gallery.enter(own)
	if keep != null:
		keep.enter(own)
	if tower != null:
		tower.enter(own)
	# (NORMAL MODE: the hero as he came into this floor, for a fall here to go back to: game.ts enterLevel `entry`)
	await Ahead.breath("the floors' own")
	entry = {} if is_home(where) else Save.run_of(self).duplicate(true)
	if one:
		FloorKeep.floor_laid(self)
		randomize()
	# (NO WAITING: the lists of his own pictures there, and its song, read before he is seen or it is heard)
	if Ahead.cut:
		_sung = [_music_place(), PortalRun.song(self, _music_place())]
		await Ahead.aside(func() -> void:
			if hero.painted != null:
				hero.painted.arts()
			music.take_in(_sung[1]))


## Floor 1's stairs up to the town, seen through its gate's arch (render.ts flatWays), drawn with the floor.
## THE STAIRS CAVE IN (cave_in.gd), his ask of 26 Nov 2026, 22:06, and his picks: the first time he comes down them, after that the
## rubble lying there; the town's stairs still lead down. ON at his yes to its third film, 26 Nov 2026, by 22:55: “Yes, switch it on
## (Recommended)”. `--cavein=0` off, `--cavein=1` on; not in the checks' runs (`--only` set) unless asked for.
static var CAVE_IN := true


func cave_in_on() -> bool:
	if _arg("cavein") != "":
		return _arg("cavein") == "1"
	return CAVE_IN and _arg("only") == ""


## Below ground with the stairs up caved in and no waypoint up reached yet: the quest's "Push deeper into the prison".
func caved_below() -> bool:
	return cave_in_on() and loot.stairs_caved and way_depth < 2 and not is_home(place) and not _caving


## THE TOWN'S STAIRS BLOCKED, AND THE GAME OPENED AT FLOOR 1'S START (docs/gameplay/town_stairs_blocked.md, the design; his words,
## from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town after you go down to floor 1.  when
## you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but at the start of
## floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after coming back to town
## in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.”; and his three picks, 29 Nov
## 2026, by 15:11: a hero who has reached floor 2 or deeper opens “In town, like now (Recommended)”; a new hero fallen on floor 1
## before floor 2 wakes “At floor 1's start (Recommended)”; by the blocked stairs, “Yes: a line and a name (Recommended)”).
##   THE RULE: once his stairs have caved in (loot.stairs_caved) AND he has reached floor 2 (way_depth 2 or more), the town's stairs
##   are blocked: shown filled with the fall (town_stairs.gd), their top step shut, no walk down (town.gd); the town's waypoint, lit
##   from floor 2 on, is the way down. A hero whose stairs have caved in and who has NOT reached floor 2 is never set down in town:
##   the game opens for him at the start of floor 1, as coming down the fallen stairs (the rubble lying, no film), and a Normal fall
##   there wakes him there (`begins_below`, `open_at`). THE LAST GUARD is the rule itself: with no floor 2 reached the stairs are
##   not blocked, so a town laid for such a hero by any way still leads down: nobody is ever shut in.
##   ONE SWITCH, OFF until his yes to its pictures (docs/mockups/town_stairs_rule/): off, the game plays as it did, the stairs open
##   and every line as it was. It holds only where the cave-in is on (`cave_in_on`), so not in the checks' runs unless they ask for
##   the cave-in; `--stairsblocked=1` on for a run, `=0` off. Its check: `--only=stairsrule --cavein=1` (check_stairs_rule.gd).
static var STAIRS_BLOCKED := true


func stairs_blocked_on() -> bool:
	if not cave_in_on():
		return false
	if _arg("stairsblocked") != "":
		return _arg("stairsblocked") == "1"
	return STAIRS_BLOCKED


## The town's stairs are blocked: his stairs fallen and floor 2 reached (so the town's waypoint is lit, and is his way down).
func town_stairs_blocked() -> bool:
	# (THE PORTAL RUN: they lead nowhere: portal_town.gd)
	return PortalRun.on() or stairs_blocked_on() and loot.stairs_caved and way_depth >= 2


## A run (as the save holds it) that begins below, at the start of floor 1: its stairs fallen, floor 2 not reached, endless not open.
func below_run(s: Dictionary) -> bool:
	return stairs_blocked_on() and s.get("caved", false) == true and int(Save._num(s.get("way"), 1)) < 2 and int(Save._num(s.get("endless"), 0)) <= 0


## He begins below: the hero as he stands (the run just read back, or a new hero's).
func begins_below() -> bool:
	# (THE PORTAL RUN: he begins in town; or, BEGINS_ON_ONE, a hero who has not yet won level 1 on it)
	if PortalRun.on() and trial <= 0 and daily == null and not practice and endless <= 0:
		return PortalRun.BEGINS_ON_ONE and maxi(way_depth, int(loot.cleared) + 1) < 2
	return below_run({"caved": loot.stairs_caved, "way": way_depth, "endless": endless})


## Where the game opens for him, [the place, how he arrives]: his town at its start; or, beginning below, floor 1 as by its fallen
## stairs (`_build`: the heap laid with no film, he set down clear of it, facing into the room, the floor's name shown).
func open_at() -> Array:
	return ["floor1", "stairs"] if begins_below() else [home_place(), "start"]


## (while the cave-in's film plays: the quest's line waits for it to settle)
var _caving := false
## (THE CAVE-IN A WALL TO EVERYTHING, the fire wall's follow-up of 15 Dec 2026: its doorway and heap shut as well as unwalkable;
## `--caveshut=0` as it was)
static var CAVE_SHUT := true


## The heap in floor 1's stairwell (and, the first time, the film of its fall), its dust over everything; the gate's tiles shut to
## him.
func _cave_in(flats: Node2D, stands: Node2D, film: bool) -> void:
	var cave := preload("res://scripts/cave_in.gd").new()
	cave.sfx = sfx
	cave.shaker = hero
	cave.hero = hero
	cave.stands = stands
	cave.film = film
	# (the roof gives way as the floor's name goes: hud.gd floor_card, 3.4 s)
	cave.delay = CURTAIN + 2.0
	# (in the tomb anew its stones are this place's: blue in the moon's shade)
	if prison_anew != null:
		cave.modulate = Color(0.9, 0.92, 1.55) if not prison_anew.by_day else Color(1.1, 1.05, 1.15)
	cave.position = Iso.to_screen(float(_gate["up"]["x"]), float(_gate["up"]["y"]) + 1.75)
	flats.add_child(cave)
	_place.add_child(cave.dust_layer())
	if prison_anew != null:
		cave.dust_layer().modulate = cave.modulate
		for m in cave._mound:
			m["node"].modulate = cave.modulate
	# (the doorway, and the floor the mound lies on, shut to him)
	var shut: Array = (_gate["tiles"] as Array).duplicate()
	for p in cave.mound_tiles:
		shut.append([floori(p.x), floori(p.y)])
	for t in shut:
		var i := int(t[1]) * map.w + int(t[0])
		if i >= 0 and i < map.walk.size():
			map.walk[i] = 0
			# (A WALL TO EVERYTHING, as floor 3's fire is (furnace.gd FIRE_WALL): shut too, so no leap lands past it and no sight or
			# shot goes through; it never opens again on this visit)
			if CAVE_SHUT:
				map.shut[i] = 1
	_caving = film
	if film:
		loot.stairs_caved = true
		cave.fell.connect(func() -> void:
			loot.say("The stairs cave in behind you.", Loot.MSG_QUEST)
			# (and his own line a second after the last of the rocks is down: speech.gd caved_in)
			if _speech != null:
				_speech.caved_in(cave.LAND_TO - cave.GIVE + 1.0))
		cave.settled.connect(func() -> void:
			_caving = false
			loot.prompt_t = 6.0)


func _floor_gate(flats: Node2D) -> void:
	var data: Dictionary = {}
	for p in JSON.parse_string(FileAccess.get_file_as_string(TOWN_DIR + "/pics.json")):
		if p["name"] == _gate["pic"]:
			data = p
	if data.is_empty():
		return
	var n := Sprite2D.new()
	n.texture = load(TOWN_DIR + "/pics.png")
	n.region_enabled = true
	n.region_rect = Rect2(data["x"], data["y"], data["w"], data["h"])
	n.centered = false
	n.offset = -Vector2(data["ax"], data["ay"])
	n.position = Iso.to_screen(_gate["up"]["x"], _gate["up"]["y"])
	flats.add_child(n)


## THE SAVED GAME written: every 5 s while he is up and about and not between places (main.ts saveT), and whenever the app is
## put away or closed (visibilitychange, pagehide).
func save_now() -> bool:
	if daily != null:
		return daily.save()
	# (nor while a place is laid piece by piece: portal_ahead.gd)
	if not saving or hero == null or not hero.alive or _going or Ahead.cut or not is_home(place) and map == null:
		return false
	# (nothing while the start screen or the hero cards are up: with no hero saved, the one standing in for him there was written as a
	# run, a Warrior never picked offered to CONTINUE; the bug hunt's sixth round)
	if _title != null or _cards != null:
		return false
	return Save.write(self)


func _notification(what: int) -> void:
	if what in [NOTIFICATION_WM_CLOSE_REQUEST, NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_WM_GO_BACK_REQUEST]:
		save_now()
	# (ANDROID'S BACK BUTTON: back_button.gd closes the topmost thing, else pauses; on the start screen's menu, leaves the app)
	# (nothing while the portal's light has him: portal_ahead.gd)
	if what == NOTIFICATION_WM_GO_BACK_REQUEST and not (ahead != null and ahead.going):
		preload("res://scripts/back_button.gd").pressed(self)
	# (A GAME IN AN APP, 22 Nov 2026: the phone put away in a dungeon, the game waits under the pause panel, so that he comes back to
	# it as he left it and not into a fight already going on; never in the checks, whose window may lose the focus by itself)
	if what in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT] and _arg("shots") == "" and _mini != null \
			and _mini.open == "" and hero != null and hero.alive and not is_home(place) and not get_tree().paused:
		_mini.show_panel("pause")


## (the window's size as last fitted to: fit_screen again whenever it changes, maximized, dragged or restored, as the root's own
## size_changed does not always say so; looked at every frame, the game held or not (the splash and the start screen hold it))
var _win_seen := Vector2i.ZERO


var _unread_said := {}


func _watch_unread() -> void:
	if Engine.get_process_frames() % 5 != 0 or not is_inside_tree():
		return
	for u in preload("res://scripts/ink.gd").unread(get_tree().root):
		if not _unread_said.has(u):
			_unread_said[u] = true
			print("UNREAD ", u)


func _watch_window() -> void:
	if not is_inside_tree():
		return
	var win_now: Vector2i = DisplayServer.window_get_size()
	if win_now != _win_seen:
		_win_seen = win_now
		fit_screen()


## The window for a computer: the biggest of 960 by 540, 1440 by 810 and 1920 by 1080 (the game's 480 by 270 two, three and four
## times) that fits the screen's room with a title bar's height to spare, in its middle (and in the room's top left if none).
func _plain_window() -> void:
	var r: Rect2i = DisplayServer.screen_get_usable_rect(DisplayServer.window_get_current_screen())
	var size := Vector2i(960, 540)
	for k in [4, 3, 2]:
		var c := Vector2i(480 * k, 270 * k)
		if c.x <= r.size.x and c.y + 48 <= r.size.y:
			size = c
			break
	DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED)
	DisplayServer.window_set_size(size)
	var at := r.position + Vector2i(maxi(0, (r.size.x - size.x) / 2), maxi(32, (r.size.y - size.y) / 2))
	DisplayServer.window_set_position(at)


## THE WINDOW ON A COMPUTER. His screenshot, 28 Nov 2026, after “no, it doesnt fit”: the game played INSIDE Godot's own game
## panel (its bar along the top: Input, 2D, 3D, 1920x1080), which held the game's window, so that every way of sizing it here
## (maximized, full screen, a plain window) left its foot under the panel's bar, cut off. So the game is never put in that panel:
## to the editor itself the game starts maximized (project.godot `window/size/mode.editor_hint=2`: the editor alone has the
## feature editor_hint, and Godot does not put a game that starts maximized in its panel; the game itself, and the checks' runs,
## still start windowed), and so it plays in a window of its own, maximized here, which the system fits to the screen with its
## title bar and the taskbar given their room; the app on its own (no editor), the plain window. Should Godot hold it in its
## panel all the same, it is left as the panel makes it (fit_screen fits the game to it). The window's title names the copy he
## is playing, its branch and commit, so that a picture of his screen says which it is.
func _computer_window() -> void:
	var v := _copy_name()
	DisplayServer.window_set_title("Wordsmith" if v == "" else "Wordsmith  (%s)" % v)
	if Engine.is_embedded_in_editor():
		return
	if OS.has_feature("editor"):
		DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_MAXIMIZED)
		return
	_plain_window()


## The copy being played, run from the editor out of the repository: "main 73f2cb2" (its branch and commit, read from the
## repository's own .git beside the godot folder); "" in an app on its own.
func _copy_name() -> String:
	if not OS.has_feature("editor"):
		return ""
	var git := ProjectSettings.globalize_path("res://").path_join("../.git").simplify_path()
	if not FileAccess.file_exists(git.path_join("HEAD")):
		return ""
	var head := FileAccess.get_file_as_string(git.path_join("HEAD")).strip_edges()
	if not head.begins_with("ref: "):
		return head.left(7)
	var ref := head.substr(5)
	var sha := ""
	if FileAccess.file_exists(git.path_join(ref)):
		sha = FileAccess.get_file_as_string(git.path_join(ref)).strip_edges()
	elif FileAccess.file_exists(git.path_join("packed-refs")):
		for line in FileAccess.get_file_as_string(git.path_join("packed-refs")).split("\n"):
			if line.ends_with(" " + ref):
				sha = line.get_slice(" ", 0)
	return ("%s %s" % [ref.trim_prefix("refs/heads/"), sha.left(7)]).strip_edges()


## NEVER WEDGED: his “and im still stuck in the rocks”, 28 Nov 2026, on floor 1. Wherever he stands where a body may not stand
## (over a shut tile, the fallen stairs' heap, a wall, a thing) for a second and a half on end, and so can walk nowhere, he is
## set on the nearest open floor: the middle of his own tile where he fits there, else of the nearest open one.
var _wedged_t := 0.0


func _unwedge(dt: float) -> void:
	if hero == null or map == null or not hero.alive or _going or map.fits(hero.world.x, hero.world.y, hero.RADIUS, true):
		_wedged_t = 0.0
		return
	_wedged_t += dt
	if _wedged_t < 1.5:
		return
	_wedged_t = 0.0
	var tx := floori(hero.world.x)
	var ty := floori(hero.world.y)
	var to := Vector2.INF
	for r in range(0, 8):
		var bd := INF
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var c := Vector2(tx + dx + 0.5, ty + dy + 0.5)
				if map.fits(c.x, c.y, hero.RADIUS) and c.distance_to(hero.world) < bd:
					bd = c.distance_to(hero.world)
					to = c
		if bd < INF:
			break
	if to == Vector2.INF:
		return
	print("UNWEDGED %s: %s to %s" % [place, hero.world, to])
	hero.world = to


## ALT+ENTER OR F11, ON A COMPUTER: full screen, and back to the plain window (the game fitted to it again: fit_screen).
func _input(event: InputEvent) -> void:
	if OS.has_feature("mobile") or not (event is InputEventKey) or not event.pressed or event.echo:
		return
	if Engine.is_embedded_in_editor():
		return
	var k := event as InputEventKey
	if k.keycode == KEY_F11 or (k.keycode == KEY_ENTER and k.alt_pressed):
		var full := DisplayServer.window_get_mode() in [DisplayServer.WINDOW_MODE_FULLSCREEN, DisplayServer.WINDOW_MODE_EXCLUSIVE_FULLSCREEN]
		if full:
			_computer_window()
		else:
			DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN)
		get_viewport().set_input_as_handled()


func _process(dt: float) -> void:
	_wake_lines(dt)
	_way_he_came(dt)
	if OneLife.ONE_LIFE:
		_one_life_step()
	if hero != null and not hero.alive and hero.stays_down and boss_fight == null:
		# (THE AD REVIVE: the question first, the fall held while it is up; ad_revive.gd)
		if _revive == null or not _revive.holds(dt):
			_fallen(dt)
	# (DELVE DEEPER: the record stone's ask, waiting for its second press)
	# (THE UNIQUE WEAPON IN HIS HAND drawn as itself: hero.gd dress)
	if hero != null and loot != null and not hero.arts.is_empty():
		hero.dress(loot.gear["mainhand"], loot.gear["offhand"])
	if saving:
		_save_t += dt
		if _save_t > 5.0:
			_save_t = 0.0
			save_now()
	# FLOOR 1'S GATE: walking into its doorway takes him up to the town (game.ts leave('gateOut'), enterTown('stairs')); not once
	# its stairs have caved in (cave_in.gd)
	if place == "floor1" and hero.alive and not _going and not (cave_in_on() and loot.stairs_caved) and not OneFloor.here(self):
		var tx := floori(hero.world.x)
		var ty := floori(hero.world.y)
		for t in _gate["tiles"]:
			if tx == int(t[0]) and ty == int(t[1]):
				go_to("town", "gate")
				break
	_unwedge(dt)
	if guide.use_t > 0.0:
		guide.use_t -= dt
	# (THE FIRST WORD TRIED: the move it is on used, the armourer's task comes: loot.gd word_tried)
	if not loot.word_tried and hero != null and int(hero.uses[clampi(guide.at, 0, 2)]) > loot.word_uses_from:
		loot.word_tried = true
		loot.armourer_hush = loot.HUSH_SECS
	if loot.armourer_hush > 0.0:
		loot.armourer_hush = maxf(0.0, loot.armourer_hush - dt)
	# (floor 2: the vignette goes by where he is, under the open sky or indoors: look.gd zones)
	if look != null and look.vignette_now >= 0.0:
		_veil.material.set_shader_parameter("deep", look.vignette_now)
	# (which song that is, asked once as he comes there: a place without its own may lend one, the portal run's: music.gd LENT)
	var at := _music_place()
	if at != _sung[0]:
		_sung = [at, PortalRun.song(self, at)]
	music.level_music(_sung[1], _in_fight(), dt)


## Which place's music (game/level_music.ts musicPlace): the town's, the camp's, or a floor's.
var _sung := ["", ""]
func _music_place() -> String:
	# (the camp inside Vellum's gate: his Vellum town song, 22 Nov 2026, music.json `vellum`; the bottom of the shaft, the final
	# boss's arena, the title theme: music.gd `final`)
	if place == "final":
		return "final"
	# (the wolf's frozen lake is of floor 9, and has its music: snow/wolf_lake.gd)
	if lake != null:
		return "f9"
	return "town" if place == "town" else "vellum" if place == "camp" else "rim" if place == "rim" else "f%d" % depth_of(place)


## Is there a fight on: something awake within reach of him (game.ts inFight; no doors here yet to shut one in)?
func _in_fight() -> bool:
	if _monsters == null:
		return false
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(hero.world) < Music.NEAR and not _monsters.shut_in(m):
			return true
	return false


## Go to another place: the curtain drawn (0.35 s), the place laid out, the curtain lifted.
func go_to(where: String, arrive: String) -> void:
	if _going:
		return
	_going = true
	# (THE MEMORY WAY: the Rim's sheet, let go off the Rim, asked for as the curtain falls: shards.gd coming)
	if shards != null:
		shards.coming(where)
	# (THE FLOOR CHANGES' TIMES, for the hidden diagnostics page: curtain down to curtain up; kept always, nothing drawn: diag_page.gd)
	DiagPage.curtain_down()
	var tw := create_tween()
	tw.tween_property(_curtain, "color:a", 1.0, CURTAIN)
	await tw.finished
	DiagPage.curtain_shut()
	_build(where, arrive)
	_arrived()
	DiagPage.floor_made()
	# (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR: into town by the cage; the first time, its film: town_cage_ride.gd)
	if where == "town" and arrive == "cage":
		preload("res://scripts/town_cage_ride.gd").arrive(self)
	# (THE CITY TOWN'S MOMENTS, the gatehouse's: into the camp; the first time from floor 10 the gate drops behind him, the Crier
	# beaten the Order's banner comes down: city_gate.gd)
	if where == "camp":
		preload("res://scripts/city_gate.gd").arrive(self, arrive)
		# (THE CITY TOWN'S OTHER FOUR MOMENTS: the spout, the oven, the shutters, as their floors' bosses fall: city_more.gd)
		preload("res://scripts/city_more.gd").arrive(self, arrive)
	var back := create_tween()
	back.tween_property(_curtain, "color:a", 0.0, CURTAIN)
	await back.finished
	DiagPage.curtain_up(where)
	_going = false


## Down the stairwell (game.ts leave('down'), takeWay): the next floor, where he comes in at its start, looking down the
## screen and to the right (enterDungeon).
func go_down() -> void:
	if in_endless:
		next_endless()
		return
	var next := "floor%d" % (map.depth + 1)
	if not preload("res://scripts/packed.gd").has("res://assets/" + next + "/layout.json"):
		loot.say("The stairs go down into the dark. (Floor %d is not in the Godot version yet.)" % (map.depth + 1))
		return
	go_to(next, "down")


## THE FLOOR IS NEVER FREED FROM INSIDE ITS OWN CODE: what is asked for by something of the place itself and lays another place at once (the
## waypoint's warp) is done a frame on, from here, nothing of the place running. (It freed the floor, and the waypoint with it, while the
## waypoint's own code still ran: in the app's build that can close the game.) `go_to` waits for its curtain, and so is always free of it.
func after_this(what: Callable) -> void:
	await get_tree().process_frame
	what.call()


## By the waypoint (waypoint.gd): no curtain, its column of light hides him; the place laid out, he comes out of its light.
func go_warp(where: String) -> void:
	if _going and not Ahead.cut:
		return
	await _build(where, "way")
	# (ONE FLOOR IS ONE RUN: no dais at the floor's start: the light he came by closes behind him: home_way.gd arrive)
	if OneFloor.here(self) and home_way != null:
		home_way.arrive()
	# (as by any other way: by the waypoint the floor's burns, poisons, roots, the demon, the melds' bursts to come went home with him,
	# and a normal hero dying of them in town lost his run; the bug hunt's sixth round, 25 Nov 2026)
	_arrived()


## (ONE FLOOR IS ONE RUN) Where a gate or a stair of one of his towns leads that opens on a set's own floors, `least` the first of them:
## never above it; the portal's levels lie anywhere.
func way_from(least: int) -> int:
	return way_down() if PortalRun.counts(self) else maxi(least, way_down())


## (THE PORTAL RUN) Whether his level is the last hall's (every twenty-fifth: portal_run.gd LAST_HALL).
func at_last_hall() -> bool:
	return PortalRun.on() and in_endless and endless > 0 and not portal.is_empty() and PortalRun.last_hall(self)


## ONE FLOOR IS ONE RUN (one_floor.gd). The floor his town leads down to: the one after the last he has beaten (the last built, past
## it). (Floor 5 beaten, 6 from then on, the Meldstone handed in or not; floor 19 beaten, 20 only once the songbird is mended: the
## Quiet Tower's door opens to its song alone, act3/quest1620.gd.)
func way_down() -> int:
	# (THE PORTAL RUN: the place his next level is)
	if PortalRun.counts(self):
		return mini(PortalRun.floor_of(self), last_built())
	var n := maxi(way_depth, int(loot.cleared) + 1)
	if n >= 20 and way_depth < 20 and quest1620 != null and quest1620.tower_locks() and not OneRun.lost(self, "bird"):
		n = 19
	n = clampi(n, 1, last_built())
	while n > 1 and not has_floor(n):
		n -= 1
	return n


## (THE RECORD STONE) The level he is on is beaten: the deepest with this hero so far is kept, and told in one line.
func deepest_beaten() -> void:
	if not PortalRun.on() or not PortalRun._his(self) or boss_fight != null or hero == null or is_home(place):
		return
	var c := str(hero.cls)
	var n: int = PortalRun.level(self)
	if n <= int(deepest.get(c, 0)):
		return
	deepest[c] = n
	deepest_new[c] = true
	loot.say("NEW BEST: FLOOR %d WITH THE %s" % [n, str(Words.data()["classes"][c]["name"]).to_upper()], Color("#7af8f0"))


## (ONE FLOOR IS ONE RUN) The floor's boss fallen (home_way.gd): the floor is his, whatever comes after.
func floor_won() -> void:
	deepest_beaten()
	if in_endless:
		return
	var n: int = PortalRun.level(self) if PortalRun.counts(self) else int(map.depth)
	# (floor 5's counts once he is home, the morning come with it: go_home, save.gd `morning`)
	if n != 5:
		loot.cleared = maxi(int(loot.cleared), n)
	# (floor 5's way on is the gate down the mountain, unbarred as the Meldstone is handed in: town.gd; 19's the song's: way_down)
	if n != 5 and (n != 19 or (QuestsOneFloor.on() and not QuestsOneFloor.TOWER_LOCKED)) and has_floor(n + 1):
		floor_reached(n + 1)


## (ONE FLOOR IS ONE RUN) Floor `n` reached. The gate down the mountain, the mystic's first asks and the wordsmith's go by way_depth
## against 6: till the Meldstone is handed in it is not raised past 5 by a hero who has gone on down without that (the way down knows
## where he is by what he has beaten: way_down), so that the gate's scene waits for him; from the camp on it no longer matters.
func floor_reached(n: int) -> void:
	if not PortalRun.on() and way_depth < 6 and n >= 6 and n < 11 and loot.meld != "open":
		return
	way_depth = maxi(way_depth, n)


## (ONE FLOOR IS ONE RUN) Taken by the waypoint home's light: out of the light of his town's, the floor (or the endless level) done,
## with what the way on from it did (ways.gd _go): the morning after floor 5, the camp from floor 10 on, the siege broken, the words
## flown home, endless mode opened by the last floor.
func go_home() -> void:
	if _going:
		return
	if daily != null:
		daily.home()
		return
	var good := Color("#8af078")
	var n: int = PortalRun.level(self) if PortalRun.counts(self) and not in_endless else int(map.depth)
	if PortalRun.on():
		preload("res://scripts/town_talk.gd").won(self, n if not in_endless else last_built() + endless, str(PortalRun.of(self)["card"]))
	if in_endless:
		floor_won()
		var was := endless
		best_endless = maxi(best_endless, was)
		delve_note(was)
		loot.cleared += 1
		# (THE PORTAL RUN: the last hall won, the tablet that opened it is used up: its four guards have it again)
		if at_last_hall() and shards.seen():
			quarters = 0
		endless = was + 1
		endless_floor = endless_floor_for(endless, n)
		loot.say("%s cleared" % endless_name(was), good)
		_into_light()
		return
	floor_won()
	var line: String = "Floor %d cleared." % n if PortalRun.counts(self) else "%s cleared." % preload("res://scripts/phone_words.gd").place_of(map.title)
	var opens := false
	match n:
		5:
			loot.cleared = maxi(int(loot.cleared), 5)
			if loot.meld == "open" and way_depth < 6:
				way_depth = 6
				unbar_due = not PortalRun.on()
			loot.morning = true
		10 when not PortalRun.on():
			line += " The siege is broken."
		15 when not PortalRun.on():
			line += " The stolen words fly home. High above, the gates of the High City swing shut."
	loot.say(line, good)
	if quest1620 != null and quest1620.tower_shut():
		loot.say(quest1620._t("towerShut"), quest1620.MSG_QUEST)
	if not has_floor(n + 1):
		opens = open_endless(n)
	elif PortalRun.counts(self):
		# (the next level dealt as he comes home; past the last floor built open_endless has it dealt)
		PortalRun.home(self, n)
	# (the waypoint lying in the cage, or on the causeway: he comes in as that way out brings him, with its own film: town_cage_ride.gd,
	# city_gate.gd)
	if OneFloor.ONE_FLOOR == 1 and (n == 5 or n == 10):
		go_to(home_place(), "cage" if n == 5 else "in_gate")
		return
	await _into_light()
	# (the camp's moments, as he comes into it: main.gd go_to)
	if place == "camp" and not PortalRun.on():
		preload("res://scripts/city_gate.gd").arrive(self, "way")
		preload("res://scripts/city_more.gd").arrive(self, "way")
	if opens:
		endless_fanfare()


## Into his town through the light that took him: the screen all light as the town is laid, and the light thinning off it.
func _into_light() -> void:
	if Ahead.on(self):
		_going = true
		hero.visible = false
		# (nobody strikes him while it fills the screen; home, he is laid anew)
		var unhurt: bool = hero.unhurt
		hero.unhurt = true
		await ahead.trip(home_way.light_at() if home_way != null and is_instance_valid(home_way) else preload("res://scripts/iso.gd").to_screen(hero.world.x, hero.world.y), func() -> void:
			hero.unhurt = unhurt
			await _lay_home())
		return
	var was := Color(_curtain.color, 0.0)
	_curtain.color = Color("#dffcff")
	go_warp(home_place())
	# (THE PORTAL RUN: out of the wheel)
	if town != null and town.way_out != null:
		town.way_out.home()
	var tw := create_tween()
	tw.tween_interval(0.07)
	tw.tween_property(_curtain, "color:a", 0.0, 0.45)
	tw.tween_callback(func() -> void: _curtain.color = was)


func _lay_home() -> void:
	await go_warp(home_place())
	_going = false
	hero.visible = true
	if town != null and town.way_out != null:
		town.way_out.home()


func _lay_level() -> void:
	hero.visible = true
	hero.scene_pace = 0.0
	# (what one hears on the way is the flight's own: portal_fall.gd)
	if endless > 0:
		await go_endless()
	else:
		await go_warp("floor%d" % way_down())
	_going = false


## (THE PORTAL RUN: portal_town.gd) The wheel's light has him: the screen fills with it, and out of it he comes into the level.
func go_portal() -> void:
	if _going:
		return
	_going = true
	if Ahead.on(self):
		await ahead.trip(town.portal.middle(), _lay_level)
		return
	var was := Color(_curtain.color, 0.0)
	_curtain.color = Color(Color("#dffcff"), 0.0)
	var tw := create_tween()
	tw.tween_property(_curtain, "color:a", 1.0, 0.16)
	await tw.finished
	await get_tree().process_frame
	_going = false
	hero.visible = true
	hero.scene_pace = 0.0
	if endless > 0 and at_last_hall():
		_curtain.color = was
		go_endless()
		return
	sfx.play("portal")
	if endless > 0:
		go_endless()
	else:
		go_warp("floor%d" % way_down())
	tw = create_tween()
	tw.tween_interval(0.07)
	tw.tween_property(_curtain, "color:a", 0.0, 0.45)
	tw.tween_callback(func() -> void: _curtain.color = was)


## (THE PORTAL RUN) Whether he is on his way through the portal, there or back, or is being spoken to: no page opens by itself then.
func portal_busy() -> bool:
	if ahead != null and ahead.going:
		return true
	if home_way != null and is_instance_valid(home_way) and home_way.state == "taking":
		return true
	if town == null or not is_instance_valid(town) or town.way_out == null:
		return false
	return not town.way_out.settled() or (town.portal != null and town.portal.state != "still") or talk_up() or (_speech != null and not _speech.talk_line.is_empty()) \
		or _greets()


## (a line of his is still to come as he comes home)
func _greets() -> bool:
	return town.talker != null and town.talker.greets()


## (portal_town.gd bare) Whether the wheel in town has the picture to itself: the screen's own things and the names over heads are away.
func town_bare() -> bool:
	return town != null and is_instance_valid(town) and town.way_out != null and is_instance_valid(town.way_out) and town.way_out.bare()


## (THE PORTAL RUN, in town) What is new (a word found, a move, a place for a word) waits, its clock with it: the wheel is at work, or somebody speaks.
func news_waits() -> bool:
	return PortalRun.on() and is_home(place) and town != null and is_instance_valid(town) and (town_bare() or _speech != null and not _speech.talk_line.is_empty() or _greets())


## Whether a lesson has the screen (potion_lesson.gd, lesson.gd): the game held, nothing but the one thing it shows answers.
func lesson_up() -> bool:
	return potion_lesson != null and potion_lesson.up() or lesson_now() != null or royal_lesson != null and royal_lesson.up()


## The lesson of the menus that has the screen (lesson.gd: the first word's, the armourer's, the stranger's, the first meld's), or null.
func lesson_now():
	for l in [word_lesson, burn_lesson, hand_lesson, meld_lesson]:
		if l != null and l.up():
			return l
	return null


## (THE TOWN'S TALK, town_talk.gd) Whether one of its people is being listened to, the talk one taps through.
func talk_up() -> bool:
	return talk != null and is_instance_valid(talk) and talk.visible


## Come into a place by any way: what the last place left on him gone (hero.gd fresh_place); THE WARLOCK come into a town as the
## demon, the man again there, as he is drawn (warlock.gd turn_man).
func _arrived() -> void:
	hero.fresh_place()
	# (THE STORY'S LINES, the opening: the first time in town, a new game, before the wordsmith's errand; once)
	# (only in the prison town, never the camp or the Rim; never to a trial's hero or in the practice room)
	if place == "town" and trial == 0 and not practice and not loot.quest_given and not PortalRun.on():
		preload("res://scripts/story_lines.gd").say_once(loot, "opening", Loot.MSG_QUEST)
	if is_home(place) and hero.kit != null and hero.kit.has_method("turn_man"):
		hero.kit.turn_man()


## What E would do where he stands: [what is shown, what it does] (town.gd; the waypoint, waypoint.gd).
func prompt() -> Array:
	if _way != null and _way.here():
		return _way.prompt()
	# (THE BOSS DOOR, in the practice room: boss_door.gd)
	if practice_door != null and is_instance_valid(practice_door) and practice_door.here():
		return practice_door.prompt()
	if practice_board != null and is_instance_valid(practice_board) and practice_board.here():
		return practice_board.prompt()
	# (a stronghold's altar; an obelisk in the Fen: act1/quest610.gd)
	if quest610 != null and str(quest610.prompt()[0]) != "":
		return quest610.prompt()
	# (an unstruck page, in the Censor's fight: act2/quest1115.gd)
	if quest1115 != null and str(quest1115.prompt()[0]) != "":
		return quest1115.prompt()
	# (the knight-captain; the songbird in the Moth's fight: act3/quest1620.gd)
	if quest1620 != null and str(quest1620.prompt()[0]) != "":
		return quest1620.prompt()
	# (THE CHAINED RARE, by him while his chains hold: chained_rare.gd)
	for cr in chained_rares:
		if is_instance_valid(cr) and str(cr.prompt[0]) != "":
			return cr.prompt
	return town.prompt if town != null else ["", ""]


## What the game says of a floor's way on (game.ts `kill`, updateWays): as it opens, and once it is open. While a quest piece
## lies on the floor (quest_guard.gd, its switch on) the line waits till the floor is clear: he is not told the way is open
## only to be turned back from it (`held`: the guard saying it now).
func say_way(kind: String, open: bool, held := false) -> void:
	var gold := Color("#ffd27a")
	if not open or OneFloor.here(self):
		return
	if not held and quest_guard != null and quest_guard.hold_way(kind):
		return
	match kind:
		"exit":
			loot.say("The door behind the boss's hall stands open. The stairs behind the door lead down.", gold)
		"cave":
			loot.say("A cave behind the wall. The way down.", gold)
		"onward", "plain":
			# (game.ts wayOpenLine, MSG.good: from the Fen on, the way home; THE HIGH CITY: the way on, from its last floor the way home)
			if map.depth >= 16:
				loot.say("The way home is open." if not has_floor(map.depth + 1) else ways.ON_OPEN, Color("#8af078"))
			else:
				loot.say(preload("res://scripts/story_lines.gd").way_home(map.depth, ways.HOME_OPEN) if map.depth >= 10 else ways.ON_OPEN, Color("#8af078"))


## A place's name as the game writes it top left (defs.ts floorTitle: "Prison Level 2").
func place_title() -> String:
	if map != null and map.title.has("level"):
		return str(map.title["level"])
	return ""


## The boss's name across the screen for so many seconds (doors.gd, as his gate falls).
func boss_card(name: String, secs: float) -> void:
	_hud.card = {"name": name, "t": 0.0, "secs": secs}


## QUEST TALK (speech.gd talk, guide.gd quest_log): the quest givers' words in a box over their heads, and each quest's short line
## on the left of the screen. His words, 29 Nov 2026, 01:02: “id like their longer quest giving dialogue to be in text boxes about
## their head with a summary as the quest test on the left side of the screen”. OFF until his yes to pictures of it (PICTURES
## FIRST); `--questtalk=1` sets it on (the pictures: check_questtalk.gd, `--only=questtalk`). ON at his yes to the pictures, 29 Nov
## 2026: “Yes, switch it on (Recommended)”; `--questtalk=0` sets it off.
const QUEST_TALK := true


func quest_talk_on() -> bool:
	if _arg("questtalk") != "":
		return _arg("questtalk") == "1"
	return QUEST_TALK


## FLOOR 3'S FURNACE, STEP BY STEP (furnace.gd floor_step, banner; guide.gd): the line at the top and the quest's line on the left
## told each step on the floor: Defeat the Stoker as he is come near, Grab the crank gear (its name on it where it lies), Use the
## crank, then the way clear. His words, 29 Nov 2026, 09:08: “i need a banner to pop up as you approach the Stoker and update the
## quest to Defeat the Stoker.  then i need the crank properly labeled on the ground and the quest updated to grab the crank.  then
## updated to use the crank to shut down the furnace, then updated to continue now that the way is unblocked”. ON at his yes to its
## pictures (10 Dec 2026: “Yes, switch it on (Recommended)”); `--furnacesteps=0` sets it off for a run (the pictures:
## check_furnace_steps.gd, `--only=furnacesteps`).
const FURNACE_STEPS := true


func furnace_steps_on() -> bool:
	if PortalRun.active(self):
		return false
	if _arg("furnacesteps") != "":
		return _arg("furnacesteps") == "1"
	return FURNACE_STEPS


## FLOOR 2'S WALL CLIMBERS (the Build lane's card draw-a-wall-climbing-cultist-for-floor-2; his words, 8 Dec 2026: “K make it and put it
## in the game”, “Put it in level 2”, and “Go ahead and build them”): cultists that come up the outside of the castle's outer wall into
## its courtyards as he comes in, along its top, and down with a hard landing (climbers.gd lays them, climber.gd fights them). OFF until
## his yes to the game's own pictures of them (PICTURES FIRST); `--climbers=1` sets it on (the pictures: check_climbers.gd,
## `--only=climbers`). ON at his word, 8 Dec 2026, by 23:09 (his clock), shown the game's own film and pictures of them: “Yes, switch
## them on (Recommended)”; `--climbers=0` sets it off.
const WALL_CLIMBERS := true


func wall_climbers_on() -> bool:
	if _arg("climbers") != "":
		return _arg("climbers") == "1"
	return WALL_CLIMBERS


## FLOOR 5'S TWO KEYBEARERS AT THE TEMPLE DOOR, FOUGHT TOGETHER (key_gate.gd; docs/gameplay/key_holders_together.md part d,
## docs/story/key_holders_at_the_gate.md). His words, 30 Nov 2026: “I want to fight both of the key holders outside of the cultist
## chained gate in floor 5.” On, in story mode on floor 5 only: the Knife and the Flame stand before the door, room 10's shades taken
## off the floor, both woken together, the one left quickened. OFF until his yes to pictures of it (PICTURES FIRST); `--keyholders=1`
## sets it on, `=0` off.
## (ON since his yes, 3 Dec 2026: “Yes, put it in (Recommended)”)
const KEY_HOLDERS_AT_GATE := true
## THEIR WORDS (the Story lane's lines, not yet his yes): the Knife's and the Flame's as they meet, the name across the screen, the one
## left's, the last's, and the door's first line with no key. OFF until his yes; `--keyholderlines=1` sets them on, `=0` off. With the
## fight on and the words off, the fight is the same, said nothing (the door's old line).
## (ON since his yes, 3 Dec 2026, with the fight)
const KEY_HOLDERS_LINES := true


func key_holders_on() -> bool:
	if not story_here() or map == null or map.temple == null or PortalRun.active(self):
		return false
	if _arg("keyholders") != "":
		return _arg("keyholders") == "1"
	return KEY_HOLDERS_AT_GATE


func key_holder_lines_on() -> bool:
	if _arg("keyholderlines") != "":
		return _arg("keyholderlines") == "1"
	return KEY_HOLDERS_LINES


## A quest giver's line (the wordsmith's, the armourer's, the mystic's, the stranger's): with QUEST TALK on, in town where he stands,
## the words between its quotes in his box over his head, and what is told around them in the feed: before them, less the name
## that only says who speaks ("The armourer:"), and after them (what he gives). Off, or where he is not to be found, the whole line
## in the feed as before.
func giver_says(who: String, line: String, color: Color) -> void:
	var a := line.find("\"")
	var b := line.find("\"", a + 1) if a >= 0 else -1
	if not quest_talk_on() or _speech == null or b < 0 or not is_home(place) or not _speech.talk(who, line.substr(a + 1, b - a - 1)):
		loot.say(line, color)
		return
	var before := line.substr(0, a).strip_edges()
	if before.ends_with(":"):
		var cut := before.rfind(". ")
		before = before.substr(0, cut + 1).strip_edges() if cut >= 0 else ""
	if before != "":
		loot.say(before, color)
	var rest := line.substr(b + 1).strip_edges()
	if rest != "":
		loot.say(rest, color)


func show_words(text: String) -> void:
	_hud.words = text
	_hud.words_frame = Engine.get_process_frames()


func open_shop(id: String) -> void:
	_inv.open_shop(id)


## (game.ts giveRingWord: `offer`, the gear screen opened on the word) and the guide's next prompt.
func offer_word(_w: String) -> void:
	if not _inv.visible:
		_inv.toggle()


## A NEW WORD SLOT'S MOMENT (words.gd SLOT_MOMENT_LOOK): a slot has just opened on `side` ("front" or "behind") of his attacks:
## its moment at the top of the screen and on the plates, and the slot marked on the gear screen till a word is first set in it.
## Called as the slot opens (Build's, words.gd SLOT_MOMENT: loot.gd gain_xp, once the attacks' own slots have grown); nothing is
## drawn of it while the look is off.
func slot_moment(side: String) -> void:
	var L = hero.loadout
	var n := 0
	for i in 3:
		n = maxi(n, (L.front[i] if side == "front" else L.behind[i]).size())
	if n <= 0:
		return
	# (in front the new slot is the one beside the move's name, the last; behind, the one furthest from it, the last too)
	slot_toast = {"side": side, "k": n - 1, "n": n, "t": 0.0}
	# (each open move's own last slot on that side, empty: the Third Word's tap has one more in front than the others)
	for i in 3:
		var g: Array = L.front[i] if side == "front" else L.behind[i]
		if not g.is_empty() and g[g.size() - 1] == null:
			slot_fresh["%d:%s:%d" % [i, side, g.size() - 1]] = true


## An old save's closed slot (save.gd restore_run): its lines said once in the feed, in the word colour; then gone.
func say_slot_note() -> void:
	for line in slot_note:
		loot.say(str(line), loot.MSG_WORD)
	slot_note = []


## Whether a new slot's moment is up on the screen (its look on, not yet over): the level-up's offer of a held word waits for it
## (loot.gd _offer), so that the gear screen does not open over it.
func slot_moment_up() -> bool:
	return Words.SLOT_MOMENT_LOOK and not slot_toast.is_empty()


## The word has been put on Strike: the guide shows what it does for a while (guide.gd USE).
func word_placed() -> void:
	guide.use_t = 10.0


func sees(a: Vector2, b: Vector2) -> bool:
	return _monsters.sees(a, b)


## The controls, as main.ts has them: WASD or the arrows to walk; STRIKE the left button (or J; a controller's RT); WHIRL
## the right button, held to go again as soon as it is ready (or K; LT); the LUNGE Space, toward the pointer (A, along the
## stick).
func _inputs() -> void:
	var keys := {
		"move_up": [KEY_W, KEY_UP], "move_down": [KEY_S, KEY_DOWN],
		"move_left": [KEY_A, KEY_LEFT], "move_right": [KEY_D, KEY_RIGHT],
		"attack": [KEY_J], "whirl": [KEY_K], "lunge": [KEY_SPACE], "potion": [KEY_Q], "interact": [KEY_E, KEY_F],
		# (THE WARLOCK: his pact full, R changes him into the demon: main.ts, `input.pressed('KeyR')`)
		"change": [KEY_R],
	}
	# (A GAME CONTROLLER is read by pad.gd, as the game's main.ts padControls reads it: no button of it is bound here)
	for action in keys:
		if not InputMap.has_action(action):
			InputMap.add_action(action, 0.2)
		for k in keys[action]:
			var e := InputEventKey.new()
			e.physical_keycode = k
			InputMap.action_add_event(action, e)
	for pair in [["attack", MOUSE_BUTTON_LEFT], ["whirl", MOUSE_BUTTON_RIGHT]]:
		var m := InputEventMouseButton.new()
		m.button_index = pair[1]
		InputMap.action_add_event(pair[0], m)


func _arg(name: String) -> String:
	return preload("res://scripts/test_switches.gd").arg(name)


## (the checks) The line said that begins so: in the feed, or (QUEST TALK) a giver's words over his head as the feed had them
## ("The mystic: \"...\""); or "".
func _said_or_heard(begins: String) -> String:
	var s := _wu_said(begins)
	if s != "" or _speech == null:
		return s
	for h in _speech.heard:
		var line := "The %s: \"%s\"" % [str(h[0]), str(h[1])]
		if line.begins_with(begins):
			return line
	return ""


## (the words' check) The line among what has just been said that begins so, or "".
func _wu_said(begins: String) -> String:
	for m in loot.msgs:
		if str(m["text"]).begins_with(begins):
			return m["text"]
	return ""


func _has(P: Perils, kind: String, after := 0.0) -> bool:
	for p in P.list:
		if p["kind"] == kind and p["t"] >= after:
			return true
	return false


func _alive() -> int:
	var n := 0
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead:
			n += 1
	return n


## A tile centre the hero may stand on, about `away` tiles from `at` and in sight of it.
func _spot_near(at: Vector2, away: float, otherwise: Vector2) -> Vector2:
	var best := otherwise
	var best_err := INF
	var map: FloorMap = _monsters.map
	for ty in range(floori(at.y - away - 2), floori(at.y + away + 3)):
		for tx in range(floori(at.x - away - 2), floori(at.x + away + 3)):
			if not map.walkable(tx, ty):
				continue
			var p := Vector2(tx + 0.5, ty + 0.5)
			var err := absf(p.distance_to(at) - away)
			if err < best_err and _monsters.sees(p, at):
				best_err = err
				best = p
	return best


## A key pressed and let go, as from the keyboard; a press of the left button at a place on the screen (game pixels).
func _key(k: Key) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.physical_keycode = k
		e.keycode = k
		e.pressed = down
		Input.parse_input_event(e)
		await _wait(0.12)


var _acts_seen := 0


func _click(at: Vector2) -> void:
	var where: Vector2 = get_viewport().get_final_transform() * (at * 2.0)
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = where
		e.global_position = where
		Input.parse_input_event(e)
		# (whether he begins a blow on it: looked at every frame)
		var was: String = hero._act
		var t := 0.0
		while t < 0.12:
			await get_tree().process_frame
			t += get_process_delta_time()
			if hero._act != was:
				if hero._act != "":
					_acts_seen += 1
				was = hero._act


func _wait(s: float) -> void:
	# (a check that has sent him through the portal looks at nothing before he is there: portal_ahead.gd)
	while ahead != null and ahead.going:
		await get_tree().process_frame
	await get_tree().create_timer(s).timeout


func _snap(path: String) -> void:
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	img.resize(img.get_width() * 2, img.get_height() * 2, Image.INTERPOLATE_NEAREST)
	img.save_png(path)


## Waited until `cond` holds, `most` seconds at the longest.
func _w_until(cond: Callable, most: float) -> void:
	var t := 0.0
	while t < most and not cond.call():
		await get_tree().process_frame
		t += get_process_delta_time()


## The nearest place to `at` a body may stand.
func _free_near(at: Vector2) -> Vector2:
	for r in range(0, 12):
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var tx := floori(at.x) + dx
				var ty := floori(at.y) + dy
				if map.walkable(tx, ty):
					return Vector2(tx + 0.5, ty + 0.5)
	return at


## (the descent's check) The floor's boss, or null.
func _d_boss() -> Monster:
	for m in _monsters.list:
		if is_instance_valid(m) and m.boss:
			return m
	return null


## (the descent's check) Struck until he is dead (a boss under the floor, or between his moves, is not to be reached for a moment).
func _d_kill(m: Monster) -> void:
	m.waits = false
	# (one whose own rules hold off every blow until his last phase, the Swamp Colossus: brought to it first)
	if m.h2 != null and m.h2.has_method("to_the_end"):
		m.h2.to_the_end(m)
	var t := 0.0
	while not m.dead and t < 4.0:
		m.hurt(1e9)
		await _wait(0.2)
		t += 0.2


# =====================================================================================================================
# A FALLEN HERO (game/modes.ts; game.ts die, wakes, wakeSave, losses; main.ts writeSave, wake; ui/panels.ts drawDeath, wakeLine)

## What the endless levels' cards warn of (ONE LIFE: every hero has one life; there he may not rise again).
func endless_warn() -> String:
	return OneLife.ENDLESS_WARN if OneLife.on() else ENDLESS_WARN


## (ONE LIFE) A hero made with it on: of the one kind, and nothing to tell him.
func _one_life_new() -> void:
	if OneLife.on() and not practice:
		hero_mode = "normal"
		one_told = true
		risen_on = ""
		steps = [1, 1]
		fallen_run = {}


## (ONE LIFE) Once he is in play, nothing over the game: a fall the game was closed on asked of again; a Normal hero saved before it
## told of it, once.
func _one_life_step() -> void:
	if _title != null or _cards != null or hero == null or not hero.alive or practice or trial > 0 or _going or get_tree().paused \
			or _mini == null or _mini.open != "" or (_inv != null and _inv.visible):
		return
	if not fallen_run.is_empty():
		var f := fallen_run
		fallen_run = {}
		if _revive != null:
			_revive.take_up(f)
		return
	# (ONE RUN: told in his town, never on a floor he was on)
	if not one_told and not _restored.is_empty() and (not OneRun.on() or is_home(place)):
		_mini.show_panel("onelife")


## (ONE LIFE) The panel read.
func one_life_told() -> void:
	one_told = true
	save_now()


## (ONE LIFE) Whether a fall here is for good. ONE RUN: a hero saved in Normal, brought back on a floor and not yet told, finishes it as
## it was begun: he wakes from a fall.
func one_life_now() -> bool:
	if not OneLife.on():
		return false
	return not (OneRun.on() and not one_told and hero_mode == "normal" and not _restored.is_empty() and trial == 0 and not practice and not is_home(place))


## Whether he would wake from a fall here (in his town; or, THE TOWN'S STAIRS BLOCKED, at floor 1's start: wakes_below): a Normal
## hero, in a floor he came into (not his town).
func will_wake() -> bool:
	# (ONE LIFE, one_life.gd: no fall is woken from, a boss's hall among them: retry_here asks this)
	if one_life_now():
		return false
	# (ENDLESS MODE: a death on an endless level is the hero's end, Normal or Hardcore: his pick, “The hero too”)
	return hero_mode == "normal" and not is_home(place) and not entry.is_empty() and not in_endless


## The part of the gold he carried into this floor a Normal fall costs.
func _gold_share() -> int:
	return floori(maxf(0.0, float(entry.get("gold", 0))) * GOLD_SHARE)


## (game.ts wakeSave) The run as he will wake in town: as he came into this floor (his gear, his bag, his words and where they
## were set, his gold), less a share of the gold he carried in; with his level, his points and what they were spent on, and his
## kills as they are now. {} where he would not wake.
func wake_save() -> Dictionary:
	if not will_wake():
		return {}
	var now := Save.run_of(self)
	var e: Dictionary = entry.duplicate(true)
	for k in ["level", "xp", "points", "attrs", "kills", "walked"]:
		if now.has(k):
			e[k] = now[k]
	e["gold"] = maxi(0, int(e.get("gold", 0)) - _gold_share())
	e["mode"] = "normal"
	return e


## THE TOWN'S STAIRS BLOCKED: whether a fall here wakes him below, at the start of floor 1, not in town: the run he will wake as
## (as he came into this floor) has its stairs fallen and no floor 2 reached. His pick, 29 Nov 2026: “At floor 1's start
## (Recommended)”. It costs what a fall costs.
func wakes_below() -> bool:
	return will_wake() and below_run(entry)


## (game.ts losses) What a Normal fall here costs: the pieces of gear, the words and the gold found on this floor, and the share of
## the gold he carried in. {} where he would not wake.
func losses() -> Dictionary:
	if not will_wake():
		return {}
	var now := Save.run_of(self)
	# (a piece is his own if he had one the same as it as he came in, counted as many times as he had it)
	var had := {}
	for it in _pieces_of(entry):
		var k := JSON.stringify(it)
		had[k] = int(had.get(k, 0)) + 1
	var items := 0
	for it in _pieces_of(now):
		var k := JSON.stringify(it)
		if int(had.get(k, 0)) > 0:
			had[k] = int(had[k]) - 1
		else:
			items += 1
	# (a word counted wherever it is: in the pouch, or set in a move)
	var words := 0
	var then := _words_of(entry)
	var held := _words_of(now)
	for w in held:
		words += maxi(0, int(held[w]) - int(then.get(w, 0)))
	return {"items": items, "words": words, "gold": maxi(0, int(now.get("gold", 0)) - int(entry.get("gold", 0))), "share": _gold_share()}


func _pieces_of(run: Dictionary) -> Array:
	var out: Array = []
	var gear = run.get("gear", {})
	if gear is Dictionary:
		for s in gear:
			if gear[s] is Dictionary:
				out.append(gear[s])
	for it in run.get("bag", []):
		if it is Dictionary:
			out.append(it)
	return out


func _words_of(run: Dictionary) -> Dictionary:
	var out := {}
	var pouch = run.get("words", {})
	if pouch is Dictionary:
		for w in pouch:
			out[w] = int(out.get(w, 0)) + int(pouch[w])
	for side in ["front", "behind"]:
		for move in run.get(side, []):
			for w in move:
				if w != null:
					out[str(w)] = int(out.get(str(w), 0)) + 1
	return out


## (ui/panels.ts wakeLine) What a Normal fall cost, in a line: what was found on this floor, and the gold of his own.
static func wake_line(lost: Dictionary, depth: int) -> String:
	var found: Array = []
	var n: int = lost.get("items", 0)
	if n:
		found.append("%d item%s" % [n, "" if n == 1 else "s"])
	n = lost.get("words", 0)
	if n:
		found.append("%d word%s" % [n, "" if n == 1 else "s"])
	if int(lost.get("gold", 0)):
		found.append("%d gold" % int(lost["gold"]))
	var parts: Array = []
	if not found.is_empty():
		parts.append(preload("res://scripts/phone_words.gd").f("what you found in dungeon %d (%s)", [depth, ", ".join(found)]))
	if int(lost.get("share", 0)):
		parts.append("%d of your own gold" % int(lost["share"]))
	return "Lost: %s." % ", and ".join(parts) if not parts.is_empty() else "Nothing was lost."


## (BOSS_RETRY) The line of what the fall cost, said as he wakes, in two short lines, each marked `low`: while a lesson's panel is up
## the lines of what has just happened start below it (hud.gd), not behind it (a new hero falls to the Warden with HOW TO PLAY up,
## and the line ran behind it).
func _wake_lines(_dt: float) -> void:
	if _wake_say.is_empty() or loot == null:
		return
	# (the newest is drawn on top: said last to first, so that they read in order)
	for k in range(_wake_say.size() - 1, -1, -1):
		var l: String = str(_wake_say[k])
		loot.say(l, _hud.T.get("text", Color.WHITE) if _hud != null and _hud.T is Dictionary else Color.WHITE)
		loot.msgs.back()["low"] = true
	_wake_say = []


## THE BOSS FOUGHT AGAIN (BOSS_RETRY): the boss's fight begun (doors.gd): where he would wake, and the monsters there were then.
## A floor's own boss only (not the boss door's fight, boss_fight.gd), and of RETRY_KINDS.
func boss_fight_begun(spot: Vector2, hall := {}, fixed := false) -> void:
	if boss_fight != null or _monsters == null:
		return
	# (FLOOR 20, THE QUIET TOWER: the Moth fought on the tower's top; he wakes below, before the stair, as its trapdoor takes one down:
	# act3/tower.gd)
	if tower != null and tower.on() and not tower.plan.is_empty() and tower.on_top(hero.world):
		spot = Vector2(tower.plan["stair"]["back"]["x"], tower.plan["stair"]["back"]["y"])
	var before := {}
	for m in _monsters.list:
		if is_instance_valid(m):
			before[int(m.id)] = true
	var boss_at := Vector2.INF
	for m in _monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			boss_at = m.world
			break
	retry = {"spot": spot, "before": before, "depth": depth_of(place), "hall": hall, "boss_at": boss_at, "fixed": fixed}


## (BOSS_RETRY) Whether this fall wakes him outside the boss's hall: the switch on, a fall he would wake from, in a boss's fight
## begun on this floor, the boss of RETRY_KINDS and still standing.
func retry_here() -> bool:
	if not BOSS_RETRY or retry.is_empty() or not will_wake() or _monsters == null or _monsters.boss_recs.is_empty():
		return false
	var standing := false
	for m in _monsters.list:
		if is_instance_valid(m) and m.boss:
			if not (m.kind in RETRY_KINDS or m.kind in RETRY_TRY):
				return false
			standing = standing or not m.dead
	return standing


## (BOSS_RETRY) The cost: the share of the gold he carried into this floor that assets/boss_retry.json `goldShare` says, no more
## than he has.
static func retry_gold_share() -> float:
	var d = JSON.parse_string(FileAccess.get_file_as_string("res://assets/boss_retry.json")) if FileAccess.file_exists("res://assets/boss_retry.json") else null
	return clampf(float(d.get("goldShare", GOLD_SHARE)), 0.0, 1.0) if d is Dictionary else GOLD_SHARE


func retry_share() -> int:
	return mini(int(loot.gold), floori(maxf(0.0, float(entry.get("gold", 0))) * retry_gold_share()))


## (BOSS_RETRY) The run as he will wake outside the hall: as it stands, less the share; so that closing the game on the screen, or
## right after, brings him back in his town with what he found on the floor and no more taken (no worse than a fall today).
func retry_save() -> Dictionary:
	var run := Save.run_of(self)
	run["gold"] = maxi(0, int(run.get("gold", 0)) - retry_share())
	run["mode"] = "normal"
	return run


## (BOSS_RETRY) Where he wakes, clear: the spot, or the nearest tile out from it (over the floor, WAKE_LOOK tiles at most) that is out
## of the boss's hall (or, with no hall, WAKE_CLEAR from every boss's own place and from where the boss stood as the fight began), a
## body may stand on, and has nothing living of the floor's within WAKE_CLEAR. A floor too crowded for that anywhere so near (the
## High City's): of the tiles looked at, the one farthest from the floor's monsters.
func _clear_spot(r: Dictionary) -> Vector2:
	var from: Vector2 = r["spot"]
	var foes: Array = []
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.is_queued_for_deletion():
			foes.append(m)
	var hall: Dictionary = r.get("hall", {})
	var keep_off: Array = []
	if hall.is_empty():
		for rec in _monsters.boss_recs:
			keep_off.append(Vector2(rec["m"]["x"], rec["m"]["y"]))
		if r.get("boss_at", Vector2.INF) != Vector2.INF:
			keep_off.append(r["boss_at"])
	var best := from
	var best_d := -1.0
	var start := Vector2i(floori(from.x), floori(from.y))
	# (looked for first over the floor a body can get to; found nowhere so, a second time over every tile near)
	for any in [false, true]:
		var seen := {start: 0}
		var queue: Array = [start]
		var found := _spot_search(from, start, seen, queue, foes, hall, keep_off, any)
		if found[0] >= WAKE_CLEAR:
			return found[1]
		if found[0] > best_d:
			best_d = found[0]
			best = found[1]
	return best


## (BOSS_RETRY) The way he came: a spot kept each CRUMB_EVERY s while he walks a floor out of a boss's fight with nothing near
## enough to wake to him there (_threat).
func _way_he_came(dt: float) -> void:
	if not BOSS_RETRY or hero == null or not hero.alive or map == null or _monsters == null or is_home(place) or not retry.is_empty():
		return
	_crumb_t += dt
	if _crumb_t < CRUMB_EVERY:
		return
	_crumb_t = 0.0
	if not _crumbs.is_empty() and (_crumbs.back() as Vector2).distance_to(hero.world) < CRUMB_GAP:
		return
	if _threat(hero.world, _foes()) < WAKE_CLEAR + 0.5:
		return
	_crumbs.append(hero.world)
	if _crumbs.size() > CRUMBS:
		_crumbs.pop_front()


## (BOSS_RETRY) The floor's living monsters, its bosses aside.
func _foes() -> Array:
	var out: Array = []
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.is_queued_for_deletion():
			out.append(m)
	return out


## (BOSS_RETRY) How near the nearest of `foes` that would wake to one standing at `at`: any within WAKE_NEAR, or one within WAKE_CLEAR
## that sees the spot (a sleeping monster wakes to one it sees within 9: monster.gd AGGRO); INF none.
func _threat(at: Vector2, foes: Array) -> float:
	var near := INF
	for m in foes:
		var dm: float = at.distance_to(m.world)
		if dm < WAKE_NEAR or (dm < WAKE_CLEAR + 0.5 and _monsters.sees(m.world, at)):
			near = minf(near, dm)
	return near


func _foe_near(at: Vector2) -> float:
	var near := INF
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.is_queued_for_deletion():
			near = minf(near, at.distance_to(m.world))
	return near


func _spot_search(from: Vector2, start: Vector2i, seen: Dictionary, queue: Array, foes: Array, hall: Dictionary, keep_off: Array, any: bool) -> Array:
	var best := from
	var best_d := -1.0
	while not queue.is_empty():
		var c: Vector2i = queue.pop_front()
		var d: int = seen[c]
		var at := from if d == 0 else Vector2(c) + Vector2(0.5, 0.5)
		var fits: bool = _monsters.clear(at.x, at.y, 0.35) and map.fits(at.x, at.y, 0.3) and (hall.is_empty() or not map.in_room(hall, at))
		for k in keep_off:
			fits = fits and at.distance_to(k) >= WAKE_CLEAR
		if fits and hall.is_empty() and _doors != null and is_instance_valid(_doors):
			fits = not _doors.in_ground(at)
		if fits:
			# (how near the nearest of the floor's that would wake to him there: any within WAKE_NEAR, or one within WAKE_CLEAR that sees
			# the spot)
			var near := _threat(at, foes)
			if near >= WAKE_CLEAR + 0.5:
				return [near, at]
			if near > best_d:
				best_d = near
				best = at
		if d >= WAKE_LOOK:
			continue
		for step in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(-1, 1), Vector2i(1, -1), Vector2i(-1, -1)]:
			var n: Vector2i = c + step
			if n.x < 0 or n.y < 0 or n.x >= map.w or n.y >= map.h or seen.has(n):
				continue
			var i: int = n.y * map.w + n.x
			if not any and not (_monsters.clear(n.x + 0.5, n.y + 0.5, 0.35) or (i < map.walk.size() and int(map.walk[i]) != 0)):
				continue
			seen[n] = d + 1
			queue.append(n)
	return [best_d, best]


## (BOSS_RETRY) He wakes just outside the boss's hall: the boss and what he called up taken off, the boss made again as the floor laid
## him; he up at the spot, his life and flasks full, nothing on him; the floor's own monsters asleep and its dead still dead; the gold
## taken; the gate up (hero._back: doors.gd reset); the game saved as it stands.
func _retry_wake() -> void:
	var r := retry
	loot.gold = maxi(0, int(loot.gold) - retry_share())
	var before: Dictionary = r.get("before", {})
	# (and any of a boss's own kind that is no boss: the Drowned Eye's arms, his fight's own, act1/colossus.gd _arm_up)
	var kinds: Array = _monsters.boss_recs.map(func(x): return str(x["m"]["kind"]))
	var stag := false
	for m in _monsters.list.duplicate():
		if is_instance_valid(m) and (m.boss or not before.has(int(m.id)) or str(m.kind) in kinds):
			stag = stag or (m.boss and m.kind == "stag")
			_monsters.take_off(m)
	for rec in _monsters.boss_recs:
		_monsters.remake(rec)
	# (BOSS INTROS ON A RETRY, boss_cine.gd BOSS_INTROS_ON_RETRY: the kinds of this fight noted, for the short opening when it is off)
	for rec in _monsters.boss_recs:
		preload("res://scripts/boss_cine.gd").again[str(rec["m"]["kind"])] = true
	# (the Hollow Stag's wood closed in round his clearing: let go, as his fall lets it go; only the boss taken off could open it:
	# act1/stag.gd died, _wall_kept)
	if stag:
		map.fence = null
	# (floor 10: the stone not met and its way over armed again; the cult's obelisks as before his third phase, unlit, the ward-stone's
	# pieces set in them back in his hand: act1/stone.gd again, act1/pillars.gd)
	if stone != null and is_instance_valid(stone):
		stone.again()
	if quest610 != null and quest610.pillars != null and is_instance_valid(quest610.pillars):
		quest610.pillars.pillars = []
		quest610.pillars.queue_redraw()
	if _touch != null:
		_touch.lock = null
	# (nothing of the floor's beside him as he wakes: each drawn off its post sent back to it, and the spot itself moved out to where
	# nothing living stands within WAKE_CLEAR: _clear_spot)
	for m in _monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and m.has_meta("post"):
			var post: Vector2 = m.get_meta("post")
			if m.world.distance_to(post) > 0.5 and _monsters.clear(post.x, post.y, minf(m.r, 0.42)):
				m.world = post
	# (the tower's trapdoor open again, as before the fight: act3/tower.gd)
	if tower != null and tower.on() and tower.shut:
		tower.shut = false
		tower._fell = -1.0
		if look != null:
			look.clear_variant("trap")
	var spot_was: Vector2 = r["spot"]
	# (a spot of the boss's own, floor 10's way over: as it is)
	if not bool(r.get("fixed", false)):
		r["spot"] = _clear_spot(r)
	# (a floor too crowded round the boss for a spot near him that nothing wakes to: back along the way he came, the nearest such
	# spot he stood on, however far, before town)
	var foes := _foes()
	if not bool(r.get("fixed", false)) and _threat(r["spot"], foes) < WAKE_CLEAR + 0.5:
		var hall: Dictionary = r.get("hall", {})
		for k in range(_crumbs.size() - 1, -1, -1):
			var c: Vector2 = _crumbs[k]
			if (not hall.is_empty() and map.in_room(hall, c)) or (hall.is_empty() and _doors != null and is_instance_valid(_doors) and _doors.in_ground(c)):
				continue
			if _threat(c, foes) >= WAKE_CLEAR + 0.5 and _monsters.clear(c.x, c.y, 0.35):
				r["spot"] = c
				break
	if RETRY_DBG:
		print("RETRY DBG: spot %s -> %s; at the spot: clear %s, fits %s; nearest foe %.1f; bosses' places %s" % [spot_was, r["spot"], _monsters.clear(spot_was.x, spot_was.y, 0.35), map.fits(spot_was.x, spot_was.y, 0.3), _foe_near(spot_was), str(_monsters.boss_recs.map(func(x): return Vector2(x["m"]["x"], x["m"]["y"])))])
	var home_was: Vector2 = hero.home
	hero.home = r["spot"]
	hero.revive(0.0)
	hero._back()
	hero.home = home_was
	# (THE UNFINISHED NOT TORN OUT AGAIN, act1/unfinished.gd UNF_NO_REPLAY: laid again already out of his wall, where his tearing out
	# set him, his two slabs by his feet, before a frame of him is drawn; here, after the hero's waking (hero.gd _back), which clears
	# the floor's perils and would take his slabs with them. Off, as before: back in the wall, his opening whole again)
	if preload("res://scripts/act1/unfinished.gd").UNF_NO_REPLAY:
		for m in _monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead and str(m.kind) == "unfinished" and m.h2 != null and m.h2.has_method("retry_out"):
				m.h2.retry_out(m)
	loot.potions = loot.POTIONS
	retry = {}
	fall_retry = false
	_fell_for = -1.0
	save_now()


## He has fallen: (game.ts die) the count of the lost, and the save as it will stand (a Normal hero as he will wake in town, so
## that closing the game on the screen changes nothing; a Hardcore hero gone); then, seen falling a while (main.ts FALL_SEEN), the
## screen that says what it cost.
func _fallen(dt: float) -> void:
	if daily != null:
		daily.fell(dt)
		return
	if _fell_for < 0.0:
		_fell_for = 0.0
		var w := will_wake()
		fall_retry = retry_here()
		fall_below = wakes_below() and not fall_retry
		fall_lost = ({"items": 0, "words": 0, "gold": 0, "share": retry_share()} if fall_retry else losses()) if w else {}
		fall_depth = depth_of(place) if _revive == null or _revive.fell_before.is_empty() else int(_revive.fell_before.get("depth", 1))
		fall_endless = endless if in_endless else 0
		if not w:
			deaths += 1
		if saving:
			var run = (retry_save() if fall_retry else wake_save()) if w else null
			Save.write(self, run)
		elif trial > 0:
			# (a test hero: as he will wake, kept in memory, not in the save: game.ts wake, `g.trial`)
			trial_file = {"trial": trial, "run": (retry_save() if fall_retry else wake_save()) if w else null, "meta": Save.meta_of(self)}
		return
	if _mini == null or _mini.open == "death":
		return
	_fell_for += dt
	var press := _fell_for > 0.4 and (Input.is_action_just_pressed("attack") or Input.is_action_just_pressed("interact") or Input.is_key_pressed(KEY_ENTER) or Input.is_key_pressed(KEY_SPACE))
	if one_life_now():
		# (ONE LIFE: no press skips it; seen fallen already while the question was up, the last screen comes the sooner)
		if _fell_for >= (0.6 if _revive != null and _revive.state == "declined" else FALL_SEEN):
			_mini.show_panel("death")
		return
	if _fell_for >= FALL_SEEN or press:
		_mini.show_panel("death")


## (ONE LIFE) HE FALLS (hero.gd _fall): written down at once, before a moment of it is shown: fallen and not yet answered, his run and
## the floor with it, where he may rise; else (risen already, endless) lost, as _fallen writes it in the same frame. An app closed the
## next instant opens on the question, or without him.
func fell_now() -> void:
	if not saving or not one_life_now():
		return
	if _revive != null and _revive.fell_before.is_empty() and _revive.can_offer():
		revive_hold_save()
	elif _fell_for < 0.0 and (_revive == null or _revive.fell_before.is_empty()):
		deaths += 1
		Save.write(self, null)
		deaths -= 1


## THE AD REVIVE (ad_revive.gd): as its question comes up, the save as this fall will leave it (as _fallen writes it: a Normal hero
## as he will wake, a Hardcore hero gone, counted among the fallen), so that closing the game on the question, or while the ad plays,
## is the fall and not a way round it. Got back up, the run is saved again as it stands (save_now).
func revive_hold_save() -> void:
	if daily != null:
		daily.save_fallen()
		return
	if not saving:
		return
	# (ONE LIFE: a game closed on the question, or by the phone while the ad plays, is no death: his run kept, the fall with it, and the
	# question there again when he is carried on: _one_life_step)
	if one_life_now():
		var run := Save.run_of(self)
		run["fallen"] = _revive.fall_now()
		# (ONE RUN: with the floor he fell on, that it is asked there: floor_keep.gd)
		var keep: Dictionary = FloorKeep.of(self)
		if not keep.is_empty():
			run["keep"] = keep
		Save.write(self, run)
		return
	var w := will_wake()
	if not w:
		deaths += 1
	Save.write(self, wake_save() if w else null)
	if not w:
		deaths -= 1


## What the screen says (ui/panels.ts drawDeath): its title, its rows, its line of what it cost or what is kept, its button.
func death_info() -> Dictionary:
	var w := not fall_lost.is_empty()
	# (fallen on an endless level, that level: it said "Fell in dungeon 12" on Endless 44, "dungeon 0" in the final arena; the bug
	# hunt's sixth round)
	var fell: String = (("Fell on floor %d" % OneRun.number(self, fall_endless)) if OneRun.on() else "Fell in " + endless_name(fall_endless)) if fall_endless > 0 and not w else preload("res://scripts/phone_words.gd").f("Fell in dungeon %d", [fall_depth])
	if PortalRun.active(self) and not w:
		fell = "Fell on %s" % PortalRun.name_here(self)
	var rows: Array = ["%s, hero level %d" % [str(Words.data()["classes"][hero.cls]["name"]), loot.level], fell]
	var after := ""
	if w:
		after = wake_line(fall_lost, fall_depth)
	else:
		rows.append(("%d floor%s cleared, %d monsters slain" if PortalRun.on() else "%d dungeon%s cleared, %d monsters slain") % [loot.cleared, "" if loot.cleared == 1 else "s", loot.kills])
		var words := 0
		for k in loot.lexicon:
			words += int(loot.lexicon[k])
		var kept: int = loot.stash.filter(func(it): return it != null).size()
		after = "The Lexicon keeps %d word%s, the stash %d item%s" % [words, "" if words == 1 else "s", kept, "" if kept == 1 else "s"]
	# (ONE LIFE: what killed him, and what stays for the next hero)
	if one_life_now():
		var by := OneLife.killed_line(hero)
		if by != "":
			rows.insert(1, by)
		var left: int = loot.stash.filter(func(it): return it != null).size()
		var known := 0
		for k in loot.lexicon:
			known += int(loot.lexicon[k])
		after = "The stash holds %d item%s for the next hero. The Lexicon keeps %d word%s." % [left, "" if left == 1 else "s", known, "" if known == 1 else "s"]
		return {"wakes": false, "title": "YOU DIED", "rows": rows, "after": after, "line": "", "button": "Next hero", "guard": OneLife.GUARD}
	# (THE TOWN'S STAIRS BLOCKED, the Story lane's lines, C: fallen on floor 1 before floor 2 is reached, he wakes at its start)
	var below: bool = w and fall_below
	# (THE BOSS FOUGHT AGAIN, BOSS_RETRY: he wakes outside the boss's hall)
	if w and fall_retry:
		return {"wakes": true, "title": "YOU FELL", "rows": rows, "after": after, "line": "You wake outside the boss's hall.", "button": "Fight again"}
	return {"wakes": w, "title": "YOU FELL" if w else "YOU DIED", "rows": rows, "after": after,
		"line": preload("res://scripts/phone_words.gd").f("You wake in dungeon 1.") if below else "You wake in town.",
		"button": (preload("res://scripts/phone_words.gd").f("Back to dungeon 1") if below else "Back to town") if w else "New run"}


## Its button (or Enter): a Normal hero wakes in town (main.ts wake: the game begins again from the save made as he fell, the line he
## wakes to shown there); a Hardcore hero's run is over, and the class cards come up for the next (the Lexicon and the stash kept).
func death_done() -> void:
	# (THE BOSS FOUGHT AGAIN, BOSS_RETRY: up outside the boss's hall, the floor as he left it, in play or in a check)
	if fall_retry and not fall_lost.is_empty():
		get_tree().paused = false
		if _mini != null and _mini.open == "death":
			_mini.show_panel("")
		_retry_wake()
		# (the line of what it cost, in two short lines, held while a lesson's panel is up: _wake_lines)
		_wake_say = ["You wake outside the boss's hall.", wake_line(fall_lost, fall_depth)]
		_wake_wait = 0.0
		return
	if not fall_lost.is_empty():
		wake_note = ((preload("res://scripts/phone_words.gd").f("You wake in dungeon 1. ") if fall_below else "You wake in town. ") + wake_line(fall_lost, fall_depth)).strip_edges()
	get_tree().paused = false
	if one_life_now():
		# (the hero cards for the next; a test hero of the level select, the same made again)
		OneLife.to_cards = trial == 0
		if trial > 0:
			trial_file = {}
			new_hero = {"cls": hero.cls, "trial": trial}
	if saving or trial > 0:
		_begin_again()
	else:
		# (a check, saving nothing: he is up again where he came in, and the fall is over)
		hero._back()
		_fell_for = -1.0
