## A monster on the floor, as game.ts updateMonsters runs one:
##   SLEEP until it sees the hero within 9 tiles (TUNE.aggroRadius), and then its pack wakes with it (wakeUp: within 14).
##   CHASE: straight at him when it sees him and he is within 2.5 tiles, else down the flow field (nav.ts flowField). A
##     melee monster stops at reach * 0.8 + his radius; one that shoots stands once it sees him within keepMax.
##   ITS MOVES (THE MONSTERS' ATTACKS, game.ts pickMove / startMove / landMove; monster_moves.gd): when its wait is out, the
##     biggest of its moves that is ready and that he is in reach of (and it sees him, but for calling the dead): it winds
##     up, what it is about to do marked on the floor (a slam's circle, a charge's line, a line of aim, the Lockdown's
##     bars); it lands; it recovers; it waits `after`, the move its own cooldown. One without moves has its one blow.
##   WINDUP, then the blow if he is still within range + (r - 0.32) + 0.45 + his radius, or an arrow loosed.
##   RECOVER, its wait set (cooldown, or the move's `after`, times 0.9 to 1.2).
##   CHARGE (the red troll): down his line at 10 tiles a second; the hero met on it struck once and knocked aside; at the
##     line's end, or anything that stops him, he pulls up.
##   RISE (the dead the Warden calls): crawling out of the ground, no more than a picture, then into the fight.
##   FLOORS 3 TO 5 (ACTION_F3, ACTION_F4, THE NEW MONSTERS): the green troll's RAMPAGE (two swings and a leaping slam, he
##     carried on through it) and his BULL RUSH (his stop carrying him on); the BONEWARD's thrust, its spear thrown (then it
##     fights with its shield, goes for its spear and stoops for it: PICKUP) and its SHIELD WALL (a blow from before it
##     glances off); the high priest's fire bolt and his CENSER's burning smoke; the dagger cultist's FRENZY of four stabs.
##   Struck: it flashes (0.12 s), shows its life for 4 s, wakes. Killed: it falls (its die list) and lies 30 s, fading
##   over the last 1.5 (BODIES); its marks on the floor go with it.
##   WHAT THE HERO'S WORDS DO TO IT (game.ts hitMonster, chillMonster, poisonMonster, stunMonster, staggerMonster, damageMonster,
##     updateMonsters, updateDots; the hit itself is the hero's: hero.gd hit_monster): it BURNS (Flame: half its burning a
##     second every half second, 3 s); it is CHILLED (Frost: its steps and its charge slower by the chill's share, its wind-ups
##     by two fifths of it, 2.5 s) and a second chilling hit FREEZES it (1.1 s, an elite 0.6 s, then not again for 4 s; never
##     a boss); it is POISONED (each hit a dose, 8 at most, 4 s from the last; half its poison a second every half second); it
##     is STUNNED (Heavy: 0.8 s, an elite half that; never a boss) or STAGGERED by cracked ground (0.55 s, and not again for
##     1.5 s after; never a boss): frozen, stunned or staggered it does nothing, and what it was winding up is broken off.
##   ITS OWN WORDS (game.ts monsterElement, halfOf, wordShare, hurtHero; the harm itself is the hero's: hero.gd hurt_by): its
##     blow is of the first of Flame, Frost and Lightning among its words, else of its kind's own element; every blow, shot and
##     mark of its carries its words to him (`blow`, `harm_hero`); a pack's minion carries its leader's at half strength (and
##     half of a blow made Flame, Frost or Lightning so is of its kind's own element), whole for 5 s after the skeleton
##     champion's cry (`rally_t`; heard only by minions carrying his words: monsters.gd hears_cry). SWIFT: its waits between
##     blows 30% shorter (a minion's 15%: game.ts monsterAttack, landMove). What Power and Swift give its life, its damage and
##     its pace is in its numbers already (game.ts spawn, monsters.json).
##   OVER ITS HEAD, over the dark (render.ts drawBars): its life's bar while it is hurt, and always over an elite and each of a
##     blue pack; an elite's name, and a blue pack's once over the first of it in sight, in its colours; the rune of the word
##     it carries over an elite's or a boss's head, bobbing: what its death will leave (`_Over`).
extends Node2D

const Ink := preload("res://scripts/ink.gd")
const FreePlace := preload("res://scripts/free_place.gd")

const _Brute2F := preload("res://scripts/act1/brute2.gd")
const _Warden2F := preload("res://scripts/act1/warden2.gd")
const Melds52T := preload("res://scripts/melds52.gd")
const SceneSafe := preload("res://scripts/scene_safe.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const CultBurst := preload("res://scripts/cult_burst.gd")
const CultAnew := preload("res://scripts/cult_anew.gd")
const FoeHigh := preload("res://scripts/foe_meldshigh.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
## (THE BOSSES PAINTED AGAIN, and every picture whose dots are places in a list of colours: one table: anew.gd)
const EyeAnew := preload("res://scripts/act1/eye_anew.gd")
const Anew := preload("res://scripts/anew.gd")
const Voices := preload("res://scripts/boss_voices.gd")
const Stags := preload("res://scripts/stag_anew.gd")
const CantorAnew := preload("res://scripts/act1/cantor_anew.gd")
const PrincessAnew := preload("res://scripts/princess_anew.gd")
const Iso := preload("res://scripts/iso.gd")
## (floor 2's cell row's two figures, painted truly from all eight sides: scripts/cell_row.gd, behind CELL_ROW_LOOK, off)
const CELL_ROW_FIGURES := ["irons8", "turnkey8", "turnkey_anew"]
## (FLOOR 2'S WALL CLIMBERS, painted truly from all eight sides: their lists their own (assets/climber/lists.json); climber.gd, behind
## main.gd WALL_CLIMBERS, off)
const CLIMBER_FIGURES := ["climber8"]
## (FLOOR 4 LONGER, THE DIGGERS' BREACH: its three figures, their lists the breach's own (assets/breach/lists.json): the lesser
## fleshmancer, the tide's dead, the Ossuary Golem he raises out of the heap: diggers_breach.gd lay_floor)
const BREACH_FIGURES := ["breachfm", "breachdead", "breachgolem"]
const BakedFigure := preload("res://scripts/baked_figure.gd")
## (a monster whose figure's pictures are held only near him is drawn from them within this many tiles of him: past what he can see
## of it, a tall one on a phone held upright among them (its screen reaches about 25 tiles from him at its corners); monsters.gd
## NEAR_FETCH asks for them well before)
const NEAR_SHOW := 30.0
const MM := preload("res://scripts/monster_moves.gd")
const GolemHurl := preload("res://scripts/act1/golem_hurl.gd")
const BossEnd := preload("res://scripts/boss_end.gd")
const Words := preload("res://scripts/words.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const ReapRules := preload("res://scripts/meldsreap_rules.gd")
const PrizeCarry := preload("res://scripts/prize_carry.gd")
const Headsman := preload("res://scripts/headsman.gd")
const HeadsmanAnew := preload("res://scripts/headsman_anew.gd")
const Amalgam := preload("res://scripts/amalgam.gd")
const Chained := preload("res://scripts/chained.gd")
const ChainedRare := preload("res://scripts/chained_rare.gd")
const ChainAnew := preload("res://scripts/chained_anew.gd")
## (THE CHAINED FOE MADE PLAIN: his slip's lettering, and the iron line under it)
const CHAIN_TEXT := Color("#f2eee6")
const CHAIN_EDGE := Color("#9a98a8")
const Stoker := preload("res://scripts/stoker.gd")
const StokerAnew := preload("res://scripts/stoker_anew.gd")
const Fleshmancer := preload("res://scripts/fleshmancer.gd")
const FleshAnew := preload("res://scripts/fleshmancer_anew.gd")
## (THE WARDEN WEARS THE PRISON, off: act1/warden_anew.gd WARDEN_ANEW)
const WardenAnew := preload("res://scripts/act1/warden_anew.gd")
const FleshFight := preload("res://scripts/flesh_fight.gd")
const MiniFm := preload("res://scripts/minifm.gd")
const Keybearers := preload("res://scripts/keybearers.gd")
## (FLOOR 2 LONGER, THE CELL ROW: the turnkey, by his own rules: turnkey.gd; cell_row.gd)
const Turnkey := preload("res://scripts/turnkey.gd")
const TurnkeyNew := preload("res://scripts/turnkey_anew.gd")
## THE BOSSES THAT FIGHT BY THEIR OWN RULES (game/bosses.ts BossRules), each a script of its own with `step(m, dt, hero)`, handed
## the monster every frame it is awake in place of the common rules below (and `died(m)`, if it has one, as it falls): by kind.
const CensorAnew := preload("res://scripts/censor_anew.gd")
## A PATH IN PLACE OF A SCRIPT (memory, 2 Jan 2027): taken in as the first of that kind is laid, not as the app starts (`rules_of`; fetched on the way through
## the portal: portal_ahead.gd _make_folk). A new kind: its path here, never `preload`.
const BOSS_AI := {
	"headsman": Headsman,
	"amalgam": Amalgam, "mite": Amalgam.Mite, "beast": Amalgam.Beast,
	"chained": Chained,
	"stoker": Stoker,
	"fleshmancer": Fleshmancer,
	"minifm": MiniFm,
	"keyblade": Keybearers.Knife,
	"keyflame": Keybearers.Flame,
	# (THE COMMON MONSTERS OF FLOORS 6 TO 8, each by its kind's own rules: game/act1_rules/; scripts/act1/)
	"qgolem": "res://scripts/act1/qgolem.gd", "rubbling": "res://scripts/act1/rubbling.gd",
	"firepot": "res://scripts/act1/firepot.gd", "chanter": "res://scripts/act1/chanter.gd",
	"vulture": "res://scripts/act1/vulture.gd", "crawler": "res://scripts/act1/crawler.gd",
	"devil": "res://scripts/act1/devil.gd", "scorpion": "res://scripts/act1/scorpion.gd",
	# (THE COMMON MONSTERS OF FLOORS 9 AND 10, and floor 9's two side bosses: game/act1_rules/; scripts/act1/)
	"wolf": "res://scripts/act1/wolf.gd", "deer": "res://scripts/act1/deer.gd",
	"leech": "res://scripts/act1/leech.gd", "spawn": "res://scripts/act1/spawn.gd",
	"drowned": "res://scripts/act1/drowned.gd",
	"warchief": "res://scripts/act1/warchief.gd", "mistwolf": "res://scripts/act1/mistwolf.gd",
	# (THE RIFT'S GUARDIAN: rift_play.gd, behind rift.gd RIFT, off)
	"winterwolf": "res://scripts/rift_wolf.gd",
	# (THE QUARRY'S FOREMAN, the carvers' floor's champion, his own fight: act1/foreman.gd, behind its switch FOREMAN, off)
	"foreman": "res://scripts/act1/foreman.gd",
	# (THE BOSSES OF FLOORS 8 AND 9, each by his own rules: game/act1_rules/cantor.ts, stag.ts; scripts/act1/)
	"cantor": "res://scripts/act1/cantor.gd", "stag": "res://scripts/act1/stag.gd",
	# (THE BOSSES OF FLOORS 6 AND 7, each by its own rules: game/act1_rules/unfinished.ts, queen.ts)
	"unfinished": "res://scripts/act1/unfinished.gd", "queen": "res://scripts/act1/queen.gd",
	# (FLOOR 10'S BOSS, THE SWAMP COLOSSUS, and his tentacles, of his kind: game/act1_rules/colossus.ts; scripts/act1/colossus.gd)
	"eye": "res://scripts/act1/colossus.gd",
	# (THE CITY'S COMMON MONSTERS, floors 11 to 15, each by its kind's own rules: game/act1_rules/; scripts/act2/)
	"hushed": "res://scripts/act2/hushed.gd", "hound": "res://scripts/act2/hound.gd",
	"scribe": "res://scripts/act2/scribe.gd", "watch": "res://scripts/act2/watch.gd",
	# (THE CITY'S BOSSES: floor 11's, the Crier)
	"crier": "res://scripts/act2/crier.gd",
	# (floor 12's: the plague rats, the dredgers, and its boss, the Rat King)
	"rat": "res://scripts/act2/rat.gd", "dredger": "res://scripts/act2/dredger.gd", "ratking": "res://scripts/act2/ratking.gd",
	# (floor 13's: the fieldhands, the carters, and its double boss, the Scraper and the Quill)
	"fieldhand": "res://scripts/act2/fieldhand.gd", "carter": "res://scripts/act2/carter.gd",
	"scraper": "res://scripts/act2/scraper.gd", "quill": "res://scripts/act2/quill.gd",
	# (floor 14's: the patients, the orderlies, and its boss, the Physician)
	"patient": "res://scripts/act2/patient.gd", "orderly": "res://scripts/act2/orderly.gd",
	"physician": "res://scripts/act2/physician.gd",
	# (floor 15's: the inklings, the bookwardens, and its boss, the Censor)
	"inkling": "res://scripts/act2/inkling.gd", "bookwarden": "res://scripts/act2/bookwarden.gd",
	"censor": "res://scripts/act2/censor.gd",
	# (THE HIGH CITY, floors 16 to 20, each by its kind's own rules: game/act1_rules/; scripts/act3/. Floor 16's: the swans, the
	# gardeners, the grooms, the palace guard)
	"swan": "res://scripts/act3/swan.gd", "gardener": "res://scripts/act3/gardener.gd",
	"groom": "res://scripts/act3/groom.gd", "pguard": "res://scripts/act3/pguard.gd",
	# (and its boss, the Princess)
	"princess": "res://scripts/act3/princess.gd", "pswan": "res://scripts/act3/pswan.gd",
	# (floor 17's: the masked dancers, the footmen, the Silent Order (floors 19 and 20 theirs too), and the Prince)
	"dancer": "res://scripts/act3/dancer.gd", "footman": "res://scripts/act3/footman.gd",
	"order": "res://scripts/act3/order.gd", "prince": "res://scripts/act3/prince.gd",
	# (floor 18's: the ladies-in-waiting, your reflections, the queen's guard, and the Queen)
	"lady": "res://scripts/act3/lady.gd", "reflection": "res://scripts/act3/reflection.gd",
	"qguard": "res://scripts/act3/qguard.gd", "gqueen": "res://scripts/act3/gqueen.gd",
	# (floor 19's: the crossbowmen on the walls, the king's knights; the Order's armed last are the Order's)
	"xbow": "res://scripts/act3/xbow.gd", "kknight": "res://scripts/act3/kknight.gd",
	# (and its boss, the King)
	"gking": "res://scripts/act3/gking.gd",
	# (floor 20's: the Hush in its own shapes)
	"hshape": "res://scripts/act3/hshape.gd", "rshadow": "res://scripts/act3/rshadow.gd",
	"rshade": "res://scripts/act3/rshade.gd", "moth": "res://scripts/act3/moth.gd",
	# (endless mode's final boss, at the bottom of the shaft: act3/wsboss.gd)
	"wsboss": "res://scripts/act3/wsboss.gd",
	# (FLOOR 2'S WALL CLIMBERS, over the castle's outer wall into its courtyards: climber.gd; laid by climbers.gd behind main.gd
	# WALL_CLIMBERS, off)
	"climber": "res://scripts/climber.gd",
	# (THE OPEN DUNES' SIX, the desert's first floor, behind its switch, off: dunefolk/folk.gd)
	"dune_jackal": "res://scripts/dunefolk/jackal.gd", "dune_devil": "res://scripts/dunefolk/devil.gd",
	"dune_grub": "res://scripts/dunefolk/grub.gd", "dune_raider": "res://scripts/dunefolk/raider.gd",
	"dune_archer": "res://scripts/dunefolk/archer.gd", "dune_giant": "res://scripts/dunefolk/giant.gd",
	# (the slot canyon's four: canyonfolk/)
	"canyon_bat": "res://scripts/canyonfolk/bat.gd", "canyon_vulture": "res://scripts/canyonfolk/vulture.gd",
	"canyon_snake": "res://scripts/canyonfolk/snake.gd", "canyon_golem": "res://scripts/canyonfolk/golem.gd",
	# (the desert's other floors', and its bosses: desert.gd)
	"town_imp": "res://scripts/townfolk/imp.gd", "town_lizard": "res://scripts/townfolk/lizard.gd", "town_guard": "res://scripts/townfolk/guard.gd",
	"town_camel": "res://scripts/townfolk/camel.gd", "town_rider": "res://scripts/townfolk/rider.gd",
	"salt_worm": "res://scripts/saltfolk/young.gd", "salt_crab": "res://scripts/saltfolk/crab.gd", "salt_cultist": "res://scripts/saltfolk/cultist.gd",
	"tomb_mummy": "res://scripts/tombfolk/mummy.gd", "tomb_scarab": "res://scripts/tombfolk/scarab.gd", "tomb_cobra": "res://scripts/tombfolk/cobra.gd",
	"tomb_priest": "res://scripts/tombfolk/priest.gd", "tomb_guardian": "res://scripts/tombfolk/guardian.gd",
	"sandking": "res://scripts/act4/sandking_army.gd", "pharaoh2": "res://scripts/pharaoh2_boss.gd", "king_soldier": "res://scripts/act4/king_people.gd", "king_heap": "res://scripts/act4/king_heap.gd", "flood": "res://scripts/flood_fight.gd", "saltworm": "res://scripts/salt_boss.gd",
	"djinn": "res://scripts/djinn_rules.gd", "djinnsmoke": "res://scripts/djinn_smoke.gd",
	# (THE BROKEN TUSK'S, behind the trolls' jungle's switch, off: junglefolk/folk.gd; its finbacks are a crowd's: horde.gd one)
	"jungle_monkey": "res://scripts/junglefolk/monkey.gd", "jungle_hunter": "res://scripts/junglefolk/hunter.gd", "jungle_turtle": "res://scripts/junglefolk/turtle.gd",
	# (THE LAST MOORING'S FOUR, behind the shore's switch, off: shorefolk/folk.gd)
	"shore_eel": "res://scripts/shorefolk/eel.gd", "shore_gull": "res://scripts/shorefolk/gull.gd",
	"shore_figurehead": "res://scripts/shorefolk/figurehead.gd", "shore_hulkback": "res://scripts/shorefolk/hulkback.gd",
}


## Kind `k`'s rules, the script; what it lays on the floor taken in with it (act1/marks.gd `want`), so that nothing is read from the disk in a fight.
static func rules_of(k: String):
	preload("res://scripts/act1/marks.gd").want(k)
	var r = BOSS_AI.get(k)
	return load(r) if r is String else r


## (floors 6 to 8's: the chanter's ward over the cult near it, the jostle of those up in the air or under the lip: act1.gd)
const Act1 := preload("res://scripts/act1/act1.gd")

const AGGRO := 9.0
const WAKE_PACK := 14.0
const HERO_R := 0.3
const RECOVER := 0.3
## THE BOSSES' DEATHS SEEN WHOLE (the launch audit's films, 14 Dec 2026): a boss's death plays whole and his body lies (BODY_LIES),
## but what he drops landed on him at once, its pictures and names over his fall. 1: what he drops held back, unseen and not to be
## taken, till his death has played; 2: laid clear of his body, at once; 3: both, laid round him and shown once his death has played
## (the last boss's death is played before he falls: 3 is 2). ON AT 3, his pick (pop-up, 14 Dec 2026): “Held back, then a ring
## (Recommended)”. --bossdeaths=0 is today's way, for a run.
static var BOSS_DEATHS := 3

## ELITES' NAMES MAKE ROOM FOR EACH OTHER (the launch audit of 19 Dec 2026: four Guardians shoulder to shoulder on The Queen's Eyrie,
## their names drawn over one another and none to be read). ON: each frame the names of the named in sight (an elite's, a yellow
## pack's leader's, a blue pack's one name) are set out from the one nearest the eye (the lowest on the screen) up, each lifted with
## the rune it carries until it is clear of those set already, a game pixel between, as a stronghold's waves' are (_altar_layout).
## ON since his yes to the pictures (docs/audit/2026-12-19/looks/names_room.png), by pop-up, 19 Dec 2026: “Yes, tomorrow
## (Recommended)”. `--namesroom=0` for a run as before.
const CrowdWords := preload("res://scripts/crowd_words.gd")
static var NAMES_ROOM := true


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--namesroom="):
			NAMES_ROOM = a != "--namesroom=0"


## (the kinds left as today under it: the Drowned Eye's death is drawn by his fight on its mark, 12.5 s, not by his own pictures,
## which have no "die": held for 0 s, his drops were laid round him at once, seen all through his death. Remove a kind to give it way 3.)
const BOSS_DEATHS_NOT := ["eye"]
const BODY_LIES := 30.0
const BODY_FADES := 1.5
const BAR_FOR := 4.0
## LITTLE RED BARS (the owner, 26 Dec 2026: “we need enemy life bars above their heads.  Just little red ones.”; of two pictures he picked the one that comes with the first hit): over whoever is hurt, from
## the first blow till it is dead or whole again, not four seconds (BAR_FOR); all of them red; over one of a crowd too (crowd_bars.gd); none over a boss, his is at the screen's edge. ON for everybody;
## `--redbars=0` as before, for a run (main.gd).
static var RED_BARS := true
## (how wide, game pixels: any other's, one's with a name, the largest's)
const BAR_WIDE := [16.0, 20.0, 24.0]
## (game.ts: the voice of each kind, sound_families.ts VOICE, and its blow's sound, ATK; each name has two takes)
const VOICE := {
	"skeleton": "bones", "archer": "bones", "champion": "bones", "marksman": "bones", "beast": "bones", "mite": "bones", "boneward": "bones",
	"brute": "troll", "bat": "bat", "shade": "spirit",
	"vulture": "vulture", "crawler": "bug", "scorpion": "bug", "rubbling": "stone", "qgolem": "stone", "foreman": "stone", "devil": "devil",
	# (floors 9 and 10's, and floor 9's side bosses)
	"wolf": "wolf", "mistwolf": "wolf", "winterwolf": "wolf", "deer": "deer", "leech": "leech", "spawn": "leech", "drowned": "spirit", "warchief": "troll",
	# (the city's: sound_families.ts VOICE, its third batch the silent ones)
	"rat": "rat", "inkling": "ink", "bookwarden": "book", "hound": "hound", "hushed": "hushed", "fieldhand": "hushed", "patient": "hushed", "watch": "watch",
	# (the High City's)
	"swan": "swan", "moth": "moth", "rshadow": "spirit", "reflection": "spirit", "order": "order", "hshape": "hshape", "gardener": "hushed",
	"groom": "hushed", "rshade": "rshade",
	# (THE HUMAN ENEMIES, the queue's "Make voices for the human enemies". The High City's soldiers are Hushed: the city watch's
	# wordless sounds, breath, cloth and armour; his pick, 25 Nov 2026, “Watch's sounds (Recommended)”)
	"footman": "watch", "xbow": "watch", "pguard": "watch", "qguard": "watch", "kknight": "watch",
	# (the cult of the first floors, one voice for the five, a real voice, its shout as it sees him ("Heretic!"), its grunt on a big
	# hit, its death cry, two takes each; his pick, “Yes, two takes each (Recommended)”: assets/sound/cult_*, made by ElevenLabs,
	# the voice Malakor, tools/godot_enemy_voice.sh)
	"cultist": "cult", "dagger": "cult", "priest": "cult", "chanter": "cult", "firepot": "cult",
	# (floor 2's wall climbers, of the cult: climber.gd)
	"climber": "cult",
	# (the open dunes' six: dunefolk/folk.gd)
	"dune_jackal": "hound", "dune_devil": "devil", "dune_grub": "bug", "dune_raider": "watch", "dune_archer": "watch", "dune_giant": "stone",
	"canyon_bat": "bat", "canyon_vulture": "vulture", "canyon_snake": "bug", "canyon_golem": "stone",
}
const ATK := {
	"skeleton": "atkBones", "champion": "atkBones", "beast": "atkBones", "mite": "atkBones", "brute": "atkTroll", "bat": "atkBat",
	"dagger": "atkDagger", "cultist": "atkHex", "priest": "atkHex", "boneward": "atkShield", "shade": "atkSpirit", "climber": "atkDagger",
	"chanter": "atkHex", "vulture": "atkVulture", "crawler": "atkSting", "scorpion": "atkSting", "rubbling": "atkStone", "qgolem": "atkStone", "foreman": "atkStone", "firepot": "atkFirepot",
	"wolf": "atkBite", "mistwolf": "atkBite", "winterwolf": "atkBite", "deer": "atkAntler", "leech": "atkLeech", "spawn": "atkLeech", "drowned": "atkSpirit", "warchief": "atkTroll",
	# (the city's)
	"rat": "atkRat", "ratking": "atkRat", "hushed": "atkClub", "watch": "atkClub", "inkling": "atkInk", "bookwarden": "atkBook",
	# (the High City's)
	"qguard": "atkShield", "rshadow": "atkSpirit", "reflection": "atkSpirit", "swan": "atkSwan", "moth": "atkMoth", "footman": "atkSteel",
	"kknight": "atkSteel", "pguard": "atkSpear", "xbow": "atkCrossbow", "rshade": "rshade",
}
## (sound_families.ts BOSS_VOICE: the bosses that roar: their roar as the fight begins, their hurt, their death. The Stoker's
## is in the game's table too and is never heard there: he is an elite, and these wait on a boss. The Warden, the Headsman
## and the Fleshmancer have none: the common roar.)
const BOSS_VOICE := {"chained": "chained", "amalgam": "amalgam",
	# (the Hollow Stag, floor 9's, a beast who bellows; the Cantor has none: the common roar)
	"stag": "stag",
	# (the bosses of floors 6 and 7)
	"unfinished": "unfinished", "queen": "cqueen",
	# (the Swamp Colossus: his roar as he is first come upon is the old Eye's; his hurt and his death his own: colossus.gd hurt_voice, died)
	"eye": "eye",
	# (the city's: the Rat King's roar, and the silent bosses', sound_families.ts BOSS_VOICE)
	"ratking": "ratking", "crier": "crier", "scraper": "scraper", "quill": "quill", "censor": "censor",
	# (the High City's: the Princess, silent but for her vines)
	"princess": "princess"}

var mgr  # monsters.gd
## (HORDES, horde.gd: one of the rabble, rabble.gd)
var rabble := false
var art: BakedFigure
## (one of a kind's other looks, game.ts Monster.form: the palace guard's four, floor 16)
var form := 0
var def: Dictionary
var kind := ""
var world := Vector2.ZERO
var face := Vector2(0.7071, 0.7071)
var r := 0.32
## (THE CITY'S WORDS: SPLITTING, on it: one of the two it split into as the one carrying it fell (splits no more), drawn `look` the
## size: game.ts splitMonster)
var split := false
var look := 1.0
## (THE CITY'S WORDS in his moves: HEXING's curse on it (it takes `hex_more` more, for `hex_t`); STILLING, its time slowed by
## `still_k` for `still_t`; BINDING, held where it stands for `bind_t`, and not held again for `bind_again`: hero.gd, city_words.gd)
var hex_t := 0.0
var hex_more := 0.0
var still_t := 0.0
var still_k := 0.0
var bind_t := 0.0
## (THE ASSASSIN HAS GONE THROUGH IT, heroes/assassin.gd: for so long it stands just as it stood, struck and not knowing it yet; then it falls)
var cut_still := 0.0
var bind_again := 0.0
## (the Ranger's Snare: not held by one again till this runs out, as Binding's `bind_again`: heroes/ranger.gd)
var snare_again := 0.0
## (THE HIGH CITY'S SEVEN LAST WORDS: BLEEDING in his moves, it bleeds `bleed_dps` for `bleed_t`, `bleed_move` times as much while it
## walks (where it was at the last bite, `bleed_at`); and its own words: MIRRORING's wait before harm goes back again, SURGING's
## shockwave's clock, the gold PLUNDERING stole from him, and whether REAPING has stood it up once already: last_words.gd)
var bleed_t := 0.0
var bleed_dps := 0.0
## (THE WARLOCK's tree: Terrible Roar, how long it runs from him yet)
var flee_t := 0.0
## (THE WARRIOR'S WARHAMMER: Smash's daze toward a stun, and when it was last added to, on his clock: hero.gd smashed)
var daze := 0.0
var daze_at := 0.0
var bleed_move := 0.0
var bleed_at := Vector2.INF
## (THE WARLOCK, game/warlock.ts: his HELLFIRE on it (his bolt's), `hell_dps` a second for `hell_t`; his CURSE's smoulder, `curse_dps`
## for `curse_t`: a cursed one dying spreads every burn on it to those near it, monsters.gd spread_burns)
var hell_t := 0.0
var hell_dps := 0.0
var curse_t := 0.0
var curse_dps := 0.0
## THROWN (game.ts throwMonster, flyThrown): flung away from a place, so far in so long, {vx, vy, t}; a wall stops it
var thrown := {}
## (THE BRAWLER's uppercut, game.ts popUp: how high it is thrown up now, game pixels; heroes/brawler.gd sets it)
var pop := 0.0
## (THE SKILL TREES REMADE: Giant Slayer's cracks in its guard: 3% more from everything each, ten at most: game.ts m.cracks)
var cracks := 0
## (THE SKILL TREES: shocked by a lightning hit, so long: what the Mage's Overload works on: game.ts m.shockT)
var shock_t := 0.0
## SHOCK (THE DAMAGE WORDS REWORKED, words.gd SHOCK; his words, 29 Nov 2026: “On hit, applies Shock.  Shocked enemies periodically
## arc bolts to other shocked enemies for 40% damage.”; “Change the game to my Shock (Recommended)”). A state that stays, for as
## long as `shock_t` has left (the old mark's own clock: all that read "shocked" read Shock): what each of its bolts does
## (`shock_dmg`: the bolt's share of the blow that Shocked it, as it landed), whose it is (`shock_skill`: his move, -1 none;
## `shock_meld`: the melded word in front of that move, whose twists ride its bolts) and how many more enemies each of its bolts
## goes to (`shock_more`: Overcharge's). On the beat (monsters.gd _shock_beat) it sends its bolt to the nearest other Shocked
## enemy. Nothing of this with the switch off: `shock_dmg` stays 0.
var shock_dmg := 0.0
## (GROUND_STATES, words.gd: its Burn was laid by Burning Ground, not by a hit: such a Burn does not set off Fumes' cloud)
var burn_ground := false
var shock_skill := -1
var shock_meld := ""
var shock_more := 0
## (a blow of lightning about to land on it is to leave it Shocked for so long: shock_mark)
var _shock_pend := 0.0
var mirror_t := 0.0
var surge_t := -1.0
var stolen := 0
var risen := false
var life := 1.0
var max_life := 1.0
var dmg_min := 1.0
var dmg_max := 1.0
## (BOSSES BY THEIR PROFILES, hero.gd: the breath, his blows as today until the hero's clock reaches it; and his last roll, for
## the checks)
var hard_until := 0.0
var last_roll := 0.0
## (BOSS_FEAR: the id of his move whose blow is being struck, while it is, for that move's own blow multiplier in his FEAR table,
## boss_fear.gd `<kind>.<move>.hit`; "" else. Set by his script around harm_hero: chained.gd `_blow`)
var fear_move := ""
var speed := 1.0
var pack_id := -1
var boss := false
var champion := false
var elite := false
## (one the Warden called up: it leaves nothing)
var summoned := false
## (what its kind's rules kept about it as the game laid it: the export's `a1`)
var a1_in := {}
## THE WORDS IT HAS (game.ts spawn; the floor's monsters.json): `words`, the words it fights with (an elite's one, a guardian's,
## a boss's, its pack's); `half`, a pack's minion's, its leader's at half strength; `carries`, the word it gives up when it
## dies, shown as a rune over its head (none before the wordsmith's ring is lit).
var words: Array = []
var half: Array = []
## UNIQUE ITEMS: THE CRIER'S HUSH (uniques.gd; game.ts Monster.dark): its words and its half, darkened while he stands close.
var dark_words: Array = []
var dark_half: Array = []
## UNIQUE ITEMS, SET 1: DEATH KNELL (game.ts Monster.knellT): seconds it rings yet, struck by his hammer.
var knell_t := 0.0
## (the Burning Verse: a burn of his on it while it was cursed, which never goes out: game.ts Monster.verse)
var verse := false
var carries: Array = []
## (CHARGING, on it: its lunge under way, {dx, dy, left}; and how long till it may lunge again: class_words.gd monster_lunge)
var cw_lunge := {}
var cw_again := 0.0
## THE ROYAL CARDS (act3/royal_cards.gd): the royal that touched its pack ("princess", "prince", "queen", "king"), or "".
var royal := ""
## (MONSTER PACKS: "blue", a blue pack's; "leader", a yellow pack's leader; "minion", one he leads; "" for any other. And how
## long a minion's leader's words are whole yet since the skeleton champion's cry: game.ts rallyT)
var rarity := ""
var rally_t := 0.0
## THE CHAINED RARE (chained_rare.gd): 1 while his chains hold him (he stands, never wakes, nothing of the hero's reaches him:
## monsters.gd shut_in), 2 once they are broken (he fights, and his word falls wherever he dies: loot.gd on_kill), 0 for any
## other. `tug`: how far his picture is pulled as he heaves at them, picture pixels. (`shoved`: how far a blow has shoved it just now, seen only: first/answers.gd)
var chained := 0
var tug := Vector2.ZERO
var shoved := Vector2.ZERO
## (its number among the floor's monsters, the game's `id`: what a telling of a stun or a stagger names it by. One made here,
## the Warden's dead or a boss's brood, has its own.)
var id := -1
## (its own moment, the game's `seed` (0 to 1, from the floor's monsters.json): when a rubbling climbs out of its pile, a crawler
## up over the lip, how a dust devil's weave begins)
var own_seed := 0.0
## WHAT THE HERO'S WORDS HAVE DONE TO IT, named as the game names them (game/state.ts Monster):
##   burn_t, burn_dps                 FLAME in front: it burns so many seconds more, so much a second
##   chill_t, chill                   FROST: slowed by `chill` of its pace for so many seconds more
##   frozen_t, freeze_immune          a second chilling hit froze it; and how long before it can be frozen again
##   poison_t, poison_dps, poison_n   POISON: so many seconds more, so much a second, of so many doses
##   stun_t                           HEAVY in front: stunned
##   stagger_t, stagger_cd            HEAVY behind's cracked ground: it reels; and how long before that ground can stagger it again
var burn_t := 0.0
var burn_dps := 0.0
## (what kind of damage its burn and his hellfire on it do: an attack has none of its own, only what its words give: “No attack is damage specific without words”)
var burn_el := "fire"
var hell_el := "fire"
## (THE DEMON's Burn, told once a second: what it has burned and not yet been told, monsters.gd _dots)
var burn_owed := 0.0
## (and over a crowd of them not told by each: what the last such bite came to)
var hush := false
var hushed := 0.0
var chill_t := 0.0
var chill := 0.0
var frozen_t := 0.0
var freeze_immune := 0.0
var poison_t := 0.0
var poison_dps := 0.0
var poison_n := 0
var stun_t := 0.0
var stagger_t := 0.0
var stagger_cd := 0.0
## FLOORS 6 TO 10'S WORDS (game/state.ts Monster markT, shield, lastSkill): `mark_t`, PRECISE behind: marked, his next hit on it
## a certain critical, so many seconds more; `shield`, GUARDING on it: so much harm its shield takes first (a fifth of its
## life as it comes into the world: the floor's monsters.json); `last_skill`, which of his moves last struck it (0 Strike, 1
## Whirlwind, 2 Lunge; -1 none): the move whose words its death answers to (hero.gd killed).
var mark_t := 0.0
## (THE 52 DESIGNED MELDS: what the hero's melds keep on it: melds52_rules.gd; and its burning a moment ago, for Rekindle)
var m52 := {}
var burn_dps_was := 0.0
## (THE MELDS' HEAT ON ITS BURN: Brand, Brimstone, Firetrap, Firewhirl, Anvil, Sunspear make it hotter, each once a burn, `burn_k`
## all of theirs together, "hot_<id>" in `m52` each that has; a burn copied or lit again from it takes its own heat without theirs,
## burn_base(): the bug hunt's second round found a burn passed from one to another, or lit again, doubled again without end)
var burn_k := 1.0
var shield := 0.0
## EVERY WORD ON A DUNGEON (foe_words.gd): Sunder, when a blow of its last knocked him back; Fervor, the deaths it has been fed and
## how long still; Cauterize, its wounds seared shut, once; Rime Ward, when its shield last chilled him; Hailstorm's wait; Eruption's
## and Thunder's count of its blows.
var foe_sunder_at := -1e9
var fervor_n := 0
var fervor_t := 0.0
var seared := false
var rime_at := -1e9
var hail_t := -1e9
var foe_n := 0
var last_skill := -1
## WORDMELDING (melds.gd; game/state.ts Monster): `scald_cd`, `fumes_cd`, how long before Scald's crack and Fumes' cloud can come
## of it again; `blight_t`, Blight behind: while poisoned it takes more from everything, so many seconds more; `bite_dps`,
## Frostbite in front: what it loses a second while chilled (twice that frozen); `sunder`, Sunder: how much more it takes while
## stunned (set by a Sunder hit, kept), and `sunder_t` how long its crack shows (game.ts sunderTill); `demolished`, Demolition in
## front has burst it at half its life.
var scald_cd := 0.0
var fumes_cd := 0.0
var blight_t := 0.0
var bite_dps := 0.0
var sunder := 0.0
## (STILL_ACTIONS: how fast its clock runs this step, time_of, kept for its feet: slow)
var _tk := 1.0
var sunder_t := 0.0
var demolished := false
## (game.ts struckT: how long since a blow last landed on it; not what burns or poisons it. One that reels reels by it:
## stoker.gd, keybearers.gd)
var struck_t := 1e9
var xp := 0.0
var state := "sleep"
var dead := false
## (its tile is in sight now: sight.gd; where there is no sight, always)
var seen := true
## (BOSS_INTRO: doors.gd) the boss waits: he stands looking at the hero and nothing harms him, until his gate has fallen and his
## line is said. `title` his name as the game gives it; what he says over his head, and for how long.
var waits := false
## (BOSS INTROS, boss_cine.gd: his entrance, while it poses him as he waits; null, none, as before)
var cine = null
## (THE UNFINISHED'S OPENING MENDED, act1/unfinished.gd UNF_INTRO_MENDS: his line drawn over his own figure, not under it; false,
## as before: drawn with him, under his picture)
var say_over := false
## (BOSS INTROS, boss_cine.gd: his line drawn this far, game pixels, from where he stands: over where his move has carried him in
## his pictures; zero, as before)
var say_off := Vector2.ZERO
var _say_node: Node2D = null
var title := ""
var _said := ""
var _said_t := 0.0
var _said_lift := SAY_LIFT
var _said_fallen := false
## (THE HIGH CITY, FLOOR 16: in the Swan Gardens' nettles, and a moment after, its pace times this: act3/garden.gd)
var nettle_k := 1.0
var _said_secs := 0.0
var _not_yet := 0.0
var _not_yet_t := 0.0
## (when it last said why a blow did nothing: _told_word)
var _word_told := -9.0

var _moves: Array = []
var _move_cd: Array = []
var _move := -1
## (A BOSS OF THE OLD KIND BY HIS PROFILE, boss_fear.gd: the Warden's. The move he is making run `_mrate` times as fast, its
## wind-up, its recovery, its pictures and what it marks on the floor; each move's `rate`, `after`, `cooldown`, `first` and `hit`
## read by its id while his switch is on: _fear_mv. Off, 1 and every number its own.)
var _mrate := 1.0
var _charge := {}
var _aim := {}
## (the green troll's rampage and the dagger cultist's frenzy: where it began, the way he faced, how far he has been carried
## and which of its blows are made: game.ts m.rampage, m.frenzy)
var _carry := {}
## (the bull rush's stop: how far it has carried him on; less than 0, none)
var _rush_stop := -1.0
## (THE BONEWARD: its spear is gone; where it lies and the way to it; how long since it picked it up, since a blow glanced
## off its shield; less than 0, never)
var bare := false
var _spear := {}
var _raised_t := -1.0
var _glance_t := -1.0
var _t := 0.0
var _cd := 0.0
var _list := "idle"
var _anim_t := 0.0
var _flash := 0.0
## (struck since he was last shown: struck_side.gd, with the attack kit on)
var side_lit := false
const StruckSide := preload("res://scripts/struck_side.gd")
var _bar := 0.0
var _dead_for := 0.0
var _weave := randf() * TAU
## (what its picture gives off, over the dark: _draw_lights; the frame shown, with its lights)
var _lights: Node2D
var _lit_f := {}
var _sprite: Sprite2D
## (how high the ground it stands on lifts it on the screen, picture pixels)
var _lift := 0.0
## (THE HEADSMAN MADE NEW: his prowl and his acts are his own: headsman.gd)
var h2 = null
## (SMOKE FAIR, class_words.gd: where it last saw him, and whether it has lost him to his smoke just now)
var cw_seen := Vector2.INF
var cw_lost := false
## (SMOKE FAIR's breather: how long it has been lost to his smoke, for class_words.json smoke.look)
var cw_lost_t := 0.0
## (FLOOR 2 LONGER, THE CELL ROW: shut in his cell till its door bangs open and his turn comes to come out of it, asleep and out
## of everything's reach; coming out, he is walked through the doorway by the row: cell_row.gd)
var held_in := false
## (gone from sight by his own doing, the Censor painted anew: nothing of the hero's aims at him or reaches him: monsters.gd shut_in; he goes on)
var unseen := false
## (one no blow nor shot meets for now, though it stands or flies there: what is struck or shot goes by it: the Princess's swans, act3/pswan.gd; monsters.gd shut_in)
var passed := false
## (FLOOR 4 LONGER, THE DIGGERS' BREACH: what it shows asleep, if not its idle: the lesser fleshmancer at work at his heap, "atHeap")
var sleep_list := ""
## (BOSS INTROS, boss_cine.gd `wait`: a list of his that goes round as his stand does while he waits at his work for his entrance;
## "", none, as before)
var loop_list := ""
## (BOSS INTROS, boss_cine.gd `line_beside`: how far from his middle a line beside his head begins, game pixels, while his entrance
## holds the screen; SAY_BESIDE, as before, else)
var say_beside := 44.0
## (BOSS INTROS: where his line said in his entrance stands, kept for as long as it is up: {frame: _said_frame, at})
var _say_kept := {}
## (FLOOR 6 LONGER, THE CARVERS' FLOOR: "loose" or "held" for a half-cut golem (held: stuck in the wall, no pace, till torn free),
## "foreman" for the foreman, "bed" for the rubblings at the cutting bed's foot: act1/quarry_carvers.gd; "" elsewhere)
var carvers := ""
## (who_lives.gd: the kind whose place he has, and that one's size: his own strength is that one's)
var stood := ""
var stood_size := ""


## (THE OPEN DUNES: its lane in its pack, and whether that is clear: lanes.gd)
var lane := INF
var lane_look := 0.0
var lane_open := false


func setup(m: Dictionary, kind_def: Dictionary, figure: BakedFigure) -> void:
	kind = m["kind"]
	id = int(m["id"]) if m.has("id") else int(get_instance_id())
	words = m.get("words", [])
	half = m.get("half", [])
	carries = m.get("carries", [])
	# (THE ROYAL CARDS, the High City's: the royal that touched its pack, its crest over its head, its card as it dies: game.ts spawn)
	royal = str(m.get("royal", "")) if m.get("royal") != null else ""
	rarity = str(m.get("rarity", ""))
	def = kind_def
	art = figure
	world = Vector2(m["x"], m["y"])
	face = Vector2(m["fx"], m["fy"])
	r = m["r"]
	life = m["life"]
	max_life = m["maxLife"]
	dmg_min = m["dmgMin"]
	dmg_max = m["dmgMax"]
	speed = m["speed"]
	pack_id = int(m["packId"])
	boss = m["boss"]
	# (a treasure's keeper by his own name: foe_names.gd)
	title = str(m.get("name", kind))
	if title.ends_with("Guardian"):
		title = preload("res://scripts/foe_names.gd").of(kind, title, mgr.main.files_of(mgr.main.place) if mgr != null and mgr.main != null else "", str(kind_def.get("name", "")))
	altar_word = str(m.get("altarWord", ""))
	champion = m.get("champion", false)
	elite = m.get("elite", false)
	summoned = not m.has("xp")
	xp = float(m.get("xp", kind_def.get("xp", 0)))
	_anim_t = m.get("animT", 0.0)
	shield = float(m.get("shield", 0.0))
	form = int(m.get("form", 0))
	# (WHO LIVES ON WHICH FLOOR: whom he stands in for: who_lives.gd)
	stood = str(m.get("stood", ""))
	stood_size = str(m.get("stood_size", ""))
	if m.has("stood_at"):
		set_meta("stood_at", m["stood_at"])
	if m.has("breach_keeper"):
		set_meta("breach_keeper", true)
	_moves = MM.moves_of(kind, champion)
	own_seed = float(m.get("seed", randf()))
	# (what its kind's rules keep about it as the game laid it: floor 14's patients lying in their beds)
	a1_in = m["a1"] if m.get("a1") is Dictionary else {}
	carvers = str(m.get("carvers", "")) if m.get("carvers") != null else ""
	# (ENDLESS MODE, game.ts spawn: on an endless level as strong as its level's depth, `power`, and 10% more for each endless level
	# before it, `tough`: monsters.gd strength, main.gd endless_strength; an elite with two words, a guardian with three)
	if mgr != null and not mgr.strength.is_empty():
		var S: Dictionary = mgr.strength
		var k: float = float(S["boss"] if boss else S["life"])
		max_life = maxf(1.0, roundf(max_life * k))
		life = maxf(1.0, roundf(life * k))
		var kd: float = float(S["dmg"])
		dmg_min *= kd
		dmg_max *= kd
		xp *= float(S["xp"])
		var want := (3 if champion else (2 if elite else 0)) if (S["life"] != 1.0 or S["dmg"] != 1.0) else 0
		# (THE PORTAL RUN: as many words as its level gives, laid on with the floor: portal_run.gd suit)
		if S.has("portal"):
			want = 0
		# (FOE_WORDS: the words burned in at the Rim's gate, every monster's at full strength, a minion's too)
		for w in S.get("laid", []):
			if not words.has(w):
				words = words.duplicate()
				words.append(w)
			half = half.filter(func(x): return x != w)
		if not boss and rarity != "minion" and words.size() < want:
			words = words.duplicate()
			var pool: Array = (S["words"] as Array).filter(func(w): return not words.has(w))
			pool.shuffle()
			while words.size() < want and not pool.is_empty():
				words.append(pool.pop_back())
	# (BOSSES BY THEIR PROFILES, boss_fear.gd: with BOSS_FEAR on, his life multiplier, so that the floors' files do not change yet;
	# floor 9's side bosses too, elites in the files: boss_fear.gd SIDE)
	if (boss or BossFear.SIDE.has(kind)) and BossFear.has(kind):
		var lk: float = float(BossFear.val(kind, "life", 1.0))
		if lk != 1.0:
			max_life = maxf(1.0, roundf(max_life * lk))
			life = maxf(1.0, roundf(life * lk))
	var own = rules_of(kind)
	if own != null:
		if kind == "headsman" and load("res://scripts/headsman_fight.gd").on():
			h2 = load("res://scripts/headsman_fight.gd").new()
		elif kind == "unfinished" and load("res://scripts/act1/unfinished_fight.gd").UNFINISHED_FIGHT:
			# (THE UNFINISHED'S NEW FIGHT, off: act1/unfinished_fight.gd)
			h2 = load("res://scripts/act1/unfinished_fight.gd").new()
		elif kind == "chained" and ChainAnew.CHAINED_FIGHT:
			# (THE CHAINED ONE'S NEW FIGHT, off: chained_fight.gd)
			# (on his shore, off: the anchor his weapon, shore/anchor_fight.gd)
			h2 = load("res://scripts/shore/anchor_fight.gd" if load("res://scripts/shore/ship_shore.gd").on() else "res://scripts/chained_fight.gd").new()
		elif (kind == "scraper" or kind == "quill") and Anew.on(kind):
			h2 = Anew.script_of(kind).rules(kind)
		elif kind == "moth" and Anew.on("moth"):
			h2 = load("res://scripts/act3/moth_fight.gd").new()
		elif kind == "stoker" and StokerAnew.STOKER_ANEW:
			# (THE STOKER PAINTED ANEW: his fight done over, by rules of its own beside these: stoker_anew_rules.gd)
			h2 = StokerAnew.rules()
		elif kind == "censor" and CensorAnew.CENSOR_ANEW:
			# (THE CENSOR PAINTED ANEW, off: a fight of his own, act2/censor_fight.gd)
			h2 = load("res://scripts/act2/censor_sculptures.gd" if load("res://scripts/act2/censor_busts.gd").on() else "res://scripts/act2/censor_fight.gd").new()
		elif kind == "prince" and Anew.on("prince") and Anew.script_of("prince").PRINCE_FIGHT:
			# (THE PRINCE'S NEW FIGHT, off: prince_anew.gd PRINCE_FIGHT)
			h2 = load("res://scripts/act3/prince_fight.gd").new()
		elif kind == "crier" and load("res://scripts/act2/crier_fight.gd").on():
			# (THE CRIER'S NEW FIGHT, off: act2/crier_fight.gd)
			h2 = load("res://scripts/act2/crier_fight.gd").new()
		elif kind == "ratking" and load("res://scripts/act2/ratking_fight.gd").on():
			# (THE RAT KING, A HEAP OF RATS TIED BY THEIR TAILS, off: act2/ratking_fight.gd)
			h2 = load("res://scripts/act2/ratking_fight.gd").new()
		elif kind == "physician" and preload("res://scripts/physician_fight.gd").on():
			# (THE PHYSICIAN'S NEW FIGHT, off: physician_fight.gd)
			h2 = load("res://scripts/act2/ph_fight.gd").new()
		elif kind == "cantor" and CantorAnew.fights():
			# (THE CANTOR'S FIGHT DONE OVER, off: act1/cantor_fight.gd)
			h2 = CantorAnew.rules()
		elif kind == "fleshmancer" and FleshFight.on():
			# (THE FLESHMANCER'S NEW FIGHT, off: rules of its own beside today's: flesh_fight.gd)
			h2 = FleshFight.rules()
		elif kind == "princess" and PrincessAnew.PRINCESS_FIGHT and PrincessAnew.PRINCESS_ANEW:
			# (THE PRINCESS'S FIGHT ANEW, off: she fights with her swans: act3/princess_fight.gd)
			h2 = load("res://scripts/act3/princess_fight.gd").new()
		elif kind == "mistwolf" and load("res://scripts/act1/wolf_fight.gd").WOLF_FIGHT and load("res://scripts/act1/wolf_fight.gd").WolfAnew.WOLF_ANEW:
			# (THE MIST WOLF'S FIGHT THOUGHT ANEW, off: act1/wolf_fight.gd; on his frozen lake he hunts: act1/wolf_hunt.gd)
			h2 = load("res://scripts/act1/wolf_hunt.gd").new() if load("res://scripts/act1/wolf_fight.gd").WolfAnew.on_ice else load("res://scripts/act1/wolf_fight.gd").new()
			max_life = maxf(1.0, roundf(max_life * h2.LIFE))
			life = max_life
		elif kind == "gqueen" and Anew.on("gqueen") and Anew.script_of("gqueen").DRAWN == "gqueen_fight":
			# (THE QUEEN OF GLASS'S NEW FIGHT, off: act3/gqueen_fight.gd)
			h2 = load("res://scripts/act3/gqueen_fight.gd").new()
		elif kind == "eye" and boss and load("res://scripts/act1/eye_feast.gd").on(mgr.main if mgr != null else null):
			# (THE DROWNED EYE, HE EATS THE FLOOR, act1/eye_feast.gd EYE_FIGHT, off: his new fight, on his floor painted anew)
			h2 = load("res://scripts/act1/eye_feast_boss.gd").new()
		else:
			h2 = own.new()
		# (what one with rules of its own has about it from the first, before it wakes: the Fleshmancer's circle)
		if h2.has_method("begun"):
			h2.begun(self)
	# (THE WARDEN WEARS THE PRISON, off: his own rules: act1/warden_anew.gd)
	if WardenAnew.WARDEN_ANEW and kind == "warden":
		h2 = WardenAnew.new()
		h2.begun(self)
	# (FLOOR 2 LONGER, THE CELL ROW: the turnkey fights by his own rules, the champion's kind under them: turnkey.gd)
	if str(m.get("row", "")) == "turnkey":
		h2 = TurnkeyNew.rules() if TurnkeyNew.TURNKEY_ANEW else Turnkey.new()
		h2.begun(self)
	# (THE NEW FIGHTS: his life by which hero comes, one table for all: who_comes.gd)
	if Anew.new_fight(self, str(m.get("row", "")) == "turnkey"):
		preload("res://scripts/who_comes.gd").lay_on(self, Anew.fight_name(self, str(m.get("row", "")) == "turnkey"))
	# (THE PORTAL RUN: how hard he strikes, by his size and the level alone: portal_run.gd HOW HARD IT HITS)
	if mgr != null and mgr.main != null:
		preload("res://scripts/portal_run.gd").arm(mgr.main, self)
	# (the Physician's patients painted anew with his new fight: physician_fight.gd)
	if CitySmall.CITY_SMALL_ANEW or (kind == "patient" and preload("res://scripts/physician_fight.gd").on()):
		CitySmall.dress(self)
	if PalaceSmall.PALACE_SMALL_ANEW:
		PalaceSmall.dress(self)
	if CityTwo.CITY_TWO_ANEW:
		CityTwo.dress(self)
	if SmallTrolls.SMALL_TROLLS_ANEW:
		SmallTrolls.dress(self)
	if PalaceGuards.PALACE_GUARDS_ANEW:
		PalaceGuards.dress(self)
	if DancersAnew.DANCERS_ANEW:
		DancersAnew.dress(self)
	if SmallAnew.MOUNTAIN_SMALL_ANEW:
		SmallAnew.dress(self)
	if MountainTwo.MOUNTAIN_TWO_ANEW:
		MountainTwo.dress(self)
	if Dead2.DEAD_ANEW:
		Dead2.dress(self)
		GolemHurl.given(self)


## Called up out of the ground (the Warden's dead): `secs` till it is out, its pictures `list` (the breach's: its golem's "heapRise",
## the tide's "out" through the breach: diggers_breach.gd).
func rise(secs: float, list := "crawl") -> void:
	state = "rise"
	_t = secs
	_set_list(list, true)
	if not dead2.is_empty():
		Dead2.rising(self, list)


## ARRIVALS (game/arrivals.ts; game.ts arriveFrom, updateRisers; render/arrivals.ts): coming in up out of a rift in the floor, its
## rift opening `delay` seconds from now; `secs` from then till it is out and in the fight (nothing reaches it while it comes).
## ({age: from the rift's opening, rise, opened})
var _arrive := {}


func arrive(delay: float, secs: float) -> void:
	state = "rise"
	_t = delay + secs
	_arrive = {"age": -delay, "rise": secs, "opened": false}
	_set_list("idle")


## (render/arrivals.ts risenBy) How far up it is (0 to 1): nothing while its rift opens, then up, fast then slowing.
func risen_by() -> float:
	var o := 0.3
	var age: float = _arrive["age"]
	if age <= o:
		return 0.0
	var k := minf(1.0, (age - o) / maxf(0.01, float(_arrive["rise"]) - o))
	return 1.0 - (1.0 - k) * (1.0 - k)


func _ready() -> void:
	_sprite = Sprite2D.new()
	_sprite.centered = false
	add_child(_sprite)
	# (what its picture gives off, over the place's dark: render.ts monsterLit, drawLights)
	_lights = Node2D.new()
	_lights.z_index = 51
	_lights.material = Glow.added()
	_lights.draw.connect(_draw_lights)
	add_child(_lights)
	_over = _Over.new()
	_over.m = self
	add_child(_over)
	_place()
	_show()
	if not dead2.is_empty():
		Dead2.lay(self)


## (monsters.gd _shut_fast: whether it is shut in, for which set of rooms, standing where)
var shut_no := -1
var shut_at := Vector2.INF
var shut_is := false


## THE FRAME MADE LIGHTER (docs/audit/2026-12-23/frame/NUMBERS.md): its own drawing (_draw) made anew only while there is something in it, or was.
func _redraw() -> void:
	if _drew or boss or _said_t > 0.0 or _not_yet > 0.0 or _say_node != null:
		queue_redraw()


var _drew := false


## (its picture not put right while it was out of sight, _show: put right the moment it is seen)
var _show_due := false


func _notification(what: int) -> void:
	if what == NOTIFICATION_VISIBILITY_CHANGED and _show_due and visible:
		# (where its own step last placed it: the others' jostling since, monsters.gd _part, shows from its next step, as for everyone)
		var now := world
		world = _placed
		_place()
		_show()
		world = now


## (unseen.gd: this step it has lost him)
var lost_him := false


func step(dt: float, hero) -> void:
	# (a minion's leader's words whole since the champion's cry, for so long yet: game.ts updateMonsters)
	if rally_t > 0.0:
		rally_t = maxf(0.0, rally_t - dt)
	if dead:
		_dead_for += dt
		_anim_t += dt
		if not _flung.is_empty():
			_fly_on(dt)
		# (a boss's bar over him, still drawn from before he fell (one put down by other rules than its own death): wiped)
		if _said_t > 0.0 or _bar_drawn:
			_said_t = maxf(0.0, _said_t - dt)
			_redraw()
		# (one whose end is a scene of its own, and who stays where he lies: the Troll Chieftain, act1/chief_anew_end.gd)
		if h2 != null and h2.has_method("lying") and h2.lying(self, dt):
			_show()
			return
		if _dead_for > BODY_LIES - BODY_FADES:
			modulate.a = clampf((BODY_LIES - _dead_for) / BODY_FADES, 0.0, 1.0)
		if _dead_for >= BODY_LIES:
			queue_free()
		_show()
		return
	if cut_still > 0.0:
		cut_still = maxf(0.0, cut_still - dt)
		return
	# (THE CITY'S WORDS: what the hero's words did to it runs out, on the clock; and STILLING, its time slowed by a hit or in a bubble:
	# it moves, attacks and is drawn slower, by `dt` from here on; what is done to it, burning, chill, stun and the rest, runs out as
	# ever: `real`)
	var real := dt
	hex_t = maxf(0.0, hex_t - dt)
	still_t = maxf(0.0, still_t - dt)
	bind_t = maxf(0.0, bind_t - dt)
	bind_again = maxf(0.0, bind_again - dt)
	snare_again = maxf(0.0, snare_again - dt)
	# (STILL_ACTIONS, words.gd: the clock it is slowed by, kept for its feet, which it does not slow: slow)
	_tk = time_of()
	dt *= _tk
	# (EVERY WORD ON A DUNGEON: Hailstorm, Cauterize, Fervor wearing off: foe_words.gd tick)
	if mgr.main != null and mgr.main.get("_foe") != null and mgr.main._foe.on() and hero != null and is_instance_valid(hero):
		mgr.main._foe.tick(self, real, world.distance_to(hero.world))
	_anim_t += dt
	_flash = maxf(0.0, _flash - real)
	trod = maxf(0.0, trod - real)
	_bar = maxf(0.0, _bar - dt)
	_said_t = maxf(0.0, _said_t - dt)
	_not_yet = maxf(0.0, _not_yet - dt)
	_not_yet_t = maxf(0.0, _not_yet_t - dt)
	if _glance_t >= 0.0:
		_glance_t += dt
	if _raised_t >= 0.0:
		_raised_t += dt
	struck_t += dt
	# (thrown: it goes on its way, whatever else it is doing: game.ts updateMonsters, flyThrown)
	if not thrown.is_empty():
		_fly(real)
	# (THE CELL ROW: shut in his cell, or walked out of it by the row: cell_row.gd)
	if held_in:
		_place()
		_show()
		_redraw()
		return
	# (THE CHAINED RARE: held by his chains he stands where he is and turns to the hero in his sight; nothing wakes him but his
	# chains broken: chained_rare.gd)
	if chained == 1:
		if hero != null and hero.alive:
			var dc: float = hero.world.distance_to(world)
			if dc <= 9.0 and mgr.sees(world, hero.world):
				_turn_to(hero.world - world, dc)
		_set_list("idle")
		_place()
		_show()
		_redraw()
		return
	# (BOSS_INTRO: until his gate has fallen and his line is said, the boss stands and looks at the hero)
	if waits:
		# (BOSS INTROS, boss_cine.gd: his entrance has him: its own pictures and facing)
		if cine != null and is_instance_valid(cine) and cine.pose(self, dt):
			_place()
			_show()
			_redraw()
			return
		var d0: float = hero.world.distance_to(world)
		# (one held where it stands, its own rules say, is not turned to him: floor 6's Unfinished asleep in the wall, made again)
		var still: bool = h2 != null and h2.has_method("held_still") and h2.held_still(self)
		if not still and (state != "sleep" or (hero.alive and d0 <= 32.0 and mgr.sees(world, hero.world))):
			_turn_to(hero.world - world, d0)
		_set_list("idle")
		_place()
		_show()
		_redraw()
		return
	# (a boss's entrance holds the hero: it gives way and looks on, what is on it standing still; frozen, stunned or staggered, it comes
	# round first: scene_safe.gd)
	if frozen_t <= 0.0 and stun_t <= 0.0 and stagger_t <= 0.0 and SceneSafe.stand_by(self, dt):
		_place()
		_show()
		_redraw()
		return
	# (awake, what the hero's words have done to it runs down; frozen, stunned or staggered, it does nothing: _afflicted)
	if state != "sleep" and state != "rise" and _afflicted(real):
		_place()
		_show()
		_redraw()
		return
	# (HE CANNOT BE SEEN, the Assassin's Gone and Vanish: it stands and looks about: unseen.gd)
	if lost_him:
		hero.unseen.turns(self)
		_set_list("idle")
		_place()
		_show()
		_redraw()
		return
	# (SMOKE FAIR: how long it has been lost to his smoke, the breather's clock: lost_way)
	cw_lost_t = cw_lost_t + dt if cw_lost else 0.0
	# (the Headsman, awake: his own prowl and acts)
	if h2 != null and state != "sleep" and state != "rise":
		h2.step(self, dt, hero)
		_place()
		_show()
		_redraw()
		return
	# (FRENZIED, on it: the more it is hurt, the sooner it attacks again: rage)
	var fast := dt * rage()
	_cd -= fast
	for i in _move_cd.size():
		_move_cd[i] = maxf(0.0, _move_cd[i] - fast)
	var to: Vector2 = hero.world - world
	var dist := to.length()
	var sees: bool = hero.alive and dist <= 15.0 and mgr.sees(world, hero.world)
	# (WORDMELDING: Scald behind's steam hides him standing in it: nothing sees him to attack, game.ts `los`; a sleeper wakes as ever)
	var los: bool = sees and not mgr.hero_hidden()
	# (SMOKING, his: smoked, it has lost him beyond a little way; he in a Smoke Cloud and it outside, it cannot target him: class_words.gd)
	var lost := false
	if los and ClassWords.cannot_target(self, hero):
		los = false
		lost = true
	# (SMOKE FAIR: where it last saw him, for when it loses him)
	cw_lost = lost
	if los:
		cw_seen = hero.world
	if cw_again > 0.0:
		cw_again = maxf(0.0, cw_again - dt)
	var reach := _reach()
	var moved := false
	# (A MONSTER DRAWN BY A DECOY: within one's reach, it goes after it in place of the hero: game.ts drawnToDecoy)
	if (state == "chase" or _decoy_swing) and not mgr.decoys.is_empty() and _drawn_to_decoy(dt, reach):
		_place()
		_show()
		_redraw()
		return
	if _decoy_swing and mgr.decoys.is_empty():
		_decoy_swing = false
	# (SMOKE TURNS THEM ON EACH OTHER: in his smoke, it strikes the enemy nearest to it in place of him: class_words.gd turns)
	if (state == "chase" or _turn_on != null) and hero.cw != null and _turned(dt, reach, hero.cw):
		_place()
		_show()
		_redraw()
		return
	match state:
		"rise":
			_t -= dt
			# (ARRIVALS: its rift heard opening as it begins, and closing as it is out)
			if not _arrive.is_empty():
				_arrive["age"] = float(_arrive["age"]) + dt
				if not _arrive["opened"] and float(_arrive["age"]) >= 0.0:
					_arrive["opened"] = true
					mgr.sfx.play("rift_open", linear_to_db(0.6))
			if _t <= 0.0:
				state = "chase"
				_cd = 0.8
				if not _arrive.is_empty():
					_arrive = {}
					mgr.sfx.play("rift_close", linear_to_db(0.5))
		"sleep":
			if sees and dist <= AGGRO:
				mgr.wake(self)
			# (one with rules of its own that wakes by them: floor 2's wall climbers, behind their wall, as the hero comes into their
			# courtyard: climber.gd wakes)
			elif h2 != null and h2.has_method("wakes") and h2.wakes(self, hero):
				mgr.wake(self)
		"chase":
			if not hero.alive:
				pass
			# (SMOKING, his: it has lost him: it holds where it is, looking, till it sees him again: class_words.gd. SMOKE FAIR: it goes to
			# where it last saw him, a shooter too, its shot held, and waits there, looking; inside his cloud it sees him)
			elif lost:
				if ClassWords.smoke_fair_on():
					var lw := lost_way()
					if lw != Vector2.ZERO:
						moved = _go(dt, lw, 1.0, false, true)
			# (CHARGING, on it: it lunges at him before its blow: class_words.gd)
			elif (not cw_lunge.is_empty() or word_share("charging") > 0.0) and ClassWords.monster_lunge(self, dt, dist, reach, los):
				moved = true
			elif not _moves.is_empty() and _cd <= 0.0 and _pick(dist, los) >= 0:
				_start(_pick(dist, los), hero, dist)
			elif bare and _for_spear(dt, dist):
				moved = state == "chase"
			elif _moves.is_empty() and _cd <= 0.0 and los and ((def["ranged"] and dist <= float(def["range"])) or (not def["ranged"] and dist <= reach + HERO_R)):
				_turn_to(to, dist)
				state = "windup"
				_t = float(def["windup"]) * (float(Melds52T.tune("haymaker")["windup"]) if word_share("haymaker") > 0.0 else 1.0)
				_move = -1
				_set_list("attack", true)
			elif def["ranged"]:
				if los:
					_turn_to(to, dist)
				if not (los and dist <= float(def["keepMax"])):
					moved = _go(dt, to, dist, los)
			elif dist > reach * 0.8 + HERO_R:
				moved = _go(dt, to, dist, los)
			else:
				_turn_to(to, dist)
		"windup":
			var doing: String = _moves[_move]["id"] if _move >= 0 else ""
			if doing != "pierce" and not doing in ["charge", "lockdown", "rampage", "frenzy", "throw", "hurl", "censer", "bash"]:
				_turn_to(to, dist)
			# (chilled, it winds up slower, by two fifths of the chill: game.ts updateMonsters; CHILL_FEET_ONLY, not at all)
			_t -= dt * wind_chill()
			if doing == "hurl":
				GolemHurl.winding(self, hero, float(_moves[_move]["windup"]) - _t - dt * wind_chill(), float(_moves[_move]["windup"]) - _t)
			# (the line a charge will run along fills as his wind-up runs out; the marksman's line of aim runs out as he draws)
			if doing == "charge":
				for p in mgr.perils.list:
					if p["kind"] == "lane" and p.get("src") == self:
						p["t"] = maxf(0.0, float(p["dur"]) - _t)
			elif doing == "pierce":
				_hold_aim(hero)
			if doing == "rampage" or doing == "frenzy":
				_carried(hero)
			# (by his profile: his pictures as quick as his move's clock)
			if _mrate != 1.0:
				_anim_t += dt * (_mrate - 1.0)
			if _t <= 0.0:
				_land(hero, dist, reach)
		"charge":
			_run_charge(dt, hero)
		"pickup":
			# (it stoops for its spear: in its hand SPEAR.grab into the stoop; its shield raised again a moment after)
			_t -= dt
			if bare and MM.SPEAR["stoop"] - _t >= MM.SPEAR["grab"]:
				bare = false
				_spear = {}
			if _t <= 0.0:
				state = "chase"
				_raised_t = 0.0
		"recover":
			_t -= dt
			if _mrate != 1.0:
				_anim_t += dt * (_mrate - 1.0)
			var rid: String = _moves[_move]["id"] if _move >= 0 and _move < _moves.size() else ""
			if rid == "frenzy" and not _carry.is_empty():
				_carried(hero)
			# (the green troll's bull rush carries him on through his stop, less and less)
			if _rush_stop >= 0.0 and rid == "charge":
				var want := MM.rush_stop_travel(_moves[_move]["recover"] - maxf(0.0, _t))
				if want > _rush_stop:
					var on := face * (want - _rush_stop)
					var rr0 := minf(r, 0.42)
					if mgr.clear(world.x + on.x, world.y, rr0):
						world.x += on.x
					if mgr.clear(world.x, world.y + on.y, rr0):
						world.y += on.y
				_rush_stop = want
			if _t <= 0.0:
				_rush_stop = -1.0
				state = "chase"
	# (STILL_ACTIONS, words.gd: its feet are not Stilled, nor are the pictures of its walk)
	if moved and Words.STILL_ACTIONS and _tk < 1.0:
		_anim_t += real - dt
	if state == "sleep" or state == "chase":
		if _glance_t >= 0.0 and _glance_t < MM.WALL["glance"] and art.has("glance"):
			_set_list("glance")
		elif bare and art.has("walkBare"):
			_set_list("walkBare" if moved else "standBare")
		else:
			_set_list("walk" if moved else (sleep_list if state == "sleep" and sleep_list != "" else "idle"))
	_place()
	_show()
	_redraw()


# --- the moves ---

## (a number of one of its moves, by his profile while a boss's switch is on: boss_fear.gd move; else its own, a rate of 1)
func _fear_mv(mv: Dictionary, key: String):
	var dflt = mv.get(key, 1.0)
	if not boss or not BossFear.has(kind):
		return dflt
	return BossFear.move(kind, str(mv["id"]), key, dflt)


## pickMove: the biggest of its moves that is ready and in reach; -1 for none (it comes on).
func _pick(dist: float, sees: bool) -> int:
	if _move_cd.size() != _moves.size():
		_move_cd = []
		for mv in _moves:
			_move_cd.append(float(_fear_mv(mv, "first")) * randf_range(0.5, 1.5))
	var reach := float(def["range"]) if def["ranged"] else _reach() + HERO_R
	for i in range(_moves.size() - 1, -1, -1):
		var mv: Dictionary = _moves[i]
		if _move_cd[i] > 0.0:
			continue
		# (the Boneward's thrust and its throw want its spear in hand; its shield, the spear gone)
		if kind == "boneward" and (mv["id"] == "bash") != bare:
			continue
		if dist < mv["near"] or dist > (mv["far"] if mv["far"] > 0.0 else reach):
			continue
		if mv["id"] == "summon":
			if mgr.called(self) >= MM.SUMMON["most"]:
				continue
		elif not sees:
			continue
		# (the champion's cry, only if one of his minions would hear it: near him, carrying his words, and not rallied but now:
		# game.ts pickMove, hearsCry. None does on floor 1, where no monster has words)
		if mv["id"] == "rally" and not mgr.hears_cry(self):
			continue
		if mv["id"] == "charge" and _lane(dist).is_empty():
			continue
		# (the cultists' fire: only so many under way about him at once, none on another: cult_burst.gd)
		if mv["id"] == "sigil" and CultBurst.place(mgr.perils) == Vector2.INF:
			continue
		return i
	return -1


## startMove: it winds up, and what it is about to do is marked on the floor.
func _start(i: int, hero, dist: float) -> void:
	var mv: Dictionary = _moves[i]
	_move = i
	state = "windup"
	# (a boss of the old kind by his profile: the move's clock, `rate`; 1 off)
	_mrate = float(_fear_mv(mv, "rate"))
	# (THE 52 DESIGNED MELDS: Haymaker, its blows with less warning)
	_t = mv["windup"] * (float(Melds52T.tune("haymaker")["windup"]) if word_share("haymaker") > 0.0 else 1.0) / _mrate
	_turn_to(hero.world - world, dist)
	_set_list(MM.picture_of(art.name, mv["id"]), true)
	mgr.used[mv["id"]] = mgr.used.get(mv["id"], 0) + 1
	# (THE BOSSES CALL OUT THEIR BIG MOVES: the Warden's, the line over him in his own voice: game.ts startMove, bossCall)
	call_out(str(mv["id"]), i == 0)
	match mv["id"]:
		"slam":
			var at := minf(dist, float(def["range"]))
			mgr.perils.warn(world.x + face.x * at, world.y + face.y * at, float(def["aoe"]), mv["windup"], _roll() * mv["dmg"], self)
		"charge":
			# (the green troll's bull rush runs RUSH.past beyond the hero, and its lane is drawn on to where his stop takes him)
			var lane := _lane(dist)
			var P := _charge_of()
			_charge = {"a": lane["a"], "b": lane["b"], "hit": false, "run": minf((lane["b"] - lane["a"]).length(), dist + P["run"])}
			mgr.perils.lane(self, lane["a"], lane["b"], P["half"], mv["windup"])
			# (a brute's bull rush bellowed in his own troll's voice: the new sound batch, sfx.gd NEW_SOUNDS)
			if kind == "brute":
				mgr.sfx.play_new("troll_aggro", -3.0, "boss_roar", -8.0)
			else:
				mgr.sfx.play("boss_roar", -8.0)
		"rampage":
			# (its two swings in its wind-up; its ring marked as the club goes up over his head; the slam as it lands: _carried)
			_carry = {"at": world, "f": face, "went": 0.0, "n": 0, "marked": false, "ring": Vector2.ZERO}
		"frenzy":
			# (its first three stabs in its wind-up, the fourth as it lands)
			_carry = {"at": world, "f": face, "went": 0.0, "n": 0}
		"summon":
			mgr.sfx.play("boss_roar")
		"lockdown":
			mgr.perils.bars(self, world.x, world.y, _roll() * mv["dmg"], mv["windup"] / _mrate)
			# (by his profile: the bars' blow named for its move, for its own blow multiplier: perils.gd _hurt)
			if boss and BossFear.has(kind):
				mgr.perils.list.back()["fear_move"] = "lockdown"
			mgr.sfx.play("boss_roar", -6.0)
		"pierce":
			_aim = mgr.perils.aim(self, world, _aim_end(face), mv["windup"])
		"sigil":
			# (THE CULTISTS' FIRE, under where the hero stands as the cast begins: cult_burst.gd; its clock his own, whatever a word makes of it)
			var hot := CultBurst.place(mgr.perils)
			if hot == Vector2.INF:
				hot = hero.world
			mgr.perils.sigil(hot.x, hot.y, _roll() * mv["dmg"], _t, self)


## landMove: the end of its wind-up.
func _land(hero, dist: float, reach: float) -> void:
	# (SWIFT: its waits between blows shorter, 30% for the whole word, 15% for a minion's half: game.ts monsterAttack, landMove)
	var swift := 1.0 - 0.3 * word_share("swift")
	if _move < 0:
		# (its one blow, or its one shot)
		state = "recover"
		_t = RECOVER
		_mrate = 1.0
		_cd = float(def["cooldown"]) * swift * randf_range(0.9, 1.2)
		if def["ranged"]:
			# (TWIN, on it: two shots fanned apart, the second its share: game.ts monsterAttack)
			var aim: Vector2 = (hero.world - world).normalized()
			if twin() > 0.0:
				mgr.shoot(self, aim.rotated(-0.12), float(def["projSpeed"]), float(def["range"]) + 3.0, _roll())
				mgr.shoot(self, aim.rotated(0.12), float(def["projSpeed"]), float(def["range"]) + 3.0, _roll() * twin())
			else:
				mgr.shoot(self, aim, float(def["projSpeed"]), float(def["range"]) + 3.0, _roll())
			mgr.sfx.play("shot", -6.0)
		else:
			# (VAST, on it: its blow reaches further; TWIN, a second blow a moment after, its share: game.ts monsterAttack)
			var far: float = float(def["range"]) * vast() + (r - 0.32)
			_blow(hero, dist, far, 1.0)
			# (THE TROLLS ANEW, off: the Bannerman's club comes down on the floor before him, and it gives: drawn only)
			if SmallTrolls.gives(self) and not champion:
				SmallTrolls.slam(mgr.perils, world + face.normalized() * SmallTrolls.CLUB_LANDS)
			_twice(hero, func() -> bool: return hero.world.distance_to(world) <= far + 0.45 + HERO_R, 1.0)
		return
	var mv: Dictionary = _moves[_move]
	state = "recover"
	_t = mv["recover"] / _mrate
	_cd = float(_fear_mv(mv, "after")) * swift * randf_range(0.9, 1.2)
	if mv["cooldown"] > 0.0:
		_move_cd[_move] = float(_fear_mv(mv, "cooldown")) * swift
	# (by his profile: which move strikes, for its own blow multiplier, hero.gd _boss_own; and his shots named for it: monsters.gd)
	var fear_on: bool = boss and BossFear.has(kind)
	if fear_on:
		fear_move = str(mv["id"])
	var shots_were: int = mgr._arrows.size() if fear_on else 0
	_land_move(mv, hero, dist)
	if fear_on:
		fear_move = ""
		for k in range(shots_were, mgr._arrows.size()):
			mgr._arrows[k]["fear_move"] = str(mv["id"])


## (landMove's own part: what the move does as it lands)
func _land_move(mv: Dictionary, hero, dist: float) -> void:
	if _Warden2F.drawn(self):
		_Warden2F.answered(self, hero, mv["id"])
	match mv["id"]:
		"swing":
			# (VAST, on it: a move's swing reaches further too, as its one blow does: TO_LOOK_AT 27, his go-ahead of 22 Nov 2026)
			# (FORCE: the red troll redrawn's swing answered by the game: held, kicked, the hero knocked along it: brute2.gd landed)
			var had: float = hero.life + hero.barrier
			var struck := _blow(hero, dist, _far(), mv["dmg"])
			if struck and _Brute2F.forceful(self):
				_Brute2F.landed(self, hero, "swing", hero.world - world)
			# (THE WARDEN DRAWN ANEW: his maul comes down, on the hero or on the floor, and the game answers it: act1/warden2.gd; a hero
			# who took nothing of it, evading, is not thrown)
			if _Warden2F.drawn(self):
				_Warden2F.landed(self, hero, struck and hero.life + hero.barrier < had)
			_twice(hero, func() -> bool: return hero.world.distance_to(world) <= _far() + 0.45 + HERO_R, mv["dmg"])
		"bash":
			# (the Boneward's shield, while its spear is gone, shoves the hero back too)
			if _blow(hero, dist, _far(), mv["dmg"]):
				hero.knock((hero.world - world).normalized() if dist > 0.01 else face, MM.SPEAR["knock"])
			_twice(hero, func() -> bool: return hero.world.distance_to(world) <= _far() + 0.45 + HERO_R, mv["dmg"])
		"hurl":
			# (the Ossuary Golem's skeleton, let go at its mark: act1/golem_hurl.gd)
			GolemHurl.loose(self)
		"throw":
			# (its spear, from its hand, at where the hero stands; its hand is empty till it picks the spear up again)
			var hand := world + face * MM.SPEAR["hand"]
			if not mgr.map.open_at(floori(hand.x), floori(hand.y)):
				hand = world
			var th: Vector2 = hero.world - hand
			var tl := maxf(th.length(), 0.001)
			mgr.throw_spear(self, hand, th / tl, tl, _roll() * mv["dmg"])
			bare = true
			mgr.sfx.play("swing", -4.0)
		"censer":
			# (its burning smoke settles before him, as far as SMOKE.at, or where the hero stands if nearer)
			var far := maxf(MM.SMOKE["near"], minf(MM.SMOKE["at"], dist))
			var sm := world + face * far
			if not mgr.map.open_at(floori(sm.x), floori(sm.y)):
				sm = world + face * MM.SMOKE["near"]
			var ticks := maxi(1, roundi(MM.SMOKE["dur"] / MM.SMOKE["tick"]))
			mgr.perils.smoke(sm.x, sm.y, _roll() * mv["dmg"] / ticks, self)
			mgr.sfx.play("fire", -3.0)
		"rampage":
			# (the slam: the ring where it was marked, or before him if it never was, and out it goes)
			var rg: Vector2 = _carry["ring"] if _carry.get("marked", false) else world + face * MM.RING["ahead"]
			if hero.alive and hero.world.distance_to(rg) <= MM.RING["radius"] * mgr.perils.wide(self):
				harm_hero(hero, _roll() * mv["dmg"] * MM.RAMPAGE["slam"])
			mgr.perils.drop(self, ["warn"])
			if SmallTrolls.gives(self):
				SmallTrolls.slam(mgr.perils, rg)
			else:
				mgr.perils.ring(rg.x, rg.y, MM.RING["radius"])
			hero.kick(3.0)
			mgr.sfx.play("slam", -1.0)
			if not _carry.is_empty():
				face = _carry["f"]
			# (a Twin troll follows it with a second, quicker one, where the hero stands)
			if twin() > 0.0:
				mgr.perils.warn(hero.world.x, hero.world.y, MM.RING["radius"] * 0.6, 0.6, _roll() * mv["dmg"] * MM.RAMPAGE["slam"] * twin(), self)
		"frenzy":
			# (its fourth stab, then winded where it has carried him)
			if not _carry.is_empty():
				_frenzy_stab(hero, _carry["at"] + _carry["f"] * MM.FRENZY["travel"], mv)
				face = _carry["f"]
		"shoot":
			# (a leader who shoots, as those he leads shoot: the marksman's and the archer's arrow, the high priest's fire bolt)
			var arrow := kind == "marksman" or kind == "archer"
			var aim: Vector2 = (hero.world - world).normalized()
			# (a Twin one, two at once, fanned apart)
			if twin() > 0.0:
				mgr.shoot(self, aim.rotated(-0.12), float(def["projSpeed"]), float(def["range"]) + 3.0, _roll() * mv["dmg"], "arrow" if arrow else "bolt")
				mgr.shoot(self, aim.rotated(0.12), float(def["projSpeed"]), float(def["range"]) + 3.0, _roll() * mv["dmg"] * twin(), "arrow" if arrow else "bolt")
			else:
				mgr.shoot(self, aim, float(def["projSpeed"]), float(def["range"]) + 3.0, _roll() * mv["dmg"], "arrow" if arrow else "bolt")
			mgr.sfx.play("shot" if arrow else "fire", -6.0)
		"rain":
			mgr.perils.rain(hero.world.x, hero.world.y, _roll() * mv["dmg"], world, face, self)
			mgr.sfx.play("shot", -4.0)
			# (a Twin archer's second ring where he stands a moment after)
			if twin() > 0.0:
				var share: float = mv["dmg"]
				mgr.after(0.35, func() -> void:
					if not dead:
						mgr.perils.rain(hero.world.x, hero.world.y, _roll() * share * twin(), world, face, self))
		"rally":
			# (the skeleton champion cries out: his minions near him have his words whole for a while: game.ts rally)
			mgr.rally(self)
		"pierce":
			var way := face
			if not _aim.is_empty():
				way = (_aim["b"] - _aim["a"]).normalized()
			mgr.perils.drop(self, ["aim"])
			_aim = {}
			mgr.shoot(self, way, MM.AIM["speed"], MM.AIM["range"], _roll() * mv["dmg"], "great", MM.AIM["r"], true)
			mgr.sfx.play("shot")
			hero.shake()
		"bolts":
			var base := atan2(hero.world.y - world.y, hero.world.x - world.x)
			var n: int = MM.BOLTS["n"]
			for k in range(-(n / 2), n / 2 + 1):
				var a: float = base + k * MM.BOLTS["apart"]
				mgr.shoot(self, Vector2(cos(a), sin(a)), float(def["projSpeed"]), MM.BOLTS["range"], _roll() * mv["dmg"], _Warden2F.bolt_look(self))
			mgr.sfx.play("fire", -4.0)
		"slam":
			# (the red circle does the harm: perils.gd; a Twin monster follows it with a second, quicker one)
			if twin() > 0.0:
				mgr.perils.warn(hero.world.x, hero.world.y, float(def["aoe"]) * 0.8, 0.6, _roll() * mv["dmg"] * twin(), self)
		"lockdown":
			pass  # (its bars crash at the peril's own clock: perils.gd)
		"sigil":
			pass  # (the ground bursts at the mark's own clock: cult_burst.gd)
		"summon":
			mgr.summon(self)
		"charge":
			if not _charge.is_empty():
				state = "charge"
				_t = (_charge["b"] - _charge["a"]).length() / _charge_of()["speed"] + 0.5
				_set_list("charge", true)
				mgr.sfx.play("slam", -6.0)


## TWIN, on it (game.ts wordShare 'twin'): how hard its second blow is, a share of its first; 0 for one without the word.
func twin() -> float:
	return word_share("twin")


## TWIN ON A MONSTER THAT FIGHTS BY ACTS (the Wilds' own kinds and the bosses; in the browser game only the old kind reads Twin:
## TO_LOOK_AT 26; his go-ahead of 22 Nov 2026, “Start all that”, the list's fun fixes): an act's blow on him comes again as the
## old kind's does (`_twice`), if he is still near where it struck him (the marks it lays: perils.gd _twin_mark). TWIN_ACTS off,
## as the browser game.
static var TWIN_ACTS := true
func twice_act(hero, share: float) -> void:
	if not TWIN_ACTS:
		return
	var at: Vector2 = hero.world
	_twice(hero, func() -> bool: return hero.world.distance_to(at) <= 0.6, share)


## TWIN, on it: its blow comes again 0.28 s later, `share` of a roll and its Twin's share of that, if it lives and the hero is
## still where it reaches (`reaches`) (game.ts monsterAttack, landMove, rampageSwing).
func _twice(hero, reaches: Callable, share: float) -> void:
	if twin() <= 0.0:
		return
	mgr.after(0.28, func() -> void:
		if not dead and hero.alive and reaches.call():
			# (BOSSES HIT HARDER, hero.gd: Twin's echo, as today)
			var was_off: bool = hero.harder_off
			hero.harder_off = true
			harm_hero(hero, _roll() * share * twin())
			hero.harder_off = was_off)


func _blow(hero, dist: float, reach: float, share: float) -> bool:
	if has_meta("raised_by") and is_instance_valid(get_meta("raised_by")):
		# (one the Fleshmancer's new fight raised: one dull knock, no rattle: flesh_fight_rules.gd)
		get_meta("raised_by").h2.snd("dead_blow")
	else:
		mgr.sfx.play(ATK.get(kind, "atkBones"), -4.0)
		mgr.sfx.play("swing", -10.0)
	var struck: bool = hero.alive and dist <= reach + 0.45 + HERO_R
	if struck:
		harm_hero(hero, _roll() * share)
	# (FLOOR 2: the Shade's rake, cold: a patch of rime before it as it lands: game/action_f2.ts)
	if kind == "shade":
		mgr.perils.rime(world.x + face.x * MM.RIME["ahead"], world.y + face.y * MM.RIME["ahead"], self)
	return struck


## How far its blow reaches beyond its body (game.ts reachOf): a Boneward whose spear is gone, its shield's.
func _reach() -> float:
	return (MM.SPEAR["bash"] if bare else float(def["range"])) + (r - 0.32)


## How far a move's swing strikes beyond its body: its reach, Vast's more of it (VAST_SWING; off, as the browser game: reachOf).
static var VAST_SWING := true
func _far() -> float:
	return (MM.SPEAR["bash"] if bare else float(def["range"])) * (vast() if VAST_SWING else 1.0) + (r - 0.32)


## A charge's numbers by whose it is (action_f3.ts chargeOf): the red troll's, or the green troll's bull rush. `past`: how
## far beyond the hero his lane goes; `run`: how far beyond him his run; `stop`: how far his stop carries him on after it.
func _charge_of() -> Dictionary:
	if kind == "brute" and not champion:
		return {"speed": MM.RUSH["speed"], "half": MM.RUSH["half"], "past": MM.RUSH["past"] + MM.RUSH["stop"], "run": MM.RUSH["past"], "stop": MM.RUSH["stop"], "knock": MM.RUSH["knock"]}
	return {"speed": MM.CHARGE["speed"], "half": MM.CHARGE["half"], "past": MM.CHARGE["past"], "run": MM.CHARGE["past"], "stop": 0.0, "knock": MM.CHARGE["knock"]}


## THE GREEN TROLL THROUGH HIS RAMPAGE, THE DAGGER CULTIST THROUGH HIS FRENZY: the blows of it that come before its end, and he
## carried along the way he faced as it began, as his pictures have him go (game.ts startMove's blows, carryAlong, carryFrenzy).
func _carried(hero) -> void:
	if _carry.is_empty() or _move < 0:
		return
	var mv: Dictionary = _moves[_move]
	var age := MM.move_age(state, _t, mv["windup"], mv["recover"])
	if mv["id"] == "rampage":
		var hits: Array = MM.RAMPAGE["hits"]
		while _carry["n"] < hits.size() and age >= hits[_carry["n"]]:
			_carry["n"] += 1
			_rampage_swing(hero, mv)
		if not _carry["marked"] and age >= MM.RAMPAGE["raise"]:
			# (the club is up over his head: the ring marked where it will come down, before where he will land)
			_carry["marked"] = true
			var go := _carry_reach(hero, MM.RAMPAGE["travel"])
			var rg: Vector2 = _carry["at"] + _carry["f"] * (go + MM.RING["ahead"])
			_carry["ring"] = rg
			mgr.perils.mark(rg.x, rg.y, MM.RING["radius"], maxf(0.05, _t), self)
		_carry_along(hero, MM.rampage_travel(age))
	else:
		if state == "windup":
			var stabs: Array = MM.FRENZY["hits"]
			while _carry["n"] < stabs.size() and age >= stabs[_carry["n"]]:
				var at: float = stabs[_carry["n"]]
				_carry["n"] += 1
				_frenzy_stab(hero, _carry["at"] + _carry["f"] * MM.frenzy_travel(at), mv)
		_carry_along(hero, MM.frenzy_at(age))


## How far a move of its own may carry it toward `want` tiles from where it began: not on through the hero (as far as to him).
func _carry_to(hero, want: float) -> float:
	var f: Vector2 = _carry["f"]
	var rel: Vector2 = hero.world - _carry["at"]
	var along := rel.dot(f)
	var aside := absf(rel.x * f.y - rel.y * f.x)
	var body := r + HERO_R
	if along > 0.0 and aside < body:
		return minf(want, maxf(_carry["went"], along - sqrt(body * body - aside * aside)))
	return want


## Carried `want` tiles along the way it faced as its move began: not on through the hero, nor into a wall (carryAlong).
func _carry_along(hero, want: float) -> void:
	var go := _carry_to(hero, want)
	if absf(go - _carry["went"]) < 1e-6:
		return
	var p: Vector2 = _carry["at"] + _carry["f"] * go
	if not mgr.clear(p.x, p.y, r):
		return
	world = p
	_carry["went"] = go


## How far it could be carried on to `want`, as things stand: up to the hero, or a wall (carryReach).
func _carry_reach(hero, want: float) -> float:
	var go := _carry_to(hero, want)
	var ok: float = _carry["went"]
	var a: float = _carry["went"]
	while a <= go + 1e-6:
		var p: Vector2 = _carry["at"] + _carry["f"] * a
		if not mgr.clear(p.x, p.y, r):
			break
		ok = a
		if a >= go:
			break
		a = minf(go, a + 0.1)
	return ok


## A swing of the rampage: the hero within its reach, in the half of the floor before him, is struck (rampageSwing).
func _rampage_swing(hero, mv: Dictionary) -> void:
	var d: Vector2 = hero.world - world
	if hero.alive and d.length() <= MM.RAMPAGE["reach"] + HERO_R and d.dot(_carry["f"]) >= -HERO_R:
		harm_hero(hero, _roll() * mv["dmg"] * MM.RAMPAGE["swing"])
	var f: Vector2 = _carry["f"]
	_twice(hero, func() -> bool: return (hero.world - world).length() <= MM.RAMPAGE["reach"] + HERO_R and (hero.world - world).dot(f) >= -HERO_R, mv["dmg"] * MM.RAMPAGE["swing"])
	mgr.sfx.play("atkTroll", -4.0)
	mgr.sfx.play("swing", -4.0)
	mgr.used["rampage_swing"] = mgr.used.get("rampage_swing", 0) + 1


## A stab of the frenzy from `at`: the hero within its reach and its arc before him is struck (frenzyStab).
func _frenzy_stab(hero, at: Vector2, mv: Dictionary) -> void:
	var d: Vector2 = hero.world - at
	var l := d.length()
	var ahead: bool = l < 1e-6 or d.dot(_carry["f"]) / l >= cos(deg_to_rad(MM.FRENZY["arc"] / 2.0))
	if hero.alive and l <= MM.FRENZY["reach"] + HERO_R and ahead:
		harm_hero(hero, _roll() * mv["dmg"])
	mgr.sfx.play("swing", -9.0)
	mgr.used["frenzy_stab"] = mgr.used.get("frenzy_stab", 0) + 1


## THE BONEWARD WHOSE SPEAR IS GONE goes for it, unless the hero is near and the spear is not; within reach of it, it stoops
## for it, facing it (game.ts spearWay, beginStoop). Whether it did either.
func _for_spear(dt: float, dist: float) -> bool:
	if _spear.is_empty():
		return false
	var at: Vector2 = _spear["at"]
	var d := at.distance_to(world)
	if not (dist > MM.SPEAR["near"] or d <= MM.SPEAR["close"]):
		return false
	if d <= MM.SPEAR["pick"]:
		if d > 0.01:
			face = (at - world) / d
		state = "pickup"
		_t = MM.SPEAR["stoop"]
		_set_list("pickUp", true)
		mgr.used["pickup"] = mgr.used.get("pickup", 0) + 1
		return true
	var way: Vector2 = (at - world) / d if d < 2.5 and mgr.sees(world, at) and mgr.walks(world, at) else mgr.flow_dir(world, _spear["flow"])
	if way == Vector2.ZERO:
		return false
	face = way
	var step := way * speed * slow() * nettle_k * dt
	var rr := minf(r, 0.42)
	if mgr.clear(world.x + step.x, world.y, rr):
		world.x += step.x
	if mgr.clear(world.x, world.y + step.y, rr):
		world.y += step.y
	return true


## Its spear has come down (monsters.gd _lay_spear): where it lies, and the way to it from anywhere near.
func spear_lies(at: Vector2, way: Vector2, flow: PackedInt32Array) -> void:
	_spear = {"at": at, "way": way, "flow": flow}


## IS THE BONEWARD'S SHIELD WALL UP (game.ts wallUp)? While it stands or walks with its spear in hand, and through its
## thrust's wind-up to WALL.thrust_open; down from the start of its throw, all the while its spear is gone, and until
## WALL.raised_again after it has picked it up.
func wall_up() -> bool:
	if kind != "boneward" or bare or state == "pickup" or dead:
		return false
	if _raised_t >= 0.0 and _raised_t < MM.WALL["raised_again"]:
		return false
	if _move >= 0 and (state == "windup" or state == "recover"):
		var doing: String = _moves[_move]["id"]
		if doing == "throw":
			return false
		if doing == "swing" and (state == "recover" or _moves[_move]["windup"] - _t >= MM.WALL["thrust_open"]):
			return false
	return true


## THE RED TROLL'S CHARGE: his line, from him through where the hero stands and 1.5 on, if he has a clear run there (no wall
## between, and long enough to get past the hero); empty if not (game.ts chargeLane).
## CHARGE_SHORT (his “Start all that”, 22 Nov 2026, to the list's “The red trolls never charge in their small lairs on floor 1”: a
## lair is too small for a run that carries him past the hero): the run need only reach him (CHARGE_SHORT_PAST short of where he
## stands at most); and the guardian charges from 2.5 tiles, not 3.5 (monster_moves.gd). Off: the game's.
static var CHARGE_SHORT := true
const CHARGE_SHORT_PAST := -0.1
func _lane(dist: float) -> Dictionary:
	if dist < 0.01:
		return {}
	var hero = mgr.hero
	var f: Vector2 = (hero.world - world) / dist
	var rr := minf(r, 0.42)
	var len := 0.0
	var a := 0.2
	while a <= dist + _charge_of()["past"] + 1e-6:
		var p: Vector2 = world + f * a
		if not mgr.clear(p.x, p.y, rr):
			break
		len = a
		a += 0.2
	# (CHARGE_SHORT: in a small lair the run need only reach where the hero stands; he pulls up against what is behind him)
	if len < dist + (CHARGE_SHORT_PAST if CHARGE_SHORT else 0.4):
		return {}
	return {"a": world, "b": world + f * len}


## He runs his line: the hero met on it is struck once and knocked aside, out of the line; at its end, or at anything that
## stops him, he pulls up, skidding, and stands a moment (game.ts runCharge, endCharge).
func _run_charge(dt: float, hero) -> void:
	var a: Vector2 = _charge["a"]
	var b: Vector2 = _charge["b"]
	var len := maxf((b - a).length(), 0.01)
	var f := (b - a) / len
	var P := _charge_of()
	# (chilled, he runs slower by the chill's share)
	var step: float = P["speed"] * slow() * nettle_k * dt
	var was := world
	var rr := minf(r, 0.42)
	if mgr.clear(world.x + f.x * step, world.y, rr):
		world.x += f.x * step
	if mgr.clear(world.x, world.y + f.y * step, rr):
		world.y += f.y * step
	face = f
	_t -= dt
	var along := (world - a).dot(f)
	for p in mgr.perils.list:
		if p["kind"] == "lane" and p.get("src") == self:
			p["gone"] = clampf(along / len, 0.0, 1.0)
	if not _charge["hit"] and hero.alive and hero.world.distance_to(world) <= r + HERO_R + 0.15:
		_charge["hit"] = true
		harm_hero(hero, _roll() * _moves[_move]["dmg"])
		var o := a + f * along
		var side := 1.0 if (hero.world - o).dot(Vector2(-f.y, f.x)) >= 0.0 else -1.0
		hero.knock(Vector2(-f.y, f.x) * side, P["knock"])
		hero.shake()
		mgr.sfx.play("slam")
		# (FORCE: the red troll redrawn's charge bowls the hero back further, held and kicked: brute2.gd landed)
		if _Brute2F.forceful(self):
			_Brute2F.landed(self, hero, "charge", Vector2(-f.y, f.x) * side + f)
	# (the green troll's run ends at its own end, as its round comes to a frame his stop can take him from; then his stop
	# carries him on: action_f3.ts rushMayEnd, game.ts endCharge)
	var run: float = _charge.get("run", len)
	var may_end: bool = P["stop"] <= 0.0 or (int(_anim_t * 30.0 + 1e-6) % 6) in MM.RUSH["end_on"]
	if (along >= run - 0.05 and may_end) or world.distance_to(was) < step * 0.3 or _t <= 0.0:
		_end_charge()


## The charge is over: he pulls up, skidding, and stands a moment; the green troll's stop carries him on (game.ts endCharge).
## So too one frozen as he runs it: he is stopped in it (chillMonster).
func _end_charge() -> void:
	state = "recover"
	_t = _moves[_move]["recover"] if _move >= 0 and _move < _moves.size() else RECOVER
	if _charge_of()["stop"] > 0.0:
		_rush_stop = 0.0
	_charge = {}
	mgr.perils.drop(self, ["lane"])
	_set_list("chargeStop", true)


## THE MARKSMAN DRAWS: his line of aim follows the hero until 0.4 s before he looses, then holds still (game.ts holdAim).
func _hold_aim(hero) -> void:
	if _aim.is_empty():
		return
	# (his line has no clock of its own: his draw moves it on, so a chill that slows the draw slows the line)
	_aim["t"] = maxf(0.0, float(_aim["dur"]) - _t)
	if _t <= MM.AIM["lock"]:
		return
	var to: Vector2 = hero.world - world
	if to.length() < 0.01:
		return
	face = to.normalized()
	_aim["a"] = world
	_aim["b"] = _aim_end(face)


## Where a line of aim the way `f` ends: 14 tiles on, or at the first wall.
func _aim_end(f: Vector2) -> Vector2:
	var len := 0.0
	var a := 0.25
	while a <= MM.AIM["range"] + 1e-6:
		var p := world + f * a
		var t: int = mgr.map.tile(floori(p.x), floori(p.y))
		if t != 1 and t != 3:
			break
		len = a
		a += 0.25
	return world + f * len


# --- moving ---

## A step toward him: straight when it sees him close, else down the flow field; a bat weaves as it flies.
func _go(dt: float, to: Vector2, dist: float, sees: bool, given := false) -> bool:
	# (`given`: the way is `to` itself, a unit step: SMOKE FAIR's way to where it last saw him, lost_way)
	var way: Vector2 = to if given else (to / dist if sees and dist < 2.5 and (kind == "bat" or mgr.walks(world, world + to)) else mgr.flow_dir(world))
	if way == Vector2.ZERO:
		return false
	if kind == "bat":
		_weave += dt * 7.0
		way = (way + Vector2(-way.y, way.x) * sin(_weave) * 0.6).normalized()
	face = way
	# (chilled, it walks slower by the chill's share: game.ts updateMonsters, `slow`; FRENZIED, faster the more it is hurt)
	# (THE TINKERER's tree: Tar, what walks in her tar is slowed to a crawl: heroes/tinkerer.gd tar_k)
	var tar := 1.0
	if mgr != null and mgr.hero != null and mgr.hero.kit != null and mgr.hero.kit.has_method("tar_k"):
		tar = mgr.hero.kit.tar_k(self)
	var step := way * speed * slow() * rage() * nettle_k * tar * dt
	# (game.ts: a monster walks with a body no bigger than 0.42 round, so that a big one gets through a doorway)
	var rr := minf(r, 0.42)
	var fly := kind == "bat"
	var was := world
	if mgr.clear(world.x + step.x, world.y, rr, fly):
		world.x += step.x
	if mgr.clear(world.x, world.y + step.y, rr, fly):
		world.y += step.y
	if world == was:
		# (it may stand in a solid, every step out of it refused: free_place.gd)
		world = FreePlace.loose(self, step.length(), rr, fly)
	return true


## THE ONE QUESTION (SMOKE FAIR, class_words.gd): does it see him to target him or aim at him? Every kind asks it here (`from`: as
## from its own place). OFF: the plain line of sight, as today. ON: and not lost to his smoke (a boss never is).
func sees_hero(hero, from := Vector2.INF) -> bool:
	var at: Vector2 = world if from == Vector2.INF else from
	if hero == null or not mgr.sees(at, hero.world):
		return false
	if from == Vector2.INF and ClassWords.smoke_fair_on():
		cw_lost = ClassWords.cannot_target(self, hero)
		if cw_lost:
			return false
		cw_seen = hero.world
	return true


## (SMOKE FAIR) The way to where it last saw him, a unit step; ZERO once there (it waits, looking). Straight there where it can
## see the spot, else by the floor's flow toward him.
func lost_way() -> Vector2:
	# (THE BREATHER, class_words.json smoke.look: one that has lost him looks about where it is so long before it walks in; 0, at once)
	if cw_lost_t < float(ClassWords.S().get("look", 0.0)):
		return Vector2.ZERO
	if cw_seen == Vector2.INF:
		return mgr.flow_dir(world)
	var d := cw_seen - world
	if d.length() < 0.4:
		return Vector2.ZERO
	if mgr.sees(world, cw_seen) and mgr.walks(world, cw_seen):
		return d.normalized()
	return mgr.flow_dir(world)


func _turn_to(to: Vector2, dist: float) -> void:
	if dist > 0.01:
		face = to / dist


func _roll() -> float:
	# (THE HIGH CITY, FLOOR 19: within the reach of a king's knight's standing banner, a third harder: act3/kknight.gd rally_of)
	last_roll = randf_range(dmg_min, dmg_max)
	return last_roll * KK.rally_of(self)


# --- its own words ---

## (defs.ts PACKS.minion: the share a minion has of each of its leader's words)
const PACK_MINION := 0.5


## What its blows are of (game.ts monsterElement): the first of Flame, Frost and Lightning among its words, else its kind's own.
func element() -> String:
	for w in words:
		if w == "fire" or w == "frost" or w == "lightning":
			return w
	return str(def.get("element", "phys"))


## MONSTER PACKS (game.ts halfOf): what a minion's blow carries of its leader's words at half strength, and its kind's own
## element (the rest of a blow that one of those makes Flame, Frost or Lightning is of it). None for any other, nor for a
## minion the champion's cry has rallied: his words are whole in it for a while.
func half_of() -> Dictionary:
	if rally_t > 0.0 or half.is_empty():
		return {}
	return {"words": half, "base": str(def.get("element", "phys"))}


## How much of word `w`'s power it has (defs.ts wordShare): none, if it has not the word; half, a minion's of its leader's
## (whole while it is rallied); else whole.
func word_share(w: String) -> float:
	if not words.has(w):
		return 0.0
	# (EVERY WORD ON A DUNGEON: a ranked word laid with its word gives it half as strong again: defs.ts wordShare, FOE_RANK)
	var rank := 1.0
	var FW: Dictionary = Words.data().get("foe", {})
	if bool(FW.get("on", false)) and FW["rankBy"].has(w) and words.has(FW["rankBy"][w]):
		rank = float(FW["rank"])
	return rank * (PACK_MINION if half.has(w) and rally_t <= 0.0 else 1.0)


## FRENZIED, on it (game.ts updateMonsters `rage`): the more it is hurt, the faster it moves and the sooner it attacks again, up
## to half again as fast near death (a minion's, of its leader's Frenzied, at half); 1 for one without the word.
func rage() -> float:
	# (THE WARLOCK's tree: Withering, cursed it moves and strikes at half speed: game.ts updateMonsters `wither`)
	var wither := 1.0
	if curse_t > 0.0 and mgr != null and mgr.hero != null and mgr.hero.cls == "warlock" and mgr.hero.has("withering"):
		wither = float(preload("res://scripts/talents.gd").D["warlockTalents"]["withering"]["pace"])
	# (EVERY WORD ON A DUNGEON: and Fervor, fed by the deaths round it: foe_words.gd rage)
	# (THE WARLOCK'S DEMON MADE TERRIBLE: Dread, slower near the demon: heroes/warlock.gd)
	if mgr != null and mgr.hero != null and mgr.hero.kit != null and mgr.hero.kit.has_method("dread_pace"):
		wither *= mgr.hero.kit.dread_pace(self)
	var foe = mgr.main.get("_foe") if mgr != null and mgr.main != null else null
	return wither * frenzy() * (foe.rage(self) if foe != null else 1.0)


## FRENZIED, on it, alone (game.ts updateMonsters `rage`: 1, or more the more it is hurt), without Withering's slowing: what hurries
## a boss's acts' own waits (game/bosses.ts step: `m.moveCd[k] -= dt * hurry`, hurry its rage).
func frenzy() -> float:
	var share := word_share("frenzied")
	if share <= 0.0:
		return 1.0
	return 1.0 + float(Words.data()["frenzy"]["monster"]) * share * (1.0 - maxf(0.0, life) / max_life)


## VAST, on it (game.ts addWarn, monsterAttack): how many times as wide its warned blows and as far its own blow's reach are.
func vast() -> float:
	return 1.0 + float(Words.data()["vast"]["monster"]) * word_share("vast")


## What a blow of its carries to him, as a shot or a mark of its keeps it from when it was made (game.ts: a projectile's, a
## zone's, a peril's `element`, `words`, `half`): {el, words, half}.
func blow() -> Dictionary:
	return {"el": element(), "words": words, "half": half_of()}


## A blow of its own lands on the hero, `dmg` before what he withstands (game.ts hurtHero(roll, monsterElement(m), m.words, m)).
func harm_hero(hero, dmg: float) -> void:
	# (THE OASIS TOWN'S PACKS: no two of their blows at once, none too big: townfolk/deal.gd; asked only there)
	if mgr.main != null and mgr.main.desert != null and preload("res://scripts/desert.gd").card == "oasis_town":
		dmg = load("res://scripts/townfolk/deal.gd").gated(self, hero, dmg)
		if dmg <= 0.0:
			return
	hero.hurt_by(dmg, element(), words, half_of(), self)


func wake_up() -> void:
	if state == "sleep" and chained != 1 and not held_in:
		state = "chase"
		_cd = randf_range(0.2, 0.9)


## A blow on it that is no move of the hero's (a trap's spikes, a check's own blow): from before a Boneward's shield it glances
## off; else it is harmed. A hit of one of his moves, with its words, is hero.gd hit_monster.
func hurt(dmg: float) -> void:
	if dead or state == "rise" or chained == 1:
		return
	if mgr.hero != null and glances(mgr.hero.world):
		glance()
		return
	_take(dmg, "phys", false, false, [], false, false)


## (FLOOR 3: the Boneward behind its shield) Whether a blow from where `from` stands comes from before its shield, and so
## glances off (game.ts hitMonster; action_f3.ts glances).
func glances(from: Vector2) -> bool:
	if not wall_up():
		return false
	var hd: Vector2 = from - world
	var ang := rad_to_deg(acos(clampf(hd.normalized().dot(face), -1.0, 1.0))) if hd.length() > 0.0001 else 0.0
	return absf(ang) <= MM.WALL["arc"] / 2.0


## The blow glances off its shield, and does nothing (game.ts hitMonster).
func glance() -> void:
	_glance_t = 0.0
	if state == "sleep":
		mgr.wake(self)
	mgr.sfx.play("hit", -9.0)
	mgr.used["glance"] = mgr.used.get("glance", 0) + 1
	_tell({"t": "hit", "x": world.x, "y": world.y, "amount": 0, "crit": false, "el": "phys", "onHero": false, "heavy": false})


## HARM DONE TO IT (game.ts damageMonster) by a hit of the hero's, an arc of his lightning, the ground he left, or what burns
## or poisons it. `el`: its element; `crit`: a critical hit; `heavy`: Power's weight in it (a longer flash); `front`: the words
## in front of the move that did it (what the telling shows); `poison`: the poison working; `dot`: harm over time (burning,
## burning or iced ground). Those two do not flash it, nor make it cry out. What is shut in a room is out of reach.
## `skill`: which of his moves did it (0 to 2; -1: none of them, or none that changes which last struck it).
func damage(dmg: float, el := "phys", crit := false, heavy := false, front: Array = [], poison := false, dot := false, skill := -1) -> void:
	# (SHOCK, shock_mark: the blow of lightning that was to leave it shocked, whether or not it reaches it)
	var pend := _shock_pend
	_shock_pend = 0.0
	if dead or state == "rise" or mgr.shut_in(self):
		return
	_take(dmg, el, crit, heavy, front, poison, dot, skill)
	if pend > 0.0 and el == "lightning":
		shock_by(maxf(1.0, roundf(dmg * Words.SHOCK_SHARE)), pend, skill)


## A word rising from it that says why a blow did nothing ("Invulnerable", "Shielded"), no oftener than every `gap` seconds.
func _told_word(text: String, gap: float, color := "#ffd27a") -> void:
	var now: float = mgr.now_()
	if now - _word_told < gap:
		return
	_word_told = now
	_tell({"t": "text", "x": world.x, "y": world.y, "text": text, "color": color})


## (the damage check, WS_DMG_TRACE: every harm taken, by the move it came of, its element, and whether it burned or poisoned)
static var trace := {}
static var tracing := false
func _take(dmg: float, el: String, crit: bool, heavy: bool, front: Array, poison: bool, dot: bool, skill := -1) -> void:
	var key0 := "move %d %s%s" % [skill, el, " (over time)" if dot or poison else ""]
	var dmg0 := dmg
	# (nor is a boss who waits: game.ts damageMonster, "Not yet")
	if waits:
		if _not_yet_t <= 0.0:
			_not_yet_t = 0.7
			_not_yet = 0.9
		queue_redraw()
		return
	# (nor one whose own rules say nothing reaches it now: the Fleshmancer gone under the floor, game.ts damage, blinkedAway)
	if h2 != null and h2.has_method("reachable") and not h2.reachable(self):
		return
	# (nor one that cannot be hurt now, and says so: a boss as he changes into his next phase, the King as the Hush climbs off him;
	# nor one with another wrapped round it, which takes the blow instead: the King's Hush, struck off by enough of them. game.ts
	# damageMonster, invulnerable, absorbs)
	if h2 != null and h2.has_method("invulnerable") and h2.invulnerable(self):
		if not (h2.has_method("unwritten") and h2.unwritten()):
			_told_word("Invulnerable", 0.7)
		return
	# (dazed, he takes more from everybody: THE CHAINED ONE'S NEW FIGHT, off: chained_fight.gd more)
	if h2 != null and h2.has_method("more"):
		dmg *= h2.more(self)
	if h2 != null and h2.has_method("absorbs") and h2.absorbs(self):
		# (one who shows it otherwise, and says it only now and then: the Princess)
		if h2.has_method("tells_shield") and not h2.tells_shield(self):
			return
		# (the Drowned Eye's ward while an obelisk burns: in the siege's pink, game.ts damageMonster)
		if kind == "eye":
			_told_word("Shielded", 0.7, "#ff5fa8")
		else:
			_told_word("Shielded", 0.4)
		return
	# (one with rules of its own may take more: the Censor blind, act2/censor_fight.gd)
	if h2 != null and h2.has_method("hurt_k"):
		dmg *= h2.hurt_k(self)
	# (THE PRINCE'S NEW FIGHT, act3/prince_fight.gd: a fencer; on his guard his blade turns most of a blow)
	if h2 != null and h2.has_method("guarded"):
		dmg = h2.guarded(self, dmg, dot or poison)
	# (one whose own rules weigh each blow by where it lands: the Crier's great bell, act2/crier_fight.gd)
	if h2 != null and h2.has_method("weighs"):
		dmg = h2.weighs(self, dmg, skill, dot or poison)
	# (one whose hide takes some of it: the Troll Chieftain's mantle of turf, CHIEF_ANEW, act1/chief_anew_fight.gd TURF)
	if h2 != null and h2.has_method("turf"):
		var through: float = h2.turf(self, dot or poison)
		if through < 1.0:
			dmg = maxf(1.0, roundf(dmg * through))
	# (WORDMELDING, SUNDER: stunned since a Sunder hit, it takes more from everything while the stun lasts; a blow on it while its
	# crack shows is its look's "hit", not what burns or poisons it: melds.gd)
	# (SUNDER_STAGGER, words.gd: “Sunder should work on staggered enemies too”: held still, stunned or staggered)
	if sunder > 0.0 and (held_still() if Words.SUNDER_STAGGER else stun_t > 0.0):
		dmg *= 1.0 + sunder
		if not dot and not poison and sunder_t > 0.0:
			_tell({"t": "meld8", "id": "sunder", "what": "hit", "on": id})
			# (its sound: the new sound batch, melds.gd meld8_sound)
			preload("res://scripts/melds.gd").meld8_sound(mgr.sfx, {"id": "sunder", "what": "hit"})
	# (THE CITY'S WORDS: HEXING, cursed, it takes more from everything)
	if hex_t > 0.0 and hex_more > 0.0:
		dmg = maxf(1.0, roundf(dmg * (1.0 + hex_more)))
	# (UNHOLY behind: in his pool of blood, more from everything: hero_words.gd)
	var pooled: float = preload("res://scripts/hero_words.gd").more_on(self, dot or poison, el)
	if pooled > 1.0:
		dmg = maxf(1.0, roundf(dmg * pooled))
	# (BURNING'S OWN, words.gd BURN_MORE: a burning enemy takes more from every fire hit; not from the burning itself. The Mage's
	# with Hearth and the Warlock's alone, his on what burns in his hellfire too: words.gd BURN_HEARTH)
	var bm: float = Words.burn_more(mgr.hero if mgr != null else null)
	if bm > 0.0 and el == "fire" and (burn_t > 0.0 or hell_t > 0.0) and not dot:
		dmg = maxf(1.0, roundf(dmg * (1.0 + bm)))
	# (FUMES_FEED, words.gd: Fumes in front of a move of his, Burn and Poison feed each other: Burning, it takes more of his poison;
	# Poisoned, more of his fire; hits and what burns and poisons over time alike)
	if Words.FUMES_FEED and (skill >= 0 or dot or poison) and mgr != null and mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.melds.fumes_front():
		if ((el == "poison" or poison) and burn_t > 0.0) or (el == "fire" and poison_t > 0.0):
			dmg = maxf(1.0, roundf(dmg * (1.0 + float(Words.TEN_TUNE["fumesFeed"]))))
	# (THE SKILL TREES REMADE: Giant Slayer's cracks in its guard: more from everything)
	if cracks > 0:
		dmg = maxf(1.0, roundf(dmg * (1.0 + 0.03 * cracks)))
	# (one of the cult near a chanter that lives and is awake takes less: its ward, act1.gd warded)
	dmg = Act1.warded(mgr, self, dmg)
	# (one whose own rules leave it open for a while takes more from everybody: headsman_fight.gd)
	if h2 != null and h2.has_method("open_k"):
		dmg = maxf(1.0, roundf(dmg * float(h2.open_k())))
	# (WORDMELDING, BLIGHT behind: a poisoned enemy it has touched takes more from everything)
	if blight_t > 0.0 and poison_t > 0.0:
		dmg = maxf(1.0, roundf(dmg * (1.0 + float(Words.data()["melds"]["tune"]["blight"]["more"]))))
	# (THE LAST WORDS: MIRRORING, on it, a share of the harm he does it comes back at him; not what burns or bleeds, nor often)
	if skill >= 0 and not dot and not poison and mirror_t <= 0.0:
		var mk := word_share("mirroring")
		if mk > 0.0 and mgr.hero != null and is_instance_valid(mgr.hero):
			var MI: Dictionary = Words.data()["last"]["mirroring"]
			mirror_t = MI["backEvery"]
			# (only the harm it really takes: no more than its life and its shield left; his word, 3 Dec 2026: “Only what it really took”)
			var took := minf(dmg, maxf(0.0, life + shield))
			var back := maxf(1.0, roundf(took * float(MI["back"]) * mk))
			# (THE QUEEN OF GLASS'S NEW FIGHT, off with it: her life is several times today's, and what comes back is a share of today's)
			if h2 != null and h2.has_method("mirrored"):
				back = h2.mirrored(back)
			_tell({"t": "mirrorBack", "x0": world.x, "y0": world.y, "x1": mgr.hero.world.x, "y1": mgr.hero.world.y, "n": back})
			mgr.hero.last.rec("mirror_back")
			# (it comes back as the blow's own element, against his resistance to it; his words, 3 Dec 2026: “I’m hitting him with a
			# ton of lightning damage, it should come back at me as lightning damage”)
			var back_el: String = {"fire": "fire", "frost": "frost", "lightning": "light", "poison": "poison"}.get(el, "phys")
			mgr.hero.hurt_by(back, back_el, [], {}, null, world)
	# (THE FLESHMANCER'S NEW FIGHT, off: how much of a blow reaches him through the flesh he has borrowed, and what it does to his things)
	# (THE DESERT'S: how deep a blow bites the scorpion king, by who wards him, `harm_k`; the pharaoh, in the sun or out of it, `bitten`; a town guard whose shield is before
	# him, `softens`)
	if h2 != null:
		if h2.has_method("harm_k"):
			dmg = maxf(1.0, roundf(dmg * h2.harm_k(self)))
		if h2.has_method("bitten"):
			dmg = maxf(1.0, roundf(dmg * h2.bitten(self)))
		if h2.has_method("softens"):
			dmg = h2.softens(self, dmg, dot or poison)
	if h2 != null and h2.has_method("takes"):
		dmg = h2.takes(self, dmg, skill, dot or poison)
		if dmg <= 0.0:
			_flash = 0.12 if not poison and not dot else _flash
			return
	# (the trace: the harm as it lands, and how much of it came of what made it more)
	if tracing:
		trace[key0] = float(trace.get(key0, 0.0)) + dmg
		trace["(landed) " + key0] = float(trace.get("(landed) " + key0, 0.0)) + minf(dmg, maxf(0.0, life + shield))
		trace["(of it, made more)"] = float(trace.get("(of it, made more)", 0.0)) + dmg - dmg0
		if hex_t > 0.0 and hex_more > 0.0:
			trace["(hit while cursed)"] = float(trace.get("(hit while cursed)", 0.0)) + dmg
		if bm > 0.0 and el == "fire" and (burn_t > 0.0 or hell_t > 0.0) and not dot:
			trace["(fire hit while burning)"] = float(trace.get("(fire hit while burning)", 0.0)) + dmg
	# (GUARDING, on it: its shield takes the harm first)
	if shield > 0.0:
		var soak := minf(shield, dmg)
		shield -= soak
		life -= dmg - soak
		# (EVERY WORD ON A DUNGEON: Rime Ward, a blow of his on its shield chills him: foe_words.gd shield)
		if skill >= 0 and not dot and not poison and mgr.main != null and mgr.main.get("_foe") != null and mgr.main._foe.on():
			mgr.main._foe.shield(self, soak)
	else:
		life -= dmg
	# (WORDMELDING, DEMOLITION in front: an elite or a boss bursts once at half its life: melds.gd)
	if skill >= 0 and (elite or boss) and not demolished and mgr.hero != null and is_instance_valid(mgr.hero):
		mgr.hero.melds.half_life(self, skill)
	if skill >= 0:
		last_skill = skill
	if not poison and not dot:
		_flash = 0.2 if heavy else 0.12
		side_lit = true
		struck_t = 0.0
	_bar = BAR_FOR
	if state == "sleep":
		mgr.wake(self)
	var told := {"t": "hit", "x": world.x, "y": world.y, "amount": dmg, "crit": crit, "el": Words.look_el(el), "onHero": false, "heavy": heavy}
	if not front.is_empty():
		told["words"] = front
	if dot:
		told["dot"] = true
	# (the Troll Chieftain's turf, CHIEF_ANEW: lost in it, or on his bare hide: fx.gd _hit)
	if h2 != null and h2.has_method("turf_took"):
		told["took"] = h2.turf_took()
	if poison:
		told["poison"] = true
	# (THE DAMAGE WORDS REWORKED, words.gd POISON_KIND: a hit of poison is told so, for its own look: fx.gd _hit, fx_shock.gd)
	elif Words.POISON_KIND and el == "poison":
		told["kind"] = "poison"
	# (THE DEMON, over a crowd: its Burn told in one number for them all, monsters.gd _dots)
	if hush:
		hushed = dmg
	else:
		_tell(told)
	# (ACT 1: one whose rules hold its life up is kept there: the Carrion Queen, who must first be where her death was drawn:
	# game.ts damageMonster, lifeFloor)
	if h2 != null and h2.has_method("life_floor"):
		var least: float = h2.life_floor(self)
		if least > 0.0 and life < least:
			life = least
	if life <= 0.0:
		_die()
	elif poison or dot:
		pass
	elif h2 != null and h2.has_method("struck_voice") and h2.own_voice(self):
		# (the Mist Wolf painted anew: act1/mistwolf_anew.gd struck)
		h2.struck_voice(self)
	elif boss and kind == "gking" and Voices.on(self):
		Voices.quarter(self)
	elif boss and h2 != null and h2.has_method("hurt_voice"):
		# (a boss with a hurt of his own: the Swamp Colossus's eye struck)
		h2.hurt_voice(self, dmg, crit)
	elif kind == "queen" and Anew.on(kind):
		# (THE CARRION QUEEN PAINTED ANEW, her switch: struck she does not cry, but as each quarter of her life goes, three times in a fight)
		var gone := clampi(int((1.0 - life / maxf(1.0, max_life)) * 4.0), 0, 3)
		if gone > int(h2.a1.get("pains", 0)):
			h2.a1["pains"] = gone
			mgr.voice("cq_pain", 2.5, 0.0)
	elif boss and (kind == "scraper" or kind == "quill") and Anew.on(kind):
		# (floor 13's pair painted anew: struck, it rings; it seldom cries: pair_anew.gd)
		Anew.script_of(kind).struck(self)
	elif boss and BOSS_VOICE.has(kind):
		# (ITS VOICE AS IT IS HURT, game.ts damageMonster: a boss who roars, on a critical hit or a blow of a twenty-fifth of his
		# life or more, no oftener than every 2.5 s; another, on a big blow only, a critical hit, a quarter of its life or more,
		# or every sixth blow, no oftener than every 0.7 s: sound_families.ts ENEMY_GAPS, HURT_BIG.)
		if crit or dmg >= max_life * 0.04:
			# (THE HOLLOW STAG DRAWN ANEW: struck he does not cry out, the blow rings on wood: stag_anew.gd)
			if kind == "stag" and Stags.STAG_ANEW:
				Stags.struck(self)
			elif h2 != null and h2.get("giant") != null:
				# (the giant Amalgamation cries out seldom)
				mgr.voice(BOSS_VOICE[kind] + "_hurt", 11.0, -3.0)
			else:
				mgr.voice(BOSS_VOICE[kind] + "_hurt", 2.5, -1.0)
	elif h2 != null and h2.has_method("rings"):
		# (THE STOKER PAINTED ANEW: no moan: a blow on him rings on iron)
		h2.rings(self, dmg, crit)
	elif kind == "stoker" and mgr.sfx.new_on():
		# (THE STOKER's own voice, made and never heard till the new sound batch: sfx.gd NEW_SOUNDS; as a roaring boss's)
		if crit or dmg >= max_life * 0.04:
			mgr.voice("stoker_hurt", 2.5, -1.0)
	elif h2 != null and h2.has_method("hurt_own") and h2.hurt_own(self, dmg, crit):
		pass
	elif h2 != null and h2.has_method("own_voice"):
		# (the Turnkey of the great key: three cries and no more, turnkey_key.gd)
		h2.own_voice(self, "hurt")
	elif not boss and VOICE.has(kind):
		mgr.hurt_tick = (mgr.hurt_tick + 1) % 6
		if crit or dmg >= max_life * 0.25 or mgr.hurt_tick == 0:
			if art != null and art.get("who") != null:
				mgr.voice("amg_tap", 0.7, -8.4, mgr.ENEMY_KEEP["hurt"])
			else:
				mgr.voice(CityTwo.voice(kind, VOICE[kind]) + "_hurt", 0.7, -4.4, 1 if champion else mgr.ENEMY_KEEP["hurt"])


## STILLING (game.ts timeOf): how fast its time runs now: slowed by a Stilling hit, and in a bubble (a boss half as much).
func time_of() -> float:
	# (nothing slows it, and no ground lies that could: the common case, every frame for everyone)
	if still_t <= 0.0:
		var hr = mgr.hero if mgr != null else null
		if hr == null or not is_instance_valid(hr) or hr.wakes == null or not is_instance_valid(hr.wakes) or hr.wakes.list.is_empty():
			return 1.0
	var S: Dictionary = Words.data().get("city", {}).get("still", {"boss": 0.5})
	var b: float = float(S["boss"]) if boss else 1.0
	var k := 1.0
	if still_t > 0.0:
		k *= 1.0 - still_k * b
	var hero = mgr.hero if mgr != null else null
	if hero != null and is_instance_valid(hero) and hero.wakes != null and is_instance_valid(hero.wakes) and not hero.wakes.list.is_empty():
		var z = hero.wakes.patch_at("bubble", world)
		if z != null:
			k *= 1.0 - float(z["dmg"]) * b
	return k


## SPLITTING (game.ts splitMonster): two of its kind where it fell, each at half its life, of no words, drawn smaller; awake and
## coming on.
func _split() -> void:
	var S: Dictionary = Words.data().get("city", {}).get("split", {"life": 0.5, "look": 0.75})
	# (THE CITY'S MELDS: Splitting II's in three; each meld's own on its halves after: foe_meldscity.gd split)
	var halves: Array = []
	var n := 3 if word_share("splitting2") > 0.0 else 2
	# (Starburst's in three: foe_meldscity2.gd)
	n = preload("res://scripts/foe_meldscity2.gd").halves_n(self, n)
	for k in n:
		var at := world
		for tries in 12:
			var q := world + Vector2(randf_range(-1.0, 1.0), randf_range(-1.0, 1.0))
			if FreePlace.good(mgr, q, 0.3) and mgr.sees(world, q):
				at = q
				break
		var o = mgr.call_up(kind, at, pack_id, face, {}, not FreePlace.fits(mgr, world, 0.2))
		if o == null:
			continue
		o.max_life = maxf(1.0, roundf(max_life * float(S["life"])))
		o.life = o.max_life
		o.words = []
		o.half = []
		o.carries = []
		o.split = true
		o.r *= float(S["look"])
		o.look = float(S["look"])
		halves.append(o)
	_tell({"t": "split", "x": world.x, "y": world.y, "dx": face.x, "dy": face.y, "to": []})
	var foe = mgr.main.get("_foe") if mgr != null and mgr.main != null else null
	if foe != null and not halves.is_empty():
		preload("res://scripts/foe_meldscity.gd").split(foe, self, halves)
		preload("res://scripts/foe_meldscity2.gd").split(foe, self, halves)


## What it tells of itself (fx.gd: the game's own telling; the place may have none).
func _tell(e: Dictionary) -> void:
	if mgr != null and mgr.fx != null:
		mgr.fx.event(e)


# --- what the hero's words do to it ---

## How much of its pace a chill leaves it (game.ts updateMonsters `slow`): all of it, or less by the chill's share. Its steps
## and its charge go by it; its wind-ups by two fifths of what it takes (0.6 + 0.4 of it: wind_chill).
## STILL_ACTIONS (words.gd), his “Still slows actions, Chill slows movement (Recommended)”: every step it takes is made on its
## slowed clock (`dt` over time_of), so its feet's pace is over that clock: Still and the Time Bubble slow no step.
func slow() -> float:
	var k := 1.0 - chill if chill_t > 0.0 else 1.0
	if Words.STILL_ACTIONS and _tk > 0.0 and _tk < 1.0:
		k /= _tk
	return k


## Its pace with a chill alone (what slow() was before STILL_ACTIONS).
func chill_pace() -> float:
	return 1.0 - chill if chill_t > 0.0 else 1.0


## How fast a wind-up runs down chilled: by two fifths of the chill (0.6 + 0.4 of its pace); CHILL_FEET_ONLY (words.gd): not at all,
## a wind-up being an action.
func wind_chill() -> float:
	return 1.0 if Words.CHILL_FEET_ONLY else 0.6 + 0.4 * chill_pace()


## What has been done to it runs down (game.ts updateMonsters, for one awake). True if it does nothing this step: frozen,
## or stunned or staggered (what it was winding up was broken off as that began).
func _afflicted(dt: float) -> bool:
	# (SHOCK, words.gd: Shock's time runs on the one clock with its beat: monsters.gd _shock_beat)
	if shock_t > 0.0 and not Words.SHOCK:
		shock_t = maxf(0.0, shock_t - dt)
	# (WORDMELDING: game.ts updateMonsters)
	if scald_cd > 0.0:
		scald_cd = maxf(0.0, scald_cd - dt)
	if fumes_cd > 0.0:
		fumes_cd = maxf(0.0, fumes_cd - dt)
	if blight_t > 0.0:
		blight_t = maxf(0.0, blight_t - dt)
	if bite_dps > 0.0 and chill_t <= 0.0 and frozen_t <= 0.0:
		bite_dps = 0.0
	if sunder_t > 0.0:
		sunder_t = maxf(0.0, sunder_t - dt)
	# (THE LAST WORDS: its bleeding runs out; Mirroring's wait; SURGING's shockwave every few seconds while he is near, after a
	# warning: game.ts updateMonsters)
	if bleed_t > 0.0:
		bleed_t = maxf(0.0, bleed_t - dt)
		if bleed_t <= 0.0:
			bleed_move = 0.0
			# (Thornspray may open the next one wider: mh_bleed.gd copy_hit)
			m52.erase("thorn_wide")
	if mirror_t > 0.0:
		mirror_t = maxf(0.0, mirror_t - dt)
	# (UNIQUE ITEMS: the Burning Verse, a burn of his on a cursed enemy never goes out: it lasts until it dies)
	var lasts := false
	var hu = mgr.hero.get("uniques") if mgr.hero != null and is_instance_valid(mgr.hero) else null
	# (its burns gone, paid off by Damning, the mark goes with them: a later burn, uncursed, went out never; the bug hunt's
	# fourth round, 25 Nov 2026)
	if verse and burn_t <= 0.0 and hell_t <= 0.0:
		verse = false
	if hu != null and hu.wears("burningverse"):
		if not verse and curse_t > 0.0 and (burn_t > 0.0 or hell_t > 0.0):
			verse = true
		lasts = verse
	# (THE WARLOCK: his hellfire and the curse run out)
	if hell_t > 0.0 and not lasts:
		hell_t = maxf(0.0, hell_t - dt)
	if curse_t > 0.0:
		curse_t = maxf(0.0, curse_t - dt)
	if frozen_t <= 0.0 and stun_t <= 0.0:
		_surge(dt)
	if burn_t > 0.0 and not lasts:
		burn_t -= dt
		if burn_dps > 0.0:
			burn_dps_was = burn_base()
		if burn_t <= 0.0:
			_burn_out()
		if burn_t <= 0.0 and not m52.is_empty() and mgr.hero != null and is_instance_valid(mgr.hero):
			mgr.hero.m52.status_end(self, "burn")
	if chill_t > 0.0:
		chill_t -= dt
		if chill_t <= 0.0:
			# (Whiteout's deepening goes with the chill: melds52_rules.gd)
			m52.erase("whiteout_add")
			m52.erase("icebound_k")
	if freeze_immune > 0.0:
		freeze_immune -= dt
	if mark_t > 0.0:
		mark_t = maxf(0.0, mark_t - dt)
	if stagger_cd > 0.0:
		stagger_cd -= dt
	if poison_t > 0.0:
		poison_t -= dt
		if poison_t <= 0.0:
			poison_dps = 0.0
			poison_n = 0
			if not m52.is_empty() and mgr.hero != null and is_instance_valid(mgr.hero):
				mgr.hero.m52.status_end(self, "poison")
	if frozen_t > 0.0:
		frozen_t -= dt
		if frozen_t <= 0.0:
			# (Frostlock lengthens each freeze once: its mark goes with the ice; kept, only its first was; the bug hunt's fourth round)
			m52.erase("locked")
			# (it thaws: the ice breaks off it)
			_tell({"t": "shatter", "x": world.x, "y": world.y})
			mgr.sfx.play("shatter", linear_to_db(0.5))
		return true
	# (THE WARLOCK's tree: Terrible Roar, it runs from him, and does nothing else: game.ts runFrom)
	if flee_t > 0.0:
		flee_t = maxf(0.0, flee_t - dt)
		_run_from(dt)
		return true
	if stun_t > 0.0 or stagger_t > 0.0:
		stun_t = maxf(0.0, stun_t - dt)
		stagger_t = maxf(0.0, stagger_t - dt)
		_set_list("idle")
		return true
	return false


## (THE WARLOCK's tree: Terrible Roar, game.ts runFrom) Straight away from him at its own pace, as far as the floor lets it; what it
## was winding up broken off.
func _run_from(dt: float) -> void:
	break_off()
	var h = mgr.hero if mgr != null else null
	if h == null:
		return
	var d: Vector2 = world - h.world
	var way: Vector2 = d / d.length() if d.length() > 0.0 else Vector2(1, 0)
	var step: Vector2 = way * speed * dt
	var rr := minf(r, 0.42)
	var fly := kind == "bat"
	if mgr.clear(world.x + step.x, world.y, rr, fly):
		world.x += step.x
	if mgr.clear(world.x, world.y + step.y, rr, fly):
		world.y += step.y
	face = way
	_set_list("walk" if step.length() > 0.0 else "idle")


## (game.ts throwMonster) Flung away from `from`, `far` tiles in `secs`: never a boss, nor one shut in a room he is not in.
func throw_from(from: Vector2, far: float, secs := 0.2, ice := false) -> void:
	if dead or boss or mgr.shut_in(self):
		return
	var d := world - from
	var dir := d / d.length() if d.length() >= 0.01 else (-face if face.length() > 0.01 else Vector2(1, 0))
	thrown = {"vx": dir.x * far / secs, "vy": dir.y * far / secs, "t": secs}
	# (THE MAGE'S TREE REMADE: Deep Freeze, a frozen one sliding freezes what it touches)
	if ice:
		thrown["ice"] = true


## (game.ts freezeMonster) Frozen where it stands (never a boss), as a second chilling hit freezes it.
func freeze_now() -> void:
	if dead or boss:
		return
	frozen_t = maxf(frozen_t, 0.6 if elite else 1.1)
	freeze_immune = 4.0
	chill = maxf(chill if chill_t > 0.0 else 0.0, 0.3)
	chill_t = 2.5
	if state == "charge":
		_end_charge()
	_tell({"t": "freeze", "x": world.x, "y": world.y})


## (game.ts flyThrown) A thrown one goes on its way; stopped by a wall, it stops.
func _fly(dt: float) -> void:
	var k := minf(dt, maxf(0.0, float(thrown["t"])))
	var x0 := world
	var rr := minf(r, 0.42)
	var fly := kind == "bat"
	var sx := float(thrown["vx"]) * k
	var sy := float(thrown["vy"]) * k
	# (THE PYRAMID'S PIT: thrown over its edge it is gone: pyramid_floor.gd over_edge)
	var pyr = mgr.main.pyramid if not fly and mgr.main != null else null
	if pyr != null and pyr.over_edge(self, Vector2(sx, sy)):
		return
	if mgr.clear(world.x + sx, world.y, rr, fly):
		world.x += sx
	if mgr.clear(world.x, world.y + sy, rr, fly):
		world.y += sy
	thrown["t"] = float(thrown["t"]) - dt
	if thrown.get("ice", false):
		for o in mgr.list:
			if is_instance_valid(o) and o != self and not o.dead and not o.boss and o.frozen_t <= 0.0 and not mgr.shut_in(o) and o.world.distance_to(world) <= o.r + r:
				o.freeze_now()
	# (THE BRAWLER'S BUILDS, the Cannon Kick: each it flies into, once, handed to his kit: heroes/brawler.gd _cannon)
	if thrown.has("touch"):
		var touched: Array = thrown["touched"]
		var met: Array = []
		for o in mgr.list:
			if is_instance_valid(o) and o != self and not o.dead and not touched.has(o) and not mgr.shut_in(o) and o.world.distance_to(world) <= o.r + r + 0.1:
				met.append(o)
		var touch: Callable = thrown["touch"]
		for o in met:
			touched.append(o)
			touch.call(o)
	if thrown.is_empty():
		_place()
		return
	var meant := Vector2(thrown["vx"], thrown["vy"]).length() * k
	if float(thrown["t"]) <= 0.0 or (meant > 0.01 and world.distance_to(x0) < meant * 0.3):
		thrown = {}
	_place()


## FLAME in front (game.ts hitMonster, `r.ignite`): it burns `dps` a second for 3 s (`secs`: LASTING longer, FLEETING shorter);
## burning already, it burns as hard as the harder of the two, and its time begins again.
func set_alight(dps: float, secs := 3.0, el := "fire") -> void:
	# (whose Burn: a ground's says so itself after this, wakes.gd _ground_burn)
	burn_ground = false
	if burn_t <= 0.0:
		_tell({"t": "ignite", "x": world.x, "y": world.y})
		_burn_out()
		burn_dps = dps
		burn_el = el
	elif dps > burn_base():
		# (a fiercer fire on it: the melds' heat already on its burn on this one too)
		burn_dps = dps * burn_k
		burn_el = el
	burn_t = secs


## A meld making its burn hotter, `k` times, once a burn (`id` the meld's); whether it did.
func hotter(id: String, k: float) -> bool:
	if burn_t <= 0.0 or m52.has("hot_" + id):
		return false
	m52["hot_" + id] = true
	burn_dps *= k
	burn_k *= k
	return true


## Its burn as it would be without the melds' heat (what Searing passes on, Rekindle lights again).
func burn_base() -> float:
	return burn_dps / maxf(1.0, burn_k)


## (its burn out: the melds' heat goes with it)
func _burn_out() -> void:
	burn_k = 1.0
	# (Slowburn lengthens each burn once: kept, it lengthened its first alone; the bug hunt's fourth round, 25 Nov 2026)
	m52.erase("slowburn")
	for key in m52.keys():
		if str(key).begins_with("hot_"):
			m52.erase(key)


## SHOCK (words.gd SHOCK): IT IS SHOCKED, its bolts `dmg` each, for `secs` (LASTING longer, FLEETING shorter and harder); `skill`,
## `meld`, `more`: whose Shock it is (above). Shocked already: the harder of the two, and its time begins again (a weaker one
## never cuts a harder one's time short); the beat is not disturbed. `from_ground`: Shocked Ground's, which never lengthens a
## harder Shock: it leaves one alone until that has run out.
## HOOKS FOR ART AND SOUND, told to fx.gd, drawn by fx_shock.gd (silent on purpose, the sound chat's sixteenth batch: the Lightning
## hit that Shocks it already sounds its `zap`, and Shock lands on every one): {t: "shockOn", id, m, x, y, secs, dmg, ground}
## as Shock is put on one not Shocked; {t: "shockOff", id, m, x, y} as it ends (shock_end).
func shock_by(dmg: float, secs: float, skill := -1, from_ground := false, meld := "", more := 0) -> void:
	if dead or secs <= 0.0:
		return
	var on: bool = shock_t > 0.0 and shock_dmg > 0.0
	if on and dmg < shock_dmg:
		if not from_ground:
			shock_t = maxf(shock_t, secs)
		return
	shock_dmg = dmg
	shock_skill = skill
	shock_meld = meld
	shock_more = more
	shock_t = secs
	if not on:
		_tell({"t": "shockOn", "id": id, "m": self, "x": world.x, "y": world.y, "secs": secs, "dmg": dmg, "ground": from_ground})


## A BLOW OF LIGHTNING IS ABOUT TO LEAVE IT SHOCKED for `secs` (a talent's bolt, a meld's own: the places that left the old mark;
## `longest`: for no less than that, what it has kept). As it was: the mark set now. SHOCK: the blow that lands next, if it is of
## lightning, gives it Shock, 40% of that blow (words.gd SHOCK_SHARE), for that long: `damage`, above.
func shock_mark(secs: float, longest := false) -> void:
	if Words.SHOCK:
		_shock_pend = secs
		return
	shock_t = maxf(shock_t, secs) if longest else secs


## Its Shock ends (run out; spent by Jolt): the hook "shockOff".
func shock_end() -> void:
	var was: bool = shock_dmg > 0.0
	shock_t = 0.0
	shock_dmg = 0.0
	shock_skill = -1
	shock_meld = ""
	shock_more = 0
	if was:
		_tell({"t": "shockOff", "id": id, "m": self, "x": world.x, "y": world.y})


## FROST in front, a chilling hit that slows it by `by` (game.ts chillMonster): a second one on a chilled one freezes it,
## 1.1 s (an elite 0.6 s), and then it cannot be frozen again for 4 s; never a boss. A troll frozen as he runs his charge is
## stopped in it. The chill is the greater of what it has and this, 2.5 s from now.
func chill_by(by: float) -> void:
	if chill_t > 0.0 and freeze_immune <= 0.0 and not boss:
		frozen_t = 0.6 if elite else 1.1
		freeze_immune = 4.0
		if state == "charge":
			_end_charge()
		_tell({"t": "freeze", "x": world.x, "y": world.y})
		mgr.sfx.play("frost", linear_to_db(0.7))
	chill = maxf(chill if chill_t > 0.0 else 0.0, by)
	chill_t = 2.5


## POISON in front, a dose of `dps` a second (game.ts poisonMonster): doses add up, 8 at most (after that the poison is no
## weaker than 8 of this one), and each new one starts its 4 s again. The hero's Poison Damage makes it more.
func dose(dps: float, secs := -1.0, el := "") -> void:
	if dead:
		return
	var tune: Dictionary = Words.data()["poison"]
	var more: float = mgr.hero.stats.get("poison_pct", 0.0) if mgr.hero != null else 0.0
	# (POISON_ADD, words.gd: a hit's share, `el` its element: without the hit's own bonus, and damage and Poison Damage added)
	if Words.POISON_ADD and el != "" and mgr.hero != null and is_instance_valid(mgr.hero):
		var hs: Dictionary = mgr.hero.stats
		var gen: float = float(hs.get("dmg_pct", 0.0)) + float(mgr.hero.might)
		dps *= maxf(0.0, 1.0 + (gen + more) / 100.0) / maxf(0.01, 1.0 + (gen + mgr.hero._el_pct(el)) / 100.0)
	elif more != 0.0:
		dps *= maxf(0.0, 1.0 + more / 100.0)
	if poison_t <= 0.0:
		poison_dps = 0.0
		poison_n = 0
		_tell({"t": "poisoned", "x": world.x, "y": world.y})
		mgr.sfx.play("poison", linear_to_db(0.5))
	var most := Words.poison_most(mgr.hero if mgr != null else null)
	if poison_n < most:
		poison_dps += dps
		poison_n += 1
	else:
		poison_dps = maxf(poison_dps, dps * most)
	poison_t = secs if secs >= 0.0 else float(tune["time"])


## HEAVY in front (game.ts stunMonster): stunned `secs` (an elite half that; never a boss), unless it is stunned for longer
## already; what it was winding up is broken off. (`meld`: the melded word whose stun it is, Thunder's, told with it.)
## STUNS MADE RARE (his words, 26 Nov 2026: “Looks for instances of stun.  Only the biggest and strongest hits should stun.  Stagger is
## something that can be more common.”, and asked whether stuns on the hero too, “Yes, both ways”): with it on, a stun is only the
## biggest hits' (`big`: The Big One, the Warlock's demon landing and roaring, the Bulldozer, the Smash's built-up stun and the
## hammer's, Shieldwall's burst, the Drowned Arm's slam, the Brawler's flying blows, the Ranger's trap, Sundial's stop); every other
## a stagger: its attack broken off, held RARE_STAGGER at most (an elite half), and not staggered so again for RARE_AGAIN after. The
## hero's side: hero.gd hold_by_meld, foe_words.gd Shiver. ON at his yes to the list and the numbers, 26 Nov 2026: “Both on
## (Recommended)”.
static var STUNS_RARE := true
const RARE_STAGGER := 0.5
## (not staggered so again for 1.5 s after, as Heavy behind's cracked ground (words.json heavy staggerAgain): at 0.5 s a monster
## struck often never got an attack off, and a Brawler of the tank test stood the full three minutes)
const RARE_AGAIN := 1.5


## (HEAVY_STAGGER, words.gd: `k` a Heavy meld's stretch of the Stagger it gives, Bedrock's 1.5, Daze's 0.5; `short`, Daze's wait
## before another half as long)
func stun_for(secs: float, meld := "", big := false, k := 1.0, short := false) -> void:
	if dead or boss:
		return
	# (THE 52 DESIGNED MELDS: Fortress, while its shield holds nothing stops it)
	if shield > 0.0 and word_share("fortress") > 0.0:
		return
	if STUNS_RARE and not big:
		rare_stagger(secs, k, short)
		return
	var t := secs / 2.0 if elite else secs
	if t <= stun_t:
		return
	stun_t = t
	break_off()
	var e := {"t": "stun", "id": id, "x": world.x, "y": world.y, "secs": t}
	if meld != "":
		e["meld"] = meld
	_tell(e)


## (STUNS MADE RARE) Held where it stands: stunned, or, stuns being rare, staggered. What the melds that work on the stunned wait on
## (Standstill, Anchor, Gravity, Burden, Charge, Mire, Anvil, Pressure Point, Daze, Marrow), his “Work on staggers too
## (Recommended)”, 27 Nov 2026: with stuns rare they would almost never have done anything.
func held_still() -> bool:
	return stun_t > 0.0 or (STUNS_RARE and stagger_t > 0.0)


## (STUNS MADE RARE) A stun not of the biggest hits, a stagger instead: its attack broken off, held a moment.
func rare_stagger(secs: float, k := 1.0, short := false) -> void:
	if dead or boss or stagger_cd > 0.0 or stun_t > 0.0:
		return
	var t := minf(secs, RARE_STAGGER) / (2.0 if elite else 1.0)
	# (HEAVY_STAGGER, words.gd: stretched by its own share, never past 1 s (an elite half), the 1.5 s before another from its end;
	# Daze's half as long, and its wait half as long too)
	if Words.HEAVY_STAGGER:
		stagger_base = t
		stagger_kk = k
		t = minf(t * k, float(Words.TEN_TUNE["staggerMost"]) / (2.0 if elite else 1.0))
		stagger_t = maxf(stagger_t, t)
		stagger_cd = t + RARE_AGAIN * (float(Words.TEN_TUNE["dazeAgain"]) if short else 1.0)
		break_off()
		_tell({"t": "stagger", "id": id, "x": world.x, "y": world.y, "fromX": world.x - 0.01, "fromY": world.y})
		return
	stagger_t = maxf(stagger_t, t)
	stagger_cd = t + RARE_AGAIN
	break_off()
	_tell({"t": "stagger", "id": id, "x": world.x, "y": world.y, "fromX": world.x - 0.01, "fromY": world.y})


## (HEAVY_STAGGER) The Stagger it is held in, given and as far stretched as it is: what it was given, and by how much stretched.
var stagger_base := 0.0
var stagger_kk := 1.0


## HEAVY_STAGGER, words.gd: the Stagger it is held in stretched by `k` (Gravity's, Standstill's, Anchor's), from the length it was
## given, by the strongest share that applies (never one on another), never past 1 s (an elite half); the wait before another
## moved on by as much as it was lengthened.
func stretch_stagger(k: float) -> void:
	if stagger_t <= 0.0 or k <= stagger_kk:
		return
	if stagger_base <= 0.0:
		stagger_base = stagger_t / stagger_kk
	var most: float = float(Words.TEN_TUNE["staggerMost"]) / (2.0 if elite else 1.0)
	var add: float = minf(stagger_base * k, most) - minf(stagger_base * stagger_kk, most)
	stagger_kk = k
	if add > 0.0:
		stagger_t += add
		stagger_cd += add


## HEAVY behind (game.ts staggerMonster): it has walked onto cracked ground lying at `from`, and reels (0.55 s), its attack
## broken off; that ground cannot stagger it again for 1.5 s after. Never a boss.
func stagger_from(from: Vector2) -> void:
	if dead or boss or stagger_cd > 0.0:
		return
	if shield > 0.0 and word_share("fortress") > 0.0:
		return
	var heavy: Dictionary = Words.data()["heavy"]
	# (ONE_STAGGER, words.gd: the one Stagger, as a lesser stun's: half a second, an elite half that, not over a stun)
	if Words.ONE_STAGGER:
		if stun_t > 0.0:
			return
		var t := Words.STAGGER_SECS / (2.0 if elite else 1.0)
		# (HEAVY_STAGGER: the length it was given, for a stretch of it: stretch_stagger)
		if Words.HEAVY_STAGGER:
			stagger_base = t
			stagger_kk = 1.0
		stagger_t = maxf(stagger_t, t)
		stagger_cd = t + float(heavy["staggerAgain"])
		break_off()
		_tell({"t": "stagger", "id": id, "x": world.x, "y": world.y, "fromX": from.x, "fromY": from.y})
		return
	stagger_t = float(heavy["stagger"])
	stagger_cd = float(heavy["stagger"]) + float(heavy["staggerAgain"])
	break_off()
	_tell({"t": "stagger", "id": id, "x": world.x, "y": world.y, "fromX": from.x, "fromY": from.y})


## An attack it was winding up is broken off, with the warning of a blow it was about to bring down (game.ts breakOff): its
## wind-up, its charge, a Boneward's stoop for its spear. One with rules of its own, in the middle of an act: it stands again
## (game/bosses.ts breakOff), and its own script ends the act as it finds it is no longer in it; a bone mite's bite, wound
## up by its own script as any monster's one blow is, is broken off as theirs is.
func break_off() -> void:
	if h2 != null:
		if state == "act" or state == "windup":
			state = "chase"
			_set_list("idle", true)
		return
	if state != "windup" and state != "charge" and state != "pickup":
		return
	state = "chase"
	_set_list("idle")
	_charge = {}
	_aim = {}
	mgr.perils.drop(self, ["warn", "lane", "aim"])


## All that the hero's words had done to it is gone (the hero fallen and come back: hero.gd _back; its body carries none).
## SURGING, on it (game.ts updateMonsters): every SURGE.monsterEvery seconds that he is within SURGE.monsterNear of it, a shockwave
## SURGE.monsterRadius round it after a warning (a minion's, of its leader's Surging, for less).
func _surge(dt: float) -> void:
	var sk := word_share("surging")
	if sk <= 0.0 or SceneSafe.on():
		return
	var S: Dictionary = Words.data()["last"]["surge"]
	if surge_t < 0.0:
		surge_t = S["monsterEvery"]
	surge_t -= dt
	if surge_t > 0.0:
		return
	# (THE HIGH CITY'S RUNES MELDED: how often, how wide, how hard each meld's shockwave: foe_meldshigh.gd)
	var hk: Dictionary = FoeHigh.surge_k(self)
	surge_t = float(S["monsterEvery"]) * float(hk["every"])
	var h = mgr.hero
	if h == null or not is_instance_valid(h) or h.world.distance_to(world) > float(S["monsterNear"]) or mgr.shut_in(self):
		return
	var by := blow()
	by["sound"] = "surge_foe"
	# (whose surge it is: its wave is drawn from it, render/words7.ts tickW7's `src`)
	by["src"] = id
	mgr.perils.warn(world.x, world.y, float(S["monsterRadius"]) * float(hk["r"]), S["monsterWarn"], (dmg_min + dmg_max) / 2.0 * float(S["monsterDmg"]) * sk * float(hk["dmg"]), null, by)
	h.last.rec("surge_warn")
	FoeHigh.surged(self, world, float(S["monsterRadius"]) * float(hk["r"]), float(S["monsterWarn"]))


## REAPING, on it (game.ts riseAgain): it rises once, REAP.riseAfter seconds after it died, where it fell, with REAP.riseLife of its
## life and no words (a boss never).
func _rise_again() -> void:
	var R: Dictionary = Words.data()["last"]["reap"]
	var at := world
	var whole := max_life
	var pack := pack_id
	var k := kind
	var f := face
	_tell({"t": "rise", "id": id, "x": at.x, "y": at.y})
	var M = mgr
	# (THE HIGH CITY'S RUNES MELDED: Limbo lies longer; what each rises with: foe_meldshigh.gd)
	var hw: Array = words.duplicate()
	var after_k: float = FoeHigh.rise_k(self)
	M.after(maxf(0.0, float(R["riseAfter"]) * after_k - 1.0), func() -> void:
		if M.hero != null and is_instance_valid(M.hero) and M.hero.alive:
			M.hero.last.rec("reap_rise"))
	M.after(float(R["riseAfter"]) * after_k, func() -> void:
		if M.hero == null or not is_instance_valid(M.hero) or not M.hero.alive:
			return
		var o = M.call_up(k, at, pack, f, {}, not FreePlace.fits(M, at, 0.2))
		if o == null:
			return
		o.max_life = maxf(1.0, roundf(whole * float(R["riseLife"])))
		o.life = o.max_life
		o.words = []
		o.risen = true
		FoeHigh.rise(hw, M, o)
		# (THE CLASS MELDS on it: Censer's and Ridedown's rise with it: class_melds_rules.gd)
		preload("res://scripts/class_melds_rules.gd").foe_rose(hw, o))


func clear_afflictions() -> void:
	hell_t = 0.0
	hell_dps = 0.0
	curse_t = 0.0
	curse_dps = 0.0
	thrown = {}
	bleed_t = 0.0
	bleed_dps = 0.0
	bleed_move = 0.0
	burn_t = 0.0
	burn_dps = 0.0
	_burn_out()
	chill_t = 0.0
	chill = 0.0
	frozen_t = 0.0
	freeze_immune = 0.0
	poison_t = 0.0
	poison_dps = 0.0
	poison_n = 0
	stun_t = 0.0
	stagger_t = 0.0
	stagger_cd = 0.0
	mark_t = 0.0
	# (SHOCK, words.gd: with the switch on the Shock goes too; off, the old mark is left as it always was)
	if Words.SHOCK or shock_dmg > 0.0:
		shock_t = 0.0
	shock_dmg = 0.0
	shock_skill = -1
	shock_meld = ""
	shock_more = 0
	_shock_pend = 0.0
	# (WORDMELDING)
	scald_cd = 0.0
	fumes_cd = 0.0
	blight_t = 0.0
	bite_dps = 0.0
	sunder = 0.0
	sunder_t = 0.0


const PF := preload("res://scripts/pixel_font.gd")
const KK := preload("res://scripts/act3/kknight.gd")
const SAY_GOLD := Color("#ffd27a")
const SAY_INK := Color("#120d18")
## (render/fx.ts BOSS_SAY_LIFT: game pixels over where he stands)
const SAY_LIFT := 84.0


## (THE UNFINISHED'S OPENING MENDED, act1/unfinished.gd UNF_INTRO_MENDS: the words he carries, the badges over his head, not drawn
## while his opening's black bars are on (act1/unfinished_cine.gd, till they begin to go as the fight begins), where they hung in
## the air over his old place in the wall while he tore out of it; nor while a line of his stands in their place; off, as before)
func _badges_hidden() -> bool:
	# (BOSS INTROS, every boss's entrance (boss_cine.gd): not drawn while its black bars are on, till they are gone)
	if boss and _in_entrance():
		return true
	# (no badge over a line of his, one way for every boss of the new fights: anew.gd FIGHTS)
	if boss and _said_t > 0.0 and Anew.new_fight(self):
		return true
	# (the Moth painted anew: her words go with her, as the last of her is ash: moth_fight.gd _last)
	if boss and kind == "moth" and h2 != null and "bare" in h2 and (dead or h2.bare > 0.9):
		return true
	# (THE PRINCE'S NEW FIGHT, act3/prince_fight.gd: nor over a line of his, which stands in their place, nor while he has the hero in his arms)
	if boss and h2 != null and h2.get("badges_off") != null and (_said_t > 0.0 or h2.badges_off()):
		return true
	# (THE CHAINED ONE PAINTED ANEW, off: where his call and his signs have not room for both)
	if boss and art != null and ChainAnew.is_his(art.name) and ChainAnew.crowded(self):
		return true
	# (THE DROWNED EYE, HE EATS THE FLOOR: while he is under the water, act1/eye_feast_boss.gd)
	if kind == "eye" and h2 != null and h2.has_method("own_ring") and h2.own_ring():
		return true
	if kind != "unfinished" or not boss:
		return false
	if not load("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS:
		return false
	# (and while a line of his is up out of his opening: it stands in their place, _say_place)
	return _in_opening() or (_say_clear and _said_t > 0.0)


## (THE UNFINISHED'S LINE MENDED, act1/unfinished.gd UNF_INTRO_MENDS: set by `say` for his lines while the switch is on)
var _say_clear := false


## (THE UNFINISHED'S LINE MENDED, out of his opening: the top band of the screen kept clear for its writing, his name and life bar
## (hud.gd, drawn at twice its size: the bar's foot 21 of its pixels down, 42 of the screen's), the screen's pixels)
const SAY_TOP_BAND := 48.0
## (beside his head: the line's near edge this far from his middle, game pixels: his head and crown as he turns side-on, swung out of
## his middle, and room; 20 lay on his face, round four)
const SAY_BESIDE := 44.0


## Where his line is drawn, game pixels from where he stands: {x: its middle, y: its letters' top, tail: whether its little tail
## points down at him}. As said (`_said_lift`) in his opening (act1/unfinished.gd sets it over his picture there) and for any line
## not his. With `_say_clear` out of his opening (the fight, the retry's short opening): JUST OVER HIS HEAD, in the place of the words
## he carries (_draw_over: their row 6 px over `_head()`; those are not drawn while it is up: _badges_hidden), its tail's tip 4 px
## over his head; `_head()` is his own head's height, his spiked crown in his standing picture (bars_by_figure.gd MORE, 114.5 game
## px), not his picture's frame (round two: off the screen) nor the game's 84 (his chest). Where that would leave the screen or lie in
## the band of writing at its top (SAY_TOP_BAND), beside his head on the side with room (lower down his side, to his middle, as far as
## the screen's top asks), no tail; else under his feet.
func _say_place() -> Dictionary:
	var at := _say_near()
	if kind == "wsboss" and not _in_entrance() and load("res://scripts/act3/ws_anew_rules.gd").on():
		return _say_kept_in(at)
	return _say_inside(at) if _say_clear and not _in_opening() and _in_entrance() else at


## (THE WARPED WORDSMITH AS PICKED, in the fight, the hero far off: what he says over his head is moved in from the picture's edge the least it can be)
func _say_kept_in(at: Dictionary) -> Dictionary:
	var w := PF.width(_said) + 10.0
	var xf := _to_view()
	var r: Rect2 = xf * say_grown(Rect2(float(at["x"]) - w / 2.0, float(at["y"]) - 7.0, w, 21.0), at, say_big())
	var room := _over.get_viewport_rect().grow(-SLIP_EDGE * xf.get_scale().y)
	if room.encloses(r):
		return at
	var by: Vector2 = xf.affine_inverse().basis_xform(_pushed(r, room).position - r.position)
	return {"x": float(at["x"]) + by.x, "y": float(at["y"]) + by.y, "tail": false}


## (BOSS INTROS, every boss's entrance) HIS LINE NEVER LEAVES THE PICTURE: where the place found for it is off the screen or on a bar (a
## tablet's screen, close in), it is pushed in, a small margin from the edge; where it would then lie on his face, or over much more of him
## than it did, it goes to his other side; and with no room there, or none anywhere by him to begin with, to a place of its own under the
## upper bar, in the middle, and stays there while it is up. A line that is whole on the screen is not touched.
var _say_moved := {}


func _say_inside(at: Dictionary) -> Dictionary:
	var C = load("res://scripts/boss_cine.gd")._on
	var bar := 0.0
	if not C._rects.is_empty() and (C._rects[0] as ColorRect).visible:
		bar = (C._rects[0] as ColorRect).size.y
	var w := PF.width(_said) + 10.0
	var xf := _to_view()
	var view := _over.get_viewport_rect()
	var edge := SLIP_EDGE * xf.get_scale().y
	var room := Rect2(view.position + Vector2(0, bar), view.size - Vector2(0, 2.0 * bar))
	# (as big as it is drawn: say_big)
	var big := say_big()
	var slip := func(x: float, y: float) -> Rect2:
		return xf * say_grown(Rect2(x - w / 2.0, y - 7.0, w, 21.0), {"x": x, "y": y, "tail": bool(at["tail"]) and x == float(at["x"])}, big)
	var how: String = str(_say_moved["how"]) if _say_moved.get("frame", -1) == _said_frame else ""
	if how == "":
		var r: Rect2 = slip.call(float(at["x"]), float(at["y"]))
		if room.encloses(r):
			return at
		how = "band"
		if not at.get("last", false):
			var head := _head() + _lift / 2.0
			var face_at: Rect2 = xf * Rect2(-14.0, -head - 8.0, 28.0, 34.0)
			var him: Rect2 = xf * Rect2((C._now_box().position - position) / 2.0, C._now_box().size / 2.0)
			var clear := func(q: Rect2) -> bool:
				return room.grow(-edge + 0.5).encloses(q) and not q.intersects(face_at) \
					and q.intersection(him).get_area() - r.intersection(him).get_area() <= 0.15 * him.get_area()
			if clear.call(_pushed(r, room.grow(-edge))):
				how = "pushed"
			elif clear.call(_pushed(slip.call(-float(at["x"]), float(at["y"])), room.grow(-edge))):
				how = "other"
		_say_moved = {"frame": _said_frame, "how": how}
	var to: Rect2
	if how == "band":
		var size: Vector2 = xf.get_scale() * Vector2(w, 21.0) * big
		to = Rect2(Vector2(view.get_center().x - size.x / 2.0, room.position.y + edge), size)
	else:
		to = _pushed(slip.call(float(at["x"]) * (-1.0 if how == "other" else 1.0), float(at["y"])), room.grow(-edge))
	var p: Vector2 = xf.affine_inverse() * to.position
	return {"x": p.x + w / 2.0, "y": p.y + 7.0, "tail": false, "put": true}


## `r` moved the least it can be to lie inside `room`.
func _pushed(r: Rect2, room: Rect2) -> Rect2:
	var p := r.position
	for ax in 2:
		p[ax] = maxf(room.position[ax], minf(p[ax], room.end[ax] - r.size[ax]))
	return Rect2(p, r.size)


## (where it stands by him, as far as there is room: `last`, there was none and it lies under his feet)
func _say_near() -> Dictionary:
	if not _say_clear or _in_opening():
		return {"x": say_off.x, "y": say_off.y - _said_lift, "tail": true}
	var w := PF.width(_said) + 10.0
	var head := _head() + _lift / 2.0
	var xf := _to_view()
	var view := _over.get_viewport_rect()
	var k := xf.get_scale().y
	var edge := SLIP_EDGE * k
	var big := say_big()
	# (the slip and all it may cover: from 7 px over its letters' top, rising 4, to 14 px under it, its tail's tip 13)
	# (BOSS INTROS: in a boss's entrance the black bars take the screen's top and foot (boss_cine.gd): his line kept clear of both)
	var bar := 0.0
	if _in_entrance():
		var C = load("res://scripts/boss_cine.gd")._on
		if not C._rects.is_empty() and (C._rects[0] as ColorRect).visible:
			bar = (C._rects[0] as ColorRect).size.y
	var over := -(head + 4.0 + 13.0)
	var fits := func(x: float, y: float) -> bool:
		var r: Rect2 = xf * say_grown(Rect2(x - w / 2.0, y - 7.0, w, 21.0), {"x": x, "y": y, "tail": y == over and x == 0.0}, big)
		return r.position.y >= view.position.y + (bar + edge if bar > 0.0 else maxf(edge, SAY_TOP_BAND)) and r.end.y <= view.end.y - edge - bar \
			and r.position.x >= view.position.x + edge and r.end.x <= view.end.x - edge
	# (BOSS INTROS: a line said in his entrance stands where it began for as long as it is up; beside his head on the side he faces
	# first, between him and the hero, then over it)
	var cine := _in_entrance()
	if cine and _say_kept.get("frame", -1) == _said_frame:
		return _say_kept["at"]
	if not cine and fits.call(0.0, over):
		return {"x": 0.0, "y": over, "tail": true}
	# (beside his head: the slip's middle at his head's top; where the screen's top or its band of writing cuts that off, as near it
	# as fits, down his side as far as the middle of him)
	var right: bool = (xf * Vector2.ZERO).x < view.get_center().x
	# (in his entrance: the side he faces, toward the hero)
	if cine and mgr != null and mgr.hero != null:
		right = (mgr.hero.position.x >= position.x)
	var side_y := -head - 4.0
	while side_y <= -head / 2.0:
		for s in ([1.0, -1.0] if right else [-1.0, 1.0]):
			var x: float = float(s) * (say_beside + w / 2.0)
			if fits.call(x, side_y):
				if cine:
					_say_kept = {"frame": _said_frame, "at": {"x": x, "y": side_y, "tail": false}}
				return {"x": x, "y": side_y, "tail": false}
		side_y += 2.0
	if cine and fits.call(0.0, over):
		_say_kept = {"frame": _said_frame, "at": {"x": 0.0, "y": over, "tail": true}}
		return _say_kept["at"]
	if cine:
		_say_kept = {"frame": _said_frame, "at": {"x": 0.0, "y": 6.0, "tail": false, "last": true}}
		return _say_kept["at"]
	return {"x": 0.0, "y": 6.0, "tail": false}


## (BOSS INTROS: his entrance has its bars on (boss_cine.gd: from his fight's beginning till its framing is gone; not while he only
## waits at his work before it))
func _in_entrance() -> bool:
	var c = load("res://scripts/boss_cine.gd")._on
	return c != null and is_instance_valid(c) and (c.m == self or c.other == self) and not c.waiting


## (his opening holds the screen: act1/unfinished_cine.gd, till its bars begin to go)
func _in_opening() -> bool:
	var c = load("res://scripts/act1/unfinished_cine.gd")._on
	return c != null and is_instance_valid(c) and not c._out


## (BOSS INTROS: ONE SIZE FOR EVERY LINE SAID IN AN ENTRANCE, boss_cine.gd LINE_BIG, whatever its camera does) How much bigger than the
## place round it his line is drawn now: 1 out of an entrance; as the framing goes out it goes back with it to the fight's own size.
func say_big() -> float:
	if not _in_entrance() or not is_inside_tree():
		return 1.0
	var C = load("res://scripts/boss_cine.gd")
	if not C.LINE_ONE_SIZE and not C._on.spec.get("line_one_size", false):
		return 1.0
	var z: float = get_viewport().get_canvas_transform().get_scale().x
	return lerpf(1.0, float(C.LINE_BIG), float(C._on._k) if C._on._out else 1.0) / maxf(0.1, z)


## A box of a line (`at`: its middle `x`, its letters' top `y`, game pixels, `tail`) as it is when the line is drawn `big` times: grown from the end
## that is nearest him, so that it stays as far from him as it was put: beside him its near edge, over him its tail, under him its top (`put`:
## its box's own corner is its place: _say_inside).
func say_grown(r: Rect2, at: Dictionary, big: float) -> Rect2:
	var from := _say_from(at)
	return Rect2(from + (r.position - from) * big, r.size * big)


func _say_from(at: Dictionary) -> Vector2:
	var x := float(at["x"])
	var y := float(at["y"])
	if at.get("put", false):
		return Vector2(x - (PF.width(_said) + 10.0) / 2.0, y - 7.0)
	if at["tail"]:
		return Vector2(x, y + 14.0)
	if absf(x) < 1.0:
		return Vector2(x, y - 3.0)
	return Vector2(x - signf(x) * (PF.width(_said) + 10.0) / 2.0, y + 4.0)


## (say_over) His line drawn by a node of its own, made once, after his picture and so over it.
func _say_over_node() -> void:
	if _say_node == null:
		_say_node = Node2D.new()
		# (BOSS INTROS: a line said in his entrance drawn over the place's scenery, its walls and its gate, and over its dark; any other
		# as before: say() sets it as each line is said)
		_say_node.z_index = 52 if _in_entrance() else 0
		_say_node.draw.connect(func() -> void:
			if _said_t <= 0.0 or dead:
				return
			# (THE CHAINED ONE PAINTED ANEW, off: out of his entrance his line is his own to draw, above his signs: _say_slip)
			if not say_over and art != null and ChainAnew.is_his(art.name):
				return
			var t := _said_secs - _said_t
			var at := _say_place()
			var big := say_big()
			var from := _say_from(at)
			_say_node.draw_set_transform(from * 2.0 * (1.0 - big), 0.0, Vector2(2, 2) * big)
			_say_slip_at(_say_node, float(at["x"]), float(at["y"]) - roundf(minf(1.0, t / 0.12) * 4.0), bool(at["tail"])))
		add_child(_say_node)
	_say_node.queue_redraw()


## His line on a dark slip over his head, a little tail pointing down at him (render/fx.ts, bossSay), in game pixels.
func _say_slip() -> void:
	var t := _said_secs - _said_t
	# (THE CHAINED ONE PAINTED ANEW, off: above the signs of his words)
	var up: float = ChainAnew.call_up(self, _said_lift) if art != null and ChainAnew.is_his(art.name) else _said_lift
	_say_slip_at(self, say_off.x, say_off.y - up - roundf(minf(1.0, t / 0.12) * 4.0))


## (the slip drawn on `c`, its middle at `x`, its letters' top at `y`, game pixels)
func _say_slip_at(c: CanvasItem, x: float, y: float, tail := true) -> void:
	var t := _said_secs - _said_t
	var a := minf(1.0, t / 0.15) if t < _said_secs - 0.4 else maxf(0.0, (_said_secs - t) / 0.4)
	var w := PF.width(_said) + 10.0
	var foot := y + 1.0 + 10.0
	var ink := Color(SAY_INK, 0.8 * a)
	c.draw_rect(Rect2(x - floorf(w / 2.0), y - 3.0, w, 14.0), ink)
	if tail:
		c.draw_rect(Rect2(x - 2, foot, 5, 1), ink)
		c.draw_rect(Rect2(x - 1, foot + 1, 3, 1), ink)
		c.draw_rect(Rect2(x, foot + 2, 1, 1), ink)
	PF.draw(c, _said, x, y, Color(SAY_GOLD, a), {"align": "center", "shadow": Color(SAY_INK, a)})


## Say a line over his head for so many seconds (game.ts bossIntro, render/fx.ts bossSay); `lift` game pixels over where he stands;
## `fallen`: said as he falls, and shown over him fallen (the Princess's whisper).
## (THE BOSSES CALL OUT THEIR BIG MOVES, game/boss_calls.ts; main.ts bossSay with his voice) A line called out: over him, and
## heard in his own voice (monsters.gd speak).
## (his line stays up while it is heard: the real voices' takes run up to 4 s)
func call_line(text: String, secs: float) -> void:
	var heard: float = mgr.speak(kind, text)
	say(text, maxf(secs, heard))


## bossCall: the line a boss calls out as he begins `move` (by its name in his rules; `basic`: it is his basic blow), if his kind has
## one and he has not called out within BOSS_CALLS.gap (his basic blow's, within BOSS_CALLS.basicGap); called out, over him and
## aloud. For the bosses whose own scripts do not keep their calls: the Warden's moves (startMove), and those of every boss of the
## act scripts that has none of its own (act1.gd start_act: the Rat King, the Physician, the Prince, the Queen, the King).
var _called_at := -1e9
var _basic_at := -1e9


func call_out(move: String, basic := false) -> void:
	if not boss:
		return
	var V: Dictionary = mgr.voices()
	var line = V["calls"].get(kind, {}).get(move)
	if line == null:
		return
	var now: float = mgr.now_()
	var T: Dictionary = V["tune"]
	if now - _called_at < float(T["gap"]) or (basic and now - _basic_at < float(T["basicGap"])):
		return
	_called_at = now
	if basic:
		_basic_at = now
	call_line(str(line), float(T["sayFor"]))


func say(text: String, secs: float, lift := SAY_LIFT, fallen := false) -> void:
	# (THE UNFINISHED'S LINE MENDED, act1/unfinished.gd UNF_INTRO_MENDS: every line of his, in his opening, the retry's short opening
	# and the fight, drawn over his figure (say_over), clear of his body and the words he carries (_say_place); off, as before)
	_say_clear = kind == "unfinished" and boss and load("res://scripts/act1/unfinished.gd").UNF_INTRO_MENDS
	# (BOSS INTROS: every line a boss says in his entrance (boss_cine.gd) stands as the Unfinished's does: over his head in his badges'
	# place, else beside his head, else under his feet (_say_place), drawn over the scenery; a line of his after it, as before)
	var in_cine := boss and kind != "unfinished" and _in_entrance()
	# (one whose rules know how high he stands says it over the runes he carries: flesh_fight_rules.gd)
	if lift == SAY_LIFT and h2 != null and h2.has_method("line_lift"):
		lift = h2.line_lift(self)
	if in_cine:
		_say_clear = true
	if _say_clear:
		say_over = true
	elif boss and kind != "unfinished":
		say_over = false
	if _say_node != null:
		_say_node.z_index = 52 if in_cine else 0
	_said_frame = Engine.get_process_frames()
	_slip_up = 0.0
	_said = text
	_said_t = secs
	_said_secs = secs
	_said_lift = Anew.said(self, lift)
	_said_fallen = fallen
	queue_redraw()


func _die() -> void:
	dead = true
	if boss or (art != null and str(art.name).begins_with("turnkey")):
		preload("res://scripts/fight_mix.gd").lift(self)
	state = "dead"
	_bar = 0.0
	# (a body is not flashed: the game draws the fallen apart from the living, and its flash runs down only while it lives; here
	# it would stay white all the while it lay)
	_flash = 0.0
	# (killed frozen, it shatters: game.ts kill; what had been done to it is over with it)
	if frozen_t > 0.0:
		_tell({"t": "shatter", "x": world.x, "y": world.y})
		mgr.sfx.play("shatter", linear_to_db(0.8))
	# (WORDMELDING: what had been done to it is cleared once the move that killed it has answered for it, below: Shatter reads its
	# frost, Rupture its poison, Powderkeg its burning, as game.ts kill does)
	_set_list("die", true)
	preload("res://scripts/boss_fallen.gd").note(self)
	mgr.perils.drop(self)
	if h2 != null and h2.has_method("died"):
		h2.died(self)
	if boss:
		Anew.fell(self)
		mgr.boss_fell = true
		mgr.boss_at = world
	# (FLOORS 6 TO 10'S WORDS, game.ts kill: what the words of the move that killed it add, the hero's; and VOLATILE, on it, it
	# goes off after a short warning, of its element and none of its words (a minion, of its leader's Volatile, at half))
	if mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.has_method("killed"):
		mgr.hero.killed(self)
		# (and his word on a big kill: game.ts quip, speech.gd)
		if mgr.main != null and mgr.main._speech != null:
			# (a boss: nothing said, nothing written over his end till it has played: boss_end.gd)
			if BossEnd.is_one(self):
				mgr.main._speech.boss_ends(self)
			else:
				mgr.main._speech.killed(self)
	# (THE WARLOCK: a cursed one dying spreads every burn on it to those near it: game.ts kill, spreadBurns)
	if curse_t > 0.0:
		mgr.spread_burns(self)
	clear_afflictions()
	var blast := word_share("volatile")
	var foe = mgr.main.get("_foe") if mgr.main != null else null
	if blast > 0.0:
		# (EVERY WORD ON A DUNGEON: Demolition's blast wider, slower and harder; Implode's: foe_words.gd blast)
		var big: Dictionary = foe.blast(self) if foe != null else {}
		var B := {"r": 1.8, "wait": 0.7, "k": 1.5} if big.is_empty() else big
		mgr.perils.warn(world.x, world.y, float(B["r"]), float(B["wait"]), (dmg_min + dmg_max) / 2.0 * float(B["k"]) * blast, null, {"el": element(), "words": [], "half": half_of()})
	if foe != null and foe.on():
		foe.death(self)
	# (THE HIGH CITY'S RUNES MELDED: any death, by whatever hand: meldshigh_rules.gd)
	if mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.last != null:
		mgr.hero.last.high.died(self)
		# (THE CLASS MELDS on it: what its death does of theirs: class_melds_rules.gd)
		if mgr.hero.get("_cw") != null:
			mgr.hero._cw.died(self)
	# (THE CITY'S WORDS, Version 23.8: one carrying Splitting splits in two at half its life, a minion, of its leader's, too)
	if word_share("splitting") > 0.0 and not split and not boss:
		_split()
	# THE LAST WORDS, on it: one carrying Reaping rises once; one carrying Plundering drops all it stole
	# (REAPING WITH A DAMAGE RUNE, on it: in place of rising once, it rises as that rune's creature against him: meldsreap_rules.gd)
	var reap_id: String = ReapRules.carried(self) if not boss and not risen else ""
	if reap_id != "" and mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.last != null:
		mgr.hero.last.reap.rise_foe(self, reap_id)
	elif word_share("reaping") > 0.0 and not risen and not boss:
		_rise_again()
	# (THE PRIZE CARRIERS: one carrying Plundering or Greed dies in a fountain of coins or gems: prize_carry.gd)
	PrizeCarry.burst(self)
	if stolen > 0 and mgr.loot != null:
		mgr.loot._gold(world, stolen)
		stolen = 0
		if mgr.hero != null and is_instance_valid(mgr.hero):
			mgr.hero.last.rec("plunder_spray")
	if mgr.loot != null:
		var drops0: int = mgr.loot._drops.size()
		mgr.loot.on_kill(self)
		# (BOSS_DEATHS: what a boss drops held back till his death has played, or laid clear of his body)
		if h2 != null and h2.has_method("leaves_behind") and h2.leaves_behind(self, drops0):
			pass
		elif h2 != null and h2.has_method("holds_loot"):
			h2.holds_loot(self, drops0)
		elif boss and BOSS_DEATHS > 0 and not kind in BOSS_DEATHS_NOT:
			# (floor 13's pair painted anew: all of it, its gold too, waits until the body has fallen: 1. `death_secs`: whose end is longer than his fall)
			mgr.loot.boss_drops(drops0, world, h2.death_secs() if h2 != null and h2.has_method("death_secs") else h2.end_secs() if h2 != null and h2.has_method("end_secs") else h2.fall_secs() if h2 != null and h2.has_method("fall_secs") else h2.dies_for() if h2 != null and h2.has_method("dies_for") else h2.death_long() if h2 != null and h2.has_method("death_long") else (art.length("die") if art != null and art.has("die") else 0.0), 1 if ((kind == "scraper" or kind == "quill") and Anew.on(kind)) or (h2 != null and h2.has_method("fall_secs")) else BOSS_DEATHS)
			# (THE CARRION QUEEN PAINTED ANEW, her switch: all of it, her gold too, waits till she is gone over the edge)
			if kind == "queen" and Anew.on(kind):
				mgr.loot.wait_all(drops0, Anew.script_of(kind).DROPS_WAIT)
		# (GREED in front of the move that killed it: its drops made with the better magic find; done. PLUNDER_PULL: its gold flying)
		mgr.loot.kill_mf = 0.0
		mgr.loot.kill_fly = false
	_death_sound()
	queue_redraw()


## Its cry as it falls (one of the rabble has none of its own: rabble.gd).
func _death_sound() -> void:
	if boss and Voices.on(self):
		# (his own voice, at the moment his end has it: boss_voices.gd)
		pass
	elif h2 != null and h2.has_method("own_end") and h2.own_end():
		# (his end has sounds of its own: act1/chief_anew_end.gd)
		pass
	elif boss and h2 != null and (h2.has_method("hurt_voice") or (kind == "cantor" and h2.has_method("own") and h2.own("end"))):
		# (a boss whose death is his fight's own sound, begun as he is killed: the Swamp Colossus's, colossus.gd died)
		pass
	elif boss and kind == "moth" and Anew.on("moth"):
		# (the Moth painted anew: her end has its own sound, moth_fight.gd _last)
		pass
	elif boss and BOSS_VOICE.has(kind):
		# (a boss who roars: his own death)
		if kind == "stag" and Stags.STAG_ANEW:
			Stags.dies(self)
		elif kind == "queen" and Anew.on(kind):
			mgr.sfx.play("cq_death", 0.0)
		else:
			mgr.sfx.play(BOSS_VOICE[kind] + "_death")
	elif h2 != null and h2.has_method("dies_aloud"):
		h2.dies_aloud(self)
	elif kind == "stoker" and mgr.sfx.new_on():
		mgr.sfx.play("stoker_death")
	elif h2 != null and h2.has_method("own_voice"):
		h2.own_voice(self, "death")
	elif VOICE.has(kind) and (champion or mgr.kept_cry(VOICE[kind] + "_death", mgr.ENEMY_KEEP["death"])):
		if art != null and art.get("who") != null:
			mgr.sfx.play("amg_chip", -8.0)
		else:
			mgr.sfx.play(CityTwo.voice(kind, VOICE[kind]) + "_death", -1.0 if champion else -4.0)
	elif VOICE.has(kind):
		# (THE FOURTEENTH BATCH: the others of a family die with the plain sound of one with no voice, ENEMY_KEEP)
		if art == null or art.get("who") == null:
			# (the giant Amalgamation's small ones only by their bones)
			mgr.sfx.play("monster_die", -3.1)
	elif boss:
		# (one whose end has been heard already does not roar once he is gone: act3/wsboss.gd anew)
		if not (h2 != null and h2.has_method("unwritten") and h2.unwritten()):
			mgr.sfx.play("boss_roar")
	else:
		mgr.sfx.play("explode" if champion else "monster_die", -3.1)


# --- its picture ---

func _set_list(list: String, again := false) -> void:
	if (_list != list or again) and art.has(list):
		_list = list
		_anim_t = 0.0


## Where it is on the screen; on raised or sunken ground and on stairs it is drawn as high as the ground is there
## (floor_map.gd lift_at).
var _relief_of = null
var _relief := false


var _ground := 0.0
var _ground_at := Vector2.INF
var _ground_of = null
var _cut_at := Vector2.INF
var _cut_mat: Material = null


## THE FALLEN THROWN, AS THE PAGES SHOW IT (hero.gd hit_monster, painted_moves.gd ON): its picture alone flies `far` tiles along `way`, `high` dots up, turns over and comes down there. Where it lies by
## the rules is where it fell.
## (somebody has just come down on its shoulders, seconds left of it: pressed down under his foot, seen only: heroes/gladiator.gd)
const TROD := 0.16
var trod := 0.0


## How far it is pressed down, 0 to about a quarter of its height.
func pressed() -> float:
	return 0.26 * trod / TROD * (0.4 if boss else 1.0)


var _flung := {}
var _flung_off := Vector2.ZERO


## (`wait`: so long he is still held as he was struck, before he goes: the Assassin's hand on his shoulder)
func flung_by(way: Vector2, far: float, high: float, wait := 0.0) -> void:
	if boss or not _flung.is_empty() or _sprite == null or mgr == null or mgr.map == null:
		return
	var k := 0.6 if elite else 1.0
	far *= k
	while far > 0.2 and not mgr.map.open_at(floori(world.x + way.x * far), floori(world.y + way.y * far)):
		far -= 0.3
	far = maxf(far, 0.0)
	var on := Iso.to_screen(way.x, way.y) * far
	_flung = {"on": on, "high": high * k, "t": -wait, "dur": 0.3 + high * 0.003, "turn": (1.0 if on.x >= 0.0 else -1.0) * minf(1.5, high * 0.03)}


func _fly_on(dt: float) -> void:
	var t: float = float(_flung["t"]) + dt
	if t - dt >= float(_flung["dur"]):
		return
	_flung["t"] = t
	if t < 0.0:
		_anim_t = 0.0
		return
	var k := clampf(t / float(_flung["dur"]), 0.0, 1.0)
	_flung_off = (_flung["on"] as Vector2) * (1.0 - (1.0 - k) * (1.0 - k)) - Vector2(0.0, float(_flung["high"]) * 4.0 * k * (1.0 - k))
	# (down: it lies where it has come down, so that who stands before it is drawn before it)
	if k >= 1.0:
		world += Iso.to_world(_flung["on"])
		_flung_off = Vector2.ZERO
	_place()
	_sprite.rotation = float(_flung["turn"]) * sin(PI * k)


## (where it was when it was last placed)
var _placed := Vector2.ZERO


func _place() -> void:
	_placed = world
	position = Iso.to_screen(world.x, world.y)
	# (the ground's lift under it asked for again only when it has moved)
	if mgr == null or mgr.map == null:
		_lift = 0.0
	elif _ground_at != world or _ground_of != mgr.map:
		_ground_at = world
		_ground_of = mgr.map
		_ground = mgr.map.lift_at(world.x, world.y)
		_lift = _ground
	else:
		_lift = _ground
	# (WHAT STANDS BEHIND RAISED GROUND, CUT OFF BY IT: render.ts hide, at its place and its ground's lift: hide_clip.gd)
	if mgr != null and mgr.map != null and _sprite != null:
		if mgr.map != _relief_of:
			_relief_of = mgr.map
			_cut_at = Vector2.INF
			_relief = HideClip.has_relief(mgr.map)
		# (nothing cut off one out of sight; and what cuts it off found again only when it has moved, or its picture's own
		# material has been changed for another: fx_words7.gd look_on)
		if _relief and (visible or boss or art.lazy) and (_cut_at != world or (_cut_mat != null and _sprite.material != _cut_mat)):
			_cut_at = world
			var cut := HideClip.blocks(mgr.map, world.x, world.y, _ground)
			HideClip.apply(_sprite, cut)
			_cut_mat = _sprite.material if not cut.is_empty() else null
	# (one with rules of its own drawn up off the floor, or let down under its edge: a vulture overhead, a crawler under the lip)
	if h2 != null and h2.has_method("lift"):
		_lift += 2.0 * h2.lift(self)
	# (thrown up by the Brawler's uppercut: render.ts, `sy -= fx.brawler.liftOf(m)`)
	_lift += 2.0 * pop
	# (one with rules of its own drawn later than its depth would have it, over the hero it has latched on to: render/act1_fx
	# leech.ts `over`, so much added to its depth; where it is on the screen is kept, only its place among what stands moves)
	if h2 != null and h2.has_method("over"):
		var later := 16.0 * float(h2.over(self))
		position.y += later
		_lift += later
	if _sprite != null:
		# (the dagger cultist's frenzy: his pictures carry him along the way they face, and the rules the way he truly faces, so
		# his picture is drawn back by what it carries him: action_f4.ts frenzyShift)
		var shift := Vector2.ZERO
		if _move >= 0 and _move < _moves.size() and (state == "windup" or state == "recover") and _moves[_move]["id"] == "frenzy" and not CultAnew.on(self):
			var c := MM.frenzy_at(MM.move_age(state, _t, _moves[_move]["windup"], _moves[_move]["recover"]))
			var ahead := MM.picture_ahead(face)
			shift = Vector2(-roundf((ahead.x - ahead.y) * 16.0 * c), -roundf((ahead.x + ahead.y) * 8.0 * c)) * 2.0
		_sprite.position = Vector2(shift.x, shift.y - _lift) + tug + _flung_off + shoved


func _show() -> void:
	# (FLOOR 9'S SIDE BOSSES: none of their pictures taken in, nor any shown, until they are fetched as their lairs are entered,
	# far beyond what he can see of them: monsters.gd FETCH_AT)
	if art.deferred and not art.fetched:
		if _sprite.texture != null:
			_sprite.texture = null
			_lit_f = {}
		return
	# (EVERY FLOOR'S OWN MONSTERS' PICTURES HELD ONLY NEAR HIM: monsters.gd NEAR_FETCH. One far off whose pictures are let go of shows
	# none, and holds none; within NEAR_SHOW, one whose pictures have not come in yet (come up beside him) waits unseen the few
	# frames till they have: taken in at once, the game would stand still that long, and its blows skip their moments)
	# (and one taken in a move at a time, the Moth, far off: none of hers drawn, so that they are let go of: monsters.gd NEAR_DROP)
	if (art.near and not art.whole()) or art.lazy:
		var far: bool = mgr.hero == null or world.distance_to(mgr.hero.world) > NEAR_SHOW
		if not far:
			art.fetch()
		if far or (art.near and not art.whole()):
			if _sprite.texture != null:
				_sprite.texture = null
				_lit_f = {}
				_lights.queue_redraw()
			return
	# (out of his sight it is not drawn: its picture is put right as it comes into it, _notification. A boss's always, for his
	# entrance's sake, and one whose pictures are taken in as they are asked for)
	if not visible and not boss and not art.lazy:
		_show_due = true
		return
	_show_due = false
	# (THE WARDEN DRAWN ANEW: the scratch his maul leaves as he drags it: act1/warden2.gd)
	if art.name == _Warden2F.DRAWN:
		_Warden2F.drag(self)
		_Warden2F.tidy(self)
	var list := _list
	# (FROZEN, it is its first standing picture, held: render.ts `m.frozenT > 0`; a Boneward whose spear is gone, its bare one)
	var held := frozen_t > 0.0 and not dead
	if held:
		list = "standBare" if bare and art.has("standBare") else "idle"
	var n := art.count(0, list)
	if n == 0:
		return
	var i := int(_anim_t * art.fps(list))
	# (standing, walking and running go round; a blow, a fall, a call play once and hold their last frame)
	i = i % n if list in ["idle", "walk", "charge", "standBare", "walkBare"] or (list == loop_list and loop_list != "") else mini(i, n - 1)
	if held:
		i = 0
	# (one with rules of its own may be shown otherwise: a rubbling still a pile, a crawler under the lip, a vulture frozen aloft)
	var own: Dictionary = h2.shown(self) if h2 != null and h2.has_method("shown") else ({} if dead2.is_empty() else Dead2.shown(self))
	# (THE WARDEN DRAWN ANEW: hurt and staggered, his standing changed for them: act1/warden2.gd)
	if art.name == _Warden2F.DRAWN:
		own = _Warden2F.shown(self)
	if not city.is_empty():
		own = CitySmall.shown(self, own)
	if not palace.is_empty():
		own = PalaceSmall.shown(self, own)
	if not two.is_empty():
		own = CityTwo.shown(self, own)
	if not trolls.is_empty():
		own = SmallTrolls.shown(self, own)
	if not guards.is_empty():
		own = PalaceGuards.shown(self, own)
	if not dance.is_empty():
		own = DancersAnew.shown(self, own)
	if SmallAnew.MOUNTAIN_SMALL_ANEW:
		own = SmallAnew.shown(self, own)
	if MountainTwo.MOUNTAIN_TWO_ANEW:
		own = MountainTwo.shown(self, own)
	_sprite.visible = not own.has("hide")
	if own.has("list") and art.has(own["list"]):
		list = own["list"]
		i = clampi(int(own["i"]), 0, art.count(0, list) - 1)
	# (one painted truly from all eight sides, never mirrored: the endless boss; the Troll Chieftain redrawn, act1/warchief.gd)
	# (THE CULT ANEW, behind cult_anew.gd CULT_ANEW: another picture of the same moment, the old figure's never asked for)
	var anew: bool = CultAnew.CULT_ANEW and CultAnew.on(self)
	if dead and art.name in [FleshAnew.DRAWN, FleshFight.DRAWN, FleshFight.OneArm.DRAWN]:
		FleshAnew.fallen(self, _dead_for)
	var f: Dictionary = CultAnew.frame_of(self, "idle" if held else _list) if anew else art.frame(face.x, face.y, list, i, kind == "wsboss" or ((kind == "warchief" or kind == "foreman" or kind == "unfinished" or kind == "warden") and art.sides == 8) or (art.sides == 8 and (art.name in CELL_ROW_FIGURES or art.name in CLIMBER_FIGURES)))
	if anew and f.is_empty():
		if _sprite.texture != null:
			_sprite.texture = null
			_lit_f = {}
			_lights.queue_redraw()
		return
	var had: bool = not (_lit_f.get("lights", []) as Array).is_empty()
	_lit_f = f
	if had or not (f.get("lights", []) as Array).is_empty():
		_lights.queue_redraw()
	if kind == "chained":
		ChainAnew.dress(_sprite, art)
	if kind == "fleshmancer" or FleshAnew.anew(art):
		FleshAnew.dress(_sprite, art, _list)
	if kind == "unfinished" and art.name == "unfinished_fight":
		h2.dress(self, _sprite)
	if kind == "headsman":
		if art.name == "headsman_fight":
			h2.dress(self, _sprite)
		else:
			HeadsmanAnew.dress(_sprite, art)
	Ink.wear(_sprite, f["tex"])
	_sprite.offset = f["offset"]
	if FleshAnew.anew(art):
		FleshAnew.part(self, mgr.hero if mgr != null else null)
	if art.name == WardenAnew.DRAWN:
		WardenAnew.dress(self)
	if dead and kind == "fleshmancer":
		_sprite.offset.y -= FleshAnew.still_up(self, _dead_for)
	_sprite.flip_h = f["flip"]
	# (one of the six, act3/prince_fight.gd: drawn as he is)
	if has_meta("prince_double"):
		Anew.script_of("prince").Fight.dress(self, _sprite)
	if Anew.ROWS.has(kind):
		Anew.shows(self, list, i)
		# (his own look-up taken off as he shows another figure: that one's)
		Ink.dress(_sprite, _sprite.texture)
	_sprite.scale = Vector2.ONE * float(f["scale"]) * look
	if trod > 0.0:
		_sprite.scale *= Vector2(1.0 + 0.5 * pressed(), 1.0 - pressed())
	# (a body as big as the Moth's flashes fainter: render.ts, its kind's own Act1Fx.flash)
	var fk: float = h2.flash_k(self) if h2 != null and h2.has_method("flash_k") else 1.0
	var sided: bool = mgr != null and mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.fx != null and mgr.hero.fx.Kit.ON
	_sprite.self_modulate = Color.WHITE.lerp(Color(2.4, 2.4, 2.4), fk) if _flash > 0.0 and not sided else Color.WHITE
	if _flash > 0.0 and not sided and has_meta("two") and art.has_meta("two"):
		MountainTwo.struck(self)
	_sprite.region_enabled = false
	if sided:
		StruckSide.show(self, _sprite, mgr.hero.world)
	# (FLOOR 2'S WALL CLIMBER coming up the outside of the castle's wall: what of it is still below the wall's top edge not drawn, its
	# lights with it; `cut`, how far down from where it stands that edge is on the screen: climber.gd shown)
	if own.has("cut"):
		var top_local: float = _sprite.position.y + _sprite.offset.y * _sprite.scale.y
		var whole: Vector2 = f["tex"].region.size
		var high := clampf((float(own["cut"]) - top_local) / _sprite.scale.y, 0.0, whole.y)
		if high < 1.0:
			_sprite.visible = false
		elif high < whole.y:
			_sprite.region_enabled = true
			_sprite.region_rect = Rect2(0, 0, whole.x, floorf(high))
		var kept: Array = []
		for l in f.get("lights", []):
			if _sprite.visible and _sprite.position.y + float(l["dy"]) * 2.0 * look < float(own["cut"]):
				kept.append(l)
		_lit_f = f.duplicate()
		_lit_f["lights"] = kept
		_lights.queue_redraw()
	# (ARRIVALS, render/arrivals.ts risingSprite: coming up out of its rift, what is still below the floor not drawn, dark as it comes,
	# lit as it steps out: its picture's top `above` rows, let down by what is still under the floor)
	if not _arrive.is_empty() and state == "rise":
		var up := risen_by()
		var size: Vector2 = f["tex"].region.size
		var ay: float = -float(f["offset"].y)
		var above := roundf(ay * up)
		if above <= 0.0:
			_sprite.visible = false
			return
		_sprite.region_enabled = true
		_sprite.region_rect = Rect2(0, 0, size.x, minf(size.y, above))
		_sprite.offset = Vector2(f["offset"].x, -above)
		_sprite.self_modulate = Color.WHITE.lerp(Color("#160a1c"), 0.85 * (1.0 - up))
		_sprite.self_modulate.a = minf(1.0, 0.35 + up)
		# (THE RIFT, rift_play.gd: one climbing in over its stones is lit as it is, and cut off by them alone)
		if has_meta("climbs"):
			_sprite.self_modulate = Color.WHITE
	# (THE LAST WORDS' LOOKS, render/words7.ts lookW7: its own picture changed by a word: tinted, held, cut in two)
	if mgr.fx != null and mgr.fx.get("w7") != null:
		mgr.fx.w7.look_on(self, _sprite)


## WHAT ITS PICTURE GIVES OFF (render.ts monsterLit; engine/px.ts drawLights): eyes in the dark, a cultist's fire, the Warden's maul
## going hot, the Stoker's furnace: each light of its frame (the bake's `lights`) laid on, ADDED, over the place's dark, a soft pool
## its reach across in its colour and strength. Not while it is frozen (ice gives off no light), nor dead, nor unseen.
func _draw_lights() -> void:
	# (the Crier, his trumpet bent right round: his silence stands on himself, and nothing glows in it)
	if h2 != null and h2.has_method("unlit") and h2.unlit():
		return
	var ls: Array = _lit_f.get("lights", [])
	var last := _last_light()
	if ls.is_empty() or last <= 0.0 or frozen_t > 0.0 or not _sprite.visible or not _arrive.is_empty() and state == "rise":
		return
	var k: float = 2.0 * look
	for l in ls:
		var r: float = float(l["r"]) * k
		var at: Vector2 = _sprite.position + Vector2(float(l["dx"]), float(l["dy"])) * k
		_lights.draw_texture_rect(Glow.tex(), Rect2(at.x - r, at.y - r, r * 2.0, r * 2.0), false, Glow.tint(l) if last >= 1.0 else Glow.tint(l) * Color(1, 1, 1, last))


## How much of its light it still gives: all while it lives, none once dead; the Warden drawn anew falls in his own (his death is his great
## key's and his armour's, and would be played in the dark: act1/warden2.gd), and it goes out over the body, LAST_LIT to LAST_OUT s on.
const LAST_LIT := 3.0
const LAST_OUT := 5.0


func _last_light() -> float:
	if not dead:
		return 1.0
	return clampf((LAST_OUT - _dead_for) / (LAST_OUT - LAST_LIT), 0.0, 1.0) if art.name == _Warden2F.DRAWN else 0.0


## What of it lights the floor round it (render.ts light, MONSTER_LIGHT_MIN): a light of its picture 7 or more across cuts a pool in
## the dark, 2.6 times its reach, a little stronger, a little below it: the floor round a cultist's flame, the Warden's maul.
func cut_lights(dark) -> void:
	# (BOSS INTROS, boss_cine.gd: his light for his entrance)
	if cine != null and is_instance_valid(cine):
		cine.cut(self, dark)
	var ls: Array = _lit_f.get("lights", [])
	var last := _last_light()
	if ls.is_empty() or dark == null or last <= 0.0 or frozen_t > 0.0 or not visible or not _sprite.visible:
		return
	var at: Vector2 = (position + _sprite.position) / 2.0
	for l in ls:
		if float(l["r"]) >= 7.0:
			dark.spot(at + Vector2(float(l["dx"]), float(l["dy"]) * 1.0 + 6.0 / look) * look, float(l["r"]) * 2.6 * look, float(l.get("a", 0.5)) * 1.1 * last)


## (whether its last drawing put a boss's bar over him: what is on the screen until he is drawn again; step, check_dead_bars.gd)
var _bar_drawn := false


## Its life over its head for a while after it is struck (game.ts barT).
func _draw() -> void:
	# (say_over: its node drawn again each time he is, so that his line goes when it is over)
	if _say_node != null:
		_say_node.queue_redraw()
	_drew = _said_t > 0.0 or _not_yet > 0.0
	var top := _sprite.offset.y * _sprite.scale.y - 10.0 - _lift
	if (_said_t > 0.0 or _not_yet > 0.0) and (not dead or _said_fallen):
		# (in the game's letters, in game pixels: render/fx.ts)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		# (one of two met together: its line is drawn over all, kept on the screen: key_gate.gd _Lines, slip_box)
		if _said_t > 0.0 and pair == null:
			# (THE UNFINISHED'S OPENING MENDED, act1/unfinished.gd UNF_INTRO_MENDS: his line drawn over his own figure, by a node of its
			# own after his picture: _say_over_draw)
			if say_over:
				_say_over_node()
			else:
				_say_slip()
		if _not_yet > 0.0:
			var rise := roundf((0.9 - _not_yet) * 12.0)
			PF.draw(self, "Not yet", 0, top / 2.0 - 4 - rise, Color(SAY_GOLD, clampf(_not_yet / 0.3, 0.0, 1.0)), {"align": "center", "shadow": Color(SAY_INK, clampf(_not_yet / 0.3, 0.0, 1.0))})
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	# (a boss's life over him for a while after he is struck; any other's is drawn over the dark as the game draws it: _Over)
	_bar_drawn = false
	if _bar <= 0.0 or dead or not boss or RED_BARS or has_meta("no_bar") or preload("res://scripts/bare_film.gd").ON:
		return
	var w := 80.0
	draw_rect(Rect2(-w / 2 - 1, top - 1, w + 2, 6), Color(0.04, 0.04, 0.1, 0.85))
	draw_rect(Rect2(-w / 2, top, w * clampf(life / max_life, 0.0, 1.0), 4), Color(0.86, 0.18, 0.28))
	_bar_drawn = true


# --- over its head (render.ts drawBars) ---

## (art/palette.ts: P.ink, P.bl1, P.bl4, P.fr4; RARITY_COLOR's blue and yellow, a blue pack's name and a yellow pack's leader's)
const INK := Color("#120d18")
const BL1 := Color("#3a0a12")
const BL4 := Color("#e03c44")
const FR4 := Color("#ff8a2a")
const BLUE_NAME := Color("#6f8cff")
const YELLOW_NAME := Color("#ffe070")
## (the game's looks: art/bestiary.ts FIGURE_SIZE, art/icons.ts WORD_COLOR: fx_looks.gd)
const Looks := preload("res://scripts/fx_looks.gd")
## (THE CITY'S SMALL ONES ANEW, behind their switch, off: city_small.gd; what one of them keeps of its own; {} for every other)
const CitySmall := preload("res://scripts/city_small.gd")
var city := {}
## (THE PALACE'S, the same way: palace_small.gd)
const PalaceSmall := preload("res://scripts/palace_small.gd")
var palace := {}
## (THE CITY'S SECOND HALF, the same way: city_two.gd)
const CityTwo := preload("res://scripts/city_two.gd")
var two := {}
## (THE TROLLS AND THE CULT'S TWO, the same way: small_trolls.gd)
const SmallTrolls := preload("res://scripts/small_trolls.gd")
var trolls := {}
## (THE PALACE'S SOLDIERS: palace_guards.gd)
const PalaceGuards := preload("res://scripts/palace_guards.gd")
var guards := {}
## (THE DANCERS AND THE SHADES, the same way: dancers_anew.gd)
const DancersAnew := preload("res://scripts/dancers_anew.gd")
var dance := {}
## (THE MOUNTAIN'S: act1/small_anew.gd)
const SmallAnew := preload("res://scripts/act1/small_anew.gd")
## (THE MOUNTAIN'S SECOND HALF: act1/mountain_two.gd)
const MountainTwo := preload("res://scripts/act1/mountain_two.gd")
const BarsByFigure := preload("res://scripts/bars_by_figure.gd")
const BossFear := preload("res://scripts/boss_fear.gd")
var _over: _Over
## (THE PRISON'S DEAD ANEW, behind its switch, off: act1/dead2.gd; what one of them keeps of its own; {} for every other)
const Dead2 := preload("res://scripts/act1/dead2.gd")
var dead2 := {}


## How far up its head is from the floor point under it, game pixels (FIGURE_SIZE[figureOf(m)].top).
func _head() -> float:
	# (one whose height is his own from moment to moment: the giant Rat King)
	if h2 != null and h2.has_method("head_now"):
		var now: float = h2.head_now()
		if now >= 0.0:
			return now
	Looks.ready_up()
	# (the Drowned Eye painted again: act1/eye_anew.gd)
	if kind == "eye" and boss and EyeAnew.EYE_ANEW and h2 != null and h2.a1.get("fight") != null:
		return EyeAnew.head(h2.a1["fight"])
	if Anew.ROWS.has(kind):
		var his := Anew.top(self)
		if his >= 0.0:
			return his
	# (THE BARS BY THE FIGURE, behind its switch, off: a redrawn figure's own top: bars_by_figure.gd)
	# (THE RIFT's figures: as high as the picture it is in, rift_play.gd)
	if has_meta("ink_top"):
		return float(get_meta("ink_top"))
	# (THE CHAINED ONE PAINTED ANEW, off: over his cage, bowed or upright)
	if art != null and ChainAnew.is_his(art.name):
		return ChainAnew.top(art.name, _sprite)
	# (THE FLESHMANCER PAINTED ANEW, off: over the skull on his staff)
	if FleshAnew.anew(art):
		return FleshAnew.top(_sprite)
	if not trolls.is_empty():
		return SmallTrolls.TOPS[str(trolls["key"]).trim_prefix("troll_")]
	if MountainTwo.MOUNTAIN_TWO_ANEW and has_meta("two"):
		return MountainTwo.TOPS[get_meta("two")["who"]]
	var own: float = h2.top(self) if h2 != null and h2.has_method("top") else (BarsByFigure.top_of(art.name) if art != null else -1.0)
	if own >= 0.0:
		return own
	var size = Looks.FIGURE_SIZE.get(art.name if art != null else kind, Looks.FIGURE_SIZE.get(kind))
	return float(size["top"]) if size != null else 30.0


## (THE ALTAR'S WORDS IN ITS MONSTERS' NAMES, act1/holds.gd ALTAR_NAMES: one of a stronghold's waves, the first word burned at its door
## that names it, whose colour its name is drawn in; "" for every other monster, and for all with the switch off)
var altar_word := ""


## Whether its name is drawn over it as one of a stronghold's waves is (holds.gd ALTAR_NAMES): over it always, small, in its first
## burned word's colour; its bar only as a plain monster's (after a blow). One of a blue pack, or an elite, is drawn as ever (named():
## a blue pack's name once, over the one of it that speaks), its name with the words in it.
func altar_named() -> bool:
	return altar_word != "" and not named() and not boss


## THEIR NAMES KEPT APART: a whole wave about him, names overlapping would run into one another; so each frame the names of a wave
## (its elites' and blue packs' too) are set out from the one nearest the eye (the lowest on the screen) up, each lifted (game pixels)
## until it is clear of those set already and of any other monster's name, a game pixel between. `_alift` how far this one's name is lifted.
var _alift := 0.0
static var _al_frame := -1


## Its name's box (a wave's, holds.gd ALTAR_NAMES), the screen's pixels, `lift` game pixels over its place.
func _altar_box(lift: float) -> Rect2:
	var y := roundf(-_head() - 5.0 - _lift / 2.0) - (8.0 if bar_up() or named() else 4.0)
	var w := PF.width(title, "small")
	return _to_view() * Rect2(roundf(-w / 2.0), y - lift, w + 1.0, 6.0)


func _altar_layout() -> void:
	var f := Engine.get_process_frames()
	if _al_frame == f:
		return
	_al_frame = f
	var placed: Array = []
	var movers: Array = []
	for o in mgr.list:
		if not is_instance_valid(o) or o.dead or not o._shows_over():
			continue
		if o.altar_word != "" and o.name_shown():
			movers.append(o)
		elif o.name_shown():
			placed.append(o.name_view_box())
	movers.sort_custom(func(a, b): return a._to_view().origin.y > b._to_view().origin.y)
	for o in movers:
		var k: float = o._to_view().get_scale().y
		var lift := 0.0
		var box: Rect2 = o._altar_box(0.0)
		var clear := false
		while not clear and lift < 60.0:
			clear = true
			for b in placed:
				if box.grow(k * 0.5).intersects(b.grow(k * 0.5)):
					clear = false
					# (by one at the least: two that touch to the hair are, by rounding, one apart, and it was lifted by nothing for ever: the game stood still)
					lift += maxf(1.0, ceilf((box.end.y - b.position.y) / k) + 1.0)
					box = o._altar_box(lift)
					break
		o._alift = lift
		placed.append(box)


## Drawn as an elite is, its name over it and its bar always (render.ts named): an elite (a yellow pack's leader is one), and
## every one of a blue pack.
func named() -> bool:
	return elite or rarity == "blue"


## Whether its life is over its head now.
func bar_up() -> bool:
	if not RED_BARS:
		return _bar > 0.0 or named()
	return not boss and not dead and life > 0.0 and life < max_life - 0.01 and not (h2 != null and h2.has_method("no_bar") and h2.no_bar())


func bar_wide() -> float:
	if not RED_BARS:
		return 34.0 if champion else (24.0 if named() else 16.0)
	return BAR_WIDE[2] if champion or str(def.get("size", "")) in ["large", "huge"] else (BAR_WIDE[1] if named() else BAR_WIDE[0])


## Whether anything is over its head now: its bar, its name, the rune of what it carries.
func _shows_over() -> bool:
	# (nothing of one hidden, as an inkling going about as a pool of ink is, not its bar nor its name: render.ts `hidden`)
	if dead or not seen or not _sprite.visible or boss and carries.is_empty() or state == "rise":
		return false
	return bar_up() or named() or altar_named() or ((elite or boss) and not carries.is_empty()) or _crest()


## THE CRESTS THAT READ (the places helper's find, floors 17 to 19, 14 Dec 2026): every one of a touched pack wore its royal's
## crest over its head, a pack of them a wall of forty-odd over the monsters and the hero, and a blue pack's names under them where
## they cannot be read. 1: the crest whole over the CREST_NEAR nearest him and the one his aim is locked on, a small one over the
## rest; 2 (our pick, and his): one crest a pack, over the one of it nearest him; 3: each one's crest small at its feet. In 1 and 2
## a name is never under a crest: the crest stands over the name. ON AT 2, his pick (pop-up, 14 Dec 2026): “2: one icon a pack
## (Recommended)”. --crestfew=0 is today's way, for a run.
static var CREST_FEW := 2
const CREST_NEAR := 3
## (CREST_FEW: whether its crest is drawn whole now, set each frame by monsters.gd crests)
var crest_full := true


## (THE ROYAL CARDS: one a royal touched wears that royal's crest over its head, on the High City's floors: render.ts)
func _crest() -> bool:
	return royal != "" and mgr.loot != null and mgr.loot.royal_floor() and mgr.loot.pics.has("crest:" + royal)


## What is over its head, in game pixels from the floor point under it (render.ts drawBars):
##   (LITTLE RED BARS, RED_BARS above, on: the bar over whoever is hurt, red, 16, 20 or 24 wide; what follows of it is as it was before)
##   ITS BAR, for any but a boss (his is the screen's): while it shows its life after a blow (BAR_FOR), and always for one
##     drawn as an elite is; 34 wide for a guardian, 24 for one named, 16 for any other, five over its head; red on dark,
##     orange for one named. One of a blue pack that is whole and has not been struck shows none (ART_TWEAKS.bars), its name only.
##   ITS NAME, for one named: over its bar, in the small letters, a blue pack's blue (once, over the first of it in sight:
##     monsters.gd speaks), a yellow pack's leader's yellow, else its first word's colour (nameColor).
##   THE RUNE OF THE WORD IT CARRIES, over an elite's or a boss's head: each word's stone on a dark square, a line of its
##     colour under it, bobbing; what you see is what its death will leave on the floor.
func _draw_over(c: CanvasItem) -> void:
	# (a film with nothing on the glass keeps the little red bars, and them alone: bare_film.gd)
	var bare_of: bool = preload("res://scripts/bare_film.gd").ON
	if not _shows_over() or bare_of and not (RED_BARS and bar_up()):
		return
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var lift := _lift / 2.0
	var y := roundf(-_head() - 5.0 - lift)
	if not boss and (bar_up() or named()):
		var w := bar_wide()
		var quiet := not bar_up() if RED_BARS else named() and not elite and life >= max_life and _bar <= 0.0
		if not quiet:
			c.draw_rect(Rect2(-w / 2.0 - 1.0, y - 1.0, w + 2.0, 4.0), INK)
			c.draw_rect(Rect2(-w / 2.0, y, w, 2.0), BL1)
			c.draw_rect(Rect2(-w / 2.0, y, maxf(0.0, roundf(w * life / max_life)), 2.0), FR4 if named() and not RED_BARS else BL4)
		if bare_of:
			c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			return
		if named() and (rarity != "blue" or mgr.speaks.get(pack_id) == self) and _writes():
			var hue := FR4
			if rarity == "blue":
				hue = BLUE_NAME
			elif rarity == "leader":
				hue = YELLOW_NAME
			elif not words.is_empty():
				hue = Looks.WORD.get(str(words[0]), FR4)
			# (THE PRIZE CARRIERS: its name in the prize's colour)
			if PrizeCarry.ON and PrizeCarry.prize_of(self) != "":
				hue = PrizeCarry.color_of(self)
			# (one of a stronghold's waves, its name set apart from the rest of the wave's: _altar_layout)
			if altar_word != "":
				_altar_layout()
			PF.draw(c, title, 0.0, y - 8.0 - name_lift() - (_alift if altar_word != "" else 0.0) - _room_lift(), hue, {"align": "center", "font": "small", "shadow": INK})
	# (THE ALTAR'S WORDS IN ITS MONSTERS' NAMES: one of a stronghold's waves, its name over it, in its first burned word's colour)
	if altar_named() and _writes():
		_altar_layout()
		PF.draw(c, title, 0.0, y - (8.0 if bar_up() else 4.0) - _alift, Looks.WORD.get(altar_word, FR4), {"align": "center", "font": "small", "shadow": INK})
	# (THE CHAINED FOE MADE PLAIN: while his chains hold, a slip over all the rest, how he is freed (his pick of the words, 29 Nov 2026:
	# “TAP TO FREE”; on keys or a pad, E or B): chained_rare.gd)
	if chained == 1 and ChainedRare.signs():
		var label := "TAP TO FREE" if mgr.main != null and mgr.main._touch != null and mgr.main._touch.on else ("B TO FREE" if mgr.main != null and mgr.main.pad_live else "E TO FREE")
		var lw := PF.width(label, "small")
		var ly := roundf(-_head() - 15.0 - lift) - 13.0 - 11.0 if not carries.is_empty() else y - 19.0
		c.draw_rect(Rect2(-floorf(lw / 2.0) - 3.0, ly - 2.0, lw + 6.0, 9.0), INK)
		c.draw_rect(Rect2(-floorf(lw / 2.0) - 3.0, ly + 7.0, lw + 6.0, 1.0), CHAIN_EDGE)
		PF.draw(c, label, 0.0, ly, CHAIN_TEXT, {"align": "center", "font": "small"})
	if (elite or boss) and not carries.is_empty() and mgr.loot != null and mgr.loot.sheet != null and not _badges_hidden():
		var top := roundf(-_head() - (6.0 if boss else 15.0) - lift) - _room_lift()
		var bob := roundf(sin(Time.get_ticks_msec() / 1000.0 * 3.0 + id) * 1.5)
		# (only the words that have their rune stones here, which are all that its death leaves here (loot.gd _word): a word of the
		# floors past the fifth has none yet, and was drawn as an empty dark square, two of them a dark bar over the Carrion Queen)
		var shown: Array = carries.filter(func(w): return mgr.loot.pics.has("word:" + str(w)))
		var n := shown.size()
		var by := 0.0
		if FleshAnew.anew(art):
			var to := FleshAnew.aside(self, top, n * 14.0)
			by = roundf(to.x)
			top = roundf(to.y)
		for i in n:
			var w: String = shown[i]
			var x := -floorf((n * 14.0 - 2.0) / 2.0) + i * 14.0 + by
			var iy := top - 13.0 + bob
			c.draw_rect(Rect2(x - 1.0, iy - 1.0, 14.0, 14.0), INK)
			c.draw_rect(Rect2(x - 1.0, iy + 13.0, 14.0, 1.0), Looks.WORD.get(w, FR4))
			var pic: Dictionary = mgr.loot.pics.get("word:" + w, {})
			if not pic.is_empty():
				c.draw_texture_rect_region(mgr.loot.sheet, Rect2(x, iy, 12.0, 12.0), pic["rect"])
	# (THE HIGH CITY, THE ROYAL CARDS: the crest of the royal that touched it over its head, above the word it carries, a slow bob of
	# one pixel: render.ts, render/royal_cards.ts drawRoyalCrest)
	if _crest() and CREST_FEW == 0:
		var words: bool = (elite or boss) and not carries.is_empty()
		var top := roundf(-_head() - lift) - ((6.0 if boss else 15.0) + 16.0 if words else 5.0) - _room_lift()
		var bob := roundf(sin(Time.get_ticks_msec() / 1000.0 * 2.4 + id * 1.7))
		var cp: Dictionary = mgr.loot.pics["crest:" + royal]
		# (its picture in our pixels, two to a game pixel; its anchor its foot)
		var a: Vector2 = cp["anchor"] / 2.0
		c.draw_texture_rect_region(mgr.loot.sheet, Rect2(roundf(-a.x), roundf(top - a.y + bob), cp["rect"].size.x / 2.0, cp["rect"].size.y / 2.0), cp["rect"])
	elif _crest():
		_draw_crest(c, lift, y)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## (CREST_FEW 1 to 3) Its crest as the switch has it: whole, small, at its feet, or none; never over its name.
func _draw_crest(c: CanvasItem, lift: float, y: float) -> void:
	var cp: Dictionary = mgr.loot.pics["crest:" + royal]
	var a: Vector2 = cp["anchor"] / 2.0
	var size: Vector2 = cp["rect"].size / 2.0
	var bob := roundf(sin(Time.get_ticks_msec() / 1000.0 * 2.4 + id * 1.7))
	if CREST_FEW == 3:
		# (at its feet, a third of its size, on the floor before it)
		var k := 0.4
		c.draw_texture_rect_region(mgr.loot.sheet, Rect2(roundf(-a.x * k), roundf(2.0 - a.y * k), size.x * k, size.y * k), cp["rect"])
		return
	if not crest_full and CREST_FEW == 2:
		return
	var words: bool = (elite or boss) and not carries.is_empty()
	var top := roundf(-_head() - lift) - ((6.0 if boss else 15.0) + 16.0 if words else 5.0) - _room_lift()
	# (over its name and its bar, not on them)
	if named() and (rarity != "blue" or mgr.speaks.get(pack_id) == self):
		top = minf(top, y - 8.0 - name_lift() - _room_lift() - 2.0)
	elif not boss and (bar_up() or named()):
		top = minf(top, y - 3.0)
	var k := 1.0 if crest_full else 0.4
	c.draw_texture_rect_region(mgr.loot.sheet, Rect2(roundf(-a.x * k), roundf(top - a.y * k + (bob if crest_full else 0.0)), size.x * k, size.y * k), cp["rect"])


## What is over its head, drawn over the dark (the game draws its bars, names and runes after its lighting: render.ts), and
## drawn again each frame while there is something to show, and while anything of it is still on the screen.
## NO BAR OVER THE DEAD (his words, 7 Dec 2026: “Some health bars are persisting after the enemy is dead”): what it last drew is
## what is on the screen, and it is drawn again until that is nothing. It was drawn again only while it had something to show by its
## own last look, or had at that look just stopped having it; but Godot draws it again of itself when it comes back into sight
## (sight.gd sets it visible after its look of the frame), so one that came into sight and was struck down in the next frame, by a
## blow landed before its look (the hero's node goes before the monsters'), was drawn with its bar or its name and then never
## again: the bar, or a blue pack's name, stayed over its body the 30 s it lay (check_dead_bars.gd, --only=deadbars).
class _Over extends Node2D:
	var m
	## (whether its last drawing put anything over its head: what is on the screen until it is drawn again; the checks read it too,
	## check_dead_bars.gd)
	var drawn := false

	func _ready() -> void:
		z_index = 60

	func _process(_dt: float) -> void:
		var now: bool = m._shows_over()
		if now or drawn:
			queue_redraw()
			# (hidden, it is wiped and not drawn: nothing of it is left to clear)
			if not now and not is_visible_in_tree():
				drawn = false

	func _draw() -> void:
		drawn = m._shows_over()
		m._draw_over(self)


# --- FLOOR 5'S TWO KEYBEARERS AT THE TEMPLE DOOR: two met together (key_gate.gd sets `pair`) ---

## (key_gate.gd: the other of the two met together before the temple door; null for every other monster, whose name and line are
## drawn as ever) Two named side by side are drawn apart (nothing else in the game is):
##   THEIR NAMES: while the two would overlap, the name of the one nearer the eye (the lower on the screen) is lifted over the
##     other's, a game pixel clear (name_lift); its bar stays at its head.
##   THEIR LINES: drawn by key_gate.gd (_Lines) over the dark and over all that stands in front of them (no pillar over one),
##     as their names are; kept on the screen, as a wide floating line is (fx.gd _paint_text), and shown though the one who says
##     it stands past his sight (the Flame, 12 tiles off as the Knife is met at 9, is not drawn: sight.gd RADIUS 11), so that it
##     is read where he is; and, both up and meeting, the later said set over the earlier (at the screen's top, under it), and
##     kept there while it is up.
var pair = null
## A KEYBEARER'S NAME CLEAR OF THE OTHER'S LINE (the launch audit, 20 Dec 2026: on a floor 5 whose temple door faces north the two
## stand one above the other on the screen, and the higher one's name lay over the lower one's line, "The door stays shut."):
## with the switch on, a name that would lie over its pair's line is lifted on over it (name_lift), a game pixel clear, while the
## line is up; the line stays over its speaker, the name over its owner, nothing lifted off the screen's top. BEHIND ITS SWITCH, OFF
## till his yes to its picture (`--keynameclear=1` for a run; main.gd; docs/audit/2026-12-20/key-name/before_after.png).
static var KEY_NAME_CLEAR := false
## (the frame its line was said; how far its line has been set up over the other's, game pixels, while it is up)
var _said_frame := 0
var _slip_up := 0.0
## (how near the screen's edges a line comes, game pixels)
const SLIP_EDGE := 6.0


## Game pixels from the floor point under it to the screen's own pixels.
func _to_view() -> Transform2D:
	return _over.get_global_transform_with_canvas() * Transform2D(0.0, Vector2(2, 2), 0.0, Vector2.ZERO)


## Whether its name is drawn over it now (_draw_over); over a crowd only a few are (crowd_words.gd).
func name_shown() -> bool:
	return has_name() and (not CrowdWords.on() or CrowdWords.shows(self))


## (over a crowd: whether its name, lifted clear of the others, is written: not under what stands on the glass)
func _writes() -> bool:
	return not CrowdWords.on() or (CrowdWords.shows(self) and not CrowdWords.hidden(self, name_view_box()))


## Whether it has a name to be shown.
func has_name() -> bool:
	# (THE DEMON: over a crowd round him only elites' and bosses' names: heroes/demon.gd names_down)
	if not elite and not boss and mgr != null and mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.cls == "demon" and mgr.hero.kit != null \
			and mgr.hero.kit.names_down():
		return false
	return _shows_over() and not boss and (named() and (rarity != "blue" or mgr.speaks.get(pack_id) == self) or altar_named())


## Its name's box (the letters and their shadow), game pixels from the floor point under it, `lift` higher than its place.
func _name_box(lift: float) -> Rect2:
	var y := roundf(-_head() - 5.0 - _lift / 2.0)
	var w := PF.width(title, "small")
	return Rect2(roundf(-w / 2.0), y - 8.0 - lift, w + 1.0, 6.0)


## How far its name is lifted over its place, game pixels: the nearer of two met together, while the two names would overlap; and,
## KEY_NAME_CLEAR on, either, while its name would lie over its pair's line.
func name_lift() -> float:
	var lift := _names_lift()
	if not KEY_NAME_CLEAR or pair == null or not is_instance_valid(pair) or not name_shown() or not pair.says_over():
		return lift
	var me := _to_view()
	var k := me.get_scale().y
	var line: Rect2 = pair.slip_box()
	var a: Rect2 = me * _name_box(lift)
	if not a.intersects(line):
		return lift
	var up := lift + ceilf((a.end.y - line.position.y) / k) + 1.0
	# (nothing lifted off the screen's top: there, it stays where it was)
	if (me * _name_box(up)).position.y < _over.get_viewport_rect().position.y + SLIP_EDGE * k:
		return lift
	return up


## (name_lift) The lift of the nearer of two met together's name over the other's.
func _names_lift() -> float:
	if pair == null or not is_instance_valid(pair) or not name_shown() or not pair.name_shown():
		return 0.0
	var me := _to_view()
	var it: Transform2D = pair._to_view()
	if me.origin.y < it.origin.y or (me.origin.y == it.origin.y and get_instance_id() < pair.get_instance_id()):
		return 0.0
	var a: Rect2 = me * _name_box(0.0)
	var b: Rect2 = it * pair._name_box(0.0)
	var k := me.get_scale().y
	if a.end.x + 2.0 * k <= b.position.x or b.end.x + 2.0 * k <= a.position.x or a.position.y >= b.end.y + k:
		return 0.0
	return ceilf((a.end.y - b.position.y + k) / k)


## Its name's box as drawn, the screen's pixels (empty, no name drawn).
func name_view_box() -> Rect2:
	return _to_view() * _name_box(name_lift() + _room_lift()) if name_shown() else Rect2()


## NAMES_ROOM: how far its name (and the rune it carries over it) is lifted to clear the names nearer the eye, game pixels; nothing
## with the switch off, for a stronghold's wave (its own: _altar_layout), for one of two met together (name_lift) and for a boss.
var _nlift := 0.0
static var _nl_frame := -1


func _room_lift() -> float:
	if not NAMES_ROOM or altar_word != "" or pair != null or boss:
		return 0.0
	_names_layout()
	return _nlift


## (NAMES_ROOM) Its name's box, the rune it carries over it and its crest over that, the screen's pixels, `lift` game pixels over
## their place.
func _room_box(lift: float) -> Rect2:
	var box := _name_box(lift)
	var rb := _rune_box(lift)
	if rb.has_area():
		box = box.merge(rb)
	var cb := _crest_box(lift)
	if cb.has_area():
		box = box.merge(cb)
	return _to_view() * box


## (NAMES_ROOM) The rune of the word it carries, game pixels from its floor point, `lift` over its place (_draw_over); none if none.
func _rune_box(lift: float) -> Rect2:
	if not (elite or boss) or carries.is_empty() or mgr.loot == null or mgr.loot.sheet == null:
		return Rect2()
	var n := carries.filter(func(w): return mgr.loot.pics.has("word:" + str(w))).size()
	if n == 0:
		return Rect2()
	var top := roundf(-_head() - (6.0 if boss else 15.0) - _lift / 2.0) - lift
	var wd := n * 14.0 - 2.0
	return Rect2(-floorf(wd / 2.0) - 1.0, top - 16.0, wd + 2.0, 19.0)


## (NAMES_ROOM) Its crest, game pixels from its floor point, `lift` over its place, as _draw_over and _draw_crest draw it; none if none
## is drawn over its head.
func _crest_box(lift: float) -> Rect2:
	if not _crest() or CREST_FEW == 3 or (CREST_FEW == 2 and not crest_full):
		return Rect2()
	var cp: Dictionary = mgr.loot.pics["crest:" + royal]
	var a: Vector2 = cp["anchor"] / 2.0
	var size: Vector2 = cp["rect"].size / 2.0
	var hl := _lift / 2.0
	var y := roundf(-_head() - 5.0 - hl)
	var words: bool = (elite or boss) and not carries.is_empty()
	var top := roundf(-_head() - hl) - ((6.0 if boss else 15.0) + 16.0 if words else 5.0) - lift
	if CREST_FEW != 0 and named() and (rarity != "blue" or mgr.speaks.get(pack_id) == self):
		top = minf(top, y - 8.0 - name_lift() - lift - 2.0)
	var k := 1.0 if (CREST_FEW == 0 or crest_full) else 0.4
	return Rect2(roundf(-a.x * k), top - a.y * k - 2.0, size.x * k, size.y * k + 4.0)


## (NAMES_ROOM) Its life bar over its head, the screen's pixels (as _draw_over draws it); none if none is drawn.
func _bar_view_box() -> Rect2:
	if boss or not bar_up():
		return Rect2()
	if not RED_BARS and named() and not elite and life >= max_life and _bar <= 0.0:
		return Rect2()
	var w := bar_wide()
	var y := roundf(-_head() - 5.0 - _lift / 2.0)
	return _to_view() * Rect2(-w / 2.0 - 1.0, y - 1.0, w + 2.0, 4.0)


## (NAMES_ROOM) Each frame, once: the names of the named in sight set out from the one nearest the eye (the lowest on the screen)
## up, each with its rune and its crest lifted until it is clear of every life bar drawn, of every other crest and rune that stays
## where it is, and of the names set already, a game pixel between: nothing lies over a letter.
func _names_layout() -> void:
	var f := Engine.get_process_frames()
	if _nl_frame == f:
		return
	_nl_frame = f
	var placed: Array = []
	var bars := {}
	var movers: Array = []
	for o in mgr.list:
		if not is_instance_valid(o) or o.dead or not o._shows_over():
			continue
		var moves: bool = o.name_shown() and o.altar_word == "" and o.pair == null and not o.boss
		if moves:
			movers.append(o)
		var bb: Rect2 = o._bar_view_box()
		if bb.has_area():
			placed.append(bb)
			bars[o] = bb
		if not moves:
			for r in [o._rune_box(0.0), o._crest_box(0.0)]:
				if (r as Rect2).has_area():
					placed.append(o._to_view() * r)
			if o.name_shown():
				placed.append(o.name_view_box())
	movers.sort_custom(func(a, b): return a._to_view().origin.y > b._to_view().origin.y)
	for o in movers:
		var k: float = o._to_view().get_scale().y
		var lift := 0.0
		var box: Rect2 = o._room_box(0.0)
		var own: Rect2 = bars.get(o, Rect2())
		var clear := false
		while not clear and lift < 120.0:
			clear = true
			for b in placed:
				if b == own:
					continue
				if box.grow(k * 0.5).intersects(b.grow(k * 0.5)):
					clear = false
					# (by one at the least: two that touch to the hair are, by rounding, one apart, and it was lifted by nothing for ever: the game stood still)
					lift += maxf(1.0, ceilf((box.end.y - b.position.y) / k) + 1.0)
					box = o._room_box(lift)
					break
		o._nlift = lift
		placed.append(box)


## Whether its line is up, drawn over all (one of two met together).
func says_over() -> bool:
	return pair != null and _said_t > 0.0 and (not dead or _said_fallen)


## Its line's box (its slip and tail), the screen's pixels: over its head, kept on the screen, clear of the other's.
func slip_box() -> Rect2:
	var xf := _to_view()
	var k := xf.get_scale().y
	var t := _said_secs - _said_t
	var w := PF.width(_said) + 10.0
	var y := -_said_lift - roundf(minf(1.0, t / 0.12) * 4.0) - _slip_up
	var box: Rect2 = xf * Rect2(-floorf(w / 2.0), y - 3.0, w, 17.0)
	var view := _over.get_viewport_rect()
	var edge := SLIP_EDGE * k
	box.position.x = clampf(box.position.x, view.position.x + edge, maxf(view.position.x + edge, view.end.x - edge - box.size.x))
	box.position.y = clampf(box.position.y, view.position.y + edge, maxf(view.position.y + edge, view.end.y - edge - box.size.y))
	# (the later said set over the earlier, the two up together and meeting)
	if pair != null and is_instance_valid(pair) and pair.says_over() and (pair._said_frame < _said_frame or (pair._said_frame == _said_frame and get_instance_id() > pair.get_instance_id())):
		var o: Rect2 = pair.slip_box()
		if box.grow(k).intersects(o):
			var up := box.end.y + k - o.position.y
			if box.position.y - up >= view.position.y + edge:
				_slip_up += up / k
				box.position.y -= up
			else:
				box.position.y = o.end.y + k
	return box


## (game.ts drawnToDecoy) Within a live decoy's reach, it takes the decoy's spot in place of the hero's: it walks to it, and when its
## blow is ready it swings at it (a ranged one goes up to it and bashes it), the blow doing nothing. Whether it did (its step is
## then over). One already winding up a blow at the hero goes on with it.
var _decoy_swing := false


func _drawn_to_decoy(dt: float, reach: float) -> bool:
	if _decoy_swing and state != "windup":
		_decoy_swing = false
	var swinging := _decoy_swing
	if not swinging and state != "chase":
		return false
	var d = mgr.decoy_for(self)
	if d == null:
		if swinging:
			_decoy_swing = false
			state = "chase"
			_set_list("idle")
		return false
	var to: Vector2 = Vector2(d["x"], d["y"]) - world
	var dist := to.length()
	if dist > 0.01:
		face = to / dist
	if swinging:
		_t -= dt * wind_chill()
		if _t <= 0.0:
			_decoy_swing = false
			state = "recover"
			_t = RECOVER
			_cd = float(def["cooldown"]) * randf_range(0.9, 1.2)
			var e := {"t": "decoyStruck", "x": d["x"], "y": d["y"], "golem": d.get("golem") != null, "turret": d.has("turret")}
			if mgr.hero.kit != null:
				mgr.hero.kit._say(e)
			else:
				_tell(e)
			mgr.sfx.play("swing", linear_to_db(0.4))
		return true
	var r2: float = (minf(1.2, reach) if def["ranged"] else reach) + float(d["size"])
	if dist <= r2 + 0.2 and _cd <= 0.0:
		state = "windup"
		_t = float(def["windup"])
		_move = -1
		_set_list("attack", true)
		_decoy_swing = true
		return true
	if dist > r2 * 0.8:
		_go(dt, to, dist, true)
	else:
		_set_list("idle")
	return true


## (SMOKE TURNS THEM ON EACH OTHER) In his smoke and another enemy within its blow, or `near` enough to walk up to: it turns to the nearest and strikes that one with
## its own swing, at its own pace; one that shoots bashes who stands by it. Whether it did (its step is then over). One already
## winding up a blow at the hero goes on with it.
var _turn_on = null


func _turned(dt: float, reach: float, cw) -> bool:
	var swinging: bool = _turn_on != null and state == "windup"
	_turn_on = _turn_on if swinging and is_instance_valid(_turn_on) and not _turn_on.dead else null
	if swinging and _turn_on == null:
		state = "chase"
		_set_list("idle")
	var i: int = cw.turns(self)
	if not swinging and (i < 0 or dead):
		return false
	var far: float = minf(1.2, reach) if def["ranged"] else reach
	if _turn_on == null:
		var by = cw.beside(self, far)
		if by == null:
			return false
		# (out of reach of its blow, but near: it walks up to it)
		if float(by[1]) > far + 0.2:
			var on: Vector2 = by[0].world - world
			_set_list("walk" if _go(dt, on.normalized(), on.length(), true, true) else "idle")
			return true
		_turn_on = by[0]
	var o2 = _turn_on
	var to: Vector2 = o2.world - world
	if to.length() > 0.01:
		face = to.normalized()
	if swinging:
		_t -= dt * wind_chill()
		if _t <= 0.0:
			_turn_on = null
			state = "recover"
			_t = RECOVER
			_cd = float(def["cooldown"]) * randf_range(0.9, 1.2)
			mgr.sfx.play("swing", linear_to_db(0.4))
			if to.length() - o2.r <= far + 0.6:
				cw.turned_blow(self, o2, maxi(0, i))
		return true
	_turn_on = null
	if _cd <= 0.0:
		state = "windup"
		_t = float(def["windup"])
		_move = -1
		_set_list("attack", true)
		_turn_on = o2
	else:
		_set_list("idle")
	return true
