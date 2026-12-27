## WHAT A WORD DOES, SAID SHORT FOR A LESSON (word_lesson.gd, meld_lesson.gd): two short sentences at the most, the attack named, the one or two numbers that count. The whole of it stands on
## the ATTACKS page and in the Lexicon. For the five damage words and the twelve first melds (loot.gd FIRST_MELDS); a word not here says its own line.
##   THE NUMBERS ARE THE GAME'S: how much more an attack deals is measured on the hero's own attack with the word and without it (`look`); a time or a share is read out of the word's own
## line, or out of the attack as it is with the word (`says`).
##   `--only=smithlessons --part=texts` writes them all out (check_smith_lessons.gd).
extends RefCounted

const Words := preload("res://scripts/words.gd")

## [word, side]: {a} the attack, {more} "deals 33% more damage and " ("" where it deals no more), {hard} "deals 33% more damage", {n} and {m} what NUMBERS finds; Twin's two hits: {both} what
## they are for this attack, {each} what one deals of the attack without the word, {all} how much more both deal; {again} the repeat's share, {under} the life an enemy dies below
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
	"onslaught front": "{a} {both} and deals {all}% more damage in all. The second hit pushes enemies back.",
	"onslaught behind": "{a} repeats after {n} seconds with {again}% of the damage. Each hit raises your damage by {might}% for {m} seconds.",
	"fervor front": "{a} {hard}. Each kill burns nearby enemies and makes you attack {n}% faster for {m} seconds.",
	"fervor behind": "{a} leaves burning ground for {n} seconds. Each hit makes you attack {quick}% faster for {m} seconds.",
	"cinderbrood front": "{a} {more}sets enemies on fire. Each kill takes {n} second off every cooldown.",
	"cinderbrood behind": "{a} leaves burning ground for {n} seconds. Each enemy killed by {a} rises as an Imp that throws fireballs.",
	"nightshade front": "{a} {more}poisons enemies. {a} kills enemies below {under}% life.",
	"nightshade behind": "{a} leaves a poison cloud and a Reaper's Mark. The first enemy below {under}% life on the mark dies.",
	"powderkeg front": "{a} {more}sets enemies on fire. Every enemy killed by {a} explodes.",
	"powderkeg behind": "{a} leaves burning ground and a rune that explodes. The explosion leaves more burning ground.",
	"duelist front": "{a} {hard}. Hits on an enemy with no other enemy within {n}m are critical hits.",
	"duelist behind": "{a} marks the first enemy hit. The next hit on the marked enemy is always a critical hit.",
	"avalanche front": "{a} {more}pushes enemies back. An enemy pushed into a wall or another enemy freezes.",
	"avalanche behind": "{a} leaves frozen ground for {n} seconds. {a} deals {m}% more damage to enemies on frozen ground.",
	"forking front": "{a} {both}, each with {each}% of the damage. Each hit shocks enemies and jumps to a second enemy.",
	"forking behind": "{a} leaves shocked ground and repeats with {again}% of the damage. Each hit jumps to a second enemy.",
}
## (where {n} and {m} stand: in the word's own line, else in the attack's lines with the word)
const NUMBERS := {
	"power behind": ["for (\\d+) seconds", "up to (\\d+) times"], "fire front": ["over (\\d+) seconds"], "fire behind": ["for (\\d+) seconds"], "frost behind": ["for (\\d+) seconds"],
	"lightning behind": ["for (\\d+) seconds"], "poison front": ["over (\\d+) seconds", "up to (\\d+) times"], "poison behind": ["for (\\d+) seconds"], "scald front": ["deals (\\d+)% of attack damage"],
	"needle front": ["up to (\\d+) nearby"],
	"onslaught behind": ["after ([\\d.]+) seconds", "damage for (\\d+) s"], "fervor front": ["gain (\\d+)% inc\\w+ attack speed", "Burn damage for (\\d+) seconds"],
	"fervor behind": ["Burning Ground for (\\d+) s", "attack speed for (\\d+) s"], "cinderbrood front": ["cooldowns by (\\d+) second"], "cinderbrood behind": ["Burning Ground for (\\d+) s"],
	"duelist front": ["within (\\d+)m"], "avalanche behind": ["Frozen Ground for (\\d+) s", "(\\d+)% inc\\w+ damage to Chilled"],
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
	# (a word's own line, which names no attack: a sentence of its own)
	return "With %s %s%s %s" % [str(Words.word(w)["name"]).to_upper(), "in front" if side == "front" else "behind", "," if SAYS.has(w + " " + side) else ":", line]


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
		var m := RegEx.create_from_string("(?i)" + find).search(own + " " + " ".join(r["lines"]))
		s = s.replace(["{n}", "{m}"][at], m.get_string(1) if m != null else "?")
		at += 1
	# (Twin: each hit its share of the attack as the word makes it; Onslaught's second whole: melds52_rules.gd blow)
	var hard := 1.0 + float(q["more"]) / 100.0
	var each := float(r["count_dmg"])
	var both: String = {"projectile": "fires two shots", "wave": "sends two waves"}.get(Words.skill(main.hero.loadout.id(0))["kind"], "hits two times")
	return s.format({"hard": "deals %d%% more damage" % q["more"], "both": both, "each": roundi(each * hard * 100.0), "all": roundi((each + 1.0) * hard * 100.0 - 100.0), "again": roundi(float(r["echo"]) * 100.0),
		"under": floori(float(r["cull" if side == "front" else "cull_mark"]) * 100.0), "quick": roundi(float(r.get("frenzy_each", 0.0)) * 100.0), "also": also, "more": "deals %d%% more damage and " % q["more"] if int(q["more"]) > 0 else "", "might": roundi(float(r["might"])),
		"fast": roundi(Words.action_share(float(r.get("act_k", 1.0)))), "a": a})
