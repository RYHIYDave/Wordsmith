## THE BOSS OF THE OPEN DUNES (the desert's first floor): a giant king of scorpions. His name is NAME, for now. Behind SANDKING_ON
## (`--sandking=1`): off, he is laid nowhere and nothing of this is read but by the checks (check_sandking.gd).
## HIS PLACE: the bowl at the end of the open dunes (main.gd _build, the place "dunes": `lay`); any open ground will do.
## HIS PICTURES: assets/sandking/ (tools/sandking_bake.ts, from src/art/sandking.ts and sandking_moves.ts): one byte a dot, coloured by a
##   shader; a move of one side in memory at a time: what he does next is chosen while he does what he is doing, its pictures asked for
##   off the game's thread, and it is begun only once they are in hand (`_next`, `can`); he is not turned to a side whose pictures are
##   not in hand (`shown`); what is no longer shown is let go of at once (`_keep_only`). His thrown sand: act4/sandking_fx.gd.
## THE IDEA: HE BURROWS, AND THE PLAYER WATCHES THE GROUND. His ripple is the warning: it circles, it feints, it quickens; then it runs
##   to where the hero stands, the sand there is marked, and he comes up through it. The hero who moves on is missed.
##   ABOVE THE SAND, each marked on it before it lands (act4/sandking_marks.gd):
##     THE SPEAR (his basic): a long lane, narrow and quick. THE CRUSHER: a shorter lane, broad; whom it shuts on it holds, 0.85 s, never
##       twice in a row, then flings. THE TAIL: a round where the hero stood, 5 to 9.6 tiles off. If it misses, HIS STING IS STUCK: he
##       heaves at it, the light in him sunk low.
##     THE SWEEP (from two thirds of his life): his tail right round him; its warning long, for it is quick once it goes: close in under
##       him is safe, and right out. After it HE LIES SPENT, the light in him sunk low.
##   UNDER IT: once now and then; from two thirds, oftener, faster, and twice in a row; from a third THE BOWL MOVES: after a burrow the
##     sand runs in to the middle and draws the hero with it, slower than he runs, and the king comes up from the middle.
##   His waits between blows shorten each phase; in the last, two blows follow each other with none.
##   As each phase begins he is hurt, plain to see, and goes under.
## HIS DEATH: his tail strikes wild, twice; his legs give; the sand runs over him; the spears and the red rag stay, part of the ground.
extends "res://scripts/act3/hc.gd"

static var SANDKING_ON := false

const FX := preload("res://scripts/act4/sandking_fx.gd")
const MK := preload("res://scripts/act4/sandking_marks.gd")
## (his entrance, held here: a file nobody holds is let go of, and its switch with it)
const Intro := preload("res://scripts/boss_cines/sandking.gd")
const Eye := preload("res://scripts/act4/sandking_eye.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
## (his own lengths to a tile)
const U := 39.191835884530846
## His life and his blows by his place, the floor after the story's last: a little over the Moth's as she is fought (20,124 x 0.8; 140 to 197).
## (his blows are far over hers because each is so long told: weighed on careless heroes, who are to drink their flasks and now and then fall)
## (his name on his bar and as he comes, for now: the one place it is written)
const NAME := "The Buried Crown"
const DEF := {"kind": "sandking", "name": NAME, "life": 780, "dmgMin": 29, "dmgMax": 41, "speed": 2.1, "radius": 1.7, "range": 10, "windup": 0.9,
	"cooldown": 1.0, "xp": 1350, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
const LAID := {"life": 17000.0, "dmg": [256.0, 356.0], "xp": 7600.0}
## (each blow's share of his blow; what it covers, tiles; the game's answer to it: held, kicked, thrown: ATTACK_STANDARD 4.2 part 2)
const SPEAR := {"dmg": 1.25, "from": 1.8, "to": 11.4, "half": 0.8}
const CRUSH := {"dmg": 1.5, "from": 1.8, "to": 9.8, "half": 1.35, "hold": 0.85}
const TAIL := {"dmg": 2.1, "r": 1.5, "near": 5.2, "far": 9.8, "slide": 2.2}
const SWEEP := {"dmg": 2.2, "from": 3.4, "to": 12.4, "slow": 0.68}
const UP := {"dmg": 1.95, "r": 3.1}
const RUN := {"dmg": 0.45, "r": 1.15, "every": 1.4}
## (HE LINES HIMSELF UP: his pictures strike eight ways and no other, so he sidles till the hero lies on one of them, `pace` tiles a
## second, and slides what is left as he winds up, `most` tiles: where his claw is seen to fall, it falls, and there the mark is)
const LINE := {"pace": 2.6, "off": 0.45, "most": {"thrust": 1.2, "snap": 1.3, "tail": 1.8}}
const FORCE := {"hold": 0.12, "kick": 6.0, "throw": 2.2}
## (by phase: his wait after a blow; the ripple's pace, tiles a second (the hero's 4.6); how long the ground is marked before he comes
## up; how long he circles; how many feints; how often he burrows; heaves at a stuck sting; breaths he lies spent)
const WAIT := [0.65, 0.45, 0.25]
const PACE := [6.2, 7.6, 8.6]
const WARN := [0.95, 0.85, 0.78]
const CIRCLE := [1.9, 1.5, 1.2]
const FEINTS := [1, 1, 2]
const BURROW_EVERY := [9.0, 7.0, 5.5]
const HEAVES := [7, 6, 5]
const BREATHS := [4, 4, 3]
## (THE BOWL MOVING: how long, how hard it draws him, how far it reaches)
const PIT := {"secs": 3.4, "pull": 2.1, "r": 11.0}

static var _acts: Array = []
static var _art = null


## THE KING WITH HIS ARMY (act4/sandking_army.gd), its switch on (`--kingarmy=1`); null, off: the king as he is here.
static func army():
	var A = load("res://scripts/act4/sandking_army.gd")
	return A if SANDKING_ON and A.KING_ARMY else null


## (for the checks: the times a move was ready to begin and waited for its pictures, and the longest, seconds)
static var waits := 0
static var wait_longest := 0.0


static func fight() -> Dictionary:
	return FX.data()["fight"]


func gait() -> Dictionary:
	return {"pace": 1.716, "cycle": 1.1, "setOff": 0.0, "halt": 0.0, "stopAt": 5.6, "slack": 1.4, "trueBack": true}


func acts() -> Array:
	if _acts.is_empty():
		var F := fight()
		var n := {}
		for l in FX.data()["lists"]:
			n[l["name"]] = float(l["n"]) / 30.0
		var one := func(id: String, clip: String, hit: float, dmg: float, cooldown: float, first: float, near: float, far: float, forced := false) -> void:
			_acts.append({"id": "sandking:" + id, "clip": clip, "long": n[clip], "hit": hit / 30.0, "dmg": dmg, "cooldown": cooldown, "first": first, "after": 1.0, "near": near, "far": far, "forced": forced})
		one.call("thrust", "thrust", F["thrust"]["hit"], SPEAR["dmg"], 0.0, 0.4, 0.0, 11.0)
		one.call("snap", "snap", F["snap"]["hit"], CRUSH["dmg"], 5.0, 1.5, 0.0, 9.4)
		one.call("tail", "tail", F["tail"]["hit"], TAIL["dmg"], 5.5, 1.0, TAIL["near"], TAIL["far"])
		one.call("sweep", "sweep", F["sweep"]["hit"], SWEEP["dmg"], 11.0, 2.0, 0.0, 11.5)
		one.call("burrow", "burrow", 1e6, 0.0, 14.0, 6.5, 0.0, 40.0)
		one.call("comeup", "comeup", float(F["comeup"]["hit"]) - float(F["comeup"]["out"]), UP["dmg"], 0.0, 0.0, 0.0, 99.0, true)
		one.call("hurt", "hurt", 1e6, 0.0, 0.0, 0.0, 0.0, 99.0, true)
	return _acts


func _at(id: String) -> int:
	var A := acts()
	for i in A.size():
		if A[i]["id"] == "sandking:" + id:
			return i
	return -1


func _id() -> String:
	return str(acts()[act["i"]]["id"]).trim_prefix("sandking:") if act != null else ""


static func phase_of(m) -> int:
	var k: float = m.life / maxf(1.0, m.max_life)
	return 0 if k > 2.0 / 3.0 else (1 if k > 1.0 / 3.0 else 2)


func phase_now(m) -> int:
	return phase_of(m)


## Laid at `at` on the floor he is on now, asleep till he is seen or struck, facing `face` (main.gd, the dunes; the checks).
static func lay(main, at: Vector2, face := Vector2(1, 0)):
	var ms = main._monsters
	if _art == null:
		var info := {"sandking": {"sides": 8, "lists": FX.data()["lists"]}}
		var A = army()
		if A != null:
			info["sandking"]["lists"] = A.king()["lists"]
		_art = BakedFigure.new("res://assets/kingarmy" if A != null else "res://assets/sandking", "sandking", info)
		_art.keep_ms = 700
	var d := {"id": 990021, "kind": "sandking", "name": NAME, "x": at.x, "y": at.y, "r": DEF["radius"], "fx": face.x, "fy": face.y, "life": LAID["life"], "maxLife": LAID["life"],
		"dmgMin": LAID["dmg"][0], "dmgMax": LAID["dmg"][1], "speed": DEF["speed"], "elite": false, "champion": false, "boss": true, "state": "sleep", "packId": -2, "xp": LAID["xp"],
		"words": [], "half": [], "carries": ["heavy"], "a1": {}}
	var m = preload("res://scripts/monster.gd").new()
	m.mgr = ms
	m.setup(d, DEF, _art)
	# (he is this place's boss: the one its borrowed layout came with is taken off, or the doors would meet that one and not him, and he
	# is written down as the floor's own are, to be laid again if the hero falls: main.gd _retry_wake, monsters.gd remake)
	for o in ms.list.duplicate():
		if is_instance_valid(o) and o.boss:
			ms.take_off(o)
	ms._figures["sandking"] = _art
	ms.boss_recs = [{"m": d.duplicate(true), "def": DEF, "figure": "sandking", "drawn": "sandking", "own": true}]
	ms.stands.add_child(m)
	ms.list.append(m)
	# (HIS ENTRANCE, its own switch on: the old battlefield laid over him: boss_cines/sandking.gd)
	Intro.stand(m, main)
	return m


## His fight's camera, one to each of him however he was laid.
func _watched(m) -> void:
	if not is_instance_valid(m) or m.mgr == null or m.is_queued_for_deletion():
		return
	var eye := Eye.new()
	eye.name = "SandkingEye"
	eye.m = m
	eye.hero = m.mgr.hero
	m.mgr.add_child(eye)


func spawned(m) -> void:
	_watched.call_deferred(m)
	# (what the game lays over his picture, fx_figures.gd `follow`: in his own flat colour)
	m.child_entered_tree.connect(func(c: Node) -> void:
		if c is Sprite2D and c.material == preload("res://scripts/fx_figures.gd")._flat_material():
			c.material = FX.flat())
	a1["home_x"] = m.world.x
	a1["home_y"] = m.world.y
	a1["ph"] = 0
	a1["under"] = null
	a1["next"] = -1


func _home() -> Vector2:
	return Vector2(a1["home_x"], a1["home_y"])


## No phase of his is passed over: at two thirds of his life and at one he is stopped there till he has been seen hurt and gone under.
func life_floor(m) -> float:
	return m.max_life * ([2.0, 1.0][int(a1.get("ph", 0))] / 3.0 - 0.001) if int(a1.get("ph", 0)) < 2 else 0.0


## Under the sand nothing reaches him.
func reachable(_m) -> bool:
	return a1.get("under") == null and a1.get("rise") == null and not (_id() == "burrow" and float(act["t"]) > 0.6) and not (_id() == "comeup" and float(act["t"]) < 0.6)


func aloft(m) -> bool:
	return not reachable(m)


func shadowless(m) -> bool:
	return m.has_meta("sandking_scene") or not reachable(m) or _id() == "comeup" and float(act["t"]) < 0.6


## (as big as he is, he flashes faintly)
func flash_k(_m) -> float:
	return 0.22


# --- his pictures, a move of one side at a time ---

func _side(m, f: Vector2) -> int:
	return m.art.side_of(f.x, f.y, true)[0]


## The two sides his burrow, his coming up and his death are painted from: the nearer to `f`.
static func two(f: Vector2) -> Vector2:
	return Vector2(1, 0) if f.x >= f.y else Vector2(0, 1)


func _way_for(id: String) -> Vector2:
	return a1["tw"] if id == "burrow" or id == "comeup" else a1["ax"]


## THE WAY HE FACES THE HERO, one of the eight (`ax`) and one of the two (`tw`), and he keeps to it: only a hero well past the line
## between two of them turns him, so that he neither sidles to and fro nor asks for one side's pictures and the other's by turns
## (check_sandking.gd --sk=still).
func _turned(to: Vector2) -> void:
	if to.length() < 0.05:
		to = a1.get("ax", Vector2(1, 0))
	var ax: Vector2 = a1.get("ax", Vector2.ZERO)
	if ax == Vector2.ZERO or absf(ax.angle_to(to)) > deg_to_rad(31.0):
		a1["ax"] = eighth(to)
	var tw: Vector2 = a1.get("tw", Vector2.ZERO)
	var f := to.normalized()
	if tw == Vector2.ZERO or (tw.x > 0.5 and f.y - f.x > 0.25) or (tw.y > 0.5 and f.x - f.y > 0.25):
		a1["tw"] = two(to)


## The sheets of these [list, side] kept, those of every other let go of now.
func _keep_only(m, keep: Array) -> void:
	var art = m.art
	var on := {}
	for k in keep:
		if art._names.has(k[0]):
			for i in art._groups.get("%d:%d" % [k[1], art._names[k[0]]], []):
				on[int(i)] = true
	var gone := {}
	for i in art.sheets.size():
		if art.sheets[i] != null and not on.has(i):
			art.sheets[i] = null
			gone[i] = true
	if not gone.is_empty():
		for k in art._cache.keys():
			if gone.has(int(art._cache[k]["sheet"])):
				art._cache.erase(k)


## Bytes of him held now (a byte a dot), his sand with him: for the checks.
static func held(m) -> int:
	var n := FX.held()
	for s in m.art.sheets:
		if s != null:
			n += s.get_width() * s.get_height()
	return n


## His picture, and the side of it: turned only to a side whose pictures are in hand.
func shown(m) -> Dictionary:
	var own := _shown(m)
	FX.flat().set_shader_parameter("seen", 0.0 if own.has("hide") else 1.0)
	return own


func _shown(m) -> Dictionary:
	if m._sprite != null and m._sprite.material == null:
		m._sprite.material = FX.material()
	# (unseen, his picture is taken all the same, monster.gd _show: one that is in hand, that none be loaded for nothing)
	# (under the old battlefield, and all through his entrance: the scene draws him)
	if m.has_meta("sandking_scene"):
		return {"hide": true, "list": "idle", "i": 0}
	if a1.get("grave") != null:
		return {"hide": true, "list": "hurt", "i": 0}
	if m.dead:
		var way := Vector2(a1["die_x"], a1["die_y"])
		if a1.get("die0") == null:
			# (as he was, the few frames till his death's pictures are in)
			m.art.want("die", _side(m, way))
			if a1.has("was") and m._anim_t < 1.0 and not m.art.ready("die", _side(m, way)):
				return {"list": a1["was"][0], "i": a1["was"][1]}
			a1["die0"] = m._anim_t
		m.face = way
		var t: float = m._anim_t - float(a1["die0"])
		var long: float = m.art.length("die")
		var s := _side(m, m.face)
		if t >= long - 1.2:
			m.art.want("sink", s)
		if t < long:
			m.art.want("die", s)
			_keep_only(m, [["die", s], ["sink", s]])
			return {"list": "die", "i": int(t * 30.0)}
		_keep_only(m, [["sink", s], ["hurt", s]])
		m.art.want("hurt", s)
		var i := int((t - long) * 30.0)
		if i >= m.art.count(s, "sink") - 1:
			_grave(m)
		return {"list": "sink", "i": i}
	if int(a1.get("diving", 0)) != 0 and act == null:
		return {"hide": true, "list": "burrow", "i": 999}
	if a1.get("rise") != null and act == null:
		m.face = a1["rise"]
		return {"hide": true, "list": "comeup", "i": 0}
	if a1.get("under") != null:
		return {"hide": true, "list": "comeup" if a1.get("up_side") != null else "burrow", "i": 0 if a1.get("up_side") != null else 999}
	if act != null:
		var clip: String = acts()[act["i"]]["clip"]
		# (as a move begins he is turned right at the hero, act1.gd start_act, before `start` has turned him to a side he is painted from)
		if a1.get("rise") != null:
			m.face = a1["rise"]
		elif clip == "burrow" or clip == "comeup":
			m.face = a1["tw"]
		elif float(act["t"]) == 0.0:
			m.face = a1["ax"]
		a1["was"] = [clip, mini(int(m._anim_t * 30.0), m.art.count(0, clip) - 1)]
		return {}
	if mode == "stand" and a1.has("ax"):
		m.face = a1["ax"]
	var list: String = m._list if m._list in ["idle", "walk"] else "idle"
	var i0 := int(m._anim_t * 30.0)
	if a1.get("sidle") != null:
		list = "walk"
		i0 = int(float(a1["sidle"]) * 30.0)
	var s2 := _side(m, m.face)
	# (wanted each frame it is shown: a loop's second sheet would be let go of while its first is seen)
	if a1.has("fx"):
		m.art.want(list, _side(m, Vector2(a1["fx"], a1["fy"])))
	if m.art.ready(list, s2):
		a1["fx"] = m.face.x
		a1["fy"] = m.face.y
		a1["fl"] = list
		a1["was"] = [list, i0 % m.art.count(s2, list)]
		if a1.get("sidle") != null:
			return {"list": list, "i": i0 % m.art.count(s2, list)}
	else:
		m.art.want(list, s2)
		if a1.has("fx"):
			m.face = Vector2(a1["fx"], a1["fy"])
			var l0: String = a1["fl"]
			return {"list": l0, "i": i0 % m.art.count(0, l0)}
	return {}


## What stays of him: his last picture, the dune over him, the spears and the red rag, part of the ground from now on.
func _grave(m) -> void:
	a1["grave"] = 1
	var f: Dictionary = m.art.frame(m.face.x, m.face.y, "sink", 9999, true)
	var tex: AtlasTexture = f["tex"]
	var img: Image = tex.atlas.get_image().get_region(Rect2i(tex.region))
	var s := FX.sprite()
	s.name = "SandkingGrave"
	s.texture = ImageTexture.create_from_image(img)
	s.offset = f["offset"]
	# (sorted as the ground's own: whoever walks over it is drawn over it, but behind the shafts when beyond them)
	s.position = m.position
	s.offset.y += m._sprite.position.y
	m.get_parent().add_child(s)
	_keep_only(m, [["hurt", _side(m, m.face)]])
	FX.tidy(true)


# --- what he does next ---

## The next of his moves, chosen while he does what he is doing, and its pictures asked for.
func _choose(m, dist: float) -> int:
	var ph := phase_of(m)
	var ok: Array = []
	for i in acts().size():
		var a: Dictionary = acts()[i]
		if a["forced"] or cds.size() <= i or cds[i] > 0.35 or dist < float(a["near"]) or dist > float(a["far"]):
			continue
		var id := str(a["id"]).trim_prefix("sandking:")
		if id == "sweep" and ph < 1:
			continue
		if id == str(a1.get("last", "")) and id != "thrust":
			continue
		ok.append(id)
	if ok.is_empty():
		return -1
	if ok.has("burrow"):
		return _at("burrow")
	if ok.has("sweep"):
		return _at("sweep")
	# (the tail first at a hero well off, the crusher at one close; the spear between)
	var r := randf()
	if ok.has("tail") and (r < 0.7 or not ok.has("snap")):
		return _at("tail")
	if ok.has("snap") and r < 0.75:
		return _at("snap")
	return _at("thrust") if ok.has("thrust") else _at(ok.back())


func _next(m, dist: float, hero) -> void:
	var n := int(a1.get("next", -1))
	if n >= 0:
		var a: Dictionary = acts()[n]
		if dist < float(a["near"]) - 0.4 or dist > float(a["far"]) + 0.4:
			n = -1
	if n < 0:
		n = _choose(m, dist)
		a1["next"] = n
		a1["asked"] = 0.0
	if n < 0:
		return
	var id := str(acts()[n]["id"]).trim_prefix("sandking:")
	m.art.want(id, _side(m, _way_for(id)))
	match id:
		"tail": FX.want("strike")
		"burrow": FX.want("dive")
		"snap": FX.want("clamp")


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	if int(a1.get("next", -1)) < 0 or acts()[int(a1["next"])]["id"] != a["id"]:
		return false
	var id := str(a["id"]).trim_prefix("sandking:")
	var ok: bool = m.art.ready(id, _side(m, _way_for(id)))
	if not ok:
		if float(a1.get("asked", 0.0)) == 0.0:
			waits += 1
		a1["asked"] = float(a1.get("asked", 0.0)) + m.get_process_delta_time()
		wait_longest = maxf(wait_longest, float(a1["asked"]))
	return ok


func forced(m) -> int:
	if a1.get("rise") != null:
		return _at("comeup")
	if int(a1.get("hurt", 0)) != 0 and m.art.ready("hurt", _side(m, a1["ax"])):
		return _at("hurt")
	return -1


func tick(m, dt: float, dist: float, hero) -> bool:
	# (small, and wanted at any moment)
	for q in ["foot", "clamp", "gust0", "gust1", "gust2"]:
		FX.want(q)
	FX.tidy()
	_turned(hero.world - m.world)
	var ph := phase_of(m)
	if a1.get("under") != null:
		_under(m, dt, hero, ph)
		return true
	# (a phase begun: hurt, plain to see, then under the sand: never in the middle of a blow)
	if ph > int(a1["ph"]):
		a1["ph"] = ph
		a1["hurt"] = 1
		a1["next"] = -1
	if int(a1.get("hurt", 0)) != 0:
		m.art.want("hurt", _side(m, a1["ax"]))
		m.art.want("burrow", _side(m, a1["tw"]))
		FX.want("dive")
		m._cd = maxf(m._cd, 0.05)
	elif act == null and a1.get("rise") == null:
		_next(m, dist, hero)
	elif act != null and float(act["t"]) > float(acts()[act["i"]]["long"]) - 0.8 and _id() != "burrow":
		_next(m, dist, hero)
	# (what is held: what he does, his stand, what he does next)
	var keep: Array = []
	var here := _side(m, m.face)
	if a1.get("rise") != null:
		keep.append(["comeup", here])
	if act != null:
		var clip: String = acts()[act["i"]]["clip"]
		keep.append([clip, here])
		# (asked for again each frame: one not shown a while is let go of, and a long move's last pictures are)
		m.art.want(clip, here)
		if float(act["t"]) > float(acts()[act["i"]]["long"]) - 0.8:
			m.art.want("idle", here)
			keep.append(["idle", here])
	else:
		for l in ["idle", "walk"]:
			keep.append([l, here])
			keep.append([l, _side(m, a1["ax"])])
			if a1.has("fx"):
				keep.append([l, _side(m, Vector2(a1["fx"], a1["fy"]))])
		if mode != "stand":
			m.art.want("walk", here)
	var n := int(a1.get("next", -1))
	if n >= 0:
		var id := str(acts()[n]["id"]).trim_prefix("sandking:")
		keep.append([id, _side(m, _way_for(id))])
	if int(a1.get("hurt", 0)) != 0 or _id() == "hurt":
		keep.append(["hurt", _side(m, a1["ax"])])
		keep.append(["burrow", _side(m, a1["tw"])])
	_keep_only(m, keep)
	# (he sidles into line)
	var off: float = (a1["ax"] as Vector2).cross(hero.world - m.world)
	var line: bool = act == null and mode == "stand" and hero.alive and dist < float(gait()["stopAt"]) + 5.0 and absf(off) > (0.15 if a1.get("sidle") != null else float(LINE["off"])) and m.art.ready("walk", here)
	if line:
		slide(m, (a1["ax"] as Vector2).orthogonal() * -signf(off) * minf(absf(off), float(LINE["pace"]) * m.slow() * dt))
		a1["sidle"] = float(a1.get("sidle") if a1.get("sidle") != null else 0.0) + dt * 1.3
	else:
		a1["sidle"] = null
	# (the sand off his feet as he goes)
	if act == null and (mode == "walk" or line):
		a1["step"] = float(a1.get("step", 0.0)) - dt
		if float(a1["step"]) <= 0.0:
			a1["step"] = 0.27
			var side := 1.0 if randf() < 0.5 else -1.0
			_puff(m, "foot", _place(m, randf_range(-2.4, 1.4), side * 3.3), randf_range(0.8, 1.3))
			if randf() < 0.6:
				sound(m, "step_earth", 0.8)
	return false


# --- where things are ---

## The way nearest `f` of the eight he is painted from.
static func eighth(f: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0)


## The place `ahead` tiles before him and `left` tiles to his left.
static func _place(m, ahead: float, left: float) -> Vector2:
	return m.world + m.face * ahead + Vector2(m.face.y, -m.face.x) * left


func _screen(m, w: Vector2) -> Vector2:
	return MK.on(m.mgr.perils, w)


## `flat`: at the height of his own ground, where his pictures have his claws come down, not the place's.
func _puff(m, name: String, w: Vector2, k := 1.0, half := 0, over := 0.0, flat := false) -> void:
	var at: Vector2 = Iso.to_screen(w.x, w.y) + Vector2(0, m._sprite.position.y) if flat else _screen(m, w)
	FX.burst(m.get_parent(), name, at, half, over, k, randf() < 0.5)


## Sand thrown round a place, the half beyond it under him, the half before it over him; both beyond him where the place is well up the
## screen from him.
func _throw(m, name: String, w: Vector2) -> void:
	var at := _screen(m, w)
	var me: float = m.position.y
	var y := Iso.to_screen(w.x, w.y).y
	var up := at.y
	var behind := minf(y, me - 2.0)
	FX.burst(m.get_parent(), name, Vector2(at.x, up), 0, behind - up)
	FX.burst(m.get_parent(), name, Vector2(at.x, up), 1, (minf(y, me - 1.0) if y < me - 70.0 else maxf(y, me + 2.0)) - up)


## The game's answer to a blow of his that lands (held, kicked, thrown; he flashes as any blow makes him): `way` the way he goes.
func _answer(m, hero, way: Vector2, k := 1.0) -> void:
	hero.kick(float(FORCE["kick"]) * k)
	if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
		m.mgr.fx.hold_for(float(FORCE["hold"]) * k)
	hero.knock(way.normalized() if way.length() > 0.01 else m.face, float(FORCE["throw"]) * k)
	a1["force"] = {"hold": float(FORCE["hold"]) * k, "kick": float(FORCE["kick"]) * k, "throw": float(FORCE["throw"]) * k}


## The trail of blow `id`, from the top of its wind-up: begun as that is reached.
func _smear(m, id: String) -> void:
	var F: Dictionary = fight()[id]["path"]
	var s := FX.Smear.new()
	var base := Iso.to_screen(m.world.x, m.world.y)
	for q in F["at"]:
		var two_of: Array = []
		for k in [0, 3]:
			var w := _place(m, float(q[k]) / U, float(q[k + 1]) / U)
			two_of.append(Iso.to_screen(w.x, w.y) - base - Vector2(0, float(q[k + 2])))
		s.way.append(two_of)
	s.act = act
	s.from = float(fight()[id]["top"]) / 30.0
	s.hot = id == "tail"
	# (sorted with the blow: over him, but where it goes up the screen from him, behind)
	var low := 3.0 if m.face.x + m.face.y > -0.2 else -3.0
	s.position = m.position + Vector2(0, low)
	for w in s.way:
		w[0] += Vector2(0, m._sprite.position.y - low)
		w[1] += Vector2(0, m._sprite.position.y - low)
	m.get_parent().add_child(s)


func _heard(m, names: Array) -> void:
	for n in names:
		sound(m, n[0], n[1])


# --- his blows ---

func start(m, a: Dictionary, hero) -> void:
	var id := str(a["id"]).trim_prefix("sandking:")
	a1["next"] = -1
	a1["last"] = id
	a1["done"] = 0
	var hit: float = a["hit"]
	# (one of his eight ways, and how far he slides to bring it on the hero as he winds up)
	var from: Vector2 = m.world
	a1["over"] = 0.0
	if id != "burrow" and id != "comeup":
		m.face = a1["ax"]
		if LINE["most"].has(id):
			var most := float(LINE["most"][id])
			a1["over"] = clampf(m.face.cross(hero.world - m.world), -most, most)
			from = m.world - m.face.orthogonal() * float(a1["over"])
	match id:
		"thrust":
			peril(m, "sandking:lane", from, {"act": act, "from": SPEAR["from"], "to": SPEAR["to"], "half": SPEAR["half"], "lead": hit, "dur": hit})
			_heard(m, [["crank_turn", 0.5], ["atkSting", 0.8]])
		"snap":
			peril(m, "sandking:lane", from, {"act": act, "from": CRUSH["from"], "to": CRUSH["to"], "half": CRUSH["half"], "lead": hit, "dur": hit})
			_heard(m, [["scraper_claw", 0.8], ["crank_gear", 0.7]])
		"tail":
			# (he shuffles as he sinks to load it, so that it comes down where the hero stood)
			FX.want("strike")
			var reach := float(fight()["tail"]["at"]) / U
			var d: float = clampf((hero.world - from).dot(m.face), reach - float(TAIL["slide"]), reach + float(TAIL["slide"]))
			var spot: Vector2 = from + m.face * d
			a1["sx"] = spot.x
			a1["sy"] = spot.y
			a1["slide"] = d - reach
			peril(m, "sandking:disc", spot, {"act": act, "r": TAIL["r"], "lead": hit, "dur": hit})
			_heard(m, [["f1_stone", 0.6], ["chain_snap", 0.35], ["crank_turn", 0.8]])
		"sweep":
			act["rate"] = float(SWEEP["slow"])
			var top := float(fight()["sweep"]["top"]) / 30.0 / float(SWEEP["slow"])
			peril(m, "sandking:ring", m.world, {"act": act, "from": SWEEP["from"], "to": SWEEP["to"], "lead": top, "dur": top + 0.1})
			_heard(m, [["slab_quake", 0.6], ["crank_turn", 0.9]])
			m.mgr.sfx.play("bug_aggro", linear_to_db(1.0))
		"burrow":
			m.face = a1["tw"]
			cds[_at("burrow")] = 99.0
			a1["dug"] = 0
			a1["diving"] = 1
			FX.want("dive")
			_heard(m, [["ledge_crumble", 0.8], ["bug_aggro", 0.8]])
		"comeup":
			m.face = Vector2(a1["rise"])
			a1["rise"] = null
			m.world = Vector2(a1["ux"], a1["uy"])
			_throw(m, "up", _place(m, -14.0 / U, 0.0))
			_heard(m, [["slab_quake", 1.0], ["explode", 0.8], ["surge_wave", 0.9], ["bug_aggro", 1.0]])
		"hurt":
			a1["hurt"] = 0
			_heard(m, [["bug_hurt", 1.0], ["boss_roar", 0.8], ["stone_hurt", 0.8]])
			hero.kick(3.0)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var hit: float = a["hit"]
	var F := fight()
	var id := str(a["id"]).trim_prefix("sandking:")
	if float(a1.get("over", 0.0)) != 0.0 and LINE["most"].has(id):
		var top0 := float(F[id]["top"]) / 30.0
		if t0 < top0:
			slide(m, -m.face.orthogonal() * float(a1["over"]) * (smooth(minf(t1, top0) / top0) - smooth(t0 / top0)))
	if F.has(id) and F[id].has("path") and crossed(t0, t1, float(F[id]["top"]) / 30.0):
		_smear(m, id)
	match id:
		"thrust":
			if not crossed(t0, t1, hit):
				return
			_heard(m, [["pierce_lance", 0.9], ["gust", 0.6]])
			for k in [-1.0, 1.0]:
				_puff(m, "foot", _place(m, -2.2, k * 2.8), 1.5)
			_puff(m, "clamp", _place(m, 444.0 / U, 0.0), 0.9, 0, 4.0, true)
			hero.kick(2.0)
			_strike(m, a, hero, SPEAR)
		"snap":
			if crossed(t0, t1, hit):
				_heard(m, [["scraper_claw", 1.0], ["portcullis", 0.7], ["slam", 0.6]])
				var at := _place(m, 336.0 / U, 0.0)
				_puff(m, "clamp", at, 1.0, 0, 4.0, true)
				hero.kick(3.0)
				if _strike(m, a, hero, CRUSH) and int(a1.get("held", 0)) == 0 and hero.alive:
					# (shut on him: held, a moment, never the next time too)
					a1["held"] = 1
					a1["grip"] = float(CRUSH["hold"])
					word(m, hero, "Seized", Color("#ff7aa8"))
				else:
					a1["held"] = 0
			if float(a1.get("grip", 0.0)) > 0.0:
				a1["grip"] = float(a1["grip"]) - dt
				if not hero.alive:
					a1["grip"] = 0.0
					hero.held = 0.0
				elif float(a1["grip"]) <= 0.0:
					hero.held = 0.0
					_answer(m, hero, m.face)
					sound(m, "swing", 0.8)
				else:
					hero.held = maxf(hero.held, 0.08)
					var g := _place(m, 350.0 / U, 0.0)
					if is_open(m, g):
						hero.world = hero.world.lerp(g, minf(1.0, dt * 14.0))
		"tail":
			var top := float(F["tail"]["top"]) / 30.0
			if t0 < hit:
				FX.want("strike")
			if t0 < top:
				# (sliding the while)
				var k := smooth(minf(t1, top) / top) - smooth(t0 / top)
				slide(m, m.face * float(a1["slide"]) * k)
				if randf() < dt * 7.0 and absf(float(a1["slide"])) > 0.6:
					_puff(m, "foot", _place(m, randf_range(-2.4, 1.4), 3.2 * signf(randf() - 0.5)), 1.0)
			if crossed(t0, t1, top):
				_heard(m, [["gust", 0.9], ["bug_aggro", 0.7]])
			if crossed(t0, t1, hit):
				var spot := Vector2(a1["sx"], a1["sy"])
				_throw(m, "strike", spot)
				_heard(m, [["slab_quake", 1.0], ["golem_hammer", 0.9], ["ledge_crumble", 0.8]])
				hero.kick(5.0)
				a1["heaves"] = int(HEAVES[phase_of(m)])
				if open_to(hero) and hero.world.distance_to(spot) <= float(TAIL["r"]) + 0.2:
					a1["heaves"] = 1
					blow(m, hero, a["dmg"])
					_answer(m, hero, hero.world - m.world)
			# (STUCK: he heaves at it, again and again if it missed)
			var L: Array = F["tail"]["loop"]
			if t1 >= float(L[1]) / 30.0 and int(a1.get("heaves", 0)) > 0:
				a1["heaves"] = int(a1["heaves"]) - 1
				act["t"] = float(L[0]) / 30.0 + (t1 - float(L[1]) / 30.0)
				_heard(m, [["crank_turn", 0.7], ["f1_stone", 0.4]])
				_puff(m, "foot", Vector2(a1["sx"], a1["sy"]), 1.4, 0, 6.0)
			if crossed(t0, t1, float(F["tail"]["loop"][1]) / 30.0 + 0.16):
				_heard(m, [["ledge_crumble", 0.6]])
		"sweep":
			_sweep(m, a, t0, t1, hero)
		"burrow":
			if int(a1["dug"]) == 0:
				FX.want("dive")
			if int(a1["dug"]) == 0 and t1 >= 13.0 / 30.0:
				a1["dug"] = 1
				_throw(m, "dive", _place(m, float(F["burrow"]["hole"]) / U, 0.0))
				_heard(m, [["ledge_crumble", 1.0], ["surge_wave", 0.8]])
				hero.kick(3.0)
			if t1 > 0.6:
				for i in 4:
					FX.want("ripple%d" % i)
		"comeup":
			if crossed(t0, t1, hit):
				hero.kick(6.0)
				if open_to(hero) and hero.world.distance_to(m.world) <= float(UP["r"]):
					blow(m, hero, a["dmg"])
					_answer(m, hero, hero.world - m.world, 1.3)
			var down := (float(F["comeup"]["down"]) - float(F["comeup"]["out"])) / 30.0
			if crossed(t0, t1, down):
				_heard(m, [["slam", 0.9], ["stone_hurt", 0.5]])
				hero.kick(4.0)


## Struck, whoever stands in the lane of a claw as it lands: true.
func _strike(m, a: Dictionary, hero, L: Dictionary) -> bool:
	var r := rel(m, hero)
	if not open_to(hero) or r.x < float(L["from"]) - 0.2 or r.x > float(L["to"]) + 0.2 or absf(r.y) > float(L["half"]) + 0.15:
		return false
	blow(m, hero, a["dmg"])
	if L == SPEAR or int(a1.get("held", 0)) != 0:
		_answer(m, hero, m.face)
	else:
		hero.kick(float(FORCE["kick"]))
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(float(FORCE["hold"]))
	return true


## HIS TAIL ROUND HIM: slow till it is wound, then as fast as it is; it strikes whoever it passes over, once.
func _sweep(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	var F: Dictionary = fight()["sweep"]
	var top := float(F["top"]) / 30.0
	act["rate"] = float(SWEEP["slow"]) if t1 < top else 1.0
	if crossed(t0, t1, top):
		_heard(m, [["whirl", 1.0], ["gust", 1.0], ["surge_wave", 0.8]])
	var T: Array = F["tail"]
	var f0 := maxf(0.0, t0 * 30.0 - float(F["from"]))
	var f1 := t1 * 30.0 - float(F["from"])
	if f1 > 0.0 and f0 < T.size() - 1:
		f1 = minf(f1, T.size() - 1.0)
		var from := _tail_at(m, T, f0)
		# (every eighth of a frame of its way)
		var n := maxi(1, ceili((f1 - f0) * 8.0))
		for i in range(1, n + 1):
			var to := _tail_at(m, T, lerpf(f0, f1, float(i) / n))
			var quick := (to[6] as Vector2).distance_to(from[6]) * n / maxf(0.01, f1 - f0)
			if int(a1["done"]) == 0 and t1 >= top and quick > 2.0 and open_to(hero):
				var d: float = hero.world.distance_to(m.world)
				if d >= float(SWEEP["from"]) and d <= float(SWEEP["to"]) and _over(m, from, to, hero.world):
					a1["done"] = 1
					blow(m, hero, a["dmg"])
					_answer(m, hero, to[6] - from[6])
			if quick > 1.2 and i % 2 == 0:
				# (the wall of sand off it)
				var k := clampf(quick / 9.0, 0.35, 1.15)
				_puff(m, "gust%d" % (randi() % 3), to[5], k)
				if i % 4 == 0:
					_puff(m, "gust%d" % (randi() % 3), to[3], k * 0.7)
			from = to
	if crossed(t0, t1, float(F["round"]) / 30.0):
		_heard(m, [["slam", 0.7], ["ledge_crumble", 0.6], ["bug_hurt", 0.7]])
		a1["breaths"] = int(BREATHS[phase_of(m)])
	# (SPENT: he lies, and breathes)
	var L: Array = F["loop"]
	if t1 >= float(L[1]) / 30.0 and int(a1.get("breaths", 0)) > 0:
		a1["breaths"] = int(a1["breaths"]) - 1
		act["t"] = float(L[0]) / 30.0 + (t1 - float(L[1]) / 30.0)
		if int(a1["breaths"]) % 2 == 0:
			sound(m, "breeze", 0.5)


## His tail's seven joints on the ground `f` frames into its turn.
func _tail_at(m, T: Array, f: float) -> Array:
	var i := clampi(floori(f), 0, T.size() - 1)
	var j := mini(i + 1, T.size() - 1)
	var out: Array = []
	# (turned about him, not cut across: by how far off each is and which way)
	for q in 7:
		var a := Vector2(T[i][q][0], T[i][q][1])
		var b := Vector2(T[j][q][0], T[j][q][1])
		var k := f - i
		var v := Vector2.from_angle(lerp_angle(a.angle(), b.angle(), k)) * lerpf(a.length(), b.length(), k)
		out.append(_place(m, v.x / U, v.y / U))
	return out


## Whether his tail, going from `a` to `b`, goes over `h`.
func _over(m, a: Array, b: Array, h: Vector2) -> bool:
	for i in range(1, 7):
		for s in [[a[i - 1], a[i]], [b[i - 1], b[i]]]:
			if Geometry2D.get_closest_point_to_segment(h, s[0], s[1]).distance_to(h) < 0.85:
				return true
		if Geometry2D.is_point_in_polygon(h, PackedVector2Array([a[i - 1], a[i], b[i], b[i - 1]])):
			return true
	return false


func end(m, a: Dictionary, hero) -> void:
	var id := str(a["id"]).trim_prefix("sandking:")
	var ph := phase_of(m)
	a1["fx"] = m.face.x
	a1["fy"] = m.face.y
	a1["fl"] = "idle"
	m._cd = float(WAIT[ph]) * randf_range(0.9, 1.15)
	# (his last phase: two blows, one on the heels of the other)
	if ph == 2 and id in ["thrust", "snap", "tail"]:
		a1["pair"] = 1 - int(a1.get("pair", 0))
		if int(a1["pair"]) == 1:
			m._cd = 0.0
	match id:
		"snap":
			if float(a1.get("grip", 0.0)) > 0.0:
				a1["grip"] = 0.0
				hero.held = 0.0
		"hurt":
			# (and under he goes)
			a1["next"] = _at("burrow")
			cds[_at("burrow")] = 0.0
			a1["again"] = 1 if ph >= 1 else 0
			a1["bowl"] = 1 if ph == 2 else 0
			m._cd = 0.0
		"burrow":
			_go_under(m, ph)
		"comeup":
			m._cd = 0.35
			if int(a1.get("again", 0)) > 0:
				# (twice in a row)
				a1["again"] = 0
				a1["next"] = _at("burrow")
				cds[_at("burrow")] = 0.0
				m._cd = 0.0
			else:
				cds[_at("burrow")] = float(BURROW_EVERY[ph]) * randf_range(0.85, 1.15)
				a1["again"] = 1 if ph >= 1 and randf() < 0.65 else 0


func broken(m, a: Dictionary, _hero) -> void:
	if float(a1.get("grip", 0.0)) > 0.0:
		a1["grip"] = 0.0
		if m.mgr.hero != null:
			m.mgr.hero.held = 0.0
	if str(a["id"]) == "sandking:burrow" and float(act["t"] if act != null else 9.0) > 0.9:
		_go_under(m, phase_of(m))
	a1["diving"] = 0


# --- under the sand ---

func _go_under(m, ph: int) -> void:
	a1["up_side"] = null
	a1["diving"] = 0
	var at := _place(m, 2.4, 0.0)
	var h: Vector2 = m.mgr.hero.world
	var way: float = 1.0 if randf() < 0.5 else -1.0
	# (his last phase: every other time, the bowl moves)
	var bowl: bool = ph == 2 and int(a1.get("bowl", 0)) == 1
	a1["bowl"] = 1 - int(a1.get("bowl", 0)) if ph == 2 else 0
	a1["under"] = {"t": 0.0, "mode": "bowl" if bowl else "circle", "mt": 0.0, "x": at.x, "y": at.y, "a": (m.face).angle(), "way": way, "feints": int(FEINTS[ph]) if randf() < 0.8 or ph == 2 else 0,
		"run": 0.0, "v": 0.0, "bit": 0.0, "far": randf_range(3.6, 5.0), "h0": h.x}
	var s := FX.sprite()
	s.name = "SandkingRipple"
	s.modulate.a = 0.0
	m.get_parent().add_child(s)
	a1["ripple"] = s
	_heard(m, [["surge_foe", 0.7]])


## His ripple: circling, feinting, running at him; the ground marked; up.
func _under(m, dt: float, hero, ph: int) -> void:
	var u: Dictionary = a1["under"]
	u["t"] = float(u["t"]) + dt
	u["mt"] = float(u["mt"]) + dt
	var at := Vector2(u["x"], u["y"])
	var to: Vector2 = hero.world - at
	var d := to.length()
	var want := float(u["a"])
	var pace := float(PACE[ph])
	var spin := 3.4
	# (the side he will come up on: chosen for good as the ground is marked, or a hero standing dead on it turns him about for ever)
	var turned: Vector2 = a1["up_way"] if float(a1.get("up_at", -1.0)) >= 0.0 else two(to)
	var next := _side(m, turned)
	m.art.want("comeup", next)
	if a1.get("up_side") != next and m.art.ready("comeup", next):
		a1["up_side"] = next
		m.face = turned
	_keep_only(m, [["comeup", next], ["comeup" if a1.get("up_side") != null else "burrow", _side(m, m.face)]])
	match str(u["mode"]):
		"circle":
			# (round him, the ground heaving; he wonders when)
			var off: float = clampf((d - float(u["far"])) / 2.5, -0.9, 0.9)
			want = to.angle() + float(u["way"]) * (PI / 2.0) * (1.0 - off)
			if float(u["mt"]) > float(CIRCLE[ph]):
				_mode(u, "feint" if int(u["feints"]) > 0 else "home")
		"feint":
			# (straight at him, quicker, and by)
			pace *= 1.25
			spin = 5.0 if float(u["mt"]) < 0.35 else 0.6
			want = to.angle()
			if float(u["mt"]) > 1.05:
				u["feints"] = int(u["feints"]) - 1
				u["way"] = -float(u["way"])
				_mode(u, "circle" if randf() < 0.5 else "home")
				u["mt"] = float(CIRCLE[ph]) * 0.45 if u["mode"] == "circle" else 0.0
		"home":
			pace *= 1.15
			spin = 6.0
			want = to.angle()
			if d < 2.6 or float(u["mt"]) > 2.4:
				var spot: Vector2 = hero.world
				if not m.mgr.clear(spot.x, spot.y, 0.42):
					spot = at
				_mark_up(m, u, spot, float(WARN[ph]))
		"bowl":
			# (THE BOWL MOVES: he goes to the middle, and the sand runs in to him)
			var mid := _home()
			want = (mid - at).angle()
			spin = 6.0
			if at.distance_to(mid) < 1.2 or float(u["mt"]) > 2.2:
				_mode(u, "pit")
				u["x"] = mid.x
				u["y"] = mid.y
				a1["pit"] = peril(m, "sandking:pit", mid, {"r": PIT["r"], "lead": PIT["secs"], "dur": PIT["secs"]})
				_mark_up(m, u, mid, float(PIT["secs"]), true)
				_heard(m, [["slab_quake", 0.9], ["surge_warn", 0.8], ["surge_wave", 1.0]])
		"pit":
			pace = 0.0
			var mid2 := _home()
			var h: Vector2 = mid2 - hero.world
			var hd := h.length()
			if hero.alive and hd > 0.4 and hd < float(PIT["r"]) and hero.held <= 0.0:
				var pull := h / hd * float(PIT["pull"]) * minf(1.0, float(u["mt"]) / 0.5) * dt
				if is_open(m, hero.world + pull):
					hero.world += pull
			if randf() < dt * 9.0:
				_puff(m, "foot", mid2 + Vector2.from_angle(randf() * TAU) * randf_range(1.5, 7.0), 1.2)
		"mark":
			var s := Vector2(a1["ux"], a1["uy"])
			want = (s - at).angle()
			spin = 9.0
			pace = minf(pace * 1.2, at.distance_to(s) / 0.16)
	# (he goes)
	var turn := clampf(wrapf(want - float(u["a"]), -PI, PI), -spin * dt, spin * dt)
	u["a"] = wrapf(float(u["a"]) + turn, -PI, PI)
	u["v"] = move_toward(float(u["v"]), pace, dt * 22.0)
	var go := Vector2.from_angle(float(u["a"])) * float(u["v"]) * dt
	var there := at + go
	if m.mgr.map.open_at(floori(there.x), floori(there.y)) or str(u["mode"]) == "mark":
		at = there
	else:
		u["a"] = wrapf(float(u["a"]) + PI * 0.6 * float(u["way"]), -PI, PI)
	u["x"] = at.x
	u["y"] = at.y
	u["run"] = float(u["run"]) + go.length()
	m.world = at
	# (run over: jostled, as the ground goes by under him)
	u["bit"] = float(u["bit"]) - dt
	if float(u["bit"]) <= 0.0 and float(u["t"]) > 0.4 and str(u["mode"]) in ["circle", "feint", "home"] and float(u["v"]) > 3.0 and open_to(hero) and hero.world.distance_to(at) < float(RUN["r"]):
		u["bit"] = RUN["every"]
		m.fear_move = "run"
		blow(m, hero, RUN["dmg"], false)
		m.fear_move = ""
		hero.kick(2.0)
		knock(hero, at, 1.6)
	_ripple(m, u, at)
	u["snd"] = float(u.get("snd", 0.0)) - dt
	if float(u["snd"]) <= 0.0:
		u["snd"] = 0.42
		sound(m, "ledge_crumble", 0.28 + 0.25 * clampf(1.0 - d / 9.0, 0.0, 1.0))
	# (up)
	if a1.has("up_at") and float(a1["up_at"]) >= 0.0:
		a1["up_at"] = float(a1["up_at"]) - dt
		if float(a1["up_at"]) < 0.9:
			FX.want("up")
		if float(a1["up_at"]) <= 0.0:
			var up: Vector2 = a1["up_way"]
			var side := _side(m, up)
			if not m.art.ready("comeup", side) or not FX.ready("up"):
				waits += 1
				a1["up_at"] = 0.001
				return
			a1["up_at"] = -1.0
			a1["under"] = null
			a1["rise"] = up
			m.face = up
			m.world = Vector2(a1["ux"], a1["uy"])
			m._cd = 0.0
			if a1.get("ripple") != null and is_instance_valid(a1["ripple"]):
				a1["ripple"].queue_free()
			a1["ripple"] = null


static func _mode(u: Dictionary, to: String) -> void:
	u["mode"] = to
	u["mt"] = 0.0


## Where he will come up, marked `secs` before.
func _mark_up(m, u: Dictionary, spot: Vector2, secs: float, pit := false) -> void:
	a1["ux"] = spot.x
	a1["uy"] = spot.y
	a1["up_at"] = secs
	a1["up_way"] = two(m.mgr.hero.world - spot) if m.mgr.hero.world.distance_to(spot) > 0.3 else two(Vector2(cos(float(u["a"])), sin(float(u["a"]))))
	if not pit:
		_mode(u, "mark")
	peril(m, "sandking:disc", spot, {"r": UP["r"], "lead": secs, "dur": secs})
	_heard(m, [["surge_warn", 0.7], ["f1_stone", 0.7]])


## The ripple's picture: from the nearest of its sixteen ways, its slabs falling behind as it goes.
func _ripple(m, u: Dictionary, at: Vector2) -> void:
	var s = a1.get("ripple")
	if s == null or not is_instance_valid(s):
		return
	# (his painter's left is the world's right: its ways go round the other way)
	var k := posmod(roundi(-float(u["a"]) / (TAU / 16.0)), 16)
	var i := posmod(int(float(u["run"]) * U / (27.0 / 4.0)), 4)
	for q in 4:
		if q == k / 4 or absf(wrapf(-float(u["a"]) - (q * 4 + 1.5) * TAU / 16.0, -PI, PI)) < 1.1:
			FX.want("ripple%d" % q)
	var name := "ripple%d" % (k / 4)
	if FX.ready(name) or s.texture == null:
		FX.lay(s, name, (k % 4) * 4 + i, 0)
	s.modulate.a = move_toward(s.modulate.a, 0.0 if str(u["mode"]) == "pit" else (0.3 if str(u["mode"]) == "mark" and float(u["mt"]) > 0.25 else 1.0), 0.07)
	s.position = _screen(m, at)


# --- his death ---

func died(m) -> void:
	var hero = m.mgr.hero
	if float(a1.get("grip", 0.0)) > 0.0 and hero != null:
		hero.held = 0.0
	if a1.get("ripple") != null and is_instance_valid(a1["ripple"]):
		a1["ripple"].queue_free()
	a1["under"] = null
	var f := two(m.face)
	a1["die_x"] = f.x
	a1["die_y"] = f.y
	m.art.want("die", _side(m, f))
	hero.kick(6.0)
	_heard(m, [["boss_roar", 1.0], ["bug_death", 1.0], ["stone_death", 0.9]])
	# (his last blows heard as his pictures strike them: 30 to the second)
	var later := {0.8: [["slab_quake", 0.9], ["ledge_crumble", 0.7]], 1.85: [["gust", 1.0]], 2.4: [["f1_stone", 0.7]], 2.9: [["stone_hurt", 0.6]], 3.45: [["slam", 1.0], ["slab_quake", 0.7]],
		4.1: [["surge_wave", 0.7]], 5.0: [["ledge_crumble", 0.7]], 5.8: [["breeze", 0.8]]}
	for t in later:
		m.get_tree().create_timer(float(t)).timeout.connect(func() -> void:
			if is_instance_valid(m):
				_heard(m, later[t])
				if float(t) < 3.6 and is_instance_valid(hero):
					hero.kick(3.0 if float(t) != 3.45 else 5.0))
