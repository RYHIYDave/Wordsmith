## The hero on the floor, as the game moves him (game/game.ts): 4.6 tiles a second (defs.ts TUNE.heroSpeed), a body 0.3
## of a tile round (TUNE.heroRadius) that slides along walls (game.ts slide: the step along x kept if the body is clear
## there, then the step along y), on the walk grid. The keys or stick give a way on the SCREEN, turned to the floor
## (iso.ts screenDirToWorld), always at full speed.
## He faces one of his eight painted sides (art/warrior_up_art.ts wuFacing) and plays his baked lists: his stand and his
## run, his swings, his slam, his leap and its landing at 30 frames a second (art/warrior_up_art.ts).
##
## THE WARRIOR'S THREE ATTACKS with the greatsword (talents.ts: strike, whirl, leap), as main.ts takes them:
##   STRIKE (left button; a controller's RT): lands 0.333 s in on the one monster before him within 1.7 tiles that is
##     nearest and most in front (game.ts strike); again every 1 / his attack rate; pressed again soon enough, the second
##     swing of the combo; a step forward each.
##   WHIRL (right button, held; LT): his word of 22 Nov 2026, “The warrior should start with WHIRL which 1 spin and does more
##     damage in an AoE around him than a single strike.  Whirlwind should then be the talent point that decreases the damage
##     but adds the channel effect for more spins.” (as the game has it: defs.ts SKILLS.whirl, a burst; game/talents.ts
##     warriorKit): one great spin, his whirlwind's picture gone round once (figure.ts spinOnce), and at a fifth of a second in
##     everything within 2 tiles of him is cut for 1.4 of a Strike; ready again after 3 s. Standing still while he spins.
##   WHIRLWIND, once his tree's Whirlwind is taken (talents.ts gswhirlwind: "Whirl becomes WHIRLWIND: you spin round and
##     round, more hits, each for less"; defs.ts SKILLS.whirlwind, game.ts updateChannel): 0.12 s's wind-up, then for as
##     long as it is held, 2.4 s at most, he spins (1.6 turns a second), cutting everything within 2 tiles every 0.3 s for
##     x0.55, walking at 90% and through enemies; let go or run out, it is ready again after 3.5 s (less after a short
##     spin, never less than 35% of it). His spinning picture (art/warrior_up.ts WU_WHIRL3) seen from the front.
##   LUNGE, his swipe (Space; A): flung up to 6 tiles toward the pointer (or the way he goes), untouchable in the air,
##     through monsters and the Lockdown's bars; landing, a blow 1.6 round a tile before him, x0.5; ready again after 4 s
##     (defs.ts SKILLS.leap, LUNGE; game.ts useEvasive, land).
## (In the game Whirl opens at level 2 and the Lunge at 5, MOVE_OPENS; here all three are open, to try them.)
##
## HIS WORDS IN THE FIGHT ("wordsmithing"; loadout.gd, words.gd): A WORD IN FRONT OF A MOVE CHANGES THE HIT, A WORD BEHIND IT
## CHANGES WHAT THE MOVE LEAVES. `loadout.r(i)` is move i (0 Strike, 1 Whirlwind, 2 Lunge) with its words, and each move is
## made through it, as the game makes it:
##   how far and how wide: Strike's reach, the Whirlwind's and the Lunge's radius, times `size`; Strike's blows a second,
##     `rate` (and its wind-up never more than two fifths of the time between them: game.ts useBasic); the Whirlwind's and the
##     Lunge's waits, `cooldown`.
##   STRIKE (game.ts release, deliver, strike; _strike here): the best one before him is hit; Power's, Flame's and Frost's
##     splash round it (`splash` x size: every other one within it for `splash_dmg` of the hit); then what it leaves, round
##     what it struck, or where the blade passed if it met nothing.
##   THE WHIRLWIND (beginChannel, updateChannel, channelBite, blast; _spin and _blast here): each turn hits all within its
##     radius; what it leaves, it leaves round him by its first turn and by the first turn after each second it has gone on.
##   THE LUNGE (useEvasive, land, blast): its landing hits all within its radius of the point a tile before him, and leaves
##     what it leaves there.
##   A HIT ON A MONSTER (hitMonster; hit_monster here): a roll of the weapon's damage x the move's share with its words
##     (`dmg_mult`, his Strength in it) x (1 + (his damage bonus, the bonus of the blow's element and his might) / 100); a
##     critical (5% + 0.1% a point of Dex) x1.5; then Flame's burning, Frost's chill (a second one freezes), Lightning's arcs,
##     Poison's dose, Heavy's stun; life on hit. In an area the fourth one struck and those after, and a splash's, are QUIET:
##     no lightning jumps from them, and they carry no weight of Power.
##   WHAT A MOVE GIVES HIM: Power behind, MIGHT, so many % more damage for each blow that lands on something, five blows' worth
##     at most, 5 s from the last (landed; _landed_on here); Swift behind, HASTE, so many % faster on his feet for 3 s after
##     each use (boons; _boons here).
##   WHAT A MOVE LEAVES (wake; _wake here; the ground itself and what it does, wakes.gd): Flame, Frost or Lightning behind,
##     burning ground, ice or a storm; Poison behind, a cloud; Heavy behind, cracked ground.
##   What the rules have done they TELL (fx.gd event, the game's own tellings): swing, cast, hit, burst, heavy, buff here;
##     ignite, freeze, shatter, poisoned, stun, stagger from the monster (monster.gd); arc from monsters.gd and the storm; zone
##     from wakes.gd.
##   FLOORS 6 TO 10'S WORDS (the same functions of game.ts): TWIN in front, two of each blow, cut and shock, each its share, the
##     second a moment after (deliver, channelBite, land); behind, "of Echoes", a phantom makes the move again a moment later
##     from where it was made (deliver, endChannel, echoOf). LEECH in front, life back for every enemy hit; behind, the struck
##     marked, and an enemy it kills drops a life orb now and then (hitMonster, kill). VOLATILE in front, what it kills explodes
##     (explodeKill); behind, a rune that goes off (addRune; wakes.gd). PRECISE in front, harder and narrower (resolve); behind,
##     the first enemy each use hits is marked, his next hit on it a certain critical. VAST in front, wider and softer; behind,
##     each hit splashes onto all near what it hit. FRENZIED in front, each use a stack, his Strike and every wait faster
##     (boons, frenzyPace); behind, each kill a stack and the frenzy held longer. GUARDING in front, a shield; behind, a ward
##     circle (leavePatches; hurt_by). LASTING and FLEETING on all that lasts and ticks (the Whirlwind's hold and turns, what it
##     leaves, burning, poison, might, haste, the frenzy, the shield). Which move last struck a monster is kept on it (monster.gd
##     last_skill): its death answers to that move's words (killed).
##   WORDMELDING (melds.gd): a melded word does the work of its two words (the fight reads a move's words with their parts:
##     loadout.gd wfronts, wbehinds) and its own twist, in front and behind (r.meld, meldHit, meldArc, MELDS8: melds.gd's head);
##     a ranked word is its word, stronger (words.gd resolve).
##   LEFT OUT, as not a new Warrior's on floors 1 to 10: the skill trees (game.ts has, was, now: Sweeping Cut, Master Stroke,
##     Fuel, Searing, Venom, Deep Freeze, Forking, Cadence and the rest), the unique items (worn, wears), the other classes, and
##     the city's and the last words: where the game's code branches on one of those, the branch is not here.
##
## WHAT THE MONSTERS' WORDS DO TO HIM (game.ts hurtHero; hurt_by here): a blow comes with its striker's element and words (a
## pack's minion's at half, monster.gd half_of). Its harm: the part of it that is plain less his armour, the parts of Flame,
## Frost and Lightning less what he withstands of each; a fifth more while he is SHOCKED; a whole number, 1 at least. HEAVY
## knocks him back a step. Then what it leaves on him: POISON, most of the blow again over 4 s (less what he withstands of
## poison); FLAME, he BURNS for 3 s; FROST, he is CHILLED for 2 s (slower on his feet by its share, Strike slower by half of
## it); LIGHTNING, he is SHOCKED for 3 s. What burns and poisons him bites twice a second, on the monsters' clock (dots); all
## of it runs down as he goes (game.ts updateHero, updateDots), and is gone once he has fallen (_back).
##   FLOORS 6 TO 10'S: Guarding burned into his gear blocks a blow outright now and then; PRECISE on a monster, its blows
##     through half his armour; inside his ward circle (Guarding behind) he takes less, and his shield (Guarding in front)
##     takes what is left first; LASTING on a monster, its poison, burning and chill on him longer, FLEETING its poison and
##     burning sooner, the same in all; LEECH on a monster, it heals what its blow took.
##   LEFT OUT, as not on a floor 1 to 10 monster's words, or not a new Warrior's: Hexing, the skill trees (Bulwark, Thick
##     Skin, Iron Chin, Slip Reflex, Thorns, Bitter Cold, Unbreakable, Resolute), the unique items, Culling, Pulling, Stilling,
##     Binding, Bleeding, Plundering, the melded and ranked words on a dungeon (FOE_WORDS), and Frostbite and Blight that ride
##     on them.
extends Node2D

const Ink := preload("res://scripts/ink.gd")
const TalentsTrue := preload("res://scripts/talents_true.gd")

const CensorAnew := preload("res://scripts/censor_anew.gd")
const ChiefAnew := preload("res://scripts/chief_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const FoeHigh := preload("res://scripts/foe_meldshigh.gd")
const WolfGround := preload("res://scripts/act1/wolf_ground.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Tails := preload("res://scripts/tails.gd")
## (ATTACK SPEED: the kits' clock for an attack's pictures, attack_frame, his Strike's too)
const Kit := preload("res://scripts/heroes/kit.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const Sfx := preload("res://scripts/sfx.gd")
const Words := preload("res://scripts/words.gd")
const FoeWords := preload("res://scripts/foe_words.gd")

const SPEED := 4.6
const RADIUS := 0.3
const IDLE_FPS := 30.0
## (THE STANDING LOOP'S RATE, ONE PLACE: idle_fps() below, asked by the world, his kit's pictures (kit.gd picture) and his own
## (_show), and by the gear screen's figure (inventory.gd _draw_doll), so that he stands there exactly as he does in the world. His
## words, 13 Dec 2026: “the tinkerer frame rate is really weird in the inventory screen” (the gear screen played every hero at 30;
## the Tinkerer's own is 10).)
const RUN_FPS := 30.0
const CLIP_FPS := 30.0
## THE RANGER'S RUN REDRAWN. His words, 5 Dec 2026: “I'm being told the ranger runs like he has to shit”. ON at his yes to its film,
## 5 Dec 2026: “Yes, put it in (Recommended)”. The new run is baked into every group of his (`ranger`, each `ranger-<bow>`, his
## class card in `cards`: art/ranger_up_moves.ts RANGER_RUN_REDRAW, on), so nothing here chooses it: this says only that it is in.
## (The films: check_ranger_run.gd, `--only=rangerrun --cls=ranger`.)
const RANGER_RUN_REDRAW := true
## THE RANGER PAINTED ANEW (src/art/ranger_anew.ts), OFF: with it on he is shown everywhere (in a fight, in town, on the inventory's doll,
## on his class card, with each of his unique bows) from the groups `ranger_anew` and `ranger_anew-<bow>` (tools/ranger_anew_bake.sh), and the
## feather in his cap is painted anew (tails.gd BARBS). `--rangeranew=1` on for a run (main.gd; check_ranger_anew.gd, --only=rangeranew).
static var RANGER_ANEW := false:
	set(on):
		RANGER_ANEW = on
		# (his pictures are in the paint of the other ten since the 26th of December, src/art/ranger_calm.ts, and so is the feather: tails.gd CALM)
		preload("res://scripts/tails.gd").BARBS = on
		preload("res://scripts/tails.gd").CALM = on


## The group of a hero's pictures (assets/heroes): `g`, his class or a skin's of his.
static func group_of(g: String) -> String:
	return "ranger_anew" + g.substr(6) if RANGER_ANEW and (g == "ranger" or g.begins_with("ranger-")) else g

## (wuFacing: k = round(angle / 45 degrees), 0 down and to the right on the screen, then round)
const FACING := ["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"]
const STEP_EVERY := 0.25
const AIM_REACH := 2.4
const BACK_AFTER := 2.5
const Loadout := preload("res://scripts/loadout.gd")
## (WORDMELDING: the melded words' twists in the fight, and what their looks read: melds.gd)
const Melds := preload("res://scripts/melds.gd")
## (THE PRACTICE ROOM: nothing there can kill him: main.gd, practice.gd)
## HIS MANA (ABILITIES: MANA, loot.gd `limit`): what is left, how much he holds, how fast it comes back (loot.gd derive)
## THE FIRST LEVELS (defs.ts FIRST_LEVELS, MOVE_OPENS): his moves open by level, the slow one at 2, the evasive one at 5; till then
## they cannot be used and are not shown. (In play and for a test hero; a check of something else has them all, as before.)
var first_levels := false
var mana := 40.0
var max_mana := 40.0
var mana_regen := 2.5
var _deny_t := 0.0
var practice := false
var _melds = null
var melds:
	get:
		if _melds == null:
			_melds = Melds.new(self)
		return _melds
## (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES at work on his moves: melds52_rules.gd)
var _m52 = null
var m52:
	get:
		if _m52 == null:
			_m52 = preload("res://scripts/melds52_rules.gd").new(self)
		return _m52
## (THE CITY'S FIVE WORDS in his moves: their drag, copies, shards, holds and snares: city_words.gd)
const CityWords := preload("res://scripts/city_words.gd")
const LastWords := preload("res://scripts/last_words.gd")
var _city = null
var city:
	get:
		if _city == null:
			_city = CityWords.new(self)
		return _city
## (THE WORDS THE PAID HEROES UNLOCK in his moves, Smoking's and Charging's: class_words.gd; null with its switch off)
const ClassWords := preload("res://scripts/class_words.gd")
var _cw = null
var cw:
	get:
		if _cw == null and ClassWords.on():
			_cw = ClassWords.new(self)
		return _cw
## (SIX WORDS OF THE HEROES' OWN in his moves, Lurking to Unholy: hero_words.gd; with the class words' switch)
const HeroWords := preload("res://scripts/hero_words.gd")
var _hw = null
var hw:
	get:
		if _hw == null and HeroWords.on():
			_hw = HeroWords.new(self)
		return _hw
## (THE HIGH CITY'S SEVEN LAST WORDS in his moves: last_words.gd)
var _last = null
var last:
	get:
		if _last == null:
			_last = LastWords.new(self)
		return _last

## (each move's share of the weapon's damage and its wait are the words' to change: loadout.r(i) `dmg_mult`, `cooldown`.
## `wake`, defs.ts TUNE.channelWake: how often the Whirlwind leaves what the words behind it leave, as it goes on)
const STRIKE := {"reach": 1.7, "windup": 0.333, "follow": 0.3, "combo": 0.5, "step": 0.33}
const WHIRL := {"radius": 2.0, "windup": 0.12, "channel": 2.4, "tick": 0.3, "min_cool": 0.35, "follow": 0.25, "walk": 0.9, "spin": 1.6, "wake": 1.0}
const WHIRL_LIST := 44
## (THE ONE-SPIN WHIRL: its cut a fifth of a second in, as the picture's blow (render/figure.ts WHIRL_SPIN.hitAt, 6 / 30); then the
## rest of its turn and its follow-through, defs.ts SKILLS.whirl `follow`)
const WHIRL1 := {"hit": 0.2, "follow": 0.35, "kick": 2.5, "twin": 0.28}
const LUNGE := {"range": 6.0, "radius": 1.6, "ahead": 1.0, "invuln": 0.06}
const LEAP_LIST := 39
const LAND_LIST := 45

## HIS CLASS (game/defs.ts CLASSES): the Warrior's three moves are made here; any other class's by its own kit (scripts/heroes/
## <class>.gd: his moves, what they send and leave, and his pictures through them), each step handed to it.
var cls := "warrior"
## THE SKILL TREES (game/talents.ts; talents.gd): the talents taken, in the order taken, and the picks made on those with a pick
## of two (game.ts hero.talents, hero.picks).
var talents: Array = []
var picks := {}
var kit = null
var map: FloorMap
var art: BakedHero
## (his pictures for each kind of place: "dungeon", and "town", his weapon on his back; main.gd set_class, _build)
var arts := {}
## (whether he stands in his town: its pictures his, whatever his kit would show; main.gd _build)
var in_town := false
var sfx: Sfx
var monsters  # monsters.gd
## UNIQUE ITEMS: what the uniques he wears do (uniques.gd; main.gd makes it)
var uniques = null
## (what the fight shows of his blows and words: the rules tell it with fx.event, fx.gd draws it; null where a place has none)
var fx
## (the ground his moves leave, and what it does: wakes.gd; the place's own)
var wakes
var doors  # doors.gd, on a floor that has them (null in town)
var props  # props.gd, on a floor that has chests, barrels or urns (null in town)
## (FLOORS 6 TO 10 BESIDES THEIR FIGHTS, act1/quest610.gd: floor 10's pillars, which his blows reach (pillars.gd); A SCENE
## PLAYING, the eyrie's (game.ts sceneStep): above 0, the player's hands off him, he walks where auto_dir takes him at that share
## of his pace; the picture's lean out over the drop (render.ts sceneLean), picture pixels)
var pillars = null
## (ACT 2, THE BELLS, floors 11 to 15: his blows ring them: act2/bells.gd)
var bells = null
var scene_pace := 0.0
## (the frame the start screen let go of the click that began the game: that press is no blow; main.gd _drop_held_clicks)
var click_dropped_frame := -1
var lean := Vector2.ZERO
## (how far the picture leans up in a fight, after a crown that would stand over its edge: stag_anew.gd _keep_in; `lean` is the scenes')
var look_rise := 0.0
## (and toward a boss far bigger than the picture: whoever wants it says `look_want` and `look_zoom_want` each frame)
var look_up := Vector2.ZERO
var look_want := Vector2.ZERO
## (how quickly it goes there; 0: at once enough for a leap: whoever wants it slower says so with it)
var look_pace := 0.0
## (and how far off the picture stands for it, 1 as ever)
var look_zoom := 1.0
var look_zoom_want := 1.0
## (how quickly it comes near and goes back, 0: as ever; said once, it holds till it is back)
var look_zoom_pace := 0.0
var world := Vector2.ZERO
var home := Vector2.ZERO
## (render.ts: his picture's side is read from fx, fy as he is drawn, so it follows his facing however it is set: on coming into
## a place too, where it is set straight; wuFacing below)
var face := Vector2(1, 0):
	set(v):
		face = v
		if v != Vector2.ZERO:
			_side = BakedHero.SIDES.find(FACING[posmod(roundi(rad_to_deg(atan2(v.y, v.x)) / 45.0), 8)])
var alive := true
## how far he has walked (the guide's first prompt goes once he has walked 3 tiles)
var walked := 0.0

## HIS STATS (game/stats.ts derive), as a new Warrior has them (defs.ts CLASSES.warrior) with the Iron Greatsword (7 to 11,
## 1.05 a second, his Dex making it 1.09); his gear, his levels and his words change them (loot.gd derive).
var stats := {"str": 14.0, "dex": 8.0, "int": 6.0, "level": 1, "dmg_min": 7.0, "dmg_max": 11.0, "aps": 1.092, "as_k": 1.04, "dmg_pct": 0.0,
	"phys_pct": 0.0, "fire_pct": 0.0, "frost_pct": 0.0, "light_pct": 0.0, "poison_pct": 0.0, "cdr": 0.015,
	"crit_chance": 5.8, "crit_mult": 50.0, "life_regen": 0.6, "life_on_hit": 0.0, "life_on_kill": 0.0, "armor": 0.0,
	"move_speed": 0.0, "area": 1.0, "gold_find": 0.0}
var max_life := 102.0
var life := 102.0
## THE WORDS SET IN HIS THREE MOVES (loadout.gd; game/words.ts resolveSkill): which word is in which slot, and what each
## move comes to with them (`loadout.r(i)`). The gear screen sets them; loot.gd gives it his level, the lit ring and his
## numbers.
var loadout := Loadout.new()
## (Strike's first word in front and behind, "" for none: as the screens that came before the loadout read it)
var strike_words: Dictionary:
	get:
		var f: Array = loadout.fronts(0)
		var b: Array = loadout.behinds(0)
		return {"front": f[0] if not f.is_empty() else "", "behind": b[0] if not b.is_empty() else ""}
## WHAT HIS MOVES HAVE GIVEN HIM (game.ts Hero might, mightT, haste, hasteT): MIGHT, Power behind: so many % more damage on
## every hit of his, built by blows that land, for `might_t` seconds more; HASTE, Swift behind: so many % faster on his
## feet, for `haste_t` seconds more.
var might := 0.0
var might_t := 0.0
## (the size of one stack of his might, as whatever last gave it gave it: his stacks are his might over this, might_stacks)
var might_each := 0.0
var haste := 0.0
var haste_t := 0.0
## FLOORS 6 TO 10'S WORDS ON HIM (game.ts Hero frenzy, frenzyT, shield, shieldT; game.ts boons, kill): THE FRENZY, Frenzied: so
## many stacks (5 at most), each 8% faster, his Strike and every wait of his moves, for `frenzy_t` seconds more; HIS SHIELD,
## Guarding in front: so much life of harm it takes before he does, for `shield_t` seconds more. And how many times each of
## his moves has been used (game.ts SkillState uses), and the use of each that last marked an enemy (Precise behind:
## game.ts `marked`).
var frenzy := 0
var frenzy_t := 0.0
## (FRENZY ON HIT, words.gd FRENZY_ON_HIT: the size of a stack of his Frenzy, as the word behind that last gave one made it)
var frenzy_each := 0.08
## (THE TEN MELDS, words.gd BERSERK_NEW: the seconds the stacks a kill took past the most are kept, from the last such kill; then
## Might and Frenzy fall back to the most)
var might_over_t := 0.0
var frenzy_over_t := 0.0
var shield := 0.0
var shield_t := 0.0
## THE THREE DEFENCES (loot.gd DEFENCE_LAYERS): his barrier, a second life in front of his life that takes every harm first; full
## again when nothing has touched him for a while (BARRIER_WAIT, then BARRIER_FILL of it a second).
var barrier := 0.0
var max_barrier := 0.0
var _gear_barrier := 0.0
## (DEFENCE IN EVERY TREE: Evasive, the seconds left after a roll; Counter Shot, a blow dodged, the next arrow ready: talents.gd)
var evasive_t := 0.0
var counter_ready := false
var _barrier_wait := 0.0
const DODGE_K := 0.75
const BARRIER_WAIT := 3.0
const BARRIER_FILL := 0.5
## BOSSES HIT HARDER (docs/gameplay/bosses_and_barrier.md, part d; the card let-bosses-attack-again-before-the-barrier-refil;
## his words, 30 Nov 2026: “They need to hit harder.  They basically can’t hit you now anyway if they it needs to be
## substantial”): a boss's own blow on him (its blow in reach, what it throws, the marks it lays that strike once) made harder by
## its kind's number, after `foe.harder` and before rounding; what the blow leaves (poison, burning, a melded word's after-blow,
## Leech's heal) worked from the blow as it would be today. Not: its adds, the floors' hazards, ground that hurts again and again
## (`harder_off`, set by perils.gd `_hurt(..., tick)`, foe_words.gd `_hurt_from`, colossus.gd's pool and rain), Twin's echo, any
## hurt that comes inside another, nor a blow landing after its boss has died. His Barrier, its wait and its fill: as they were.
## OFF until his yes; `WS_BOSS_HIT_HARDER=1` on for a run; a check turns it with `Hero.BOSS_HIT_HARDER` (the script's static).
static var BOSS_HIT_HARDER := false
const BOSS_HIT := {"warden": 2.0, "headsman": 2.0, "chained": 6.5, "amalgam": 5.0, "fleshmancer": 7.5, "unfinished": 4.5,
	"queen": 5.5, "cantor": 5.0, "stag": 4.0, "warchief": 4.5, "mistwolf": 7.0, "eye": 2.5, "crier": 6.0, "ratking": 5.5,
	"scraper": 3.5, "quill": 5.0, "physician": 4.0, "censor": 5.0, "princess": 5.0, "prince": 4.5, "gqueen": 4.0, "gking": 4.0,
	"moth": 3.5, "wsboss": 2.0}
## (set true around a hurt that is not a boss's own blow, by whoever calls it; hurt_by sets it while a blow is worked, so that a
## hurt inside it, a melded word's or a unique's, is never made harder)
var harder_off := false
## BOSSES BY THEIR PROFILES (docs/gameplay/bosses_and_barrier.md parts d, g and h; boss_fear.gd BOSS_FEAR, ON 1 Dec 2026): with BOSS_FEAR
## on, a kind in its table takes its own blow multiplier ("hit") in place of BOSS_HIT's, BOSS_HIT_HARDER on or off. And
## whenever a blow is made harder (either switch): THE CAP (rule 3a), no harder blow past three fifths of a whole hero (his
## Barrier and life together; a blow that was more today stays as today); THE BREATH (rule 3b), for 2.5 s after a harder blow of
## his (the hero's clock: it stands still while the game is paused) that boss's blows are as today (`hard_until` on him).
const BossFear := preload("res://scripts/boss_fear.gd")
const PortalRun := preload("res://scripts/portal_run.gd")
const BOSS_HIT_CAP := 0.6
const BOSS_HIT_BREATH := 2.5
## (a check's: every blow on him kept here as it lands, while it is an Array; null, none kept)
var blow_log = null


static func _static_init() -> void:
	if preload("res://scripts/test_switches.gd").env("WS_BOSS_HIT_HARDER") == "1":
		BOSS_HIT_HARDER = true
	elif preload("res://scripts/test_switches.gd").env("WS_BOSS_HIT_HARDER") == "0":
		BOSS_HIT_HARDER = false


## BOSSES HIT HARDER: how many times harder this blow is (1 unless the switch is on, `harder_off` is false, and the monster whose
## own blow, mark or shot it is lives and is of a kind in BOSS_HIT).
func _boss_hard(src) -> float:
	return _boss_own(src) if _harder_on(src) else 1.0


## (either switch makes this blow harder: BOSS_HIT_HARDER, or BOSS_FEAR for a kind in its table)
func _harder_on(src) -> bool:
	if BOSS_HIT_HARDER:
		return true
	if not BossFear.BOSS_FEAR:
		return false
	var m = _blow_src(src)
	return m != null and BossFear.has(str(m.get("kind")))


## (a living boss's own blow: its kind a boss's, in BOSS_HIT or the FEAR table, `harder_off` false; the breath apart)
func _boss_blow(src) -> bool:
	if harder_off:
		return false
	var m = _blow_src(src)
	if m == null or bool(m.get("dead")):
		return false
	var kind := str(m.get("kind"))
	return BOSS_HIT.has(kind) or BossFear.TABLE.has(kind)


## (the same, the switch on or off: its kind's number for a living boss's own blow, else 1; kept with the blow for the checks)
func _boss_own(src) -> float:
	if harder_off:
		return 1.0
	var m = _blow_src(src)
	if m == null or bool(m.get("dead")):
		return 1.0
	var kind := str(m.get("kind"))
	if BossFear.has(kind):
		# (his blow multiplier, and on top of it the move's own, `<kind>.<move>.hit`, for the move whose blow this is: monster.gd
		# fear_move; none, 1)
		return float(BossFear.val(kind, "hit", 1.0)) * float(BossFear.move(kind, str(m.get("fear_move")), "hit", 1.0))
	return float(BOSS_HIT.get(kind, 1.0))
var uses: Array = [0, 0, 0]
var _marked: Array = [-1, -1, -1]
## (FOR LASTING'S, FLEETING'S AND VAST'S LOOKS, fx_words10.gd, as render/words10.ts reads the game's Hero) WHICH OF HIS MOVES GAVE
## EACH BOOST he has (game.ts Hero.boostBy: "might", "haste", "frenzy", "shield", the move's place among his three); and WHOSE
## POISON, BURNING OR CHILL is on him (Hero.dotBy: {id: the monster's, word: "lasting", "fleeting" or "" as it was laid}).
var boost_by := {}
var dot_by := {}
## (what is to be done a moment from now, by the game's `after`: Twin's second blow, an echo, Volatile's explosion: {t, fn})
var _later: Array = []
## WHAT THE MONSTERS' WORDS HAVE LEFT ON HIM, named as the monsters' are (game/state.ts Hero burnT, burnDps, chillT, chill,
## shockT, poisonT, poisonDps):
##   burn_t, burn_dps       FLAME: he burns so many seconds more, so much a second
##   chill_t, chill_k       FROST: slowed by `chill_k` of his pace (Strike by half of it) for so many seconds more
##   shock_t                LIGHTNING: shocked, every blow a fifth harder, for so many seconds more
##   poison_t, poison_dps   POISON: so many seconds more, so much a second
var burn_t := 0.0
var burn_dps := 0.0
var chill_t := 0.0
var chill_k := 0.0
## (ACT 2, THE HUSH on him, game.ts hush, hushT: his words dark, every one, for so long yet: the Crier's shout, and the city's
## others; his moves made as if no word were in them, and his words written dark on the bar)
var hush_t := 0.0
const HUSH_FOR := 4.0
var shock_t := 0.0
## THE CITY'S WORDS, on monsters (game.ts hurtHero, Version 23.8): HEXING's curse on him (he takes `hex_more` more, for `hex_t`);
## STILLING, his moves' waits running `still_k` slower for `still_t`; BINDING, rooted where he stands for `root_t`, and not again
## for `root_again`
var hex_t := 0.0
var hex_more := 0.0
var still_t := 0.0
var still_k := 0.0
var root_t := 0.0
## (THE HIGH CITY'S RUNES MELDED on a monster: whose bleeding is on him, and Briar's root: foe_meldshigh.gd)
var foe_hi := {}
var root_again := 0.0
## (a monster's meld holding him (Coldcut, Crusher, Ice Lance): not again till this runs out: hold_by_meld)
var hold_again := 0.0
var poison_t := 0.0
var poison_dps := 0.0
## (which monsters' melds have made an ill on him worse, "<ill>:<id>:<field>", each once while the ill lasts: worse_f())
var _worse := {}
## (the last blow that reached him, as hurt_by weighed it: for a check to read)
var last_blow := {}
## (defs.ts TUNE.poisonTime: how long a monster's poison works on him; PACKS.minion: a minion's share of its leader's words)
const POISON_TIME := 4.0
const PACK_MINION := 0.5
## (how many times Guarding in front has topped his barrier up, and by how much the last time: the Guarding melds that wait on a
## fresh shield (Sanctuary, Parry, Aegis, Shieldwall) count a top-up as one; melds46_rules.gd step. His “Fix it (Recommended)”,
## 27 Nov 2026, to: with any barrier they did nothing)
var guard_ups := 0
var guard_up_by := 0.0

## Shot mode (main.gd): a screen direction held as if pressed, attacks asked for, and blows that flash but do not harm.
var auto_dir := Vector2.ZERO
var auto_attack := false
var auto_whirl := false
## THREE RINGS THAT CHANGE THE HOLD (hold_rings.gd, OFF until his yes): the rings' node, made the first step he takes with the switch
## on; and whether the hold now pressed is the ring's (his own hold does not begin under it).
const HoldRings := preload("res://scripts/hold_rings.gd")
var rings = null
var ring_lock := false
var auto_lunge := Vector2.INF
## SWIPE+HOLD AND THE PLAIN ROLL (swipe_hold.gd, its switch; roll.gd): a roll asked for, toward here (a swipe, A or Space let go
## quickly); his roll, made the first time it is wanted; Space told apart by how long it is held.
const SwipeHold := preload("res://scripts/swipe_hold.gd")
const Six := preload("res://scripts/heroes/six.gd")
const CrowdWords := preload("res://scripts/crowd_words.gd")
## (SWIPE AND HOLD, his big move: aimed.gd, aimed_move.gd, heroes/big/<his>.gd: the hold as the hands give it (touch.gd, pad.gd, the Space key below); his move, made
## when first wanted)
const Aimed := preload("res://scripts/aimed.gd")
var aim_hold = Aimed.Hold.new()
var big = null
const Roll := preload("res://scripts/roll.gd")
var auto_roll := Vector2.INF
var roll = null
## ENEMIES CANNOT SEE HIM (the Assassin's Gone and Vanish: unseen.gd; heroes/assassin.gd makes it); null for anybody else.
var unseen = null
## WHOM HIS UNIQUES FOOL (heroes/assassin_own.gd: the Empty Cloak, the Jade Mask): null for anybody else.
var lure = null
var _space := SwipeHold.Press.new()
## (TOUCH, touch.gd) Where the touch's aim puts each move: 0 the quick, 1 the slow (floor tiles); empty with a mouse or keys.
var touch_aim := {}
## (a check's hand on the Warlock's change: heroes/warlock.gd)
var auto_change := false
var unhurt := false
## (A BOSS'S ENTRANCE, scene_safe.gd: it holds him now; and so many seconds more after it lets him go: nothing hurts him, and what is
## on him stands still in time)
var scene_on := false
var scene_after := 0.0

var _knock := Vector2.ZERO
var _knock_t := 0.0
var _invuln := 0.0
## THE PICTURE GLIDES AFTER HIM where he is one moment here and the next there (the Assassin): how far it is behind him, screen pixels, and its speed.
var glide := Vector2.ZERO
var _glide_v := Vector2.ZERO
const GLIDE := 0.16


## He goes from `a` to `b` in this very moment: the picture stays where it is, and comes after him.
func glide_from(a: Vector2, b: Vector2) -> void:
	var by := Iso.to_screen(a.x, a.y) - Iso.to_screen(b.x, b.y)
	if map != null and not map.height.is_empty():
		by.y += map.lift_at(b.x, b.y) - map.lift_at(a.x, a.y)
	glide += by
	# (this frame's offset has been worked out already)
	_cam.offset += by


func _glide_on(dt: float) -> void:
	if glide == Vector2.ZERO:
		return
	# (a spring that never swings over: it starts softly and it stops softly)
	var w := 2.0 / GLIDE
	var x := w * dt
	var e := 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x)
	var tmp := (_glide_v + glide * w) * dt
	_glide_v = (_glide_v - tmp * w) * e
	glide = (glide + tmp) * e
	if glide.length() < 0.5 and _glide_v.length() < 4.0:
		glide = Vector2.ZERO
		_glide_v = Vector2.ZERO


var _sprite: Sprite2D
## WHAT IS DRAWN WITH HIS PICTURE (render.ts, the hero drawn): the pool of light behind him (px.ts drawAura: his frame's `aura`,
## added); his scarf, feather or braids (engine/tails.ts: tails.gd), those that hang behind him and those in front.
var tails: Tails
var _aura: Sprite2D
var _tails_back: Node2D
var _tails_front: Node2D
## (the lights his frame gives off, a lit crystal, and his feather's: added, over his picture: render/figure.ts lights)
var _lights: Node2D
## HIS LIGHT ON THE GROUND AND BEHIND HIM, NEVER OVER HIM: the pool behind him and what his frame gives off were added over a pale floor and
## over his own picture, and washed him out. On: they lie flat on the floor round his feet and, fainter, as a halo behind the thing that
## shines, drawn before his picture, and the weaker the brighter the ground is (figure_glow.gd under). All six heroes; the friend's cyan
## as ever. OFF; `--heroglowbehind=1` on for a run (main.gd).
static var HERO_GLOW_BEHIND := false
var _pools: Array = []
## (the seconds since his tails were last moved on: they are moved once a frame, however often his picture is chosen)
var _tails_dt := 0.0
## WARPED IN (main.ts enter; render.ts `coming`, ARRIVE_IN): a hero just come into the world, picked on a class card, comes together
## out of slices pulled apart, faint (1 - coming^2 x 0.85), over ARRIVE_IN seconds: how long since, -1 when not; and the picture so
## drawn in place of his own (render.ts stand, `phase`: slices two game pixels tall, each pulled the other way from the one above).
const ARRIVE_IN := 0.4
const PHASE_APART := 7.0
var _arrive_t := -1.0
var _arrive_for := ARRIVE_IN
var _coming := 0.0
var _shown := {}
var _phased: Node2D
## WARPED (the Mage's warp: render.ts PHASE_OUT, PHASE_IN): the figure she was, where she was, coming apart in slices and fading over
## PHASE_OUT seconds ({frame, at (where her feet were, picture pixels), t}), as she comes together where she comes out (phase_in).
const PHASE_OUT := 0.2
var _was := {}
var _ghost: Node2D
## (his picture mirrored: a hero painted from two sides, facing left)
var _flip := false
var _cam: Camera2D
## (his bar over his head put away while a boss's entrance plays: the scene sets it and lets it go)
var bar_off := false
## (how high the ground he stands on lifts him on the screen, picture pixels: floor_map.gd lift_at)
var _lift := 0.0
## RIDING UP IN THE TOWN'S CAGE (town_cage.gd; the game's render/dress.ts `rider`): how far the cage's floor he stands on is over
## the hall's floor, picture pixels (under it, less than 0): he is drawn that much higher, the screen not following him up; and
## what of him is under the floor is not drawn (`ride`'s blocks, hide_clip.gd). 0 and nothing hidden but while he rides.
var ride_lift := 0.0
var _riding := false
## FLUNG OFF THE FLOOR IN A BOSS'S ENTRANCE (boss_cine.gd `throw`, which alone sets these two, and lets go of them): how high the
## throw has him over the floor, picture pixels (0 at every other time); the screen does not follow him up, his shadow stays on the
## floor (shadows.gd). And the picture he is drawn with through it: [list, how far through it, 0 to 1]; empty, his own.
var fling_lift := 0.0
var fling_pic: Array = []
## (what is bursting this moment: [its middle, how wide, how far it throws them], tiles; [] nothing: hit_monster)
var burst_from: Array = []
## (THE MIST WOLF'S FIGHT THOUGHT ANEW, off: it has him by the leg: act1/wolf_fight.gd. `way`: from his feet to his head on the floor; `t` since when;
## `off`: how far before him, tiles, his feet are; `up`: off the floor. Empty: nobody has.)
var dragged := {}
## (a picture of his with his arms flung up past his head and his weapon after them, turned onto his back: [list, frame, list, frame])
const DRAGGED := {"warrior": [20, 4, 20, 8], "ranger": [130, 5, 130, 11], "mage": [20, 5, 20, 8], "warlock": [20, 40, 20, 53], "tinkerer": [39, 3, 39, 7], "brawler": [46, 4, 46, 6], "demon": [19, 25, 20, 5]}
var scene_wind := 0.0
## (while he rides, the way he walks, the world's: none as he stands in the cage; out of its gate as its film has him step out,
## at scene_pace of his pace. No stick, key or pad moves him then)
var ride_way := Vector2.ZERO
var _side := 0
var _list := BakedHero.IDLE
var _t := 0.0
## (ATTACK SPEED, words.gd ATTACK_SPEED: the greatsword Warrior's pictures' times, clips.json; and the pace his Whirl or Whirlwind
## is played at, as it was begun)
var _clips_gs := {}
## THE WARRIOR MOVES ANEW (warrior_moves.gd, its switch off): which of his new pictures is shown. Only `_anew()` lets it be asked.
const Moves := preload("res://scripts/warrior_moves.gd")
var moves := Moves.new()
## THE SWIPE IS THE SHEET THE BLADE SWEEPS (swipe_true.gd, its switch off): made when first wanted.
const Swipe := preload("res://scripts/swipe_true.gd")
var swipe = null


func _anew() -> bool:
	return Moves.ON and Moves.of(self)

var _spin_k := 1.0
## the attack he is in: "", "strike", "whirl", "lunge", and how far into it
var _act := ""
var _act_t := 0.0
var _landed := false
var _last_swing := -10.0
var _combo_next := false
var _whirl_cd := 0.0
## (the Whirlwind: its wait in full, how many cuts it has made, the next one's time, how long it has spun, when let go, and
## how far into the spin it next leaves what the words behind it leave: game.ts Hero.channel `wake`)
var _whirl_full := 3.5
var _bites := 0
var _next_bite := 0.0
var _spun := -1.0
var _stopped_at := 0.0
var _whirl_wake := 0.0
var _lunge_cd := 0.0
## (the Lunge's wait in full, as its words made it when it was last used)
var _lunge_full := 4.0
var _lunge := {}
var _landing := false
var _clock := 0.0
var _step_in := 0.0
var _flash := 0.0
var _shake := 0.0
## (render/fx.ts shake: the screen kicked so many game pixels, falling off 22 a second; a film's jolts kick it: kick())
var _kick := 0.0
## (the kick on now throws the picture down only: boss_cine.gd `kick`, `down`; off again as it has died away)
var kick_down := false
## (game.ts slowT, slowBy: the Shade's rime underfoot, a while and how much slower he walks)
var _slow_t := 0.0
var _slow_by := 0.0
## (THE LAST WORDS: a monster's Bleeding on him (game.ts heroBleedT, heroBleedDps): so much a second for so long, twice as much while
## he walks (where he was at the last bite, `bleed_at`))
var bleed_t := 0.0
var bleed_dps := 0.0
## EVERY WORD ON A DUNGEON (foe_words.gd; game/foe_melds.ts): Blight's poison on him, every blow this much harder; Frostbite's
## cold, while he is chilled, so much a second; Siphon's poison on him, he heals this much less. Each gone with what laid it.
var blight_more := 0.0
var frostbite_dps := 0.0
var siphon_less := 0.0
## (game.ts blowBy: whose mark or ground it is that strikes him now, for the twists of its words: perils.gd, foe_words.gd)
var blow_by = null
## (for the checks that weigh a boss's blows, blow_log: whose mark it is that strikes him now, and how much harder it would be at
## the top of its roll, {of, roll_k}, where the mark carries no source of its own (the Fleshmancer's, his switch off): perils.gd
## _hurt; nothing in the game reads it)
var peril_by := {}
## (ONE LIFE, one_life.gd: whose blow last reached him, by name, and what of theirs he fell of, "fire", "poison", "cold", "wounds", ""
## the blow itself)
var struck_by := ""
const OneLife := preload("res://scripts/one_life.gd")
var fell_of := ""
## (a trap says its name here while it strikes him: traps.gd, act3's nettles, mirrors and portcullis)
var trap_by := ""
const STRUCK_FOR := 6.0
const BossFallen := preload("res://scripts/boss_fallen.gd")
var _struck_at := -99.0
var _fell_due := false
var bleed_at := Vector2.INF
## (THE HIGH CITY, FLOOR 16: in the Swan Gardens' nettles, and a moment after, his pace times this: act3/garden.gd)
var nettle_k := 1.0
## (FLOOR 10: the crash of the Colossus's two waves, its surge slowing him: act1/colossus_fight.gd pace_at, set each frame by
## act1/colossus.gd; the game's own rule, read by nothing till his “Start all that”, 22 Nov 2026)
var surge_k := 1.0
## (game.ts held: hooked by the Chained One, for so many seconds more he cannot walk or dodge: he goes where he is dragged.
## chained.gd sets it)
var held := 0.0
## (frozen in place, so many seconds more: what freezes him sets it with `held`, a monster's Shiver, Flash Freeze or Icebreaker
## and the Drowned's rime; with the switch on he shows it as a frozen monster does, fx_figures.gd _hero_tint: his "Or anything
## frozen should be frozen in the same way")
var frozen_t := 0.0
var _down_for := 0.0
## (NORMAL OR HARDCORE, game/modes.ts: fallen, he stays down, and main.gd says what comes of it; a check of something else has him
## up again where he came in)
var stays_down := false


func _ready() -> void:
	var clips_all: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))
	tails = Tails.new(BakedHero.tails_of(clips_all["tails"]))
	# (ATTACK SPEED: the greatsword's pictures' own times, his Strike's blow picture among them, to clock them by his pace: _show)
	_clips_gs = clips_all["warrior"]["lists"]
	_aura = Sprite2D.new()
	_aura.texture = Glow.tex()
	_aura.material = Glow.added()
	_aura.visible = false
	add_child(_aura)
	for under in [true, false]:
		var pool := Node2D.new()
		pool.material = Glow.under() if under else Glow.added()
		pool.draw.connect(_draw_pool.bind(pool))
		pool.visible = false
		_pools.append(pool)
		add_child(pool)
	_tails_back = Node2D.new()
	_tails_back.draw.connect(func(): tails.draw_on(_tails_back, 0.0, -_lift, false, 2.0, _tails_mod()))
	add_child(_tails_back)
	_sprite = Sprite2D.new()
	_sprite.centered = false
	add_child(_sprite)
	_phased = Node2D.new()
	_phased.draw.connect(_draw_phased)
	add_child(_phased)
	_ghost = Node2D.new()
	_ghost.top_level = true
	_ghost.draw.connect(_draw_ghost)
	add_child(_ghost)
	_tails_front = Node2D.new()
	_tails_front.draw.connect(func(): tails.draw_on(_tails_front, 0.0, -_lift, true, 2.0, _tails_mod()))
	add_child(_tails_front)
	_lights = Node2D.new()
	_lights.material = Glow.added()
	# (over the place's dark, as the game draws what shines on him after it: render.ts heroLit)
	_lights.z_index = 51
	_lights.draw.connect(_draw_lights)
	add_child(_lights)
	_cam = Camera2D.new()
	# (render.ts: the hero stands 12 game pixels below the middle of the screen)
	_cam.offset = Vector2(0, -24)
	add_child(_cam)
	_cam.make_current()
	home = world
	_turn(face)
	_place()
	_show()


## His most life (loot.gd derive): what he had more of comes with it, as the game's derive does.
func set_max_barrier(v: float) -> void:
	var was := max_barrier
	_gear_barrier = maxf(0.0, v)
	max_barrier = _gear_barrier + _talent_barrier()
	barrier = max_barrier if barrier >= was else minf(barrier, max_barrier)


## THE THREE DEFENCES: the chance a blow misses him altogether (loot.gd DODGE_K x dodge / (dodge + 40 + 20 a floor)).
func dodge_chance() -> float:
	# (THE FIFTEEN OF THE THREE DEFENCES: the Unbowed, its price: he cannot dodge)
	if uniques != null and uniques.no_dodge():
		return 0.0
	var d: float = stats.get("dodge", 0.0)
	# (THE THREE DEFENCES' WORDS: Swift behind, his haste is dodge too while it lasts: words.gd SWIFT_DODGE)
	if Words.DEFENCE_WORDS and haste_t > 0.0 and haste > 0.0:
		d += haste * Words.SWIFT_DODGE
	var c: float = m52.dodge()
	# (THE CLASS MELDS: Slipstream's dodge in his Smoke Cloud: class_words.gd)
	if _cw != null:
		d += _cw.dodge_more()
	if d > 0.0:
		c += DODGE_K * d / (d + 40.0 + 20.0 * maxf(1.0, _power_depth()))
	# (DEFENCE IN EVERY TREE: Evasive after a roll, Smoke Screen in her smoke: one blow in two at least)
	if _hw != null:
		c += _hw.melds.buff("dodge")
	return maxf(c, dodge_floor())


## DEFENCE IN EVERY TREE (talents.gd DEFENCE): the least chance a blow misses him: Evasive, for a while after a roll; Smoke
## Screen, standing in the smoke her Blast Jump left.
func dodge_floor() -> float:
	if not Talents.DEFENCE_TALENTS:
		return 0.0
	var f := 0.0
	if evasive_t > 0.0 and has("evasive"):
		f = maxf(f, float(Talents.def("evasive")["floor"]))
	# (THE ROLL IS FREE, EVASIVE: while he runs)
	if Roll.FREE and has("evasive") and kit != null and kit.walked_way != Vector2.ZERO and not (roll != null and roll.busy()):
		f = maxf(f, 0.4)
	if has("smokescreen") and wakes != null and is_instance_valid(wakes) and wakes.patch_at("smoke", world) != null:
		f = maxf(f, float(Talents.def("smokescreen")["floor"]))
	return f


## DEFENCE IN EVERY TREE: what his talents make of his armour: Thick Skin, double below half his life; Bulwark, a fifth more for
## each awake one close round him, double at most; Hellhide, double while the demon has him (heroes/warlock.gd).
func _talent_armour() -> float:
	if not Talents.DEFENCE_TALENTS:
		return 1.0
	var k := 1.0
	if has("thickskin") and life < max_life * float(Talents.D["tune"]["thickSkin2"]["below"]):
		k *= float(Talents.def("thickskin"))
	if has("bulwark") and monsters != null:
		var near: float = float(Talents.D["tune"]["bulwark2"]["near"])
		var n := 0
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(world) <= m.r + RADIUS + near:
				n += 1
		var B: Dictionary = Talents.def("bulwark")
		k *= minf(float(B["most"]), 1.0 + float(B["each"]) * n)
	# (THE DEMON's Hellhide is no armour: heroes/demon.gd)
	if cls != "demon" and kit != null and kit.has_method("hellhide") and kit.hellhide():
		k *= float(Talents.def("hellhide"))
	return k


## DEFENCE IN EVERY TREE: Ice Shell, a barrier of a share of his life on top of his gear's.
func _talent_barrier() -> float:
	if Talents.DEFENCE_TALENTS and has("iceshell"):
		return roundf(max_life * float(Talents.def("iceshell")["life"]))
	# (THE DEMON: Soul Ward, where his gear gives him no barrier: heroes/demon.gd)
	if cls == "demon" and kit != null and _gear_barrier <= 0.0:
		return kit.own_barrier()
	return 0.0


## DEFENCE IN EVERY TREE: Ice Shell, his barrier broken: everything near him frozen.
func _ice_shell() -> void:
	var I: Dictionary = Talents.def("iceshell")
	_tell({"t": "burst", "x": world.x, "y": world.y, "r": I["r"], "el": "frost", "style": "nova"})
	sfx.play("frost", linear_to_db(0.9))
	if monsters == null:
		return
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not monsters.shut_in(m) and m.world.distance_to(world) <= float(I["r"]) + m.r:
			m.freeze_now()
			m.frozen_t = maxf(m.frozen_t, float(I["secs"]) * (0.5 if m.elite else 1.0))


## (game.ts power) The depth his armour and dodge are reckoned against: on an endless level, its level's (loot.gd power), not the
## floor it is laid as; the floor's own on the story's floors. (By the floor's, Endless 50 of floor 2 cut 75% where the game cuts
## 20%, and the final arena, its map at 99, 15% at any level: the bug hunt's sixth round, 25 Nov 2026.)
func _power_depth() -> float:
	var L = monsters.loot if monsters != null and is_instance_valid(monsters) else null
	if L != null and L.has_method("power"):
		return float(L.power())
	return float(map.depth) if map != null else 1.0


## What a blow has left on him (poison, fire, frost, bleeding) eats of his barrier like any harm, but does not put off its filling again: the blow itself has done that. (Else every blow of one who
## burns or poisons kept it down twice as long, and she whose second life it is, the Mage, fought with half of hers: 27 Dec 2026.)
func _through_barrier_left(dmg: float) -> float:
	var was := _barrier_wait
	var over := _through_barrier(dmg)
	_barrier_wait = was
	return over


## THE THREE DEFENCES: harm taken by his barrier first; what is left of it, for his life. Every harm waits his barrier's filling.
func _through_barrier(dmg: float) -> float:
	# (THE FIFTEEN OF THE THREE DEFENCES: Quickglass, it begins to fill sooner)
	_barrier_wait = uniques.barrier_wait(BARRIER_WAIT) if uniques != null else BARRIER_WAIT
	if barrier <= 0.0 or dmg <= 0.0:
		return dmg
	var took := minf(barrier, dmg)
	barrier -= took
	_tell({"t": "barrierHit", "x": world.x, "y": world.y, "left": barrier, "most": max_barrier})
	# (Shatterglass: his barrier breaking bursts)
	if barrier <= 0.0 and uniques != null:
		uniques.barrier_broke()
	# (THE SKILL TREES: Shieldwall, his barrier breaking bursts outward, as Guarding's shield did)
	if barrier <= 0.0 and has("shieldwall"):
		_shield_burst()
	# (DEFENCE IN EVERY TREE: Ice Shell, his barrier breaking freezes everything near him)
	if barrier <= 0.0 and Talents.DEFENCE_TALENTS and has("iceshell"):
		_ice_shell()
	return dmg - took


func set_max_life(v: float) -> void:
	var was := max_life
	max_life = v
	life = minf(life + maxf(0.0, v - was), v)


## Strike's blows a second, with its words: Swift in front faster, Heavy in front slower (game.ts useBasic: never fewer than
## 0.3 a second); chilled by a monster's Frost, slower by half the chill.
func rate() -> float:
	# (Frenzied: the frenzy makes the quick attack faster)
	var r := maxf(0.3, float(loadout.r(0)["rate"])) * attack_pace()
	if chill_t > 0.0:
		r *= 1.0 - chill_k * 0.5
	# (THE WARLOCK's tree: Bloodlust, the demon's rakes quicker for every kill: heroes/warlock.gd)
	if kit != null and kit.has_method("rate_k"):
		r *= kit.rate_k()
	return r


## How fast the waits of his moves come round (game.ts updateHero `pace`): the frenzy's quicker; STILLING, on a monster, slower.
## (ONRUSH behind, his own: each stack of his Might in a Speed Burst, sooner; with the mana switch on it is off the mana instead,
## mana_of: melds46_rules.gd onrush_k)
func cd_pace() -> float:
	# (FRENZY ON HIT, words.gd FRENZY_ON_HIT: the frenzy is attack speed only, and Red Mist with it: a wait runs as it would)
	return (1.0 if Words.FRENZY_ON_HIT else frenzy_pace()) * ((1.0 - still_k) if still_t > 0.0 else 1.0) / (1.0 if by_mana() else m52.onrush_k())


## His pace on his feet, tiles a second (game.ts walkPace): his own and his gear's, quickened by his haste; chilled by a
## monster's Frost, slower by the chill's share; in the Shade's rime, slower by its.
func walk_pace() -> float:
	# (CHARGING behind, the Unstoppable: nothing slows him or roots him while it lasts: class_words.gd; no cut of his pace at all)
	var unstop := unstoppable()
	# (BINDING, on a monster: rooted, he walks nowhere; his evade still takes him away)
	if root_t > 0.0 and not unstop:
		return 0.0
	var sp: float = SPEED * (1.0 + stats["move_speed"] / 100.0) * (1.0 + haste / 100.0) * m52.pace() * (_hw.pace_k("walk") if _hw != null else 1.0)
	if unstop:
		if uniques != null:
			sp *= maxf(1.0, uniques.feet_pace())
		return sp
	if chill_t > 0.0:
		sp *= 1.0 - chill_k
	if _slow_t > 0.0:
		sp *= 1.0 - _slow_by
	# (THE HIGH CITY, FLOOR 16: slowed in the nettles, and a moment after: act3/garden.gd)
	sp *= nettle_k
	sp *= surge_k
	# (UNIQUE ITEMS: The Half-Carved Hand, below half his life, faster on his feet)
	if uniques != null:
		sp *= uniques.feet_pace()
	return sp


## CHARGING behind, OF THE UNSTOPPABLE (class_words.gd, its switch on), while it lasts: nothing knocks him back, drags him, slows
## him, roots, holds or freezes him, and every blow reaches him 20% less.
func unstoppable() -> bool:
	return _cw != null and _cw.unstoppable() or _hw != null and _hw.melds.sum("stat", "unstop", -1) > 0.0


## (what would have moved, slowed or stopped him, shrugged off while he is Unstoppable: shown; whether it was)
func _shrugs() -> bool:
	if not unstoppable():
		return false
	_cw.shrug()
	return true


## FRENZIED (game.ts frenzyPace): how much faster the frenzy makes his Strike and every wait of his moves; 1, no frenzy. (THE
## WARRIOR'S BATTLE AXE: Red Mist, his kills' fury, faster still)
func frenzy_pace() -> float:
	var mist: float = 1.0 + float(Talents.D["warriorTune"]["redMist"]["each"]) * red_mist if red_mist_t > 0.0 else 1.0
	# (FRENZY ON HIT: a stack the size its word gave it, Frenzied II's half as big again)
	return (1.0 + (frenzy_each if Words.FRENZY_ON_HIT else float(Words.data()["frenzy"]["each"])) * frenzy) * mist


## (game.ts hammerStun) A stun of his hammer's (UNIQUE ITEMS, SET 1: Death Knell's rings: uniques.gd).
func _hammer_stun(m, secs: float) -> void:
	if uniques != null:
		uniques.hammer_stun(m, secs)
	else:
		m.stun_for(secs, "", true)


## How much faster his attacks are played (game.ts frenzyPace x handPace): the frenzy's, and the Half-Carved Hand's below half life.
func attack_pace() -> float:
	# (ONRUSH behind, his own: each stack of his Might in a Speed Burst, 3% off the time between his attacks, after all else)
	# (THE MELDS OF THE SIX WORDS: Rabid, Hotheaded, Crazed: hero_melds_rules.gd)
	return frenzy_pace() * (uniques.hand_pace() if uniques != null else 1.0) * melds.fervor_pace() * m52.rate_k() / m52.onrush_k() * (_hw.pace_k("haste") if _hw != null else 1.0)


## ATTACK SPEED (words.gd ATTACK_SPEED; his words, 29 Nov 2026: “if i increase my attack speed, you better believe i want my attacks to
## come out faster”): HOW MUCH FASTER MOVE `i` IS PLAYED, its wind-up, its follow-through, its pictures after the blow, a held move
## whole: his gear's Attack Speed and his Dexterity's (stats `as_k`), x the action speed of the words in front of it (Swift's, Swift
## II's, Heavy's slower: words.gd `act_k`), x attack_pace (the frenzy, Red Mist, the Hand, Fervor, Onrush's). Juggernaut's and Charge's
## giving back of Heavy's slowness is in attack_pace for his quick attack; for another move, only where it is that move's own meld.
## No limit (his answer 1): words.gd play_soft is the pull back, none. 1 with the switch off.
func play_pace(i: int) -> float:
	if not Words.ATTACK_SPEED:
		return 1.0
	var p: float = float(stats.get("as_k", 1.0)) * float(loadout.r(i).get("act_k", 1.0)) * attack_pace()
	if i != 0 and m52 != null:
		p /= m52.rate_k()
		var slower: float = float(Words.data()["heavy"]["slower"])
		# (TWO MELDS ON ONE SIDE: each of his melds in front, melds52_rules.gd fids)
		for f in m52.fids(i):
			match f:
				"charge":
					p *= slower
				"juggernaut":
					if frenzy > 0:
						p *= 1.0 + (slower - 1.0) * float(mini(frenzy, int(Words.data()["frenzy"]["max"]))) / float(Words.data()["frenzy"]["max"])
		return Words.play_soft(p)
	return p


## (ATTACK_SPEED) His quick attack's pace: its blows a second over his weapon's own, as play_pace(0), with what slows or quickens
## his blows alone besides: a chill on him (half of it), Bloodlust's rakes. 1 with the switch off.
func tap_pace() -> float:
	if not Words.ATTACK_SPEED:
		return 1.0
	var p := play_pace(0)
	if chill_t > 0.0:
		p *= 1.0 - chill_k * 0.5
	if kit != null and kit.has_method("rate_k"):
		p *= kit.rate_k()
	return p


## FRENZIED IN FRONT, his answer 3 (words.gd FRENZY_ON_HIT): “The more hurt you are, the harder you hit”: up to the word's most
## increased damage, none at full life, half of it at half his life, all of it at the last of it; added to the words' other bonuses in
## front (`rage_over`, their sum). His life against his most as the hit is made; a barrier is not his life. 1 without it.
func rage_k(i: int) -> float:
	if not Words.FRENZY_ON_HIT or i < 0 or i > 2:
		return 1.0
	var r: Dictionary = loadout.r(i)
	if not r.has("rage") or max_life <= 0.0:
		return 1.0
	var hurt: float = clampf(1.0 - life / max_life, 0.0, 1.0)
	return 1.0 + float(r["rage"]) * hurt / maxf(0.01, float(r.get("rage_over", 1.0)))


## UNIQUE ITEMS: BROKEN SHACKLES, he can be hit during his swipe move: nothing his moves do keeps blows off him (game.ts hitInMove).
func move_safe() -> bool:
	return uniques == null or not uniques.hit_in_move()


## (game.ts refresh) What he wears has changed which uniques work for him: his moves made afresh; a swipe that has no cooldown now
## ready at once.
func uniques_changed() -> void:
	loadout.refresh()
	if float(loadout.r(2)["cooldown"]) <= 0.0:
		_lunge_cd = 0.0
		if kit != null:
			kit.cd[2] = 0.0
	# (UNIQUE ITEMS: Sprung Heels, the Brawler's jump twice: game.ts refresh, maxCharges)
	# (THE ROLL IS FREE: the Jump is a roll of his, and the slot his big move's: free_roll.gd)
	if kit != null and str(Words.skill(loadout.id(2)).get("kind", "")) == "vjump" and not Roll.FREE:
		kit.max_charges[2] = int(uniques.ut["heels"]["jumps"]) if uniques != null and uniques.wears("sprungheels") else 1
		kit.charges[2] = mini(kit.charges[2], kit.max_charges[2])


## (game.ts `after`) `fn` done `t` seconds from now, on the hero's clock.
func _after(t: float, fn: Callable) -> void:
	_later.append({"t": t, "fn": fn})


## What was to be done now is done (game.ts updateTimers).
func _run_later(dt: float) -> void:
	if _later.is_empty():
		return
	var due: Array = []
	for q in _later:
		q["t"] -= dt
		if q["t"] <= 0.0:
			due.append(q)
	if due.is_empty():
		return
	_later = _later.filter(func(q): return q["t"] > 0.0)
	for q in due:
		q["fn"].call()


## How long into a Strike its blow lands (useBasic): its wind-up, never more than two fifths of the time between blows.
func _strike_windup() -> float:
	# (ATTACK SPEED: its own over his pace, never more than two fifths of the time between blows; tap_pace is 1 with the switch off)
	return minf(STRIKE["windup"] / tap_pace(), 0.4 / rate()) * m52.windup_k(0)


## (ATTACK SPEED) A Strike's follow-through: its own over his pace (as it was with the switch off).
func _strike_follow() -> float:
	return STRIKE["follow"] / tap_pace()


## (ATTACK SPEED) The picture of his Strike now (heroes/kit.gd attack_frame): its wind-up's pictures squeezed or stretched so that its
## blow's picture (clips.json `hit`) is shown as the blow lands, the pictures after it at his pace.
func _strike_frame() -> int:
	var c = Moves.CLIP if Moves.ON and _anew() else _clips_gs.get(str(_list))
	if c == null:
		return int(_t * CLIP_FPS)
	return Kit.attack_frame(c, _act_t, _strike_windup(), tap_pace())


# --- his words in the fight ---

## What he tells of what his rules have done (fx.gd: the game's own telling; a place may have none).
func _tell(e: Dictionary) -> void:
	# (THE DAMAGE WORDS REWORKED, words.gd POISON_KIND: poison damage has no look of its own as a kind yet: told as it was, look_el)
	if Words.POISON_KIND and e.has("el") and e["el"] is String:
		e["el"] = Words.look_el(e["el"])
	# (HEXING's sounds, wherever it is told from: the new sound batch, sfx.gd NEW_SOUNDS)
	if sfx != null and HEX_SOUND.has(str(e.get("t", ""))):
		var hs: Array = HEX_SOUND[str(e["t"])]
		sfx.play_new_gap(hs[0], hs[1], hs[2])
	# (THE SIX NEW HEROES' blows are painted: the common arc and the common ring are not drawn over them: heroes/six_kit.gd quiet)
	if kit != null and kit.has_method("quiet") and kit.quiet(e):
		return
	if fx != null:
		fx.event(e)


## FOOTSTEPS BY GROUND (the new sound batch, sfx.gd NEW_SOUNDS; the README's fourth batch, `step_<ground>`): stone where nothing
## else is said (the prison floors, the city, the keep, the town); the Quarry, the Ledge Road and Echo Canyon gravel; the Pinewood and
## the gardens earth; the Masque and the Glass Gallery carpet; the Fen its bog, and on its walkways' boards wood (act1/f10_walkways.gd,
## where it is on). Off, stone everywhere, as it was. (STEP_DB: each a little under or over, to stand as loud as the stone's.)
const STEP_GROUND := {6: "step_gravel", 7: "step_gravel", 8: "step_gravel", 9: "step_earth", 10: "bog_step", 16: "step_earth",
	17: "step_carpet", 18: "step_carpet"}
const STEP_DB := {"bog_step": -3.5, "step_gravel": -1.5, "step_earth": -1.0, "step_snow": 8.0, "step_ice": 8.0}


## (a place that says itself what lies under his foot: snow/wolf_lake.gd)
var step_of := Callable()


## The step's sound where he stands now.
func step_sound() -> String:
	if step_of.is_valid():
		return step_of.call(world)
	if sfx == null or not sfx.new_on() or map == null or practice:
		return "step_stone"
	# (in a beast's belly: act1/eye_feast_boss.gd)
	if has_meta("treads"):
		return str(get_meta("treads"))
	if map.walkways != null:
		var tx := floori(world.x)
		var ty := floori(world.y)
		for k in map.walkways.of_tile.get(ty * map.w + tx, []):
			if map.walkways.on_walk(k, world, 0.0):
				return "step_wood"
	if map.steps_by.is_valid():
		var here: String = map.steps_by.call(world)
		if here != "":
			return here
	# (a place that says it itself: `map.set_meta("steps", ...)`)
	if map.has_meta("steps"):
		return str(map.get_meta("steps"))
	return str(STEP_GROUND.get(map.depth, "step_stone"))


## (HEXING heard: its curse landing (six signs come down), a cursed one struck (its sigil flaring), a monster's Hexing on him;
## [sound, no oftener than every s, dB])
const HEX_SOUND := {"hexOn": ["hex_on", 0.15, -3.0], "hexFlare": ["hex_flare", 0.2, -6.0], "heroHexed": ["hexed", 1.0, -2.0]}


## How much more his gear makes of a hit of that element, % (game.ts hitMonster `el`): a plain blow his Physical Damage, a
## word's element its own.
func _el_pct(el: String) -> float:
	match el:
		"fire":
			return stats.get("fire_pct", 0.0)
		"frost":
			return stats.get("frost_pct", 0.0)
		"lightning":
			return stats.get("light_pct", 0.0)
		"poison":
			# (POISON_KIND, words.gd: poison a kind of damage of its own, his gear's Poison Damage its bonus; off, "poison" is no
			# kind and falls to his Physical Damage as it did)
			if Words.POISON_KIND:
				return stats.get("poison_pct", 0.0)
	return stats.get("phys_pct", 0.0)


## The least and the most of a hit of his of that element before what multiplies it (game.ts baseFor): his weapon's, and
## what his gear adds flat to that element's hits (items.ts FLAT_PAIRS: loot.gd gives none of those yet, so the weapon's).
func base_for(el: String) -> Array:
	var k := {"fire": "fire", "frost": "frost", "lightning": "light"}.get(el, "") as String
	# (POISON_KIND, words.gd: his gear's flat poison is inside a poison hit)
	if Words.POISON_KIND and el == "poison":
		k = "poison"
	var lo: float = stats["dmg_min"] + (stats.get(k + "_min", 0.0) if k != "" else 0.0)
	var hi: float = stats["dmg_max"] + (stats.get(k + "_max", 0.0) if k != "" else 0.0)
	return [lo, hi]


## FLAT DAMAGE OF AN ELEMENT ON EVERY HIT: his gear's flat fire, frost and lightning that a hit of element `el` carries beside
## itself: [[element, least, most], ...], each of the three but the hit's own (which is in the hit: base_for). None with a weapon
## that can deal no other type of damage.
func _flat_extras(el: String, el2 := "") -> Array:
	var out: Array = []
	if uniques != null and uniques.one_element():
		return out
	# (POISON_KIND, words.gd: his gear's flat poison a fourth: a blow of poison beside any hit not of poison)
	for e in ([["fire", "fire"], ["frost", "frost"], ["lightning", "light"], ["poison", "poison"]] if Words.POISON_KIND else [["fire", "fire"], ["frost", "frost"], ["lightning", "light"]]):
		if e[0] == el or e[0] == el2:
			continue
		var lo: float = stats.get(e[1] + "_min", 0.0)
		var hi: float = maxf(lo, stats.get(e[1] + "_max", 0.0))
		if hi > 0.0:
			out.append([e[0], lo, hi])
	return out


## The average of one hit of move `i`, `frac` of it, as his numbers and his might stand, before a critical (game.ts avgHit):
## what the ground a move leaves is sized by.
## (THE DAMAGE WORDS REWORKED, words.gd: `as_el`, the same hit with ANOTHER kind's bonus from his gear in place of its own, for
## what a word behind leaves: a Burn laid by the ground of a physical attack is fire damage, made more by his Fire Damage in place
## of the attack's own Physical Damage, never both. POWER_PHYS: `power_k`, Power's bonus on the physical blows alone.)
func avg_hit(i: int, frac: float, as_el := "") -> float:
	var r: Dictionary = loadout.r(i)
	var el: String = r["element"]
	var base := base_for(el)
	var own: float = _el_pct(as_el if as_el != "" else el)
	var pk: float = float(r.get("power_k", 1.0))
	var avg: float = (base[0] + base[1]) / 2.0 * float(r["dmg_mult"]) * frac * (1.0 + (stats["dmg_pct"] + own + might) / 100.0)
	# (A MELD OF TWO KINDS OF DAMAGE: its two halves, each with its own flat damage and its own bonus)
	var e2: String = str(r.get("element2", ""))
	if e2 != "":
		var plain: float = (stats["dmg_min"] + stats["dmg_max"]) / 4.0
		var b2 := base_for(e2)
		var k2: float = _half_k(el, e2, pk)
		avg = ((plain + (base[0] + base[1]) / 2.0 - plain * 2.0) * (1.0 + (stats["dmg_pct"] + own + might) / 100.0) \
			+ (plain + (b2[0] + b2[1]) / 2.0 - plain * 2.0) * (1.0 + (stats["dmg_pct"] + (_el_pct(as_el) if as_el != "" else _el_pct(e2)) + might) / 100.0) * k2) * float(r["dmg_mult"]) * frac
	# (and the flat damage of the other elements it carries)
	for e in _flat_extras(el, e2):
		avg += (float(e[1]) + float(e[2])) / 2.0 * float(r["dmg_mult"]) * frac * (1.0 + (stats["dmg_pct"] + _el_pct(e[0]) + might) / 100.0) / (pk if el == "phys" else 1.0)
	return avg * rage_k(i)


## (THE DAMAGE WORDS REWORKED, words.gd) ONE HIT OF MOVE `i`, ITS LEAST AND ITS MOST, as the ATTACKS page gives it (inventory.gd
## hit_range) with POWER_PHYS or POISON_KIND on: the hit as hit_monster makes it, both halves of a two-kind hit, each with his
## gear's flat damage and bonus of its own kind, Power's bonus on the physical one alone; without his might or what comes and goes
## in a fight, before a critical hit; not the blows of other kinds his gear's flat damage adds beside it. `exact`: not rounded (LEVEL UP
## ON THE GEAR PAGE, inventory.gd: a point's worth is less than a whole one on a small weapon).
func hit_span(i: int, exact := false) -> Array:
	var r: Dictionary = loadout.r(i)
	var el: String = r["element"]
	var e2: String = str(r.get("element2", ""))
	var b := base_for(el)
	var out: Array = []
	for top in 2:
		var w: float = stats["dmg_max"] if top == 1 else stats["dmg_min"]
		var v: float = float(b[top]) * (1.0 + (stats["dmg_pct"] + _el_pct(el)) / 100.0)
		if e2 != "":
			var b2 := base_for(e2)
			v = (float(b[top]) - w * 0.5) * (1.0 + (stats["dmg_pct"] + _el_pct(el)) / 100.0) \
				+ (float(b2[top]) - w * 0.5) * (1.0 + (stats["dmg_pct"] + _el_pct(e2)) / 100.0) * _half_k(el, e2, float(r.get("power_k", 1.0)))
		# (THE CARDS TELL THE TRUTH, cards_true.gd, its switch off: a move whose blows are shares of its hit, the least and the most)
		var hit := v * float(r["dmg_mult"]) * float(preload("res://scripts/cards_true.gd").span(self, i)[top])
		if exact:
			out.append(maxf(1.0, hit))
		else:
			out.append(maxi(1, roundi(hit)))
	return out


## (POISON_KIND, words.gd) THE KIND A DOSE OF MOVE `i` IS GIVEN WITH (monster.gd dose `el`: the kind of the hit it is a share of, whose
## bonus from his gear is taken out of it and his Poison Damage put in): the attack's own kind. Off: "poison", which is no kind
## and stands for his Physical Damage, as the melds' doses have always passed it.
func dose_el(i: int) -> String:
	if not Words.POISON_KIND or i < 0 or i > 2:
		return "poison"
	return str(loadout.r(i)["element"])


## THE HIT A GROUND OF MOVE `i` IS SIZED BY (the ground of Flame, Frost or Lightning behind it: `_wake`, a shot's trail): the
## move's average hit. (THE DAMAGE WORDS REWORKED, words.gd BEHIND_PLAIN, GROUND_STATES: where the ground is of another kind than
## the attack, with that kind's bonus from his gear in place of the attack's own, so that his Fire Damage still makes Burning Ground
## hotter under a physical attack.)
func ground_hit(i: int, frac: float) -> float:
	var r: Dictionary = loadout.r(i)
	var z = r["zone"]
	if z != null and (Words.BEHIND_PLAIN or Words.GROUND_STATES) and str(z["element"]) != str(r["element"]):
		return avg_hit(i, frac, str(z["element"]))
	return avg_hit(i, frac)


## (POISON_KIND, words.gd) WHAT A DOSE SIZED BY MOVE `i`'S WHOLE HIT IS MULTIPLIED BY, for a move of two kinds, so that his Poison
## Damage counts in it once: monster.gd dose takes only the first kind's bonus out of all it is given, so it is given each half
## without its own kind's bonus, as if of the first (as hit_monster weighs the hit's own dose), by the move's average halves.
## 1 for a move of one kind, or with POISON_KIND off. (Contagion's bolts, melds.gd arc; the damage check's sum, check_dmg.gd _dps.)
func dose_two_k(i: int) -> float:
	if not (Words.POISON_KIND and Words.POISON_ADD) or i < 0 or i > 2:
		return 1.0
	var r: Dictionary = loadout.r(i)
	var el: String = r["element"]
	var e2: String = str(r.get("element2", ""))
	if e2 == "":
		return 1.0
	var ga: float = maxf(0.01, 1.0 + (stats["dmg_pct"] + might + _el_pct(el)) / 100.0)
	var gb: float = maxf(0.01, 1.0 + (stats["dmg_pct"] + might + _el_pct(e2)) / 100.0)
	var plain: float = (float(stats["dmg_min"]) + float(stats["dmg_max"])) / 4.0
	var b := base_for(el)
	var b2 := base_for(e2)
	var a_raw: float = (float(b[0]) + float(b[1])) / 2.0 - plain
	var b_raw: float = ((float(b2[0]) + float(b2[1])) / 2.0 - plain) * _half_k(el, e2, float(r.get("power_k", 1.0)))
	var whole: float = a_raw * ga + b_raw * gb
	if whole <= 0.0:
		return 1.0
	return (a_raw + b_raw) * ga / whole


## (POWER_PHYS, words.gd) What the other half of a two-kind hit is made by, the move's share being its first kind's: the physical
## half has Power's bonus (`pk`, the move's `power_k`) and no other has; 1 where both halves are of the same sort.
func _half_k(el: String, el2: String, pk: float) -> float:
	if pk == 1.0 or (el == "phys") == (el2 == "phys"):
		return 1.0
	return pk if el2 == "phys" else 1.0 / pk


## ONE HIT OF MOVE `i` ON A MONSTER, `frac` of it, with everything a word in front adds (game.ts hitMonster, in its order).
## `quiet`: a splash's hit, or the fourth and later of an area's: no lightning jumps from it and it carries no weight of
## Power; all else it does as any hit.
## (Left out, with the game's switches for them: the talents' and uniques' multipliers and certain criticals, Avalanche,
## Prismheart, Thunder, the Rot Axe, the melds, the Warlock, Splitting, Giant Slayer, Kindling, Deep Freeze, Blight, Hexing,
## Stilling, the Warhammer's stuns and staggers, Rend, Widowfall, Binding, Bleeding, Culling, Forking, the shock that Overload
## works on, Charged.)
func hit_monster(m, i: int, frac: float, quiet: bool, sure := false) -> void:
	# (what is shut in a room is out of reach; one still crawling up out of the ground is only a picture)
	if not is_instance_valid(m) or m.dead or m.state == "rise" or monsters.shut_in(m):
		return
	# (FLOOR 3: the Boneward behind its shield: a blow from before it glances off, and does nothing)
	if m.glances(world):
		m.glance()
		return
	# (HE COULD NOT BE SEEN: whom he strikes knows him again, nobody else: unseen.gd)
	if unseen != null:
		unseen.struck(m)
	var r: Dictionary = loadout.r(i)
	var el: String = r["element"]
	var base := base_for(el)
	var was_frozen_t: float = m.frozen_t
	var was_shocked: bool = m.shock_t > 0.0
	# (FERVOR, melds.gd: its kills burning hotter a while)
	var roll: float = randf_range(base[0], base[1])
	var pct_f: float = 1.0 + (stats["dmg_pct"] + _el_pct(el) + melds.fervor_pct(el) + might) / 100.0
	var dmg: float = roll * float(r["dmg_mult"]) * frac * pct_f
	# (THE SKILL TREES: what the talents make of a hit: game.ts talentHitMult)
	dmg *= _talent_hit_mult(m)
	# (UNIQUE ITEMS: what the uniques worn make of it: uniques.gd hit_mult)
	if uniques != null:
		dmg *= uniques.hit_mult(m, i)
	# (CHARGING in front: a blow after a lunge of 2 tiles or more, the harder: class_words.gd)
	if cw != null:
		dmg *= cw.hit_k(i)
		# (FINISHER in front: a hit of a move's third use lands again a moment after: class_words.gd)
		cw.fin_again(m, i, frac, quiet)
		# (THE CLASS MELDS: their twists' harder blows: class_melds_rules.gd)
		dmg *= cw.hit_m(m, i)
	# (THE SIX WORDS: Lurking, Defiant, Dueling, Ruthless and Unholy in front; the Lurker's and High Noon's certain critical: hero_words.gd)
	var noon := 0
	if hw != null:
		dmg *= hw.hit_k(m, i, quiet)
		noon = hw.crit(m, i)
	var crit: bool = randf() * 100.0 < stats["crit_chance"] or sure or noon > 0
	# (THE CLASS MELDS: Veilshot's, Lancer's, Ambuscade's certain critical: class_melds_rules.gd)
	if not crit and cw != null and cw.sure(m, i):
		crit = true
	# (THE SKILL TREES REMADE: Keen Eye, the first arrow at an enemy that has not noticed him a certain critical)
	if m.state == "sleep" and has("keeneye") and str(Words.skill(loadout.id(i)).get("kind", "")) in ["projectile", "volley", "scattershot"]:
		crit = true
	# (DEFENCE IN EVERY TREE: Counter Shot, the arrow after a blow dodged a certain critical that knocks back)
	if counter_ready and has("countershot") and str(Words.skill(loadout.id(i)).get("kind", "")) in ["projectile", "volley", "scattershot"]:
		counter_ready = false
		crit = true
		if not m.dead and not m.boss:
			m.throw_from(world, float(Talents.def("countershot")["far"]))
	# (THE SKILL TREES: Master Stroke, every fourth hit landed on its own target a certain critical)
	if not quiet and has("mastertop"):
		_strokes += 1
		if _strokes >= int(Talents.D["tune"]["masterStroke"]["every"]):
			_strokes = 0
			crit = true
	# PRECISE behind: his next hit on a marked enemy is a certain critical, and spends the mark
	var spent: bool = m.mark_t > 0.0
	if spent:
		crit = true
		m.mark_t = 0.0
		m52.mark_spent(m)
	# (THE 52 DESIGNED MELDS: Duelist, Quickdraw and Pressure Point's certain criticals; what makes a hit land harder: melds52_rules.gd)
	crit = m52.crit(m, i, crit, quiet)
	# (THE HIGH CITY'S RUNES MELDED: a critical marked on what it struck, a killing one too, for Deadeye's bright soul)
	if crit and last != null:
		m.m52["crit_at"] = last.high.clock()
	dmg *= m52.more(m, i, quiet)
	# (FRENZIED IN FRONT, FRENZY_ON_HIT: the more hurt he is, the harder this hits)
	var rage: float = rage_k(i)
	dmg *= rage
	# (its look, Art's: the word's colour bursting off what it struck, the bigger the more hurt he is; told only where it made the
	# hit harder, so never with the switch off: fx_words610.gd _rage_hit)
	if rage > 1.0 and not quiet:
		_tell({"t": "rageHit", "x": m.world.x, "y": m.world.y, "s": float(loadout.r(i)["rage"]) / Words.RAGE_MOST * clampf(1.0 - life / max_life, 0.0, 1.0)})
	# (THE LEVELING UNIQUES: The Sure Thing, every hit a critical one, and a critical hit no harder)
	var sure_thing: bool = uniques != null and uniques.sure_thing()
	if sure_thing:
		crit = true
	if crit and not sure_thing:
		# (THE SKILL TREES: Hunter's Mark, Precise's mark makes a triple critical)
		# (THE BRAWLER REMADE, Heavy Hands: what his attack speed would have quickened, his critical blows' instead: heroes/brawler.gd)
		var more_cm: float = kit.more_crit(i) if kit != null and kit.has_method("more_crit") else 0.0
		dmg *= 1.0 + (stats["crit_mult"] + more_cm) / 100.0 * (float(Talents.D["tune"]["huntersMark"]) if spent and has("huntersmark") else 1.0) * (2.0 if noon == 2 else 1.0)
	# (UNIQUE ITEMS: The Physician's Coat counts the hits on elites and bosses: uniques.gd landed)
	if uniques != null:
		uniques.landed(m, crit, quiet)
	# (WORDMELDING: Avalanche behind, a hit on a chilled enemy hits harder: melds.gd)
	dmg = melds.avalanche(m, r, dmg, quiet)
	# (FLAT DAMAGE OF AN ELEMENT ON EVERY HIT, below: what this hit was made of beside its roll and its element's bonus: the move's
	# share, the talents', the uniques', a critical)
	var shared: float = dmg / maxf(0.0001, roll * pct_f)
	# A MELD OF TWO KINDS OF DAMAGE DEALS BOTH (words.gd meld_second: Scald, Wildfire, Hailstorm; Eruption, Avalanche, Thunder):
	# the hit is two blows, each half his weapon's damage and all his gear's flat damage of its own kind, made more by his bonus
	# to its own kind, withstood as its own kind. `dmg` is the two together, for all that is sized by the hit.
	var el2: String = str(r.get("element2", ""))
	var half_a := 0.0
	var half_b := 0.0
	if el2 != "":
		var t01: float = (roll - base[0]) / (base[1] - base[0]) if base[1] > base[0] else 0.5
		var plain: float = lerpf(stats["dmg_min"], stats["dmg_max"], t01) * 0.5
		var fa := base_for(el)
		var fb := base_for(el2)
		half_a = (plain + lerpf(fa[0] - stats["dmg_min"], fa[1] - stats["dmg_max"], t01)) * pct_f * shared
		half_b = (plain + lerpf(fb[0] - stats["dmg_min"], fb[1] - stats["dmg_max"], t01)) * (1.0 + (stats["dmg_pct"] + _el_pct(el2) + melds.fervor_pct(el2) + might) / 100.0) * shared
		# (POWER_PHYS, words.gd: Power's bonus on the physical half alone)
		half_b *= _half_k(el, el2, float(r.get("power_k", 1.0)))
		# (the two together a whole number, as any hit is; then each its share of it)
		dmg = maxf(2.0, roundf(half_a + half_b))
		half_a = clampf(roundf(half_a), 1.0, dmg - 1.0)
		half_b = dmg - half_a
	dmg = maxf(1.0, roundf(dmg))
	# (VENGEFUL in front: the damage he took since the last use, on top, once to each a use strikes: hero_words.gd)
	var owed: float = hw.add(m, i) if hw != null else 0.0
	dmg += owed
	half_a += owed
	var at: Vector2 = m.world
	# (WORDMELDING: what it was before this hit, for Scald's crack and Cauterize)
	var was_burning: bool = m.burn_t > 0.0
	var was_chilled: bool = m.chill_t > 0.0
	# FLAME in front: what it strikes burns for `ignite` of the hit more, over 3 s (LASTING: as hard a second, for longer;
	# FLEETING: harder a second, the same in all in its shorter time)
	if r["ignite"] > 0.0:
		m.set_alight(dmg * float(r["ignite"]) / 3.0 * float(r["pace"]) * float(r.get("burn_k", 1.0)), 3.0 * float(r["last"]) * float(r.get("burn_t", 1.0)))
	# FROST in front: it is chilled; a second chilling hit freezes it
	if r["chill"] > 0.0:
		m.chill_by(r["chill"])
	# (UNIQUE ITEMS: the Prism, fire, frost and lightning each count as all three: what one of them hits burns, is chilled and shocked)
	if el != "phys" and el != "poison" and uniques != null and uniques.wears("prism"):
		var Pm: Dictionary = uniques.ut["prism"]
		if float(r["ignite"]) <= 0.0:
			m.set_alight(dmg * float(Pm["burn"]) / 3.0, maxf(m.burn_t, 3.0))
		if float(r["chill"]) <= 0.0:
			m.chill_by(float(Pm["chill"]))
		# (SHOCK, words.gd: the Prism's shock is the real Shock, 40% of the blow that did it, for its own time)
		if Words.SHOCK:
			m.shock_by(maxf(1.0, roundf(dmg * Words.SHOCK_SHARE)), float(Talents.D["tune"]["shockSecs"]), i)
		else:
			m.shock_t = maxf(m.shock_t, float(Talents.D["tune"]["shockSecs"]))
	# (WORDMELDING: Thunder in front, one big bolt out of the sky in place of the arcs)
	melds.thunder_bolt(r, at, quiet)
	var front: Array = [] if quiet else loadout.wfronts(i)
	# (LEECH behind: what it strikes, still alive, is marked for the harvest)
	if r["orb_chance"] > 0.0 and not quiet:
		_tell({"t": "mark", "x": at.x, "y": at.y})
	# (lightning comes down on the one it hits before it jumps to the others; SHOCK, words.gd: on the one it hits and Shocks)
	if (r["arcs"] > 0 or float(r.get("shock", 0.0)) > 0.0) and not quiet:
		_tell(Melds.tag(r, {"t": "arc", "x0": at.x, "y0": at.y, "x1": at.x, "y1": at.y, "sky": true}))
	if spent:
		_tell({"t": "markSpent", "id": m.id, "x": at.x, "y": at.y, "dx": at.x - world.x, "dy": at.y - world.y})
	# (THE CITY'S WORDS: a cursed one struck, its curse flares)
	if not quiet and m.hex_t > 0.0:
		_tell({"t": "hexFlare", "id": m.id, "m": m})
	# (THE SKILL TREES REMADE: Honed Edge, a critical hit makes it bleed half the hit again over three seconds)
	if crit and has("honededge"):
		var B: Dictionary = Talents.D["tune"]["honedEdge2"]
		last.bleed_monster(m, dmg * float(B["share"]) / float(B["secs"]), float(B["secs"]))
	# (THE LEVELING UNIQUES: The Rot Axe, a physical hit does no harm of its own; it poisons instead, below)
	var rot: float = uniques.rot(el) if uniques != null else 0.0
	if rot > 0.0:
		m._bar = 4.0
		m.last_skill = i
		if m.state == "sleep":
			monsters.wake(m)
	elif el2 != "":
		# (A MELD OF TWO KINDS OF DAMAGE: its two blows)
		m.damage(half_a, el, crit, not quiet and front.has("power"), front, false, false, i)
		if not m.dead:
			m.damage(half_b, el2, crit, false, [], false, false, i)
	else:
		m.damage(dmg, el, crit, not quiet and front.has("power"), front, false, false, i)
	# (THE HEROES FIRST: the world answers it: the picture holds, he is shoved or thrown the way the blade went, chips of what he is made of: first/answers.gd)
	if first != null and first.shows():
		first.Answers.met(self, m, i, quiet)
	# (AS THE PAGES SHOW IT, his moves painted anew: whoever a blow of his kills is thrown the way it went; by the big move further, and off its line to both sides. Seen only: monster.gd flung_by)
	if m.dead and Painted.ON:
		var off: Vector2 = m.world - world
		var goes := off.normalized() if off.length() > 0.05 else face
		if i == 2:
			var by := face.cross(goes)
			goes = (goes + face.orthogonal() * -(signf(by) if absf(by) > 0.08 else (1.0 if m.id % 2 == 0 else -1.0)) * 0.7).normalized()
		# (whoever his rain comes down on is struck down where he stands, not thrown)
		# (nor whoever he stands on: heroes/gladiator.gd, over their heads)
		if (str(cls) == "ranger" and i == 1) or (i == 2 and kit != null and kit.has_method("treads") and kit.treads()):
			m.flung_by(goes, 0.25, 5.0)
		# (THE LAST ONE: he holds him by the shoulder till every cut has opened, and lets him drop: heroes/assassin.gd)
		if str(cls) == "assassin" and i == 1:
			m.flung_by(goes, 0.45, 10.0, 0.2)
		# (WHAT BURSTS THROWS THEM OUT OF ITS OWN MIDDLE, to all sides: heroes/cannoneer.gd, a keg and the Big One; the nearer, the higher)
		if burst_from.size() == 3:
			var out: Vector2 = m.world - (burst_from[0] as Vector2)
			var close := clampf(1.0 - out.length() / float(burst_from[1]), 0.0, 1.0)
			m.flung_by(out.normalized() if out.length() > 0.15 else Vector2.from_angle(m.id * 2.4), float(burst_from[2]) * (0.75 + 0.5 * close), 46.0 + 52.0 * close)
		m.flung_by(goes, 1.9 if i == 2 else 0.9, 62.0 if i == 2 else 24.0)
	# (THE NEW SOUND BATCH, sfx.gd NEW_SOUNDS: a critical hit heard as one, its own recorded sound over the blow's)
	if crit and not quiet and sfx != null:
		sfx.play_new_gap("crit", 0.08, -4.0)
	# FLAT DAMAGE OF AN ELEMENT ADDS TO EVERY HIT (his words, 24 Nov 2026: “Yes, of course make flat elemental damage add to every
	# hit”; until then “Adds X-Y Fire Damage” did nothing but on a hit already of fire). A hit of another element, or a plain one,
	# carries his gear's flat fire, frost and lightning beside it, each a blow of its own element (the monster withstands each as
	# that element; his bonus to that element's damage makes it more), sized as the hit was: the move's share, a critical, what his
	# talents and uniques made of it. The hit's own element's is in the hit already (base_for). It leaves nothing of its element
	# (no burning, chill or shock: those are the words'). Not with a weapon that can deal no other type (the Kindling Rod, the
	# Icicle).
	# (POWER_PHYS, words.gd: beside a physical hit they have none of Power's bonus, which is in `shared`)
	var flat_k: float = 1.0 / float(r.get("power_k", 1.0)) if el == "phys" else 1.0
	for e in _flat_extras(el, el2):
		var x: float = roundf(randf_range(float(e[1]), float(e[2])) * shared * flat_k * (1.0 + (stats["dmg_pct"] + _el_pct(e[0]) + melds.fervor_pct(e[0]) + might) / 100.0))
		if x >= 1.0 and not m.dead:
			m.damage(x, e[0], false, false, [], false, false, i)
	# (THE SKILL TREES: a lightning hit leaves it shocked, which Overload works on; Kindling, his fire leaves the ground burning
	# where it hits; Deep Freeze, a frozen one struck slides away, freezing what it meets; Charged, the charge goes off)
	if Words.SHOCK:
		# (SHOCK, words.gd: “On hit, applies Shock.”: EVERY hit of an attack with Lightning in front, a splash's and the fourth of an
		# area's too, Shocks what it strikes: its bolts the word's share of this hit as it landed (as Burn's share is), for
		# shock_secs(); LASTING longer, FLEETING shorter and harder, as for burning. In place of the mark, and of the arcs at once,
		# below. Any other hit of lightning of his (a move turned to lightning with no Lightning in front of it) leaves the Shock the
		# mark has become: 40% of the blow, for the mark's own time. Thunder's applies none.)
		var sh: float = float(r.get("shock", 0.0))
		if sh > 0.0:
			m.shock_by(maxf(1.0, roundf(dmg * sh * float(r["pace"]))), Words.shock_secs() * float(r["last"]) * m52.shock_secs_k(i), i, false, str(Melds.look_of(r)) if r["meld"] != null else "", m52.shock_more(i))
		elif (el == "lightning" or el2 == "lightning") and not Words.has_meld(r, "thunder"):
			m.shock_by(maxf(1.0, roundf(dmg * Words.SHOCK_SHARE)), float(Talents.D["tune"]["shockSecs"]), i)
	elif el == "lightning" or el2 == "lightning" or int(r["arcs"]) > 0:
		m.shock_t = float(Talents.D["tune"]["shockSecs"])
	if (el == "fire" or el2 == "fire") and has("kindling"):
		_kindle(at, i)
	if was_frozen_t > 0.0 and not m.dead and not m.boss and has("deepfreeze"):
		var DF: Dictionary = Talents.D["tune"]["deepFreeze2"]
		m.throw_from(world, float(DF["far"]), float(DF["secs"]), true)
	if not quiet and kit != null and kit.has_method("release_charge"):
		kit.release_charge(m, at, i)
	# (THE SKILL TREES REMADE: Giant Slayer, each hit on an elite or a boss cracks its guard: it takes more from everything)
	if not m.dead and (m.elite or m.boss) and has("giantslayer"):
		m.cracks = mini(int(Talents.D["tune"]["giantSlayer2"]["most"]), m.cracks + 1)
	# (THE CITY'S WORDS: SPLITTING in front, its first hit each use breaks into copies that fly on: city_words.gd)
	if float(r["split"]) > 0.0 and not quiet:
		city.split_first(m, i, frac, at)
	# VAST behind: each hit, not a splash's, splashes a share of itself onto every other enemy near what it hit
	if r["vast"] > 0.0 and not quiet and rot <= 0.0:
		var reach: float = Words.data()["vast"]["splashR"]
		var ids: Array = []
		for o in monsters.list:
			if not is_instance_valid(o) or o == m or o.dead or monsters.shut_in(o) or o.world.distance_to(at) > reach + o.r:
				continue
			ids.append(o.id)
			o.damage(maxf(1.0, roundf(dmg * float(r["vast"]))), el, false, false, [], false, false, i)
		if not ids.is_empty():
			_tell({"t": "vastSplash", "x": at.x, "y": at.y, "r": reach, "ids": ids, "el": el})
			# (its broad whoomph: the new sound batch, sfx.gd NEW_SOUNDS)
			if sfx != null:
				sfx.play_new_gap("word_vast", 0.3, -4.0)
	# (WORDMELDING, THE EIGHT ACROSS THE GROUPS: Shiver, a critical hit freezes; Sunder; Cauterize and Fervor, a kill: melds.gd)
	melds.struck8(m, i, crit, was_burning)
	# (THE 52 DESIGNED MELDS: each one's twist on what this hit has done: melds52_rules.gd)
	m52.struck(m, i, dmg, crit, at, quiet, was_burning, was_chilled, was_frozen_t > 0.0, was_shocked)
	# (THE WARLOCK, game.ts warlockHit: his bolt sets it burning in his hellfire; the curse, the smoke steps and the rakes curse it;
	# and every hit feeds his pact: heroes/warlock.gd on_hit)
	if kit != null and kit.has_method("on_hit"):
		kit.on_hit(m, i, dmg)
	# POISON in front: each hit adds a dose of `poison` of the hit a second (and what his gear adds to a hit that poisons, over
	# the poison's time: items.ts POISON_DMG, which loot.gd does not give yet); LASTING and FLEETING as for burning; BLIGHT in
	# front, its poison biting harder the lower the enemy's life
	var dose: float = dmg * float(r["poison"]) * Melds.blight_k(r, m) * float(r["pace"]) if r["poison"] > 0.0 else 0.0
	if rot > 0.0:
		dose += dmg * rot / float(Words.data()["poison"]["time"])
	var p_min: float = stats.get("poison_min", 0.0)
	var p_max: float = stats.get("poison_max", 0.0)
	# (FLAT DAMAGE OF AN ELEMENT ADDS TO EVERY HIT: his gear's flat poison is poison on every hit, whether the hit poisons of itself
	# or not; until 24 Nov 2026 only on one that did)
	# (POISON_KIND, words.gd: his gear's flat poison is a blow of poison now, in the hit or beside it (_flat_extras), not a dose)
	if (p_min != 0.0 or p_max != 0.0) and not (uniques != null and uniques.one_element()) and not Words.POISON_KIND:
		dose += randf_range(p_min, maxf(p_min, p_max)) / float(Words.data()["poison"]["time"])
	# (POISON_KIND: the dose of a two-kind hit is its share of both halves, each without its own kind's bonus, his Poison Damage in
	# it once: monster.gd dose takes the first kind's bonus out of all it is given, so it is given both halves as if of the first)
	if dose > 0.0 and Words.POISON_KIND and Words.POISON_ADD and el2 != "" and dmg > 0.0:
		var ga: float = maxf(0.01, 1.0 + (stats["dmg_pct"] + might + _el_pct(el)) / 100.0)
		var gb: float = maxf(0.01, 1.0 + (stats["dmg_pct"] + might + _el_pct(el2)) / 100.0)
		dose *= (half_a / ga + half_b / gb) * ga / dmg
	if dose > 0.0:
		m.dose(dose * float(r.get("poison_k", 1.0)), float(Words.data()["poison"]["time"]) * float(r["last"]) * float(r.get("poison_t", 1.0)), el)
	# (WORDMELDING: the melded word's twist on this hit, in front and behind: melds.gd)
	if r["meld"] != null or r["meld_behind"] != null:
		melds.hit(m, i, dmg, at, quiet, was_burning, was_chilled)
	if not m.dead:
		# PRECISE behind marks the first enemy each use hits (not one whose mark this very hit spent)
		if r["mark"] and not spent and _marked[i] != uses[i]:
			_marked[i] = uses[i]
			m.mark_t = m52.mark_secs(i)
			_tell({"t": "markOn", "id": m.id, "x": at.x, "y": at.y, "secs": m.mark_t})
			m52.marked(m, i)
		# THE CITY'S WORDS (Version 23.8): HEXING in front curses what it hits; STILLING in front slows it in time; BINDING in front
		# holds it in place
		var CW: Dictionary = CityWords.C()
		if float(r["hex"]) > 0.0:
			var fresh: bool = m.hex_t < 0.5
			m.hex_more = maxf(m.hex_more if m.hex_t > 0.0 else 0.0, float(r["hex"]))
			m.hex_t = CW["hex"]["secs"]
			if fresh:
				_tell({"t": "hexOn", "id": m.id, "m": m, "x": at.x, "y": at.y, "secs": m.hex_t})
		if float(r["still"]) > 0.0:
			var fresh: bool = m.still_t < 0.5
			m.still_k = maxf(m.still_k if m.still_t > 0.0 else 0.0, float(r["still"]))
			m.still_t = CW["still"]["secs"]
			if fresh:
				_tell({"t": "stillOn", "id": m.id, "m": m, "x": at.x, "y": at.y, "secs": m.still_t})
		# (THE WARRIOR'S WARHAMMER: Earthquake stuns what it shakes; Smash staggers what it strikes; his tree: Heavy Head, Smash
		# stuns too; Rend, Cleave makes it bleed a third of the hit again over three seconds: game.ts hitMonster)
		var sid := loadout.id(i)
		var sd: Dictionary = Words.skill(sid)
		if float(sd.get("stun", 0.0)) > 0.0:
			_hammer_stun(m, float(sd["stun"]))
		if sd.get("stagger", false):
			m.stagger_from(world)
		if sid == "smash" and has("heavyhead"):
			_hammer_stun(m, float(Talents.D["warriorTune"]["heavyHead"]["secs"]))
		if sid == "cleave" and has("rend"):
			var RD: Dictionary = Talents.D["warriorTune"]["rend"]
			m.bleed_dps = maxf(m.bleed_dps if m.bleed_t > 0.0 else 0.0, dmg * float(RD["share"]) / float(RD["secs"]))
			m.bleed_t = float(RD["secs"])
		# (UNIQUE ITEMS, SET 1: Widowfall, every enemy Leaping Chop strikes bleeds)
		if sid == "chop" and uniques != null and uniques.wears("widowfall"):
			var WF: Dictionary = uniques.ut["widow"]
			m.bleed_dps = maxf(m.bleed_dps if m.bleed_t > 0.0 else 0.0, dmg * float(WF["bleed"]) / float(WF["secs"]))
			m.bleed_t = maxf(m.bleed_t, float(WF["secs"]))
		if float(r["bind"]) > 0.0:
			# (THE CITY'S MELDS: Lasso's quick uses, Amber's slow: meldscity_rules.gd)
			var held_for: float = city.bind_monster(m, m52.y.bind_secs(i, m, float(r["bind"])))
			if held_for > 0.0:
				_tell({"t": "bind", "id": m.id, "m": m, "secs": held_for})
		# THE LAST WORDS: BLEEDING in front makes what it hits bleed; CULLING in front takes one its hit left nearly dead
		if float(r["bleed"]) > 0.0 or float(r["cull"]) > 0.0:
			last.struck(m, i, dmg)
		# (SMOKING in front smokes it; MOMENTUM's Stagger spent on it: class_words.gd)
		if cw != null:
			cw.struck(m, i, r)
		# HEAVY in front stuns what it hits; gear with Heavy burned into it may stun too (its chance, 50% at most: none yet here)
		var heavy: Dictionary = Words.data()["heavy"]
		if r["stun"] > 0.0 and Words.HEAVY_STAGGER:
			# (HEAVY_STAGGER, words.gd: Bedrock's stretch and Daze's shortening carried to the Stagger: monster.gd rare_stagger)
			m.stun_for(r["stun"], "thunder" if Words.has_meld(r, "thunder") else "", false, float(r.get("stagger_k", 1.0)), bool(r.get("stagger_short", false)))
		elif r["stun"] > 0.0:
			m.stun_for(r["stun"], "thunder" if Words.has_meld(r, "thunder") else "")
		else:
			var chance: float = minf(float(heavy["stunCap"]), stats.get("stun_chance", 0.0))
			if chance > 0.0 and randf() * 100.0 < chance:
				m.stun_for(float(heavy["stun"]))
	# (THE MELDS OF THE SIX WORDS AND FINISHER: what each one's line does on a hit: hero_melds_rules.gd)
	if _hw != null:
		_hw.melds.struck(m, i, dmg, frac, quiet, was_frozen_t > 0.0)
	# LEECH in front: life back for every enemy it hits (LEECH.cap: none, a second, in the game as it starts)
	if r["leech"] > 0.0:
		heal_flat(r["leech"] * m52.heal_k(m, i))
		_tell({"t": "leech", "x": at.x, "y": at.y, "n": r["leech"]})
	heal_flat(stats["life_on_hit"])
	# LIGHTNING in front: it jumps to the nearest other enemies, and on from each (monsters.gd arcs)
	if r["arcs"] > 0 and not quiet:
		monsters.arcs(m, int(r["arcs"]), maxf(1.0, roundf(dmg * float(r["arc_dmg"]))), i, Melds.look_of(r) if r["meld"] != null else "")


## "of Power" behind move `i` (game.ts landed): a blow of it has landed on an enemy, and his might grows by the word's share,
## five blows' worth at most, and lasts 5 s from now. Once for each blow that lands, however many it catches: a Whirlwind's
## turn through five skeletons is one.
func _landed_on(i: int) -> void:
	# FRENZIED BEHIND, ON HIT (words.gd FRENZY_ON_HIT): a stack of Frenzy for each blow of it that lands, as Might; all of them held
	# FRENZY_SECS from now (x Lasting or Fleeting). The hook for its look: `frenzyHit` (no look answers it yet: Art's to give)
	if Words.FRENZY_ON_HIT and loadout.r(i)["frenzy_feed"]:
		var fr: Dictionary = loadout.r(i)
		# (BERSERK_NEW, words.gd: a hit never takes away the stacks a kill took past the most)
		frenzy = maxi(frenzy, mini(int(Words.data()["frenzy"]["max"]), frenzy + 1)) if Words.BERSERK_NEW else mini(int(Words.data()["frenzy"]["max"]), frenzy + 1)
		frenzy_each = float(fr.get("frenzy_each", Words.FRENZY_EACH))
		frenzy_t = maxf(frenzy_t, Words.FRENZY_SECS * float(fr["last"]))
		boost_by["frenzy"] = i
		_tell({"t": "frenzyHit", "x": world.x, "y": world.y, "n": frenzy, "secs": frenzy_t})
	var more: float = loadout.r(i)["might"]
	if more <= 0.0:
		return
	var built: float = minf(more * m52.might_most(i), might + more * m52.might_k(i))
	# (BERSERK_NEW and UPHEAVAL_AT_MOST, words.gd: a hit never takes Might away: one past the move's own most, a kill's, or another
	# move's 7, is kept)
	might = maxf(might, built) if Words.BERSERK_NEW or Words.UPHEAVAL_AT_MOST else built
	might_each = more
	# (LASTING and FLEETING: as long as everything its move gives)
	might_t = maxf(might_t, 5.0 * float(loadout.r(i)["last"]) * m52.might_secs(i))
	boost_by["might"] = i
	_tell({"t": "buff", "kind": "might", "x": world.x, "y": world.y, "stacks": maxi(1, roundi(might / more))})
	# (UPHEAVAL_AT_MOST, words.gd: Upheaval behind, the hit has brought his Might to his most: all of it spent in a Surge round him)
	if Words.UPHEAVAL_AT_MOST and Words.has_meld_behind(loadout.r(i), "upheaval") and might_stacks() >= roundi(most_might()):
		last.high.surge.upheaval_spend(i)


## What a use of move `i` gives him from the words behind it (game.ts boons): "of Swiftness", his haste, for 3 s. Once a use.
func _boons(i: int) -> void:
	var r: Dictionary = loadout.r(i)
	# (CHARGING behind: Momentum: class_words.gd)
	if cw != null:
		cw.used(i)
	var fast: float = r["haste"]
	if fast > 0.0:
		var hk: Array = m52.haste_k(i)
		haste = fast * float(hk[0])
		haste_t = 3.0 * float(r["last"]) * float(hk[1])
		boost_by["haste"] = i
		_tell({"t": "buff", "kind": "haste", "x": world.x, "y": world.y, "stacks": 1, "secs": haste_t})
	# FRENZIED in front: each use adds to the frenzy, up to its most, and holds it a while longer (FRENZY_ON_HIT: no more; its own
	# effect is rage_k's)
	if r["frenzy"] and not Words.FRENZY_ON_HIT:
		var F: Dictionary = Words.data()["frenzy"]
		frenzy = mini(int(F["max"]), frenzy + 1)
		frenzy_t = maxf(frenzy_t, float(F["hold"]) * float(r["last"]) * float(r.get("frenzy_k", 1.0)))
		boost_by["frenzy"] = i
		_tell({"t": "frenzy", "x": world.x, "y": world.y, "dx": face.x, "dy": face.y, "n": frenzy})
	# GUARDING in front: each use gives a shield (a new one never weaker than what is left of the last)
	# (THE THREE DEFENCES' WORDS: with a barrier, Guarding tops it up: words.gd DEFENCE_WORDS)
	if r["shield"] > 0.0 and Words.DEFENCE_WORDS and max_barrier > 0.0:
		guard_up_by = roundf(max_life * float(r["shield"]))
		barrier = minf(max_barrier, barrier + guard_up_by)
		guard_ups += 1
		boost_by["shield"] = i
		_tell({"t": "shield", "x": world.x, "y": world.y, "secs": 0.6})
	elif r["shield"] > 0.0:
		shield = maxf(shield, roundf(max_life * float(r["shield"])))
		shield_t = float(Words.data()["guard"]["shieldTime"]) * float(r["last"])
		boost_by["shield"] = i
		_tell({"t": "shield", "x": world.x, "y": world.y, "secs": shield_t})


## AN ENEMY IS KILLED (game.ts kill: what the killing move's words add, by the move that last struck it): FRENZIED behind, a
## stack more and the frenzy held longer (to three times its hold); VOLATILE in front, it explodes; LEECH behind, now and then
## a life orb. (monster.gd _die calls this as it falls.)
func killed(m) -> void:
	if _hw != null:
		_hw.melds.falls(m)
	# (UNIQUE ITEMS: what a kill does with them: uniques.gd killed)
	if uniques != null:
		uniques.killed(m)
	# (a hero's own kit's kills: the Warlock's tree, game.ts warlockKill)
	if kit != null and kit.has_method("on_kill"):
		kit.on_kill(m)
	# (THE SKILL TREES REMADE: Footwork, every kill makes the Lunge ready again at once: game.ts talentKill, readyAgain('leap'))
	# (with SWIPE AND HOLD on, a second nearer: big_talents.gd)
	if Aimed.ON:
		Roll.BigTalents.killed(self)
	elif has("footwork") and cls == "warrior":
		_lunge_cd = 0.0
	# (THE RANGER'S TREE: Venom, a poisoned enemy that dies bursts in a cloud that poisons those near it: game.ts venomCloud)
	if has("venom") and m.poison_t > 0.0 and m.poison_dps > 0.0 and wakes != null:
		var V: Dictionary = Talents.D["tune"]["venom2"]
		wakes.add_venom(m.last_skill, m.world, float(V["r"]), float(V["dur"]), m.poison_dps, maxi(1, m.poison_n))
	# (THE WARRIOR'S BATTLE AXE: Red Mist, each kill a step faster for a while, up to five: game.ts warriorKill)
	if cls == "warrior" and has("redmist"):
		var RM: Dictionary = Talents.D["warriorTune"]["redMist"]
		red_mist = mini(int(RM["most"]), (red_mist if red_mist_t > 0.0 else 0) + 1)
		red_mist_t = float(RM["secs"])
	var i: int = m.last_skill
	if i < 0 or i > 2:
		return
	var r: Dictionary = loadout.r(i)
	if r["frenzy_feed"] and not Words.FRENZY_ON_HIT:
		var F: Dictionary = Words.data()["frenzy"]
		frenzy = mini(int(F["max"]), frenzy + 1)
		frenzy_t = minf(float(F["hold"]) * 3.0 * float(r["last"]), frenzy_t + float(F["hold"]) * float(r["last"]))
		boost_by["frenzy"] = i
		_tell({"t": "frenzyFed", "x": m.world.x, "y": m.world.y})
	if r["volatile"] > 0.0:
		_explode(m, r, i)
	# (WORDMELDING: Shatter in front, a frozen one bursts into shards; Rupture, a poisoned one bursts its poison: melds.gd)
	if r["meld"] != null:
		melds.killed(m, r, i)
	# (THE 52 DESIGNED MELDS: what a kill does with them, in front and behind: melds52_rules.gd)
	m52.killed(m, i)
	# (THE LAST WORDS: Reaping's soul and spirit, Plundering's gold: last_words.gd)
	last.killed(m, i)
	if r["orb_chance"] > 0.0 and randf() < float(r["orb_chance"]):
		if monsters != null and monsters.loot != null:
			monsters.loot.orb_at(m.world)
		_tell({"t": "orb", "x": m.world.x, "y": m.world.y})
		sfx.play("leech", linear_to_db(0.7))


## VOLATILE in front (game.ts explodeKill): what move `i` killed explodes a moment after, for the word's share of the dead one's
## life, harming what is round it.
func _explode(m, r: Dictionary, i: int) -> void:
	# (VOLATILE'S MELDS: Demolition's bigger, Powderkeg's and Chain Reaction's: melds.gd explode, the game's explodeKill)
	if r["meld"] != null:
		melds.explode(m, r, i)
		return
	var at: Vector2 = m.world
	var rad := 1.8
	var hurt := maxf(1.0, roundf(float(m.max_life) * float(r["volatile"])))
	var el: String = r["element"]
	_after(0.12, func() -> void:
		_tell({"t": "burst", "x": at.x, "y": at.y, "r": rad, "el": el, "style": "blast", "words": ["volatile"]})
		sfx.play("explode", linear_to_db(0.6))
		if monsters == null:
			return
		for o in monsters.list.duplicate():
			if is_instance_valid(o) and not o.dead and o != m and o.world.distance_to(at) <= rad + o.r:
				o.damage(hurt, el, false, false, [], false, false, i))


## The words on move `i` told as it is made (game.ts deliver, beginChannel, useEvasive: `cast`), where it has any: from `at`,
## the way `way`; `kind` the game's name for what sort of move it is.
## (how many uses of a move he has made, the last one's way: the Crier's great bell counts them from within, act2/crier_fight.gd)
var casts := 1
var cast_way := Vector2.ZERO
func _cast(i: int, kind: String, at: Vector2, way: Vector2, echo := false) -> void:
	if not echo:
		casts += 1
		cast_way = way
	# (THE 52 DESIGNED MELDS: a use of the move, its own or its echo: Flurry, Quickdraw, Overcharge, Tailwind, Blink: melds52_rules.gd)
	m52.used(i, echo, at)
	# (THE TEN MELDS: what counts the uses by his hand, Eruption's and Thunder's in front, and Charnel's sweep: melds.gd used)
	if not echo:
		melds.used(i)
		# (FINISHER: the use counted before its hits land: class_words.gd cast; a Whirlwind's turns counted each, _bite)
		if cw != null and kind != "whirl":
			cw.cast(i)
		# (THE SIX WORDS: a use begun, what it waited and what he took laid in it, what it costs: hero_words.gd)
		if hw != null:
			hw.cast(i)
	var front: Array = loadout.wfronts(i)
	var behind: Array = loadout.wbehinds(i)
	if front.is_empty() and behind.is_empty() and not echo:
		return
	_tell({"t": "cast", "x": at.x, "y": at.y, "dx": way.x, "dy": way.y, "kind": kind, "el": loadout.r(i)["element"], "words": front, "behind": behind, "echo": echo})


## LASTING's shimmer and FLEETING's flick, on top of the move they change, where it makes, lays or gives something they work on
## (game.ts timeWordSound).
func _time_word_sound(i: int) -> void:
	var r: Dictionary = loadout.r(i)
	if absf(float(r["last"]) - 1.0) < 0.001:
		return
	var makes: bool = i == 1 or r["zone"] != null or r["cloud"] > 0.0 or r["cracks"] > 0.0 or r["ward"] > 0.0
	var lays: bool = r["poison"] > 0.0 or r["element"] == "fire" or r["ignite"] > 0.0
	var gives: bool = r["might"] > 0.0 or r["haste"] > 0.0 or r["frenzy"] or r["frenzy_feed"] or r["shield"] > 0.0
	if makes or lays or gives:
		sfx.play("word_lasting" if float(r["last"]) > 1.0 else "word_fleeting", -6.0)


## TWIN behind ("of Echoes") on move `i` (game.ts echoOf): it is told now, and `again` is done a moment later, its words told as
## the phantom lets go; `kind` the game's name for the move.
func _echo_of(i: int, kind: String, at: Vector2, way: Vector2, again: Callable) -> void:
	# (Flurry's and Staccato's quicker repeat behind, as the Strike's: the bug hunt's sixth round)
	var delay: float = float(Words.data()["echo"]["delay"]) * (m52.echo_k(i) if m52 != null else 1.0)
	_tell({"t": "echo", "x": at.x, "y": at.y, "dx": way.x, "dy": way.y, "kind": kind, "delay": delay})
	_after(delay, func() -> void:
		_cast(i, kind, at, way, true)
		again.call())


## What a blow of move `i` reaches of the things on the floor, within `rad` of `at` (game.ts breakProps): the barrels and urns
## are broken; a sealed door there opens if the move carries its word, in front or behind (unseal).
func _break_props(i: int, at: Vector2, rad: float) -> void:
	# (the Censor painted anew, off: the busts of his hall open their eyes: act2/censor_fight.gd)
	CensorAnew.blow_at(at, rad, i)
	# (THE MIST WOLF'S FIGHT THOUGHT ANEW, off: the fog of its glade cut open by every blow: act1/wolf_ground.gd)
	if WolfGround.live != null:
		WolfGround.live.struck(i, at, rad)
	if props != null and is_instance_valid(props):
		props.strike(at, rad)
	if pillars != null and is_instance_valid(pillars):
		pillars.struck(at, rad)
	# (ACT 2, THE BELLS: a hit at a bell rings it; at the Muffled Bell, it starts the Hush)
	if bells != null and is_instance_valid(bells) and bells.on():
		bells.struck(at, rad)
	if doors != null and is_instance_valid(doors):
		doors.unseal({"front": loadout.wfronts(i), "behind": loadout.wbehinds(i)}, at, rad)
	# (THE HIGH CITY, FLOOR 18: a blow near a tall mirror cracks it, or bursts one cracked: act3/gallery.gd)
	if monsters != null and is_instance_valid(monsters) and monsters.main != null and monsters.main.gallery != null and monsters.main.gallery.on():
		monsters.main.gallery.strike(at, rad)
	# (what a kind of its own has lying on the floor there takes his blow too: the Princess's snare, game.ts floorBlow)
	if monsters != null and is_instance_valid(monsters) and monsters.perils != null:
		monsters.perils.floor_blow(at, rad)


## THE BELLS STRUCK BY A SHOT (his report, 17 Dec 2026: “I'm being told that city to do the hushdown mechanics are not activating
## when they're being hit with attacks. This is on floor 11 with the mage.”): a bell stands on a tile no one may stand on, so a
## shot flown at it is stopped by that tile 0.8 to 1.1 tiles from its middle, and only a wide one reached it. Where a shot is
## stopped (or turned: Ricochet, the axe's way back) at `at`, the bells alone are struck there as by a blow at least BELL_WALL wide
## (0.6 + bells' own 0.55 reaches the tile's corner); barrels, pillars, doors and mirrors as before.
const BELL_WALL := 0.6
func bells_at_wall(at: Vector2, rad: float) -> void:
	CensorAnew.blow_at(at, maxf(rad, BELL_WALL))
	if bells != null and is_instance_valid(bells) and bells.on():
		bells.struck(at, maxf(rad, BELL_WALL))
	# (THE PILLARS TOO (the launch audit): two of floor 10's three obelisks stand where no shot may fly, so a thin shot (the Mage's
	# Spear, the Ranger's arrow: 0.25) aimed at one is stopped 1.0 to 1.35 tiles from its foot, past its reach (0.25 + 0.8), and
	# struck nothing: 67 of 69 tried fell short (check_pillar_shots.gd). Where a shot is stopped, they are struck as the bells are,
	# by a blow at least PILLAR_WALL wide (0.6 + their own 0.8 reaches 1.4). No switch: a bug mended; nothing looks new)
	if pillars != null and is_instance_valid(pillars):
		pillars.struck(at, maxf(rad, PILLAR_WALL))
const PILLAR_WALL := 0.6


## WHAT MOVE `i` LEAVES where it struck (game.ts wake, leavePatches): the ground of an element behind it, no smaller than a
## tile round; Poison's cloud, no smaller than a tile and a half; Heavy's cracked ground, no smaller than a tile. `frac`: the
## share of the move's hit that the ground and the cloud are sized by.
func _wake(i: int, at: Vector2, rad: float, frac: float, ground := true) -> void:
	if wakes == null or not is_instance_valid(wakes):
		return
	var r: Dictionary = loadout.r(i)
	var from52: int = wakes.list.size()
	# (WORDMELDING: what a melded word behind leaves is its own, its twist and all: wakes.gd; `ground` false: a beam lays its ground
	# along its line, not here)
	if r["zone"] != null and ground:
		wakes.add_ground(r["zone"], i, at, maxf(1.0, rad), ground_hit(i, frac), Melds.ground_of(r), Melds.ground_also(r))
	# (LASTING and FLEETING: what it leaves lasts longer or shorter, Fleeting's doing as much in all)
	if r["cloud"] > 0.0:
		wakes.add_cloud(i, at, maxf(1.5, rad), avg_hit(i, frac) * float(r["cloud"]) * float(r["pace"]), 5.0 * float(r["last"]), Melds.ground_of(r), Melds.ground_also(r))
	# VOLATILE behind: a rune, where it struck, that goes off a moment later (game.ts addRune)
	if r["rune"] > 0.0:
		wakes.add_rune(i, at, 2.0 * float(r["size"]), avg_hit(i, frac) * float(r["rune"]), r["element"], Melds.rune_of(r))
	if r["cracks"] > 0.0:
		wakes.add_cracks(i, at, maxf(1.0, rad), float(r["cracks"]) * float(r["last"]))
	# GUARDING behind: a ward circle (game.ts leavePatches, addPatch 'ward')
	if r["ward"] > 0.0:
		wakes.add_ward(i, at, maxf(1.5, rad), float(Words.data()["guard"]["wardTime"]) * float(r["last"]), r["ward"])
	# (THE 52 DESIGNED MELDS: what each one behind makes of the ground it laid: melds52_rules.gd)
	m52.wake(i, at, rad, from52)
	# THE CITY'S WORDS BEHIND (game.ts leavePatches): Pulling's vortex, Hexing's circle, Stilling's bubble; Splitting's shards; Binding's
	# snare
	var CW: Dictionary = CityWords.C()
	if float(r["vortex"]) > 0.0:
		wakes.add_zone("vortex", i, at, maxf(1.5, rad), float(r["vortex"]) * float(r["last"]), 0.0)
	if float(r["hex_circle"]) > 0.0:
		wakes.add_zone("hex", i, at, maxf(1.5, rad), float(CW["hex"]["circle"]) * float(r["last"]), r["hex_circle"])
	if float(r["bubble"]) > 0.0:
		wakes.add_zone("bubble", i, at, maxf(1.5, rad), float(CW["still"]["bubble"]) * float(r["last"]), r["bubble"])
	if float(r["shards"]) > 0.0:
		city.throw_shards(i, at, frac)
	if float(r["snare"]) > 0.0:
		city.lay_snare(i, at, r["snare"])
	# (THE CITY'S MELDS: what each one behind makes of what was left: meldscity_rules.gd)
	m52.y.wake_city(i, from52)
	# (THE LAST WORDS behind: Piercing's lance down the line; Bleeding's thorns; Culling's reaper's mark)
	last.leaves(i, at, rad, frac)
	# (SMOKING behind: a Smoke Cloud: class_words.gd)
	if cw != null:
		cw.wake(i, at, rad)
	# (UNHOLY behind: a pool of blood: hero_words.gd)
	if hw != null:
		hw.wake(i, at, rad)


## ONE MELEE HIT of move `i` from `from` the way `way` (game.ts strike): the best one before him, nearest and most in front,
## is hit; a move whose words give it a splash strikes every other one round that one, quietly, for the splash's share; then
## what the move leaves, round what it struck. A swing that meets nothing still leaves its wake where the blade passed.
func _strike(i: int, from: Vector2, way: Vector2, frac: float, n := 0, echo := false, base := -1.0) -> void:
	var r: Dictionary = loadout.r(i)
	# (`base`: the move's own reach, a demon's rake's, the battle axe's and the warhammer's: defs.ts SKILLS range; the Warrior's
	# Strike's otherwise)
	var reach: float = (base if base >= 0.0 else strike_reach()) * float(r["size"])
	var front: Array = loadout.wfronts(i)
	_tell({"t": "swing", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "reach": reach, "el": r["element"], "words": front, "n": n, "echo": echo})
	# (THE WARRIOR'S WARHAMMER: Smash comes down on a spot before him, `spot`, striking all on it (no smaller for a word that narrows a
	# blow, wider for one that widens it), each struck knocked back and dazed toward a stun; his tree's Wide Swing sweeps it round the
	# half circle before him instead, as a Cleave is. THE BATTLE AXE: Cleave strikes every enemy in its arc, its arc its own: game.ts
	# strike)
	var sid := loadout.id(i)
	var def: Dictionary = Words.skill(sid)
	var wide: bool = sid == "smash" and has("wideswing")
	var spot := Vector4.ZERO
	var spotted: bool = def.has("spot") and not wide
	var min_dot: float = float(def["arcCos"]) if def.get("arcCos") != null else 0.35
	if spotted:
		var sp: Dictionary = def["spot"]
		var sp_at: float = drawn("spot", float(sp["at"]))
		var c: Vector2 = from + way * sp_at
		# (HIS PICK, 26 Nov 2026, "Hit what's in front (Recommended)", after "the hammer has a weird range to hit from.  like i cant
		# hit something when im standing right next to it": the maul comes down on the nearest enemy in front of him within as far as
		# its spot ever reached, one right beside him too, as a Strike finds its foe; on the spot before him only when there is none)
		if monsters != null:
			var under = monsters.strike_target(from, way, (sp_at + float(sp["r"])) * float(r["size"]), min_dot)
			if under != null:
				c = under.world
		spot = Vector4(c.x, c.y, float(sp["r"]) * maxf(1.0, float(r["size"])), 0.0)
		_tell({"t": "burst", "x": spot.x, "y": spot.y, "r": spot.z + 0.3, "el": r["element"], "style": "land", "words": front, "n": n, "echo": echo})
	var best = null
	var arc: Array = []
	if spotted:
		var bd := INF
		if monsters != null:
			for o in monsters.list:
				if not is_instance_valid(o) or o.dead or o.state == "rise" or monsters.shut_in(o):
					continue
				var d: float = o.world.distance_to(Vector2(spot.x, spot.y))
				if d > spot.z + o.r:
					continue
				arc.append(o)
				if d < bd:
					bd = d
					best = o
		_break_props(i, Vector2(spot.x, spot.y), spot.z + 0.3)
	else:
		best = monsters.strike_target(from, way, reach, min_dot) if monsters != null else null
		_break_props(i, from + way * reach * 0.6, 0.9)
	if best == null:
		var past: Vector2 = Vector2(spot.x, spot.y) if spotted else from + way * reach * 0.75
		if map.open_at(floori(past.x), floori(past.y)):
			_wake(i, past, 1.0, frac)
		return
	var at: Vector2 = best.world
	# (THE SKILL TREES REMADE: Sweeping Cut, the swing cleaves: every enemy in its arc, as the game gathers it, struck as hard; the
	# battle axe's Cleave and the hammer's Wide Swing the same)
	if not spotted and (has("sweepingcut") or def.get("arc", false) or wide):
		for o in monsters.list:
			if not is_instance_valid(o) or o.dead or o == best or o.state == "rise" or monsters.shut_in(o):
				continue
			var d: Vector2 = o.world - from
			var dist := d.length()
			if dist > reach + o.r:
				continue
			var dot := d.dot(way) / dist if dist > 0.01 else 1.0
			if dot < min_dot and dist > 0.9 + o.r:
				continue
			arc.append(o)
	arc.erase(best)
	hit_monster(best, i, frac, false)
	# (THE LAST WORDS: PIERCING in front, the blow goes on through the first, to every enemy in a line behind it)
	if float(r["through"]) > 0.0:
		last.pierce_on(i, best, at, way, frac * float(r["through"]))
	for o in arc:
		if is_instance_valid(o) and not o.dead:
			hit_monster(o, i, frac, true)
	if sid == "smash":
		for o in [best] + arc:
			if is_instance_valid(o) and not o.dead:
				smashed(o, way)
	_landed_on(i)
	if front.has("power"):
		sfx.play("power", -80.0 if preload("res://scripts/bare_film.gd").ON else -6.0)
	else:
		sfx.play("hit", -4.0)
	if front.has("heavy"):
		_tell({"t": "heavy", "x": at.x, "y": at.y, "r": 1.1, "big": false})
	if r["splash"] > 0.0:
		var rad: float = float(r["splash"]) * float(r["size"])
		# (a full-strength splash is an explosion, Flame's and Frost's; Power's is a shock through the ground)
		_tell(_vast_edge(r, rad, {"t": "burst", "x": at.x, "y": at.y, "r": rad, "el": r["element"], "style": "blast" if r["splash_dmg"] >= 1.0 else "shock", "words": front, "n": n, "echo": echo}))
		for o in monsters.list:
			if not is_instance_valid(o) or o.dead or o == best:
				continue
			if o.world.distance_to(at) <= rad + o.r:
				hit_monster(o, i, frac * float(r["splash_dmg"]), true)
	# (THE CITY'S WORDS: PULLING in front drags what it hit, and round it, toward where it struck)
	city.pull_in(i, at, float(r["splash"]) * float(r["size"]) if float(r["splash"]) > 0.0 else 0.0, true)
	_wake(i, at, 1.0, frac)


## AN AREA HIT of move `i`: everything within `rad` of `at` (game.ts blast), `style` the game's name for it ("whirl": a turn
## of the Whirlwind; "land": the Lunge's landing). The first three struck are hit in full; the fourth and those after,
## quietly. `leaves`: whether it leaves what the words behind the move leave. `db`: how loud what it strikes sounds. How many
## it struck.
func _blast(i: int, at: Vector2, rad: float, frac: float, style: String, leaves: bool, db: float, n := 0, echo := false, but: Array = []) -> int:
	var r: Dictionary = loadout.r(i)
	var front: Array = loadout.wfronts(i)
	_tell(_vast_edge(r, rad, {"t": "burst", "x": at.x, "y": at.y, "r": rad, "el": r["element"], "style": style, "words": front, "n": n, "echo": echo}))
	if front.has("power"):
		sfx.play("power", -80.0 if preload("res://scripts/bare_film.gd").ON else -4.0)
	# (Heavy lands out to the blast's edge; a whirlwind's turns are too many for that, its stuns show it)
	if front.has("heavy") and style != "whirl":
		_tell({"t": "heavy", "x": at.x, "y": at.y, "r": rad, "big": true})
	var hits := 0
	if monsters != null:
		for m in monsters.list:
			if not is_instance_valid(m) or m.dead or m.state == "rise" or but.has(m):
				continue
			if m.world.distance_to(at) <= rad + m.r and not monsters.shut_in(m):
				hit_monster(m, i, frac, hits >= 3)
				hits += 1
	# (THE CITY'S WORDS: PULLING in front drags what is within the area toward its middle)
	city.pull_in(i, at, rad, false)
	if hits > 0:
		_landed_on(i)
		# (what it struck sounds by the blow's element)
		sfx.play({"fire": "fire", "frost": "frost", "lightning": "zap"}.get(r["element"], "hit"), db)
	_break_props(i, at, rad)
	if leaves:
		_wake(i, at, rad, frac)
	return hits


## (VAST in front, game.ts vastEdge) What an area of move `r` that lands `rad` wide says of itself: `r0`, where its edge would
## have been without the word (its look cracks the floor there and rolls its dust out to the new edge). Nothing where it does
## not carry it.
func _vast_edge(r: Dictionary, rad: float, told: Dictionary) -> Dictionary:
	if float(r["wide"]) > 1.0:
		told["r0"] = rad / float(r["wide"])
	return told


func heal_flat(n: float) -> void:
	if n > 0.0 and alive:
		life = minf(max_life, life + n * heal_k())


## (game.ts healHero: EVERY WORD ON A DUNGEON, Siphon's poison on him, he heals less) What of a heal reaches him.
## (EVERY WORD ON A DUNGEON's rules, main.gd `_foe`; null where it is off)
func _foe():
	var mm = monsters.main if monsters != null and is_instance_valid(monsters) else null
	var f = mm.get("_foe") if mm != null else null
	return f if f != null and f.on() else null


## (game.ts hurtHero `by`) The monster whose blow it is: its own, or the one whose mark or ground it is.
func _blow_src(src):
	if src != null and is_instance_valid(src) and src.has_method("word_share"):
		return src
	if blow_by != null and is_instance_valid(blow_by) and blow_by.has_method("word_share"):
		return blow_by
	return null


func heal_k() -> float:
	return 1.0 - siphon_less if poison_t > 0.0 and siphon_less > 0.0 else 1.0


func _process(dt: float) -> void:
	_clock += dt
	if _knock_t > 0.0 or held > 0.0:
		# (thrown or dragged is not gone of himself)
		_stood_at = world
	elif world.distance_to(_stood_at) > float(PortalRun.STANDS["within"]):
		_stood_at = world
		_stood_from = _clock
	elif _in_his_great_move():
		# (in the middle of his own: that time does not count)
		_stood_from += dt
	if not scene_on:
		scene_after = maxf(0.0, scene_after - dt)
	# (what is on him runs on `on`: it stands still while a boss's entrance holds him)
	var on := 0.0 if untouched() else dt
	_tails_dt += dt
	if _arrive_t >= 0.0:
		_arrive_t += dt
		if _arrive_t >= _arrive_for:
			_arrive_t = -1.0
	if not _was.is_empty():
		_was["t"] = float(_was["t"]) + dt
		if float(_was["t"]) >= PHASE_OUT:
			_was = {}
		_ghost.queue_redraw()
	_flash = maxf(0.0, _flash - dt)
	_shake = maxf(0.0, _shake - dt)
	_kick = maxf(0.0, _kick - dt * 22.0)
	_slow_t = maxf(0.0, _slow_t - on)
	if bleed_t > 0.0:
		bleed_t = maxf(0.0, bleed_t - on)
	_invuln = maxf(0.0, _invuln - dt)
	if unseen != null:
		unseen.step(dt)
	# (Frenzied: the frenzy makes every wait come round faster: game.ts updateHero)
	_whirl_cd = maxf(0.0, _whirl_cd - dt * cd_pace())
	_lunge_cd = maxf(0.0, _lunge_cd - dt * cd_pace())
	# (THE CITY'S WORDS, on monsters: a curse on him, his waits slowed, rooted, run out)
	hex_t = maxf(0.0, hex_t - on)
	still_t = maxf(0.0, still_t - on)
	root_t = maxf(0.0, root_t - on)
	root_again = maxf(0.0, root_again - on)
	hold_again = maxf(0.0, hold_again - on)
	_run_later(dt)
	# (WORDMELDING: Implode's bursts to come, Fervor's time: melds.gd)
	melds.step(dt)
	m52.step(dt)
	city.step(dt)
	last.step(dt)
	if cw != null:
		cw.step(dt)
	if hw != null:
		hw.step(dt)
	# (a boss far bigger than the picture draws the eye up toward him while he is fought: act3/moth_anew.gd asks for it each frame; asked no more, it goes back)
	look_up = look_up.lerp(look_want, 1.0 - exp(-dt * (look_pace if look_pace > 0.0 else 8.0 + minf(10.0, look_up.distance_to(look_want) * 0.12)))) if look_want != Vector2.ZERO or look_up.length() > 0.5 else Vector2.ZERO
	if look_want != Vector2.ZERO or look_up == Vector2.ZERO:
		look_pace = 0.0 if look_want == Vector2.ZERO else look_pace
	look_want = Vector2.ZERO
	_glide_on(dt)
	if look_zoom != 1.0 or look_zoom_want != 1.0:
		look_zoom = lerpf(look_zoom, look_zoom_want, 1.0 - exp(-dt * (look_zoom_pace if look_zoom_pace > 0.0 else 2.5)))
		if absf(look_zoom - look_zoom_want) < 0.004:
			look_zoom = look_zoom_want
			if look_zoom == 1.0:
				look_zoom_pace = 0.0
		if not scene_on:
			_cam.zoom = Vector2.ONE * look_zoom
		look_zoom_want = 1.0
	_cam.offset = Vector2(0, -24 - look_rise - (_lift - ride_lift - fling_lift)) + lean + look_up.round() + glide.round() - nudged + (Vector2(randf_range(-3, 3), randf_range(-3, 3)) if _shake > 0.0 else Vector2.ZERO)
	# (the Troll Chieftain's jump: the picture goes up with him: chief_anew.gd, 0 with his switch off)
	_cam.offset.y -= ChiefAnew.look_up(self, dt)
	if _kick > 0.3:
		var kv := Vector2(roundf(randf_range(-_kick, _kick)), roundf(randf_range(-_kick, _kick) * 0.6)) * 2.0
		# (KICKED ONE WAY, a boss's entrance (boss_cine.gd `kick`, `down`): the picture thrown down only, the ground toward us; what would have
		# thrown it up throws it sideways instead: as hard as ever)
		if kick_down and kv.y > 0.0:
			kv = Vector2(kv.x + (kv.y if kv.x >= 0.0 else -kv.y), 0.0)
		_cam.offset += kv
	else:
		kick_down = false
	if not alive:
		_down_for += dt
		_sprite.modulate.a = clampf(1.0 - _down_for, 0.0, 1.0)
		# (one whose fall is drawn: the Demon's, heroes/demon.gd)
		if Painted.ON and painted.falls():
			_sprite.modulate.a = Painted.fall_alpha(_down_for, stays_down)
			_show()
		elif kit != null and kit.has_method("fall_alpha"):
			_sprite.modulate.a = kit.fall_alpha(_down_for)
			_show()
		elif Moves.ON and _anew():
			_sprite.modulate.a = Moves.fall_alpha(_down_for, stays_down)
			_show()
		if _down_for >= BACK_AFTER and not stays_down:
			_back()
		return
	life = minf(max_life, life + stats["life_regen"] * dt * heal_k())
	# (DEFENCE IN EVERY TREE: Evasive's while after a roll)
	evasive_t = maxf(0.0, evasive_t - on)
	# (THE THREE DEFENCES: his barrier fills again when nothing has touched him for a while)
	if max_barrier > 0.0:
		# (THE PORTAL RUN, nobody stands still: before a boss who strikes him it does not begin to fill till he has gone a step: portal_run.gd STANDS)
		if not (PortalRun.most > 0.0 and _clock - _boss_struck < PortalRun.STANDS["fight"] and stood_for() > PortalRun.STANDS["big"]):
			_barrier_wait = maxf(0.0, _barrier_wait - dt)
		if _barrier_wait <= 0.0 and barrier < max_barrier:
			# (THE DEMON's far slower: heroes/demon.gd)
			barrier = minf(max_barrier, barrier + max_barrier * BARRIER_FILL * dt * (kit.barrier_fill_k() if cls == "demon" and kit != null else 1.0))
	# (what the monsters' melded words left on him goes with what laid it: game.ts updateHero)
	if poison_t <= 0.0:
		siphon_less = 0.0
		blight_more = 0.0
	if chill_t <= 0.0:
		frostbite_dps = 0.0
	# (his mana comes back, faster when it is what limits his moves: game.ts updateHero, MANA_MODE.regen; in THE PRACTICE ROOM a
	# quarter of it a second besides, so the slow ability can be tried again and again: updatePractice)
	mana = minf(max_mana, mana + mana_regen * (float(Words.data()["manaMode"]["regen"]) if by_mana() else 1.0) * dt)
	if practice:
		mana = minf(max_mana, mana + max_mana * 0.25 * dt)
	_deny_t = maxf(0.0, _deny_t - dt)
	# (his might and his haste run out: game.ts updateHero)
	if might_t > 0.0:
		might_t -= on
		if might_t <= 0.0:
			might = 0.0
	if haste_t > 0.0:
		haste_t -= on
		if haste_t <= 0.0:
			haste = 0.0
	# (the frenzy and his shield run out)
	if frenzy_t > 0.0:
		frenzy_t -= on
		if frenzy_t <= 0.0:
			frenzy_t = 0.0
			frenzy = 0
	# (THE TEN MELDS: the stacks a kill took past the most kept their 5 s)
	if Words.BERSERK_NEW:
		ten_wane(on)
	# (THE WARRIOR'S BATTLE AXE: Red Mist runs out)
	if red_mist_t > 0.0:
		red_mist_t = maxf(0.0, red_mist_t - on)
	if shield_t > 0.0:
		shield_t -= on
		if shield_t <= 0.0:
			shield_t = 0.0
			shield = 0.0
	# (what the monsters' words left on him runs down: game.ts updateHero; THE SKILL TREES REMADE: Resolute, nothing slows him)
	if chill_t > 0.0:
		chill_t = 0.0 if has("resolute") or unstoppable() else chill_t - on
	# (ACT 2, THE HUSH: his words come back as it runs out: game.ts update)
	if hush_t > 0.0:
		hush_t = maxf(0.0, hush_t - on)
		if hush_t == 0.0:
			loadout.set_hushed(false)
	# (a button of his locked: its time, and no longer; and what is asked of it goes for nothing)
	_shut_step(dt, on)
	# (a word of his struck out: its time, and no longer)
	word_back += on
	if loadout.struck != null:
		word_t -= on
		word_age += on
		if word_t <= 0.0:
			word_home()
	if shock_t > 0.0:
		shock_t -= on
	if burn_t > 0.0:
		burn_t -= on
	if poison_t > 0.0:
		poison_t -= on
	_worse_sweep()
	_t += dt
	var keys := Vector2.ZERO if scene_pace > 0.0 else Input.get_vector("move_left", "move_right", "move_up", "move_down")
	# (TWO KEYS TOGETHER WALK ALONG THE HALLWAYS: his “wasd controls dont follow the hallways perfectly so going northwest is
	# slightly off when pressing a+w”, 28 Nov 2026. A+W was the screen's own 45 degrees, steeper than the floor's lines (two
	# across to one up on the screen), so he drifted into the wall; now each pair of keys is the floor's own line, the way the
	# hallways run: W+A and S+D along one, W+D and S+A along the other. One key alone, and a stick, as they were)
	if keys.x != 0.0 and keys.y != 0.0 and absf(absf(keys.x) - absf(keys.y)) < 0.01:
		keys = Vector2(signf(keys.x) * 2.0, signf(keys.y)).normalized() * keys.length()
	var d := keys + auto_dir
	var way := Iso.screen_dir_to_world(d)
	# (RIDING THE TOWN'S CAGE, and stepping out of it: he goes only where its film takes him, whatever a stick says: ride_way)
	if _riding:
		way = ride_way
	# (HOOKED by the Chained One: he cannot walk or dodge, he goes where he is dragged; he may strike still)
	var hooked := held > 0.0
	if hooked:
		held = maxf(0.0, held - dt)
		way = Vector2.ZERO
	# (frozen no longer than he is held: let go, the ice is gone with it)
	frozen_t = minf(maxf(0.0, frozen_t - dt), held)

	# (THREE RINGS THAT CHANGE THE HOLD: a press of the hold, with a word in a ring he wears, is the ring's move: hold_rings.gd)
	if HoldRings.ON:
		if rings == null and uniques != null and uniques.loot != null:
			rings = HoldRings.new()
			rings.h = self
			rings.loot = uniques.loot
			rings.main = uniques.main
			add_child(rings)
		if rings != null:
			rings.step(dt)
	elif ring_lock:
		ring_lock = false
	# SWIPE+HOLD, ON: Space let go quickly a roll, held the swipe move (swipe_hold.gd Press); THE PLAIN ROLL, every class's, from level
	# 1, before his moves: while he rolls it is all he does, what he has sent flying going on (roll.gd)
	if SwipeHold.on:
		if roll == null:
			roll = Roll.of(self)
			roll.make_fx()
		match _space.step(Input.is_action_pressed("lunge") and scene_pace <= 0.0 and shut_i != 2, dt):
			"roll":
				auto_roll = world + (way.normalized() if way != Vector2.ZERO else (_pointer(way, Roll.ROLL["range"]) - world).normalized()) * Roll.ROLL["range"]
			"move":
				if Aimed.ON:
					aim_hold.start(_pointer(way, 6.0) - world, "keys", _pointer(way, 6.0).distance_to(world))
				else:
					auto_lunge = _pointer(way, float(Words.skill(loadout.id(2)).get("range", LUNGE["range"])))
		# (HIS BIG MOVE: Space kept down, the mouse aims; let go, it lets go)
		if aim_hold.held and aim_hold.src == "keys":
			if Input.is_action_pressed("lunge") and scene_pace <= 0.0:
				var to_mouse := _pointer(way, 6.0) - world
				aim_hold.aim(to_mouse, -1.0, to_mouse.length())
			else:
				aim_hold.let_go()
		# (A HOLD BEGUN, by any hand: his big move if he has one; else his old swipe move, the way it aims)
		if aim_hold.began and not Aimed.has_move(self):
			aim_hold.began = false
			aim_hold.let_go()
			auto_lunge = world + aim_hold.dir * float(Words.skill(loadout.id(2)).get("range", LUNGE["range"]))
		if big != null or Aimed.ON:
			big = Aimed.of(self, big)
		if big != null and not roll.busy():
			var all_of_him: bool = big.step(dt, hooked, way)
			if big.active():
				auto_roll = Vector2.INF
				auto_lunge = Vector2.INF
			if all_of_him:
				if _knock_t > 0.0 and big.held():
					_slide(_knock * (minf(dt, _knock_t) / 0.12))
					_knock_t -= dt
				if kit != null:
					kit._tick(dt)
				_place()
				_show()
				queue_redraw()
				return
		if roll.step(dt, way, hooked):
			if kit != null:
				kit._tick(dt)
			_place()
			_show()
			queue_redraw()
			return
	elif roll != null and (roll.busy() or not roll.ghosts.is_empty()):
		roll.mv = {}
		roll.ghosts = []

	# ANY OTHER CLASS: his moves made by his kit; true while what he does is all he does (a roll, a warp)
	if kit != null:
		# (HIS BIG MOVE held while he walks: only the kit's waits run; its own moves are held off till it is over)
		if big != null and big.active():
			kit._tick(dt)
		elif kit.step(dt, way, hooked):
			_place()
			_show()
			queue_redraw()
			return
	else:
		# THE LUNGE: whatever he is doing, it breaks off (useEvasive), and he is in the air till he lands
		var lunge_at := auto_lunge
		auto_lunge = Vector2.INF
		if Input.is_action_just_pressed("lunge") and scene_pace <= 0.0 and not SwipeHold.on:
			lunge_at = _pointer(way, LUNGE["range"])
		if lunge_at != Vector2.INF and _lunge_cd <= 0.0 and _act != "lunge" and not hooked and answers(2):
			if mana < mana_of(2):
				no_mana()
			else:
				_begin_lunge(lunge_at)
		if _act == "lunge":
			_fly(dt)
			_place()
			_show()
			queue_redraw()
			return

	# (knocked: carried the way he was struck over 0.12 s, walls stopping him: game.ts knockHero, his `step`)
	if _knock_t > 0.0:
		_slide(_knock * (minf(dt, _knock_t) / 0.12))
		_knock_t -= dt

	var slow := 1.0
	var can_walk := _act == ""
	var whirl_held := false
	if kit != null:
		# (his kit's moves: he walks through them, slowed a moment as each begins, as the game has every hero: updateHero)
		can_walk = not hooked
		slow = kit.walk_slow()
		if big != null and big.active():
			slow *= big.walk()
	else:
		var strike_asked := shut_i != 0 and ((Input.is_action_just_pressed("attack") and scene_pace <= 0.0 and Engine.get_process_frames() != click_dropped_frame) or auto_attack)
		whirl_held = (Input.is_action_pressed("whirl") and scene_pace <= 0.0) or auto_whirl
		auto_attack = false
		if not answers(1) or ring_lock:
			whirl_held = false
		if whirl_held and _whirl_cd <= 0.0 and (_act == "" or (_act == "strike" and _landed)) and mana < mana_to_begin(1):
			if Input.is_action_just_pressed("whirl") or auto_whirl:
				no_mana()
		elif whirl_held and _whirl_cd <= 0.0 and (_act == "" or (_act == "strike" and _landed)):
			if loadout.id(1) == "whirl":
				_begin_whirl1()
			else:
				_begin_whirl()
		# (a Strike no sooner after the last was begun than his blows a second allow, whether he still stands in the last one or
		# has walked out of it: game.ts useBasic, `swingT`)
		elif strike_asked and ((_act == "" and _clock - _last_swing >= 1.0 / rate()) or (_act == "strike" and _act_t >= 1.0 / rate())):
			_begin_strike()
		can_walk = _act == ""
	if _act != "":
		_act_t += dt
	match _act:
		"strike":
			if not _landed and _act_t >= _strike_windup():
				_land_strike()
			# (THE WARRIOR MOVES ANEW: a cut is over when today's swing in its place is; its way home is seen while he stands)
			var cut_new := Moves.ON and _anew()
			var done := (_strike_frame() if Words.ATTACK_SPEED else int(_t * CLIP_FPS)) >= (moves.ends if cut_new else art.count(_side, _list))
			if done or (_landed and _act_t >= _strike_windup() + _strike_follow() and way != Vector2.ZERO):
				if cut_new and way == Vector2.ZERO:
					_t = float(_strike_frame()) / CLIP_FPS
					_landing = true
				_end_act()
				can_walk = true
		"whirl":
			_spin(dt, whirl_held)
			# (he walks on while he spins, at 90%, not turning to his way: he is turning on the spot)
			can_walk = true
			slow = WHIRL["walk"]
		"whirl1":
			# (ATTACK SPEED: the one spin played at his pace, its cut and its follow-through sooner; _spin_k 1 with the switch off)
			if not _landed and _act_t >= WHIRL1["hit"] / _spin_k:
				_land_whirl1()
			if _act_t >= (WHIRL1["hit"] + WHIRL1["follow"]) / _spin_k:
				_end_act()
				can_walk = true
				# (THE WARRIOR MOVES ANEW: he catches himself, if he stands: any step or move cuts it)
				if Moves.ON and _anew():
					_t = _act_t * _spin_k
					_landing = true

	if kit != null:
		kit.walked_way = way if can_walk else Vector2.ZERO
	if can_walk and way != Vector2.ZERO:
		if _act == "" and (kit == null or kit.turns_to_walk()) and not (big != null and big.active()):
			_turn(way)
		var was := world
		var walk_was := world
		# (his pace: his own, his gear's, his haste while it lasts, a chill and the rime: game.ts walkPace)
		_slide(way * walk_pace() * slow * dt * (scene_pace if scene_pace > 0.0 else 1.0))
		walked += world.distance_to(walk_was)
		# (the Lockdown's bars, standing, keep him on his side of them as he walks: action_f1.ts cageHero)
		if monsters != null and monsters.perils != null:
			world = monsters.perils.cage(was, world, RADIUS)
		_landing = false
		if _act == "":
			_set_list(BakedHero.WALK)
		_step_in -= dt
		if _step_in <= 0.0:
			_step_in = STEP_EVERY
			var stp := step_sound()
			# (the new Necromancer glides: heroes/necromancer.gd hem_for)
			var own_: Array = kit.hem_for(stp) if kit != null and kit.has_method("hem_for") else []
			if own_.is_empty():
				sfx.play(stp, -8.0 + float(STEP_DB.get(stp, 0.0)) + preload("res://scripts/fight_mix.gd").steps_db(monsters))
			else:
				sfx.play(own_[0], own_[1])
				_step_in = own_[2]
	elif _act == "":
		_step_in = 0.0
		if _landing and int(_t * CLIP_FPS) < art.count(_side, _list if Moves.ON and _anew() else LAND_LIST):
			pass
		else:
			_landing = false
			_set_list(BakedHero.IDLE)
	_place()
	_show()
	queue_redraw()


# --- Strike ---

func _begin_strike() -> void:
	_aim_at_foe()
	# (his voice, now and then, as he attacks: game.ts begin, engine/audio.ts heroVoice)
	sfx.voice(cls, "attack")
	var recent := _clock - _last_swing <= 1.0 / rate() + STRIKE["combo"]
	var combo := recent and not _combo_next
	_combo_next = combo
	# (UNIQUE ITEMS: the Windcutter, Strikes in a row counted: one that follows the last soon enough: uniques.gd)
	if uniques != null:
		uniques.struck_on(recent)
	_last_swing = _clock
	# (CHARGING in front: the lunge first: class_words.gd)
	if cw != null:
		cw.begin(0, world + face * 2.0)
	var held_on := _act == "strike" or (_landing and _list in Moves.CUTS and int(_t * CLIP_FPS) < 32)
	_start(BakedHero.ATTACK2 if combo and art.count(_side, BakedHero.ATTACK2) > 0 else BakedHero.ATTACK, "strike")
	var stood := world
	_slide(face * STRIKE["step"])
	# (THE WARRIOR MOVES ANEW: which of the three cuts is seen; it changes nothing of what it does)
	if Moves.ON and _anew():
		moves.ends = Moves.TODAY[1 if _list == BakedHero.ATTACK2 else 0]
		# (THE HEROES FIRST: his three go on though he walked between them, as the axe's and the maul's do)
		_list = moves.strike(held_on or (recent and First.on(cls) and first != null))
		moves.step = Iso.to_screen(world.x, world.y) - Iso.to_screen(stood.x, stood.y)


## The blow lands (game.ts release, deliver): its words told, the hit made from where he has got to, the way he faces
## (_strike), and then what a use of it gives him (Swift behind: his haste).
func _land_strike() -> void:
	_landed = true
	sfx.play("swing", -6.0)
	uses[0] += 1
	_deliver_strike(world, face, 1.0, true)
	# (UNIQUE ITEMS: the Windcutter, every third Strike in a row sends a blade of wind on ahead)
	if uniques != null:
		uniques.strike_landed()


## STRIKE MADE (game.ts deliver, a melee move): from `from` the way `way`, `frac` of it. TWIN in front: two blows, each for its
## share, the second a moment after the first from wherever he has got to. Made in earnest (`primary`), what a use of it gives
## him (_boons); and TWIN behind, "of Echoes": a phantom makes it again from where it was made, a moment later, for its share
## (not primary: no boons, no echo of an echo).
func _deliver_strike(from: Vector2, way: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = loadout.r(0)
	var each: float = frac * float(r["count_dmg"])
	var echo := not primary
	_cast(0, "melee", from, way, echo)
	if primary:
		_time_word_sound(0)
	for k in int(r["count"]):
		if k == 0:
			_strike(0, from, way, each * m52.blow(0, 0), 0, echo)
		else:
			_after(0.13 * k * m52.gap_k(0), func() -> void: _strike(0, from if echo else world, way, each * m52.blow(0, k), k, echo))
	if primary:
		_boons(0)
		if r["echo"] > 0.0:
			var delay: float = float(Words.data()["echo"]["delay"]) * m52.echo_k(0)
			# (Twin II behind: it repeats twice, the second weaker again)
			if int(r.get("echo_n", 1)) >= 2:
				_after(delay * 2.0, func() -> void: _deliver_strike(from, way, frac * float(loadout.r(0)["echo"]) * float(loadout.r(0)["echo"]), false))
			_tell({"t": "echo", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "kind": "melee", "delay": delay})
			_after(delay, func() -> void: _deliver_strike(from, way, frac * float(loadout.r(0)["echo"]), false))
		# (THE LAST WORDS: Surging's shockwave, Mirroring's reflection and its mirrors)
		last.cast(0, from, way, frac, func(at: Vector2, w: Vector2, f: float) -> void: _deliver_strike(at, w, f, false))


# --- Whirl ---

## The Whirlwind as it is held (game.ts Hero.channel, for the three's looks: fx_words10.gd): {skill: 1, t: how long it has
## spun}, or {} while none is held (its wind-up, its follow-through once let go, and any other time).
func channel() -> Dictionary:
	if _act == "whirl" and _spun >= 0.0 and not _landed:
		return {"skill": 1, "t": _spun}
	return {}


## THE ONE-SPIN WHIRL begun (game.ts useHold, a burst): its wait and its mana now, his whirlwind's picture to go round once.
func _begin_whirl1() -> void:
	sfx.voice(cls, "attack")
	if uniques != null:
		uniques.uq["strikes"] = 0
	var r: Dictionary = loadout.r(1)
	_whirl_cd = float(r["cooldown"])
	_whirl_full = _whirl_cd
	mana -= mana_of(1)
	_landed = false
	_turn_k = 1.0
	_spin_k = play_pace(1)
	if cw != null:
		cw.begin(1, world + face * 2.0)
	_start(WHIRL_LIST, "whirl1")
	moves.turn_begins(_side)


## (UNIQUE ITEMS, Pirouette with the free roll: heroes/big/warrior.gd) The one spin for nothing: no wait of its own begun, no mana; `k` times as hard.
var _turn_k := 1.0
func free_turn(k: float) -> void:
	_landed = false
	_turn_k = k
	_spin_k = play_pace(1)
	_start(WHIRL_LIST, "whirl1")
	moves.turn_begins(_side)


## Its cut (game.ts deliver, kind burst; blast): everything within its radius round him struck, as its words make it (TWIN: twice,
## the second a moment later; "of Echoes": a phantom's spin again from where he stood); the screen shaken; what the words behind it
## leave, left round him.
func _land_whirl1() -> void:
	_landed = true
	uses[1] += 1
	_time_word_sound(1)
	_cast(1, "burst", world, face)
	_boons(1)
	kick(float(WHIRL1["kick"]))
	sfx.play("whirl", -2.0)
	_whirl1_cut(world, _turn_k, false)
	var r: Dictionary = loadout.r(1)
	if float(r["echo"]) > 0.0:
		var at := world
		_echo_of(1, "burst", at, face, func() -> void: _whirl1_cut(at, float(loadout.r(1)["echo"]), true))
	# (THE LAST WORDS: Surging's shockwave, Mirroring's reflection and its mirrors, as game.ts deliver has them; the Strike alone had
	# them: the bug hunt's fifth round, 25 Nov 2026)
	last.cast(1, world, face, 1.0, func(p: Vector2, _w: Vector2, f: float) -> void: _whirl1_cut(p, f, true))


func _whirl1_cut(at: Vector2, frac: float, echo: bool) -> void:
	var r: Dictionary = loadout.r(1)
	var each: float = frac * float(r["count_dmg"])
	var rad: float = drawn("whirl", float(Words.skill("whirl")["radius"])) * float(r["size"])
	for k in int(r["count"]):
		if k == 0:
			_blast(1, at, rad, each, "slam", true, -6.0, 0, echo)
		else:
			_after(float(WHIRL1["twin"]) * k * m52.gap_k(1), func() -> void: _blast(1, at if echo else world, rad * 1.15, each * m52.blow(1, k), "slam", false, -8.0, k, echo))


func _begin_whirl() -> void:
	sfx.voice(cls, "attack")
	if uniques != null:
		uniques.uq["strikes"] = 0
	_whirl_cd = float(loadout.r(1)["cooldown"])
	_whirl_full = _whirl_cd
	_bites = 0
	_next_bite = 0.0
	_spun = -1.0
	_whirl_wake = 0.0
	# (ATTACK SPEED: the pace it is played at, held as it began: the same cuts closer together, over sooner)
	_spin_k = play_pace(1)
	if cw != null:
		cw.begin(1, world + face * 2.0)
	_start(WHIRL_LIST, "whirl")
	moves.turn_begins(_side)


## game.ts updateChannel: is it over (let go after its first cut, or run its length)? then its cut, if one is due; then
## time passes; he turns on the spot. Over, its wait is all of it after a whole length, less after a shorter one.
## Its cut (channelBite): all within its radius, as its words make it, struck (_blast); what the words behind it leave, it
## leaves round him by its first cut and by the first cut after each second it has gone on (TUNE.channelWake).
func _spin(dt: float, held: bool) -> void:
	# (LASTING and FLEETING: held longer or shorter; Fleeting's turns coming faster, as many in all)
	var r1: Dictionary = loadout.r(1)
	# (ATTACK SPEED: a move that lasts a set time keeps its whole time, and his pace as it began adds cuts within it; its wind-up and
	# follow-through over his pace. His words, 30 Nov 2026, by 13:07: “Whirlwind is a duration move.  So it still needs to run for the
	# entire duration of the spin.  But attack speed increases the rate of hits in the whirlwind.” _spin_k 1 with the switch off)
	var length: float = WHIRL["channel"] * float(r1["last"])
	var tick: float = WHIRL["tick"] / float(r1["pace"]) / _spin_k
	var follow: float = WHIRL["follow"] / _spin_k
	# (UNIQUE ITEMS: Millstone, Whirlwind has no time limit: he spins for as long as he holds)
	var endless: bool = uniques != null and uniques.wears("millstone")
	if _spun >= 0.0 and _spun >= length + follow and (_landed or not endless):
		_end_act()
		return
	if _act_t < WHIRL["windup"] / _spin_k:
		return
	if _spun < 0.0:
		# (it begins: its words told, and what a use of it gives him given once, now: game.ts beginChannel)
		_spun = 0.0
		uses[1] += 1
		_time_word_sound(1)
		_cast(1, "whirl", world, face)
		_boons(1)
		# (THE LAST WORDS, once a spin as its boons are: its reflection, and the mirrors', one turn of it where they stand; MIRROR_STANDS,
		# words.gd: the Mirror makes each cut again as it lands, below)
		last.cast(1, world, face, 1.0, func(p: Vector2, _w: Vector2, f: float) -> void: _whirl1_cut(p, f, true), true)
	if _landed:
		# (let go: the rest of its follow-through, standing out of the spin)
		_spun += dt
		if _spun >= _stopped_at + follow:
			_end_act()
			if Moves.ON and _anew():
				_t = Moves.CATCH / CLIP_FPS
				_landing = true
		return
	# (ABILITIES: MANA: it goes on while he has the mana for it, paid as it goes: game.ts updateChannel)
	var by_m: bool = float(r1["mana"]) > 0.0
	if _bites > 0 and (not held or (mana <= 0.0 if by_m else _spun >= length - 1e-6 and not endless)):
		_end_channel(true)
		return
	if _next_bite <= 1e-9:
		var leaves := _spun >= _whirl_wake - 1e-9
		if leaves:
			_whirl_wake += WHIRL["wake"]
		_bite(world, face, 1.0, false, leaves)
		# (MIRROR_STANDS, words.gd: the Mirror makes the cut again)
		last.mirror_cut(world, face, func(p: Vector2, w: Vector2, f: float) -> void: _bite(p, w, f, true, false))
		_bites += 1
		_next_bite += tick
	_spun += dt
	_next_bite -= dt
	if by_m and length > 0.0:
		mana = maxf(0.0, mana - mana_of(1) / length * dt)
	var a := atan2(face.y, face.x) + WHIRL["spin"] * TAU * dt * _spin_k
	face = Vector2(cos(a), sin(a))


## The Whirlwind is over (game.ts endChannel: let go, run its length, or broken off by his Lunge): its wait begins, all of it
## after a whole length, less after a shorter one (never less than 35% of it). `echoes`: TWIN behind, "of Echoes", a phantom
## carries it on for a moment from where it stopped, its turns for the word's share.
func _end_channel(echoes: bool) -> void:
	var r: Dictionary = loadout.r(1)
	var length: float = WHIRL["channel"] * float(r["last"])
	_landed = true
	_stopped_at = _spun
	var k := clampf(_spun / length, WHIRL["min_cool"], 1.0)
	# (when mana is the limit the wait is only a moment, whatever the length)
	_whirl_cd = float(r["cooldown"]) if float(r["mana"]) > 0.0 else float(r["cooldown"]) * k
	_whirl_full = _whirl_cd
	if echoes and float(r["echo"]) > 0.0 and _bites > 0:
		var at := world
		var way := face
		var E: Dictionary = Words.data()["echo"]
		_tell({"t": "echo", "x": at.x, "y": at.y, "dx": way.x, "dy": way.y, "kind": "whirl", "delay": E["delay"]})
		_after(float(E["delay"]), func() -> void: _cast(1, "whirl", at, way, true))
		for n in int(E["bites"]):
			_after(float(E["delay"]) + n * WHIRL["tick"], func() -> void: _bite(at, way, float(loadout.r(1)["echo"]), true, false))


## One turn of the Whirlwind (game.ts channelBite): all within its radius, from `at`, struck for `frac` of it (TWIN in front:
## twice, each for its share, the second a moment after the first from wherever he has got to); `leaves`: this turn leaves
## what the words behind it leave. `echo`: a phantom's.
func _bite(at: Vector2, way: Vector2, frac: float, echo: bool, leaves: bool) -> void:
	# (FINISHER in front of Whirlwind: every third turn cuts again, the draft's: class_words.gd)
	if not echo and cw != null:
		cw.cast(1)
	var r: Dictionary = loadout.r(1)
	var each: float = frac * float(r["count_dmg"])
	var rad: float = drawn("whirl", WHIRL["radius"]) * float(r["size"])
	sfx.play("whirl", linear_to_db(0.35 / 0.6) - 6.0 if echo else -6.0)
	for k in int(r["count"]):
		if k == 0:
			_blast(1, at, rad, each, "whirl", leaves, -8.0, 0, echo)
		else:
			_after(0.12 * k * m52.gap_k(1), func() -> void: _blast(1, at if echo else world, rad, each * m52.blow(1, k), "whirl", false, -8.0, k, echo))


# --- Lunge ---

## Where the pointer means him to go, in tiles: the mouse's point on the floor; or, if the mouse is on him or there is no
## mouse, as far as `reach` the way he goes (or faces).
func _pointer(way: Vector2, reach: float) -> Vector2:
	var at := Iso.to_world(get_global_mouse_position())
	if Input.get_connected_joypads().size() > 0 and Input.get_joy_axis(0, JOY_AXIS_LEFT_X) != 0.0:
		at = world
	if at.distance_to(world) < 0.9:
		var dir := way if way != Vector2.ZERO else face
		at = world + dir * reach
	return at


## game.ts useEvasive and reachPoint: no further than 6 tiles, stepped back 0.2 at a time till the spot is open floor in
## sight of him; less than half a tile and there is no room.
func _begin_lunge(target: Vector2) -> void:
	var to := target - world
	# (THE HIGH CITY'S RUNES MELDED: Rush behind, his dodge twice as far: mh_surge.gd)
	var far: float = last.high.surge.dodge_far()
	var dist := minf(to.length() * far, LUNGE["range"] * far)
	if dist < 0.01:
		return
	var dir := to / to.length()
	var land := Vector2.INF
	while dist >= 0.5:
		var p := world + dir * dist
		if _clear(p.x, p.y) and (monsters == null or monsters.sees(world, p)):
			land = p
			break
		dist -= 0.2
	if land == Vector2.INF:
		return
	# (a Strike it breaks off before its blow has landed costs nothing, not even its turn: useEvasive, `swingT = 0`)
	if _act == "strike" and not _landed:
		_last_swing = -10.0
	# (a Whirlwind it breaks off ends there, and its wait begins; and "of Echoes" carries it on: useEvasive, endChannel(true))
	if _act == "whirl" and not _landed and _spun >= 0.0:
		_end_channel(true)
	uses[2] += 1
	_end_act()
	_combo_next = false
	if uniques != null:
		uniques.uq["strikes"] = 0
	_turn(dir)
	# (THE HIGH CITY'S RUNES MELDED: Spark behind, his dodge back a third sooner: mh_surge.gd)
	_lunge_cd = float(loadout.r(2)["cooldown"]) * last.high.surge.dodge_cd_k()
	_lunge_full = _lunge_cd
	mana -= mana_of(2)
	_lunge = {"from": world, "to": land, "dur": 0.26 + dist * 0.03}
	_act = "lunge"
	_act_t = 0.0
	_list = LEAP_LIST
	_t = 0.0
	sfx.play("dodge", -4.0)
	# (its words told, and what a use of it gives him given as the move begins: game.ts useEvasive)
	_cast(2, "leap", world, dir)
	_boons(2)
	_time_word_sound(2)
	# (THE LAST WORDS: SURGING behind any of his moves, his dodge releases a surge where it begins)
	last.dodge_surge(world)
	sfx.play("lunge", -6.0)


func _fly(dt: float) -> void:
	_act_t += dt
	if move_safe():
		_invuln = maxf(_invuln, LUNGE["invuln"])
	var k := clampf(_act_t / _lunge["dur"], 0.0, 1.0)
	world = _lunge["from"].lerp(_lunge["to"], k)
	# (THE SKILL TREES REMADE: Drilled Lunge, every enemy he passes on the way struck: game.ts lungeThrough)
	if has("drilledleap"):
		_lunge_through()
	if k >= 1.0:
		# (landing, game.ts land: a blow all round the point a tile before him, as its words make it, which leaves there what
		# the words behind it leave; then his landing, if he stands)
		sfx.play("slam", -4.0)
		_shake = 0.15
		# (TWIN in front: a second shock a moment later, a little wider; "of Echoes": a weaker one a moment after that)
		var r2: Dictionary = loadout.r(2)
		var at: Vector2 = world + face * LUNGE["ahead"]
		var rad: float = LUNGE["radius"] * float(r2["size"])
		var each: float = r2["count_dmg"]
		# (TALENTS_TRUE: with Drilled Lunge, whom he has struck on the way his landing does not strike again)
		var met: Array = []
		if TalentsTrue.TALENTS_TRUE and has("drilledleap"):
			met = monsters.list.filter(func(m): return is_instance_valid(m) and (_lunge.get("hit", []) as Array).has(m.id))
		for n in int(r2["count"]):
			if n == 0:
				_blast(2, at, rad, each, "land", true, -4.0, 0, false, met)
			else:
				_after(0.28 * n, func() -> void: _blast(2, at, rad * 1.15, each, "land", false, -4.0, n))
		if float(r2["echo"]) > 0.0:
			_echo_of(2, "leap", at, face, func() -> void: _blast(2, at, rad, float(loadout.r(2)["count_dmg"]) * float(loadout.r(2)["echo"]), "land", false, -4.0, 0, true))
		# (THE LAST WORDS on his landing: its reflection, and the mirrors', a landing's blow where they stand)
		last.cast(2, at, face, 1.0, func(p: Vector2, _w: Vector2, f: float) -> void: _blast(2, p, rad, float(loadout.r(2)["count_dmg"]) * f, "land", false, -4.0, 0, true))
		_act = ""
		_landing = true
		_list = LAND_LIST
		_t = 0.0
		# (THE HIGH CITY'S RUNES MELDED: Rush, Tremor, Seismic and Bastion behind, his landing: mh_surge.gd)
		last.high.surge.landed(world)
		# (UNIQUE ITEMS: the Pivot, Lunge ends in a free turn of Whirlwind where he lands)
		if uniques != null and uniques.wears("pivot") and Words.move_open(1, int(stats["level"])) and str(Words.skill(loadout.id(1)).get("kind", "")) == "whirl":
			var P: Dictionary = uniques.ut["pivot"]
			_tell({"t": "unique", "id": "pivot", "what": "turn", "x": world.x, "y": world.y, "secs": float(P["gap"]) * float(P["cuts"])})
			uniques._say({"id": "pivot", "what": "turn"})
			for n in int(P["cuts"]):
				_after(float(P["gap"]) * n, func() -> void: _bite(world, face, 1.0, false, n == 0))


# --- the rest ---

## A blow made from the keys goes at the nearest monster awake close by; with the mouse, where it points.
func _aim_at_foe() -> void:
	# (on a phone: where the aim help, the thumb or his facing put it: touch.gd)
	if touch_aim.has(0):
		var tt: Vector2 = touch_aim[0] - world
		if tt.length() > 0.01:
			_turn(tt.normalized())
		return
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
		var to := Iso.to_world(get_global_mouse_position()) - world
		if to.length() > 0.01:
			_turn(to.normalized())
	elif monsters != null:
		var m = monsters.nearest(world, AIM_REACH)
		if m != null:
			_turn((m.world - world).normalized())


func _start(list: int, act: String) -> void:
	_act = act
	_act_t = 0.0
	_landed = false
	_list = list
	_t = 0.0
	_landing = false


func _end_act() -> void:
	_act = ""
	_landed = false


## Knocked `dist` tiles the way `way` (a unit vector on the floor).
func knock(way: Vector2, dist: float) -> void:
	if _shrugs():
		return
	# (THE SKILL TREES REMADE: Resolute, nothing knocks him back, nor drags him: game.ts knockHero, pullHero)
	# (UNIQUE ITEMS: The Standing Stone, nothing shoves him while he stands still)
	if _act == "lunge" or has("resolute") or (uniques != null and uniques.rooted()) or m52.planted():
		return
	# (THE SIX NEW HEROES: the Cleric in a swing, the Spellslinger dancing: heroes/six_kit.gd)
	if kit != null and kit.has_method("firm") and kit.firm():
		return
	# (HIS BIG MOVE, one he braces himself for: nothing knocks him back: aimed_move.gd)
	if big != null and big.braced():
		return
	# (DEFENCE IN EVERY TREE: Hellhide, nothing knocks the demon back: heroes/warlock.gd)
	if kit != null and kit.has_method("hellhide") and kit.hellhide():
		return
	_knock = way * dist
	_knock_t = 0.12


func shake() -> void:
	_shake = 0.18


## Slowed for `secs` by `by` (a share of his pace): the Shade's rime while he stands in it (game/action_f2.ts).
func chill(secs: float, by: float) -> void:
	if _shrugs():
		return
	# (THE SKILL TREES REMADE: Resolute, nothing slows him)
	if has("resolute"):
		return
	_slow_by = maxf(_slow_by if _slow_t > 0.0 else 0.0, by)
	_slow_t = maxf(_slow_t, secs)


## The screen kicked `amount` game pixels (render/fx.ts: fx.shake = max(fx.shake, amount)).
func kick(amount: float) -> void:
	# (what lands hard is felt in the hand too: hit_buzz.gd thump)
	preload("res://scripts/hit_buzz.gd").thump(amount, _kick)
	_kick = maxf(_kick, amount)


## Whether a boss's entrance holds him, or has only now let him go (scene_safe.gd): then nothing hurts him, and nothing shows it.
func untouched() -> bool:
	return scene_on or scene_after > 0.0


## A plain blow, with no words: less his armour, or `raw`, before it (a trap's share of his life: game.ts stepSpikes, a dart).
func hurt(dmg: float, raw := false) -> void:
	hurt_by(dmg, "phys", [], {}, null, Vector2.INF, raw)


## How much his armour takes of the plain part of a blow (stats.ts armorReduction: armour / (armour + 40 + 20 a floor), at
## most 75%; the floor is never less than the first: game.ts `Math.max(1, this.power)`).
func armour_cut(ignored := 0.0) -> float:
	# (PRECISE, on a monster: its blows find the gaps in his armour, so much of it as if it were not there)
	# (THE FIFTEEN OF THE THREE DEFENCES: Workhardened, more armour for each blow lately taken)
	var a: float = stats.get("armor", 0.0) * (1.0 - ignored) * (uniques.armour_k() if uniques != null else 1.0)
	# (DEFENCE IN EVERY TREE: Thick Skin, Bulwark, Hellhide)
	a *= _talent_armour()
	if a <= 0.0:
		return 0.0
	return minf(0.75, a / (a + 40.0 + 20.0 * maxf(1.0, _power_depth())))


## What he withstands of an element, % (his gear's, capped: loot.gd derive): Flame, Frost; anything else not plain, Lightning's.
func resist(el: String) -> float:
	match el:
		"fire":
			return stats.get("res_fire", 0.0)
		"frost":
			return stats.get("res_frost", 0.0)
		"poison":
			return stats.get("res_poison", 0.0)
	return stats.get("res_light", 0.0)


## A BLOW ON HIM (game.ts hurtHero, step by step): `raw` before what he withstands, of element `el`, carrying `words`; `half`,
## a pack's minion's {words: its leader's it has at half, base: its kind's own element} (none given: read off `src`, the
## monster whose own blow it is); `from`, where a blow that has no monster behind it came from (a shot, a mark): the way
## Heavy knocks him. `bare`: before his armour (a trap's).
##   Nothing, in the air of his Lunge or while nothing harms him.
##   How much of each word's power it has: a minion's of its leader's words half; and where the word that made it Flame, Frost
##     or Lightning is one of those, only half the blow is of that element, the rest of the minion's own.
##   Its harm: its plain part less his armour, the others less what he withstands of each; a fifth more while he is shocked;
##     a whole number, 1 at least. HEAVY knocks him back a step (a minion's, half a step).
##   Then what it leaves: POISON, most of the blow again over 4 s, less what he withstands of poison, as hard as the harder of
##     what he has and this; each element of it: FLAME burns (three tenths of it over 3 s, a minion's half of Flame half as
##     hard), FROST chills (three tenths, for 2 s), LIGHTNING shocks (3 s).
## (Left out, with the game's switches for them: see the head of this file.)
## A BLOW HE DODGES: MISS over the head of the enemy whose blow it was, not DODGE over his. His words, 10 Dec 2026, 21:30 (the
## queue's card show-miss-over-the-enemy-s-head-instead-of-dodge): “Change the “dodge” over the hero’s head to a “miss” over the
## enemy’s head”. The enemy: the monster that struck (`src`), or whose mark, shot or ground it was (`blow_by`, perils.gd); one of
## no one's (a trap's, a place's), where the blow came from (`by`).
func _miss_over(src, by: Vector2) -> void:
	var foe = null
	for f in [src, blow_by]:
		if f != null and is_instance_valid(f) and f is Node2D and f.get("world") != null and f.get("_sprite") != null:
			foe = f
			break
	var cyan := Color("#7af8f0")
	if foe != null and CrowdWords.on() and not CrowdWords.may_miss(foe, fx.clock):
		return
	if foe != null:
		var sp = foe._sprite
		var head := 26.0
		if sp != null and sp.texture != null:
			head = -float(sp.offset.y) * float(sp.scale.y) / 2.0 + float(foe.get("_lift") if foe.get("_lift") != null else 0.0) / 2.0 + 8.0
		fx.float_text(foe.world.x, foe.world.y, "MISS", cyan, false, maxf(18.0, head))
	else:
		fx.float_text(by.x, by.y, "MISS", cyan, false, 26.0)


func hurt_by(raw: float, el := "phys", words: Array = [], half := {}, src = null, from := Vector2.INF, bare := false) -> void:
	# (THE EMPTY CLOAK: the blow is the cloak's)
	if lure != null and lure.takes_blow(src):
		return
	if untouched():
		return
	# (a check's: a hand that gets out of so many of the blows that would have struck him: check_hits.gd)
	if slips.is_valid() and slips.call(src):
		last_blow = {"raw": raw, "el": el, "words": words, "dodged": true, "dmg": 0.0}
		return
	# (BOSSES HIT HARDER: how much harder, asked as the blow comes; anything that hurts him while it is worked is never harder)
	var own := _boss_own(src)
	var hard := own if _harder_on(src) else 1.0
	var bo := _boss_blow(src)
	# (THE BREATH: 2.5 s after a harder blow of his, as today. A gentler boss's, made softer than today (the Warden's: his "hit" under 1),
	# has no breath: every blow of his as soft)
	var bm = _blow_src(src) if hard > 1.0 else null
	if bm != null and _clock < float(bm.get("hard_until")):
		hard = 1.0
	var was_off := harder_off
	harder_off = true
	var before := last_blow
	# (ONE LIFE: whose blow it is, kept only if it reaches him)
	# (one nobody owns, a word's work a while after its monster's blow: that monster's still, for a few seconds; else the dungeon's)
	var struck_was := struck_by
	var at_was := _struck_at
	if OneLife.ONE_LIFE and alive:
		var by := OneLife.striker(self, src)
		if by != "":
			struck_by = by
			_struck_at = _clock
		elif struck_by == "" or _clock - _struck_at > STRUCK_FOR:
			struck_by = "the dungeon"
	# (HORDES: in the midst of a crowd the floor's others strike softer, not its bosses: horde.gd others)
	var whose = _blow_src(src)
	# (THE PORTAL RUN: how hard anybody strikes on a level of it is said in one place: portal_run.gd HOW HARD IT HITS)
	_striker = whose
	if whose == null and peril_by.get("of") != null and is_instance_valid(peril_by["of"]) and peril_by["of"].has_method("word_share"):
		_striker = peril_by["of"]
	_ruled = PortalRun.most > 0.0 and _striker != null and _striker.mgr != null and _striker.mgr.main != null
	_biting = was_off
	if _ruled:
		hard = 1.0
		if not bare:
			raw = PortalRun.blow(_striker.mgr.main, _striker, raw, el, _move_of(_striker), was_off, _clock)
	elif whose != null and whose.mgr != null and whose.mgr.horde != null:
		raw *= whose.mgr.horde.others(whose)
	_hurt_by(raw, el, words, half, src, from, bare, hard, own)
	harder_off = was_off
	if OneLife.ONE_LIFE and (is_same(before, last_blow) or last_blow.get("dodged", false) or last_blow.get("blocked", false)):
		struck_by = struck_was
		_struck_at = at_was
	if not is_same(before, last_blow):
		last_blow["bo"] = bo
		if bm != null and hard != 1.0 and not last_blow.get("dodged", false) and not last_blow.get("blocked", false):
			bm.set("hard_until", _clock + BOSS_HIT_BREATH)
		if blow_log is Array:
			var lb: Dictionary = last_blow.duplicate()
			lb["roll_k"] = 1.0
			if bm == null:
				bm = _blow_src(src)
			# (whose blow it was: the fight run weighs floor 13's pair each by his own, check_boss_profile.gd)
			lb["by"] = bm
			lb["mv"] = _move_of(bm) if bm != null and bo else ""
			lb["fm"] = str(bm.get("fear_move")) if bm != null and bm.get("fear_move") != null else ""
			if bm != null and bo and float(bm.get("last_roll")) > 0.0:
				# (how much harder it would have been at the top of its roll: for the checks of rule 3c)
				lb["roll_k"] = float(bm.get("dmg_max")) / float(bm.get("last_roll"))
			var pb = peril_by.get("of")
			if pb != null and is_instance_valid(pb) and not bool(pb.get("dead")) and (BOSS_HIT.has(str(pb.get("kind"))) or BossFear.TABLE.has(str(pb.get("kind")))):
				# (a boss's mark: his blow, and its roll as it was rolled when it was laid)
				lb["bo"] = true
				lb["roll_k"] = float(peril_by.get("roll_k", 1.0))
				lb["mark"] = str(peril_by.get("mark", ""))
			blow_log.append(lb)


## (THE PORTAL RUN) Whether the blow being worked goes by its rule; whether it is one bite of ground that bites again and again; what each one's ground has taken of him
## since when: {who: [since, sum]}; and the move that laid the mark that strikes him (perils.gd).
var _ruled := false
var _striker = null
var _biting := false
var _ground := {}
var peril_move := ""
## (a check's: whether he gets out of this blow's way)
var slips := Callable()


## (THE PORTAL RUN) How long he has not gone a step of himself.
var _stood_at := Vector2.INF
var _stood_from := 0.0
var _boss_struck := -99.0
func stood_for() -> float:
	return _clock - _stood_from


## A charge he holds, a great move going on (his big one), a Snipe drawn: he cannot step out of it. (Not a ward, nor any other hold.)
func _in_his_great_move() -> bool:
	if big != null and big.active():
		return true
	var ch = kit.get("channel") if kit != null else null
	return ch is Dictionary and not ch.is_empty() and str(kit._def(int(ch["skill"])).get("kind", "")) == "snipe"


## The move of `m`'s whose blow this is: what laid the mark, else the one he is in.
func _move_of(m) -> String:
	if peril_move != "":
		return peril_move
	var fm = m.get("fear_move")
	return str(fm) if fm != null and str(fm) != "" else PortalRun.move_now(m)


## What a blow dodged does for him, by chance or by his roll.
func _has_dodged() -> void:
	# (THE FIFTEEN OF THE THREE DEFENCES: Feint, Afterimage, Close Call: what a blow dodged does)
	if uniques != null:
		uniques.dodged()
	# (DEFENCE IN EVERY TREE: Counter Shot, his next arrow readied; Guard Up, the Brawler's next punch: heroes/brawler.gd)
	if Talents.DEFENCE_TALENTS:
		if has("countershot") and not counter_ready:
			counter_ready = true
			if fx != null:
				fx.float_text(world.x, world.y - 0.6, "COUNTER", Color("#7af8f0"), false, 26.0)
		if kit != null and kit.has_method("dodged"):
			kit.dodged()


## ROLL THROUGH A HIT (free_roll.gd; nothing with the roll as it was): a blow of `who`'s (a monster, or a word for what a boss lays) has found him, and only his roll kept it
## off: a blow dodged, everywhere the game knows one; once for each of them in one roll.
func rolled_through(who = null, from := Vector2.INF) -> void:
	if roll == null or not Roll.FREE or (unseen != null and unseen.away) or not roll.saves(who):
		return
	var src = who if typeof(who) == TYPE_OBJECT and is_instance_valid(who) else null
	var by: Vector2 = src.world if src != null and src.get("world") is Vector2 else (from if from != Vector2.INF else world + face)
	_tell({"t": "dodged", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y, "rolled": true})
	if fx != null:
		_miss_over(src, by)
	_has_dodged()
	if kit != null and kit.has_method("rolled_through"):
		kit.rolled_through(src)


## (THE PORTAL RUN) No more than the cap; what the same one's ground takes of him bite by bite counts together as one blow.
func _portal_cap(m, dmg: float) -> float:
	var most: float = floorf(PortalRun.cap(m.mgr.main, m) * (max_barrier + max_life))
	if not _biting:
		if bool(m.boss):
			_boss_struck = _clock
		if m.has_meta("strikes"):
			m.set_meta("struck_him", m.get_meta("strikes"))
			m.remove_meta("strikes")
		return minf(dmg, most)
	var id: int = m.get_instance_id()
	var g: Array = _ground.get(id, [-99.0, 0.0])
	if _clock - float(g[0]) > PortalRun.GROUND_FOR:
		g = [_clock, 0.0]
	most = minf(most, PortalRun.ground_most(m.mgr.main, m) * (max_barrier + max_life))
	dmg = maxf(0.0, minf(dmg, most - float(g[1])))
	g[1] = float(g[1]) + dmg
	_ground[id] = g
	return dmg


func _hurt_by(raw: float, el: String, words: Array, half: Dictionary, src, from: Vector2, bare: bool, hard: float, own: float) -> void:
	if not alive or _invuln > 0.0:
		# (not a trap's: no dodge is one of those)
		if alive and not bare and trap_by == "" and _invuln > 0.0:
			rolled_through(src if src != null and is_instance_valid(src) else blow_by, from)
		return
	# (A BOSS THAT HAS FALLEN HURTS NOBODY: boss_fallen.gd)
	if BossFallen.BOSS_FALLEN:
		var why := BossFallen.spared(self, src)
		if why != "":
			BossFallen.kept.append({"t": _clock, "why": why, "raw": raw})
			return
	# (THE PACKSTRAP: a blow reached him, shield or none: its shield comes back only so long after the last)
	if uniques != null:
		uniques.blow_came()
	# (THE HIGH CITY, FLOOR 18: a monster's blow landing on him by a tall mirror cracks it too: act3/gallery.gd)
	if src != null and is_instance_valid(src) and monsters != null and is_instance_valid(monsters) and monsters.main != null and monsters.main.gallery != null and monsters.main.gallery.on():
		monsters.main.gallery.strike(world, 0.3)
	var by: Vector2 = world + face
	if src != null and is_instance_valid(src):
		by = src.world
	elif from != Vector2.INF:
		by = from
	var hv: Dictionary = half
	if hv.is_empty() and src != null and is_instance_valid(src) and src.has_method("half_of"):
		hv = src.half_of()
	# GUARDING burned into his gear: a chance to block the blow, which then does nothing at all (50% at most)
	var block: float = minf(float(Words.data()["guard"]["blockCap"]), stats.get("block_chance", 0.0))
	if block > 0.0 and randf() * 100.0 < block:
		# (RIME WARD: what he blocks, chilled: melds.gd)
		melds.blocked(src)
		_tell({"t": "blocked", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
		_tell({"t": "text", "x": world.x, "y": world.y, "text": "Blocked", "color": "#9ff6ff"})
		sfx.play("hit", linear_to_db(0.5))
		last_blow = {"raw": raw, "el": el, "words": words, "blocked": true, "dmg": 0.0}
		return
	# (THE SIX NEW HEROES: the Gladiator's shield, the Cleric's ward: heroes/six_kit.gd)
	if kit != null and not bare and kit.has_method("catches") and kit.caught_from(src) and kit.catches(by, raw):
		# (what the Cleric's ward could not hold comes through: heroes/cleric.gd)
		var through: float = float(kit.get("through")) if kit.get("through") != null else 0.0
		if through > 0.0:
			kit.through = 0.0
			raw = through
		else:
			_tell({"t": "blocked", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
			sfx.play("hit", linear_to_db(0.5))
			last_blow = {"raw": raw, "el": el, "words": words, "blocked": true, "dmg": 0.0}
			return
	# (THE THREE DEFENCES: DODGE, a chance the blow misses him altogether; a trap's, never)
	var dodge := dodge_chance() if not bare else 0.0
	if dodge > 0.0 and randf() < dodge:
		_tell({"t": "dodged", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
		if fx != null:
			_miss_over(src, by)
		sfx.play("swing", linear_to_db(0.35))
		last_blow = {"raw": raw, "el": el, "words": words, "dodged": true, "dmg": 0.0}
		_has_dodged()
		return
	# (SMOKING in front: a blow of one his Smoking has smoked misses him now and then: class_words.gd)
	if cw != null and not bare and cw.misses(src):
		_tell({"t": "dodged", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
		if fx != null:
			_miss_over(src, by)
		sfx.play_new("smoke_miss", -3.0, "swing", linear_to_db(0.35))
		last_blow = {"raw": raw, "el": el, "words": words, "dodged": true, "dmg": 0.0, "smoke": true}
		return
	# (SAND SANDALS: one with sand in its eyes strikes beside him: heroes/gladiator_own.gd)
	if kit != null and not bare and kit.has_method("misses") and kit.misses(src):
		_tell({"t": "dodged", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
		if fx != null:
			_miss_over(src, by)
		sfx.play("swing", linear_to_db(0.35))
		last_blow = {"raw": raw, "el": el, "words": words, "dodged": true, "dmg": 0.0}
		return
	# (THE LAST FLOOR 1–10 MELDS: Parry, his brief shell or its ward, and nothing gets through: melds46_rules.gd)
	if m52.parried(by):
		last_blow = {"raw": raw, "el": el, "words": words, "blocked": true, "dmg": 0.0}
		return
	# (THE 52 DESIGNED MELDS: Hemlock and Static, a blow on his shield answered: melds52_rules.gd)
	m52.struck_him(src)
	var hw: Array = hv.get("words", [])
	# (EVERY WORD ON A DUNGEON: a ranked word's word half as strong again: defs.ts wordShare, FOE_RANK)
	var FW: Dictionary = Words.data().get("foe", {})
	var rank_by: Dictionary = FW.get("rankBy", {}) if bool(FW.get("on", false)) else {}
	var k := func(w: String) -> float: return 0.0 if not words.has(w) else (PACK_MINION if hw.has(w) else 1.0) * (float(FW["rank"]) if rank_by.has(w) and words.has(rank_by[w]) else 1.0)
	var base: String = hv.get("base", "phys")
	var el_k := PACK_MINION if not hv.is_empty() and el != base and hw.has(el) else 1.0
	# (EVERY WORD ON A DUNGEON: a melded word of two elements on it, Scald, Wildfire, Hailstorm: its blow half of each, and each
	# leaves what it leaves, whole: foe_words.gd second_element)
	var two: String = FoeWords.second_element(words, el) if not (el_k < 1.0 and not hv.is_empty()) else ""
	var parts: Array = [[el, el_k], [base, 1.0 - el_k]] if el_k < 1.0 else ([[el, 0.5], [two, 0.5]] if two != "" else [[el, 1.0]])
	var dmg := 0.0
	var each: Array = []
	var gaps: float = float(Words.data()["precise"]["armourIgnored"]) * float(k.call("precise"))
	for p in parts:
		var part: float = raw * float(p[1]) * (1.0 - ((0.0 if bare else armour_cut(gaps)) if p[0] == "phys" else resist(p[0]) / 100.0))
		# (THE FIFTEEN OF THE THREE DEFENCES: Anvilheart, his armour against Flame, Frost and Lightning too, at a share of its strength)
		if p[0] in ["fire", "frost", "light"] and not bare and uniques != null:
			part *= 1.0 - armour_cut(gaps) * uniques.armour_on_elements()
		each.append([p[0], p[1], part])
		dmg += part
	var shocked := shock_t > 0.0
	if shocked:
		dmg *= 1.2
	# GUARDING behind: inside a ward he takes less (the strongest ward he stands in: wakes.gd ward_at, which an ally would ask too)
	var ward := 0.0
	if wakes != null and is_instance_valid(wakes):
		ward = wakes.ward_at(world)
	if ward > 0.0:
		dmg *= 1.0 - ward
	# (THE CITY'S WORDS: HEXING behind, a blow from one standing in a hex circle is weaker)
	if wakes != null and is_instance_valid(wakes):
		var hexed = wakes.patch_at("hex", by)
		if hexed != null:
			dmg *= 1.0 - float(hexed["dmg"])
	# (THE CITY'S WORDS: HEXING on a monster, a hero cursed by it takes more)
	if hex_t > 0.0 and hex_more > 0.0:
		dmg *= 1.0 + hex_more
	# (THE LAST WORDS: CULLING, on a monster, its blows hit much harder while he is low)
	var LW: Dictionary = Words.data().get("last", {})
	if not LW.is_empty() and k.call("culling") > 0.0 and life < max_life * float(LW["cull"]["low"]):
		dmg *= 1.0 + float(LW["cull"]["harder"]) * float(k.call("culling"))
		if src != null and is_instance_valid(src):
			_tell({"t": "cullBlow", "id": src.id, "x": src.world.x, "y": src.world.y})
	# (THE SKILL TREES REMADE: Bulwark, the more close round him the less each blow; Thick Skin, below half his life, less)
	dmg *= _talent_guard()
	# (THE MAGE'S TREE REMADE: Bitter Cold, what strikes her is chilled)
	if src != null and is_instance_valid(src) and not src.dead and has("bittercold"):
		var BC: Dictionary = Talents.D["tune"]["bitterCold2"]
		src.chill = maxf(src.chill if src.chill_t > 0.0 else 0.0, float(BC["slow"]))
		src.chill_t = maxf(src.chill_t, float(BC["secs"]))
	# (THE VETERAN'S TREE: Guard Up, between his blows his fists are up: heroes/brawler.gd)
	if kit != null and kit.has_method("guard_k"):
		dmg *= kit.guard_k(by)
	# (UNIQUE ITEMS: The Moth's Wing, less from every hit; the Standing Stone, less while he stands still)
	if uniques != null:
		dmg *= uniques.hurt_k()
	# (THE HIGH CITY'S RUNES MELDED: Gravewarden's spirit standing guard by him: mh_reap.gd)
	dmg *= last.high.hurt_k()
	# (CHARGING behind, the Unstoppable: 20% less while it lasts: class_words.gd)
	if _cw != null:
		dmg *= _cw.hurt_k()
		# (THE CLASS MELDS on a monster: its twists' harder blows: class_melds_rules.gd)
		dmg *= _cw.foe_k(k, src)
	# (DEFIANT behind; the six words on a monster: hero_words.gd)
	if _hw != null:
		dmg *= _hw.hurt_k() * _hw.foe_k(k, src)
	# (EVERY WORD ON A DUNGEON: Avalanche on him chilled, Blight's poison on him, Scald's crack, Shiver, Sunder, Fervor: foe_words.gd)
	var foe = _foe()
	if foe != null:
		dmg *= foe.harder(k, parts, _blow_src(src))
	# (BOSSES HIT HARDER: a boss's own blow, its kind's times; his armour, wards, shield, the Unbowed and his Barrier meet it so;
	# THE CAP: no more than three fifths of him whole, unless it was more today)
	var today := maxf(1.0, roundf(dmg))
	if hard != 1.0:
		dmg = minf(dmg * hard, maxf(dmg, BOSS_HIT_CAP * (max_barrier + max_life)))
	# (a boss may have a lower cap of his own, whatever words are on him or on the hero: `most_k`, the giant Rat King's: act2/ratking.gd)
	var capped = _blow_src(src)
	if _ruled:
		dmg = _portal_cap(_striker, dmg)
		if _biting and dmg < 0.5:
			# (his ground has taken all it may, for now)
			last_blow = {"raw": raw, "el": el, "words": words, "dmg": 0.0, "ground": true}
			return
	elif capped != null and capped.get("h2") != null and capped.h2.has_method("most_k"):
		dmg = minf(dmg, float(capped.h2.most_k()) * (max_barrier + max_life))
	# (and no blow of any other of the eight painted again takes more than that, his switch on: anew.gd MOST)
	elif capped != null and preload("res://scripts/anew.gd").on(str(capped.get("kind"))):
		dmg = minf(dmg * float(preload("res://scripts/anew.gd").SHARE.get(str(capped.kind), 1.0)), preload("res://scripts/anew.gd").MOST * (max_barrier + max_life))
	# (THE PORTAL RUN: no blow of anybody's takes more than so much of him: portal_run.gd MOST)
	if PortalRun.most > 0.0 and not _ruled:
		dmg = minf(dmg, floorf(float(PortalRun.MOST["else"]) * (max_barrier + max_life)))
	dmg = maxf(1.0, roundf(dmg))
	var today_k: float = today / dmg if hard != 1.0 else 1.0
	# (THE FIFTEEN OF THE THREE DEFENCES: the Unbowed, no blow more than a share of his life; the Burr and Workhardened, a blow that
	# struck him)
	if uniques != null:
		dmg = uniques.cap_blow(dmg)
		uniques.struck(src)
	# HEAVY, on a monster: its blow knocks him back a step (game.ts knockHero)
	var knocked := 0.0
	if k.call("heavy") > 0.0:
		var d := world - by
		var way := d / d.length() if d.length() >= 0.01 else -face
		knocked = float(Words.data()["heavy"]["knock"]) * float(k.call("heavy"))
		knock(way, knocked)
	# THE CITY'S WORDS, on a monster (Version 23.8): PULLING drags him a step toward it; HEXING curses him, he takes more for a
	# while; STILLING makes the waits of his moves run slower for a while; BINDING roots him where he stands, then not again for a
	# while (a minion, of its leader's words, at half)
	_city_words(k, by)
	_last_words(k, src)
	# (SMOKING on a monster: its blow blinds him: class_words.gd)
	if cw != null:
		cw.on_blow(k, src, dmg)
	# (DEFENCE IN EVERY TREE: Bodyguard, her Golem near takes half the blow: heroes/tinkerer.gd)
	if Talents.DEFENCE_TALENTS and has("bodyguard") and kit != null and kit.has_method("bodyguard"):
		dmg = kit.bodyguard(dmg)
	# GUARDING in front: his shield takes the blow first; all of it taken, nothing reaches him
	var soaked := 0.0
	if shield > 0.0:
		soaked = minf(shield, dmg)
		shield -= soaked
		dmg -= soaked
		if shield <= 0.0:
			shield = 0.0
			shield_t = 0.0
			# (THE SKILL TREES REMADE: Shieldwall, the shield breaking bursts outward)
			if has("shieldwall"):
				_shield_burst()
	if soaked > 0.0 or ward > 0.0:
		_tell({"t": "guarded", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
	# (THE THREE DEFENCES: BARRIER, his second life, takes what is left first)
	# (BOSSES HIT HARDER: what his barrier took, and how much harder the blow was, kept with it for the checks: check_boss_hit.gd)
	var b_was := barrier
	# (THE DEMON: Hellhide, each blow widens his ring: heroes/demon.gd)
	if kit != null and kit.has_method("hit_taken"):
		kit.hit_taken()
	if not unhurt:
		dmg = _through_barrier(dmg)
	# (VENGEFUL, and VENGEANCE behind: what the blow took of his life and his barrier: hero_words.gd)
	if _hw != null and not bare:
		_hw.took(_blow_src(src), b_was - barrier + minf(dmg, maxf(0.0, life)), b_was - barrier, soaked)
	if dmg <= 0.0:
		last_blow = {"raw": raw, "el": el, "words": words, "half": hw, "parts": each, "shocked": shocked, "dmg": 0.0, "knock": knocked, "soaked": soaked, "ward": ward, "barrier": b_was - barrier, "hard": hard, "own": own}
		return
	if not unhurt:
		life -= dmg
		# (A BUZZ WHEN HE IS HIT: the phone's, harder for a harder blow: hit_buzz.gd)
		preload("res://scripts/hit_buzz.gd").hit(dmg, max_life, alive)
	_flash = 0.15
	if Moves.ON and _anew() and src != null and is_instance_valid(src):
		moves.struck(self, world - src.world)
	elif Painted.ON:
		painted.struck(world - src.world if src != null and is_instance_valid(src) and "world" in src else Vector2.ZERO)
	_tell({"t": "hit", "x": world.x, "y": world.y, "amount": dmg, "crit": false, "el": el, "onHero": true})
	kick(minf(5.0, 1.0 + dmg / 8.0))
	sfx.play("hurt", -6.0)
	sfx.voice(cls, "hurt")
	# LASTING and FLEETING, on a monster: its poison, burning and chill on him last longer, as hard a second; its poison and
	# burning hurt him sooner, the same in all (a minion's, of its leader's words, at half)
	var LA: Dictionary = Words.data()["lasting"]
	var FL: Dictionary = Words.data()["fleeting"]
	var longer: float = 1.0 + float(LA["monster"]) * float(k.call("lasting"))
	# (BOSSES HIT HARDER: what the blow leaves, poison, burning, a melded word's after-blow, Leech's heal, from the blow as today's)
	var left: float = dmg * today_k if hard != 1.0 else dmg
	if _ruled:
		left *= PortalRun.LEFT
	var lasts: float = longer * (1.0 - float(FL["monster"]) * float(k.call("fleeting")))
	# (for the three's looks: whose poison, burning or chill is on him, and the word of time it was laid with: game.ts dotBy)
	if k.call("poison") > 0.0 or parts.any(func(p): return p[0] == "fire" or p[0] == "frost"):
		var kl: float = k.call("lasting")
		var kf: float = k.call("fleeting")
		dot_by = {"id": src.id if src != null and is_instance_valid(src) else null, "word": "lasting" if kl > 0.0 and kl >= kf else ("fleeting" if kf > 0.0 else "")}
	# POISON, on a monster: most of the blow again, over the next few seconds, less what he withstands of poison
	if k.call("poison") > 0.0:
		var kept: float = 1.0 - stats.get("res_poison", 0.0) / 100.0
		poison_dps = maxf(poison_dps if poison_t > 0.0 else 0.0, left * 0.6 * float(k.call("poison")) * kept / POISON_TIME * (longer / lasts))
		poison_t = POISON_TIME * lasts
	# (what each element of the blow leaves: a minion's half of Flame burns half as hard)
	for p in parts:
		# (EVERY WORD ON A DUNGEON: a melded word's two elements each whole, a ranked word's half as strong again)
		var share: float = (1.0 if two != "" else float(p[1])) * FoeWords.rank_of_element(words, p[0])
		match p[0]:
			"fire":
				burn_dps = maxf(burn_dps if burn_t > 0.0 else 0.0, left * 0.3 * share / 3.0 * (longer / lasts))
				burn_t = 3.0 * lasts
			"frost":
				chill_k = maxf(chill_k if chill_t > 0.0 else 0.0, 0.3 * share)
				chill_t = 2.0 * longer
			"lightning":
				shock_t = maxf(shock_t, 3.0 * share)
	# (EVERY WORD ON A DUNGEON: what its melded word leaves on him and round him: foe_words.gd after_blow)
	if foe != null:
		foe.after_blow(k, _blow_src(src), left, parts)
	# LEECH, on a monster: it heals what its blow takes
	var healed := 0.0
	if src != null and is_instance_valid(src) and not src.dead and k.call("leech") > 0.0:
		healed = minf(float(src.max_life), float(src.life) + left * float(k.call("leech"))) - float(src.life)
		src.life += healed
		_tell({"t": "text", "x": src.world.x, "y": src.world.y, "text": "heals", "color": "#ff8a80"})
	last_blow = {"raw": raw, "el": el, "words": words, "half": hw, "parts": each, "shocked": shocked, "dmg": dmg, "knock": knocked, "soaked": soaked, "ward": ward, "longer": longer, "lasts": lasts, "healed": healed, "barrier": b_was - barrier, "hard": hard, "own": own}
	# (UNIQUE ITEMS: what a blow that took life from him does with them: uniques.gd hurt)
	if uniques != null:
		uniques.hurt(src)
	# (THE SKILL TREES: Unbreakable, once in each dungeon a killing blow leaves him at 1 life, shielded)
	if life <= 0.0 and has("unbreakable") and not unbroken:
		unbroken = true
		life = 1.0
		var secs: float = Talents.D["tune"]["unbreakable"]["secs"]
		_invuln = maxf(_invuln, secs)
		_tell({"t": "shield", "x": world.x, "y": world.y, "secs": secs})
		_tell({"t": "text", "x": world.x, "y": world.y, "text": "Unbreakable", "color": "#7af8f0"})
		sfx.play("power", linear_to_db(0.9))
	# (LUCKY SASH: heroes/gladiator_own.gd)
	if life <= 0.0 and kit != null and kit.has_method("saves") and kit.saves():
		_invuln = maxf(_invuln, 0.5)
	if life <= 0.0:
		_fall()


## (game.ts pullHero) Drawn a step toward `at` (`share` of Pulling's step), never into it: IMPLODE's pull (foe_words.gd).
func pulled_to(at: Vector2, share := 1.0) -> void:
	var C: Dictionary = Words.data().get("city", {})
	if C.is_empty() or has("resolute") or _shrugs():
		return
	var d := at - world
	var far := minf(float(C["pull"]["monster"]) * share, d.length() - 0.8)
	if d.length() >= 0.01 and far > 0.05:
		knock(d / d.length(), far)
		_tell({"t": "heroPulled", "x": world.x, "y": world.y, "fromX": at.x, "fromY": at.y})


## (game.ts hurtHero, pullHero) THE CITY'S WORDS on the blow that struck him, `k` each word's share of it, from `by`.
func _city_words(k: Callable, by: Vector2) -> void:
	var C: Dictionary = Words.data().get("city", {})
	if C.is_empty():
		return
	var FOE := "#ff8a80"
	if k.call("pulling") > 0.0:
		# (a step toward it, short of it)
		var d := by - world
		var far := minf(float(C["pull"]["monster"]) * float(k.call("pulling")), d.length() - 0.8)
		if d.length() >= 0.01 and far > 0.05:
			knock(d / d.length(), far)
			_tell({"t": "heroPulled", "x": world.x, "y": world.y, "fromX": by.x, "fromY": by.y})
	if k.call("hexing") > 0.0:
		if hex_t <= 0.0:
			_tell({"t": "heroHexed", "x": world.x, "y": world.y, "secs": C["hex"]["monsterSecs"]})
			_tell({"t": "text", "x": world.x, "y": world.y, "text": "Hexed", "color": FOE})
		hex_more = maxf(hex_more if hex_t > 0.0 else 0.0, float(C["hex"]["monster"]) * float(k.call("hexing")))
		hex_t = C["hex"]["monsterSecs"]
	if k.call("stilling") > 0.0:
		if still_t <= 0.0:
			_tell({"t": "heroStilled", "x": world.x, "y": world.y, "secs": C["still"]["monsterSecs"]})
			_tell({"t": "text", "x": world.x, "y": world.y, "text": "Slowed", "color": FOE})
		still_k = maxf(still_k if still_t > 0.0 else 0.0, float(C["still"]["cooldowns"]) * float(k.call("stilling")))
		still_t = C["still"]["monsterSecs"]
	if k.call("binding") > 0.0 and root_again <= 0.0 and not has("resolute") and not _shrugs():
		var secs := float(C["bind"]["rootSecs"]) * float(k.call("binding"))
		root_t = secs
		root_again = secs + float(C["bind"]["rootAgain"])
		_tell({"t": "rooted", "x": by.x, "y": by.y, "secs": secs})
		_tell({"t": "text", "x": world.x, "y": world.y, "text": "Rooted", "color": FOE})


## A MONSTER'S MELD ROOTS HIM (Pin, Amber, Skewer) for `secs`: as Binding's root does, not again till its rootAgain after, and
## never with his tree's Resolute; whether it did. (Set by hand, four carriers rooted him 8 s of 10, Pin's root growing each
## time: the bug hunt's fifth round, 25 Nov 2026.)
func root_by_meld(secs: float) -> bool:
	if root_again > 0.0 or has("resolute") or _shrugs():
		return false
	root_t = maxf(root_t, secs)
	root_again = secs + float(Words.data().get("city", {}).get("bind", {}).get("rootAgain", 3.0))
	return true


## A MONSTER'S MELD HOLDS HIM where he stands for `secs` (Coldcut and Ice Lance frozen too, Crusher): not again for two seconds
## after; whether it did. (Coldcut and Crusher held him 6 s of 10.)
## (STUNS MADE RARE) How much a monster's hold or freeze slows him instead, while it lasts.
const RARE_SLOW := 0.6
func hold_by_meld(secs: float, freeze := false) -> bool:
	if hold_again > 0.0 or _shrugs():
		return false
	# (STUNS MADE RARE, his “Yes, both ways”: a monster's meld no longer holds him still, it slows him a moment: monster.gd)
	if preload("res://scripts/monster.gd").STUNS_RARE:
		chill(secs, RARE_SLOW)
		hold_again = secs + 2.0
		return true
	held = maxf(held, secs)
	if freeze:
		frozen_t = maxf(frozen_t, secs)
	hold_again = secs + 2.0
	return true


## (game.ts hurtHero) THE LAST WORDS on the blow that struck him, `k` each word's share of it: BLEEDING makes him bleed; PLUNDERING
## steals some of his gold (the one who struck keeps it, dropped as it dies).
func _last_words(k: Callable, src) -> void:
	var LW: Dictionary = Words.data().get("last", {})
	if LW.is_empty():
		return
	var FOE := "#ff8a80"
	if k.call("bleeding") > 0.0:
		var B: Dictionary = LW["bleed"]
		if bleed_t <= 0.0:
			_tell({"t": "heroBleed", "x": world.x, "y": world.y, "secs": B["heroSecs"]})
			last.rec("bleed_open")
			_tell({"t": "text", "x": world.x, "y": world.y, "text": "Bleeding", "color": FOE})
		bleed_dps = maxf(bleed_dps if bleed_t > 0.0 else 0.0, max_life * float(B["heroDps"]) * float(k.call("bleeding")))
		bleed_t = B["heroSecs"]
	var loot = monsters.loot if monsters != null else null
	if k.call("plundering") > 0.0 and src != null and is_instance_valid(src) and loot != null and int(loot.gold) > 0:
		var P: Dictionary = LW["plunder"]
		# (its cap by the level's depth on an endless level, as game.ts: loot.gd power)
		var power: int = int(loot.power())
		var gold: int = loot.gold
		var n := mini(gold, maxi(1, roundi(minf(gold * float(P["steal"]), float(P["stealMost"]) * maxf(1.0, power)) * float(k.call("plundering")))))
		loot.gold -= n
		src.stolen += n
		_tell({"t": "goldStolen", "x": world.x, "y": world.y, "n": n})
		last.rec("plunder_steal")
		_tell({"t": "text", "x": world.x, "y": world.y, "text": "-%d" % n, "color": FOE})


## WHAT BURNS AND POISONS HIM BITES (game.ts updateDots, twice a second, on the monsters' clock: monsters.gd _dots): his
## burning half its burning a second, his poison half its poison a second, 1 at least; neither is less for his armour.
func dots() -> void:
	if not alive or untouched():
		return
	if burn_t > 0.0:
		var b := maxf(1.0, roundf(burn_dps * 0.5))
		if not unhurt:
			life -= _through_barrier_left(b)
		_tell({"t": "hit", "x": world.x, "y": world.y, "amount": b, "crit": false, "el": "fire", "onHero": true})
		if life <= 0.0:
			_fall("fire")
			return
	if poison_t > 0.0:
		var p := maxf(1.0, roundf(poison_dps * 0.5))
		if not unhurt:
			life -= _through_barrier_left(p)
		_tell({"t": "hit", "x": world.x, "y": world.y, "amount": p, "crit": false, "el": "phys", "onHero": true, "poison": true})
		if life <= 0.0:
			_fall("poison")
			return
	# (EVERY WORD ON A DUNGEON: Frostbite, while he is chilled by it)
	if chill_t > 0.0 and frostbite_dps > 0.0:
		var f := maxf(1.0, roundf(frostbite_dps * 0.5))
		if not unhurt:
			life -= _through_barrier_left(f)
		_tell({"t": "hit", "x": world.x, "y": world.y, "amount": f, "crit": false, "el": "frost", "onHero": true})
		if life <= 0.0:
			_fall("cold")
			return
	# (THE LAST WORDS: a monster's Bleeding, more while he walks)
	if bleed_t > 0.0 and bleed_dps > 0.0:
		var moved: bool = bleed_at != Vector2.INF and world.distance_to(bleed_at) > 0.15
		bleed_at = world
		var b := maxf(1.0, roundf(bleed_dps * 0.5 * (float(Words.data()["last"]["bleed"]["moving"]) if moved else 1.0)))
		# (THE HIGH CITY'S RUNES MELDED on a monster: whose bleeding it is: foe_meldshigh.gd)
		var hf = _foe()
		if hf != null:
			b = maxf(1.0, roundf(FoeHigh.bleed_k(hf, self, b, moved)))
		if not unhurt:
			life -= _through_barrier_left(b)
		_tell({"t": "hit", "x": world.x, "y": world.y, "amount": b, "crit": false, "el": "phys", "onHero": true})
		if life <= 0.0:
			_fall("wounds")


## (game.ts moveOpen) Is move `i` open to him: always in the practice room; by his level while THE FIRST LEVELS hold.
func move_open(i: int) -> bool:
	return practice or not first_levels or Words.move_open(i, loadout.level)


## Is mana what limits his moves (ABILITIES: MANA)?
func by_mana() -> bool:
	return loadout.limit == "mana"


## What move `i` costs him in mana at this moment: its own (words.gd resolve), and ONRUSH behind, his own: each stack of his Might
## in a Speed Burst, 3% less (melds46_rules.gd onrush_k: 1 but for that; a move costs mana only with the mana switch on).
func mana_of(i: int) -> float:
	return float(loadout.r(i)["mana"]) * m52.onrush_k()


## His stacks of Might, the count his buff shows: his might over the size of one stack as it was last given (Power behind, a
## meld made with Power, a kill's or an orb's); none with no might, never more than the most a move of his lets it reach (5; 7
## with Momentum behind one).
func might_stacks() -> int:
	if might <= 0.0 or might_each <= 0.0:
		return 0
	var most := 5.0
	for i in 3:
		most = maxf(most, m52.might_most(i))
	# (BERSERK_NEW, words.gd: a kill's stacks may go 2 past it, while they are kept)
	if Words.BERSERK_NEW and might_over_t > 0.0:
		most += float(Words.TEN_TUNE["berserkOver"])
	return clampi(roundi(might / might_each), 1, roundi(most))


## (UPHEAVAL_AT_MOST) The most Might his hits can build: the highest of his moves' (5; 7 with Momentum behind one).
func most_might() -> float:
	var most := 5.0
	for i in 3:
		most = maxf(most, m52.might_most(i))
	return most


## THE TEN MELDS, a step of their times (hero.gd _process): BERSERK_NEW, once the stacks a kill took past the most have had their
## 5 s, Might and Frenzy fall back to the most if above it (the first five go on, 5 s from the last hit).
func ten_wane(dt: float) -> void:
	if might_over_t > 0.0:
		might_over_t -= dt
		if might_over_t <= 0.0:
			might_over_t = 0.0
			if might_each > 0.0:
				might = minf(might, might_each * most_might())
	if frenzy_over_t > 0.0:
		frenzy_over_t -= dt
		if frenzy_over_t <= 0.0:
			frenzy_over_t = 0.0
			frenzy = mini(frenzy, int(Words.data()["frenzy"]["max"]))


## (BERSERK_NEW) A kill by move `i`, Berserk behind it: a stack of Might and a stack of Frenzy, each up to 2 past the most, the
## extra kept 5 s from this kill.
func berserk_kill(i: int) -> void:
	var r: Dictionary = loadout.r(i)
	var over: float = float(Words.TEN_TUNE["berserkOver"])
	var secs: float = float(Words.TEN_TUNE["berserkOverSecs"])
	var more: float = float(r["might"])
	if more > 0.0:
		might = maxf(might, minf(more * (m52.might_most(i) + over), might + more))
		might_each = more
		might_t = maxf(might_t, 5.0 * float(r["last"]))
		might_over_t = secs
		boost_by["might"] = i
	var F: Dictionary = Words.data()["frenzy"]
	frenzy = maxi(frenzy, mini(int(F["max"]) + int(over), frenzy + 1))
	frenzy_t = maxf(frenzy_t, Words.FRENZY_SECS * float(r["last"]))
	frenzy_over_t = secs
	boost_by["frenzy"] = i
	_tell({"t": "frenzyHit", "x": world.x, "y": world.y, "n": frenzy, "secs": frenzy_t})


## (game.ts manaToBegin) What move `i` must have in mana to be begun: all it costs, or for one held, its first bite's worth.
func mana_to_begin(i: int) -> float:
	var def: Dictionary = Words.skill(loadout.id(i))
	if float(def.get("channel", 0.0)) > 0.0 and float(def.get("tick", 0.0)) > 0.0:
		return mana_of(i) * float(def["tick"]) / float(def["channel"])
	return mana_of(i)


## (game.ts noMana) Not enough mana: a dull sound and the words, not again for a moment.
func no_mana() -> void:
	if _deny_t > 0.0:
		return
	_deny_t = 0.8
	sfx.play("deny")
	_tell({"t": "text", "x": world.x, "y": world.y, "text": "No mana", "color": "#58a8f0"})


## He falls. (In THE PRACTICE ROOM he does not: game.ts die, "The practice room only knocks the wind out of you": up again at
## once, his life full, a moment untouchable.)
func _fall(of := "") -> void:
	fell_of = of
	if practice:
		life = max_life
		_invuln = maxf(_invuln, 1.5)
		_tell({"t": "text", "x": world.x, "y": world.y, "text": "UP AGAIN", "color": "#9ff6ff"})
		return
	life = 0.0
	# (ONE LIFE: written down as it happens, before anything of it is shown: main.gd fell_now)
	if OneLife.ONE_LIFE and stays_down and monsters != null and is_instance_valid(monsters) and monsters.main != null:
		_fell_due = true
	# (THE WARLOCK: the demon falls as the man it was, its pact gone: game.ts die)
	if kit != null and kit.has_method("turn_man"):
		kit.turn_man()
	alive = false
	button_home()
	word_home()
	sfx.voice(cls, "death")
	# (the hero falls, its own recorded sound under his cry: the new sound batch, sfx.gd NEW_SOUNDS)
	sfx.play_new("death", -2.0)
	_down_for = 0.0
	_end_act()
	if _fell_due:
		_fell_due = false
		monsters.main.fell_now()


## THE AD REVIVE (ad_revive.gd): fallen, he gets back up where he fell, his life full, nothing of what was on him as he fell
## (burning, poison, a bleed, chill, shock, frozen, held, rooted, slowed, knocked), and nothing harms him for `secs`. His words,
## 10 and 11 Dec 2026: "A revive on the spot", "Full life", "Pushed back, short shield (Recommended)".
func revive(secs: float) -> void:
	alive = true
	life = max_life
	_down_for = 0.0
	for k in ["burn_t", "burn_dps", "poison_t", "poison_dps", "bleed_t", "bleed_dps", "chill_t", "chill_k", "shock_t", "held",
			"frozen_t", "hex_t", "still_t", "root_t", "_slow_t", "_knock_t"]:
		set(k, 0.0)
	_invuln = maxf(_invuln, secs)
	_sprite.modulate.a = 1.0
	_set_list(BakedHero.IDLE)
	_place()
	_show()


func heal(share: float) -> void:
	life = minf(max_life, life + max_life * share * heal_k())


## A NEW PLACE, or fallen and back (game.ts enterLevel: what was on him is over as he comes into a level): his might and
## his haste are gone, and what the monsters' words had left on him, burning, chill, shock and poison.
## game.ts hush: his words hushed for `secs` (the longer of this and what is left of one already on him).
func hush(secs := HUSH_FOR) -> void:
	if not alive or secs <= 0.0:
		return
	hush_t = maxf(hush_t, secs)
	loadout.set_hushed(true)


## A BUTTON OF HIS LOCKED for `secs` at the most (the Turnkey painted anew, turnkey_key.gd): 0 his tap, 1 his hold, 2 his swipe (the roll and the swipe's move). A MASK, as a word
## struck out is (below): it is kept here alone, never in his loadout nor in the save, and it is off when its time is up, when he falls, when he leaves the floor, or when
## it is struck open (button_home). `shut_age`: how long it has been on; `shut_back`: how long since it came off; `shut_try`: since he last pressed it.
var shut_i := -1
var shut_t := 0.0
var shut_age := 0.0
var shut_back := 9.0
var shut_was := -1
var shut_try := 9.0


func button_shut(i: int, secs: float) -> bool:
	if not alive or i < 0 or i > 2 or (i > 0 and not move_open(i)):
		return false
	shut_i = i
	shut_t = secs
	shut_age = 0.0
	shut_try = 9.0
	return true


func button_home() -> void:
	shut_t = 0.0
	if shut_i >= 0:
		shut_was = shut_i
		shut_back = 0.0
		shut_i = -1


## Whether move `i` answers him now: open to him by his level, and its button not locked.
func answers(i: int) -> bool:
	return shut_i != i and (i == 0 or move_open(i))


## A press on the locked one: a dull sound and the padlock jolts, not again for a moment.
func _shut_step(dt: float, on: float) -> void:
	shut_back += dt
	shut_try += dt
	if shut_i < 0:
		return
	shut_t -= on
	shut_age += dt
	if shut_t <= 0.0:
		button_home()
		return
	var asked := false
	match shut_i:
		0:
			asked = auto_attack or Input.is_action_just_pressed("attack")
			auto_attack = false
		1:
			asked = Input.is_action_just_pressed("whirl")
			auto_whirl = false
		2:
			asked = auto_roll != Vector2.INF or auto_lunge != Vector2.INF or Input.is_action_just_pressed("lunge")
			auto_roll = Vector2.INF
			auto_lunge = Vector2.INF
	if asked and shut_try > 0.5 and scene_pace <= 0.0:
		shut_try = 0.0
		sfx.play("deny")


## A WORD OF HIS STRUCK OUT for `secs` at the most (the Censor painted anew; loadout.gd `struck`: a mask, nothing of his is written). It comes home
## when its time is up, when he falls, when he leaves the floor, or when he has struck it loose (word_home). `word_back`: how long since it came.
var word_t := 0.0
var word_age := 0.0
var word_back := 9.0
var word_was = null


func word_struck(i: int, side: String, idx: int, secs: float) -> bool:
	if not alive or not loadout.strike_out(i, side, idx):
		return false
	word_t = secs
	word_age = 0.0
	return true


func word_home() -> void:
	word_t = 0.0
	if loadout.struck != null:
		word_was = loadout.struck
		word_back = 0.0
		loadout.give_back()


## (game.ts lastWordsKill, REAPING in front) Every wait of his moves that is running shortened by `secs`.
func cool_by(secs: float) -> void:
	if _whirl_cd > 0.0:
		_whirl_cd = maxf(0.01, _whirl_cd - secs)
	if _lunge_cd > 0.0:
		_lunge_cd = maxf(0.01, _lunge_cd - secs)
	# (every hero but the Warrior with his sword keeps his waits in his kit: heroes/kit.gd cd, a charge back as each runs out)
	if kit != null:
		for i in 3:
			if kit.charges[i] < kit.max_charges[i] and kit.cd[i] > 0.0:
				kit.cd[i] = maxf(0.01, kit.cd[i] - secs)


## (A BOSS FALLEN, the hero has won: what burns, poisons, bleeds or chills him is out: boss_fallen.gd)
func let_go() -> void:
	for k in ["burn_t", "burn_dps", "poison_t", "poison_dps", "bleed_t", "bleed_dps", "chill_t", "chill_k", "hex_t"]:
		set(k, 0.0)


## THE HANDS ARE OFF HIM (potion_lesson.gd): what he was asked for and what is held is called off, costing nothing, and an attack begun is broken off as a roll breaks it:
## nothing of his fires when the game goes on. A roll or a leap under way goes on.
func hands_off() -> void:
	auto_attack = false
	auto_whirl = false
	auto_lunge = Vector2.INF
	auto_roll = Vector2.INF
	auto_dir = Vector2.ZERO
	touch_aim = {}
	_space.reset()
	if big != null:
		big.call_off()
	aim_hold.clear()
	if rings != null and not rings.making.is_empty():
		rings.making = {}
		rings._end_pose()
	if kit != null:
		if not kit.roll_busy():
			kit.roll_breaks()
	elif _act == "strike" or _act == "whirl":
		if _act == "strike" and not _landed:
			_last_swing = -10.0
		if _act == "whirl" and not _landed and _spun >= 0.0:
			_end_channel(true)
		_end_act()
		_combo_next = false
		_landing = false


func fresh_place() -> void:
	BossFallen.forget()
	if big != null:
		big.stop()
		aim_hold.clear()
	# (what a fight laid lower or in another's place goes with its floor: fight_mix.gd)
	sfx.mix = {}
	last.fresh_place()
	if cw != null:
		cw.fresh_place()
	if hw != null:
		hw.fresh_place()
	# (THE MELDS' and THE UNIQUES' what they leave and what they have yet to do, the floor left: a blow a moment from now, a patch of
	# ground, an axe spinning where it fell, all of the place he left; they went on on the next floor at the same spot, and some
	# struck at a floor no longer there (a script error): the bug hunt's third round, 25 Nov 2026)
	if m52 != null:
		m52.forget()
	# (THE EIGHT MELDS: Fervor's fury and Implode's bursts to come went on onto the next floor: the bug hunt's fifth round)
	if melds != null:
		melds.forget()
	if uniques != null:
		uniques.fresh_place()
	might = 0.0
	might_t = 0.0
	haste = 0.0
	haste_t = 0.0
	frenzy = 0
	frenzy_t = 0.0
	might_over_t = 0.0
	frenzy_over_t = 0.0
	shield = 0.0
	shield_t = 0.0
	_later = []
	burn_t = 0.0
	burn_dps = 0.0
	chill_t = 0.0
	chill_k = 0.0
	shock_t = 0.0
	poison_t = 0.0
	poison_dps = 0.0
	# (a monster's bleed on him, and whose it was, left behind with the place: foe_meldshigh.gd)
	bleed_t = 0.0
	bleed_dps = 0.0
	for k in ["bleed_by", "bleed_src", "bleed_from"]:
		foe_hi.erase(k)
	_worse = {}
	button_home()
	word_home()
	# (ACT 2, THE HUSH: none carries off the place; his words are his again: game.ts clearLevel)
	hush_t = 0.0
	loadout.set_hushed(false)
	# (THE CITY'S WORDS, on monsters: none carries off the place)
	hex_t = 0.0
	still_t = 0.0
	root_t = 0.0
	root_again = 0.0
	hold_again = 0.0
	# (FLOOR 14: a word the Physician holds is never lost: left behind, or fallen, it is the hero's again: game.ts die, clearLevel,
	# giveBackAll)
	load("res://scripts/act2/physician.gd").give_back_all()


## Fallen: back where he came in, whole again, and the monsters that were after him gone back to sleep.
func _back() -> void:
	world = home
	life = max_life
	alive = true
	held = 0.0
	fresh_place()
	if wakes != null and is_instance_valid(wakes):
		wakes.list.clear()
		wakes.queue_redraw()
	_sprite.modulate.a = 1.0
	_set_list(BakedHero.IDLE)
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep":
				m.state = "sleep"
		monsters.forget()
		monsters.perils.clear()
	if doors != null and is_instance_valid(doors):
		doors.reset()
	_place()
	_show()


func _set_list(list: int) -> void:
	if _list != list:
		_list = list
		_t = 0.0


func _turn(way: Vector2) -> void:
	face = way


## The game's slide: the step along x kept if the body is clear there, then the step along y.
func _slide(step: Vector2) -> void:
	var was := world
	# (game.ts slide: along walls and slanting walls; a ledge is as solid as a wall, stairs are entered at their ends)
	world = map.slide(world, RADIUS, step)
	# (THE FEN'S WALKWAYS REMADE, act1/f10_walkways.gd: a step a walkway's edge cut short taken on along the walkway)
	if map.walkways != null:
		world = map.walkways.guide(was, world, step, RADIUS)
	_into_door(step, was)
	# (THE CANYON WALLS ROUND, floors 6 to 10: a step the rock held short is taken along it instead: _round_rock)
	if map.round_rock:
		_round_rock(step, was)
	# (THE SHAFT'S RIM: a step one of its round things refused, the pit's brink, a standing stone, a fire, is taken round it: game/rim.ts)
	if (world == was or map.rounder_held) and map.rounder.is_valid():
		var to = map.rounder.call(was, RADIUS, step)
		if to != null and map.fits(to.x, to.y, RADIUS):
			world = to


## THE CANYON WALLS ROUND (floor_map.gd ROUND_ROCK; his words, 18 Dec 2026: “The collision on canyon walls is bad”): on the floors whose
## rock is painted round, a step the rock held to less than ROUND_SLIDE of itself the way he goes is tried turned toward the rock's line
## (ROUND_TURNS degrees either way, shortened by the turn's cosine as a step along a wall is), and the one that takes him furthest the
## way he goes is taken: he slides on along the rock at the pace the stick asks along it, and never stops dead at a corner of it while
## there is ground ahead.
const ROUND_SLIDE := 0.7
const ROUND_TURNS := [20.0, 40.0, 60.0, 80.0]


func _round_rock(step: Vector2, was: Vector2) -> void:
	var len := step.length()
	if len < 1e-6:
		return
	var way := step / len
	var got := (world - was).dot(way)
	if got >= len * ROUND_SLIDE:
		return
	var best := world
	var most := got
	for deg in ROUND_TURNS:
		for sgn in [1.0, -1.0]:
			var a: float = deg_to_rad(deg) * sgn
			var s := step.rotated(a) * cos(a)
			# (the turned step whole where his body fits at its end, as a body goes; else slid as the game slides one)
			var to: Vector2 = was + s if map.fits(was.x + s.x, was.y + s.y, RADIUS) else map.slide(was, RADIUS, s)
			var on := (to - was).dot(way)
			if on > most + 1e-5:
				most = on
				best = to
	world = best


## DOORS (game.ts intoDoor): a door is one tile wide in a hallway of three, and no direction he walks in runs along a hallway:
## so where his step along x (or y) was refused by the stone beside a door, he is moved sideways, at the pace of that step,
## toward the nearest place within DOOR_HELP from which the step can be taken: into line with the opening.
const DOOR_HELP := 1.05


func _into_door(step: Vector2, was: Vector2) -> void:
	if map == null or map.doors.is_empty():
		return
	for along_x in [true, false]:
		var want: float = step.x if along_x else step.y
		if want == 0.0 or (world.x != was.x if along_x else world.y != was.y):
			continue
		var ax: float = world.x + want if along_x else world.x
		var ay: float = world.y if along_x else world.y + want
		var stone := false
		for ty in range(floori(ay - RADIUS), floori(ay + RADIUS) + 1):
			for tx in range(floori(ax - RADIUS), floori(ax + RADIUS) + 1):
				stone = stone or map.pier_at(tx, ty)
		if not stone:
			continue
		var best := 0.0
		var best_s := INF
		for side in [1.0, -1.0]:
			var k := 1
			while k * 0.05 <= DOOR_HELP + 1e-9:
				var s := k * 0.05
				if _clear(ax + (0.0 if along_x else side * s), ay + (side * s if along_x else 0.0)):
					if s < best_s:
						best_s = s
						best = side * minf(absf(want), s)
					break
				k += 1
		if best == 0.0:
			continue
		var to := world + (Vector2(0.0, best) if along_x else Vector2(best, 0.0))
		if _clear(to.x, to.y):
			world = to


## Every tile the body's box overlaps is one a body may stand on (game.ts free).
func _clear(x: float, y: float) -> bool:
	return map.fits(x, y, RADIUS)


## Whether what he sends flying may be at (x, y): where a body may stand (_clear), and with SHOTS OVER THE GAPS on (floor_map.gd
## SHOOT_OVER) over open water and the drop too.
func shot_clear(x: float, y: float) -> bool:
	return map.flies(x, y, RADIUS) if FloorMap.SHOOT_OVER else map.fits(x, y, RADIUS)


## Where he is on the screen; on raised or sunken ground and on stairs he is drawn as high as the ground is there, and the
## picture follows him up (render.ts heroLift; floor_map.gd lift_at).
var _relief_of = null
var _relief := false


## He rides the town's cage (town_cage.gd): lifted `lift` picture pixels with its floor (under the hall's floor, less than 0), and
## what of him falls inside `hidden` not drawn (blocks of six corners each, picture pixels, as hide_clip.gd's: what is under the
## floor and not seen down the hatch's mouth). `ride_end`: on his own feet again, whole.
func ride(lift: float, hidden: PackedVector2Array) -> void:
	ride_lift = lift
	_riding = true
	for c in [_tails_back, _sprite, _phased, _tails_front]:
		if c != null:
			c.use_parent_material = true
	_clip_at(hidden)
	_place()


## HE WADES (the river before the Troll Chieftain's hall, jungle/way_life.gd): so many dots lower, and what of him is under the water's face not drawn; at 0 he is on dry ground again.
func wade(deep: float) -> void:
	fling_lift = -deep
	for c in [_tails_back, _sprite, _phased, _tails_front]:
		if c != null:
			c.use_parent_material = _relief or deep > 0.0
	var at := Iso.to_screen(world.x, world.y)
	_clip_at(PackedVector2Array() if deep <= 0.0 else PackedVector2Array([at + Vector2(-90, 0), at, at + Vector2(90, 0), at + Vector2(90, 70), at + Vector2(0, 70), at + Vector2(-90, 70)]))
	_place()


func ride_end() -> void:
	if not _riding:
		return
	_riding = false
	ride_lift = 0.0
	ride_way = Vector2.ZERO
	_clip_at(PackedVector2Array())
	for c in [_tails_back, _sprite, _phased, _tails_front]:
		if c != null:
			c.use_parent_material = _relief
	_place()


## THE PAINTED MOVES (painted_moves.gd, its switch off): his new taps, hold, roll, falls and big move; and the second picture that lies over his own now ({}: none).
const Painted := preload("res://scripts/painted_moves.gd")
var painted := Painted.new(self)
var layer := {}


## He wears picture `i` of `list` in file `a`, and whatever lies over it.
func _wear_painted(a, side: int, list: int, i: int) -> Dictionary:
	var g := _pic(a, side, list, i)
	_wear(g["tex"])
	if not g.has("first"):
		layer = painted.layer(a, side, list, i)
	if kit != null and cls == "demon":
		kit.shown = [side, -1, 0]
	return g


func _show_painted() -> bool:
	var p: Array = painted.picture()
	if p.is_empty():
		return false
	var g := _wear_painted(p[0], _side, p[1], p[2])
	_flip = false
	_sprite.offset = g["offset"]
	_sprite.scale = Vector2.ONE * float(g["scale"])
	_sprite.self_modulate = _hit_tint()
	if Swipe.ON and not g.has("first"):
		Swipe.seen(self, 1000 + int(p[1]), _side, p[2])
	_with(g, _side)
	return true


## What of him is hidden (`pts`, hide_clip.gd's blocks; none: he is whole). With his pictures packed (ink.gd) his own two nodes read
## them through a material of their own each, cut the same: they cannot share his scarf's.
func _clip_at(pts: PackedVector2Array) -> void:
	_hid = pts
	HideClip.apply(self, pts)
	if not Ink.any or _sprite == null or not Ink.listed(_sprite.texture):
		return
	for c in [_sprite, _phased, _sprite.get_meta(&"layer") if _sprite.has_meta(&"layer") else null]:
		if c != null:
			c.use_parent_material = false
			HideClip.apply(c, pts)


## THE HEROES FIRST (first/first.gd, who of them is in): his new pictures, null while he has none; and who was asked after and has none.
const First := preload("res://scripts/first/first.gd")
var first = null
var first_none := ""
## (how far a blow of his has pushed the picture just now, dots: first/answers.gd)
var nudged := Vector2.ZERO


## Picture `i` of `list` in file `a`, from `side`: the new one of the same name and moment where he has one, else that itself.
func _pic(a, side: int, list: int, i: int) -> Dictionary:
	if first != null or First.on(cls):
		var was = first
		first = First.of(self)
		if was != null and was != first:
			was.gone()
		if first != null:
			var g: Dictionary = first.pic(a, side, list, i)
			if not g.is_empty():
				return g
	return a.frame(side, list, i)


## (`_hid`: what was hidden of him as he was last placed) His picture put on him: his first, a hero just made, has come since then.
var _hid := PackedVector2Array()


func _wear(tex: Texture2D) -> void:
	layer = {}
	Ink.wear(_sprite, tex)
	if _sprite.use_parent_material and Ink.listed(tex):
		_clip_at(_hid)


func _place() -> void:
	position = Iso.to_screen(world.x, world.y)
	_lift = (map.lift_at(world.x, world.y) if map != null else 0.0) + ride_lift + fling_lift
	if _sprite != null:
		_sprite.position.y = -_lift
	# (WHAT STANDS BEHIND RAISED GROUND, CUT OFF BY IT: render.ts `if (relief && !h.move) this.hide(h.x, h.y, heroLift)`; his
	# picture, his scarf and what is drawn of him with it: hide_clip.gd)
	if map != _relief_of:
		_relief_of = map
		_relief = HideClip.has_relief(map)
		for c in [_tails_back, _sprite, _phased, _tails_front]:
			if c != null:
				c.use_parent_material = _relief
	if _relief:
		_clip_at(PackedVector2Array() if _act == "leap" or fling_lift > 0.0 else HideClip.blocks(map, world.x, world.y, _lift))


## HOW FAST A HERO STANDS IN PICTURES `a`, for every place that shows one (idle_fps, the bag's figure, the day's page): the pictures' own word where their lists have one (the six new heroes', six_art.gd
## `stand`: the Cannoneer and the Gladiator 10 a second, the Assassin 12), else his clips' (`clip`, clips.json: the Tinkerer's 10), else the Warrior's. (`--only=dollpace` holds every place to the world.)
static func stand_rate(a, clip: Dictionary) -> float:
	var own = a.get("lists") if a != null else null
	if own is Dictionary and own.has("stand"):
		return float(own["stand"]["fps"])
	return float(clip.get("idleFps", IDLE_FPS))


## How many of his standing pictures a second, in the look he wears now: his kit's own rate (clips.json idleFps: the Tinkerer's
## 10, the others' 30), else the Warrior's IDLE_FPS. Asked by the world and by the gear screen alike.
func idle_fps() -> float:
	_rate_switches()
	var r := stand_rate(art, kit.C if kit != null else {})
	if WRENCH_OWN_RATE and WRENCH_DRAWN_AT.has(skin):
		r = float(WRENCH_DRAWN_AT[skin])
	if cls == "warrior" and in_town:
		r = WARRIOR_TOWN_FPS
	return r


## THE TWO WRENCHES AT THE RATE THEY WERE DRAWN FOR (WRENCH_OWN_RATE; off until his yes to its film, docs/mockups/wrench_own_rate/).
## The Rusty Wrench's and the Gold-Plated Wrench's looks hold her standing gesture in 180 pictures, drawn for 30 a second (6 s);
## played at her class's 10 they took 18 s in the world. With it on, those two looks stand at 30, in the world and on the gear
## screen alike; her plain look and the other four wrenches (60 pictures, drawn for 10) as they were. `--wrenchownrate=0/1`.
## (ON at his yes, 13 Dec 2026, by pop-up: “Yes, turn it on (Recommended)”)
static var WRENCH_OWN_RATE := true
const WRENCH_DRAWN_AT := {"tinkerer-rustywrench": 30.0, "tinkerer-goldplatedwrench": 30.0}
static var _rates_read := false
## THE WARRIOR'S TOWN STANCE: in his town, the camp and the Rim he stands arms crossed in a loop of 12 pictures (every look of his: the bake's `town` keys), played at 10 a second, 1.2 s a
## breath, in the world and on the gear screen alike (the owner, 28 Dec 2026: “Slower warrior is better as well”); in a dungeon his 60-picture stand at 30.
const WARRIOR_TOWN_FPS := 10.0


## (the standing rates' switch, from the command line once: --wrenchownrate=0/1)
static func _rate_switches() -> void:
	if _rates_read:
		return
	_rates_read = true
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--wrenchownrate="):
			WRENCH_OWN_RATE = a.ends_with("=1")


func _show() -> void:
	# (a whirlwind is seen from the front for as long as it goes round: the picture turns him itself, figure.ts `spins`)
	var side := BakedHero.SIDES.find("front") if _act == "whirl" or _act == "whirl1" else _side
	_flip = false
	# (the looks he is not in now let go of what they held for the last of their moves: baked_hero.gd trim)
	for k in arts:
		if arts[k] != art:
			arts[k].trim()
	# (HIS BIG MOVE: aimed_move.gd picture)
	if big != null and _show_big():
		return
	# (THE PLAIN ROLL, and what a talent turns it into: its own pictures, roll.gd look)
	if roll != null and roll.showing() and _show_roll(side):
		return
	# (flung in a boss's entrance: boss_cine.gd)
	if not fling_pic.is_empty() and _show_fling(side):
		return
	if not dragged.is_empty():
		if _show_dragged():
			return
	elif _sprite.rotation != 0.0:
		_sprite.rotation = 0.0
		_sprite.position.x = 0.0
		for c in [_tails_back, _tails_front]:
			if c != null:
				c.visible = true
	if Painted.ON and _show_painted():
		return
	# (any other class: his kit picks his look (the Warlock: his arm blazing, the demon) and the picture, as the game's figure.ts does)
	if kit != null:
		if kit.has_method("look_key") and not in_town:
			var key: String = kit.look_key()
			if arts.has(key):
				art = arts[key]
		# (a hero painted from two sides only: the back while he faces away up the screen, else the front; mirrored facing left)
		if art.sides() == 2:
			var across := face.x - face.y
			var toward := face.x + face.y
			side = 1 if toward < -0.2 else 0
			_flip = across < 0.0
		var own: Array = kit.picture(side)
		var own_art: BakedHero = art
		if not own.is_empty() and own_art.count(side, own[0]) == 0:
			own_art = _town_moves(side, own[0])
		if not own.is_empty() and own_art.count(side, own[0]) > 0:
			var g := _pic(own_art, side, own[0], clampi(own[1], 0, own_art.count(side, own[0]) - 1))
			_wear(g["tex"])
			_sprite.offset = g["offset"]
			_sprite.scale = Vector2(-1.0 if _flip else 1.0, 1.0) * float(g["scale"])
			_sprite.self_modulate = _hit_tint()
			if Swipe.ON and not g.has("first"):
				Swipe.seen(self, own[0], side, clampi(own[1], 0, own_art.count(side, own[0]) - 1))
			_with(g, side)
			return
	var shown: BakedHero = art
	if shown.count(side, _list) == 0:
		shown = _town_moves(side, _list)
	if Moves.ON and shown == art and _anew() and _show_anew(side):
		return
	var n := shown.count(side, _list)
	if n == 0:
		return
	var i := 0
	if _act == "lunge":
		# (the leap's pictures go by how far through the flight he is)
		i = mini(int(_act_t / _lunge["dur"] * n), n - 1)
	elif _act == "whirl":
		# (his spin goes round at 30 frames a second, from its first frame as the wind-up begins; ATTACK SPEED, at his pace)
		i = int(_act_t * CLIP_FPS * _spin_k) % n
	elif _act == "whirl1":
		# (THE ONE-SPIN WHIRL: his spin gone round once, then held on its last as he follows through: figure.ts spinOnce)
		i = mini(int(_act_t * CLIP_FPS * _spin_k), n - 1)
	elif _act == "strike" and Words.ATTACK_SPEED:
		# (ATTACK SPEED: his Strike clocked as every kit's attack is: its blow's picture as the blow lands, the rest at his pace)
		i = mini(_strike_frame(), n - 1)
	elif _act == "strike" or _landing:
		i = mini(int(_t * CLIP_FPS), n - 1)
	else:
		i = int(_t * (idle_fps() if _list == BakedHero.IDLE else RUN_FPS)) % n
	var f := _pic(shown, side, _list, i)
	_wear(f["tex"])
	_sprite.offset = f["offset"]
	_sprite.scale = Vector2.ONE * float(f["scale"])
	_sprite.self_modulate = _hit_tint()
	if Swipe.ON and not f.has("first"):
		Swipe.seen(self, _list, side, i)
	_with(f, side)


var _anew_at := 0.0


## THE WARRIOR MOVES ANEW (warrior_moves.gd): his picture where it is not simply the list's next; false: as below.
func _show_anew(side: int) -> bool:
	var dt := clampf(_clock - _anew_at, 0.0, 0.1)
	_anew_at = _clock
	var pic: Array = []
	if not alive:
		pic = [_side, Moves.FALL, int(_down_for * Moves.FALL_FPS)]
	elif _act == "whirl" or _act == "whirl1":
		var follow: float = WHIRL["follow"] / _spin_k
		pic = moves.turn(_act_t * CLIP_FPS * _spin_k, _act == "whirl", _act == "whirl" and _landed, (_spun - _stopped_at) / follow, _side)
	elif _act == "" and _list == BakedHero.IDLE:
		var own: Array = moves.standing(self, dt)
		if not own.is_empty():
			pic = [side, own[0], own[1]]
	else:
		moves.moved()
		if _act == "strike":
			_cam.offset -= moves.step_left(_act_t / _strike_windup() * 10.0)
	if pic.is_empty():
		return false
	var f := _pic(art, pic[0], pic[1], clampi(pic[2], 0, art.count(pic[0], pic[1]) - 1))
	_wear(f["tex"])
	_sprite.offset = f["offset"]
	_sprite.scale = Vector2.ONE * float(f["scale"])
	_sprite.self_modulate = _hit_tint()
	if Swipe.ON and not f.has("first"):
		Swipe.seen(self, pic[1], pic[0], clampi(pic[2], 0, art.count(pic[0], pic[1]) - 1))
	_with(f, pic[0])
	return true


## Struck, he is red for a moment. THE DEMON, whose place is in the middle of them, would be red all the time and nothing of him seen: only a short,
## fainter one, and no more than two a second (heroes/demon.gd).
var _red_at := -9.0
func _hit_tint() -> Color:
	if _flash <= 0.0:
		return Color.WHITE
	# (THE NECROMANCER DESIGNED NEW: struck, she has pictures of her own; red would be laid over all that is in one picture with her, the wheel of bone she holds up: a quarter of the screen)
	if cls == "necromancer" and kit != null and kit.has_method("anew") and kit.anew():
		return Color.WHITE
	if cls != "demon":
		return Color(2.0, 0.7, 0.7)
	if _clock - _red_at > 0.5:
		_red_at = _clock
	return Color(1.7, 0.8, 0.85) if _clock - _red_at < 0.07 else Color.WHITE


## (SWIPE AND HOLD) Him in his big move: the picture it picks (aimed_move.gd), and the glow of a charge over it. False: his own.
func _show_big() -> bool:
	var p: Array = big.picture(_side)
	var side: int = big.side_in(p[2]) if not p.is_empty() else 0
	if p.is_empty() or p[2].count(side, p[0]) == 0:
		_show_glow({}, 0.0)
		return false
	_flip = p[2].sides() == 2 and face.x - face.y < 0.0
	var g := _pic(p[2], side, p[0], clampi(p[1], 0, p[2].count(side, p[0]) - 1))
	# (gone down into the floor so far: his picture let down, and cut off where he stands)
	var down: float = big.sunk()
	if down > 0.0:
		var whole: AtlasTexture = g["tex"]
		var part := AtlasTexture.new()
		part.atlas = whole.atlas
		var tall: float = -float(g["offset"].y)
		var left := maxf(1.0, roundf(tall * (1.0 - down)))
		part.region = Rect2(whole.region.position, Vector2(whole.region.size.x, minf(left, whole.region.size.y)))
		g = {"tex": part, "offset": Vector2(g["offset"].x, -left), "scale": g["scale"], "part": g["part"]}
	_wear(g["tex"])
	if Painted.ON and not g.has("first"):
		layer = painted.layer(p[2], side, p[0], clampi(p[1], 0, p[2].count(side, p[0]) - 1))
		if cls == "demon":
			kit.shown = [side, -1, 0]
		if Swipe.ON and p[2] is Painted.Art:
			Swipe.seen(self, 1000 + int(p[0]), side, clampi(p[1], 0, p[2].count(side, p[0]) - 1))
	_sprite.offset = g["offset"]
	_sprite.scale = Vector2(-1.0 if _flip else 1.0, 1.0) * float(g["scale"])
	_sprite.self_modulate = _hit_tint()
	_show_glow(g, big.glow())
	_with(g, side)
	return true


## (a charge's glow) His picture again over him, added in cyan, as bright as `k` (0: none).
var _glow_sprite: Sprite2D = null
func _show_glow(f: Dictionary, k: float) -> void:
	if k <= 0.0 or f.is_empty():
		if _glow_sprite != null:
			_glow_sprite.visible = false
		return
	if _glow_sprite == null:
		_glow_sprite = Sprite2D.new()
		# (a shader, not a CanvasItemMaterial: it has to be taught to read his packed sheets, ink.gd)
		var mat := ShaderMaterial.new()
		mat.shader = Shader.new()
		mat.shader.code = "shader_type canvas_item;\nrender_mode blend_add;\nvoid fragment() {\n\tCOLOR = COLOR;\n}\n"
		_glow_sprite.material = mat
		_glow_sprite.centered = _sprite.centered
		_sprite.add_child(_glow_sprite)
	_glow_sprite.visible = true
	Ink.wear(_glow_sprite, f["tex"])
	_glow_sprite.offset = f["offset"]
	_glow_sprite.modulate = Color(Aimed.CYAN.r, Aimed.CYAN.g, Aimed.CYAN.b, clampf(k, 0.0, 1.0))
	if Painted.ON:
		Painted.Layer.on(_glow_sprite, self)


## (THE PLAIN ROLL: roll.gd look) Him as he rolls: the list and frame it picks, squashed low, faded in (Blink). False: his own.
func _show_roll(side: int) -> bool:
	if art.sides() == 2:
		var across := face.x - face.y
		var toward := face.x + face.y
		side = 1 if toward < -0.2 else 0
		_flip = across < 0.0
	var lk: Array = roll.look(side)
	if lk.is_empty():
		return false
	var own_roll = roll.painted() if Painted.ON else null
	if own_roll != null and lk[0] == own_roll.named("roll") and lk.size() == 6:
		side = _side
		_flip = false
	var shown: BakedHero = _town_moves(side, lk[0]) if lk.size() < 6 else own_roll
	var n := shown.count(side, lk[0])
	if n == 0:
		return false
	var g := _pic(shown, side, lk[0], clampi(lk[1], 0, n - 1))
	_wear(g["tex"])
	if lk.size() == 6 and not g.has("first"):
		layer = painted.layer(shown, side, lk[0], clampi(lk[1], 0, n - 1))
	_sprite.offset = g["offset"]
	_sprite.scale = Vector2((-1.0 if _flip else 1.0) * float(lk[2]), float(lk[3])) * float(g["scale"])
	_sprite.self_modulate = Color(1, 1, 1, float(lk[4]))
	_with(g, side)
	return true


## (flung in a boss's entrance: boss_cine.gd) Him with the picture the throw gives him, any hero's. False where his look has no
## such list: his own.
func _show_fling(side: int) -> bool:
	if art.sides() == 2:
		side = 1 if face.x + face.y < -0.2 else 0
		_flip = face.x - face.y < 0.0
	# (THE WARRIOR MOVES ANEW: his new fall ends sitting against his sword; thrown down in a scene he is caught low, as struck, and rises from that)
	if Moves.ON and _anew() and int(fling_pic[0]) == Moves.FALL:
		fling_pic = [Moves.REEL, clampf(float(fling_pic[1]) / 0.62, 0.0, 1.0) * 0.4]
	var shown: BakedHero = _town_moves(side, int(fling_pic[0]))
	var n := shown.count(side, int(fling_pic[0]))
	if n == 0:
		return false
	var g := _pic(shown, side, int(fling_pic[0]), clampi(int(float(fling_pic[1]) * n), 0, n - 1))
	_wear(g["tex"])
	_sprite.offset = g["offset"]
	_sprite.scale = Vector2(-1.0 if _flip else 1.0, 1.0) * float(g["scale"])
	_sprite.self_modulate = Color.WHITE
	_with(g, side)
	return true


## (dragged by the leg: on his back, feet first, his arms and what he holds trailing past his head, clawing now with the one and now with the other)
func _show_dragged() -> bool:
	var a: BakedHero = art
	if kit != null and kit.has_method("look_key") and arts.has(kit.look_key()):
		a = arts[kit.look_key()]
	var q: Array = DRAGGED.get("demon" if a.sides() == 2 else cls, DRAGGED["warrior"])
	var side := 0 if a.sides() == 2 else BakedHero.SIDES.find("front")
	var k := 2 if fmod(float(dragged["t"]), 0.36) > 0.18 else 0
	var list := int(q[k])
	var i := int(q[k + 1])
	if a.count(side, list) == 0:
		list = 57 if a.count(side, 57) > 0 else BakedHero.IDLE
		i = 14 if list == 57 else 0
	var g := a.frame(side, list, mini(i, a.count(side, list) - 1))
	var d := Iso.to_screen(dragged["way"].x, dragged["way"].y)
	# (his length laid along the floor: as long as the floor is seen that way; seldom straight up or down it)
	var turn := clampf(absf(rad_to_deg(Vector2.UP.angle_to(d))), 40.0, 128.0) * (1.0 if d.x >= 0.0 else -1.0) + 5.0 * sin(float(dragged["t"]) * 11.0)
	_flip = false
	_wear(g["tex"])
	_sprite.offset = g["offset"]
	_sprite.scale = Vector2.ONE * float(g["scale"]) * Vector2(0.9, clampf(d.normalized().length() * lerpf(0.72, 1.0, absf(d.normalized().x)), 0.6, 1.0))
	_sprite.rotation = deg_to_rad(turn)
	_sprite.position = (-d * float(dragged["off"])).round() + Vector2(0, -20.0 - float(dragged.get("up", 0.0)) - _lift)
	_sprite.self_modulate = Color(2.0, 0.7, 0.7) if _flash > 0.0 else Color.WHITE
	_aura.visible = false
	for c in [_tails_back, _tails_front]:
		if c != null:
			c.visible = false
	return true


## IN TOWN his axe's, his hammer's or a skin's pictures have the weapon on his back and none of its moves, so a move made there
## (list `list`, from side `side`) is shown from his dungeon pictures, the weapon in his hands as he swings it; anywhere else, or
## a list his town pictures do have, his pictures as they are. His words, 26 Nov 2026: "the warrior can attack in town but it
## doesnt show the model move".
func _town_moves(side: int, list: int) -> BakedHero:
	if in_town and art.count(side, list) == 0 and arts.has("dungeon"):
		var d: BakedHero = arts["dungeon"]
		if side < d.sides() and d.count(side, list) > 0:
			return d
	return art


var _tails_own := {}
var _tails_for = null


## What is drawn with the frame shown (render.ts: drawAura, then the tails behind, the picture, the tails in front): the pool of
## light behind him, only while he is whole (`st.alpha === 1`); his tails moved on and painted, hung the way his side faces
## (warrior_up_art.ts wuTailsFacing: the three sides that face screen-left, -1), his feet where he stands on the screen.
## (HE IS SEEN IN A CROWD, hero_edge.gd, its switch off)
const HeroEdge := preload("res://scripts/hero_edge.gd")
var _edge = null


func _with(f: Dictionary, side: int) -> void:
	# (THE HEROES FIRST: what lies over his picture, a weapon of another look: first/first.gd `laid`)
	if first != null and f.has("first"):
		layer = first.laid
	if HeroEdge.ON:
		if _edge == null:
			_edge = HeroEdge.new()
		_edge.show(self, _sprite, get_process_delta_time())
	if Painted.ON:
		Painted.Layer.on(_sprite, self)
	if tails == null:
		return
	# (THE WARRIOR PAINTED ANEW, warrior_anew.gd: his scarf's ends in the paint his pictures ask for; their own again with any others)
	if art != _tails_for:
		_tails_for = art
		if _tails_own.is_empty():
			_tails_own = tails.defs
		tails.wear(art.tail_looks if not art.tail_looks.is_empty() else _tails_own)
	_shown = f
	_coming = 1.0 - _arrive_t / _arrive_for if _arrive_t >= 0.0 else 0.0
	_sprite.visible = _coming <= 0.0
	_phased.queue_redraw()
	var p: Dictionary = f["part"]
	var ax := float(p["ax"])
	var ay := float(p["ay"])
	var au = p.get("aura")
	_aura.visible = au != null and _sprite.modulate.a >= 1.0 and visible and _coming <= 0.0 and ride_lift > -0.5 and not HERO_GLOW_BEHIND
	for pool in _pools:
		pool.visible = HERO_GLOW_BEHIND
		pool.queue_redraw()
	if _aura.visible:
		_aura.position = Vector2((float(au["x"]) - ax) * 2.0 * (-1.0 if _flip else 1.0), (float(au["y"]) - ay) * 2.0 - _lift)
		_aura.scale = Vector2.ONE * float(au["r"]) * 4.0 / 64.0
		_aura.modulate = Glow.tint(au)
	var way := -1.0 if BakedHero.SIDES[side] in ["frontL", "sideL", "backL"] or _flip else 1.0
	# (THE HEROES FIRST: his own loose cloth and the light round him: first/first.gd)
	if first != null:
		first.with(f, side, _tails_dt)
	var roots: Array = p.get("tails", [])
	if _flip and not roots.is_empty():
		# (mirrored: where the frame fixes them, mirrored about his anchor, as flipSprite mirrors them)
		var w := float(p["w"])
		roots = roots.map(func(r): var q: Dictionary = r.duplicate(); q["x"] = w - float(r["x"]); return q)
		ax = w - ax
	# (a wind on him in a boss's entrance, boss_cines/crier.gd: his scarf blown straight back, or, below 0, drawn before him)
	if scene_wind != 0.0:
		roots = roots.map(func(r): var q: Dictionary = r.duplicate(); q["blast"] = scene_wind; return q)
	tails.step(_tails_dt, roots, ax, ay, way, position.x / 2.0, (position.y - _lift) / 2.0)
	_tails_dt = 0.0
	tails.refresh()
	_tails_back.queue_redraw()
	_tails_front.queue_redraw()
	_lights.queue_redraw()


## His light behind him (HERO_GLOW_BEHIND): the pool round his feet, flat on the floor; and of each thing on him that shines, its own pool on
## the floor below it and a halo behind him where it is.
func _draw_pool(on: Node2D) -> void:
	if _shown.is_empty() or not visible or _coming > 0.0 or ride_lift <= -0.5:
		return
	var whole := clampf(_sprite.modulate.a, 0.0, 1.0)
	if whole <= 0.02:
		return
	var p: Dictionary = _shown["part"]
	var way := -1.0 if _flip else 1.0
	var au = p.get("aura")
	if au != null and whole >= 1.0:
		var r := float(au["r"]) * 2.0
		var c := Glow.tint(au, 1.5)
		on.draw_texture_rect(Glow.tex(), Rect2(-r, -r * 0.5, r * 2.0, r), false, c)
	var all: Array = []
	for l in p.get("lights", []):
		all.append([l, Vector2((float(l["x"]) - float(p["ax"])) * 2.0 * way, (float(l["y"]) - float(p["ay"])) * 2.0)])
	for l in tails.lights():
		all.append([l, Vector2(float(l["x"]), float(l["y"])) * 2.0])
	for one in all:
		var r: float = float(one[0]["r"]) * 2.0
		var at: Vector2 = one[1]
		var c := Glow.tint(one[0])
		c.a *= whole
		on.draw_texture_rect(Glow.tex(), Rect2(at.x - r, -r * 0.5, r * 2.0, r), false, Color(c, c.a * 0.7))
		on.draw_texture_rect(Glow.tex(), Rect2(at.x - r * 0.6, at.y - _lift - r * 0.6, r * 1.2, r * 1.2), false, Color(c, c.a * 0.8))


## (render/figure.ts lights; engine/px.ts drawLights, drawGlow) What his frame gives off (a lit crystal: the bake's part `lights`,
## {x, y, r, color, a}, game pixels) and the light his feather carries (tails.gd lights), added, over his picture; out as he falls.
func _draw_lights() -> void:
	if HERO_GLOW_BEHIND or _shown.is_empty() or not visible or _coming > 0.0 or ride_lift <= -0.5:
		return
	var lit := clampf(_sprite.modulate.a, 0.0, 1.0)
	if lit <= 0.02:
		return
	var p: Dictionary = _shown["part"]
	var ax := float(p["ax"])
	var ay := float(p["ay"])
	for l in p.get("lights", []):
		var r := float(l["r"]) * 2.0
		var c := Glow.tint(l)
		c.a *= lit
		_lights.draw_texture_rect(Glow.tex(), Rect2((float(l["x"]) - ax) * 2.0 - r, (float(l["y"]) - ay) * 2.0 - _lift - r, r * 2.0, r * 2.0), false, c)
	for l in tails.lights():
		var r := float(l["r"]) * 2.0
		var c := Glow.tint(l)
		c.a *= lit
		_lights.draw_texture_rect(Glow.tex(), Rect2(float(l["x"]) * 2.0 - r, float(l["y"]) * 2.0 - _lift - r, r * 2.0, r * 2.0), false, c)


## Warped in: his tails as faint as he is.
func _tails_mod() -> Color:
	return Color(1, 1, 1, _sprite.modulate.a * (1.0 - _coming * _coming * 0.85 if _coming > 0.0 else 1.0))


## Coming together out of slices (render.ts stand with `phase`), as he warps in.
func _draw_phased() -> void:
	if _coming <= 0.0 or _shown.is_empty():
		return
	_slices(_phased, _shown, Vector2(0, -_lift), _coming, _tails_mod().a)


## The figure he was, coming apart where he was as he warps (render.ts: PHASE_OUT, 1 - k^2 faint, 0.15 + 0.85 k apart).
func _draw_ghost() -> void:
	if _was.is_empty():
		return
	var k := float(_was["t"]) / PHASE_OUT
	_slices(_ghost, _was["frame"], _was["at"], 0.15 + k * 0.85, 1.0 - k * k)


## (render.ts stand, `phase`) A frame in slices two game pixels tall, each pulled the other way from the one above it, `phase` apart
## (0 whole, 1 wholly), `alpha` faint, its feet at `at` on `ci`.
func _slices(ci: CanvasItem, f: Dictionary, at: Vector2, phase: float, alpha: float) -> void:
	var tex: AtlasTexture = f["tex"]
	Ink.dress(ci, tex)
	var p: Dictionary = f["part"]
	var d := float(p.get("density", 1))
	var w := float(p["w"])
	var h := float(p["h"])
	var left := at.x - float(p["ax"]) * 2.0
	var top := at.y - float(p["ay"]) * 2.0
	var mod := Color(1, 1, 1, clampf(alpha, 0.0, 1.0))
	var j := 0
	while j * 2 < h:
		var tall := minf(2.0, h - j * 2)
		var off := roundf((1.0 if j % 2 == 0 else -1.0) * phase * (PHASE_APART - (j % 3) * 2.0))
		ci.draw_texture_rect_region(tex.atlas, Rect2(left + off * 2.0, top + j * 4.0, w * 2.0, tall * 2.0), Rect2(tex.region.position + Vector2(0, j * 2 * d), Vector2(w * d, tall * d)), mod)
		j += 1


## (the Mage's warp) The figure she was stays where she was, coming apart.
func warp_out() -> void:
	if _shown.is_empty():
		return
	_was = {"frame": _shown, "at": position + Vector2(0, -_lift), "t": 0.0}
	_ghost.global_position = Vector2.ZERO
	_ghost.queue_redraw()


## He comes together out of slices over `secs` (a warp: PHASE_IN 0.22; picked on a class card: ARRIVE_IN 0.4).
func phase_in(secs: float) -> void:
	_arrive_t = 0.0
	_arrive_for = secs


## A lot of barrier on him (`k`, his barrier over his life, above 1): a soft cyan glow round him, breathing, a pool of its light at
## his feet; from twice his life, brighter, and motes of light rising off him. Drawn under him (his figure is drawn over).
func _barrier_glow(k: float) -> void:
	var c := Color(0.48, 0.97, 0.94)
	var strong := k >= 2.0
	var breathe := 0.8 + 0.2 * sin(_clock * 2.4)
	var top := -46.0 - _lift
	draw_set_transform(Vector2(0, top), 0.0, Vector2(1.0, 1.75))
	for i in 7:
		var r := (14.0 if strong else 12.0) + float(i) * (5.5 if strong else 4.0)
		draw_circle(Vector2.ZERO, r, Color(c, (0.16 if strong else 0.1) * (1.0 - float(i) * 0.12) * breathe))
	draw_set_transform(Vector2(0, -_lift), 0.0, Vector2(1.0, 0.42))
	for i in 3:
		draw_circle(Vector2.ZERO, 16.0 + float(i) * 8.0, Color(c, (0.26 if strong else 0.16) * (1.0 - float(i) * 0.3) * breathe))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if strong:
		var lit := c.lerp(Color.WHITE, 0.55)
		for i in 16:
			var ph := fmod(_clock * 0.55 + float(i) * 0.0625, 1.0)
			var x := sin(float(i) * 2.39996) * 20.0 + sin(_clock * 1.7 + float(i)) * 2.0
			var y := -6.0 - ph * 90.0 - _lift
			var s := 4.0 if i % 3 == 0 else 2.0
			draw_rect(Rect2(roundf(x), roundf(y), s, s), Color(lit, (1.0 - ph)))


## How far his Strike reaches, tiles. (THE HEROES FIRST: drawn a quarter larger his blade reaches farther, and what one sees is what hits: first/first.gd)
func strike_reach() -> float:
	return first.reach(STRIKE["reach"]) if first != null and First.on(cls) else float(STRIKE["reach"])


## (THE HEROES FIRST) How far another blow of his goes, tiles, as his weapon is drawn (his file's `more`: first/first.gd); `was`: the rules' own.
func drawn(what: String, was: float) -> float:
	return first.drawn(what, was) if first != null and First.on(cls) else was


## (THE HEROES FIRST) How many dots taller he is shown than he was: what stands over his head goes up with it.
func taller() -> float:
	return first.taller if first != null and first.shows() else 0.0


## His life over his head in a fight or when he is hurt (Version 11.2). Its edge takes the colour of what ails him (render.ts,
## the hero's life bar): burning P.fr4, poisoned P.vn4, chilled P.bu4, shocked P.lt3.
func _draw() -> void:
	if not alive:
		return
	# (THE THREE DEFENCES: his barrier is shown round his life globe, not as a shell round him, so that he never wears two bubbles
	# (his words, 27 Nov 2026: “Not the same shape as Guardian, so people just have 2 bubble shields on them for no reason. So I
	# don't think there needs to be anything if you have barrier. It's around your health globe in the corner of the screen”).
	# A lot of it shows on him: more barrier than life, a cyan glow round him; twice his life, brighter, with light rising off him:
	# his “once barrier, the amount of barrier you have exceeds your health pool, you get like a blue glow around your character.
	# And then once it's like double your health, you get something else”.)
	if max_barrier > 0.0 and barrier > max_life:
		_barrier_glow(barrier / maxf(1.0, max_life))
	# (put away in every boss's entrance: boss_cine.gd HERO_BAR_OFF)
	if bar_off or has_meta("no_bar") or preload("res://scripts/bare_film.gd").ON:
		return
	var fighting: bool = monsters != null and monsters.nearest(world, 9.0) != null
	if not fighting and life >= max_life - 0.01 and (max_barrier <= 0.0 or barrier >= max_barrier - 0.01):
		# (the Warlock's pact: always while it is full, he is the demon, or he changes: render.ts)
		if kit != null and kit.has_method("draw_over"):
			kit.draw_over(self, -104.0 - _lift - taller(), 0.0)
		return
	# (a film without writing: check_eye_feast.gd `--bare=1`)
	if has_meta("no_bar"):
		# (or without the bar only: what his kit wears over him, the Gunslinger's six, stays)
		if str(get_meta("no_bar")) == "but his own" and kit != null and kit.has_method("draw_over"):
			kit.draw_over(self, -104.0 - _lift - taller(), 1.0)
		return
	var w := 44.0
	var top := -104.0 - _lift - taller()
	var edge := Color(0.04, 0.04, 0.1, 0.85)
	if burn_t > 0.0:
		edge = Color("#ff8a2a")
	elif poison_t > 0.0:
		edge = Color("#b4cc24")
	elif chill_t > 0.0:
		edge = Color("#58a8f0")
	elif shock_t > 0.0:
		edge = Color("#fff060")
	# (ABILITIES: MANA: the bar two pixels taller, his mana a thin line under the life: render.ts)
	var more := 4.0 if by_mana() else 0.0
	draw_rect(Rect2(-w / 2 - 1, top - 1, w + 2, 7 + more), edge)
	draw_rect(Rect2(-w / 2, top, w * clampf(life / max_life, 0.0, 1.0), 5), Color(0.86, 0.16, 0.24))
	# (THE THREE DEFENCES: his barrier, a cyan line over his life)
	if max_barrier > 0.0 or (Words.DEFENCE_WORDS and shield > 0.0):
		draw_rect(Rect2(-w / 2 - 1, top - 4, w + 2, 4), Color(0.04, 0.04, 0.1, 0.85))
		draw_rect(Rect2(-w / 2, top - 3, w * clampf((barrier + shield) / maxf(max_barrier, barrier + shield), 0.0, 1.0), 2), Color("#7af8f0"))
	if more > 0.0:
		draw_rect(Rect2(-w / 2 - 1, top + 5, w + 2, 2), Color(0.04, 0.04, 0.1))
		draw_rect(Rect2(-w / 2, top + 7, w, 2), Color("#0e0c24"))
		draw_rect(Rect2(-w / 2, top + 7, w * clampf(mana / maxf(1.0, max_mana), 0.0, 1.0), 2), Color("#58a8f0"))
	if kit != null and kit.has_method("draw_over"):
		kit.draw_over(self, top + more, 1.0)


## (main.gd _picked: he has just warped in where the run begins)
func arrive() -> void:
	phase_in(ARRIVE_IN)


## How soon each attack is ready again, 0 to 1 (the HUD).
func readiness() -> Dictionary:
	var out: Dictionary = kit.readiness() if kit != null else {"whirl": 1.0 - _whirl_cd / maxf(0.01, _whirl_full), "lunge": 1.0 - _lunge_cd / maxf(0.01, _lunge_full)}
	# (THREE RINGS THAT CHANGE THE HOLD: the hold's readiness is the ring's while it holds a word)
	if rings != null and rings.armed():
		out["whirl"] = rings.ready_k()
	# (THE PLAIN ROLL, swipe_hold.gd on: its wait)
	if roll != null and SwipeHold.on:
		out["roll"] = roll.readiness()
	return out


## THE SKILL TREES: his talents are changed (one taken, undone, a pick made): what hangs on them is put right (game.ts
## allForHim, refresh). (Their own rules read `talents` as they act: talents.gd PORTED says which are here.)
func talents_changed() -> void:
	if loadout != null:
		loadout.refresh()
	arm()
	if kit != null and kit.has_method("talents_changed"):
		kit.talents_changed()


## THE WARRIOR'S WEAPON (game/talents.ts warriorWeapon, warriorKit, heavyDrawn): his tree's first point picks the greatsword, the
## battle axe or the warhammer. The greatsword's moves are this script's own; the axe's and the hammer's are heroes/warrior_arms.gd,
## its three in his moves' places (the words in them stay where they are), and he is drawn with what he picked (the bake's `axe`
## and `hammer` sets, in his town and anywhere else). Nothing changes while he keeps the one he has.
## THE MOVE IN PLACE i AS HE HAS IT: his weapon's or his tree's (the Warrior's warhammer, Earthquake; his greatsword's Whirl till
## his tree makes it the Whirlwind), not the demon's while the Warlock is it. What a move opening with a level is called by (his
## words, 27 Nov 2026: “when i have the hammer selected form lvl1, when i level up it says "unlocked whirlwind" when earthquake is
## unlocked and whirlwind isnt even what it unlocks with sword at lvl2”).
func own_move_id(i: int) -> String:
	if kit != null and kit.get("form") == "demon":
		return loadout.own_id(i)
	return loadout.id(i)


func arm() -> void:
	# (THE TINKERER: her Gun Arm's tesla coil grows with Intelligence; her Contraption by her pick, its bombs with Dexterity, its
	# energy with Intelligence: game.ts refresh `grows`)
	var grows: Array = ["", "", ""]
	if cls == "tinkerer":
		if has("gunarm"):
			grows[1] = "int"
		if has("contraptions"):
			grows[0] = "int" if preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS or str(picks.get("contraptions", "")) == "energy" else "dex"
	if grows != loadout.grows:
		loadout.grows = grows
		loadout.refresh()
	if cls == "mage" or cls == "ranger" or cls == "tinkerer":
		swap()
		return
	if cls != "warrior":
		return
	var w := Talents.warrior_weapon(talents)
	# (THE GREATSWORD'S HOLD: Whirl, one spin, till his tree's Whirlwind makes it the Whirlwind: game/talents.ts warriorKit)
	var gs: Array = ["strike", "whirlwind" if has("gswhirlwind") else "whirl", "leap"]
	if w == "greatsword" and loadout.form_moves != gs:
		loadout.form_moves = gs
		loadout.refresh()
	if w == weapon and (w == "greatsword") == (kit == null):
		return
	weapon = w
	if w == "greatsword":
		loadout.form_moves = gs
		kit = null
	else:
		loadout.form_moves = Words.data()["warriorKits"][w]
		# (THE HEROES FIRST: the battle axe is the Thrower's: first/thrower.gd)
		kit = load("res://scripts/first/thrower.gd" if First.on("warrior") and w == "battleaxe" else "res://scripts/heroes/warrior_arms.gd").new(self, w)
	loadout.refresh()
	# (his pictures with it, or with a unique of its kind he holds)
	_lay_arts(Skins.worn(cls, _held, arms()))
	_act = ""
	_list = BakedHero.IDLE
	if on_armed.is_valid():
		on_armed.call()


## THE UNIQUE WEAPON IN HIS HAND (render.ts heroArt, art/heroes.ts wornSkin; skins.gd): holding one drawn as itself, his pictures
## are its own (`skin`: its group of the bake), else his class's own (the Warrior's with his tree's war axe or maul, once given).
## Looked at each frame (main.gd), changed only when what he would be drawn with changes.
const Skins := preload("res://scripts/skins.gd")
var skin := ""
var _held = null
var _six_way := ""
## (THE GLADIATOR'S WAY goes by his off hand, `off`: heroes/six_arms.gd)
var _off = null
func dress(item, off = null) -> void:
	_held = item
	_off = off
	var s: Dictionary = Skins.worn(cls, item, arms())
	# (THE GLADIATOR: sword and shield, or two swords: each its own pictures, only the one he holds taken in; his moves' names and cards with them: heroes/six.gd)
	if Six.is_six(cls) and Six.way(cls, off) != _six_way:
		_lay_arts(s)
		return
	if str(s.get("group", "")) == skin:
		return
	_lay_arts(s)


## (heroes.ts heavyDrawn) The Warrior's war axe or maul once his tree has given it ("axe", "hammer"); "" for his great sword.
func arms() -> String:
	if cls != "warrior" or weapon == "greatsword":
		return ""
	return "axe" if weapon == "battleaxe" else "hammer"


## His picture sets, by `s` (a skin, Skins.worn) or his own: in a dungeon, in town; the Warlock's arm blazing too, and his demon (a
## group of its own, kept whatever book he wears).
func _lay_arts(s: Dictionary) -> void:
	var dir := "res://assets/heroes"
	var group := cls
	var places := {"dungeon": "dungeon", "town": "town", "blaze": "blaze"}
	if not s.is_empty():
		group = s["group"]
		places = s
	elif arms() != "":
		group = "warrior-" + arms()
		places = {"dungeon": arms(), "town": arms() + "Town"}
	skin = str(s.get("group", ""))
	# (THE SIX NEW HEROES: heroes/six.gd)
	if Six.is_six(cls):
		_six_way = Six.way(cls, _off)
		Six.named_for(cls, _six_way)
		arts = Six.arts(cls, _six_way)
		art = arts["town" if in_town else "dungeon"]
		return
	# (THE DEMON is drawn the same whatever he holds: heroes/demon.gd)
	if cls == "demon":
		return
	var demon = arts.get("demon")
	group = group_of(group)
	arts = {"dungeon": BakedHero.new(dir, group, places["dungeon"]), "town": BakedHero.new(dir, group, places["town"])}
	if cls == "warlock":
		arts["blaze"] = BakedHero.new(dir, group, places["blaze"])
		arts["demon"] = demon if demon != null else BakedHero.new(dir, "warlock-demon", "demon")
	art = arts["town" if in_town else "dungeon"]


## Whether talent `id` is his (game.ts has).
func has(id: String) -> bool:
	return talents.has(id)


# --- THE SKILL TREES: the Warrior's talents' rules (game/talents.ts; game.ts, under TALENTS and TALENTS2) ---

const Talents := preload("res://scripts/talents.gd")
## (THE WARRIOR'S WEAPON: talents.gd warrior_weapon; what is called when it changes, main.gd: his kit's look laid in the place)
var weapon := "greatsword"
var on_armed := Callable()
## (THE WARRIOR'S BATTLE AXE: Red Mist, his kills counted, and how long it lasts)
var red_mist := 0
var red_mist_t := 0.0
## (Master Stroke: his hits landed since the last certain critical; Unbreakable: spent in this dungeon)
var _strokes := 0
var unbroken := false


## What the talents make of his hit on `m` (game.ts talentHitMult): Executioner, double on one under a quarter of its life.
func _talent_hit_mult(m) -> float:
	var k := 1.0
	var X: Dictionary = Talents.D["warriorTune"]["executioner"]
	if has("executioner") and m.life < m.max_life * float(X["under"]):
		k *= float(X["mult"])
	# (THE MAGE'S TREE: Shatter, frozen enemies take twice as much)
	if has("shatter") and m.frozen_t > 0.0:
		k *= float(Talents.D["tune"]["shatter"])
	# (THE TINKERER's tree: Fortune, she hits harder the more gold she carries: 1% of her gold, as a percent)
	if has("fortune") and monsters != null and monsters.loot != null:
		k *= 1.0 + float(monsters.loot.gold) * float(Talents.D["tinkerTalents"]["fortune"])
	# (THE WARLOCK'S DEMON MADE TERRIBLE: Dread, what is near the demon takes more from him: heroes/warlock.gd)
	if kit != null and kit.has_method("dread_k"):
		k *= kit.dread_k(m)
	# (THE TINKERER'S TURRETS: Crossfire: heroes/tinkerer_rigs.gd)
	if cls == "tinkerer" and kit != null and has("crossfire"):
		k *= kit.rigs.cross_k(m)
	return k


## What the talents take off a blow on him (game.ts hurtHero): Bulwark, 6% less for each awake one close round him, 30% at most;
## Thick Skin, below half his life, 30% less.
func _talent_guard() -> float:
	var k := 1.0
	var T: Dictionary = Talents.D["tune"]
	if has("bulwark") and monsters != null and not Talents.DEFENCE_TALENTS:
		var B: Dictionary = T["bulwark2"]
		var n := 0
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(world) <= m.r + RADIUS + float(B["near"]):
				n += 1
		k *= 1.0 - minf(float(B["most"]), float(B["each"]) * n)
	if has("thickskin") and life < max_life * float(T["thickSkin2"]["below"]) and not Talents.DEFENCE_TALENTS:
		k *= 1.0 - float(T["thickSkin2"]["less"])
	# (THE WARLOCK'S DEMON MADE TERRIBLE: the demon takes less: heroes/warlock.gd)
	if kit != null and kit.has_method("demon_guard"):
		k *= kit.demon_guard()
	return k


## (Shieldwall) His shield, broken, bursts outward: everything near thrown back and stunned (game.ts shieldBurst).
func _shield_burst() -> void:
	var S: Dictionary = Talents.D["tune"]["shieldwall2"]
	_tell({"t": "burst", "x": world.x, "y": world.y, "r": S["r"], "el": "phys", "style": "shock"})
	kick(3.0)
	sfx.play("slam", linear_to_db(0.7))
	_throw_near(float(S["r"]), float(S["far"]), float(S["secs"]))


## (Second Wind) A flask drunk: what is near thrown back, and nothing hurts him for a second (game.ts drinkPotion).
func second_wind() -> void:
	if not has("secondwind"):
		return
	var W: Dictionary = Talents.D["tune"]["secondWind2"]
	_invuln = maxf(_invuln, float(W["secs"]))
	_tell({"t": "shield", "x": world.x, "y": world.y, "secs": W["secs"]})
	_tell({"t": "burst", "x": world.x, "y": world.y, "r": W["r"], "el": "phys", "style": "shock"})
	_throw_near(float(W["r"]), float(W["far"]), 0.0)


## Everything within `rad` of him thrown `far` back from him (game.ts throwMonster), stunned `stun` seconds first if any.
func _throw_near(rad: float, far: float, stun: float) -> void:
	if monsters == null:
		return
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or monsters.shut_in(m) or m.world.distance_to(world) > rad + m.r:
			continue
		if stun > 0.0:
			m.stun_for(stun, "", true)
		m.throw_from(world, far)


## (Drilled Lunge) Every enemy he passes in the air struck once, for its share of the Lunge (game.ts lungeThrough).
func _lunge_through() -> void:
	var D: Dictionary = Talents.D["tune"]["drilledLunge"]
	var hit: Array = _lunge.get("hit", [])
	_lunge["hit"] = hit
	var before := hit.size()
	var r: Dictionary = loadout.r(2)
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or hit.has(m.id) or monsters.shut_in(m):
			continue
		if m.world.distance_to(world) > m.r + RADIUS + float(D["reach"]):
			continue
		hit.append(m.id)
		hit_monster(m, 2, float(r["count_dmg"]) * float(D["share"]), hit.size() > 1)
	if before == 0 and not hit.is_empty():
		_landed_on(2)


## (game.ts talentHit) A hit a talent makes by itself: `share` of his weapon's hit, of element `el`.
func talent_hit(el: String, share: float, i := -1) -> float:
	var b := base_for(el)
	return maxf(1.0, roundf((float(b[0]) + float(b[1])) / 2.0 * share * (1.0 + (float(stats["dmg_pct"]) + _el_pct(el) + might) / 100.0) * word_k(i)))


## WHAT HE ADDS COMPOUNDS (his word of 22 Nov 2026: “And make sure the words, talents, and uniques all work together correctly to
## augment attacks.  I want things to compound as they are added to attacks or abilities.”). A blow of one of his moves is made
## of all of it, each a multiplier on the rest (hit_monster): his weapon's damage, the move's own share as its words make it
## (`dmg_mult`), his damage bonuses and his might, his talents' (_talent_hit_mult), his uniques' (uniques.gd hit_mult), a critical.
## What else he sets off (a talent's arc or burning ground, a unique's own blow, a companion's bite, the Golem's coil, the ground a
## word behind leaves) now takes the same: `side` on each enemy it strikes, his talents' and his uniques' on that enemy; and
## `word_k`, where it comes of one of his moves, what the words in that move make of its hits. So each thing added grows the rest.
func word_k(i: int) -> float:
	if i < 0 or i > 2 or loadout == null:
		return 1.0
	return float(loadout.r(i).get("word_k", 1.0))


## A hit he sets off, `amount`, on `m`: his talents' and his uniques' multipliers on it (move `i` where it comes of one).
func side(m, amount: float, i := -1) -> float:
	if m == null or not is_instance_valid(m):
		return amount
	var k := _talent_hit_mult(m)
	if uniques != null:
		k *= uniques.hit_mult(m, i)
	return maxf(1.0, roundf(amount * k))


## (Kindling) His fire leaves the ground burning where it hits, two seconds; never two such patches closer than `apart`.
func _kindle(at: Vector2, i := -1) -> void:
	if wakes == null or not is_instance_valid(wakes):
		return
	var K: Dictionary = Talents.D["tune"]["kindling2"]
	for z in wakes.list:
		if z.get("from", "") == "kindling" and Vector2(z["x"], z["y"]).distance_to(at) < float(K["apart"]):
			return
	var before: int = wakes.list.size()
	wakes.add_patch(i, "burn", at, float(K["r"]), float(K["secs"]), TalentsTrue.mage_hit(self, "fire", float(K["share"]), i, i), "fire")
	if wakes.list.size() > before:
		wakes.list.back()["from"] = "kindling"


## THE MAGE'S AND THE RANGER'S MOVES TO LEARN (game/swap_moves.ts swapInto; game.ts refresh): the Mage's tap and hold as she has
## set them on her ATTACKS page (`picks` "@tap", "@hold"), any of Wave, Orb and what her tree has given her (Ball, Spear; Nova
## only held), never one move in both; the Ranger's Snare in his Shot's place once his tree gives it, and Snipe or Rally in his
## Volley's (with both, as he has set it). His kit's moves follow (loadout `form_moves`).
const MOVE_PICK := ["@tap", "@hold"]


func swap_moves_for(slot: int) -> Array:
	if cls == "mage":
		var out: Array = ["wave", "orb"]
		if has("ball"):
			out.append("ball")
		if has("spear"):
			out.append("spear")
		if slot == 1 and has("nova"):
			out.append("nova")
		return out
	if cls == "ranger" and slot == 1:
		var holds: Array = []
		if has("snipe"):
			holds.append("snipe")
		if has("scattershot"):
			holds.append("scattershot")
		return holds if not holds.is_empty() else ["volley"]
	return []


func swap() -> void:
	var base: Array = Words.data()["classes"][cls]["moves"]
	var want: Array = base.duplicate()
	var pick_in := func(slot: int) -> String:
		var p = picks.get(MOVE_PICK[slot])
		return str(p) if p != null and swap_moves_for(slot).has(str(p)) else ""
	if cls == "mage":
		var tap: String = pick_in.call(0)
		var hold: String = pick_in.call(1)
		tap = "wave" if tap == "" else tap
		hold = "orb" if hold == "" else hold
		if hold == tap:
			hold = "wave" if tap == "orb" else "orb"
		want[0] = tap
		want[1] = hold
	elif cls == "tinkerer":
		# (her tree's CONTRAPTION: in her Vial Toss's place)
		# (HER TURRETS FROM HER FIRST LEVEL, heroes/tinkerer_turrets.gd: no talent needed)
		if has("contraptions") or preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS:
			want[0] = "contraption"
	elif cls == "ranger":
		if has("snare"):
			want[0] = "snare"
		var hold: String = pick_in.call(1)
		want[1] = hold if hold != "" else swap_moves_for(1)[0]
	var now: Array = [] if want == base else want
	if now == loadout.form_moves:
		return
	loadout.form_moves = now
	loadout.refresh()
	if kit != null and kit.has_method("moves_changed"):
		kit.moves_changed()


## (game.ts moveChoicesOf) The moves place `slot` could be changed to on the ATTACKS page (the one in it first), or none.
func move_choices(slot: int) -> Array:
	if slot > 1 or not (cls == "mage" or cls == "ranger"):
		return []
	var now := [loadout.id(0), loadout.id(1)]
	var list: Array = []
	if cls == "mage":
		list = swap_moves_for(slot).filter(func(m): return m == now[slot] or m != now[1 - slot])
	elif slot == 1:
		list = swap_moves_for(1)
	return list if list.size() > 1 else []


## (game.ts changeMove) Place `slot` changed to the next move it could be: false where it cannot change.
func change_move(slot: int) -> bool:
	var list := move_choices(slot)
	if list.size() < 2:
		return false
	picks[MOVE_PICK[slot]] = list[(list.find(loadout.id(slot)) + 1) % list.size()]
	swap()
	sfx.play("equip")
	return true


## MOVE ON LEARN (his report of 19 Dec 2026, “Allocating the talent to gain BEAM does change orb”, and “Actually pretty mad about
## that”): a Mage who took BEAM kept her Orb on HOLD and nothing said where the Beam was; it waited behind the ATTACKS page's CHANGE.
## With the switch on, the moment she takes one of LEARN_PUTS' moves it goes into its place at once (NOVA, once BEAM, on HOLD, BALL and SPEAR on
## TAP), the words in that place staying there as a CHANGE on the ATTACKS page leaves them, and the line LEARN_SAYS tells her so; the
## move it took the place of is kept (picks "@was:<id>") and put back if the talent is undone. She may still set tap and hold
## herself. ON at his yes of 19 Dec 2026 (`--moveonlearn=0` gives the game as before for a run; main.gd). Where the move is, the
## talent's own card says (learn_lines), as long as it shows.
static var MOVE_ON_LEARN := true
const LEARN_PUTS := {"nova": 1, "ball": 0, "spear": 0}
const LEARN_SAYS := "%s is on %s now. Change your attacks on the ATTACKS page."
const PLACE_NAME := ["TAP", "HOLD"]


## Move `id` just learned: put into its place, with the switch on: the line to say, or "".
func move_learned(id: String) -> String:
	if not MOVE_ON_LEARN or cls != "mage" or not LEARN_PUTS.has(id):
		return ""
	var slot: int = LEARN_PUTS[id]
	if not swap_moves_for(slot).has(id) or loadout.id(slot) == id:
		return ""
	picks["@was:" + id] = loadout.id(slot)
	picks[MOVE_PICK[slot]] = id
	swap()
	return LEARN_SAYS % [str(Words.skill(id)["name"]).to_upper(), PLACE_NAME[slot]]


## (MOVE ON LEARN, on) The lines the talent `id`'s card says, read from where its move is now: on TAP or HOLD, or on neither; the
## second sentence broken by hand, the same way in both cases.
## Empty for any other talent, one not taken, or the switch off.
func learn_lines(id: String) -> Array:
	if not MOVE_ON_LEARN or cls != "mage" or not LEARN_PUTS.has(id) or not talents.has(id):
		return []
	var name := str(Words.skill(id)["name"]).to_upper()
	for slot in PLACE_NAME.size():
		if loadout.id(slot) == id:
			return ["%s is on %s now." % [name, PLACE_NAME[slot]], "Change attacks on", "the ATTACKS page."]
	return ["%s is not on an attack." % name, "Equip the attack on", "the ATTACKS page."]


## Move `id`'s talent undone: the move it took the place of, put back (only where it was put by move_learned and is still there).
func move_unlearned(id: String) -> void:
	if not LEARN_PUTS.has(id):
		return
	var was = picks.get("@was:" + id)
	picks.erase("@was:" + id)
	if was == null:
		return
	var slot: int = LEARN_PUTS[id]
	if str(picks.get(MOVE_PICK[slot], "")) == id:
		picks[MOVE_PICK[slot]] = was
	swap()


## (THE WARRIOR'S WARHAMMER, game.ts smashed) What a Smash struck: pushed a little back from him along the blow, where there is
## floor, and dazed toward a stun, its daze fading meanwhile (WARRIOR_TUNE.smash; his words of 11 Nov 2026, 09:41: “Tap should have
## a small knockback and high stun buildup/chance”).
func smashed(m, way: Vector2) -> void:
	var S: Dictionary = Talents.D["warriorTune"]["smash"]
	# (THE HEROES FIRST: a hit moves nobody unless its own text says so; his pick, 30 Dec 2026)
	if not m.boss and not First.on(cls):
		var n: Vector2 = m.world + way * float(S["knock"])
		if map.open_at(floori(n.x), floori(n.y)):
			m.world = n
	var was: float = maxf(0.0, m.daze - (_clock - m.daze_at) * float(S["fade"]))
	m.daze = was + float(S["daze"])
	m.daze_at = _clock
	if m.daze >= 1.0 - 1e-9:
		m.daze = 0.0
		m.stun_for(float(S["stun"]), "", true)


## A MONSTER'S MELD MAKING HIS BURN OR POISON WORSE (`what` "burn" or "poison", `id` the meld's): `k` times as bad, and if
## `faster`, run out `k` times sooner (the same in all, sooner). Once a burn (or poison) for each meld: a blow after a blow
## made it worse each time, without end (found as the damage test showed the hero's own Brand doing so, 24 Nov 2026).
func worse(what: String, id: String, k: float, faster := false) -> bool:
	if not worse_f(what, id, what + "_dps", k):
		return false
	if faster:
		set(what + "_t", float(get(what + "_t")) / k)
	return true


## THE SAME FOR ANY ILL ON HIM (the bug hunt's second round, 25 Nov 2026: Omen's curse deepened blow by blow to three hundred times
## the harm, Manacle's root to eight minutes, Stormglass's shock to over an hour, the Bleeding melds' bleeds to many times his life):
## his `field` (bleed_dps, hex_more, root_t, ...) `k` times, once while the ill `what` lasts (its time, `what`_t, above nothing);
## its end lets the meld do it again to the next. Returns whether it did.
func worse_f(what: String, id: String, field: String, k: float) -> bool:
	var key := what + ":" + id + ":" + field
	if _worse.has(key) or float(get(what + "_t")) <= 0.0:
		return false
	_worse[key] = true
	set(field, float(get(field)) * k)
	return true


## (each frame: the ills that have run out let their melds go)
func _worse_sweep() -> void:
	if _worse.is_empty():
		return
	for key in _worse.keys():
		if float(get(str(key).get_slice(":", 0) + "_t")) <= 0.0:
			_worse.erase(key)
