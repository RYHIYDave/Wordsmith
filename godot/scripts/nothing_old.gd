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
	"deer": ["act1/mountain_two", "MOUNTAIN_TWO_ANEW"], "qgolem": ["act1/mountain_two", "MOUNTAIN_TWO_ANEW"],
}
const HoldList := preload("res://scripts/hold_list.gd")


## Whether nothing of `kind`'s films of today is seen as he is now.
static func films(kind: String) -> bool:
	return FILMS.has(kind) and not HoldList.held(kind) and load("res://scripts/%s.gd" % FILMS[kind][0]).get(FILMS[kind][1]) == true


## Whether the place `where`, its look `look_name`, is painted anew: none of its old floor's stones are seen (main.gd _build).
static func place(where: String, look_name: String) -> bool:
	return load("res://scripts/prison_whole.gd").is_on(where) or ["town_anew", "camp_anew", "rim_anew", "jungle/troll_city"].any(func(f): return load("res://scripts/%s.gd" % f).here(where, look_name))
