## WHAT A WORD IS CALLED IN FRONT OF AN ATTACK: “Flame Strike”, “Flaming Axefall”, “Frozen Cannonball”. A word in front has up to three forms, and the attack's own name says
## which it takes. One table (FRONT, NAMES), asked by whoever puts a name together: words.gd skill_name (the lessons, the cards), hud.gd and hud_anew.gd (the bar), inventory.gd
## (ATTACKS, the big name across the screen). Only what is READ: no id, no number, no rule goes by it. Behind an attack nothing changes; monsters keep their words' own forms.
## The whole of it written out: --only=attacknames (check_attack_names.gd), docs/audit/2026-12-27/names/table.txt.
extends RefCounted

enum {SHORT, LONG, THING}

## The names, and what each takes. By the name and not by the id: one place holds several (the axe's, the Gladiator's two ways, a talent's other big move).
## Not named here: by its sound (of_name).
const NAMES := {
	SHORT: ["Strike", "Whirl", "Lunge", "Cleave", "Smash", "Shot", "Snipe", "Trap", "Snare", "Spear", "Ball", "Orb", "Nova", "Wave", "Beam", "Punch", "Kick", "Stab", "Thrust", "Dance", "Ward", "Fence",
		"Turret", "Golem", "Warp", "Curse", "Jump", "Smoke Step", "Blast Jump", "Vial Toss", "Bomb Toss", "Coin Toss"],
	LONG: ["Whirlwind", "Axe Throw", "Axefall", "Earthquake", "Bull Rush", "Shoulder Charge", "Volley", "Barrage", "Longshot", "Fist Flurry", "Kick Flurry", "Dagger Storm", "Deathblow",
		"Showstopper", "Somersault", "Quickdraw", "Scattershot", "Broadside", "Reap", "Boneburst", "Harvest", "Judgement", "Twin Cut", "Rally", "Hellfire Bolt", "Claw Rake", "Damnation", "Hellgate", "Salvo"],
	THING: ["Cannonball", "Barrel", "Discus", "Flail", "Contraption"],
}

## Word: [SHORT, LONG, THING]; one form alone, the same everywhere. Not here: the word's own `front` (words.json, melds52.json, class_melds.json), which describes already.
const FRONT := {
	"fire": ["Flame", "Flaming", "Flaming"],
	"frost": ["Frost", "Freezing", "Frozen"],
	"poison": ["Poison", "Venomous", "Poison"],
	"power": ["Power", "Powerful", "Power"],
	"lightning": ["Lightning", "Lightning", "Lightning"],
	"finisher": ["Finishing"],
	# --- the first 23 melds
	"eruption": ["Erupting"], "thunder": ["Thunder", "Thundering", "Thundering"], "blight": ["Blight", "Blighted", "Blighted"], "scald": ["Scalding"],
	"frostbite": ["Frostbite", "Frostbitten", "Frostbitten"], "demolition": ["Demolition", "Demolishing", "Demolition"], "shatter": ["Shattering"], "chainreaction": ["Chaining"],
	"rupture": ["Rupturing"], "siphon": ["Siphoning"], "rimeward": ["Rimebound"],
	# --- the designed ones
	"flurry": ["Flurrying"], "bloodlust": ["Bloodthirsty"], "conduit": ["Conducting"], "marrow": ["Marrow-Deep"], "quickfuse": ["Quick-Fused"], "needle": ["Needling"],
	"quickdraw": ["Quick-Drawn"], "fortress": ["Fortified"], "cinderward": ["Cinder-Warded"], "blink": ["Blinking"], "cataclysm": ["Cataclysmic"], "miasma": ["Miasmic"],
	"inferno": ["Infernal"], "earthquake": ["Quaking"], "icebreaker": ["Icebreaking"], "redoubt": ["Redoubtable"], "bloodbloom": ["Bloodblooming"], "lancet": ["Lancing"],
	"carapace": ["Carapaced"], "riposte": ["Riposting"], "vendetta": ["Vengeful"], "sanctuary": ["Sanctified"], "whipcrack": ["Whipcracking"],
	"maw": ["Devouring"], "sump": ["Swamping"], "doom": ["Doom", "Dooming", "Doomed"], "timeslip": ["Timeslipping"], "firetrap": ["Fire-Trapping"], "coven": ["Witching"],
	"constellation": ["Star-Linked"], "witchknot": ["Witch-Knotted"], "gullet": ["Gulping"], "harpoon": ["Harpooning"], "haven": ["Sheltering"], "refrain": ["Echoing"],
	"evileye": ["Evil-Eyed"], "talisman": ["Talismanic"], "pall": ["Darkening"], "slowfuse": ["Slow-Fused"], "doldrums": ["Becalming"], "thrall": ["Enthralling"],
	"tripwire": ["Trip-Wired"], "stockade": ["Caging"], "impaler": ["Impaling"], "stinger": ["Stinging"], "icelance": ["Ice-Lancing"], "sunspear": ["Sun-Piercing"],
	"stormlance": ["Storm-Lancing"], "dart": ["Darting"], "batteringram": ["Battering"], "pitchfork": ["Two-Pronged"], "trident": ["Three-Pronged"], "bloodlance": ["Blood-Lancing"],
	"fuse": ["Fused"], "barrage": ["Barraging"], "longspear": ["Long-Reaching"], "flicker": ["Flickering"], "broadspear": ["Broad-Reaching"], "gaff": ["Hooking"],
	"witchpin": ["Witch-Pinning"], "skewer": ["Skewering"], "gangrene": ["Gangrenous"], "bloodboil": ["Blood-Boiling"], "bloodfeast": ["Blood-Feasting"], "bloodburst": ["Blood-Bursting"],
	"bloodrage": ["Blood-Raging"], "thornshield": ["Thorn-Shielded"], "bramble": ["Brambled"], "fishhook": ["Barbed"], "thornspray": ["Thorn-Spraying"], "bloodhex": ["Blood-Hexed"],
	"wraithstep": ["Wraithlike"], "ghoul": ["Ghoulish"], "soulburst": ["Soul-Bursting"], "gravewarden": ["Grave-Warding"], "fetch": ["Ghostly"], "gravebind": ["Grave-Binding"],
	"coldcut": ["Cold-Cutting"], "coup": ["Decisive"], "deathburst": ["Death-Bursting"], "massacre": ["Massacring"], "quietus": ["Quieting"], "noose": ["Noosed"],
	"upheaval": ["Upheaving"], "heartbeat": ["Pulsing"], "overload": ["Overloaded"], "lens": ["Focused"], "spark": ["Sparking"], "ricochet": ["Ricocheting"],
	"wraithspear": ["Wraith-Thrown"], "deathblow": ["Death-Dealing"], "bloodharvest": ["Blood-Reaping"], "harvest": ["Harvesting"],
	# --- the class words' melds
	"chokedamp": ["Choking"], "smother": ["Smothering"], "veilshot": ["Veiled"], "shroud": ["Shrouded"], "haze": ["Hazy"], "wisp": ["Wispy"], "plume": ["Pluming"], "dusk": ["Dusky"],
	"flue": ["Sooty"], "rasp": ["Rasping"], "garrote": ["Garroting"], "billow": ["Billowing"], "bullrush": ["Bullrushing"], "floe": ["Icy"], "thunderstride": ["Thunderous"],
	"gallop": ["Galloping"], "trample": ["Trampling"], "bloodcharge": ["Blood-Charging"], "lancer": ["Lancer's"], "stampede": ["Stampeding"], "onward": ["Advancing"], "blitz": ["Blitzing"],
	"outrider": ["Outrider's"], "tackle": ["Tackling"], "ridedown": ["Overriding"], "runthrough": ["Transfixing"], "hamstring": ["Hamstringing"], "breaker": ["Breaking"], "haul": ["Hauling"],
	# --- the extra ones
	"chains": ["Chained"], "toll": ["Tolling"], "crown": ["Crowned"],
}

## Where a word would say the attack's own name over again: [word, name]: what it is called there.
const PAIRS := {
	"earthquake Earthquake": "Tectonic", "harvest Harvest": "Bountiful", "bloodharvest Harvest": "Bloody", "barrage Barrage": "Relentless", "hexwave Wave": "Hexed", "bloodwave Wave": "Bloody",
	"firetrap Trap": "Fiery", "firewhirl Whirl": "Fiery", "firewhirl Whirlwind": "Fiery", "whirlpool Whirl": "Swirling", "whirlpool Whirlwind": "Swirling", "nova Nova": "Starlit", "flurry Fist Flurry": "Quickened", "flurry Kick Flurry": "Quickened",
	"deathblow Deathblow": "Final", "quickdraw Quickdraw": "Snap", "scatter Scattershot": "Far-Flung", "tripwire Trap": "Hair-Thin", "bloodcurse Curse": "Bloody", "gravewarden Ward": "Grave",
	"cinderward Ward": "Cinder", "bloodburst Boneburst": "Bloody", "soulstorm Dagger Storm": "Soulful", "charge Shoulder Charge": "Headlong",
	"twin Twin Cut": "Double", "reaping Reap": "Grim", "bloodharvest Reap": "Bloody", "spearwall Spear": "Bristling", "quickfuse Quickdraw": "Short-Fused", "rush Bull Rush": "Hurtling",
	"longspear Longshot": "Far-Reaching", "broadspear Broadside": "Sweeping", "deathburst Deathblow": "Bursting", "wraithspear Axe Throw": "Spectral", "stormfront Dagger Storm": "Rolling",
	"stormglass Dagger Storm": "Glass", "stormwake Dagger Storm": "Restless", "stormlance Dagger Storm": "Lancing",
}

static var _of := {}
static var _w = null


static func _words():
	if _w == null:
		_w = load("res://scripts/words.gd")
	return _w


## What the attack called `name` takes (in whatever letters).
static func of_name(name: String) -> int:
	var key := name.to_lower()
	if _of.is_empty():
		for f in NAMES:
			for n in NAMES[f]:
				_of[(n as String).to_lower()] = f
	if not _of.has(key):
		_of[key] = SHORT if beats(key) <= 1 else LONG
	return _of[key]


## How many beats a name has: its runs of vowels, a silent e at the end not counted.
static func beats(name: String) -> int:
	var n := 0
	for part in name.to_lower().split(" ", false):
		var here := 0
		var was := false
		for ch in part:
			var v := "aeiouy".contains(ch)
			if v and not was:
				here += 1
			was = v
		if here > 1 and part.ends_with("e") and not part.ends_with("le"):
			here -= 1
		n += maxi(1, here)
	return n


## The word `w` in front of the attack called `name`; with no name, as the Lexicon says it: its short form.
static func front(w: String, name := "") -> String:
	var W = _words()
	var base: String = str(W.data()["melds"]["rankOf"][w]["word"]) if W.is_rank(w) else w
	var own := str(W.word(w)["front"])
	# (a word of rank II that says so in front goes on saying it)
	var two := " II" if own.ends_with(" II") else ""
	if name != "":
		var key := base + " " + name.capitalize()
		if PAIRS.has(key):
			return PAIRS[key] + two
	if not FRONT.has(base):
		return own
	var f: Array = FRONT[base]
	var said: String = f[0] if f.size() == 1 or name == "" else f[of_name(name)]
	return said + two


## The words in front as they are read, first to last: a shaping word before one of damage or a meld, whichever slot each is in (“Heavy Flaming Axefall”, never “Flaming Heavy
## Axefall”). Empty slots left out. Only the reading: the slots stay as they are.
static func in_order(words: Array) -> Array:
	var shaping: Array = []
	var rest: Array = []
	for w in words:
		if w != null:
			(shaping if _shapes(str(w)) else rest).append(w)
	return shaping + rest


static func _shapes(w: String) -> bool:
	var W = _words()
	return not W.is_damage(w) and not W.is_meld(w)
