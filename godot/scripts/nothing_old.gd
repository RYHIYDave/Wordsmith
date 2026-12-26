## NOTHING OLD IS FETCHED: what of yesterday's a new thing's switch, on, makes needless, said in one place, for whoever takes pictures in ahead of their use. Asked with
## a line where a sheet would be fetched. With the new things off every answer here is no, and all is fetched as ever. Nothing is lost by a wrong yes but time: a
## picture asked for all the same is taken in then and there, as it always could be (perils.gd _sheet).
##   What is fetched and never drawn, place by place: tools/nothing_old/run.sh (check_nothing_old.gd).
extends RefCounted

## THE FILMS OF HIS MOVES (perils.gd warm, hold_true: assets/fx): the kinds that lay and throw nothing of today's once their switch is on: [the script, its switch].
const FILMS := {
	"warchief": ["chief_anew", "CHIEF_ANEW"], "stoker": ["stoker_anew", "STOKER_ANEW"], "queen": ["act1/queen_anew", "QUEEN_ANEW"], "stag": ["stag_anew", "STAG_ANEW"],
	"chained": ["chained_anew", "CHAINED_FIGHT"], "amalgam": ["amalgam", "AMALGAM_GIANT"], "unfinished": ["act1/unfinished_fight", "UNFINISHED_FIGHT"],
	"gking": ["gking_anew", "GKING_ANEW"], "princess": ["princess_anew", "PRINCESS_ANEW"], "prince": ["prince_anew", "PRINCE_ANEW"], "ratking": ["act2/ratking_fight", "RATKING_FIGHT"],
	"physician": ["physician_fight", "PHYSICIAN_FIGHT"], "crier": ["act2/crier_fight", "CRIER_FIGHT"], "moth": ["act3/moth_anew", "MOTH_ANEW"], "warden": ["act1/warden_anew", "WARDEN_ANEW"],
	"footman": ["palace_guards", "PALACE_GUARDS_ANEW"], "pguard": ["palace_guards", "PALACE_GUARDS_ANEW"], "kknight": ["palace_guards", "PALACE_GUARDS_ANEW"],
	"orderly": ["city_two", "CITY_TWO_ANEW"], "bookwarden": ["city_two", "CITY_TWO_ANEW"],
	"firepot": ["small_trolls", "SMALL_TROLLS_ANEW"], "chanter": ["small_trolls", "SMALL_TROLLS_ANEW"],
	# (the lesser fleshmancer pours only fire, which is painted as it burns: none of his master's films is ever his, whatever is on; left as it was with the new things off)
	"minifm": ["anew", "NEW_FIGHTS"],
	"gqueen": ["act3/gqueen_fight", "GQUEEN_FIGHT"], "hshape": ["dancers_anew", "DANCERS_ANEW"], "rshade": ["dancers_anew", "DANCERS_ANEW"],
	"deer": ["act1/mountain_two", "MOUNTAIN_TWO_ANEW"], "qgolem": ["act1/mountain_two", "MOUNTAIN_TWO_ANEW"],
}
## THE BODIES OF THE CROWD (horde.gd _figure: its sheet asked for as a crowd draws near; and of those behind a rift, rift_figs.gd): the kinds that are dressed in new ones as they are made (crowd_looks.gd).
const BODIES := {
	"skeleton": ["act1/dead2", "DEAD_ANEW"], "wolf": ["act1/small_anew", "MOUNTAIN_SMALL_ANEW"], "deer": ["act1/mountain_two", "MOUNTAIN_TWO_ANEW"], "vulture": ["act1/small_anew", "MOUNTAIN_SMALL_ANEW"],
	"hushed": ["city_small", "CITY_SMALL_ANEW"], "rat": ["city_small", "CITY_SMALL_ANEW"], "fieldhand": ["city_small", "CITY_SMALL_ANEW"], "patient": ["city_small", "CITY_SMALL_ANEW"],
	"swan": ["palace_small", "PALACE_SMALL_ANEW"], "lady": ["palace_small", "PALACE_SMALL_ANEW"], "order": ["palace_small", "PALACE_SMALL_ANEW"],
	# (and the looks one of them changes to in his fight: monsters.gd look_to)
	"pguard_2": ["palace_guards", "PALACE_GUARDS_ANEW"], "pguard_3": ["palace_guards", "PALACE_GUARDS_ANEW"], "kknight_1": ["palace_guards", "PALACE_GUARDS_ANEW"],
	"dancer": ["dancers_anew", "DANCERS_ANEW"], "hshape": ["dancers_anew", "DANCERS_ANEW"],
}
## HIS BODY (baked_figure.gd `clear`): the figures whose new fight draws them itself, their own sprite hidden all the while.
const BODILESS := {"ratking": ["act2/ratking_fight", "RATKING_FIGHT"]}
const HoldList := preload("res://scripts/hold_list.gd")


## Whether nothing of `kind`'s films of today is seen as he is now.
static func films(kind: String) -> bool:
	return _on(FILMS, kind)


## Whether one of the crowd's `kind` wears a new body.
static func body(kind: String) -> bool:
	return _on(BODIES, kind)


static func bodiless(figure: String) -> bool:
	return _on(BODILESS, figure)


static func _on(of: Dictionary, kind: String) -> bool:
	return of.has(kind) and not HoldList.held(kind) and load("res://scripts/%s.gd" % of[kind][0]).get(of[kind][1]) == true


## Whether the place `where`, its look `look_name`, is painted anew: none of its old floor's stones are seen (main.gd _build).
static func place(where: String, look_name: String) -> bool:
	return load("res://scripts/prison_whole.gd").is_on(where) or ["town_anew", "camp_anew", "rim_anew", "jungle/troll_city"].any(func(f): return load("res://scripts/%s.gd" % f).here(where, look_name))
