## THE BRUTE REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”, the first of them; his words, 11 Dec
## 2026: “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”): the green troll sculpted as one body
## (art/brute2_sculpt.ts), the club over his shoulder and held in a real fist (his pick, 11 Dec 2026, “Over his shoulder
## (Recommended)”), painted truly from four sides (baked_figure.gd frame: a figure baked from four, never mirrored); his moves
## (art/brute2_moves.ts) on the game's own moments, his rampage's blows at 0.6 s and 35/30 s and its slam at 71/30 s
## (monster_moves.gd RAMPAGE). Baked by tools/godot_bake_brute2.ts into assets/monsters/brute4.* and its lists' names and paces into
## assets/monsters/brute4_lists.json. ON at his word (asked, 11 Dec 2026, whether to switch him on in his next phone build once he
## was in the game and checked there: “Yes, switch him on (Recommended)”); off, every brute drawn exactly as he had been. On, every brute that is no
## champion (the green troll; the red troll, a champion, is figure "guardian" and is not touched) is drawn as he is redrawn; nothing
## of what he does changes. He is drawn so only once he has every list the old brute has (`ready`): a list he lacks would leave
## him standing through his walk, or never falling.
extends RefCounted

static var BRUTE_REDRAW := true
## THE BRUTES' PACK LEADER, THE TROLL BANNERMAN (figure "chieftain", the brutes' leader on floors 3 and 4; not floor 9's Troll Chieftain, act1/warchief.gd),
## redrawn from the same troll, bigger, crowned in antlered bone, a war banner on his back (art/brute2_moves.ts CH_CLIPS; baked by
## CHIEF=1 tools/godot_bake_brute2.ts into assets/monsters/chief4.*). ON at his word: shown his films, 11 Dec 2026, asked whether
## he should go into his build, “Yes, put him in (Recommended)”.
static var LEADER_REDRAW := true
## THE RED TROLL REDRAWN (figure "guardian", a lair's champion on floors 1 to 5 and 7 to 10; the monsters plan of 15 Dec 2026, job 1a,
## at his pick of 15 Dec, “Yes, both (Recommended)”, and of 18 Dec, “The Guardian, as planned (Recommended)”): the same troll a
## third bigger, in iron, red, painted truly from four sides (art/brute2_*.ts, `guard`; baked by GUARD=1 tools/godot_bake_brute2.ts into
## assets/monsters/guardian4.*), his stand and walk at the rulebook's rates, his blows on the game's own moments (monster_moves.gd
## "guardian"). PICTURES FIRST: OFF until his yes; off, the red troll is drawn exactly as he was. Drawn so only once he has every
## list the old guardian has (`ready`).
static var GUARDIAN_REDRAW := true
## FORCE (the dispatcher's of 19 Dec 2026, after the measure, docs/art/THE_MEASURE.md on rules/force-measure: the live brute's slam
## lands soft on the hero, no hold, no throw; the Foreman's third sweep is the full set): THE RED TROLL REDRAWN'S BLOWS ANSWERED BY THE
## GAME, with the same calls the Foreman's third sweep uses (foreman.gd BLOWS "sweep3": held 0.1 s, kicked 5, knocked a heavy step,
## 0.6 tile, 12 game px), his charge bowling the hero back a tile (20 game px). Only with GUARDIAN_REDRAW on; off, the game is as it was.
const FORCE := {
	"swing": {"hold": 0.1, "kick": 5.0, "throw": 0.6},
	"slam": {"hold": 0.1, "kick": 5.0, "throw": 0.6},
	"charge": {"hold": 0.1, "kick": 5.0, "throw": 1.0},
}
## HIS SWING AT ITS THREE STRENGTHS (docs/art/ATTACK_STANDARD.md 4.6; art/brute2_moves.ts gdSwing): the hero thrown a fifth further at
## each step; held and kicked as at 1. 3 is the one drawn into the game (the owner's pick of 19 Dec 2026); the check sets it to read
## the others.
static var SWING_STRENGTH := 3
const SWING_THROW := [0.6, 0.72, 0.87]
## (the last of them landed, for the checks: which blow, how long held, how hard kicked, how far knocked, tiles)
static var last_force := {}
static var force_n := 0


## Whether this monster is the red troll redrawn, his blows answered (FORCE).
static func forceful(m) -> bool:
	return GUARDIAN_REDRAW and m != null and is_instance_valid(m) and m.get("art") != null and m.art.name == GUARD


## One of his blows has landed on the hero: held, the screen kicked, the hero knocked `way` (FORCE).
static func landed(m, hero, blow: String, way: Vector2) -> void:
	var F: Dictionary = FORCE[blow].duplicate()
	if blow == "swing":
		F["throw"] = SWING_THROW[clampi(SWING_STRENGTH, 1, 3) - 1]
	hero.kick(float(F["kick"]))
	if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
		m.mgr.fx.hold_for(float(F["hold"]))
	var w: Vector2 = way.normalized() if way.length() > 0.01 else -hero.face
	hero.knock(w, float(F["throw"]))
	last_force = {"blow": blow, "hold": float(F["hold"]), "kick": float(F["kick"]), "throw": float(F["throw"]), "from": hero.world}
	force_n += 1
## THE GREEN TROLL'S AND HIS LEADER'S LOIN-HIDE MENDED (the clip sweep of 15 Dec 2026, rows 3 and 4: from behind a rigid block out
## from one hip, his legs through it): tongues of hide all round the waist, kept off the legs (art/brute2_sculpt.ts kiltTongues;
## baked by KILT=1 into brute4k.*, chief4k.*). OFF until his yes: it can be told apart from today at the game's size, from behind.
static var KILT_MEND := false
## (for a check only: drawn so though he has not every list yet; what he lacks is shown as his stand)
static var PARTIAL_OK := false
## (the figure he is drawn from with the switch on)
const DRAWN := "brute4"
const LEADER := "chief4"
const GUARD := "guardian4"
const GUARD_NEEDS := ["idle", "walk", "attack", "die", "swing", "chargeWind", "charge", "chargeStop"]
## (the old figures' lists: godot/assets/monsters/lists.json "brute" and "chieftain")
const NEEDS := ["idle", "walk", "attack", "die", "chargeWind", "charge", "chargeStop"]
const LEADER_NEEDS := ["idle", "walk", "attack", "die", "swing"]

static var _lists := {}


## Whether a figure is one of these redrawn (monsters.gd: its lists read from here).
static func is_drawn(drawn: String) -> bool:
	return drawn == DRAWN or drawn == LEADER or drawn == GUARD or drawn == DRAWN + "k" or drawn == LEADER + "k"


## His lists as baked (<drawn>_lists.json): {sides, lists: [{name, fps}]}; null if he has not been baked.
static func lists_of(drawn := DRAWN) -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % drawn
	if not _lists.has(drawn) and preload("res://scripts/ink.gd").words_here(path):
		_lists[drawn] = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
	return _lists.get(drawn)


## Whether he has every list the old figure has.
static func ready(drawn := DRAWN) -> bool:
	var d = lists_of(drawn)
	if not (d is Dictionary) or not preload("res://scripts/ink.gd").words_here("res://assets/monsters/%s.json" % drawn):
		return false
	return missing(drawn).is_empty()


## What of the old figure's lists he has not yet (for the check).
static func missing(drawn := DRAWN) -> Array:
	var d = lists_of(drawn)
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	var needs: Array = GUARD_NEEDS if drawn == GUARD else (LEADER_NEEDS if drawn.begins_with(LEADER) else NEEDS)
	return needs.filter(func(n): return not have.has(n))


## The figure a monster is drawn from, the switches as they are (monsters.gd load_floor).
static func figure_of(figure: String) -> String:
	if GUARDIAN_REDRAW and figure == "guardian" and (ready(GUARD) or (PARTIAL_OK and lists_of(GUARD) is Dictionary)):
		return GUARD
	if BRUTE_REDRAW and figure == "brute" and (ready(DRAWN) or (PARTIAL_OK and lists_of(DRAWN) is Dictionary)):
		return DRAWN + "k" if KILT_MEND and ready(DRAWN + "k") else DRAWN
	if LEADER_REDRAW and figure == "chieftain" and (ready(LEADER) or (PARTIAL_OK and lists_of(LEADER) is Dictionary)):
		return LEADER + "k" if KILT_MEND and ready(LEADER + "k") else LEADER
	return figure
