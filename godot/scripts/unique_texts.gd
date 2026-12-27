## THE UNIQUE ITEMS' TEXTS IN THE NEW STYLE: what each unique does, as its card says it (inventory.gd does_of). Written by the Story
## chat, every one set by him (docs/story/unique_texts.md; 11 Dec 2026, the four groups, each "All good (Recommended)"), and put in
## at his word: “The unique texts are done by the Story chat, just bring them in”. Texts only: no rule changed, and no switch (he
## approved these words, as with the move texts). The prices (a card's red line) are as they were. Its check:
## check_unique_texts.gd, `--only=uniquetexts`.
##
## Where a text is set elsewhere, it is set there as the doc says (heroes/tinkerer_builds.gd DOES, heroes/brawler3.gd LAST_ROUND,
## heroes/brawler4.gd CARDS); it is written here too, so the check holds its numbers to the game's.
##
## HOW A TEXT IS WRITTEN: each number is a {source|format}, never a figure typed in, so that it is always the piece's own roll, as
## the old cards were built (src/game/uniques.ts, each piece's `does`):
##   source  "group.key"  the tune's number, as this piece rolled it (uniques.gd set_gear: the tune times the piece's roll);
##           "half"       the piece's "half as strong again" (uniques.gd halves);
##           "roll.key"   a leveling unique's own number as it rolled it (uniques.gd worn_roll);
##           "fact.name"  a number of the game's own that is not the unique's (fact, below; the check holds each to the game).
##   format  "%" a share as a percent; "x%" how much more a multiplier is (2: 100%); "k%" a share a gold piece, as a percent for
##           every 1,000; "%1" a percent to a tenth; "n" a whole number; "1" to a tenth; "s" seconds as the old cards said them
##           (whole, else to a tenth); "d" a number to at most two places; "th" a count as an ordinal (3rd).
## A figure in a text that is not a number of the piece's (the "1,000" gold of the Miser's Purse) is in UNITS.
extends RefCounted

const Words := preload("res://scripts/words.gd")

## (items.json `uniques`: defs and tune; set by loot.gd as it reads items.json)
static var D := {}

## Figures a text carries that are units or the game's own rules, not the piece's numbers: by unique, each as in the text.
const UNITS := {
	"miserspurse": ["1,000"],
	"physicianscoat": ["1 potion"],
	"fleshmancersbrand": ["Up to 1 at a time"],
	"amalgamsheart": ["the 2 words"],
	"packcollar": ["+1 companion"],
	"tailwind": ["each 1%"],
}

## THE TEXTS, by unique id: the lines of its card, as docs/story/unique_texts.md has them (a text the old card said in two lines,
## in two lines). Grouped as the doc's groups.
const TEXTS := {
	"twofacedmask": ["The first word in front of your TAP attack also works as if set behind the attack."],
	"censorsseal": ["{half|%} increased effect of words on your TAP attack."],
	"quillsband": ["{half|%} increased effect of words on your HOLD attack."],
	"polyglotsmantle": ["Each attack can carry {fact.polyglot|n} damage words on a side, each at full effect."],
	"longecho": ["All attacks have LASTING. Uses no slot."],
	"thirdword": ["Adds a third word slot in front of your TAP attack."],
	"brokenshackles": ["Your SWIPE move has no cooldown."],
	"bloodprice": ["On drinking a potion, deal {bloodprice.more|%} more damage for {bloodprice.secs|s} seconds.", "Kills still refill potions."],
	"freehand": ["With a wand or tome and no focus: {freeHand.atkSpeed|n}% increased attack speed, {freeHand.critMult|n}% increased critical damage."],
	"millstone": ["Whirlwind has no time limit: you spin for as long as you HOLD."],
	"rainwalker": ["Volley rains around you and moves with you."],
	"shepherdscrook": ["Orb follows you."],
	"secondwhistle": ["+{whistle.more|n} Golem, at full strength."],
	"lastround": ["SWIPE with {fact.globes|n} globes lit: your flying blow spends no jump."],
	"headsmanshood": ["Your TAP attack has CULLING in front. Uses no slot."],
	"fleshmancersbrand": ["On kill, an Elite rises and fights for you for {brand.secs|s} seconds. Up to 1 at a time."],
	"cantorsecho": ["Your HOLD attack has TWIN behind. Uses no slot."],
	"drownedarm": ["Every {arm.every|s} seconds, a tentacle slams and Stuns the enemy you are fighting for {arm.share|%} of attack damage."],
	"criershush": ["While a monster is within {hush.reach|d}m of you, all the monster's words stop working. Does not affect Bosses."],
	"kingsknot": ["On killing a monster that carries a word, your TAP attack carries the monster's word for {knot.secs|s} seconds."],
	"physicianscoat": ["Every {coat.hits|n} hits on Elites and Bosses refill 1 potion."],
	"queensglass": ["Your TAP attack has MIRRORING in front. Uses no slot."],
	"wardenskeys": ["Sealed doors open without a word.", "Every chest drops {keys.more|n} more item."],
	"amalgamsheart": ["When the 2 words in front of your TAP attack can be melded, the attack also has the melded word's effect. You spend no runedust, and both words stay."],
	"halfcarvedhand": ["Below {halfHand.below|%} life, {halfHand.attack|%} increased attack speed and {halfHand.move|%} increased movement speed."],
	"queenstalons": ["On critical hit, a bird dives on the nearest enemy for {talons.share|%} of attack damage."],
	"hollowcrown": ["Your SWIPE move has BINDING behind: leaves a Snare where you dodge from. Uses no slot."],
	"nettleshirt": ["For every {nettle.every|s} seconds you are not hit, {nettle.each|%} increased effect of your words, up to {nettle.most|%}."],
	"dancingshoes": ["You cannot be slowed or held in place."],
	"clockworksongbird": ["While on full life, {half|%} increased effect of your words."],
	"mothswing": ["Take {moth.less|%} less damage from hits."],
	"dogearedpage": ["All your word slots are open, whatever your level."],
	"ghostwriter": ["Your SWIPE move also carries every word on your TAP attack."],
	"miserspurse": ["{purse.each|k%} more damage for every 1,000 gold you carry."],
	"alloyband": ["{half|%} increased effect of melded words in your attacks."],
	"longodds": ["Deal {odds.more|%} more damage to Elites and Bosses."],
	"standingstone": ["While standing still, take {stone.less|%} less damage, and you cannot be knocked back."],
	"windcutter": ["Every {windcutter.every|th} Strike in a row sends a blade of wind ahead that pierces every enemy in line, for {windcutter.share|%} of the Strike's damage."],
	"undertow": ["Your HOLD attack has PULLING in front: Whirlwind pulls in every enemy hit. Uses no slot."],
	"pivot": ["Lunge ends with a free spin of Whirlwind where you land."],
	"press": ["{press.each|%} more damage for each enemy within {press.near|d}m, up to {press.most|%}."],
	"fan": ["Shot fires {fan.arrows|n} arrows in a fan."],
	"poachersbow": ["Volley leaves a trap on landing."],
	"packcollar": ["+1 companion, at full strength: a second pick from the same list."],
	"hairtrigger": ["Your arrows set off traps on the way at once, for {trigger.mult|x%} more damage."],
	"tide": ["Wave returns to you, passing through every enemy again for {tide.share|%} damage."],
	"tuningstaff": ["A Wave passing through your Orb makes the Orb pulse at once, for {tuning.mult|x%} more damage."],
	"prism": ["Fire, frost and lightning damage each count as all three: Burning enemies are also Chilled and Shocked."],
	"shortway": ["Warp again within {shortWay.secs|s} seconds to return to where you started."],
	"ledgerofdebts": ["Hellfire Bolt deals {ledger.each|%} more damage for each Cursed enemy within {ledger.near|d}m, up to {ledger.most|%}."],
	"restlesstome": ["Your tome circles around you, applying hellfire on touch."],
	"burningverse": ["Burns you cause on Cursed enemies never end."],
	"unsignedpact": ["Demon Form does not end when your Pact runs out: the form lasts as long as you can pay."],
	"clovenboots": ["In Demon Form, Smoke Step has no cooldown."],
	"stickywrench": ["Bombs stick on hit and burst {sticky.fuse|d} seconds later, {sticky.wide|x%} wider."],
	"foremanswrench": ["When you toss a bomb, each of your Golems throws one too."],
	"towline": ["Your Golem rides Blast Jump with you and lands with a ground pound."],
	"companyscrip": ["Whistle and Blast Jump have no cooldown."],
	"fourthglobe": ["Combos hold {fourth.globes|n} globes: the {fourth.globes|th} punch is the Spinning Elbow, the {fourth.globes|th} kick the Jumping Knee."],
	"winningstreak": ["Each combo you finish gives {streak.each|%} more damage, up to {streak.most|%}."],
	"sprungheels": ["You can jump again in the air."],
	"receipt": ["When hit from the front, answer at once with a free punch."],
	"gyre": ["Axe Throw stops at the end of the flight and spins for {gyre.secs|s} seconds, hitting every enemy around the axe, then falls.", "Up to {gyre.most|n} spinning at once; a new throw replaces the oldest."],
	"redtithe": ["On death, a Bleeding enemy makes the nearest other enemy Bleed.", "With Rend, one Cleave can make a whole room Bleed."],
	"widowfall": ["Axefall lands with a Cleave all around you, and every enemy hit Bleeds.", "With Headlong, each kill sends you leaping again."],
	"deathknell": ["Enemies your hammer stuns ring like a bell. Hitting a ringing enemy releases a Shockwave that stuns every enemy around the ringing enemy, and the stunned enemies ring too."],
	"deadweight": ["Each Smash in a row deals {weight.more|%} more damage than the last. The {weight.every|th} lands as an Earthquake, and the count starts over.", "The count drains when you stop swinging."],
	"starbreaker": ["Earthquake calls down a meteor that lands as the hammer hits and leaves Burning Ground.", "With Tremors, the meteor shakes {fact.tremors|n} times."],
	"kindlingrod": ["All damage is fire damage. Deals no other type of damage."],
	"rotaxe": ["Deals no physical damage. Hits deal {roll.rot|n}% of the hit's damage as poison damage over {fact.poisonTime|s} seconds instead. Poison stacks."],
	"packstrap": ["Always have Guarding's shield, {roll.size|n}% of your maximum life. When broken, the shield returns after {roll.back|1} seconds without taking damage."],
	"surething": ["All hits are critical hits."],
	"lastword": ["{roll.words|n}% increased effect of words on your TAP and HOLD attacks."],
	"anvilheart": ["Armour also applies to fire, frost and lightning damage, at {anvil.share|%} effect."],
	"theburr": ["Enemies that hit you take damage equal to {burr.share|%} of your armour."],
	"ballast": ["{ballast.more|%} more damage for every {ballast.per|n} armour, up to {ballast.most|%}."],
	"unbowed": ["No hit can take more than {unbowed.most|%} of your maximum life."],
	"workhardened": ["When hit, gain {temper.each|%} more armour for {temper.secs|s} seconds. Stacks up to {temper.most|n} times."],
	"quickglass": ["Your Barrier starts to refill {quick.wait|s} seconds after a hit, instead of {fact.barrierWait|s}."],
	"decanter": ["Drinking a potion fills your Barrier."],
	"shatterglass": ["When your Barrier breaks, deal damage equal to {shatter.share|%} of your maximum Barrier to enemies within {shatter.r|d}m."],
	"halo": ["While your Barrier is full, deal {halo.more|%} more damage."],
	"glaziersring": ["Armour on your gear becomes Barrier instead: {glazier.per|1} Barrier per point of armour."],
	"feint": ["After you dodge a hit, deal {feint.more|%} more damage for {feint.secs|s} seconds."],
	"afterimage": ["After you dodge a hit, {after.haste|n}% increased movement speed and +{fact.afterDodge|n} dodge for {after.secs|s} seconds."],
	"featherweight": ["{feather.more|%} more dodge."],
	"closecall": ["When you dodge a hit, heal for {close.heal|%1} of your maximum life."],
	"tailwind": ["Gain {tail.per|1} dodge for each 1% of movement speed."],
	"icicle": ["All damage is frost damage. Deals no other type of damage."],
}

## The uniques by kind of piece, weapons first (the check's order, and its sheet's).
const GROUPS := [
	["Greatsword", ["millstone", "windcutter", "undertow"]],
	["Battle Axe", ["gyre", "redtithe", "widowfall", "rotaxe"]],
	["Warhammer", ["deathknell", "deadweight", "starbreaker"]],
	["Bow", ["rainwalker", "fan", "poachersbow"]],
	["Staff", ["shepherdscrook", "tide", "tuningstaff", "kindlingrod", "icicle"]],
	["Tome", ["ledgerofdebts", "restlesstome", "burningverse"]],
	["Wrench", ["secondwhistle", "stickywrench", "foremanswrench"]],
	["Wraps", ["lastround", "fourthglobe", "winningstreak"]],
	["Helm", ["twofacedmask", "headsmanshood", "criershush", "hollowcrown", "longodds", "unbowed", "afterimage"]],
	["Chest", ["polyglotsmantle", "physicianscoat", "nettleshirt", "mothswing", "anvilheart", "quickglass", "featherweight"]],
	["Gloves", ["freehand", "fleshmancersbrand", "halfcarvedhand", "press", "hairtrigger", "receipt", "theburr", "shatterglass", "feint"]],
	["Boots", ["longecho", "brokenshackles", "queenstalons", "dancingshoes", "standingstone", "pivot", "shortway", "clovenboots", "sprungheels", "workhardened"]],
	["Belt", ["bloodprice", "kingsknot", "wardenskeys", "miserspurse", "towline", "packstrap", "ballast", "decanter", "closecall"]],
	["Amulet", ["thirdword", "drownedarm", "amalgamsheart", "clockworksongbird", "dogearedpage", "packcollar", "prism", "unsignedpact", "halo", "tailwind"]],
	["Ring", ["censorsseal", "quillsband", "cantorsecho", "queensglass", "ghostwriter", "alloyband", "companyscrip", "surething", "lastword", "glaziersring"]],
]

## (the tune's counts, rolled then made whole: uniques.gd WHOLE)
const WHOLE := ["coat.hits"]


## Whether unique `id` has a new text.
static func has(id: String) -> bool:
	return TEXTS.has(id)


## The lines of piece `it`'s card, each number the piece's own; [] if its unique has no text.
static func lines(it: Dictionary) -> Array:
	var out: Array = []
	for l in TEXTS.get(str(it.get("unique", "")), []):
		out.append(fill(str(l), it))
	return out


## A template with each of its {source|format} written as piece `it` has it.
static func fill(s: String, it: Dictionary) -> String:
	var out := ""
	var at := 0
	while true:
		var a := s.find("{", at)
		if a < 0:
			break
		var b := s.find("}", a)
		out += s.substr(at, a - at)
		var parts := s.substr(a + 1, b - a - 1).split("|")
		out += fmt(value(parts[0], it), parts[1])
		at = b + 1
	return out + s.substr(at)


## The {source|format}s of a template, in order: [[source, format], ...].
static func slots(s: String) -> Array:
	var out: Array = []
	var at := 0
	while true:
		var a := s.find("{", at)
		if a < 0:
			break
		var b := s.find("}", a)
		var parts := s.substr(a + 1, b - a - 1).split("|")
		out.append([parts[0], parts[1]])
		at = b + 1
	return out


## The number a source stands for on piece `it` (as uniques.gd set_gear works it out for the piece worn).
static func value(src: String, it: Dictionary) -> float:
	var uroll: Dictionary = it.get("uroll", {}) if it.get("uroll") is Dictionary else {}
	var defs: Dictionary = D.get("defs", {})
	var rolled: Array = (defs.get(str(it.get("unique", "")), {}) as Dictionary).get("rolled", [])
	if src.begins_with("roll."):
		return float(uroll.get(src.trim_prefix("roll."), 0.0))
	if src.begins_with("fact."):
		return fact(src.trim_prefix("fact."))
	var tune: Dictionary = D.get("tune", {})
	var ks := src.split(".")
	var v: float = float(tune[ks[0]]) if ks.size() == 1 else float(tune[ks[0]][ks[1]])
	if rolled.has(src):
		v *= float(uroll.get(src, 1.0))
		if WHOLE.has(src):
			v = maxf(1.0, roundf(v))
	return v


## A number of the game's own that a text names, not the unique's (each read from where the game keeps it; check_unique_texts.gd
## holds each against what the game does).
static func fact(name: String) -> float:
	match name:
		# (Afterimage: its haste is Swift's Speed Burst, so much dodge a point of it: words.gd SWIFT_DODGE)
		"afterDodge":
			return float(D["tune"]["after"]["haste"]) * Words.SWIFT_DODGE
		# (the Polyglot's Mantle: damage words a side, uniques.gd damage_a_side)
		"polyglot":
			return 2.0
		# (Quickglass: how long a barrier waits without it, hero.gd BARRIER_WAIT)
		"barrierWait":
			return float(load("res://scripts/hero.gd").BARRIER_WAIT)
		# (the Rot Axe: how long a poison works, words.json `poison.time`)
		"poisonTime":
			return float(Words.data()["poison"]["time"])
		# (the Last Round: the globes of a combo without the Fourth Globe, heroes/brawler.gd most)
		"globes":
			return 3.0
		# (Starbreaker: how often an Earthquake shakes with Tremors, talents.json warriorTune.tremors.n: heroes/warrior_arms.gd)
		"tremors":
			var Tal = load("res://scripts/talents.gd")
			Tal.ready_up()
			return float(Tal.D["warriorTune"]["tremors"]["n"])
	push_error("unique_texts.gd: no fact " + name)
	return 0.0


## A number as a text writes it.
static func fmt(v: float, f: String) -> String:
	match f:
		"%":
			return "%d%%" % roundi(v * 100.0)
		"x%":
			return "%d%%" % roundi((v - 1.0) * 100.0)
		"k%":
			return "%d%%" % roundi(v * 1000.0 * 100.0)
		"c%":
			return "%s%%" % String.num(snappedf(v * 100.0 * 100.0, 0.1))
		"%1":
			return "%.1f%%" % (v * 100.0)
		"n":
			return str(roundi(v))
		"1":
			return "%.1f" % v
		"s":
			return str(roundi(v)) if absf(v - roundf(v)) < 0.05 else "%.1f" % v
		"d":
			return str(roundi(v)) if absf(v - roundf(v)) < 0.005 else String.num(snappedf(v, 0.01))
		"th":
			var n := roundi(v)
			var suf := "th"
			if n % 100 < 11 or n % 100 > 13:
				suf = ["th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th"][n % 10]
			return "%d%s" % [n, suf]
	push_error("unique_texts.gd: no format " + f)
	return str(v)
