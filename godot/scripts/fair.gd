## FAIR FLOORS: with one life, no fall may feel stolen. Behind FAIR_FLOORS, off; `--fair=1`.
##   THE LINE, held in one place (hero.gd _hurt_by, last, on the blow as it will land): no single blow of a monster or boss takes more
## than LINE of a whole hero of its floor (life and Barrier) without its words, nor more than WORDED with them; two of different
## enemies within TOGETHER seconds count as one. The hero it is weighed on is not the one struck but the floor's own (assets/fair.json:
## the level select's six for that floor, their life, Barrier, armour and resistances), whichever of the six it takes most from: so a
## hero come too early is still struck as hard as he should be. Only what is over the line changes. What a blow leaves on him
## (burning, poison) follows the blow. Floors 1 to 20; not the endless levels.
##   OWN: lines of their own, for the worst places of docs/audit/2026-12-23/one-life/how_deadly.md, words and all.
##   And there, how long a move is told or how long he rests, never how it looks:
##     floor 19: a knight's banner no longer raises the crossbows; two Crossbowmen at most in their aim at once (act3/kknight.gd, xbow.gd)
##     floor 13: neither of the pair begins a move whose blow would fall within APART of the other's (act2/scraper.gd, quill.gd)
##     floor 3: the Chained One rests WHIRL_REST after his whirl, on his own floor (chained.gd)
##     floor 6: the Unfinished's stomp told STOMP_SOONER sooner: he stands, his ring already on the floor, then lifts his foot
extends RefCounted

static var FAIR_FLOORS := false
const LINE := 0.45
const WORDED := 0.60
const TOGETHER := 0.4
const OWN := {"kknight:cleave": 0.25, "quill:stab": 0.35, "queen:rake": 0.30, "queen:home": 0.10}
const APART := 0.5
const WHIRL_REST := 1.5
const STOMP_SOONER := 0.5
const SHOTS_AT_ONCE := 2

const Shuffle := preload("res://scripts/shuffle_visit.gd")

static var _ref := {}
## (the blows of the last TOGETHER seconds: [clock, whose, the share it took])
static var _last: Array = []
## (for the measuring: each blow weighed, [{floor, kind, rank, move, base, total, after}]; null none kept)
static var book = null


static func on() -> bool:
	return FAIR_FLOORS


static func _floor(hero) -> int:
	var main = hero.monsters.main if hero.monsters != null and is_instance_valid(hero.monsters) else null
	if main == null or main.in_endless or main.practice or not str(main.place).begins_with("floor"):
		return 0
	return int(str(main.place).trim_prefix("floor"))


static func ref(f: int) -> Array:
	if _ref.is_empty():
		_ref = JSON.parse_string(FileAccess.get_file_as_string("res://assets/fair.json"))
	return _ref.get(str(f), [])


static func _through(r: Dictionary, el: String) -> float:
	match el:
		"phys":
			return 1.0 - float(r["cut"])
		"fire", "frost", "poison":
			return 1.0 - float(r[el]) / 100.0
	return 1.0 - float(r["light"]) / 100.0


## Whose blow and which of his moves: "kknight:cleave", "archer:rain".
static func move_of(hero, by) -> String:
	if by == null:
		return str(hero.blow_of) if str(hero.blow_of) != "" else "nobody"
	var kind := str(by.kind)
	if str(by.get("fear_move")) != "" and by.get("fear_move") != null:
		return "%s:%s" % [kind, by.fear_move]
	if str(hero.blow_of) != "":
		return str(hero.blow_of) if str(hero.blow_of).begins_with(kind) else "%s:%s" % [kind, hero.blow_of]
	var ai = by.get("h2")
	if ai != null and "act" in ai and ai.act is Dictionary and ai.act.has("i") and ai.has_method("acts"):
		return str(ai.acts()[int(ai.act["i"])]["id"])
	return "%s:blow" % kind


## What is left of a blow of `dmg` (all of it worked but his Barrier): `raw` as rolled, `parts` its elements ([el, share, harm] each),
## `worded` how many times harder its words and what they had left on him made it.
static func held(hero, src, raw: float, parts: Array, words: Array, worded: float, dmg: float) -> float:
	var f := _floor(hero)
	if f == 0 or str(hero.trap_by) != "" or dmg <= 0.0:
		return dmg
	var by = hero._blow_src(src)
	var landed := 0.0
	for p in parts:
		landed += float(p[2])
	if landed <= 0.0:
		return dmg
	var mult := dmg / landed
	var own_el := str(by.def.get("element", "phys")) if by != null and by.get("def") is Dictionary else str(parts[0][0])
	var pw: float = 1.0 + float(Shuffle.POWER_DMG) * (by.word_share("power") if by != null else 0.0)
	var base := 0.0
	var total := 0.0
	for r in ref(f):
		var t := 0.0
		for p in parts:
			t += raw * float(p[1]) * _through(r, str(p[0]))
		total = maxf(total, t * mult / float(r["whole"]))
		base = maxf(base, raw / pw * _through(r, own_el) * mult / maxf(0.01, worded) / float(r["whole"]))
	if total <= 0.0:
		return dmg
	var move := move_of(hero, by)
	var k := minf(1.0, minf(LINE / maxf(base, 1e-6), WORDED / total))
	if OWN.has(move):
		k = minf(k, float(OWN[move]) / total)
	# (two different enemies' within TOGETHER, as one)
	var who: int = int(by.get("id")) if by != null and by.get("id") != null else -1
	_last = _last.filter(func(q): return hero._clock - float(q[0]) <= TOGETHER and hero._clock >= float(q[0]))
	var others := 0.0
	for q in _last:
		if int(q[1]) != who:
			others += float(q[2])
	var alone := k
	if others > 0.0:
		k = minf(k, maxf(0.0, (LINE if words.is_empty() else WORDED) - others) / total)
	_last.append([hero._clock, who, total * k])
	if book is Array:
		var rank := "nobody's"
		if by != null:
			rank = "boss" if by.boss else ("champion" if by.champion else ("elite" if by.elite else ("minion" if not by.half.is_empty() else "")))
		var top: float = 1.0
		if by != null and float(by.last_roll) > 0.0:
			top = maxf(1.0, float(by.dmg_max) / float(by.last_roll))
		book.append({"f": f, "rank": rank, "move": move, "base": base * top, "total": total * top, "after": total * top * minf(1.0, minf(minf(LINE / (base * top), WORDED / (total * top)), float(OWN.get(move, 9.0)) / (total * top))), "with": k < alone, "words": words})
	return dmg * k if FAIR_FLOORS else dmg


# --- floor 13's pair -------------------------------------------------------------------------------------------------------------

## (when each of their moves' blows fall, seconds into it, first and last)
const FALLS := {"scraper:snap": [0.0, 0.0], "scraper:rush": [0.0, 0.6], "scraper:scour": [0.0, 0.7], "quill:stab": [0.0, 0.0], "quill:lines": [0.6, 1.3]}


## Whether `m` may begin act `a` now: its blows clear of what its partner has under way by APART. (Their ultimate is one thing of
## the two, told whole: not asked.)
static func apart(m, a: Dictionary, other) -> bool:
	if not FAIR_FLOORS or other == null or other.h2 == null or not other.h2.act is Dictionary or not FALLS.has(str(a["id"])):
		return true
	var b: Dictionary = other.h2.acts()[int(other.h2.act["i"])]
	if not FALLS.has(str(b["id"])):
		return true
	var ra: float = maxf(0.1, float(m.h2.fear_a(m, a, "rate")))
	var rb: float = maxf(0.1, float(other.h2.act.get("rate", 1.0)))
	var a0: float = (float(a["hit"]) + float(FALLS[a["id"]][0])) / ra
	var a1: float = (float(a["hit"]) + float(FALLS[a["id"]][1])) / ra
	var t: float = float(other.h2.act["t"])
	var b0: float = (float(b["hit"]) + float(FALLS[b["id"]][0]) - t) / rb
	var b1: float = (float(b["hit"]) + float(FALLS[b["id"]][1]) - t) / rb
	return b1 < 0.0 and a0 > APART + b1 or a0 > b1 + APART or a1 < b0 - APART
