## BOSSES BY THEIR PROFILES: THE FEAR TABLE (docs/gameplay/bosses_and_barrier.md, parts g and h; the card
## let-bosses-attack-again-before-the-barrier-refil). His words, 1 Dec 2026: “Then balance him.  Take damage speed and life into
## account and balance him.  It’s not a giant blanket “triple their damage” “halve their life”.  Balance it”.
## THE SWITCH, `BOSS_FEAR`: ON, at his yes, 1 Dec 2026, by pop-up, to a film of the tuned Chained One: “That’s fine, but he just
## looks sped up”; asked how to fix that: “Just keep it.  This is a rabbit hole I didn’t want to get into at this stage of the
## game”. It acts on THE CHAINED ONE ONLY: his is the only kind in TABLE, and a kind not in it is as today (its life, its pace,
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
## vault; NO ENTRY OF HIS in TABLE yet (Design's to give, his yes to make it live), so he is as today; `--fear=headsman.<lever>=`
## tries his numbers for a run. The other bosses are wired one by one, each with a table here and his script reading it as
## chained.gd does.
extends RefCounted

static var BOSS_FEAR := true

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
}

static var _table := {}
static var _read := false


static func _static_init() -> void:
	if OS.get_environment("WS_BOSS_FEAR") == "1":
		BOSS_FEAR = true
	elif OS.get_environment("WS_BOSS_FEAR") == "0":
		BOSS_FEAR = false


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
	var src: Array = [OS.get_environment("WS_FEAR")]
	for a in OS.get_cmdline_user_args():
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
	return BOSS_FEAR and table().has(kind)


## A number of a kind's, the switch on and the kind in the table; else `dflt` (today's).
static func val(kind: String, key: String, dflt):
	if not BOSS_FEAR:
		return dflt
	var d: Dictionary = table().get(kind, {})
	return d.get(key, dflt)


## A number of one of a kind's moves, the switch on; else `dflt` (today's).
static func move(kind: String, id: String, key: String, dflt):
	if not BOSS_FEAR:
		return dflt
	var d = table().get(kind, {}).get(id)
	if not (d is Dictionary):
		return dflt
	return d.get(key, dflt)
