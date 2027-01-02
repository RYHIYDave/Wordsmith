## THE UNIQUES OF THE ASSASSIN, THE SPELLSLINGER AND THE CLERIC (the owner's picks of 2 January 2027; docs/audit/2027-01-02/queue/uniques_picked.md on
## the dispatcher's branch). They are uniques like all others: of the pool, from floor 2, as often, his own alone (loot.gd make_pool_unique); worn, they
## work through uniques.gd `wears`. Their numbers (damage, life, defence) are those of an older unique of the same kind (`of`), as the Demon's three have
## theirs (demon_talons.gd): so each is as strong a piece as that one at every level. What each does is its hero's own file:
## heroes/assassin_own.gd, heroes/spellslinger_own.gd, heroes/cleric_own.gd.
##   Their pictures: assets/loot/new_uniques.png (tools/new_uniques_icons.ts and .py), 40 dots a slot, and 56 in the new menus' size.
## OFF until the owner has seen their sheet: `--newuniques=1` turns them on for a run. Off, none of it is made: no piece, no picture, no rule.
## The check: check_new_uniques.gd, `--only=newuniques`.
extends RefCounted

static var ON := false

const ATTR := {"assassin": "dex", "spellslinger": "dex", "cleric": "str"}
const ATTR_NAME := {"str": "Strength", "dex": "Dexterity", "int": "Intelligence"}
## id: [name, hero, slot, whose numbers, what its card says]
const ALL := {
	"aspatience": ["Patience", "assassin", "mainhand", "ledgerofdebts", ["Stand still for 1 second and enemies cannot see you, for as long as you stand and for 2 seconds more. Your next Stab deals 300% damage and leaves 8 marks."]],
	"ascloak": ["Empty Cloak", "assassin", "mainhand", "restlesstome", ["Deathblow leaves your empty cloak standing for 3 seconds. Enemies you have not hit since attack the cloak, and every enemy that hits the cloak takes 3 marks. Bosses ignore the cloak."]],
	"asslow": ["Slow Knife", "assassin", "mainhand", "burningverse", ["Your marks last 12 seconds and bleed: each mark on an enemy deals 10% damage every second."]],
	"assheaths": ["Nine Sheaths", "assassin", "mainhand", "ledgerofdebts", ["Dagger Storm has no cooldown and no charge. Each enemy Deathblow kills loads 1 knife into your cloak, up to 9. Dagger Storm throws every loaded knife."]],
	"asshears": ["Shears", "assassin", "mainhand", "restlesstome", ["The 4th Stab of your combo also spends the marks on every enemy within 3m, for 60% damage each mark."]],
	"asbreath": ["Held Breath", "assassin", "amulet", "packcollar", ["After 1.5 seconds without attacking, your next Stab lands all 4 blows of the combo at once."]],
	"asmask": ["Jade Mask", "assassin", "helm", "afterimage", ["Enemies with 5 or more marks cannot see you from farther than 2m. Bosses can."]],
	"asink": ["Inkfoot", "assassin", "boots", "sprungheels", ["Your roll leaves a strip of shadow 1.5m wide for 5 seconds. Enemies standing in the shadow take 1 mark every second."]],
	"sssingle": ["Single Chamber", "spellslinger", "mainhand", "poachersbow", ["Your wands hold 1 shot. Every Quickdraw fires both wands for 400% damage, and you reload after every shot."]],
	"ssbeat": ["On the Beat", "spellslinger", "mainhand", "fan", ["TAP just as the last chamber fills: the reload ends at once, and your next 6 shots deal 50% more damage. Only your first TAP in a reload counts."]],
	"ssfist": ["Fistful", "spellslinger", "mainhand", "rainwalker", ["Scattershot fires every shot left in one blast, hitting every enemy within 4m in front of you for 90% damage a shot."]],
	"sscarousel": ["Carousel", "spellslinger", "mainhand", "rainwalker", ["Scattershot's shots circle you for 6 seconds instead of flying off, hitting every enemy touched for 50% damage. Up to 12 shots circle at once."]],
	"ssbank": ["Bank Shot", "spellslinger", "mainhand", "fan", ["Quickdraw bounces off walls up to 3 times and deals 50% more damage after each bounce. You aim at the best wall by yourself."]],
	"ssband": ["Bandolier", "spellslinger", "belt", "closecall", ["Each enemy Scattershot kills puts 1 shot back in the cylinder, and Scattershot fires the shot at once."]],
	"ssduster": ["Duster", "spellslinger", "chest", "featherweight", ["During Dance, your wands shoot every enemy missile within 6m out of the air."]],
	"ssbrim": ["Wide Brim", "spellslinger", "helm", "afterimage", ["Each hit you dodge loads 1 extra shot into your cylinder, up to 12 shots."]],
	"clreck": ["Reckoning", "cleric", "mainhand", "undertow", ["The flail's ball grows with every blow Ward stops. Your next 3rd Flail blow deals 200% of the stopped damage to every enemy hit. Ward's burst deals 60% damage only."]],
	"clcomet": ["Comet Chain", "cleric", "mainhand", "millstone", ["After the 3rd Flail blow, the ball keeps circling you for 4 seconds, 50% damage each turn, even while you hold Ward. Flail waits until the ball is back."]],
	"clheads": ["Many Heads", "cleric", "mainhand", "windcutter", ["Each blow you take adds a ball to your flail for 8 seconds, up to 4. Each added ball deals 30% of Flail's damage."]],
	"clmarch": ["Forced March", "cleric", "mainhand", "undertow", ["Every Flail blow carries you up to 4m to the nearest enemy. Each blow in a row is 8% faster, up to 40%. 2 seconds without a hit end the row."]],
	"clbrittle": ["Brittle Light", "cleric", "gloves", "theburr", ["When Ward breaks, the shards fly at every enemy within 6m and deal all the damage Ward stopped."]],
	"clverdict": ["Iron Verdict", "cleric", "helm", "unbowed", ["Each blow Ward stops brings Judgement back 1 second sooner."]],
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
	return null if U[2] == "mainhand" else ("armor" if U[1] == "cleric" else "dodge")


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
		if U[2] == "mainhand":
			var K: Array = L.SixArms.KINDS[L.SixArms.FROM[U[1]][1][0]][1]
			it["base"] = K[clampi((L.SixArms.BASES[it["kind"]] as Array).find(str(it["base"])), 0, 2)]
			it["kind"] = L.SixArms.FROM[U[1]][1][0]
			it["hands"] = 1 if L.SixArms.SAID.has(it["kind"]) else 2
		it.merge({"name": U[0], "icon": "u:" + id, "unique": id, "ucls": U[1], "only": true, "uroll": {}, "does": (U[4] as Array).duplicate(), "price": null, "udef": _udef(id)}, true)
		it.erase("uicon")
	return all


# --- their pictures ---

const SHEET := "res://assets/loot/new_uniques.png"
## (the sheet: a row of 40, and under it a row of 56)
const SMALL := 40
const LARGE := 56


static func _pictures(L) -> void:
	if L.sheet == null or L.pics.has("u:" + ALL.keys()[0]) or not ResourceLoader.exists(SHEET):
		return
	var src: Image = L.SixArms._rgba(L.sheet)
	var more: Image = L.SixArms._rgba(load(SHEET))
	var top := src.get_height() + 1
	var img := Image.create(maxi(src.get_width(), more.get_width()), top + SMALL, false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
	img.blit_rect(more, Rect2i(0, 0, more.get_width(), SMALL), Vector2i(0, top))
	var i := 0
	for id in ALL:
		L.pics["u:" + id] = {"rect": Rect2(i * SMALL, top, SMALL, SMALL), "anchor": Vector2(SMALL, SMALL) / 2.0}
		i += 1
	L.sheet = ImageTexture.create_from_image(img)


## [the sheet, its place] of a piece in the new menus' size (items_anew.gd large); [] not one of these.
static func large(key: String) -> Array:
	var i: int = ALL.keys().find(key.trim_prefix("u:"))
	if not ON or i < 0 or not ResourceLoader.exists(SHEET):
		return []
	return [load(SHEET), Rect2(i * LARGE, SMALL, LARGE, LARGE)]
