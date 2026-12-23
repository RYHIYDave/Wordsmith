## THE TINKERER PAINTED ANEW (src/art/tinkerer_anew.ts), the one switch that changes her wholly: every group of her pictures (her own wrench and the
## six unique ones, in a dungeon and in town), so the figure on the GEAR page too, and her class card; her Golem and her machines. OFF till his yes;
## `--tinkereranew=1` turns it on for a run (main.gd). The pictures, beside today's, laid out as today's: tools/tinkerer_anew_bake.sh.
extends RefCounted

static var ON := false
const DIR := "res://assets/heroes_anew"


## Whether a hero's group of pictures (baked_hero.gd; `cls`, of a group of several heroes, which) is hers.
static func hers(group: String, cls := "") -> bool:
	return ON and (group == "tinkerer" or group.begins_with("tinkerer-") or (group == "cards" and cls == "tinkerer"))


## The same group's name among her new ones (the class cards' new folder has the Mage's under `cards`).
static func group(g: String) -> String:
	return "cards-tinkerer" if g == "cards" else g


## A file of her Golem's or her machines' (`golem_wheel.json`, `golem_wheel-0.png`, `tinkerer_fx.json`), where it is read from.
static func file(f: String) -> String:
	return (DIR if ON else "res://assets/heroes") + "/" + f
