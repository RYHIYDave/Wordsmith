## WHAT A WORD DOES, SAID SHORT FOR A LESSON (word_lesson.gd, meld_lesson.gd): two short sentences at the most, the attack named, the one or two numbers that count. The whole of it stands on
## the ATTACKS page and in the Lexicon. For the five damage words and the twelve first melds (loot.gd FIRST_MELDS); a word not here says its own line.
##   THE NUMBERS ARE THE CARD'S (27 Dec 2026), so that nobody reads one number in a lesson and another on the card of the same word: each is read out of the word's own text; what a meld's text
##   only names (Might, Burning Ground, a Reaper's Mark) out of the text of the word it comes from. What the hero truly gains, his attributes with it, stands measured on the first word's last
##   card (word_lesson.gd, damage per hit).
##   `--only=smithlessons --part=texts` writes them all out and holds them to the cards (check_smith_lessons.gd).
extends RefCounted

const Words := preload("res://scripts/words.gd")

## [word, side]: {a} the attack; {n}, {m}, {p} what NUMBERS finds; {also} what Power adds to this attack, {both} what Twin's two hits are for it
const SAYS := {
	"power front": "{a} deals {n}% more damage and {also}.",
	"power behind": "Each hit of {a} raises your damage by {n}% for {m} seconds. Up to {p} hits add up.",
	"fire front": "{a} deals {n}% more damage and sets enemies on fire for {m} seconds.",
	"fire behind": "{a} leaves burning ground for {n} seconds. Burning ground sets enemies on fire.",
	"frost front": "{a} deals {n}% more damage and slows enemies. A second hit freezes a slowed enemy.",
	"frost behind": "{a} leaves frozen ground for {n} seconds. Enemies on frozen ground are slowed.",
	"lightning front": "{a} deals {n}% more damage and shocks enemies. Lightning jumps between shocked enemies.",
	"lightning behind": "{a} leaves shocked ground for {n} seconds. Shocked ground shocks enemies.",
	"poison front": "{a} deals {n}% more damage and poisons enemies for {m} seconds. Up to {p} doses add up.",
	"poison behind": "{a} leaves a poison cloud for {n} seconds. Enemies in the cloud take poison damage.",
	"scald front": "{a} burns and slows enemies. A burning enemy hit again takes {n}% extra damage.",
	"scald behind": "{a} leaves burning and frozen ground. Where both meet, steam hurts enemies and hides you.",
	"onrush front": "{a} deals {n}% more damage and is {m}% faster.",
	"onrush behind": "Using {a} makes you run faster for {n} seconds. Each hit raises your damage by {m}%.",
	"needle front": "{a} deals {n}% more damage and poisons enemies. Critical hits spread the poison to {m} enemies nearby.",
	"needle behind": "{a} leaves a poison cloud and marks enemies. The next hit on a marked enemy doubles the poison.",
	"chainreaction front": "{a} deals {n}% more damage and shocks enemies. Every enemy killed by {a} explodes.",
	"chainreaction behind": "{a} leaves shocked ground and a rune that explodes. An explosion sets off other runes nearby.",
	"onslaught front": "{a} {both}. The second hit deals full damage and pushes enemies back {n}m.",
	"onslaught behind": "{a} repeats after {n} seconds for {m}% damage. Each hit raises your damage by {p}%.",
	"fervor front": "{a} deals {n}% more damage. Each kill burns nearby enemies and makes you attack {m}% faster for {p} seconds.",
	"fervor behind": "{a} leaves burning ground for {n} seconds. Each hit makes you attack {m}% faster for {p} seconds.",
	"cinderbrood front": "{a} deals {n}% more damage and sets enemies on fire. Each kill takes {m} second off every cooldown.",
	"cinderbrood behind": "{a} leaves burning ground for {n} seconds. Each enemy killed by {a} rises as an Imp that throws fireballs.",
	"nightshade front": "{a} deals {n}% more damage and poisons enemies. {a} kills enemies below {m}% life.",
	"nightshade behind": "{a} leaves a poison cloud and a Reaper's Mark. The first enemy below {n}% life on the mark dies.",
	"powderkeg front": "{a} deals {n}% more damage and sets enemies on fire. Every enemy killed by {a} explodes.",
	"powderkeg behind": "{a} leaves burning ground and a rune that explodes. The explosion leaves more burning ground.",
	"duelist front": "{a} deals {n}% more damage. Hits on an enemy with no other enemy within {m}m are critical hits.",
	"duelist behind": "{a} marks the first enemy hit. The next hit on the marked enemy is always a critical hit.",
	"avalanche front": "{a} deals {n}% more damage and pushes enemies back. An enemy pushed into a wall or another enemy freezes.",
	"avalanche behind": "{a} leaves frozen ground for {n} seconds. {a} deals {m}% more damage to enemies on frozen ground.",
	"forking front": "{a} {both} for {n}% damage each. Each hit jumps to a second enemy for {m}% damage.",
	"forking behind": "{a} leaves shocked ground and repeats for {n}% damage. Each hit jumps to a second enemy.",
}
## (how much more an attack deals, as every card says it)
const MORE := "(\\d+)% inc\\w+ (?:\\w+ )?(?:and \\w+ )?damage"
const MIGHT := "Might(?::| \\()\\s?(\\d+(?:\\.\\d+)?)%"
const FIRE_GROUND := "Leaves Burning Ground for (\\d+)"
## (where {n}, {m} and {p} stand: in the word's own text, else in that of the words it is melded of)
const NUMBERS := {
	"power front": [MORE], "power behind": [MIGHT, "Might: \\d+% inc\\w+ damage for (\\d+)", "up to (\\d+) times"], "fire front": [MORE, "over (\\d+) seconds"], "fire behind": [FIRE_GROUND],
	"frost front": [MORE], "frost behind": ["Ground for (\\d+) seconds"], "lightning front": [MORE], "lightning behind": ["Ground for (\\d+) seconds"],
	"poison front": [MORE, "over (\\d+) seconds", "up to (\\d+) times"], "poison behind": ["Cloud for (\\d+) seconds"], "scald front": ["deals (\\d+)% of attack damage"],
	"onrush front": [MORE, "(\\d+)% inc\\w+ action speed"], "onrush behind": ["Speed Burst for (\\d+) seconds", MIGHT], "needle front": [MORE, "up to (\\d+) nearby"], "chainreaction front": [MORE],
	"onslaught front": ["pushes enemies (\\d+)m"], "onslaught behind": ["after ([\\d.]+) seconds", "repeat deals (\\d+)%", MIGHT],
	"fervor front": [MORE, "gain (\\d+)% inc\\w+ attack speed", "Burn damage for (\\d+) seconds"], "fervor behind": [FIRE_GROUND, "Frenzy: (\\d+)%", "Frenzy: \\d+% inc\\w+ attack speed for (\\d+)"],
	"cinderbrood front": [MORE, "cooldowns by (\\d+) second"], "cinderbrood behind": [FIRE_GROUND], "nightshade front": [MORE, "below (\\d+)% life"], "nightshade behind": ["first enemy below (\\d+)% life"],
	"powderkeg front": [MORE], "duelist front": [MORE, "within (\\d+)m"], "avalanche front": [MORE], "avalanche behind": ["Frozen Ground for (\\d+) seconds", "(\\d+)% inc\\w+ damage to Chilled"],
	"forking front": ["for (\\d+)% damage each", "second enemy within \\d+m for (\\d+)%"], "forking behind": ["seconds for (\\d+)% damage"],
}


## The hero's first attack with `w` on `side` (`alone`: with no other word on it). His own words are where they were afterwards.
static func look(main, w: String, side: String, alone := false) -> Dictionary:
	var L = main.hero.loadout
	var was := [L.front[0], L.behind[0]]
	L.front[0] = [] if alone else (was[0] as Array).filter(func(x): return x != null)
	L.behind[0] = [] if alone else (was[1] as Array).filter(func(x): return x != null)
	(L.front[0] if side == "front" else L.behind[0]).append(w)
	L._r[0] = null
	var r: Dictionary = L.r(0)
	L.front[0] = was[0]
	L.behind[0] = was[1]
	L._r[0] = null
	return r


## The same before the word is set, or the runes melded: who does it. "With FLAME in front, CLAW RAKE deals ..."
static func with(w: String, side: String, line: String) -> String:
	if line.begins_with("Each ") or line.begins_with("Using "):
		line = line.left(1).to_lower() + line.substr(1)
	# (a word's own line, which names no attack: a sentence of its own)
	return "With %s %s%s %s" % [str(Words.word(w)["name"]).to_upper(), "in front" if side == "front" else "behind", "," if SAYS.has(w + " " + side) else ":", line]


## The text of `w`'s card for `side`, and after it those of the two words it is melded of.
static func card(w: String, side: String) -> String:
	var q: Dictionary = Words.word(w)
	return " ".join(([w] + q.get("of", [])).map(func(x): return str(Words.word(x)["frontText" if side == "front" else "behindText"])))


static func _found(find: String, text: String) -> String:
	var m := RegEx.create_from_string("(?i)" + find).search(text)
	return m.get_string(1) if m != null else "?"


static func says(main, w: String, side: String, alone := false) -> String:
	var key := w + " " + side
	if not SAYS.has(key):
		return str(Words.word(w)["frontText" if side == "front" else "behindText"])
	var text := card(w, side)
	var def: Dictionary = Words.skill(main.hero.loadout.id(0))
	var q := {"a": str(def["name"]).to_upper(), "both": {"projectile": "fires two shots", "wave": "sends two waves"}.get(def["kind"], "hits two times")}
	if key == "power front":
		# (an attack on one enemy reaches those beside, any other grows)
		q["also"] = "hits enemies nearby for %s%% damage" % _found("nearby enemies for (\\d+)%", text) if float(look(main, w, side, alone)["splash_dmg"]) > 0.0 else "hits a %s%% wider area" % _found("(\\d+)% inc\\w+ AOE", text)
	var at := 0
	for find in NUMBERS.get(key, []):
		q[["n", "m", "p"][at]] = _found(find, text)
		at += 1
	return str(SAYS[key]).format(q)
