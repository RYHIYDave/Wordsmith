## THE CLERIC'S OWN UNIQUES (heroes/new_uniques.gd: what each is and says): four flails, gloves, a helmet. Made by her kit (heroes/cleric.gd `own_u`); it does
## nothing while none of them is worn. Every number of theirs stands in N.
##   RECKONING      what her ward stops goes into the ball (`ball`) as well as into the ward's burst; her next third blow gives it out, to everybody it strikes, and it is spent.
##   COMET CHAIN    after the third blow the ball goes on round her (`comet`, seconds left), over her ward too; Flail waits till it is back. Judgement takes it back.
##   MANY HEADS     a blow she takes is a ball more on the chain (`heads`: seconds left of each); each strikes right behind the first (`strikes_again`).
##   FORCED MARCH   each blow carries her to the nearest one (`marches`), and each in a row is quicker (`row`).
##   BRITTLE LIGHT  her ward broken: everybody near has three times what it had stopped (`shards`).
##   IRON VERDICT   a blow her ward stops, and Judgement is a second nearer.
## What of it is seen: heroes/cleric_own_look.gd.
extends RefCounted

const N := {"reck": 4.0,
	"comet": 4.0, "turn": 0.4, "comet_r": 2.7, "comet_dmg": 0.5,
	"heads_secs": 8.0, "heads": 4, "head": 0.08, "head_after": 0.06,
	"march": 4.0, "each": 0.08, "most": 0.4, "row": 2.0,
	"shard_r": 6.0, "shard": 3.0, "sooner": 1.0}

var k   # heroes/cleric.gd (first/cleric_kit.gd)
var h
var ball := 0.0
## (what this third blow gives out, its echo and FINISHER's again of it too)
var _gives := 0.0
var comet := 0.0
## (how long it has been out; how far round it is, a full round 1.0)
var comet_t := 0.0
var _bite := 0.0
var heads: Array = []
var row := 0
var _row_t := 0.0
## (MARCH: the way she goes there: {from, to, t, secs}; {} she does not)
var stride := {}
var count := {"reck": 0, "turns": 0, "heads": 0, "marched": 0.0, "shards": 0, "sooner": 0}


func _init(kit) -> void:
	k = kit
	h = kit.h


func wears(id: String) -> bool:
	return h.uniques != null and not h.uniques.worn.is_empty() and h.uniques.wears(id)


func step(dt: float) -> void:
	for i in heads.size():
		heads[i] = float(heads[i]) - dt
	heads = heads.filter(func(t): return float(t) > 0.0)
	_row_t = maxf(0.0, _row_t - dt)
	if _row_t <= 0.0:
		row = 0
	if ball > 0.0 and not wears("clreck"):
		ball = 0.0
	if comet > 0.0:
		_rounds(dt)
	if not stride.is_empty():
		stride["t"] = float(stride["t"]) + dt
		if k.attack.is_empty() or float(stride["t"]) >= float(stride["secs"]):
			stride = {}


# --- RECKONING ---

## (catches) A blow her ward has stopped.
func stopped(raw: float) -> void:
	if wears("clreck"):
		ball = minf(k.holds_most(), ball + raw)
	if wears("clverdict") and k.charges[2] < k.max_charges[2] and float(k.cd[2]) < 999.0:
		k.cd[2] = maxf(0.01, float(k.cd[2]) - float(N["sooner"]))
		count["sooner"] += 1
		k._say({"t": "clSooner"})


## What of the stopped damage a blow of hers gives out besides, as a share of her attack damage.
func reckons(b: int, first: bool) -> float:
	if b != 2:
		return 0.0
	if first:
		_gives = ball * float(N["reck"]) / maxf(1.0, h.avg_hit(0, 1.0)) if wears("clreck") else 0.0
		if _gives > 0.0:
			count["reck"] += 1
			k._say({"t": "clReck", "x": h.world.x, "y": h.world.y, "k": ball / maxf(1.0, k.holds_most())})
		ball = 0.0
	return _gives


# --- COMET CHAIN ---

func goes_out() -> void:
	if wears("clcomet"):
		comet = float(N["comet"]) * float(h.loadout.r(0)["last"])
		comet_t = 0.0
		_bite = float(N["turn"]) * 0.5


func _rounds(dt: float) -> void:
	if k.holding() or not wears("clcomet") or not h.alive:
		comet = 0.0
		return
	comet -= dt
	comet_t += dt
	_bite -= dt
	if _bite > 0.0:
		return
	_bite += float(N["turn"])
	count["turns"] += 1
	var hits := 0
	var r: float = (float(N["comet_r"]) + (0.5 if h.has("clchain") else 0.0)) * float(h.loadout.r(0)["size"])
	for m in k.foes():
		if m.world.distance_to(h.world) <= r + m.r and h.monsters.friend_hurts(m) and h.monsters.friend_sees(h.world, m):
			h.hit_monster(m, 0, float(N["comet_dmg"]) * float(h.loadout.r(0)["count_dmg"]) * int(h.loadout.r(0)["count"]), hits > 0)
			hits += 1
	h._break_props(0, h.world, r)
	if hits > 0:
		k.snd("cl_round_hit", "hit", linear_to_db(0.3))


# --- MANY HEADS ---

## (uniques.gd struck) She has taken a blow.
func struck() -> void:
	if not wears("clheads"):
		return
	heads.append(float(N["heads_secs"]))
	if heads.size() > int(N["heads"]):
		heads.pop_front()
	count["heads"] += 1


func strikes_again(from: Vector2, way: Vector2, frac: float, n: int, reach: float, cos_: float) -> void:
	for j in heads.size():
		k._after(float(N["head_after"]) * (j + 1), func() -> void:
			if h.alive:
				# (a ball more strikes; what a blow of hers does besides, the first one has done)
				k.light_ball = true
				k.swing(0, from, way, frac * float(N["head"]), n + 1, true, reach, cos_)
				k.light_ball = false
				k._say({"t": "clHead", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "j": j, "r": reach}))


# --- FORCED MARCH ---

func pace_k() -> float:
	return 1.0 + minf(float(N["most"]), float(N["each"]) * row) if row > 0 and wears("clmarch") else 1.0


func hit_something() -> void:
	if wears("clmarch"):
		row += 1
		_row_t = float(N["row"])


## Whom she marches at: the nearest within reach of it; null nobody.
func marches_at():
	return k.near_to(h.world, float(N["march"]) + 1.0) if wears("clmarch") else null


## She goes there while she winds up: {} where he stands close already.
func marches(m, secs: float) -> Dictionary:
	var to: Vector2 = m.world - h.world
	var far: float = minf(float(N["march"]), to.length() - m.r - 1.0)
	if far < 0.9:
		return {}
	stride = {"t": 0.0, "secs": secs, "far": far}
	count["marched"] += far
	return {"v": to.normalized() * far, "t": secs, "left": secs}


# --- BRITTLE LIGHT ---

func shards(stored: float) -> void:
	if not wears("clbrittle") or stored <= 0.0:
		return
	var frac: float = float(N["shard"]) * stored / maxf(1.0, h.avg_hit(1, 1.0))
	var n := 0
	for m in k.foes():
		var d: float = m.world.distance_to(h.world)
		if d > float(N["shard_r"]) + m.r or not h.monsters.friend_hurts(m) or not h.monsters.friend_sees(h.world, m):
			continue
		k._say({"t": "clShard", "m": m, "x": h.world.x, "y": h.world.y, "secs": 0.08 + d * 0.03})
		k._after(0.08 + d * 0.03, func() -> void:
			if is_instance_valid(m) and not m.dead:
				h.hit_monster(m, 1, frac, n > 2))
		n += 1
	count["shards"] += n
	k.snd("cl_ward_broken", "", linear_to_db(1.0))
	h.kick(3.0)


func clear() -> void:
	ball = 0.0
	comet = 0.0
	heads.clear()
	row = 0
	stride = {}
