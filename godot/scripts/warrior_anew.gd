## THE WARRIOR PAINTED ANEW (src/art/warrior_anew.ts), the one switch that changes him wholly: every group of his pictures (his great sword, axe,
## hammer and each unique weapon, in a dungeon and in town), so the figure on the GEAR page too, his class card, his scarf's ends, his thrown axe, and
## his three reflections of floor 18. OFF till his yes; `--warrioranew=1` turns it on for a run (main.gd). The pictures, beside today's:
## tools/warrior_anew_bake.mjs (assets/heroes/<group>-anew, assets/monsters/reflection*_anew), tools/warrior_anew_fx.ts (warrior_fx_anew).
extends RefCounted

const Moves := preload("res://scripts/warrior_moves.gd")

static var ON := false


## The group of pictures a hero's group is read from (baked_hero.gd; `cls`, of a group of several heroes, which).
static func group(g: String, cls := "") -> String:
	# (THE WARRIOR MOVES ANEW, its own switch: his great sword's groups, painted anew too)
	if Moves.ON and g in Moves.SWORDS:
		return g + "-moves"
	return g + "-anew" if ON and (g == "warrior" or g.begins_with("warrior-") or (g == "cards" and cls == "warrior")) else g


## The file a monster's figure is read from (baked_figure.gd): his reflections of floor 18; and the Ranger's, the Mage's and the Brawler's, each with its
## own hero's switch (hero.gd RANGER_ANEW, baked_hero.gd MAGE_ANEW; read as it is asked for: those scripts read this one).
static func figure(f: String) -> String:
	if not f.begins_with("reflection"):
		return f
	var anew := false
	match f:
		"reflection", "reflection_6", "reflection_7":
			anew = ON
		"reflection_1":
			anew = load("res://scripts/hero.gd").RANGER_ANEW
		"reflection_2":
			anew = load("res://scripts/baked_hero.gd").MAGE_ANEW
		"reflection_5":
			anew = load("res://scripts/baked_hero.gd").BRAWLER_ANEW
		"reflection_4":
			anew = load("res://scripts/heroes/tinkerer_anew.gd").ON
	return f + "_anew" if anew else f


## The thrown axe's pictures (heroes/warrior_arms_look.gd).
static func fx() -> String:
	return "warrior_fx_anew" if ON else "warrior_fx"
