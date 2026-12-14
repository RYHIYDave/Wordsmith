## BOSSES BY THEIR PROFILES: THE FEAR TABLE (docs/gameplay/bosses_and_barrier.md, parts g and h; the card
## let-bosses-attack-again-before-the-barrier-refil). His words, 1 Dec 2026: “Then balance him.  Take damage speed and life into
## account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”.
## THE SWITCH, `BOSS_FEAR`: ON, at his yes, 1 Dec 2026, by pop-up, to a film of the tuned Chained One: “That’s fine, but he just
## looks sped up”; asked how to fix that: “Just keep it.  This is a rabbit hole I didn’t want to get into at this stage of the
## game”. It acts on THE CHAINED ONE AND THE HEADSMAN: theirs are the only kinds in TABLE (the Headsman's, Design's tune of part
## j, added 2 Dec 2026 on the branches design/tune-the-headsman and build/tune-the-headsman: on the main line only at his yes to
## its film), and a kind not in it is as today (its life, its pace,
## its moves, its blows, and no cap and no breath on them: hero.gd `_harder_on`); BOSS_HIT_HARDER (hero.gd) stays OFF, so no
## other boss's blow is made harder. A kind added to TABLE acts at once: only at his yes. (`WS_BOSS_FEAR=0` off for a run,
## `WS_BOSS_FEAR=1` on; a check turns it with `BossFear.BOSS_FEAR`.) Off, every boss is as before and nothing here is read.
## THE LEVERS, one table for every boss kind, `TABLE[kind]`, read only while the switch is on (a kind not in it: as today):
##   "life"   his life multiplier, laid as he is made (monster.gd setup), so that the floors' files do not change yet.
##   "hit"    his blow multiplier: his own blows (hero.gd `_boss_own`), with the cap (no harder blow past three fifths of a whole
##            hero) and the breath (2.5 s after a harder blow, his blows as today) of part d; whatever BOSS_HIT_HARDER says.
##   "pace"   his walk, times; "stopAt", "slack": how near the hero he stands, and how far off the hero may get before he sets
##            off after him (GAIT).
##   each move by its id: "rate" (its clock, and his pictures, run so many times as fast: every warning shorter by it), "after"
##            (his wait after it), "cooldown", "first" (seconds from waking before it may first be used), "chain" (the id of a
##            move begun at once as it ends, if ready and the hero in its reach; "" none), "hit" (that move's own blow
##            multiplier, on top of his "hit": every blow of the move; the cap and the breath as for any harder blow; unset, 1;
##            his script names the move as it strikes, monster.gd `fear_move`).
##   and his own (the marks laid later or sooner in a move's clock, his chase in his whirl...): named in his script where it
##   reads them (the Chained One's: crackMark, turnAtCrack, ballMark, hookMark, whirlExtra, whirlChase).
## A RUN'S OWN NUMBERS, for Design to try without editing code: `WS_FEAR` or `--fear=`, a list of kind.key=value or
## kind.move.key=value, by spaces or commas: `--fear=chained.life=0.8,chained.lash.rate=1.6,chained.whirl.chain=`. Each named
## number takes the place of the table's for that run (printed as the run starts: `BOSSFEAR ...`).
## WIRED: the Chained One (chained.gd), part g's numbers as the start. THE HEADSMAN (headsman.gd, 2 Dec 2026): every lever above,
## each move's `near` and `far` (the hero's distance at which he may use it) and his own (vaultMark, flurryCut1 to flurryCut3, wheelEvery, dashShare), his moves lunge, dashL, dashR, flurry, wheel and
## vault; and (Build, 2 Dec 2026) `backstep` on the flurry and the vault: tiles he bounds straight back from the hero before the
## move, when the hero is nearer than its `near` (his own bound aside, the dash's picture, made side-on to the hero: 1.5 tiles a
## bound, so the tiles are taken in whole bounds; unset, none: today); HIS ENTRY below is Design's tune (part j) and Build's
## bounds; `--fear=headsman.<lever>=` tries his numbers for a run. The other bosses are wired one by one, each with a table here
## and his script reading it as chained.gd does. EVERY ACT1 BOSS (act1.gd, 4 Dec 2026: the Hollow Stag and the others of his kind of
## script) reads his moves' rate, after, cooldown, first, near, far, chain and hit, and his walk's pace, by the move's id without his
## kind ("stag:gore" is "gore"). THE HOLLOW STAG (stag.gd): his bounds' pace, stareEvery, standFor. THE DROWNED EYE (colossus.gd,
## colossus_fight.gd): slamRate, eyeRate, gazeRate, and each of his blows by its name (slam, wave, crash, scrape, snap, gaze, eye,
## bile). THE OSSUARY AMALGAMATION (amalgam.gd): each move's rate, after, cooldown and hit, and armsRate (the floor's arms after
## its slam). THE FLESHMANCER (fleshmancer.gd, perils.gd): each move's rate, after, cooldown, first and hit, blinkEvery and crowd.
## THE WARDEN (monster.gd, a boss of the old kind, monster_moves.gd; monsters.gd his bolts): each move's rate, after, cooldown,
## first and hit (swing, bolts, lockdown, summon).
## THE CARRION QUEEN (act1.gd; queen.gd her own: pace, roamEvery, roamAfter; queen_marks.gd: vdiveWarn, vdiveEvery, her flock's
## dives in her Eclipse her move "eclipse"). THE CANTOR (act1.gd; cantor.gd, cantor_marks.gd: copyRate; his rocks his move
## "rockfall", his copies' blows his move "copies"). FLOOR 9'S SIDE BOSSES, THE TROLL CHIEFTAIN AND THE MIST WOLF (act1.gd;
## f9_boss.gd: the Chieftain's rage on his move's own rate, the squaring up at the walk's pace; elites in the files, their life laid
## by SIDE below). THE CRIER (act1.gd; crier.gd, crier_marks.gd: "tollBurst", how long after a toll is marked it bursts (0.6 s
## today); his shout's and his decree's marks keep his move's clock until their blow; each mark's blow his move's: "toll", "shout",
## "proclaim"; his crowd, the Hushed, as today). THE RAT KING (act1.gd; ratking.gd: his stolen word's blow his move "words"; his
## swarm's bites and his cistern's sluices as today). FLOOR 13'S PAIR, THE SCRAPER AND THE QUILL (act1.gd; scraper.gd: his scour's
## and his rush's marks on his move's clock, their ultimate's strip a blow of his move "strip"; quill.gd: "lineBurst", how long
## after an ink line is laid it bursts (0.6 s today), each line laid on his move's clock and a blow of his move "lines"; the
## Quill's writing over the Scraper's wounds and their ultimate's pace as today). THE PHYSICIAN (act1.gd; physician.gd: his
## operation's rate set as it is begun ("operate.rate"), its field, his instruments and the theatre's dark on his move's clock,
## its blow his move "operate"; his look's wait after his operation his entry's "diagnose.cooldown"; the marks of his rap, his
## draw and his rounds living on his move's clock; what each move covers, "rap.r", "draw.to", "draw.half", "operate.r", each
## warning drawn at that size (part y2); his rounds and the patients they raise as today). THE CENSOR (act1.gd; censor.gd: his
## walk off to clean floor at his walk's pace, "walkAfter" (0: not after every big move, only when his ink crowds him), "walkCrowd",
## "walkAgain"; his Redaction's and his Hush's cooldowns his entry's as written; Strike-Through's aim and the page's lines on his
## move's clock; each mark's blow his move's, "strike", "redact", "ink"; what his moves cover, "strike.half" and "redact.wide",
## each warning drawn at that size, censor_marks.gd; his ink, the floor it fills and his Hush as today). THE PRINCESS (act1.gd; princess.gd:
## her own readiness and first waits by her entry; her glide's "pace" and her "hover" between darts; what her moves cover,
## "lash.reach", "lash.wide" (degrees either side), "eleven.half", "leap.r", each warning drawn at that size, pr_marks.gd; her snare
## ringed at "snare.mark" of her move's clock; her snare's burst and the Eleven's second flight on her move's clock; each mark's blow
## her move's, "snare", "eleven"; her swans circling, her Vow's ring of silence and her steed's laps as today). THE PRINCE (act1.gd;
## prince.gd: his darts between his blows "dartEvery" times as far apart; what his moves cover, "thrust.reach", "thrust.half",
## "masks.r", "dance.caught", "midnight.gap", each warning drawn at that size, marks17.gd; his masks' flight, the dance's partners
## and Midnight's chimes on his move's clock, its rings striking no further than they are drawn, its gap's swing "midnight.wander";
## each mark's blow his move's, "masks", "dance", "midnight"; his phases and the great clock as today). THE MOTH (act1.gd; moth.gd:
## each move still begun at the top of her beat and ended there, "after" 0 her next move at once on the beat the last ended on;
## what her moves cover, "buffet.deg", "buffet.tiles", "eyes.size", "swarm.half", "beat.wide", each warning drawn at that size,
## moth_marks.gd and moth_paint.gd (her shadow's edge at its whole size from its warning); when the ghost wing's cone, her shadow's
## edge and her phantoms' lanes are marked, "buffet.mark", "eyes.mark", "swarm.mark"; her phantoms and the Unwriting's ring on her
## move's clock; each mark's blow her move's, "swarm", "beat"; her Hush, her phases, her flight to the book as today).
## THE QUEEN (floor 18; act1.gd;
## gqueen.gd: what her moves cover, "comb.reach", "comb.half" (radians either side), "out.reach", "out.half" (the stab as she comes
## out of her glass), "shatter.half" (each lane's half-width), each warning drawn at that size, the comb's and the stab's fans from
## "comb.mark" and "out.mark" of her move's clock; how far behind him she comes out of her glass, "glass.behind"; Shatter's lanes and
## glass on her move's clock, marks18.gd; the ring of mirrors' glass a blow of her move "ring"; after the ring, set on open floor if
## her mirror stood off it; her reflections, her poison, the ring's eleven seconds and her phases as today).
## THE KING (act1.gd;
## act3/gking.gd: what his moves cover, "charge.r" (how near his charge must pass), "sparks.r" (how near its line of sparks they
## pop), "weight.r" and "weight.pace" (the ring his crown slams, how fast it follows), "curtains.r" (how near a face strikes),
## "grab.r" (how near the Hush's arms catch), each warning drawn at that size, act3/gk_marks.gd; his Decree's knights a blow of his
## own, made harder as his others are; each mark's blow his move's, "sparks", "decree", "weight", "curtains", "grab"; his walk, his
## phases, the Hush's ways and the songbird as today).
## THE WARPED WORDSMITH (act3/wsboss.gd,
## ws_marks.gd, ws_paint.gd; docs/gameplay/bosses/wsboss_tuned.md): each move's rate (act1.gd; the charge's three runs each times
## his entry's "charge.rate"); the gaps between his moves "pause" (times today's 0.45 to 0.95 s); Winded and Spent shorter by their
## "rate"; what his moves cover, each warning drawn at that size ("charge.half", "gore.reach", "stomp.reach", "stomp.band",
## "power.reach", "flame.reach", "frost.reach", "lightning.burst"); Power's reach marked "power.mark" before each blow (0.55 today);
## each mark's blow his move's (wsboss.gd _named): "stomp", "flame", "frost", "lightning", "poison", each meld by its name and his
## slam's ring "slam"; the boar, its death, his melds' own floors, their order and his phases as today.
## His second pass (hard through where you stand): each run of his charge after the first turned at the hero again
## ("charge.aim"); a strike chasing where the hero dodged to, after a charge and after his slam's ring ("chase.*": "mark", "reach",
## "hit"); the wheel shorter ("wheel.rate"); every few meteors one that falls on the hero ("flame.aimed"); the orb's zaps each marked
## where they strike ("lightning.mark", "zap", "every", "swell"; their blow "zap"); a meld begun while the last one's floor still
## lies ("meld.overlap"); his slam's ring broken by lanes to stand in, marked before it rolls ("slam.lanes", "gap", "mark");
## Thunder's ring locked sooner and its clap smaller ("thunder.lock", "thunder.clap"); Poison quicker ("poison.rate").
## A boss acts by his entry only while his own switch (LIVE) is on.
extends RefCounted

static var BOSS_FEAR := true
## EACH BOSS'S OWN SWITCH (4 Dec 2026, build/tune-bosses-2): `LIVE[kind]`, so that each boss tuned can go live on his yes alone.
## His entry acts only while BOSS_FEAR is on AND his own switch is on; a kind whose switch is off (or not named here) is as today,
## his entry in TABLE or not. The Chained One and the Headsman: on (live, at his yes). The Hollow Stag, the Drowned Eye and the
## Ossuary Amalgamation: on, at his yes to their films (4 Dec 2026: “All three (Recommended)”). The Fleshmancer and the Warden:
## on, at his yes to their films (5 Dec 2026: “Both (Recommended)”). The Carrion Queen and the Cantor: on, at his yes to their
## films (5 Dec 2026: “Both (Recommended)”). The Troll Chieftain (his blows covering more ground, part t) and the Mist Wolf: on,
## at his yes to their films (5 Dec 2026: “Yes, put him in (Recommended)”, each). The Crier and the Rat King: on, at his yes to
## their films (6 Dec 2026: “Both (Recommended)”). The Scraper and the Quill: on, at his yes to their films (6 Dec 2026:
## “Both (Recommended)”). The Physician (his blows covering more ground, part y2): on, at his yes to his film (6 Dec 2026: “Yes, put him in
## (Recommended)”). The Censor (his blows covering more ground, part z): on, at his yes to his film (6 Dec 2026:
## “Yes, put him in (Recommended)”). The Princess (floor 16, part aa, her blows covering more ground): on, at his yes to her film
## (7 Dec 2026: “Yes, put her in (Recommended)”). The Prince (floor 17, part ab, his blows covering more ground): on, at his yes
## to his film (9 Dec 2026: “Yes, put him in (Recommended)”). The Moth (floor 20, docs/gameplay/bosses/moth_tuned.md, her blows
## covering more ground): on, at his yes to her film (9 Dec 2026: “Yes, put her in (Recommended)”). The Queen (floor 18,
## docs/gameplay/bosses/gqueen_tuned.md, her blows covering more ground): on, at his yes to her film (9 Dec 2026: “Yes, put her
## in (Recommended)”). The King (floor 19,
## docs/gameplay/bosses/gking_tuned.md, his blows covering more ground): on, at his yes to his film (10 Dec 2026: “Yes, put him
## in (Recommended)”). The Warped Wordsmith (the finale, docs/gameplay/bosses/wsboss_tuned.md): OFF till his yes to his film.
## (`WS_FEAR_ON=stag,eye` on for a run,
## `WS_FEAR_OFF=...` off; a check or the profile run turns one with `set_live`.)
static var LIVE := {"chained": true, "headsman": true, "stag": true, "eye": true, "amalgam": true, "fleshmancer": true, "warden": true, "queen": true, "cantor": true,
	"warchief": true, "mistwolf": true, "crier": true, "ratking": true, "scraper": true, "quill": true, "physician": true, "censor": true,
	"princess": true, "prince": true, "moth": true, "gqueen": true, "gking": true, "wsboss": false}
## (floor 9's side bosses, the Troll Chieftain and the Mist Wolf: elites in the files, not bosses, so their life multiplier is laid
## for their kinds by name: monster.gd setup)
const SIDE := ["warchief", "mistwolf"]

const TABLE := {
	# THE CHAINED ONE (floor 3, a BRUISER): TUNED by Design to his profile (docs/gameplay/bosses_and_barrier.md part i; part g's
	# were the start). The crack's lane marked at 2.03 of the lash's clock (2.33 today) and he turns to the hero as it is
	# ("turnAtCrack" 1); the ball's spot at 1.21 (1.5 today); his whirl's spin two seconds shorter ("whirlExtra", 2 today) and
	# his chase in it 2.4 tiles a second (1.7 today); the whirl chains nothing on (the whirl then the hook passed four fifths).
	# BUILD'S TWO LEVERS for Design's last two targets (part i, "For Build"): the hook's blow waiting marked at 2.29 of its clock
	# ("hookMark"; 2.57 today), so its warning is 0.65 s at rate 1.2; the ball's own blow x1.2 on top of his x1.35 ("ball.hit",
	# x1.62 in all), so his heaviest blow, the ball, is 32% of a hero whole as the fight run measures it (in the fight, a hero
	# often shocked by his Lightning: a fifth more); on a fresh hero, unshocked, 26%.
	"chained": {
		"life": 0.6, "hit": 1.35, "pace": 1.6, "stopAt": 1.6, "slack": 0.3,
		"crackMark": 2.03, "turnAtCrack": 1.0, "ballMark": 1.21, "hookMark": 2.29, "whirlExtra": 0.0, "whirlChase": 2.4,
		"lash": {"rate": 1.45, "after": 0.05, "cooldown": 0.0, "first": 0.0, "chain": "hook"},
		"whirl": {"rate": 1.0, "after": 0.15, "cooldown": 4.0, "first": 2.0, "chain": ""},
		"hook": {"rate": 1.2, "after": 0.1, "cooldown": 2.0, "first": 0.5, "chain": ""},
		"ball": {"rate": 2.0, "after": 0.15, "cooldown": 3.0, "first": 2.0, "chain": "hook", "hit": 1.2},
	},
	# THE HEADSMAN (floor 2, QUICK): TUNED by Design to his profile (docs/gameplay/bosses_and_barrier.md part j). His life x0.32
	# (641), his blows x1.2 (the lunge 27% of a hero), his walk x1.6. The lunge at today's clock (its warning 0.60 s, the band's
	# top: any shorter and a good player is struck twice as often) and his waits all but gone; the wheel x1.35 (0.59 s), every
	# 2.5 s; each bound to his side chains a lunge on, and comes half as often. The flurry and the vault only on a hero far enough
	# off for them to reach (their cuts and slam fall 3.4 to 6.1 tiles before him: the flurry from 4.2, the vault from 3.5), and
	# then often: the flurry x1.1 (0.56 s), the vault x1.2 with its spot marked at 0.78 (0.55 s), its blow x0.88 on top of his
	# (about 44% of a hero, the heaviest; 56% at the top of its roll on the smallest).
	# BUILD'S BOUND BACK (part j, "His flurry and his vault"; build/tune-the-headsman): before the flurry and the vault, on a hero
	# nearer than their `near`, two bounds straight back ("backstep" 3 tiles: his dash's picture, 1.5 tiles a bound), a fit of
	# where they fall, not a balance number: he begins his close moves on a hero 1.5 to 2.1 off, so 3 tiles puts him 4.5 to 5.1
	# off, inside the flurry's third cut (4.2 to 6.8 before him) and the vault's slam (3.5 to 8.8); one bound (1.5) leaves the
	# flurry short and the vault at the slam's edge.
	"headsman": {
		"life": 0.32, "hit": 1.2, "pace": 1.6,
		"vaultMark": 0.78,
		"lunge": {"rate": 1.0, "after": 0.05, "cooldown": 0.0, "first": 0.0, "chain": "", "far": 3.7},
		"dashL": {"rate": 1.0, "after": 0.15, "cooldown": 10.0, "first": 2.0, "chain": "lunge"},
		"dashR": {"rate": 1.0, "after": 0.15, "cooldown": 10.0, "first": 3.5, "chain": "lunge"},
		"flurry": {"rate": 1.1, "after": 0.15, "cooldown": 3.0, "first": 1.0, "chain": "", "near": 4.2, "far": 6.6, "backstep": 3.0},
		"wheel": {"rate": 1.35, "after": 0.1, "cooldown": 2.5, "first": 1.5, "chain": ""},
		"vault": {"rate": 1.2, "after": 0.15, "cooldown": 3.5, "first": 0.5, "chain": "", "near": 3.5, "hit": 0.88, "backstep": 3.0},
	},
	# THE HOLLOW STAG (floor 9, QUICK): TUNED by Design to his profile and his playtest (docs/gameplay/bosses_and_barrier.md part
	# k). HIS OWN SWITCH ON (LIVE above) at his yes to the film (4 Dec 2026). Wired through act1.gd (every act1 boss's acts: rate, after,
	# cooldown, first, near, far, chain, hit; his walk's "pace") and his own (stag.gd): "pace" his bounds as quick (each as long),
	# "stareEvery" the bounds between his stares (6, and 0 to 2 more, today), "standFor" how long he stands after a move before he
	# is off again (0.25 s today). His life x1.25 (his words: “Could be slightly more, maybe 25%”); his blows x2.6 (his gore 19%
	# of a hero, from 11%: “I don't think he did any damage to me”), the charge x0.95 on top (about 35%, his heaviest); the gore
	# x1.65 (warned 0.55 s, from 0.90), at once again if the hero is still in reach, and from 2.9 tiles (its sweep's 3.0); the
	# charge x1.4 (its lane 0.57 s before it), every 2.5 s, from 2 tiles, chained on a gore; his bounds x1.4; his bellow x1.4,
	# every 22 s; the wood's close x1.2 (warned 1.17 s, from 1.40). His shrinking circle as it is.
	"stag": {
		"life": 1.25, "hit": 2.6, "pace": 1.4, "stareEvery": 12, "standFor": 0.1,
		"gore": {"rate": 1.65, "after": 0.0, "far": 2.9, "chain": "charge"},
		"charge": {"rate": 1.4, "cooldown": 2.5, "near": 2.0, "hit": 0.95},
		"bellow": {"rate": 1.4, "cooldown": 22.0},
		"close": {"rate": 1.2},
	},
	# THE DROWNED EYE (floor 10, a GIANT): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part
	# l) and to his playtest (“blew through the swamp boss with only using the big golem shot”): his blows x2 (his slam 23% of a
	# hero, from 12%), his snap x1.6 in all (of its x2, 0.8: the heaviest, at the band's top); his tentacles' slams, his eye's slam
	# and his gazes slower to come (x0.75: warned 1.24 s and 1.20 s, from 0.93 and 0.90), so each is seen and dodged; their pace
	# held (his “The tentacles hit too often.”); his life as it is (his three bars make a long fight already: part l).
	"eye": {
		"life": 1.0, "hit": 2.0, "slamRate": 0.75, "eyeRate": 0.75, "gazeRate": 0.75,
		"snap": {"hit": 0.8},
	},
	# THE OSSUARY AMALGAMATION (floor 4, a GIANT): TUNED by Build in the fight run to its profile (part m) and his “he is not
	# intimidating at all”: its blows x2.3 (its fan 32% of a hero, from 14%), devour x1.43 in all (0.62 of it: under the cap at the
	# top of its roll; 0.67, x1.54, till 14 Dec 2026, when three runs found it 57% to 64%: fix/boss-caps); its fan, devour and the floor's slam slower to come (x0.75, x0.65, x0.75) and the floor's arms later after
	# the slam (armsRate 0.6), so each is warned 1.2 to 1.3 s (0.6 to 1.0 today); its rain, its floor's arms and devour sooner
	# again (every 8, 7 and 9 s, from 10, 9 and 12); its life a little up (x1.07).
	"amalgam": {
		"life": 1.07, "hit": 2.3, "armsRate": 0.6,
		"fan": {"rate": 0.75},
		"rain": {"cooldown": 8.0},
		"floorArms": {"rate": 0.75, "cooldown": 7.0},
		"devour": {"rate": 0.65, "cooldown": 9.0, "hit": 0.62},
	},
	# THE FLESHMANCER (floor 5, a CASTER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part
	# n) and his outline (“spells fill the room and must be dodged”). HIS OWN SWITCH ON (LIVE above), at his yes to the film.
	# Wired in fleshmancer.gd (each move's rate, after, cooldown, first, hit; blinkEvery, crowd) and perils.gd (what he sends out
	# on his act's clock, `fm_rate`; his marks his own blow, `src`, named for their move). His waits all but gone (0.9 to 1.0 s
	# after a move today: 0.15 to 0.2); his rings x2 (warned 0.86 s, from 1.71), every 5 s (9); his fire x1.25 (0.85 s, from
	# 1.07), every 6 s (15); his shards at today's clock (0.68 s: the band's foot); his teleport counted on a shorter clock
	# (blinkEvery 0.8 s between his moves, crowd 1 s), so that he still goes now and then (1.4 a minute, 2.6 today) though he rests so little; his
	# blows x2, his shards x1.3 on top (9% of a hero, from 5%), his rings x1.15 (a quarter at most), his rising x0.8;
	# his fire as today (ground that burns again and again); his life x0.32 (a good fight 44 s, from 122).
	"fleshmancer": {
		"life": 0.32, "hit": 2.0, "blinkEvery": 0.8, "crowd": 1.0,
		"shards": {"after": 0.15, "hit": 1.3},
		"rings": {"rate": 2.0, "after": 0.15, "cooldown": 5.0, "hit": 1.15},
		"fire": {"rate": 1.25, "after": 0.2, "cooldown": 6.0},
		"raise": {"after": 0.2},
		"rise": {"hit": 0.8},
	},
	# THE WARDEN (floor 1, GENTLE): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part o) and
	# the rulebook's “The first dungeon is gentle”: the fight run finds him harder than a first boss today (his swing 20% of a floor
	# 1 hero whole, a good player drinking two flasks and a careless one falling one or two times in a fight of a minute), so he is
	# made gentler, quicker to read and shorter. Wired in monster.gd (a boss of the old kind: each move's rate, after, cooldown,
	# first, hit; `_mrate`) and monsters.gd (his bolts named for their move). His blows x0.45 (his swing 9% of a hero, from 20%;
	# with no breath, hero.gd: every blow of his as soft), his lockdown x1.2 on top (15%, from 27%); his swing x0.75 (warned 0.93
	# s, from 0.70: into the band) and a little more often (1.3 s after it, from 1.5); his lockdown x1.2 (warned 1.0 s, from 1.2);
	# his bolts as often as today; his dead later and less often (first after 16 s, every 28; 9 and 18 today); his life x0.36 (a
	# good fight 26 s, from 66).
	"warden": {
		"life": 0.36, "hit": 0.45,
		"swing": {"rate": 0.75, "after": 1.3},
		"bolts": {"after": 2.0, "cooldown": 3.5},
		"lockdown": {"rate": 1.2, "after": 2.0, "cooldown": 8.0, "hit": 1.2},
		"summon": {"first": 16.0, "cooldown": 28.0},
	},
	# THE CARRION QUEEN (floor 7, QUICK): TUNED by Build in the fight run to her profile (docs/gameplay/bosses_and_barrier.md part p).
	# HER OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd (each move's rate, after, cooldown, first,
	# near, far, chain, hit) and her own (queen.gd, queen_marks.gd): "pace" her hops as quick (each as long), "roamEvery" how long
	# she stands before she hops to another spot (times today's 2 to 3.5 s), "roamAfter" the chance of a hop after a move (0.5
	# today), "vdiveWarn" and "vdiveEvery" her flock's dives in her Eclipse (each line marked 0.7 s first, every 1.4 s today; each
	# a blow of her move "eclipse"). Her waits gone (0.35 to 0.5 s after a move today); her rake and her gust x1.85 (warned 0.58 s,
	# from 1.07), the gust every 2 s (8); her dive x2.3 (warned 0.70 s, from 1.60), every 2 s (7), her call and her Eclipse x1.5;
	# she hops off at once when nothing is in reach (0.4 to 0.7 s), her hops x2.5; her flock dives every 1.2 s, warned 0.55 s; her
	# blows x3.4 (her rake 19% of a hero, from 8%), her dive and her flight home under it (x0.65 and x0.7: her flight home a third,
	# her heaviest, under the cap at the top of their roll); her life x1.4 (a good fight 41 s, from 31).
	"queen": {
		"life": 1.4, "hit": 3.4, "pace": 2.5, "roamEvery": 0.2, "roamAfter": 0.5, "vdiveWarn": 0.55, "vdiveEvery": 1.2,
		"rake": {"rate": 1.85, "after": 0.0},
		"gust": {"rate": 1.85, "after": 0.0, "cooldown": 2.0},
		"dive": {"rate": 2.3, "after": 0.0, "cooldown": 2.0, "first": 2.0, "hit": 0.65},
		"home": {"hit": 0.7},
		"call": {"rate": 1.5},
		"eclipse": {"rate": 1.5},
	},
	# THE CANTOR (floor 8, a CASTER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part q)
	# and his outline (part h: everything he does echoes a beat later). HIS OWN SWITCH OFF (LIVE above) till his
	# yes to the film. Wired through act1.gd (each move's rate, after, cooldown, first, chain, hit; his walk's "pace") and his own
	# (cantor.gd, cantor_marks.gd): "copyRate", his copies' clock and pictures once they begin his last move; his rocks are blows
	# of his move "rockfall" and his copies' (their rocks too) of "copies" (each its own blow multiplier: his copies' x0.5 of his
	# x2, so they land as today: part b, rule 8, keeps his copies as today). His waits all but gone (0.5 to 0.7 s after
	# a move today: 0 to 0.1); his strike and his shout x1.4 (warned 0.71 s, from 1.0), the shout every 2.5 s (8) and begun at
	# once on a strike; his copies x1.3, every 3.5 s (13), their own clock x1.25 (warned 0.79 s, from 0.99); his rockfall x1.2,
	# every 4.5 s (14); his walk x1.6; his blows x2 (his strike 13% of a hero, from 8%), his rockfall's rocks x1.4 on top (the
	# first of them his heaviest, a fifth); his life x1.1 (a good fight 52 s, from 50).
	"cantor": {
		"life": 1.1, "hit": 2.0, "pace": 1.6, "copyRate": 1.25,
		"strike": {"rate": 1.4, "after": 0.0, "chain": "shout"},
		"shout": {"rate": 1.4, "after": 0.1, "cooldown": 2.5},
		"copies": {"rate": 1.3, "after": 0.1, "cooldown": 3.5, "first": 3.0, "hit": 0.5},
		"rockfall": {"rate": 1.2, "after": 0.1, "cooldown": 4.5, "first": 4.0, "hit": 1.4},
	},
	# THE TROLL CHIEFTAIN (floor 9's side boss, a GIANT, his fight half a giant's): TUNED by Build in the fight run to his profile
	# (docs/gameplay/bosses_and_barrier.md part r). HIS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd
	# (each move's rate, after, cooldown, first, near, far, chain, hit; his walk's "pace") and f9_boss.gd (his rage's x1.3 on his
	# move's own rate; his squaring up at his pace). His camp, his moves and their areas as they are (his playtest of floor 9:
	# “the mini-bosses and their areas are awesome”). Today one roll for every blow of his, x1 (his acts' `dmg` never read): his
	# blows x4.8 (his smash a third of a hero, from 8%), his rush x1.28 on top (his heaviest, about half), his slam x1.15, his war
	# cry's roar x0.5; his slam, war cry and rush a little slower to come (x0.75, x0.85, x0.85: warned 1.15 to 1.3 s, from 0.97 to
	# 1.15), his waits shorter (0.4 s, from 0.6 to 1.0), his slam and rush every 5 s (7 and 9), his rush from 1.6 tiles (2.6: today
	# he was almost always too near to rush); his life x4.3 (a good fight 50 s, from 13).
	# HIS BLOWS COVER MORE GROUND (part t; his pick, 5 Dec 2026, of how he should become a threat: “Blows cover more ground
	# (Recommended)”; build/tune-bosses-6): with part r's areas a good player stepped out of every blow (he walks 4.6 tiles a second
	# and evades once in 4 s; a giant's warning gives him 4.4 tiles of walking), so each area grows, its shape kept (warchief.gd
	# smash_ring, smash_under, crack, rush_half, roar_ring; its warning drawn as big, marks9.gd chief_warn): the ring where his club
	# lands 4.0 tiles round (1.3; it takes in the line under the club, as it is); the crack 7.7 tiles long (5.1) and 1.9 each side
	# of its middle (0.5); the lane he rushes down 3.2 each side (his body's, 1.1), before where he sets off; his war cry's ring 5.4
	# tiles round him (2.7). So a blow stood in the middle of is left only by his evade, and two such blows within 4 s land: his
	# smash x1.1 (warned 1.2 s, from 1.32), his waits 0.1 s (0.4), his war cry every 12 s (18). His blows as part r's; his life
	# x3.7 (x4.1), a good fight 49 s.
	"warchief": {
		"life": 3.7, "hit": 4.8,
		"smash": {"rate": 1.1, "after": 0.1, "ring": 105.0},
		"slam": {"rate": 0.75, "after": 0.1, "cooldown": 5.0, "hit": 1.15, "crackLong": 200.0, "crackHalf": 50.0},
		"rush": {"rate": 0.85, "after": 0.1, "cooldown": 5.0, "near": 1.6, "hit": 1.12, "half": 3.2},
		"warcry": {"rate": 0.85, "after": 0.1, "cooldown": 12.0, "hit": 0.5, "ring": 140.0},
	},
	# THE MIST WOLF (floor 9's side boss, QUICK, its fight half a quick boss's): TUNED by Build in the fight run to its profile
	# (docs/gameplay/bosses_and_barrier.md part s). ITS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd
	# (each move's rate, after, cooldown, first, near, far, chain, hit; its walk's "pace", and its squaring up's: f9_boss.gd). Its
	# glade, its moves and their areas as they are. Its waits gone (0.5 to 0.8 s after a move today: 0.05); its bite x1.3, its claw
	# x1.33, its lunge x1.38, its cloud x1.85 (each warned 0.51 s, from 0.66 to 0.95); its cloud begun at once on a claw (so a hero
	# stepped out of its claw is still in its cloud; a claw on a bite as well passed four fifths with the cloud); its claw every 1.5 s
	# (4.5), its lunge every 2 (6), its cloud every 3 (13); its howl x1.5, its wolves as today; its walk x1.3; its blows x4 (its bite
	# a sixth to a fifth of a hero, from 6%), its lunge x1.6 on top (its heaviest, near a third: under the cap at the top of its
	# roll), its cloud's claws x0.5 (four of them); its life x1.5 (a good fight 20 s, from 12).
	"mistwolf": {
		"life": 1.5, "hit": 4.0, "pace": 1.3,
		"bite": {"rate": 1.3, "after": 0.05},
		"claw": {"rate": 1.33, "after": 0.05, "cooldown": 1.5, "chain": "cloud"},
		"lunge": {"rate": 1.38, "after": 0.05, "cooldown": 2.0, "hit": 1.6},
		"cloud": {"rate": 1.85, "after": 0.05, "cooldown": 3.0, "hit": 0.5},
		"howl": {"rate": 1.5, "after": 0.05},
	},
	# THE CRIER (floor 11, a SWARM-CALLER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part
	# u). HIS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd (each move's rate, after, cooldown, first,
	# near, far, chain, hit) and his own (crier.gd, crier_marks.gd): "tollBurst", how long after a toll is marked where the hero
	# stands it bursts (0.6 s today); his shout's and his decree's marks on his move's clock until their blow; each mark's blow his
	# move's ("toll", "shout", "proclaim"). His pace held (part h: as many moves as today, and a few more). His toll bursts a
	# beat later (0.7 s: the band's foot; at 0.6 a hero who reacts cannot walk out of it, at 0.75 a good player walks out of every
	# one); his shout x1.75 (its walls shown 0.75 s before the first front reaches the hero, from 1.31), every 5.5 s (8); his decree
	# x2.2 (its lane 0.79 s before its roll, from 1.55); his blows x1.9, his toll x0.84 on top (x1.6 in all: his first toll 13% of
	# a hero, from 8%; its five blows, the four after the first as today by the breath, held under four fifths), his shout and his
	# decree x1.3 on top (x2.47: his shout's first front 13%, his decree's roll a quarter, his heaviest); his crowd, the Hushed,
	# as today (part b, rule 8); his life x1.05 (a good fight about 60 s).
	"crier": {
		"life": 1.05, "hit": 1.8, "tollBurst": 0.7,
		"toll": {"hit": 0.84},
		"shout": {"rate": 1.75, "cooldown": 5.5, "hit": 1.3},
		"proclaim": {"rate": 2.2, "hit": 1.3},
	},
	# THE RAT KING (floor 12, a BRUISER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part
	# v). HIS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd (each move's rate, after, cooldown, first,
	# near, far, chain, hit; his walk's "pace") and his own (ratking.gd: "wordLock", when his stolen word's line locks on his move's
	# clock, 1.0 s today; what he lays as a move plays on his move's clock; his word's blow his move "words"). His waits all but gone
	# (0.4 to 0.6 s after a move today: 0.05); his bite x1.5 (its wedge 0.64 s before it snaps, from 0.97); his stolen word x1.4,
	# its line locked at 0.85 (0.64 s before it reaches the hero, from 0.50: the band), every 1 s (6); his roll x2 (its lane 0.65 s,
	# from 1.30), every 2.5 s (9), from 2.2 tiles (3); his unknotting x1.6 (0.67 s, from 1.07), every 3 s (13), a bite begun at once
	# as he knots again on the hero's far side; his walk x2.5; his blows x2.85 (his bite a fifth of a hero, from 10%), his roll
	# x0.88 on them (x2.51 in all: his heaviest, 27% of a hero; at x2.85 alone it took 66% of the Brawler at the top of its roll,
	# past the cap's three fifths; now 53% at worst); his swarm's bites and his cistern's sluices as today (part b, rule 8); his
	# life as it is (a good fight 60 s but for the Brawler, who walks out of all and never evades).
	"ratking": {
		"life": 1.0, "hit": 2.85, "pace": 2.5, "wordLock": 0.85,
		"bite": {"rate": 1.5, "after": 0.05},
		"words": {"rate": 1.4, "after": 0.05, "cooldown": 1.0},
		"roll": {"rate": 2.0, "after": 0.05, "cooldown": 2.5, "first": 3.0, "near": 2.2, "hit": 0.88},
		"unknot": {"rate": 1.6, "after": 0.05, "cooldown": 3.0, "chain": "bite"},
	},
	# THE SCRAPER (floor 13, a BRUISER, fought with the Quill): TUNED by Build in the fight run to his profile (docs/gameplay/
	# bosses_and_barrier.md part w). HIS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd (each move's
	# rate, after, cooldown, first, near, far, chain, hit) and scraper.gd (his scour's and his rush's marks on his move's clock;
	# their ultimate's strip a blow of his move "strip"). His snap a little slower to come (x0.83: its ring 0.60 s before it shuts,
	# from 0.50: into the band), his wait after it as today; his scour x1.5 (its fan 0.67 s before the claws come across, from
	# 1.0), every 3.5 s (8), at once again after (0.05 s, from 0.7), first 2 s in (4); his rush every 4 s (11), 0.1 s after (0.6);
	# his blows x1.8 (his snap 15% of a hero, from 10%), his scour x0.8 on them (x1.44 in all: held under the cap at the top of its
	# roll), their strip x0.75 (x1.35); their ultimate's pace, the Quill's writing over him and his Leech as today; his life x1.05.
	"scraper": {
		"life": 1.05, "hit": 1.8,
		"snap": {"rate": 0.83},
		"scour": {"rate": 1.5, "after": 0.05, "cooldown": 3.5, "first": 2.0, "hit": 0.8},
		"rush": {"after": 0.1, "cooldown": 4.0},
		"strip": {"hit": 0.75},
	},
	# THE QUILL (floor 13, QUICK, fought with the Scraper): TUNED by Build in the fight run to its profile (docs/gameplay/
	# bosses_and_barrier.md part x). ITS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired through act1.gd (each move's
	# rate, after, cooldown, first, near, far, chain, hit) and quill.gd ("lineBurst": how long after an ink line is laid it bursts,
	# 0.6 s today; each line laid on its move's clock, a blow of its move "lines"). Its stab x1.15 (its ring 0.52 s before the nib
	# strikes, from 0.60), 0.25 s after (0.5); its ink lines x1.2, bursting 0.37 s after each is laid (each line 0.55 s from its
	# stroke to its burst, from 0.82), every 2.5 s (9), at once again after (0.05, from 0.6); its blows x2.8 (its stab a fifth of a
	# hero, from 8%), its lines x1.4 on them (x3.9 in all: its heaviest); its flights, its writing over the Scraper's wounds and
	# its swoop as today; its life x1.05.
	"quill": {
		"life": 1.05, "hit": 2.8, "lineBurst": 0.37,
		"stab": {"rate": 1.15, "after": 0.25},
		"lines": {"rate": 1.2, "after": 0.05, "cooldown": 2.5, "hit": 1.4},
	},
	# THE PHYSICIAN (floor 14, a SWARM-CALLER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md
	# parts y and y2: his blows cover more ground, the Troll Chieftain's way, part t). HIS OWN SWITCH OFF (LIVE above) till his yes
	# to the film. Wired through act1.gd (each move's rate, after, cooldown, first, near, far, chain, hit; his walk's pace) and
	# physician.gd (his operation's rate set as it is begun, its field, his instruments and the dark on his move's clock; its blow
	# his move "operate"; his look's wait, set as he operates, his entry's "diagnose.cooldown"; each mark of his rap, his draw and
	# his rounds living on his move's clock; and what each move covers, size_of: "rap.r", "draw.to", "draw.half", "operate.r",
	# each warning drawn at that size, ph_marks.gd). His rap a little slower (x0.96: its marks 0.71 s before the cane comes down,
	# from 0.68: into the band), at once again after (0.05 s, from 0.5), its star of cracks 2.6 tiles round where the ferrule
	# strikes (1.5: it takes in its line); his draw x1.25 (its lane 0.75 s before the lunge, from 0.93), every 2.5 s (9), first
	# 1.5 s in (3), 0.05 s after (0.6), its lane 4.5 tiles long (3.6) and 1.2 either side (0.65); his diagnosis from any distance
	# (near 0, from 1.6), every 22 s from his operation (11), first 3 s in (5), 0.05 s after (0.6): the mark still fills in 1.4 s
	# of light, his operation's long warning; his operation x2 (its field, as today 2.5 tiles round, 0.70 s before his instruments
	# close in, from 1.40), 0.05 s after (1.0); his walk x2; his blows x1.6 (his rap 14% of a hero, from 10%), his operation x0.9
	# on them (x1.44 in all: 28%, his heaviest); his rounds and the patients they raise as today; his life x1.35.
	"physician": {
		"life": 1.35, "hit": 1.6, "pace": 2.0,
		"rap": {"rate": 0.96, "after": 0.05, "r": 2.6},
		"draw": {"rate": 1.25, "after": 0.05, "cooldown": 2.5, "first": 1.5, "to": 4.5, "half": 1.2},
		"diagnose": {"after": 0.05, "cooldown": 22.0, "first": 3.0, "near": 0.0},
		"operate": {"rate": 2.0, "after": 0.05, "hit": 0.9},
	},
	# THE CENSOR (floor 15, a CASTER): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part z; his
	# blows covering more ground, the Troll Chieftain's way, part t). HIS OWN SWITCH OFF (LIVE above) till his yes to the film. Wired
	# through act1.gd (each move's rate, after, cooldown, first, near, far, chain, hit; his walk's pace) and censor.gd (his walk off
	# to clean floor at his pace; "walkAfter" 0: he walks off only when his ink crowds him, not after every big move; his Redaction's
	# and his Hush's cooldowns as written here; Strike-Through's aim and the page's lines on his move's clock; each mark's blow his
	# move's; "strike.half" and "redact.wide", each warning drawn at that size, censor_marks.gd; "inkHurt", how hard his ink on the
	# floor hurts whoever stands on it). His slash a little quicker (x1.1: 0.73 s from his start to its blow, from 0.80), at once
	# again after (0.05 s, from 0.5), x1.2 on his blows; Strike-Through a little slower (x0.9: its aim 0.71 s before the thrust, from
	# 0.64: into the band), every 3.5 s (7), first 2 s in (3), 0.05 s after (0.6), its brush and its line 1.3 tiles either side (0.4),
	# x1.65 on his blows (his heaviest; x1.8 till 14 Dec 2026, when three runs found it 63% as one blow and 84% as a move at the top
	# of its roll, over the caps of 60% and 80%: fix/boss-caps); his Redaction a little slower (x0.85: its bars 0.71 s before they slam, from 0.60), every 5 s
	# (9), first 3 s in (5), 0.05 s after (0.6), its bars 1.5 tiles wide (1); his Hush every 25 s (15), 0.05 s after; his walk x1.5;
	# his ink's bars and lines x1.2, the ink on the floor hurting x0.6; his life x0.9.
	"censor": {
		"life": 0.9, "hit": 1.0, "pace": 1.5, "walkAfter": 0.0, "inkHurt": 0.6,
		"ink": {"hit": 1.2},
		"slash": {"rate": 1.1, "after": 0.05, "hit": 1.2},
		"strike": {"rate": 0.9, "after": 0.05, "cooldown": 3.5, "first": 2.0, "hit": 1.65, "half": 1.3},
		"redact": {"rate": 0.85, "after": 0.05, "cooldown": 5.0, "first": 3.0, "wide": 1.5},
		"hush": {"after": 0.05, "cooldown": 25.0},
	},
	# THE PRINCESS (floor 16, QUICK): TUNED by Build in the fight run to her profile (docs/gameplay/bosses_and_barrier.md part aa;
	# her blows covering more ground, the Troll Chieftain's way, part t). HER OWN SWITCH OFF (LIVE above) till his yes to the film.
	# Wired through act1.gd (each move's rate, after, cooldown, first, near, far, hit) and princess.gd (her readiness and first
	# waits by her entry; her glide's "pace" and her "hover" between darts; what her moves cover, each warning drawn at that size,
	# pr_marks.gd; her snare ringed at "snare.mark"; her snare's burst and the Eleven's second flight on her move's clock). Her lash
	# at once again after (0.05 s, from 0.9; its wedge 0.55 s before it strikes, as today); her snare every 5 s (10), first 3 s in
	# (5), ringed at 0.42 of her move (0.72: its ring 0.51 s before it bursts, from 0.21), x2.0 on her blows; the Eleven twice as
	# quick (its feathers 0.56 s before the swan through him, from 1.00), its swans x1.5 as fast, every 6 s (13), its lines 0.55
	# tiles either side (0.45), x1.4 on her blows; her Vow x1.7 (0.59 s, from 1.00), every 8 s (17), x1.6 on her blows (her
	# heaviest); her steed's forehooves 1.7 tiles round (1.6), x0.9 on her blows (its fifteen leaps and their pace as today); her
	# glide x1.3 and her hover between darts halved; her blows x2.5, her lash x0.92 on them (her basic); her life x1.3.
	"princess": {
		"life": 1.3, "hit": 2.5, "pace": 1.3, "hover": 0.5,
		"lash": {"after": 0.05, "hit": 0.92},
		"snare": {"after": 0.05, "cooldown": 5.0, "first": 3.0, "mark": 0.42, "hit": 2.0},
		"eleven": {"rate": 2.0, "after": 0.05, "cooldown": 6.0, "first": 4.0, "hit": 1.4, "speed": 1.5, "half": 0.55},
		"vow": {"rate": 1.7, "after": 0.05, "cooldown": 8.0, "first": 6.0, "hit": 1.6},
		"leap": {"hit": 0.9, "r": 1.7},
	},
	# THE PRINCE (floor 17, QUICK): TUNED by Build in the fight run to his profile (docs/gameplay/bosses_and_barrier.md part ab;
	# his blows covering more ground, the Troll Chieftain's way, part t). HIS OWN SWITCH OFF (LIVE above) till his yes to the film.
	# Wired through act1.gd (each move's rate, after, cooldown, first, near, far, hit) and prince.gd (his darts' "dartEvery"; what
	# his moves cover, each warning drawn at that size; his masks, the dance's partners and Midnight's chimes on his move's clock;
	# Midnight's rings striking no further than they are drawn). His darts between his blows half as often (x2 apart); his thrust
	# x1.15 (its line 0.54 s before the lunge, from 0.62), at once again after (0.05 s, from 0.3), from 5.2 tiles off (4.3), its
	# line 5.4 tiles long (4.6) and 1.4 either side (0.75), x1.2 on his blows (his basic); his masks x1.9 (0.57 s, from 1.09),
	# every 4 s (6), a mask's reach 0.7 either side of its way (0.6), x0.8 on his blows; the dance x2.9 (its partners snapping 0.60
	# s after they rise, from 1.73), every 6 s (10), x0.85 on his blows (his heaviest); his waltz away after it x1.5; Midnight as
	# today but its rings striking only as far as they are drawn, and his next move at once after it (0.05 s, from 0.3), x1.0 on
	# his blows; his blows x2.0, his life x0.7.
	"prince": {
		"life": 0.7, "hit": 2.0, "dartEvery": 2.0,
		"thrust": {"rate": 1.15, "after": 0.05, "far": 5.2, "reach": 5.4, "half": 1.4, "hit": 1.2},
		"masks": {"rate": 1.9, "after": 0.05, "cooldown": 4.0, "first": 2.0, "r": 0.7, "hit": 0.8},
		"dance": {"rate": 2.9, "after": 0.05, "cooldown": 6.0, "hit": 0.85},
		"waltz": {"rate": 1.5},
		"midnight": {"after": 0.05, "hit": 1.0},
	},
	# THE MOTH (floor 20, a CASTER, the campaign's last): TUNED by Build in the fight run to her profile (docs/gameplay/bosses/
	# moth_tuned.md; her blows covering more ground, the Troll Chieftain's way). HER OWN SWITCH OFF (LIVE above) till his yes to the
	# film. Wired through act1.gd (each move's rate, after, cooldown, first, near, far, hit) and moth.gd (what her moves cover, each
	# warning drawn at that size; when her marks are laid; her phantoms and the Unwriting's ring on her move's clock).
	# Today she waits a whole wingbeat (2.4 s) after each move: tuned, each move begins at once on the beat top the last ended on
	# ("after" 0), her moves still begun and ended on her slow wingbeat. Her ghost wing x1.1, its cone marked at once (0.05 s into
	# it, 0.25 today: 0.86 s before it strikes, 0.75 today), 160 degrees across and 10 tiles long (140 and 9), from 9.5 tiles off
	# (8), x0.76 (13% of a hero, her basic). Her Eclipse x1.15, every 8 s (11), her shadow x1.15 its size, its edge marked at 0.25
	# s (0.80 s), x1.1 (22 to 31%, her heaviest; 59% at the top of its roll in one run: no harder, rule 3). Her phantoms x1.25,
	# every 9 s (13), lanes 2.4 tiles either side (2), marked at 0.45 s (0.82 s), x1.1. The Unwriting x1.1, every 2.4 s (3.2),
	# its band 0.9 either side (0.75). Her Hush every 16 s (9). Her life x0.8.
	"moth": {
		"life": 0.8, "hit": 1.0,
		"buffet": {"rate": 1.1, "after": 0.0, "mark": 0.05, "hit": 0.76, "far": 9.5, "deg": 160.0, "tiles": 10.0},
		"dust": {"rate": 1.25, "after": 0.0, "cooldown": 16.0},
		"swarm": {"rate": 1.25, "after": 0.0, "cooldown": 9.0, "first": 7.0, "mark": 0.45, "hit": 1.1, "half": 2.4},
		"eyes": {"rate": 1.15, "after": 0.0, "cooldown": 8.0, "first": 5.0, "mark": 0.25, "hit": 1.1, "size": 1.15},
		"beat": {"rate": 1.1, "cooldown": 2.4, "wide": 0.9},
	},
	# THE QUEEN (floor 18, a CASTER): TUNED by Build in the fight run to her profile (docs/gameplay/bosses/gqueen_tuned.md; her
	# blows covering more ground, the Troll Chieftain's way, part t). HER OWN SWITCH OFF (LIVE above) till his yes to the film.
	# Wired through act1.gd (each move's rate, after, cooldown, first, near, far, hit, chain) and gqueen.gd (what her moves cover,
	# each warning drawn at that size; Shatter's lanes and glass on her move's clock, marks18.gd; after the ring of mirrors, set on
	# open floor if her mirror stood off it). Her comb x1.1, its fan drawn from the start of her move (0.73 s before the stab, from
	# 0.64), at once again after (0.05 s, from 0.4), from 3.4 tiles off (2.7), 3.6 tiles long (2.9) and 1.4 radians either side
	# (0.6), x0.9 on her blows (her basic); into her glass x1.5, every 4 s (8), first 3 s in (5), out of it 2.8 tiles behind him
	# (3.4); the stab as she comes out x0.95, its fan drawn from the start (0.70 s, from 0.49), 5.2 tiles long (1.9) and 1.5
	# radians either side (0.8), her comb at once after it (chain); Shatter x1.85 (its lanes 0.71 s before they burst, from
	# 1.32), every 6 s (15), first 4 s in (11), each lane 1.4 tiles either side (0.89), x1.25 on her blows (her heaviest); her
	# reflections x1.5, every 20 s (12); the ring of mirrors begun x1.5, every 36 s (22), first 18 s in (14), its eleven seconds,
	# its mirrors and its glass as today; her blows x1.0, her life x1.8.
	"gqueen": {
		"life": 1.8, "hit": 1.0,
		"comb": {"rate": 1.1, "after": 0.05, "mark": 0.0, "far": 3.4, "reach": 3.6, "half": 1.4, "hit": 0.9},
		"glass": {"rate": 1.5, "after": 0.05, "cooldown": 4.0, "first": 3.0, "behind": 2.8},
		"out": {"rate": 0.95, "after": 0.05, "mark": 0.0, "reach": 5.2, "half": 1.5, "chain": "comb"},
		"shatter": {"rate": 1.85, "after": 0.05, "cooldown": 6.0, "first": 4.0, "half": 1.4, "hit": 1.25},
		"reflect": {"rate": 1.5, "cooldown": 20.0},
		"ring": {"rate": 1.5, "cooldown": 36.0, "first": 18.0},
	},
	# THE KING (floor 19, GIANT, his pick “Slow and heavy, huge reach”): TUNED by Build in the fight run to his profile
	# (docs/gameplay/bosses/gking_tuned.md; his blows covering more ground, the Troll Chieftain's way, part t). HIS OWN SWITCH OFF
	# (LIVE above) till his yes to the film. Wired through act1.gd (each move's rate, after, cooldown, first, near, far, hit) and
	# gking.gd (what his moves cover, each warning drawn at that size, gk_marks.gd; his Decree's knights a blow of his own; his
	# charge stopping where his body fits). His charge's lane 2.6 tiles either side of his way (1.1; drawn 0.65), his next move
	# sooner after it (0.4 s, from 0.9), x1.1 on his blows (his basic); its line of sparks as wide as today (2.6), x0.9; his crown
	# slamming 3.2 tiles round (1.7) and following as fast as a hero walks (4.6 tiles a second, from 3.2), every 9 s (11), x0.7
	# (his heaviest); the Decree every 14 s (15), its knights a blow of his own, x0.65; the Curtains' faces striking 0.8 tiles off
	# (0.6), every 10 s (13); 0.3 s after each of these (0.5); his blows x2.2, his life x1.8. His walk, his warnings, the Hush and
	# its moves (the grab's line drawn as wide as it catches) as today.
	"gking": {
		"life": 1.8, "hit": 2.2,
		"charge": {"after": 0.4, "r": 2.6, "hit": 1.1},
		"sparks": {"hit": 0.9},
		"weight": {"after": 0.3, "cooldown": 9.0, "r": 3.2, "pace": 4.6, "hit": 0.7},
		"decree": {"after": 0.3, "cooldown": 14.0, "hit": 0.65},
		"curtains": {"after": 0.3, "cooldown": 10.0, "r": 0.8},
	},
	# THE WARPED WORDSMITH (the finale, the bottom of the shaft, FINALE): TUNED by Build in the fight run to his profile
	# (docs/gameplay/bosses/wsboss_tuned.md). HIS OWN SWITCH OFF (LIVE above) till his yes to the film.
	# His blows x1.4, each move then weighed, each kept under rule 3 at the top of its roll (alone and chained). Second pass,
	# hard through where you stand: every blow of his can be walked out of (his slam's ring has four lanes to stand in, the orb's
	# zaps are marked), and they come layered: his charge turning at the hero each run, a strike after it and after the slam
	# aimed where the hero dodged to, meteors falling on him, melds begun while the last floor lies; the wheel, Winded and
	# Spent shorter. Life x1.3: a good fight about 150 s.
	"wsboss": {
		"life": 1.3, "hit": 1.4, "pause": 0.4,
		"charge": {"rate": 1.3, "half": 1.5, "hit": 0.8, "aim": 1.0},
		"chase": {"charge": 1.0, "slam": 1.0, "mark": 0.6, "reach": 1.3, "hit": 0.6},
		"wheel": {"rate": 1.5},
		"winded": {"rate": 2.4},
		"gore": {"reach": 4.2},
		"stomp": {"rate": 1.4, "reach": 4.8},
		"power": {"mark": 0.7, "reach": 1.7, "hit": 0.35},
		"flame": {"rate": 1.6, "reach": 1.35, "hit": 0.5, "aimed": 3.0},
		"frost": {"reach": 0.75},
		"lightning": {"rate": 1.8, "burst": 2.2, "swell": 0.8, "hit": 0.5, "mark": 0.6, "zap": 1.1, "every": 0.55},
		"zap": {"hit": 1.2},
		"poison": {"rate": 1.8},
		"spent": {"rate": 3.0},
		"meld": {"overlap": 1.0},
		"slam": {"hit": 2.4, "lanes": 4.0, "gap": 0.9, "mark": 0.45},
		"thunder": {"hit": 0.7, "lock": 0.6, "clap": 0.75},
		"wildfire": {"hit": 0.6},
		"avalanche": {"hit": 0.85},
		"blight": {"hit": 0.7},
		"fumes": {"hit": 0.8},
	},
}

static var _table := {}
static var _read := false


static func _static_init() -> void:
	if preload("res://scripts/test_switches.gd").env("WS_BOSS_FEAR") == "1":
		BOSS_FEAR = true
	elif preload("res://scripts/test_switches.gd").env("WS_BOSS_FEAR") == "0":
		BOSS_FEAR = false
	for k in preload("res://scripts/test_switches.gd").env("WS_FEAR_ON").replace(",", " ").split(" ", false):
		LIVE[k] = true
	for k in preload("res://scripts/test_switches.gd").env("WS_FEAR_OFF").replace(",", " ").split(" ", false):
		LIVE[k] = false


## His own switch (LIVE), whatever BOSS_FEAR says.
static func live(kind: String) -> bool:
	return bool(LIVE.get(kind, false))


## His own switch turned, for a run or a check.
static func set_live(kind: String, on: bool) -> void:
	LIVE[kind] = on


static func on() -> bool:
	return BOSS_FEAR


## The table with the run's own numbers laid over it.
static func table() -> Dictionary:
	if not _read:
		_read = true
		_table = TABLE.duplicate(true)
		var said: Array = []
		for k in overrides():
			_lay(str(k), overrides()[k])
			said.append("%s=%s" % [k, overrides()[k]])
		if not said.is_empty():
			print("BOSSFEAR the run's own numbers: %s" % ", ".join(said))
	return _table


## The run's own numbers, as given (WS_FEAR, then --fear=, the latter last): {"chained.lash.rate": 1.6, ...}.
static func overrides() -> Dictionary:
	var out := {}
	var src: Array = [preload("res://scripts/test_switches.gd").env("WS_FEAR")]
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--fear="):
			src.append(a.split("=", true, 1)[1])
	for s in src:
		for part in str(s).replace(",", " ").split(" ", false):
			var kv: PackedStringArray = part.split("=", true, 1)
			if kv.size() == 2 and kv[0] != "":
				out[kv[0]] = float(kv[1]) if kv[1].is_valid_float() else kv[1]
	return out


static func _lay(path: String, v) -> void:
	var keys: PackedStringArray = path.split(".")
	var d: Dictionary = _table
	for i in keys.size() - 1:
		if not (d.get(keys[i]) is Dictionary):
			d[keys[i]] = {}
		d = d[keys[i]]
	d[keys[keys.size() - 1]] = v


## Numbers laid for this run by a check (the same form as --fear=), and the table read again.
static func set_run(over: Dictionary) -> void:
	_read = true
	_table = TABLE.duplicate(true)
	for k in overrides():
		_lay(str(k), overrides()[k])
	for k in over:
		_lay(str(k), over[k])


## Whether a kind is in the table (and the switch on).
static func has(kind: String) -> bool:
	return BOSS_FEAR and live(kind) and table().has(kind)


## A number of a kind's, the switch on and the kind in the table; else `dflt` (today's).
static func val(kind: String, key: String, dflt):
	if not BOSS_FEAR or not live(kind):
		return dflt
	var d: Dictionary = table().get(kind, {})
	return d.get(key, dflt)


## A number of one of a kind's moves, the switch on; else `dflt` (today's).
static func move(kind: String, id: String, key: String, dflt):
	if not BOSS_FEAR or not live(kind):
		return dflt
	var d = table().get(kind, {}).get(id)
	if not (d is Dictionary):
		return dflt
	return d.get(key, dflt)
