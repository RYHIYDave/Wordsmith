## THE TEN MELDS TO HIS NEW DESCRIPTIONS: THE GAME AS IT IS, WRITTEN OUT (docs/gameplay/ten_meld_changes.md; the card
## change-ten-melds-to-his-new-descriptions, and the fourteen fronts that leave something on the floor folded into it):
## `--only=tenmeldsdump --dump=<file> --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots). With
## this card's switches off the game must be today's to the digit: this file names none of them, so that it runs as it is before
## any rule was touched, and the two files written must be the same to the byte (`--part=text`, `--part=resolve`, `--part=fight`:
## one part alone).
##   TEXT     every one of the thirty melds as the game has it (words.gd word: its names, its texts in front, behind, on a monster),
##            and its line behind a move (melds52.gd behind_text).
##   RESOLVE  each of the thirty in front and behind every move there is, at 0 and 100 points of every attribute: every number and
##            line of words.gd resolve.
##   FIGHT    the Warrior with the greatsword, each of the thirty in front of his Strike and behind it, and in front of his Whirlwind's
##            one turn: six Strikes half a second apart (the fifth, the fourth and every third use come within them), then two with
##            his life at 40%, then two of the pack killed by a Strike, his dodge's surge, and six seconds after; five turns of the
##            Whirlwind. After each: what each of the pack lost and every state on it (burning, poison, chill, shock, stun, stagger
##            and its wait, hex, bind, bleed), every ground and rune laid, the zones of his last words, his Might, Frenzy, life,
##            barrier and shield, the melds' counts. A third of the pack is an elite. Everything stepped by hand a tenth of a second
##            at a time, within one frame of the game, the dice this file's own, nothing told to the looks (they throw the dice too).
extends RefCounted

const Words := preload("res://scripts/words.gd")
const M52 := preload("res://scripts/melds52.gd")
const Mon := preload("res://scripts/monster.gd")
## (the ten melds, Heavy's seven, the fourteen fronts that leave something on the floor; and plain Heavy beside them)
const IDS := ["eruption", "thunder", "blight", "demolition", "bloodlust", "berserk", "charnel", "upheaval", "fumes",
	"bedrock", "daze", "gravity", "burden", "standstill", "anchor", "mangle",
	"stinger", "gangrene", "smoulder", "inferno", "glide", "spearwall", "bastion", "aftermath", "longspear", "resonance", "quietus",
	"thornspray", "bloodhex", "tangle", "heavy"]

## (the words written out: IDS here; every meld and level 2 rune in check_all_melds_dump.gd)
var ids: Array = IDS
var M
var h
var out: PackedStringArray = []


func _n(x) -> String:
	return "%.4f" % float(x)


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var part: String = M._arg("part")
	write(main, hero, out, part)
	var file := FileAccess.open(M._arg("dump"), FileAccess.WRITE)
	file.store_string("\n".join(out) + "\n")
	file.close()
	print("TENMELDS DUMP: %d lines to %s" % [out.size(), M._arg("dump")])


## Every part (or `part` alone) into `into` (the check, check_ten_melds.gd, writes it too, all off).
func write(main, hero, into: PackedStringArray, part := "") -> void:
	M = main
	h = hero
	out = into
	if part == "" or part == "text":
		_text()
	if part == "" or part == "resolve":
		_resolve()
	if part == "" or part == "fight":
		_fight()


# ------------------------------------------------------------------------------------------------------------------ TEXT

func _text() -> void:
	for id in ids:
		out.append("T %s %s" % [id, JSON.stringify(Words.word(id), "", true, true)])
		if M52.T()["words"].has(id):
			out.append("T %s behind_text %s" % [id, M52.behind_text(id)])


# ------------------------------------------------------------------------------------------------------------------ RESOLVE

func _resolve() -> void:
	var skills: Array = Words.data()["skills"].keys()
	skills.sort()
	for sid in skills:
		for p in [0.0, 100.0]:
			var d := {"str": p, "dex": p, "int": p, "area": 1.0, "aps": 1.0, "cdr": 0.1}
			for id in ids:
				for side in 2:
					var r: Dictionary = Words.resolve(sid, [id] if side == 0 else [null], [null] if side == 0 else [id], d, "dex")
					out.append("R %s %s %s %d %s" % [sid, "front" if side == 0 else "behind", id, int(p), JSON.stringify(_alone(r), "", true, true)])
	print("TENMELDS DUMP: resolve, %d lines" % out.size())


## (TWO MELDS ON ONE SIDE, 2 Dec 2026: a move carries every melded word on each side, `melds` and `melds_behind`; with one, they are
## its `meld` and `meld_behind` and nothing more, said here if not, and left out of the line so that it reads as before they were)
func _alone(r: Dictionary) -> Dictionary:
	if not r.has("melds"):
		return r
	var want_f: Array = [] if r["meld"] == null else [r["meld"]]
	var want_b: Array = [] if r["meld_behind"] == null else [r["meld_behind"]]
	if r["melds"] != want_f or r["melds_behind"] != want_b:
		out.append("R NOT ALONE %s: melds %s, melds_behind %s" % [str(r["id"]), str(r["melds"]), str(r["melds_behind"])])
	var o := r.duplicate()
	o.erase("melds")
	o.erase("melds_behind")
	return o


# ------------------------------------------------------------------------------------------------------------------ FIGHT

func P() -> Array:
	return M._w_pack


## Everything whole again: the pack alive where it stands, nothing on it; he whole, nothing given him; the melds' counts gone.
func _fresh() -> void:
	h.melds.forget()
	h.m52.forget()
	h.m52.told = {}
	h.last.spirits = []
	h.last.zones = []
	h.last.reap.fresh_place()
	h.last.high.fresh_place()
	h.m52.rd.fresh()
	h.might = 0.0
	h.might_t = 0.0
	h.might_each = 0.0
	h.frenzy = 0
	h.frenzy_t = 0.0
	h.shield = 0.0
	h.shield_t = 0.0
	h.barrier = 0.0
	h.haste = 0.0
	h.haste_t = 0.0
	h.uses = [0, 0, 0]
	for m in P():
		m.m52 = {}
		m.dead = false
		m._dead_for = 0.0
		m.modulate = Color(1, 1, 1, 1)
		m.visible = true
		m.risen = false
		m.shield = 0.0
		m.elite = false
		for f in ["shock_t", "shock_dmg", "chill", "chill_t", "frozen_t", "freeze_immune", "stun_t", "stagger_t", "stagger_cd", "burn_t", "burn_dps",
				"poison_t", "poison_dps", "bleed_t", "bleed_dps", "hex_t", "still_t", "still_k", "bind_t", "bind_again", "mark_t", "sunder",
				"sunder_t", "blight_t", "fumes_cd", "scald_cd", "bite_dps"]:
			m.set(f, 0.0)
		m.poison_n = 0
		m.thrown = {}
		m.words = []
	M._w_reset(h)
	M._monsters.perils.list.clear()
	M._monsters.perils._echoes.clear()
	for f in ["bleed_t", "poison_t", "burn_t", "chill_t", "hex_t", "still_t", "root_t", "held", "frozen_t", "shock_t"]:
		h.set(f, 0.0)
	h.foe_hi = {}
	P()[2].elite = true


func _pack() -> String:
	var parts: PackedStringArray = []
	var lost: Array = M._w_lost()
	for k in P().size():
		var m = P()[k]
		parts.append("%s%s lost %d at %s,%s burn %s/%s poison %s x%d/%s chill %s/%s frozen %s shock %s/%s stun %s stagger %s/%s hex %s bind %s bleed %s/%s still %s" % [
			"ABCDEF"[k], " dead" if m.dead else "", lost[k], _n(m.world.x), _n(m.world.y), _n(m.burn_dps), _n(m.burn_t), _n(m.poison_dps), m.poison_n,
			_n(m.poison_t), _n(m.chill), _n(m.chill_t), _n(m.frozen_t), _n(m.shock_dmg), _n(m.shock_t), _n(m.stun_t), _n(m.stagger_t), _n(m.stagger_cd),
			_n(m.hex_t), _n(m.bind_t), _n(m.bleed_dps), _n(m.bleed_t), _n(m.still_t)])
	return "; ".join(parts)


func _grounds() -> String:
	var parts: PackedStringArray = []
	for z in M.wakes.list:
		parts.append("%s r %s dmg %s dur %s t %s el %s meld %s look %s at %s,%s" % [z["kind"], _n(z["r"]), _n(z["dmg"]), _n(z["dur"]), _n(z["t"]), str(z["element"]),
			str(z.get("meld", "")), str(z.get("look", "")), _n(z["x"]), _n(z["y"])])
	for z in h.last.zones:
		parts.append("last %s r %s dur %s t %s at %s,%s" % [z["kind"], _n(z.get("r", 0.0)), _n(z.get("dur", 0.0)), _n(z.get("t", 0.0)), _n(z.get("x", 0.0)), _n(z.get("y", 0.0))])
	return "; ".join(parts) if not parts.is_empty() else "none"


func _him() -> String:
	return "might %s each %s t %s stacks %d frenzy %d t %s life %s barrier %s shield %s heat %s hits %s uses %s" % [_n(h.might), _n(h.might_each), _n(h.might_t),
		h.might_stacks(), h.frenzy, _n(h.frenzy_t), _n(h.life), _n(h.barrier), _n(h.shield), str(h.melds.heat), str(h.melds.hits), str(h.uses)]


func _trace() -> String:
	var keys: Array = Mon.trace.keys()
	keys.sort()
	var parts: PackedStringArray = []
	for k in keys:
		parts.append("%s %s" % [k, _n(Mon.trace[k])])
	return "; ".join(parts) if not parts.is_empty() else "none"


func _say(what: String) -> void:
	out.append("F %s: %s; grounds %s; him %s; trace %s" % [what, _pack(), _grounds(), _him(), _trace()])


## A case begun: `id` on `side` of move `i`, everything whole, the dice the same.
func _case(i: int, side: String, id: String) -> Dictionary:
	M._w_put(h, i, side, [id])
	_fresh()
	seed(20261201)
	Mon.trace = {}
	Mon.tracing = true
	return h.loadout.r(i)


func _fight() -> void:
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	h.stats["life_regen"] = 0.0
	h.set_process(false)
	var fx_h = h.fx
	var fx_m = M._monsters.fx
	var fx_w = M.wakes.fx
	h.fx = null
	M._monsters.fx = null
	M.wakes.fx = null
	var unhurt: bool = h.unhurt
	h.unhurt = true
	for id in ids:
		for side in ["front", "behind"]:
			var name := "%s %s" % [id, side]
			var r := _case(0, side, id)
			out.append("F %s: on the Strike, meld %s behind %s size %s" % [name, str(r["meld"]), str(r["meld_behind"]), _n(r["size"])])
			for k in 6:
				h._land_strike()
				_say("%s strike %d" % [name, k + 1])
				_steps(5)
			h.life = roundf(h.max_life * 0.4)
			for k in 2:
				h._land_strike()
				_say("%s hurt strike %d" % [name, k + 1])
				_steps(5)
			for k in 2:
				P()[k].life = 1.0
				h._land_strike()
				_say("%s kill %d" % [name, k + 1])
				_steps(10)
			h.last.dodge_surge(h.world)
			_say("%s dodge" % name)
			_steps(60)
			_say("%s after" % name)
			Mon.tracing = false
		# (and in front of the Whirlwind's one turn: five turns, half a second apart)
		var name := "%s whirl" % id
		var r := _case(1, "front", id)
		out.append("F %s: meld %s size %s" % [name, str(r["meld"]), _n(r["size"])])
		for k in 5:
			h._land_whirl1()
			_say("%s turn %d" % [name, k + 1])
			_steps(5)
		Mon.tracing = false
	M._w_put(h, 0, "front", [])
	_fresh()
	P()[2].elite = false
	h.unhurt = unhurt
	h.fx = fx_h
	M._monsters.fx = fx_m
	M.wakes.fx = fx_w
	h.set_process(true)
	print("TENMELDS DUMP: the fight, %d lines in all" % out.size())


## `n` steps of a tenth of a second of what the fight's rules do with time, made by hand (the game's own frames stand still): his
## later things, his melds, the grounds' bites, what burns and poisons, Shock's beat, what is on each of the pack running down, his
## Might and Frenzy running out (as hero.gd _process has them).
func _steps(n: int) -> void:
	for k in n:
		var dt := 0.1
		h._run_later(dt)
		h.melds.step(dt)
		h.m52.step(dt)
		h.last.step(dt)
		M.wakes._process(dt)
		M._monsters._run_later(dt)
		M._monsters._dots(dt)
		M._monsters._shock_beat(dt)
		for m in P():
			if is_instance_valid(m) and not m.dead:
				m._afflicted(dt)
		if h.might_t > 0.0:
			h.might_t -= dt
			if h.might_t <= 0.0:
				h.might = 0.0
		if h.frenzy_t > 0.0:
			h.frenzy_t -= dt
			if h.frenzy_t <= 0.0:
				h.frenzy_t = 0.0
				h.frenzy = 0
		if h.shield_t > 0.0:
			h.shield_t -= dt
			if h.shield_t <= 0.0:
				h.shield_t = 0.0
				h.shield = 0.0
