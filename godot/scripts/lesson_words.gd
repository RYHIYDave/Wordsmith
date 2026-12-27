## WHAT A WORD DOES, SAID SHORT FOR A LESSON (word_lesson.gd, meld_lesson.gd): two short sentences at the most, the attack named, the one or two numbers that count. The whole of it stands on
## the ATTACKS page and in the Lexicon. For the five damage words and every meld a first meld can become (loot.gd meldstone_words); a word not here says its own line.
##   THE NUMBERS ARE THE GAME'S: how much more an attack deals is measured on the hero's own attack with the word and without it (`look`); a time or a share is read out of the word's own line.
##   `--only=smithlessons --part=texts` writes them all out (check_smith_lessons.gd).
extends RefCounted

const Words := preload("res://scripts/words.gd")

## [word, side]: {a} the attack, {more} "deals 33% more damage and " ("" where it deals no more), {n} what NUMBERS finds
const SAYS := {
	"power front": "{a} {more}{also}.",
	"power behind": "Each hit of {a} raises your damage by {might}% for {n} seconds. Up to {m} hits add up.",
	"fire front": "{a} {more}sets enemies on fire for {n} seconds.",
	"fire behind": "{a} leaves burning ground for {n} seconds. Burning ground sets enemies on fire.",
	"frost front": "{a} {more}slows enemies. A second hit freezes a slowed enemy.",
	"frost behind": "{a} leaves frozen ground for {n} seconds. Enemies on frozen ground are slowed.",
	"lightning front": "{a} {more}shocks enemies. Lightning jumps between shocked enemies.",
	"lightning behind": "{a} leaves shocked ground for {n} seconds. Shocked ground shocks enemies.",
	"poison front": "{a} {more}poisons enemies for {n} seconds. Up to {m} doses add up.",
	"poison behind": "{a} leaves a poison cloud for {n} seconds. Enemies in the cloud take poison damage.",
	"scald front": "{a} burns and slows enemies. A burning enemy hit again takes {n}% extra damage.",
	"scald behind": "{a} leaves burning and frozen ground. Where both meet, steam hurts enemies and hides you.",
	"onrush front": "{a} {more}takes {fast}% less time.",
	"onrush behind": "Using {a} makes you run faster for 3 seconds. Each hit raises your damage by {might}%.",
	"needle front": "{a} {more}poisons enemies. Critical hits spread the poison to {n} enemies nearby.",
	"needle behind": "{a} leaves a poison cloud and marks enemies. The next hit on a marked enemy doubles the poison.",
	"chainreaction front": "{a} {more}shocks enemies. Every enemy killed by {a} explodes.",
	"chainreaction behind": "{a} leaves shocked ground and a rune that explodes. An explosion sets off other runes nearby.",
	"fumes front": "{a} burns and poisons enemies. Burning enemies take {n}% more poison damage.",
	"fumes behind": "{a} leaves burning ground and a poison cloud. A burning enemy in the cloud makes the cloud explode.",
}
## (where {n} and {m} stand in the word's own line)
const NUMBERS := {
	"power behind": ["for (\\d+) seconds", "up to (\\d+) times"], "fire front": ["over (\\d+) seconds"], "fire behind": ["for (\\d+) seconds"], "frost behind": ["for (\\d+) seconds"],
	"lightning behind": ["for (\\d+) seconds"], "poison front": ["over (\\d+) seconds", "up to (\\d+) times"], "poison behind": ["for (\\d+) seconds"], "scald front": ["deals (\\d+)% of attack damage"],
	"needle front": ["up to (\\d+) nearby"], "fumes front": ["take (\\d+)% increased poison"],
}


## The hero's first attack with `w` on `side` (`alone`: with no other word on it): {r: the attack, more: % its hit is harder}. His own words are where they were afterwards.
static func look(main, w: String, side: String, alone := false) -> Dictionary:
	var L = main.hero.loadout
	var was := [L.front[0], L.behind[0]]
	var f: Array = [] if alone else (was[0] as Array).filter(func(x): return x != null)
	var b: Array = [] if alone else (was[1] as Array).filter(func(x): return x != null)
	L.front[0] = f
	L.behind[0] = b
	L._r[0] = null
	var h0: Array = main.hero.hit_span(0, true)
	(f if side == "front" else b).append(w)
	L._r[0] = null
	var r: Dictionary = L.r(0)
	var h1: Array = main.hero.hit_span(0, true)
	L.front[0] = was[0]
	L.behind[0] = was[1]
	L._r[0] = null
	return {"r": r, "more": roundi((float(h1[0]) + float(h1[1])) / maxf(0.01, float(h0[0]) + float(h0[1])) * 100.0 - 100.0)}


## The same before the word is set, or the runes melded: who does it. "With FLAME in front, CLAW RAKE deals ..."
static func with(w: String, side: String, line: String) -> String:
	if line.begins_with("Each ") or line.begins_with("Using "):
		line = line.left(1).to_lower() + line.substr(1)
	return "With %s %s, %s" % [str(Words.word(w)["name"]).to_upper(), "in front" if side == "front" else "behind", line]


static func says(main, w: String, side: String, alone := false) -> String:
	var key := w + " " + side
	var own: String = str(Words.word(w)["frontText" if side == "front" else "behindText"])
	if not SAYS.has(key):
		return own
	var q := look(main, w, side, alone)
	var r: Dictionary = q["r"]
	var a: String = str(Words.skill(main.hero.loadout.id(0))["name"]).to_upper()
	var s: String = SAYS[key]
	# (Power: an attack on one enemy reaches those beside, any other grows)
	var also := "hits enemies nearby for %d%% damage" % roundi(float(r["splash_dmg"]) * 100.0) if float(r["splash_dmg"]) > 0.0 else "hits a %d%% wider area" % roundi((float(r["size"]) / maxf(0.01, float(main.hero.stats.get("area", 1.0))) - 1.0) * 100.0)
	var at := 0
	for find in NUMBERS.get(key, []):
		var m := RegEx.create_from_string("(?i)" + find).search(own)
		s = s.replace(["{n}", "{m}"][at], m.get_string(1) if m != null else "?")
		at += 1
	return s.format({"also": also, "more": "deals %d%% more damage and " % q["more"] if int(q["more"]) > 0 else "", "might": roundi(float(r["might"])),
		"fast": roundi(Words.action_share(float(r.get("act_k", 1.0)))), "a": a})
