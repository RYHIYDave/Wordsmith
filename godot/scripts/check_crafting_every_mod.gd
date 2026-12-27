## CHECKS: CRAFTING EVERY MOD (his “Yes, build it as listed (Recommended)”, 3 Dec 2026, to docs/gameplay/crafting_every_mod.md; his
## words that day, “I need crafting to be able to add all mods available on gear”), `--only=craftmods --shots=<dir>`, in town:
##   each of the paper's fourteen gaps: the rune burned into that piece (rolled until it lands) gives that mod, its size the same as
##   the rune's own of that mod on a piece it gave it before (1.2 times a found one, today's rule), and against the paper's found
##   ranges at item level 1, 10 and 20, 1.2 times them;
##   nothing a rune gave before is lost: every word's options on every piece at level 10 begin with what they were (OLD, read from
##   imbue.json at 8ef576ca), so a meld's first two pairs stay its own (the 23 melds of before, and the 52 designed and the city's,
##   made in melds52_options); Greed as it was;
##   the rune book: Guarding, Mirroring and Rime Ward Barrier, never Chance to Block; Swift Dodge, never Cooldown Recovery; each new
##   mod on its rune's page;
##   two stills: the gear screen asking to burn Leech into gloves (Max Life among what it may become), and the Lexicon at Guarding.
## A line a step (CRAFTMODS nn).
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Melds52 := preload("res://scripts/melds52.gd")

var M
var n := 0
var bad: Array = []
var dir := ""
var L

## (each gap: the rune, the piece, the mod; the rune's same mod on a piece it gave it before, for its size; the paper's found range
## of that mod at item level 1, 10 and 20, section 1b: dodge as leather gloves' own, 55% to 100% of 1.2 times it)
const GAPS := [
	["leech", "gloves", "maxLife", "leech", "helm", [[8, 15], [35, 57], [65, 103]]],
	["leech", "ring", "maxLife", "leech", "helm", [[8, 15], [35, 57], [65, 103]]],
	["leech", "amulet", "maxLife", "leech", "helm", [[8, 15], [35, 57], [65, 103]]],
	["heavy", "gloves", "armor", "heavy", "helm", [[4, 8], [27, 48], [53, 92]]],
	["swift", "gloves", "dodge", "swift", "belt", []],
	["swift", "boots", "dodge", "swift", "belt", []],
	["lasting", "ring", "lifeRegen", "lasting", "helm", [[0.3, 0.6], [1.4, 2.8], [2.6, 5.2]]],
	["lasting", "amulet", "lifeRegen", "lasting", "helm", [[0.3, 0.6], [1.4, 2.8], [2.6, 5.2]]],
	["power", "amulet", "dmgMin", "power", "ring", []],
	["hexing", "offhand", "dmgPct", "hexing", "mainhand", [[6, 12], [18, 33], [25, 45]]],
	["splitting", "offhand", "dmgPct", "splitting", "mainhand", [[6, 12], [18, 33], [25, 45]]],
	["fire", "offhand", "firePct", "fire", "amulet", [[6, 12], [18, 33], [25, 45]]],
	["frost", "offhand", "frostPct", "frost", "amulet", [[6, 12], [18, 33], [25, 45]]],
	["lightning", "offhand", "lightPct", "lightning", "amulet", [[6, 12], [18, 33], [25, 45]]],
	["poison", "offhand", "poisonPct", "poison", "amulet", [[6, 12], [18, 33], [25, 45]]],
	["precise", "offhand", "critChance", "precise", "ring", [[2, 4], [5, 8], [6, 10]]],
	["plundering", "helm", "goldFind", "plundering", "ring", [[8, 15], [22, 38], [30, 50]]],
	["plundering", "belt", "goldFind", "plundering", "ring", [[8, 15], [22, 38], [30, 50]]],
	["plundering", "boots", "goldFind", "plundering", "ring", [[8, 15], [22, 38], [30, 50]]],
	["frenzied", "offhand", "atkSpeed", "frenzied", "gloves", [[4, 7], [8, 14], [10, 18]]],
]
const SLOTS := ["mainhand", "offhand", "helm", "chest", "gloves", "belt", "boots", "ring", "amulet"]

## What every word could become on each piece at item level 10 before (imbue.json at 8ef576ca, as written: a chance to block and
## Swift's cooldown recovery before the three defences' words make them barrier and dodge): "stat" or "stat+also", in order.
const OLD := {
	"power": {"mainhand": "physPct dmgMin str", "offhand": "armor str", "helm": "armor str", "chest": "armor str", "gloves": "physPct dmgMin str", "belt": "armor str", "boots": "armor str", "ring": "physPct dmgMin str", "amulet": "physPct str"},
	"poison": {"mainhand": "poisonPct poisonMin", "offhand": "poisonRes", "helm": "poisonRes", "chest": "poisonRes", "gloves": "poisonPct poisonMin poisonRes", "belt": "poisonRes", "boots": "poisonRes", "ring": "poisonPct poisonMin poisonRes", "amulet": "poisonPct poisonRes"},
	"frost": {"mainhand": "frostPct frostMin", "offhand": "frostRes", "helm": "frostRes", "chest": "frostRes", "gloves": "frostPct frostMin frostRes", "belt": "frostRes", "boots": "frostRes", "ring": "frostPct frostMin frostRes", "amulet": "frostPct frostRes"},
	"fire": {"mainhand": "firePct fireMin", "offhand": "fireRes", "helm": "fireRes", "chest": "fireRes", "gloves": "firePct fireMin fireRes", "belt": "fireRes", "boots": "fireRes", "ring": "firePct fireMin fireRes", "amulet": "firePct fireRes"},
	"lightning": {"mainhand": "lightPct lightMin", "offhand": "lightRes", "helm": "lightRes", "chest": "lightRes", "gloves": "lightPct lightMin lightRes", "belt": "lightRes", "boots": "lightRes", "ring": "lightPct lightMin lightRes", "amulet": "lightPct lightRes"},
	"swift": {"mainhand": "atkSpeed dex", "offhand": "cdr dex", "helm": "cdr dex", "chest": "cdr dex", "gloves": "atkSpeed dex", "belt": "cdr dex", "boots": "moveSpeed dex", "ring": "atkSpeed dex", "amulet": "atkSpeed dex"},
	"heavy": {"mainhand": "stunChance str", "offhand": "armor str", "helm": "armor str", "chest": "armor str", "gloves": "stunChance str", "belt": "armor str", "boots": "armor str", "ring": "stunChance str", "amulet": "stunChance str"},
	"twin": {"mainhand": "critChance dex", "offhand": "critMult dex", "helm": "critMult dex", "chest": "critMult dex", "gloves": "critChance dex", "belt": "critMult dex", "boots": "critMult dex", "ring": "critChance dex", "amulet": "critChance dex"},
	"leech": {"mainhand": "lifeOnHit lifeOnKill", "offhand": "maxLife lifeRegen", "helm": "maxLife lifeRegen", "chest": "maxLife lifeRegen", "gloves": "lifeOnHit lifeOnKill", "belt": "maxLife lifeRegen", "boots": "maxLife lifeRegen", "ring": "lifeOnHit lifeOnKill", "amulet": "lifeOnHit lifeOnKill"},
	"volatile": {"mainhand": "areaPct int", "offhand": "maxMana int", "helm": "maxMana int", "chest": "maxMana int", "gloves": "areaPct int", "belt": "maxMana int", "boots": "maxMana int", "ring": "areaPct int", "amulet": "areaPct int"},
	"precise": {"mainhand": "critChance dex", "offhand": "critMult dex", "helm": "critMult dex", "chest": "critMult dex", "gloves": "critChance dex", "belt": "critMult dex", "boots": "critMult dex", "ring": "critChance dex", "amulet": "critChance dex"},
	"frenzied": {"mainhand": "atkSpeed str", "offhand": "moveSpeed str", "helm": "moveSpeed str", "chest": "moveSpeed str", "gloves": "atkSpeed str", "belt": "moveSpeed str", "boots": "moveSpeed str", "ring": "atkSpeed str", "amulet": "atkSpeed str"},
	"guarding": {"mainhand": "blockChance str", "offhand": "blockChance str", "helm": "blockChance str", "chest": "blockChance str", "gloves": "blockChance str", "belt": "blockChance str", "boots": "blockChance str", "ring": "blockChance str", "amulet": "blockChance str"},
	"pulling": {"mainhand": "pickupPct", "offhand": "pickupPct", "helm": "pickupPct", "chest": "pickupPct", "gloves": "pickupPct", "belt": "pickupPct", "boots": "pickupPct", "ring": "pickupPct", "amulet": "pickupPct"},
	"splitting": {"mainhand": "dmgPct dex", "offhand": "dex", "helm": "dex", "chest": "dex", "gloves": "dmgPct dex", "belt": "dex", "boots": "dex", "ring": "dmgPct dex", "amulet": "dmgPct dex"},
	"hexing": {"mainhand": "dmgPct int", "offhand": "int", "helm": "int", "chest": "int", "gloves": "dmgPct int", "belt": "int", "boots": "int", "ring": "dmgPct int", "amulet": "dmgPct int"},
	"stilling": {"mainhand": "cdr int", "offhand": "cdr int", "helm": "cdr int", "chest": "cdr int", "gloves": "cdr int", "belt": "cdr int", "boots": "cdr int", "ring": "cdr int", "amulet": "cdr int"},
	"binding": {"mainhand": "dmgPct str", "offhand": "armor str", "helm": "armor str", "chest": "armor str", "gloves": "dmgPct str", "belt": "armor str", "boots": "armor str", "ring": "dmgPct str", "amulet": "dmgPct str"},
	"piercing": {"mainhand": "critMult dex", "offhand": "critMult dex", "helm": "critMult dex", "chest": "critMult dex", "gloves": "critMult dex", "belt": "critMult dex", "boots": "critMult dex", "ring": "critMult dex", "amulet": "critMult dex"},
	"bleeding": {"mainhand": "physPct str", "offhand": "lifeRegen str", "helm": "lifeRegen str", "chest": "lifeRegen str", "gloves": "physPct str", "belt": "lifeRegen str", "boots": "lifeRegen str", "ring": "physPct str", "amulet": "physPct str"},
	"reaping": {"mainhand": "lifeOnKill int", "offhand": "cdr int", "helm": "cdr int", "chest": "cdr int", "gloves": "lifeOnKill int", "belt": "cdr int", "boots": "cdr int", "ring": "lifeOnKill int", "amulet": "lifeOnKill int"},
	"culling": {"mainhand": "dmgPct str", "offhand": "maxLife str", "helm": "maxLife str", "chest": "maxLife str", "gloves": "dmgPct str", "belt": "maxLife str", "boots": "maxLife str", "ring": "dmgPct str", "amulet": "dmgPct str"},
	"surging": {"mainhand": "areaPct int", "offhand": "manaRegen int", "helm": "manaRegen int", "chest": "manaRegen int", "gloves": "areaPct int", "belt": "manaRegen int", "boots": "manaRegen int", "ring": "areaPct int", "amulet": "areaPct int"},
	"plundering": {"mainhand": "goldFind dex", "offhand": "magicFind dex", "helm": "magicFind dex", "chest": "magicFind dex", "gloves": "goldFind dex", "belt": "magicFind dex", "boots": "magicFind dex", "ring": "goldFind dex", "amulet": "goldFind dex"},
	"mirroring": {"mainhand": "dmgPct int", "offhand": "blockChance int", "helm": "blockChance int", "chest": "blockChance int", "gloves": "dmgPct int", "belt": "blockChance int", "boots": "blockChance int", "ring": "dmgPct int", "amulet": "dmgPct int"},
	"lasting": {"mainhand": "dmgPct int", "offhand": "lifeRegen int", "helm": "lifeRegen int", "chest": "lifeRegen int", "gloves": "dmgPct int", "belt": "lifeRegen int", "boots": "lifeRegen int", "ring": "dmgPct int", "amulet": "dmgPct int"},
	"fleeting": {"mainhand": "cdr dex", "offhand": "cdr dex", "helm": "cdr dex", "chest": "cdr dex", "gloves": "cdr dex", "belt": "cdr dex", "boots": "cdr dex", "ring": "cdr dex", "amulet": "cdr dex"},
	"vast": {"mainhand": "areaPct str", "offhand": "armor str", "helm": "armor str", "chest": "armor str", "gloves": "areaPct str", "belt": "armor str", "boots": "armor str", "ring": "areaPct str", "amulet": "areaPct str"},
	"eruption": {"mainhand": "physPct+firePct physPct+fireMin dmgMin+firePct dmgMin+fireMin str+firePct str+fireMin", "offhand": "armor+fireRes str+fireRes", "helm": "armor+fireRes str+fireRes", "chest": "armor+fireRes str+fireRes", "gloves": "physPct+firePct physPct+fireMin physPct+fireRes dmgMin+firePct dmgMin+fireMin dmgMin+fireRes str+firePct str+fireMin str+fireRes", "belt": "armor+fireRes str+fireRes", "boots": "armor+fireRes str+fireRes", "ring": "physPct+firePct physPct+fireMin physPct+fireRes dmgMin+firePct dmgMin+fireMin dmgMin+fireRes str+firePct str+fireMin str+fireRes", "amulet": "physPct+firePct physPct+fireRes str+firePct str+fireRes"},
	"avalanche": {"mainhand": "physPct+frostPct physPct+frostMin dmgMin+frostPct dmgMin+frostMin str+frostPct str+frostMin", "offhand": "armor+frostRes str+frostRes", "helm": "armor+frostRes str+frostRes", "chest": "armor+frostRes str+frostRes", "gloves": "physPct+frostPct physPct+frostMin physPct+frostRes dmgMin+frostPct dmgMin+frostMin dmgMin+frostRes str+frostPct str+frostMin str+frostRes", "belt": "armor+frostRes str+frostRes", "boots": "armor+frostRes str+frostRes", "ring": "physPct+frostPct physPct+frostMin physPct+frostRes dmgMin+frostPct dmgMin+frostMin dmgMin+frostRes str+frostPct str+frostMin str+frostRes", "amulet": "physPct+frostPct physPct+frostRes str+frostPct str+frostRes"},
	"thunder": {"mainhand": "physPct+lightPct physPct+lightMin dmgMin+lightPct dmgMin+lightMin str+lightPct str+lightMin", "offhand": "armor+lightRes str+lightRes", "helm": "armor+lightRes str+lightRes", "chest": "armor+lightRes str+lightRes", "gloves": "physPct+lightPct physPct+lightMin physPct+lightRes dmgMin+lightPct dmgMin+lightMin dmgMin+lightRes str+lightPct str+lightMin str+lightRes", "belt": "armor+lightRes str+lightRes", "boots": "armor+lightRes str+lightRes", "ring": "physPct+lightPct physPct+lightMin physPct+lightRes dmgMin+lightPct dmgMin+lightMin dmgMin+lightRes str+lightPct str+lightMin str+lightRes", "amulet": "physPct+lightPct physPct+lightRes str+lightPct str+lightRes"},
	"blight": {"mainhand": "physPct+poisonPct physPct+poisonMin dmgMin+poisonPct dmgMin+poisonMin str+poisonPct str+poisonMin", "offhand": "armor+poisonRes str+poisonRes", "helm": "armor+poisonRes str+poisonRes", "chest": "armor+poisonRes str+poisonRes", "gloves": "physPct+poisonPct physPct+poisonMin physPct+poisonRes dmgMin+poisonPct dmgMin+poisonMin dmgMin+poisonRes str+poisonPct str+poisonMin str+poisonRes", "belt": "armor+poisonRes str+poisonRes", "boots": "armor+poisonRes str+poisonRes", "ring": "physPct+poisonPct physPct+poisonMin physPct+poisonRes dmgMin+poisonPct dmgMin+poisonMin dmgMin+poisonRes str+poisonPct str+poisonMin str+poisonRes", "amulet": "physPct+poisonPct physPct+poisonRes str+poisonPct str+poisonRes"},
	"scald": {"mainhand": "firePct+frostPct firePct+frostMin fireMin+frostPct fireMin+frostMin", "offhand": "fireRes+frostRes", "helm": "fireRes+frostRes", "chest": "fireRes+frostRes", "gloves": "firePct+frostPct firePct+frostMin firePct+frostRes fireMin+frostPct fireMin+frostMin fireMin+frostRes fireRes+frostPct fireRes+frostMin fireRes+frostRes", "belt": "fireRes+frostRes", "boots": "fireRes+frostRes", "ring": "firePct+frostPct firePct+frostMin firePct+frostRes fireMin+frostPct fireMin+frostMin fireMin+frostRes fireRes+frostPct fireRes+frostMin fireRes+frostRes", "amulet": "firePct+frostPct firePct+frostRes fireRes+frostPct fireRes+frostRes"},
	"wildfire": {"mainhand": "firePct+lightPct firePct+lightMin fireMin+lightPct fireMin+lightMin", "offhand": "fireRes+lightRes", "helm": "fireRes+lightRes", "chest": "fireRes+lightRes", "gloves": "firePct+lightPct firePct+lightMin firePct+lightRes fireMin+lightPct fireMin+lightMin fireMin+lightRes fireRes+lightPct fireRes+lightMin fireRes+lightRes", "belt": "fireRes+lightRes", "boots": "fireRes+lightRes", "ring": "firePct+lightPct firePct+lightMin firePct+lightRes fireMin+lightPct fireMin+lightMin fireMin+lightRes fireRes+lightPct fireRes+lightMin fireRes+lightRes", "amulet": "firePct+lightPct firePct+lightRes fireRes+lightPct fireRes+lightRes"},
	"fumes": {"mainhand": "firePct+poisonPct firePct+poisonMin fireMin+poisonPct fireMin+poisonMin", "offhand": "fireRes+poisonRes", "helm": "fireRes+poisonRes", "chest": "fireRes+poisonRes", "gloves": "firePct+poisonPct firePct+poisonMin firePct+poisonRes fireMin+poisonPct fireMin+poisonMin fireMin+poisonRes fireRes+poisonPct fireRes+poisonMin fireRes+poisonRes", "belt": "fireRes+poisonRes", "boots": "fireRes+poisonRes", "ring": "firePct+poisonPct firePct+poisonMin firePct+poisonRes fireMin+poisonPct fireMin+poisonMin fireMin+poisonRes fireRes+poisonPct fireRes+poisonMin fireRes+poisonRes", "amulet": "firePct+poisonPct firePct+poisonRes fireRes+poisonPct fireRes+poisonRes"},
	"hailstorm": {"mainhand": "frostPct+lightPct frostPct+lightMin frostMin+lightPct frostMin+lightMin", "offhand": "frostRes+lightRes", "helm": "frostRes+lightRes", "chest": "frostRes+lightRes", "gloves": "frostPct+lightPct frostPct+lightMin frostPct+lightRes frostMin+lightPct frostMin+lightMin frostMin+lightRes frostRes+lightPct frostRes+lightMin frostRes+lightRes", "belt": "frostRes+lightRes", "boots": "frostRes+lightRes", "ring": "frostPct+lightPct frostPct+lightMin frostPct+lightRes frostMin+lightPct frostMin+lightMin frostMin+lightRes frostRes+lightPct frostRes+lightMin frostRes+lightRes", "amulet": "frostPct+lightPct frostPct+lightRes frostRes+lightPct frostRes+lightRes"},
	"frostbite": {"mainhand": "frostPct+poisonPct frostPct+poisonMin frostMin+poisonPct frostMin+poisonMin", "offhand": "frostRes+poisonRes", "helm": "frostRes+poisonRes", "chest": "frostRes+poisonRes", "gloves": "frostPct+poisonPct frostPct+poisonMin frostPct+poisonRes frostMin+poisonPct frostMin+poisonMin frostMin+poisonRes frostRes+poisonPct frostRes+poisonMin frostRes+poisonRes", "belt": "frostRes+poisonRes", "boots": "frostRes+poisonRes", "ring": "frostPct+poisonPct frostPct+poisonMin frostPct+poisonRes frostMin+poisonPct frostMin+poisonMin frostMin+poisonRes frostRes+poisonPct frostRes+poisonMin frostRes+poisonRes", "amulet": "frostPct+poisonPct frostPct+poisonRes frostRes+poisonPct frostRes+poisonRes"},
	"contagion": {"mainhand": "lightPct+poisonPct lightPct+poisonMin lightMin+poisonPct lightMin+poisonMin", "offhand": "lightRes+poisonRes", "helm": "lightRes+poisonRes", "chest": "lightRes+poisonRes", "gloves": "lightPct+poisonPct lightPct+poisonMin lightPct+poisonRes lightMin+poisonPct lightMin+poisonMin lightMin+poisonRes lightRes+poisonPct lightRes+poisonMin lightRes+poisonRes", "belt": "lightRes+poisonRes", "boots": "lightRes+poisonRes", "ring": "lightPct+poisonPct lightPct+poisonMin lightPct+poisonRes lightMin+poisonPct lightMin+poisonMin lightMin+poisonRes lightRes+poisonPct lightRes+poisonMin lightRes+poisonRes", "amulet": "lightPct+poisonPct lightPct+poisonRes lightRes+poisonPct lightRes+poisonRes"},
	"demolition": {"mainhand": "physPct+areaPct physPct+int dmgMin+areaPct dmgMin+int str+areaPct str+int", "offhand": "armor+maxMana armor+int str+maxMana str+int", "helm": "armor+maxMana armor+int str+maxMana str+int", "chest": "armor+maxMana armor+int str+maxMana str+int", "gloves": "physPct+areaPct physPct+int dmgMin+areaPct dmgMin+int str+areaPct str+int", "belt": "armor+maxMana armor+int str+maxMana str+int", "boots": "armor+maxMana armor+int str+maxMana str+int", "ring": "physPct+areaPct physPct+int dmgMin+areaPct dmgMin+int str+areaPct str+int", "amulet": "physPct+areaPct physPct+int str+areaPct str+int"},
	"powderkeg": {"mainhand": "firePct+areaPct firePct+int fireMin+areaPct fireMin+int", "offhand": "fireRes+maxMana fireRes+int", "helm": "fireRes+maxMana fireRes+int", "chest": "fireRes+maxMana fireRes+int", "gloves": "firePct+areaPct firePct+int fireMin+areaPct fireMin+int fireRes+areaPct fireRes+int", "belt": "fireRes+maxMana fireRes+int", "boots": "fireRes+maxMana fireRes+int", "ring": "firePct+areaPct firePct+int fireMin+areaPct fireMin+int fireRes+areaPct fireRes+int", "amulet": "firePct+areaPct firePct+int fireRes+areaPct fireRes+int"},
	"shatter": {"mainhand": "frostPct+areaPct frostPct+int frostMin+areaPct frostMin+int", "offhand": "frostRes+maxMana frostRes+int", "helm": "frostRes+maxMana frostRes+int", "chest": "frostRes+maxMana frostRes+int", "gloves": "frostPct+areaPct frostPct+int frostMin+areaPct frostMin+int frostRes+areaPct frostRes+int", "belt": "frostRes+maxMana frostRes+int", "boots": "frostRes+maxMana frostRes+int", "ring": "frostPct+areaPct frostPct+int frostMin+areaPct frostMin+int frostRes+areaPct frostRes+int", "amulet": "frostPct+areaPct frostPct+int frostRes+areaPct frostRes+int"},
	"chainreaction": {"mainhand": "lightPct+areaPct lightPct+int lightMin+areaPct lightMin+int", "offhand": "lightRes+maxMana lightRes+int", "helm": "lightRes+maxMana lightRes+int", "chest": "lightRes+maxMana lightRes+int", "gloves": "lightPct+areaPct lightPct+int lightMin+areaPct lightMin+int lightRes+areaPct lightRes+int", "belt": "lightRes+maxMana lightRes+int", "boots": "lightRes+maxMana lightRes+int", "ring": "lightPct+areaPct lightPct+int lightMin+areaPct lightMin+int lightRes+areaPct lightRes+int", "amulet": "lightPct+areaPct lightPct+int lightRes+areaPct lightRes+int"},
	"rupture": {"mainhand": "poisonPct+areaPct poisonPct+int poisonMin+areaPct poisonMin+int", "offhand": "poisonRes+maxMana poisonRes+int", "helm": "poisonRes+maxMana poisonRes+int", "chest": "poisonRes+maxMana poisonRes+int", "gloves": "poisonPct+areaPct poisonPct+int poisonMin+areaPct poisonMin+int poisonRes+areaPct poisonRes+int", "belt": "poisonRes+maxMana poisonRes+int", "boots": "poisonRes+maxMana poisonRes+int", "ring": "poisonPct+areaPct poisonPct+int poisonMin+areaPct poisonMin+int poisonRes+areaPct poisonRes+int", "amulet": "poisonPct+areaPct poisonPct+int poisonRes+areaPct poisonRes+int"},
	"siphon": {"mainhand": "lifeOnHit+poisonPct lifeOnHit+poisonMin lifeOnKill+poisonPct lifeOnKill+poisonMin", "offhand": "maxLife+poisonRes lifeRegen+poisonRes", "helm": "maxLife+poisonRes lifeRegen+poisonRes", "chest": "maxLife+poisonRes lifeRegen+poisonRes", "gloves": "lifeOnHit+poisonPct lifeOnHit+poisonMin lifeOnHit+poisonRes lifeOnKill+poisonPct lifeOnKill+poisonMin lifeOnKill+poisonRes", "belt": "maxLife+poisonRes lifeRegen+poisonRes", "boots": "maxLife+poisonRes lifeRegen+poisonRes", "ring": "lifeOnHit+poisonPct lifeOnHit+poisonMin lifeOnHit+poisonRes lifeOnKill+poisonPct lifeOnKill+poisonMin lifeOnKill+poisonRes", "amulet": "lifeOnHit+poisonPct lifeOnHit+poisonRes lifeOnKill+poisonPct lifeOnKill+poisonRes"},
	"cauterize": {"mainhand": "lifeOnHit+firePct lifeOnHit+fireMin lifeOnKill+firePct lifeOnKill+fireMin", "offhand": "maxLife+fireRes lifeRegen+fireRes", "helm": "maxLife+fireRes lifeRegen+fireRes", "chest": "maxLife+fireRes lifeRegen+fireRes", "gloves": "lifeOnHit+firePct lifeOnHit+fireMin lifeOnHit+fireRes lifeOnKill+firePct lifeOnKill+fireMin lifeOnKill+fireRes", "belt": "maxLife+fireRes lifeRegen+fireRes", "boots": "maxLife+fireRes lifeRegen+fireRes", "ring": "lifeOnHit+firePct lifeOnHit+fireMin lifeOnHit+fireRes lifeOnKill+firePct lifeOnKill+fireMin lifeOnKill+fireRes", "amulet": "lifeOnHit+firePct lifeOnHit+fireRes lifeOnKill+firePct lifeOnKill+fireRes"},
	"forking": {"mainhand": "critChance+lightPct critChance+lightMin dex+lightPct dex+lightMin", "offhand": "critMult+lightRes dex+lightRes", "helm": "critMult+lightRes dex+lightRes", "chest": "critMult+lightRes dex+lightRes", "gloves": "critChance+lightPct critChance+lightMin critChance+lightRes dex+lightPct dex+lightMin dex+lightRes", "belt": "critMult+lightRes dex+lightRes", "boots": "critMult+lightRes dex+lightRes", "ring": "critChance+lightPct critChance+lightMin critChance+lightRes dex+lightPct dex+lightMin dex+lightRes", "amulet": "critChance+lightPct critChance+lightRes dex+lightPct dex+lightRes"},
	"shiver": {"mainhand": "critChance+frostPct critChance+frostMin dex+frostPct dex+frostMin", "offhand": "critMult+frostRes dex+frostRes", "helm": "critMult+frostRes dex+frostRes", "chest": "critMult+frostRes dex+frostRes", "gloves": "critChance+frostPct critChance+frostMin critChance+frostRes dex+frostPct dex+frostMin dex+frostRes", "belt": "critMult+frostRes dex+frostRes", "boots": "critMult+frostRes dex+frostRes", "ring": "critChance+frostPct critChance+frostMin critChance+frostRes dex+frostPct dex+frostMin dex+frostRes", "amulet": "critChance+frostPct critChance+frostRes dex+frostPct dex+frostRes"},
	"sunder": {"mainhand": "stunChance+physPct stunChance+dmgMin stunChance+str str+physPct str+dmgMin", "offhand": "armor+str str+armor", "helm": "armor+str str+armor", "chest": "armor+str str+armor", "gloves": "stunChance+physPct stunChance+dmgMin stunChance+str str+physPct str+dmgMin", "belt": "armor+str str+armor", "boots": "armor+str str+armor", "ring": "stunChance+physPct stunChance+dmgMin stunChance+str str+physPct str+dmgMin", "amulet": "stunChance+physPct stunChance+str str+physPct"},
	"fervor": {"mainhand": "atkSpeed+firePct atkSpeed+fireMin str+firePct str+fireMin", "offhand": "moveSpeed+fireRes str+fireRes", "helm": "moveSpeed+fireRes str+fireRes", "chest": "moveSpeed+fireRes str+fireRes", "gloves": "atkSpeed+firePct atkSpeed+fireMin atkSpeed+fireRes str+firePct str+fireMin str+fireRes", "belt": "moveSpeed+fireRes str+fireRes", "boots": "moveSpeed+fireRes str+fireRes", "ring": "atkSpeed+firePct atkSpeed+fireMin atkSpeed+fireRes str+firePct str+fireMin str+fireRes", "amulet": "atkSpeed+firePct atkSpeed+fireRes str+firePct str+fireRes"},
	"rimeward": {"mainhand": "blockChance+frostPct blockChance+frostMin str+frostPct str+frostMin", "offhand": "blockChance+frostRes str+frostRes", "helm": "blockChance+frostRes str+frostRes", "chest": "blockChance+frostRes str+frostRes", "gloves": "blockChance+frostPct blockChance+frostMin blockChance+frostRes str+frostPct str+frostMin str+frostRes", "belt": "blockChance+frostRes str+frostRes", "boots": "blockChance+frostRes str+frostRes", "ring": "blockChance+frostPct blockChance+frostMin blockChance+frostRes str+frostPct str+frostMin str+frostRes", "amulet": "blockChance+frostPct blockChance+frostRes str+frostPct str+frostRes"},
	"implode": {"mainhand": "pickupPct+areaPct pickupPct+int", "offhand": "pickupPct+maxMana pickupPct+int", "helm": "pickupPct+maxMana pickupPct+int", "chest": "pickupPct+maxMana pickupPct+int", "gloves": "pickupPct+areaPct pickupPct+int", "belt": "pickupPct+maxMana pickupPct+int", "boots": "pickupPct+maxMana pickupPct+int", "ring": "pickupPct+areaPct pickupPct+int", "amulet": "pickupPct+areaPct pickupPct+int"},
	"power2": {"mainhand": "physPct dmgMin str", "offhand": "armor str", "helm": "armor str", "chest": "armor str", "gloves": "physPct dmgMin str", "belt": "armor str", "boots": "armor str", "ring": "physPct dmgMin str", "amulet": "physPct str"},
	"fire2": {"mainhand": "firePct fireMin", "offhand": "fireRes", "helm": "fireRes", "chest": "fireRes", "gloves": "firePct fireMin fireRes", "belt": "fireRes", "boots": "fireRes", "ring": "firePct fireMin fireRes", "amulet": "firePct fireRes"},
	"frost2": {"mainhand": "frostPct frostMin", "offhand": "frostRes", "helm": "frostRes", "chest": "frostRes", "gloves": "frostPct frostMin frostRes", "belt": "frostRes", "boots": "frostRes", "ring": "frostPct frostMin frostRes", "amulet": "frostPct frostRes"},
	"lightning2": {"mainhand": "lightPct lightMin", "offhand": "lightRes", "helm": "lightRes", "chest": "lightRes", "gloves": "lightPct lightMin lightRes", "belt": "lightRes", "boots": "lightRes", "ring": "lightPct lightMin lightRes", "amulet": "lightPct lightRes"},
	"poison2": {"mainhand": "poisonPct poisonMin", "offhand": "poisonRes", "helm": "poisonRes", "chest": "poisonRes", "gloves": "poisonPct poisonMin poisonRes", "belt": "poisonRes", "boots": "poisonRes", "ring": "poisonPct poisonMin poisonRes", "amulet": "poisonPct poisonRes"},
}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CRAFTMODS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A plain piece with nothing found on it and nothing burned in: room for four.
func _bare(slot: String, lvl: int) -> Dictionary:
	return {"name": "Plain " + slot, "base": "Plain " + slot, "slot": slot, "icon": slot + ":0", "ilvl": lvl, "req": lvl, "rarity": 0, "weapon": false,
		"hands": 0, "aps": 0, "value": 10, "mods": [], "imods": [], "implicit": [], "lines": [], "affixes": 0, "has": [], "imbues": [], "props": []}


func _key(o: Dictionary) -> String:
	return str(o["stat"]) + ("+" + str(o["also"]) if o.get("also") != null else "")


## A word's options on a bare piece of that kind at level 10, as "stat" or "stat+also".
func _now(w: String, slot: String) -> Array:
	return L.imbue_options(w, {"slot": slot, "ilvl": 10}).map(func(o): return _key(o))


## The stat a word's option of before is in the game: a chance to block barrier; Swift's cooldown recovery on the off-hand, helm,
## chest and belt dodge (loot.gd _defence_option as it was).
func _was(w: String, slot: String, st: String) -> String:
	var out: Array = []
	for s in st.split("+"):
		if s == "blockChance":
			out.append("barrier")
		elif s == "cdr" and Words.parts_of(w).has("swift") and slot in ["offhand", "helm", "chest", "belt"]:
			out.append("dodge")
		else:
			out.append(s)
	return "+".join(PackedStringArray(out))


func _old(w: String, slot: String) -> Array:
	var s: String = OLD[w][slot]
	if s == "":
		return []
	return Array(s.split(" ")).map(func(x): return _was(w, slot, x))


## Each size an option rolls (its mods, each roll).
func _sizes(o: Dictionary) -> Array:
	return (o["rolls"] as Array).map(func(r): return r[1])


func _range(o: Dictionary, stat: String) -> Array:
	var lo := INF
	var hi := -INF
	for r in o.get("rolls", []):
		for m in r[1]:
			if m[0] == stat:
				lo = minf(lo, float(m[1]))
				hi = maxf(hi, float(m[1]))
	return [lo, hi]


func _opt(w: String, it: Dictionary, stat: String) -> Dictionary:
	for o in L.imbue_options(w, it):
		if str(o["stat"]) == stat:
			return o
	return {}


func run(main, _hero, out: String) -> void:
	M = main
	dir = out
	await M.go_to("town", "gate")
	await M._wait(0.5)
	L = M.loot
	L.ring_lit = true
	L.quest = ""
	L.taught = true
	L.level = 20
	L.derive()
	M.hero.walked = 50.0
	# --- THE FOURTEEN GAPS: each rune on its piece may become the mod, its size the rune's own of it elsewhere, 1.2 times a found one
	for g in GAPS:
		var w: String = g[0]
		var slot: String = g[1]
		var stat: String = g[2]
		var sized_ok := true
		var said: Array = []
		var at := 0
		for lvl in [1, 10, 20]:
			var o: Dictionary = _opt(w, _bare(slot, lvl), stat)
			var ref: Dictionary = _opt(g[3], _bare(g[4], lvl), stat)
			if o.is_empty() or ref.is_empty() or _sizes(o) != _sizes(ref):
				sized_ok = false
			var rg: Array = _range(o, stat)
			if not (g[5] as Array).is_empty():
				var f: Array = g[5][at]
				var tol := 0.15 if stat == "lifeRegen" else 1.01
				if absf(rg[0] - f[0] * 1.2) > tol or absf(rg[1] - f[1] * 1.2) > tol:
					sized_ok = false
			said.append("%d: %s" % [lvl, o.get("range", "none")])
			at += 1
		# (burned for real, rolled until it lands; Splitting changes a piece at the bench, so only its melds carry its gear)
		var got := ""
		if w == "splitting":
			var with_dmg := ""
			for id in Melds52.T()["of"]:
				if with_dmg == "" and (Melds52.T()["of"][id] as Array).has("splitting"):
					if _now(id, "offhand").any(func(k): return str(k).split("+").has("dmgPct")):
						with_dmg = id
			got = "a melded rune of it on an off-hand may give it (%s)" % with_dmg
			sized_ok = sized_ok and with_dmg != ""
		else:
			var tries := 0
			var landed := false
			var v := 0.0
			var lo_hi: Array = _range(_opt(w, _bare(slot, 10), stat), stat)
			while tries < 400 and not landed:
				tries += 1
				L.bag = [_bare(slot, 10)]
				L.words[w] = 9
				var why: String = L.burn(w, 0)
				if why != "":
					got = "refused: " + why
					break
				var im: Dictionary = L.bag[0]["imbues"][-1]
				if (im["stats"] as Array).has(stat):
					landed = true
					for m in im["mods"]:
						if m[0] == stat:
							v = float(m[1])
					got = "burned at level 10 in %d tries: %s" % [tries, ", ".join(PackedStringArray(im["lines"]))]
			sized_ok = sized_ok and landed and v >= lo_hi[0] and v <= lo_hi[1]
		_line(sized_ok, "%s on %s: %s, sized as %s's on %s (level %s); %s" % [w.capitalize(), slot, stat, g[3].capitalize(), g[4], "; ".join(PackedStringArray(said)), got])
	L.bag = []
	# --- NOTHING LOST: every word's options of before come first, in their order (a meld's first two pairs its own)
	var lost: Array = []
	var extra: Dictionary = {}
	for w in OLD:
		for slot in SLOTS:
			var was: Array = _old(w, slot)
			var now: Array = _now(w, slot)
			if now.slice(0, was.size()) != was:
				lost.append("%s on %s: %s, now %s" % [w, slot, was, now])
			elif now.size() > was.size():
				extra["%s:%s" % [w, slot]] = now.slice(was.size())
	_line(lost.is_empty(), "the %d words of before (28 runes, the 23 melds, the 5 Rank II), on every piece: what each gave first and in its order%s" % [OLD.size(), "" if lost.is_empty() else "; NOT: " + "; ".join(PackedStringArray(lost.slice(0, 6)))])
	var want := {}
	for g in GAPS:
		var k: String = "%s:%s" % [g[0], g[1]]
		want[k] = (want.get(k, []) as Array) + [g[2]]
	# (Plundering's Gold Find goes with every piece that keeps him, as its row: the off-hand and chest beside the helm, belt, boots)
	want["plundering:offhand"] = ["goldFind"]
	want["plundering:chest"] = ["goldFind"]
	var plain_extra: Dictionary = {}
	for k in extra:
		var w0: String = str(k).split(":")[0]
		if not Words.is_meld(w0) and not Words.is_rank(w0):
			plain_extra[k] = extra[k]
	var differ: Array = []
	for k in want:
		if plain_extra.get(k, []) != want[k]:
			differ.append("%s wanted %s, has %s" % [k, want[k], plain_extra.get(k, [])])
	for k in plain_extra:
		if not want.has(k):
			differ.append("%s has %s, not asked" % [k, plain_extra[k]])
	_line(differ.is_empty(), "the runes' new choices are the paper's, and no more (%d rune and piece pairs)%s" % [want.size(), "" if differ.is_empty() else "; " + "; ".join(PackedStringArray(differ))])
	var m52_lost: Array = []
	var m52_n := 0
	for id in Melds52.T()["order"]:
		for slot in SLOTS:
			var was: Array = []
			if Melds52.is_new_rank(id):
				was = _old(str(Melds52.T()["rankOf"][id]["word"]), slot)
			else:
				var of: Array = Melds52.T()["of"][id]
				var a: Array = _old(of[0], slot)
				var b: Array = _old(of[1], slot)
				for x in a:
					for y in b:
						if L._group(x) != L._group(y):
							was.append(x + "+" + y)
				if was.is_empty():
					was = a
			var now: Array = _now(id, slot)
			m52_n += 1
			if now.slice(0, was.size()) != was:
				m52_lost.append("%s on %s: %s, now %s" % [id, slot, was.slice(0, 2), now.slice(0, 2)])
	_line(m52_lost.is_empty(), "the %d designed melds and level 2 runes, on every piece (%d): their pairs of before first, in order, so the first two offered are as they were%s" % [Melds52.T()["order"].size(), m52_n, "" if m52_lost.is_empty() else "; NOT: " + "; ".join(PackedStringArray(m52_lost.slice(0, 6)))])
	var sip: Array = L.burn_options("siphon", _bare("ring", 10)).map(func(o): return _key(o))
	var sip_full: Array = _now("siphon", "ring")
	_line(sip == ["lifeOnHit+poisonPct", "lifeOnHit+poisonMin"] and sip_full.has("maxLife+poisonPct"),
		"Siphon (Leech and Poison) on a bare ring: offered %s, as before; Max Life among its pairs after those (%s)" % [sip, sip_full.slice(6)])
	var greed: Array = []
	for slot in SLOTS:
		greed.append("%s:%s" % [slot, " ".join(PackedStringArray(_now("greed", slot)))])
	_line(greed.all(func(s): return str(s).ends_with(":magicFind int")), "Greed as it was: Magic Find or Intelligence on every piece (%s)" % ", ".join(PackedStringArray(greed)))
	# --- THE RUNE BOOK
	var page: Dictionary = Words.data()["page"]
	var all_text := JSON.stringify(page)
	var g_lines: Array = page["guarding"]["gear"]
	var s_lines: Array = page["swift"]["gear"] + page["swift"].get("gearMana", [])
	_line(not all_text.contains("Chance to Block") and str(g_lines).contains("Barrier") and str(page["mirroring"]["gear"]).contains("Barrier") and str(page["rimeward"]["gear"]).contains("Barrier"),
		"no page says Chance to Block: Guarding %s; Mirroring %s" % [g_lines, page["mirroring"]["gear"]])
	_line(not str(s_lines).contains("Cooldown") and not str(s_lines).contains("Mana Cost") and (page["swift"]["gear"] as Array).has("Gloves: Attack Speed or Dexterity or Dodge.") and (page["swift"]["gear"] as Array).has("Boots: Movement Speed or Dexterity or Dodge."),
		"Swift: %s" % [page["swift"]["gear"]])
	var on_page := {"leech": "Gloves, ring, amulet: Life on Hit or Life on Kill or Max Life.", "heavy": "Gloves: Chance to Stun or Strength or Armour.",
		"lasting": "Ring, amulet: Damage or Intelligence or Life Regen.", "power": "Amulet: Physical Damage or Strength or Added Damage.",
		"hexing": "Off hand: Intelligence or Damage.", "fire": "Off hand: Fire Resistance or Fire Damage.", "frost": "Off hand: Frost Resistance or Frost Damage.",
		"lightning": "Off hand: Lightning Resistance or Lightning Damage.", "poison": "Off hand: Poison Resistance or Poison Damage.",
		"precise": "Off hand: Critical Damage or Dexterity or Critical Chance.", "plundering": "Off hand, helm, chest, belt, boots: Magic Find or Dexterity or Gold Find.",
		"frenzied": "Off hand: Movement Speed or Strength or Attack Speed."}
	var missing: Array = on_page.keys().filter(func(w): return not (page[w]["gear"] as Array).has(on_page[w]))
	var m52_text := JSON.stringify(Melds52.T()["page"])
	_line(missing.is_empty() and not m52_text.contains("Chance to Block") and m52_text.contains("(gloves, ring, amulet: or Max Life)"),
		"each new mod on its rune's page (%d runes), and in brackets on its melds' (%s)%s" % [on_page.size(), Melds52.T()["page"].get("siphon", Melds52.T()["page"][Melds52.T()["order"][0]])["gear"], "" if missing.is_empty() else "; not: %s" % [missing]])
	# --- ON THE GEAR SCREEN: Leech pressed, then plain leather gloves: what it may become, Max Life among it
	var lv: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(L.DIR + "/depth/10.json"))
	var gloves := {}
	for q in lv:
		for p in lv[q]:
			if gloves.is_empty() and p is Dictionary and str(p.get("slot", "")) == "gloves" and int(p.get("rarity", 9)) == 0 and str(p.get("base", "")).contains("Leather"):
				gloves = (p as Dictionary).duplicate(true)
	if gloves.is_empty():
		gloves = _bare("gloves", 10)
	L.bag = [gloves]
	L.words["leech"] = 1
	L._know("leech")["found"] = true
	var inv = M._inv
	inv.toggle()
	await M._wait(0.3)
	inv._press("tab", "gear")
	inv._press("word", "leech")
	inv._press("bag", 0)
	await M._wait(0.3)
	await M._snap(dir + "/craftmods_01_leech_into_gloves.png")
	var asked: bool = not inv._pending.is_empty() and inv._pending["word"] == "leech"
	var could: Array = L.burn_options("leech", gloves).map(func(o): return str(o.get("range", "")))
	_line(asked and could.any(func(s): return str(s).contains("Max Life")), "on the gear screen: Leech pressed, then %s: asked (BURN RUNE); it may become %s" % [gloves.get("name", "gloves"), could])
	inv._press("no", null)
	inv.toggle()
	await M._wait(0.3)
	# --- THE LEXICON AT GUARDING
	for w in ["guarding", "swift", "leech"]:
		var k: Dictionary = L._know(w)
		k["found"] = true
		k["front"] = true
		k["behind"] = true
		k["gear"] = true
	inv.open_service("lexicon")
	inv._press("lx_tab", inv._lx_page_of("guarding"))
	inv._press("lx_word", "guarding")
	await M._wait(0.3)
	await M._snap(dir + "/craftmods_02_book_guarding.png")
	_line(inv.svc == "lexicon" and inv.lx_sel == "guarding", "the Lexicon open at Guarding: its ON GEAR, %s" % " ".join(PackedStringArray(page["guarding"]["gear"])))
	inv._press("lx_word", "swift")
	await M._wait(0.3)
	await M._snap(dir + "/craftmods_03_book_swift.png")
	inv.toggle()
	print("CRAFTMODS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
