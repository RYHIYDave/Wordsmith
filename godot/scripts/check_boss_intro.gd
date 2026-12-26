## BOSS INTROS, CHECKED (boss_cine.gd BOSS_INTROS, BOSS_INTROS_ON_RETRY; boss_cines/<kind>.gd; doors.gd _intro; monster.gd `cine`;
## hud.gd `card_only`). `--only=bossintro [--bosskind=<kind>] --shots=<ABS dir> --phone=1266x585 --touch=1`.
## A Warrior made for the boss's floor (boss_door.gd ROWS: the boss's floor) is set down on it, the floor's other monsters gone (a
## floor cleared), and walks in on his own feet (a thumb on the touch stick) the game's own way into the fight: BEHIND A GATE, from
## where the game wakes one fallen in the fight (doors.gd _outside) through the gate till it falls; OUT ON OPEN GROUND, from a spot
## well back from his ground with a clear way to him, toward him till his ground is met (doors.gd `_met`). Then his hands are off.
##   A KIND WITH AN ENTRANCE (a file in boss_cines/; headsman by default): the switch OFF then ON. OFF: today's wait and line (no
##   entrance, no bars). ON: the fight begins; his entrance; the hero held in it; his line said once; a blow on the boss during it
##   is "Not yet" (his life unchanged), and the hero's life unchanged; then the fight begins (he is awake and moves or acts), the
##   hero freed, and nothing of it left on the screen, nor on the floor (NOTHING LEFT BEHIND: the stage's sweep, boss_cine.gd hand,
##   and the floor's own marks read). An entrance that laid marks of its own: once more, CUT short, the hero fallen in the middle of
##   it, the floor read again. Then THE RETRY, each way (BOSS_INTROS_ON_RETRY, false as the game has it, his word): he falls in the
##   fight, "Fight again", walks in again: ON_RETRY true, the entrance whole again; false, the short opening (no entrance, 3.2 s).
##   A KIND WITH NO FILE: today's opening and today's retry, whatever BOSS_INTROS says (`--bossintros=1` to prove it).
##   THE UNFINISHED (`--bosskind=unfinished`): his own opening as the game plays it (with `--unfintro=1`, mended): every frame of
##   it, whether his figure is drawn and his life; then his retry, as his own switch has it (act1/unfinished.gd UNF_NO_REPLAY, on
##   since 21 Dec 2026: out of the wall at once, the short opening; off: his whole opening again) and then the other way.
##   NOT WALKED HERE (each has a way in of its own: left to its own helper): the Drowned Eye (the stone's rule, floor 10), the Moth
##   (her tower, floor 20), the Warped Wordsmith (the shaft's bottom), the Keybearers (the Scraper is walked, the Quill with it), floor
##   9's side bosses (no fight's opening today), the Stoker (no opening today).
## WS_BOSSINTRO_FILM=1: for the film (Godot's own `--write-movie`, tools/boss_intro_film.sh): no blow struck, the OFF pass and the
## retries left out, every frame kept (shots dir/film). Lines BOSSINTRO FRAME and BOSSINTRO BARS give the frames the entrance began
## on and its framing was gone. A line a thing; the last, "BOSSINTRO: N checks, M wrong".
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Save := preload("res://scripts/save.gd")
const BossGround := preload("res://scripts/act1/boss_ground.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Iso := preload("res://scripts/iso.gd")
const Door := preload("res://scripts/boss_door.gd")
const UCine := preload("res://scripts/act1/unfinished_cine.gd")
const UF := preload("res://scripts/act1/unfinished.gd")

## (the kinds whose way in is their own: not walked here)
const OWN_WAY := ["wsboss", "quill", "keyblade", "keyflame", "warchief", "mistwolf", "stoker"]

var M
var h
var dir := ""
var n := 0
var bad := 0
var film := false
## (the film's own frames: every frame from `_rolling` on, the game's picture doubled to the phone's size, named by the frame drawn)
var _rolling := false
## (the last walk given up, hemmed in where he was set down: _walk)
var _stuck := false
## (how many marks of its own the ON pass's entrance handed to the stage: boss_cine.gd hand)
var _handed_on := 0


## The marks on the floor now that are an entrance's (their `src` an entrance's Mark: boss_cine.gd hand), read off the floor itself.
func _floor_marks(boss) -> int:
	var P = boss.mgr.perils if boss != null and is_instance_valid(boss) and boss.mgr != null else M._monsters.perils
	if P == null or not is_instance_valid(P):
		return 0
	var k := 0
	for p in P.list:
		if p.get("src") is Cine.Mark:
			k += 1
	return k


func _roll() -> void:
	_rolling = true
	var fd := dir.path_join("film")
	DirAccess.make_dir_recursive_absolute(fd)
	while _rolling:
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_png(fd.path_join("f%06d.png" % Engine.get_frames_drawn()))


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("BOSSINTRO %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _boss(kind := ""):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and not m.is_queued_for_deletion() and (kind == "" or m.kind == kind):
			return m
	return null


func _gate() -> Dictionary:
	_fire_out()
	# (the gate of the boss's own hall, as the game drops it behind the hero: doors.gd _well_inside, his room; the first if none holds him)
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			boss = m
	var first := {}
	for d in M._doors.map.doors:
		if d["kind"] != "bossgate":
			continue
		if first.is_empty():
			first = d
		if boss != null and M._doors.FloorMap.in_room(M._doors.map.room(int(d["room"])), boss.world):
			return d
	return first


## FLOOR 3: the Chained One's gateway is barred by the furnace's fire (walk 0 on its tiles, furnace.gd _bar) till the Stoker has
## fallen and the forge crank is turned; a hero walks in only after that. So the fire is put out as the crank puts it out: the
## hero's record of the quest (loot.gd furnace_out, so the floor laid again for a retry starts with it out, furnace.gd _ready), and
## the furnace's own state, turned long enough ago that its next step opens the way (furnace.gd _process: `gone`, _bar(false)).
func _fire_out() -> void:
	var F = M.furnace
	if M.loot != null:
		M.loot.furnace_out()
	if F == null or not is_instance_valid(F) or F.gone:
		return
	F.step = "out"
	F.turned = F.FIRE_GONE


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _secs(s: float, each := Callable()) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if each.is_valid():
			each.call(t)


## Onto floor f as a Warrior made for it.
func _onto(f: int) -> void:
	# (`--cls=mage`: another hero walks in)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, f))
	M.loot.derive()
	M.hero_mode = "normal"
	M.in_endless = false
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	M.loot.derive()
	h.life = h.max_life
	if M.sight != null:
		M.sight.see_all()
	# (a floor cleared: none of its own monsters left but the boss)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)


## His walk toward world point `to`, by the stick (`auto_dir`, a screen direction), till `until` says so or `secs` have gone.
func _walk(to: Vector2, secs: float, until: Callable) -> bool:
	var t := 0.0
	_stuck = false
	var mark: Vector2 = h.world
	var mark_t := 0.0
	while t < secs:
		# (not a step taken in a second and a half: hemmed in where he was set down; the walk given up, `_stuck`)
		if t - mark_t >= 1.5:
			if h.world.distance_to(mark) < 0.3:
				_stuck = true
				break
			mark = h.world
			mark_t = t
		if until.call():
			_stick(Vector2.ZERO)
			return true
		var w: Vector2 = (to - h.world)
		if w.length() < 0.2:
			break
		var s: Vector2 = Iso.to_screen(w.x, w.y) - Iso.to_screen(0, 0)
		_stick(s.normalized())
		await M.get_tree().process_frame
		var t_was := t
		t += M.get_process_delta_time()
		if OS.get_environment("WS_BOSSINTRO_DBG") == "1" and floori(t) != floori(t_was):
			if floori(t) >= 2:
				var q: Vector2 = h.world + Vector2(0, 0.3)
				var mm = M.map
				var o := PackedStringArray()
				for yy in range(int(q.y) - 2, int(q.y) + 4):
					o.append(" ".join(range(int(q.x) - 3, int(q.x) + 4).map(func(xx): return "%d%d" % [mm.walk[yy * mm.w + xx], mm.shut[yy * mm.w + xx]])))
				print("BOSSINTRO DBG tiles round %s fits %s auto %s stick %s\n  %s\n want %s shut_in %s" % [q, mm.fits(q.x, q.y, 0.3), h.auto_dir, M._touch.stick if M._touch != null else null, "\n  ".join(o), M._doors.d if "d" in M._doors else "-", h._act])
			print("BOSSINTRO DBG walk t %.1f at %s dir %s act '%s' held %.2f pace %.2f arrive %.2f alive %s proc %s" % [t, h.world, h.auto_dir, h._act, h.held, h.scene_pace, h._arrive_t, h.alive, h.is_processing()])
	_stick(Vector2.ZERO)
	return until.call()


## A thumb on the touch stick, pushed `s` (a screen direction; none, let go); without touch, the same as held keys (`auto_dir`).
func _stick(s: Vector2) -> void:
	var T = M._touch
	if T == null or not T.on:
		h.auto_dir = s
		return
	if s == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
		return
	var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
	T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": s.x * 0.9, "dy": s.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = OS.get_environment("WS_BOSSINTRO_FILM") == "1"
	# (`--bossclean=1`: filmed as a fight is, no buttons at the screen's left: hud.gd `filmed`)
	if film and M._arg("bossclean") == "1":
		M.loot.taught = true
		load("res://scripts/hud.gd").filmed = true
		_wordless()
	var kind: String = M._arg("bosskind") if M._arg("bosskind") != "" else "headsman"
	var was: bool = Cine.BOSS_INTROS
	var was_r: bool = Cine.BOSS_INTROS_ON_RETRY
	# (NOTHING LEFT BEHIND: the stage's sweep says in the log what it took, in this check's runs only)
	Cine.SWEEP_LOG = true
	print("BOSSINTRO kinds with an entrance: %s" % [Cine.kinds()])
	print("BOSSINTRO switches as the run began: BOSS_INTROS %s, BOSS_INTROS_ON_RETRY %s, UNF_NO_REPLAY %s, UNF_INTRO_MENDS %s" % [was, was_r, UF.UNF_NO_REPLAY, UF.UNF_INTRO_MENDS])
	# (HIS WORD, 20 Dec 2026: “No his entrance should not play again”: the retry switch false as the game has it, unless the run set it)
	if M._arg("bossintrosretry") == "":
		_line(not was_r, "the retry switch as the game has it: BOSS_INTROS_ON_RETRY %s (false: no entrance again on the game's own retry)" % was_r)
	if kind in OWN_WAY:
		_line(false, "%s: his way in is his own; not walked by this check" % kind)
	elif kind == "unfinished":
		await _unfinished()
	elif kind == "eye":
		await _eye()
	elif Door.entry(kind).is_empty():
		_line(false, "%s: no boss of that kind (boss_door.gd ROWS)" % kind)
	else:
		var only_retry := OS.get_environment("WS_BOSSINTRO_RETRYONLY") == "1"
		if Cine.spec_of(kind).is_empty():
			# (no file of his: today's opening, whatever the switch says (it is left as the run set it), and on the game's own retry
			# of him today's opening again)
			print("BOSSINTRO %s: no entrance of his here (no %s/%s.gd, or not in this laying): today's opening only, BOSS_INTROS %s" % [kind, Cine.DIR, kind, Cine.BOSS_INTROS])
			await _pass(kind, false, "NO FILE (BOSS_INTROS %s)" % Cine.BOSS_INTROS)
			await _retry(kind, false, "NO FILE RETRY (BOSS_INTROS %s)" % Cine.BOSS_INTROS)
			Cine.SWEEP_LOG = false
			await _frames(2)
			_ear("", "")
			print("BOSSINTRO: %d checks, %d wrong" % [n, bad])
			return
		if not film and not only_retry:
			Cine.BOSS_INTROS = false
			await _pass(kind, false)
		Cine.BOSS_INTROS = true
		# (`--bosscut=5.6,7.3`: his entrance cut short so many seconds in, the hero fallen, and nothing else)
		if M._arg("bosscut") != "":
			for at in M._arg("bosscut").split(","):
				await _cut_at(kind, float(at))
			Cine.SWEEP_LOG = false
			_ear("", "")
			print("BOSSINTRO: %d checks, %d wrong" % [n, bad])
			return
		if not only_retry:
			await _pass(kind, true)
		# (`--bossend=1`: his fight gone on with from where his entrance leaves him, to its end, and no more)
		if M._arg("bossend") == "1":
			await _to_the_end(kind)
			Cine.SWEEP_LOG = false
			_ear("", "")
			print("BOSSINTRO: %d checks, %d wrong" % [n, bad])
			return
		# (NOTHING LEFT BEHIND, cut short: an entrance that lays marks of its own, the hero fallen in the middle of it)
		if not film:
			await _cut(kind)
		if not film:
			for keep in [true, false]:
				Cine.BOSS_INTROS_ON_RETRY = keep
				await _retry(kind, keep)
	Cine.BOSS_INTROS = was
	Cine.BOSS_INTROS_ON_RETRY = was_r
	Cine.SWEEP_LOG = false
	_rolling = false
	await _frames(2)
	_ear("", "")
	print("BOSSINTRO: %d checks, %d wrong" % [n, bad])


## How far, screen px, the rectangle `r` stands from the nearest painted dot (half solid or more: no glow) of the picture `boss` is drawn with now.
var _pics := {}
func _from_figure(boss, xf: Transform2D, r: Rect2) -> float:
	var sp: Sprite2D = boss._sprite
	if sp == null or sp.texture == null:
		return 999.0
	var tex: Texture2D = sp.texture
	var at := Rect2i(Vector2i.ZERO, Vector2i(tex.get_size()))
	if tex is AtlasTexture:
		at = Rect2i((tex as AtlasTexture).region)
		tex = (tex as AtlasTexture).atlas
	elif sp.region_enabled:
		at = Rect2i(sp.region_rect)
	if not _pics.has(tex):
		var im: Image = Ink.image(tex) if Ink.listed(tex) else tex.get_image()
		if im.is_compressed():
			im.decompress()
		_pics[tex] = im
	var img: Image = _pics[tex]
	var from: Vector2 = sp.position + (sp.offset - (Vector2(at.size) / 2.0 if sp.centered else Vector2.ZERO)) * sp.scale
	var best := INF
	for y in range(0, at.size.y, 2):
		for x in range(0, at.size.x, 2):
			if img.get_pixel(at.position.x + x, at.position.y + y).a < 0.5:
				continue
			var px: float = (at.size.x - 1 - x) if sp.flip_h else x
			var q: Vector2 = xf * (boss.position + from + Vector2(px + 0.5, y + 0.5) * sp.scale)
			var d := Vector2(maxf(0.0, maxf(r.position.x - q.x, q.x - r.end.x)), maxf(0.0, maxf(r.position.y - q.y, q.y - r.end.y)))
			best = minf(best, d.length_squared())
	# (an empty picture, his scene showing him some other way (the Glass Queen in her glass): nothing to measure from)
	return sqrt(best) if best < INF else 0.0


## Where his fight begins: {gate} behind one, else {} out on his ground.
func _way_in(boss) -> Dictionary:
	return _ways_in(boss)[0]


## Every way in, the best first: behind a gate, the one; out on open ground, each spot well back from his ground with a clear
## way to him (as many as 8), so that one hemmed in where he is set down can be left for the next (floor 8's gorge).
func _ways_in(boss) -> Array:
	# (the scene's own way in, `way`: a place where the only way to him is through a doorway out of his sight)
	var E: Dictionary = Cine.spec_of(str(boss.kind))
	if E.has("way"):
		return [load("res://scripts/boss_cines/%s.gd" % str(boss.kind)).call(str(E["way"]), boss)]
	var g := _gate()
	if not g.is_empty():
		var out: Vector2 = M._doors._outside(g)
		var mid := Vector2(g["middle"]["x"], g["middle"]["y"])
		return [{"gate": g, "from": out, "to": mid + (mid - out).normalized() * 4.0}]
	# (`--bossfromat=x,y`: from that point of the floor, one of his ground's own doors, say; or where his ground fills his hall: floor 12)
	if M._arg("bossfromat") != "":
		var at: PackedStringArray = M._arg("bossfromat").split(",")
		return [{"from": Vector2(float(at[0]), float(at[1])), "to": boss.world}]
	# (out on open ground: a spot well back from his ground, the way from it to him clear, the nearest such)
	var all: Array = []
	# (nearer spots last, and more ways round: a narrow gorge (floor 8) may have none so far back)
	for r in [14.0, 16.0, 12.0, 18.0, 20.0, 10.0, 24.0, 9.0, 8.0, 7.0]:
		for k in 64:
			var a := TAU * k / 64.0
			var p: Vector2 = boss.world + Vector2(cos(a), sin(a)) * r
			if not h._clear(p.x, p.y) or M._doors.in_ground(p):
				continue
			var ok := true
			var steps := int(r * 4.0)
			for j in range(1, steps):
				var q: Vector2 = p.lerp(boss.world, float(j) / steps)
				if q.distance_to(boss.world) < 2.5:
					break
				if not h._clear(q.x, q.y):
					ok = false
					break
			if ok:
				all.append({"from": p, "to": boss.world})
	# (A HALL HE IS NOT IN A STRAIGHT LINE FROM (floor 19's: its doorway is at one end of its near wall): in by the doorway, straight up the
	# hall to where he is beside him)
	var hall = M.map.area("boss") if M.map.land != null else null
	if all.is_empty() and hall != null:
		var into := func(q: Vector2) -> float: return load("res://scripts/floor_map.gd").blob_dist(hall["blob"], q)
		for ty in range(int(boss.world.y) - 24, int(boss.world.y) + 25):
			for tx in range(int(boss.world.x) - 24, int(boss.world.x) + 25):
				var p := Vector2(tx + 0.5, ty + 0.5)
				# (never where his scene would begin at once, his `meet`: the hero stands there two seconds before setting out)
				if not h._clear(p.x, p.y) or into.call(p) < 1.25 or p.distance_to(boss.world) < float(E.get("meet", 0.0)) + 1.0:
					continue
				for w4 in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
					var far: float = (boss.world - p).dot(w4)
					if far < 9.0 or absf((boss.world - p).dot(w4.orthogonal())) > 6.0:
						continue
					var j := 0.0
					while j < far and h._clear(p.x + w4.x * j, p.y + w4.y * j):
						j += 0.25
					if j >= far:
						all.append({"from": p, "to": p + w4 * far})
		# (the doorway he comes by first, not the one the way on leaves by)
		all.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a["from"].distance_to(M.map.start) < b["from"].distance_to(M.map.start))
	# (`--bossfrom=above` or `below`: the spots on that side of him on the screen first, so that he is met from there)
	var want: String = M._arg("bossfrom")
	if want == "above" or want == "below":
		var sy: float = Iso.to_screen(boss.world.x, boss.world.y).y
		var on_side := func(q: Dictionary) -> bool:
			var y: float = Iso.to_screen(q["from"].x, q["from"].y).y
			return y < sy if want == "above" else y > sy
		all = all.filter(on_side) + all.filter(func(q: Dictionary) -> bool: return not on_side.call(q))
	all = all.slice(0, 8)
	all.append({"from": M._free_near(boss.world + boss.face * 14.0), "to": boss.world})
	return all


## The fight begun: behind his gate, it has fallen; out on his ground, the ground is met. (A scene with `gate_at`, doors.gd `late`: the fight
## begins as the hero is well inside, and the gate falls when the scene says: asked for then, in _pass)
func _begun(w: Dictionary) -> bool:
	if w.has("gate"):
		if w["gate"].has("late"):
			w["late"] = true
			return true
		return int(w["gate"]["want"]) == 0
	return M._doors._met


## Onto his floor, set down where his way in begins; walked in. The way in (as _way_in), or {} if it was not walked.
func _go_in(kind: String, tag: String) -> Dictionary:
	var f: int = int(Door.entry(kind)[1])
	await _onto(f)
	var boss = _boss(kind)
	if boss == null:
		_line(false, "%s: floor %d has him" % [tag, f])
		return {}
	# (THE MOTH, floor 20: up her tower's own stair, by which she is met: act3/tower.gd)
	if kind == "moth":
		var up := {"boss": boss, "boss_at": boss.world, "working": false}
		h.unhurt = false
		if film:
			_roll()
		_ear(tag, kind)
		up["walked"] = await _up_tower()
		up["said_before"] = boss._said_frame
		return up
	var ways := _ways_in(boss)
	# (`--bossside=left` or `right`: in through his gate hugging that side of it, as the screen has it, not by its middle)
	var side: String = M._arg("bossside")
	if ways[0].has("gate") and side in ["left", "right"]:
		var along: Vector2 = (Vector2(ways[0]["to"]) - Vector2(ways[0]["from"])).normalized().orthogonal()
		if (Iso.to_screen(along.x, along.y).x < 0.0) != (side == "left"):
			along = -along
		for k in ["from", "to"]:
			ways[0][k] = Vector2(ways[0][k]) + along * 1.1
	var w: Dictionary = ways[0]
	var walked := false
	for i in ways.size():
		w = ways[i]
		h.world = w["from"]
		h.face = (boss.world - h.world).normalized()
		h.unhurt = false
		# (where he is as the hero is set down outside, and whether he is at his work already: boss_cine.gd `wait`)
		w["boss_at"] = boss.world
		w["working"] = boss.cine != null and is_instance_valid(boss.cine) and bool(boss.cine.waiting)
		if i == 0:
			# (`--companion=1`: with `--cls=tinkerer` her Golem, with `ranger` his hawk and his bat, with `warlock` his Bound Demon, out beside
			# the hero before the way in; `--companion=demon`: the Warlock himself the demon)
			if M._arg("companion") == "1" and h.kit != null and h.kit.has_method("_whistle"):
				h.kit._whistle(1, h.world, 0.01, 1)
			if M._arg("companion") == "1" and h.cls == "ranger":
				for tl in ["huntcompanion", "wildcompanion"]:
					if not h.talents.has(tl):
						h.talents.append(tl)
				h.picks["pet:hunt"] = "hawk"
				h.picks["pet:wild"] = "bat"
			if h.cls == "warlock" and M._arg("companion") in ["1", "demon"]:
				h.kit.pact = float(h.kit.W["pact"]["full"])
				if M._arg("companion") == "demon":
					h.kit._become("demon")
				else:
					h.kit._tear_out()
			if film:
				_roll()
			await _secs(2.0)
			if not film:
				await M._snap(dir.path_join("bossintro_%s_%s_outside.png" % [kind, tag]))
		else:
			print("BOSSINTRO %s: hemmed in where he was set down; set down at the next spot back from his ground, %s" % [tag, w["from"]])
			await _secs(0.5)
		if OS.get_environment("WS_BOSSINTRO_DBG") == "1":
			print("BOSSINTRO DBG way %d of %d from %s to %s; the hero at %s, met %s" % [i, ways.size(), w["from"], w["to"], h.world, M._doors._met])
		w["said_before"] = boss._said_frame
		_ear(tag, kind)
		walked = await _walk(w["to"], 12.0, func() -> bool: return _begun(w))
		if walked or not _stuck:
			break
	w["walked"] = walked
	w["boss"] = boss
	return w


## THE PICTURES HELD: the graphics memory in pictures now, MB, and which of his entrance's own pictures (assets/monsters/<kind>_entrance_*) are in hand.
func _pics_mb() -> float:
	return Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0


func _drawn_sheets(nd: Node, out: Dictionary) -> Dictionary:
	if nd is Sprite2D and nd.is_visible_in_tree() and nd.texture != null:
		var tx: Texture2D = nd.texture
		if tx is AtlasTexture and tx.atlas != null:
			tx = tx.atlas
		out[tx.resource_path] = true
	for c in nd.get_children():
		_drawn_sheets(c, out)
	return out


func _entrance_in_hand(kind: String) -> Array:
	var out: Array = []
	for f in ResourceLoader.list_directory("res://assets/monsters"):
		if f.begins_with(kind + "_entrance_") and f.ends_with(".png") and ResourceLoader.has_cached(Ink.path("res://assets/monsters/" + f)):
			out.append(f)
	return out


## Those at the hero's side now (the Ranger's companions, the Tinkerer's Golem, the Warlock's Bound Demon): {who, at, act}.
func _beside_him() -> Array:
	var out: Array = []
	if M._companions != null:
		for p in M._companions.pets:
			out.append({"who": str(p["kind"]), "at": Vector2(p["at"]), "act": str(p["act"])})
	if h.kit != null and h.kit.get("golems") != null:
		for g in h.kit.golems:
			out.append({"who": "golem", "at": Vector2(g["x"], g["y"]), "act": str(g["act"])})
	if h.kit != null and h.kit.get("bound") != null and not h.kit.bound.is_empty():
		out.append({"who": "bound demon", "at": Vector2(h.kit.bound["x"], h.kit.bound["y"]), "act": str(h.kit.bound["act"])})
	return out


## From before the Quiet Tower's stair, up it on his own feet, till she is met on the top.
func _up_tower() -> bool:
	var S: Dictionary = M.tower.plan["stair"]
	var stair := Vector2(S["x"], S["y"])
	var back := Vector2(S["back"]["x"], S["back"]["y"])
	h.world = M._free_near(stair + (back - stair).normalized() * 4.0)
	h.face = (stair - h.world).normalized()
	await _secs(1.0)
	await _walk(stair, 8.0, func() -> bool: return M.tower._going)
	var t := 0.0
	while t < 8.0 and not M._doors._met:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return M._doors._met


func _pass(kind: String, on: bool, tag0 := "") -> void:
	var tag := tag0 if tag0 != "" else ("ON" if on else "OFF")
	var w := await _go_in(kind, tag)
	if w.is_empty():
		return
	# (A LAYING HIS ENTRANCE DOES NOT PLAY IN (his file's `not_in`), known once the floor is laid: today's opening is what is right there)
	if on and Cine.spec_of(kind).is_empty():
		print("BOSSINTRO %s: the switch on, but no entrance of his in this laying (%s): today's opening looked for" % [tag, load("res://scripts/new_floor.gd").pick])
		on = false
		tag = "ON BUT NOT IN THIS LAYING"
	var boss = w["boss"]
	var f0: int = Engine.get_frames_drawn()
	print("BOSSINTRO FRAME %s %d (his fight began; the hero %.2f tiles from him)" % [tag, f0, h.world.distance_to(boss.world)])
	_line(w["walked"], "%s: he walked in on his own feet and %s" % [tag, "his fight began, the gate behind him still up (`gate_at`)" if w.has("late") else "the gate fell behind him" if w.has("gate") else "came into his ground"])
	var life_h: float = h.life
	var life_b: float = boss.life
	# (HE IS NEVER SEEN TO CHANGE PLACE: where he was as the hero was set down outside, and where he is as his fight begins; then,
	# every frame of his entrance, where he is drawn (boss_cine.gd _drawn_at: his place, or as far on as his vault has carried him in
	# its pictures), its biggest step from one frame to the next, and how many times his place on the floor itself changed)
	var P := {"was": boss.world, "drawn": Vector2.INF, "step": 0.0, "step_t": -1.0, "moved": 0, "moved_by": 0.0, "world": boss.world}
	# (what is seen as it goes: kept in one dictionary, a lambda's own locals being copies)
	var W := {"said": 1 if boss._said_frame != int(w["said_before"]) else 0, "said_frame": boss._said_frame, "held": false, "bars": false, "card": false, "struck": false,
		"framed": 0, "out": 0, "worst": ""}
	# (BOSS INTROS made for each boss: the hero's barrier as it began; frames of the leap and after (from a `zoom` beat on) with him and
	# the hero both whole in the band; his line's frames on the screen; badges drawn under the bars; the throw)
	var barrier_h: float = h.barrier
	var X := {"leap": 0, "leap_out": 0, "leap_worst": "", "line": 0, "line_out": 0, "line_worst": "", "bars": 0, "badges": 0, "thrown": false, "throw_t": -1.0}
	var cine_k := Cine._on != null
	var long: float = M._doors.intro_t
	print("BOSSINTRO LONG %.3f" % long)
	var Y := {}
	var Q := {"most": _pics_mb(), "in": _entrance_in_hand(kind)}
	print("BOSSINTRO MEM %s as his fight began: %.1f MB of pictures, his entrance's own in hand %s" % [tag, Q["most"], Q["in"]])
	var watch := func(t: float) -> void:
		# (WS_BOSSINTRO_PICS=1: a picture of the screen at each second of his scene's own clock)
		if on and OS.get_environment("WS_BOSSINTRO_PICS") == "1" and Cine._on != null and is_instance_valid(Cine._on) and float(Cine._on.t) >= float(X.get("pic_n", 0)) + 0.5:
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%02d.png" % [dir, tag, int(X.get("pic_n", 0))])
			X["pic_n"] = int(X.get("pic_n", 0)) + 1
		Q["most"] = maxf(float(Q["most"]), _pics_mb())
		if on:
			for c in _beside_him():
				var k: String = c["who"]
				if not Y.has(k):
					Y[k] = {"acts": {}, "from": c["at"], "far": 0.0, "near": INF}
				Y[k]["acts"][c["act"]] = int(Y[k]["acts"].get(c["act"], 0)) + 1
				Y[k]["far"] = maxf(float(Y[k]["far"]), Vector2(c["at"]).distance_to(Y[k]["from"]))
				Y[k]["near"] = minf(float(Y[k]["near"]), Vector2(c["at"]).distance_to(boss.world))
		# (`gate_at`: when the gate falls, by the scene's own clock, and whether the hero is inside it then)
		if w.has("late") and not X.has("gate_t") and int(w["gate"]["want"]) == 0:
			X["gate_t"] = float(Cine._on.t) if Cine._on != null and is_instance_valid(Cine._on) else -1.0
			X["gate_in"] = M._doors._well_inside(w["gate"], h.world)
		if on and Cine._on != null and is_instance_valid(Cine._on) and Cine._on.m == boss and not Cine._on._out:
			var dp: Vector2 = Cine._on._drawn_at()
			# (`walks`, and nothing of him drawn, meta `cine_unseen`: in the dark he may come on; seen again, he is held to it as before)
			if bool(Cine._on.spec.get("walks", false)) and bool(boss.get_meta("cine_unseen", false)):
				P["dark"] = int(P.get("dark", 0)) + (1 if boss.world.distance_to(P["world"]) > 0.001 else 0)
				P["dark_by"] = float(P.get("dark_by", 0.0)) + boss.world.distance_to(P["world"])
				P["drawn"] = Vector2.INF
				P["world"] = boss.world
			if P["drawn"] != Vector2.INF and (dp - P["drawn"]).length() > float(P["step"]):
				P["step"] = (dp - P["drawn"]).length()
				P["step_t"] = t
			P["drawn"] = dp
			if boss.world.distance_to(P["world"]) > 0.001:
				P["moved"] = int(P["moved"]) + 1
				P["moved_by"] = maxf(float(P["moved_by"]), boss.world.distance_to(P["world"]))
				P["world"] = boss.world
		if boss._said_frame != int(W["said_frame"]):
			W["said_frame"] = boss._said_frame
			W["said"] = int(W["said"]) + 1
		if t > 1.0 and t < 1.2:
			W["held"] = bool(W["held"]) or h.held > 0.0 or h.scene_pace > 0.0
			if Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._rects.is_empty():
				W["bars"] = bool(W["bars"]) or (Cine._on._rects[0] as ColorRect).visible
			W["card"] = bool(W["card"]) or M._hud.card_only
		# (SAFE FRAMING, boss_cine.gd: once the framing is in, his picture as it is drawn and his line's box inside the band between
		# the bars, every frame till the fight; the band from where the camera is set, the screen's kick left out)
		if on and Cine._on != null and is_instance_valid(Cine._on) and float(Cine._on._k) >= 0.95 and t < long - 0.05 and Cine.band.size != Vector2.ZERO:
			var sp: Sprite2D = boss._sprite
			if sp != null and sp.visible and sp.texture != null:
				var sz: Vector2 = (sp.region_rect.size if sp.region_enabled else sp.texture.get_size()) * sp.scale
				var pic := Rect2(boss.position + sp.position + sp.offset * sp.scale, sz)
				var lb: Rect2 = Cine.line_box(boss)
				W["framed"] = int(W["framed"]) + 1
				var bad := ""
				var B1: Rect2 = Cine.band.grow(1.0)
				# (a picture of his taller than the band itself (the Headsman's leap at its top, at zoom 2) cannot be inside it: then
				# his top is kept in, and it is counted apart, said in the line)
				var feet_in: bool = str(Cine._on.spec.get("tall", "top")) == "feet"
				if pic.size.y > Cine.band.size.y - 2.0 * Cine.band_in and (pic.end.y <= B1.end.y if feet_in else pic.position.y >= B1.position.y) and pic.position.x >= B1.position.x and pic.end.x <= B1.end.x:
					W["tall"] = int(W.get("tall", 0)) + 1
				elif (Cine._on.spec.get("open", []) as Array).any(func(o): return float(Cine._on.t) >= float(o[0]) and float(Cine._on.t) <= float(o[1])):
					# (coming down out of the sky: outside the picture by the scene's own say, and counted apart)
					W["open"] = int(W.get("open", 0)) + 1
				elif not B1.encloses(pic):
					bad = "his picture %s" % pic
				# (a line under the upper bar is fixed to the screen, not to the place: on a cut of the camera its box here is a frame behind the
				# band; it is read off the screen itself below, every frame)
				elif lb.size != Vector2.ZERO and str(boss._say_moved.get("how", "")) != "band" and not Cine.band.grow(1.0).encloses(lb):
					bad = "his line %s" % lb
				if OS.get_environment("WS_BOSSINTRO_DBG") == "1" and int(W["framed"]) % 10 == 1:
					var Vv: Vector2 = M.get_viewport().get_visible_rect().size
					var ct: Vector2 = M.get_viewport().get_canvas_transform().affine_inverse() * (Vv / 2.0)
					print("BOSSINTRO DBG frame t %.2f pic %s line %s band %s cam centre %s V %s box %s zoom %s k %.2f" % [t, pic, lb, Cine.band, ct, Vv, Cine._on._box, h._cam.zoom, Cine._on._k])
				if bad != "":
					W["out"] = int(W["out"]) + 1
					if W["worst"] == "":
						W["worst"] = "%.2f s: %s outside the band %s" % [t, bad, Cine.band]
		if on and Cine._on != null and is_instance_valid(Cine._on) and Cine._on.m == boss and not Cine._on._rects.is_empty():
			var C = Cine._on
			var Vs: Vector2 = M.get_viewport().get_visible_rect().size
			var bar_h: float = (C._rects[0] as ColorRect).size.y if (C._rects[0] as ColorRect).visible else 0.0
			var xf: Transform2D = M.get_viewport().get_canvas_transform()
			# (THE GAME'S BADGES: none drawn while the bars are on: monster.gd _badges_hidden, as _draw_over asks it)
			if bar_h > 0.0:
				X["bars"] = int(X["bars"]) + 1
				if not boss.carries.is_empty() and not boss._badges_hidden():
					X["badges"] = int(X["badges"]) + 1
			# (HIS LINE: every frame it is up, its slip whole on the screen and clear of both bars, the screen's own pixels)
			var lb2: Rect2 = Cine.line_box(boss)
			if lb2.size != Vector2.ZERO and bar_h > 0.0:
				X["line"] = int(X["line"]) + 1
				if boss._say_moved.get("frame", -1) == boss._said_frame:
					X["said_at"] = str(boss._say_moved["how"])
				var r: Rect2 = xf * lb2
				if r.position.x < 0.0 or r.end.x > Vs.x or r.position.y < bar_h or r.end.y > Vs.y - bar_h:
					X["line_out"] = int(X["line_out"]) + 1
					if X["line_worst"] == "":
						X["line_worst"] = "%.2f s: %s on a screen %s, bars %.0f" % [t, r, Vs, bar_h]
			# (FROM THE TWO-SHOT ON (his entrance's first `shot`), the framing in: the hero never cut by the screen's edge or a bar (whole, or
			# not in the shot at all); and his line's slip by his hood while it is up)
			# (THE CAMERA DOES NOT GO TO AND FRO: how often the hero goes from whole in the frame to out of it, or back, the framing in)
			if float(C._k) >= 0.95 and not C._out and bar_h > 0.0:
				var hb: Rect2 = xf * C._hero_box()
				var on_scr: bool = Rect2(0.0, bar_h, Vs.x, Vs.y - 2.0 * bar_h).intersects(hb) and h.visible and h.modulate.a > 0.5
				if X.has("hero_on") and bool(X["hero_on"]) != on_scr:
					X["flips"] = int(X.get("flips", 0)) + 1
					print("BOSSINTRO FLIP %.2f s: the hero %s the frame, his box %s, the band %s" % [t, "into" if on_scr else "out of", hb, Rect2(0.0, bar_h, Vs.x, Vs.y - 2.0 * bar_h)])
				X["hero_on"] = on_scr
			# (HERO WHOLE, a scene's own `hero_whole`: the hero to the feet, and the shadow under them, between the bars in every frame of it)
			var HW: Array = C.spec.get("hero_whole", [])
			if not HW.is_empty() and float(C.t) >= float(HW[0]) and float(C.t) <= float(HW[1]) and bar_h > 0.0:
				var sh: Rect2 = xf * C._hero_box().merge(Rect2(h.position - Vector2(12, 6), Vector2(24, 12)))
				var over: float = maxf(maxf(-sh.position.x, sh.end.x - Vs.x), maxf(bar_h - sh.position.y, sh.end.y - (Vs.y - bar_h)))
				X["whole"] = int(X.get("whole", 0)) + 1
				if over > 0.5:
					X["whole_out"] = int(X.get("whole_out", 0)) + 1
				if over > float(X.get("whole_worst", -1e9)):
					X["whole_worst"] = over
					X["whole_t"] = C.t
			if not C._shot.is_empty() and float(C._k) >= 0.95 and not C._out and bar_h > 0.0:
				if float(X.get("leap_from", -1.0)) < 0.0:
					X["leap_from"] = t
				var hs: Sprite2D = h._sprite
				if hs != null and hs.texture != null:
					X["leap"] = int(X["leap"]) + 1
					var hr: Rect2 = xf * Rect2(h.position + hs.position + (hs.offset - (hs.texture.get_size() / 2.0 if hs.centered else Vector2.ZERO)) * hs.scale, hs.texture.get_size() * hs.scale)
					var scr := Rect2(0.0, bar_h, Vs.x, Vs.y - 2.0 * bar_h).grow(1.0)
					if not scr.encloses(hr) and scr.intersects(hr):
						X["leap_out"] = int(X["leap_out"]) + 1
						if X["leap_worst"] == "":
							X["leap_worst"] = "%.2f s: the hero's %s, the screen between the bars %s" % [t, hr, scr]
			if lb2.size != Vector2.ZERO and bar_h > 0.0:
				# (HOW FAR HIS LINE STANDS FROM HIM: from the nearest painted dot of his figure as it is drawn this frame, an open hand or what
				# he holds as much as his hood)
				var gap: float
				if C.own != null and C.own.has_method("head_at"):
					# (his own scene has him drawn, not in the place he stands on, its `head_at`: from his hood there, 8 game px either side of
					# the top of his head and 20 down)
					var k2: float = xf.get_scale().x * 2.0
					var hood: Rect2 = Rect2(xf * C.own.head_at(C) - Vector2(8.0 * k2, 0.0), Vector2(16.0 * k2, 20.0 * k2))
					var r2: Rect2 = xf * lb2
					gap = Vector2(maxf(0.0, maxf(hood.position.x - r2.end.x, r2.position.x - hood.end.x)), maxf(0.0, maxf(hood.position.y - r2.end.y, r2.position.y - hood.end.y))).length()
				else:
					gap = _from_figure(boss, xf, xf * lb2)
				if gap > float(X.get("figure_gap", -1.0)):
					X["figure_gap"] = gap
					X["figure_gap_t"] = t
			if not bool(X["thrown"]) and C.thrown_from != Vector2.INF:
				X["thrown"] = true
				X["throw_t"] = t
				X["from"] = C.thrown_from
				X["bite"] = C._slam_at
		# (a blow on him as the entrance goes: "Not yet", his life as it was)
		if on and not film and not W["struck"] and t >= 1.5:
			W["struck"] = true
			boss.hurt(40.0)
	await _secs(maxf(long, 0.1) - 0.05, watch)
	_line(absf(h.life - life_h) < 0.01 and absf(boss.life - life_b) < 0.01, "%s: through the wait (%.1f s) nobody's life changed (the hero %.0f, %s %.0f%s)" % [tag, long, h.life, boss.title, boss.life, ", a blow of 40 on him during it: Not yet" if W["struck"] else ""])
	if on:
		# (an entrance that has him at his work (boss_cine.gd `wait`) begins as his work comes round: its `lead` added)
		_line(cine_k and absf(long - (float(Cine.spec_of(kind).get("long", -1.0)) + Cine.last_lead)) < 0.05, "ON: his entrance began as his fight did (%.2f s till the fight: his entrance's %.2f, and %.2f of his work coming round first)" % [long, float(Cine.spec_of(kind).get("long", -1.0)), Cine.last_lead])
		if Cine.spec_of(kind).has("gate_at"):
			var ga: float = float(Cine.spec_of(kind)["gate_at"])
			_line(w.has("late") and X.has("gate_t") and absf(float(X["gate_t"]) - ga) <= 0.08 and bool(X["gate_in"]), "ON: the gate fell behind the hero when his scene says (`gate_at` %.2f s): %.2f s in, the hero well inside it %s" % [ga, float(X.get("gate_t", -1.0)), X.get("gate_in", false)])
		if Cine.spec_of(kind).has("wait"):
			if P.has("dark"):
				print("BOSSINTRO ON: his place changed %d time(s) in the dark, nothing of him drawn (`walks`, `cine_unseen`): %.2f tiles" % [int(P["dark"]), float(P["dark_by"])])
			# (one tile on the screen is 32 across: a step of more than 24 in one frame would be a jump from one place to another)
			_line(bool(w.get("working", false)) and Vector2(w["boss_at"]).distance_to(P["was"]) < 0.001 and (int(P["moved"]) <= 1 or (Cine.spec_of(kind).get("walks", false) and float(P["moved_by"]) <= 0.12)) and float(P["step"]) <= 24.0,
				"ON: he is never seen to change place: at his work already as the hero was set down outside (%s), still there as the gate fell (%s); through his entrance his place on the floor changed %d time(s) (%.2f tiles: his vault's own carry, as its pictures carried him), the most he was drawn moved in one frame %.1f px (at %.2f s)" % [w.get("boss_at"), P["was"], int(P["moved"]), float(P["moved_by"]), float(P["step"]), float(P["step_t"])])
		# (NO HARM TO THE HERO in it: no life, no barrier lost; THE THROW: how far, and onto clear floor, in this laying)
		var lay: String = str(load("res://scripts/new_floor.gd").pick.get("floor%d" % int(Door.entry(kind)[1]), "as today"))
		_line(h.life >= life_h - 0.01 and h.barrier >= barrier_h - 0.01, "ON: the hero lost no life and no barrier in his entrance (life %.0f to %.0f, barrier %.0f to %.0f: none lost; a barrier fills again by itself)" % [life_h, h.life, barrier_h, h.barrier])
		if Cine.spec_of(kind).get("beats", []).any(func(b): return str(b["do"]) == "throw"):
			var from: Vector2 = X.get("from", Vector2.INF)
			var bite: Vector2 = X.get("bite", Vector2.INF)
			var gate_tiles: Array = w["gate"]["tiles"] if w.has("gate") else []
			var in_gate: bool = gate_tiles.has(floori(h.world.y) * M._doors.map.w + floori(h.world.x))
			# (at the gate's foot: so near the nearest of its own tiles (the gate is as wide as its tiles, not a point at its middle))
			var to_gate: float = -1.0
			for gt in gate_tiles:
				var gp := Vector2(int(gt) % M._doors.map.w + 0.5, int(gt) / M._doors.map.w + 0.5)
				var dd: float = h.world.distance_to(gp)
				to_gate = dd if to_gate < 0.0 else minf(to_gate, dd)
			var ring: float = float(load("res://scripts/headsman.gd").VAULT["reach"]) if kind == "headsman" else 2.5
			var clear: bool = h._clear(h.world.x, h.world.y) and not in_gate and M._doors.map.walkable(floori(h.world.x), floori(h.world.y))
			_line(bool(X["thrown"]) and from != Vector2.INF and bite != Vector2.INF and clear and to_gate <= 1.6 and h.world.distance_to(bite) >= 2.0,
				"ON: the hero flung back to the gate's foot (laying %s, %.2f s in): %.2f tiles, from %s to %s, %.2f tiles from the nearest of the gate's tiles, on clear floor %s; %.2f tiles from his blow's bite (at least 2 asked; its ring %.1f)" % [lay, float(X["throw_t"]), h.world.distance_to(from) if from != Vector2.INF else -1.0, from, h.world, to_gate, clear, h.world.distance_to(bite) if bite != Vector2.INF else -1.0, ring])
			# (HIS BLOW BITES AT THE HERO OR SHORT OF THE HERO, never beyond: the bite no farther from where he sprang than the hero was,
			# to a twentieth of a tile. The blast then throws the hero back: the owner's pick)
			var sprang: Vector2 = P["was"]
			var short_by: float = (from - sprang).length() - (bite - sprang).length() if from != Vector2.INF and bite != Vector2.INF else -99.0
			_line(short_by >= -0.05, "ON: his blow bites at the hero or short of the hero, never beyond (laying %s): the hero %.2f tiles from where he sprang, the bite %.2f: %.2f tiles short" % [lay, (from - sprang).length() if from != Vector2.INF else -1.0, (bite - sprang).length() if bite != Vector2.INF else -1.0, short_by])
		if X.get("said_at", "") != "":
			print("BOSSINTRO LINE: no room for it by him on this screen: %s" % {"band": "under the upper bar, in the middle", "pushed": "pushed in from the edge", "other": "on his other side"}[X["said_at"]])
		# (A BOSS WHO NEVER SPEAKS, his file's `no_line`: no line of his up in any frame of it, and none said)
		var silent: bool = bool(Cine.spec_of(kind).get("no_line", false))
		if silent:
			_line(int(X["line"]) == 0, "ON: he has no line by his file's own say (`no_line`), and none was up in it (%d frames with one)" % int(X["line"]))
		else:
			var far := float(Cine.spec_of(kind).get("line_gap", 40.0))
			_line(int(X["line"]) > 0 and int(X["line_out"]) == 0 and (float(X.get("figure_gap", 999.0)) <= far or X.get("said_at", "") == "band"), "ON: his line on the screen whole, clear of both bars, in all %d frames it was up%s; at most %.0f px from the nearest of his figure (%.0f allowed; %.2f s)" % [int(X["line"]), (" but %d (first: %s)" % [int(X["line_out"]), X["line_worst"]]) if int(X["line_out"]) > 0 else "", float(X.get("figure_gap", -1.0)), far, float(X.get("figure_gap_t", -1.0))])
		_line(int(X["bars"]) > 0 and int(X["badges"]) == 0, "ON: no badge of his drawn while the bars were on (%d frames with the bars, %d with a badge; he carries %d)" % [int(X["bars"]), int(X["badges"]), boss.carries.size()])
		if Cine.spec_of(kind).get("beats", []).any(func(b): return str(b["do"]) == "shot"):
			_line(int(X["leap"]) > 0 and int(X["leap_out"]) == 0, "ON: from the two-shot (%.2f s in) to the fight, the hero never cut by the screen's edge or a bar, whole or not in the shot, in all %d frames but %d%s" % [float(X.get("leap_from", -1.0)), int(X["leap"]), int(X["leap_out"]), (" (first: %s)" % X["leap_worst"]) if X["leap_worst"] != "" else ""])
		_line(int(X.get("flips", 0)) <= int(Cine.spec_of(kind).get("flips", 1)), "ON: the camera does not go to and fro: the hero came into the frame or left it %d time(s) (at most %d%s)" % [int(X.get("flips", 0)), int(Cine.spec_of(kind).get("flips", 1)), ", the scene's own cuts" if Cine.spec_of(kind).has("flips") else ""])
		if Cine.spec_of(kind).has("hero_whole"):
			_line(int(X.get("whole", 0)) > 0 and int(X.get("whole_out", 0)) == 0, "ON: the hero whole, feet and shadow, between the bars in all %d frames of `hero_whole` but %d (nearest an edge %.0f px, less than 0 inside, at %.2f s)" % [int(X.get("whole", 0)), int(X.get("whole_out", 0)), float(X.get("whole_worst", 0.0)), float(X.get("whole_t", -1.0))])
		if int(W.get("open", 0)) > 0:
			print("BOSSINTRO ON: %d frames by the scene's own say (`open`) not asked to be inside the band" % int(W["open"]))
		_line(W["held"] and W["bars"] and W["card"], "ON: in it, the hero held %s, the bars across the screen %s, the screen's writing put away %s" % [W["held"], W["bars"], W["card"]])
		_line(int(W["framed"]) > 0 and int(W["out"]) == 0, "ON: framed safe: in %d frames of it (the framing in), his picture and his line inside the band between the bars in all but %d%s%s" % [W["framed"], W["out"], (" (first: %s)" % W["worst"]) if W["worst"] != "" else "", ("; in %d his picture alone was taller than the band, his %s kept inside it" % [int(W["tall"]), "feet" if str(Cine.spec_of(kind).get("tall", "top")) == "feet" else "top"]) if int(W.get("tall", 0)) > 0 else ""])
	else:
		_line(not cine_k and absf(long - 3.2) < 0.05 and boss.cine == null, "%s: today's wait (%.2f s), no entrance" % [tag, long])
	await _secs(0.3, watch)
	# (the pictures this check itself held for its measuring, let go of: _from_figure)
	_pics.clear()
	if on:
		for k in Y:
			print("BOSSINTRO BESIDE THE HERO, %s: in the entrance its acts (frames) %s; at most %.2f tiles from where it was as it began; never nearer him than %.2f tiles" % [k, Y[k]["acts"], Y[k]["far"], Y[k]["near"]])
		# (NOTHING LEFT BEHIND: what the stage swept as the entrance ended, and what of the entrance's is on the floor itself now)
		var S: Dictionary = Cine.last_sweep
		var fl := _floor_marks(boss)
		_handed_on = int(S.get("handed", 0))
		_line(not S.is_empty() and int(S["after"]) == 0 and fl == 0, "ON: nothing of his entrance left on the floor: swept %s (%.2f s of %.2f), %d marks of its own handed to the stage %s, %d on the floor as it ended, %d after; on the floor now, the entrance's marks: %d" % [S.get("why", "never"), float(S.get("t", -1.0)), float(S.get("long", -1.0)), int(S.get("handed", 0)), S.get("kinds", []), int(S.get("before", 0)), int(S.get("after", 0)), fl])
	var none: bool = on and bool(Cine.spec_of(kind).get("no_line", false))
	_line(int(W["said"]) == (1 if not none and not load("res://scripts/doors.gd").LINES.get(kind, []).is_empty() else 0), "%s: his line said %s (%d), \"%s\"" % [tag, "never, being `no_line`" if none else "once", W["said"], boss._said])
	# the fight begins
	var at0: Vector2 = boss.world
	var A := {"acted": false, "t": -1.0, "free": -1.0, "hit": -1.0, "life": h.life + h.barrier, "apart": h.world.distance_to(boss.world), "hero_at": h.world, "boss_at": boss.world}
	var each := func(t: float) -> void:
		if not A["acted"] and (boss.world.distance_to(at0) > 0.05 or boss._list != "idle" or (boss.h2 != null and boss.h2.get("act") != null)):
			A["acted"] = true
			A["t"] = t
		# (A FAIR START: when the player has the hero again, and the first blow of his that lands, the hero standing where he is)
		if float(A["free"]) < 0.0 and h.held <= 0.0:
			A["free"] = t
		if float(A["hit"]) < 0.0 and h.life + h.barrier < float(A["life"]) - 0.01:
			A["hit"] = t
	await _secs(4.0, each)
	print("BOSSINTRO %s START: the hero at %s, %s at %s, %.2f tiles apart as the fight began; the player has the hero %.2f s in; his first blow landed %s (the hero standing still)" % [tag, A["hero_at"], boss.title, A["boss_at"], float(A["apart"]), float(A["free"]), ("%.2f s in, %.2f s after the player had him" % [float(A["hit"]), float(A["hit"]) - float(A["free"])]) if float(A["hit"]) >= 0.0 else "not in the first 4 s"])
	# (awake and no longer waiting; when he first moved or made a move is said, not asked for: a boss on his perch may stand a while)
	_line(not boss.waits and boss.state != "sleep", "%s: the fight began: he is awake (%s), waits %s; he moved or made a move %s" % [tag, boss.state, boss.waits, ("%.1f s after" % A["t"]) if A["acted"] else "not in the first 4 s"])
	_line(h.held <= 0.0, "%s: the hero freed (held %.2f)" % [tag, h.held])
	# (a boss whose own fight is seen from further back, the giant Rat King's: that far back, and no other)
	var own_z: float = float(boss.h2.rats.VIEW["zoom"]) if boss.h2 != null and boss.h2.get("rats") != null else 1.0
	# (and the Moth's new fight: moth_anew.gd _eye_fight, between those two, no nearer and no further)
	if boss.h2 != null and boss.h2.get("grow") != null and boss.kind == "moth" and h._cam != null:
		own_z = clampf(h._cam.zoom.x, 0.72, 0.86)
	var left_over: bool = Cine._on != null or M._hud.card_only or not M._hud.visible or (M._mini != null and not M._mini.visible) or h.lean != h.get_meta("boss_lean", Vector2.ZERO) or (h._cam != null and absf(h._cam.zoom.x - own_z) > 0.02) or boss.cine != null
	_line(not left_over, "%s: nothing of it left on the screen 4 s into the fight (bars %s, writing back %s, map back %s, camera zoom %s, lean %s)" % [tag, Cine._on != null, M._hud.visible and not M._hud.card_only, M._mini == null or M._mini.visible, h._cam.zoom if h._cam != null else Vector2.ONE, h.lean])
	await _secs(1.0)
	# (what his entrance leaves lying in the place for good, the Chained One's broken pillars, is still drawn from its sheet: not counted)
	var drawn := _drawn_sheets(M.get_tree().root, {})
	var still := _entrance_in_hand(kind).filter(func(f): return not drawn.has(Ink.path("res://assets/monsters/" + str(f))))
	print("BOSSINTRO MEM %s: %.1f MB of pictures at most till the fight; %.1f MB 5 s into it" % [tag, Q["most"], _pics_mb()])
	if on:
		_line(still.is_empty(), "ON: his entrance's own pictures let go of 5 s into the fight (still in hand: %s)" % [still])
	if on:
		print("BOSSINTRO BARS %d %d (the frames its entrance began on and its framing was gone)" % [Cine.frame_on, Cine.frame_off])
	print("BOSSINTRO %s: %s now %.2f tiles from the hero" % [tag, boss.title, boss.world.distance_to(h.world)])
	# (THE HERO SAFE BETWEEN ONE PASS AND THE NEXT: left standing by him, a hard-hitting roll of his words could fell the hero, whom the game then
	# stands up again at the floor's start, in the middle of the next pass's walk in: "the hero 70 tiles from him". One who has fallen is waited for)
	h.unhurt = true
	var up := 0.0
	while not h.alive and up < 12.0:
		await M.get_tree().process_frame
		up += M.get_process_delta_time()
	if up > 0.0:
		print("BOSSINTRO %s: the hero had fallen to him; up again after %.1f s" % [tag, up])
		await _secs(1.0)


## CUT SHORT `at` seconds in, the hero fallen: the scene's own things (its `<kind>_scene`, kept on him) gone within three frames, his fight's own
## pictures back on him, and every sound bus as loud as it was before.
func _cut_at(kind: String, at: float) -> void:
	var loud := func() -> Array:
		return range(AudioServer.bus_count).map(func(i): return snappedf(AudioServer.get_bus_volume_db(i), 0.01))
	var was: Array = loud.call()
	var tag := "CUT %.1f" % at
	var w := await _go_in(kind, tag)
	if w.is_empty():
		return
	var boss = w["boss"]
	var key := kind + "_scene"
	while Cine._on != null and is_instance_valid(Cine._on) and float(Cine._on.t) < at:
		await M.get_tree().process_frame
	var had: bool = boss.has_meta(key)
	var sc = boss.get_meta(key) if had else null
	var on_him = boss.art
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	await _frames(3)
	await M._snap(dir.path_join("bossintro_%s_cut_%d.png" % [kind, roundi(at * 10.0)]))
	_line(had and not is_instance_valid(sc) and not boss.has_meta(key) and boss.z_index == 0 and not boss.has_meta("drawn_on"), "%s: the hero fallen %.2f s in: the scene and all it had on the screen gone (there before %s)" % [tag, at, had])
	_line(boss.art != null and boss.art.has("attack"), "%s: his fight's own pictures on him (changed now %s)" % [tag, boss.art != on_him])
	_line(loud.call() == was, "%s: every sound as loud as before (%s, %s)" % [tag, was, loud.call()])
	var k := 0.0
	while k < 5.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		k += M.get_process_delta_time()
	if M._mini.open == "death":
		M._mini._press("death")
	await _secs(1.0)


## HIS FIGHT TO ITS END, from where his entrance leaves him: the hero, who cannot fall here, keeps near him, now one side of him and now the
## other, and he loses a fortieth of his life a second. He must use his moves, never be stuck off the floor, and die; the place his own again.
func _to_the_end(kind: String) -> void:
	var boss = _boss(kind)
	if boss == null:
		_line(false, "TO THE END: no %s after his entrance" % kind)
		return
	h.unhurt = true
	var from: Vector2 = boss.world
	var before: Dictionary = M._monsters.used.duplicate()
	var t := 0.0
	var off := 0
	var far := 0.0
	var next := 0.0
	while t < 60.0 and is_instance_valid(boss) and not boss.dead:
		if t >= next:
			next += 1.0
			boss.hurt(float(boss.max_life) / 40.0)
			if not is_instance_valid(boss) or boss.dead:
				break
		if not M._doors.map.walkable(floori(boss.world.x), floori(boss.world.y)):
			off += 1
		far = maxf(far, boss.world.distance_to(from))
		var a := t * 0.35
		var to: Vector2 = boss.world + Vector2(cos(a), sin(a)) * 3.0
		var d: Vector2 = Iso.to_screen(to.x, to.y) - Iso.to_screen(h.world.x, h.world.y)
		_stick(d.normalized() if d.length() > 24.0 else Vector2.ZERO)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_stick(Vector2.ZERO)
	var acts := {}
	for k in M._monsters.used:
		if str(k).begins_with(kind) and int(M._monsters.used[k]) > int(before.get(k, 0)):
			acts[k] = int(M._monsters.used[k]) - int(before.get(k, 0))
	_line(not is_instance_valid(boss) or boss.dead, "TO THE END: %s dead %.1f s after his entrance; his moves %s; as far as %.1f tiles from where it left him" % [kind, t, acts, far])
	_line(off == 0 and acts.size() >= 3, "TO THE END: never off the floor (%d frames), and at least three of his moves used (%d)" % [off, acts.size()])
	h.unhurt = false
	await _secs(2.0)
	await M._snap(dir.path_join("bossintro_%s_end.png" % kind))


## He falls in the fight, the death screen's own button (Fight again), up outside, and walks in again: the entrance whole (keep) or
## the short opening (not keep).
func _fall_and_again(kind: String, w: Dictionary) -> Dictionary:
	# (he stays down for the screen that says what the fall cost, as the game has him in play: main.gd sets it for the checks it knows)
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 5.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	if M._mini.open != "death":
		print("BOSSINTRO fall: no death screen (open '%s', alive %s, retry %s, fall_retry %s, mode %s, paused %s)" % [M._mini.open, h.alive, M.retry, M.fall_retry, M.hero_mode, M.get_tree().paused])
		return {}
	M._mini._press("death")
	# (the Unfinished's retry filmed: the frames kept from "Fight again" on)
	if film and w.has("film"):
		_roll()
	await _secs(1.5)
	var boss = _boss(kind)
	if boss == null:
		return {}
	var again := {"boss": boss, "said_before": boss._said_frame}
	if w.has("gate"):
		again["gate"] = _gate()
		var mid := Vector2(again["gate"]["middle"]["x"], again["gate"]["middle"]["y"])
		again["to"] = mid + (mid - h.world).normalized() * 4.0
	else:
		again["to"] = boss.world
	_ear("AGAIN, his entrance " + ("whole" if Cine.BOSS_INTROS_ON_RETRY else "not played"), kind)
	if OS.get_environment("WS_BOSSINTRO_DBG") == "1":
		print("BOSSINTRO DBG again: the hero wakes at %s, to %s, the gate %s, the boss at %s; open %s, held %.2f, dragged %s, alive %s, mode %s, paused %s" % [h.world, again["to"], again.get("gate", {}).get("middle"), boss.world, M._mini.open, h.held, h.dragged, h.alive, M.hero_mode, M.get_tree().paused])
	again["walked"] = await _walk(again["to"], 14.0, func() -> bool: return _begun(again)) if kind != "moth" else await _up_tower()
	again["f_in"] = Engine.get_frames_drawn()
	# (out on open ground, where he wakes may have no straight way to the boss (floor 8's gorge): set down at a spot well back
	# from his ground with a clear way to him, as _go_in, the next if hemmed in there)
	if not again["walked"] and not w.has("gate"):
		for wi in _ways_in(boss):
			print("BOSSINTRO retry: no straight way from where he woke; set down at a spot back from his ground, %s" % [wi["from"]])
			h.world = wi["from"]
			h.face = (boss.world - h.world).normalized()
			await _secs(0.5)
			again["walked"] = await _walk(again["to"], 14.0, func() -> bool: return _begun(again))
			if again["walked"] or not _stuck:
				break
	return again


## NOTHING LEFT BEHIND, CUT SHORT: in again, his entrance on; once marks of its own are on the floor, the hero falls in the middle of
## it; the stage's sweep then, and the floor itself, read. Then the death screen's "Fight again", as the game has it.
func _cut(kind: String) -> void:
	var tag := "CUT"
	var w := await _go_in(kind, tag)
	if w.is_empty():
		return
	var boss = w["boss"]
	var t := 0.0
	var on_floor := 0
	# (all of it: `intro_t` runs down as `t` runs up, and read afresh each frame the two met at its middle, so that marks laid in its
	# second half (the Amalgamation's, as it comes down) were never waited for)
	var whole: float = M._doors.intro_t
	while t < whole and Cine._on != null and is_instance_valid(Cine._on):
		on_floor = _floor_marks(boss)
		# (one that lays no marks of its own: cut in the middle of it all the same)
		if (on_floor > 0 and t > 0.2) or (_handed_on == 0 and t > float(Cine.spec_of(kind).get("long", 4.0)) * 0.55):
			break
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	await _frames(3)
	var S: Dictionary = Cine.last_sweep
	var fl := _floor_marks(boss)
	_line((on_floor > 0 or _handed_on == 0) and str(S.get("why", "")) == "the hero fallen" and (int(S.get("before", 0)) > 0 or _handed_on == 0) and int(S["after"]) == 0 and fl == 0, "CUT: the hero fallen %.2f s into his entrance with %d of its marks on the floor: swept (%s) at %.2f s, %d before, %d after; on the floor now, the entrance's marks: %d" % [t, on_floor, S.get("why", "never"), float(S.get("t", -1.0)), int(S.get("before", 0)), int(S.get("after", -1)), fl])
	var k := 0.0
	while k < 5.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		k += M.get_process_delta_time()
	if M._mini.open == "death":
		M._mini._press("death")
	await _secs(1.5)


func _retry(kind: String, keep: bool, tag0 := "") -> void:
	var tag := tag0 if tag0 != "" else "RETRY %s" % ("whole" if keep else "short")
	var w := await _go_in(kind, tag)
	if w.is_empty():
		return
	await _secs(M._doors.intro_t + 0.5)
	var again := await _fall_and_again(kind, w)
	if again.is_empty() or not again["walked"]:
		_line(false, "%s: he fell, Fight again, and walked in again (%s)" % [tag, again])
		return
	var long: float = M._doors.intro_t
	var whole: bool = Cine._on != null
	# (dealt a laying his entrance does not play in (`not_in`): the short opening there, whatever the retry switch says)
	if keep and Cine.spec_of(kind).is_empty():
		print("BOSSINTRO %s: no entrance of his in this laying (%s)" % [tag, load("res://scripts/new_floor.gd").pick])
		keep = false
	# (an entrance that has him at his work: its lead, his work coming round first, added: boss_cine.gd `wait`)
	var want_long: float = float(Cine.spec_of(kind).get("long", 3.2)) + Cine.last_lead if keep else 3.2
	_line(whole == keep and absf(long - want_long) < 0.05, "%s (BOSS_INTROS_ON_RETRY %s): fallen, Fight again, in again: %s (entrance %s, %.2f s till the fight)" % [tag, keep, "his entrance whole again" if keep else "the short opening, no entrance", whole, long])
	# (what is seen as he walks back in: a still 1.2 s after his gate fell, and where he is and what he shows)
	await _secs(1.2)
	var b = _boss(kind)
	if b != null:
		print("BOSSINTRO %s SEEN: %s at %s, %s, showing %s%s, saying \"%s\", his name up %s" % [tag, b.title, b.world, b.state, b._list, " (at his work)" if b.loop_list != "" else "", b._said if float(b._said_t) > 0.0 else "", M._hud.card.get("name", "") if M._hud.card is Dictionary else ""])
	await M._snap(dir.path_join("bossintro_%s_%s_in.png" % [kind, tag]))
	await _secs(maxf(0.0, long + 0.3))


## THE UNFINISHED'S RETRY, FILMED (WS_BOSSINTRO_FILM=1 and WS_BOSSINTRO_UFRETRY=1; tools/boss_intro_film.sh --retry): after his first
## opening, the hero falls, "Fight again", and walks into his ground again, as his switch UNF_NO_REPLAY has it (as the run set it).
## The frames kept from the fall on. BOSSINTRO LONG is the wait till the fight; BOSSINTRO BARS the frame he stepped into his ground
## and the frame the fight began (no bars on a retry: the film runs from 1.2 s before he steps in to 1.5 s after the fight begins).
func _uf_retry_film() -> void:
	_rolling = false
	var again := await _fall_and_again("unfinished", {"film": true})
	if again.is_empty() or not again["walked"]:
		_line(false, "UF RETRY FILM: he fell, Fight again, and walked into his ground again (%s)" % [again])
		return
	var f_in: int = int(again.get("f_in", Engine.get_frames_drawn()))
	await _frames(2)
	var b2 = again["boss"]
	var tearing: bool = b2.h2.act != null and str(b2.h2.acts()[b2.h2.act["i"]]["id"]) == "unfinished:tear"
	# (the frame the fight begins, read off the game: his tearing out's time left, else the wait's (doors.gd intro_t, a countdown from
	# INTRO set as he steps into the ground); the frame he stepped in, that less the whole of it)
	var long: float = float(b2.h2.acts()[b2.h2.act["i"]]["long"]) if tearing else M._doors.INTRO
	var left: float = (long - float(b2.h2.act.get("t", 0.0))) if tearing else M._doors.intro_t
	var f_fight: int = Engine.get_frames_drawn() + roundi(left * 30.0)
	f_in = f_fight - roundi(long * 30.0)
	print("BOSSINTRO LONG %.3f" % long)
	print("BOSSINTRO FRAME UF RETRY %d (he stepped into his ground again; UNF_NO_REPLAY %s, tearing out %s, out of the wall %s)" % [f_in, UF.UNF_NO_REPLAY, tearing, not b2.h2.in_wall()])
	print("BOSSINTRO BARS %d %d (the frames he stepped in on and the fight began)" % [f_in, f_fight])
	_line(true, "UF RETRY FILM (UNF_NO_REPLAY %s): fallen, Fight again, into his ground again (tearing out %s, out of the wall %s, wait %.2f s)" % [UF.UNF_NO_REPLAY, tearing, not b2.h2.in_wall(), M._doors.intro_t])
	await _secs(long + 2.5)
	_rolling = false


## (UNF_NO_REPLAY: the frames, from "Fight again" till the fight, in which the Unfinished laid again for the retry is drawn, and those
## of them in which he is in his wall; read by _wall_watch while `_watching`)
var _watching := false
var _wall_seen := {"frames": 0, "in_wall": 0, "first": -1}
## (the wait till the fight as it stood the first frame the hero met him again (doors.gd `_met`), -1 not met: read there, not after
## the walk, since a hero set down past a hemmed-in way (_fall_and_again) can meet him before the walk begins)
var _met_wait := -1.0


func _wall_watch(old) -> void:
	_wall_seen = {"frames": 0, "in_wall": 0, "first": -1}
	_met_wait = -1.0
	var pressed := false
	while _watching:
		await RenderingServer.frame_post_draw
		pressed = pressed or M._mini.open == "death"
		if pressed and _met_wait < 0.0 and M._mini.open != "death" and M._doors._met and M._doors.intro_t > 0.0:
			_met_wait = M._doors.intro_t
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss and str(m.kind) == "unfinished" and m != old and not m.dead:
				if not (m._sprite.visible and m.is_visible_in_tree()):
					continue
				_wall_seen["frames"] = int(_wall_seen["frames"]) + 1
				if m.h2.in_wall():
					_wall_seen["in_wall"] = int(_wall_seen["in_wall"]) + 1
					if int(_wall_seen["first"]) < 0:
						_wall_seen["first"] = int(_wall_seen["frames"])


func _unfinished() -> void:
	# (`--ufseed=N`: the floor laid, and the game's chance rolled, from N, so that two runs lay floor 6 alike: main.gd visit_next)
	if M._arg("ufseed") != "":
		seed(int(M._arg("ufseed")))
		M.visit_next = int(M._arg("ufseed"))
	# (the films: no HOW TO PLAY over them; the check's hero is a new one who has not struck yet, unlike a player on floor 6)
	if film:
		M.loot.taught = true
	await _onto(6)
	var boss = _boss()
	if boss == null or boss.kind != "unfinished":
		_line(false, "floor 6 has the Unfinished")
		return
	var AI = boss.h2
	var base: Vector2 = boss.face
	var start: Vector2 = M._free_near(boss.world + base * 19.0)
	h.world = start
	h.face = -base
	h.unhurt = true
	if film and OS.get_environment("WS_BOSSINTRO_UFRETRY") != "1":
		_roll()
	await _secs(2.0)
	var began := func() -> bool: return AI.act != null and str(AI.acts()[AI.act["i"]]["id"]) == "unfinished:tear"
	var walked: bool = await _walk(boss.world, 10.0, began)
	var f_on: int = Engine.get_frames_drawn()
	print("BOSSINTRO LONG %.3f" % float(AI.acts()[AI.act["i"]]["long"]))
	print("BOSSINTRO FRAME UF %d (his opening began; the hero %.2f tiles from him)" % [f_on, h.world.distance_to(boss.world)])
	_line(walked, "the hero walked into his ground on his own feet and the Unfinished's opening began")
	# (his own opening, as on main, whatever BOSS_INTROS says: his tearing out and his own framing, not the shared stage)
	_line(UCine._on != null and Cine._on == null and boss.cine == null and M._doors.intro_t == 0.0, "his own opening as on main (BOSS_INTROS %s, BOSS_INTROS_ON_RETRY %s, UNF_NO_REPLAY %s, UNF_INTRO_MENDS %s): his framing %s, the shared stage %s, wait %.2f s" % [Cine.BOSS_INTROS, Cine.BOSS_INTROS_ON_RETRY, UF.UNF_NO_REPLAY, UF.UNF_INTRO_MENDS, UCine._on != null, Cine._on != null, M._doors.intro_t])
	var life0: float = boss.life
	var unseen: Array = []
	var lost: Array = []
	var K := {"k": 0}
	var each := func(t: float) -> void:
		K["k"] = int(K["k"]) + 1
		var shown: bool = boss._sprite.visible and boss._sprite.texture != null
		if not shown:
			unseen.append("%.2f" % t)
		if boss.life < life0:
			lost.append("%.2f:%.0f" % [t, boss.life])
	var U := {"off": -1}
	var each2 := func(t: float) -> void:
		each.call(t)
		if int(U["off"]) < 0 and t > 1.0 and UCine._on == null:
			U["off"] = Engine.get_frames_drawn()
	await _secs(9.0, each2)
	print("BOSSINTRO BARS %d %d (the frames his opening began on and its framing was gone)" % [f_on, int(U["off"])])
	_line(unseen.is_empty(), "his figure drawn every frame of the opening and 3 s after (%d frames; not drawn at %s)" % [K["k"], unseen.slice(0, 12)])
	_line(lost.is_empty(), "his life the same all through (%.0f; lost at %s)" % [life0, lost.slice(0, 12)])
	print("BOSSINTRO UF: out of the wall %s; the hero held %.2f" % [not AI.in_wall(), h.held])
	# (WS_BOSSINTRO_UFFIGHT=1, film mode: the film runs on 14 s into his fight, the hero standing unhurt, and each line he says is
	# printed with the frame it came up on: BOSSINTRO SAID <frame> <line>; for the pictures of his lines in the fight)
	if film and OS.get_environment("WS_BOSSINTRO_UFFIGHT") == "1":
		var S := {"f": boss._said_frame}
		await _secs(14.0, func(_t: float) -> void:
			if boss._said_frame != int(S["f"]):
				S["f"] = boss._said_frame
				print("BOSSINTRO SAID %d %s" % [Engine.get_frames_drawn(), boss._said]))
		_rolling = false
		return
	if film and OS.get_environment("WS_BOSSINTRO_UFRETRY") == "1":
		await _uf_retry_film()
		return
	if film:
		return
	# THE RETRY, each way: he falls in the fight, Fight again, walks into his ground again. His own switch (UNF_NO_REPLAY) decides it,
	# not the shared retry switch: first as the run set his switch (on as the game ships; off: his whole opening again), then the other way
	var uf_was: bool = UF.UNF_NO_REPLAY
	for no_replay in [uf_was, not uf_was]:
		UF.UNF_NO_REPLAY = no_replay
		var keep: bool = not no_replay
		var tag := "UF RETRY %s" % ("whole" if keep else "short")
		_watching = true
		_wall_watch.call(_boss("unfinished"))
		var again := await _fall_and_again("unfinished", {})
		if again.is_empty() or not again["walked"]:
			_line(false, "%s: he fell, Fight again, and walked into his ground again (%s)" % [tag, again])
			continue
		await _frames(2)
		var b2 = again["boss"]
		var tearing: bool = b2.h2.act != null and str(b2.h2.acts()[b2.h2.act["i"]]["id"]) == "unfinished:tear"
		var out_now: bool = not b2.h2.in_wall()
		var wait: float = _met_wait if _met_wait >= 0.0 else M._doors.intro_t
		var ok: bool = (tearing and UCine._on != null and M._doors.intro_t == 0.0) if keep else (out_now and not tearing and UCine._on == null and absf(wait - 3.2) < 0.15)
		_line(ok, "%s (UNF_NO_REPLAY %s, BOSS_INTROS %s, BOSS_INTROS_ON_RETRY %s): fallen, Fight again, into his ground again: %s (tearing out %s, framing %s, out of the wall %s, wait %.2f s as he was met, %.2f s left now)" % [tag, no_replay, Cine.BOSS_INTROS, Cine.BOSS_INTROS_ON_RETRY, "his opening whole again, as on main" if keep else "out of the wall at once, the short opening", tearing, UCine._on != null, out_now, wait, M._doors.intro_t])
		_watching = false
		await _frames(2)
		# (UNF_NO_REPLAY on: from the moment he is laid again for the retry, never a frame of him in the wall)
		if no_replay:
			_line(int(_wall_seen["frames"]) > 0 and int(_wall_seen["in_wall"]) == 0, "%s: laid again for the retry, he is drawn %d frames till he is met, %d of them in his wall%s" % [tag, int(_wall_seen["frames"]), int(_wall_seen["in_wall"]), (" (the first at his %d th frame)" % int(_wall_seen["first"])) if int(_wall_seen["in_wall"]) > 0 else ""])
		await _secs(7.0)
	UF.UNF_NO_REPLAY = uf_was


## WHAT IS HEARD (sfx.gd `heard`), from the hero's first step toward him to 4 s into the fight, each sound with its second: by the scene's own clock
## while it plays (in brackets from the first step). NO ROAR AT THE DOOR: `boss_roar`, the one roar all of them had, is in no entrance and
## not where he is fought again: said WRONG if it is heard before the fight has begun, or as he wakes into it. (His line is a voice of its own player: "LINE"; a sound a scene
## plays by a player it made itself is not in the list.)
var _ear_on := {}


func _ear(tag: String, kind: String) -> void:
	if not _ear_on.is_empty():
		_ear_on["over"] = true
		var L: Array = _ear_on["list"]
		print("BOSSINTRO HEARD %s: %s" % [_ear_on["tag"], ", ".join(L.map(func(e): return "%s %s%s" % [e[0], e[1], "" if e[2] else " (fight)"]))])
		var early: Array = L.filter(func(e): return e[2] and e[1] == "boss_roar")
		if _ear_on["tag"] != "OFF":
			_line(early.is_empty(), "%s: no `boss_roar` from the first step into his hall till he is awake and let go (%d)" % [_ear_on["tag"], early.size()])
		_ear_on = {}
	if tag == "":
		return
	var E := {"tag": tag, "list": [], "over": false}
	_ear_on = E
	M.sfx.heard.clear()
	var t := 0.0
	var fought := 0.0
	var said := -1
	while not E["over"] and fought < 4.0:
		await M.get_tree().process_frame
		if E["over"]:
			break
		var dt: float = M.get_process_delta_time()
		t += dt
		var b = _boss(kind)
		var before: bool = b == null or b.waits or b.state == "sleep"
		if not before:
			fought += dt
			# (and the moment he is let go: he wakes in it, and that was where the roar was)
			before = fought <= 0.25
		var c = Cine._on
		var at := "%.2f" % float(c.t) if c != null and is_instance_valid(c) and not c.waiting and not c._out else "[%.2f]" % t
		if b != null:
			if said >= 0 and b._said_frame != said:
				E["list"].append([at, "LINE", before])
			said = b._said_frame
		for x in M.sfx.heard:
			if not str(x[0]).begins_with("step_") or before and c != null:
				E["list"].append([at, str(x[0]), before])
		M.sfx.heard.clear()


# --- THE DROWNED EYE (floor 10): his way in is his own (the clearing, the causeway, across to the stone: act1/stone.gd), and his entrance
# begins at the hero's first step onto the stone (act1/colossus.gd tick; boss_cines/eye.gd, `--eyeintro=1` for the films) ---

## (boss_cines/eye.gd; with his new fight on, act1/eye_feast.gd, boss_cines/eye_anew.gd)
var EyeC = load("res://scripts/boss_cines/eye.gd")
var _eye_switch := "EYE_INTRO"
var _eye_new := false
const EyeF := preload("res://scripts/act1/colossus_fight.gd")


func _eye() -> void:
	_eye_new = load("res://scripts/act1/eye_feast.gd").EYE_FIGHT
	if _eye_new:
		EyeC = load("res://scripts/boss_cines/eye_anew.gd")
		_eye_switch = "EYE_ANEW_INTRO"
	var was: bool = EyeC.get(_eye_switch)
	var part: String = M._arg("eyepart")
	if film:
		EyeC.set(_eye_switch, true)
		Cine.BOSS_INTROS = true
		await _eye_pass(true)
	else:
		Cine.BOSS_INTROS = true
		if part == "" or "off" in part.split(","):
			EyeC.set(_eye_switch, false)
			await _eye_pass(false)
		EyeC.set(_eye_switch, true)
		if part == "" or "on" in part.split(","):
			await _eye_pass(true)
		if part == "" or "cut" in part.split(","):
			await _eye_cut()
		if part == "" or "retry" in part.split(","):
			await _eye_retry()
	EyeC.set(_eye_switch, was)


func _eye_fight(b):
	return b.h2.a1.get("fight") if b != null and is_instance_valid(b) and b.h2 != null else null


## From the causeway's end over to the jetty, and the first step onto the stone, on his own feet.
func _eye_over(b) -> bool:
	var G = M.map.f10gate
	h.world = G.at(G.len - 4.0)
	var across := func() -> bool: return M.stone.on_stone()
	var ok: bool = await _walk(G.at(G.len + 1.0), 8.0, across)
	while M.stone._going:
		await M.get_tree().process_frame
	if film and not _rolling:
		_roll()
	await _secs(1.4 if film else 0.3)
	var S: Vector2 = M.stone.stone
	_ticks = []
	_ticking = true
	_tick()
	var began := func() -> bool: return b.cine != null or (_eye_fight(b) != null and not _eye_fight(b).mode in ["idle", "comes"])
	return ok and await _walk(EyeF.stone_to_world(S, 8.5, 8.0), 6.0, began)


## Onto floor 10, into the clearing, and over.
func _eye_in(tag: String) -> Dictionary:
	if film:
		M.loot.taught = true
	await _onto(10)
	var b = _boss("eye")
	if b == null or M.map.f10gate == null:
		_line(false, "%s: floor 10 has him and his causeway" % tag)
		return {}
	h.unhurt = false
	var said0: int = b._said_frame
	h.world = M.stone.landing + Vector2(1.5, 1.5)
	await _secs(1.0)
	var w := {"boss": b, "said_there": b._said_frame != said0, "card_there": not M._hud.card.is_empty(), "state": b.state}
	w["said0"] = b._said_frame
	w["walked"] = await _eye_over(b)
	return w


## (how long each frame took, by the machine's own clock, from the jetty to a second into the scene)
var _ticks: Array = []
var _ticking := false


func _tick() -> void:
	var was := Time.get_ticks_usec()
	while _ticking:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		_ticks.append((now - was) / 1000.0)
		was = now


func _eye_arms(b) -> int:
	var f = _eye_fight(b)
	if _eye_new:
		return 1 if f != null and not f.mode in ["idle", "comes"] and f.mv.get("k", "") != "" else 0
	return f.arms.size() if f != null else 0


func _eye_pass(on: bool) -> void:
	var tag := "ON" if on else "OFF"
	var lay: String = str(load("res://scripts/new_floor.gd").pick.get("floor10", "as today"))
	var w := await _eye_in(tag)
	if w.is_empty():
		return
	lay = str(load("res://scripts/new_floor.gd").pick.get("floor10", lay))
	var b = w["boss"]
	_line(w["walked"], "%s (laying %s): he walked over the causeway and onto the stone on his own feet" % [tag, lay])
	_line(w["said_there"] == not on and w["card_there"] == not on, "%s: in the clearing his line said %s, his name shown %s, he is \"%s\" (%s)" % [tag, w["said_there"], w["card_there"], w["state"], "as today" if not on else "kept for the stone"])
	var long: float = float(EyeC.OVER) if on else float(EyeF.WAKE["rise"])
	print("BOSSINTRO LONG %.3f" % long)
	_line((b.cine != null) == on and b.waits == on, "%s: at his first step onto the stone: his entrance %s, he waits %s" % [tag, b.cine != null, b.waits])
	if on:
		await _eye_watch(b, long, w)
	var X := {"arms": -1.0, "slam": -1.0, "hit": -1.0, "life": h.life + h.barrier, "free": -1.0}
	var base := 0.0 if on else 0.0
	var each := func(t: float) -> void:
		var f = _eye_fight(b)
		if float(X["arms"]) < 0.0 and _eye_arms(b) > 0:
			X["arms"] = t + base
		if float(X["free"]) < 0.0 and h.held <= 0.0 and h.scene_pace <= 0.0:
			X["free"] = t
		if float(X["slam"]) < 0.0 and f != null:
			if _eye_new and f.mv.get("k", "") == "arm" and float(f.mv["t"]) >= float(load("res://scripts/act1/eye_feast.gd").ARM["up"]):
				X["slam"] = t
			for a in f.arms:
				if a.state == "slam":
					X["slam"] = t
		if float(X["hit"]) < 0.0 and h.life + h.barrier < float(X["life"]) - 0.01:
			X["hit"] = t
	# (`--eyeafter=11`: so many seconds of his fight filmed after it)
	await _secs(12.0 if not film else maxf(6.0, float(M._arg("eyeafter"))), each)
	print("BOSSINTRO %s START: his tentacles burst %.2f s after %s, the first slam begun %.2f s after them; the hero free at %.2f s; first struck at %.2f s (standing still)" % [tag, X["arms"],
		"the first step (his own waking)" if not on else "his entrance was over", float(X["slam"]) - float(X["arms"]), X["free"], X["hit"]])
	if _eye_new:
		_line(float(X["arms"]) >= 1.0 and float(X["arms"]) <= 2.2, "%s: his first move %.2f s after it (he swims first: 1.7)" % [tag, X["arms"]])
	elif on:
		_line(float(X["arms"]) >= 0.0 and float(X["arms"]) <= 0.11, "ON: out of the scene and into the fight: his tentacles burst %.2f s after it was over" % X["arms"])
	else:
		_line(absf(float(X["arms"]) - 4.2) < 0.15, "OFF: his own waking as today: his tentacles burst %.2f s after the first step (4.2)" % X["arms"])
	var f = _eye_fight(b)
	if not film:
		_line(f != null and f.mode == "fight" and f.ph == 1 and (_eye_new or f.wake_t < 0.0) and float(X["slam"]) > float(X["arms"]), "%s: his first phase goes on: %d tentacles, a slam begun" % [tag, f.arms.size()])
		_line(Cine._on == null and not b.has_meta("eye_scene") and b.cine == null and not b.waits and M._hud.visible and not M._hud.card_only and h.lean == Vector2.ZERO and h.held <= 0.0 and h.scene_pace <= 0.0 and absf(h._cam.zoom.x - M.stone.zoom) < 0.001,
			"%s: nothing of an entrance left: the screen's writing back, the hero free, the camera the stone's own (zoom %.3f)" % [tag, h._cam.zoom.x])
	if on:
		print("BOSSINTRO BARS %d %d (the frames its entrance began on and its framing was gone)" % [Cine.frame_on, Cine.frame_off])


## His entrance, every frame of it.
func _eye_watch(b, long: float, w: Dictionary) -> void:
	var sc = b.get_meta("eye_scene")
	var mb: float = 0.0
	for k in sc.tex:
		mb += sc.tex[k].get_width() * sc.tex[k].get_height() * 4.0 / 1048576.0
	var W := {"life": h.life + h.barrier, "arms": 0, "marks": 0, "eye": 0, "eye_out": 0, "hero": 0, "hero_out": 0, "worst": "", "said": 0, "sf": b._said_frame, "line": "", "say_t": -1.0,
		"card_t": -1.0, "hud": 0, "held": 0, "n": 0, "slip_out": 0, "slip": 0, "step": 0.0, "was": Vector2.INF, "still": 0.0, "gz": INF, "free": 0, "names": sc.tex.keys()}
	var bang := {"done": false}
	var watch := func(_t: float) -> void:
		if b.cine == null or not is_instance_valid(b.cine):
			return
		var C = b.cine
		var t: float = C.t
		W["n"] += 1
		W["arms"] = maxi(W["arms"], _eye_arms(b))
		for p in M._monsters.perils.list:
			if not (p.get("kind") == "a1" and p.get("a1") == "eye:fight"):
				W["marks"] += 1
		if b._said_frame != W["sf"]:
			W["sf"] = b._said_frame
			W["said"] += 1
			W["line"] = b._said
			W["say_t"] = t
		if W["card_t"] < 0.0 and not M._hud.card.is_empty() and float(M._hud.card["t"]) >= 1.0:
			W["card_t"] = t
		if t > 1.0 and _ticking:
			_ticking = false
		if t > 0.5:
			W["hud"] += 0 if M._hud.card_only else 1
			W["free"] += 1 if h.held <= 0.0 and h.scene_pace <= 0.0 else 0
		if not bang["done"] and t > 6.6 and not film:
			bang["done"] = true
			bang["life"] = b.life
			b.hurt(40.0)
		var V: Vector2 = M.get_viewport().get_visible_rect().size
		var bar: float = (C._rects[0] as ColorRect).size.y if not C._rects.is_empty() else 0.0
		var scr := Rect2(0, bar, V.x, V.y - 2.0 * bar).grow(6.0)
		var xf: Transform2D = M.get_viewport().get_canvas_transform()
		if float(C._k) >= 0.95:
			var hs: Sprite2D = h._sprite
			var hr: Rect2 = xf * Rect2(h.position + hs.position + (hs.offset - (hs.texture.get_size() / 2.0 if hs.centered else Vector2.ZERO)) * hs.scale, hs.texture.get_size() * hs.scale)
			W["hero"] += 1
			if not scr.encloses(hr):
				W["hero_out"] += 1
				if W["worst"] == "":
					W["worst"] = " (first %.2f s: %s in %s)" % [t, hr, scr]
			if not _eye_new and t >= EyeC.OPEN[1] and t <= EyeC.LOOK_END:
				W["eye"] += 1
				if not scr.encloses(xf * (sc.eye_box() if _eye_new else Rect2(sc.mid + Vector2(-102, 0), Vector2(150, 76)))):
					W["eye_out"] += 1
			var lb: Rect2 = Cine.line_box(b)
			if t >= EyeC.SAY and t < (EyeC.SAY + EyeC.SAY_LONG if _eye_new else EyeC.LOOK_END) and b._said_t > 0.0:
				W["slip"] += 1
				# (and neither tentacle over it, by their own spines and how thick they are)
				for n in (2 if sc.arms_k() >= 0 else 0):
					for q in 40:
						var a: Vector3 = sc._under_at(n, sc.arms_k(), q / 39.0)
						if a.z > 0.0 and lb.grow(-4.0).intersects(Rect2(sc.mid + Vector2(a.x, a.y) * 2.0, Vector2.ZERO).grow(4.0 + 36.0 * pow(1.0 - q / 39.0, 1.2))):
							W["crossed"] = minf(float(W.get("crossed", 99.0)), t)
				if lb.size == Vector2.ZERO or not scr.encloses(xf * lb):
					W["slip_out"] += 1
		var g: float = sc.gaze()
		if not _eye_new and t >= EyeC.BACK[1] and t < EyeC.LOOK_END:
			W["still"] += M.get_process_delta_time() if g == W["gz"] else 0.0
		W["gz"] = g
	while b.cine != null and is_instance_valid(b.cine):
		await M.get_tree().process_frame
		watch.call(0.0)
	var kept: Array = [] if _eye_new else W["names"].filter(func(k): return ResourceLoader.has_cached(EyeC.Anew.scene_dir() + str(k) + ".png"))
	_line(mb <= 25.0 and kept.is_empty(), "ON: its pictures %.1f MB (25 at most), let go as his fight begins; still held: %s" % [mb, kept])
	var by: Array = _ticks.duplicate()
	by.sort()
	print("BOSSINTRO FRAMES (read ahead %s): from the jetty to 1 s into it, the longest frame %.0f ms, the middle one %.0f (%d frames)" % [_eye_new or EyeC.READ_AHEAD, by.back(), by[by.size() / 2], by.size()])
	_line(W["n"] > 0 and absf(W["n"] / 30.0 - long) < 0.2, "ON: his entrance ran %.2f s (its own %.2f)" % [W["n"] / 30.0, long])
	_line(h.life + h.barrier >= W["life"] - 0.01 and W["marks"] == 0, "ON: nothing struck the hero in it (%.0f to %.0f), no mark of a blow on the floor (%d)" % [W["life"], h.life + h.barrier, W["marks"]])
	_line(W["arms"] == 0, "ON: nothing of his fight ran in it: no tentacle (%d)" % W["arms"])
	_line(W["said"] == 1 and W["line"] == "You are seen.", "ON: said once in it, at %.2f s: \"%s\"" % [W["say_t"], W["line"]])
	# (his new one comes up himself, and his name with him)
	var from: float = EyeC.COMES if _eye_new else EyeC.LOOK_END
	_line(W["card_t"] > from - 0.1, "ON: his name comes up at %.2f s, after the look (%.2f)" % [W["card_t"], from])
	_line(_eye_new or W["still"] > 0.9, "ON: on the hero and still for %.2f s" % W["still"])
	_line((_eye_new or W["eye"] > 0) and W["eye_out"] == 0, "ON: the eye whole between the bars in all %d frames it is open but %d" % [W["eye"], W["eye_out"]])
	_line(W["hero"] > 0 and W["hero_out"] == 0, "ON: the hero whole between the bars in all %d frames but %d%s" % [W["hero"], W["hero_out"], W["worst"]])
	_line(W["slip"] > 0 and W["slip_out"] == 0, "ON: his line whole on the screen in all %d frames but %d" % [W["slip"], W["slip_out"]])
	_line(not W.has("crossed") and W["slip"] >= (40 if _eye_new else 45), "ON: his line up for %.2f s (1.5 at least), and no tentacle over it (%s)" % [W["slip"] / 30.0, W.get("crossed", "none")])
	_line(W["hud"] == 0 and W["free"] == 0, "ON: the screen's writing put away (%d frames not), the hero led or held (%d frames not)" % [W["hud"], W["free"]])
	if not film:
		_line(bang["done"] and absf(b.life - b.max_life) < 0.01, "ON: a blow of 40 on him in it: his life as it was (%.0f of %.0f)" % [b.life, b.max_life])


## The hero fallen in the middle of the search.
func _eye_cut() -> void:
	# (as his eye looks for the hero; and with his tentacles up: `--bosscut=` for others)
	for at in (M._arg("bosscut") if M._arg("bosscut") != "" else "4.6,7.9").split(","):
		await _eye_cut_at(float(at))


func _eye_cut_at(at: float) -> void:
	var w := await _eye_in("CUT")
	if w.is_empty() or w["boss"].cine == null:
		_line(false, "CUT: his entrance began")
		return
	var b = w["boss"]
	while b.cine != null and is_instance_valid(b.cine) and b.cine.t < at:
		await M.get_tree().process_frame
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	await _secs(2.6)
	_line(b.cine == null and not b.waits and not b.has_meta("eye_scene") and h.scene_pace <= 0.0, "CUT: the hero fallen %.1f s into it: he waits no more, nothing of the scene is left" % at)
	# (the death screen's own button, as the hero would: the game stands still under it till then)
	var k := 0.0
	while k < 5.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		k += M.get_process_delta_time()
	if M._mini.open == "death":
		M._mini._press("death")
	await _secs(1.5)


## Fallen in his fight, "Fight again", over again: not again (his word).
func _eye_retry() -> void:
	var w := await _eye_in("RETRY")
	if w.is_empty():
		return
	var b = w["boss"]
	while b.cine != null and is_instance_valid(b.cine):
		await M.get_tree().process_frame
	await _secs(1.0)
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 5.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	M._mini._press("death")
	await _secs(1.5)
	b = _boss("eye")
	var ok: bool = b != null and await _eye_over(b)
	# (`--bossintrosretry=1`: the other way: his entrance again, whole, and his fight out of it)
	if Cine.BOSS_INTROS_ON_RETRY:
		_line(ok and b.cine != null and b.waits, "RETRY, the switch true: fallen, Fight again, over again: his entrance again")
		var U := {"arms": -1.0, "over": -1.0}
		await _secs(float(EyeC.OVER) + 2.0, func(q: float) -> void:
			if float(U["over"]) < 0.0 and (b.cine == null or not is_instance_valid(b.cine)):
				U["over"] = q
			if float(U["arms"]) < 0.0 and _eye_arms(b) > 0:
				U["arms"] = q)
		_line(float(U["over"]) > 8.0 and absf(float(U["arms"]) - float(U["over"])) < 0.12 and not b.waits and _eye_fight(b).mode == "fight", "RETRY, the switch true: over at %.2f s, his tentacles standing at %.2f" % [U["over"], U["arms"]])
		return
	_line(ok and b.cine == null and not b.waits and _eye_fight(b).mode == "fight" and (_eye_new or _eye_fight(b).wake_t >= 0.0), "RETRY: fallen, Fight again, over again: no entrance (%s), his own waking as today" % (b.cine if b != null else "no boss"))
	var T := {"arms": -1.0}
	await _secs(5.0, func(q: float) -> void:
		if float(T["arms"]) < 0.0 and _eye_arms(b) > 0:
			T["arms"] = q)
	if _eye_new:
		_line(absf(float(T["arms"]) - 1.7) < 0.3, "RETRY: his first move %.2f s after the first step, as today" % T["arms"])
		return
	_line(absf(float(T["arms"]) - 4.2) < 0.15, "RETRY: his tentacles burst %.2f s after the first step, as today" % T["arms"])


## (`--bossclean=1`) The boss without the words he carries, in every floor laid while it is filmed: his own name on the card and over his life.
func _wordless() -> void:
	while is_instance_valid(M):
		for b in M._monsters.list:
			if is_instance_valid(b) and b.boss and not b.words.is_empty():
				b.words = []
				b.carries = []
				b.title = {"gqueen": "The Queen", "eye": "The Drowned Eye"}.get(str(b.kind), b.title)
		await M.get_tree().process_frame
