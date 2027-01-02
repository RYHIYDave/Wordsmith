## THE PROFILE FIGHT RUN (docs/gameplay/bosses_and_barrier.md part h, "What Build does for it"; the card
## let-bosses-attack-again-before-the-barrier-refil): the tool Design tunes each boss with, his FEAR table's numbers (boss_fear.gd)
## tried by `--fear=` or `WS_FEAR` without editing code.
##   `--only=bossprofile --boss=<kind>` (`WS_PROFILE_BOSS`; "chained"): the boss of his floor against the level select's six test
##   heroes of that floor (assets/loot/trials.json), BOSS_FEAR off (today) and then on, each hero by two players:
##     CARELESS: up to him and at him with his quick attack and his hold, in reach (1.5 tiles past his body, 4.5 with a ranged
##       weapon) and never a dodge; a flask under 35% of his life (bosshitfight's player). Caught in a move of many blows (the
##       whirl's chains) he walks out after the fifth, as rule 3c counts it (part g), and stays out till it ends; a melee one walks
##       back in when its last blow is marked (the ring), a ranged one stays out.
##     GOOD: the same, but he dodges each warned move: 0.25 s (WS_PROFILE_REACT) after its warning shows (the move's start for a
##       blow in reach, its line, its lane or its mark), if he stands in what it will strike, he stops attacking and walks out of
##       it the shortest way (at his pace, 4.6 tiles a second: sixteen ways round him tried, the shortest out that meets no wall
##       and ends in no other danger already seen); if he cannot be out before it strikes (a swing he is in counted 0.3 s), his
##       evade instead toward the same way (one every 4 s at most, if the game has it ready; not the Brawler's, whose jump
##       crouches first: he walks, his combo let go, his R); until it has struck he takes no step toward it and, melee, swings
##       only with the boss in his reach. Hooked, he goes where he is dragged. What a move strikes, as he reads it (a player reads the pictures; this reads the boss's numbers): the Chained One's
##       lash a strip before him 4.5 tiles long, 1.7 to his right and 0.9 to his left, from the move's start to its backhand;
##       the crack's lane and the hook's line as laid (co_crack, co_aim); the whirl's chains a ring round him 0.4 wider than they
##       reach (he chases), following him, from the gathering mark (co_reach) to the move's end; every red circle (`mark`) as laid; a chain torn loose 2.6 round him.
##       The Headsman's lunge the half round before him to 3.7 tiles (from his right to his left, as it strikes), from its start
##       to its blow; his flurry's three cuts each a circle where it falls, read as one, from its start to its first cut and on to
##       its last; his blade wheel a lane before him from where it starts to where it stops; the vault from its mark
##       (`vault_mark`, as wide as the slam); his dashes strike nothing.
##       Floor 9's side bosses (`--boss=warchief`, `--boss=mistwolf`: picked by kind, the hero set down by him in his lair, he
##       woken): each move read in the frame it is squared to, as their scripts strike (_wc_smash, _wc_slam, _f9_lane, _mw_bite,
##       _mw_claw, _mw_cloud; the war cry's ring round him).
##       The Physician (floor 14): his rap the line before him and the star where his ferrule cracks the boards, from its marks
##       to its blow; his draw the lunge's lane, from its marks; his operation the field locked where the hero stood, from its
##       lock to the strike; his diagnosis and his rounds strike nothing (_ph_rap, _ph_draw; "physician:op").
##       The Censor (floor 15): his slash the arc before him (2.55 tiles, from 40 degrees to his right to 35 to his left), from his
##       start to its blow; Strike-Through the brush's line and the line of ink it runs out to the first wall, from its aim to its
##       thrust and on while the line runs; his Redaction's bars and the page's lines from their marks to their slam; his Hush
##       strikes nothing (_ce_slash, _ce_bars). HIS INK (the cross of bars where the hero is heading every 1.8 s, the line across
##       the room every third time) is dodged but counted apart, "his ink to dodge a minute": it is his floor's, not a move of his;
##       its blows that land are his and counted (each blow of a mark named for its move, hero.gd blow_log `fm`).
##       The Princess (floor 16): her lash the wedge before her (princess.gd in_lash, its reach and sweep her profile's), from its
##       wedge marked on the floor (a quarter of a second into it) to its blow; her snare the ring where it will burst, from its
##       ring to its burst; the Eleven's lines from their feathers to the swan of the line through him passing; her Vow the ring
##       round her, from her start to its burst (no mark: her wind-up); her steed's leaps the ring where its forehooves come down,
##       from its ring (round her arena from the leap's start; at him from its spring) to their landing (_pr_eleven).
##       The Prince (floor 17): his thrust the line before him (as prince.gd strikes it, its reach and width his profile's), from its
##       line marked on the floor to its lunge; his masks the five ways of their fan, a mask's reach either side, from their ways
##       marked to the mask of his way passing him; the dance the ring where its partners snap shut round where he stood, from
##       their rising to the snap; Midnight each of its twelve rings, from its setting off from the clock to its rolling over him,
##       outside its gap (each a warning, as each toll is: _pc_masks, _pc_chime); his darts and his waltz strike nothing.
##       The Moth (floor 20): her ghost wing the cone before her (moth.gd in_gust, its width and length her profile's), from its cone
##       marked on the floor to its blow; her Eclipse her shadow cast at him (moth_paint.gd in_eclipse, its size her profile's), from
##       its edge's warning to its blow; her phantoms their three lanes, from their marks to the phantom of the lane he stands in
##       passing him; on the book, the Unwriting's ring rolling out over the whole top, from her rearing to its passing under him
##       (dodged by his evade through it). Her Hush (the dust she lays before her, and sheds over him) is dodged from its mark and
##       counted apart, "her Hush to keep out of a minute": ground that bites again and again, not her blow (_mo_gust, _mo_eclipse,
##       _mo_lanes, _mo_wave). Each blow of her phantoms and her ring is her move's (hero.gd blow_log `fm`).
##       The Queen (floor 18): her comb the fan before her (as gqueen.gd strikes it, its reach and width her profile's), from its
##       fan marked on the floor to the stab; out of her glass behind him, the stab's fan before her, from its mark to the stab;
##       Shatter's six lanes across her hall, from their lighting to the glass flying across them; her poison where the comb struck,
##       ground that bites again and again, stepped out of but not counted (as the Rat King's swarm); the ring of mirrors' glass,
##       hurled at him wherever he stands if he has not found her in 11 s: not walked out of (only his evade, or finding her), so
##       not counted, read the moment before it flies. Her glass, her reflections (her hall's adds, as today) and her stun strike
##       nothing. The ring's glass a blow of her move "ring" (_pair_mark).
##       The King (floor 19): his charge the lane he runs, as near his way as gking.gd strikes it (his profile's), from its lane
##       marked to his reaching where the hero stands; its line of sparks the band round the line his blade cuts (behind him, along
##       his lane), from his setting off to its pops; the Decree each of its three lines of knights, from its rising to its reaching
##       where the hero stands, but in its two gaps; the crown's weight the ring round where it is, from its sending (it flies out
##       over him and follows him) to its slam; the Curtains each of the three streams of faces from its hanging through where the
##       hero stood, from his hand flung to the first face reaching him; the Hush's grab (his last phase) the line its arms shoot
##       along, from its rearing back to their reaching him (_kg_sparks, _kg_decree, _kg_faces, _kg_hush). His walk, the Hush's
##       shield and its fog strike nothing.
##       The Warped Wordsmith (`--boss=wsboss`: fought at the bottom of the shaft, main.gd go_final, by the floor 20 test heroes):
##       each move as wsboss.gd and ws_marks.gd strike it, at his profile's sizes. In the saddle: the charge's lane (from its start to
##       the boar coming past him), the gore's quarter before it, the stomp's three rings (the round they roll to, from its start to
##       the first ring over him), Power's three blows each round the hammer's shadow (from its reach marked to the blow), Frost's
##       five lines of spikes (from their lines to the spike nearest him), each meteor's round (from its mark), the orb's burst (from
##       its swelling); on foot each meld from the slam that lays it (_ws_mark): Eruption's vents, Hailstorm's seven bolts (its rain
##       of stones dodged, not counted), each of Thunder's seven strikes, Avalanche's floor but its strip, Contagion's sickness as it
##       spreads, Scald's round and its beams, Blight's rot, the Fumes' clouds, Wildfire's spots, arcs and burst, Frostbite's gale but
##       its eye (_ws_frame for the hail and the strikes). Ground that lies and hurts (the floor burning, his traps and their clouds)
##       dodged, not counted. His slam's ring cannot be dodged and is not read. A mark of his landing again within a second (a ring
##       of the three, an orb's zaps, the floor burning) is one move landing; his basic blow the charge.
##       Another boss's move of his near reach: a ring round him to its reach (its `far`), from its start to its end.
##   Fallen, either player is up again whole (the practice room's rule) and it is counted. Each fight at most WS_PROFILE_CAP s (150).
##   MEASURED (part h's measures): moves he begins a minute; moves to dodge a minute (the warnings that showed with the good player
##   standing in what they would strike) and each warning's length (from it to the blow, real seconds); the good player's hits
##   taken a minute (his moves that landed on him), flasks, falls and fight; the careless player's falls, flasks and fight; harm
##   per landed blow as a share of that hero whole (Barrier and life together): his basic blow (his first move's first blow) and
##   his heaviest (the hardest of his blows by move and place in it, on average); the worst single move or chain (a move chained
##   on with the one before it) on a hero, at the top of its roll (each blow scaled by his roll's top over the roll it had),
##   against 80%; and the worst one harder blow so, against 60%. Poison apart. One table: today, BOSS_FEAR on, his target.
##   WS_PROFILE_CLS ("warrior brawler mage ranger warlock tinkerer"), WS_PROFILE_SIDES ("off on"), WS_PROFILE_PLAYERS
##   ("careless good") narrow it. Written: <shots>/bossprofile_<kind>.txt. Lines BOSSPROFILE.
##   `--only=bossprofilefilm` (`--boss=`, `WS_PROFILE_CLS` its first hero, "warrior"): THE FILM, the good player against him, the
##   switch off and then on, WS_PROFILE_FILM s each (20), a line over it saying which; the frames to <shots>/frames_off, frames_on.
extends RefCounted

const HeroS := preload("res://scripts/hero.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Fear := preload("res://scripts/boss_fear.gd")
const Chained := preload("res://scripts/chained.gd")
const Headsman := preload("res://scripts/headsman.gd")
const Stag := preload("res://scripts/act1/stag.gd")
## (THE CANTOR'S CHOIR, boss_shapes.gd: its films begun at a share of his life, his good player going for its singers first)
const Shapes := preload("res://scripts/boss_shapes.gd")
const Colossus := preload("res://scripts/act1/colossus.gd")
const CF := preload("res://scripts/act1/colossus_fight.gd")
const Amalgam := preload("res://scripts/amalgam.gd")
const FM := preload("res://scripts/fleshmancer.gd")
const MM := preload("res://scripts/monster_moves.gd")
const QN := preload("res://scripts/act1/queen.gd")
const CN := preload("res://scripts/act1/cantor.gd")
const WC := preload("res://scripts/act1/warchief.gd")
const MW := preload("res://scripts/act1/mistwolf.gd")
const CR := preload("res://scripts/act2/crier.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const SR := preload("res://scripts/act2/scraper.gd")
const QL := preload("res://scripts/act2/quill.gd")
const PH := preload("res://scripts/act2/physician.gd")
const CE := preload("res://scripts/act2/censor.gd")
const PR := preload("res://scripts/act3/princess.gd")
const UFR := preload("res://scripts/act1/unfinished.gd")
const PC := preload("res://scripts/act3/prince.gd")
const MO := preload("res://scripts/act3/moth.gd")
const MOP := preload("res://scripts/act3/moth_paint.gd")
const GQ := preload("res://scripts/act3/gqueen.gd")
const KG := preload("res://scripts/act3/gking.gd")
const WSB := preload("res://scripts/act3/wsboss.gd")
const WSM := preload("res://scripts/act3/ws_marks.gd")

## Each boss's floor (the story's).
const FLOOR_OF := {"warden": 1, "headsman": 2, "chained": 3, "amalgam": 4, "fleshmancer": 5, "unfinished": 6, "queen": 7,
	"cantor": 8, "stag": 9, "eye": 10, "crier": 11, "ratking": 12, "scraper": 13, "quill": 13, "physician": 14, "censor": 15,
	"princess": 16, "prince": 17, "gqueen": 18, "gking": 19, "moth": 20,
	# (THE WARPED WORDSMITH: fought at the bottom of the shaft (main.gd go_final), by the floor 20 test heroes: _trial)
	"wsboss": 20,
	# (floor 9's side bosses, elites in the files, each fought in his own lair: picked by his kind, _boss_of)
	"warchief": 9, "mistwolf": 9}
## (the side bosses: not the floor's boss, picked by kind)
const SIDE := ["warchief", "mistwolf"]
## FLOOR 13'S PAIR, the Scraper and the Quill (act2/scraper.gd, quill.gd): one fight of the two, each picked by his kind, each
## weighed by his own (his moves begun and to dodge, his warnings, his blows on the hero: hero.gd blow_log `by`; a minute of his
## own life in the fight), the fight's length, flasks and falls the pair's; `--boss=scraper` or `--boss=quill`, both tables
## printed. The run's switch side turns both their switches (tuned together); WS_PROFILE_PAIR=own turns only the one named. The
## player goes for the nearer of the two (kept on him till the other is 2 tiles nearer, or he falls).
const PAIR := {"scraper": "quill", "quill": "scraper"}

## PART H'S TARGETS, boss by boss (its targets table): moves to dodge a minute; warnings, s; a good player's hits taken a minute;
## basic blow and heaviest, % of a usual hero whole; a good player's fight, s; a careless player's falls; a good player's flasks.
const TARGETS := {
	"warden": {"profile": "gentle", "moves": 20, "warn": [0.8, 1.0], "hits": 2.0, "basic": 9, "heavy": 15, "fight": 25, "falls": [0, 0], "flasks": [0, 0]},
	"headsman": {"profile": "quick", "moves": 36, "warn": [0.5, 0.6], "hits": 4.5, "basic": 26, "heavy": 45, "fight": 30, "falls": [1, 2], "flasks": [0, 1]},
	"chained": {"profile": "bruiser", "moves": 29, "warn": [0.6, 0.7], "hits": 3.6, "basic": 16, "heavy": 32, "fight": 50, "falls": [1, 2], "flasks": [0, 1]},
	"amalgam": {"profile": "giant", "moves": 14, "warn": [1.1, 1.4], "hits": 1.2, "basic": 32, "heavy": 45, "fight": 75, "falls": [1, 2], "flasks": [0, 1]},
	"fleshmancer": {"profile": "caster", "moves": 31, "warn": [0.7, 0.9], "hits": 4.5, "basic": 10, "heavy": 22, "fight": 45, "falls": [1, 2], "flasks": [0, 1]},
	"unfinished": {"profile": "giant", "moves": 16, "warn": [1.1, 1.4], "hits": 1.3, "basic": 35, "heavy": 50, "fight": 95, "falls": [2, 3], "flasks": [1, 1]},
	"queen": {"profile": "quick", "moves": 40, "warn": [0.5, 0.6], "hits": 5.0, "basic": 20, "heavy": 35, "fight": 40, "falls": [2, 3], "flasks": [1, 1]},
	"cantor": {"profile": "caster", "moves": 34, "warn": [0.7, 0.9], "hits": 5.0, "basic": 11, "heavy": 25, "fight": 55, "falls": [2, 3], "flasks": [1, 1]},
	"stag": {"profile": "quick", "moves": 40, "warn": [0.5, 0.6], "hits": 5.0, "basic": 20, "heavy": 35, "fight": 40, "falls": [2, 3], "flasks": [1, 1]},
	"warchief": {"profile": "giant (side)", "moves": 16, "warn": [1.1, 1.4], "hits": 1.3, "basic": 35, "heavy": 50, "fight": 50, "falls": [2, 3], "flasks": [1, 1]},
	"mistwolf": {"profile": "quick (side)", "moves": 40, "warn": [0.5, 0.6], "hits": 5.0, "basic": 20, "heavy": 35, "fight": 20, "falls": [2, 3], "flasks": [1, 1]},
	"eye": {"profile": "giant", "moves": 22, "warn": [1.1, 1.4], "hits": 1.3, "basic": 35, "heavy": 50, "fight": 95, "falls": [2, 3], "flasks": [1, 1]},
	"crier": {"profile": "swarm-caller", "moves": 28, "warn": [0.7, 0.8], "hits": 3.7, "basic": 13, "heavy": 26, "fight": 60, "falls": [3, 3], "flasks": [1, 2]},
	"ratking": {"profile": "bruiser", "moves": 34, "warn": [0.6, 0.7], "hits": 4.2, "basic": 19, "heavy": 37, "fight": 65, "falls": [3, 3], "flasks": [1, 2]},
	"scraper": {"profile": "bruiser (with the Quill)", "moves": 21, "warn": [0.6, 0.7], "hits": 2.5, "basic": 19, "heavy": 37, "fight": 65, "falls": [3, 3], "flasks": [1, 2]},
	"quill": {"profile": "quick (with the Scraper)", "moves": 31, "warn": [0.5, 0.6], "hits": 3.2, "basic": 21, "heavy": 37, "fight": 65, "falls": [3, 3], "flasks": [1, 2]},
	"physician": {"profile": "swarm-caller", "moves": 25, "warn": [0.7, 0.8], "hits": 3.7, "basic": 13, "heavy": 26, "fight": 60, "falls": [3, 3], "flasks": [1, 2]},
	"censor": {"profile": "caster", "moves": 36, "warn": [0.7, 0.9], "hits": 5.2, "basic": 12, "heavy": 26, "fight": 60, "falls": [3, 3], "flasks": [1, 2]},
	"princess": {"profile": "quick", "moves": 44, "warn": [0.5, 0.6], "hits": 5.5, "basic": 22, "heavy": 38, "fight": 50, "falls": [3, 4], "flasks": [2, 2]},
	"prince": {"profile": "quick", "moves": 44, "warn": [0.5, 0.6], "hits": 5.5, "basic": 22, "heavy": 38, "fight": 50, "falls": [3, 4], "flasks": [2, 2]},
	"gqueen": {"profile": "caster", "moves": 37, "warn": [0.7, 0.9], "hits": 5.5, "basic": 12, "heavy": 28, "fight": 65, "falls": [3, 4], "flasks": [2, 2]},
	"gking": {"profile": "giant", "moves": 22, "warn": [1.1, 1.4], "hits": 1.4, "basic": 38, "heavy": 55, "fight": 115, "falls": [3, 4], "flasks": [2, 2]},
	"moth": {"profile": "caster", "moves": 39, "warn": [0.7, 0.9], "hits": 5.8, "basic": 13, "heavy": 29, "fight": 80, "falls": [3, 4], "flasks": [2, 3]},
	"wsboss": {"profile": "finale", "moves": 36, "warn": [0.6, 0.8], "hits": 4.0, "basic": 30, "heavy": 55, "fight": 150, "falls": [5, 99], "flasks": [3, 3]},
}

## (the good player's reaction, real seconds; his pace; his evade, one every so many seconds at most)
var REACT := 0.25
## (more than nothing: he keeps so many tiles off, and goes back from him who comes nearer)
var KEEP := 0.0
## (the Cantor's fight done over, for his film: so many of his singers struck down before himself; and the laying he is fought in)
var SINGERS_FIRST := 0
var lay := ""
## (steered, he uses his second move too: the one who keeps away, check_from_far.gd)
var SECONDS := false
## (steered, and only running now: he does not shoot)
var RUNS := false
const PACE := 4.6
## (WS_PROFILE_EVADE: seconds between his evades at most; "0", he never evades, and walks out of all, as the Brawler: part y2)
var EVADE_EVERY := 4.0
## (how much wider than its own a danger is read: half the hero's body)
const PAD := 0.3

var M
var h
var dir := ""
var kind := "chained"
var out: Array = []
## (the Drowned Eye's: his fight's threats read so far, by key, each its danger; his moves counted, by key)
var _eye_seen := {}
var _eye_moves := {}
## (the boss of this fight, as picked: the film's line reads his life)
var _boss = null
## (floor 13's pair: the other of the two in this fight, null none; the one the player goes for; each fight's record of the other,
## by side and player, for his own table)
var _partner = null
var _tg_pick = null
var _res2 := {}
## (the Censor's ink, dodged but counted apart from his moves: each [what, warning] the good player stood in, this fight)
var _aside: Array = []
## (called as the fight is set up, if given: the shapes' films make the player one that far on, check_boss_shapes.gd _seasoned)
## (a film's: he walks in to him and sees his entrance, in place of being set down before him)
var walk_in := Callable()
## (a film's: which way he goes now for a clever answer of his own, ZERO none: `steer(boss)`)
var steer := Callable()
## (and whether he stands where he is, whatever is coming, till the right moment: `stay(boss)`)
var stay := Callable()
var before_fight := Callable()


## (a film: so many whirls and no more, `WHIRLS`; his ring is the largest shape in the picture)
var WHIRLS := -1
var _whirl_n := 0
var _whirl_t := -9.0

func _may_whirl(t: float, asks: bool) -> bool:
	if WHIRLS < 0 or not asks:
		return true
	if t - _whirl_t > 9.0:
		_whirl_n += 1
		_whirl_t = t
	return _whirl_n <= WHIRLS and t - _whirl_t < 0.4
## (check_ratking_deadly.gd `--hands=roller`)
var only_rolls := false
var _round_k := 1.0


func _put(s: String) -> void:
	out.append(s)
	print("BOSSPROFILE " + s)


## The level select's test hero of `cls` for floor `f` (main.gd trial_run, as the level select makes him), on that floor.
func _trial(cls: String, f: int) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, f))
	M.loot.derive()
	if kind == "wsboss":
		# (THE WARPED WORDSMITH: at the bottom of the shaft, as the game spawns him there for the first endless level (main.gd
		# go_final, endless_strength), against the floor 20 test heroes)
		M.go_final()
		await M._wait(2.0)
	else:
		if lay != "":
			M.visit_keep = {"place": "floor%d" % f, "layout": lay}
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.5)
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


func _plain() -> void:
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.unhurt = false
	h._invuln = 0.0
	h.shield = 0.0
	h.shield_t = 0.0
	h.shock_t = 0.0
	h.poison_t = 0.0
	h.poison_dps = 0.0
	h.burn_t = 0.0
	h.burn_dps = 0.0
	h.hex_t = 0.0
	h.blow_by = null
	h.harder_off = false


## His acts (ACTS, or acts()), and the one he is making ({} none).
static func _acts(boss) -> Array:
	var ai = boss.get("h2")
	if ai == null:
		# (a boss of the old kind, the Warden: his moves, monster_moves.gd)
		return boss.get("_moves") if boss.get("_moves") is Array else []
	if ai.has_method("read_acts"):
		return ai.read_acts()
	if ai.has_method("acts"):
		return ai.acts()
	return ai.get("ACTS") if ai.get("ACTS") is Array else []


static func _act(boss):
	var ai = boss.get("h2")
	if ai == null:
		# (a boss of the old kind, the Warden: the move he winds up and recovers from, one act from its wind-up to its end; he is
		# out of it a frame at least before the next: monster.gd)
		if int(boss.get("_move")) >= 0 and str(boss.state) in ["windup", "recover"]:
			if not boss.has_meta("prof_act"):
				boss.set_meta("prof_act", {"i": int(boss.get("_move")), "rate": float(boss.get("_mrate")), "hand": 1, "left": float(boss.get("_t"))})
			return boss.get_meta("prof_act")
		if boss.has_meta("prof_act"):
			boss.remove_meta("prof_act")
		return null
	if ai.has_method("read_act"):
		return ai.read_act()
	var a = ai.get("act")
	return a if a is Dictionary else null


static func _id_of(boss, act) -> String:
	if act == null or not act.has("i"):
		return ""
	var A := _acts(boss)
	var i := int(act["i"])
	return str(A[i]["id"]) if i >= 0 and i < A.size() else ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var t_start := Time.get_ticks_msec()
	kind = M._arg("boss") if M._arg("boss") != "" else (OS.get_environment("WS_PROFILE_BOSS") if OS.has_environment("WS_PROFILE_BOSS") else "chained")
	if not FLOOR_OF.has(kind):
		_put("%s: no floor of his to fight him on (the side bosses and the Warped Wordsmith are not reached here yet)" % kind)
		return
	var f: int = FLOOR_OF[kind]
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var sides: PackedStringArray = (OS.get_environment("WS_PROFILE_SIDES") if OS.has_environment("WS_PROFILE_SIDES") else "off on").split(" ", false)
	var players: PackedStringArray = (OS.get_environment("WS_PROFILE_PLAYERS") if OS.has_environment("WS_PROFILE_PLAYERS") else "careless good").split(" ", false)
	var cap := float(OS.get_environment("WS_PROFILE_CAP")) if OS.has_environment("WS_PROFILE_CAP") else 150.0
	if OS.has_environment("WS_PROFILE_REACT"):
		REACT = float(OS.get_environment("WS_PROFILE_REACT"))
	# (WS_PROFILE_KEEP: he keeps so many tiles off, as one who strikes from afar does)
	if OS.has_environment("WS_PROFILE_KEEP"):
		KEEP = float(OS.get_environment("WS_PROFILE_KEEP"))
	if OS.has_environment("WS_PROFILE_EVADE"):
		EVADE_EVERY = float(OS.get_environment("WS_PROFILE_EVADE"))
	var was_fear: bool = Fear.BOSS_FEAR
	var was_live: bool = Fear.live(kind)
	var was_hard: bool = HeroS.BOSS_HIT_HARDER
	# (WS_PROFILE_FILEWORDS=1: the boss with his file's words, not rolled anew for the visit: main.gd visit_roll off; else each fight's
	# visit rolls his words by its own seed, so the heroes' fights meet a few rolled word sets)
	var was_roll: bool = M.visit_roll
	if OS.get_environment("WS_PROFILE_FILEWORDS") == "1":
		M.visit_roll = false
	HeroS.BOSS_HIT_HARDER = false
	var res := {}
	var over := Fear.overrides()
	_put("THE PROFILE RUN: %s (floor %d), heroes %s, players %s, the switch %s; the good player reacts in %.2f s; %s" % [kind, f,
		" ".join(classes), " ".join(players), " then ".join(sides), REACT,
		"the FEAR table as it stands" if over.is_empty() else "the run's own numbers: %s" % str(over)])
	var mate: String = PAIR.get(kind, "")
	var mate_live: bool = Fear.live(mate) if mate != "" else false
	var both: bool = mate != "" and OS.get_environment("WS_PROFILE_PAIR") != "own"
	_res2 = {}
	for side in sides:
		Fear.BOSS_FEAR = side == "on"
		Fear.set_live(kind, side == "on")
		if both:
			Fear.set_live(mate, side == "on")
		res[side] = {}
		_res2[side] = {}
		for player in players:
			res[side][player] = []
			_res2[side][player] = []
			for cls in classes:
				seed(int(OS.get_environment("WS_PROFILE_SEED")) * 977 + 7000 + 31 * classes.find(cls) + (5 if player == "good" else 0))
				var rec: Dictionary = await _fight(cls, f, player, cap)
				res[side][player].append(rec)
				_res2[side][player].append(rec.get("mate", {}))
	Fear.BOSS_FEAR = was_fear
	Fear.set_live(kind, was_live)
	if mate != "":
		Fear.set_live(mate, mate_live)
	HeroS.BOSS_HIT_HARDER = was_hard
	M.visit_roll = was_roll
	_table(res, sides, players)
	if mate != "":
		# (the other of the pair, from the same fights: his own table)
		var me := kind
		kind = mate
		_table(_res2, sides, players)
		kind = me
	_put("")
	_put("it took %.1f minutes" % ((Time.get_ticks_msec() - t_start) / 60000.0))
	var fa := FileAccess.open("%s/bossprofile_%s.txt" % [dir, kind], FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(out) + "\n")
		fa.close()
	print("BOSSPROFILE done")


# --- ONE FIGHT ---

func _fight(cls: String, f: int, player: String, cap: float, film_dir := "", film_for := 0.0) -> Dictionary:
	await _trial(cls, f)
	if before_fight.is_valid():
		before_fight.call()
	if M.sight != null:
		M.sight.see_all()
	var boss = _boss_of()
	_boss = boss
	if boss == null or str(boss.kind) != kind:
		_put("floor %d: no %s here (%s)" % [f, kind, "none" if boss == null else str(boss.kind)])
		return {}
	# (FLOOR 13'S PAIR: the other of the two kept, the rest of the floor gone)
	var mate = null
	_partner = null
	_tg_pick = null
	if PAIR.has(kind):
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and str(m.kind) == PAIR[kind] and m.pack_id == boss.pack_id:
				mate = m
		_partner = mate
		if mate == null:
			_put("floor %d: no %s beside the %s (%s)" % [f, PAIR[kind], kind, ", ".join(M._monsters.list.filter(func(x): return is_instance_valid(x) and x.boss).map(func(x): return "%s pack %d dead %s" % [x.kind, x.pack_id, x.dead]))])
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss and m != mate:
			m.queue_free()
	await M._wait(0.2)
	_plain()
	h.practice = true
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.world = M._free_near(boss.world + boss.face * 6.0)
	# (THE CANTOR'S CHOIR'S FILMS: the fight begun with his life at this share, so the film comes to the shape soon; 0 as now)
	if Shapes.start_life > 0.0:
		boss.life = boss.max_life * Shapes.start_life
	# (a film of the fight: the player made as one that far on, no lesson over the top: check_boss_shapes.gd film)
	if before_fight.is_valid():
		before_fight.call()
	var was_practice: bool = M.practice
	if kind == "eye":
		# (THE DROWNED EYE: his fight begins as the hero steps onto his stone; the cult's obelisks of his phase 3 not lit (the practice
		# room's and the endless levels' way: no ward, the siege's bolts throughout), for a player here cannot set their stones)
		M.practice = true
		_eye_seen = {}
		_eye_moves = {}
		h.world = CF.stone_to_world(Colossus.stone_of(boss), 8.5, 6.5)
		boss.wake_up()
	if kind in SIDE:
		# (A SIDE BOSS (floor 9's Troll Chieftain, the Mist Wolf): set down by him in his lair, where he sees him, and woken)
		h.world = M._free_near(boss.world + boss.face * 5.0)
		if not boss.mgr.sees(boss.world, h.world):
			h.world = M._free_near(boss.world + Vector2(1.0, 1.0).normalized() * 3.5)
	if walk_in.is_valid():
		# (a film from his entrance on: tools/clean_film.sh)
		await walk_in.call(boss)
	elif kind == "queen" or kind == "cantor" or kind == "wsboss" or kind in SIDE:
		# (THE CARRION QUEEN AND THE CANTOR: woken as the fight begins. The run sets the hero down 6 tiles before her perch; there,
		# fights after the first sometimes found him out of her sight and her asleep for good, he standing out of reach: the run's
		# own place, not the game's, where she is woken as he comes up onto her eyrie)
		boss.wake_up()
	if mate != null:
		# (the pair woken together as the fight begins, the hero set down before them where both see him)
		boss.wake_up()
		mate.wake_up()
	h._place()
	await M.scene_over()
	# (what the record keeps of each, read now: the one who falls first is gone from the floor before the fight ends)
	var b_life: float = boss.max_life
	var b_basic := _basic_id(boss)
	var b_words := ", ".join(boss.words.map(func(w): return str(w)))
	var m_life: float = mate.max_life if mate != null else 0.0
	var m_basic := _basic_id(mate) if mate != null else ""
	var m_words := ", ".join(mate.words.map(func(w): return str(w))) if mate != null else ""
	var good := player == "good"
	var whole: float = h.max_barrier + h.max_life
	var melee: bool = cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"]
	var reach := 1.5 if melee else 4.5
	if KEEP > 0.0:
		reach = KEEP
	# (THE DROWNED EYE: his tentacles stand where they are and never come to him: a hero whose first move is short (the Warlock's
	# rake, 2.6) stands within its own reach of them, not 4.5 off)
	if kind == "eye" and h.kit != null:
		reach = minf(reach, float(h.kit._def(0).get("range", reach)) - 0.3)
	if OS.has_environment("WS_PROFILE_TRACE"):
		print("BOSSPROFILE trace the %s's reach %.2f (his first move's range %s)" % [cls, reach, str(h.kit._def(0).get("range")) if h.kit != null else "-"])
	var perils = boss.mgr.perils
	# (the touch stick, untouched, would hold him still every frame: this player's hands are the check's)
	var touch_was: bool = M._touch.on if M._touch != null else false
	if M._touch != null:
		M._touch.on = false
	h.blow_log = []
	var t := 0.0
	var falls := 0
	var flasks := 0
	var evades := 0
	var drank := false
	var pl: float = h.life
	var blows: Array = []
	var groups: Array = []
	var group = null
	var prev_act = null
	var begun := 0
	var begun_ids: Array = []
	var chained_on := 0
	var landed_acts: Array = []
	var dangers: Array = []
	var warned: Array = []
	_aside = []
	var last_evade := -100.0
	var dodging := 0.0
	var out_of = null
	var out_marks := 0.0
	var mark_t := -1.0
	var frame := 0
	var film_i := 0
	# (WS_PROFILE_FILM_FROM: the film begins this many seconds into the fight, the fight played unfilmed till then; 0)
	var film_from := float(OS.get_environment("WS_PROFILE_FILM_FROM")) if film_dir != "" and OS.has_environment("WS_PROFILE_FILM_FROM") else 0.0
	# (FLOOR 13'S PAIR: the other's own record, kept as the boss's is; and how long each was alive in the fight)
	var ms := {"prev": null, "begun": 0, "ids": [], "chained": 0, "landed": [], "blows": [], "groups": [], "group": null, "warned": [], "alive": 0.0}
	var alive_t := 0.0
	var paired: bool = mate != null
	# (the Warped Wordsmith's: when a mark of each of his moves last landed)
	var ws_land := {}
	# (each move landing, as the player could have seen it: _seen_as)
	var seen_n := {"fit": 0, "quick": 0, "none": 0}
	# (a film ends as he falls, too: the Carrion Queen's, 5 Dec 2026, filmed on past her fall, never began its next side)
	while (t < cap and not _all_down(boss, mate, paired)) if film_dir == "" else (t < film_for + film_from and not _all_down(boss, mate, paired)):
		if film_dir != "" and t >= film_from:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [film_dir, film_i])
			film_i += 1
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		frame += 1
		var b_on: bool = is_instance_valid(boss) and not boss.dead
		var m_on: bool = paired and is_instance_valid(mate) and not mate.dead
		# (the one of the pair still standing, for what reads the floor through a boss)
		var lead = boss if b_on or not m_on else mate
		if b_on:
			alive_t += dt
		var act_now = _act(boss) if b_on else null
		if m_on:
			ms["alive"] = float(ms["alive"]) + dt
			var mact = _act(mate)
			if mact != null and not is_same(mact, ms["prev"]):
				ms["begun"] = int(ms["begun"]) + 1
				ms["ids"].append(_id_of(mate, mact))
				if ms["prev"] != null:
					ms["chained"] = int(ms["chained"]) + 1
					if ms["group"] != null:
						ms["group"]["mv"].append(_id_of(mate, mact))
				else:
					ms["group"] = {"mv": [_id_of(mate, mact)], "took": 0.0, "top": 0.0, "fell": false}
					ms["groups"].append(ms["group"])
				mact["_pn"] = 0
				_act_danger(mate, mact, t, dangers, ms["warned"])
			ms["cur"] = mact
		else:
			ms["cur"] = null
		if b_on and OS.has_environment("WS_PROFILE_TRACE") and int(t / 5.0) != int((t - dt) / 5.0):
			var tg0: Dictionary = _target(boss)
			print("BOSSPROFILE trace %.0f s: %s, he %.1f tiles off, his state %s, his act %s, his life %d; the hero's life %d, Barrier %d, alive %s, act %s; the target %.1f tiles off (r %.1f, real %s), the hero at %s" % [t, player,
				h.world.distance_to(boss.world), boss.state, _id_of(boss, act_now), boss.life, h.life, h.barrier, h.alive, h._act,
				h.world.distance_to(Vector2(tg0["at"])), float(tg0["r"]), str(tg0["real"]), str(h.world)])
			if kind == "moth":
				print("BOSSPROFILE trace   the Moth: at %s, her beat %.2f, perched %s, to land %s, wait %.2f, cds %s, sees him %s" % [str(boss.world),
					float(boss.h2.a1.get("beat", 0.0)), str(boss.h2.perched()), str(boss.h2.a1.get("toLand", 0)), float(boss._cd), str(boss.h2.cds),
					str(boss.mgr.sees(boss.world, h.world))])
			if kind == "queen":
				print("BOSSPROFILE trace   the Queen: at %s, her spot (%.2f, %.2f), mode %s, wait %.2f, cds %s, roamT %.2f, sees him %s, home %s" % [str(boss.world),
					float(boss.h2.a1.get("hx", 0.0)), float(boss.h2.a1.get("hy", 0.0)), boss.h2.mode, float(boss._cd), str(boss.h2.cds),
					float(boss.h2.a1.get("roamT", -1.0)), str(boss.mgr.sees(boss.world, h.world)), str(boss.h2.a1.get("home", 0))])
			if kind == "gqueen":
				print("BOSSPROFILE trace   the Queen: at %s, mode %s, wait %.2f, cds %s, sees him %s, a1 %s, flow %s, clear %s" % [str(boss.world), boss.h2.mode, float(boss._cd),
					str(boss.h2.cds), str(boss.mgr.sees(boss.world, h.world)), str(boss.h2.a1), str(boss.mgr.flow_dir(boss.world)), str(boss.mgr.clear(boss.world.x, boss.world.y, minf(boss.r, 0.42), false))])
		# (his moves, begun and chained)
		if act_now != null and not is_same(act_now, prev_act):
			begun += 1
			begun_ids.append(_id_of(boss, act_now))
			if prev_act != null:
				chained_on += 1
				if group != null:
					group["mv"].append(_id_of(boss, act_now))
			else:
				group = {"mv": [_id_of(boss, act_now)], "took": 0.0, "top": 0.0, "fell": false}
				groups.append(group)
			act_now["_pn"] = 0
			if OS.has_environment("WS_PROFILE_TRACE"):
				var gqf: Dictionary = GQ.hall_frame(M) if kind == "gqueen" else {}
				print("BOSSPROFILE trace %.2f begun %s, he %.1f tiles off%s" % [t, _id_of(boss, act_now), h.world.distance_to(boss.world),
					(", he %.1f along her hall" % (h.world - Vector2(gqf["x"], gqf["y"])).dot(gqf["u"])) if not gqf.is_empty() else ""])
			_act_danger(boss, act_now, t, dangers, warned)
		if kind == "eye":
			# (the Drowned Eye's moves are his fight's, not acts: read from it every frame, each counted as it begins)
			var nb: Array = _eye_dangers(boss, t, dangers, warned)
			begun += nb.size()
			begun_ids.append_array(nb)
		# (his blows that landed since the last frame)
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var n_landed0 := landed_acts.size()
			var took: float = float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))
			if not lb.get("bo", false):
				continue
			if paired and lb.get("by") != null and is_same(lb.get("by"), mate):
				# (FLOOR 13'S PAIR: the other's blow, his own record's)
				var mon = ms["cur"] if ms["cur"] != null else ms["prev"]
				var mk := _pair_mark(mate, mon, lb)
				var mi := 0
				if mk != "":
					mi = 1
					ms["landed"].append({})
				elif mon != null:
					mon["_pn"] = int(mon.get("_pn", 0)) + 1
					mi = mon["_pn"]
					if not ms["landed"].any(func(x): return is_same(x, mon)):
						ms["landed"].append(mon)
				else:
					ms["landed"].append({})
				var mmv := mk if mk != "" else (_id_of(mate, mon) if is_instance_valid(mate) else "")
				var mfell: bool = float(lb.get("dmg", 0.0)) >= pl - 0.01
				var mtop: float = took * float(lb.get("roll_k", 1.0))
				ms["blows"].append({"t": t, "mv": mmv, "idx": mi, "share": took / whole, "top": mtop / whole, "hard": float(lb.get("hard", 1.0)), "fell": mfell})
				if OS.has_environment("WS_PROFILE_TRACE"):
					print("BOSSPROFILE trace %s %.2f landed (the %s) %s #%d (%.0f%%; x%.2f)" % [player, t, PAIR[kind], mmv, mi, took / whole * 100.0, float(lb.get("hard", 1.0))])
				if ms["group"] == null:
					ms["group"] = {"mv": [mmv], "took": 0.0, "top": 0.0, "fell": false}
					ms["groups"].append(ms["group"])
				ms["group"]["took"] += took / whole
				ms["group"]["top"] += mtop / whole
				ms["group"]["fell"] = ms["group"]["fell"] or mfell
				pl -= float(lb.get("dmg", 0.0))
				continue
			var on_act = act_now if act_now != null else prev_act
			# (floor 13's pair: a mark of his landing after its move, named for its move: hero.gd blow_log `fm`)
			var pk := _pair_mark(boss, on_act, lb) if (paired or kind == "censor" or kind == "princess" or kind == "prince" or kind == "moth" or kind == "gqueen" or kind == "gking" or kind == "wsboss") else ""
			var idx := 0
			if pk != "":
				idx = 1
				# (THE WARPED WORDSMITH: what he lays strikes again and again (a stomp's three rings, an orb's zaps, the floor burning
				# where a meteor fell): one move landing, a blow of it within a second of the one before)
				if kind == "wsboss" and t - float(ws_land.get(pk, -9.0)) <= 1.0:
					idx = 2
				else:
					landed_acts.append({})
				ws_land[pk] = t
			elif on_act != null:
				on_act["_pn"] = int(on_act.get("_pn", 0)) + 1
				idx = on_act["_pn"]
				if not landed_acts.any(func(x): return is_same(x, on_act)):
					landed_acts.append(on_act)
			else:
				landed_acts.append({})
			var mv := pk if pk != "" else _id_of(boss, on_act)
			if kind == "wsboss":
				ws_land[mv] = t
			if kind == "eye":
				# (his fight's own name for what struck: colossus.gd _handle keeps it)
				mv = str(boss.h2.a1.get("lastBy", ""))
				idx = 1
			if kind == "amalgam" and str(lb.get("mark", "")) != "":
				# (a skull of its rain, an arm out of the floor: named for what it is, whatever it is doing by then)
				mv = {"am_drop": "rain", "am_arm": "floorArms", "am_grasp": "floorArms"}.get(str(lb["mark"]), mv)
			var fell: bool = float(lb.get("dmg", 0.0)) >= pl - 0.01
			var top: float = took * float(lb.get("roll_k", 1.0))
			if boss.get("h2") != null and boss.h2.has_method("most_k"):
				top = minf(top, maxf(took, float(boss.h2.most_k()) * whole))
			blows.append({"t": t, "mv": mv, "idx": idx, "share": took / whole, "top": top / whole, "hard": float(lb.get("hard", 1.0)), "fell": fell})
			if OS.has_environment("WS_PROFILE_TRACE"):
				print("BOSSPROFILE trace %s %.2f landed %s #%d (%.0f%%; x%.2f) his act %s kitmv %s, held %.2f, dist %.2f, dangers %s" % [player, t, mv, idx, took / whole * 100.0,
					float(lb.get("hard", 1.0)), h._act, (str(h.kit.get("mv").get("id", "")) + "/q" + str(h.kit.get("queue").size()) if h.kit != null and h.kit.get("mv") != null else ""), h.held, h.world.distance_to(boss.world),
					str(dangers.map(func(x): return "%s born %.2f strike %.2f in %s" % [x["label"], x["born"], x["strike"], _inside(boss, x, h.world)]))])
			if group == null:
				group = {"mv": [mv], "took": 0.0, "top": 0.0, "fell": false}
				groups.append(group)
			group["took"] += took / whole
			group["top"] += top / whole
			group["fell"] = group["fell"] or fell
			if landed_acts.size() > n_landed0:
				var sa := _seen_as(boss, dangers)
				seen_n[sa] = int(seen_n[sa]) + 1
				if OS.has_environment("WS_PROFILE_TRACE"):
					print("BOSSPROFILE trace %s %.2f that one %s" % [player, t, sa])
			pl -= float(lb.get("dmg", 0.0))
		h.blow_log.clear()
		if act_now == null:
			group = null
		prev_act = act_now
		if ms["cur"] == null:
			ms["group"] = null
		ms["prev"] = ms["cur"]
		# (fallen, and up again: his life full at once from under half, no flask drunk)
		if h.life >= h.max_life - 0.5 and pl < h.max_life * 0.5 and not drank:
			falls += 1
			# (WS_FIRST_FALL=1: one life a fight, as in the game)
			if OS.has_environment("WS_FIRST_FALL"):
				break
		drank = false
		pl = h.life
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
			drank = true
		# (what he has laid on the floor since the last frame)
		for p in perils.list:
			if p.has("_pf"):
				continue
			p["_pf"] = true
			if m_on and is_same(p.get("src"), mate):
				# (FLOOR 13'S PAIR: what the other lays, his own warnings)
				_mark_danger(mate, p, t, dangers, ms["warned"])
				continue
			if not b_on:
				continue
			# (the Ossuary Amalgamation's skulls and floor arms carry its blow, not itself: read as its own)
			if p.get("src") == boss or p.get("of") == boss or (kind == "amalgam" and str(p["kind"]) in ["am_drop", "am_arm", "am_grasp"]):
				_mark_danger(boss, p, t, dangers, warned)
				if str(p["kind"]) == "warn":
					mark_t = t
		if kind == "warden" and boss.h2 == null:
			_warden_bolts(boss, t, dangers, warned)
		if kind == "cantor" and b_on and boss.h2 != null and "told" in boss.h2:
			for d in boss.h2.told:
				d["until"] = t + float(d["lasts"])
				_born(boss, d, t, dangers, warned)
			boss.h2.told.clear()
		elif b_on and boss.h2 != null and boss.h2.has_method("told_now"):
			for d in boss.h2.told_now():
				d["until"] = t + float(d["lasts"])
				_born(boss, d, t, dangers, warned)
		elif kind == "cantor":
			_cantor_copies(boss, t, dangers, warned)
		if m_on and mate.h2 != null and mate.h2.has_method("told_now"):
			# (FLOOR 13'S PAIR painted anew: the other's own)
			for d in mate.h2.told_now():
				d["until"] = t + float(d["lasts"])
				_born(mate, d, t, dangers, ms["warned"])
		if kind == "ratking":
			_ratking_words(boss, t, dangers, warned)
		if kind == "gking" and b_on:
			_kg_hush(boss, t, dangers, warned)
		if kind == "wsboss" and b_on:
			_ws_frame(boss, t, dangers, warned)
		if kind == "fleshmancer":
			# (the Fleshmancer's second fan of shards, read as it is drawn up: its aim is taken then, in the first one's gaps)
			for p in perils.list:
				if str(p["kind"]) == "fm_shards" and p.get("of") == boss and not is_nan(float(p["aim2"])) and not p.has("_pf2"):
					p["_pf2"] = true
					_fm_fan(boss, p, 1, t, dangers, warned)
		# (a danger kept while its move is: the move of the boss whose it is, `b`; his gone, it is gone)
		dangers = dangers.filter(func(x): return t < float(x["until"]) and (x.get("act") == null or (is_instance_valid(x.get("b", boss)) and not x.get("b", boss).dead and is_same(x["act"], _act(x.get("b", boss))))))
		# (the player's hands)
		# (what he goes for: the boss; the Drowned Eye's nearest tentacle his blows reach, or his body in phase 3; floor 13's pair the
		# nearer of the two)
		# (THE ONE WHO ONLY ROLLS, `--hands=roller`: check_ratking_deadly.gd; without end, round the boss, turned where a wall stops him; he never strikes)
		if only_rolls:
			h.auto_attack = false
			h.auto_whirl = false
			h.auto_dir = Vector2.ZERO
			if h.roll == null or not h.roll.busy():
				var o_: Vector2 = h.world - lead.world
				var w_: Vector2 = o_.orthogonal().normalized() * _round_k if o_.length() > 0.1 else Vector2(1, 0)
				w_ = (w_ + o_.normalized() * clampf((4.0 - o_.length()) * 0.25, -0.8, 0.8)).normalized()
				if h.roll != null and h.roll._end_of(h.world, w_, 2.0).distance_to(h.world) < 1.2:
					_round_k = -_round_k
					w_ = -w_
				h.auto_roll = h.world + w_ * 3.0
			continue
		var tg: Dictionary = _target(lead)
		var to: Vector2 = Vector2(tg["at"]) - h.world
		var dl := to.length()
		var tr: float = float(tg["r"])
		if stay.is_valid() and stay.call(lead):
			h._turn(to.normalized())
			h.auto_dir = Vector2.ZERO
			h.auto_attack = true
			h.auto_whirl = false
			continue
		if good and lead != null and is_instance_valid(lead) and lead.h2 != null and lead.h2.has_method("asks_swipe") and lead.h2.asks_swipe(h, REACT):
			# (held fast, a swipe alone frees him: the lobster's claw)
			h.auto_roll = h.world + Vector2(1.4, -1.4)
			evades += 1
			continue
		if good and _rolls_through(dangers, t):
			evades += 1
			continue
		var esc := _escape(lead, dangers, t) if good else {}
		if not esc.is_empty():
			# (the Brawler's combo, locked as it plays, let go as he starts to dodge: his R, "THE COMBO CANCELLED")
			if cls == "brawler" and h.kit != null and not (h.kit.mv.is_empty() and h.kit.queue.is_empty() and h.kit.globes.is_empty()) and not (not h.kit.mv.is_empty() and h.kit.mv.get("id") == "dodge"):
				h.auto_change = true
			dodging += dt
			h.auto_attack = false
			h.auto_whirl = false
			var way: Vector2 = esc["way"]
			# (how long till he is out: walking, and first the end of a swing he is in)
			var need: float = float(esc["dist"]) / PACE + (0.3 if h._act != "" else 0.0)
			# (not the Brawler's: his jump crouches first and is struck where he stands; he walks out)
			if need > float(esc["left"]) - 0.03 and EVADE_EVERY > 0.0 and t - last_evade >= EVADE_EVERY and h.held <= 0.0 and (cls != "brawler" or preload("res://scripts/swipe_hold.gd").on):
				# (with the swipe a roll, he rolls: a swipe is all his hand can make)
				if (preload("res://scripts/bare_film.gd").ON or preload("res://scripts/swipe_hold.gd").on) and h.roll != null:
					h.auto_roll = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
				else:
					h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
				last_evade = t
				evades += 1
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
			if OS.has_environment("WS_PROFILE_TRACE") and frame % 3 == 0:
				print("BOSSPROFILE trace %.2f dodging: at %s way %s dist %.2f left %.2f; his act %s, held %.2f, pace %.2f slow_t %.2f knock_t %.2f kit %s move %s channel %s" % [t, h.world, way, esc["dist"], esc["left"], h._act, h.held, h.walk_pace(), h._slow_t, h._knock_t, h.kit, (h.kit.move if h.kit != null else {}).keys(), (h.kit.channel if h.kit != null else {}).keys()])
			continue
		dodging = 0.0
		# (and says when he must get out of where he is, and which way: the Warden's gate)
		if good and is_instance_valid(lead) and lead.h2 != null and lead.h2.has_method("way_out"):
			var wo: Vector2 = lead.h2.way_out(h, REACT)
			if wo != Vector2.ZERO:
				h.auto_attack = false
				h.auto_whirl = false
				h.auto_dir = Iso.to_screen(wo.x, wo.y).normalized() if wo.length() > 0.01 else Vector2.ZERO
				continue
		if cls == "brawler":
			h.auto_change = false
		# (THE CARELESS PLAYER caught in a move of many blows, the whirl's chains: out after the fifth, as rule 3c counts it, and kept
		# out till it ends; a melee one walks back in when its last blow is marked (the ring), a ranged one stays out: part g)
		if not good and act_now != null and int(act_now.get("_pn", 0)) >= 5 and not is_same(act_now, out_of):
			out_of = act_now
			out_marks = t
		if out_of != null and not is_same(out_of, act_now):
			out_of = null
		if out_of != null:
			var marked: bool = melee and mark_t >= out_marks
			if not marked and dl < 4.6:
				var aw: Vector2 = -to.normalized() if dl > 0.01 else -lead.face
				h.auto_dir = Iso.to_screen(aw.x, aw.y).normalized()
				h.auto_attack = false
				h.auto_whirl = false
				continue
		if dl > 0.01:
			h._turn(to.normalized())
		if steer.is_valid():
			var sw: Vector2 = steer.call(lead)
			if sw != Vector2.ZERO:
				h.auto_dir = Iso.to_screen(sw.x, sw.y).normalized() if sw != Vector2.INF else Vector2.ZERO
				h.auto_attack = dl <= reach + tr + 2.0 and not RUNS
				h.auto_whirl = SECONDS and not RUNS and dl <= reach + tr + 1.0 and Engine.get_process_frames() % 120 < 24
				continue
		var go := dl > reach + tr
		var held_off := false
		if good:
			# (never back into what is still to strike: not a step nearer, nor a swing that would carry him into it)
			var nxt: Vector2 = h.world + to.normalized() * 0.6
			for x in dangers:
				if not x.has("roll") and t >= float(x.get("seen", x["born"])) + REACT and _inside(lead, x, nxt):
					held_off = true
		if go and not held_off:
			var wd := to.normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
		elif KEEP > 0.0 and dl < KEEP - 1.0 and boss.mgr.clear(h.world.x - to.normalized().x * 0.6, h.world.y - to.normalized().y * 0.6, 0.3):
			h.auto_dir = -Iso.to_screen(to.normalized().x, to.normalized().y).normalized()
		else:
			h.auto_dir = Vector2.ZERO
			# (a film: he does not stand between him and us, but beside him: round to the nearer side, shooting as he goes)
			if preload("res://scripts/bare_film.gd").ON and good and not melee and dl > 1.5:
				var off_ := -to.normalized()
				var side_ := Vector2(1, -1).normalized() * (1.0 if off_.dot(Vector2(1, -1)) >= 0.0 else -1.0)
				var a_ := off_.angle_to(side_)
				var w_ := off_.rotated(signf(a_) * PI / 2.0)
				if absf(a_) > 0.45 and boss.mgr.clear(h.world.x + w_.x * 0.7, h.world.y + w_.y * 0.7, 0.3) and not dangers.any(func(x): return _inside(lead, x, h.world + w_ * 0.8)):
					h.auto_dir = Iso.to_screen(w_.x, w_.y).normalized()
		# (the good player swings only with the boss in his reach, and not on the edge of what is coming)
		var swing: bool = (not good or (dl <= reach + tr + 0.3 and not (held_off and melee))) and bool(tg.get("real", true))
		h.auto_attack = swing
		h.auto_whirl = swing and (not str(h.cls) in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24) and _may_whirl(t, swing)
		# (the Tinkerer's big shot held till it is full and let go, as she is played; let go at once it was three tenths of one)
		if h.cls == "tinkerer" and h.kit != null and not h.kit.TK.TINK_TURRETS:
			h.kit.hold_auto = swing and h.kit.golems.any(func(g): return g["act"] == "charge" and float(g["act_t"]) < 1.0)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	h.practice = false
	M.practice = was_practice
	h.blow_log = null
	if M._touch != null:
		M._touch.on = touch_was
	var mins := maxf(t, 1.0) / 60.0
	# (floor 13's pair: each a minute of his own life in the fight)
	if paired:
		mins = maxf(alive_t, 1.0) / 60.0
	var won: bool = _all_down(boss, mate, paired)
	# (how much of his life is left, his mate's with it)
	var left := 0.0
	for x in [boss, mate]:
		if x != null and is_instance_valid(x) and not x.dead:
			left += float(x.life) / maxf(1.0, float(x.max_life)) / (2.0 if paired else 1.0)
	var rec := {"left": left, "cls": cls, "player": player, "won": won, "t": t, "falls": falls, "flasks": flasks, "evades": evades,
		"begun": begun / mins, "begun_ids": begun_ids, "chained": chained_on, "warned": warned, "dodge_n": warned.size() / mins,
		"hits": landed_acts.size() / mins, "blows": blows, "groups": groups, "whole": whole, "life": b_life,
		"basic": "slam" if kind == "eye" else ("wsboss:charge" if kind == "wsboss" else b_basic), "aside": _aside.duplicate(), "aside_n": _aside.size() / mins,
		"hit_fit": int(seen_n["fit"]) / mins, "hit_quick": int(seen_n["quick"]) / mins, "hit_none": int(seen_n["none"]) / mins}
	_put("  %-5s %-8s %-8s %s in %3.0f s (his life %d); falls %d, flasks %d, evades %d; moves begun %4.1f a minute (%d chained on), to dodge %4.1f a minute; landed %4.1f moves a minute (%d blows); his words: %s" % [
		"ON" if Fear.BOSS_FEAR else "OFF", player, cls, "won" if won else "NOT WON", t, b_life, falls, flasks, evades,
		rec["begun"], chained_on, rec["dodge_n"], rec["hits"], blows.size(), b_words])
	if paired:
		var mm := maxf(float(ms["alive"]), 1.0) / 60.0
		rec["mate"] = {"cls": cls, "player": player, "won": won, "t": t, "falls": falls, "flasks": flasks, "evades": evades,
			"begun": int(ms["begun"]) / mm, "begun_ids": ms["ids"], "chained": ms["chained"], "warned": ms["warned"], "dodge_n": ms["warned"].size() / mm,
			"hits": ms["landed"].size() / mm, "blows": ms["blows"], "groups": ms["groups"], "whole": whole, "life": m_life, "basic": m_basic}
		_put("        the %s beside him: alive %3.0f s of it (his life %d), he %3.0f s; moves begun %4.1f a minute, to dodge %4.1f; landed %4.1f moves a minute (%d blows); his words: %s" % [
			PAIR[kind], float(ms["alive"]), m_life, alive_t, rec["mate"]["begun"], rec["mate"]["dodge_n"], rec["mate"]["hits"], ms["blows"].size(), m_words])
	return rec


## The boss of this fight: the floor's boss; a side boss (SIDE), the first of his kind on the floor; floor 13's pair (PAIR), the
## one of the two named (the floor's boss is the Scraper: `--boss=quill` films the Quill).
func _boss_of():
	if not kind in SIDE:
		var fb = M._d_boss()
		if fb == null or str(fb.kind) == kind or not PAIR.has(kind):
			return fb
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and str(m.kind) == kind:
			return m
	return null


## Whether the fight is over: he is down (fallen, or gone from the floor), and floor 13's other of the pair with him.
static func _all_down(boss, mate, paired: bool) -> bool:
	var b_down: bool = not is_instance_valid(boss) or boss.dead
	return b_down and (not paired or not is_instance_valid(mate) or mate.dead)


## (FLOOR 13'S PAIR) A blow of a mark of his that lands after its move (the Quill's ink lines, their ultimate's strip): its move's
## id, by the name the mark carries (hero.gd blow_log `fm`); "" if it is the move he is making, or carries none.
static func _pair_mark(b, on_act, lb: Dictionary) -> String:
	var fm := str(lb.get("fm", ""))
	if fm == "" or not is_instance_valid(b):
		return ""
	var id := "%s:%s" % [b.kind, fm]
	return "" if on_act != null and _id_of(b, on_act) == id else id


## His first move that is not brought by the rules: his basic blow's.
static func _basic_id(boss) -> String:
	for a in _acts(boss):
		if not a.get("forced", false):
			return str(a["id"])
	return ""


# --- WHAT THE GOOD PLAYER READS AS COMING ---

## Whether his `danger` is asked for a place (the Crier's and the Rat King's new fights, whose own checks do), not for a move.
func _of_a_place(his) -> bool:
	for q in his.get_method_list():
		if str(q["name"]) == "danger":
			return (q["args"] as Array).size() > 1 and int(q["args"][1]["type"]) == TYPE_VECTOR2
	return false


## A move of his begun: what it will strike, as a player reads it from his start.
func _act_danger(boss, act, t: float, dangers: Array, warned: Array) -> void:
	# (one that tells his dangers himself: `told`)
	# (not the Warden wearing the prison: his `told` is a list of what he did, for the count; read as the others', he was never dodged at all)
	if boss.h2 != null and "told" in boss.h2 and not boss.h2.has_method("danger"):
		return
	var A := _acts(boss)
	var i := int(act.get("i", -1))
	if i < 0 or i >= A.size():
		return
	# (one whose own rules say what is coming, each as a player reads it: the Warden wearing the prison, act1/warden_anew.gd)
	if boss.h2 != null and boss.h2.has_method("danger") and not _of_a_place(boss.h2):
		for x in boss.h2.danger(boss, act, h):
			x["until"] = t + float(x["until"])
			_born(boss, x, t, dangers, warned)
		return
	var a: Dictionary = A[i]
	var id := str(a["id"])
	var rate := float(act.get("rate", 1.0))
	var d := {}
	if PAIR.has(str(boss.kind)):
		# (FLOOR 13'S PAIR, each turned no more once a move is begun (act1.gd start_act), each read from his start to its blow as
		# act2/scraper.gd and quill.gd strike. The Scraper's snap the ring where its claw shuts (3.4 tiles before it, 0.3 to its
		# right); its scour the fan before it (4 tiles, 82 degrees either side), struck as a claw comes across from its edge to its
		# middle; its rush the lane behind it (7.4 tiles back, 1.3 either side), struck as it shoots back; their ultimate's strip,
		# from its start, the box it scrapes (3 to 9 tiles before it, 0.85 either side), struck as the burst runs back along it
		# once the Quill has written it to its end. The Quill's stab the ring before it (2.4 tiles); its ink lines read as each is
		# laid (_mark_danger); its flights, landing, writing and swoop strike nothing)
		var e := SR.HERO_R * 0.5 + PAD
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		# (painted anew they fight otherwise, and say themselves what is coming: act2/pair/duet.gd born_now)
		if boss.h2.has_method("told_now"):
			return
		match id:
			"scraper:snap":
				d = {"shape": "circle", "c": SR.ahead(at, f, SR.SNAP_AT.x, SR.SNAP_AT.y), "r": SR.SNAP_R + e, "len": SR.SNAP_HIT / rate,
					"until": t + (SR.SNAP_HIT + 0.05) / rate}
			"scraper:scour":
				var half := deg_to_rad(SR.SCOUR_HALF)
				d = {"shape": "sector", "at": at, "face": f, "hand": 1, "r": SR.SCOUR_REACH + e, "b0": -half - 0.1, "b1": half + 0.1,
					"len": float(SR.SCOUR["sweep"][0]) / rate, "until": t + (float(SR.SCOUR["sweep"][1]) + 0.05) / rate}
			"scraper:rush":
				d = {"shape": "lane", "at": at, "face": -f, "hand": 1, "f0": -e, "f1": SR.RUSH_LANE + e, "l0": -SR.RUSH_HALF - e, "l1": SR.RUSH_HALF + e,
					"len": float(SR.RUSH["go"]) / rate, "until": t + (float(SR.RUSH["stop"]) + 0.05) / rate}
			"scraper:strip":
				# (the Quill waits at its far end: it swoops as the strip is `start` in, writes it to its end, and it bursts after)
				var pre: float = float(SR.COMBO["start"]) / rate + float(QL.SWOOP["stop"]) / QL.COMBO_RATE + SR.STRIP_BURST_AFTER / float(SR.COMBO["rate"])
				var run: float = (SR.STRIP_BURST_RUN + SR.STRIP_BURST_FOR) / float(SR.COMBO["rate"])
				d = {"shape": "lane", "at": at, "face": f, "hand": 1, "f0": SR.STRIP_FROM - e, "f1": SR.STRIP_FROM + SR.STRIP_TILES + e,
					"l0": -SR.STRIP_HALF - e, "l1": SR.STRIP_HALF + e, "len": pre, "until": t + pre + run + 0.05}
			"quill:stab":
				d = {"shape": "circle", "c": at + f * QL.STAB_AT, "r": QL.STAB_R + e, "len": QL.STAB_HIT / rate, "until": t + (QL.STAB_HIT + 0.05) / rate}
			_:
				return
		d["label"] = id
		_born(boss, d, t, dangers, warned)
		return
	if kind == "chained":
		match id:
			"lash":
				d = {"shape": "lane", "at": boss.world, "face": boss.face, "hand": int(act.get("hand", 0)), "f0": -0.5, "f1": 4.5, "l0": -1.7, "l1": 0.9,
					"len": Chained.LASH_HITS[0] / rate, "until": t + (Chained.LASH_HITS[1] + 0.05) / rate}
			"breakL", "breakBall":
				d = {"shape": "circle", "c": boss.world, "r": Chained.SNAP["r"] + PAD, "len": Chained.SNAP["at"] / rate, "until": t + (Chained.SNAP["at"] + 0.1) / rate}
			_:
				# (the whirl's from its gathering mark, the hook's and the ball's from their line and their mark)
				return
	elif kind == "headsman":
		# (THE HEADSMAN, as a player reads each move from his start; he is turned no more till it is over, so where it strikes is
		# known then: headsman.gd _acting)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		match id:
			"lunge":
				# (the blade round low before him, at 3.7 tiles, from his right to his left)
				d = {"shape": "sector", "at": at, "face": f, "hand": hand, "r": Headsman.LUNGE["reach"] + PAD, "b0": Headsman.LUNGE["from"] - 0.15,
					"b1": Headsman.LUNGE["to"] + 0.15, "len": float(a["hit"]) / rate, "until": t + (float(a["hit"]) + 0.05) / rate}
			"flurry":
				# (his three darts: each cut's circle where it falls, read as one; it strikes from the first cut to the last)
				var cs: Array = []
				for c in Headsman.FLURRY["cuts"]:
					cs.append(Headsman.beside(at, f, hand, c[1], c[2]))
				var cuts: Array = Headsman.FLURRY["cuts"]
				d = {"shape": "circles", "cs": cs, "r": Headsman.FLURRY["r"] + PAD, "len": float(cuts[0][0]) / rate,
					"until": t + (float(cuts[cuts.size() - 1][0]) + 0.05) / rate}
			"wheel":
				# (the axe spun before him as he drives on: a lane from where it starts to where it stops, as wide as it is)
				var W: Dictionary = Headsman.WHEEL
				d = {"shape": "lane", "at": at, "face": f, "hand": hand, "f0": W["ahead"] - W["r"] - PAD, "f1": W["ahead"] + W["drive"] + W["r"] + PAD,
					"l0": -W["r"] - PAD, "l1": W["r"] + PAD, "len": float(a["hit"]) / rate, "until": t + (W["stop"] + 0.05) / rate}
			_:
				# (the dashes strike nothing; the vault from its mark)
				return
	elif kind == "amalgam":
		# (THE OSSUARY AMALGAMATION, turned no more once a move is begun: its fan's dozen arm lines, marked at 0.1 s and landing at
		# its blow; devour's cone, marked at 0.5 s, raking him to its maw from 1.27 s and biting there; the rain's skulls and the
		# floor's arms read from their marks as they are laid; its bursting strikes nothing)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		match id:
			"fan":
				d = {"shape": "fn", "fn": _am_fan.bind(at, f, hand), "show": float(Amalgam.FAN["mark"]) / rate,
					"len": (float(a["hit"]) - float(Amalgam.FAN["mark"])) / rate, "until": t + (float(a["hit"]) + 0.05) / rate}
			"devour":
				var D: Dictionary = Amalgam.DEVOUR
				d = {"shape": "fn", "fn": _am_devour.bind(at, f, hand), "show": float(D["warn"]) / rate,
					"len": (float(D["rake"]) - float(D["warn"])) / rate, "until": t + (float(D["bite"]) + 0.05) / rate}
			_:
				return
	elif kind == "stag":
		# (THE HOLLOW STAG: his gore the sweep before him, 150 degrees across, to 3.0 tiles, from his start to its blow; his charge
		# from its lane, the wood closing from its new edge; his stare's knock and his bellow strike nothing)
		match id:
			"stag:gore":
				var half := deg_to_rad(float(Stag.GORE9["arc"]) / 2.0)
				d = {"shape": "sector", "at": boss.world, "face": boss.face, "hand": 1, "r": float(Stag.GORE9["reach"]) + PAD, "b0": -half - 0.15, "b1": half + 0.15,
					"len": float(Stag.GORE9["hit"]) / rate, "until": t + (float(Stag.GORE9["hit"]) + 0.05) / rate}
			_:
				return
	elif kind == "fleshmancer":
		# (THE FLESHMANCER: all he does is read from what he sends out, as it is laid: _mark_danger)
		return
	elif kind in SIDE:
		# (FLOOR 9'S SIDE BOSSES, squared to one of four ways as a move begins (f9_boss.gd begin) and every blow reckoned from where
		# he stood then, in that frame: each read from his start to its blow as warchief.gd and mistwolf.gd strike. The Chieftain's
		# smash the ring where his club lands and the line under it; his slam the crack's lane; his rush the lane he runs; his war cry
		# the ring round him. The Wolf's bite its ring and the line under its jaws; its claw's arc (three rakes); its lunge the lane
		# it goes through; its cloud the round of its claws. The howl strikes nothing (its wolves are its own))
		# (THE CHIEFTAIN PAINTED ANEW, his new fight: act1/chief_anew_fight.gd; each read as it is seen, from where he is now)
		if kind == "warchief" and boss.h2.fight != null and not id in ["warchief:slam", "warchief:rush"]:
			var F = boss.h2.fight
			match id:
				"warchief:swipe":
					_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return F.reaches(q, PAD), "len": 0.5, "until": t + 0.64, "act": act, "label": id}, t, dangers, warned)
				"warchief:hill", "warchief:fury":
					_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return F.rolls_over(q, PAD), "len": 0.7, "until": t + 3.0, "act": act, "label": id}, t, dangers, warned)
				"warchief:uproot":
					_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return F.lands_on(q, PAD), "len": 1.2, "until": t + 9.0, "act": act, "label": id}, t, dangers, warned)
			return
		var p: Dictionary = boss.h2.act_peril()
		if p.is_empty():
			return
		var o := Vector2(p["x"], p["y"])
		var k := int(p["a"])
		var r := float(boss.r)
		match id:
			"warchief:smash":
				d = {"shape": "fn", "fn": _wc_smash.bind(o, k), "len": float(a["hit"]) / rate, "until": t + (float(a["hit"]) + 0.05) / rate}
			"warchief:slam":
				d = {"shape": "fn", "fn": _wc_slam.bind(o, k), "len": float(a["hit"]) / rate, "until": t + (float(a["hit"]) + float(WC.CRACK["runs"]) + 0.2) / rate}
			"warchief:rush":
				d = {"shape": "fn", "fn": _f9_lane.bind(o, k, WC.tiles(178.0, WC.CK) + r, r, WC.rush_half(r)), "len": 1.15 / rate, "until": t + 1.55 / rate}
			"warchief:warcry":
				d = {"shape": "circle", "c": boss.world, "r": WC.tiles(WC.roar_ring(), WC.CK) + WC.HERO_R + PAD, "len": float(a["hit"]) / rate, "until": t + (float(a["hit"]) + 0.05) / rate}
			"mistwolf:bite":
				d = {"shape": "fn", "fn": _mw_bite.bind(o, k), "len": float(a["hit"]) / rate, "until": t + (float(a["hit"]) + 0.05) / rate}
			"mistwolf:claw":
				d = {"shape": "fn", "fn": _mw_claw.bind(o, k), "len": float(MW.RAKES[0]) / rate, "until": t + (float(MW.RAKES[2]) + 0.05) / rate}
			"mistwolf:lunge":
				d = {"shape": "fn", "fn": _f9_lane.bind(o, k, MW.tiles(200.0, MW.WK) + r, r), "len": 0.7 / rate, "until": t + 0.95 / rate}
			"mistwolf:cloud":
				var hurts: Array = MW.CLOUD["hurts"]
				d = {"shape": "fn", "fn": _mw_cloud.bind(o, k), "len": float(hurts[0]) / rate, "until": t + (float(hurts[hurts.size() - 1]) + 0.05) / rate}
			_:
				return
	elif kind == "cantor":
		# (THE CANTOR, turned no more once a move is begun: his staff strike the lane to where his bell comes down and, a beat later,
		# its echo round that spot, read as one from his start; his shout the wave out before him and back, from his start; his
		# copies and his rockfall strike nothing themselves: their rocks and the copies' moves are read as they come, _mark_danger
		# and _cantor_copies)
		var s := CN.singer(boss.world, boss.face, int(act.get("hand", 0)))
		match id:
			"cantor:strike":
				d = {"shape": "fn", "fn": _cn_strike.bind(s), "len": 1.0 / rate, "until": t + (1.0 + float(CN.STRIKE["echo"]) + 0.05) / rate}
			"cantor:shout":
				d = {"shape": "fn", "fn": _cn_shout.bind(s), "len": 1.0 / rate, "until": t + (float(CN.SHOUT["back"]) + float(CN.SHOUT["out"]) + 0.05) / rate}
			_:
				return
	elif kind == "queen":
		# (THE CARRION QUEEN, turned no more once a move is begun (act1.gd start_act), each read from her start to its blow: her rake
		# the wedge before her (0.2 to 3.4 tiles, widening); her gust the cone before her to 7 tiles; her dive the ring 4 tiles
		# before her and her line to it. Her call and her Eclipse strike nothing themselves (her flock's dives in its dark are read
		# from their lines: _mark_danger); her flight home at the last of her life is not read)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hit := float(a["hit"])
		match id:
			"queen:rake":
				d = {"shape": "fn", "fn": _qn_rake.bind(at, f), "len": hit / rate, "until": t + (hit + 0.05) / rate}
			"queen:gust":
				d = {"shape": "fn", "fn": _qn_gust.bind(at, f), "len": hit / rate, "until": t + (hit + 0.05) / rate}
			"queen:dive":
				d = {"shape": "fn", "fn": _qn_dive.bind(at, f), "len": hit / rate, "until": t + (hit + 0.05) / rate}
			"queen:drop", "queen:home":
				# (PAINTED ANEW, her switch: her drop, read from the moment her shadow stands still: all round it)
				if not QN.Anew2.QUEEN_ANEW:
					return
				d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(boss.world) <= QN.Anew2.R + PAD, "show": (hit - QN.Anew2.STILL) / rate, "len": QN.Anew2.STILL / rate, "until": t + (hit + 0.05) / rate}
			_:
				return
	elif kind == "crier":
		# (THE CRIER: all he does is read from what he lays, as it is laid (_mark_danger): each toll's mark, the shout's walls and
		# fronts, the decree's lane; his crowd strikes nothing itself (the Hushed are his adds, as today))
		return
	elif kind == "ratking":
		# (THE RAT KING, turned no more once a move is begun: his bite the wedge before him (130 degrees, 0.6 to 3.4 tiles), marked from
		# his start to its snap; his roll the lane he runs down from where he curls (as wide as the ball, to where it stops) and the
		# ring where he bursts open, from its lane's mark to the ball's setting off; his unknotting the ring round him, from his start to
		# its burst. His stolen word is read as its line is locked, his swarm as it streams (_ratking_words, _mark_danger))
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hit := float(a["hit"])
		match id:
			"ratking:bite":
				var half := deg_to_rad(float(RK.BITE9["arc"]) / 2.0)
				d = {"shape": "sector", "at": at, "face": f, "hand": 1, "r": float(RK.BITE9["reach"]) + RK.HERO_R * 0.5 + PAD, "b0": -half - 0.1, "b1": half + 0.1,
					"len": hit / rate, "until": t + (hit + 0.05) / rate}
			"ratking:roll":
				var run: float = minf(float(boss.h2.a1.get("run", RK.roll9_along(RK.ROLL9["stop"]))), RK.roll9_along(RK.ROLL9["stop"]))
				d = {"shape": "fn", "fn": _rk_roll.bind(at, f, run), "len": float(RK.ROLL9["strike"][0]) / rate, "until": t + (float(RK.ROLL9["stop"]) + 0.05) / rate}
			"ratking:unknot":
				d = {"shape": "circle", "c": at, "r": float(RK.UNKNOT9["ring"]) + RK.HERO_R * 0.5 + PAD, "len": hit / rate, "until": t + (hit + 0.05) / rate}
			_:
				return
	elif kind == "physician":
		# (THE PHYSICIAN, turned no more once a move is begun (act1.gd start_act): his rap the line before him and the star where
		# his ferrule cracks the boards (physician.gd rap_strikes), read from its marks (shown as the cane is held up, act2/
		# ph_marks.gd) to its blow; his draw the lunge's lane (draw_strikes), from its marks to the lunge. His operation is read
		# from its field as it is locked (_mark_danger); his diagnosis and his rounds strike nothing (his rounds' rings hush; the
		# patients he raises are his crowd, as today))
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		if not boss.h2.has_method("size_of"):
			# (his new fight has moves of its own, ph_fight.gd: not told here)
			return
		match id:
			"physician:rap":
				var show: float = (float(PH.RAP9_HOLD[0]) - 0.15) / rate
				d = {"shape": "fn", "fn": _ph_rap.bind(at, f, hand, boss.h2.size_of(boss, "rap", "r", float(PH.RAP["r"]))), "show": show, "len": PH.RAP9_HIT / rate - show,
					"until": t + (PH.RAP9_HIT + 0.05) / rate}
			"physician:draw":
				var show: float = (float(PH.DRAW9_HOLD[0]) - 0.2) / rate
				d = {"shape": "fn", "fn": _ph_draw.bind(at, f, hand, boss.h2.size_of(boss, "draw", "to", float(PH.LUNGE["to"])),
					boss.h2.size_of(boss, "draw", "half", float(PH.LUNGE["half"]))), "show": show, "len": PH.DRAW9_HIT / rate - show,
					"until": t + (PH.DRAW9_HIT + 0.05) / rate}
			_:
				return
	elif kind == "censor":
		# (THE CENSOR, turned no more once a move is begun (act1.gd start_act; the second Strike-Through of a row turned by his
		# start, before this reads it): his slash the arc before him, from his start to its blow (no mark: his wind-up); Strike-
		# Through the brush's line and the line of ink run out from its point to the first wall, from its aim (`warn`) to its
		# thrust and on while the line runs (16 tiles a second). His Redaction is read from its bars as they are marked
		# (_mark_danger); his Hush strikes nothing)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		var e: float = CE.HERO_R * 0.5 + PAD
		match id:
			"censor:slash":
				var hit := float(a["hit"])
				d = {"shape": "fn", "fn": _ce_slash.bind(at, f, hand), "len": hit / rate, "until": t + (hit + 0.05) / rate}
			"censor:strike":
				var S: Dictionary = CE.STRIKE
				var o: Vector2 = CE.strike_from(boss, hand)
				var far := float(act.get("a", S["point"].x))
				var show: float = float(S["warn"][0]) / rate
				var hit: float = float(S["hit"]) / rate
				var sh: float = boss.h2.size_of(boss, "strike", "half", float(S["half"]))
				d = {"shape": "lane", "at": o, "face": f, "hand": hand, "f0": 0.3 - PAD, "f1": far + PAD, "l0": -sh - e,
					"l1": sh + e, "show": show, "len": hit - show,
					"until": t + hit + maxf(0.0, far - float(S["point"].x)) / float(S["speed"]) + 0.1}
			_:
				return
	elif kind == "princess":
		# (THE PRINCESS, turned no more once a move is begun (act1.gd start_act): her lash the wedge before her as princess.gd in_lash
		# strikes it, from its wedge on the floor (act3/pr_marks.gd, 0.25 s of her move's clock) to its blow; her Vow the ring round
		# her (she stands as she makes it), from her start to its burst (no mark: her wind-up); her steed's leaps the ring where its
		# forehooves come down, read from the act each frame (the leap at him takes where he stands as it springs), from its ring to
		# their landing. Her snare and the Eleven are read from their marks (_mark_danger); her steed forming and fading strikes nothing)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		var e: float = PR.HERO_R * 0.5 + PAD
		match id:
			"princess:lash":
				var hit := float(PR.LASH["hit"])
				var show: float = 0.25 / rate
				var reach: float = boss.h2.size_of(boss, "lash", "reach", -1.0)
				var wide: float = boss.h2.size_of(boss, "lash", "wide", -1.0)
				d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return PR.in_lash(at, f, hand, q, e, reach, wide), "show": show, "len": hit / rate - show,
					"until": t + (hit + 0.05) / rate}
			"princess:vow":
				var hit := float(PR.VOW["hit"])
				d = {"shape": "circle", "c": at, "r": float(PR.VOW["r"]) + PAD, "len": hit / rate, "until": t + (hit + 0.05) / rate}
			"princess:leap":
				var R: Dictionary = PR.RIDE
				var from: float = (float(R["spring"]) if int(act.get("a", 0)) == 1 else 0.0) / rate
				var rr: float = boss.h2.size_of(boss, "leap", "r", float(R["r"])) + e
				d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(PR.hoof_at(boss.face, Vector2(act["x"], act["y"]))) <= rr,
					"show": from, "len": float(R["hit"]) / rate - from, "until": t + (float(R["hit"]) + 0.05) / rate, "act": act}
			_:
				return
	elif kind == "prince":
		# (THE PRINCE, turned no more once a move is begun (act1.gd start_act): his thrust the line before him as prince.gd strikes
		# it (no body's width on it), from its line on the floor (act3/marks16.gd, 0.25 s of his move's clock) to its lunge; his masks
		# the five ways of their fan from where he stands (fx.json pc_ways), each a mask's reach either side out to 12 tiles, from
		# their ways on the floor to the mask of his way passing him (15 tiles a second, on his move's clock). The dance and Midnight
		# are read from their marks (_mark_danger); his darts and his waltz strike nothing)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		match id:
			"prince:thrust":
				var hit := float(PC.THRUST["hit"])
				var show: float = (float(PC.THRUST["warn"][0]) - 0.2) / rate
				var reach: float = boss.h2.size_of(boss, "thrust", "reach", float(PC.THRUST["reach"]))
				var half: float = boss.h2.size_of(boss, "thrust", "half", float(PC.THRUST["half"]))
				d = {"shape": "lane", "at": at, "face": f, "hand": hand, "f0": -0.3 - PAD, "f1": reach + PAD, "l0": -half - PAD, "l1": half + PAD,
					"show": show, "len": hit / rate - show, "until": t + (hit + 0.05) / rate}
			"prince:masks":
				var hit := float(PC.MASKS["hit"])
				var show: float = (float(PC.MASKS["warn"][0]) - 0.2) / rate
				var mr: float = boss.h2.size_of(boss, "masks", "r", float(PC.MASKS["hit_r"])) + PAD
				var ways: Array = boss.mgr.perils._fx["tables"].get("pc_ways", [])
				var sp: float = float(PC.MASKS["reach"]) / float(PC.MASKS["flight"])
				var fly: float = minf(h.world.distance_to(at), float(PC.MASKS["reach"])) / (sp * rate)
				d = {"shape": "fn", "fn": _pc_masks.bind(at, f, ways, mr), "show": show, "len": hit / rate - show + fly,
					"until": t + (hit + float(PC.MASKS["flight"])) / rate + 0.1}
			_:
				return
	elif kind == "moth":
		# (THE MOTH, turned to her picture's way as a move is begun (moth.gd start), and no more: her ghost wing the cone before her
		# as moth.gd in_gust strikes it (its width and length her profile's), from its cone on the floor (act3/marks16.gd, 0.25 s
		# of her move's clock) to its blow; her Eclipse her shadow cast at him (moth_paint.gd in_eclipse, its size her profile's),
		# from its edge's warning (0.3 s of her move's clock, her entry's "eyes.mark") to its blow; her phantoms their three lanes
		# (their width her profile's), from their marks (0.3 s, "swarm.mark") to the phantom of the lane he stands in passing him
		# (on her move's clock, her switch on); on the book, the Unwriting's ring rolling out over the whole top, from her rearing
		# (its mark) to the ring passing under him (not walked out of: his evade through it). HER HUSH, the dust she lays before
		# her (and sheds over him, _mark_danger), is dodged from its mark and counted apart: ground that bites again and again,
		# not her blow. Her flight to the book and her coming down on it strike nothing)
		var at: Vector2 = boss.world
		var A1: Dictionary = boss.h2.a1
		var wf := Vector2(float(A1.get("wx", boss.face.x)), float(A1.get("wy", boss.face.y)))
		var aim := Vector2(float(A1.get("ax", wf.x)), float(A1.get("ay", wf.y)))
		var mv: Dictionary = MO.D()["moves"]
		var hit := float(a["hit"])
		match id:
			"moth:buffet":
				var C: Dictionary = MO.D()["cone"]
				var deg: float = boss.h2.size_of(boss, "buffet", "deg", float(C["deg"]))
				var tiles: float = boss.h2.size_of(boss, "buffet", "tiles", float(C["tiles"]))
				var show: float = boss.h2.size_of(boss, "buffet", "mark", float(mv["buffet"]["warn"][0]) - 0.2) / rate
				d = {"shape": "fn", "fn": _mo_gust.bind(at, wf, deg, tiles), "show": show, "len": hit / rate - show, "until": t + (hit + 0.05) / rate}
			"moth:eyes":
				var es: float = boss.h2.size_of(boss, "eyes", "size", 1.0)
				var show: float = boss.h2.size_of(boss, "eyes", "mark", float(MO.D()["eclipse"]["warn"])) / rate
				d = {"shape": "fn", "fn": _mo_eclipse.bind(at, aim, es), "show": show, "len": hit / rate - show, "until": t + (hit + 0.05) / rate}
			"moth:swarm":
				var PH: Dictionary = MO.D()["phantoms"]
				var half: float = boss.h2.size_of(boss, "swarm", "half", float(PH["half"]))
				var show: float = boss.h2.size_of(boss, "swarm", "mark", float(PH["warn"])) / rate
				var tl: float = _mo_lane_left(at, aim, half, h.world)
				var end: float = float(PH["hit"]) + float(PH["apart"]) * (int(PH["n"]) - 1) + float(PH["long"]) / float(PH["speed"])
				d = {"shape": "fn", "fn": _mo_lanes.bind(at, aim, half), "show": show, "len": (hit + maxf(0.0, tl)) / rate - show,
					"until": t + end / rate + 0.1}
			"moth:dust":
				var show: float = (float(mv["dust"]["warn"][0]) - 0.2) / rate
				var L: float = float(MO.D()["cloudLong"]) - float(MO.D()["cloudFx"]["fade"]) * 0.5
				d = {"shape": "circle", "c": MO.cloud_at(at, wf), "r": float(MO.D()["cloud"]["tiles"]) / 2.0 + PAD, "show": show,
					"len": hit / rate - show + 1.4, "until": t + hit / rate + L, "aside": true}
			"moth:beat":
				var show: float = (float(mv["beat"]["warn"][0]) - 0.2) / rate
				var bw: float = boss.h2.size_of(boss, "beat", "wide", float(MO.T("beat")["wide"]))
				var reach: float = maxf(0.0, h.world.distance_to(at) - bw)
				d = {"shape": "fn", "fn": _mo_wave.bind(boss, act, bw), "show": show, "len": (hit + _mo_ring_t(reach)) / rate - show,
					"until": t + (hit + float(MO.D()["waveFx"]["reach"]) + 0.1) / rate, "act": act, "left_fn": _mo_wave_left.bind(boss, act, bw)}
	elif kind == "gqueen":
		# (THE QUEEN, turned no more once a move is begun (act1.gd start_act); she walks not in it (the comb's stab carries her on
		# only as it ends) but is shoved about by a hero pressed against her, so each fan is read round where she is: her comb the
		# fan before her as gqueen.gd strikes it, from its fan on the floor (act3/marks16.gd, 0.16 s of her move's clock, or her
		# profile's "comb.mark") to the stab; out of her glass (turned to him) the stab's fan, from its mark (0.18 s, or "out.mark") to
		# the stab; Shatter's lanes across her hall (gqueen.gd in_lane, as wide as her profile's), from their lighting (0.3 s) to the
		# glass flying across them. Her glass, her reflections, the ring rising and her stun strike nothing; the ring's glass is read
		# from its mark (_mark_danger))
		var f: Vector2 = boss.face
		match id:
			"gqueen:comb":
				var hit := float(GQ.COMB["hit"])
				var show: float = boss.h2.size_of(boss, "comb", "mark", float(GQ.COMB["warn"][0]) - 0.2) / rate
				var reach: float = boss.h2.size_of(boss, "comb", "reach", float(GQ.COMB["reach"]))
				var half: float = boss.h2.size_of(boss, "comb", "half", float(GQ.COMB["half"]))
				d = {"shape": "fn", "fn": _gq_fan.bind(boss, f, reach + PAD, half + 0.1), "show": show, "len": hit / rate - show,
					"until": t + (hit + 0.05) / rate}
			"gqueen:out":
				var hit := float(GQ.QN_OUT["hit"])
				var show: float = boss.h2.size_of(boss, "out", "mark", float(GQ.QN_OUT["warn"][0]) - 0.2) / rate
				var reach: float = boss.h2.size_of(boss, "out", "reach", float(GQ.GLASS["reach"]))
				var half: float = boss.h2.size_of(boss, "out", "half", float(GQ.GLASS["half"]))
				d = {"shape": "fn", "fn": _gq_fan.bind(boss, f, reach + PAD, half + 0.1), "show": show, "len": hit / rate - show,
					"until": t + (hit + 0.05) / rate}
			"gqueen:shatter":
				var F := GQ.hall_frame(M)
				if F.is_empty():
					return
				var sh: float = boss.h2.size_of(boss, "shatter", "half", float(GQ.SHATTER["half"])) + PAD
				var show: float = (float(GQ.SHATTER["warn"][0]) - 0.2) / rate
				var strike: float = (float(GQ.SHATTER["hit"]) + float(GQ.SHATTER["cross"])) / rate
				d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return GQ.in_lane(F, q, sh), "show": show, "len": strike - show,
					"until": t + strike + 0.05}
	elif kind == "gking":
		# (THE KING, turned no more once a move is begun (act1.gd start_act; his charge straight at the hero, gking.gd start): his
		# charge the lane he runs (`a`, to the first wall), as near his way as gking.gd strikes it ("charge.r", his switch on), from
		# its lane marked at his start to his reaching where the hero stands (12 tiles a second, on his move's clock). Its line of
		# sparks, the Decree, the crown's weight and the Curtains are read from their marks (_mark_danger); the Hush from its own
		# (_kg_hush); his climb strikes nothing)
		var at: Vector2 = boss.world
		var f: Vector2 = boss.face
		var hand := int(act.get("hand", 0))
		match id:
			"gking:charge":
				var C: Dictionary = KG.CHARGE
				var cr: float = boss.h2.size_of(boss, "charge", "r", float(C["hit"])) + PAD
				var lane: float = maxf(0.5, float(act.get("a", C["most"])))
				var rel: Vector2 = Chained.from_figure(at, f, hand, h.world)
				var reach: float = float(C["warn"]) + clampf(rel.x, 0.0, lane) / float(C["pace"])
				d = {"shape": "lane", "at": at, "face": f, "hand": hand, "f0": -cr, "f1": lane + cr, "l0": -cr, "l1": cr, "len": reach / rate,
					"until": t + (float(C["warn"]) + float(C["run"]) + 0.05) / rate, "act": act}
			_:
				return
	elif kind == "warden":
		# (THE WARDEN, of the old kind: his swing strikes all round him as far as it reaches (monster.gd _blow), from his wind-up to
		# its end; his bolts a fan of seven aimed at the hero, read from his wind-up at where the hero is (and each bolt in its
		# flight: _warden_bolts); his lockdown's bars from their rows (_mark_danger "bars"); his calling of the dead strikes nothing)
		var left: float = float(act.get("left", 0.5))
		match id:
			"swing":
				d = {"shape": "circle", "c": boss.world, "r": float(boss._far()) + 0.45 + 0.3 + PAD, "follow": true, "len": left,
					"until": t + left + 0.05, "act": act}
			"bolts":
				var base: float = atan2(h.world.y - boss.world.y, h.world.x - boss.world.x)
				var sp: float = float(boss.def["projSpeed"])
				d = {"shape": "fn", "fn": _bolt_fan.bind(boss.world, base), "len": left + boss.world.distance_to(h.world) / sp,
					"until": t + left + 0.05, "act": act}
			_:
				return
	elif kind == "wsboss":
		# (THE WARPED WORDSMITH, turned no more once a move is begun (wsboss.gd start: a1 fx, fy, x0, y0), each read as wsboss.gd
		# strikes it, at his profile's sizes (wsboss.gd sz): the charge's lane from where it stands as far as it runs, as wide as the
		# boar strikes (1.4 tiles behind its middle to 1.9 before), from its start to the boar coming past him; the gore the quarter
		# before it to its reach (and at its feet whatever way), from its start; the stomp the round of its three rings' reach and
		# band about its forefeet, from its start to the first ring rolling over him; Power each of its three blows the hammer's
		# reach round its shadow (chasing him till a moment before it falls), from its reach marked to its blow; Frost its five
		# lines of spikes, from their lines marked to the spike nearest him bursting. His words' meteors, orb and traps and his
		# melds are read from what they lay (_ws_mark, _ws_frame); the wheel, Winded, Spent, the boar's fall and his death strike
		# nothing)
		var a1: Dictionary = boss.h2.a1
		var f := Vector2(float(a1.get("fx", boss.face.x)), float(a1.get("fy", boss.face.y)))
		var TU: Dictionary = WSB.D()["tune"]
		if WSB.AR.on() and id == "wsboss:meld" and boss.h2.meld_of() == "frostbite":
			# (anew: the round where the gale will not reach is seen while its words hang: ws_anew_paint.gd _calm)
			var show := float(WSB.AR.MELD["its"][1]) - 0.3
			var slam := float(WSB.AR.MELD["slam"])
			_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(boss.world) > float(WSB.D()["tune2"]["frostbite"]["eye"]) - PAD, "show": show / rate, "len": (slam - show) / rate, "until": t + slam / rate + 0.05,
				"act": act, "label": "wsboss:frostbite"}, t, dangers, warned)
			return
		if WSB.AR.on() and id in ["wsboss:charge", "wsboss:gore", "wsboss:stomp", "wsboss:frost"]:
			_ws_turning(boss, act, id, t, rate, dangers, warned)
			return
		match id:
			"wsboss:charge":
				var o := Vector2(float(a1.get("x0", boss.world.x)), float(a1.get("y0", boss.world.y)))
				var half: float = WSB.sz(boss, "charge", "half", float(TU["charge"]["half"])) + PAD
				var CS: Array = WSB.A("CHARGE_STRIKE")
				var SK: Array = WSB.A("CHARGE_SKID")
				d = {"shape": "lane", "at": o, "face": f, "hand": 1, "f0": -1.4 - PAD, "f1": float(a1.get("lane", 6.0)) + 1.9 + PAD, "l0": -half, "l1": half,
					"len": float(CS[0]) / rate, "until": t + (float(SK[1]) + 0.05) / rate, "act": act, "left_fn": _ws_charge_left.bind(boss, act, o, f)}
			"wsboss:gore":
				var reach: float = WSB.sz(boss, "gore", "reach", float(TU["gore"]["reach"])) + PAD
				var hit := float(WSB.A("GORE")["hit"])
				d = {"shape": "fn", "fn": _ws_gore.bind(boss.world, f, reach, float(TU["gore"]["half"]) + 0.1), "len": hit / rate,
					"until": t + (hit + 0.05) / rate, "act": act}
			"wsboss:stomp":
				var S: Dictionary = WSB.A("STOMP")
				var foot: Vector2 = boss.world + f * float(TU["stomp"]["foot"])
				var R: float = WSB.sz(boss, "stomp", "reach", float(TU["stomp"]["reach"]))
				var band: float = WSB.sz(boss, "stomp", "band", float(TU["stomp"]["band"]))
				var hit := float(S["hit"])
				d = {"shape": "circle", "c": foot, "r": R + band + PAD, "len": hit / rate,
					"until": t + hit / rate + float(S["rings"][2]) + float(S["ringLong"]) + 0.1, "left_fn": _ws_rings_left.bind(act, foot, R, band, hit, rate)}
			"wsboss:power":
				var R: float = WSB.sz(boss, "power", "reach", float(TU["power"]["reach"])) + PAD
				var mk: float = WSB.sz(boss, "power", "mark", 0.55)
				for sl in WSB.D()["slams"]:
					var s := float(sl)
					_born(boss, {"shape": "fn", "fn": _ws_hammer.bind(boss, R), "show": (s - mk) / rate, "len": mk / rate, "until": t + (s + 0.05) / rate,
						"act": act, "label": id}, t, dangers, warned)
				return
			"wsboss:frost":
				var F: Dictionary = WSB.A("FROST")
				var s0: Vector2 = boss.world + f * float(WSB.D()["ice"]["from"])
				var rr: float = WSB.sz(boss, "frost", "reach", float(TU["frost"]["reach"])) + 0.25 + PAD
				var hit := float(F["hit"])
				var pts: Array = []
				var last := hit
				for st in WSB.D()["ice"]["steps"]:
					pts.append([WSB.art_at(s0.x, s0.y, f.x, f.y, float(st["a"]), float(st["b"])), float(st["t"])])
					last = maxf(last, float(st["t"]))
				d = {"shape": "fn", "fn": _ws_ice.bind(pts, rr), "show": 0.2 / rate, "len": (hit - 0.2) / rate, "until": t + hit / rate + (last - hit) + 0.15,
					"left_fn": _ws_ice_left.bind(act, pts, rr, hit, rate)}
			_:
				return
	elif kind == "unfinished" and UFR.UF2:
		# (FLOOR 6'S UNFINISHED MADE AGAIN: his fist slam the round where his fist comes down, his stomp the round round where his foot
		# does, his rockslide's fists where they come down, each as far as it reaches, read from his start to its blow; his throw's
		# block, his boulders and the rocks off the cliffs read as each is laid (_mark_danger))
		var U: Dictionary = UFR.UF_2
		var e := 0.15 + PAD
		var hand := int(act.get("hand", 1))
		var pt := Vector2.ZERO
		var r := 0.0
		var hit := float(a["hit"])
		match id:
			"unfinished:slam":
				pt = Vector2(U["slam"]["fist"][0], U["slam"]["fist"][1])
				r = float(U["slam"]["r"])
			"unfinished:stomp":
				pt = Vector2(U["stomp"]["at"][0], U["stomp"]["at"][1])
				r = float(U["stomp"]["r"])
			"unfinished:rockslide":
				pt = Vector2(U["slide"]["fist"][0], U["slide"]["fist"][1])
				r = float(U["slide"]["fistR"])
				hit = float(U["slide"]["hits"][0])
			_:
				return
		d = {"shape": "circle", "c": Chained.beside(boss.world, boss.face, hand, pt.x, pt.y), "r": r + e, "len": hit / rate, "until": t + (hit + 0.05) / rate}
	else:
		if float(a.get("near", 0.0)) > 0.0:
			return
		var far := float(a.get("far", 2.5))
		d = {"shape": "circle", "c": boss.world, "r": far + PAD, "follow": true, "len": float(a.get("hit", 0.6)) / rate, "until": t + 60.0, "act": act}
	d["label"] = id
	_born(boss, d, t, dangers, warned)


## Something he laid on the floor (perils.gd list): what it will strike.
func _mark_danger(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	var id := _id_of(boss, _act(boss))
	var d := {}
	match str(p["kind"]):
		"warn":
			var dur := float(p.get("dur", 0.5))
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p["r"]) + PAD * 0.5, "len": dur, "until": t + dur + 0.1, "label": id + " mark"}
		"co_crack":
			var w := float(p.get("warn", 0.5))
			d = {"shape": "lane", "at": Vector2(p["x"], p["y"]), "face": p["way"], "hand": 1, "f0": Chained.CRACK["from"] - 1.9 - PAD, "f1": Chained.CRACK["to"] + PAD,
				"l0": -Chained.CRACK["half"] - PAD, "l1": Chained.CRACK["half"] + PAD, "len": w, "until": t + w + 0.25, "label": "crack"}
		"co_aim":
			var a: Vector2 = p["a"]
			var b: Vector2 = p["b"]
			var dur := float(p.get("dur", 0.5))
			var L := a.distance_to(b)
			d = {"shape": "lane", "at": a, "face": (b - a) / maxf(0.01, L), "hand": 1, "f0": -PAD, "f1": L + Chained.HOOK["past"] + PAD,
				"l0": -Chained.HOOK["r"] - PAD, "l1": Chained.HOOK["r"] + PAD, "len": dur + 0.1, "until": t + dur + 0.25, "label": "hook line"}
		"vault_mark":
			# (the Headsman's vault: its spot marked as wide as the slam)
			var dur := float(p.get("dur", 0.5))
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": Headsman.VAULT["reach"] + PAD, "len": dur, "until": t + dur + 0.1, "label": "vault mark"}
		"co_reach":
			var dur := float(p.get("dur", 0.5))
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p["r"]) + PAD + 0.4, "follow": true, "len": dur, "until": t + 60.0, "act": _act(boss), "label": "whirl chains"}
		"am_drop":
			# (a skull of its rain: where it lands, from its shadow)
			var left := -float(p["t"])
			var seen_for := minf(left, float(p["n"]["fly"]))
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p["n"]["r"]) + PAD * 0.5, "show": left - seen_for, "len": seen_for, "until": t + left + 0.1, "label": "rain"}
		"am_grasp":
			# (its arms in a ring that closes: inside it, and on it, until it has closed)
			var left := float(p["n"]["warn"]) + float(p["n"]["shut"])
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p["n"]["r"]) + float(p["n"]["arm"]) + PAD * 0.5, "len": left, "until": t + left + 0.1, "label": "floorArms"}
		"am_arm":
			# (a hole of arms of the dead: where they burst up)
			var left := float(p["hit"]) + float(p["n"]["up"]) - float(p["t"])
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p["n"]["r"]) + PAD * 0.5, "len": left, "until": t + left + 0.1, "label": "floorArms"}
		"bars":
			# (THE WARDEN'S LOCKDOWN: rows of bars both ways across his hall, struck as they crash, a hero within a band of a row)
			var left: float = -float(p["t"])
			d = {"shape": "fn", "fn": _on_bars.bind(p), "len": left, "until": t + left + 0.1, "label": "lockdown"}
		"fm_shards":
			# (THE FLESHMANCER'S first fan of shards, aimed as he begins; the second is read as it is drawn up)
			_fm_fan(boss, p, 0, t, dangers, warned)
			return
		"fm_rings":
			# (his rings of hands: the first, third and fifth burst up at his first slam, the others at his second: two warnings,
			# from the cracks lit as he begins; each a hand's reach round every hand of its rings)
			var r: float = float(p.get("fm_rate", 1.0))
			var tp: float = float(p["t"])
			var at := Vector2(p["x"], p["y"])
			for group in [[0, 2, 4], [1, 3]]:
				var strike: float = (FM.ring_burst(group[group.size() - 1]) - tp) / r
				var show: float = maxf(0.0, (float(FM.RINGS["lit"]) - tp) / r)
				_born(boss, {"shape": "fn", "fn": _fm_ring.bind(at, float(p["aim"]), group), "show": show, "len": strike - show,
					"until": t + strike + float(FM.FM2["handUp"]) / r + 0.05, "label": "rings"}, t, dangers, warned)
			return
		"fm_fire":
			# (his fire, whipped round him a turn and more out to 7 tiles: everywhere it reaches, from his start to the stream's end)
			var r: float = float(p.get("fm_rate", 1.0))
			var tp: float = float(p["t"])
			var F: Dictionary = FM.FIRE
			d = {"shape": "ring", "c": Vector2(p["x"], p["y"]), "r0": float(F["land"]) - 0.2 - PAD, "r1": float(F["reach"]) + 0.3 + PAD,
				"len": (FM.FIRE_HIT - tp) / r, "until": t + (FM.FIRE_STOP - tp) / r + 0.05, "label": "fire"}
		"fm_rise":
			# (where he will rise, marked a second before he erupts)
			var r: float = float(p.get("fm_rate", 1.0))
			var strike: float = -float(p["t"]) / r
			var show: float = maxf(0.0, strike - float(FM.RISE_MARK["warn"]) / r)
			d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(FM.RISE_MARK["r"]) + PAD, "show": show, "len": strike - show,
				"until": t + strike + 0.1, "label": "rise"}
		"a1":
			if str(p.get("a1", "")).begins_with("wsboss:"):
				_ws_mark(boss, p, t, dangers, warned)
				return
			var ac = _act(boss)
			var rate: float = float(ac.get("rate", 1.0)) if ac != null else 1.0
			match str(p.get("a1", "")):
				"unfinished:block":
					# (FLOOR 6'S UNFINISHED MADE AGAIN: where his thrown block comes down, from its shadow)
					if int(p["done"]) != 0:
						return
					var left := float(p["hit"]) - float(p["t"])
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(UFR.UF_2["hurl"]["r"]) + PAD * 0.5, "len": left, "until": t + left + 0.1, "label": "block"}
				"unfinished:fall":
					# (a rock shaken off the cliffs: where it lands, from its shadow)
					# (laid before it shows: its shadow from when its wait is out)
					if int(p["done"]) != 0:
						return
					var wait := maxf(0.0, -float(p["t"]))
					var left := float(p["hit"]) - maxf(0.0, float(p["t"]))
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(UFR.UF_2["fall"]["r"]) + PAD * 0.5, "show": wait, "len": left,
						"until": t + wait + left + 0.1, "label": "rock"}
				"unfinished:lane":
					# (a boulder's lane down the hill, as far as it rolls: to the first block lying across it, behind which it is safe)
					if int(p["done"]) != 0:
						return
					var S: Dictionary = UFR.UF_2["slide"]
					var st := Vector2(p["a"], p["b"])
					var way := Vector2(p["fx"], p["fy"])
					var reach := float(p["c"])
					var half := float(UFR.UF_2["hurl"]["half"])
					for q in boss.mgr.perils.list:
						if q["kind"] == "a1" and q["a1"] == "unfinished:block" and int(q["done"]) != 0:
							var rel: Vector2 = Vector2(q["x"], q["y"]) - st
							var along := rel.dot(way)
							if along > 0.0 and absf(rel.dot(Vector2(-way.y, way.x))) <= float(S["r"]) + half:
								reach = minf(reach, along - half)
					var left := float(p["hit"]) + float(S["drop"]) - float(p["t"])
					var w := float(S["r"]) + 0.2 + PAD * 0.5
					d = {"shape": "lane", "at": st, "face": way, "hand": 1, "f0": -0.3, "f1": reach, "l0": -w, "l1": w, "len": maxf(0.05, left),
						"until": t + left + reach / float(S["speed"]) + 0.2, "label": "boulder lane"}
				"stag:lane":
					# (the Hollow Stag's charge: its lane shown from its aim, as long as his run and his antlers past it; it strikes from
					# his burst to his crash)
					var C: Dictionary = Stag.CHARGE9
					d = {"shape": "lane", "at": Vector2(p["x"], p["y"]), "face": Vector2(p["fx"], p["fy"]), "hand": 1, "f0": -0.6, "f1": float(p["d"]) + Stag.ANTLERS + 0.6 + PAD,
						"l0": -float(C["half"]) - PAD, "l1": float(C["half"]) + PAD, "len": (float(C["strike"][0]) - float(C["aim"])) / rate,
						"until": t + (float(C["crash"]) + 0.05) / rate, "label": "charge lane", "show": float(C["aim"]) / rate}
				"cantor:rock":
					# (THE CANTOR's rocks coming down: round where one of his picture's lands; on its tile, one of floor 8's rockfall's)
					var left := float(p["hit"]) - float(p["t"])
					var c := Vector2(p["x"], p["y"])
					var rr: float = (float(CN.ROCKFALL["heroR"]) if int(p["a"]) == 1 else float(CN.ROCKFALL["r"])) + PAD * 0.5
					if int(p["a"]) == 1:
						d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return absf(q.x - c.x) <= rr and absf(q.y - c.y) <= rr, "len": left, "until": t + left + 0.1, "label": "rock"}
					else:
						d = {"shape": "circle", "c": c, "r": rr, "len": left, "until": t + left + 0.1, "label": "rock"}
				"queen:vdive":
					# (THE CARRION QUEEN's flock diving at him in her Eclipse's dark: its line marked from out of the dark to where he
					# stood, struck as it comes)
					var left := -float(p["t"])
					d = {"shape": "fn", "fn": _qn_vdive.bind(Vector2(p["x"], p["y"]), Vector2(p["b"], p["c"])), "len": left, "until": t + left + 0.1,
						"label": "flock dive"}
				"crier:toll":
					# (THE CRIER's toll: marked where the hero stands as it is rung, bursting `hit` later round it)
					var left := float(p["hit"]) - float(p["t"])
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(CR.TOLL["r"]) + CR.HERO_R * 0.5 + PAD * 0.5, "len": left, "until": t + left + 0.1, "label": "toll"}
				"crier:shout9":
					# (his shout off the walls: everywhere in his square a front will pass over, all but the one spot behind him; its walls
					# shown as he lifts his trumpet; it strikes as the first front reaches where the hero stands)
					var cr := float(p.get("cr_rate", 1.0))
					var pre: float = maxf(0.0, (CR.SHOUT_HIT - float(p["t"])) / cr)
					var show: float = maxf(0.0, (float(CR.SHOUT_HOLD[0]) - 0.2 - float(p["t"])) / cr)
					var first: float = _cr_first_front(p, h.world)
					var W: Dictionary = {"far": float(p["a"]), "left": float(p["c"]), "right": float(p["d"])}
					var T := CR.echo_times(W)
					var done: float = maxf(float(T["far"][1]), maxf(float(T["left"][1]), float(T["right"][1])))
					d = {"shape": "fn", "fn": _cr_shout.bind(p), "show": show, "len": pre + first - show, "until": t + pre + done + 0.1, "label": "shout"}
				"crier:decree":
					# (his decree: its lane marked as he holds it high; struck as the roll passes, then the floor burning till it is out)
					var cr := float(p.get("cr_rate", 1.0))
					var pre: float = maxf(0.0, (CR.PROCLAIM_HIT - float(p["t"])) / cr)
					var D: Dictionary = CR.DECREE
					d = {"shape": "lane", "at": Vector2(p["x"], p["y"]), "face": Vector2(p["fx"], p["fy"]), "hand": 1, "f0": float(D["from"]) - 0.35 - PAD,
						"f1": float(p["d"]) + 0.2 + PAD, "l0": -float(D["half"]) - 0.15 - PAD, "l1": float(D["half"]) + 0.15 + PAD,
						"len": pre + float(D["lands"]) + 0.05, "until": t + pre + float(D["out"]), "label": "decree"}
				"ratking:swarm":
					# (THE RAT KING's swarm, streaming from where he came apart to where he knots again past the hero: it bites as it
					# runs over him (not his own blow: ground that hurts again and again), dodged, not counted)
					var ac2 = _act(boss)
					var rr: float = float(ac2.get("rate", 1.0)) if ac2 != null else 1.0
					d = {"shape": "fn", "fn": _rk_swarm.bind(Vector2(p["x"], p["y"]), Vector2(p["a"], p["b"])), "len": float(RK.SWARM9["late"]) / rr,
						"until": t + float(RK.SWARM9["for"]) / rr + 0.05, "label": "swarm", "quiet": true}
				"ratking:sluice":
					# (his cistern's sluices: an arena's hazard, not his move; its lanes marked, the flood down every one: dodged to the dry
					# ledges, not counted)
					var left: float = float(RK.SLUICES["burst"]) - float(p["t"])
					d = {"shape": "fn", "fn": _rk_sluice.bind(p), "len": maxf(0.0, left), "until": t + maxf(0.0, left) + float(RK.FLOOD["runs"]), "label": "sluice", "quiet": true}
				"quill:line":
					# (FLOOR 13: one of the Quill's ink lines, laid across the floor before it as its stroke is made (5.2 long, a little
					# slanted), bursting `burst` after it is laid (its stroke and 0.6 s today): each its own warning, as each toll is)
					var left: float = float(p.get("burst", QL.LINE_STROKE + QL.LINE_BURST_AFTER)) - float(p["t"])
					d = {"shape": "fn", "fn": _ql_line.bind(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["c"])), "len": left,
						"until": t + left + QL.LINE_BURST_FOR + 0.05, "label": "quill:lines"}
				"physician:op":
					# (THE PHYSICIAN's operation: its field locked where the hero stood as his mark filled, struck `hit` later by his
					# instruments closing in, whoever is within it)
					var left: float = float(p["hit"]) - float(p["t"])
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p.get("fr", PH.FIELD["r"])) + PAD, "len": left, "until": t + left + 0.1,
						"label": "physician:operate"}
				"censor:bars":
					# (THE CENSOR's bars, marked out and slamming `-t` later: his Redaction's on his move's clock (the page's lines after
					# its first, `r`, his switch on), his ink's on their own; whoever is under one as it slams. His ink is counted apart;
					# the page's lines after its first, each slamming 0.3 s after the one before, named apart: "censor:page")
					if int(p.get("lasting", 0)) == 1 or int(p["done"]) != 0:
						return
					var ink: bool = int(p.get("c", 0)) == 1
					var k: float = 1.0 if ink else rate
					var left: float = maxf(0.0, -float(p["t"]) / k)
					d = {"shape": "fn", "fn": _ce_bars.bind(p["bars"]), "len": left, "until": t + left + 0.1,
						"label": "censor:ink" if ink else ("censor:page" if int(p.get("d", 0)) == 1 else "censor:redact"), "aside": ink}
				"censor:margin":
					# (his ink's line run across the room from its wall: marked out, then its head racing along it)
					var left: float = maxf(0.0, -float(p["t"]))
					var far := float(p["a"])
					d = {"shape": "lane", "at": Vector2(p["x"], p["y"]), "face": Vector2(p["fx"], p["fy"]), "hand": 1, "f0": -PAD, "f1": far + PAD,
						"l0": -float(CE.STRIKE["half"]) - CE.HERO_R * 0.5 - PAD, "l1": float(CE.STRIKE["half"]) + CE.HERO_R * 0.5 + PAD,
						"len": left, "until": t + left + far / float(CE.STRIKE["speed"]) + 0.1, "label": "censor:margin", "aside": true}
				"princess:snare":
					# (THE PRINCESS's snare: ringed where it will burst, on her move's clock to her blow, then its burst a tenth of a second
					# after (on her move's clock, `r`, her switch on); whoever is in the ring as it bursts)
					var left: float = -float(p["t"]) / rate + float(PR.SNARE["burst"][0]) / float(p.get("r", 1.0))
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(PR.SNARE["r"]) + PAD, "len": left, "until": t + left + 0.1,
						"label": "princess:snare"}
				"princess:eleven":
					# (THE ELEVEN's lines, from their feathers to the swan of the line through him passing: the first flight on her
					# move's clock to her blow, a flight laid behind on its own (on her move's clock, `r`, her switch on); then the swan
					# from the line's start to where he stood, 24 tiles a second)
					var lay: Array = boss.h2.a1.get("lay", [])
					var first: bool = ac != null and not lay.is_empty() and is_same(lay[0], p)
					var k: float = rate if first else float(p.get("r", 1.0))
					var mid = null
					for l in p["lines"]:
						if mid == null or absf(float(l["v"])) < absf(float(mid["v"])):
							mid = l
					var fly: float = (float(mid["go"]) + maxf(0.0, -float(mid["u0"])) / float(p.get("es", PR.ELEVEN["speed"]))) if mid != null else 0.0
					var left: float = -float(p["t"]) / k + fly
					d = {"shape": "fn", "fn": _pr_eleven.bind(p), "len": left, "until": t + left + 0.8, "label": "princess:eleven"}
				"prince:dance":
					# (THE PRINCE's dance: its partners risen round where the hero stood, closing and snapping shut `snap` later (on his
					# move's clock, `r`, his switch on); whoever is still within the ring they catch)
					var k: float = float(p.get("r", 1.0))
					var left: float = maxf(0.0, (float(PC.DANCE["snap"]) - float(p["t"])) / k)
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(p.get("dc", PC.DANCE["caught"])) + PAD, "len": left,
						"until": t + left + 0.1, "label": "prince:dance"}
				"prince:chime":
					# (MIDNIGHT: one of its twelve rings, from its setting off from the clock (`d`, on his move's clock, `r`, his switch on)
					# to its rolling over where the hero stands, outside its gap; each a warning of its own, as each toll is)
					var k: float = float(p.get("r", 1.0))
					var sp: float = float(PC.CHIME["speed"][int(p["b"])]) * k
					var show: float = maxf(0.0, (float(p["d"]) - float(p["t"])) / k)
					var reach0: float = maxf(0.0, h.world.distance_to(Vector2(p["x"], p["y"])) - float(PC.CHIME["band"]) / 2.0 - float(PC.CHIME["hit"]))
					# (the rings still to come are known from the clock's first stroke, `seen`: he does not step back out of the gap into
					# them; how long till this one reaches him, read as he stands, `left_fn`)
					d = {"shape": "fn", "fn": _pc_chime.bind(p), "show": show, "len": reach0 / sp, "until": t + show + float(PC.CHIME["reach"]) / sp + 0.1,
						"label": "prince:midnight", "seen": t, "left_fn": _pc_left.bind(p, k)}
				"moth:shed":
					# (THE MOTH's Hush shed over him (from her second phase): marked round where he stood a second before it falls,
					# its haze biting 1.4 s after it falls, till it fades: dodged, counted apart, as the Hush she lays before her)
					var left: float = -float(p["t"]) + 1.4
					var L: float = float(MO.D()["cloudLong"]) - float(MO.D()["cloudFx"]["fade"]) * 0.5
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(MO.D()["cloud"]["tiles"]) / 2.0 + PAD, "len": left,
						"until": t - float(p["t"]) + L, "label": "moth:shed", "aside": true}
				"gqueen:cloud":
					# (THE QUEEN's poison where her comb struck: ground that bites whoever stands in it every half second while it lasts;
					# stepped out of, not counted (not a blow of hers: poison apart))
					var left: float = maxf(0.05, float(p["dur"]) - float(p["t"]))
					d = {"shape": "circle", "c": Vector2(p["x"], p["y"]), "r": float(GQ.CLOUD["r"]) + PAD * 0.5, "len": left, "until": t + left,
						"label": "gqueen:cloud", "quiet": true}
				"gqueen:ring":
					# (THE RING OF MIRRORS: if he has not found her as its time runs out, every mirror still whole hurls its glass at him
					# wherever he stands: no way out but his evade as it flies (or finding her first), read the moment before; not counted)
					var fly: float = float(GQ.RING["long"]) - float(p["t"])
					d = {"shape": "fn", "fn": func(_q: Vector2) -> bool: return int(p["c"]) == 0, "show": maxf(0.0, fly - 0.4), "len": minf(0.4, fly),
						"until": t + fly + 0.1, "label": "gqueen:ring", "quiet": true}
				"gking:sparks":
					# (THE KING's line of sparks, laid as he sets off on his charge: the band round the line his blade cuts behind him
					# along his lane (to where he stops; while he runs, the lane's end), as near as its pops strike ("sparks.r", `lr`,
					# his switch on); from his setting off to its pops, his run, the burst and their flight)
					var C: Dictionary = KG.CHARGE
					var lane: float = float(ac.get("a", C["most"])) if ac != null and _id_of(boss, ac) == "gking:charge" else float(C["most"])
					var run: float = minf(float(C["run"]), lane / float(C["pace"])) / rate
					var left: float = run + float(C["burst"]) + float(C["pop"][0])
					var st := Vector2(p["x"], p["y"])
					var end: Vector2 = st + Vector2(p["fx"], p["fy"]) * lane
					d = {"shape": "fn", "fn": _kg_sparks.bind(p, end, float(p.get("lr", C["line"])) + PAD), "len": left,
						"until": t + run + float(C["burst"]) + float(C["pop"][1]) + 0.1, "label": "gking:sparks"}
				"gking:decree":
					# (THE DECREE: each of its three lines of knights its own warning (as each toll is), from its rising at the wall behind
					# him to its reaching where the hero stands; a knight's body before and beside him (gking.gd DECREE) but in its line's
					# two gaps; past him, or once it has passed, nothing)
					var c := Vector2(p["x"], p["y"])
					var f := Vector2(p["fx"], p["fy"])
					var hand := int(p["hand"])
					var DF: Dictionary = KG.DECREE_FX
					var rel: Vector2 = Chained.from_figure(c, f, hand, h.world)
					for l in int(DF["lines"]):
						var off: float = l * float(DF["apart"]) / float(DF["pace"])
						var show: float = maxf(0.0, off - float(p["t"]))
						var reach: float = maxf(0.0, rel.x - float(KG.DECREE["fwd"]) - PAD - float(p["a"])) / float(DF["pace"]) + float(DF["rise"]) * 0.5
						var strike: float = maxf(show + 0.05, off + reach - float(p["t"]))
						_born(boss, {"shape": "fn", "fn": _kg_decree.bind(p, l), "show": show, "len": strike - show,
							"until": t + float(p["dur"]) - float(p["t"]), "label": "gking:decree"}, t, dangers, warned)
					return
				"gking:weight":
					# (THE CROWN'S WEIGHT: the ring round where it is (flying out over him from his head, then following him at its pace,
					# "weight.pace", his switch on), as wide as it slams ("weight.r", `wr`), from its sending to its slam)
					var left: float = float(KG.WEIGHT_FX["drop"][1]) - float(p["t"])
					d = {"shape": "fn", "fn": _kg_weight.bind(p, float(p.get("wr", KG.WEIGHT["r"])) + PAD), "len": left, "until": t + left + 0.1,
						"label": "gking:weight"}
				"gking:faces":
					# (THE CURTAINS: three streams of faces from the hangings behind him through where the hero stood (11 tiles a second,
					# for 1.5 s, on past him), each face striking as near as `fr` (his switch on); from his hand flung to the first face
					# reaching where the hero stands)
					var c := Vector2(p["x"], p["y"])
					var rel: Vector2 = Chained.from_figure(c, Vector2(p["fx"], p["fy"]), int(p["hand"]), h.world)
					var first := 99.0
					for s in _kg_streams(p):
						var along: float = (rel - Vector2(s[0])).dot(Vector2(s[1]))
						if along >= 0.0 and along <= float(s[2]):
							first = minf(first, along / float(KG.CURTAINS_FX["pace"]))
					if first > 90.0:
						first = 1.0
					d = {"shape": "fn", "fn": _kg_faces.bind(p, float(p.get("fr", KG.FACES["hit"])) + 0.15 + PAD), "len": first,
						"until": t + float(p["dur"]) - float(p["t"]), "label": "gking:curtains"}
				"stag:edge":
					# (the wood closing: everything outside its new edge, and its band, struck as it bursts up)
					var st: Array = Stag.CLOSE["stages"]
					var k: float = st[mini(st.size() - 1, int(boss.h2.a1.get("stage", 0)) + 1)]
					d = {"shape": "outside", "c": Vector2(p["x"], p["y"]), "k": k, "len": float(Stag.CLOSE["hit"]) / rate,
						"until": t + (float(Stag.CLOSE["hit"]) + 0.1) / rate, "label": "wood closing"}
				_:
					return
		_:
			return
	_born(boss, d, t, dangers, warned)


## (the Ossuary Amalgamation's fan, as amalgam.gd fan_strikes reads it, the player's margin on it)
static func _am_fan(p: Vector2, at: Vector2, f: Vector2, hand: int) -> bool:
	var r := Amalgam.Kit.from_figure(at, f, hand, p)
	for line in Amalgam.fan_lines():
		var along: float = r.x * cos(line[0]) + r.y * sin(line[0])
		var across: float = -r.x * sin(line[0]) + r.y * cos(line[0])
		if along >= float(Amalgam.FAN["near"]) - PAD and along <= float(line[1]) + 0.2 + PAD and absf(across) <= float(Amalgam.FAN["r"]) + PAD:
			return true
	return false


## (its devour: in its cone, or by its maw, with the player's margin)
static func _am_devour(p: Vector2, at: Vector2, f: Vector2, hand: int) -> bool:
	var D: Dictionary = Amalgam.DEVOUR
	var r := Amalgam.Kit.from_figure(at, f, hand, p)
	if r.distance_to(Vector2(float(D["maw"]), 0.0)) <= float(D["r"]) + PAD:
		return true
	if r.x < float(D["near"]) - PAD or r.x > float(D["reach"]) + float(D["end"]) + PAD:
		return false
	var k := clampf((r.x - float(D["near"])) / (float(D["reach"]) - float(D["near"])), 0.0, 1.0)
	var half: float = lerpf(float(D["narrow"]), float(D["wide"]), k)
	if r.x > float(D["reach"]):
		half = float(D["wide"]) * (1.0 - (r.x - float(D["reach"])) / float(D["end"]))
	return absf(r.y) <= maxf(0.0, half) + PAD


## (the Fleshmancer's fan `fan` of shards: each shard's lane from where it hangs out to where it bursts, as wide as a shard and
## the player's margin; shown from its drawing up to its flight)
func _fm_fan(boss, p: Dictionary, fan: int, t: float, dangers: Array, warned: Array) -> void:
	var r: float = float(p.get("fm_rate", 1.0))
	var tp: float = float(p["t"])
	var aim: float = float(p["aim"]) if fan == 0 else float(p["aim2"])
	var show: float = maxf(0.0, (float(FM.SHARD_DRAW[fan][0]) - tp) / r)
	var hit: float = (float(FM.SHARD_HITS[fan]) - tp) / r
	var fly: float = (float(FM.SHARDS["reach"]) - float(FM.SHARDS["hang_r"])) / float(FM.SHARDS["speed"]) / r
	_born(boss, {"shape": "fn", "fn": _fm_lanes.bind(Vector2(p["x"], p["y"]), aim, fan), "show": show, "len": hit - show,
		"until": t + hit + fly + 0.05, "label": "shards"}, t, dangers, warned)


static func _fm_lanes(q: Vector2, at: Vector2, aim: float, fan: int) -> bool:
	var n: int = FM.SHARDS["fan"][fan]
	var rel := q - at
	for j in n:
		var a: float = aim + (j - (n - 1) / 2.0) * float(FM.SHARDS["apart"]) * PI / 180.0
		var u := Vector2(cos(a), sin(a))
		var along := rel.dot(u)
		if along < float(FM.SHARDS["hang_r"]) - 0.4 or along > float(FM.SHARDS["reach"]) + 0.3:
			continue
		if absf(rel.cross(u)) <= float(FM.SHARDS["r"]) + PAD:
			return true
	return false


## (on a row of the Warden's bars, perils.gd _on_a_row, with the margin)
static func _on_bars(q: Vector2, p: Dictionary) -> bool:
	var band: float = float(MM.LOCKDOWN["band"]) + PAD
	for ry in p["rx"]:
		if absf(q.y - float(ry)) <= band:
			return true
	for rx in p["ry"]:
		if absf(q.x - float(rx)) <= band:
			return true
	return false


## (the Warden's fan of bolts, aimed at `base` from `at`: within a bolt's reach of one of its seven lanes, the margin on it)
static func _bolt_fan(q: Vector2, at: Vector2, base: float) -> bool:
	var rel := q - at
	var n: int = MM.BOLTS["n"]
	for k in range(-(n / 2), n / 2 + 1):
		var a: float = base + k * float(MM.BOLTS["apart"])
		var u := Vector2(cos(a), sin(a))
		var along := rel.dot(u)
		if along < 0.0 or along > float(MM.BOLTS["range"]):
			continue
		if absf(rel.cross(u)) <= 0.2 + 0.3 + PAD:
			return true
	return false


## (the Warden's bolts in flight, each a lane from where it is to its end, read once as it is loosed; struck as it comes to him)
func _warden_bolts(boss, t: float, dangers: Array, warned: Array) -> void:
	for a in boss.mgr._arrows:
		if a.get("src") != boss or a.has("_pf"):
			continue
		a["_pf"] = true
		var dir: Vector2 = a["dir"]
		var from: Vector2 = a["pos"]
		var reach: float = float(a["left"])
		var sp: float = float(a["speed"])
		var to_h: float = maxf(0.0, (h.world - from).dot(dir))
		_born(boss, {"shape": "lane", "at": from, "face": dir, "hand": 1, "f0": -0.3, "f1": reach + 0.3, "l0": -0.5 - PAD, "l1": 0.5 + PAD,
			"len": to_h / sp, "until": t + reach / sp + 0.05, "label": "bolt", "quiet": true}, t, dangers, warned)


## (FLOOR 9'S SIDE BOSSES, as warchief.gd and mistwolf.gd strike, the player's margin on each: where `q` is in the frame `k` of the
## spot `o` he stood on as the move began, tiles)
static func _f9_at(q: Vector2, o: Vector2, k: int) -> Vector2:
	return WC.Stoker.in_frame(k, o, q)


## (the Chieftain's smash: the ring where his club lands, or the line under it as it comes down)
static func _wc_smash(q: Vector2, o: Vector2, k: int) -> bool:
	var p := {"a": k, "x": o.x, "y": o.y}
	var c: Vector2 = WC.spot(p, WC.CK, WC.LANDS["smash"][0], WC.LANDS["smash"][1])
	var n: Vector2 = WC.spot(p, WC.CK, WC.UNDER, WC.LANDS["smash"][1])
	return q.distance_to(c) <= WC.tiles(WC.smash_ring(), WC.CK) + WC.HERO_R + PAD or WC.near_line(q, n, c) <= WC.smash_under() + WC.HERO_R + PAD


## (his slam's crack, along the lane before him from behind where it lands to its far end)
static func _wc_slam(q: Vector2, o: Vector2, k: int) -> bool:
	var r: Vector2 = _f9_at(q, o, k) * WC.TILE3 / WC.CK
	var cf: float = WC.LANDS["slam"][0]
	var cl: float = WC.LANDS["slam"][1]
	var pad: float = (WC.HERO_R + PAD) * WC.TILE3 / WC.CK
	var K: Dictionary = WC.crack()
	return r.x >= cf - float(K["back"]) - 8.0 - pad and r.x <= cf - float(K["back"]) + float(K["long"]) + 6.0 + pad and absf(r.y - cl) <= float(K["half"]) + pad


## (a lane he or it runs down, `long` tiles before the spot, as wide as its body: the Chieftain's rush, the Wolf's lunge; `half`,
## half its width if not its body's: the Chieftain's by his profile, WC.rush_half)
static func _f9_lane(q: Vector2, o: Vector2, k: int, long: float, body: float, half := -1.0) -> bool:
	var r: Vector2 = _f9_at(q, o, k)
	if r.x >= -body - PAD and r.x <= long + PAD and absf(r.y) <= body + WC.HERO_R + PAD:
		return true
	# (wider than his body: only before where he set off, as warchief.gd strikes)
	return half > body and r.x >= -PAD and r.x <= long + PAD and absf(r.y) <= half + WC.HERO_R + PAD


## (the Wolf's bite: its ring before it, or under its jaws on the way there)
static func _mw_bite(q: Vector2, o: Vector2, k: int) -> bool:
	var r: Vector2 = _f9_at(q, o, k) * MW.TILE3 / MW.WK
	var bf: float = MW.BITE_RING["f"]
	var br: float = MW.BITE_RING["r"]
	var rr: float = (MW.HERO_R + PAD) * MW.TILE3 / MW.WK
	return Vector2(r.x - bf, r.y).length() <= br + rr + 10.0 or (r.x > 10.0 - rr and r.x < bf and absf(r.y) <= br + rr)


## (its claw's arc before it)
static func _mw_claw(q: Vector2, o: Vector2, k: int) -> bool:
	var r: Vector2 = _f9_at(q, o, k) * MW.TILE3 / MW.WK
	var rr: float = (MW.HERO_R + PAD) * MW.TILE3 / MW.WK
	var C: Dictionary = MW.CLAW
	var d := Vector2(r.x - float(C["f"]), r.y).length()
	var ang := atan2(r.y, r.x - float(C["f"]))
	return d >= float(C["r0"]) - rr - 8.0 and d <= float(C["r1"]) + rr and ang >= float(C["a0"]) - 0.3 and ang <= float(C["a1"]) + 0.3


## (its cloud: the round of its claws)
static func _mw_cloud(q: Vector2, o: Vector2, k: int) -> bool:
	var r: Vector2 = _f9_at(q, o, k) * MW.TILE3 / MW.WK
	var rr: float = (MW.HERO_R + PAD) * MW.TILE3 / MW.WK
	return Vector2(r.x - float(MW.CLOUD["f"]), r.y).length() <= float(MW.CLOUD["r"]) * 0.85 + rr


## (the Carrion Queen's rake, gust and dive, as queen.gd rake_strikes, gust_strikes and dive_strikes read them, the player's margin on
## each)
static func _qn_rake(q: Vector2, at: Vector2, f: Vector2) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, 1, q)
	return r.x >= float(QN.RAKE["from"]) - PAD and r.x <= float(QN.RAKE["to"]) + PAD and absf(r.y) <= QN.rake_half(maxf(0.0, r.x)) + PAD


static func _qn_gust(q: Vector2, at: Vector2, f: Vector2) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, 1, q)
	return r.x > -0.3 - PAD and r.x <= float(QN.GUST["far"]) + PAD and absf(r.y) <= float(QN.GUST["wide"]) + float(QN.GUST["spread"]) * maxf(0.0, r.x) + PAD


static func _qn_dive(q: Vector2, at: Vector2, f: Vector2) -> bool:
	var D: Dictionary = QN.DIVE
	var r: Vector2 = Chained.from_figure(at, f, 1, q)
	return Vector2(r.x - float(D["at"]), r.y).length() <= float(D["r"]) + PAD or (r.x >= float(D["line"]) - PAD and r.x <= float(D["at"]) and absf(r.y) <= float(D["half"]) + PAD)


## (the Cantor's staff strike (one who sings `s`: him or a copy): from just behind him to past where the bell comes down, within its
## half to either side of that line; and its echo round that spot; the player's margin on each)
static func _cn_strike(q: Vector2, s: Dictionary) -> bool:
	var r: Vector2 = Chained.from_figure(s["at"], s["f"], int(s["hand"]), q)
	var S: Dictionary = CN.STRIKE
	if r.x > -0.2 - PAD and r.x <= float(S["spot"][0]) + float(S["beyond"]) + PAD and absf(r.y - float(S["spot"][1])) <= float(S["half"]) + PAD:
		return true
	return q.distance_to(CN.strike_spot(s)) <= float(S["echoR"]) + PAD


## (his shout: the wave's reach before him, going out and coming back, as wide as it goes)
static func _cn_shout(q: Vector2, s: Dictionary) -> bool:
	var S: Dictionary = CN.SHOUT
	var c := CN.shout_from(s)
	var r: Vector2 = Chained.from_figure(c, s["f"], int(s["hand"]), q)
	var d := r.length()
	if d > float(S["reach"]) + float(S["r0Back"]) + float(S["thick"]) + PAD or d < float(S["r0"]) - float(S["thick"]) - PAD:
		return false
	return absf(atan2(r.y, r.x)) <= float(S["half"]) + PAD / maxf(1.0, d)


## (his copies, read as each turns to the hero and begins his last move: its strike or its shout, on its own clock (its rockfall's
## rocks are read as they are laid))
func _cantor_copies(boss, t: float, dangers: Array, warned: Array) -> void:
	for p in boss.mgr.perils.list:
		if str(p["kind"]) != "a1" or str(p["a1"]) != "cantor:copy" or p.get("src") != boss or p.has("_pf2"):
			continue
		if not (int(p["done"]) & CN.BEGUN) or (int(p["done"]) & CN.FADING):
			continue
		p["_pf2"] = true
		var which := int(p["a"])
		if which == 2:
			continue
		var s := CN.singer(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]))
		var T: float = CN.copy_t(p)
		var cr: float = float(p.get("cr", 1.0))
		var d := {}
		if which == 0:
			d = {"shape": "fn", "fn": _cn_strike.bind(s), "len": maxf(0.0, 1.0 - T) / cr, "until": t + (1.0 + float(CN.STRIKE["echo"]) + 0.05 - T) / cr, "label": "copy strike"}
		else:
			d = {"shape": "fn", "fn": _cn_shout.bind(s), "len": maxf(0.0, 1.0 - T) / cr, "until": t + (float(CN.SHOUT["back"]) + float(CN.SHOUT["out"]) + 0.05 - T) / cr, "label": "copy shout"}
		_born(boss, d, t, dangers, warned)


## (THE CRIER's shout, as crier_marks.gd strikes: every front passes over his square but the one spot behind him; `q` struck by one
## of them, with the player's margin)
static func _cr_shout(q: Vector2, p: Dictionary) -> bool:
	var W: Dictionary = CR.WALLS
	var r: Vector2 = Chained.from_figure(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]), q)
	var B := float(W["band"]) + CR.HERO_R * 0.5 + PAD
	return not (r.x < -(float(W["behind"]) + B) and absf(r.y) < float(W["side"]) - B)


## (when, after his shout, the first of its fronts passes over `q`; its last echo's end if none does)
static func _cr_first_front(p: Dictionary, q: Vector2) -> float:
	var w := {"far": float(p["a"]), "back": float(p["b"]), "left": float(p["c"]), "right": float(p["d"])}
	var r: Vector2 = Chained.from_figure(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]), q)
	var T := CR.echo_times(w)
	var done: float = maxf(float(T["far"][1]), maxf(float(T["left"][1]), float(T["right"][1])))
	var B := float(CR.WALLS["band"]) + CR.HERO_R * 0.5
	var s := 0.0
	while s < done:
		var F := CR.fronts_at(s, w)
		if (F["wave"] != null and r.x > 0.0 and absf(r.length() - float(F["wave"])) <= B) or (F["far"] != null and absf(r.x - float(F["far"])) <= B) \
				or (F["left"] != null and r.y > 0.0 and absf(r.y - float(F["left"])) <= B) or (F["right"] != null and r.y < 0.0 and absf(-r.y - float(F["right"])) <= B):
			return s
		s += 1.0 / 60.0
	return done


## (THE RAT KING's roll: its lane from behind where he curls to where it stops, as wide as the ball; and the ring where he bursts
## open; the player's margin on each)
## (the Quill's ink line `i`, as quill.gd on_line reads it, the player's margin on it)
static func _ql_line(q: Vector2, at: Vector2, u: Vector2, i: int) -> bool:
	var d := q - at
	var fwd := d.x * u.x + d.y * u.y
	var s := d.x * u.y - d.y * u.x
	var half := QL.LINE_LONG / 2.0
	var e := QL.HERO_R * 0.5 + PAD
	if absf(s) > half + e:
		return false
	var mid: float = float(QL.LINES_AT[i]) + (0.25 * (i - 1) * clampf(s, -half, half)) / half
	return absf(fwd - mid) <= QL.LINE_HALF + e


## (THE PHYSICIAN's rap and draw, as physician.gd strikes them (rap_strikes, draw_strikes), the player's margin on each)
static func _ph_rap(q: Vector2, at: Vector2, f: Vector2, hand: int, reach: float) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, hand, q)
	var R: Dictionary = PH.RAP
	if Vector2(r.x - float(R["ahead"]), r.y - float(R["left"])).length() <= reach + PAD:
		return true
	return r.x >= -0.2 - PAD and r.x <= float(R["ahead"]) and absf(r.y - float(R["left"])) <= float(R["half"]) + PAD


static func _ph_draw(q: Vector2, at: Vector2, f: Vector2, hand: int, to: float, half: float) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, hand, q)
	return r.x >= -0.2 - PAD and r.x <= to + PAD and absf(r.y) <= half + PAD


## (THE PRINCESS's Eleven, as act3/pr_marks.gd strikes it: on a line, as wide as it strikes (`eh`, her profile's), along it; a
## tenth of a tile's margin across: the lines lie 1.5 apart)
static func _pr_eleven(q: Vector2, p: Dictionary) -> bool:
	var d := q - Vector2(p["x"], p["y"])
	var uh: float = d.x * float(p["fx"]) + d.y * float(p["fy"])
	var vh: float = d.x * -float(p["fy"]) + d.y * float(p["fx"])
	var half: float = float(p.get("eh", PR.ELEVEN["half"])) + 0.1
	for l in p["lines"]:
		if absf(vh - float(l["v"])) <= half and uh >= float(l["u0"]) - 0.3 and uh <= float(l["u1"]) + 0.3:
			return true
	return false


## (THE QUEEN's comb, or her stab out of her glass, as gqueen.gd strikes it: before her (the way she faced as it began) within `rr`,
## no more than `half` radians either side, round where she stands now; at her feet, whatever way)
static func _gq_fan(q: Vector2, boss, f: Vector2, rr: float, half: float) -> bool:
	if not is_instance_valid(boss):
		return false
	var r: Vector2 = q - boss.world
	var d := r.length()
	if d > rr:
		return false
	if d <= 0.6:
		return true
	return absf(f.angle_to(r)) <= half


## (THE PRINCE's masks, as act3/marks17.gd strikes them: a mask along each way of the fan from where he stood, out to 12 tiles,
## within `rr` of it (its reach and the player's margin))
static func _pc_masks(q: Vector2, at: Vector2, f: Vector2, ways: Array, rr: float) -> bool:
	for w in ways:
		var dw := Vector2(f.x * float(w[0]) + f.y * float(w[1]), f.y * float(w[0]) - f.x * float(w[1]))
		var along := clampf((q - at).dot(dw), 0.0, float(PC.MASKS["reach"]))
		if q.distance_to(at + dw * along) <= rr:
			return true
	return false


## (THE PRINCE's Midnight, one ring, as act3/marks17.gd strikes it: once it has rolled past the hero (its front, its band and its
## blow's reach behind it, the player's margin), or struck him, nothing; else everywhere within its reach outside its gap (prince.gd
## chime_gap, the margin off its edges): ahead of it, its gap where it will be; behind its front, its gap where he would cross it
## (a ring is not walked through: only its gap, or his evade, takes him past it))
func _pc_chime(q: Vector2, p: Dictionary) -> bool:
	if int(p["done"]) != 0:
		return false
	var c := Vector2(p["x"], p["y"])
	var dd := q.distance_to(c)
	var back: float = float(PC.CHIME["band"]) / 2.0 + float(PC.CHIME["hit"]) + PAD
	var r: float = maxf(0.0, float(PC.CHIME["speed"][int(p["b"])]) * (float(p["t"]) - float(p["d"])))
	# (as far as it strikes: its reach, his switch on (`rc`); today a fifth of a second past it, unseen)
	var sp: float = float(PC.CHIME["speed"][int(p["b"])])
	var most: float = float(PC.CHIME["reach"]) if p.has("rc") else sp * (float(p["dur"]) - float(p["d"]))
	if h.world.distance_to(c) < r - back or dd > most + back:
		return false
	var rr := maxf(maxf(dd, r - back), 0.5)
	var a := atan2(q.y - c.y, q.x - c.x)
	var half: float = float(p.get("gp", PC.CHIME["gap"])) / 2.0 / rr - PAD / rr
	return absf(fposmod(a - float(p["c"]) + PI, TAU) - PI) >= half


## (THE PRINCE's Midnight, one ring: how long, real seconds, till it rolls over the hero where he stands now (`k`, his move's clock))
func _pc_left(p: Dictionary, k: float) -> float:
	var sp: float = float(PC.CHIME["speed"][int(p["b"])])
	var r: float = maxf(0.0, sp * (float(p["t"]) - float(p["d"])))
	var to: float = h.world.distance_to(Vector2(p["x"], p["y"])) - float(PC.CHIME["band"]) / 2.0 - float(PC.CHIME["hit"]) - r
	return (maxf(0.0, float(p["d"]) - float(p["t"])) + to / sp) / k


## (THE MOTH's ghost wing, as moth.gd in_gust strikes it: the cone before her, `deg` across and `tiles` long, the player's margin on
## it)
static func _mo_gust(q: Vector2, at: Vector2, f: Vector2, deg: float, tiles: float) -> bool:
	var d := q.distance_to(at)
	if d > tiles + PAD:
		return false
	if d < 1.2 + PAD:
		return true
	var a := acos(clampf((q - at).dot(f) / d, -1.0, 1.0))
	return a <= deg_to_rad(deg / 2.0) + PAD / d


## (THE MOTH's Eclipse, as moth_paint.gd in_eclipse strikes it: her shadow at `k` times its whole size, cast from `at` along `aim`;
## the player's margin round it: the point, or one a margin off it any of eight ways, in it)
static func _mo_eclipse(q: Vector2, at: Vector2, aim: Vector2, k: float) -> bool:
	if MOP.in_eclipse(at.x, at.y, aim.x, aim.y, q.x, q.y, k):
		return true
	for i in 8:
		var o := Vector2.RIGHT.rotated(TAU * i / 8.0) * PAD
		if MOP.in_eclipse(at.x, at.y, aim.x, aim.y, q.x + o.x, q.y + o.y, k):
			return true
	return false


## (THE MOTH's phantoms, as moth_paint.gd phantom_over strikes: within `half` (and the margin) of any of their three lanes, from
## where they set off to their end)
static func _mo_lanes(q: Vector2, at: Vector2, aim: Vector2, half: float) -> bool:
	var PH: Dictionary = MO.D()["phantoms"]
	for i in int(PH["n"]):
		var w := MOP.phantom_way(aim.x, aim.y, i)
		var d := q - at
		var along := d.x * float(w[0]) + d.y * float(w[1])
		var across := -d.x * float(w[1]) + d.y * float(w[0])
		if along >= float(PH["start"]) - float(PH["reach"]) - PAD and along <= float(PH["long"]) + float(PH["reach"]) + PAD and absf(across) <= half + PAD:
			return true
	return false


## (THE MOTH's phantoms: how long after her Swarm's burst, of her move's clock, the first phantom whose lane `q` is in reaches it; less
## than nothing, none)
static func _mo_lane_left(at: Vector2, aim: Vector2, half: float, q: Vector2) -> float:
	var PH: Dictionary = MO.D()["phantoms"]
	var best := -1.0
	for i in int(PH["n"]):
		var w := MOP.phantom_way(aim.x, aim.y, i)
		var d := q - at
		var along := d.x * float(w[0]) + d.y * float(w[1])
		var across := -d.x * float(w[1]) + d.y * float(w[0])
		if absf(across) > half + PAD or along < float(PH["start"]) - float(PH["reach"]) - PAD or along > float(PH["long"]) + float(PH["reach"]) + PAD:
			continue
		var at_t: float = i * float(PH["apart"]) + maxf(0.0, along - float(PH["reach"]) - float(PH["start"])) / float(PH["speed"])
		if best < 0.0 or at_t < best:
			best = at_t
	return best


## (THE MOTH's Unwriting: how long, of her move's clock, from her beat coming down till the ring has rolled out `r` tiles from her
## (moth.gd wave_at); past its reach, all its roll)
static func _mo_ring_t(r: float) -> float:
	var reach: float = MO.D()["waveFx"]["reach"]
	var R: float = MO.D()["ring"]["tiles"]
	if r <= 1.6:
		return 0.0
	if r >= R:
		return reach
	return reach * (1.0 - pow(1.0 - (r - 1.6) / (R - 1.6), 1.0 / 3.0))


## (THE MOTH's Unwriting, as act3/moth_marks.gd strikes it: once the ring has rolled past him (its band and the margin), nothing;
## else everywhere it will still roll over, to its reach and its band)
static func _mo_wave(q: Vector2, boss, act, bw: float) -> bool:
	if not is_instance_valid(boss) or boss.h2 == null or not is_same(boss.h2.act, act):
		return false
	var T: float = act["t"]
	var hit: float = MO.D()["moves"]["beat"]["hit"]
	var R: float = 1.6 if T < hit else MO.wave_at(T - hit)
	var d := q.distance_to(boss.world)
	return d >= R - bw - PAD and d <= float(MO.D()["ring"]["tiles"]) + bw + PAD


## (THE MOTH's Unwriting: how long, real seconds, till the ring rolls over the hero where he stands now)
func _mo_wave_left(boss, act, bw: float) -> float:
	if not is_instance_valid(boss) or boss.h2 == null or not is_same(boss.h2.act, act):
		return 0.0
	var T: float = act["t"]
	var hit: float = MO.D()["moves"]["beat"]["hit"]
	var rate := float(act.get("rate", 1.0))
	var tr := _mo_ring_t(maxf(0.0, h.world.distance_to(boss.world) - bw))
	return maxf(0.0, hit + tr - T) / rate


## (THE KING's line of sparks, as act3/gk_marks.gd strikes it: within `rr` (its reach and the player's margin) of the line from
## behind where he set off to behind where he stopped (while he runs, the lane's end `end`); once it has struck, nothing)
static func _kg_sparks(q: Vector2, p: Dictionary, end: Vector2, rr: float) -> bool:
	if float(p["c"]) != 0.0:
		return false
	var f := Vector2(p["fx"], p["fy"])
	var tail: float = KG.CHARGE["tail"]
	var to: Vector2 = Vector2(p["a"], p["b"]) if float(p["d"]) > 0.0 else end
	return KG.off_line(Vector2(p["x"], p["y"]) - f * tail, to - f * tail, q) <= rr


## (THE KING's Decree, line `l`, as act3/gk_marks.gd strikes it: a knight's body (DECREE fwd before and behind, side either side,
## the player's margin on it) anywhere along the line but its gaps, where the line will march over `q` (from where it is now to where
## it fades); once it has passed `q`, nothing)
static func _kg_decree(q: Vector2, p: Dictionary, l: int) -> bool:
	var DF: Dictionary = KG.DECREE_FX
	var r: Vector2 = Chained.from_figure(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]), q)
	var fwd: float = float(KG.DECREE["fwd"]) + PAD
	var side: float = float(KG.DECREE["side"]) + PAD
	var tt: float = float(p["t"]) - l * float(DF["apart"]) / float(DF["pace"])
	var x: float = float(p["a"]) + float(DF["pace"]) * maxf(0.0, tt - float(DF["rise"]) * 0.5)
	if r.x < x - fwd or r.x > float(p["b"]) + fwd:
		return false
	var half: float = DF["half"]
	if absf(r.y) > half + side:
		return false
	var gaps: Array = KG.DECREE_GAPS[l % KG.DECREE_GAPS.size()]
	var every: float = DF["every"]
	var y := -half
	while y <= half + 1e-6:
		var gap := false
		for g in gaps:
			if absf(y - float(g)) < every * 0.9:
				gap = true
		if not gap and absf(r.y - y) <= side:
			return true
		y += every
	return false


## (THE KING's crown: within `rr` of where it is (flying out over him from his head, it is over him); once it has slammed, nothing)
func _kg_weight(q: Vector2, p: Dictionary, rr: float) -> bool:
	if int(p["done"]) != 0:
		return false
	var c: Vector2 = h.world if float(p["t"]) < float(KG.WEIGHT_FX["fly"]) else Vector2(p["x"], p["y"])
	return q.distance_to(c) <= rr


## (THE KING's Curtains: its three streams, in his own lengths' tiles (forward, to his left, as where he stood): [from the hanging,
## the way, how far its faces fly])
static func _kg_streams(p: Dictionary) -> Array:
	var out: Array = []
	var b := Vector2(p["a"], p["b"])
	for fr in KG.CURTAINS_FX["from"]:
		var a := Vector2(float(fr[0]), float(fr[1]))
		var u: Vector2 = b - a
		var n: float = u.length()
		if n < 1e-6:
			continue
		out.append([a, u / n, float(KG.CURTAINS_FX["reach"]) + n * 0.6])
	return out


## (THE KING's Curtains, as act3/gk_marks.gd strikes it: within `rr` (a face's reach, its weave and the player's margin) of a stream,
## from its hanging as far as its faces fly, while its faces are still to come where `q` is (they let go for `long` s); four struck,
## nothing)
static func _kg_faces(q: Vector2, p: Dictionary, rr: float) -> bool:
	if int(p["d"]) >= int(KG.FACES["most"]):
		return false
	var r: Vector2 = Chained.from_figure(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]), q)
	var pace: float = KG.CURTAINS_FX["pace"]
	for s in _kg_streams(p):
		var along: float = (r - Vector2(s[0])).dot(Vector2(s[1]))
		if along < 0.0 or along > float(s[2]):
			continue
		if float(p["t"]) > along / pace + float(KG.CURTAINS_FX["long"]) + 0.1:
			continue
		if r.distance_to(Vector2(s[0]) + Vector2(s[1]) * along) <= rr:
			return true
	return false


## (THE KING's last phase: the Hush at his side; each grab of its read as it rears back: the line its arms will shoot along (8
## tiles), as near as they catch ("grab.r", his switch on), from its rearing back to their reaching where the hero stands)
func _kg_hush(boss, t: float, dangers: Array, warned: Array) -> void:
	for p in boss.mgr.perils.list:
		if str(p.get("a1", "")) != "gking:hush" or p.get("src") != boss:
			continue
		if int(p["b"]) != KG.GRABS or float(p["c"]) != 0.0:
			p["_pg"] = false
			continue
		if p.get("_pg", false):
			continue
		p["_pg"] = true
		var G: Dictionary = KG.GRAB
		var at := Vector2(p["x"], p["y"])
		var way := Vector2(cos(float(p["a"])), sin(float(p["a"])))
		var rr: float = boss.h2.size_of(boss, "grab", "r", float(G["catch"])) + PAD
		var along: float = clampf((h.world - at).dot(way), 0.0, float(G["reach"]))
		var left: float = float(G["warn"]) - float(p["d"]) + along / float(G["pace"])
		_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return int(p["done"]) == 0 and int(p["b"]) == KG.GRABS and KG.off_line(at, at + way * float(G["reach"]), q) <= rr,
			"len": maxf(0.05, left), "until": t + float(G["warn"]) + float(G["reach"]) / float(G["pace"]) + 0.1, "label": "gking:grab"}, t, dangers, warned)


## (THE CENSOR's slash, as censor.gd strikes it: before him to its reach, from his right to his left, the player's margin on it)
static func _ce_slash(q: Vector2, at: Vector2, f: Vector2, hand: int) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, hand, q)
	var S: Dictionary = CE.SLASH
	if r.x <= 0.2 - PAD or r.length() > float(S["reach"]) + CE.HERO_R * 0.5 + PAD:
		return false
	var b := rad_to_deg(atan2(r.y, r.x))
	return b >= float(S["from"]) - 10.0 and b <= float(S["to"]) + 10.0


## (his bars, as censor.gd under_bar strikes them, the player's margin on each)
static func _ce_bars(q: Vector2, bars: Array) -> bool:
	for b in bars:
		var u: float = q.x - float(b["x"]) if int(b["along"]) == 0 else q.y - float(b["y"])
		var v: float = q.y - float(b["y"]) if int(b["along"]) == 0 else q.x - float(b["x"])
		var hw: float = float(b["wide"]) / 2.0 + 0.05 if b.has("fw") else minf(float(CE.REDACT["half"]), float(b["wide"]) / 2.0 + 0.05)
		if absf(u) <= float(b["long"]) / 2.0 + 0.05 + PAD and absf(v) <= hw + PAD:
			return true
	return false


static func _rk_roll(q: Vector2, at: Vector2, f: Vector2, run: float) -> bool:
	var r: Vector2 = Chained.from_figure(at, f, 1, q)
	var R: Dictionary = RK.ROLL9
	if r.x >= -float(R["back"]) - 0.6 - PAD and r.x <= run + 0.6 + PAD and absf(r.y) <= float(R["half"]) + RK.HERO_R * 0.5 + PAD:
		return true
	return q.distance_to(at + f * run) <= float(R["endR"]) + RK.HERO_R * 0.5 + PAD


## (his stolen word: its line from where it flies to where it ends, as wide as it bursts on whoever it meets, and the ring where it
## ends)
static func _rk_word(q: Vector2, o: Vector2, f: Vector2, a: float) -> bool:
	var W: Dictionary = RK.WORDS9
	var rel := q - o
	var along := clampf(rel.dot(f), 0.0, a)
	if (o + f * along).distance_to(q) <= float(W["r"]) + PAD:
		return true
	return q.distance_to(o + f * a) <= float(W["burst"]) + PAD


## (his swarm's stream, from where he came apart to where he knots again, twice as wide as the hero, the player's margin)
static func _rk_swarm(q: Vector2, s0: Vector2, s1: Vector2) -> bool:
	var L := maxf(0.05, s0.distance_to(s1))
	var u := (s1 - s0) / L
	var rel := q - s0
	var along := rel.dot(u)
	return along >= -0.3 and along <= L + 0.3 and absf(rel.cross(u)) <= float(RK.SWARM9["half"]) + RK.HERO_R * 0.5 + PAD


## (his cistern's flooding lanes, their whole length)
static func _rk_sluice(q: Vector2, p: Dictionary) -> bool:
	var C := RK.cistern_of_peril(p)
	var c := RK.in_cistern(C, q.x, q.y)
	if c.x < -float(C["half"]) - PAD or c.x > float(C["half"]) + PAD:
		return false
	for l in RK.lanes_for(C["across"]):
		if absf(c.y - float(l["y"])) < float(l["half"]) + PAD:
			return true
	return false


## (his stolen word, read as its line is locked (WORDS9.lock): spat down it at its blow, flying at 14 tiles a second; it strikes as
## it reaches where the hero stands)
func _ratking_words(boss, t: float, dangers: Array, warned: Array) -> void:
	var ac = _act(boss)
	if ac == null or _id_of(boss, ac) != "ratking:words" or ac.has("_pw") or float(ac["t"]) < float(boss.h2.word_lock(boss)):
		return
	ac["_pw"] = true
	var rate := float(ac.get("rate", 1.0))
	var o: Array = boss.h2.word_from(boss)
	var a: float = float(ac.get("a", RK.WORDS9["reach"]))
	var pre: float = maxf(0.0, (float(RK.WORDS9["hit"]) - float(ac["t"])) / rate)
	var fly: float = clampf((h.world - Vector2(o[0])).dot(Vector2(o[1])), 0.0, a) / float(RK.WORDS9["speed"])
	_born(boss, {"shape": "fn", "fn": _rk_word.bind(Vector2(o[0]), Vector2(o[1]), a), "len": pre + fly, "until": t + pre + a / float(RK.WORDS9["speed"]) + 0.1,
		"label": "ratking:words"}, t, dangers, warned)


## (a dive of her flock in her Eclipse's dark: within its reach of where it strikes, or along the last of its line)
static func _qn_vdive(q: Vector2, to: Vector2, from: Vector2) -> bool:
	var E: Dictionary = QN.ECLIPSE
	if q.distance_to(to) <= float(E["hitR"]) + PAD:
		return true
	var L := maxf(1e-9, to.distance_to(from))
	var u := (to - from) / L
	var rel := q - from
	var along := rel.dot(u)
	return along >= L - float(E["tail"]) - PAD and along <= L + PAD and absf(rel.cross(u)) <= float(E["half"]) + PAD


## (his rings `group` of hands: within a hand's reach of one, with the player's margin)
static func _fm_ring(q: Vector2, at: Vector2, aim: float, group: Array) -> bool:
	var rel := q - at
	for i in group:
		var rr: float = FM.RINGS["radii"][i]
		if absf(rel.length() - rr) > float(FM.RINGS["r"]) + PAD:
			continue
		for a in FM.ring_hands(i)["hands"]:
			if rel.distance_to(Vector2(cos(aim + a), sin(aim + a)) * rr) <= float(FM.RINGS["r"]) + PAD:
				return true
	return false


## A warning shows: kept, and counted if he stands in what it will strike.
# --- THE WARPED WORDSMITH (the finale): what he lays, read as act3/ws_marks.gd strikes it ---

## What he laid (perils.gd "a1", "wsboss:..."): his words' meteors, orb and traps; and each of his melds as its slam lays it.
## Ground that lies and hurts while he stays in it (the floor burning where a meteor fell, a trap and its cloud) is dodged but not
## counted (`quiet`): it is his floor's, not a move of his.
func _ws_mark(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	var name := str(p["a1"]).substr(7)
	var TU: Dictionary = WSB.D()["tune"]
	var T2: Dictionary = WSB.D()["tune2"]
	var c := Vector2(p["x"], p["y"])
	var tp := float(p["t"])
	var lay: Dictionary = p.get("lay", {})
	var d := {}
	match name:
		"meteor":
			# (a meteor onto its mark: the round of its reach, from its mark showing (ws_paint.gd, its warning before it lands) to its
			# landing; then the floor burning where it fell, as far as its burning reaches, dodged but not counted)
			var land := -tp
			var warn: float = float(WSB.A("FIRE")["warn"]) + 0.15 if not WSB.AR.on() or int(p.get("aim", 0)) == 0 else float(WSB.AR.STONES["lead"])
			var show := maxf(0.0, land - warn)
			var R: float = WSB.sz(boss, "flame", "reach", float(TU["flame"]["reach"]))
			if int(p.get("aim", 0)) != 0:
				# (BY HIS PROFILE, an aimed one, "flame.aimed": put down where he stands as its mark shows: read where it is)
				_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(Vector2(p["x"], p["y"])) <= R + PAD * 0.5, "show": show,
					"len": land - show, "until": t + land + 0.1, "label": "wsboss:flame"}, t, dangers, warned)
			else:
				_born(boss, {"shape": "circle", "c": c, "r": R + PAD * 0.5, "show": show, "len": land - show, "until": t + land + 0.1, "label": "wsboss:flame"}, t, dangers, warned)
			var B: Dictionary = TU["flame"]["burn"]
			d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(Vector2(p["x"], p["y"])) <= float(B["r"]) + PAD * 0.5, "show": land + 0.3, "len": 30.0, "until": t + land + float(p["dur"]) - 0.6,
				"quiet": true, "label": "burning", "left_fn": func() -> float: return 0.8}
		"orb":
			# (Lightning's orb: its burst, the round of its reach about it where it hangs swelling, from its swelling marked to its
			# burst; its zaps find him wherever he is within their reach, and are not dodged)
			var B: Dictionary = TU["bolt"]
			var R: float = WSB.sz(boss, "lightning", "burst", float(B["burst"]["reach"])) + PAD
			var bs := float(p.get("bs", B["swell"]))
			var show := float(B["life"]) - bs - tp
			d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(Vector2(p["x"], p["y"])) <= R, "show": show, "len": bs,
				"until": t + float(B["life"]) - tp + 0.1, "label": "wsboss:lightning"}
		"trap":
			# (Poison's traps: come near one and it snaps into a cloud: dodged, not counted)
			var S: Dictionary = TU["spore"]
			var sprout := float(WSB.A("SPORE")["sprout"])
			d = {"shape": "fn", "fn": _ws_trap.bind(p), "show": maxf(0.0, sprout - tp), "len": 30.0, "until": t + float(p["dur"]) - tp,
				"quiet": true, "label": "trap", "left_fn": func() -> float: return 0.6}
		"eruption":
			# (ERUPTION: its vents, each the round of its reach, from the first vent's mark (0.75 s before it blows, ws_paint.gd) to the
			# vent nearest him blowing)
			var R: float = WSB.sz(boss, "eruption", "reach", float(T2["eruption"]["reach"])) + PAD
			var E: Dictionary = WSB.A("ERUPT")
			var first := 99.0
			var last := 0.0
			for v in lay.get("spots", []):
				first = minf(first, float(v["t"]))
				last = maxf(last, float(v["t"]))
			if first >= 99.0:
				return
			var show := maxf(0.0, first - 0.75 - tp)
			d = {"shape": "fn", "fn": _ws_vents.bind(p, R), "show": show, "len": 0.75, "until": t + last - tp + float(E["burst"]) + float(E["hold"]) + 0.05,
				"label": "wsboss:eruption", "left_fn": _ws_vents_left.bind(p, R)}
		"avalanche":
			# (AVALANCHE: the whole floor but the strip along its edge on its safe side, from the floor marked red to its front
			# coming over him)
			var AV: Dictionary = WSB.A("AVAL")
			var show := maxf(0.0, float(AV["red"][0]) - tp)
			var out := float(AV["rumble"][1])
			d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return not WSM.avalanche_spared(p, q.x, q.y), "show": show, "len": out - float(AV["red"][0]),
				"until": t + out + float(AV["cross"]) + float(AV["stream"]) + float(AV["tail"]) - tp, "label": "wsboss:avalanche", "left_fn": _ws_aval_left.bind(p)}
		"contagion":
			# (CONTAGION: the sickness spreading patch by patch from its four sparks: where it will be within the next 0.7 s, or is)
			d = {"shape": "fn", "fn": _ws_sick.bind(p, 0.7), "len": maxf(0.05, _ws_sick_left(p)), "until": t + float(p["dur"]) - tp,
				"label": "wsboss:contagion", "left_fn": _ws_sick_left.bind(p)}
		"scald":
			# (SCALD: its round of steam about where he stood (between its inner and outer edge), from its edge marked to its flash;
			# its two beams turning, each from its line marked as they come to it)
			var SC: Dictionary = WSB.A("SCALD")
			var flash := float(SC["flash"])
			var heat := float(SC["heat"][0])
			_born(boss, {"shape": "ring", "c": c, "r0": float(T2["scald"]["inner"]) - PAD, "r1": float(T2["scald"]["outer"]) + PAD, "show": maxf(0.0, heat - tp),
				"len": flash - heat, "until": t + flash + float(SC["hang"]) - tp, "label": "wsboss:scald"}, t, dangers, warned)
			var tele := float(SC["tele"][0])
			d = {"shape": "fn", "fn": _ws_beams.bind(p), "show": maxf(0.0, tele - tp), "len": float(SC["beams"][0]) - tele, "until": t + float(SC["beams"][1]) - tp,
				"label": "wsboss:scald beams", "left_fn": func() -> float: return 0.3}
		"blight":
			# (BLIGHT: wherever its rot has crept by the time the trees heave up, from the slam)
			var heave := float(WSB.A("BLIGHT")["heave"])
			d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return WSM.blight_reached(p, heave, q.x, q.y), "len": heave - tp, "until": t + heave - tp + 0.1,
				"label": "wsboss:blight"}
		"fumes":
			# (FUMES: its clouds, each as far as it spreads, from the slam to the cloud he stands in going up)
			var first := 99.0
			var last := 0.0
			for cl in lay.get("spots", []):
				first = minf(first, float(cl["done"]))
				last = maxf(last, float(cl["done"]))
			if first >= 99.0:
				return
			d = {"shape": "fn", "fn": _ws_fumes.bind(p), "len": first - tp, "until": t + last - tp + 0.1, "label": "wsboss:fumes", "left_fn": _ws_fumes_left.bind(p)}
		"wildfire":
			# (WILDFIRE: each spot as it catches and the web's burst about each, and the arcs between them, from the slam to the spot
			# nearest him catching, or the web going up)
			d = {"shape": "fn", "fn": _ws_wild.bind(p), "len": maxf(0.05, _ws_wild_left(p)), "until": t + WSM.wild_boom() - tp + 0.1, "label": "wsboss:wildfire",
				"left_fn": _ws_wild_left.bind(p)}
		"chase":
			# (BY HIS PROFILE (wsboss.gd chase): the follow-up, the round of its reach about its mark, from its mark to its strike)
			var mk := float(p["mk"])
			d = {"shape": "circle", "c": c, "r": float(p["cr"]) + PAD * 0.5, "len": maxf(0.02, mk - tp), "until": t + mk - tp + 0.1, "label": "wsboss:chase"}
		"slamlanes":
			# (BY HIS PROFILE, "slam.lanes": his slam's ring, all the floor but its lanes out from him, from the lanes marked to the
			# ring rolling over where he stands; the floor it has passed let go)
			var L: Dictionary = p["lanes"]
			var L2: Dictionary = L.duplicate()
			L2["gw"] = float(L["gw"]) - PAD * 0.5
			var mk := float(p["mk"])
			var O := Vector2(float(L["ox"]), float(L["oy"]))
			var band := float(T2["ring"]["band"])
			var pace := float(T2["ring"]["pace"])
			d = {"shape": "fn", "fn": _ws_slam.bind(p, L2, O, mk, band),
				"len": mk - tp + maxf(0.0, h.world.distance_to(O) - 0.6) / pace, "until": t + float(p["dur"]) - tp,
				"label": "wsboss:slam", "left_fn": func() -> float: return maxf(0.02, mk - float(p["t"]) + maxf(0.0, h.world.distance_to(O) - 0.6) / pace)}
		"frostbite":
			# (FROSTBITE: the gale over the whole floor but the eye round where he stood, from the slam to the gale)
			var FB: Dictionary = WSB.A("FROSTBITE")
			var E := float(T2["frostbite"]["eye"])
			d = {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(c) > E - PAD, "len": maxf(0.05, float(FB["gale"][0]) - tp),
				"until": t + float(FB["gale"][1]) - tp, "label": "wsboss:frostbite"}
		_:
			return
	_born(boss, d, t, dangers, warned)


## His hailstorm's stones and bolts, each as its mark shows (ws_paint.gd: a stone's as it is aimed, a bolt's as it locks on); its
## seven bolts counted, its rain of 110 stones (a third of them aimed at him, one every tenth of a second) dodged but not counted, as
## the Censor's ink is not (a rain to keep moving through, not a move of his); and his Thunder's strikes, each from its ring locking on
## him to its bolt, the ring following him till a moment before.
func _ws_frame(boss, t: float, dangers: Array, warned: Array) -> void:
	var T2: Dictionary = WSB.D()["tune2"]
	for p in boss.mgr.perils.list:
		if str(p["kind"]) != "a1" or p.get("src") != boss:
			continue
		var name := str(p["a1"])
		var tp := float(p["t"])
		if name == "wsboss:hailstorm":
			var H: Dictionary = WSB.A("HAIL")
			for s in p.get("lay", {}).get("spots", []):
				if s.has("_pf"):
					continue
				var r := int(s.get("r", 0))
				var st := float(s["t"])
				var mk: float = st - (float(H["boltWarn"]) if r == 2 else float(H["fall"]) + float(H["warn"]))
				if tp < mk:
					continue
				s["_pf"] = true
				var R: float = (WSB.sz(boss, "hailstorm", "bolt", float(T2["hail"]["bolt"]["reach"])) if r == 2 else WSB.sz(boss, "hailstorm", "reach", float(T2["hail"]["reach"]))) + PAD * 0.5
				_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(Vector2(s["x"], s["y"])) <= R, "len": maxf(0.02, st - tp),
					"until": t + st - tp + 0.1, "quiet": r != 2, "label": "wsboss:hailstorm"}, t, dangers, warned)
		elif name == "wsboss:orb":
			# (BY HIS PROFILE, "lightning.mark": each zap's spot, marked where he stood, from its mark to its strike)
			for z in p.get("zq", []):
				if z.has("_pf"):
					continue
				z["_pf"] = true
				var R: float = float(p.get("zr", 0.9)) + PAD * 0.5
				var zc := Vector2(float(z["x"]), float(z["y"]))
				_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(zc) <= R, "len": maxf(0.02, float(z["at"]) - tp),
					"until": t + float(z["at"]) - tp + 0.1, "label": "wsboss:zap"}, t, dangers, warned)
		elif name == "wsboss:thunder":
			for s in p.get("lay", {}).get("spots", []):
				if s.has("_pf") or tp < float(s["t"]):
					continue
				s["_pf"] = true
				var R: float = WSB.sz(boss, "thunder", "reach", float(T2["thunder"]["reach"])) + PAD
				var bt := float(s["t"]) + float(s.get("r", 0.6))
				_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return q.distance_to(Vector2(s["x"], s["y"])) <= R, "len": maxf(0.02, bt - tp),
					"until": t + bt - tp + 0.1, "label": "wsboss:thunder"}, t, dangers, warned)


## (BY HIS PROFILE, "slam.lanes": his slam's ring still to come over `q`, and `q` not in its lanes)
static func _ws_slam(q: Vector2, p: Dictionary, L: Dictionary, O: Vector2, mk: float, band: float) -> bool:
	var rr := WSM.slam_ring_at(float(p["t"]) - mk) if float(p["t"]) > mk else 0.0
	return not WSM.in_lane(L, q) and q.distance_to(O) >= rr - band - PAD


## (the charge: real seconds till the boar's front, running down its lane, comes past where he stands)
## THE WARPED WORDSMITH ANEW turns with the hero until his move is locked (ws_anew_rules.gd LOCK): his charge, gore, stomp and ice read where he points now, not where he began.
func _ws_turning(boss, act, id: String, t: float, rate: float, dangers: Array, warned: Array) -> void:
	var TU: Dictionary = WSB.D()["tune"]
	var a1: Dictionary = boss.h2.a1
	var face := func() -> Vector2: return Vector2(float(a1.get("fx", boss.face.x)), float(a1.get("fy", boss.face.y)))
	var from := func() -> Vector2: return Vector2(float(a1.get("x0", boss.world.x)), float(a1.get("y0", boss.world.y)))
	var o: Vector2 = from.call()
	var d := {"shape": "fn", "act": act, "label": id}
	match id:
		"wsboss:charge":
			var half: float = WSB.AR.WIDE + PAD
			d["fn"] = func(q: Vector2) -> bool:
				var u: Vector2 = (q - o).rotated(-(face.call() as Vector2).angle())
				return absf(u.y) <= half and u.x >= -1.4 - PAD and u.x <= float(a1.get("lane", 6.0)) + 1.9 + PAD
			d["len"] = float(WSB.A("CHARGE_STRIKE")[0]) / rate
			d["until"] = t + (float(WSB.A("CHARGE_SKID")[1]) + 0.05) / rate
			d["left_fn"] = func() -> float: return _ws_charge_left(boss, act, o, face.call())
		"wsboss:gore":
			var hit := float(WSB.A("GORE")["hit"])
			d["fn"] = func(q: Vector2) -> bool: return _ws_gore(q, o, face.call(), float(TU["gore"]["reach"]) + PAD, WSB.AR.GORE_HALF + 0.1)
			d["len"] = hit / rate
			d["until"] = t + (hit + 0.05) / rate
		"wsboss:stomp":
			var S: Dictionary = WSB.A("STOMP")
			var R: float = boss.h2.stomp_reach(boss)
			var band := float(TU["stomp"]["band"])
			var hit := float(S["hit"])
			var foot := func() -> Vector2: return o + (face.call() as Vector2) * float(TU["stomp"]["foot"])
			d["fn"] = func(q: Vector2) -> bool: return q.distance_to(foot.call()) <= R + band + PAD
			d["len"] = hit / rate
			d["until"] = t + hit / rate + float(S["rings"][2]) + float(S["ringLong"]) + 0.1
			d["left_fn"] = func() -> float: return _ws_rings_left(act, foot.call(), R, band, hit, rate)
		"wsboss:frost":
			var hit := float(WSB.A("FROST")["hit"])
			var rr: float = float(TU["frost"]["reach"]) + 0.25 + PAD
			var last := hit
			for st in WSB.D()["ice"]["steps"]:
				last = maxf(last, float(st["t"]))
			var pts := func() -> Array:
				var f: Vector2 = face.call()
				if a1.get("_ice_at") != f:
					a1["_ice_at"] = f
					var s0: Vector2 = o + f * float(WSB.D()["ice"]["from"])
					a1["_ice"] = (WSB.D()["ice"]["steps"] as Array).map(func(st): return [WSB.art_at(s0.x, s0.y, f.x, f.y, float(st["a"]), float(st["b"])), float(st["t"])])
				return a1["_ice"]
			d["fn"] = func(q: Vector2) -> bool: return _ws_ice(q, pts.call(), rr)
			d["show"] = 0.2 / rate
			d["len"] = (hit - 0.2) / rate
			d["until"] = t + hit / rate + (last - hit) + 0.15
			d["left_fn"] = func() -> float: return _ws_ice_left(act, pts.call(), rr, hit, rate)
	_born(boss, d, t, dangers, warned)


func _ws_charge_left(boss, act, o: Vector2, f: Vector2) -> float:
	if not is_instance_valid(boss) or act == null:
		return 0.0
	var along: float = (h.world - o).dot(f)
	var sc := float(boss.h2.a1.get("scale", 1.0))
	var at := float(act["t"])
	var tau: float = maxf(at, float(WSB.A("CHARGE_STRIKE")[0]))
	while tau < 3.0 and WSB.carried(tau, sc) + 1.9 < along:
		tau += 1.0 / 30.0
	return maxf(0.0, (tau - at) / float(act.get("rate", 1.0)))


## (the gore: the quarter before it to its reach; at its feet whatever way)
static func _ws_gore(q: Vector2, at: Vector2, f: Vector2, reach: float, half: float) -> bool:
	var r := q - at
	var d := r.length()
	if d > reach:
		return false
	if d < 1.2 + PAD:
		return true
	return absf(r.angle_to(f)) <= half


## (the stomp: real seconds till its first ring, rolling out from its forefeet, comes over where he stands)
func _ws_rings_left(act, foot: Vector2, R: float, band: float, hit: float, rate: float) -> float:
	var at := float(act["t"]) if act != null else hit
	var k := clampf((h.world.distance_to(foot) - band - 0.6) / maxf(0.01, R - 0.6), 0.0, 1.0)
	var u := float(WSB.A("STOMP")["ringLong"]) * (1.0 - sqrt(1.0 - k))
	return maxf(0.02, (hit - at) / rate + u)


## (Power: the round of the hammer's reach about its shadow, as it is now)
static func _ws_hammer(q: Vector2, boss, R: float) -> bool:
	if not is_instance_valid(boss) or boss.h2 == null:
		return false
	return q.distance_to(boss.h2.hammer_at(boss)) <= R


## (Frost: within a spike's reach of any spike of its five lines)
static func _ws_ice(q: Vector2, pts: Array, rr: float) -> bool:
	for e in pts:
		if q.distance_to(e[0]) <= rr:
			return true
	return false


## (Frost: real seconds till the first spike within reach of where he stands bursts up)
func _ws_ice_left(act, pts: Array, rr: float, hit: float, rate: float) -> float:
	var at := float(act["t"]) if act != null else hit
	var best := 9.0
	for e in pts:
		if h.world.distance_to(e[0]) <= rr:
			best = minf(best, float(e[1]) - hit)
	return maxf(0.02, (hit - at) / rate + (best if best < 9.0 else 0.3))


## (Poison: a trap before it snaps, as near as snaps it; its cloud while it lasts)
static func _ws_trap(q: Vector2, p: Dictionary) -> bool:
	var S: Dictionary = WSB.D()["tune"]["spore"]
	var tp := float(p["t"])
	if tp < float(WSB.A("SPORE")["sprout"]):
		return false
	var c := Vector2(p["x"], p["y"])
	if float(p["a"]) == 0.0:
		return q.distance_to(c) <= float(S["near"]) + PAD
	var u := tp - float(p["a"]) - float(S["swell"])
	return u <= float(S["long"]) and q.distance_to(c) <= float(S["cloud"]["r"]) + PAD


## (Eruption: within reach of a vent still to blow, or blowing)
static func _ws_vents(q: Vector2, p: Dictionary, R: float) -> bool:
	var E: Dictionary = WSB.A("ERUPT")
	var tp := float(p["t"])
	for v in p.get("lay", {}).get("spots", []):
		if int(v.get("done", 0)) != 0 or tp > float(v["t"]) + float(E["burst"]) + float(E["hold"]):
			continue
		if q.distance_to(Vector2(v["x"], v["y"])) <= R:
			return true
	return false


func _ws_vents_left(p: Dictionary, R: float) -> float:
	var tp := float(p["t"])
	var best := 9.0
	for v in p.get("lay", {}).get("spots", []):
		if int(v.get("done", 0)) == 0 and h.world.distance_to(Vector2(v["x"], v["y"])) <= R:
			best = minf(best, float(v["t"]) - tp)
	return maxf(0.02, best if best < 9.0 else 0.3)


## (Avalanche: real seconds till its front comes over where he stands)
func _ws_aval_left(p: Dictionary) -> float:
	var AV: Dictionary = WSB.A("AVAL")
	var Pl := WSB.place()
	var along: float = (h.world.x - float(Pl["cx"])) * float(p["fx"]) + (h.world.y - float(Pl["cy"])) * float(p["fy"]) + float(Pl["floor"])
	var out := float(AV["rumble"][1])
	return maxf(0.02, out + clampf(along / (float(Pl["floor"]) * 2.0), 0.0, 1.0) * float(AV["cross"]) - float(p["t"]))


## (Contagion: the sickness where (q) is, or will be within `lead` s)
static func _ws_sick(q: Vector2, p: Dictionary, lead: float) -> bool:
	var a := _ws_sick_at(p, q)
	var tp := float(p["t"])
	return tp + lead >= a and tp < a + float(WSB.A("CONTAGION")["sick"])


static func _ws_sick_at(p: Dictionary, q: Vector2) -> float:
	var G: Dictionary = p.get("lay", {}).get("grid", {})
	if G.is_empty():
		return INF
	var i := floori((q.x - float(G["x0"])) / float(G["size"]))
	var j := floori((q.y - float(G["y0"])) / float(G["size"]))
	var n := int(G["n"])
	if i < 0 or j < 0 or i >= n or j >= n:
		return INF
	return float(G["at"][j * n + i])


func _ws_sick_left(p: Dictionary) -> float:
	var a := _ws_sick_at(p, h.world)
	return maxf(0.02, minf(9.0, a - float(p["t"])))


## (Scald: within either beam's reach as they turn, a quarter of a second on)
static func _ws_beams(q: Vector2, p: Dictionary) -> bool:
	var half: float = float(WSB.D()["tune2"]["scald"]["beam"]["half"]) + PAD
	for kind in ["fire", "frost"]:
		for ahead in [0.0, 0.25]:
			var B := WSM.scald_beam_at(float(p["t"]) + ahead, kind)
			if B.is_empty():
				continue
			var ca := cos(float(B["ang"]))
			var sa := sin(float(B["ang"]))
			var bx := float(p["fx"]) * ca + float(p["fy"]) * sa
			var by := float(p["fy"]) * ca - float(p["fx"]) * sa
			var along := (q.x - float(p["x"])) * bx + (q.y - float(p["y"])) * by
			var across := absf(-(q.x - float(p["x"])) * by + (q.y - float(p["y"])) * bx)
			if along > 0.4 - PAD and across <= half:
				return true
	return false


## (Fumes: within a cloud, as far as it will spread, before it goes up)
static func _ws_fumes(q: Vector2, p: Dictionary) -> bool:
	var tp := float(p["t"])
	for cl in p.get("lay", {}).get("spots", []):
		if tp < float(cl["done"]) and q.distance_to(Vector2(cl["x"], cl["y"])) <= float(cl.get("r", 1.5)) + PAD:
			return true
	return false


func _ws_fumes_left(p: Dictionary) -> float:
	var tp := float(p["t"])
	var best := 9.0
	for cl in p.get("lay", {}).get("spots", []):
		if tp < float(cl["done"]) and h.world.distance_to(Vector2(cl["x"], cl["y"])) <= float(cl.get("r", 1.5)) + PAD:
			best = minf(best, float(cl["done"]) - tp)
	return maxf(0.02, best if best < 9.0 else 0.3)


## (Wildfire: within a spot's reach as it catches, the web's burst about each, or an arc between two lit)
static func _ws_wild(q: Vector2, p: Dictionary) -> bool:
	var W: Dictionary = WSB.D()["tune2"]["wildfire"]
	var tp := float(p["t"])
	if tp > WSM.wild_boom():
		return false
	var spots: Array = p.get("lay", {}).get("spots", [])
	for s in spots:
		if q.distance_to(Vector2(s["x"], s["y"])) <= (float(WSB.AR.WILD["whole"]) if WSB.AR.on() else float(W["boom"]["reach"])) + PAD:
			return true
	for l in p.get("lay", {}).get("links", []):
		var a: Dictionary = spots[int(l[0])]
		var b: Dictionary = spots[int(l[1])]
		if tp + 0.3 < maxf(float(a["t"]), float(b["t"])):
			continue
		var A := Vector2(a["x"], a["y"])
		var v := Vector2(b["x"], b["y"]) - A
		var L := maxf(0.0001, v.length())
		var u := (q - A).dot(v) / (L * L)
		if u >= 0.0 and u <= 1.0 and absf((-(q.x - A.x) * v.y + (q.y - A.y) * v.x) / L) <= (float(WSB.AR.WILD["way"]) if WSB.AR.on() else float(W["arc"]["half"])) + PAD:
			return true
	return false


func _ws_wild_left(p: Dictionary) -> float:
	var W: Dictionary = WSB.D()["tune2"]["wildfire"]
	var tp := float(p["t"])
	var best: float = WSM.wild_boom() - tp
	for s in p.get("lay", {}).get("spots", []):
		if float(s["t"]) > tp and h.world.distance_to(Vector2(s["x"], s["y"])) <= (float(WSB.AR.WILD["whole"]) if WSB.AR.on() else float(W["boom"]["reach"])) + PAD:
			best = minf(best, float(s["t"]) - tp)
	return maxf(0.02, best)


func _born(boss, d: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	if not d.has("len"):
		# (a move of a new fight it has no measure for)
		return
	# (a mark that shows a moment after it is laid: `show` seconds on)
	d["born"] = t + float(d.get("show", 0.0))
	# (whose it is: floor 13's pair each his own)
	if not d.has("b"):
		d["b"] = boss
	d["strike"] = float(d["born"]) + float(d["len"])
	if not d.has("act"):
		d["act"] = null
	# (whether one who saw it REACT after it showed could have walked out of it in time: straight out the shortest way, at a walk)
	if kind == "wsboss" and _inside(boss, d, h.world):
		var avail: float = float(d["left_fn"].call()) if d.has("left_fn") else float(d["len"])
		d["fit"] = REACT + _out_dist(boss, d, h.world) / PACE <= avail + 0.02
	else:
		d["fit"] = true
	# (a quiet one, the Warden's bolts in their flight, is dodged but not counted: his fan was counted as he wound it up)
	if _inside(boss, d, h.world) and not d.get("quiet", false):
		# (the Censor's ink: counted apart from his moves)
		if d.get("aside", false):
			_aside.append([d["label"], float(d["len"])])
		else:
			warned.append([d["label"], float(d["len"])])
	dangers.append(d)


## How far from `p` the nearest way out of danger `d` is (sixteen ways round tried, in tenths of a tile; 7 at most).
func _out_dist(boss, d: Dictionary, p: Vector2) -> float:
	var best := 7.0
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		while s < best:
			s += 0.1
			if not _inside(boss, d, p + w * s):
				best = minf(best, s + 0.15)
				break
	return best


## A landed blow, as the player could have seen it: "fit" (he stood in what marked it, and it gave him time to walk out),
## "quick" (he stood in what marked it, but it did not), "none" (nothing marked it where he stood).
func _seen_as(boss, dangers: Array) -> String:
	var got := "none"
	for d in dangers:
		if not _inside(boss, d, h.world):
			continue
		if bool(d.get("fit", true)):
			return "fit"
		got = "quick"
	return got


func _inside(boss, d: Dictionary, p: Vector2) -> bool:
	if d["shape"] == "circle":
		if d.get("follow", false) and not is_instance_valid(d.get("b", boss)):
			return false
		var c: Vector2 = d.get("b", boss).world if d.get("follow", false) else d["c"]
		return p.distance_to(c) <= float(d["r"])
	if d["shape"] == "fn":
		return bool(d["fn"].call(p))
	if d["shape"] == "ring":
		var dd: float = p.distance_to(d["c"])
		return dd >= float(d["r0"]) and dd <= float(d["r1"])
	if d["shape"] == "outside":
		var c: Vector2 = d["c"]
		return not Stag.inside_clearing(p.x, p.y, c.x, c.y, float(d["k"]), PAD)
	if d["shape"] == "circles":
		for c in d["cs"]:
			if p.distance_to(c) <= float(d["r"]):
				return true
		return false
	if d["shape"] == "sector":
		var q: Vector2 = Chained.from_figure(d["at"], d["face"], int(d["hand"]), p)
		if q.length() > float(d["r"]):
			return false
		# (at his feet, it strikes whatever way: within his body)
		if q.length() <= 0.6:
			return true
		var b := atan2(q.y, q.x)
		return b >= float(d["b0"]) and b <= float(d["b1"])
	var r: Vector2 = Chained.from_figure(d["at"], d["face"], int(d["hand"]), p)
	return r.x >= float(d["f0"]) and r.x <= float(d["f1"]) and r.y >= float(d["l0"]) and r.y <= float(d["l1"])


## WHAT RUNS OVER THE WHOLE FLOOR (a danger with `roll`: in how many seconds it is on him; `from`: where it runs out from): there is no way out of it, he rolls through it toward where it
## comes from, just before it is on him. His hand is as good as ROLL_MISS says: that much too soon or too late, at the most.
var ROLL_MISS := 0.13
var _rolled := -9.0

func _rolls_through(dangers: Array, t: float) -> bool:
	for d in dangers:
		if not d.has("roll") or d.get("rolled", false):
			continue
		if not d.has("miss"):
			d["miss"] = randf_range(-ROLL_MISS, ROLL_MISS)
		var left: float = d["roll"].call()
		if left < -0.1:
			d["rolled"] = true
			continue
		# (the first of its safe time is on it)
		if t < float(d["born"]) + REACT * 0.7 or left > 0.09 + float(d["miss"]):
			continue
		d["rolled"] = true
		if t - _rolled < 1.55 or h.held > 0.0:
			continue
		_rolled = t
		var way: Vector2 = (d["from"] - h.world).normalized() if h.world.distance_to(d["from"]) > 0.4 else Vector2(1, 0)
		if h.roll != null:
			h.auto_roll = h.world + way * 3.0
		else:
			h.auto_lunge = h.world + way * 3.0
		return true
	return false


## The way out of the most pressing danger he stands in, read REACT after it showed: {way, dist, left}; {} if none. Sixteen ways
## round him tried, each walked out along in tenths of a tile until he is out of it; a way that meets a wall, or ends in another
## danger already seen, left out; the shortest of the rest.
func _escape(boss, dangers: Array, t: float) -> Dictionary:
	var best = null
	for d in dangers:
		if d.has("roll") or t < float(d["born"]) + REACT or not _inside(boss, d, h.world):
			continue
		if best == null or float(d["strike"]) < float(best["strike"]):
			best = d
	if best == null:
		return {}
	var others: Array = dangers.filter(func(x): return not is_same(x, best) and not x.has("roll") and t >= float(x.get("seen", x["born"])) + REACT)
	var pick := {}
	var fallback := {}
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		var ok := true
		while s < 7.0:
			s += 0.1
			var p: Vector2 = h.world + w * s
			if not boss.mgr.clear(p.x, p.y, 0.3):
				ok = false
				break
			if not _inside(boss, best, p):
				break
		if not ok or s >= 7.0:
			continue
		s += 0.15
		var end: Vector2 = h.world + w * s
		var clean := not others.any(func(x): return _inside(boss, x, end))
		if clean and (pick.is_empty() or s < float(pick["dist"])):
			pick = {"way": w, "dist": s}
		if fallback.is_empty() or s < float(fallback["dist"]):
			fallback = {"way": w, "dist": s}
	if pick.is_empty():
		pick = fallback
	if pick.is_empty():
		var off: Vector2 = h.world - boss.world
		pick = {"way": off.normalized() if off.length() > 0.05 else -boss.face, "dist": 1.0}
	pick["left"] = float(best["left_fn"].call()) if best.has("left_fn") else float(best["strike"]) - t
	return pick



# --- THE DROWNED EYE (floor 10): his fight read as a player reads it (colossus_fight.gd) ---

## What the player goes for: {at, r, real}. The boss; for the Drowned Eye the nearest of his tentacles his blows reach now, or his
## body in phase 3 where it is reached; none (between his phases): the stone's back edge, his middle, and no swing.
func _target(boss) -> Dictionary:
	# (THE CANTOR'S CHOIR, boss_shapes.gd: while it sings, the good player of its film goes for its nearest singer first)
	if SINGERS_FIRST > 0 and boss.h2 != null and "singers" in boss.h2:
		var up: Array = boss.h2.singers.filter(func(o): return is_instance_valid(o) and not o.dead)
		if not up.is_empty() and boss.h2.singers.size() - up.size() < SINGERS_FIRST:
			up.sort_custom(func(x, y): return h.world.distance_to(x.world) < h.world.distance_to(y.world))
			return {"at": up[0].world, "r": float(up[0].r), "real": true}
	var ft := Shapes.film_target(boss, h)
	if not ft.is_empty():
		return ft
	if PAIR.has(kind):
		# (FLOOR 13'S PAIR: the nearer of the two standing; kept on him till the other is 2 tiles nearer, or he falls)
		var stand: Array = [_boss, _partner].filter(func(x): return x != null and is_instance_valid(x) and not x.dead)
		if stand.is_empty():
			return {"at": boss.world if is_instance_valid(boss) else h.world, "r": float(boss.r) if is_instance_valid(boss) else 0.0, "real": false}
		var near = stand[0]
		for x in stand:
			if h.world.distance_to(x.world) < h.world.distance_to(near.world):
				near = x
		if not is_instance_valid(_tg_pick) or not stand.has(_tg_pick) or h.world.distance_to(near.world) < h.world.distance_to(_tg_pick.world) - 2.0:
			_tg_pick = near
		return {"at": _tg_pick.world, "r": float(_tg_pick.r), "real": true}
	if kind != "eye":
		return {"at": boss.world, "r": float(boss.r), "real": true}
	var f = boss.h2.a1.get("fight")
	var S: Vector2 = Colossus.stone_of(boss)
	if f != null and f.mode == "belly":
		# (in his belly: his eye where it sticks; while it looks, behind the cart from it, where its light does not reach; else the nearest of the drowned)
		if f.belly.eye == "stuck":
			return {"at": boss.world, "r": float(boss.r), "real": true}
		if f.belly.eye in ["down", "look", "aim", "strike"]:
			var by: Vector2 = CF.Belly.to_stone(CF.Belly.CART + (CF.Belly.CART - Vector2(f.belly.eye_at(f.belly.light).x, f.belly.eye_at(f.belly.light).z)).normalized() * 52.0)
			return {"at": CF.stone_to_world(S, by.x, by.y), "r": -1.4, "real": false}
		var man = null
		for t in boss.h2.a1.get("men", {}).values():
			if t != null and is_instance_valid(t) and not t.dead and t.h2.reachable(t) and (man == null or h.world.distance_to(t.world) < h.world.distance_to(man.world)):
				man = t
		if man != null:
			return {"at": man.world, "r": float(man.r), "real": true}
		var dry: Vector2 = CF.Belly.to_stone(Vector2(104, 80))
		return {"at": CF.stone_to_world(S, dry.x, dry.y), "r": -1.0, "real": false}
	if f != null and f.ph == 3 and f.mode == "fight" and boss.h2.reachable(boss):
		return {"at": boss.world, "r": float(boss.r), "real": true}
	var best = null
	for t in boss.h2.a1.get("arms", {}).values():
		if t == null or not is_instance_valid(t) or t.dead or not t.h2.reachable(t):
			continue
		if best == null or h.world.distance_to(t.world) < h.world.distance_to(best.world):
			best = t
	if best != null:
		return {"at": best.world, "r": float(best.r), "real": true}
	return {"at": CF.stone_to_world(S, 8.5, 2.5), "r": 0.0, "real": false}


## His fight's threats this frame, each a danger kept by its key (born as first read; its strike, as it moves, read again every
## frame); the moves begun this frame, by name.
var _eye_mode := ""
func _eye_dangers(boss, t: float, dangers: Array, warned: Array) -> Array:
	var f = boss.h2.a1.get("fight")
	var begun: Array = []
	if f == null or f.mode == "idle":
		return begun
	if OS.has_environment("WS_PROFILE_MODES") and _eye_mode != "%d %s" % [f.ph, f.mode]:
		print("BOSSPROFILE at %.1f s: %d %s, his bar %.2f, the hero's life %.2f" % [t, f.ph, f.mode, boss.life / boss.max_life, h.life / h.max_life])
		_eye_mode = "%d %s" % [f.ph, f.mode]
	var S: Vector2 = Colossus.stone_of(boss)
	var st := func(p: Vector2) -> Vector2: return CF.world_to_stone(S, p.x, p.y)
	var hs: Vector2 = st.call(h.world)
	var R: float = CF.HERO_R + 0.1
	var W: float = CF.STONE["w"]
	var live := {}
	var sr: float = float(f.get("slam_rate"))
	var er: float = float(f.get("eye_rate"))
	var gr: float = float(f.get("gaze_rate"))
	var put := func(key: String, label: String, left: float, fn: Callable, move := "") -> void:
		live[key] = true
		if move != "" and not _eye_moves.has(move):
			_eye_moves[move] = true
			begun.append(label)
		var d = _eye_seen.get(key)
		if d == null:
			d = {"shape": "fn", "fn": fn, "len": maxf(0.0, left), "until": t + 0.15, "label": label}
			_eye_seen[key] = d
			_born(boss, d, t, dangers, warned)
		else:
			d["fn"] = fn
			d["strike"] = t + maxf(0.0, left)
			d["until"] = t + 0.15
			if not dangers.any(func(x): return is_same(x, d)):
				dangers.append(d)
	# (IN HIS BELLY: his eye's strike where it has found him, the drowned men's blows, the bile he stands in)
	if f.mode == "belly":
		var Q = f.belly
		if Q.eye == "aim" or Q.eye == "strike":
			var sp: Vector2 = Q.spot
			var bk0 := "eyebelly@%.1f" % (f.time - Q.eye_t - (float(CF.Belly.EYE["aim"]) if Q.eye == "strike" else 0.0))
			put.call(bk0, "eye strike", float(CF.Belly.EYE["aim"]) + float(CF.Belly.EYE["strike"]) - Q.eye_t if Q.eye == "aim" else float(CF.Belly.EYE["strike"]) - Q.eye_t,
				func(p): return CF.Belly.to_px(st.call(p)).distance_to(sp) < (float(CF.Belly.EYE["hit"]) + R) * CF.Belly.TILE, bk0)
		for q in Q.men:
			if q.state == "strike" and not q.hit:
				var mp: Vector2 = q.p
				put.call("man%d@%.1f" % [q.id, f.time - q.t], "soldier", float(CF.Belly.MEN["wind"]) - q.t, func(p): return CF.Belly.to_px(st.call(p)).distance_to(mp) < (float(CF.Belly.MEN["reach"]) + 0.1) * CF.Belly.TILE)
		var lv: float = Q.level
		if lv > -5.0:
			put.call("bath", "bile bath", 0.4, func(p):
				var pp: Vector2 = CF.Belly.to_px(st.call(p))
				return CF.Belly.ground(pp) < lv - 1.0 and not CF.Belly.on_cart(pp))
	# (his tentacles' slams: the line laid toward him, struck at its hit)
	for a in f.arms:
		if a.state == "slam" and a.line != null and not a.landed:
			var ln: Dictionary = a.line
			var k := "slam%d@%.2f" % [a.id, f.time - a.t / sr]
			put.call(k, "slam", (CF.SLAM["hit"] - a.t) / sr, func(p): return CF.off_line(st.call(p), ln) < CF.SLAM["width"] / 2.0 + R, k)
	# (the water slams: a wave over the whole stone, from its end; both at once, each to the middle, and the crash there)
	var tw := func(from: String, v: float) -> float:
		return ((hs.x - R if from == "l" else W - hs.x - R) + CF.WAVE["off"] + CF.WAVE["slant"] * clampf(v, 0.0, CF.STONE["d"])) / CF.WAVE["speed"]
	var short := func(from: String, meets: bool) -> bool:
		return meets and ((from == "l" and hs.x - R > W / 2.0) or (from == "r" and hs.x + R < W / 2.0))
	var crash_left := INF
	for a in f.arms:
		if a.state == "smash" and not a.landed:
			var from := "l" if a.side == "l" else "r"
			var mk := "water@%.1f" % (f.time - a.t)
			if not short.call(from, a.pair):
				put.call("wave_" + from, "wave", CF.SMASH["hit"] - a.t + tw.call(from, hs.y), func(_p): return true, mk)
			elif not _eye_moves.has(mk):
				_eye_moves[mk] = true
				begun.append("wave")
			if a.pair:
				crash_left = minf(crash_left, CF.SMASH["hit"] - a.t + (W / 2.0 + CF.WAVE["off"]) / CF.WAVE["speed"] + CF.CRASH["hit"])
	for w in f.waves:
		if w.passed:
			continue
		if not short.call(w.from, w.meets):
			put.call("wave_" + w.from, "wave", tw.call(w.from, hs.y) - w.t, func(_p): return true)
		if w.meets:
			crash_left = minf(crash_left, (W / 2.0 + CF.WAVE["off"]) / CF.WAVE["speed"] - w.t + CF.CRASH["hit"])
	if not f.crash.is_empty() and not f.crash["hit"]:
		crash_left = CF.CRASH["hit"] - float(f.crash["t"])
	if crash_left < INF:
		put.call("crash", "crash", crash_left, func(p): return st.call(p).distance_to(Vector2(W / 2.0, CF.CRASH["v"])) < CF.CRASH["r"] + R)
	# (the shovel: four hooks scraping along the stone toward his maw, one edge's band each; too near his maw, the snap)
	var SH = f.shovel
	if SH != null:
		var sk := "shovel@%.1f" % (f.time - SH.t)
		if not _eye_moves.has(sk):
			_eye_moves[sk] = true
			begun.append("shovel")
		var hooks: Array = CF.SHOVEL["hooks"]
		for i in hooks.size():
			var hk: Dictionary = hooks[i]
			if SH.hooks[i]["passed"] or SH.t < float(hk["at"]) or SH.t >= float(hk["at"]) + CF.HOOK["scrape"][1]:
				continue
			var edge: String = hk["edge"]
			var end: String = SH.end
			var at: float = hk["at"]
			var now: float = SH.t
			var gone := func(sp: Vector2) -> bool:
				var fr: float = CF.hook_front(end, now - at)
				if fr == INF:
					return false
				return fr + CF.HOOK["thick"] < sp.x - R if end == "l" else fr - CF.HOOK["thick"] > sp.x + R
			var left := 3.0
			var tau := 0.0
			while tau < 3.0:
				var fr: float = CF.hook_front(end, now + tau - at)
				if fr != INF and ((hs.x + R >= fr and hs.x - R <= fr + CF.HOOK["thick"]) if end == "l" else (hs.x - R <= fr and hs.x + R >= fr - CF.HOOK["thick"])):
					left = tau
					break
				tau += 1.0 / 30.0
			put.call("hook%d@%.1f" % [i, f.time - SH.t], "hook", left, func(p):
				var sp: Vector2 = st.call(p)
				return CF.hook_covers(edge, sp.y) and not gone.call(sp))
		if SH.t >= CF.SHOVEL["gape"][0] and SH.t < CF.SNAP["last"]:
			var end2: String = SH.end
			var left2: float = CF.SNAP["shut"] - SH.snap if SH.snapping and not SH.snapped else 0.6
			put.call("maw@%.1f" % (f.time - SH.t), "snap", left2, func(p): return CF.in_snap(end2, st.call(p)))
	# (his body's own: the gaze swept from where it is aimed, the bile where the hero stood; phase 3's eye: the gaze and the slam)
	for B in [f.body2, f.eye]:
		if B == null:
			continue
		var bk := "%s@%.1f" % [B.kind, f.time - B.t / (gr if B.kind == "gaze" else (er if B.kind == "slam" else 1.0))]
		if B.kind == "gaze":
			if B.landed or B.t >= CF.GAZE["warn"] + CF.GAZE["sweep"]:
				continue
			var o: Vector2 = B.at
			var lo: float = minf(B.a0, B.a1)
			var hi: float = maxf(B.a0, B.a1)
			put.call(bk, "gaze", (CF.GAZE["warn"] - B.t) / gr, func(p):
				var sp: Vector2 = st.call(p)
				var far: float = maxf(0.5, sp.distance_to(o))
				var sl: float = atan((CF.GAZE["width"] / 2.0 + R) / far) / CF.D
				var deg: float = atan2(sp.x - o.x, sp.y - o.y) / CF.D
				return deg >= lo - sl and deg <= hi + sl, bk)
		elif B.kind == "bile":
			if B.landed:
				continue
			var o2: Vector2 = B.at
			put.call(bk, "bile", CF.BODY2["bile"]["land"] - B.t, func(p): return st.call(p).distance_to(o2) < CF.BODY2["bile"]["splash"] + R, bk)
		elif B.kind == "slam":
			if B.landed:
				continue
			var o3: Vector2 = B.at
			put.call(bk, "eye slam", (CF.EYE_SLAM["hit"] - B.t) / er, func(p): return st.call(p).distance_to(o3) < CF.EYE_SLAM["r"] + R, bk)
	for q in f.pools:
		var qa := Vector2(q.u, q.v)
		var qt: float = q.t
		put.call("pool%.1f,%.1f" % [q.u, q.v], "pool", 0.5, func(p): return st.call(p).distance_to(qa) < CF.pool_r(qt) + R)
	for r in f.rains:
		if r.t >= CF.RAIN["warn"]:
			continue
		var ra := Vector2(r.u, r.v)
		put.call("rain%.1f,%.1f@%.1f" % [r.u, r.v, f.time - r.t], "rain", CF.RAIN["warn"] - r.t, func(p): return st.call(p).distance_to(ra) < CF.RAIN["r"] + R,
			"rain@%.1f" % (f.time - r.t))
	for k in _eye_seen.keys():
		if not live.has(k):
			_eye_seen.erase(k)
	return begun

# --- THE TABLE ---

static func _mean(a: Array) -> float:
	if a.is_empty():
		return 0.0
	var s := 0.0
	for x in a:
		s += float(x)
	return s / a.size()


func _of(res: Dictionary, side: String, player: String, key: String) -> Array:
	var L: Array = []
	if not res.has(side) or not res[side].has(player):
		return L
	for r in res[side][player]:
		if not r.is_empty():
			L.append(r[key])
	return L


## (the records of one side and player, each fight's)
func _of_recs(res: Dictionary, side: String, player: String) -> Array:
	var L: Array = []
	if not res.has(side) or not res[side].has(player):
		return L
	for r in res[side][player]:
		if not r.is_empty():
			L.append(r)
	return L


## The measures of one side: {name: value text}.
func _side(res: Dictionary, side: String) -> Dictionary:
	var o := {}
	if not res.has(side):
		return o
	var all: Array = []
	for player in res[side]:
		for r in res[side][player]:
			if not r.is_empty():
				all.append(r)
	if all.is_empty():
		return o
	var basic_id: String = all[0]["basic"]
	o["moves begun a minute"] = "%.1f" % _mean(_of(res, side, "good", "begun") + _of(res, side, "careless", "begun"))
	o["moves to dodge a minute (good)"] = "%.1f" % _mean(_of(res, side, "good", "dodge_n"))
	if kind == "censor":
		# (the Censor's ink, his floor's: dodged, counted apart; its warnings)
		var ia: Array = []
		for w in _of(res, side, "good", "aside"):
			for x in w:
				ia.append(x[1])
		o["  his ink to dodge a minute (good), apart"] = "%.1f (warned %.2f s)" % [_mean(_of(res, side, "good", "aside_n")), _mean(ia)]
	if kind == "moth":
		# (the Moth's Hush, laid before her and shed over him: ground that bites again and again, not her blow; dodged, counted apart)
		var ha: Array = []
		for w in _of(res, side, "good", "aside"):
			for x in w:
				ha.append(x[1])
		o["  her Hush to keep out of a minute (good), apart"] = "%.1f (marked %.2f s before it bites)" % [_mean(_of(res, side, "good", "aside_n")), _mean(ha)]
	# (each warning's length, by what it was, as the good player met them)
	var by := {}
	for w in _of(res, side, "good", "warned"):
		for x in w:
			if not by.has(x[0]):
				by[x[0]] = []
			by[x[0]].append(x[1])
	var ws: Array = []
	var lo := 99.0
	var hi := 0.0
	for k in by:
		var m := _mean(by[k])
		lo = minf(lo, m)
		hi = maxf(hi, m)
		ws.append("%s %.2f" % [k, m])
	o["warnings, s"] = ("%.2f-%.2f" % [lo, hi]) if not ws.is_empty() else "-"
	o["  each warning, s"] = ", ".join(ws) if not ws.is_empty() else "-"
	o["good: hits taken a minute"] = "%.1f" % _mean(_of(res, side, "good", "hits"))
	if kind == "wsboss":
		o["  of them: marked, time to walk out / marked, too quick / unmarked"] = "%.1f / %.1f / %.1f" % [_mean(_of(res, side, "good", "hit_fit")),
			_mean(_of(res, side, "good", "hit_quick")), _mean(_of(res, side, "good", "hit_none"))]
	o["good: flasks"] = "%.1f" % _mean(_of(res, side, "good", "flasks"))
	o["good: falls"] = "%.1f" % _mean(_of(res, side, "good", "falls"))
	o["good: fight, s"] = "%.0f" % _mean(_of(res, side, "good", "t"))
	o["careless: falls"] = "%.1f" % _mean(_of(res, side, "careless", "falls"))
	o["careless: flasks"] = "%.1f" % _mean(_of(res, side, "careless", "flasks"))
	o["careless: fight, s"] = "%.0f" % _mean(_of(res, side, "careless", "t"))
	# (harm per landed blow, both players' blows: his basic blow, his first move's first; his heaviest, by move and place in it)
	var g := {}
	var single := 0.0
	var single_mv := ""
	var tops := {}
	for r in all:
		for b in r["blows"]:
			var k := "%s #%d" % [b["mv"], b["idx"]]
			if not g.has(k):
				g[k] = []
			g[k].append(b["share"])
			tops[k] = maxf(float(tops.get(k, 0.0)), float(b["top"]))
			if float(b["hard"]) > 1.0 and float(b["top"]) > single:
				single = float(b["top"])
				single_mv = k
	var basic := _mean(g.get(basic_id + " #1", []))
	var heavy := 0.0
	var heavy_k := ""
	for k in g:
		if g[k].size() >= 2 and _mean(g[k]) > heavy:
			heavy = _mean(g[k])
			heavy_k = k
	# (which moves he began, a minute, both players; and each blow as it landed, its mean share and how many times: for Design)
	var used := {}
	var secs := 0.0
	for r in all:
		secs += float(r["t"])
		for id in r["begun_ids"]:
			used[id] = int(used.get(id, 0)) + 1
	var us: Array = []
	for id in used:
		us.append("%s %.1f" % [id, used[id] / maxf(secs, 1.0) * 60.0])
	o["  each move begun, a minute"] = ", ".join(us) if not us.is_empty() else "-"
	var ls: Array = []
	for k in g:
		ls.append("%s %.0f%% x%d" % [k, _mean(g[k]) * 100.0, g[k].size()])
	o["  each blow landed, mean, times"] = ", ".join(ls) if not ls.is_empty() else "-"
	var hi_k: Array = tops.keys()
	hi_k.sort_custom(func(x, y): return tops[x] > tops[y])
	print("BOSSPROFILE TOPS " + ", ".join(hi_k.slice(0, 8).map(func(x): return "%s %.1f%%" % [x, 100.0 * float(tops[x])])))
	# (the good player's alone: which of his moves land on one who dodges, times a minute)
	var gm := {}
	var gs := 0.0
	for r in _of_recs(res, side, "good"):
		gs += float(r["t"])
		for b in r["blows"]:
			if int(b["idx"]) <= 1:
				gm[b["mv"]] = int(gm.get(b["mv"], 0)) + 1
	var gl: Array = []
	for k in gm:
		gl.append("%s %.1f" % [k, gm[k] / maxf(gs, 1.0) * 60.0])
	o["  good: each move landed, a minute"] = ", ".join(gl) if not gl.is_empty() else "-"
	o["basic blow, % of a hero"] = "%.0f%%" % (basic * 100.0)
	o["heaviest blow, %"] = "%.0f%% (%s)" % [heavy * 100.0, heavy_k]
	var worst := 0.0
	var worst_k := ""
	var worst_fell := false
	for r in all:
		for gr in r["groups"]:
			if float(gr["top"]) > worst:
				worst = float(gr["top"])
				worst_k = "%s, %s" % [" then ".join(gr["mv"]), r["cls"]]
				worst_fell = gr["fell"]
	o["worst move or chain, top of roll"] = "%.0f%% (%s)%s" % [worst * 100.0, worst_k, " FELL" if worst_fell else ""]
	o["worst one harder blow, top of roll"] = ("%.0f%% (%s)" % [single * 100.0, single_mv]) if single > 0.0 else "none harder"
	o["his life"] = "%d" % int(all[0]["life"])
	o["_worst"] = worst
	o["_single"] = single
	return o


func _table(res: Dictionary, sides: PackedStringArray, players: PackedStringArray) -> void:
	var T: Dictionary = TARGETS.get(kind, {})
	var off := _side(res, "off")
	var on := _side(res, "on")
	var tg := {}
	if not T.is_empty():
		tg = {"moves to dodge a minute (good)": str(T["moves"]), "warnings, s": "%.1f-%.1f" % T["warn"], "good: hits taken a minute": "%.1f" % T["hits"],
			"good: flasks": "%d-%d" % T["flasks"], "good: falls": "1 in 10 at most", "good: fight, s": str(T["fight"]),
			"careless: falls": "%d-%d" % T["falls"], "basic blow, % of a hero": "%d%%" % T["basic"], "heaviest blow, %": "%d%%" % T["heavy"],
			"worst move or chain, top of roll": "80% at most", "worst one harder blow, top of roll": "60% at most"}
	_put("")
	_put("=== %s (%s), floor %d: today against target ===" % [kind, T.get("profile", "?"), FLOOR_OF[kind]])
	_put("%-38s %-24s %-24s %s" % ["", "TODAY (switch off)", "BOSS_FEAR ON", "TARGET (part h)"])
	var names: Array = []
	for k in (on if not on.is_empty() else off):
		if not str(k).begins_with("_"):
			names.append(k)
	for k in names:
		_put("%-38s %-24s %-24s %s" % [k, str(off.get(k, "-")), str(on.get(k, "-")), str(tg.get(k, ""))])
	for s in [off, on]:
		if s.has("_worst") and (float(s["_worst"]) > 0.8 or float(s["_single"]) > 0.6):
			_put("RULE 3 BROKEN (%s): a move or chain past four fifths of a whole hero, or one harder blow past three fifths" % ("off" if is_same(s, off) else "on"))


# --- THE FILM ---

## (the film's line, from the top: below the game's own word toast, "You hold a word", which covered it at 64)
const FILM_TOP := 104


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = M._arg("boss") if M._arg("boss") != "" else (OS.get_environment("WS_PROFILE_BOSS") if OS.has_environment("WS_PROFILE_BOSS") else "chained")
	var cls: String = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior").split(" ", false)[0]
	var secs := float(OS.get_environment("WS_PROFILE_FILM")) if OS.has_environment("WS_PROFILE_FILM") else 20.0
	# (WS_PROFILE_KEEP: he keeps so many tiles off, as one who strikes from afar does)
	if OS.has_environment("WS_PROFILE_KEEP"):
		KEEP = float(OS.get_environment("WS_PROFILE_KEEP"))
	if OS.has_environment("WS_PROFILE_EVADE"):
		EVADE_EVERY = float(OS.get_environment("WS_PROFILE_EVADE"))
	var was: bool = Fear.BOSS_FEAR
	var was_live: bool = Fear.live(kind)
	# (WS_PROFILE_FILEWORDS=1: his file's words both sides, so that the two films meet the same boss)
	var was_roll: bool = M.visit_roll
	if OS.get_environment("WS_PROFILE_FILEWORDS") == "1":
		M.visit_roll = false
	HeroS.BOSS_HIT_HARDER = false
	for side in ["off", "on"]:
		Fear.BOSS_FEAR = side == "on"
		Fear.set_live(kind, side == "on")
		# (WS_PROFILE_FILM_SEED: the film's own seed, the same for both sides; 4242)
		seed(int(OS.get_environment("WS_PROFILE_FILM_SEED")) if OS.has_environment("WS_PROFILE_FILM_SEED") else 4242)
		var fd := "%s/frames_%s" % [dir, side]
		DirAccess.make_dir_recursive_absolute(fd)
		var layer := CanvasLayer.new()
		layer.layer = 120
		# (a plain line over it: which it is and what changed; WS_PROFILE_FILM_OFF / _ON its words, else these; and under it the
		# hero's life and Barrier and the boss's life, as they are, every frame)
		var said: String = OS.get_environment("WS_PROFILE_FILM_" + side.to_upper()) if OS.has_environment("WS_PROFILE_FILM_" + side.to_upper()) \
			else ("TODAY (BOSS_FEAR off)  -  %s, the good player (%s)" % [kind, cls] if side == "off" else "BOSS_FEAR on: the FEAR table  -  %s, the good player (%s)" % [kind, cls])
		var lab := Label.new()
		lab.text = said.replace("|", "\n")
		lab.position = Vector2(16, FILM_TOP)
		lab.add_theme_font_size_override("font_size", 26)
		lab.add_theme_color_override("font_color", Color(1, 1, 1))
		lab.add_theme_color_override("font_outline_color", Color(0, 0, 0))
		lab.add_theme_constant_override("outline_size", 6)
		layer.add_child(lab)
		var now := Label.new()
		now.position = Vector2(16, FILM_TOP + 36 * (said.count("|") + 1) + 6)
		now.add_theme_font_size_override("font_size", 24)
		now.add_theme_color_override("font_color", Color(1, 0.95, 0.75))
		now.add_theme_color_override("font_outline_color", Color(0, 0, 0))
		now.add_theme_constant_override("outline_size", 6)
		layer.add_child(now)
		var tell := func() -> void:
			var b = _boss
			now.text = "The %s: life %d / %d,  Barrier %d / %d%s" % [cls.capitalize(), int(ceilf(h.life)), int(h.max_life), int(ceilf(h.barrier)), int(h.max_barrier),
				("\nThe boss: life %d / %d" % [int(ceilf(b.life)), int(b.max_life)]) if b != null and is_instance_valid(b) else ""]
			# (floor 13's pair: each by name)
			var p2 = _partner
			if PAIR.has(kind) and b != null and is_instance_valid(b) and p2 != null and is_instance_valid(p2):
				now.text = "The %s: life %d / %d,  Barrier %d / %d\nThe %s: life %d / %d,  the %s: life %d / %d" % [cls.capitalize(), int(ceilf(h.life)), int(h.max_life),
					int(ceilf(h.barrier)), int(h.max_barrier), kind.capitalize(), int(ceilf(b.life)), int(b.max_life), PAIR[kind].capitalize(), int(ceilf(p2.life)), int(p2.max_life)]
		M.get_tree().process_frame.connect(tell)
		M.add_child(layer)
		# (WS_PROFILE_FILM_PLAYER: "careless" films the careless player instead; "good")
		var rec: Dictionary = await _fight(cls, FLOOR_OF[kind], OS.get_environment("WS_PROFILE_FILM_PLAYER") if OS.get_environment("WS_PROFILE_FILM_PLAYER") == "careless" else "good", secs, fd, secs)
		M.get_tree().process_frame.disconnect(tell)
		layer.queue_free()
		print("BOSSFILM %s: %.1f s filmed; %d of his blows landed (%s); his moves %s; warnings %s" % [side, rec.get("t", 0.0), rec.get("blows", []).size(),
			", ".join(rec.get("blows", []).map(func(x): return "%s #%d %.0f%%" % [x["mv"], x["idx"], float(x["share"]) * 100.0])), str(rec.get("begun_ids", [])), str(rec.get("warned", []))])
	Fear.BOSS_FEAR = was
	Fear.set_live(kind, was_live)
	M.visit_roll = was_roll
