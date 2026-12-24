## THE CHECKS OF THE CANTOR'S CHOIR (boss_shapes.gd; docs/design/boss_shapes.md, part 4):
##   `--only=shape_cantor`: the Cantor on floor 8 with the level select's test Warrior of it, everything else on the floor gone, the
##   hero's dodge and block nothing, his blows held off (the boss kept where he stands, his waits kept up: only the shape strikes),
##   the shape's own blows read from the hero's blow log by their name ("choir"). It proves: (1) WITH THE SWITCH OFF NOTHING CHANGES
##   (his life put under its mark: no shape made, the walk grid as it was, nothing of it on the floor); (2) IT TRIGGERS; (3) IT CAN
##   BE AVOIDED; (4) IT HURTS WHEN NOT AVOIDED; and what it does besides (the choir silenced). (The Headsman's and the Ossuary's
##   were cut at his word, 11 Dec 2026.)
##   `--film=1` with it: the film for him instead (the good player of the profile run, check_boss_profile.gd, against him, the switch
##   on, his life begun at a share just over the shape's first mark), its frames in <shots>/frames_cantor/.
## A line a thing, SHAPE cantor NN OK/WRONG; then SHAPE cantor DONE: n of m.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Shapes := preload("res://scripts/boss_shapes.gd")
const Fear := preload("res://scripts/boss_fear.gd")
const HeroS := preload("res://scripts/hero.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var dir := ""
var which := ""
var n := 0
var bad: Array = []
var boss = null
var hold := Vector2.ZERO
var t := 0.0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SHAPE %s %02d %s: %s" % [which, n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String, w: String) -> void:
	M = main
	h = hero
	dir = d
	which = w
	HeroS.BOSS_HIT_HARDER = false
	if which != "cantor":
		print("SHAPE %s: no such shape (cantor)" % which)
		return
	if M._arg("film") == "1":
		await film()
		return
	await _cantor()
	print("SHAPE %s DONE: %d of %d%s" % [which, n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


# --- THE FIGHT SET UP ---

## The boss of floor `f` with the floor's test Warrior before him, the rest of the floor gone; the hero whole, not to fall for good.
var lay := ""


func _setup(f: int) -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.derive()
	# (`lay`: the floor laid so)
	if lay != "":
		M.visit_keep = {"place": "floor%d" % f, "layout": lay}
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	boss = M._d_boss()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	await M._wait(0.1)
	if M._touch != null:
		M._touch.on = false
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.practice = true
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	boss.waits = false
	boss.wake_up()
	hold = boss.world
	h.world = M._free_near(boss.world + boss.face * 5.0)
	h._place()
	# (his gate falls behind the hero and his line is said: doors.gd holds him, `waits`, until it is over)
	var w0 := 0.0
	# (his entrance, where he has one, however long: main.gd scene_over)
	while (w0 < 12.0 or h.scene_on) and (boss.waits or w0 < 0.5):
		await M.get_tree().process_frame
		w0 += M.get_process_delta_time()
		h.life = h.max_life
	hold = boss.world
	t = 0.0


## Frames for `secs` seconds, the boss held where he stands and his waits kept up (only the shape acts), the hero whole; `each`
## called every frame (true from it: stop now).
func _frames(secs: float, each := Callable()) -> void:
	var t0 := t
	while t - t0 < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if is_instance_valid(boss) and not boss.dead:
			boss._cd = 1.0
			boss.world = hold
			if boss.h2 != null and boss.h2.get("act") != null:
				boss.h2.act = null
				boss.state = "chase"
		if h.life < h.max_life * 0.4:
			h.life = h.max_life
		if each.is_valid() and each.call():
			return


## The shape's own blows in the hero's log so far, by name.
func _blows(fm: String) -> Array:
	return h.blow_log.filter(func(b): return str(b.get("fm", "")) == fm)


## The walk grid over the boss's room (his gate, outside it, falls and rises with his fight: not the shape's).
func _walk_of() -> PackedByteArray:
	var r := Shapes.room_of(boss)
	var out := PackedByteArray()
	if r.is_empty():
		return out
	for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
		for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
			out.append(1 if M.map.walkable(x, y) else 0)
	return out


## Part (1): with the switch off, his life put under every mark of the shape, nothing of it.
func _off(f: int, life: float, used: String, secs: float) -> void:
	await _setup(f)
	var before := _walk_of()
	var monsters0: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead).size()
	boss.life = boss.max_life * life
	await _frames(secs)
	var made = Shapes.made(boss)
	var now := _walk_of()
	var monsters1: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and str(o.kind) == "chanter").size()
	var copies: int = M._perils.list.filter(func(p): return p.get("choir", false)).size()
	_line(made == null and now == before and int(M._monsters.used.get(used, 0)) == 0 and monsters1 == 0 and copies == 0 and _blows(_fm()).is_empty(),
		"THE SWITCH OFF: his life put at %d%% for %.0f s: no shape made (%s), the walk grid of his room as it was (%s), nothing of it counted (%s %d), no singer (%d), no choir copy (%d), no blow of it (%d); %d monsters on the floor at first" % [
		roundi(life * 100.0), secs, made == null, now == before, used, int(M._monsters.used.get(used, 0)), monsters1, copies, _blows(_fm()).size(), monsters0])


func _fm() -> String:
	return "choir"


# --- THE CANTOR: THE CHOIR ---

func _choir_copies() -> Array:
	return M._perils.list.filter(func(p): return p.get("choir", false) and str(p.get("a1", "")) == "cantor:copy")


func _cantor() -> void:
	# (the switch as the run set it: ON unless `--shape_cantor=0`)
	var asked: String = M._arg("shape_cantor")
	_line(Shapes.CANTOR == (asked != "0"), "THE SWITCH AS THE RUN SETS IT: %s (`--shape_cantor` %s)" % ["on" if Shapes.CANTOR else "off", "not given" if asked == "" else "=" + asked])
	Shapes.CANTOR = false
	await _off(8, 0.3, "shape_choir", 8.0)
	Shapes.CANTOR = true
	await _setup(8)
	boss.h2.a1["last"] = 0
	boss.life = boss.max_life * 0.6
	await _frames(0.5)
	var S = Shapes.made(boss)
	_line(S != null and not S.cn.get("risen", true) and S.cn_singers().is_empty(), "over half his life (60%): no choir")
	# (2) TRIGGERS: under half, the choir rises at the rim
	boss.life = boss.max_life * 0.49
	await _frames(0.2)
	var singers: Array = S.cn_singers()
	var apart := true
	var on_ground := true
	for a in singers:
		on_ground = on_ground and M.map.walkable(floori(a.world.x), floori(a.world.y))
		for b in singers:
			if a != b and a.world.distance_to(b.world) < 4.0:
				apart = false
	_line(singers.size() == 4 and apart and on_ground and singers.all(func(o): return o.max_life >= boss.max_life * float(Shapes.CN["life"]) - 1.0),
		"IT TRIGGERS: his life at 49%%: his choir rises, %d singers at the rim of his ground (%s), apart and on ground, each %d life (%d%% of his %d)" % [
		singers.size(), ", ".join(singers.map(func(o): return "(%.1f, %.1f)" % [o.world.x, o.world.y])), int(singers[0].max_life) if not singers.is_empty() else 0, roundi(float(Shapes.CN["life"]) * 100.0), int(boss.max_life)])
	await _frames(float(Shapes.CN["first"]) + 0.1, func(): return not _choir_copies().is_empty())
	await _frames(0.4)
	_shot("cantor_choir")
	var cps := _choir_copies()
	_line(cps.size() == 2 and cps.all(func(p): return Vector2(p["x"], p["y"]).distance_to(h.world) < float(Shapes.CN["side"]) + 0.6),
		"%.1f s after: two of his copies torn out of the song beside the hero (%d, %s), repeating his last move (his strike)" % [float(Shapes.CN["first"]), cps.size(), ", ".join(cps.map(func(p): return "%.1f tiles off" % Vector2(p["x"], p["y"]).distance_to(h.world)))])
	# (4) HURT: he stays where he is
	await _frames(1.6)
	var hit1 := _blows("choir")
	_line(not hit1.is_empty() and float(hit1[0].get("dmg", 0.0)) > 0.0,
		"IT HURTS WHEN NOT AVOIDED: he stays: their strikes land on him, %d blows named 'choir' (%s of a whole hero)" % [hit1.size(), ", ".join(hit1.map(func(b): return "%.0f%%" % (float(b.get("dmg", 0.0)) / (h.max_life + h.max_barrier) * 100.0)))])
	# (3) AVOIDED: the next two come; he walks out of their reach at once
	var nb: int = hit1.size()
	await _frames(4.0, func(): return _choir_copies().any(func(p): return float(p["t"]) < 0.1))
	var fresh: Array = _choir_copies().filter(func(p): return float(p["t"]) < 0.2)
	var away: Vector2 = (h.world - boss.world).normalized()
	var to: Vector2 = M._free_near(h.world + away * 5.5)
	h.world = to
	await _frames(1.9)
	_line(fresh.size() == 2 and _blows("choir").size() == nb,
		"IT CAN BE AVOIDED: the next two (%d) come %.1f s on (four voices: every %.1f s); he walks out of their reach (to %s): no blow (still %d)" % [fresh.size(), float(Shapes.CN["every"]) / 4.0, float(Shapes.CN["every"]) / 4.0, str(to), _blows("choir").size()])
	# (a singer struck down: one voice less, the copies slower)
	var one = S.cn_singers()[0]
	one.hurt(1e9)
	await _frames(0.1)
	var said: bool = _said("A voice of the choir falls silent: 3 left")
	var before: int = int(M._monsters.used.get("shape_choir_copies", 0))
	await _frames(8.2)
	var three: int = int(M._monsters.used.get("shape_choir_copies", 0)) - before
	_line(said and S.cn_singers().size() == 3 and three >= 2 * 1 and three <= 2 * 3,
		"A SINGER STRUCK DOWN: '%s' (%s), 3 singing; over 8 s, %d copies (two every %.1f s)" % ["A voice of the choir falls silent: 3 left", said, three, float(Shapes.CN["every"]) / 3.0])
	# (all silent: no more)
	for o in S.cn_singers():
		o.hurt(1e9)
	await _frames(0.2)
	var before2: int = int(M._monsters.used.get("shape_choir_copies", 0))
	await _frames(13.0)
	_line(S.cn_singers().is_empty() and int(M._monsters.used.get("shape_choir_copies", 0)) == before2,
		"ALL FOUR SILENT: no more of the choir's copies in 13 s (%d)" % [int(M._monsters.used.get("shape_choir_copies", 0)) - before2])
	# (as he dies, the choir with him: a new fight, the choir risen, and him struck down)
	await _setup(8)
	boss.life = boss.max_life * 0.49
	await _frames(0.3)
	S = Shapes.made(boss)
	var risen: int = S.cn_singers().size()
	boss.hurt(1e9)
	await _frames(0.5)
	_line(risen == 4 and S.cn_singers().is_empty(), "AS HE DIES: his choir (%d) falls with him (%d left)" % [risen, S.cn_singers().size()])


## Whether the game has said `text` (its lines of what has just happened: loot.gd say, msgs).
func _said(text: String) -> bool:
	for l in M.loot.msgs:
		if str(l.get("text", "")).find(text) >= 0:
			return true
	return false


## As a player that far on (check_city_stair.gd, check_foreman.gd `_seasoned`): his lessons done, his talent points spent, no spare
## word held: no lesson over the top, no NEW TALENT, no WORDSMITHING banner.
func _seasoned() -> void:
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.meld_taught = true
	M.loot.points = 0
	for w in M.loot.words.keys():
		M.loot.words[w] = 0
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
	# (the profile run's own fight as it set it: no dodge of his gear's, whole)
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


## A picture of the screen, at the game's size.
func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# --- THE FILM FOR HIM ---

## The good player of the profile run against him, the switch on, from a share of his life just over the shape's first mark, `secs`
## seconds; the frames in <shots>/frames_<which>/, a line over them saying what it is.
func film() -> void:
	var Prof = load("res://scripts/check_boss_profile.gd")
	var P = Prof.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = "cantor"
	var f := 8
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 30.0
	Shapes.CANTOR = true
	Shapes.start_life = float(M._arg("startlife")) if M._arg("startlife") != "" else 0.53
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 4242)
	var fd := "%s/frames_%s" % [dir, which]
	DirAccess.make_dir_recursive_absolute(fd)
	# (no caption over it, no lesson nor NEW TALENT: he sees the fight as he would play it)
	P.before_fight = _seasoned
	var rec: Dictionary = await P._fight("warrior", f, "good", secs, fd, secs)
	print("SHAPEFILM %s: %.1f s filmed; his blows landed %d; the shape: %s" % [which, float(rec.get("t", 0.0)), rec.get("blows", []).size(),
		str(M._monsters.used.keys().filter(func(k): return str(k).begins_with("shape_")).map(func(k): return "%s %d" % [k, int(M._monsters.used[k])]))])
	Shapes.start_life = 0.0
