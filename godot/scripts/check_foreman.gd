## THE QUARRY'S FOREMAN, CHECKED AND FILMED (--only=foreman; act1/foreman.gd, behind its switch FOREMAN, off; his own fight,
## docs/gameplay/quarry_foreman.md). On floor 6, in its widest open ground, the rest of the floor put out of the way, the level
## select's floor-6 Warrior beside him, at the phone's size:
##   THE SWITCH: off, `spawn` lays none; on, he is laid kneeling at his work, drawn from his own eight sides, taken in a move at a time.
##   HIS FILMS: woken and rising (`wake`); each of his moves made at the hero standing where it lands, the camera close in: the
##     point (the floor split), prise the slab, plug and feathers, the last count (the ring erupting), the point twice (the shards),
##     roughing out, carving a golem; every frame the game shows, 30 a second (`film_<move>/fNNNN.jpg`), and whether each blow
##     landed where its mark said.
##   HIS SLAMS, hit and missed: the split's heave strikes a hero on its line and not one a tile to the side; the shards one in
##     their fan and not one behind him; the ring one inside it and not one outside; each marked before it strikes.
##   ROUGHING OUT'S REACH (his “Good but bigger aoe on the swipes from the mallet hits”, 9 Dec 2026): the hero held at the edge of
##     each swing's area as it comes (the forehand's arc to his left, the backhand's to his right, the smash's circle before him),
##     just inside it, then just outside it: struck by all three, then by none (`film_reach_in/`, `film_reach_out/`).
##   HIS GOLEMS: carved one at a time, two in his second phase, never more than two standing; his carving cooling about a phase;
##     crumbling as he falls, worth nothing.
##   A GOOD PLAYER'S FIGHT (`film_fight/`): the Warrior against him from his full life, dodging each warned move 0.25 s after its
##     mark shows (out of it the shortest way, at his pace; his evade if he cannot walk out in time) and otherwise at him with his
##     blows: how long it takes him (his own word: kept short, about 10 to 15 s), his falls and flasks, the moves he made, his second phase reached;
##     every frame of him with its picture, every move squared to one of his four ways.
##   AN IDLE HERO: standing before him doing nothing, killed.
## Lines FOREMAN.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Stoker := preload("res://scripts/stoker.gd")
const FM := preload("res://scripts/act1/foreman.gd")
const F9 := preload("res://scripts/act1/f9_boss.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var fm = null
## (the films' own camera, between him and the hero; the screen's overlays put away while it looks)
var cam: Camera2D = null
var hidden: Array = []
const PACE := 4.6
const REACT := 0.25
const EVADE_EVERY := 4.0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FOREMAN " + ("  ok  " if ok else "  NO  ") + what)


func _frame(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg(path, 0.92)


## The films' camera on the floor point `w`, as near as the game's own; the screen's overlays put away (check_cell_row_close.gd).
func _look(w: Vector2, near := 1.0) -> void:
	if cam == null:
		cam = Camera2D.new()
		# (beside the hero's own, in the same world, so as near as his)
		h.get_parent().add_child(cam)
		for c in M.get_children():
			if c is CanvasLayer and c.visible:
				c.visible = false
				hidden.append(c)
	cam.position = h.position + Iso.to_screen(w.x, w.y) - Iso.to_screen(h.world.x, h.world.y)
	cam.offset = h._cam.offset
	cam.zoom = h._cam.zoom * near
	cam.make_current()


## The game's own camera again, and its overlays.
func _unlook() -> void:
	for c in hidden:
		if is_instance_valid(c):
			c.visible = true
	hidden = []
	if cam != null:
		h._cam.make_current()
		cam.queue_free()
		cam = null


## The floor's widest open ground: the walkable tile furthest from anything that is not.
func _open_ground() -> Vector2:
	var map = M.map
	var w: int = map.w
	var ht: int = map.h
	var dist := PackedInt32Array()
	dist.resize(w * ht)
	var q: Array = []
	for y in ht:
		for x in w:
			var i := y * w + x
			if map.walkable(x, y):
				dist[i] = 1 << 20
			else:
				dist[i] = 0
				q.append(i)
	var k := 0
	while k < q.size():
		var i: int = q[k]
		k += 1
		var x := i % w
		var y := i / w
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= w or ny >= ht:
				continue
			var j := ny * w + nx
			if dist[j] > dist[i] + 1:
				dist[j] = dist[i] + 1
				q.append(j)
	var best := 0
	for i in dist.size():
		if dist[i] > dist[best] and dist[i] < (1 << 20):
			best = i
	print("FOREMAN the open ground: tile %d, %d, %d tiles clear" % [best % w, best / w, dist[best]])
	return Vector2(best % w + 0.5, best / w + 0.5)


## The level select's floor-6 hero of `cls`, on floor 6, whole.
func _trial(cls: String, spend := true) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 6))
	M.loot.derive()
	await M.go_to("floor6", "down")
	await M._wait(1.5)
	_seasoned(spend)
	M.loot.derive()
	_whole()


## As a player that far on: his lessons done, his talent points spent (no lesson over the top, no NEW TALENT: check_city_stair.gd).
func _seasoned(spend: bool) -> void:
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.meld_taught = true
	if not spend:
		return
	M.loot.points = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func _whole() -> void:
	h.life = h.max_life
	h.barrier = h.max_barrier
	h._invuln = 0.0
	h.alive = true


## Everything on the floor put out of the way but him; what his marks left gone.
func _clear_floor() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and m != fm:
			m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return is_instance_valid(m) and m == fm)
	M._monsters.perils.clear()


## Him laid anew at `at`, facing `face` (the one before gone).
func _lay(at: Vector2, face: Vector2, asleep: bool):
	if fm != null and is_instance_valid(fm):
		M._monsters.list.erase(fm)
		fm.queue_free()
	fm = null
	_clear_floor()
	fm = FM.spawn(M._monsters, at, face, asleep)
	return fm


## Him held where he stands, awake, his next move the check's: `two` his second phase.
func _ready_him(at: Vector2, face: Vector2, two: bool) -> void:
	fm.world = at
	fm.face = face
	fm.state = "chase"
	fm.seen = true
	var ai = fm.h2
	ai.act = null
	ai._to("stand")
	ai.a1["woke"] = true
	ai.a1["counted"] = two
	ai.a1["two"] = two
	fm.speed = FM.PACE2 if two else 1.8
	fm._cd = 99.0
	fm.life = fm.max_life * (0.4 if two else 1.0)
	ai.a1["life"] = fm.life
	fm._place()


## The index of move `id` in his acts.
func _act_i(id: String) -> int:
	var A: Array = fm.h2.acts()
	for i in A.size():
		if str(A[i]["id"]) == "foreman:" + id:
			return i
	return -1


## HIS FILM OF ONE MOVE: him at `at` facing `face`, the hero `fwd` tiles before him and `left` to his left, standing; the move made,
## every frame pictured till `secs` past its start.
func _film_move(name: String, at: Vector2, face: Vector2, fwd: float, left: float, two: bool, secs: float) -> Dictionary:
	_clear_floor()
	_ready_him(at, face, two)
	var lf := Vector2(face.y, -face.x)
	h.world = at + face * fwd + lf * left
	h._place()
	_whole()
	h.stats["dodge"] = 0.0
	h.blow_log = []
	await M._wait(0.6)
	_ready_him(at, face, two)
	var d := "%s/film_%s" % [dir, name]
	DirAccess.make_dir_recursive_absolute(d)
	_look((at + h.world) * 0.5, 1.4)
	var A: Array = fm.h2.acts()
	var i := _act_i(name)
	fm.h2.start_act(fm, A, i, h)
	var blows: Array = []
	var shown := 0
	var missing := 0
	var faces := {}
	for k in int(secs * 30.0):
		await _frame("%s/f%04d.jpg" % [d, k])
		await M.get_tree().process_frame
		if fm._sprite.texture == null or not fm._sprite.visible:
			missing += 1
		shown += 1
		if fm.state == "act":
			faces[str(fm.face.snapped(Vector2(0.01, 0.01)))] = true
		for lb in h.blow_log:
			blows.append({"t": k / 30.0, "dmg": float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0)), "fm": str(lb.get("fm", ""))})
		h.blow_log.clear()
		# (a hero knocked off-screen walked back to where he stood, between moves: not here; he stands)
	h.blow_log = null
	return {"blows": blows, "missing": missing, "shown": shown, "faces": faces.keys()}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 999.0
	# THE SWITCH
	FM.FOREMAN = false
	await _trial("warrior")
	var at := _open_ground()
	_line(FM.spawn(M._monsters, at, Vector2(1, 0)) == null, "the switch off: no foreman laid")
	FM.FOREMAN = true
	_lay(at, Vector2(0, 1), true)
	_line(fm != null and fm.art.sides == 8 and fm.art.lazy and fm.state == "sleep" and fm.sleep_list == "work",
		"the switch on: laid kneeling at his work (%s), drawn from %d sides, taken in a move at a time" % [fm.sleep_list, fm.art.sides] if fm != null else "the switch on: none laid")
	if fm == null:
		return
	if M.sight != null:
		M.sight.see_all()
	var touch_was: bool = M._touch.on if M._touch != null else false
	if M._touch != null:
		M._touch.on = false
	h.unhurt = true
	# HIS FILMS: woken, at work and rising
	var wd := "%s/film_wake" % dir
	DirAccess.make_dir_recursive_absolute(wd)
	# (the hero out of his sight, where he can walk in to him: the two at either side of the open ground, 10 tiles apart)
	fm.world = M._free_near(at + Vector2(0.0, -4.5))
	fm._place()
	h.world = M._free_near(at + Vector2(0.0, 5.5))
	h._place()
	print("FOREMAN the hero set down %.1f tiles from him to walk in" % h.world.distance_to(fm.world))
	await M._wait(1.0)
	if fm.state != "sleep":
		print("FOREMAN (he was awake before the hero came near: %s, %.1f tiles, sees him %s; put back to his work)" % [fm.state, h.world.distance_to(fm.world), M._monsters.sees(fm.world, h.world)])
		fm.state = "sleep"
		fm.h2.a1["woke"] = false
		fm.h2.act = null
		fm._set_list("work", true)
		await M._wait(0.3)
	var woke_at := -1
	_look((fm.world + h.world) * 0.5)
	for k in 150:
		await _frame("%s/f%04d.jpg" % [wd, k])
		await M.get_tree().process_frame
		if k > 20 and woke_at < 0:
			var to: Vector2 = fm.world - h.world
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() > 4.0 else Vector2.ZERO
		if woke_at < 0 and fm.state != "sleep":
			woke_at = k
			h.auto_dir = Vector2.ZERO
		if woke_at >= 0 and k > woke_at + 50:
			break
	h.auto_dir = Vector2.ZERO
	_line(woke_at >= 0 and fm.h2.a1.get("woke", false), "woken as the hero came near (frame %d), rising through his wake" % woke_at)
	# EACH MOVE (from the way down and to the left, his moves' best side, and one from up and to the right)
	var films := [["point", Vector2(0, 1), 4.0, 0.0, false, 3.2, 1], ["prise", Vector2(0, 1), 6.0, 0.3, false, 2.8, 1],
		["plug", Vector2(0, 1), 4.0, 0.4, false, 3.2, 1], ["count", Vector2(0, 1), 2.6, 0.0, false, 2.6, 1],
		["point2", Vector2(1, 0), 3.5, 0.34, true, 2.8, 1], ["rough", Vector2(0, 1), 1.8, 0.0, true, 3.8, 1],
		["carve", Vector2(0, 1), 4.5, 0.0, false, 3.2, 0]]
	for F in films:
		var r := await _film_move(F[0], at, F[1], F[2], F[3], F[4], F[5])
		var landed: Array = r["blows"].filter(func(b): return float(b["dmg"]) > 0.0)
		_line(r["missing"] == 0 and landed.size() >= int(F[6]),
			"%s: %d frames, %d without a picture; blows landed on the hero standing where it marked: %d (%s); faced %s" % [F[0], r["shown"], r["missing"],
			landed.size(), ", ".join(landed.map(func(b): return "%.2f s %d" % [b["t"], b["dmg"]])), r["faces"]])
		if F[0] == "count":
			_line(fm.h2.second() and absf(fm.speed - FM.PACE2) < 0.01, "the last count: his second phase begun (his pace %.2f)" % fm.speed)
	_unlook()
	# HIS SLAMS, HIT AND MISSED
	await _slams(at)
	# ROUGHING OUT'S REACH (bigger at his word): struck at its edge, missed just outside it; filmed
	await _reach(at)
	# HIS GOLEMS
	await _golems(at)
	# THE SLAB AND THE BLOCK HOLD THE GROUND
	_clear_floor()
	_ready_him(at, Vector2(0, 1), false)
	h.world = at + Vector2(0, 6.0)
	h._place()
	fm.h2.start_act(fm, fm.h2.acts(), _act_i("prise"), h)
	await M._wait(1.6)
	var held: Array = []
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "foreman:slab":
			held.append_array(p.get("tiles", []))
	_line(held.size() > 0 and held.all(func(i): return M.map.walk[int(i)] == 0), "the slab lying: %d tiles nobody walks over" % held.size())
	M._monsters.perils.clear()
	_line(held.all(func(i): return M.map.walk[int(i)] != 0), "the slab cleared away: its ground floor again")
	# A GOOD PLAYER'S FIGHT
	h.unhurt = false
	var gf := await _fight("good", 90.0, true)
	_line(gf["won"] and float(gf["t"]) >= 9.0 and float(gf["t"]) <= 16.0, "a good player (the floor-6 Warrior) beats him: %s in %.1f s (his word: short, about 10 to 15 s); falls %d, flasks %d, evades %d, his blows landed %d" % [
		"won" if gf["won"] else "NOT won", gf["t"], gf["falls"], gf["flasks"], gf["evades"], gf["landed"]])
	_line(gf["moves"].has("foreman:count") and gf["moves"].has("foreman:plug") and (gf["moves"].has("foreman:rough") or gf["moves"].has("foreman:point2")),
		"in the fight his moves: %s" % str(gf["moves"]))
	_line(gf["missing"] <= 1 and gf["unsquare"] == 0, "in the fight: every frame of him with its picture (%d without%s: the frame he is laid in, before his first picture is set), every move squared to one of his four ways (%d frames otherwise)" % [gf["missing"], "" if gf["missing_at"].is_empty() else ", at " + str(gf["missing_at"]), gf["unsquare"]])
	_line(fm == null or not is_instance_valid(fm) or fm.art.held() < fm.art.sheets.size(), "taken in a move at a time: %s of his sheets held" % (str(fm.art.held()) + " of " + str(fm.art.sheets.size()) if fm != null and is_instance_valid(fm) else "none"))
	# THE SAME, THE MAGE (the floor's frailest test hero; unfilmed)
	var mg := await _fight("good", 90.0, false, "mage")
	_line(mg["won"], "a good player (the floor-6 Mage) beats him: %s in %.1f s; falls %d, flasks %d, evades %d, his blows landed %d; his moves %s" % [
		"won" if mg["won"] else "NOT won", mg["t"], mg["falls"], mg["flasks"], mg["evades"], mg["landed"], str(mg["moves"])])
	# AN IDLE HERO
	var idle := await _fight("idle", 40.0, false)
	_line(idle["fell"], "a hero standing idle before him: %s after %.1f s (his blows landed %d)" % ["killed" if idle["fell"] else "NOT killed", idle["t"], idle["landed"]])
	if M._touch != null:
		M._touch.on = touch_was
	FM.FOREMAN = false
	print("FOREMAN: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## A FIGHT from his full life, awake: `player` "good" (dodging his marks, at him otherwise) or "idle" (standing, nothing). Filmed
## into film_fight (the good player's).
func _fight(player: String, cap: float, film: bool, cls := "warrior") -> Dictionary:
	# (the hero as the level select makes him, his talent points unspent: as the paper's model and the profile run have him)
	await _trial(cls, false)
	var at := _open_ground()
	if M.sight != null:
		M.sight.see_all()
	if M._touch != null:
		M._touch.on = false
	_lay(at, Vector2(0, 1), false)
	fm.h2.a1["woke"] = player == "idle"
	fm.state = "chase"
	h.world = M._free_near(at + Vector2(0, 1) * (2.2 if player == "idle" else 5.0))
	h._place()
	_whole()
	h.practice = player == "good"
	h.unhurt = false
	h.stats["dodge"] = 0.0
	M.loot.potions = M.loot.POTIONS
	h.blow_log = []
	var fd := "%s/film_fight" % dir
	if film:
		DirAccess.make_dir_recursive_absolute(fd)
	var t := 0.0
	var k := 0
	var falls := 0
	var flasks := 0
	var evades := 0
	var landed := 0
	var missing := 0
	var missing_at: Array = []
	var unsquare := 0
	var held := 0.0
	var begun := 0
	var prev_act = null
	var moves := {}
	var seen := {}
	var last_evade := -100.0
	var pl: float = h.life
	var fell := false
	var squares := Stoker.FRAMES.map(func(F): return F["f"])
	while t < cap and is_instance_valid(fm) and not fm.dead:
		if film:
			await _frame("%s/f%04d.jpg" % [fd, k])
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		k += 1
		if not is_instance_valid(fm) or fm.dead:
			break
		if fm._sprite.texture == null or not fm._sprite.visible:
			missing += 1
			missing_at.append(snappedf(t, 0.01))
		# (held by the hero's words: frozen, stunned, staggered; his moves begun)
		if fm.frozen_t > 0.0 or fm.stun_t > 0.0 or fm.stagger_t > 0.0:
			held += dt
		if fm.h2.act != null and not is_same(fm.h2.act, prev_act):
			begun += 1
		prev_act = fm.h2.act
		if fm.state == "act" and fm.h2.act != null:
			moves[str(fm.h2.acts()[int(fm.h2.act["i"])]["id"])] = true
			if not squares.any(func(f): return fm.face.distance_to(f) < 0.01):
				unsquare += 1
		for lb in h.blow_log:
			if float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0)) > 0.0:
				landed += 1
				if player == "idle":
					var by = lb.get("by")
					print("FOREMAN (idle: at %.1f s struck %d by %s %s; his life %d of %d)" % [t, float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0)),
						str(by.get("title")) if by != null and is_instance_valid(by) else "-", str(lb.get("fm", "")), h.life, h.max_life])
		h.blow_log.clear()
		if not h.alive:
			fell = true
			break
		if h.life >= h.max_life - 0.5 and pl < h.max_life * 0.5:
			falls += 1
			fell = true
		pl = h.life
		if player == "idle":
			if falls > 0:
				break
			continue
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
		# (what he has marked, read 0.25 s after it shows)
		var dangers := _dangers(t, seen)
		var esc := _escape(dangers, t)
		if not esc.is_empty():
			h.auto_attack = false
			h.auto_whirl = false
			var way: Vector2 = esc["way"]
			var need: float = float(esc["dist"]) / PACE + (0.3 if h._act != "" else 0.0)
			if need > float(esc["left"]) - 0.03 and t - last_evade >= EVADE_EVERY and h.held <= 0.0:
				h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
				last_evade = t
				evades += 1
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
			continue
		var to: Vector2 = fm.world - h.world
		var dl := to.length()
		if dl > 0.01:
			h._turn(to.normalized())
		var held_off := false
		var nxt: Vector2 = h.world + to.normalized() * 0.6
		for x in dangers:
			if t >= float(x["born"]) + REACT and _inside(x, nxt):
				held_off = true
		var reach := (1.5 if cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"] else 4.5) + float(fm.r)
		if dl > reach and not held_off:
			var wd := to.normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
		else:
			h.auto_dir = Vector2.ZERO
		var swing := dl <= reach + 0.3 and not held_off
		h.auto_attack = swing
		h.auto_whirl = swing
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	h.practice = false
	h.blow_log = null
	var won: bool = fm == null or not is_instance_valid(fm) or fm.dead
	print("FOREMAN %s fight (the %s): %s in %.1f s; his life %s; he was frozen, stunned or staggered %.1f s of it; moves begun %d, made %s" % [player, cls, "won" if won else "not won", t,
		"-" if won else "%d of %d" % [fm.life, fm.max_life], held, begun, str(moves.keys())])
	return {"won": won, "t": t, "falls": falls, "flasks": flasks, "evades": evades, "landed": landed, "missing": missing, "missing_at": missing_at, "unsquare": unsquare,
		"moves": moves.keys(), "fell": fell}


## What his marks will strike, as a player reads them: each {kind, o, f, strike, born, p}; `seen` when each was first read.
func _dangers(t: float, seen: Dictionary) -> Array:
	var out: Array = []
	for p in M._monsters.perils.list:
		var name := str(p.get("a1", ""))
		if not name.begins_with("foreman:"):
			continue
		var pt: float = p["t"]
		var strike := -1.0
		var kind := ""
		match name.substr(8):
			"fx:point":
				if p.has("heave") and pt < float(p["heave"]):
					strike = float(p["heave"])
					kind = "line"
			"fx:point2", "fan2":
				if p.has("ways") and pt < float(p["hit"]) + 0.25:
					strike = float(p["hit"]) + 0.25
					kind = "fan"
			"fx:count":
				if pt < float(FM.ERUPT["at"]):
					strike = float(FM.ERUPT["at"])
					kind = "ring"
			"fx:prise":
				if pt < 0.8:
					strike = 0.8
					kind = "slab"
			"fx:plug":
				if p.has("sx") and pt < 1.1:
					strike = 1.1
					kind = "square"
			"fx:rough":
				if pt < 0.62:
					strike = 0.62
					kind = "arc"
			"arc":
				if pt < float(p["hit"]):
					strike = float(p["hit"])
					kind = "arc"
		if strike < 0.0:
			continue
		if not seen.has(str(name, p["x"], p["y"], p.get("t0", 0.0))):
			seen[str(name, p["x"], p["y"], p.get("t0", 0.0))] = t
		out.append({"kind": kind, "o": Vector2(p["x"], p["y"]), "f": Vector2(p.get("fx", 1.0), p.get("fy", 0.0)), "strike": t + (strike - pt),
			"born": seen[str(name, p["x"], p["y"], p.get("t0", 0.0))], "p": p})
	return out


## Whether `w` is in what danger `d` will strike (a little wider than it strikes: a player keeps clear).
func _inside(d: Dictionary, w: Vector2) -> bool:
	var o: Vector2 = d["o"]
	var f: Vector2 = d["f"]
	var p: Dictionary = d["p"]
	var r := FM.rel_of(o, f, w)
	var m := 0.45
	match str(d["kind"]):
		"line":
			var a := Vector2(p["l0x"], p["l0y"])
			var b := Vector2(p["l1x"], p["l1y"])
			return F9.near_line(w, a, b) <= float(FM.SPLIT["half"]) + m
		"fan":
			var c := Vector2(p["ox"], p["oy"])
			var dw := w - c
			var ways: Array = p["ways"]
			var mid: Vector2 = ways[ways.size() / 2]
			return dw.length() <= float(FM.SHARDS["far"]) + m and (dw.length() < 0.9 or absf(rad_to_deg(dw.angle_to(mid))) <= float(FM.SHARDS["fan"]) * 0.5 + 8.0)
		"ring":
			return w.distance_to(o) <= float(FM.ERUPT["r"]) + m
		"slab":
			return r.x >= 1.0 - m and r.x <= 8.2 + m and absf(r.y) <= 1.1 + m
		"square":
			var c := Vector2(p["sx"], p["sy"])
			return maxf(absf(w.x - c.x), absf(w.y - c.y)) <= 1.5 + 0.45 + m
		"arc":
			var n := int(p.get("arc", 0))
			if n == 2:
				return w.distance_to(FM.smash_at(o, f)) <= float(FM.ARC["smash"]) + m
			return FM.in_sweep(o, f, w, m)
	return false


## The way out of the most pressing danger he stands in: {way, dist, left}; {} none (check_boss_profile.gd's way).
func _escape(dangers: Array, t: float) -> Dictionary:
	var best = null
	for x in dangers:
		if t < float(x["born"]) + REACT or not _inside(x, h.world):
			continue
		if best == null or float(x["strike"]) < float(best["strike"]):
			best = x
	if best == null:
		return {}
	var others: Array = dangers.filter(func(x): return not is_same(x, best) and t >= float(x["born"]) + REACT)
	var pick := {}
	var fallback := {}
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		var ok := true
		while s < 9.0:
			s += 0.1
			var p: Vector2 = h.world + w * s
			if not M._monsters.clear(p.x, p.y, 0.3):
				ok = false
				break
			if not _inside(best, p):
				break
		if not ok or s >= 9.0:
			continue
		s += 0.15
		var end: Vector2 = h.world + w * s
		var clean := not others.any(func(x): return _inside(x, end))
		if clean and (pick.is_empty() or s < float(pick["dist"])):
			pick = {"way": w, "dist": s}
		if fallback.is_empty() or s < float(fallback["dist"]):
			fallback = {"way": w, "dist": s}
	if pick.is_empty():
		pick = fallback
	if pick.is_empty():
		var off: Vector2 = h.world - fm.world
		pick = {"way": off.normalized() if off.length() > 0.05 else -fm.face, "dist": 1.0}
	pick["left"] = float(best["strike"]) - t
	return pick


## ONE SLAM TRIED: him at `at` facing `face`, the hero `fwd` tiles before him and `left` to his left; the move `name` begun; at
## `shift_at` the hero stepped by `shift` (tiles before him, to his left), standing otherwise; till `secs`. What was marked as it began
## (`marked`), and each blow on the hero from `after` to `upto`: its time.
func _try(name: String, face: Vector2, two: bool, fwd: float, left: float, shift: Vector2, shift_at: float, secs: float, after: float, upto := 99.0) -> Dictionary:
	_clear_floor()
	_ready_him(at_of(), face, two)
	var lf := Vector2(face.y, -face.x)
	h.world = at_of() + face * fwd + lf * left
	h._place()
	_whole()
	h.stats["dodge"] = 0.0
	await M._wait(0.3)
	_ready_him(at_of(), face, two)
	h.blow_log = []
	fm.h2.start_act(fm, fm.h2.acts(), _act_i(name), h)
	var marked := _marked(name)
	var hits: Array = []
	var t := 0.0
	var moved := false
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not moved and t >= shift_at:
			moved = true
			h.world += face * shift.x + lf * shift.y
			h._place()
		for lb in h.blow_log:
			if t >= after and t <= upto and float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0)) > 0.0:
				hits.append(snappedf(t, 0.01))
		h.blow_log.clear()
	h.blow_log = null
	return {"marked": marked, "hits": hits}


var _at := Vector2.ZERO


func at_of() -> Vector2:
	return _at


## What his mark of move `name` shows the moment it begins: the split's line, the shards' fan, the ring, the golems' shapes.
func _marked(name: String) -> String:
	var shapes := 0
	var out := ""
	for p in M._monsters.perils.list:
		var nm := str(p.get("a1", ""))
		match nm:
			"foreman:fx:point":
				if name == "point" and p.has("heave"):
					out = "the line, %.1f tiles, heaving at %.2f s" % [Vector2(p["l0x"], p["l0y"]).distance_to(Vector2(p["l1x"], p["l1y"])), p["heave"]]
			"foreman:fx:point2":
				if name == "point2" and p.has("ways"):
					out = "the fan, %d lanes" % p["ways"].size()
			"foreman:fx:count":
				if name == "count":
					out = "the ring, erupting at %.2f s" % float(FM.ERUPT["at"])
			"foreman:shape":
				shapes += 1
	if name == "carve" and shapes > 0:
		out = "%d shape%s" % [shapes, "" if shapes == 1 else "s"]
	return out


## HIS SLAMS: each hits a hero where it marked and misses one out of it; each marked before it strikes.
func _slams(at: Vector2) -> void:
	_at = at
	var D := Vector2(0, 1)
	var on := await _try("point", D, false, 4.0, 0.0, Vector2.ZERO, 99.0, 3.2, 0.9)
	var off := await _try("point", D, false, 4.0, 0.0, Vector2(0.0, -1.0), 0.3, 3.2, 0.9)
	_line(on["marked"] != "" and on["hits"].size() >= 1 and off["hits"].is_empty(),
		"the split: marked as it began (%s); the heave struck the hero on its line at %s, the hero a tile to the side %s" % [on["marked"], on["hits"],
		"untouched" if off["hits"].is_empty() else "STRUCK at " + str(off["hits"])])
	on = await _try("point2", D, true, 3.5, 0.34, Vector2.ZERO, 99.0, 2.6, 0.6)
	# (behind him as each fan is marked: the first, from 0.3; the second (turned to where the hero is at 0.72), from 0.9)
	off = await _try("point2", D, true, 3.5, 0.34, Vector2(-5.0, -0.34), 0.3, 1.1, 0.6, 1.1)
	var off2 := await _try("point2", D, true, 3.5, 0.34, Vector2(-5.0, -0.34), 0.9, 2.6, 1.2)
	_line(on["marked"] != "" and on["hits"].size() >= 1 and on["hits"].size() <= 2 and off["hits"].is_empty() and off2["hits"].is_empty(),
		"the shards: marked as it began (%s); struck the hero in the fan %d time(s) at %s; the hero who stepped behind him as the first fan was marked %s, as the second %s" % [
		on["marked"], on["hits"].size(), on["hits"], "untouched" if off["hits"].is_empty() else "STRUCK at " + str(off["hits"]),
		"untouched" if off2["hits"].is_empty() else "STRUCK at " + str(off2["hits"])])
	on = await _try("count", D, false, 2.6, 0.0, Vector2.ZERO, 99.0, 2.4, 1.4)
	off = await _try("count", D, false, 4.6, 0.0, Vector2.ZERO, 99.0, 2.4, 1.4)
	_line(on["marked"] != "" and on["hits"].size() >= 1 and off["hits"].is_empty(),
		"the ring: marked as it began (%s); erupting, it struck the hero inside it at %s, the hero outside it %s" % [on["marked"], on["hits"],
		"untouched" if off["hits"].is_empty() else "STRUCK at " + str(off["hits"])])


## HIS GOLEMS: one carved, then two at once in his second phase, never a third; his carving cooled; they crumble as he falls.
func _golems(at: Vector2) -> void:
	_at = at
	var D := Vector2(0, 1)
	var one := await _try("carve", D, false, 5.0, 0.0, Vector2.ZERO, 99.0, 2.8, 0.0)
	var g1: Array = fm.h2.carved()
	var cd := float(fm.h2.cds[FM.CARVE_I])
	_line(one["marked"] != "" and g1.size() == 1 and g1.all(func(g): return float(g.xp) == 0.0),
		"a golem carved: marked as it began (%s); %d standing after, worth %s experience" % [one["marked"], g1.size(), str(g1.map(func(g): return g.xp))])
	_line(cd >= 9.0,
		"his carving cooled after it: %.1f s before he carves again" % cd)
	# (his second phase: two at once)
	for g in g1:
		g.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return is_instance_valid(m) and not g1.has(m))
	M._monsters.perils.clear()
	await M._wait(0.2)
	_ready_him(at, D, true)
	var two := await _try_keep("carve", D, true, 5.0, 2.8)
	var g2: Array = fm.h2.carved()
	_line(g2.size() == 2, "in his second phase: two carved at once (%d standing; marked %s)" % [g2.size(), two])
	var A: Array = fm.h2.acts()
	var can_more: bool = fm.h2.can(fm, A[FM.CARVE_I], 5.0, true)
	var three := await _try_keep("carve", D, true, 5.0, 2.8)
	var g3: Array = fm.h2.carved()
	_line(not can_more and g3.size() == 2, "never more than two: with two standing he %s; made to carve anyway, %d standing after" % [
		"does not carve" if not can_more else "WOULD CARVE", g3.size()])
	# (he falls: they crumble)
	var before: float = M.loot.xp
	fm.life = 0.0
	fm._die()
	await M._wait(0.5)
	var after: float = M.loot.xp
	_line(g3.all(func(g): return not is_instance_valid(g) or g.dead), "as he falls his golems crumble: %d of %d fallen%s" % [
		g3.filter(func(g): return not is_instance_valid(g) or g.dead).size(), g3.size(), ""])
	print("FOREMAN (the hero's experience before his fall %.0f, after %.0f: his own, nothing for his golems)" % [before, after])
	_lay(at, D, false)
	h.blow_log = null


## Move `name` begun again with what stands left standing (his golems kept): what it marked.
func _try_keep(name: String, face: Vector2, two: bool, fwd: float, secs: float) -> String:
	fm.world = _at
	fm.face = face
	h.world = _at + face * fwd
	h._place()
	_whole()
	fm.state = "chase"
	fm.h2.act = null
	fm.h2._to("stand")
	fm.h2.a1["two"] = two
	fm.h2.a1["counted"] = two
	fm._place()
	fm.h2.start_act(fm, fm.h2.acts(), _act_i(name), h)
	var marked := _marked(name)
	await M._wait(secs)
	return marked


## ROUGHING OUT'S REACH: one take with the hero held just inside the edge of each swing's area as it comes (`inside`), one just outside
## it; each blow on him and when; every frame filmed.
func _reach_take(at: Vector2, inside: bool) -> Array:
	_clear_floor()
	var D := Vector2(0, 1)
	_ready_him(at, D, true)
	h.world = at + D * 2.0
	h._place()
	_whole()
	h.stats["dodge"] = 0.0
	await M._wait(0.3)
	_ready_him(at, D, true)
	var d := "%s/film_reach_%s" % [dir, "in" if inside else "out"]
	DirAccess.make_dir_recursive_absolute(d)
	h.blow_log = []
	fm.h2.start_act(fm, fm.h2.acts(), _act_i("rough"), h)
	var edge := (-0.15 if inside else 0.35) + FM.HERO_R
	# (each swing: from when, till its blow, where the hero is held: [from, hit, kind, angle])
	var holds := [[0.45, 0.62, "sweep", 60.0], [1.2, 1.32, "sweep", -70.0], [1.95, 2.1, "smash", 0.0]]
	var hits: Array = []
	var k := 0
	var t := 0.0
	while t < 3.0:
		_look(fm.world, 1.05)
		await _frame("%s/f%04d.jpg" % [d, k])
		k += 1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var at_t: float = float(fm.h2.act["t"]) if fm.h2.act != null else 99.0
		for H in holds:
			if at_t >= float(H[0]) and at_t < float(H[1]):
				var f: Vector2 = fm.face
				var lf := Vector2(f.y, -f.x)
				if H[2] == "smash":
					h.world = FM.smash_at(fm.world, f) + f * (float(FM.ARC["smash"]) + edge)
				else:
					var a := deg_to_rad(float(H[3]))
					h.world = fm.world + (f * cos(a) + lf * sin(a)) * (float(FM.ARC["r1"]) + edge)
				h._place()
		for lb in h.blow_log:
			if float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0)) > 0.0:
				hits.append(snappedf(at_t, 0.01))
		h.blow_log.clear()
	h.blow_log = null
	return hits


func _reach(at: Vector2) -> void:
	var hin := await _reach_take(at, true)
	var hout := await _reach_take(at, false)
	_unlook()
	_line(hin.size() == 3 and hout.is_empty(), "roughing out's reach (sweeps %d degrees to %.1f tiles, the smash %.1f tiles round where it lands): just inside each edge struck at %s; just outside %s" % [
		int(float(FM.ARC["half"]) * 2.0), float(FM.ARC["r1"]), float(FM.ARC["smash"]), hin, "untouched" if hout.is_empty() else "STRUCK at " + str(hout)])
