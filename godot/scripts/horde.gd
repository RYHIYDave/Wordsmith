## THE HORDE (behind its switch HORDES, off; RUN turns it on, `--hordes=0` alone off): the way to the boss is a crowd. Beside a floor's packs,
## its RABBLE: small, weak, very many, each down at one ordinary blow (rabble.gd). This lays the floor's crowds along the way from its start to
## its boss, brings each in as he comes to it, gives each of them its place round him, sends them flying as they fall, and pays at the end.
##   HOW MANY: FLOORS. More and bigger floor by floor; past the last, as on the last. Floor 1 had one crowd of eight till 26 Dec 2026, his words:
##     “There’s not enough enemies in the first level”; now five of fourteen to twenty-two at once, all along its way.
##   WHO: FOLK, the smallest kind that lives on the floor.
##   WHERE FROM: out of the place (PLACE, `_spot`), never out of nothing: up out of the ground, out of the scree at the rock's foot, over the
##     lip of the drop, from under the trees, out of the hedges, out of the water, out of the corn, up from their beds, out of a pool of ink, out of the mirrors,
##     out of the dark of the floor; or round a corner he does not see past. With the game's own dust, splashes and breaks (`_breaks`).
##   A CROWD'S SHAPE (SHAPES, only where the place gives it: `_shapes`), never the same twice running:
##     stream   through one way in, thin, then thick, then thin
##     file     one behind another, breaking to both sides of him
##     ring     all round him at once, closing slowly and then all together
##     waves    from one side, and as he turns to them from the other
##     archers  waves, and three of the floor's own shooters behind them
##     caller   the fourth surge brings one who stands back and whistles the last ones up: he down, they do not come, and it is paid whole
##     sleepers they lie there already, and wake as he comes among them or strikes near them
##     bait     a few who run from him along his way, and lead him into the rest
##   HOW THEY STAND (`_seats`): FRONT at the most right at him, in a ring; the rest walk round him in wider rings, each with a place of its own.
##   ITS END PAYS: a burst of gold, at every second one a flask, now and then a piece of gear.
##   THE FLOOR'S SUM STAYS: SHARE of its packs' experience, gold and finds is taken from them (loot.gd `thin`, each one's xp) and given to
##     the rabble (a crumb each) and to the crowds' ends. On floors 3 and 4 some whole packs are taken off for it (TURNED).
##   THE SAME FOR ALL ON THE DAILY FLOOR: which kind, where, what shape, how many, by the visit's number (`_plan`).
##   KEPT (floor_keep.gd): a crowd half beaten comes back with what was left of it; what it paid stays paid.
##   A RIFT (rift_play.gd) OPEN: none begins, and one under way draws off and waits.
##   THE PHONE DECIDES HOW MANY AT ONCE (crowd_pace.gd): where its pictures come too slowly the next wave is smaller, and more waves come.
##   A BOSS'S ENTRANCE (scene_safe.gd): no more come, and those that stand give way as every other monster does.
##   WHAT IT COSTS: one of them thinks every fourth frame; the way to him is one map for all; one grid keeps them apart. NUMBERS.md
##     (docs/audit/2026-12-23/hordes/) has it measured.
extends RefCounted

static var HORDES := false

const Rabble := preload("res://scripts/rabble.gd")
const FreePlace := preload("res://scripts/free_place.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
const Looks := preload("res://scripts/crowd_looks.gd")
const Ink := preload("res://scripts/ink.gd")
const SceneSafe := preload("res://scripts/scene_safe.gd")
const Pace := preload("res://scripts/crowd_pace.gd")
const Iso := preload("res://scripts/iso.gd")
const Words := preload("res://scripts/words.gd")

## (floors from .. to: how many crowds; how many of one stand at once, least and most. In all WHOLE times that come, in five surges)
const FLOORS := [
	{"to": 1, "n": [5, 5], "size": [14, 22]},
	{"to": 5, "n": [5, 6], "size": [15, 30]},
	{"to": 10, "n": [5, 6], "size": [30, 50]},
	{"to": 15, "n": [5, 6], "size": [50, 70]},
	{"to": 99, "n": [5, 6], "size": [70, 100]},
]
## (each floor's lightest folk; an endless level's by the floor it is laid on)
const FOLK := {1: "skeleton", 2: "skeleton", 3: "skeleton", 4: "skeleton", 5: "skeleton", 6: "rubbling", 7: "vulture", 8: "rubbling", 9: "wolf",
	10: "leech", 11: "hushed", 12: "rat", 13: "fieldhand", 14: "patient", 15: "inkling", 16: "swan", 17: "dancer", 18: "lady", 19: "order", 20: "hshape"}
## (one brought in from another floor: what the game's own list of kinds says of it)
const DEFS := {"rubbling": {"name": "Rubbling", "life": 7.0, "dmgMin": 3.0, "dmgMax": 5.0, "speed": 2.0, "radius": 0.22, "range": 0.85, "cooldown": 1.0,
	"windup": 0.42, "xp": 3.0, "ranged": false, "size": "tiny"}}
## (the ways out of each floor's own place, the first the likeliest)
const PLACE := {1: ["ground", "corner"], 2: ["ground", "corner"], 3: ["ground", "corner"], 4: ["ground", "corner"], 5: ["ground", "corner"],
	6: ["scree"], 7: ["lip", "corner"], 8: ["scree"], 9: ["wood"], 10: ["water", "corner"], 11: ["corner"], 12: ["water", "corner"], 13: ["corn", "corner"],
	14: ["beds", "corner"], 15: ["ink", "corner"], 16: ["hedge", "corner"], 17: ["corner"], 18: ["mirror", "corner"], 19: ["corner"], 20: ["dark", "corner"]}
const COMES := {"bat": ["corner"], "dagger": ["corner"], "order": ["corner"]}
## (its shooters, for `archers`: the first of these that lives there)
const SHOOTERS := ["archer", "firepot", "cultist", "scribe", "xbow"]
## (how much room each keeps about it, tiles: a wolf is a long one)
const ROOM := {"jungle_finback": 1.15, "crawler": 1.5, "shore_eel": 0.95, "bat": 0.85, "dagger": 0.9, "devil": 0.95, "skeleton": 0.85, "wolf": 1.25, "vulture": 1.6, "rubbling": 0.7, "leech": 0.8, "rat": 0.85, "inkling": 0.8, "swan": 0.95, "hshape": 1.25, "lady": 1.05, "dancer": 1.15, "order": 1.05, "hushed": 0.95, "fieldhand": 1.05, "patient": 1.0}
## (its pace, tiles a second, where its kind's own is too slow or too quick for a crowd)
const GAIT := {"jungle_finback": 3.6, "crawler": 3.3, "shore_eel": 3.5, "bat": 3.8, "dagger": 3.4, "devil": 3.4, "rubbling": 3.4, "leech": 3.3, "hushed": 3.0, "patient": 2.9, "fieldhand": 3.0, "lady": 3.2, "order": 3.2, "hshape": 3.1, "vulture": 3.8,
	"inkling": 3.2, "swan": 3.3, "dancer": 3.4, "rat": 4.0, "skeleton": 3.6, "wolf": 3.8}
## (how many may stand right at him; the rings further out, tiles from him)
const FRONT := 8
## (THE LARGE ONES, the giant centipedes: at most so many of them within so many tiles of him; the others keep outside (centipede.gd) and come as those fall. While so many of them are there in all, another of the
## crowd comes in the next one's place, as strong as it: as many foes as ever)
const LARGE := {"crawler": {"most": 5, "within": 3.0, "about": 8, "else": "jungle_finback"}}
const RINGS := [2.6, 3.8, 5.0, 6.2]
## (floors whose packs are many and far off the way, or fell too many: this share of the plain ones is taken off, and comes as rabble)
const TURNED := {3: 0.9, 4: 0.9, 7: 0.6, 9: 0.85, 10: 0.7, 11: 0.6, 18: 0.6, 19: 0.9, 20: 0.9}
## (floors where he must fetch and open: fewer crowds; and how many times as many come in all as stand at once, where it is not WHOLE)
const FEWER := {3: 3, 4: 4, 5: 4, 11: 4}
const IN_ALL := {1: 2.0, 3: 2.0, 4: 2.2, 5: 2.2, 6: 2.7, 7: 1.7, 8: 2.2, 9: 2.1, 10: 1.8, 11: 3.7, 12: 2.6, 13: 2.4, 14: 2.2, 15: 2.1, 16: 2.2, 17: 2.4, 18: 2.5, 19: 2.4, 20: 2.1}
## (how hard they bite, floor by floor: set so that one who stands still in the thick of the biggest crowd has 14 seconds and more)
const BITE := {1: 0.7, 2: 0.9, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0, 7: 1.15, 8: 1.2, 9: 0.9, 10: 1.35, 11: 1.35, 12: 1.2, 13: 1.25, 14: 1.2, 15: 1.15, 18: 0.9, 19: 0.4}
const BITE_ELSE := 1.2
## (kinds with more than one figure: how many)
const FORMS := {"hushed": 3}
const SHARE := 0.3
## (its life and its blow, of a kind of 15 lives and 5 to 8 a blow made as strong as the floor's: whichever kind it is)
const LIFE := 2.2
const BLOW := [2.6, 4.2]
## (how many may be striking at once, and the least time between two blows begun)
const STRIKERS := 8
const GAP := 0.22
const TELLS := 3
## (seconds from one surge of a crowd to the next, if he does not mow it down sooner)
const SURGE := 5.0
## (between one crowd and the next at the least)
const QUIET := 3.5
const WHOLE := 3.0
## (most of a surge down, the next is heard, so long before it comes: a crowd is one fight that swells and falls; the quiet is between crowds)
const BREATH := 0.5
## (what is left of the fallen: how many pieces of one, how many on the floor at once, how long they lie and sink; how much of their own colour
## they keep, how flat; an ink man's stain: `leave`)
const LEFT := {"parts": 3, "many": 40, "full": 28, "lie": 1.5, "sink": 0.5, "pale": 0.5, "flat": 0.62, "stain": 0.34}
const GOLD := Color("#ffd27a")

## (A PLACE THAT SAYS IT ITSELF which crowds come, where, and out of what: {crowds: [...]}: junglefolk/way_folk.gd; {}: by the tables above)
var own := {}
## (a kind of the crowd with ways of its own; how large one is drawn that is larger elsewhere)
const OWN_ONE := {"jungle_finback": "res://scripts/junglefolk/finback.gd", "crawler": "res://scripts/junglefolk/centipede.gd"}
const WhoLives := preload("res://scripts/who_lives.gd")
## (its shooters' kind as who_lives.gd has it, "" none; null: the first of SHOOTERS that lives there)
var shoots = null
const WayFolk := preload("res://scripts/junglefolk/way_folk.gd")

var main
var mgr
var map
var depth := 1
## (how strong the floor is, how big its crowds: its own number; a level of the portal's, that level's: portal_run.gd)
var grade := 1
var crowds: Array = []
## (how many of them stand)
var n := 0
var beat := 0
var clock := 0.0
## (the horde's own dice, by the visit's number: never the game's running ones)
var dice := RandomNumberGenerator.new()
var _frame := 0
var _strikers := 0
var _next := 0.0
var _told := 0
var _heads := PackedInt32Array()
var _links := PackedInt32Array()
var _who: Array = []
var _ways := {}
var _ways_t := 0.0
var _fell: Array = []
var _resting: Array = []
var _bits: Array = []
var _under: Node2D = null
## (which places of a figure's last picture its pieces are: figure -> [front's, back's], each [Rect2 ...]; kept from floor to floor)
static var _cuts := {}
var _cry_t := 0.0
var _far := PackedInt32Array()
var _crumb := 1.0
var _quiet := 0.0
var _over := false
## (how many this phone may have at once: crowd_pace.gd)
var pace_of := Pace.new()
## (the shortest way from the floor's start to its boss, tile by tile)
var road := PackedInt32Array()
var _purse := {}
## (the places round him: {ring, a, r, ok, by})
var seats: Array = []
## (how many of them have floor under them now: a narrow place holds fewer)
var places := 99
var _turn := 0.0
var _breaks_t := 0.0
## (a rift is open: rift_play.gd)
var holds := false
## (for the checks: how many born, felled, the most at once, blows struck; where they came from)
var seen := {"born": 0, "felled": 0, "most": 0, "blows": 0, "best": 0, "gold": 0, "held": 0, "turned": 0, "from": {}}


## (for the checks) How each crowd went.
func told() -> Dictionary:
	var out := seen.duplicate()
	out["crowds"] = crowds.map(func(c): return "%s %d/%d %s %.0fs" % [c["shape"], c["fell"], c["size"], c["state"], float(c.get("took", -1.0))])
	return out


const Shore := preload("res://scripts/shore/ship_shore.gd")
var ashore := false
## The ways out of the place it is in.
func _here() -> Array:
	# (one who does not come up out of the ground: round the corner)
	if own.is_empty() and not crowds.is_empty() and COMES.has(str(crowds[0]["kind"])):
		return COMES[str(crowds[0]["kind"])]
	return ["wreck"] if ashore else PLACE[depth]


# --- laid with the floor ---

static func lay(main_, monsters, map_, seed: int) -> void:
	var h = new()
	h.main = main_
	h.mgr = monsters
	h.map = map_
	monsters.horde = h
	h._heads.resize(map_.w * map_.h)
	preload("res://scripts/crowd_bars.gd").over(monsters)
	h.depth = int(map_.depth)
	var as_n: int = main_.PortalRun.other_level(main_, h.depth)
	h.grade = as_n if as_n > 0 else h.depth
	var files: String = main_.files_of(main_.place) if WhoLives.ON else ""
	var kind: String = str(FOLK.get(h.depth, ""))
	if not WhoLives.row(files).is_empty():
		kind = WhoLives.crowd(files)
		h.shoots = WhoLives.shooter(files)
		if kind != "" and not monsters._defs.has(kind):
			monsters._defs[kind] = (WhoLives.kinds()[kind]["def"] as Dictionary).duplicate()
	h.own = WayFolk.crowds(main_)
	if not h.own.is_empty():
		kind = str(h.own["crowds"][0]["kind"])
	# (THE WAY TO THE LAST MOORING, off: ship's rats, out from behind the wrecks; its own packs all stay, and five crowds, not floor 3's
	# three: shore/ship_shore.gd WAY)
	h.ashore = Shore.files() == "mooring" and Shore.on() and main_.prison_anew is Object and main_.prison_anew.get_script() == Shore
	if h.ashore and not WhoLives.ON:
		kind = "rat"
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("horde %d %d" % [seed, h.depth])
	h.dice.seed = hash("horde comes %d %d" % [seed, h.depth])
	if kind != "" and not monsters._defs.has(kind) and DEFS.has(kind):
		monsters._defs[kind] = DEFS[kind].duplicate()
	if kind != "" and monsters._defs.has(kind):
		h._far = await Ahead.aside(h._flood.bind(map_.start))
		var xp: float = h._turn_packs(rng)
		await Ahead.breath("the packs turned")
		await Ahead.aside(h._plan.bind(kind, rng))
		# (THE WARP CHAMPIONS: no crowds; where they would have come, champions: warps_lay.gd)
		if main_.Warps.here == "champions":
			h.crowds = []
		h._purses(xp)
		h._make_seats(kind)


## Every tile's walk from `from`, in steps, by the rules of height; doors, shut or not, gone through.
func _flood(from: Vector2) -> PackedInt32Array:
	var w: int = map.w
	var f := PackedInt32Array()
	f.resize(w * int(map.h))
	f.fill(-1)
	var i0 := int(from.y) * w + int(from.x)
	f[i0] = 0
	var q := PackedInt32Array([i0])
	var steps: bool = not map.step.is_empty()
	# (what bars, chains or a word hold shut till he opens them is a way all the same)
	var gates := {}
	for d in map.doors:
		for i in d.get("way", []):
			gates[int(i)] = true
	var k := 0
	while k < q.size():
		var i := q[k]
		k += 1
		var st: int = map.step[i] if steps else 15
		for z in [[i - 1, 2], [i + 1, 1], [i - w, 8], [i + w, 4]]:
			var o: int = z[0]
			if o < 0 or o >= f.size() or f[o] >= 0:
				continue
			if map.walk[o] != 0 and (st & int(z[1])) != 0 or gates.has(o) or gates.has(i) and map.walk[o] != 0:
				f[o] = f[i] + 1
				q.append(o)
	return f


## (TURNED) Some of a floor's plain packs taken off whole: what they gave comes with the rabble. The experience taken.
func _turn_packs(rng: RandomNumberGenerator) -> float:
	var share := float(TURNED.get(depth, 0.0)) if own.is_empty() and not ashore else 0.0
	if share <= 0.0:
		return 0.0
	var packs := {}
	var plain := 0
	for m in mgr.list:
		var ok: bool = not m.boss and not m.elite and not m.champion and m.rarity == "" and m.words.is_empty() and m.carries.is_empty() and m.pack_id >= 0 \
			and not m.held_in and (m.stood if m.stood != "" else str(m.kind)) in ["skeleton", "archer", "bat", "cultist", "shade", "dagger", "brute", "boneward", "footman", "order", "xbow", "wolf", "firepot", "chanter", "deer", "leech", "drowned", "spawn", "watch", "hushed", "crawler", "vulture",
			"rshadow", "rshade", "hshape", "lady", "reflection", "qguard"]
		if not packs.has(m.pack_id):
			packs[m.pack_id] = [[], true]
		packs[m.pack_id][0].append(m)
		# (THE WARP CROWN: a pack that serves a royal stays, with its card: warps_lay.gd)
		if ok and main.Warps.here == "crown" and str(m.get("royal")) not in ["", "<null>"]:
			ok = false
		packs[m.pack_id][1] = packs[m.pack_id][1] and ok
		plain += 1 if ok else 0
	var ids: Array = packs.keys().filter(func(id): return packs[id][1])
	ids.sort()
	var want := plain * share
	var xp := 0.0
	var off := 0
	while off < want and not ids.is_empty():
		var id = ids.pop_at(rng.randi() % ids.size())
		for m in packs[id][0]:
			xp += m.xp
			off += 1
			mgr.take_off(m)
	seen["turned"] = off
	return xp


func _plan(kind: String, rng: RandomNumberGenerator) -> void:
	var boss = null
	for m in mgr.list:
		if m.boss or not own.is_empty() and m.kind == "warchief":
			boss = m
			break
	if boss == null:
		return
	var w: int = map.w
	# (his own tile, or the nearest to it one can walk to)
	var at := -1
	for r in 9:
		for y in range(-r, r + 1):
			for x in range(-r, r + 1):
				var i := (int(boss.world.y) + y) * w + int(boss.world.x) + x
				if at < 0 and i >= 0 and i < _far.size() and _far[i] >= 0:
					at = i
	if at < 0:
		# (no way to him by foot as the floor lies: the tower's last stair, the Fen's landing; else the nearest one can come to him)
		var to: Vector2 = boss.world
		if map.land is Dictionary and map.land.get("tower") is Dictionary:
			to = Vector2(float(map.land["tower"]["stair"]["x"]), float(map.land["tower"]["stair"]["y"]))
		elif map.landing is Dictionary:
			# (the Fen: its landing, from where he is carried over to the stone)
			to = Vector2(float(map.landing["x"]), float(map.landing["y"]))
		var bd := INF
		for i in _far.size():
			if _far[i] >= 0:
				var d := Vector2(i % w + 0.5, i / w + 0.5).distance_squared_to(to)
				if d < bd:
					bd = d
					at = i
	# (the shortest way, from the boss back)
	var way := PackedInt32Array([at])
	while _far[at] > 0:
		var was := at
		for o in [at - 1, at + 1, at - w, at + w]:
			if o >= 0 and o < _far.size() and _far[o] == _far[at] - 1 and (map.step.is_empty() or map.may_overlap(o % w, o / w, at % w, at / w) or _gated(o) or _gated(at)):
				at = o
				break
		if at == was:
			break
		way.append(at)
	way.reverse()
	road = way
	if not own.is_empty():
		for q in own["crowds"]:
			var c: Dictionary = q.duplicate(true)
			c.merge({"i": crowds.size(), "state": "wait", "births": [], "t": 0.0, "alive": 0, "fell": 0, "last": q["at"], "ran": false, "mouths": {}, "goes": false}, true)
			crowds.append(c)
		return
	var row: Dictionary = FLOORS.back()
	if not bool(main.in_endless):
		for r in FLOORS:
			if grade <= int(r["to"]):
				row = r
				break
	var many := mini(rng.randi_range(int(row["n"][0]), int(row["n"][1])), int(FEWER.get(depth, 99)) if not ashore else 5)
	print_verbose("HORDE floor %d: %d steps to its boss" % [depth, way.size()])
	var a := 16
	var b := way.size() - 28
	if b <= a:
		return
	if b - a < many * 8:
		many = maxi(1, (b - a) / 8)
	var last := ""
	for j in many:
		var mid: float = lerpf(a, b, 0.85 if many == 1 else (j + 0.5) / many)
		var span: float = float(b - a) / many * 0.3
		var best := -INF
		var spot := Vector2(way[int(mid)] % w + 0.5, way[int(mid)] / w + 0.5)
		for k in range(maxi(a, int(mid - span)), mini(b, int(mid + span)) + 1, maxi(1, int(span / 12.0))):
			# (not on the way itself, which cuts corners: the most open place a few steps from it, with the fewest of the packs about)
			var on := Vector2(way[k] % w + 0.5, way[k] / w + 0.5)
			for q in 10:
				var p := on + Vector2(rng.randi_range(-8, 8), rng.randi_range(-8, 8)) * (0.0 if q == 0 else 1.0)
				if not map.walkable(int(p.x), int(p.y)):
					continue
				var fp := _far[int(p.y) * w + int(p.x)]
				if fp < 0 or absi(fp - _far[way[k]]) > 14 or q > 0 and not mgr.sees(on, p):
					continue
				var open := _open(p) + rng.randf() * 6.0 - 6.0 * _packs(p)
				for c in crowds:
					if p.distance_to(c["at"]) < 13.0:
						open -= 200.0
				# (where the wreckers' row turns its heads there is quiet)
				if ashore and p.distance_to(Shore.QUIET) < 11.0:
					open -= 200.0
				if open > best:
					best = open
					spot = p
		var can: Array = _shapes(spot).filter(func(s): return s != last)
		var shape: String = can[rng.randi() % can.size()] if not can.is_empty() else "stream"
		last = shape
		# (they grow along the way: the last two are the biggest)
		var g := clampf((j + 0.6 * rng.randf()) / maxf(1.0, many - 1.0), 0.0, 1.0) if many > 1 else 0.0
		var most := roundi(lerpf(float(row["size"][0]), float(row["size"][1]), g))
		crowds.append({"i": j, "at": spot, "most": most, "size": roundi(most * (float(IN_ALL.get(depth, WHOLE)))), "shape": shape, "kind": kind,
			"state": "wait", "births": [], "t": 0.0, "alive": 0, "fell": 0, "last": spot, "ran": false, "mouths": {}, "goes": false})


func _gated(i: int) -> bool:
	for d in map.doors:
		if d.get("way", []).any(func(o): return int(o) == i):
			return true
	return false


## The shapes the place gives a crowd at `p`: a ring only where they can come out all round, sleepers where there is what to lie in.
func _shapes(p: Vector2) -> Array:
	var how: String = _here()[0]
	var out: Array = ["stream", "waves", "caller"]
	if depth == 1:
		return ["stream", "waves"]
	var round := 0
	if how != "corner":
		for k in 12:
			if not _spot(how, p, k * TAU / 12.0, 3.4, 9.5).is_empty():
				round += 1
	if round >= 6:
		out.append("ring")
	if how in ["wood", "corner", "corn", "water", "hedge"]:
		out.append("file")
	if how in ["scree", "beds"] and round >= 4:
		out.append("sleepers")
	if _shooter() != "":
		out.append("archers")
	if depth >= 3:
		out.append("bait")
	return out


func _shooter() -> String:
	if shoots != null:
		return shoots
	for k in SHOOTERS:
		if mgr._plain.has(k):
			return k
	return ""


## How much open floor lies about a place (of 13 by 13).
func _open(p: Vector2) -> float:
	var c := 0.0
	for y in range(-6, 7):
		for x in range(-6, 7):
			if map.walkable(int(p.x) + x, int(p.y) + y):
				c += 1.0
	# (what stands tall below a place on the screen stands before it: it wants open ground there)
	if _here()[0] in ["wood", "corn"]:
		for k in range(1, 8):
			for x in [-1, 0, 1]:
				if not map.walkable(int(p.x) + k + x, int(p.y) + k - x):
					c -= 9.0
	return c


## How many of the floor's packs lie about a place.
func _packs(p: Vector2) -> int:
	var c := 0
	for m in mgr.list:
		if absf(m.world.x - p.x) < 7.0 and absf(m.world.y - p.y) < 7.0:
			c += 1
	return c


## The packs' share taken, what each of the rabble and each crowd's end is worth; `xp`, what the packs taken off gave.
func _purses(xp: float) -> void:
	var born := 0
	for c in crowds:
		born += int(c["size"])
	if born == 0:
		return
	var share := 0.1 if xp > 0.0 else SHARE
	var sum := 0.0
	var plain := 0
	for m in mgr.list:
		if m.boss:
			continue
		sum += m.xp
		m.xp *= 1.0 - share
		if not m.elite and not m.champion:
			plain += 1
	_crumb = (sum * share + xp) / born
	main.loot.thin = 1.0 - share
	var k: float = (share * plain + int(seen["turned"])) / crowds.size()
	_purse = {"gold": k * 0.25 * 5.5 * maxi(1, grade), "item": k * 0.04, "orb": k * 0.06}


## (the checks' and the daily floor's proof: a line to each crowd)
func lines() -> Array:
	return crowds.map(func(c): return "crowd %d %s %s %d at once, %d in all, at %.1f %.1f" % [c["i"], c["kind"], c["shape"], c["most"], c["size"], c["at"].x, c["at"].y])


# --- kept (floor_keep.gd) ---

## Of each crowd he has come to: how many are down or gone, whether it is over.
func done() -> Array:
	return crowds.filter(func(c): return c["state"] != "wait" or int(c["fell"]) > 0).map(func(c): return [c["i"], c["fell"], 1 if c["state"] == "done" else 0])


func put_down(kept: Array) -> void:
	for q in kept:
		var i := int(q[0]) if q is Array else int(q)
		if i < 0 or i >= crowds.size():
			continue
		var c: Dictionary = crowds[i]
		if not q is Array or int(q[2]) == 1:
			c["state"] = "done"
			continue
		c["fell"] = clampi(int(q[1]), 0, int(c["size"]))
		if int(c["fell"]) >= int(c["size"]):
			c["state"] = "done"


# --- every frame, before any of them steps (monsters.gd _process) ---

func tick(dt: float) -> void:
	var hero = mgr.hero
	if hero == null or not is_instance_valid(hero):
		return
	clock += dt
	_frame += 1
	beat = _frame % Rabble.EVERY
	_told = 0
	_cry_t -= dt
	_breaks_t -= dt
	if not _fell.is_empty():
		_send_flying(hero)
	if not _resting.is_empty():
		for q in _resting:
			var m = q[0]
			mgr.list.erase(m)
			m.queue_free()
		_resting.clear()
	if not _bits.is_empty():
		_age(dt)
	if beat == 0:
		_sort_out()
	var up := _up_now()
	if up > 0 and not holds and not SceneSafe.on():
		pace_of.frame(up)
	else:
		pace_of.rests()
	if n > 0 or _busy():
		_turn += dt
		if beat == 1:
			_place_seats(hero)
		elif beat == 3:
			_fill_seats(hero)
	_ways_t -= dt
	if _ways_t <= 0.0:
		_ways_t = 0.25
		_ways.clear()
	if _frame % 8 == 0:
		holds = _rift_open()
	# (his fight with the boss is the boss's: no more come, and those that stand run)
	if _frame % 32 == 0 and not _over and (_boss_up() or SceneSafe.on()):
		_over = true
		for m in mgr.list:
			if is_instance_valid(m) and m.rabble and not m.dead:
				if not m.seen:
					gone(m)
				else:
					m.wake_up()
					m.runs = maxf(m.runs, 3.0)
		for c in crowds:
			c["births"] = []
	if holds or SceneSafe.on():
		return
	for c in crowds:
		if c["state"] == "wait" and not _over:
			# (one whose ground this is, `near`: he has set foot on it, and it is its turn, whoever is after him yet: those run)
			if beat == 1 and c.has("near") and hero.alive and hero.world.distance_to(c["at"]) < float(c["near"]) and (_busy() or clock > _quiet - QUIET + 2.5) and not _named(hero):
				_gives_way(hero)
				_begin(c, hero)
			elif beat == 1 and hero.alive and clock > _quiet - QUIET + 2.5 and not _busy() and not _named(hero):
				var d: float = hero.world.distance_to(c["at"])
				if d < 20.0:
					_figure(c["kind"])
					_cut_ahead(c["kind"])
				if str(c["shape"]) == "sleepers" and not c.has("lie") and d < 19.0:
					_lay_down(c, hero)
				# (come to it; or gone by it, by another side or while the one before was on: it finds him where he is, after a breath; a short one where the floor itself is short)
				if d < (4.0 if c.has("lie") else 5.5) and (d < 1.5 or mgr.sees(hero.world, c["at"])) or clock > _quiet - (QUIET - 1.0 if road.size() < 90 else 0.0) and _on(hero.world) >= _on(c["at"]) + 2 and _on(hero.world) < road.size() - 12:
					_begin(c, hero)
		elif c["state"] == "on":
			_run(c, dt, hero)


## (rift_play.gd: from the ripping till it is over)
func _rift_open() -> bool:
	var r = main.get("rift")
	return r != null and is_instance_valid(r) and str(r.phase) in ["ripping", "open", "chief", "sealing", "snapping"]


func _boss_up() -> bool:
	for m in mgr.list:
		if is_instance_valid(m) and m.boss and not m.dead and m.state != "sleep" and not m.waits:
			return true
	return false


## (What of a blow of one of the floor's own is left while a crowd is on him: he cannot step out of its way there. Measured: on floors 9
## and 19 it was they who felled him, not the crowd.) A boss's is whole, and so is everyone's when no crowd is on.
const OTHERS := 0.6
func others(m) -> float:
	return OTHERS if not m.rabble and not m.boss and _busy() else 1.0


## A fight with one of the floor's named (the Troll Chieftain, the Mist Wolf) is its own: no crowd starts into it.
func _named(hero) -> bool:
	for m in mgr.list:
		if is_instance_valid(m) and mgr.FETCH_AT.has(m.kind) and not m.dead and m.state != "sleep" and m.world.distance_to(hero.world) < 11.0:
			return true
	return false


## One crowd at a time.
func _busy() -> bool:
	for c in crowds:
		if c["state"] == "on":
			return true
	return false


## How many of the crowd that is on him are there, those still coming up too (they are drawn like the others).
func _up_now() -> int:
	for c in crowds:
		if c["state"] == "on":
			return int(c["alive"])
	return 0


## How far along the floor a place is, steps from its start.
func _on(p: Vector2) -> int:
	var i := int(p.y) * int(map.w) + int(p.x)
	return _far[i] if i >= 0 and i < _far.size() else -1


## Those that stand, by the tiles they stand on; how many are striking.
func _sort_out() -> void:
	_who.clear()
	_heads.fill(-1)
	_strikers = 0
	var w: int = map.w
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and not m.dead:
			if m.state == "windup":
				_strikers += 1
			if m.state != "rise" and m.state != "sleep":
				_who.append(m)
	n = _who.size()
	_links.resize(n)
	for k in n:
		var p: Vector2 = _who[k].world
		var i := int(p.y) * w + int(p.x)
		if i >= 0 and i < _heads.size():
			_links[k] = _heads[i]
			_heads[i] = k
	seen["most"] = maxi(int(seen["most"]), n)


# --- what is left of one ---

## THE DEAD ARE NOT TO BE TAKEN FOR THE LIVING: of one that has fallen two or three pieces stay, or he himself where his last picture is of one
## piece: flatter, half way to the colour of the ground they lie on, thrown on a little by the blow, under everyone who stands. They lie for a
## second and a half and sink away in half a second; more than LEFT.full on the floor, and the oldest sink at once; never
## more than LEFT.many. An ink man leaves a stain.
func leave(m) -> void:
	var art = Looks.art_of(m)
	if not m.seen or art == null or art.count(0, "die") == 0 or main._perils == null or not is_instance_valid(main._perils):
		return
	if _under == null or not is_instance_valid(_under):
		_under = Node2D.new()
		main._perils.get_parent().add_child(_under)
		_under.get_parent().move_child(_under, main._perils.get_index())
	var side: Array = art.side_of(m.face.x, m.face.y)
	var f: Dictionary = art.frame(m.face.x, m.face.y, "die", art.count(int(side[0]), "die") - 1)
	var stain: bool = PLACE.get(depth, [""])[0] == "ink"
	var k: float = float(f["scale"]) * m.look
	var flat := float(LEFT["flat"])
	var size: Vector2 = f["tex"].region.size
	var v: Vector2 = m.flung.get("v", Vector2.ZERO)
	var on := Iso.to_screen(v.x, v.y).normalized() * clampf(v.length() * 14.0, 0.0, 130.0)
	var pale: float = float(LEFT["stain"] if stain else LEFT["pale"])
	var at: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0.0, m._lift)
	# (the more lie already, the fewer of this one)
	var parts: Array = [Rect2(Vector2.ZERO, size)] if stain else _cut(art, f, "%s %d" % [Looks.tag(art), int(side[0])])
	parts = parts.slice(0, 3 if _bits.size() < 15 else 2 if _bits.size() < int(LEFT["full"]) else 1)
	for r: Rect2 in parts:
		var b := Sprite2D.new()
		var t := AtlasTexture.new()
		t.atlas = f["tex"].atlas
		t.region = Rect2(f["tex"].region.position + r.position, r.size)
		Looks.ink(m, b)
		Ink.wear(b, t)
		b.flip_h = f["flip"]
		b.scale = Vector2(k, k * flat)
		var x: float = size.x - r.position.x - r.size.x if f["flip"] else r.position.x
		var c: Vector2 = Vector2(f["offset"].x + x + r.size.x / 2.0, f["offset"].y + r.position.y + r.size.y / 2.0) * b.scale
		b.position = at + c
		b.self_modulate = Color(1, 1, 1, pale)
		_under.add_child(b)
		_bits.append([b, 0.0, Vector2.ZERO if stain else (on + c.normalized() * 22.0).rotated(randf_range(-0.3, 0.3)) * randf_range(0.6, 1.1), pale])
	seen["bits"] = maxi(int(seen.get("bits", 0)), _bits.size())


## ONE THAT LIES WHOLE AS IT FELL (junglefolk/centipede.gd: cut down where it stood, curled up on its side): its last picture `f`, a soft shade under all of it, a tone colder than who stands;
## `lies` seconds, then it sinks away as the others do.
func lies_whole(m, f: Dictionary, lies: float) -> void:
	if not m.seen or main._perils == null or not is_instance_valid(main._perils):
		return
	if _under == null or not is_instance_valid(_under):
		_under = Node2D.new()
		main._perils.get_parent().add_child(_under)
		_under.get_parent().move_child(_under, main._perils.get_index())
	var at: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0.0, m._lift)
	var under: Sprite2D = m.Look.shade(f, m.look)
	under.position += at
	_under.add_child(under)
	_under.move_child(under, 0)
	var b := Sprite2D.new()
	b.centered = false
	Looks.ink(m, b)
	Ink.wear(b, f["tex"])
	b.offset = f["offset"]
	b.scale = Vector2.ONE * float(f["scale"]) * m.look
	b.position = at
	b.self_modulate = m.Look.COLD
	_under.add_child(b)
	_bits.append([b, float(LEFT["lie"]) - lies, Vector2.ZERO, 1.0, under])
	seen["bits"] = maxi(int(seen.get("bits", 0)), _bits.size())


func _age(dt: float) -> void:
	var over: int = _bits.size() - int(LEFT["full"])
	var gone_now: int = _bits.size() - int(LEFT["many"])
	var lie := float(LEFT["lie"])
	var sink := float(LEFT["sink"])
	var keep: Array = []
	for k in _bits.size():
		var b: Array = _bits[k]
		if not is_instance_valid(b[0]):
			continue
		b[1] += dt
		if k < over:
			b[1] = maxf(b[1], lie)
			if k < gone_now:
				b[1] = lie + sink + 1.0
		var t: float = b[1]
		if t < 0.22:
			b[0].position += (b[2] as Vector2) * dt * (1.0 - t / 0.22)
		elif t > lie:
			var u := clampf((t - lie) / sink, 0.0, 1.0)
			b[0].self_modulate.a = float(b[3]) * (1.0 - u)
			if b.size() > 4 and is_instance_valid(b[4]):
				b[4].self_modulate.a = b[4].get_meta(&"dark") * (1.0 - u)
			b[0].position.y += 6.0 * dt / sink
		if t > lie + sink:
			b[0].queue_free()
			if b.size() > 4 and is_instance_valid(b[4]):
				b[4].queue_free()
		else:
			keep.append(b)
	_bits = keep


## The pieces of a last picture `f` that are kept, found by what is empty between them: its two or three largest; all of it where most of it is one.
func _cut(art, f: Dictionary, key: String) -> Array:
	if _cuts.has(key):
		return _cuts[key]
	var reg: Rect2 = f["tex"].region
	var all := Rect2(Vector2.ZERO, reg.size)
	_cuts[key] = [all]
	var t0 := Time.get_ticks_usec()
	# (a packed sheet's dots are places in a list: its colours looked up, of this one picture alone: ink.gd)
	var listed: bool = Ink.listed(f["tex"])
	var img: Image = Ink.image(f["tex"]) if listed else Looks.dots(f["tex"])
	seen["cut_ms"] = maxf(float(seen.get("cut_ms", 0.0)), snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1))
	if img == null or img.is_empty():
		return _cuts[key]
	var bits := BitMap.new()
	bits.create_from_image_alpha(img, 0.3)
	var found: Array = []
	var sum := 0.0
	var whole := Rect2()
	for g in bits.opaque_to_polygons(Rect2i(Vector2i.ZERO, Vector2i(reg.size)), 0.5):
		var box := Rect2(g[0], Vector2.ZERO)
		var area := 0.0
		for i in g.size():
			box = box.expand(g[i])
			area += g[i].cross(g[(i + 1) % g.size()]) / 2.0
		area = absf(area)
		sum += area
		whole = box if found.is_empty() else whole.merge(box)
		found.append([area, box])
	if found.is_empty():
		return _cuts[key]
	found.sort_custom(func(a, b): return a[0] > b[0])
	if found[0][0] >= sum * 0.5:
		_cuts[key] = [whole]
	else:
		_cuts[key] = found.slice(0, int(LEFT["parts"])).map(func(q): return q[1])
	return _cuts[key]


## (before a crowd comes, its pictures in hand: what is left of one found out then, not in the middle of the fight)
func _cut_ahead(kind: String) -> void:
	var art = _art(_plain(kind))
	if art.count(0, "die") == 0 or not art.whole() or PLACE.get(depth, [""])[0] == "ink":
		return
	for d in [Vector2(1, 1), Vector2(-1, -1)]:
		var side: Array = art.side_of(d.x, d.y)
		_cut(art, art.frame(d.x, d.y, "die", art.count(int(side[0]), "die") - 1), "%s %d" % [art.name, int(side[0])])


# --- the places round him ---

## FRONT at the most right at him; then RINGS, each with as many places as leave the ground seen between them.
func _make_seats(kind: String) -> void:
	seats.clear()
	var D: Dictionary = mgr._defs[kind]
	var room := float(ROOM.get(kind, 0.95))
	var r0 := maxf(1.05, (float(D["range"]) if not D["ranged"] else 1.2) * 0.8 + 0.3 + float(D["radius"]) - 0.32)
	var k0 := clampi(int(TAU * r0 / room), 4, FRONT)
	for k in k0:
		seats.append({"ring": 0, "a": k * TAU / k0, "r": r0, "ok": false, "by": null, "at": Vector2.ZERO})
	for j in RINGS.size():
		var r: float = maxf(float(RINGS[j]), r0 + room * 1.15 * (j + 1))
		var c := int(TAU * r / (room * 1.45))
		for k in c:
			seats.append({"ring": j + 1, "a": (k + 0.5 * (j % 2)) * TAU / c, "r": r, "ok": false, "by": null, "at": Vector2.ZERO})


## Where each place is now, and whether there is floor there; one whose holder is down or gone is free.
func _place_seats(hero) -> void:
	var w: int = map.w
	places = 0
	for s in seats:
		var ring: int = s["ring"]
		var a: float = float(s["a"]) + (0.0 if ring == 0 else _turn * (0.16 if ring % 2 == 1 else -0.12))
		var p: Vector2 = hero.world + Vector2(cos(a), sin(a)) * float(s["r"])
		s["at"] = p
		var i := int(p.y) * w + int(p.x)
		s["ok"] = i >= 0 and i < _far.size() and map.walk[i] != 0 and map.shut[i] == 0
		# (and only where one walks to him from it about as straight as it lies: not over the back of a shelf or a wall from him)
		if s["ok"] and i < mgr._flow.size():
			s["ok"] = mgr._flow[i] >= 0 and mgr._flow[i] <= (float(s["r"]) + 1.2) * 13.5
		if s["ok"]:
			places += 1
		var m = s["by"]
		if m != null and (not is_instance_valid(m) or m.dead or not s["ok"] or m.runs > 0.0 or m.state == "sleep" or m.world.distance_squared_to(p) > 90.0):
			if is_instance_valid(m):
				m.seat = {}
			s["by"] = null


## The free places filled from the inside out, each by the nearest that stands further out; a few at a time.
func _fill_seats(hero) -> void:
	var waiting: Array = []
	for m in _who:
		if is_instance_valid(m) and not m.dead and m.runs <= 0.0 and m.holds_off == 0.0 and m.lead.is_empty() and m.world.distance_squared_to(hero.world) < 64.0:
			waiting.append(m)
	if waiting.is_empty():
		return
	var made := 0
	for s in seats:
		if s["by"] != null or not s["ok"]:
			continue
		var ring: int = s["ring"]
		var best = null
		var bd := 40.0
		for m in waiting:
			if not m.seat.is_empty() and int(m.seat["ring"]) <= ring or LARGE.has(m.kind) and not lets_near(m):
				continue
			var d: float = m.world.distance_squared_to(s["at"])
			if d < bd:
				bd = d
				best = m
		if best == null:
			continue
		if not best.seat.is_empty():
			best.seat["by"] = null
		best.seat = s
		s["by"] = best
		made += 1
		if made >= 8:
			return


# --- what one of them asks ---

## (LARGE) Who of them may be near him: the nearest, and who was let in stays so till it is a good way further off than another; asked once a frame.
var _let_in := {}
var _let_at := -1
func lets_near(m) -> bool:
	if _let_at != _frame:
		_let_at = _frame
		var by := {}
		for o in _who:
			if is_instance_valid(o) and not o.dead and LARGE.has(o.kind) and o.runs <= 0.0:
				if not by.has(o.kind):
					by[o.kind] = []
				by[o.kind].append([o.world.distance_to(mgr.hero.world) - (1.0 if _let_in.has(o.id) else 0.0), o.id])
		_let_in.clear()
		for k in by:
			by[k].sort()
			for q in (by[k] as Array).slice(0, int(LARGE[k]["most"])):
				_let_in[q[1]] = true
	return _let_in.has(m.id)


## (LARGE) The kind that comes now, where `kind` was to come.
func _instead(kind: String) -> String:
	if not LARGE.has(kind) or not mgr._defs.has(LARGE[kind]["else"]):
		return kind
	var there: int = mgr.list.filter(func(o): return is_instance_valid(o) and o.rabble and not o.dead and o.kind == kind).size()
	return LARGE[kind]["else"] if there >= int(LARGE[kind]["about"]) else kind


## Whether a sleeper out of sight is let be this frame.
func lets_lie(m) -> bool:
	return not m.seen and (m.id + _frame) % 6 != 0 and m.world.distance_squared_to(mgr.hero.world) > 121.0


## The way to him from where one stands: each tile's worked out once for all of them, a quarter of a second at a time.
func way(at: Vector2) -> Vector2:
	var i := int(at.y) * int(map.w) + int(at.x)
	var to = _ways.get(i)
	if to == null:
		var mid := Vector2(floorf(at.x) + 0.5, floorf(at.y) + 0.5)
		var d: Vector2 = mgr.flow_dir(mid)
		to = mid + Vector2(signf(roundf(d.x * 1.3)), signf(roundf(d.y * 1.3))) if d != Vector2.ZERO else Vector2.INF
		_ways[i] = to
	if to == Vector2.INF:
		return Vector2.ZERO
	return (to - at).normalized()


## How the ones beside it press on it: [which way, how deep the nearest stands in it, 0 to 1].
func push(m) -> Vector2:
	var out := Vector2.ZERO
	var p: Vector2 = m.world
	var w: int = map.w
	var x := int(p.x)
	var y := int(p.y)
	var need: float = m.room
	var far := 1 if need <= 1.3 else 2
	for j in range(maxi(0, y - far) * w, (y + far + 1) * w, w):
		for i in range(j + x - far, j + x + far + 1):
			if i < 0 or i >= _heads.size():
				continue
			var k := _heads[i]
			while k >= 0:
				var o = _who[k]
				k = _links[k]
				if o == m or not is_instance_valid(o):
					continue
				var d: Vector2 = p - o.world
				var l := d.length_squared()
				if l < need * need:
					l = sqrt(l)
					out += (d / l if l > 0.001 else Vector2.from_angle(randf() * TAU)) * (1.0 - l / need)
	return out


func may_strike() -> bool:
	if _strikers >= STRIKERS or clock < _next or holds:
		return false
	_strikers += 1
	_next = clock + GAP
	seen["blows"] = int(seen["blows"]) + 1
	return true


func may_tell() -> bool:
	_told += 1
	return _told <= TELLS


func pace(c: Dictionary) -> float:
	return 0.5 if not c.is_empty() and c["shape"] == "ring" and float(c["t"]) < 2.6 else 1.0


# --- one of them ---

func _figure(kind: String) -> void:
	var d := _plain(kind)
	# (one who comes in a new body: his old one is not asked for: nothing_old.gd)
	if d.is_empty() or preload("res://scripts/nothing_old.gd").body(kind):
		return
	_art(d).fetch()


func _art(d: Dictionary):
	var figure := str(d["figure"])
	if not mgr._figures.has(figure) and mgr.Junglefolk.is_one(figure):
		mgr._figures[figure] = mgr.Junglefolk.figure(figure)
	if not mgr._figures.has(figure) and mgr.Shorefolk.is_one(figure):
		mgr._figures[figure] = mgr.BakedFigure.new(mgr.Shorefolk.DIR, figure, mgr.Shorefolk.info(), false, true)
	if mgr.Shorefolk.is_one(figure) and not mgr._figures[figure].has_meta("own_ink"):
		mgr._figures[figure].set_meta("own_ink", mgr.Shorefolk.Ink.ink(mgr.Shorefolk.DIR, figure))
	if not mgr._figures.has(figure):
		if figure == "crawler":
			mgr._figures[figure] = mgr.Crawler.its_figure()
			return mgr._figures[figure]
		var drawn: String = mgr.redrawn(figure)
		if drawn != figure and not mgr._info.has(drawn):
			mgr._info[drawn] = mgr.redrawn_lists(drawn)
		mgr._figures[figure] = mgr.BakedFigure.new(mgr._figures_dir, drawn, mgr._info, false, true)
	return mgr._figures[figure]


func _plain(kind: String) -> Dictionary:
	if not mgr._plain.has(kind):
		var fresh: Dictionary = mgr.fresh_plain(kind)
		if fresh.is_empty():
			return {}
		mgr._plain[kind] = fresh
	return mgr._plain[kind]


## (AS HARD AS IT WAS, who_lives.gd: a crowd that stands in for another, FOLK's, reaches as far and strikes as often as that one did)
var _as := {}
func _fights_as(kind: String) -> Dictionary:
	var was := str(FOLK.get(depth, ""))
	if shoots == null or kind == was or was == "" or ashore or not own.is_empty() or not WhoLives.kinds().has(was):
		return mgr._defs[kind]
	if not _as.has(kind):
		var D: Dictionary = (mgr._defs[kind] as Dictionary).duplicate()
		var O: Dictionary = WhoLives.kinds()[was]["def"]
		D["range"] = maxf(float(D["range"]), float(O["range"]) + float(O["radius"]) - float(D["radius"]))
		for k in ["windup", "cooldown"]:
			D[k] = O[k]
		_as[kind] = D
	return _as[kind]


## One of `kind` at `at`; `s`, how it comes (`_spot`): {how, from, out}; on its feet without it.
func one(kind: String, at: Vector2, c: Dictionary, s := {}) -> Object:
	var d := _plain(kind)
	if d.is_empty():
		return null
	d = d.duplicate()
	mgr._called += 1
	var f: Vector2 = (mgr.hero.world - at).normalized() if mgr.hero.world.distance_to(at) > 0.01 else Vector2(1, 0)
	d.merge({"id": 100000 + mgr._called, "x": at.x, "y": at.y, "fx": f.x, "fy": f.y, "packId": -1, "a1": null, "xp": _crumb}, true)
	if FORMS.has(kind):
		# (a whole crowd of one figure, so that it is one draw)
		var form: int = int(c.get("i", 0)) % int(FORMS[kind])
		d["figure"] = kind if form == 0 else "%s_%d" % [kind, form]
	var m = (load(OWN_ONE[kind]) if OWN_ONE.has(kind) else Rabble).new()
	m.mgr = mgr
	m.rabble = true
	var ms: Dictionary = mgr._measure if not mgr._measure.is_empty() else {"life": 1.0, "dmg": 1.0}
	m.setup(d, _fights_as(kind), _art(d))
	m.h2 = null
	m._moves = []
	Looks.one_look(m, _art(d), int(c.get("i", 0)))
	# (the ship's rats: brown ones, that they are seen on the sand)
	if ashore and not m.city.is_empty():
		m.city["c"] = 1
	# (an endless level's strength is in its numbers already, monster.gd setup: the same share of it)
	var k: float = float(mgr.strength.get("life", 1.0)) if not mgr.strength.is_empty() else 1.0
	var kd: float = float(mgr.strength.get("dmg", 1.0)) if not mgr.strength.is_empty() else 1.0
	m.max_life = maxf(1.0, roundf(LIFE * float(ms["life"]) * k))
	m.life = m.max_life
	var bite: float = float(ms["dmg"]) * kd * float(BITE.get(depth, BITE_ELSE))
	m.dmg_min = float(BLOW[0]) * bite
	m.dmg_max = float(BLOW[1]) * bite
	preload("res://scripts/portal_run.gd").arm(main, m)
	m.shield = 0.0
	m.speed = float(GAIT.get(kind, 3.2)) * dice.randf_range(0.9, 1.1)
	m._anim_t = randf()
	m.horde = self
	m.crowd = c
	m.beat = mgr._called % Rabble.EVERY
	m.room = float(ROOM.get(kind, 0.95))
	m.flies = kind in ["vulture", "bat"]
	m.state = "chase"
	m._cd = randf_range(0.2, 0.9)
	m._list = "walk"
	if not s.is_empty():
		m.comes(s)
	if main.sight != null and not main.sight.all:
		m.visible = false
		m.seen = false
	mgr.stands.add_child(m)
	mgr.list.append(m)
	seen["born"] = int(seen["born"]) + 1
	var how := str(s.get("how", "corner"))
	seen["from"][how] = int(seen["from"].get(how, 0)) + 1
	if not c.is_empty():
		c["alive"] = int(c["alive"]) + 1
	return m


# --- a crowd ---

func _begin(c: Dictionary, hero) -> void:
	c["state"] = "on"
	c["t"] = 0.0
	c["began"] = clock
	if not own.is_empty():
		_make_seats(str(c["kind"]))
	c["goes"] = true
	var shape := str(c["shape"])
	# FIVE SURGES, the fourth the height of it; each a while after the one before, or as soon as he has mown most of that down (`_run`)
	var size: int = int(c["size"]) - int(c["fell"]) - int(c["alive"])
	var births: Array = []
	var parts := [0.1, 0.16, 0.2, 0.34, 0.2] if size > 10 else [1.0]
	var t := 0.7
	var k := 0
	for u in parts.size():
		var many: int = size - k if u == parts.size() - 1 else roundi(size * float(parts[u]))
		var gap: float = {"stream": 0.1, "file": 0.17, "ring": 0.045, "bait": 0.05}.get(shape, 0.06) * (0.55 if u == 3 else 1.0)
		if shape == "file":
			gap = minf(gap, 3.2 / maxf(1.0, many))
		for q in many:
			births.append({"t": t + q * gap + dice.randf() * (0.0 if shape == "file" else 0.12), "u": u, "side": u % 2 if shape in ["waves", "archers"] else 0,
				"a": k * 2.39996, "lead": shape == "bait" and u == 0, "calls": shape == "caller" and u == 3 and q == 0})
			k += 1
		if shape == "archers" and u in [1, 3]:
			for q in 3:
				births.append({"t": t + 0.6 + q * 0.2, "u": u, "side": (u + 1) % 2, "a": 0.0, "shoots": true})
		t += many * gap + SURGE
	births.sort_custom(func(a, b): return a["t"] < b["t"])
	c["births"] = births
	c["mouths"] = {}
	c["gap"] = {"stream": 0.1, "file": 0.17, "ring": 0.045, "bait": 0.05}.get(shape, 0.06)
	c["cap"] = pace_of.begins(int(c["most"]))
	if int(c["cap"]) < int(c["most"]):
		_regroup(c, 0, 0.7)
	_heard(c, true)
	if c.has("lie"):
		wake(c)


## (THE PHONE DECIDES HOW MANY, crowd_pace.gd) Those still to come, in the order they had, in waves that fit how many may stand now: the first is
## surge `u`, at `t`. Everyone who was to come comes.
func _regroup(c: Dictionary, u: int, t: float) -> void:
	var big := maxi(6, roundi(int(c["cap"]) * 0.75))
	var gap: float = c["gap"]
	var turns: bool = str(c["shape"]) in ["waves", "archers"]
	var k := 0
	for b in c["births"]:
		if b.get("shoots", false):
			b["t"] = t + minf(k * gap, 0.6)
			b["side"] = (u + 1) % 2
		else:
			if k >= big:
				t += k * gap + SURGE
				u += 1
				k = 0
			b["t"] = t + k * gap
			b["side"] = u % 2 if turns else 0
			k += 1
		b["u"] = u


## (sleepers) A part of the crowd laid where it is to be found, before he can see it.
func _lay_down(c: Dictionary, hero) -> void:
	c["lie"] = true
	if int(c["fell"]) > 0:
		return
	var how: String = _here()[0]
	var want := int((mini(int(c["most"]), Pace.most) if Pace.ON else int(c["most"])) * 0.45)
	var got: Array = []
	for k in want * 4:
		if got.size() >= want:
			break
		var s := _spot(how, c["at"], k * 2.39996, 1.0 + 0.11 * k, 11.0)
		if s.is_empty() or hero.world.distance_to(s["out"]) < 6.0 or got.any(func(p): return p.distance_to(s["out"]) < 0.75):
			continue
		got.append(s["out"])
		var m = one(c["kind"], s["from"], c, s)
		if m != null:
			m.sleeps()


## The whole of a crowd that lies asleep wakes, one after another.
func wake(c: Dictionary) -> void:
	if c.is_empty():
		return
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and m.state == "sleep" and is_same(m.crowd, c):
			m.gets_up(dice.randf() * 0.8)
	if c["state"] == "wait" and mgr.hero != null:
		_begin(c, mgr.hero)


func _voice() -> String:
	if not own.is_empty():
		for c in crowds:
			if c["state"] == "on":
				# (one of a voice of its own is heard by itself: junglefolk/finback.gd)
				return str(mgr.Monster.VOICE.get(c["kind"], ""))
		return ""
	return str(mgr.Monster.VOICE.get(crowds[0]["kind"] if not crowds.is_empty() else "skeleton", "bones"))


## Out of what one of crowd `c` comes.
func _how(c: Dictionary) -> String:
	return str(c["how"]) if c.has("how") else str(_here()[0])


## ONE CRY FOR A CROWD, two at its beginning: never one for each of them.
func _heard(c: Dictionary, first: bool) -> void:
	var v := _voice()
	if v == "":
		return
	if first:
		mgr.sfx.play("f4_bones" if v == "bones" else v + "_aggro", -3.0)
		mgr.after(0.4, func() -> void: mgr.sfx.play(v + "_aggro", -5.0))
	elif str(c["shape"]) == "caller" and c.get("caller") != null and is_instance_valid(c["caller"]) and not c["caller"].dead:
		mgr.sfx.play("whistle", -2.0)
	else:
		mgr.sfx.play(v + "_aggro", -6.0)


func _run(c: Dictionary, dt: float, hero) -> void:
	c["t"] = float(c["t"]) + dt
	var births: Array = c["births"]
	# (caller: he is down, and those he would have whistled up do not come: paid for all the same)
	if beat == 2 and c.has("caller") and not births.is_empty():
		var w = c["caller"]
		if w == null or not is_instance_valid(w) or w.dead:
			var left: int = births.filter(func(b): return not b.get("shoots", false)).size()
			main.loot.gain_xp(_crumb * left * main.loot.kill_xp_scale())
			c["size"] = int(c["size"]) - left
			births.clear()
	var made := 0
	# (most of the last surge down: the next comes sooner, after a breath)
	if beat == 3 and not births.is_empty() and float(births[0]["t"]) > float(c["t"]) + BREATH and int(c["alive"]) <= maxi(2, int(c["cap"]) * 3 / 10):
		var on: float = float(births[0]["t"]) - float(c["t"]) - BREATH
		for b in births:
			b["t"] = float(b["t"]) - on
	while not births.is_empty() and float(births[0]["t"]) <= float(c["t"]) and made < 3 and int(c["alive"]) < mini(int(c["cap"]), places + 8) and hero.alive:
		var b: Dictionary = births.pop_front()
		made += 1
		if int(b["u"]) > int(c.get("surge", 0)):
			c["surge"] = int(b["u"])
			_heard(c, false)
			# (a wave begins: as many as this phone may have now)
			var cap := pace_of.wave()
			if cap != int(c["cap"]):
				c["cap"] = cap
				births.push_front(b)
				_regroup(c, int(b["u"]), float(c["t"]))
				break
		if not _bear(c, b, hero):
			# (nowhere to come from just now: a moment later)
			b["t"] = float(c["t"]) + 0.4
			b["tries"] = int(b.get("tries", 0)) + 1
			if int(b["tries"]) < 25 and not (b.get("shoots", false) and int(b["tries"]) > 3):
				births.append(b)
				births.sort_custom(func(x, y): return x["t"] < y["t"])
			elif not b.get("shoots", false):
				c["size"] = int(c["size"]) - 1
	if beat == 2 and births.is_empty():
		_last_of(c, hero)


# --- where they come from ---

## A WAY OUT OF THE PLACE for one, from `at` round about angle `a`, `lo` to `hi` tiles off: {how, from: where it is first, out: where it stands
## free}; {} where there is none.
func _spot(how: String, at: Vector2, a: float, lo: float, hi: float) -> Dictionary:
	var s := _spot_in(how, at, a, lo, hi)
	# (where it stands a body fits, and a way leads from there to the hero: free_place.gd)
	if s.is_empty() or str(FOLK.get(depth, "")) == "vulture" or (FreePlace.fits(mgr, s["out"], 0.25) and FreePlace.leads(mgr, s["out"])):
		return s
	return {}


func _spot_in(how: String, at: Vector2, a: float, lo: float, hi: float) -> Dictionary:
	match how:
		"grass":
			# (up out of the high grass: jungle/high_grass.gd)
			var G = main.prison_anew.way.grass
			for k in 4:
				var p := at + Vector2.from_angle(a + k * 0.4) * dice.randf_range(maxf(lo, 4.2), minf(hi, 8.5))
				if G.stood(p) > 0.4 and mgr.clear(p.x, p.y, 0.3):
					return {"how": how, "from": p, "out": p}
		"ground", "ink", "dark":
			for k in 3:
				var p := at + Vector2.from_angle(a + k * 0.25) * dice.randf_range(lo, minf(hi, lo + 3.4))
				if mgr.clear(p.x, p.y, 0.3) and mgr.sees(at, p):
					return {"how": how, "from": p, "out": p}
		"scree":
			# (at the foot of the rock, where its chips lie)
			var e := _edge(at, a, lo, hi, false)
			if not e.is_empty():
				return {"how": how, "from": e[1], "out": e[1]}
		"wood", "corn", "hedge", "wreck":
			var e := _edge(at, a, lo, hi, false)
			if not e.is_empty():
				return {"how": how, "from": e[0], "out": e[1]}
		"water", "lip":
			var e := _edge(at, a, lo, hi, true)
			if not e.is_empty():
				return {"how": how, "from": e[2], "out": e[1]}
		"beds":
			var best := {}
			var bd := INF
			for b in mgr.beds:
				var p := Vector2(float(b["x"]), float(b["y"]))
				var d := p.distance_to(at)
				if d < lo or d > hi + 3.0 or not mgr.sees(at, p):
					continue
				var v := absf(angle_difference(a, (p - at).angle())) + d * 0.02 + 0.8 * float(b.get("used", 0))
				if v < bd and not _taken(p):
					bd = v
					best = b
			if not best.is_empty():
				best["used"] = float(best.get("used", 0)) + 1.0
				return out_of_bed(best)
		"mirror":
			var g = map.land.get("gallery") if map.land is Dictionary else null
			if g is Dictionary:
				var best := {}
				var bd := 1.0
				for z in g.get("mirrors", []):
					var t := Vector2(float(z["tx"]) + 0.5, float(z["ty"]) + 0.5)
					var d := t.distance_to(at)
					if d < lo or d > hi + 4.0:
						continue
					for o in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
						var p: Vector2 = t + o * 1.05
						var v := absf(angle_difference(a, (p - at).angle()))
						if v < bd and mgr.clear(p.x, p.y, 0.25) and mgr.sees(at, p):
							bd = v
							best = {"how": how, "from": t + o * 0.45, "out": p}
				return best
	return {}


## OUT OF WARD BED `b` (monsters.gd beds: where one lies in it): over its side and onto free floor beside it, as the Physician's patients get up (free_place.gd out_of_bed);
## {}: there is none.
func out_of_bed(b: Dictionary) -> Dictionary:
	var f := Vector2(float(b["fx"]), float(b["fy"]))
	var mid := Vector2(float(b["x"]), float(b["y"])) - f * FreePlace.LIES
	# (its head at a wall, toward -x or -y: act2/patient.gd bedPlace)
	var along := Vector2(absf(f.y), absf(f.x))
	var o: Dictionary = FreePlace.out_of_bed(mgr, mid, along, f, mgr.hero.world - mid, true)
	if o.is_empty():
		return {}
	return {"how": "beds", "from": o["lies"], "out": o["stands"], "face": o["f"], "bed": mid, "along": along}


## Whether one of the floor's own, or of theirs, is on a place now.
func _taken(p: Vector2) -> bool:
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_squared_to(p) < 0.5:
			return true
	return false


## The floor's edge from `at` along `a`: [a little way into what is there, just before it, right at it], or nothing within `lo` to `hi` tiles;
## `gap`: only where it is water or the drop, else only where it is not.
func _edge(at: Vector2, a: float, lo: float, hi: float, gap: bool) -> Array:
	var d := Vector2.from_angle(a)
	var s := 0.5
	while s < hi:
		var p := at + d * s
		var x := floori(p.x)
		var y := floori(p.y)
		if not map.walkable(x, y):
			var out := at + d * (s - 0.75)
			if s - 0.75 < lo or bool(map.drop_at(x, y)) != gap or not mgr.clear(out.x, out.y, 0.25):
				return []
			return [at + d * (s + 0.9), out, at + d * (s + 0.25)]
		s += 0.25
	return []


## One born where its crowd's shape has it.
func _bear(c: Dictionary, b: Dictionary, hero) -> bool:
	var shape := str(c["shape"])
	var how: String = _here()[0]
	var tall: bool = how in ["wood", "corn"]
	if b.get("shoots", false):
		var at = mouth(c, int(b["side"]), hero)
		if at == null:
			return false
		var sm = mgr.call_up(_shooter(), at, -1, hero.world - at)
		return sm != null
	var s := {}
	if c.has("gates"):
		s = _gate(c, b, hero)
		if s.is_empty():
			return false
	elif how != "corner":
		if shape == "ring" or shape == "sleepers":
			for k in 7:
				var a: float = float(b["a"]) + k * 0.7
				# (from below, on the screen, tall trees would hide them till they are at him: few come from there)
				if tall and k < 5 and sin(a) + cos(a) > 0.6:
					a += PI
				s = _spot(how, hero.world, a, 3.8, 11.0)
				if not s.is_empty():
					break
		else:
			var side: int = b["side"]
			if not c["mouths"].has(side) or c["mouths"][side] is Vector2:
				c["mouths"][side] = _side(c, side, hero, how)
			if c["mouths"][side] is float:
				var wide: float = {"stream": 0.25, "file": 0.05}.get(shape, 0.55)
				for k in 6:
					s = _spot(how, hero.world, float(c["mouths"][side]) + dice.randf_range(-1.0, 1.0) * (wide + 0.12 * k), 4.0, 13.0)
					if not s.is_empty():
						break
		# (none there: any about, however far)
		if s.is_empty():
			for k in 16:
				s = _spot(how, hero.world, float(b["a"]) + k * TAU / 16.0, 3.6, 19.0)
				if not s.is_empty():
					break
	var m = null
	if not s.is_empty():
		m = one(_instead(str(c["also"]) if c.has("also") and int(float(b["a"]) / 2.39996 + 0.5) % 3 == 1 else str(c["kind"])), s["from"], c, s)
		_breaks(s)
	else:
		var side: int = b["side"]
		var key := "m%d" % side
		var at = c["mouths"].get(key)
		if at == null or mgr.sees(hero.world, at) or hero.world.distance_to(at) < 4.0 or hero.world.distance_to(at) > 19.0:
			at = mouth(c, side, hero)
			if at == null:
				return false
			c["mouths"][key] = at
		var p: Vector2 = at + Vector2(dice.randf_range(-0.6, 0.6), dice.randf_range(-0.6, 0.6)) * (0.0 if shape == "file" else 1.0)
		if not mgr.clear(p.x, p.y, 0.25):
			p = at
		m = one(c["kind"], p, c)
	if m == null:
		return false
	if b.get("lead", false):
		m.leads(_road_from(hero.world, 4), _road_from(hero.world, 15))
	if b.get("calls", false):
		c["caller"] = m
		m.holds_off = 5.4
	m.goes_round = 1.0 if int(b.get("u", 0)) * 7 + int(float(b["a"]) / 2.39996 + 0.5) & 1 == 0 else -1.0
	return true


## (a crowd with ways in of its own, `gates`) One of them, for `side` one of its half; never right beside him.
func _gate(c: Dictionary, b: Dictionary, hero) -> Dictionary:
	var G: Array = c["gates"]
	var n := G.size()
	var first: int = (int(b["side"]) + (int(b["u"]) if str(c["shape"]) == "waves" else dice.randi())) % n
	for k in n:
		var g: Array = G[(first + k) % n]
		var out: Vector2 = (g[0] as Vector2) + Vector2(dice.randf_range(-0.9, 0.9), dice.randf_range(-0.9, 0.9))
		if not mgr.clear(out.x, out.y, 0.25):
			out = g[0]
		if out.distance_to(hero.world) < 3.0 or not mgr.clear(out.x, out.y, 0.25) or not FreePlace.leads(mgr, out):
			continue
		return {"how": "wood", "from": out + (g[1] as Vector2) * 1.5, "out": out}
	return {}


## The place `more` steps further along the way to the boss than `p` is.
func _road_from(p: Vector2, more: int) -> int:
	return clampi(_on(p) + more, 0, maxi(0, road.size() - 14))


## A place on the floor's own ways he does not see, 7 to 17 steps from him: for the first side the way on to the boss, for the second the
## one furthest round from that.
func mouth(c: Dictionary, side: int, hero):
	var f: PackedInt32Array = mgr._flow
	var w: int = map.w
	var best = null
	var bv := -INF
	var open = null
	var ov := -INF
	var first = c["mouths"].get("m%d" % (1 - side))
	var on := _on(hero.world)
	for k in 300:
		var x := int(hero.world.x) + dice.randi_range(-15, 15)
		var y := int(hero.world.y) + dice.randi_range(-15, 15)
		if x < 1 or y < 1 or x >= w - 1 or y >= int(map.h) - 1:
			continue
		var i := y * w + x
		var d := f[i] if i < f.size() else -1
		if d < 60 or d > 200:
			continue
		var p := Vector2(x + 0.5, y + 0.5)
		if hero.world.distance_to(p) < 4.5 or not mgr.clear(p.x, p.y, 0.3):
			continue
		if mgr.sees(hero.world, p):
			# (a long open place, all of it in his sight: out of the dark at the far end of it, past the edge of the screen)
			var far: Vector2 = Iso.to_screen(p.x - hero.world.x, p.y - hero.world.y).abs()
			if best == null and (far.x > 470.0 or far.y > 235.0):
				var u: float = -absf(d - 130) * 0.03 + clampf((_far[i] - on) * 0.15, -2.0, 2.0) * (1.0 if side == 0 else -1.0)
				if u > ov:
					ov = u
					open = p
			continue
		var v: float = -absf(d - 105) * 0.03
		if side == 0:
			v += clampf((_far[i] - on) * 0.15, -2.0, 2.0)
		elif first is Vector2:
			v -= 2.0 * (p - hero.world).normalized().dot((first - hero.world).normalized())
		if v > bv:
			bv = v
			best = p
	return best if best != null else open


## Which way round one side of the place is, for one and then for the other; null where nothing comes out there.
func _side(c: Dictionary, side: int, hero, how: String):
	var tall: bool = how in ["wood", "corn"]
	if side == 1 and c["mouths"].get(0) is float:
		# (across from the first; not from below, where trees would hide them)
		var a := float(c["mouths"][0]) + PI
		if tall and sin(a) + cos(a) > 0.5:
			a = float(c["mouths"][0]) + PI / 2.0 * (1.0 if sin(a + 1.0) + cos(a + 1.0) > sin(a - 1.0) + cos(a - 1.0) else -1.0)
		return a
	var best = null
	var bv := -INF
	for k in 16:
		var a := k * TAU / 16.0 + dice.randf() * 0.3
		var s := _spot(how, hero.world, a, 4.0, 13.0)
		if s.is_empty():
			continue
		var v: float = dice.randf() - absf(hero.world.distance_to(s["out"]) - 6.5) * 0.25 - (1.5 * maxf(0.0, sin(a) + cos(a)) if tall else 0.0)
		if v > bv:
			bv = v
			best = a
	return best


## WHAT BREAKS AS ONE COMES OUT: the game's own dust, splash and shreds; not for each of them, a few a moment.
func _breaks(s: Dictionary) -> void:
	var fx = mgr.fx
	if fx == null or _breaks_t > 0.0 or main.sight != null and not main.sight.all and not main.sight.seen_at(s["out"]):
		return
	_breaks_t = 0.09
	var p: Vector2 = s["out"]
	var q: Vector2 = s["from"]
	match str(s["how"]):
		"ground":
			fx.smoke(p.x, p.y, 0.3, 3)
			fx.spray(p.x, p.y, 5, EARTH, 1.6, 55.0, 2.0)
		"scree":
			fx.smoke(p.x, p.y, 0.4, 4)
			fx.spray(p.x, p.y, 7, STONE, 2.2, 70.0, 3.0)
		"wreck":
			fx.spray(p.x, p.y, 6, WET_SAND, 1.7, 55.0, 2.0)
		"lip":
			fx.smoke(q.x, q.y, 0.4, 2)
			fx.spray(q.x, q.y, 4, STONE, 1.4, 40.0, 0.0)
		"water":
			fx.ring(q.x, q.y, 0.75, 0.5, FOAM, false)
			fx.spray(q.x, q.y, 9, FOAM, 1.7, 95.0, 0.0)
		"wood", "hedge", "grass":
			fx.spray(p.x, p.y, 5, LEAF, 1.5, 50.0, 14.0)
		"corn":
			fx.spray(q.x, q.y, 8, STRAW, 2.0, 75.0, 14.0)
			fx.smoke(p.x, p.y, 0.3, 1)
		"ink":
			fx.ring(p.x, p.y, 0.6, 0.7, INKS, true)
			fx.spray(p.x, p.y, 6, INKS, 1.3, 60.0, 0.0)
		"mirror":
			fx.spray(q.x, q.y, 9, GLASS, 2.4, 70.0, 16.0)
			fx.flash(q.x, q.y, 16.0, 0.4, 0.08, GLASS)
		"dark":
			fx.ring(p.x, p.y, 0.7, 0.8, DARK, true)
			fx.smoke(p.x, p.y, 0.4, 3)
	if _cry_t <= 0.2:
		var snd: String = {"wreck": "break_wood", "scree": "break_pottery", "mirror": "break_glass", "corn": "break_wood"}.get(str(s["how"]), "")
		if snd != "" and dice.randf() < 0.3:
			mgr.sfx.play(snd, -13.0)


const WET_SAND := [Color("#4b4166"), Color("#5f5575"), Color("#8fa2b8")]
const EARTH := [Color("#4a3a30"), Color("#6a5440"), Color("#2c2420")]
const STONE := [Color("#8a8078"), Color("#5e564e"), Color("#b0a698")]
const FOAM := [Color("#dff4f0"), Color("#8fc4c8"), Color("#4f8a94")]
const LEAF := [Color("#2c4a34"), Color("#456a40"), Color("#6a4a30")]
const STRAW := [Color("#d8b860"), Color("#a88a3c"), Color("#7a6a34")]
const INKS := [Color("#0c0a14"), Color("#1c1830"), Color("#302a4a")]
const GLASS := [Color("#e8f4ff"), Color("#a8c8e0"), Color("#ffffff")]
const DARK := [Color("#0a0812"), Color("#241a34"), Color("#120e1c")]


## The end of a crowd: the last few of a big one may run; the last down, it pays.
func _last_of(c: Dictionary, hero) -> void:
	var left := 0
	var stand: Array = []
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and not m.dead and is_same(m.crowd, c):
			if m.runs == 0.0:
				left += 1
				stand.append(m)
			# (he has gone and left them)
			if m.world.distance_to(hero.world) > 27.0 and not m.seen:
				gone(m)
	if left == 0:
		_end(c, hero)
	elif not c["ran"] and int(c["size"]) >= 12 and left <= maxi(2, mini(6, int(c["size"]) / 9)):
		c["ran"] = true
		for m in stand:
			if dice.randf() < 0.65 and m.state == "chase":
				m.runs = 4.0


## Whoever is on him leaves him to the next: no more of them come, and those who are there run.
func _gives_way(hero) -> void:
	for c in crowds:
		if c["state"] == "on":
			c["births"] = []
			for m in mgr.list:
				if is_instance_valid(m) and m.rabble and not m.dead and is_same(m.crowd, c):
					m.wake_up()
					m.runs = maxf(m.runs, 4.0)
			_end(c, hero)


func _end(c: Dictionary, hero) -> void:
	c["state"] = "done"
	c["took"] = clock - float(c["began"])
	pace_of.ends()
	_quiet = clock + QUIET
	var L = main.loot
	if int(c["fell"]) * 2 < int(c["size"]) or _purse.is_empty():
		return
	var at: Vector2 = c["last"]
	if not map.walkable(floori(at.x), floori(at.y)):
		at = hero.world
	var k: float = float(c["size"]) * crowds.size() / maxf(1.0, _whole())
	var gold := maxi(4, roundi(float(_purse["gold"]) * k))
	seen["gold"] = int(seen["gold"]) + gold
	var piles := clampi(4 + int(c["size"]) / 14, 5, 11)
	for i in piles:
		L._gold(at, maxi(1, gold / piles))
	mgr.sfx.play("coin", -2.0)
	mgr.sfx.play("chest", -6.0)
	if int(c["i"]) % 2 == 0 and L.potions < L.POTIONS:
		L.potions += 1
		L.say("One of your potions is full again", Color(0.86, 0.3, 0.36))
	if dice.randf() < float(_purse["item"]) * k:
		L._item(at, 0)
	if dice.randf() < float(_purse["orb"]) * k:
		L._orb(at)


func _whole() -> float:
	var s := 0.0
	for c in crowds:
		s += float(c["size"])
	return s


## (loot.gd on_kill) What one of them is worth as it falls: a crumb of experience, his life on a kill.
func pay(m) -> void:
	main.loot.gain_xp(m.xp * main.loot.kill_xp_scale())
	mgr.hero.heal_flat(mgr.hero.stats["life_on_kill"])


# --- how they fall ---

## One is down (rabble.gd _die), the frame's others with it: which way each flies is settled once all of them are known.
func fell(m, was: Vector2) -> void:
	_fell.append([m, was])
	seen["felled"] = int(seen["felled"]) + 1
	if not m.crowd.is_empty():
		m.crowd["alive"] = int(m.crowd["alive"]) - 1
		m.crowd["fell"] = int(m.crowd["fell"]) + 1
		m.crowd["last"] = was


func gone(m) -> void:
	if m.dead:
		return
	m.dead = true
	m.hide()
	if not m.crowd.is_empty():
		m.crowd["alive"] = int(m.crowd["alive"]) - 1
	_resting.append([m, true])


func rest(m) -> void:
	_resting.append([m, true])


## THE WAY OF THE BLOW: a sweep round him throws them out from him and on the way he struck; one that landed far off (a blast, a rain) throws
## them out from its middle, and on away from him. Their falls begin one after another across the sweep, within four frames; many at once
## fly further. What burned or bled one to death lets it drop where it stands.
func _send_flying(hero) -> void:
	var from: Vector2 = hero.world
	var mid := Vector2.ZERO
	var hard: Array = []
	for q in _fell:
		var m = q[0]
		if not is_instance_valid(m):
			continue
		# (the Assassin has gone through it: it goes over the way of his cut, where it stood, like a card in a row)
		if m.has_meta("cut_way"):
			m.fling((m.get_meta("cut_way") as Vector2) * 3.2, 0.26, 7.0, 0.0)
			continue
		if m.struck_t > 0.12:
			m.fling(Vector2.ZERO, 0.05, 0.0, randf() * 0.1)
			continue
		hard.append(q)
		mid += q[1]
	_fell.clear()
	var c := hard.size()
	if c == 0:
		return
	mid /= c
	seen["best"] = maxi(int(seen["best"]), c)
	var off := mid - from
	var blast: bool = off.length() > 2.6
	var on: Vector2 = off.normalized() if blast else hero.face
	var root: Vector2 = mid - on * 0.8 if blast else from
	var order: Array = []
	for q in hard:
		order.append([on.angle_to((q[1] as Vector2) - root), q])
	order.sort_custom(func(a, b): return a[0] < b[0])
	for k in c:
		var q: Array = order[k][1]
		var out: Vector2 = q[1] - root
		var l := out.length()
		var way: Vector2 = ((out / l if l > 0.05 else on) * 0.75 + on * 0.5).rotated(randf_range(-0.22, 0.22)).normalized()
		# (THE HEROES FIRST: the way his blade went: first/first.gd)
		if not blast and hero.first != null and hero.first.shows() and hero.first.strikes():
			# (a chop lets them drop where they stand)
			if hero.first.drives():
				q[0].fling(Vector2.ZERO, 0.05, 0.0, randf() * 0.05)
				continue
			way = (hero.first.blow_way(way) * 1.1 + way * 0.5).normalized()
		var far := clampf(1.9 + 0.2 * c + randf_range(-0.5, 1.0) - l * 0.12, 1.4, 5.4)
		var dur := 0.3 + far * 0.05
		q[0].fling(way * far / dur, dur, 7.0 + far * 4.2 + randf() * 7.0, float(k) / c * 0.09 + randf() * 0.035)
	var fx = mgr.fx
	if fx != null:
		if c >= 4:
			fx.kick(minf(1.2 + c * 0.32, 6.5))
		if c >= 6:
			fx.hold(minf(0.02 + c * 0.005, 0.1))
	_cry(str(hard[0][0].kind), c)


## ONE OR TWO CRIES OUT OF A CROWD, not thirty: one for a blow, a second under a great one, and none again for a third of a second; under a
## great blow the crash of it. (All of it goes through the game's own limiter: sfx.gd LIMITER.)
func _cry(_kind: String, c: int) -> void:
	if _cry_t > 0.0:
		return
	_cry_t = 0.34
	var v := _voice()
	if v == "":
		return
	mgr.sfx.play(v + "_death", -8.0)
	if c >= 6:
		mgr.after(0.09, func() -> void: mgr.sfx.play(v + "_death", -11.0))
	if c >= 5:
		mgr.sfx.play("break_bone" if v == "bones" else "monster_die", -7.0)
	if c >= 9:
		mgr.sfx.play("explode", -9.0)


## A body flying the way `v` into those that stand: they are bowled back.
func bowl(m, v: Vector2) -> int:
	var hit := 0
	var w: int = map.w
	var i := int(m.world.y) * w + int(m.world.x)
	if i < 0 or i >= _heads.size():
		return 0
	var k := _heads[i]
	while k >= 0 and hit < 2:
		var o = _who[k]
		k = _links[k]
		if not is_instance_valid(o) or o.dead or not o.thrown.is_empty():
			continue
		hit += 1
		o.break_off()
		o.thrown = {"vx": v.x * 0.6, "vy": v.y * 0.6, "t": 0.16}
		o.stagger_t = maxf(o.stagger_t, 0.35)
	return hit


func thud(at: Vector2) -> void:
	if mgr.fx != null and _told < TELLS:
		_told += 1
		mgr.fx.smoke(at.x, at.y, 0.25, 2)
