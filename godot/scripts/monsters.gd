## The floor's monsters, as game.ts spawned them (tools/godot_export.ts saved them: floor1/monsters.json), and what they
## share: the flow field toward the hero (nav.ts flowField: out to 28 tiles, made again every 0.25 s), who sees whom (over
## open ground: floor or pit), their arrows in flight, and their pack waking with one of them (game.ts wakeUp).
## And of what the hero's words do, what spans more than one of them: LIGHTNING's arcs from the one struck to those near it
## and on from each, a moment apart (`arcs`; game.ts hitMonster, ARC_CHAIN), and the clock by which burning and poison bite
## them all, twice a second (`_dots`; game.ts updateDots), and the hero too (hero.gd dots).
## And of THE MONSTERS' OWN WORDS, what spans more than one of them: the skeleton champion's RALLYING CRY, heard only by the
## minions of his pack that carry his words (`hears_cry`, `rally`; game.ts hearsCry, rally); their shots carrying their words
## to the hero (`shoot`, `throw_spear`); and which of a blue pack has its name over it (`speaks`; render.ts drawBars).
extends Node

## (THE CELL ROW'S TWO PAINTED ANEW: things_anew.gd THINGS_ANEW, off)
const FreePlace := preload("res://scripts/free_place.gd")
const Things := preload("res://scripts/things_anew.gd")
const HeadsmanAnew := preload("res://scripts/headsman_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const SceneSafe := preload("res://scripts/scene_safe.gd")
const FoeHigh := preload("res://scripts/foe_meldshigh.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Anew := preload("res://scripts/anew.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
const ChainAnew := preload("res://scripts/chained_anew.gd")
const FleshAnew := preload("res://scripts/fleshmancer_anew.gd")
const CultAnew := preload("res://scripts/cult_anew.gd")
const Warchief := preload("res://scripts/act1/warchief.gd")
const Crawler := preload("res://scripts/act1/crawler.gd")
const Unfinished := preload("res://scripts/act1/unfinished.gd")
## (floor 7's Carrion Queen: the moves held while he is near her, act1/queen.gd WANT_MOVES)
const Queen := preload("res://scripts/act1/queen.gd")
const Brute2 := preload("res://scripts/act1/brute2.gd")
const Warden2 := preload("res://scripts/act1/warden2.gd")
const WardenAnew := preload("res://scripts/act1/warden_anew.gd")
const Qgolem2 := preload("res://scripts/act1/qgolem2.gd")
const Bat2 := preload("res://scripts/act1/bat2.gd")
const Wolf2 := preload("res://scripts/act1/wolf2.gd")
const Rubbling2 := preload("res://scripts/act1/rubbling2.gd")
const Leech2 := preload("res://scripts/act1/leech2.gd")
const Inkling2 := preload("res://scripts/act2/inkling2.gd")
const Devil2 := preload("res://scripts/act1/devil2.gd")
const Spawn2 := preload("res://scripts/act1/spawn2.gd")
const QuarryCarvers := preload("res://scripts/act1/quarry_carvers.gd")
const Dunefolk := preload("res://scripts/dunefolk/folk.gd")
const Junglefolk := preload("res://scripts/junglefolk/folk.gd")
const Shorefolk := preload("res://scripts/shorefolk/folk.gd")
const SnowSoldier := preload("res://scripts/snow/soldier.gd")
const SnowFolk := preload("res://scripts/snow/folk.gd")
const Monster := preload("res://scripts/monster.gd")
const Sfx := preload("res://scripts/sfx.gd")
const Arrow := preload("res://scripts/arrow.gd")
const MM := preload("res://scripts/monster_moves.gd")
const Perils := preload("res://scripts/perils.gd")
const Words := preload("res://scripts/words.gd")

const FLOW_REACH := 28
## (nav.ts: what a step to a side and to a corner cost; height.ts: the side steps a body may take from a tile, as bits)
const STEP_ORTH := 10
const STEP_DIAG := 14
const STEP_E := 1
const STEP_W := 2
const STEP_S := 4
const STEP_N := 8
const FAR := 1 << 30
const FLOW_EVERY := 0.25
const ARROW_R := 0.2
const HERO_R := 0.3

var map: FloorMap:
	set(v):
		map = v
		# (FAST_DOORS: a floor laid, or its map set again: the doors found for the last one thrown away)
		_shut_of = null
		_shut_rooms = null
		_shut_list = []
var sfx: Sfx
var hero  # hero.gd
var stands: Node2D
var perils: Perils
## (what the fight shows of a blow and of a word: fx.gd; the rules tell it with fx.event)
var fx
var loot  # loot.gd
## THE DECOYS (game.ts decoys, decoyFor; state.ts Decoy): {x, y, t, r, size, golem}: for `t` seconds every monster within `r` of one
## goes after it in place of the hero (monster.gd _drawn_to_decoy). The Tinkerer's Lightning Rod (her Golem, heroes/tinkerer.gd)
## puts them; whoever puts one steps it.
var decoys: Array = []


## The decoy monster `m` goes after (the nearest of those whose reach it is within), or null: it goes after the hero.
func decoy_for(m):
	var best = null
	var bd := INF
	for d in decoys:
		# (THE TINKERER'S TURRETS, coming down: only those it caught the eye of as it landed; a boss never)
		if d.has("turret") and (m.boss or not (d["only"] as Array).has(m)):
			continue
		var dist: float = m.world.distance_to(Vector2(d["x"], d["y"]))
		if float(d["t"]) > 0.0 and dist <= float(d["r"]) + m.r and dist < bd:
			best = d
			bd = dist
	return best
## (the game itself, main.gd: what of a floor's own a kind's rules reach for, the Masque's clock)
var main = null
var list: Array[Monster] = []
## (HORDES, horde.gd: the floor's crowds; null with the switch off)
var horde = null
## (shot mode: how many times each move was made)
var used := {}
var _defs := {}
var _info := {}
var _figures_dir := ""
var _flow := PackedInt32Array()
var _flow_in := 0.0
var _arrows: Array = []  # {pos, dir, speed, left, dmg, node}
var _figures := {}
## THE BOSS FOUGHT AGAIN (main.gd BOSS_RETRY): each boss of the floor as it was laid, {m, def, figure, drawn}, so that he can be made
## again as on first sight (remake)
var boss_recs: Array = []
## (render.ts drawBars, `speaks`: a blue pack's name is written once, over the first of it still standing in sight: by pack)
var speaks := {}
## (defs.ts RALLY: how long the champion's cry makes his minions' words whole, and how far from him it is heard)
const RALLY := {"dur": 5.0, "reach": 8.0}
## (defs.ts MSG.foe: the colour of a line that names something dangerous)
const MSG_FOE := Color("#ff8a3a")
## (the floor's boss has fallen, and where: the ways on open clear of him, ways.gd)
var boss_fell := false
var boss_at := Vector2.ZERO
## (FLOOR 14, THE HOUSE OF QUIET: its ward beds, each where one lying in it lies and the way it faces, and its key (`bt`): where
## the Physician's rounds lay new patients, game/act1_rules/patient.ts bedPlace, freeBeds; monsters.json `beds`)
var beds: Array = []
## (FLOOR 15, THE GREAT LIBRARY: the Censor's ground (`ground`: its tiles) and the book of stolen words (`book`: where it lies, or
## null): monsters.json `censor`, game/act1_rules/censor.ts censorGround, STOLEN_BOOK)
var censor: Dictionary = {}
## (ACT 2, THE BELLS, floors 11 to 15: the plan, its numbers, its tough ones and what the Hush raises: act2/bells.gd)
var bells: Dictionary = {}
## A THING OF A QUEST TAKEN UP WHERE IT LAY (game.ts furnaceGearTaken, templeKeyTaken): what ("gear": the forge crank's, the
## Stoker's; "key": one of the temple door's, a keybearer's) and where. The monster's own script lays it down as it falls and
## says so when the hero takes it; the floor's quest scripts listen.
signal quest_item(what: String, at: Vector2)


## FLOOR 9'S TWO SIDE BOSSES' PICTURES TAKEN IN AS THEIR LAIRS ARE ENTERED, not as the floor begins (eight big sheets each: on a
## phone, held only once he goes their way): the figure, and the area of the floor's land it keeps (the Troll Chieftain's camp,
## the land's `lair`; the Mist Wolf's glade, its `side`). Asked for off the game's thread once he is within FETCH_INTO of the
## area's edge (blobDist under it) or FETCH_NEAR tiles of the boss, so that they are in hand by the time he sees it.
const FETCH_AT := {"warchief": "lair", "mistwolf": "side"}
const FETCH_INTO := 1.6
const FETCH_NEAR := 18.0


## EVERY FLOOR'S OWN MONSTERS' PICTURES HELD ONLY NEAR HIM (baked_figure.gd `near`): a figure's sheets asked for off the game's thread
## once one of its monsters is within NEAR_FETCH tiles of him (beyond what he can see: a monster is drawn from its pictures within
## monster.gd NEAR_SHOW), and let go of once none has been within NEAR_DROP for NEAR_KEEP seconds. Looked at NEAR_EVERY seconds.
const NEAR_FETCH := 40.0
const NEAR_DROP := 52.0
const NEAR_KEEP := 10.0
const NEAR_EVERY := 0.25
var _near_in := 0.0
## (the time gone since it was last looked at: the slower the frames, the more each look counts)
var _near_gone := 0.0
## (figure name -> how long none of its has been within NEAR_DROP)
var _far_for := {}


## (LEFT AND RIGHT, perils.gd hold_true) Which of `kinds` have one near enough to want what they lay to their left and right: floor 9's
## two side bosses once their lair is entered or they are awake; the others within TRUE_NEAR.
const TRUE_NEAR := 18.0


func _true_near(kinds: Dictionary) -> Dictionary:
	var out := {}
	for m in list:
		if not is_instance_valid(m) or not kinds.has(m.kind) or out.has(m.kind) or m.dead:
			continue
		if FETCH_AT.has(m.kind):
			var area = map.area(str(FETCH_AT[m.kind])) if map != null else null
			if m.state != "sleep" or (area != null and FloorMap.blob_dist(area["blob"], hero.world) < FETCH_INTO):
				out[m.kind] = true
		elif m.world.distance_to(hero.world) <= TRUE_NEAR:
			out[m.kind] = true
	return out


func _hold_near(dt: float) -> void:
	_near_in -= dt
	_near_gone += dt
	if _near_in > 0.0 or hero == null:
		return
	_near_in = NEAR_EVERY
	var gone := _near_gone
	_near_gone = 0.0
	if perils != null and is_instance_valid(perils) and not perils._true_of.is_empty():
		perils.hold_true(_true_near(perils._true_of), gone, NEAR_KEEP)
	var nearest := {}
	for m in list:
		if is_instance_valid(m) and m.art != null and (m.art.near or m.art.lazy or m.art.deferred):
			var d: float = m.world.distance_to(hero.world)
			nearest[m.art] = minf(float(nearest.get(m.art, INF)), d)
	for name in _figures:
		var art = _figures[name]
		if art == null or not (art.near or art.deferred or art.lazy):
			continue
		art.collect()
		var d: float = float(nearest.get(art, INF))
		# (floor 9's side bosses are fetched as their lairs are entered, _fetch_lairs; let go of as any other once he is far)
		if d <= NEAR_FETCH and not art.deferred:
			art.fetch()
		if d <= NEAR_DROP:
			_far_for[name] = 0.0
			continue
		_far_for[name] = float(_far_for.get(name, 0.0)) + gone
		if float(_far_for[name]) >= NEAR_KEEP and (art.fetched or art.held() > 0):
			art.let_go()


## (monster.gd CREST_FEW 1, 2) Which of the touched ones wear their crest whole now: the CREST_NEAR nearest him and the one his aim is
## locked on (1); the one of each pack nearest him (2).
const CREST_PASS := 3.0
## (CREST_FEW 2) Each pack's crest-holder; and, for the checks, how often it has passed on, and how often today's way (the nearest
## each frame) would have.
var crest_holder := {}
var crest_hops := {}
var crest_hops_near := {}
var crest_was_near := {}


func _crests() -> void:
	if hero == null:
		return
	var touched: Array = []
	for m in list:
		if is_instance_valid(m) and not m.dead and m.royal != "":
			touched.append(m)
			m.crest_full = false
	if touched.is_empty():
		return
	touched.sort_custom(func(a, b): return a.world.distance_squared_to(hero.world) < b.world.distance_squared_to(hero.world))
	if Monster.CREST_FEW == 1:
		for i in mini(Monster.CREST_NEAR, touched.size()):
			touched[i].crest_full = true
		var t = main._touch if main != null else null
		if t != null and t.lock != null and is_instance_valid(t.lock):
			t.lock.crest_full = true
	else:
		# (2, ONE A PACK, steady: the pack's crest over its name-bearer while it has one alive and in sight (its name and its crest
		# one tag), else over the one of it nearest him; once given it stays on that one while it lives and is in sight, and passes
		# on only when another of the pack is nearer him by more than CREST_PASS tiles. Today's way, the nearest each frame, hopped
		# from one to the next as a melee shuffled)
		var packs := {}
		for m in touched:
			if not packs.has(m.pack_id):
				packs[m.pack_id] = []
			packs[m.pack_id].append(m)
		for pid in packs:
			var ms: Array = packs[pid]
			var near = ms[0]
			# (the checks: how often the crest would hop the old way, the nearest each frame)
			if crest_was_near.get(pid) != near:
				crest_hops_near[pid] = int(crest_hops_near.get(pid, 0)) + (1 if crest_was_near.has(pid) else 0)
				crest_was_near[pid] = near
			var cur = crest_holder.get(pid)
			var keep: bool = cur != null and is_instance_valid(cur) and not cur.dead and cur.seen and ms.has(cur)
			if keep and cur.world.distance_to(hero.world) - near.world.distance_to(hero.world) > CREST_PASS:
				keep = false
			if not keep:
				var pick = near
				for m in ms:
					if m.seen and m.named() and (m.rarity != "blue" or speaks.get(pid) == m):
						pick = m
						break
				if cur != null and pick != cur:
					crest_hops[pid] = int(crest_hops.get(pid, 0)) + 1
				crest_holder[pid] = pick
				cur = pick
			cur.crest_full = true


func _fetch_lairs() -> void:
	if hero == null or map == null:
		return
	for m in list:
		if not is_instance_valid(m) or m.art == null or not m.art.deferred or m.art.fetched:
			continue
		var area = map.area(str(FETCH_AT.get(m.kind, ""))) if FETCH_AT.has(m.kind) else null
		var into: bool = area != null and FloorMap.blob_dist(area["blob"], hero.world) < FETCH_INTO
		if into or m.world.distance_to(hero.world) <= FETCH_NEAR:
			m.art.fetch()
	# (one taken in a move at a time, the Troll Chieftain redrawn: what he does facing any way, all his sides, held while he is near;
	# his death once he is low)
	for m in list:
		# (floor 6's Unfinished made again, painted from all eight sides, held the same way: act1/unfinished.gd)
		if not is_instance_valid(m) or m.art == null or not m.art.lazy or m.dead:
			continue
		# (floor 2's Headsman painted anew, off: held by a rule of his own)
		if m.kind in ["headsman", "unfinished"] and m.h2 != null and m.h2.has_method("hold"):
			if m.world.distance_to(hero.world) <= FETCH_NEAR:
				m.h2.hold(m)
			continue
		if m.kind == "headsman" and m.art.name == HeadsmanAnew.DRAWN:
			if m.world.distance_to(hero.world) <= FETCH_NEAR:
				HeadsmanAnew.hold(m)
			continue
		# (a boss painted again, held his own way: anew.gd)
		if Anew.holds(m, m.world.distance_to(hero.world) <= FETCH_NEAR):
			continue
		# (floor 7's Carrion Queen, taken in a move at a time since the launch audit, 13 Dec 2026: her eight-sided pictures, 182 sheets,
		# 2.5 GB whole: act1/queen.gd WANT_MOVES)
		# (the Chained One painted anew, off: chained_anew.gd)
		if m.kind == "chained" and ChainAnew.CHAINED_ANEW:
			if m.world.distance_to(hero.world) <= FETCH_NEAR:
				ChainAnew.hold(m)
			continue
		if FleshAnew.anew(m.art):
			if m.world.distance_to(hero.world) <= FETCH_NEAR:
				FleshAnew.hold(m)
			continue
		if not (FETCH_AT.has(m.kind) or (m.kind == "unfinished" and Unfinished.UF2) or m.kind == "queen"):
			continue
		var area = map.area(str(FETCH_AT[m.kind])) if FETCH_AT.has(m.kind) else null
		var into: bool = area != null and FloorMap.blob_dist(area["blob"], hero.world) < FETCH_INTO
		if into or m.world.distance_to(hero.world) <= FETCH_NEAR:
			# (the Carrion Queen held otherwise: below)
			if m.kind == "queen":
				_hold_queen(m)
				continue
			for l in ["idle", "walk", "reel"]:
				m.art.want(l)
			if m.life < m.max_life * 0.35:
				m.art.want("die")


## THE CARRION QUEEN HELD A MOVE AT A TIME (the launch audit, 13 Dec 2026; fix G): her eight-sided pictures are 182 sheets of about
## 2000 x 2000, so only what she may show next is held while he is near her: her stand, walk and reel, and her fall once she is low,
## from the side she is seen from and the two beside it (she turns as he goes round her); her moves from the side she is seen from
## (act1/queen.gd WANT_MOVES, asked for again as each begins). What she has turned from is let go of after Queen.KEEP_MS.
func _hold_queen(m: Monster) -> void:
	m.art.keep_ms = Queen.KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	var sides := {here: true}
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		sides[int(m.art.side_of(f.x, f.y)[0])] = true
	var low := m.life < m.max_life * 0.35
	for side in sides:
		for l in ["idle", "walk", "reel"]:
			m.art.want(l, side)
		if low:
			m.art.want("fall", side)
	for l in Queen.WANT_MOVES:
		m.art.want(l, here)


## The pictures of a figure, drawn as `drawn`: what of it is read as the floor is laid (its lists; most of its sheets only near him).
static func _figure_of(figure: String, drawn: String, info: Dictionary, figures_dir: String):
	if Dunefolk.is_one(figure):
		return BakedFigure.new(Dunefolk.dir_of(figure), figure, Dunefolk.info(), false, true)
	if Junglefolk.is_one(figure):
		return Junglefolk.figure(figure)
	if Shorefolk.is_one(figure):
		return BakedFigure.new(Shorefolk.DIR, figure, Shorefolk.info(), false, true)
	# (the frozen army: snow/soldier.gd, snow/folk.gd)
	if SnowSoldier.is_one(figure):
		return BakedFigure.new(SnowSoldier.DIR, figure, SnowSoldier.info(), false, true)
	if SnowFolk.is_folk(figure):
		return BakedFigure.new(SnowFolk.DIR, figure, SnowFolk.lists(), false, true)
	if drawn == Crawler.DRAWN:
		return Crawler.its_figure()
	# (floor 4's boss as the giant it arrives as, behind its switch: amalgam.gd AMALGAM_GIANT; its old pictures' lists, 32 MB of them, are not read for it)
	if figure == "amalgam" and load("res://scripts/amalgam.gd").AMALGAM_GIANT:
		return load("res://scripts/amalgam_ink.gd").new()
	var anew = Things.figure(BakedFigure, drawn, info)
	return anew if anew != null else BakedFigure.new(figures_dir, drawn, info, FETCH_AT.has(figure), not FETCH_AT.has(figure))


## Everyone the floor's file lays, dressed as this floor has him: [he, the figure he is drawn with]; the figures themselves, in `figures`; the foremen laid apart.
static func _who_and_what(data: Dictionary, path: String, foremen: Array, info: Dictionary, figures: Dictionary, figures_dir: String) -> Array:
	var out: Array = []
	for m0 in data["monsters"]:
		if QuarryCarvers.his_own(m0, path):
			foremen.append(m0)
			continue
		# (FLOOR 6 LONGER: the foreman's and the terrace boss's hooks, act1/quarry_carvers.gd FOREMAN, TERRACE_BOSS)
		# (THE DESERT, its open dunes and its slot canyon: their own monsters in their stand-ins' places, behind its switch: dunefolk/folk.gd)
		var m: Dictionary = Dunefolk.dress(QuarryCarvers.dress(m0, path, data["defs"]), path, data["defs"])
		var figure: String = m["figure"]
		# (FLOOR 2 LONGER, THE CELL ROW: its two figures' lists are the row's own: assets/cellrow/lists.json)
		if not info.has(figure) and Monster.CELL_ROW_FIGURES.has(figure):
			var rows = JSON.parse_string(FileAccess.get_file_as_string("res://assets/cellrow/lists.json"))
			if rows is Dictionary and rows.has(figure):
				info[figure] = rows[figure]
		# (FLOOR 2'S WALL CLIMBERS: their figure's lists their own: assets/climber/lists.json; climbers.gd)
		if not info.has(figure) and Monster.CLIMBER_FIGURES.has(figure):
			var cl = JSON.parse_string(FileAccess.get_file_as_string("res://assets/climber/lists.json"))
			if cl is Dictionary and cl.has(figure):
				info[figure] = cl[figure]
		# (FLOOR 4 LONGER, THE DIGGERS' BREACH: its figures' lists are the breach's own: assets/breach/lists.json; all three of them,
		# for what the lesser fleshmancer raises and the tide: diggers_breach.gd)
		if not info.has(figure) and Monster.BREACH_FIGURES.has(figure):
			var bl = JSON.parse_string(FileAccess.get_file_as_string("res://assets/breach/lists.json"))
			if bl is Dictionary:
				for k in bl:
					if not info.has(k):
						info[k] = bl[k]
		# (the Troll Chieftain redrawn, behind its switch: act1/warchief.gd CHIEFTAIN_REDRAW; his lists his own figure's; floor 7's
		# crawler redrawn as a giant centipede, behind its own: act1/crawler.gd CENTIPEDE; floor 6's boss made again: act1/unfinished.gd UF2;
		# the brute redrawn, behind its own: act1/brute2.gd BRUTE_REDRAW, his lists as baked, brute4_lists.json)
		# (the quarry golem redrawn, behind its own: act1/qgolem2.gd QG_REDRAW, its lists as baked, qgolem4_lists.json)
		# (and the cave bat: act1/bat2.gd BAT_REDRAW; each of the ten redrawn by `redrawn`, its lists by `redrawn_lists`)
		var drawn: String = redrawn(Unfinished.figure_of(Crawler.figure_of(Warchief.figure_of(figure))))
		if drawn != figure and not info.has(drawn) and info.has(figure):
			info[drawn] = Crawler.lists_of() if drawn == Crawler.DRAWN else (redrawn_lists(drawn) if redrawn_lists(drawn) != null else info[figure])
		if not figures.has(figure):
			figures[figure] = Ahead.have("figure %s %s" % [figure, drawn], _figure_of.bind(figure, drawn, info, figures_dir))
			figures[figure].set_meta(&"drawn", drawn)
		out.append([m, drawn])
	# (the rules they fight by and what they lay on the floor, which are not in hand from the start: monster.gd BOSS_AI; those too who are only called up)
	var kinds := {}
	for k in data["defs"]:
		kinds[str(k)] = true
	for w in out:
		kinds[str(w[0]["kind"])] = true
	for k in kinds:
		Monster.rules_of(k)
	for w in out:
		if w[0].get("boss") == true:
			preload("res://scripts/anew.gd").take_in(str(w[0]["kind"]))
			load("res://scripts/boss_cine.gd").file_of(str(w[0]["kind"]))
	return out


## (NO WAITING: the figures of a floor he has yet to come to, made ahead: portal_ahead.gd. `data`: its file, for this alone)
static func draw_up(data: Dictionary, path: String, figures_dir: String) -> void:
	preload("res://scripts/who_lives.gd").settle(data, path.get_base_dir().get_file(), 0)
	var figures := {}
	_who_and_what(data, path, [], JSON.parse_string(FileAccess.get_file_as_string(figures_dir + "/lists.json")), figures, figures_dir)
	for f in figures:
		Ahead._put("figure %s %s" % [f, figures[f].get_meta(&"drawn")], figures[f])


## `held`: THE FLOOR'S PAY HELD (loot.gd PAY_HELD), its factor on every monster laid from the file but its boss (1.0: as the file has it).
func load_floor(path: String, figures_dir: String, given := {}, held := 1.0) -> void:
	var data: Dictionary = given if not given.is_empty() else JSON.parse_string(preload("res://scripts/packed.gd").text(path))
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(figures_dir + "/lists.json"))
	_defs = data["defs"]
	_info = info
	beds = data.get("beds", [])
	censor = data.get("censor", {})
	bells = data.get("bells", {})
	_figures_dir = figures_dir
	boss_recs = []
	# (FLOOR 6 LONGER: the Foreman himself, laid apart once the rest are: act1/quarry_carvers.gd his_own, lay_foreman)
	var foremen: Array = []
	# (first who they are and what they are drawn with, its long lists read; then themselves. NO WAITING, portal_ahead.gd: the first of it aside)
	var who: Array = await Ahead.aside(_who_and_what.bind(data, path, foremen, _info, _figures, figures_dir))
	# (WHO LIVES ON WHICH FLOOR: the plain ones the file laid, for what a boss calls up: who_lives.gd)
	if data.has("was"):
		_plain.merge(data["was"]["plain"])
		_any.merge(data["was"]["any"])
		if _measure.is_empty():
			_measure = data["was"]["measure"]
	for w in who:
		var m: Dictionary = w[0]
		var figure: String = m["figure"]
		var drawn: String = w[1]
		# (the first plain one of each kind, wordless, of no pack's rank: what a boss calls up of it is made as it is: call_up)
		# (one who stands in for another has the other's numbers: nobody is made after him)
		if not m.has("stood") and not _plain.has(m["kind"]) and not m["boss"] and not m["elite"] and not m["champion"] and (m["words"] as Array).is_empty() and m.get("rarity") == null:
			# (a copy without a royal's crest or a carried rune: one a royal touched made every split, risen and called-up one of its kind
			# a royal's too, each with its card: the bug hunt's second round, 25 Nov 2026)
			var t: Dictionary = m.duplicate(true)
			t.erase("royal")
			t["carries"] = []
			_plain[m["kind"]] = t
			# (the floor's own measure, from a plain one: its life and its blows over its kind's: fresh_plain)
			if _measure.is_empty() and data["defs"].has(m["kind"]):
				var D0: Dictionary = data["defs"][m["kind"]]
				if float(D0.get("life", 0)) > 0.0 and float(D0.get("dmgMin", 0)) > 0.0:
					_measure = {"life": float(m["maxLife"]) / float(D0["life"]), "dmg": float(m["dmgMin"]) / float(D0["dmgMin"])}
		if not m["boss"] and not m.has("stood") and not _any.has(m["kind"]):
			_any[m["kind"]] = m.duplicate(true)
		var mon := Monster.new()
		mon.mgr = self
		mon.setup(m, data["defs"][m["kind"]], _figures[figure])
		# (floor 6's Unfinished made again, behind its switch: his own pace, quicker; his word, 8 Dec 2026: “And his walk is too slow”)
		if drawn != figure and drawn == Unfinished.REDRAWN:
			mon.speed *= float(Unfinished.GAIT_2["pace"]) / float(Unfinished.GAIT["pace"])
		if held != 1.0 and not mon.boss:
			mon.xp *= held
		# (BOSS_RETRY: its own post, as the floor laid it, to send it back to: main.gd _retry_wake)
		mon.set_meta("post", mon.world)
		if mon.boss:
			boss_recs.append({"m": m.duplicate(true), "def": data["defs"][m["kind"]], "figure": figure, "drawn": drawn})
		stands.add_child(mon)
		list.append(mon)
		await Ahead.breath(figure)
	for m0 in foremen:
		QuarryCarvers.lay_foreman(self, m0, (data["monsters"] as Array).filter(func(b): return str(b.get("carvers", "")) == "bed"), held)
	_flow.resize(map.w * map.h)


func _process(dt: float) -> void:
	_run_later(dt)
	if horde != null:
		horde.tick(dt)
	if Monster.CREST_FEW == 1 or Monster.CREST_FEW == 2:
		_crests()
	_fetch_lairs()
	_hold_near(dt)
	CultAnew.tick(list, hero, dt)
	_flow_in -= dt
	if _flow_in <= 0.0:
		_flow_in = FLOW_EVERY
		_make_flow()
	var standing: Array[Monster] = []
	# (BINDING: what is held stands where it stood, whatever its own steps, a charge or a leap would have done; it strikes still)
	var pins: Array = []
	for m in list:
		if is_instance_valid(m) and not m.dead and m.bind_t > 0.0:
			pins.append([m, m.world])
	var dark = perils.look if perils != null else null
	for m in list:
		if is_instance_valid(m):
			# (HORDES: one asleep out of his sight steps every sixth frame: it only waits, and hundreds of them cost more than any crowd)
			if horde != null and m.state == "sleep" and horde.lets_lie(m):
				standing.append(m)
				continue
			# (HE CANNOT BE SEEN: unseen.gd)
			if hero != null and hero.unseen != null and hero.unseen.lost(m):
				hero.unseen.of(m, dt)
			else:
				m.step(dt, hero)
			standing.append(m)
			# (what its picture gives off lights the floor round it: render.ts light, monsterLit)
			m.cut_lights(dark)
	list = standing
	for q in pins:
		if is_instance_valid(q[0]):
			q[0].world = q[1]
	speaks.clear()
	for m in list:
		if not m.dead and m.seen and m.rarity == "blue" and not speaks.has(m.pack_id):
			speaks[m.pack_id] = m
	_part()
	_fly(dt)
	_dots(dt)
	_shock_beat(dt)


# --- what the hero's words do, across them ---

## (game.ts after, runLater) What is to be done a moment from now: {t: seconds left, fn}.
var _later: Array = []
## (game.ts dotT: seconds to the next bite of what burns and poisons)
var _dot_t := 0.0


## Do `fn` in `t` seconds (game.ts after).
func after(t: float, fn: Callable) -> void:
	_later.append({"t": t, "fn": fn})


func _run_later(dt: float) -> void:
	if _later.is_empty():
		return
	var due: Array = []
	for l in _later:
		l["t"] -= dt
		if l["t"] <= 0.0:
			due.append(l["fn"])
	if due.is_empty():
		return
	_later = _later.filter(func(l): return l["t"] > 0.0)
	for fn in due:
		fn.call()


## What the hero's words had begun among them is dropped (the hero fallen and come back; a check beginning afresh).
func forget() -> void:
	_later.clear()
	for m in list:
		if is_instance_valid(m):
			m.clear_afflictions()


## LIGHTNING in front (game.ts hitMonster, `r.arcs`): the hit on `m` jumps to the nearest `n` others within 3.5 tiles of it,
## each for `dmg` (plain lightning harm: no word of the hit goes with it). ARCS KEEP JUMPING (ARC_CHAIN): each arc jumps on
## from the one it struck to the nearest within 3.5 tiles that this hit has not struck, enemy to enemy, as many jumps in all
## as the hit had arcs, each 0.07 s after the last, so that the eye can follow it. How many it jumped to at once.
## (`skill`: the hero's move whose hit it is, which each it strikes is struck by last: monster.gd last_skill)
## (WORDMELDING: `meld`, the melded word in front of the move: each arc told as its, and what it carries to those it first
## strikes, Wildfire's burning, Contagion's poison, Hailstorm's chill: melds.gd arc)
func arcs(m: Monster, n: int, dmg: float, skill := -1, meld := "") -> int:
	var chain: Dictionary = Words.data()["arcChain"]
	# (THE MAGE'S TREE: Forking, lightning arcs to two more enemies)
	if hero != null and is_instance_valid(hero) and hero.has("forking"):
		n += int(preload("res://scripts/talents.gd").D["tune"]["forking"])
	var from := m.world
	var near: Array = []
	for o in list:
		if is_instance_valid(o) and not o.dead and o.state != "rise" and o.chained != 1 and o != m and o.world.distance_to(from) <= 3.5:
			near.append(o)
	near.sort_custom(func(a, b) -> bool: return a.world.distance_to(from) < b.world.distance_to(from))
	# (THE 52 DESIGNED MELDS: Seeker's lightning to the weakest, and to the one it marked first: melds52_rules.gd)
	if hero != null and is_instance_valid(hero):
		near = hero.m52.arc_pick(near, skill)
	if near.size() > n:
		near.resize(n)
	for o in near:
		_tell(_melded({"t": "arc", "x0": from.x, "y0": from.y, "x1": o.world.x, "y1": o.world.y}, meld))
		o.shock_t = float(preload("res://scripts/talents.gd").D["tune"]["shockSecs"])
		o.damage(dmg, "lightning", false, false, [], false, false, skill)
		# (Conduit: each one an arc strikes heals him)
		if hero != null and is_instance_valid(hero):
			hero.m52.arc_struck(o, skill, from)
		if meld != "" and hero != null and is_instance_valid(hero):
			hero.melds.arc(o, m, skill, dmg, near)
	if near.is_empty():
		return 0
	sfx.play("zap", linear_to_db(0.6))
	if chain["on"]:
		var struck := {m: true}
		for o in near:
			struck[o] = true
		for o in near:
			_jump(o, near.size() - 1, 1, struck, dmg, float(chain["reach"]), float(chain["gap"]), skill, meld)
	return near.size()


## (a telling marked with the melded word it is of)
static func _melded(e: Dictionary, meld: String) -> Dictionary:
	if meld != "":
		e["meld"] = meld
	return e


## WORDMELDING: is he hidden, standing in Scald's steam (game.ts updateMonsters `hidden`)? Nothing sees him to attack.
func hero_hidden() -> bool:
	if hero == null or not is_instance_valid(hero) or hero.wakes == null or not is_instance_valid(hero.wakes):
		return false
	for z in hero.wakes.list:
		if z["kind"] == "steam" and hero.world.distance_to(Vector2(z["x"], z["y"])) <= float(z["r"]):
			return true
	return false


## An arc jumps on from `from`, `left` jumps more, in `gap` x `k` seconds: to the nearest within `reach` that the hit has not
## struck (`struck`, shared by all the hit's arcs); from there on again, a gap later.
func _jump(from: Monster, left: int, k: int, struck: Dictionary, dmg: float, reach: float, gap: float, skill := -1, meld := "") -> void:
	if left <= 0:
		return
	var on := func() -> void:
		if not is_instance_valid(from):
			return
		var next: Monster = null
		var best := INF
		for o in list:
			if not is_instance_valid(o) or o.dead or o.state == "rise" or o.chained == 1 or struck.has(o):
				continue
			var d: float = o.world.distance_to(from.world)
			if d <= reach and d < best:
				best = d
				next = o
		if next == null:
			return
		struck[next] = true
		_tell(_melded({"t": "arc", "x0": from.world.x, "y0": from.world.y, "x1": next.world.x, "y1": next.world.y}, meld))
		next.damage(dmg, "lightning", false, false, [], false, false, skill)
		_jump(next, left - 1, 1, struck, dmg, reach, gap, skill, meld)
	after(gap * k, on)


## (SHOCK: seconds to the next beat; how many beats have been, and how many bolts the last one sent: for a check)
var _shock_in := 0.0
var shock_beats := 0
var shock_bolts := 0


## (how loud Shock's beat is played: the sound chat's sixteenth batch; 0.6 from 0.8, about 2.5 dB quieter, at his word, 30 Nov 2026:
## “The beat is a little aggressive.  Maybe tone that down a smidge”)
const BEAT_VOL := 0.6

## SHOCK'S BEAT (THE DAMAGE WORDS REWORKED, words.gd SHOCK; his words: “Shocked enemies periodically arc bolts to other shocked
## enemies for 40% damage.”). ONE CLOCK FOR THE WHOLE FIGHT: every words.gd shock_beat() seconds every Shocked enemy sends its bolt
## at the same instant, to the nearest other Shocked enemy within words.gd SHOCK_REACH (not shut in, not rising, not held in
## chains), for its `shock_dmg`, as lightning damage. A lone Shocked enemy sends none. A bolt is not a hit: it carries none of the
## attack's words and does not Shock or lengthen the Shock of what it strikes. Shock's own time runs here too, on the same step as
## the beat, so that a Shock of 4 seconds on a beat of 2 sends two bolts and never three, whenever in the beat it was laid.
## WHAT RIDES THE BOLTS: the three hooks today's arcs call, so that the melds whose twists rode the arcs follow by themselves:
## hero.m52.arc_pick (Seeker's bolts to the weakest), hero.m52.arc_struck (Conduit, Quicksilver, Fulgurite, Lodestone, Jinx,
## Stormglass, Galvanic, Smite) and hero.melds.arc (Wildfire, Contagion, Hailstorm), each with the move whose Shock it is. The
## Mage's Forking: each bolt to that many more (assets/talents.json tune.forking); Overcharge: `shock_more`.
## WHAT IS SHOWN AND HEARD OF IT, for now, is only what exists and the design names as able to serve: each bolt the `arc` telling
## as today's arcs are told (marked `shock`), and one `shock_beat` a beat. HOOKS FOR ART AND SOUND, drawn by fx_shock.gd (which draws the bolts itself, not the `arc`):
## {t: "shockBeat", bolts: how many, from: [[x, y], ...], to: [[x, y], ...]} once a beat on which a bolt flew; each bolt's own
## `arc` carries `shock: true`, `from` and `to` (the two monsters' ids); "shockOn" and "shockOff" are monster.gd's. SOUNDED (the sound
## chat's sixteenth batch): `shock_beat` once a beat on which a bolt flew, in place of the stand-in `zap`.
func _shock_beat(dt: float) -> void:
	if not Words.SHOCK or SceneSafe.on():
		return
	# (Shock's time runs; what has run out is no longer Shocked)
	for m in list:
		if not is_instance_valid(m) or m.shock_t <= 0.0 and m.shock_dmg <= 0.0:
			continue
		m.shock_t -= dt
		if m.shock_t < -0.0001 or m.dead:
			m.shock_end()
	_shock_in -= dt
	if _shock_in > 0.000001:
		return
	_shock_in += Words.shock_beat()
	shock_beats += 1
	shock_bolts = 0
	var shocked: Array = []
	for m in list:
		if is_instance_valid(m) and not m.dead and m.shock_dmg > 0.0 and m.state != "rise" and m.chained != 1 and not shut_in(m):
			shocked.append(m)
	if shocked.size() < 2:
		return
	var has_hero: bool = hero != null and is_instance_valid(hero)
	var forks: int = int(preload("res://scripts/talents.gd").D["tune"]["forking"]) if has_hero and hero.has("forking") else 0
	# (every bolt is aimed and sized before any lands: they all go at the same instant)
	var sends: Array = []
	for m in shocked:
		var near: Array = []
		for o in shocked:
			if o != m and o.world.distance_to(m.world) <= Words.SHOCK_REACH:
				near.append(o)
		var from: Vector2 = m.world
		near.sort_custom(func(a, b) -> bool: return a.world.distance_to(from) < b.world.distance_to(from))
		var mine: bool = has_hero and m.shock_skill >= 0 and m.shock_skill <= 2
		if mine:
			near = hero.m52.arc_pick(near, m.shock_skill)
		var n: int = 1 + forks + m.shock_more
		if near.size() > n:
			near.resize(n)
		for o in near:
			sends.append({"m": m, "o": o, "dmg": m.shock_dmg, "skill": m.shock_skill, "meld": m.shock_meld, "near": near, "mine": mine, "x": from.x, "y": from.y})
	var told := {"t": "shockBeat", "bolts": 0, "from": [], "to": []}
	for s in sends:
		var o = s["o"]
		var m = s["m"]
		if not is_instance_valid(o) or o.dead:
			continue
		var at: Vector2 = o.world
		_tell(_melded({"t": "arc", "x0": s["x"], "y0": s["y"], "x1": at.x, "y1": at.y, "shock": true, "from": m.id if is_instance_valid(m) else -1, "to": o.id}, str(s["meld"])))
		o.damage(float(s["dmg"]), "lightning", false, false, [], false, false, int(s["skill"]))
		# (THE MELDS OF THE SIX WORDS: Jarring, each bolt of his Shock Staggers: hero_melds_rules.gd)
		if is_instance_valid(hero) and hero.hw != null and is_instance_valid(o) and not o.dead:
			hero.hw.melds.run("bolt", int(s["skill"]) if int(s["skill"]) in [0, 1, 2] else -1, {"m": o, "at": o.world})
		shock_bolts += 1
		told["from"].append([s["x"], s["y"]])
		told["to"].append([at.x, at.y])
		# (THUNDER_SWAP, words.gd: while a move of his has Thunder behind, every Shock bolt of his Staggers what it strikes: the one
		# Stagger, from where the bolt came)
		if s["mine"] and is_instance_valid(hero) and Words.ONE_STAGGER and hero.melds.thunder_behind() and not o.dead:
			o.stagger_from(Vector2(s["x"], s["y"]))
		if s["mine"] and is_instance_valid(hero):
			hero.m52.arc_struck(o, int(s["skill"]), Vector2(s["x"], s["y"]))
			if str(s["meld"]) != "" and is_instance_valid(m):
				hero.melds.arc(o, m, int(s["skill"]), float(s["dmg"]), s["near"])
	if shock_bolts > 0:
		told["bolts"] = shock_bolts
		_tell(told)
		# (THE SOUND CHAT'S: one crack a beat, however many bolts fly, three takes and never the same twice running; the
		# Lightning hit that Shocked them keeps its own `zap`. assets/sound/README.md, sixteenth batch)
		sfx.play("shock_beat", linear_to_db(BEAT_VOL))


## BURNING AND POISON BITE, twice a second (game.ts updateDots): what burns takes half its burning a second, what is poisoned
## half its poison a second; neither flashes it.
var _dot_odd := false
var _burn_sum := 0.0
func _dots(dt: float) -> void:
	_dot_t -= dt
	if _dot_t > 0.0:
		return
	_dot_t += 0.5
	# (THE DEMON: one Burn number an enemy a second, both halves of it: heroes/demon.gd)
	var whole: bool = hero != null and is_instance_valid(hero) and hero.cls == "demon"
	# (and with more than six of them burning, one number for them all, over the far edge of his ring)
	var crowd: bool = whole and hero.kit != null and hero.kit.crowded()
	_dot_odd = not _dot_odd
	for m in list:
		if not is_instance_valid(m) or m.dead or SceneSafe.sets_aside(m):
			continue
		if whole:
			m.burn_owed += m.burn_dps * 0.5 if m.burn_t > 0.0 else 0.0
			if m.burn_owed > 0.0 and (_dot_odd or m.burn_t <= 0.0 or m.burn_owed >= m.life):
				var owed: float = maxf(1.0, roundf(m.burn_owed))
				m.burn_owed = 0.0
				m.hush = crowd
				m.hushed = 0.0
				m.damage(owed, m.burn_el, false, false, [], false, true)
				m.hush = false
				_burn_sum += m.hushed
		elif m.burn_t > 0.0:
			m.damage(maxf(1.0, roundf(m.burn_dps * 0.5)), m.burn_el, false, false, [], false, true)
		if not m.dead and m.poison_t > 0.0 and m.poison_dps > 0.0:
			var tick := maxf(1.0, roundf(m.poison_dps * 0.5))
			m.damage(tick, "poison" if Words.POISON_KIND else "phys", false, false, [], true)
			# (WORDMELDING, SIPHON: the poison of an attack carrying it heals him as it eats: melds.gd)
			if hero != null and is_instance_valid(hero):
				hero.melds.siphon(m, tick)
		# (WORDMELDING, FROSTBITE in front: a chilled enemy loses life, a frozen one twice as fast)
		if not m.dead and m.bite_dps > 0.0 and (m.chill_t > 0.0 or m.frozen_t > 0.0):
			m.damage(maxf(1.0, roundf(m.bite_dps * 0.5 * (2.0 if m.frozen_t > 0.0 else 1.0))), "frost", false, false, [], false, true)
		# (THE LAST WORDS: Bleeding's, more while it walks)
		if not m.dead and m.bleed_t > 0.0 and m.bleed_dps > 0.0:
			var moved: bool = m.bleed_at != Vector2.INF and m.world.distance_to(m.bleed_at) > 0.15
			m.bleed_at = m.world
			# (THE HIGH CITY'S RUNES MELDED: each meld's own wound: mh_bleed.gd)
			var bite: float = m.bleed_dps * 0.5 * ((m.bleed_move if m.bleed_move > 0.0 else 1.0) if moved else 1.0)
			if hero != null and is_instance_valid(hero):
				bite = hero.last.high.bleed.tick(m, bite, moved)
			if bite > 0.0:
				m.damage(maxf(1.0, roundf(bite)), "phys", false, false, [], false, true, m.last_skill)
		# (THE WARLOCK: his hellfire, and the curse's smoulder)
		if not m.dead and m.hell_t > 0.0 and m.hell_dps > 0.0:
			m.damage(maxf(1.0, roundf(m.hell_dps * 0.5)), m.hell_el, false, false, [], false, true, m.last_skill)
		if not m.dead and m.curse_t > 0.0 and m.curse_dps > 0.0:
			m.damage(maxf(1.0, roundf(m.curse_dps * 0.5)), "phys", false, false, [], false, true, m.last_skill)
	if _burn_sum > 0.0 and whole and (_dot_odd or not crowd):
		hero.kit.tell_burn(_burn_sum)
		_burn_sum = 0.0
	# (and what burns and poisons the hero, on the same clock)
	if hero != null and is_instance_valid(hero):
		hero.dots()


## (THE WARLOCK, game.ts spreadBurns) A cursed one has died: every burn on it leaps to each enemy within 3.5 tiles, and burns there as
## on it (a stronger one taking the place of a weaker; the longer time kept).
func spread_burns(d) -> void:
	var to: Array = []
	for m in list:
		if not is_instance_valid(m) or m == d or m.dead or shut_in(m) or m.world.distance_to(d.world) > 3.5 + m.r:
			continue
		to.append({"id": m.id, "x": m.world.x, "y": m.world.y})
		for pair in [["hell_t", "hell_dps"], ["curse_t", "curse_dps"], ["burn_t", "burn_dps"], ["poison_t", "poison_dps"], ["bleed_t", "bleed_dps"]]:
			var t: float = d.get(pair[0])
			var dps: float = d.get(pair[1])
			if t <= 0.0 or dps <= 0.0:
				continue
			var have: float = m.get(pair[0])
			var have_dps: float = m.get(pair[1])
			# (its burn passed on as its own fire, without the melds' heat on it, and its poison with its doses, so that neither grows from
			# one to the next without end: a line of them passed Brand's double on and doubled it again, 200 a second to 6,400 in six;
			# a poison passed on took eight more doses on top. The bug hunt's third round, 25 Nov 2026: monster.gd burn_base)
			if pair[0] == "burn_t":
				m.burn_t = maxf(t, have)
				if have <= 0.0:
					m._burn_out()
					m.burn_dps = d.burn_base()
				elif d.burn_base() > m.burn_base():
					m.burn_dps = d.burn_base() * m.burn_k
				continue
			m.set(pair[0], maxf(t, have))
			if have <= 0.0 or dps > have_dps:
				m.set(pair[1], dps)
				if pair[0] == "poison_t":
					m.poison_n = maxi(int(m.poison_n), int(d.poison_n))
		if m.last_skill < 0:
			m.last_skill = d.last_skill
	if not to.is_empty():
		_tell({"t": "spread", "x": d.world.x, "y": d.world.y, "to": to})
		sfx.play("fire", linear_to_db(0.7))


func _tell(e: Dictionary) -> void:
	if fx != null:
		fx.event(e)


## (the count of blows by which a hurt voice is heard now and then: game.ts hurtTick)
var hurt_tick := 0
## (ENDLESS MODE: on an endless level what its monsters are made stronger by, against the floor's own, main.gd endless_strength
## {life, boss, dmg, xp, words}; {} anywhere else: monster.gd setup)
var strength := {}
var _voiced := {}


## A voice heard no oftener than every `gap` seconds (game.ts enemyRec).
## THE BOSSES' CALLED LINES IN THEIR OWN VOICES (engine/audio.ts speakBoss, BOSS_VOICES: a mumble in a voice of his own, made in code
## by the game; here the game's own voices' takes of every line, tools/godot_voices.mjs, assets/voices): what each boss's big moves
## call out (BOSS_CALL_LINES), the takes of each line, how long a line stays up and how often (BOSS_CALLS).
const VOICES_DIR := "res://assets/voices/"
static var _voices = null


static func voices() -> Dictionary:
	if _voices == null:
		_voices = JSON.parse_string(FileAccess.get_file_as_string(VOICES_DIR + "voices.json")) if FileAccess.file_exists(VOICES_DIR + "voices.json") else {"calls": {}, "voices": {}, "tune": {"sayFor": 1.8, "gap": 5.0, "basicGap": 20.0}}
		# (THE WARPED WORDSMITH SPEAKS, in a real voice, his pick: his lines' takes, tools/godot_wsboss_voice.sh)
		if FileAccess.file_exists(VOICES_DIR + "wsboss/voices.json"):
			_voices["voices"]["wsboss"] = JSON.parse_string(FileAccess.get_file_as_string(VOICES_DIR + "wsboss/voices.json"))
		# (THE OTHER TALKING BOSSES IN REAL VOICES, his word: “Go ahead and do the voices for the other speaking bosses as well”; each
		# boss's lines' two takes, tools/godot_boss_voices.sh, in place of the game's mumble)
		if FileAccess.file_exists(VOICES_DIR + "real/voices.json"):
			var real: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(VOICES_DIR + "real/voices.json"))
			for kind in real:
				_voices["voices"][kind] = real[kind]
	return _voices


## (the game's main.ts: a bossSay with his voice, speakBoss(kind, text)) A line said in a boss's own voice: one of its two takes. How
## long it is heard, in seconds (0: he has no voice for it).
func speak(kind: String, text: String) -> float:
	var takes: Array = voices()["voices"].get(kind, {}).get(text, [])
	if takes.is_empty():
		return 0.0
	var path: String = VOICES_DIR + str(takes.pick_random())
	sfx.play_path(path)
	said_aloud.append([kind, text])
	var st = load(path) if ResourceLoader.exists(path) else null
	return float(st.get_length()) if st != null else 0.0


## (for the checks: each line said aloud, [kind, text])
var said_aloud: Array = []


## (a check that films a fight: the film's own time, so that the same cries are kept back however fast the machine draws; under 0, the game: the clock's)
var film_clock := -1.0
func now_() -> float:
	return Time.get_ticks_msec() / 1000.0 if film_clock < 0.0 else film_clock


func voice(name: String, gap: float, db: float, keep := 1) -> void:
	var now := now_()
	if now - float(_voiced.get(name, -1000.0)) < gap:
		return
	_voiced[name] = now
	if keep > 1 and not kept_cry(name, keep):
		return
	sfx.play(name, db)


## THE ENEMIES' GRUNT AND DEATH CRY A THIRD AS OFTEN, BY A COUNT (game.ts keptCry, sound_families.ts ENEMY_KEEP: the sound chat's
## fourteenth batch, his picks “Enemies' grunts” and “Rarer, and more takes (Recommended)”): where a family's grunt would be heard
## it is on that family's 1st, 4th, 7th … time; its 1st, 4th, 7th … death cries out, its others die with the plain sound of one
## with no voice. A count, not the dice. Champions always cry; the bosses and the cry on seeing him are as they were.
const ENEMY_KEEP := {"hurt": 3, "death": 3}
var cry_count := {}
func kept_cry(name: String, keep: int) -> bool:
	var n: int = cry_count.get(name, 0)
	cry_count[name] = n + 1
	return n % keep == 0


## THE SKELETON CHAMPION'S CRY (game.ts hearsCry): whether one of his minions would hear it: one of his pack that carries his
## words at half, within RALLY.reach of him, and not rallied but now (more than a second of it left).
func hears_cry(m: Monster) -> bool:
	for o in list:
		if is_instance_valid(o) and not o.dead and o != m and o.pack_id == m.pack_id and o.rarity == "minion" and not o.half.is_empty() and o.rally_t <= 1.0 and o.world.distance_to(m.world) <= RALLY["reach"]:
			return true
	return false


## HE CRIES OUT (game.ts rally): his minions within RALLY.reach of him have his words whole for RALLY.dur seconds; the roar,
## the screen kicked, and the line that says so.
func rally(m: Monster) -> void:
	for o in list:
		if not is_instance_valid(o) or o.dead or o == m or o.pack_id != m.pack_id or o.rarity != "minion":
			continue
		if o.world.distance_to(m.world) <= RALLY["reach"]:
			o.rally_t = RALLY["dur"]
	used["rallied"] = used.get("rallied", 0) + 1
	# (the Moth painted anew makes no such sound)
	if not (m.kind == "moth" and Anew.on("moth")):
		sfx.play("boss_roar", linear_to_db(0.5))
	if hero != null:
		hero.kick(1.0)
	if loot != null:
		loot.say("%s rallies his pack" % m.title, MSG_FOE)


## Whether a boss wakes with no roar: he has an entrance in the game, and it plays now, or it does not (a retry) and he has no voice of his own.
func _staged(m: Monster) -> bool:
	# (the Unfinished's opening is his own: act1/unfinished.gd opens)
	if m.h2 != null and m.h2.has_method("opens"):
		return m.h2.opens(m)
	var C = load("res://scripts/boss_cine.gd")
	if not C.BOSS_INTROS or C.spec_of(str(m.kind)).is_empty():
		return false
	return C.takes(m) or not Monster.BOSS_VOICE.has(m.kind)


## Pack-mates within 14 tiles wake with it; a boss roars, the others call out.
func wake(m: Monster) -> void:
	# (THE CELL ROW: nothing wakes one shut in his cell; his door and his turn do: cell_row.gd)
	if m.held_in:
		return
	# (THE CHAINED RARE: nothing wakes him while his chains hold: chained_rare.gd)
	if m.chained == 1:
		return
	var voice: String = Monster.CityTwo.voice(m.kind, Monster.VOICE.get(m.kind, ""))
	if m.h2 != null and m.h2.has_method("wake_voice"):
		# (one with a voice of his own: headsman_fight.gd)
		m.h2.wake_voice(m)
	elif m.boss and m.kind == "moth" and Anew.on("moth"):
		# (the Moth painted anew wakes without a sound: her scream as she dies is the first she ever makes)
		pass
	elif m.boss and _staged(m):
		# (NO ROAR AT THE DOOR: a boss who has an entrance wakes without one: its own sounds begin it, boss_cine.gd. Fought again
		# after a fall, with no entrance, the common roar is not heard either: his line and the music begin the fight; a voice of his own is)
		pass
	elif m.boss and Monster.BOSS_VOICE.has(m.kind):
		# (a boss who roars: his own roar as the fight begins: game.ts wakeUp)
		if m.kind == "stag" and Monster.Stags.STAG_ANEW:
			# (THE HOLLOW STAG DRAWN ANEW bellows once as he comes: in his entrance, waiting in his tree for it; without one, here)
			if not m.has_meta("came") and not m.has_meta("branches"):
				Monster.Stags.bellow(self)
		elif not (m.kind == "amalgam" and m.h2 != null and m.h2.get("giant") != null and load("res://scripts/boss_cines/amalgam.gd").AMALGAM_INTRO):
			# (the giant Amalgamation has roared as his entrance ends: not again at once)
			sfx.play(str(Monster.BOSS_VOICE[m.kind]) + "_roar")
	elif m.kind == "stoker" and m.has_meta("roars_in_scene"):
		# (painted anew: he roars in his arrival, once: boss_cines/stoker.gd)
		pass
	elif m.kind == "stoker" and sfx.new_on():
		# (THE STOKER's own roar as he wakes: the new sound batch, sfx.gd NEW_SOUNDS)
		sfx.play("stoker_roar")
	elif m.h2 != null and m.h2.has_method("own_voice"):
		m.h2.own_voice(m, "wake")
	elif voice != "":
		sfx.play(voice + "_aggro", -4.0)
	elif m.boss and Anew.new_fight(m):
		# (no stock roar for any of the new fights: his line, his gate and the music begin it)
		pass
	elif m.boss:
		sfx.play("boss_roar")
	if Anew.new_fight(m, m.art != null and str(m.art.name).begins_with("turnkey")):
		preload("res://scripts/fight_mix.gd").lay(m)
	m.wake_up()
	if m.pack_id < 0:
		return
	for o in list:
		if is_instance_valid(o) and o != m and o.pack_id == m.pack_id and o.world.distance_to(m.world) <= Monster.WAKE_PACK:
			# (one who wakes only for the hero himself, not for his pack: the Quarry's Foreman at his work, act1/foreman.gd wakes_alone)
			if o.h2 != null and o.h2.has_method("wakes_alone") and o.h2.wakes_alone():
				continue
			o.wake_up()


## The monsters a blow at (from, facing `way`) reaches: those within `reach` + their radius in front of him (dot at
## least 0.35), or within 0.9 + their radius whichever way; the one hit is the best of them, nearest and most in front
## (game.ts strike: score = dist - dot * 0.5).
func strike_target(from: Vector2, way: Vector2, reach: float, min_dot := 0.35) -> Monster:
	var best: Monster = null
	var best_score := INF
	for m in list:
		if not is_instance_valid(m) or m.dead or m.state == "rise" or shut_in(m):
			continue
		var to := m.world - from
		var dist := to.length()
		var dot := way.dot(to / dist) if dist > 0.001 else 1.0
		if not ((dist <= reach + m.r and dot >= min_dot) or dist <= 0.9 + m.r):
			continue
		var score := dist - dot * 0.5
		if score < best_score:
			best_score = score
			best = m
	return best


## A plain blow all round a point: every monster standing within `rad` + its own radius is struck, each by its own roll
## (`roll` gives one hit). How many were struck. (The hero's own moves do not strike through this any more: each of their
## hits carries its words, hero.gd _blast and hit_monster.)
func blast(at: Vector2, rad: float, roll: Callable, spare: Object = null) -> int:
	var n := 0
	for m in list:
		if not is_instance_valid(m) or m.dead or m.state == "rise" or m == spare or shut_in(m):
			continue
		if m.world.distance_to(at) <= rad + m.r:
			m.hurt(roll.call())
			n += 1
	return n


## The nearest monster still standing within `reach` tiles (to aim a blow made from the keys).
func nearest(from: Vector2, reach: float) -> Monster:
	var best: Monster = null
	var best_d := reach
	for m in list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.state != "rise" and m.world.distance_to(from) <= best_d and not shut_in(m):
			# (the Mist Wolf in its ring of eyes, its fight thought anew: act1/wolf_fight.gd)
			if m.h2 != null and m.h2.has_method("unaimed") and m.h2.unaimed(m):
				continue
			best_d = m.world.distance_to(from)
			best = m
	return best


func clear(x: float, y: float, r: float, fly := false) -> bool:
	# (game.ts free: a monster that walks goes by the walk grid, the rules of height and the slanting walls, and a shut door
	# holds it; one that flies, a bat, by the open grid alone: floor_map.gd free)
	# (floor 10's causeway to its boss, act1/f10_gate.gd: no monster on it)
	if map.keep_off != null and map.keep_off.call(x, y, r):
		return false
	if not fly:
		return map.fits(x, y, r, false, true)
	for ty in range(floori(y - r), floori(y + r) + 1):
		for tx in range(floori(x - r), floori(x + r) + 1):
			if not map.open_at(tx, ty):
				return false
	return true


## May a body step from tile (tx, ty) to the one (dx, dy) from it by the rules of height (height.ts: never over a ledge, a
## flight of stairs only at its ends; a corner only if both ways round are open)? Always, on a floor of one height.
func may_step(tx: int, ty: int, dx: int, dy: int) -> bool:
	return map.step.is_empty() or map.may_overlap(tx, ty, tx + dx, ty + dy)


## Whether `a` sees `b`: every tile on the line between them is open ground (not a shut door: game/doors.ts); with SHOTS OVER THE
## GAPS on (floor_map.gd SHOOT_OVER), open water and the drop are seen over, both ways.
func sees(a: Vector2, b: Vector2) -> bool:
	var d := b - a
	var n := int(ceil(d.length() * 4.0))
	for i in range(1, n):
		var p := a + d * (float(i) / n)
		if not map.sight_at(floori(p.x), floori(p.y)):
			return false
	return true


## Whether whoever goes from `a` straight to `b` has ground under him all the way: sight goes over a grave and over water, feet do not.
func walks(a: Vector2, b: Vector2) -> bool:
	var d := b - a
	var n := int(ceil(d.length() * 4.0))
	for i in range(1, n):
		var p := a + d * (float(i) / n)
		if not map.passable(floori(p.x), floori(p.y)):
			return false
	return true


## (WHAT GOES FOR HIS ENEMIES ON ITS OWN: her Golem and its tesla coil, her Contraptions and their bolts' leaps, the Bound Demon and
## the Damned Souls, the Ranger's companions, the Fleshmancer's Brand's risen, the Mage's Stormcaller) Whether one of them at `from`
## sees monster `m`: a clear line to it, as `sees`; or, where its own rules say where it is seen from (`sighted`: the Drowned Eye's
## tentacles, rooted in the water off his stone, the line to them over what is no ground), as they say. (Mended 2 Dec 2026, his
## words of 1 Dec: “the contraptions from the tinkerer dont shoot at the drowned eyes tentacles”: by `sees` alone none was ever seen.)
func friend_sees(from: Vector2, m) -> bool:
	if m.h2 != null and m.h2.has_method("sighted"):
		return m.h2.sighted(m, from)
	return sees(from, m.world)


## Whether a blow of one of those would hurt `m` now (monster.gd hurt): not a boss who waits, not out of reach by its own rules (the
## Drowned Eye's body in his first two phases, one of the drowned under the water, the Fleshmancer gone under the floor), not
## invulnerable, not warded (the Drowned Eye while an obelisk burns). What would turn every blow away is not gone for, so that
## nothing is spent on it, again and again, while what can be hurt stands by.
func friend_hurts(m) -> bool:
	if m.waits:
		return false
	var r = m.h2
	if r == null:
		return true
	if r.has_method("reachable") and not r.reachable(m):
		return false
	if r.has_method("invulnerable") and r.invulnerable(m):
		return false
	if r.has_method("ward_up") and r.ward_up(m):
		return false
	return true


## (game.ts shutIn) What is in a room whose door is shut is out of the hero's reach altogether, awake or not, for as long as he
## is outside it: no blow, blast or shot of his reaches it, and it is no fight.
func shut_in(m) -> bool:
	# (THE CHAINED RARE, held by his chains: out of his reach as what is shut in is, until he breaks them: chained_rare.gd)
	if m is Object and m.get("chained") == 1:
		return true
	# (THE CELL ROW: one shut in his cell, till his turn comes to come out: cell_row.gd)
	if m is Object and (m.get("held_in") == true or m.get("unseen") == true):
		return true
	if m is Object and m.get("passed") == true:
		return true
	if map == null or map.doors.is_empty() or hero == null:
		return false
	# (FAST_DOORS: the same doors asked in the same order, each one's room found once for the floor, not for every call; with
	# SHUT_SAME on, for its check, both ways each time, the switch's own answered and any difference counted)
	if shut_same:
		var fast := _shut_fast(m)
		var slow := _shut_slow(m)
		shut_same_calls += 1
		if fast != slow:
			shut_same_diff += 1
		if slow:
			shut_same_yes += 1
		return fast if fast_doors() else slow
	return _shut_fast(m) if fast_doors() else _shut_slow(m)


## (SHUT_SAME, for --only=shutsame: every ask of shut_in answered both ways, counted)
static var shut_same := false
static var shut_same_calls := 0
static var shut_same_diff := 0
static var shut_same_yes := 0


## THE FRAME MADE LIGHTER (docs/audit/2026-12-23/frame/NUMBERS.md): the rooms that shut one in now (their door shut, he outside), worked out again
## only when he has moved or a door has been set; and each monster's answer kept while it stands where it stood and those rooms are
## the same. The melds' rules ask it of every monster of the floor five times a frame. (`--only=shutsame` asks both ways.)
func _shut_fast(m) -> bool:
	var doors := _shut_doors()
	if _in_doors != FloorMap.doors_set or _in_hero != hero.world or not is_same(_in_list, doors):
		_in_doors = FloorMap.doors_set
		_in_hero = hero.world
		_in_list = doors
		var now: Array = []
		for e in doors:
			if int(e[0]["want"]) == 0 and not (e[1] as Dictionary).is_empty() and not FloorMap.in_room(e[1], hero.world):
				now.append(e[1])
		var same := now.size() == _in_rooms.size()
		for i in now.size():
			same = same and is_same(now[i], _in_rooms[i])
		if not same:
			_in_rooms = now
			_in_no += 1
	if _in_rooms.is_empty():
		return false
	var it := m as Monster
	if it == null:
		return _in_any(m.world)
	if it.shut_no != _in_no or it.shut_at != it.world:
		it.shut_no = _in_no
		it.shut_at = it.world
		it.shut_is = _in_any(it.world)
	return it.shut_is


func _in_any(at: Vector2) -> bool:
	for r in _in_rooms:
		if FloorMap.in_room(r, at):
			return true
	return false


var _in_doors := -1
var _in_hero := Vector2.INF
var _in_list: Array = []
var _in_rooms: Array = []
## (which set of rooms it is: every set of every floor its own number)
static var _in_no := 0


func _shut_slow(m) -> bool:
	for d in map.doors:
		# (a door that is shut; THE MIX: a lever's gate that is down; a sealed door. Not the boss's gate, nor a locking room's:
		# when those are down the hero is inside)
		if not (d["kind"] in ["door", "gate", "worddoor"]) or int(d["want"]) != 0:
			continue
		var r: Dictionary = map.room(int(d["room"]))
		if FloorMap.in_room(r, m.world) and not FloorMap.in_room(r, hero.world):
			return true
	return false


## FAST_DOORS (the launch audit: floor 5's frames the slowest of all, 3.3 times the town's). Whether a monster is shut in
## (shut_in) is asked for every monster many times a frame (by the words' rules on him, melds52_rules.gd and last_words.gd, each
## asking it of every monster), and each time it went through the floor's doors and, for each shut one, through every room of the
## floor to find that door's room: on floor 5 (14 doors, 22 rooms, 278 monsters) about 1300 asks a frame at near 30 microseconds
## each, near forty milliseconds of a frame of eighty; floor 4 the same; a floor with no doors nothing. With it on, the doors of the
## three kinds that shut one in are found once for the floor, each with its room, and each ask goes through those only: the same
## answer every time (1.38 million asks on floors 1 to 5 answered both ways: none differed), about seven milliseconds a frame.
## Nothing is drawn by it. ON (the main chat's ruling, 19 Dec 2026: it draws nothing and its answers were proven the same call for
## call; the game's frames are not the same from run to run, so the drawing could not be compared dot for dot). The doors found
## are thrown away whenever the map is set (a floor laid: main.gd makes the floor's monsters and sets it). `--fastdoors=0` for the
## old way, to compare; `--only=shutsame` (check_floor_cost.gd) answers every ask both ways across floors 3, 4, 5 and 16.
const FAST_DOORS := true
static var _fast_arg := -1


static func fast_doors() -> bool:
	if _fast_arg < 0:
		_fast_arg = 2
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--fastdoors="):
				_fast_arg = int(a.substr(12))
	return FAST_DOORS if _fast_arg == 2 else _fast_arg == 1


## (FAST_DOORS: the floor's doors of the kinds that shut one in, in their order, each with its room, [door, room]; found again
## whenever the floor's list of doors or of rooms is another, or has changed its length)
var _shut_list: Array = []
var _shut_of = null
var _shut_rooms = null
var _shut_n := -1
var _shut_rn := -1


func _shut_doors() -> Array:
	if not is_same(_shut_of, map.doors) or not is_same(_shut_rooms, map.rooms) or _shut_n != map.doors.size() or _shut_rn != map.rooms.size():
		_shut_of = map.doors
		_shut_rooms = map.rooms
		_shut_n = map.doors.size()
		_shut_rn = map.rooms.size()
		_shut_list = []
		for d in map.doors:
			if d["kind"] in ["door", "gate", "worddoor"]:
				_shut_list.append([d, map.room(int(d["room"]))])
	return _shut_list


## The way down a flow field from where a body stands (nav.ts flowDir): toward the middle of the neighbouring tile that gives
## the shortest walk left (what is left from it and the step to it: 10 to a side, 14 to a corner), among those nearer than
## this one; a corner only where it is not cut. Nothing where no neighbour is nearer, or the tile was not reached.
func flow_dir(at: Vector2, field = null) -> Vector2:
	var f: PackedInt32Array = _flow if field == null else field
	var w := map.w
	var h := map.h
	var tx := floori(at.x)
	var ty := floori(at.y)
	if tx < 0 or ty < 0 or tx >= w or ty >= h:
		return Vector2.ZERO
	var i := ty * w + tx
	var here := f[i]
	if here <= 0:
		# (already on the tile, or one the field did not reach: steered to a neighbour it did, if there is one)
		if here == 0:
			return Vector2.ZERO
		here = FAR
	var steps := not map.step.is_empty()
	var st: int = map.step[i] if steps else 15
	var left := tx > 0 and _pass(i - 1) and (st & STEP_W) != 0
	var right := tx < w - 1 and _pass(i + 1) and (st & STEP_E) != 0
	var up := ty > 0 and _pass(i - w) and (st & STEP_N) != 0
	var down := ty < h - 1 and _pass(i + w) and (st & STEP_S) != 0
	var best := FAR + STEP_DIAG
	var b := Vector2i.ZERO
	# (side neighbours; the tile he stands on may not be walkable, so a neighbour at 0 always counts)
	for q in [[tx > 0 and (left or (f[i - 1] == 0 and (st & STEP_W) != 0)), i - 1, -1, 0], [tx < w - 1 and (right or (f[i + 1] == 0 and (st & STEP_E) != 0)), i + 1, 1, 0],
			[ty > 0 and (up or (f[i - w] == 0 and (st & STEP_N) != 0)), i - w, 0, -1], [ty < h - 1 and (down or (f[i + w] == 0 and (st & STEP_S) != 0)), i + w, 0, 1]]:
		if not q[0]:
			continue
		var d: int = f[q[1]]
		if d >= 0 and d < here and d + STEP_ORTH < best:
			best = d + STEP_ORTH
			b = Vector2i(q[2], q[3])
	# (corners, only where the corner is not cut; where there are ledges, only if it could be made either way round)
	for q in [[left and up and (not steps or ((map.step[i - 1] & STEP_N) != 0 and (map.step[i - w] & STEP_W) != 0)), i - w - 1, -1, -1],
			[right and up and (not steps or ((map.step[i + 1] & STEP_N) != 0 and (map.step[i - w] & STEP_E) != 0)), i - w + 1, 1, -1],
			[left and down and (not steps or ((map.step[i - 1] & STEP_S) != 0 and (map.step[i + w] & STEP_W) != 0)), i + w - 1, -1, 1],
			[right and down and (not steps or ((map.step[i + 1] & STEP_S) != 0 and (map.step[i + w] & STEP_E) != 0)), i + w + 1, 1, 1]]:
		if not q[0]:
			continue
		var d: int = f[q[1]]
		if d >= 0 and d < here and d + STEP_DIAG < best:
			best = d + STEP_DIAG
			b = Vector2i(q[2], q[3])
	if b == Vector2i.ZERO:
		# (inside a solid no way begins: to the nearest free floor, free_place.gd; over the drop nobody walks)
		if field == null and map.walk[i] == 0 and map.tile(tx, ty) != map.PIT:
			var out := FreePlace.near(self, at, 0.3, 3.0)
			return (out - at).normalized() if out != Vector2.INF else Vector2.ZERO
		return Vector2.ZERO
	var to := Vector2(tx + b.x + 0.5, ty + b.y + 0.5) - at
	return to.normalized() if to.length() > 1e-6 else Vector2.ZERO


## Ground the flow goes over: the walk grid, less a shut door (and, on the Fen's walkways remade, less their tiles near their
## edges: floor_map.gd `nav`, act1/f10_walkways.gd).
func _pass(i: int) -> bool:
	return map.walk[i] != 0 and map.shut[i] == 0 and (map.nav.is_empty() or map.nav[i] != 0)


## Something loosed at the hero from monster `from`, the way `dir` on the floor: an arrow (0.2 round), one of the Warden's
## bolts, or the marksman's great arrow (`pierce`: it goes through whoever it meets, and on to its end). It carries its
## monster's words as they were as it was loosed (game.ts shootAt: `element`, `words`, `half`).
func shoot(from: Monster, dir: Vector2, speed: float, reach: float, dmg: float, look := "arrow", r := ARROW_R, pierce := false, el := "") -> void:
	var node := Arrow.new()
	node.dir = dir
	node.look = look
	# (`el`: an element of its own in place of its monster's: Shatter's shards are Frost, game.ts shootAt)
	var by: Dictionary = from.blow()
	if el != "":
		by = by.duplicate()
		by["el"] = el
	node.el = str(by.get("el", "phys"))
	node.r = r
	stands.add_child(node)
	# (THE LAST WORDS: PIERCING, on it, its shots fly on through walls, to the map's edge)
	_arrows.append({"pos": from.world + dir * (from.r + 0.1), "dir": dir, "speed": speed, "left": reach, "dmg": dmg, "node": node, "r": r, "pierce": pierce, "hit": false, "by": by, "walls": from.words.has("piercing"), "src": from})
	# (THE HIGH CITY'S RUNES MELDED: each meld's own shots: foe_meldshigh.gd)
	FoeHigh.shot(self, from, _arrows.back())


## (THE HIGH CITY'S RUNES MELDED: Pitchfork's second shot beside its first; Barrage's and Trident's turned a little. `_copying`
## while one is loosed, so it makes no copies of its own)
var _copying := false
func _shot_beside(m, a: Dictionary, side: Vector2) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	# (a copy is no new shot of its own: it does not make copies again)
	_copying = true
	shoot(m, a["dir"], float(a["speed"]), float(a["left"]), float(a["dmg"]), "arrow", float(a["r"]))
	_copying = false
	var b: Dictionary = _arrows.back()
	b["pos"] = a["pos"] + side
	b["copy"] = true
	b["walls"] = a.get("walls", false)


func _shot_turned(m, a: Dictionary, t: float) -> void:
	if m == null or not is_instance_valid(m) or m.dead:
		return
	_copying = true
	shoot(m, (a["dir"] as Vector2).rotated(t), float(a["speed"]), maxf(1.0, float(a["left"])), float(a["dmg"]), "arrow", float(a["r"]))
	_copying = false
	var b: Dictionary = _arrows.back()
	b["pos"] = a["pos"]
	b["copy"] = true
	b["walls"] = a.get("walls", false)


## THE BONEWARD'S SPEAR (game.ts throwSpear): from its hand `at`, the way `dir`, as far as `reach` (where the hero stood); where
## it comes down (on the hero, at a wall, or where it was aimed) it lies until its Boneward picks it up (laySpear).
func throw_spear(from: Monster, at: Vector2, dir: Vector2, reach: float, dmg: float) -> void:
	var node := Arrow.new()
	node.dir = dir
	node.look = "spear"
	stands.add_child(node)
	_arrows.append({"pos": at, "dir": dir, "speed": MM.SPEAR["speed"], "left": reach, "dmg": dmg, "node": node, "r": MM.SPEAR["r"], "pierce": false, "hit": false, "spear": from, "way": reach, "by": from.blow()})


## A spear has come down at `p`: it lies there, on the nearest floor one could walk to, till its Boneward picks it up.
func _lay_spear(a: Dictionary) -> void:
	var owner = a["spear"]
	if not is_instance_valid(owner) or owner.dead:
		return
	var p: Vector2 = a["pos"]
	var at := p
	if not map.walkable(floori(p.x), floori(p.y)):
		var best := INF
		for rr in [1, 2]:
			if best < INF:
				break
			for oy in range(-rr, rr + 1):
				for ox in range(-rr, rr + 1):
					var c := Vector2(floorf(p.x) + ox + 0.5, floorf(p.y) + oy + 0.5)
					var d := c.distance_to(p)
					if d < best and map.walkable(floori(c.x), floori(c.y)):
						best = d
						at = c
	owner.spear_lies(at, a["dir"], flow_to(at))
	perils.spear(at, a["dir"], owner)


## One of a kind called up into the fight by a boss (game.ts spawn, plain: no words, no rank), as the floor's own plain one of it is
## made (its life, its blows, its pace), at `at`, of pack `pack`, facing `face`; awake and coming on at once, its first blow a
## moment off (cd 0.4 to 0.9 s); giving nothing as it falls (xp 0). Its look by its number, as the game gives the Hushed theirs
## (hushed.ts: Monster.form = id % 3). null where the floor has no plain one of the kind.
var _plain := {}
var _called := 0
## (A PLAIN ONE MADE FRESH: on a visit where every one of a kind rolled words or a rank there is no plain one to copy (floor 12's
## Hushed, all of them blue in its file; the Glass Queen's reflections, the Physician's patients on a visit of bad luck), and the
## boss's call made nothing. `_any`: the first of each kind laid, whatever its rank; `_measure`: the floor's life and blows over a
## kind's own, read from a plain one of any kind: fresh_plain)
var _any := {}
var _measure := {}
## CRIER_CALLS, OFF (`--criercalls=1` on for a run): a plain one made fresh also where the floor's FILE lays no plain one of the kind
## at all (floor 12: every Hushed in it is blue, so the Crier's call there has never made anything; made, his fight is harder, and a
## boss fight changes only with the owner's yes). Off, such a call makes nothing, as before; where the file lays plain ones and this
## visit's rolls took them all, the call is mended whatever this switch. `file_plain`: the kinds the file lays a plain one of
## (main.gd, before the visit's rolls); null: not known, taken as laid.
static var CRIER_CALLS := false
var file_plain = null


## The kinds of which `mdata` (a floor's file) lays a plain one: no boss, no rank, no words, no rarity.
static func plain_kinds(mdata: Dictionary) -> Dictionary:
	var out := {}
	for m in mdata.get("monsters", []):
		if m is Dictionary and not m.get("boss", false) and not m.get("elite", false) and not m.get("champion", false) \
			and (m.get("words", []) as Array).is_empty() and m.get("rarity") == null:
			out[str(m.get("kind", ""))] = true
	return out


func call_up(kind: String, at: Vector2, pack: int, face: Vector2, a1 := {}, as_is := false) -> Monster:
	if not _plain.has(kind):
		if not CRIER_CALLS and file_plain is Dictionary and not (file_plain as Dictionary).has(kind):
			return null
		var fresh := fresh_plain(kind)
		if fresh.is_empty():
			return null
		_plain[kind] = fresh
	var d: Dictionary = _plain[kind].duplicate(true)
	# (`a1`: what its kind's rules keep about it as it comes: one laid in a ward bed, lying there: act2/physician.gd rounds)
	d["a1"] = a1 if not a1.is_empty() else null
	d.erase("xp")
	if kind == "hushed":
		var form := (_called + 1) % 3
		d["figure"] = "hushed" if form == 0 else "hushed_%d" % form
	return call_up_as(d, at, pack, face, as_is or int(a1.get("bed", 0)) == 1)


## A plain one of `kind` made fresh, as the floor would have laid it with no words and no rank: one laid of the kind (else a plain
## one of any kind, drawn as `kind`) with its words, its rank, its rarity, its crest and what it carries taken off, and its life,
## blows, pace and size its kind's own by the floor's measure. {} where the floor knows nothing to make it from.
func fresh_plain(kind: String) -> Dictionary:
	if not _defs.has(kind) or _measure.is_empty():
		return {}
	var t: Dictionary = {}
	if _any.has(kind):
		t = (_any[kind] as Dictionary).duplicate(true)
	elif not _plain.is_empty():
		t = (_plain.values()[0] as Dictionary).duplicate(true)
		t["kind"] = kind
		t["figure"] = kind
		t["a1"] = null
	else:
		return {}
	var D: Dictionary = _defs[kind]
	t.erase("royal")
	t.erase("rarity")
	t["carries"] = []
	t["words"] = []
	t["half"] = []
	t["elite"] = false
	t["champion"] = false
	t["boss"] = false
	t["name"] = str(D.get("name", t.get("name", kind)))
	t["maxLife"] = maxf(1.0, roundf(float(D["life"]) * float(_measure["life"])))
	t["life"] = t["maxLife"]
	t["dmgMin"] = float(D["dmgMin"]) * float(_measure["dmg"])
	t["dmgMax"] = float(D["dmgMax"]) * float(_measure["dmg"])
	t["speed"] = float(D["speed"])
	t["r"] = float(D.get("radius", t.get("r", 0.3)))
	t["shield"] = 0
	return t


## A baked figure by its name (loaded the first time it is wanted), or null: the King's Hush at his side, drawn by its mark.
func figure_of(figure: String):
	if not _figures.has(figure):
		if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [_figures_dir, figure]):
			return null
		if Anew.whose(figure) != "":
			_info[figure] = Anew.lists_of(figure)
		_figures[figure] = BakedFigure.new(_figures_dir, figure, _info)
	return _figures[figure]


## One of its kind's other looks, its pictures with it (game.ts Monster.form; art/bestiary.ts figureOf): `figure` the baked figure's
## name (the palace guard's partisan thrown, his sword drawn: pguard_2).
func look_to(m: Monster, figure: String) -> void:
	if not _figures.has(figure):
		if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [_figures_dir, figure]):
			return
		if Anew.whose(figure) != "":
			_info[figure] = Anew.lists_of(figure)
		# (a look that is put on in its new paint the next moment: none of the old one's sheets taken in: nothing_old.gd)
		_figures[figure] = BakedFigure.new(_figures_dir, figure, _info, false, preload("res://scripts/nothing_old.gd").body(figure))
	m.art = _figures[figure]


## ARRIVALS (game.ts arriveFrom; game/arrivals.ts): `m`, just come into the world, comes in up out of a rift in the floor: its
## rift opening a little after the last of those still to open (0.12 s apart), the rift's size by its own (small, medium, large).
func arrive(m: Monster) -> void:
	var waiting := 0
	for o in list:
		if is_instance_valid(o) and o != m and not o._arrive.is_empty() and float(o._arrive["age"]) <= 0.0:
			waiting += 1
	var delay := waiting * 0.12
	m.arrive(delay, 1.0)
	var r: float = {"small": 0.45, "medium": 0.6, "large": 0.85, "boss": 1.1}.get(str(m.def.get("size", "small")), 0.45)
	_tell({"t": "arrive", "what": "open", "x": m.world.x, "y": m.world.y, "delay": delay, "secs": 1.0, "r": r})


## One as the game made it (`d`, a monster of the export's: act2/bells.gd's tough ones and what the Hush raises), come into the
## world now at `at`, awake and at him.
## THE TEN REDRAWN (his card “Upgrade the ten dumbest-looking enemies to the new art rules”): the figure a monster of `figure` is drawn
## from, each one's switch as it is (act1/brute2.gd, qgolem2.gd, bat2.gd, wolf2.gd, rubbling2.gd, leech2.gd, devil2.gd, spawn2.gd, act2/inkling2.gd).
static func redrawn(figure: String) -> String:
	return ChainAnew.figure_of(HeadsmanAnew.figure_of(FleshAnew.figure_of(Anew.figure_of(Spawn2.figure_of(Devil2.figure_of(Inkling2.figure_of(Leech2.figure_of(Rubbling2.figure_of(Wolf2.figure_of(Bat2.figure_of(Qgolem2.figure_of(Brute2.figure_of(Warden2.figure_of(WardenAnew.figure_of(figure)))))))))))))))


## A redrawn figure's lists as baked ({sides, lists}); null for any other figure.
static func redrawn_lists(drawn: String) -> Variant:
	# (the Unfinished's new fight, off: act1/unfinished_fight.gd)
	if drawn == "unfinished_fight":
		return load("res://scripts/act1/unfinished_fight.gd").lists_of()
	# (the Headsman painted anew, off: headsman_anew.gd)
	if drawn == HeadsmanAnew.DRAWN:
		return HeadsmanAnew.lists_of()
	if Brute2.is_drawn(drawn):
		return Brute2.lists_of(drawn)
	if drawn == WardenAnew.DRAWN:
		return WardenAnew.lists_of()
	if drawn == Warden2.DRAWN:
		return Warden2.lists_of()
	if drawn == Qgolem2.DRAWN:
		return Qgolem2.lists_of()
	if drawn == Bat2.DRAWN:
		return Bat2.lists_of()
	if drawn == Wolf2.DRAWN:
		return Wolf2.lists_of()
	if drawn == Rubbling2.DRAWN:
		return Rubbling2.lists_of()
	if drawn == Leech2.DRAWN:
		return Leech2.lists_of()
	if drawn == Inkling2.DRAWN:
		return Inkling2.lists_of()
	if drawn == Devil2.DRAWN:
		return Devil2.lists_of()
	if drawn == Spawn2.DRAWN:
		return Spawn2.lists_of()
	# (the Chained One painted anew, off, each of his three: chained_anew.gd)
	if ChainAnew.is_his(drawn):
		return ChainAnew.info().get(drawn)
	# (the Fleshmancer painted anew, off: fleshmancer_anew.gd)
	if drawn == FleshAnew.DRAWN or drawn == FleshAnew.APPRENTICE or drawn == "flesh_fight" or drawn == "flesh_onearm":
		return FleshAnew.lists_of(drawn)
	# (a boss painted again, null any other: anew.gd)
	return Anew.lists_of(drawn)


## `at`: there, if a body fits there and a way leads from it to the hero, else the nearest place where that is so (free_place.gd); `as_is`: there whatever is there (one that
## lies in its bed, one whose rules carry it).
func call_up_as(d: Dictionary, at: Vector2, pack: int, face: Vector2, as_is := false) -> Monster:
	var kind: String = d["kind"]
	if not _defs.has(kind):
		return null
	if not as_is and kind != "bat":
		at = FreePlace.set_down(self, at, float(d.get("r", _defs[kind].get("radius", 0.3))))
	d = d.duplicate(true)
	# (THE SHOPS' VERSION: nor has one called up the word of a hero not bought; what the player burned at an altar is his to burn: foe_runes.gd)
	if str(d.get("altarWord", "")) == "" and main != null and preload("res://scripts/release.gd").on():
		preload("res://scripts/foe_runes.gd").early(main.loot, [d])
	_called += 1
	d["id"] = 100000 + _called
	d["x"] = at.x
	d["y"] = at.y
	var f := face.normalized() if face.length() > 0.001 else Vector2(1, 0)
	d["fx"] = f.x
	d["fy"] = f.y
	d["packId"] = pack
	d["state"] = "chase"
	var figure: String = d["figure"]
	if not _figures.has(figure) and Shorefolk.is_one(figure):
		_figures[figure] = BakedFigure.new(Shorefolk.DIR, figure, Shorefolk.info(), false, true)
	if not _figures.has(figure) and (SnowSoldier.is_one(figure) or SnowFolk.is_folk(figure)):
		_figures[figure] = _figure_of(figure, figure, _info, _figures_dir)
	if not _figures.has(figure):
		# (one called up of a kind the floor laid none of, drawn as the floor would have drawn it: the brute redrawn, act1/brute2.gd)
		var drawn: String = redrawn(figure)
		if drawn != figure and not _info.has(drawn):
			_info[drawn] = redrawn_lists(drawn)
		_figures[figure] = Crawler.its_figure() if figure == "crawler" else BakedFigure.new(_figures_dir, drawn, _info)
	var m := Monster.new()
	m.mgr = self
	m.setup(d, _defs[kind], _figures[figure])
	m.state = "chase"
	m._cd = randf_range(0.4, 0.9)
	stands.add_child(m)
	list.append(m)
	return m


## THE BOSS FOUGHT AGAIN (main.gd BOSS_RETRY): a boss made again from his record as the floor laid him (boss_recs), at his own
## place, at full life, asleep, his own rules' state new: as on first sight.
func remake(rec: Dictionary) -> Monster:
	var mon := Monster.new()
	mon.mgr = self
	mon.setup((rec["m"] as Dictionary).duplicate(true), rec["def"], _figures[rec["figure"]])
	if str(rec["drawn"]) != str(rec["figure"]) and str(rec["drawn"]) == Unfinished.REDRAWN:
		mon.speed *= float(Unfinished.GAIT_2["pace"]) / float(Unfinished.GAIT["pace"])
	stands.add_child(mon)
	list.append(mon)
	return mon


## (BOSS_RETRY) A monster taken off the floor for good: out of the list and freed.
func take_off(m: Monster) -> void:
	list.erase(m)
	if is_instance_valid(m):
		m.queue_free()


## THE WARDEN CALLS THE DEAD (game.ts callDead): four skeletons crawl up out of the ground on open floor round him, a little
## after one another; till each is out it is only a picture (not to be hit, doing nothing); then it joins the fight.
func summon(w: Monster) -> void:
	var spots: Array[Vector2] = []
	var tries := 0
	while spots.size() < MM.SUMMON["count"] and tries < 200:
		tries += 1
		var p := w.world + Vector2(randf_range(-4.0, 4.0), randf_range(-4.0, 4.0))
		p = Vector2(floorf(p.x) + 0.5, floorf(p.y) + 0.5)
		if p.distance_to(w.world) < 1.5 or not map.walkable(floori(p.x), floori(p.y)) or not sees(w.world, p) or not FreePlace.good(self, p):
			continue
		var apart := true
		for s in spots:
			if s.distance_to(p) < 1.0:
				apart = false
		if apart:
			spots.append(p)
	for k in spots.size():
		var m := Monster.new()
		m.mgr = self
		var to: Vector2 = hero.world - spots[k]
		var d := {"kind": "skeleton", "x": spots[k].x, "y": spots[k].y, "fx": to.normalized().x, "fy": to.normalized().y, "r": float(_defs["skeleton"]["radius"]),
			"life": float(_defs["skeleton"]["life"]), "maxLife": float(_defs["skeleton"]["life"]), "dmgMin": float(_defs["skeleton"]["dmgMin"]),
			"dmgMax": float(_defs["skeleton"]["dmgMax"]), "speed": float(_defs["skeleton"]["speed"]), "packId": w.pack_id, "boss": false, "champion": false}
		if not _figures.has("skeleton"):
			_figures["skeleton"] = BakedFigure.new(_figures_dir, "skeleton", _info)
		m.setup(d, _defs["skeleton"], _figures["skeleton"])
		m.rise(MM.SUMMON["rise"] + k * MM.SUMMON["apart"])
		stands.add_child(m)
		list.append(m)
	sfx.play("boss_roar")


## How many of the dead the Warden has called still stand, or are coming up out of the ground.
func called(w: Monster) -> int:
	var n := 0
	for o in list:
		if is_instance_valid(o) and o != w and not o.dead and o.pack_id == w.pack_id and o.kind == "skeleton":
			n += 1
	return n


func _fly(dt: float) -> void:
	# (a boss's entrance holds the hero: scene_safe.gd)
	SceneSafe.spend(_arrows)
	var keep: Array = []
	var bubbles: bool = hero != null and hero.wakes != null and is_instance_valid(hero.wakes) and not hero.wakes.list.is_empty()
	for a in _arrows:
		var step: float = a["speed"] * dt
		# (THE CITY'S WORDS: STILLING behind, a shot in a bubble crawls: game.ts updateProjectiles; BUBBLE_SHOTS_FLY, words.gd, his “No,
		# shots fly at full speed (Recommended)”: not at all)
		if bubbles and not Words.BUBBLE_SHOTS_FLY:
			var z = hero.wakes.patch_at("bubble", a["pos"])
			if z != null:
				step *= 1.0 - float(z["dmg"])
		var p0: Vector2 = a["pos"]
		a["pos"] += a["dir"] * step
		a["left"] -= step
		var p: Vector2 = a["pos"]
		# (THE HIGH CITY'S RUNES MELDED: Spearwall's wall of light stops it: mh_pierce.gd)
		if hero != null and hero.last != null and not hero.last.high.pierce.walls.is_empty() and hero.last.high.pierce.blocks(p0, p):
			a["left"] = 0.0
		FoeHigh.fly(self, a, p0, p)
		var walls: bool = a.get("walls", false) and p.x >= 0.0 and p.y >= 0.0 and p.x < map.w and p.y < map.h
		# (SHOTS OVER THE GAPS, floor_map.gd SHOOT_OVER: with it on, an arrow, a bolt or a great arrow flies on over open water and the
		# drop, and over what lies low, as his own do; a spear too, and it is laid where one can fetch it: _lay_spear)
		var flown: bool = map.sight_at(floori(p.x), floori(p.y))
		var gone: bool = a["left"] <= 0.0 or (not flown and not walls)
		if not gone and not a["hit"] and hero.alive and p.distance_to(hero.world) <= a["r"] + HERO_R:
			# (with its monster's words, from a second back along its flight: game.ts updateProjectiles, hurtHero's (ox, oy))
			var by: Dictionary = a["by"]
			hero.blow_by = a.get("src")
			# (a boss's shot named for its move, by his profile: its own blow multiplier, hero.gd _boss_own; monster.gd _land)
			var fs = a.get("src") if a.has("fear_move") else null
			if fs != null and is_instance_valid(fs):
				fs.fear_move = str(a["fear_move"])
			hero.hurt_by(float(a["dmg"]) * FoeHigh.hit_k(self, a), by["el"], by["words"], by["half"], null, p - a["dir"] * float(a["speed"]), FoeHigh.bare(a))
			if fs != null and is_instance_valid(fs):
				fs.fear_move = ""
			hero.blow_by = null
			a["hit"] = true
			gone = not a["pierce"]
		if gone:
			FoeHigh.gone(self, a, p)
			if a.has("spear"):
				# (a spear that met a wall lies before it: back to the last open ground it flew over)
				if not map.open_at(floori(p.x), floori(p.y)):
					a["pos"] = p - a["dir"] * step
				_lay_spear(a)
			a["node"].queue_free()
		else:
			a["node"].position = Iso.to_screen(p.x, p.y)
			if a.has("way"):
				# (a spear's height: from the hand's down to the floor where it comes down, a little arc over the way:
				# render/mob_world.ts spearHeight, z0 21, its arc 7)
				var k := clampf(1.0 - float(a["left"]) / maxf(0.01, float(a["way"])), 0.0, 1.0)
				a["node"].high = 21.0 * (1.0 - k) + 4.0 * 7.0 * k * (1.0 - k)
				a["node"].queue_redraw()
			keep.append(a)
	_arrows = keep


## Bodies that are awake keep apart: two that overlap are pushed apart, each half the way, where the floor lets them; and
## none stands in the hero: one that overlaps him is put back out of him (his own step into a swing included).
## (As game.ts updateMonsters has it, for a boss with small fry of his own and a move that drags the hero in to him, the Ossuary
## Amalgamation: a boss is not jostled by the small fry about him, the other gives way the whole way; and a monster is held off
## the hero by four fifths of its own radius and his, so that the hero can be dragged to a maw 1.15 before a body 1.1 round.)
func _part() -> void:
	# (THE DEMON: On All Fours, running he goes through them and pushes none aside: heroes/demon.gd)
	var through: bool = hero != null and is_instance_valid(hero) and hero.cls == "demon" and hero.kit != null and hero.kit.runs_through()
	# (HORDES: the rabble keep apart by their own grid: horde.gd push)
	var list: Array[Monster] = self.list
	if horde != null and horde.n > 0:
		list = list.filter(func(m: Monster) -> bool: return not m.rabble)
	for i in list.size():
		var a := list[i]
		# (nor one up in the air or under the lip, floors 6 to 8's: it neither jostles nor is jostled, nor is held off the hero)
		if a.dead or a.state == "sleep" or a.state == "rise" or Monster.Act1.away(a):
			continue
		# (FLOOR 6 LONGER, THE CARVERS' FLOOR: a half-cut golem held in the wall gives way to nothing, as a boss to his small fry)
		if hero != null and hero.alive and a.carvers != "held" and not through:
			var h: Vector2 = a.world - hero.world
			var hl := h.length()
			var hneed := a.r * 0.8 + HERO_R
			if hl < hneed:
				var out := (h / hl if hl > 0.0001 else Vector2(1, 0)) * (hneed - hl)
				if clear(a.world.x + out.x, a.world.y + out.y, minf(a.r, 0.42)):
					a.world += out
		for j in range(i + 1, list.size()):
			var b := list[j]
			if b.dead or b.state == "rise":
				continue
			var d := b.world - a.world
			var need := a.r + b.r
			var l := d.length()
			if l >= need or l < 0.0001 or Monster.Act1.away(b):
				continue
			# (how much of the way `a` gives: none if it is a boss and the other is not, all if the other is the boss, else half)
			var a_fix: bool = a.boss or a.carvers == "held"
			var b_fix: bool = b.boss or b.carvers == "held"
			var sa := 0.0 if a_fix and not b_fix else (1.0 if b_fix and not a_fix else 0.5)
			var push_a := d / l * (need - l) * sa
			var push_b := d / l * (need - l) * (1.0 - sa)
			if sa > 0.0 and clear(a.world.x - push_a.x, a.world.y - push_a.y, minf(a.r, 0.42)):
				a.world -= push_a
			if sa < 1.0 and b.state != "sleep" and clear(b.world.x + push_b.x, b.world.y + push_b.y, minf(b.r, 0.42)):
				b.world += push_b


## nav.ts flowField: every tile's walk to the hero's, out to 28 tiles (a step to a side 10, to a corner 14, no corner cut).
func _make_flow() -> void:
	if _flow.size() != map.w * map.h:
		_flow.resize(map.w * map.h)
	_flow.fill(-1)
	if hero == null or not hero.alive:
		return
	_fill_flow(_flow, hero.world)


## A flow field toward any spot on the floor (a Boneward's spear where it lies: game.ts laySpear).
func flow_to(at: Vector2) -> PackedInt32Array:
	var f := PackedInt32Array()
	f.resize(map.w * map.h)
	f.fill(-1)
	_fill_flow(f, at)
	return f


func _fill_flow(f: PackedInt32Array, from: Vector2) -> void:
	# (nav.ts flowField: every tile's walk to `from`, a step to a side 10 and to a corner 14, out to FLOW_REACH tiles; two
	# queues, the sides' and the corners', each in order of its cost, the cheaper front taken; a corner only where both tiles
	# beside it are walkable, and, where there are ledges, where it could be made either way round. -1: not reached.)
	var w := map.w
	var h := map.h
	var sx := floori(from.x)
	var sy := floori(from.y)
	if sx < 0 or sy < 0 or sx >= w or sy >= h:
		return
	var limit := FLOW_REACH * STEP_ORTH
	var steps := not map.step.is_empty()
	var o_t := PackedInt32Array()
	var o_c := PackedInt32Array()
	var d_t := PackedInt32Array()
	var d_c := PackedInt32Array()
	var o_head := 0
	var d_head := 0
	var target := sy * w + sx
	f[target] = 0
	o_t.append(target)
	o_c.append(0)
	while o_head < o_t.size() or d_head < d_t.size():
		var i: int
		var cost: int
		if d_head >= d_t.size() or (o_head < o_t.size() and o_c[o_head] <= d_c[d_head]):
			i = o_t[o_head]
			cost = o_c[o_head]
			o_head += 1
		else:
			i = d_t[d_head]
			cost = d_c[d_head]
			d_head += 1
		if cost != f[i]:
			continue
		var x := i % w
		var y := i / w
		var st: int = map.step[i] if steps else 15
		var left := x > 0 and _pass(i - 1) and (st & STEP_W) != 0
		var right := x < w - 1 and _pass(i + 1) and (st & STEP_E) != 0
		var up := y > 0 and _pass(i - w) and (st & STEP_N) != 0
		var down := y < h - 1 and _pass(i + w) and (st & STEP_S) != 0
		var c1 := cost + STEP_ORTH
		if c1 <= limit:
			for q in [[left, i - 1], [right, i + 1], [up, i - w], [down, i + w]]:
				var j: int = q[1]
				if q[0] and (f[j] < 0 or f[j] > c1):
					f[j] = c1
					o_t.append(j)
					o_c.append(c1)
		var c2 := cost + STEP_DIAG
		if c2 <= limit:
			for q in [[left and up and (not steps or ((map.step[i - 1] & STEP_N) != 0 and (map.step[i - w] & STEP_W) != 0)), i - w - 1],
					[right and up and (not steps or ((map.step[i + 1] & STEP_N) != 0 and (map.step[i - w] & STEP_E) != 0)), i - w + 1],
					[left and down and (not steps or ((map.step[i - 1] & STEP_S) != 0 and (map.step[i + w] & STEP_W) != 0)), i + w - 1],
					[right and down and (not steps or ((map.step[i + 1] & STEP_S) != 0 and (map.step[i + w] & STEP_E) != 0)), i + w + 1]]:
				var j: int = q[1]
				if q[0] and _pass(j) and (f[j] < 0 or f[j] > c2):
					f[j] = c2
					d_t.append(j)
					d_c.append(c2)