## BOSSES HIT HARDER, CHECKED (docs/gameplay/bosses_and_barrier.md, part d; hero.gd BOSS_HIT_HARDER, BOSS_HIT; the card
## let-bosses-attack-again-before-the-barrier-refil). Three runs:
##   `--only=bosshit`       no fight played: the level select's test Mage of floor 6 (her dodge and block nothing, every roll fixed at
##                          the middle of the Unfinished's), blows given to her straight through hurt_by / harm_hero / perils._hurt,
##                          the switch off and on: (1) off, the Unfinished's slam takes what it takes today; (2) on, the slam 4.5
##                          times, a rockslide boulder 4.5 times, a Cultist's blow as today, the Fleshmancer's fire stream (a tick)
##                          as today, the Hollow Stag's gore 4 times and its Twin echo as today, the Scraper's Leech healing what the
##                          blow would have taken today, the Fleshmancer's poison as today's, a mark landing after its boss died as
##                          today, the Troll Chieftain's smash 4.5 times, the Drowned Eye's snap 2.5 times and his bile pool as
##                          today (the Stag's, the Eye's, the Fleshmancer's and the Scraper's own FEAR switches off for these: boss_fear.gd
##                          LIVE); (2b) their own switches on, as they are (his yes, 4 Dec 2026; the Fleshmancer's, 5 Dec 2026):
##                          the Stag's gore, the Eye's snap and the Fleshmancer's shard by their FEAR entries, BOSS_HIT_HARDER
##                          on or off alike (and so the Scraper's snap and the Quill's ink line, on at his yes, 6 Dec 2026; and
##                          the Physician's operation, his own switch OFF till his yes (part y), turned on for the line and put
##                          back; and the Censor's Strike-Through line, his own switch OFF till his yes (part z), turned on for
##                          the line and put back; and the Princess's Eleven, her own switch OFF till his yes (part aa), turned
##                          on for the line and put back; and the Prince's dance, his own switch OFF till his yes (part ab),
##                          turned on for the line and put back; and the Moth's phantom, her own switch OFF till his yes
##                          (docs/gameplay/bosses/moth_tuned.md), turned on for the line and put back; and the Queen's Shatter, her own switch OFF till his yes
##                          (bosses/gqueen_tuned.md), turned on for the line and put back; and the King's crown's weight, his own switch OFF till his yes
##                          (docs/gameplay/bosses/gking_tuned.md), turned on for the line and put back; and the Warped Wordsmith's slam ring, his own switch OFF till his
##                          yes (docs/gameplay/bosses/wsboss_tuned.md), turned on for the line and put back); (3) on, after a boss's blow her Barrier waits 3 s and fills half of itself a second (Quickglass
##                          1.5 s); (3b) BOSS_FEAR on (boss_fear.gd): a Chained One stand-in x1.25, his next blow 1 s
##                          later as today (the breath), one 2.6 s after the first x1.25; every blow given with its boss's
##                          breath cleared, and "x k asked" held to the cap (three fifths of her whole); (4) rule 3 by the table: each boss's biggest move on that floor's test Mage takes no more than
##                          four fifths of her Barrier and life, only for a boss NOT live in boss_fear.gd (BOSS_FEAR and his own LIVE switch,
##                          read as the run began): BOSS_HIT is the table of BOSS_HIT_HARDER, a switch that is OFF (4cd577002), and a boss
##                          live in FEAR takes his FEAR entry's numbers in its place (hero.gd _boss_own; the Fleshmancer's since 1a3f04b03),
##                          weighed by the profile runs (`--only=bossprofile`), not here. A boss of a floor not this one is a stand-in: a Cultist called up
##                          and given the boss's kind (what the rule asks of a blow is its kind alone), taken out of the monsters'
##                          step so that nothing of the kind's own runs. One line each, BOSSHIT, and the sum.
##   `--only=bosshitfight`  THE TEST RUN FOR HIM: the level select's test heroes (WS_BOSSHIT_CLS, "mage warrior") against the
##                          Headsman (floor 2) and the Unfinished (floor 6) (WS_BOSSHIT_BOSSES, "2 6"), once today and once with
##                          the switch on, as a plain player fights: up to the boss and his quick attack and his hold on it, in
##                          reach and no dodging, a flask under 35% of his life; fallen, up again (the practice room's rule), and
##                          counted. Each landed blow of the boss's own kept (his move, what his Barrier and his life lost, whole
##                          before it or not); how many landed in a row broke the Barrier; whether any blow took him from whole to
##                          nothing. WS_BOSSHIT_CAP seconds a fight at most (240). Lines BOSSFIGHT, and <shots>/bosshit_fight.txt.
##   `--only=bosshitfilm`   THE FILM: the floor 6 test Mage before the Unfinished, struck by its slam, today and with the switch
##                          on; the frames to <shots>/frames_off and frames_on (made into a film with ffmpeg by hand).
extends RefCounted

const HeroS := preload("res://scripts/hero.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const F9 := preload("res://scripts/act1/f9_boss.gd")
const Colossus := preload("res://scripts/act1/colossus.gd")
const FearS := preload("res://scripts/boss_fear.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var mid := 0.0
var stands: Array = []
## (boss_fear.gd as the run began, before the lines below turn bosses' switches off: who is live in FEAR, for rule 3)
var fear_at_start := false
var live_at_start := {}


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BOSSHIT %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


## The level select's test hero of `cls` for floor `f` (main.gd trial_run, as the level select makes him), on that floor.
func _trial(cls: String, f: int, go := true) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, f))
	M.loot.derive()
	if go:
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.5)
		M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


## Her dodge and block nothing, everything on her gone, struck for real.
func _plain() -> void:
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.unhurt = false
	h.practice = false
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


## A Cultist of this floor called up far from everything, given `kind` and `words`, its roll fixed at `mid`; out of the monsters'
## step (so that nothing of the kind's own runs), its pictures hidden. MADE SURE OF: monsters.gd call_up gives nothing for a kind
## the floor's laying THAT VISIT holds no plain one of (`_plain`: the first wordless one of no rank; the visit's roll may word or rank
## every Cultist), so failing a Cultist, a plain one of any other kind laid (its kind and words are laid over it below, its blows
## made plain); a place or a wait changes nothing (call_up looks at neither). None at all: one line WRONG, and null.
func _stand(kind: String, words: Array = []):
	var at: Vector2 = M._free_near(h.world + Vector2(0.0, 2.0))
	var m = M._monsters.call_up("cultist", at, 900, Vector2(1, 0))
	if m == null:
		var plain: Array = M._monsters._plain.keys()
		plain.sort()
		for k in plain:
			m = M._monsters.call_up(str(k), at, 900, Vector2(1, 0))
			if m != null:
				break
	if m == null:
		_line(false, "could not call up a stand-in for %s (no plain monster laid on the floor this visit: monsters.gd call_up)" % kind)
		return null
	M._monsters.list.erase(m)
	m.kind = kind
	m.words = words.duplicate()
	# (its blows plain, as the boss's are reckoned: cut by her armour)
	m.def = m.def.duplicate()
	m.def["element"] = "phys"
	m.dmg_min = mid
	m.dmg_max = mid
	m.max_life = 10000.0
	m.life = 10000.0
	m.visible = false
	stands.append(m)
	return m


## One blow on her, full (or with no barrier), the switch as `on`: what her barrier and her life lost together, and the blow kept.
func _one(on: bool, fn: Callable, barrier := true) -> Dictionary:
	HeroS.BOSS_HIT_HARDER = on
	_plain()
	# (each blow with its boss's breath cleared: hero.gd BOSS_HIT_BREATH)
	for m in M._monsters.list + stands:
		if is_instance_valid(m):
			m.hard_until = 0.0
	h.alive = true
	h.life = h.max_life
	h.barrier = h.max_barrier if barrier else 0.0
	var b0: float = h.barrier
	var l0: float = h.life
	fn.call()
	var lb: Dictionary = h.last_blow
	return {"took": (b0 - h.barrier) + (l0 - h.life), "life": l0 - h.life, "bar": b0 - h.barrier, "hard": float(lb.get("hard", 1.0)), "own": float(lb.get("own", 1.0)),
		"healed": float(lb.get("healed", 0.0)), "poison": h.poison_dps, "burn": h.burn_dps}


## Off and on, the same blow: on is `k` times off (to the rounding).
func _ratio(what: String, k: float, fn: Callable) -> void:
	var off := _one(false, fn)
	var on := _one(true, fn)
	# (THE CAP, rule 3a: no more than three fifths of her whole, unless it was more today: hero.gd BOSS_HIT_CAP)
	var want: float = minf(float(off["took"]) * k, maxf(float(off["took"]), HeroS.BOSS_HIT_CAP * (h.max_barrier + h.max_life)))
	_line(absf(float(on["took"]) - want) <= k * 0.5 + 0.51 and float(on["hard"]) == k and float(off["hard"]) == 1.0,
		"%s: today %d, on %d (x%.2f; x%.1f asked)" % [what, off["took"], on["took"], float(on["took"]) / maxf(1.0, float(off["took"])), k])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was: bool = HeroS.BOSS_HIT_HARDER
	fear_at_start = FearS.BOSS_FEAR
	live_at_start = FearS.LIVE.duplicate()
	await _trial("mage", 6)
	if M.sight != null:
		M.sight.see_all()
	var boss = M._d_boss()
	var cultist = null
	for m in M._monsters.list:
		if not is_instance_valid(m) or m == boss:
			continue
		if m.kind == "cultist" and cultist == null:
			cultist = m
			continue
		m.queue_free()
	for m in [cultist]:
		if m != null:
			M._monsters.list.erase(m)
			m.world = M._free_near(h.world + Vector2(2.0, 0.0))
	await M._wait(0.3)
	var lo: float = boss.dmg_min
	var hi: float = boss.dmg_max
	mid = (lo + hi) / 2.0
	boss.dmg_min = mid
	boss.dmg_max = mid
	_plain()
	var cut: float = h.armour_cut()
	print("BOSSHIT the floor 6 test Mage: level %d, life %d, Barrier %d, armour %d (%.0f%% off a plain blow); the Unfinished %s, its roll %.1f to %.1f fixed at %.1f; its words %s" %
		[M.loot.level, h.max_life, h.max_barrier, h.stats.get("armor", 0.0), cut * 100.0, boss.title, lo, hi, mid, boss.words])
	var P = M._monsters.perils
	var mark := func(src, dmg: float, tick := false) -> void:
		P._hurt({"src": src, "by": src.blow(), "x": h.world.x + 0.5, "y": h.world.y}, dmg, Vector2.INF, "", tick)

	# (1) THE SWITCH OFF: the Unfinished's slam takes what it takes today. HIS WORDS PINNED PLAIN from here to the end of (3) (every
	# line that strikes with him: the slam, his rockslide's boulder, the slam that breaks her Barrier; put back after): he rolls new
	# words each visit (main.gd BOSS_WORDS_EACH_VISIT, on since 4 Dec 2026), and with Flame, Frost or Lightning his slam strikes
	# with it, her resistance cutting it in place of her armour (monster.gd element), and with Precise half her armour is ignored
	# (hero.gd _hurt_by); with Poison she is left poisoned, and every harm restarts her Barrier's wait (hero.gd _through_barrier),
	# the game as meant, so that (3) went wrong with it; his roll (Power's weight in it, if he rolled it) as it is
	var rolled: Array = boss.words.duplicate()
	boss.words = []
	var slam := func() -> void: boss.harm_hero(h, mid)
	var off := _one(false, slam)
	var want := maxf(1.0, roundf(mid * (1.0 - cut) * (1.2 if h.shock_t > 0.0 else 1.0)))
	_line(absf(float(off["took"]) - want) < 0.01 and float(off["hard"]) == 1.0 and float(off["own"]) == 4.5,
		"the switch off: the Unfinished's slam (his words %s pinned plain) takes %d of her %d Barrier (its roll %.1f less her armour: %d); %d%% of it" % [rolled, off["took"], h.max_barrier, mid, want, float(off["took"]) / h.max_barrier * 100.0])

	# (2) THE SWITCH ON: x4.5, held to THE CAP (rule 3a: no more than three fifths of her whole, unless it was more today: hero.gd
	# BOSS_HIT_CAP), as `_ratio` holds every other line
	var on := _one(true, slam)
	var on_want: float = minf(float(off["took"]) * 4.5, maxf(float(off["took"]), HeroS.BOSS_HIT_CAP * (h.max_barrier + h.max_life)))
	_line(absf(float(on["took"]) - on_want) <= 2.8 and float(on["bar"]) >= h.max_barrier - 0.5 and float(on["life"]) > 0.0,
		"on: the slam x4.5 held to the cap, %d (today %d; %d asked): all her Barrier (%d) and %d of her life" % [on["took"], off["took"], on_want, on["bar"], on["life"]])
	_ratio("a rockslide boulder (its mark, by the Unfinished, its roll x0.9)", 4.5, func() -> void: mark.call(boss, mid * 0.9))
	if cultist != null:
		cultist.dmg_min = mid
		cultist.dmg_max = mid
		_ratio("a Cultist's blow on the same floor", 1.0, func() -> void: cultist.harm_hero(h, mid))
	# (the Fleshmancer's own switch, boss_fear.gd LIVE, ON at his yes (5 Dec 2026: “Both (Recommended)”): off here and for his
	# poison below, so that BOSS_HIT_HARDER is what is read; his FEAR entry read below, (2b))
	var flesh_was := FearS.live("fleshmancer")
	FearS.set_live("fleshmancer", false)
	var flesh = _stand("fleshmancer")
	if flesh == null:
		boss.words = rolled
		# (none: every line after this wants a stand-in, and call_up reads only what the visit laid, which does not change in the
		# run, so none would come for them either; rule 3 wants none)
		FearS.set_live("fleshmancer", flesh_was)
		_rule3()
		HeroS.BOSS_HIT_HARDER = was
		print("BOSSHIT: %d checks, %d wrong %s" % [n, bad.size(), bad])
		return
	_ratio("the Fleshmancer's fire stream, a tick of it (perils.gd fm_fire)", 1.0, func() -> void: mark.call(flesh, mid * 0.3, true))
	_ratio("the Fleshmancer's shard, a mark that strikes once", 7.5, func() -> void: mark.call(flesh, mid))
	# (the Hollow Stag's and the Drowned Eye's own switches, boss_fear.gd LIVE, ON at his yes (4 Dec 2026): off here, so that
	# BOSS_HIT_HARDER is what is read; their FEAR entries read below, (2b))
	var live_was := {"stag": FearS.live("stag"), "eye": FearS.live("eye"), "fleshmancer": flesh_was}
	FearS.set_live("stag", false)
	FearS.set_live("eye", false)
	var stag = _stand("stag", ["twin"])
	_ratio("the Hollow Stag's gore", 4.0, func() -> void: stag.harm_hero(h, mid))
	# (its Twin echo: 0.28 s after, as today)
	for k in [false, true]:
		HeroS.BOSS_HIT_HARDER = k
		_plain()
		h.life = h.max_life
		h.barrier = h.max_barrier
		h.last_blow = {}
		stag.twice_act(h, 1.0)
		await M._wait(0.45)
		var lb: Dictionary = h.last_blow
		_line(not lb.is_empty() and float(lb.get("hard", 0.0)) == 1.0 and float(lb.get("own", 0.0)) == 1.0,
			"the switch %s: the Stag's Twin echo of its gore (monster.gd _twice) as today: %s, x%.1f" % ["on" if k else "off", "came" if not lb.is_empty() else "did not come", float(lb.get("hard", 0.0))])
		_plain()
		h.barrier = h.max_barrier
		h.last_blow = {}
		# (its breath cleared: the gore before it was harder: hero.gd BOSS_HIT_BREATH)
		stag.hard_until = 0.0
		mark.call(stag, mid)
		var first: float = float(h.last_blow.get("hard", 0.0))
		h.last_blow = {}
		await M._wait(0.45)
		lb = h.last_blow
		_line(first == (4.0 if k else 1.0) and not lb.is_empty() and float(lb.get("hard", 0.0)) == 1.0,
			"the switch %s: a mark of the Stag's x%.1f, its Twin echo (perils.gd _twin_step) %s, x%.1f" % ["on" if k else "off", first, "came" if not lb.is_empty() else "did not come", float(lb.get("hard", 0.0))])
	# (the Scraper's own switch, boss_fear.gd LIVE, ON at his yes (part w; 6 Dec 2026: “Both (Recommended)”): off here whatever it stands at, so that
	# BOSS_HIT_HARDER is what is read; his FEAR entry read below, (2b))
	live_was["scraper"] = FearS.live("scraper")
	live_was["quill"] = FearS.live("quill")
	FearS.set_live("scraper", false)
	var scraper = _stand("scraper", ["leech"])
	var leech := func() -> void:
		scraper.life = 5000.0
		scraper.harm_hero(h, mid * 0.4)
	var loff := _one(false, leech, false)
	var lon := _one(true, leech, false)
	_line(absf(float(lon["healed"]) - float(loff["healed"])) <= 1.0 and float(loff["healed"]) > 0.0 and absf(float(lon["took"]) - 3.5 * float(loff["took"])) <= 2.3,
		"the Scraper's blow (Leech, no Barrier): x3.5, %d (today %d); it heals %.1f (today %.1f): what the blow would have taken today" % [lon["took"], loff["took"], lon["healed"], loff["healed"]])
	var venom = _stand("fleshmancer", ["poison"])
	var poff := _one(false, func() -> void: venom.harm_hero(h, mid * 0.4), false)
	var pon := _one(true, func() -> void: venom.harm_hero(h, mid * 0.4), false)
	_line(float(poff["poison"]) > 0.0 and absf(float(pon["poison"]) - float(poff["poison"])) <= float(poff["poison"]) * 0.03 + 0.01 and absf(float(pon["took"]) - 7.5 * float(poff["took"])) <= 4.3,
		"the Fleshmancer's poison (no Barrier): its blow x7.5, %d (today %d); the poison it leaves %.2f a second (today %.2f)" % [pon["took"], poff["took"], pon["poison"], poff["poison"]])
	var gone = _stand("unfinished")
	gone.dead = true
	_ratio("a mark of the Unfinished's landing after it died", 1.0, func() -> void: mark.call(gone, mid))
	# (the Troll Chieftain's and the Mist Wolf's own switches, boss_fear.gd LIVE, ON at his yes (5 Dec 2026: “Yes, put him in
	# (Recommended)”, each): off here, so that BOSS_HIT_HARDER is what is read; their FEAR entries read below, (2b))
	live_was["warchief"] = FearS.live("warchief")
	live_was["mistwolf"] = FearS.live("mistwolf")
	FearS.set_live("warchief", false)
	FearS.set_live("mistwolf", false)
	var troll = _stand("warchief")
	_ratio("the Troll Chieftain's smash (f9_boss.gd strike_hero)", 4.5, func() -> void: F9.strike_hero(troll, h, {"dmg": mid, "by": troll.blow()}, 1.0, troll.world))
	var mist = _stand("mistwolf")
	_ratio("the Mist Wolf's bite", 7.0, func() -> void: mist.harm_hero(h, mid))
	var eye = _stand("eye")
	var ai = Colossus.new()
	ai.a1 = {"fight": null}
	var hurt_ev := func(by: String, mult: float) -> Array: return [{"t": "hurt", "by": by, "mult": mult, "du": 0.0, "dv": 0.0, "secs": 0.0}]
	_ratio("the Drowned Eye's snap (act1/colossus.gd _handle, `by` snap)", 2.5, func() -> void: ai._handle(eye, Vector2.ZERO, hurt_ev.call("snap", 1.0)))
	_ratio("the Drowned Eye's bile pool (`by` pool)", 1.0, func() -> void: ai._handle(eye, Vector2.ZERO, hurt_ev.call("pool", 0.3)))
	_ratio("the siege's bolts on floor 10 (`by` rain)", 1.0, func() -> void: ai._handle(eye, Vector2.ZERO, hurt_ev.call("rain", 1.0)))
	# (2b) THEIR OWN SWITCHES ON, as they are (boss_fear.gd LIVE, his yes, 4 Dec 2026: “All three (Recommended)”): the Hollow
	# Stag's gore and the Drowned Eye's snap strike by their FEAR entries (his "hit", times the move's own), BOSS_HIT_HARDER on or
	# off alike, against the blow with his switch off and BOSS_HIT_HARDER off (today's)
	var fear_lines := [
		["stag", "the Hollow Stag's gore", float(FearS.TABLE["stag"]["hit"]), func() -> void: stag.harm_hero(h, mid)],
		["eye", "the Drowned Eye's snap", float(FearS.TABLE["eye"]["hit"]) * float(FearS.TABLE["eye"]["snap"].get("hit", 1.0)),
			func() -> void: ai._handle(eye, Vector2.ZERO, hurt_ev.call("snap", 1.0))],
		# (his shard as the game marks it: his own blow, named for its move, perils.gd `fear_move`)
		["fleshmancer", "the Fleshmancer's shard", float(FearS.TABLE["fleshmancer"]["hit"]) * float(FearS.TABLE["fleshmancer"]["shards"].get("hit", 1.0)),
			func() -> void: P._hurt({"src": flesh, "by": flesh.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "shards"}, mid, Vector2.INF, "", false)],
		["warchief", "the Troll Chieftain's smash", float(FearS.TABLE["warchief"]["hit"]),
			func() -> void: F9.strike_hero(troll, h, {"dmg": mid, "by": troll.blow()}, 1.0, troll.world)],
		["mistwolf", "the Mist Wolf's bite", float(FearS.TABLE["mistwolf"]["hit"]), func() -> void: mist.harm_hero(h, mid)],
	]
	for fl in fear_lines:
		FearS.set_live(fl[0], false)
		var base := _one(false, fl[3])
		FearS.set_live(fl[0], bool(live_was[fl[0]]))
		var f_off := _one(false, fl[3])
		var f_on := _one(true, fl[3])
		var k: float = fl[2]
		var f_want: float = minf(float(base["took"]) * k, maxf(float(base["took"]), HeroS.BOSS_HIT_CAP * (h.max_barrier + h.max_life)))
		_line(FearS.live(fl[0]) and absf(float(f_off["hard"]) - k) < 0.001 and absf(float(f_on["hard"]) - k) < 0.001
			and absf(float(f_off["took"]) - f_want) <= k * 0.5 + 0.51 and absf(float(f_on["took"]) - float(f_off["took"])) <= 0.51,
			"his own switch on (%s): %s by his FEAR entry, x%.2f asked: BOSS_HIT_HARDER off %d (x%.2f), on %d (x%.2f); today %d" %
			[FearS.live(fl[0]), fl[1], k, f_off["took"], f_off["hard"], f_on["took"], f_on["hard"], base["took"]])
	var foe = M.get("_foe")
	if foe != null:
		var z := {"x": h.world.x, "y": h.world.y, "dmg": mid * 0.3, "element": "phys", "words": [], "half": {}, "src": boss}
		_ratio("a melded word's ground of the Unfinished's (foe_words.gd _hurt_from)", 1.0, func() -> void: foe._hurt_from(z))
	# (the Rat King's own switch, boss_fear.gd LIVE, ON at his yes (6 Dec 2026: “Both (Recommended)”): off here, so that
	# BOSS_HIT_HARDER is what is read; then his own blow by his FEAR entry, BOSS_HIT_HARDER on or off alike, as (2b))
	live_was["ratking"] = FearS.live("ratking")
	FearS.set_live("ratking", false)
	var rk = _stand("ratking")
	var rk_blow := func() -> void: mark.call(rk, mid)
	_ratio("the Rat King's own blow (a mark of his that strikes once)", 5.5, rk_blow)
	_ratio("the Rat King's flood, again and again (act2/rk_marks.gd, a tick)", 1.0, func() -> void: mark.call(rk, mid * 0.5, true))
	var rk_base := _one(false, rk_blow)
	FearS.set_live("ratking", bool(live_was["ratking"]))
	var rk_off := _one(false, rk_blow)
	var rk_on := _one(true, rk_blow)
	var rk_k: float = float(FearS.TABLE["ratking"]["hit"])
	var rk_want: float = minf(float(rk_base["took"]) * rk_k, maxf(float(rk_base["took"]), HeroS.BOSS_HIT_CAP * (h.max_barrier + h.max_life)))
	_line(FearS.live("ratking") and absf(float(rk_off["hard"]) - rk_k) < 0.001 and absf(float(rk_on["hard"]) - rk_k) < 0.001
		and absf(float(rk_off["took"]) - rk_want) <= rk_k * 0.5 + 0.51 and absf(float(rk_on["took"]) - float(rk_off["took"])) <= 0.51,
		"his own switch on (%s): the Rat King's own blow by his FEAR entry, x%.2f asked: BOSS_HIT_HARDER off %d (x%.2f), on %d (x%.2f); today %d" %
		[FearS.live("ratking"), rk_k, rk_off["took"], rk_off["hard"], rk_on["took"], rk_on["hard"], rk_base["took"]])
	# (2b) THE SCRAPER'S AND THE QUILL'S OWN SWITCHES ON (boss_fear.gd LIVE, parts w and x; ON at his yes, 6 Dec 2026: “Both (Recommended)”): turned on
	# for a line each, then put back as they stood. The Scraper's snap and the Quill's ink line (a mark of its move "lines",
	# perils.gd `fear_move`) strike by their FEAR entries (his "hit", times the move's own), BOSS_HIT_HARDER on or off alike,
	# against the blow with his switch off and BOSS_HIT_HARDER off (today's)
	var scr = _stand("scraper")
	var ql = _stand("quill")
	# (THE PHYSICIAN'S OWN SWITCH, boss_fear.gd LIVE, part y: OFF till his yes to the film; turned on for his line and put back as
	# it stood: his operation (a mark of his move "operate", perils.gd `fear_move`) by his FEAR entry)
	live_was["physician"] = FearS.live("physician")
	var phy = _stand("physician")
	# (THE CENSOR'S OWN SWITCH, boss_fear.gd LIVE, part z: OFF till his yes to the film; turned on for his line and put back as it
	# stood: Strike-Through's line of ink (a mark of his move "strike", perils.gd `fear_move`) by his FEAR entry)
	live_was["censor"] = FearS.live("censor")
	var cen = _stand("censor")
	# (THE PRINCESS'S OWN SWITCH, boss_fear.gd LIVE, part aa: OFF till his yes to the film; turned on for her line and put back as it
	# stood: a line of the Eleven, her swans diving (a mark of her move "eleven", perils.gd `fear_move`) by her FEAR entry)
	live_was["princess"] = FearS.live("princess")
	var prs = _stand("princess")
	# (THE PRINCE'S OWN SWITCH, boss_fear.gd LIVE, part ab: OFF till his yes to the film; turned on for his line and put back as it
	# stood: his dance's partners snapping shut (a mark of his move "dance", perils.gd `fear_move`) by his FEAR entry)
	live_was["prince"] = FearS.live("prince")
	var prc = _stand("prince")
	# (THE MOTH'S OWN SWITCH, boss_fear.gd LIVE, docs/gameplay/bosses/moth_tuned.md: OFF till his yes to the film; turned on for her
	# line and put back as it stood: a phantom of hers gliding over her (a mark of her move "swarm", perils.gd `fear_move`) by her
	# FEAR entry)
	live_was["moth"] = FearS.live("moth")
	var mth = _stand("moth")
	# (THE QUEEN'S OWN SWITCH, boss_fear.gd LIVE, docs/gameplay/bosses/gqueen_tuned.md: OFF till his yes to the film; turned on for
	# her line and put back as it stood: Shatter, her hall's lanes bursting (a blow of her move "shatter", perils.gd `fear_move`)
	# by her FEAR entry)
	live_was["gqueen"] = FearS.live("gqueen")
	var gq = _stand("gqueen")
	# (THE KING'S OWN SWITCH, boss_fear.gd LIVE, docs/gameplay/bosses/gking_tuned.md: OFF till his yes to the film; turned on for his
	# line and put back as it stood: his crown slamming down (a mark of his move "weight", perils.gd `fear_move`) by his FEAR entry)
	live_was["gking"] = FearS.live("gking")
	var gk = _stand("gking")
	# (THE WARPED WORDSMITH'S OWN SWITCH, boss_fear.gd LIVE (docs/gameplay/bosses/wsboss_tuned.md): OFF till his yes to the film;
	# turned on for his line and put back as it stood: his slam's ring rolling out as each meld begins (a mark of his move "slam",
	# perils.gd `fear_move`) by his FEAR entry)
	live_was["wsboss"] = FearS.live("wsboss")
	var wsb = _stand("wsboss")
	var fear_lines2 := [
		["scraper", "the Scraper's snap", float(FearS.TABLE["scraper"]["hit"]), func() -> void: scr.harm_hero(h, mid)],
		["quill", "the Quill's ink line", float(FearS.TABLE["quill"]["hit"]) * float(FearS.TABLE["quill"]["lines"].get("hit", 1.0)),
			func() -> void: P._hurt({"src": ql, "by": ql.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "lines"}, mid, Vector2.INF, "", false)],
		["physician", "the Physician's operation", float(FearS.TABLE["physician"]["hit"]) * float(FearS.TABLE["physician"].get("operate", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": phy, "by": phy.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "operate"}, mid, Vector2.INF, "", false)],
		["censor", "the Censor's Strike-Through line", float(FearS.TABLE["censor"]["hit"]) * float(FearS.TABLE["censor"].get("strike", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": cen, "by": cen.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "strike"}, mid, Vector2.INF, "", false)],
		["princess", "the Princess's Eleven", float(FearS.TABLE["princess"]["hit"]) * float(FearS.TABLE["princess"].get("eleven", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": prs, "by": prs.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "eleven"}, mid, Vector2.INF, "", false)],
		["prince", "the Prince's dance", float(FearS.TABLE["prince"]["hit"]) * float(FearS.TABLE["prince"].get("dance", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": prc, "by": prc.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "dance"}, mid, Vector2.INF, "", false)],
		["moth", "the Moth's phantom", float(FearS.TABLE["moth"]["hit"]) * float(FearS.TABLE["moth"].get("swarm", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": mth, "by": mth.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "swarm"}, mid, Vector2.INF, "", false)],
		["gqueen", "the Queen's Shatter", float(FearS.TABLE["gqueen"]["hit"]) * float(FearS.TABLE["gqueen"].get("shatter", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": gq, "by": gq.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "shatter"}, mid, Vector2.INF, "", false)],
		["gking", "the King's crown's weight", float(FearS.TABLE["gking"]["hit"]) * float(FearS.TABLE["gking"].get("weight", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": gk, "by": gk.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "weight"}, mid, Vector2.INF, "", false)],
		["wsboss", "the Warped Wordsmith's slam ring", float(FearS.TABLE["wsboss"]["hit"]) * float(FearS.TABLE["wsboss"].get("slam", {}).get("hit", 1.0)),
			func() -> void: P._hurt({"src": wsb, "by": wsb.blow(), "x": h.world.x + 0.5, "y": h.world.y, "fear_move": "slam"}, mid, Vector2.INF, "", false)],
	]
	for fl in fear_lines2:
		FearS.set_live(fl[0], false)
		var base := _one(false, fl[3])
		FearS.set_live(fl[0], true)
		var f_off := _one(false, fl[3])
		var f_on := _one(true, fl[3])
		var on_now: bool = FearS.live(fl[0])
		FearS.set_live(fl[0], bool(live_was[fl[0]]))
		var k: float = fl[2]
		var f_want: float = minf(float(base["took"]) * k, maxf(float(base["took"]), HeroS.BOSS_HIT_CAP * (h.max_barrier + h.max_life)))
		_line(on_now and absf(float(f_off["hard"]) - k) < 0.001 and absf(float(f_on["hard"]) - k) < 0.001
			and absf(float(f_off["took"]) - f_want) <= k * 0.5 + 0.51 and absf(float(f_on["took"]) - float(f_off["took"])) <= 0.51,
			"his own switch on (it stands %s): %s by his FEAR entry, x%.2f asked: BOSS_HIT_HARDER off %d (x%.2f), on %d (x%.2f); today %d" %
			["on" if live_was[fl[0]] else "off", fl[1], k, f_off["took"], f_off["hard"], f_on["took"], f_on["hard"], base["took"]])

	# (3) HIS BARRIER AS TODAY: after a boss's blow, 3 s and then half of it a second (Quickglass, 1.5 s)
	for qg in [false, true]:
		if qg:
			var it: Dictionary = M.loot.unique_piece("quickglass")
			M.loot.gear["ring1" if it["slot"] == "ring" else str(it["slot"])] = it
			M.loot.derive()
		HeroS.BOSS_HIT_HARDER = true
		# (nothing else of the floor's on her: whatever it had thrown or laid, gone, and a moment for it)
		M._monsters.perils.clear()
		_plain()
		await M._wait(0.5)
		_plain()
		h.life = h.max_life
		# (no more than the slam breaks, whatever her ring adds)
		h.barrier = minf(h.max_barrier, 150.0)
		boss.harm_hero(h, mid)
		var broke: bool = h.barrier <= 0.0
		var t := 0.0
		var first := -1.0
		var full := -1.0
		while t < 6.5:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
			if OS.has_environment("WS_BOSSHIT_TRACE") and int(t * 2.0) != int((t - M.get_process_delta_time()) * 2.0):
				print("BOSSHIT trace t %.2f barrier %.1f/%.1f wait %.2f alive %s last %s" % [t, h.barrier, h.max_barrier, h._barrier_wait, h.alive, h.last_blow])
			if first < 0.0 and h.barrier > 0.0:
				first = t
			if full < 0.0 and h.barrier >= h.max_barrier - 0.01:
				full = t
		var wait: float = h.uniques.barrier_wait(HeroS.BARRIER_WAIT) if qg else HeroS.BARRIER_WAIT
		_line(broke and absf(first - wait) <= 0.1 and absf(full - (wait + 2.0)) <= 0.15,
			"on%s: the slam breaks her Barrier; it begins to fill %.2f s after (%.1f asked), full %.2f s after (%.1f)" % [" with Quickglass" if qg else "", first, wait, full, wait + 2.0])
	boss.words = rolled

	# (3b) BOSS_FEAR (boss_fear.gd; BOSS_HIT_HARDER off): a stand-in of kind `chained` strikes the FEAR table's "hit" (x1.35);
	# a second blow of his 1 s later as today (the breath); a third 2.6 s after the first x1.25 again; BOSS_FEAR off, x1.0
	var Fear = load("res://scripts/boss_fear.gd")
	var co = _stand("chained")
	if co != null:
		var hits: Array = []
		for k in 2:
			Fear.BOSS_FEAR = k == 1
			HeroS.BOSS_HIT_HARDER = false
			_plain()
			co.hard_until = 0.0
			# (and on, 6 s after, a blow of his ball's: his "hit" times the ball's own, `chained.ball.hit`; monster.gd fear_move)
			for at in ([0.0, 1.0, 2.6, 6.0] if k == 1 else [0.0]):
				h._clock = 1000.0 + at
				h.alive = true
				h.life = h.max_life
				h.barrier = h.max_barrier
				h.last_blow = {}
				co.fear_move = "ball" if at == 6.0 else ""
				co.harm_hero(h, mid)
				co.fear_move = ""
				hits.append(float(h.last_blow.get("hard", 0.0)))
		Fear.BOSS_FEAR = false
		var hk := float(Fear.TABLE["chained"]["hit"])
		var bk := hk * float(Fear.TABLE["chained"]["ball"].get("hit", 1.0))
		var fear_want := [1.0, hk, 1.0, hk, bk]
		var same := hits.size() == fear_want.size()
		for i in mini(hits.size(), fear_want.size()):
			same = same and absf(float(hits[i]) - float(fear_want[i])) < 0.001
		_line(same, "BOSS_FEAR: a blow of the Chained One's off x%.2f; on x%.2f (the table's %.2f), 1 s after x%.2f (the breath), 2.6 s after x%.2f; his ball's x%.2f (%.2f asked)" % [hits[0], hits[1], hk, hits[2], hits[3], hits[4], bk])

	# (4) RULE 3, BY THE TABLE: each kind's biggest move on that floor's test Mage, whole, takes no more than 4/5 of the two
	_rule3()
	# (5) THE HEADSMAN'S WHOLE FLURRY, as the game strikes it (his Flame and Power with it), on the floor 2 test heroes whole: its
	# three cuts (headsman.gd FLURRY, 0.7, 0.7 and 1.0 of his roll) landing one after another, nothing between them; and his vault
	await _flurry()
	for m in stands:
		if is_instance_valid(m):
			m.queue_free()
	HeroS.BOSS_HIT_HARDER = was
	for kd in live_was:
		FearS.set_live(kd, bool(live_was[kd]))
	print("BOSSHIT: %d checks, %d wrong %s" % [n, bad.size(), bad])


## Each boss's biggest single move as a share of its roll (the design's part a, its biggest move today over its roll after about
## 30% of armour: the Headsman's whole flurry 0.7 + 0.7 + 1.0, the Unfinished's stomp 1.3, the Drowned Eye's snap 3.0; the Quill's
## stab, whose Twin echo makes it its biggest), the floor whose test Mage it is weighed on, and the floor whose files hold it.
const BIGGEST := {
	"warden": [1.04, 2, "floor1"], "headsman": [2.4, 2, "floor2"], "chained": [1.5, 3, "floor3"], "amalgam": [1.8, 4, "floor4"],
	"fleshmancer": [0.93, 5, "floor5"], "unfinished": [1.3, 6, "floor6"], "queen": [1.65, 7, "floor7"], "cantor": [1.03, 8, "floor8"],
	"stag": [1.53, 9, "floor9"], "warchief": [1.64, 9, "floor9"], "mistwolf": [1.43, 9, "floor9"], "eye": [3.0, 10, "floor10"],
	"crier": [1.19, 11, "floor11"], "ratking": [1.4, 12, "floor12"], "scraper": [2.19, 13, "floor13"], "quill": [1.0, 13, "floor13"],
	"physician": [1.99, 14, "floor14"], "censor": [1.48, 15, "floor15"], "princess": [0.99, 16, "floor16"], "prince": [1.39, 17, "floor17"],
	"gqueen": [1.59, 18, "floor18"], "gking": [1.38, 19, "floor19"], "moth": [1.28, 20, "floor20"], "wsboss": [2.18, 20, "final"]}


func _rule3() -> void:
	var mages := {}
	var worst := 0.0
	var worst_top := 0.0
	var el_worst := 0.0
	var el_fells: Array = []
	var overs: Array = []
	var all_ok := true
	var rows: Array = []
	# (a boss live in FEAR is left to his FEAR numbers: BOSS_HIT never reaches him, its switch on or off: hero.gd _boss_own)
	var weighed := 0
	var to_fear := 0
	for kind in HeroS.BOSS_HIT:
		if fear_at_start and bool(live_at_start.get(kind, false)) and FearS.table().has(kind):
			to_fear += 1
			continue
		weighed += 1
		var b: Array = BIGGEST[kind]
		var f: int = b[1]
		if not mages.has(f):
			M.set_class("mage", true)
			Save.restore_run(M, M.trial_run("mage", f))
			M.loot.derive()
			var a: float = float(h.stats.get("armor", 0.0)) * h._talent_armour()
			mages[f] = {"bar": h.max_barrier, "life": h.max_life, "cut": minf(0.75, a / (a + 40.0 + 20.0 * f)) if a > 0.0 else 0.0,
				"fire": h.resist("fire") / 100.0, "frost": h.resist("frost") / 100.0, "lightning": h.resist("lightning") / 100.0}
		var mg: Dictionary = mages[f]
		var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % b[2]))
		var e: Dictionary = {}
		for m in J["monsters"]:
			if str(m.get("kind", "")) == kind:
				e = m
				break
		if e.is_empty():
			all_ok = false
			rows.append("%s: not in assets/%s/monsters.json" % [kind, b[2]])
			continue
		var roll := (float(e["dmgMin"]) + float(e["dmgMax"])) / 2.0
		var k: float = HeroS.BOSS_HIT[kind]
		var one: float = roll * (1.0 - float(mg["cut"]))
		var big: float = one * float(b[0]) * k
		# (Twin on it: its echo at today's harm)
		if (e.get("words", []) as Array).has("twin"):
			big += one * float(b[0])
		var whole: float = float(mg["bar"]) + float(mg["life"])
		var share := big / whole
		# (at the top of its roll)
		var top: float = share * float(e["dmgMax"]) / roll
		# (WITH ITS ELEMENT, as the game strikes: a boss with Flame, Frost or Lightning among its words strikes with that element,
		# cut by her resistance to it in place of her armour (monster.gd element); the design reckoned every blow plain)
		var el := "phys"
		for w in (e.get("words", []) as Array):
			if str(w) in ["fire", "frost", "lightning"]:
				el = str(w)
				break
		var el_share := share
		if el != "phys":
			el_share = share * (1.0 - float(mg[el])) / (1.0 - float(mg["cut"]))
			el_worst = maxf(el_worst, el_share)
			if el_share >= 1.0:
				el_fells.append("%s %.0f%%" % [kind, el_share * 100.0])
		worst = maxf(worst, share)
		worst_top = maxf(worst_top, top)
		var ok := share <= 0.8 + 0.005
		if not ok:
			overs.append("%s %.0f%%" % [kind, share * 100.0])
		all_ok = all_ok and top < 1.0
		rows.append("%s x%.1f (floor %d's Mage, Barrier %d + life %d, armour %.0f%% off): its roll %.0f, its biggest (x%.2f) %d after, %.0f%% of her whole (%.0f%% at the top of its roll)%s%s" % [kind, k, f, mg["bar"], mg["life"], float(mg["cut"]) * 100.0, roll, float(b[0]), roundf(big), share * 100.0, top * 100.0, "" if ok else " OVER FOUR FIFTHS",
			"" if el == "phys" else "; struck as the game strikes, with its %s (her resistance %.0f%%): %.0f%%%s" % [el, float(mg[el]) * 100.0, el_share * 100.0, " ALL OF HER" if el_share >= 1.0 else ""]])
	for r in rows:
		print("BOSSHIT   " + r)
	var said := " (weighed %d; %d left to their FEAR numbers, live in boss_fear.gd, which the profile runs weigh; BOSS_HIT is the table of BOSS_HIT_HARDER, a switch that is off)" % [weighed, to_fear]
	_line(all_ok, "rule 3, by the table: no boss's biggest move, landing whole on that floor's test Mage at full Barrier and life, takes all of the two, even at the top of its roll (the most: %.0f%%)%s" % [worst_top * 100.0, said])
	_line(el_fells.is_empty(), "rule 3, as the game strikes (a boss with Flame, Frost or Lightning strikes with it, her resistance cutting it, not her armour): no biggest move takes all of a whole test Mage at the middle of its roll (the most: %.0f%%)%s" % [el_worst * 100.0, ("" if el_fells.is_empty() else "; ALL OF HER: " + ", ".join(el_fells)) + said])
	_line(overs.is_empty(), "rule 3, by the table: none takes more than four fifths of the two at the middle of its roll (the most: %.0f%%)%s" % [worst * 100.0, ("" if overs.is_empty() else "; over: " + ", ".join(overs) + " (the design reckoned 30% off for armour; the game's test Mage has less)") + said])


func _flurry() -> void:
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor2/monsters.json"))
	var e: Dictionary = {}
	for m in J["monsters"]:
		if str(m.get("kind", "")) == "headsman":
			e = m
	var lo := float(e["dmgMin"])
	var hi := float(e["dmgMax"])
	for cls in ["mage", "warrior"]:
		await _trial(cls, 2, false)
		var hs = _stand("headsman", e.get("words", []))
		if hs == null:
			continue
		for roll in [(lo + hi) / 2.0, hi]:
			var row: Array = []
			var fells := false
			for on in [false, true]:
				HeroS.BOSS_HIT_HARDER = on
				_plain()
				h.alive = true
				h.life = h.max_life
				h.barrier = h.max_barrier
				var whole: float = h.max_life + h.max_barrier
				var took := 0.0
				for cut in [0.7, 0.7, 1.0]:
					var b0: float = h.barrier
					var l0: float = h.life
					hs.harm_hero(h, roll * cut)
					took += (b0 - h.barrier) + (l0 - h.life)
					if not h.alive:
						break
				var vb: float = h.barrier
				_plain()
				h.alive = true
				h.life = h.max_life
				h.barrier = h.max_barrier
				hs.harm_hero(h, roll * 1.8)
				var vault: float = whole - h.barrier - h.life
				if on:
					fells = took >= whole - 0.5
				row.append("%s: the flurry %d (%.0f%% of him)%s, the vault %d (%.0f%%)" % ["on" if on else "today", took, took / whole * 100.0, " ALL OF HIM, he falls" if took >= whole - 0.5 else "", vault, vault / whole * 100.0])
			h.alive = true
			h.life = h.max_life
			_line(not fells, "the Headsman (%s, x2) on the floor 2 test %s whole (Barrier %d + life %d), his roll %.1f%s: %s" % [e.get("words", []), cls, h.max_barrier, h.max_life, roll, " (the top of it)" if roll == hi else " (the middle)", "; ".join(row)])
		HeroS.BOSS_HIT_HARDER = false


# --- THE TEST RUN FOR HIM ---

var out: Array = []


func _put(s: String) -> void:
	out.append(s)
	print("BOSSFIGHT " + s)


## The boss's act as a blow lands (its ACTS' id), or "".
static func _act_of(boss) -> String:
	var ai = boss.get("h2")
	if ai == null:
		return ""
	var a = ai.get("act")
	if not (a is Dictionary) or not a.has("i"):
		return ""
	var acts: Array = ai.acts() if ai.has_method("acts") else (ai.get("ACTS") if ai.get("ACTS") is Array else [])
	var i := int(a["i"])
	return str(acts[i]["id"]) if i >= 0 and i < acts.size() else ""


func fight(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was: bool = HeroS.BOSS_HIT_HARDER
	var classes: PackedStringArray = (OS.get_environment("WS_BOSSHIT_CLS") if OS.has_environment("WS_BOSSHIT_CLS") else "mage warrior").split(" ", false)
	var floors: PackedStringArray = (OS.get_environment("WS_BOSSHIT_BOSSES") if OS.has_environment("WS_BOSSHIT_BOSSES") else "2 6").split(" ", false)
	var cap := float(OS.get_environment("WS_BOSSHIT_CAP")) if OS.has_environment("WS_BOSSHIT_CAP") else 240.0
	var sides: PackedStringArray = (OS.get_environment("WS_BOSSHIT_SIDES") if OS.has_environment("WS_BOSSHIT_SIDES") else "off on").split(" ", false)
	for f in floors:
		for cls in classes:
			for side in sides:
				seed(1000 * int(f) + (7 if cls == "mage" else 3))
				HeroS.BOSS_HIT_HARDER = side == "on"
				await _fight_one(cls, int(f), cap)
	HeroS.BOSS_HIT_HARDER = was
	var fa := FileAccess.open(dir + "/bosshit_fight.txt", FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(out) + "\n")
		fa.close()
	print("BOSSFIGHT done")


func _fight_one(cls: String, f: int, cap: float) -> void:
	await _trial(cls, f)
	if M.sight != null:
		M.sight.see_all()
	var boss = M._d_boss()
	if boss == null:
		_put("floor %d: no boss" % f)
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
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
	h._place()
	await M.scene_over()
	var melee: bool = cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"]
	var reach := 1.5 if melee else 4.5
	var t := 0.0
	var last = h.last_blow
	var blows: Array = []
	var falls := 0
	var flasks := 0
	var in_row := 0
	var rows_to_break: Array = []
	var from_whole: Array = []
	# (each of its moves that landed, all its blows together: {mv, whole when its first landed, took, fell})
	var moves: Array = []
	var cur_act = null
	var other := {"n": 0, "took": 0.0}
	var drank := false
	var bl0: float = boss.life
	var pl: float = h.life
	var pb: float = h.barrier
	while t < cap and not boss.dead:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		# (a new blow on him, kept)
		if not is_same(h.last_blow, last) and not h.last_blow.is_empty():
			last = h.last_blow
			var lb: Dictionary = last
			var took_b: float = float(lb.get("barrier", 0.0))
			var took_l: float = float(lb.get("dmg", 0.0))
			var own: float = float(lb.get("own", 1.0))
			if lb.get("dodged", false) or lb.get("blocked", false):
				pass
			elif own > 1.0:
				var whole: bool = pb >= h.max_barrier - 0.5 and pl >= h.max_life - 0.5
				var fell: bool = took_l >= pl - 0.01
				var mv := _act_of(boss)
				blows.append({"t": t, "mv": mv, "bar": took_b, "life": took_l, "whole": whole, "fell": fell, "raw": float(lb.get("raw", 0.0))})
				var act_now = boss.h2.get("act") if boss.get("h2") != null else null
				if act_now != null and is_same(act_now, cur_act) and not moves.is_empty():
					moves.back()["took"] += took_b + took_l
					moves.back()["n"] += 1
					moves.back()["fell"] = moves.back()["fell"] or fell
				else:
					cur_act = act_now
					moves.append({"mv": mv, "whole": whole, "took": took_b + took_l, "n": 1, "fell": fell})
				in_row += 1
				if took_b > 0.0 and h.barrier <= 0.0 and pb > 0.0:
					rows_to_break.append(in_row)
					in_row = 0
				if whole:
					from_whole.append((took_b + took_l) / (h.max_barrier + h.max_life))
			else:
				other["n"] += 1
				other["took"] += took_b + took_l
		# (his barrier back to full: the count of blows in a row begins again)
		if h.barrier >= h.max_barrier - 0.01:
			in_row = 0
		# (fallen, and up again: his life full at once from under half, no flask drunk)
		if h.life >= h.max_life - 0.5 and pl < h.max_life * 0.5 and not drank:
			falls += 1
		drank = false
		pl = h.life
		pb = h.barrier
		# (a plain player: a flask under 35% of his life)
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
			drank = true
		# (up to the boss and at it, in his reach; never a dodge)
		var to: Vector2 = boss.world - h.world
		var dl := to.length()
		if to.length() > 0.01:
			h._turn(to.normalized())
		if dl > reach + float(boss.r):
			var wd := to.normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
		else:
			h.auto_dir = Vector2.ZERO
		h.auto_attack = true
		h.auto_whirl = true
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.practice = false
	var side := "ON " if HeroS.BOSS_HIT_HARDER else "OFF"
	var ord: Array = []
	var big: Array = []
	var by_mv := {}
	for b in blows:
		var k: String = b["mv"] if str(b["mv"]) != "" else "?"
		if not by_mv.has(k):
			by_mv[k] = []
		by_mv[k].append(b)
	_put("")
	_put("=== floor %d, %s (%s), the %s test hero (level %d: life %d, Barrier %d, armour %d), the switch %s ===" % [f, boss.title, boss.kind, cls, M.loot.level, h.max_life, h.max_barrier, h.stats.get("armor", 0.0), side])
	_put("  %s in %.0f s (its life %d of %d); he fell %d times (up again each: the practice room's rule); %d flasks" % ["WON" if boss.dead else "NOT WON", t, maxf(0.0, boss.life), boss.max_life, falls, flasks])
	_put("  its own blows that landed: %d; other harm (its Twin echoes, ground, words): %d, %d in all" % [blows.size(), other["n"], other["took"]])
	for k in by_mv:
		var L: Array = by_mv[k]
		var tb := 0.0
		var tl := 0.0
		var most := 0.0
		var most_l := 0.0
		for b in L:
			tb += float(b["bar"])
			tl += float(b["life"])
			most = maxf(most, float(b["bar"]) + float(b["life"]))
			most_l = maxf(most_l, float(b["life"]))
		_put("    %-10s %3d landed: on average %d off his Barrier and %d off his life (the most %d in all, %d of his life: %.0f%% of it)" % [k, L.size(), tb / L.size(), tl / L.size(), most, most_l, most_l / h.max_life * 100.0])
	var rb := "never broken" if rows_to_break.is_empty() else "broken %d times, by %s landed in a row" % [rows_to_break.size(), ", ".join(rows_to_break.map(func(x): return str(x)))]
	_put("  his Barrier: %s" % rb)
	var fw := "none landed on him whole" if from_whole.is_empty() else "%d landed on him whole: the most took %.0f%% of his Barrier and life together%s" % [from_whole.size(), from_whole.max() * 100.0, "; ONE TOOK ALL" if from_whole.max() >= 0.999 else ""]
	_put("  from whole: %s" % fw)
	var mw: Array = moves.filter(func(x): return x["whole"] and int(x["n"]) > 1)
	var mf: Array = moves.filter(func(x): return x["whole"] and x["fell"])
	var most_mv := 0.0
	var most_name := ""
	for x in moves:
		if x["whole"] and float(x["took"]) / (h.max_barrier + h.max_life) > most_mv:
			most_mv = float(x["took"]) / (h.max_barrier + h.max_life)
			most_name = x["mv"]
	_put("  a whole move of its (every blow of one act together) landing on him whole: %d of them, the most %s, %.0f%% of his Barrier and life; of several blows, %d; FELLED FROM WHOLE BY ONE MOVE: %s" %
		[moves.filter(func(x): return x["whole"]).size(), most_name, most_mv * 100.0, mw.size(), "never" if mf.is_empty() else "%d times (%s)" % [mf.size(), ", ".join(mf.map(func(x): return str(x["mv"])))]])


# --- EACH MOVE ON A WHOLE HERO (a scripted fight: `--only=bosshitmoves`) ---

## The boss's biggest moves, each on a whole hero: the level select's test hero (WS_BOSSHIT_CLS) stands WS_BOSSHIT_AT tiles (4) before
## the boss of floor WS_BOSSHIT_BOSSES ("2 6") and does nothing; between its acts he is made whole again (life and Barrier full), so
## that every act lands on him whole; all the blows of one act summed. WS_BOSSHIT_CAP seconds a side (75). Today, and the switch on.
func moves(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was: bool = HeroS.BOSS_HIT_HARDER
	var classes: PackedStringArray = (OS.get_environment("WS_BOSSHIT_CLS") if OS.has_environment("WS_BOSSHIT_CLS") else "mage warrior").split(" ", false)
	var floors: PackedStringArray = (OS.get_environment("WS_BOSSHIT_BOSSES") if OS.has_environment("WS_BOSSHIT_BOSSES") else "2 6").split(" ", false)
	var cap := float(OS.get_environment("WS_BOSSHIT_CAP")) if OS.has_environment("WS_BOSSHIT_CAP") else 75.0
	var at := float(OS.get_environment("WS_BOSSHIT_AT")) if OS.has_environment("WS_BOSSHIT_AT") else 4.0
	for f in floors:
		for cls in classes:
			for side in ["off", "on"]:
				seed(500 * int(f) + (7 if cls == "mage" else 3))
				HeroS.BOSS_HIT_HARDER = side == "on"
				await _moves_one(cls, int(f), cap, at)
	HeroS.BOSS_HIT_HARDER = was
	var fa := FileAccess.open(dir + "/bosshit_moves.txt", FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(out) + "\n")
		fa.close()
	print("BOSSMOVES done")


func _moves_one(cls: String, f: int, cap: float, at: float) -> void:
	await _trial(cls, f)
	if M.sight != null:
		M.sight.see_all()
	var boss = M._d_boss()
	if boss == null:
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	await M._wait(0.2)
	_plain()
	M.loot.derive()
	h.practice = true
	h.world = M._spot_near(boss.world, at, M._free_near(boss.world + boss.face * at))
	h._place()
	await M.scene_over()
	var whole: float = h.max_barrier + h.max_life
	var per := {}
	var cur = null
	var cur_rec := {}
	var last = h.last_blow
	var t := 0.0
	var fell := 0
	while t < cap:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var act_now = boss.h2.get("act") if boss.get("h2") != null else null
		if OS.has_environment("WS_BOSSHIT_TRACE") and int(t) != int(t - M.get_process_delta_time()):
			print("BOSSMOVES trace t %.0f dist %.1f waits %s state %s act %s cds %s mode %s" % [t, h.world.distance_to(boss.world), boss.get("waits"), boss.state, _act_of(boss), boss.h2.get("cds"), boss.h2.get("mode")])
		# (between its acts: whole again, and kept where he stands, `at` tiles before it)
		if act_now == null:
			h.life = h.max_life
			h.barrier = h.max_barrier
			h.burn_t = 0.0
			h.poison_t = 0.0
			# (thrown far off: set down again `at` tiles before it)
			var off: Vector2 = h.world - boss.world
			if off.length() > at + 5.0 or off.length() < at - 1.0:
				h.world = M._spot_near(boss.world, at, M._free_near(boss.world + off.normalized() * at))
				h._place()
		# (WS_BOSSHIT_ONLY: only these of its acts, the others' waits held: "flurry vault", its biggest)
		if OS.has_environment("WS_BOSSHIT_ONLY") and boss.get("h2") != null and boss.h2.get("cds") is Array and boss.h2.get("ACTS") is Array:
			var only: PackedStringArray = OS.get_environment("WS_BOSSHIT_ONLY").split(" ", false)
			var C: Array = boss.h2.cds
			for i in C.size():
				if not only.has(str(boss.h2.ACTS[i]["id"])):
					C[i] = maxf(float(C[i]), 5.0)
		if not is_same(h.last_blow, last) and not h.last_blow.is_empty():
			last = h.last_blow
			if float(last.get("own", 1.0)) > 1.0 and not last.get("dodged", false) and not last.get("blocked", false):
				if act_now == null or not is_same(act_now, cur):
					cur = act_now
					cur_rec = {"mv": _act_of(boss) if act_now != null else "?", "took": 0.0, "n": 0}
					per[str(cur_rec["mv"]) + "#" + str(per.size())] = cur_rec
				cur_rec["took"] = float(cur_rec["took"]) + float(last.get("barrier", 0.0)) + float(last.get("dmg", 0.0))
				cur_rec["n"] = int(cur_rec["n"]) + 1
				if h.life >= h.max_life - 0.5 and float(last.get("dmg", 0.0)) > 0.0:
					fell += 1
	h.practice = false
	var by := {}
	for k in per:
		var r: Dictionary = per[k]
		var mv: String = r["mv"]
		if not by.has(mv):
			by[mv] = {"n": 0, "most": 0.0, "sum": 0.0, "blows": 0}
		by[mv]["n"] += 1
		by[mv]["most"] = maxf(by[mv]["most"], float(r["took"]))
		by[mv]["sum"] += float(r["took"])
		by[mv]["blows"] = maxi(int(by[mv]["blows"]), int(r["n"]))
	_put("")
	_put("=== floor %d, %s, the %s test hero (life %d, Barrier %d: %d whole), standing %.0f tiles off, made whole before each move; the switch %s ===" % [f, boss.title, cls, h.max_life, h.max_barrier, whole, at, "ON" if HeroS.BOSS_HIT_HARDER else "OFF"])
	for mv in by:
		var b: Dictionary = by[mv]
		_put("    %-24s %2d landed (up to %d blows each): on average %d, the most %d: %.0f%% of him whole%s" % [mv, b["n"], b["blows"], float(b["sum"]) / b["n"], b["most"], float(b["most"]) / whole * 100.0, "  FELLS HIM FROM WHOLE" if float(b["most"]) >= whole - 0.5 else ""])
	_put("  fell from whole: %d times" % fell)


# --- THE FILM ---

## A spot 2.2 tiles before the boss, where its fist slam comes down, on floor that can be stood on.
func _before(boss) -> Vector2:
	var p: Vector2 = M._free_near(boss.world + boss.face * 2.2)
	if p.distance_to(boss.world) > 2.8:
		p = M._spot_near(boss.world, 2.2, p)
	return p


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was: bool = HeroS.BOSS_HIT_HARDER
	for side in ["off", "on"]:
		HeroS.BOSS_HIT_HARDER = side == "on"
		seed(66)
		await _trial("mage", 6)
		if M.sight != null:
			M.sight.see_all()
		var boss = M._d_boss()
		for m in M._monsters.list:
			if is_instance_valid(m) and m != boss:
				m.queue_free()
		await M._wait(0.2)
		_plain()
		M.loot.derive()
		h.stats["dodge"] = 0.0
		h.life = h.max_life
		h.barrier = h.max_barrier
		# (he walks up into its reach, and stands)
		h.world = M._free_near(boss.world + boss.face * 6.0)
		h._place()
		var t := 0.0
		while t < 12.0 and h.world.distance_to(boss.world) > 2.3:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var to: Vector2 = boss.world - h.world
			h.auto_dir = Iso.to_screen(to.normalized().x, to.normalized().y).normalized()
		h.auto_dir = Vector2.ZERO
		# (where its fist comes down, if she could not walk there: set down 2.2 tiles before it)
		if h.world.distance_to(boss.world) > 2.6:
			h.world = _before(boss)
			h._place()
		print("BOSSFILM %s: she stands %.2f tiles from it (its body %.2f round), after %.1f s" % [side, h.world.distance_to(boss.world), float(boss.r), t])
		# (full again, then the frames: until its slam has landed and two seconds after, twenty seconds at most; whole until then,
		# whatever else of its comes down on her (the frames before the slam's last two seconds are left out of the film))
		h.life = h.max_life
		h.barrier = h.max_barrier
		var fd: String = dir + "/frames_" + str(side)
		DirAccess.make_dir_recursive_absolute(fd)
		var last = h.last_blow
		var landed := -1.0
		var i := 0
		t = 0.0
		while t < 20.0 and (landed < 0.0 or t < landed + 2.2):
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_png("%s/f%04d.png" % [fd, i])
			i += 1
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var to: Vector2 = boss.world - h.world
			if to.length() > 0.01:
				h._turn(to.normalized())
			if OS.has_environment("WS_BOSSHIT_TRACE") and int(t) != int(t - M.get_process_delta_time()):
				print("BOSSFILM trace t %.0f act %s dist %.2f" % [t, _act_of(boss), h.world.distance_to(boss.world)])
			if not is_same(h.last_blow, last) and not h.last_blow.is_empty():
				last = h.last_blow
				if float(last.get("own", 1.0)) > 1.0 and landed < 0.0 and not last.get("dodged", false) and _act_of(boss).begins_with("unfinished:slam"):
					landed = t
					print("BOSSFILM %s: frame %d: %s at %.2f s took %d of her Barrier and %d of her life (Barrier %d, life %d)" % [side, i, _act_of(boss), t, last.get("barrier", 0.0), last.get("dmg", 0.0), h.max_barrier, h.max_life])
			if landed < 0.0:
				h.life = h.max_life
				h.barrier = h.max_barrier
				# (thrown back out of its reach between its moves: set down before it again)
				if _act_of(boss) == "" and h.world.distance_to(boss.world) > 2.6:
					h.world = _before(boss)
					h._place()
		print("BOSSFILM %s: %d frames" % [side, i])
	HeroS.BOSS_HIT_HARDER = was
