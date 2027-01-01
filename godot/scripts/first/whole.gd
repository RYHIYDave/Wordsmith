## THE WARRIOR WHOLE (`--only=firstwhole --heroesfirst=1`, with --write-movie; tools/first/whole.sh makes the film): every move of his with each of his three weapons, in a true fight in the real game: the
## same hand, the same crowd, the same place, from one seed. Nothing on the glass.
##   --plan=film (else `check`)   --spot=x,y  --floor=floor4   --arms=greatsword,warhammer,battleaxe   --every=<n>: each n-th picture saved   --moves=<names of them, with commas>: only these
##   `check`: no film: what each move did is told: WHOLE <weapon> <move>: the lists he was shown in, how many were struck and how often, for how much of a tap, how far one who lives was moved.
extends "res://scripts/first/film_first.gd"

var _told := {}
var _f0 := 0


## One comes and stands `at` (ahead of him, to his right), and strikes nobody.
func _one(kind: String, at: Vector2, life: float, pace := 0.0):
	var P := side.orthogonal()
	return _comes(kind, h.world + side * at.x + P * at.y, life, pace)


func _clear() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []


func _dress(w: String, more: Array, held := "") -> void:
	await ready("warrior", ([w] if w != "greatsword" else ["greatsword"]) + more)
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	M._touch.set_process(false)
	h.unhurt = true
	h.fx.film_step = 1.0 / 30.0
	# (his named weapon, worn: what it does and how it looks)
	var it = M.loot.unique_piece(held) if held != "" else null
	M.loot.gear["mainhand"] = it
	M.loot.derive()
	h.dress(it)


## What he is shown in, picture by picture, while `secs` go by; `each` is called with the time gone.
func _go(secs: float, each: Callable = Callable()) -> void:
	await _play(secs, func(t: float) -> void:
		if h.first != null and h.first.shows():
			var n: String = h.first.now["name"]
			if _told.get("lists", []).is_empty() or _told["lists"][-1] != n:
				_told.get_or_add("lists", []).append(n)
		elif _told.get("lists", []).is_empty() or _told["lists"][-1] != "OLD":
			_told.get_or_add("lists", []).append("OLD")
		if each.is_valid():
			each.call(t))


## One move tried: those who stand there, what he does, and what came of it.
func _try(what_: String, room: Vector2, stands: Array, secs: float, does: Callable) -> void:
	if M._arg("moves") != "" and not what_ in M._arg("moves").split(","):
		return
	_clear()
	h.auto_dir = Vector2.ZERO
	h.aim_hold.clear()
	h.world = room
	h._place()
	h._turn(side)
	h.touch_aim = {}
	if h.kit != null:
		h.kit.shots = []
		h.kit.hands_empty = false
		h.kit.combo_t = 0.0
	for i in 3:
		if h.kit != null:
			h.kit.cd[i] = 0.0
			h.kit.charges[i] = h.kit.max_charges[i]
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	await _play(0.9)
	_told = {}
	var who_: Array = []
	for q in stands:
		var m = _one("golem", q, 1.0e5)
		if m != null:
			m.speed = 0.0
			who_.append({"m": m, "at": m.world, "life": m.life, "hits": 0, "first": -1.0})
	await _play(0.1)
	await _go(secs, func(t: float) -> void:
		for q in who_:
			if q["m"].life < q["life"] - 0.001:
				q["hits"] += 1
				q["life"] = q["m"].life
				if q["first"] < 0.0:
					q["first"] = t
		does.call(t))
	var tap: float = h.avg_hit(0, 1.0)
	var out: Array = who_.map(func(q): return "%.1f off: %d hits from %.2f s, %.2f taps, moved %.2f" % [q["at"].distance_to(room), q["hits"], q["first"], (q["m"].max_life - q["m"].life) / tap, q["m"].world.distance_to(q["at"])])
	print("WHOLE %.0f %s %s: %s | %s | he went %.2f" % [Time.get_ticks_msec() / 1000.0, h.weapon, what_, " > ".join(_told.get("lists", [])), "; ".join(out), h.world.distance_to(room)])


func _check(room: Vector2) -> void:
	var taps := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0}
		h.auto_attack = t < 1.9
	var hold := func(t: float) -> void:
		h.touch_aim = {0: h.world + side * 2.0, 1: room + side * 3.5}
		h.auto_whirl = t < 0.1
	var big := func(t: float, until: float) -> void:
		if t < 0.03:
			h.aim_hold.start(side, "test", 6.0)
		elif h.aim_hold.held and t > until:
			h.aim_hold.let_go()
	for w in Array(M._arg("arms").split(",", false)) if M._arg("arms") != "" else ["greatsword", "warhammer", "battleaxe"]:
		await _dress(w, [])
		print("WHOLE %s: %s; %s | %s | %s" % [w, h.skin, h.first.file.d["hero"] if h.first != null else "-", h.loadout.r(0).get("lines", [""])[0] if h.loadout.r(0).has("lines") else "", Aimed.says(h, "name")])
		await _try("nothing", room, [Vector2(1.7, 0), Vector2(3.0, 0.1)], 1.0, func(_t: float) -> void: pass)
		await _try("taps", room, [Vector2(1.7, 0), Vector2(3.0, 0.1)], 3.0, taps)
		await _try("taps walking on", room, [], 3.6, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 2.0}
			h.auto_attack = t < 3.2
			h.auto_dir = _on_screen(side.rotated(t * 2.0)))
		await _try("taps walking", room, [Vector2(2.0, 0), Vector2(4.5, 0.0)], 2.4, func(t: float) -> void:
			taps.call(t)
			h.auto_dir = _on_screen(side if t < 1.0 else side.orthogonal()) if t < 2.0 else Vector2.ZERO)
		await _try("hold", room, [Vector2(1.6, 0), Vector2(3.5, 0.2), Vector2(4.6, 0.3), Vector2(-1.5, 0.4)], 3.4, hold)
		await _try("swipe and hold", room, [Vector2(1.6, 0.2), Vector2(3.4, 0.4), Vector2(-2.6, 0.5)], 4.2, big.bind(1.75))
		await _try("roll", room, [], 1.0, func(t: float) -> void:
			if t < 0.03:
				h.auto_roll = h.world + side * 3.0)
		await _try("struck", room, [], 0.9, func(t: float) -> void:
			if t < 0.03:
				if h._anew() and h.Moves.ON:
					h.moves.struck(h, -side)
				else:
					h.painted.struck(-side))
		if w == "greatsword":
			await _dress(w, ["gswhirlwind"])
			await _try("whirlwind", room, [Vector2(1.6, 0), Vector2(2.4, 0.2)], 3.6, func(t: float) -> void: h.auto_whirl = t < 1.6)
			await _dress(w, ["sweepingcut", "bigskewer"])
			await _try("skewer", room, [Vector2(1.6, 0.2), Vector2(3.4, 0.4)], 3.6, big.bind(1.0))
		if w == "battleaxe":
			await _dress(w, ["twinaxes"])
			await _try("twin axes", room, [Vector2(1.6, 0), Vector2(3.5, 0.2), Vector2(5.2, 0.3)], 3.4, hold)
			await _dress(w, [], "gyre")
			await _try("gyre's hold", room, [Vector2(3.5, 0.2)], 9.0, func(t: float) -> void:
				h.touch_aim = {1: room + side.rotated(0.6 if t > 3.0 else -0.3) * 3.5}
				h.auto_whirl = (t > 0.0 and t < 0.1) or (t > 3.0 and t < 3.1))
			await _dress(w, [], "widowfall")
			await _try("widowfall's cyclone", room, [Vector2(1.6, 0.2), Vector2(3.4, 0.4), Vector2(-2.6, 0.5)], 4.2, big.bind(1.75))


## HIS OTHER PLACES (`--plan=places`): with each of his weapons in the bag, on his card, standing and running in town; and lying where he has fallen. A picture of each: <shots>/place_<weapon>_<where>.png
func _places(room: Vector2) -> void:
	var held: Array = Array(M._arg("held").split(",", false))
	for w in ["greatsword", "warhammer", "battleaxe"] if M._arg("arms") == "" else Array(M._arg("arms").split(",")):
		await _dress(w, [], held[0] if not held.is_empty() else "")
		_clear()
		h.world = room
		h._place()
		await M._wait(0.3)
		RenderingServer.render_loop_enabled = true
		M.get_tree().process_frame.disconnect(_still)
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = true
		M._inv.toggle()
		M._inv.open_on(0)
		M._inv._page = "gear"
		await M._wait(0.5)
		await _shot("place_%s_bag" % w)
		M._inv.toggle()
		await M._wait(0.1)
		M.cards_up("floor1")
		var cc = M._cards.get_child(0)
		cc.pointer = Vector2(2, 2)
		await M._wait(0.6)
		await _shot("place_%s_card" % w)
		M._cards.queue_free()
		M._cards = null
		M.get_tree().paused = false
		M.get_tree().process_frame.connect(_still)
		RenderingServer.render_loop_enabled = false
	M.go_to("town", "start")
	await M._wait(1.6)
	if M.talk_up():
		M.talk.hide()
	M.get_tree().paused = false
	h = M.hero
	for w in ["greatsword", "warhammer", "battleaxe"] if M._arg("arms") == "" else Array(M._arg("arms").split(",")):
		await _dress(w, [], held[0] if not held.is_empty() else "")
		await M._wait(0.3)
		RenderingServer.render_loop_enabled = true
		await _play(0.3)
		await _shot("place_%s_town" % w)
		await _play(0.7, func(_t: float) -> void: h.auto_dir = Vector2(1.0, 0.25).normalized())
		await _shot("place_%s_townrun" % w)
		h.auto_dir = Vector2.ZERO
		RenderingServer.render_loop_enabled = false


## STRUCK, FALLING, LYING (`--plan=falls`), with each weapon, a picture of each: <shots>/fall_<weapon>_<what>.png
func _falling(room: Vector2) -> void:
	for w in ["greatsword", "warhammer", "battleaxe"] if M._arg("arms") == "" else Array(M._arg("arms").split(",")):
		await _dress(w, [])
		_clear()
		h.world = room
		h._place()
		h._turn(side)
		await _play(0.8)
		if h._anew() and h.Moves.ON:
			h.moves.struck(h, -side)
		else:
			h.painted.struck(-side)
		await _play(0.16)
		RenderingServer.render_loop_enabled = true
		await _play(0.001)
		await _shot("fall_%s_struck" % w)
		RenderingServer.render_loop_enabled = false
		await _play(0.6)
		# (as a blow kills him in the game)
		h.unhurt = false
		M.get_tree().process_frame.disconnect(_still)
		h.stays_down = true
		h._fall()
		var k := 0
		for q in [0.35, 0.5, 0.5, 0.6, 0.8]:
			await _play(q)
			k += 1
			RenderingServer.render_loop_enabled = true
			await _play(0.001)
			await _shot("fall_%s_%d" % [w, k])
			RenderingServer.render_loop_enabled = false
			print("FALL %s at %.2f: %s, held %s, alive %s" % [w, h._down_for, [h.first.now.get("name", ""), h.first.now.get("i", -1)] if h.first != null else [], M.get_tree().paused, h.alive])
		return


## HIS NAMED WEAPONS (`--plan=looks`): each on him as he stands and as his second blow lands. <shots>/look_<its name>_<stand|blow>.png; told is the file he wears.
const NAMED := {"battleaxe": ["gyre", "redtithe", "widowfall", "rotaxe"], "warhammer": ["deathknell", "deadweight", "starbreaker", "tenderizer"], "greatsword": ["millstone", "windcutter", "undertow", "barndoor", "whettededge"]}


func _looks(room: Vector2) -> void:
	for w in NAMED if M._arg("arms") == "" else Array(M._arg("arms").split(",")):
		for id in NAMED[w]:
			await _dress(w, [], id)
			_clear()
			h.world = room
			h._place()
			h._turn(side)
			await _play(0.8)
			RenderingServer.render_loop_enabled = true
			await _play(0.1)
			await _shot("look_%s_stand" % id)
			RenderingServer.render_loop_enabled = false
			_crowd([[1.9, 0.0, 99.0, 0.0]], "fieldhand")
			var did := {"is": false}
			await _play_till(3.0, func(_t: float) -> bool:
				h.touch_aim = {0: h.world + side * 2.0}
				h.auto_attack = true
				did["is"] = h.first.now.get("name", "") == "tap2" and int(h.first.now["i"]) >= int(h.first.now["L"]["hit"]) + 1
				return did["is"])
			RenderingServer.render_loop_enabled = true
			await _play(0.001)
			await _shot("look_%s_blow" % id)
			RenderingServer.render_loop_enabled = false
			h.auto_attack = false
			print("LOOK %s %s: skin %s, file %s, %s %d, struck %s" % [w, id, h.skin, h.first.file.d["hero"] if h.first != null else "-", h.first.now.get("name", ""), int(h.first.now.get("i", 0)), did["is"]])


## EVERY WORD LAID BEFORE AND BEHIND HIS THREE MOVES (`--plan=words --side=front`, or behind; `--of=0,8`: the eight from the first on): three taps, his hold, his swipe and hold; told is how many were struck
## and for how many taps, beside the same with no word.
func _words(room: Vector2) -> void:
	var s_: String = M._arg("side") if M._arg("side") != "" else "front"
	var ids: Array = ["", "finisher", "charging"] + preload("res://scripts/words.gd").data()["ids"]
	if M._arg("of") != "":
		ids = [""] + ids.slice(int(M._arg("of").get_slice(",", 0)), int(M._arg("of").get_slice(",", 0)) + int(M._arg("of").get_slice(",", 1)))
	await _dress(M._arg("arms") if M._arg("arms") != "" else "battleaxe", [])
	h.loadout.set_level(20, true)
	for w in ids:
		for i in 3:
			for q in ["front", "behind"]:
				for j in h.loadout.slots(i, q).size():
					h.loadout.take(i, q, j)
		var put_: Array = []
		if w != "":
			for i in 3:
				put_.append(h.loadout.put(i, s_, w))
		h.talents_changed()
		h.arm()
		await _try("%s %s %s" % [s_, w if w != "" else "(no word)", put_], room, [Vector2(1.5, 0.3), Vector2(1.9, -0.6), Vector2(3.0, 0.1)], 7.4, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 2.0, 1: room + side * 2.0}
			h.auto_attack = t < 1.9
			h.auto_whirl = t > 2.3 and t < 2.4
			if t > 5.2 and t < 5.2 + 0.034:
				h.aim_hold.start(side, "test", 6.0)
			elif h.aim_hold.held and t > 6.1:
				h.aim_hold.let_go())


func run(main, hero, d: String) -> void:
	seed(20270101)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	var kinds := {}
	for m in M._monsters.list:
		kinds[m.kind] = [kinds.get(m.kind, [0])[0] + 1, m.def.get("radius", 0), m.def.get("life", 0)]
	print("KINDS ", kinds)
	var big_ := {}
	for k in M._monsters._defs:
		if float(M._monsters._defs[k].get("radius", 0.3)) > 0.44:
			big_[k] = M._monsters._defs[k].get("radius", 0)
	print("LARGE ", big_)
	who = "warrior"
	side = Vector2(0.94, -0.34).normalized()
	_clear()
	var room := _place()
	h.world = room
	M.get_tree().process_frame.connect(_still)
	if M._arg("plan") == "words":
		await _words(room)
		print("CHECK every word laid on him")
	elif M._arg("plan") == "falls":
		await _falling(room)
		print("CHECK he falls")
	elif M._arg("plan") == "looks":
		await _looks(room)
		print("CHECK his named weapons pictured")
	elif M._arg("plan") == "places":
		await _places(room)
		print("CHECK his other places pictured")
	elif M._arg("plan") != "film":
		RenderingServer.render_loop_enabled = M._arg("every") != ""
		await _check(room)
		print("CHECK the whole Warrior tried")
	else:
		await _film(room)
	M.get_tree().quit()


# --- THE FILM ---
# (`--part=sword,maul,axe`: only these; each begins with PART <its name> <second> and ends with PART end <second>: tools/first/whole.sh cuts them out of what was filmed and lays them one behind the other)

const SMALL := ["fieldhand", "fieldhand", "fieldhand", "carter"]
const LARGE := "golem"
var _heard = null


func _now() -> float:
	return (Engine.get_process_frames() - _f0) / 30.0


## So many come at him: each `[ahead, to his right, how many taps it lives, its pace]`, from where he stands.
func _crowd(who_: Array, kind := "") -> void:
	for q in who_:
		var m = _comes(kind if kind != "" else SMALL[_n % SMALL.size()], h.world + side * float(q[0]) + side.orthogonal() * float(q[1]), float(q[2]), float(q[3]))
		if m != null:
			m.set_meta(&"pace", float(q[3]))
		else:
			print("NOT COME: ", kind)


## The nearest who still stands, `ahead`: only those he would meet going on.
func _near(most := 99.0):
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < most and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	return m


## HIS HAND IN A FIGHT: he goes at the nearest and strikes as soon as it is near enough, going round it while he does where his weapon lets him walk.
func _fights(t: float, r: float, on := 0.0) -> void:
	var m = _near(7.0)
	if m == null:
		h.auto_attack = false
		h.auto_dir = _on_screen(side)
		return
	var off: Vector2 = m.world - h.world
	h.touch_aim = {0: m.world}
	h.auto_attack = off.length() <= r + m.r
	if h.kit == null:
		h.auto_dir = _on_screen(off) if off.length() > r + m.r and h._act == "" else Vector2.ZERO
	else:
		# (near enough: round it, and out of the way of the rest)
		var away := off.normalized().orthogonal() * (0.6 if sin(t * 1.3 + on) > 0.0 else -0.6)
		for o in foes_:
			if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < 2.4:
				away += (h.world - o.world).normalized() * (1.0 if o != m else 0.5)
		h.auto_dir = _on_screen(off if off.length() > r else away)


## They stand round him at arm's length, so that he is seen among them.
var _arms_length := 1.45
## (and how much further off than the nearest the rest stay: they wait their turn)
var _waiting := 1.0


func _play(secs: float, what_: Callable = Callable()) -> void:
	await super(secs, func(t: float) -> void:
		var first_ = _near()
		for m in foes_:
			if is_instance_valid(m) and not m.dead and m.has_meta(&"pace"):
				m.speed = float(m.get_meta(&"pace")) if m.world.distance_to(h.world) > _arms_length + m.r + (0.0 if m == first_ else _waiting) else 0.0
		if what_.is_valid():
			what_.call(t))


func _rests() -> void:
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}


func _part(name_: String, w: String, more: Array, at: Vector2) -> bool:
	if M._arg("part") != "" and not name_ in M._arg("part").split(","):
		return false
	RenderingServer.render_loop_enabled = false
	await _dress(w, more)
	_clear()
	_rests()
	h.world = at
	h._place()
	h._turn(side)
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	await _play(0.6)
	h.fx.kit.clear()
	h.fx.clear()
	return true


func _begins(name_: String) -> void:
	RenderingServer.render_loop_enabled = true
	print("PART %s %d" % [name_, Engine.get_process_frames()])


func _ends() -> void:
	_waiting = 1.0
	print("PART end %d" % Engine.get_process_frames())
	_rests()


func _film(room: Vector2) -> void:
	h.fx.film_step = 1.0 / 30.0
	_f0 = Engine.get_process_frames()
	# (the great one is of another floor: its table and its record are taken from there)
	var from: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/floor4v4/monsters.json"))
	if not M._monsters._defs.has(LARGE):
		M._monsters._defs[LARGE] = from["defs"][LARGE]
		for m in from["monsters"]:
			if m["kind"] == LARGE:
				M._monsters._plain[LARGE] = m.duplicate(true)
	_heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return Engine.get_process_frames() / 30.0)
	# THE GREAT SWORD: his three cuts as he goes through them, one turn of the whirl
	if await _part("sword", "greatsword", [], room):
		_crowd([[3.6, 0.2, 0.9, 0.7], [4.7, -0.2, 0.9, 0.7], [5.9, 0.3, 0.9, 0.7], [6.6, 1.6, 0.9, 0.9], [6.9, -1.4, 0.9, 0.9], [7.4, 0.6, 0.9, 0.9], [7.8, -0.4, 0.9, 0.9], [5.0, 2.6, 0.9, 0.9], [4.6, -2.4, 0.9, 0.9]])
		_begins("sword")
		await _play(2.75, func(t: float) -> void: _fights(t, 1.75))
		_rests()
		_waiting = 0.0
		await _play(1.25, func(t: float) -> void:
			h.touch_aim = {1: h.world + side}
			h.auto_whirl = t < 0.1
			h.auto_dir = _on_screen(side) if t > 0.8 else Vector2.ZERO)
		_ends()
	# THE WHIRLWIND through a crowd, and out of it with a roll
	if await _part("whirlwind", "greatsword", ["gswhirlwind"], room):
		_crowd([[3.0, 0.3, 2.3, 1.0], [3.4, -0.9, 2.3, 1.0], [3.6, 1.5, 2.3, 1.0], [4.6, 0.0, 2.3, 1.0], [5.0, 1.2, 2.3, 1.0], [5.2, -1.3, 2.3, 1.0], [6.0, 0.4, 2.3, 1.0], [6.4, -0.6, 2.3, 1.0], [1.6, 2.6, 2.3, 1.0], [6.6, 1.5, 2.3, 1.0]])
		_waiting = 0.0
		_begins("whirlwind")
		await _play(2.95, func(t: float) -> void:
			h.auto_whirl = t > 0.25 and t < 2.5
			h.auto_dir = _on_screen(side.rotated(0.7 * sin(t * 2.6))) if t < 2.5 else Vector2.ZERO)
		h.auto_whirl = false
		await _play(1.0, func(t: float) -> void:
			if t < 0.03:
				h.auto_roll = h.world - side.rotated(-0.5) * 3.0
			h.auto_dir = _on_screen(-side.rotated(-0.5)) if t > 0.5 else Vector2.ZERO)
		_ends()
	# THE LUNGE through all who stand in a row, the great one last
	if await _part("lunge", "greatsword", ["gswhirlwind"], room):
		_crowd([[3.7, 0.1, 1.2, 0.4], [4.4, -0.35, 1.2, 0.4], [6.6, 0.1, 1.2, 0.0], [4.8, 2.0, 1.2, 0.3], [5.6, -1.9, 1.2, 0.3], [3.9, -1.7, 1.2, 0.3], [6.0, 2.3, 1.2, 0.3]])
		_crowd([[5.2, 0.35, 9.0, 0.3]], LARGE)
		_begins("lunge")
		await _play(0.3, func(_t: float) -> void: h.auto_dir = _on_screen(side))
		h.auto_dir = Vector2.ZERO
		await _play(1.05, func(t: float) -> void:
			if t < 0.03:
				h.aim_hold.start(_to_big(), "test", 6.0))
		h.aim_hold.let_go()
		await _play(1.35)
		_ends()
	# THE WARHAMMER: its three, and the Earthquake in the thick of them
	if await _part("maul", "warhammer", [], room):
		_crowd([[3.4, 0.2, 0.9, 0.8], [4.6, -0.3, 0.9, 0.8], [5.8, 0.3, 0.9, 0.8], [6.8, 1.4, 1.4, 1.0], [7.0, -0.9, 1.4, 1.0], [7.6, 0.4, 1.4, 1.0], [5.6, 2.6, 1.4, 1.0], [8.0, -0.2, 1.4, 1.0]])
		_begins("maul")
		await _play(3.0, func(t: float) -> void:
			_waiting = 1.0 if t < 2.3 else 0.0
			_fights(t, 1.6))
		_rests()
		await _play(1.6, func(t: float) -> void:
			var m = _near(4.0)
			h.touch_aim = {1: m.world if m != null else h.world + side * 2.0}
			h.auto_whirl = t < 0.1)
		_ends()
	# THE BULL RUSH
	if await _part("rush", "warhammer", [], room):
		_crowd([[3.0, 0.0, 3.0, 0.5], [3.9, -0.6, 3.0, 0.5], [4.3, 0.6, 3.0, 0.5], [5.2, 0.0, 3.0, 0.5], [6.0, -0.5, 3.0, 0.5], [4.8, 2.2, 3.0, 0.5], [5.4, -2.2, 3.0, 0.5]])
		_begins("rush")
		await _play(1.55, func(t: float) -> void:
			if t < 0.03:
				h.aim_hold.start(side, "test", 6.0))
		h.aim_hold.let_go()
		await _play(1.2)
		_ends()
	# THE BATTLE AXE, THE THROWER: two chops and a throw, the axe that stays and spins among them while he goes round with empty hands, and the two that go round him
	if await _part("axe", "battleaxe", [], room):
		_crowd([[3.4, 0.1, 0.9, 0.7], [4.6, -0.2, 0.9, 0.7], [6.4, 0.2, 0.9, 0.5], [7.0, -0.2, 0.9, 0.5], [7.6, 0.3, 0.9, 0.5], [5.6, 2.3, 0.9, 0.7]])
		_begins("axe")
		await _play(2.45, func(t: float) -> void: _fights(t, 1.6))
		_crowd([[4.6, 0.0, 1.6, 0.3], [4.9, -1.0, 1.6, 0.3], [5.1, 1.0, 1.6, 0.3], [5.8, 0.1, 1.6, 0.3], [5.9, -1.1, 1.6, 0.3], [6.1, 1.2, 1.6, 0.3]])
		_rests()
		# (his axe back in his hand first)
		await _play_till(1.0, func(t: float) -> bool:
			h.auto_dir = _on_screen(-side.rotated(0.5)) if t < 0.25 else Vector2.ZERO
			return not h.kit.hands_empty and not h.kit._axe_out() and t > 0.2)
		h.auto_dir = Vector2.ZERO
		await _play(3.0, func(t: float) -> void:
			h.touch_aim = {1: h.world + side * 4.9}
			h.auto_whirl = t < 0.1
			h.auto_dir = _on_screen(side.rotated(1.5 if t < 1.6 else -0.6)) if t > 0.55 and t < 2.5 else Vector2.ZERO)
		_ends()
	if await _part("cyclone", "battleaxe", [], room + side * 2.0):
		_arms_length = 1.9
		_crowd([[2.8, 0.3, 2.6, 0.8], [3.0, -1.4, 2.6, 0.8], [1.6, 2.6, 2.6, 0.8], [-0.4, 2.9, 2.6, 0.8], [-2.3, 1.9, 2.6, 0.8], [-2.8, -0.4, 2.6, 0.8], [3.8, 1.6, 2.6, 0.8], [0.6, 3.6, 2.6, 0.8], [-1.6, -2.6, 2.6, 0.8], [1.4, -3.0, 2.6, 0.8]])
		_crowd([[4.2, 0.2, 9.0, 0.4]], LARGE)
		_waiting = 0.0
		_begins("cyclone")
		await _play(1.68, func(t: float) -> void:
			if t < 0.03:
				h.aim_hold.start(side, "test", 6.0))
		h.aim_hold.let_go()
		await _play(1.9, func(t: float) -> void: h.auto_dir = _on_screen(side.rotated(-0.5)) if t > 1.3 else Vector2.ZERO)
		_ends()
		_arms_length = 1.5
	_heard.write(dir + "/sounds.json")
	print("FILM done")


## The way to the great one.
func _to_big() -> Vector2:
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o.kind == LARGE:
			return (o.world - h.world).normalized()
	return side
