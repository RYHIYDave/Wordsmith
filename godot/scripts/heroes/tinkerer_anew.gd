## THE TINKERER PAINTED ANEW (src/art/tinkerer_anew.ts), the one switch that changes her wholly: every group of her pictures (her own wrench and the
## six unique ones, in a dungeon and in town), so the figure on the GEAR page too, and her class card, and her turrets, each a machine of its own. OFF till his yes;
## `--tinkereranew=1` turns it on for a run (main.gd). The pictures, beside today's, laid out as today's: tools/tinkerer_anew_bake.sh.
extends RefCounted

static var ON := false
## HER GOLEM on his old body painted anew (assets/heroes_anew/golem_wheel*): not shown, with her or without. He is to be made again from the ground up, how he
## looks and how he plays; till then he is today's.
static var GOLEM := false
const DIR := "res://assets/heroes_anew"


## Whether a hero's group of pictures (baked_hero.gd; `cls`, of a group of several heroes, which) is hers.
static func hers(group: String, cls := "") -> bool:
	return ON and (group == "tinkerer" or group.begins_with("tinkerer-") or (group == "cards" and cls == "tinkerer"))


## The same group's name among her new ones (the class cards' new folder has the Mage's under `cards`).
static func group(g: String) -> String:
	return "cards-tinkerer" if g == "cards" else g


## A file of her Golem's (today's: GOLEM) or her machines' (`golem_wheel.json`, `golem_wheel-0.png`, `tinkerer_fx.json`), where it is read from.
static func file(f: String) -> String:
	return (DIR if ON and (GOLEM or not f.begins_with("golem")) else "res://assets/heroes") + "/" + f
