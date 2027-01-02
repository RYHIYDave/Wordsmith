## CHECKS: SMOKE FAIR (class_words.gd SMOKE_FAIR; monster.gd sees_hero, lost_way; docs/audit/2026-12-15/smoke/), `--only=smokefair
## --shots=<dir>`: a line a step (OK or WRONG), then SMOKEFAIR. The switch thrown here, both ways, and put back.
##   On floor 3 an old kind (rules of the game's own), on floor 15 one with rules of its own, each awake, him 4 tiles off in its
##   sight, a Smoke Cloud of his laid on him: OFF, today's way (the old kind loses him and holds where it is; the own-rules kind does
##   not ask and sees him); ON, both lose him, each goes to where it last saw him, and once inside the cloud each sees him; a boss
##   never loses him; played 3 s, the lost one comes in.
## `--measure=1`: THE MEASURE (the launch audit's way, audit_smoke): floors 3, 8, 15, 19, the level select's Tinkerer, a 45 s fight
##   against the nearest pack (her life put back each frame, every blow counted), with nothing, Smoking in front (aimed at the
##   nearest), Smoking behind aimed at her own feet; the switch off and on: the share of the fight no awake monster in its sight of
##   her could target her, the harm she took, the time to clear the pack. Lines SMOKEMEASURE, and <shots>/smoke_measure.tsv.
extends "res://scripts/check_boss_profile.gd"

const CW := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")

var n := 0
var bad: Array = []
var rows: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SMOKEFAIR %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _lay_cloud(cw) -> void:
	cw.clouds = [{"x": h.world.x, "y": h.world.y, "r": float(CW.S()["cloudR"]), "t": 0.0, "dur": 999.0}]


## An awake one near him: own rules or not (`own`), not a boss, not called up.
func _one_of(own: bool):
	var best = null
	var bd := INF
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.boss or m.summoned or (m.h2 != null) != own:
			continue
		var d: float = m.world.distance_to(h.world)
		if d < bd:
			bd = d
			best = m
	return best


func _case(f: int, own: bool) -> void:
	# (the fair rule alone first, the breather 0, as the check was made; the breather's own line gives it 2.5 s itself; the game's
	# number put back at the end)
	var game_look: float = float(CW.S().get("look", 0.0))
	CW.S()["look"] = 0.0
	await _case_at(f, own)
	CW.S()["look"] = game_look


func _case_at(f: int, own: bool) -> void:
	kind = ""
	CW.set_smoke_fair(false)
	await _trial("tinkerer", f)
	var m = _one_of(own)
	var what := "an own-rules kind" if own else "an old kind"
	if m == null:
		_line(false, "floor %d: no %s near" % [f, what])
		return
	m.wake_up()
	# (him 4 tiles off, in its sight)
	var spot := Vector2.INF
	for a in 16:
		var p: Vector2 = M._free_near(m.world + Vector2(4.0, 0.0).rotated(a * TAU / 16.0))
		if M._monsters.sees(m.world, p) and p.distance_to(m.world) > 3.0:
			spot = p
			break
	if spot == Vector2.INF:
		_line(false, "floor %d: no open spot in sight of the %s" % [f, m.kind])
		return
	h.world = spot
	h._place()
	h.unhurt = true
	var cw = h.get("_cw")
	cw.clouds = []
	cw.smoked = {}
	# (OFF, today's way)
	var off_sees: bool = m.sees_hero(h)
	_lay_cloud(cw)
	var off_after: bool = m.sees_hero(h)
	var off_asks: bool = CW.cannot_target(m, h)
	# (ON: first seen, then the cloud)
	CW.set_smoke_fair(true)
	cw.clouds = []
	var on_sees: bool = m.sees_hero(h)
	var seen_at: Vector2 = m.cw_seen
	_lay_cloud(cw)
	var on_after: bool = m.sees_hero(h)
	var lost_now: bool = m.cw_lost
	var way: Vector2 = m.lost_way()
	# (inside the cloud, it sees him)
	var was: Vector2 = m.world
	m.world = h.world + Vector2(0.6, 0.0)
	var inside: bool = m.sees_hero(h)
	m.world = was
	# (OFF the one question is the plain line of sight for every kind, as today; the old kinds' own step asks the smoke itself)
	_line(off_sees and off_after and off_asks and on_sees and not on_after and lost_now and seen_at.distance_to(h.world) < 0.01 and way != Vector2.ZERO and inside,
		"floor %d, %s (%s): OFF, the one question sees him %s, in his cloud %s (%s); ON, sees him %s, in his cloud %s (lost: %s), its way to where it saw him %s, inside the cloud it sees him %s" %
		[f, what, m.kind, off_sees, off_after, "today it does not ask" if own else "today only its old step asks, and it holds still", on_sees, on_after, lost_now, way.snapped(Vector2(0.01, 0.01)), inside])
	# (played 3 s, the switch OFF, him in his cloud: the old kind holds where it is, today's way)
	if not own:
		CW.set_smoke_fair(false)
		var o0: float = m.world.distance_to(h.world)
		var ot := 0.0
		while ot < 3.0:
			h.auto_attack = false
			_lay_cloud(cw)
			await M.get_tree().process_frame
			ot += M.get_process_delta_time()
			h.life = h.max_life
		var o1: float = m.world.distance_to(h.world)
		_line(absf(o1 - o0) < 0.5, "floor %d, %s (%s), OFF, 3 s with him in his cloud: %.1f tiles off, then %.1f (today's: it holds where it is)" % [f, what, m.kind, o0, o1])
		CW.set_smoke_fair(true)
	# (played 3 s, the switch on, him standing in his cloud: the lost one comes in)
	var d0: float = m.world.distance_to(h.world)
	var t := 0.0
	var came := false
	while t < 3.0:
		h.auto_attack = false
		_lay_cloud(cw)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		if m.world.distance_to(h.world) <= float(CW.S()["cloudR"]):
			came = true
	var d1: float = m.world.distance_to(h.world) if is_instance_valid(m) else -1.0
	_line(came or d1 < d0 - 1.0, "floor %d, %s (%s), ON, 3 s with him in his cloud: %.1f tiles off, then %.1f%s" % [f, what, m.kind, d0, d1, " (it came into the cloud)" if came else ""])
	# (THE BREATHER, class_words.json smoke.look, given 2.5 s here: lost anew, it looks about where it is 2.5 s, then walks in)
	if is_instance_valid(m) and not m.dead:
		var look_was: float = float(CW.S().get("look", 0.0))
		CW.S()["look"] = 2.5
		m.world = h.world + (m.world - h.world).normalized() * 4.0 if m.world.distance_to(h.world) > 0.1 else h.world + Vector2(4.0, 0.0)
		m.world = M._free_near(m.world)
		m.cw_seen = h.world
		m.cw_lost_t = 0.0
		var b0: float = m.world.distance_to(h.world)
		var bt := 0.0
		var held_still := true
		var b2 := 0.0
		while bt < 4.5:
			h.auto_attack = false
			_lay_cloud(cw)
			await M.get_tree().process_frame
			bt += M.get_process_delta_time()
			h.life = h.max_life
			if bt < 2.2 and m.world.distance_to(h.world) < b0 - 0.3:
				held_still = false
			if bt <= 2.2:
				b2 = m.world.distance_to(h.world)
		var b1: float = m.world.distance_to(h.world)
		CW.S()["look"] = look_was
		_line(held_still and b1 < b2 - 0.5, "floor %d, %s (%s), ON, the breather at 2.5 s: lost %.1f tiles off, after 2.2 s %.1f (it looked), after 4.5 s %.1f (it came in)" % [f, what, m.kind, b0, b2, b1])
	# (a boss never loses him)
	var boss = M._d_boss() if M.has_method("_d_boss") else null
	if boss != null and is_instance_valid(boss):
		_line(not CW.cannot_target(boss, h), "floor %d, its boss (%s), he in his cloud and it outside: it does not lose him" % [f, boss.kind])
	CW.set_smoke_fair(false)
	cw.clouds = []


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was: bool = CW.smoke_fair_on()
	if M._arg("film") != "":
		await _film(int(M._arg("film")))
		CW.set_smoke_fair(was)
		return
	if M._arg("measure") == "1":
		await _measure()
		CW.set_smoke_fair(was)
		return
	await _case(3, false)
	await _case(15, true)
	await _side_bosses()
	await _card_lines()
	CW.set_smoke_fair(was)
	print("SMOKEFAIR: %d checks, %d wrong %s" % [n, bad.size(), bad])


# --- THE MEASURE ---

func _measure() -> void:
	var floors: Array = [3, 8, 15, 19]
	if M._arg("floors") != "":
		floors = Array(M._arg("floors").split(",")).map(func(x): return int(x))
	# (`--cases=3:front,8:behind_self`: those alone; `--runs=3`: each so many times, the dice another each run; `--look=2.5`: the
	# breather, class_words.json smoke.look, for a third column, fair with it)
	var only: Array = Array(M._arg("cases").split(",", false)) if M._arg("cases") != "" else []
	var runs: int = maxi(1, int(M._arg("runs"))) if M._arg("runs") != "" else 1
	var look_was: float = float(CW.S().get("look", 0.0))
	var modes: Array = [["off", false, look_was], ["fair", true, 0.0]]
	# (`--look=1.5,2.5,4`: a column for each, fair with the breather at that number)
	var looks: Array = []
	for lk in M._arg("look").split(",", false):
		looks.append(["fair+look%s" % lk, true, float(lk)])
	modes.append_array(looks)
	# (`--lookonly=1`: those columns alone; `--modes=off,fair`: those of the first two alone)
	if M._arg("lookonly") == "1" and not looks.is_empty():
		modes = looks
	elif M._arg("modes") != "":
		var keep: Array = Array(M._arg("modes").split(",", false))
		modes = modes.filter(func(md): return keep.has(str(md[0])))
	# (`--nothing=0`: no fight without the word; the no-word fights are the same with the switch off or on, and measured once)
	var no_nothing: bool = M._arg("nothing") == "0"
	rows.append("floor\tswitch\tword\trun\tuntargetable_pct\tlongest_s\tharm\tharm_pct_of_nothing\tblows\tcleared_s\tpack\tharm_by_kind\tgear_screen_shut")
	for f in floors:
		for md in modes:
			var base := -1.0
			for how in ["nothing", "front", "behind_self"]:
				if not only.is_empty() and how != "nothing" and not only.has("%d:%s" % [f, how]):
					continue
				if how == "nothing" and no_nothing:
					continue
				for k in runs:
					CW.S()["look"] = float(md[2])
					var r: Dictionary = await _sf_fight(f, bool(md[1]), how, k)
					if how == "nothing" and k == 0:
						base = float(r["harm"])
					var pc := 100.0 * float(r["harm"]) / maxf(1.0, base)
					var row := "%d\t%s\t%s\t%d\t%.0f\t%.1f\t%.0f\t%.0f\t%d\t%s\t%s\t%s\t%d" % [f, md[0], how, k + 1, r["untarget"], r["longest"], r["harm"], pc, r["blows"], ("%.1f" % r["cleared"]) if float(r["cleared"]) >= 0.0 else ">45", r["pack"], r["by_kind"], r["shut"]]
					rows.append(row)
					print("SMOKEMEASURE " + row)
				if how == "nothing" and runs > 1:
					pass
	CW.S()["look"] = look_was
	var fa := FileAccess.open("%s/smoke_measure%s.tsv" % [dir, M._arg("tag")], FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(rows) + "\n")
		fa.close()


## `--film=8`: THE FILM, for a look: one fight on that floor as the game has it (the switch and the breather as they are), her
## cloud at her own feet, a frame each 0.2 s into <shots>/film/, and film.tsv: each frame's second and, for each of the pack, how
## far off, lost or not, how long lost, inside her cloud or not, and its state.
func _film(f: int) -> void:
	await _sf_fight(f, CW.smoke_fair_on(), "behind_self", 0, "%s/film" % dir)


func _sf_fight(f: int, fair: bool, how: String, run := 0, film_dir := "") -> Dictionary:
	kind = ""
	CW.set_smoke_fair(fair)
	# (the same visit of the floor, its laying and its packs, for every fight of it, so that each is fought against the same pack:
	# as a saved game brought back onto it, main.gd visit_keep)
	seed(4242 + f + 1000 * run)
	M.set_class("tinkerer", true)
	Save.restore_run(M, M.trial_run("tinkerer", f))
	M.visit_keep = {"place": "floor%d" % f, "seed": 90000 + f, "layout": M._files_today("floor%d" % f)}
	M.loot.derive()
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.5)
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	for side in ["front", "behind"]:
		for k in range(4):
			h.loadout.take(0, side, k)
	if how == "front":
		h.loadout.put(0, "front", "smoking")
	elif how == "behind_self":
		h.loadout.put(0, "behind", "smoking")
	h.loadout.refresh()
	M.loot.derive()
	var best = null
	var bd := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.summoned:
			var dd: float = m.world.distance_to(h.world)
			if dd < bd:
				bd = dd
				best = m
	# (`--big=15`: on those floors, THE HARDEST PACK in reach of the stairs instead of the nearest: the awake-able one whose
	# fellows within 7 tiles have the most life between them, within 40 tiles of where she came in)
	if Array(M._arg("big").split(",", false)).has(str(f)):
		var bs := -1.0
		for c in M._monsters.list:
			if not is_instance_valid(c) or c.dead or c.boss or c.summoned or c.world.distance_to(h.world) > 40.0:
				continue
			var sc := 0.0
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and not o.boss and o.world.distance_to(c.world) < 7.0:
					sc += float(o.max_life)
			if sc > bs:
				bs = sc
				best = c
	if best == null:
		return {"untarget": 0.0, "longest": 0.0, "harm": 0.0, "blows": 0, "cleared": -1.0, "pack": "none", "by_kind": "", "shut": 0}
	h.world = M._free_near(best.world + Vector2(4.5, 0.0))
	h._place()
	var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(best.world) < 7.0)
	for m in near:
		m.wake_up()
	var kinds := {}
	for m in near:
		kinds[str(m.kind)] = int(kinds.get(str(m.kind), 0)) + 1
	h.unhurt = false
	h.blow_log = []
	var t := 0.0
	var un := 0.0
	var run_un := 0.0
	var longest := 0.0
	var harm := 0.0
	var blows := 0
	var cleared := -1.0
	# (a guard against a fight that will not go on: two minutes by the clock at most, the fight then marked)
	var wall0 := Time.get_ticks_msec()
	var stuck := false
	var by_kind := {}
	var shut := 0
	var film_rows: Array = ["frame\tt\tmonsters (kind:dist:lost:lost_t:in_cloud:state)"]
	var film_next := 0.0
	var film_i := 0
	if film_dir != "":
		DirAccess.make_dir_recursive_absolute(film_dir)
	while t < (12.0 if film_dir != "" else 45.0):
		if Time.get_ticks_msec() - wall0 > (int(M._arg("guard")) if M._arg("guard") != "" else 120) * 1000:
			stuck = true
			break
		# (A WORD PICKED UP IN THE FIGHT: the gear screen that offers it holds the game still, and the fight never went on: the
		# offer let go of each frame, and the screen shut if it opened all the same; counted)
		M.loot.offer = ""
		if M._inv.visible:
			M._inv.toggle()
			shut += 1
		if M.get_tree().paused:
			M.get_tree().paused = false
			shut += 1
		# (her aim: at her own feet for the cloud on herself; else at the nearest of the pack)
		var tgt = null
		var td := INF
		for m in near:
			if is_instance_valid(m) and not m.dead:
				var dd: float = m.world.distance_to(h.world)
				if dd < td:
					td = dd
					tgt = m
		if tgt == null:
			cleared = t
			break
		h.touch_aim[0] = h.world + Vector2(0.15, 0.1) if how == "behind_self" else tgt.world
		h.auto_attack = true
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		h.alive = true
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			harm += float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))
			blows += 1
			var by = lb.get("by")
			var bk: String = str(by.get("kind")) if by != null and is_instance_valid(by) else "?"
			by_kind[bk] = float(by_kind.get(bk, 0.0)) + float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))
		h.blow_log.clear()
		# (none in its sight of her could target her: of the awake near her that see her plainly, every one has lost her to smoke)
		var plain := 0
		var can := 0
		for m in near:
			if is_instance_valid(m) and not m.dead and not str(m.state) in ["sleep", "rise"] and m.world.distance_to(h.world) <= 15.0 and M._monsters.sees(m.world, h.world):
				plain += 1
				var lost: bool = CW.cannot_target(m, h) if (fair or m.h2 == null) else false
				if not lost:
					can += 1
		if film_dir != "" and t >= film_next:
			film_next += 0.2
			var cl: Array = h._cw.clouds
			var cs: Array = []
			for m in near:
				if is_instance_valid(m) and not m.dead:
					var inc := false
					for c in cl:
						if m.world.distance_to(Vector2(c["x"], c["y"])) <= float(c["r"]):
							inc = true
					cs.append("%s:%.1f:%s:%.1f:%s:%s" % [m.kind, m.world.distance_to(h.world), m.cw_lost, m.cw_lost_t, inc, m.state])
			film_rows.append("%04d\t%.2f\t%s" % [film_i, t, " ".join(cs)])
			M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [film_dir, film_i])
			film_i += 1
		if plain > 0 and can == 0:
			un += dt
			run_un += dt
			longest = maxf(longest, run_un)
		else:
			run_un = 0.0
	if film_dir != "":
		var ff := FileAccess.open("%s/film.tsv" % film_dir, FileAccess.WRITE)
		if ff != null:
			ff.store_string("\n".join(film_rows) + "\n")
			ff.close()
		print("SMOKEFILM %d frames, untargetable %.0f%%, cleared %s" % [film_i, 100.0 * un / maxf(0.01, t), cleared])
	h.touch_aim.erase(0)
	h.auto_attack = false
	for m in near:
		if is_instance_valid(m) and not m.dead:
			m.life = 0.0
	return {"untarget": 100.0 * un / maxf(0.01, t), "longest": longest, "harm": harm, "blows": blows, "cleared": cleared, "pack": str(kinds).replace(" ", "") + (" STUCK at %.1f s" % t if stuck else ""), "by_kind": ",".join(by_kind.keys().map(func(k): return "%s:%.0f" % [k, by_kind[k]])), "shut": shut}


## SMOKE'S BOSSES (class_words.gd SMOKE_BOSSES, his “Yes” of 20 Dec 2026): on its own floor, each of the five, awake, him 4 tiles off
## in his cloud and it outside: it does not lose him; a plain elite of the same floor (not one of them) still does.
func _side_bosses() -> void:
	CW.set_smoke_fair(true)
	var found := {}
	for f in [3, 5, 9]:
		kind = ""
		await _trial("tinkerer", f)
		var cw = h.get("_cw")
		var plain = null
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead or m.boss:
				continue
			var k := str(m.kind)
			if CW.SMOKE_BOSSES.has(k) and not found.has(k):
				found[k] = true
				_line(_loses(m, cw) == 0, "floor %d, %s (%s, elite %s, boss %s): he in his cloud 4 tiles off and it outside: it does not lose him" % [f, CW.SMOKE_BOSSES[k], k, m.elite, m.boss])
				var mk: Array = _miss_k(m, cw)
				if cw.cm != null:
					var ws: float = cw.cm.wisp_sharp(m)
					var hz: bool = cw.cm.hidden_from_out(m, true, m.world, 1.0)
					_line(absf(ws - cw.cm.n("wisp", "sharp", 0.7) * 0.5) < 0.001 and not hz, "floor %d, %s: Wisp's sharp first second %.2f (half), and Haze does not count it among those it hid him from (%s)" % [f, CW.SMOKE_BOSSES[k], ws, hz])
				_line(absf(mk[0] - 0.2) < 0.001 and absf(mk[1] - 0.2) < 0.001, "floor %d, %s, Smoked: its miss share %.2f (by Smoking in front), %.2f (by a class meld's Smoke): half a plain one's 0.40" % [f, CW.SMOKE_BOSSES[k], mk[0], mk[1]])
			elif plain == null and m.elite and not m.summoned and not CW.SMOKE_BOSSES.has(k):
				plain = m
		if plain != null:
			_line(_loses(plain, cw) == 1, "floor %d, a plain elite (%s), he in his cloud 4 tiles off and it outside: it loses him" % [f, plain.kind])
			if cw.cm != null:
				var pws: float = cw.cm.wisp_sharp(plain)
				var phz: bool = cw.cm.hidden_from_out(plain, true, plain.world, 1.0)
				_line(absf(pws - cw.cm.n("wisp", "sharp", 0.7)) < 0.001 and phz, "floor %d, a plain elite (%s): Wisp's sharp first second %.2f (whole), and Haze counts it among those it hid him from (%s)" % [f, plain.kind, pws, phz])
			var pk: Array = _miss_k(plain, cw)
			_line(absf(pk[0] - 0.4) < 0.001 and absf(pk[1] - 0.4) < 0.001, "floor %d, a plain elite (%s), Smoked: its miss share %.2f, %.2f: the whole 0.40" % [f, plain.kind, pk[0], pk[1]])
		cw.clouds = []
	for k in CW.SMOKE_BOSSES:
		if not found.has(k):
			_line(false, "%s (%s): not found on its floor" % [CW.SMOKE_BOSSES[k], k])
	CW.set_smoke_fair(false)


## Its miss share Smoked at the card's base 40%: by Smoking in front (class_words.gd struck), and by a class meld's Smoke
## (class_melds_rules.gd smoke, when the melds are on; -1 if not); its smoke taken off again after each.
func _miss_k(m, cw) -> Array:
	var id: int = m.get_instance_id()
	cw.smoked.erase(id)
	cw.struck(m, 0, {"smoke": 0.4})
	var a: float = float(cw.smoked[id]["k"]) if cw.smoked.has(id) else -1.0
	cw.smoked.erase(id)
	var b := -1.0
	if cw.cm != null:
		cw.cm.smoke(m, 3.0, 0)
		b = float(cw.smoked[id]["k"]) if cw.smoked.has(id) else -1.0
		cw.smoked.erase(id)
	return [a, b]


## 1 it loses him (he in his cloud, it outside), 0 it does not, -1 no spot for him in its sight.
func _loses(m, cw) -> int:
	m.wake_up()
	for a in 16:
		var p: Vector2 = M._free_near(m.world + Vector2(4.0, 0.0).rotated(a * TAU / 16.0))
		if M._monsters.sees(m.world, p) and p.distance_to(m.world) > float(CW.S()["cloudR"]) + 0.5:
			h.world = p
			h._place()
			cw.smoked = {}
			_lay_cloud(cw)
			return 1 if CW.cannot_target(m, h) else 0
	return -1



## SMOKE CARD BOSS (class_words.gd SMOKE_CARD_BOSS, on since 21 Dec 2026): the boss sentences on Smoking's OWN texts (frontText, behindText, as the
## table is read), not on the attack's card. The switch off and on: the word's own two texts, each read out whole; the attack card's
## two lines, the same both ways. With <shots>: the word's own page on the gear screen (the town's Lexicon, inventory.gd _ws_page) and
## the start screen's Lexicon entry (title.gd), off and on (word_<gear|lex>_<off|on>.png).
func _card_lines() -> void:
	var cb_was: bool = CW.smoke_card_boss_on()
	kind = ""
	await _trial("tinkerer", 3)
	var base: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(CW.FILE))["words"]["smoking"]
	var adds := {"frontText": " A boss never loses sight of you and misses 20% of its attacks.", "behindText": " A boss can still target you."}
	var texts := {}
	var cards := {}
	for on in [false, true]:
		CW.set_smoke_card_boss(on)
		texts[on] = {"frontText": str(Words.word("smoking")["frontText"]), "behindText": str(Words.word("smoking")["behindText"])}
		cards[on] = {}
		for side in ["front", "behind"]:
			M._w_put(h, 0, side, ["smoking"])
			h.loadout.refresh()
			M.loot.derive()
			var ls: Array = h.loadout.r(0)["lines"].filter(func(l): return str(l).begins_with("Smoking:" if side == "front" else "of Smoke:"))
			cards[on][side] = str(ls[0]) if not ls.is_empty() else ""
		for t in ["frontText", "behindText"]:
			print("SMOKECARD %s %s: %s" % [t, "on" if on else "off", texts[on][t]])
	for t in ["frontText", "behindText"]:
		_line(texts[false][t] == str(base[t]) and texts[true][t] == str(base[t]) + adds[t], "the word's own %s, OFF: \"%s\"; ON: \"%s\"" % [t, texts[false][t], texts[true][t]])
	for side in ["front", "behind"]:
		_line(cards[false][side] != "" and cards[true][side] == cards[false][side], "the attack's card, %s, the same OFF and ON: \"%s\"" % [side, cards[true][side]])
	if dir != "":
		var L = M.loot
		CW.bought = {"tinkerer": true}
		L._know("smoking")["found"] = true
		L._know("smoking")["front"] = true
		L._know("smoking")["behind"] = true
		var inv = M._inv
		for on in [false, true]:
			CW.set_smoke_card_boss(on)
			if inv.visible:
				inv.toggle()
				await M._wait(0.2)
			inv.open_service("lexicon")
			var pages: Array = inv._lx_pages()
			for pi in pages.size():
				if (pages[pi]["words"] as Array).has("smoking"):
					inv.lx_tab = pi
			inv.lx_sel = "smoking"
			await M._wait(0.4)
			await M._snap("%s/word_gear_%s.png" % [dir, "on" if on else "off"])
		if inv.visible:
			inv.toggle()
			await M._wait(0.2)
		var ts = M.title_up(M.place)
		ts.pointer = Vector2(-50, -50)
		for on in [false, true]:
			CW.set_smoke_card_boss(on)
			if not M.has_node("DailyPanel"):
				ts.open_lexicon()
			var bk = M.get_node("DailyPanel").get_child(0)
			var LT: Dictionary = bk._lex_layout()
			for pi in (LT["pages"] as Array).size():
				if (LT["pages"][pi]["words"] as Array).has("smoking"):
					bk.lx_tab = pi
			bk.lx_sel = "smoking"
			for k in 8:
				await M.get_tree().process_frame
			await M._snap("%s/word_lex_%s.png" % [dir, "on" if on else "off"])
		M.get_node("DailyPanel").get_child(0).close()
		if ts.get_parent() is CanvasLayer:
			ts.get_parent().queue_free()
		else:
			ts.queue_free()
		await M._wait(0.2)
		await _slot_and_lesson()
	CW.set_smoke_card_boss(cb_was)


## (with <shots>) THE SLOT PREVIEW, Smoking held over the tap's first slot in front and behind (slot_<side>_<off|on>.png); and THE
## FIRST WORD'S LESSON, the banner's sub-line under WORDSMITHING with Smoking set in front, then behind (lesson_<side>_<off|on>.png):
## staged on this test hero (a test hero has no lessons: `trial` 0 for the pictures, put back after).
func _slot_and_lesson() -> void:
	var inv = M._inv
	var L = M.loot
	for side in ["front", "behind"]:
		for on in [false, true]:
			CW.set_smoke_card_boss(on)
			M._w_put(h, 0, "front", [])
			L.words["smoking"] = 1
			h.loadout.refresh()
			L.derive()
			if not inv.visible:
				inv.toggle()
			inv._press("tab", "attacks")
			await M._wait(0.3)
			inv._word = "smoking"
			for c in inv._slots:
				if int(c["i"]) == 0 and str(c["side"]) == side and int(c["k"]) == 0:
					inv._mouse = (c["r"] as Rect2).get_center()
			for k in 6:
				inv.queue_redraw()
				await M.get_tree().process_frame
			await M._snap("%s/slot_%s_%s.png" % [dir, side, "on" if on else "off"])
			inv._word = ""
			inv._mouse = Vector2(-1000, -1000)
			inv.toggle()
			await M._wait(0.2)
	var tr: int = M.trial
	var tw: bool = L.word_tried
	var tt: bool = L.taught
	M.trial = 0
	L.word_tried = false
	M.guide.at = 0
	for side in ["front", "behind"]:
		for on in [false, true]:
			CW.set_smoke_card_boss(on)
			M._w_put(h, 0, side, ["smoking"])
			h.loadout.refresh()
			L.derive()
			await M._wait(0.8)
			await M._snap("%s/lesson_%s_%s.png" % [dir, side, "on" if on else "off"])
			var b: Dictionary = M.guide._lesson()
			print("SMOKELESSON %s %s: %s / %s" % [side, "on" if on else "off", b.get("text", ""), b.get("sub", "")])
	M.trial = tr
	L.word_tried = tw
	L.taught = tt
