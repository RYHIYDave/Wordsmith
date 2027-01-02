## THE UNIQUES OF THE ASSASSIN, THE SPELLSLINGER AND THE CLERIC (the owner's picks of 2 January 2027; docs/audit/2027-01-02/queue/uniques_picked.md on
## the dispatcher's branch). They are uniques like all others: of the pool, from floor 2, as often, his own alone (loot.gd make_pool_unique); worn, they
## work through uniques.gd `wears`. Their numbers (damage, life, defence) are those of an older unique of the same kind (`of`), as the Demon's three have
## theirs (demon_talons.gd): so each is as strong a piece as that one at every level. What each does is its hero's own file:
## heroes/assassin_own.gd, heroes/spellslinger_own.gd, heroes/cleric_own.gd.
##   (Of the older ones those are taken that give damage of any kind, not fire's alone: a dagger that burns nobody would have nothing of it.)
##   Their pictures: assets/loot/new_uniques.png (tools/new_uniques_icons.ts and .py), 40 dots a slot, and 56 in the new menus' size.
## OFF until the owner has seen their sheet: `--newuniques=1` turns them on for a run. Off, none of it is made: no piece, no picture, no rule.
## The check: check_new_uniques.gd, `--only=newuniques`.
extends RefCounted

static var ON := false

const ATTR := {"assassin": "dex", "spellslinger": "dex", "cleric": "str", "gladiator": "str", "cannoneer": "str", "necromancer": "int"}
const ATTR_NAME := {"str": "Strength", "dex": "Dexterity", "int": "Intelligence"}
## id: [name, hero, slot, whose numbers, what its card says]
const ALL := {
	"aspatience": ["Patience", "assassin", "mainhand", "burningverse", ["Stand still for 1 second and enemies cannot see you, for as long as you stand and for 2 seconds more. Your next Stab deals 500% damage and leaves 8 marks."]],
	"ascloak": ["Empty Cloak", "assassin", "mainhand", "burningverse", ["Once every 6 seconds, Deathblow leaves your empty cloak standing for 3 seconds. Enemies within 8m attack the cloak, and every enemy that hits the cloak takes 3 marks. You deal 80% more damage to enemies attacking the cloak. Bosses ignore the cloak."]],
	"asslow": ["Slow Knife", "assassin", "mainhand", "burningverse", ["Your marks last 12 seconds and bleed: each mark on an enemy deals 10% damage every second."]],
	"assheaths": ["Nine Sheaths", "assassin", "mainhand", "burningverse", ["Dagger Storm has no cooldown and no charge, and throws the knives loaded in your cloak. Each Deathblow loads 1 knife and each enemy Deathblow kills loads 2 more, up to 9. Loaded knives deal 120% damage instead of 60%."]],
	"asshears": ["Shears", "assassin", "mainhand", "burningverse", ["The 4th Stab of your combo also spends the marks on every enemy within 3m, for 80% damage each mark."]],
	"asbreath": ["Held Breath", "assassin", "amulet", "prism", ["After 1 second without attacking, your next Stab lands all 4 blows of the combo at once."]],
	"asmask": ["Jade Mask", "assassin", "helm", "afterimage", ["Enemies with 3 or more marks cannot see you from farther than 1m. Bosses can."]],
	"asink": ["Inkfoot", "assassin", "boots", "sprungheels", ["Your roll leaves a strip of shadow 1.5m wide for 5 seconds. Enemies standing in the shadow take 1 mark every second."]],
	"sssingle": ["Single Chamber", "spellslinger", "mainhand", "poachersbow", ["Your wands hold 1 shot. Every Quickdraw fires both wands for 250% damage, and you reload after every shot."]],
	"ssbeat": ["On the Beat", "spellslinger", "mainhand", "poachersbow", ["TAP just as the last chamber fills: the reload ends at once, and your next 6 shots deal 50% more damage. Only your first TAP in a reload counts."]],
	"ssfist": ["Fistful", "spellslinger", "mainhand", "poachersbow", ["Scattershot fires every shot left in one blast, hitting every enemy within 4m in front of you for 90% damage a shot."]],
	"sscarousel": ["Carousel", "spellslinger", "mainhand", "poachersbow", ["Scattershot's shots circle you for 6 seconds instead of flying off, hitting every enemy touched for 40% damage. Up to 12 shots circle at once."]],
	"ssbank": ["Bank Shot", "spellslinger", "mainhand", "poachersbow", ["Quickdraw bounces off walls up to 3 times and deals 35% more damage after each bounce. You aim at the best wall by yourself."]],
	"ssband": ["Bandolier", "spellslinger", "belt", "closecall", ["Each enemy Scattershot kills puts 1 shot back in the cylinder, and Scattershot fires the shot at once."]],
	"ssduster": ["Duster", "spellslinger", "chest", "featherweight", ["During Dance, your wands shoot every enemy missile within 6m out of the air."]],
	"ssbrim": ["Wide Brim", "spellslinger", "helm", "afterimage", ["Each hit you dodge loads 1 extra shot into your cylinder, up to 12 shots."]],
	"clreck": ["Reckoning", "cleric", "mainhand", "windcutter", ["The flail's ball grows with every blow Ward stops. Your next 3rd Flail blow deals 400% of the stopped damage to every enemy hit."]],
	"clcomet": ["Comet Chain", "cleric", "mainhand", "windcutter", ["After the 3rd Flail blow, the ball keeps circling you for 4 seconds, 50% damage each turn, even while you hold Ward. Flail waits until the ball is back."]],
	"clheads": ["Many Heads", "cleric", "mainhand", "windcutter", ["Each blow you take adds a ball to your flail for 8 seconds, up to 4. Each added ball deals 8% of Flail's damage."]],
	"clmarch": ["Forced March", "cleric", "mainhand", "windcutter", ["Every Flail blow carries you up to 4m to the nearest enemy. Each blow in a row is 8% faster, up to 40%. 2 seconds without a hit end the row."]],
	"clbrittle": ["Brittle Light", "cleric", "gloves", "theburr", ["When Ward breaks, the shards fly at every enemy within 6m and deal 300% of the damage Ward stopped."]],
	"clverdict": ["Iron Verdict", "cleric", "helm", "unbowed", ["Each blow Ward stops brings Judgement back 1 second sooner."]],
	"glold": ["Old Favourite", "gladiator", "mainhand", "windcutter", ["The crowd throws only tridents. Your trident deals 300% damage and stays stuck for 8 seconds, and walking within 1.5m picks the trident up to throw again."]],
	"glhaul": ["Heavy Haul", "gladiator", "mainhand", "windcutter", ["The crowd throws you a Net every second time. You keep hold of the Net for 5 seconds and drag the caught enemies behind you, for 40% damage every 0.5 seconds. Bosses and large enemies take the damage but are not dragged."]],
	"gldeath": ["To the Death", "gladiator", "mainhand", "windcutter", ["The crowd throws you a Spiked Chain every second time. The Spiked Chain ties the strongest enemy hit to you for 8 seconds: the enemy stays within 4m and takes 75% more damage. Bosses take the damage but are not held."]],
	"gluproar": ["Uproar", "gladiator", "mainhand", "windcutter", ["HOLD at full favor: the whole crowd throws spears at enemies within 6m for 4 seconds, 5 spears a second for 80% damage each. The crowd throws you no other weapons."]],
	"gllaurel": ["Laurel Wreath", "gladiator", "helm", "unbowed", ["Every hit is stylish until an enemy hits you. 5 seconds after an enemy hits you, every hit is stylish again."]],
	"glsand": ["Sand Sandals", "gladiator", "boots", "pivot", ["Your roll kicks sand at enemies within 2.5m: for 2 seconds, blinded enemies miss 50% of attacks and your hits on blinded enemies are stylish. Bosses miss 25%."]],
	"glsash": ["Lucky Sash", "gladiator", "belt", "bloodprice", ["A blow that would kill you breaks the weapon from the crowd you carry instead, and leaves you with 30% of your life."]],
	"cabear": ["Bear Hug", "cannoneer", "mainhand", "windcutter", ["Keep HOLDING to carry the lit Barrel in your arms for up to 3 seconds. Each second carried adds 100% to the Barrel's damage."]],
	"caleaky": ["Leaky Keg", "cannoneer", "mainhand", "windcutter", ["Your Barrels leak a 10m powder trail behind you. Your next Cannonball lights the trail for 150% damage to every enemy on the powder."]],
	"camouth": ["Big Mouth", "cannoneer", "mainhand", "windcutter", ["HOLD loads a Barrel into the cannon: your next Cannonball fires the Barrel up to 10m and explodes for 250% damage within 3m."]],
	"caswivel": ["Swivel Gun", "cannoneer", "mainhand", "windcutter", ["The recoil of your 2nd Cannonball spins you all the way round: the gun hits every enemy within 2.2m for 200% damage."]],
	"caghost": ["Ghost Ship", "cannoneer", "mainhand", "windcutter", ["Broadside is fired by a ghost ship: 8 cannons in a row tear up a strip 12m long and 4m wide for 400% damage."]],
	"canine": ["Ninepins", "cannoneer", "mainhand", "windcutter", ["Cannonballs roll 12m through every enemy instead of exploding, and deal 25% more damage for each enemy hit, up to 200%."]],
	"camatch": ["Slow Match", "cannoneer", "ring", "glaziersring", ["Your Barrels have no fuse and wait for 20 seconds. Your roll sets off every Barrel at once for 30% more damage."]],
	"cacoat": ["Scorched Coat", "cannoneer", "chest", "anvilheart", ["Each of your own explosions within 3m of you gives you 8% of your maximum life as Barrier for 5 seconds."]],
}


static func has(id: String) -> bool:
	return ON and ALL.has(id)


static func of(cls: String) -> Array:
	return ALL.keys().filter(func(id): return ALL[id][1] == cls)


## The defs laid among the game's, and their pictures on its sheet (loot.gd _ready).
static func install(L) -> void:
	if not ON or L == null or L._uniques.is_empty():
		return
	var defs: Dictionary = L._uniques["defs"]
	for id in ALL:
		var U: Array = ALL[id]
		if defs.has(id) or not defs.has(U[3]):
			continue
		defs[id] = (defs[U[3]] as Dictionary).duplicate(true)
		defs[id].merge({"name": U[0], "cls": U[1], "slot": U[2], "only": true, "rolled": [], "set": "newuniques", "udef": _udef(id), "bends": "hero"}, true)
	_pictures(L)


static func _udef(id: String):
	var U: Array = ALL[id]
	return null if U[2] == "mainhand" else ({"cleric": "armor", "gladiator": "armor", "cannoneer": "armor", "necromancer": "barrier"}.get(U[1], "dodge"))


## The pieces of `id` the game rolled on all its floors: those of the older one, made this one (loot.gd unique_pieces).
static func pieces_of(L, id: String) -> Array:
	var U: Array = ALL[id]
	var own: String = ATTR[U[1]]
	var all: Array = JSON.parse_string(FileAccess.get_file_as_string("%s/unique/%s.json" % [L.DIR, U[3]]))
	for it in all:
		for list in [it["mods"], it["imods"]] + (it["props"] as Array).map(func(p): return p["mods"]):
			for m in list:
				if ATTR_NAME.has(m[0]):
					m[0] = own
		it["has"] = (it["has"] as Array).map(func(k): return own if ATTR_NAME.has(k) else k)
		for lines in [it["implicit"], it["lines"]] + (it["props"] as Array).map(func(p): return p["lines"]):
			for i in (lines as Array).size():
				for a in ATTR_NAME.values():
					lines[i] = str(lines[i]).replace(a, ATTR_NAME[own])
		# (an amulet of theirs gives as much as a good rare one too)
		if U[2] == "amulet" or U[2] == "ring":
			_plain(it)
		# (and a pair of gloves, near so: a good rare pair is quick and sharp)
		if U[2] == "gloves":
			_plain(it, 0.6)
		if U[2] == "mainhand":
			_plain(it)
			var K: Array = L.SixArms.KINDS[L.SixArms.FROM[U[1]][1][0]][1]
			it["base"] = K[clampi((L.SixArms.BASES[it["kind"]] as Array).find(str(it["base"])), 0, 2)]
			it["kind"] = L.SixArms.FROM[U[1]][1][0]
			it["hands"] = 1 if L.SixArms.SAID.has(it["kind"]) else 2
		it.merge({"name": U[0], "icon": "u:" + id, "unique": id, "ucls": U[1], "only": true, "uroll": {}, "does": (U[4] as Array).duplicate(), "price": null, "udef": _udef(id)}, true)
		it.erase("uicon")
	return all


## A UNIQUE WEAPON OF THEIRS IS AS HARD A WEAPON AS A GOOD RARE ONE of its level, before what it does besides (measured, tools/new_uniques_strength.py: with the older ones' two lines it fell a fifth
## short, and what it does had that to make good first): half as much again of its damage line, and so many lines as a rare one has: quicker, or harder where it is quick already, and sharper.
static func _plain(it: Dictionary, k := 1.0) -> void:
	_harder(it)
	if it["props"].any(func(p): return p["mods"][0][0] == "atkSpeed"):
		var hard := 8 + roundi(0.6 * float(it["floor"]))
		it["props"].append({"mods": [["dmgPct", hard]], "lines": ["+%d%% Damage" % hard]})
	else:
		var quick := roundi(k * (5.0 + 0.45 * float(it["floor"])))
		it["props"].append({"mods": [["atkSpeed", quick]], "lines": ["+%d%% Attack Speed" % quick]})
	if not it["props"].any(func(p): return p["mods"][0][0] == "critChance"):
		var sharp := roundi(k * (2.0 + 0.35 * float(it["floor"])))
		it["props"].append({"mods": [["critChance", sharp]], "lines": ["+%d%% Critical Chance" % sharp]})
	_written(it)


static func _harder(it: Dictionary) -> void:
	for p in it["props"]:
		for m in p["mods"]:
			if m[0] == "dmgPct":
				m[1] = roundi(float(m[1]) * 1.6)
				p["lines"] = ["+%d%% Damage" % m[1]]


## (what it gives in all, told anew from its lines)
static func _written(it: Dictionary) -> void:
	it["mods"] = (it["imods"] as Array).duplicate(true)
	it["lines"] = []
	for p in it["props"]:
		it["mods"].append_array((p["mods"] as Array).duplicate(true))
		it["lines"].append_array(p["lines"])
	it["affixes"] = (it["props"] as Array).size()
	it["has"] = (it["props"] as Array).map(func(p): return p["mods"][0][0])


# --- their pictures ---

const SHEET := "res://assets/loot/new_uniques.png"
## (each sheet: a row of 40, and under it a row of 56; the first three heroes' and the last three's: tools/last_uniques_icons.ts)
const SHEETS := [[SHEET, ["assassin", "spellslinger", "cleric"]], ["res://assets/loot/last_uniques.png", ["gladiator", "cannoneer", "necromancer"]]]
const SMALL := 40
const LARGE := 56
static var _large := {}


static func _on_sheet(q: Array) -> Array:
	return ALL.keys().filter(func(id): return q[1].has(ALL[id][1]))


static func _pictures(L) -> void:
	if L.sheet == null or L.pics.has("u:" + ALL.keys()[0]) or not ResourceLoader.exists(SHEET):
		return
	for q in SHEETS:
		if not ResourceLoader.exists(q[0]):
			continue
		var src: Image = L.SixArms._rgba(L.sheet)
		var more: Image = L.SixArms._rgba(load(q[0]))
		var top := src.get_height() + 1
		var img := Image.create(maxi(src.get_width(), more.get_width()), top + SMALL, false, Image.FORMAT_RGBA8)
		img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
		img.blit_rect(more, Rect2i(0, 0, more.get_width(), SMALL), Vector2i(0, top))
		var i := 0
		for id in _on_sheet(q):
			L.pics["u:" + id] = {"rect": Rect2(i * SMALL, top, SMALL, SMALL), "anchor": Vector2(SMALL, SMALL) / 2.0}
			i += 1
		L.sheet = ImageTexture.create_from_image(img)


## [the sheet, its place] of a piece in the new menus' size (items_anew.gd large); [] not one of these.
static func large(key: String) -> Array:
	if not ON:
		return []
	for q in SHEETS:
		var i: int = _on_sheet(q).find(key.trim_prefix("u:"))
		if i < 0 or not ResourceLoader.exists(q[0]):
			continue
		# (kept in hand: let go of as soon as it is asked for, it would be drawn as a white square)
		if not _large.has(q[0]):
			_large[q[0]] = load(q[0])
		return [_large[q[0]], Rect2(i * LARGE, SMALL, LARGE, LARGE)]
	return []
