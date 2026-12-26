## THE ROLL IS FREE, CHECKED (free_roll.gd; `--only=freeroll --swipeholdall=1 --shots=<dir>`; `--of=<hero>,<hero>` only those; `--frpart=<part>`). A line a step (FREEROLL nn OK or
## WRONG). The parts:
##   plain   every hero on a long bare floor: ten rolls in a row, and ten times a roll and a run on at once, against one who only runs as long; the same hasted and chilled; how
##           long from roll to roll, how much of it untouched, a swipe made early in a roll kept, and a blow rolled through counted as one dodged, once.
##   sheet   where he was, a picture a frame, as he ran, rolled, and rolled and ran on: <dir>/<hero>_way.json, for tools/free_roll_sheet.py; and his pictures along the way
##   strip   every second picture of a roll out of a run and of one out of a blow, at the phone's size, from two sides: <dir>/<hero>_roll.png
extends "res://scripts/check_big_moves.gd"

const Free := preload("res://scripts/free_roll.gd")
const OLD := ["warrior", "ranger", "mage", "tinkerer", "demon", "brawler"]
const NEW := ["necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
var _bare: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FREEROLL %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func heroes() -> PackedStringArray:
	return M._arg("of").split(",") if M._arg("of") != "" else PackedStringArray(OLD + NEW)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	# (nothing is drawn but the pictures that are kept: --fixed-fps)
	RenderingServer.render_loop_enabled = false
	_line(RollT.FREE and SH.on and Aimed.ON, "one switch, --swipeholdall=1: the roll is free")
	var part: String = M._arg("frpart") if M._arg("frpart") != "" else "plain"
	for c in heroes():
		await call("_" + part, c)
	print("FREEROLL DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## A long bare floor through the middle of the place: the tiles of nine rows all plain floor, nothing standing on them.
func _bare_floor() -> void:
	var map = h.map
	var y0: int = map.h / 2
	for y in range(y0 - 6, y0 + 7):
		for x in range(1, map.w - 1):
			var i: int = y * map.w + x
			map.tiles[i] = 1
			map.shut[i] = 0
			map.walk[i] = 1
			if i < map.step.size():
				map.step[i] = 15
			if i < map.cut.size():
				map.cut[i] = 0
			if i < map.pier.size():
				map.pier[i] = 0
			if i < map.lone.size():
				map.lone[i] = 0
	map.fence = null
	map._ledges = false
	h.world = Vector2(4.5, y0 + 0.5)
	h.face = Vector2(1, 0)
	var went: float = h.roll._end_of(h.world, EAST, 40.0).distance_to(h.world) if h.roll != null else -1.0
	print("FREEROLL floor %d by %d, %.1f tiles clear" % [map.w, map.h, went])


func _hero(c: String, talents: Array = [], home := true) -> void:
	await ready(c, talents)
	var at: Vector2 = h.world
	h.unhurt = false
	h.life = h.max_life
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	_home()
	if not home:
		h.world = at
	await M.get_tree().process_frame


func _home() -> void:
	h.world = Vector2(4.5, h.map.h / 2 + 0.5)
	h.face = Vector2(1, 0)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_roll = Vector2.INF
	if h.roll != null:
		h.roll.stop()


const EAST := Vector2(1, 0)
func _run_on(on: bool) -> void:
	h.auto_dir = Iso.to_screen(1.0, 0.0).normalized() if on else Vector2.ZERO


func _tick() -> float:
	await M.get_tree().process_frame
	return M.get_process_delta_time()


## Ten rolls, `rest` seconds of running after each (less than 0: no stick at all); {far, secs, each, safe}.
func _ten(rest: float, times := 10) -> Dictionary:
	_home()
	await _tick()
	_run_on(rest >= 0.0)
	var from: Vector2 = h.world
	var r0: int = h.roll.rolls
	var t := 0.0
	var safe := 0.0
	var starts: Array = []
	var way: Array = []
	var pause := 0.0
	h.auto_roll = h.world + EAST * 3.0
	while t < 60.0:
		var was: int = h.roll.rolls
		var dt := await _tick()
		t += dt
		safe += minf(dt, h._invuln)
		way.append([snappedf(t, 0.0001), snappedf(h.world.x - from.x, 0.001), h.roll.rolls - r0 if h.roll.busy() else 0])
		if h.roll.rolls > was:
			starts.append([t, h.world.x - from.x])
		if h.roll.rolls - r0 >= times and not h.roll.busy():
			if rest <= 0.0 or pause >= rest:
				break
		if h.roll.rolls - r0 < times:
			if rest <= 0.0:
				h.auto_roll = h.world + EAST * 3.0
		if not h.roll.busy():
			pause += dt
			if rest > 0.0 and pause >= rest and h.roll.rolls - r0 < times:
				h.auto_roll = h.world + EAST * 3.0
				pause = 0.0
		else:
			pause = 0.0
	_run_on(false)
	return {"far": h.world.x - from.x, "secs": t, "each": (float(starts[-1][0]) - float(starts[0][0])) / maxf(1.0, starts.size() - 1.0), "safe": safe / maxf(0.001, t), "way": way}


func _runs(secs: float) -> Dictionary:
	_home()
	await _tick()
	_run_on(true)
	var from: Vector2 = h.world
	var t := 0.0
	var way: Array = []
	while t < secs - 0.0001:
		t += await _tick()
		way.append([snappedf(t, 0.0001), snappedf(h.world.x - from.x, 0.001), 0])
	_run_on(false)
	return {"far": h.world.x - from.x, "secs": t, "way": way}


func _plain(c: String) -> void:
	_bare_floor()
	await _hero(c)
	var rows: Array = []
	var ok := true
	var said := ""
	for how in ["as he is", "hasted by half", "chilled by 30"]:
		h.haste = 50.0 if how == "hasted by half" else 0.0
		h.haste_t = 1e6 if how == "hasted by half" else 0.0
		h.chill_k = 0.3 if how.begins_with("chilled") else 0.0
		h.chill_t = 1e6 if how.begins_with("chilled") else 0.0
		var pace: float = h.walk_pace()
		var run_: Dictionary = await _runs(2.0)
		var ran: float = float(run_["far"]) / float(run_["secs"])
		var row: Array = []
		for rest in ([-1.0, 0.0, 0.1, 0.3] if how == "as he is" else [-1.0, 0.1]):
			var got: Dictionary = await _ten(rest, 10 if how == "as he is" else 4)
			var pct: float = 100.0 * float(got["far"]) / (ran * float(got["secs"]))
			row.append(snappedf(pct, 0.1))
			ok = ok and pct <= 100.0
			if how == "as he is" and rest < 0.0:
				var each_far: float = float(got["far"]) / 10.0
				said = "%.2f tiles a roll, %.2f s from roll to roll, untouched %.0f of 100 of it" % [each_far, got["each"], 100.0 * float(got["safe"])]
				ok = ok and each_far >= 2.15 and each_far <= 2.65 and float(got["each"]) <= 0.62 and float(got["safe"]) <= 0.5
		rows.append("%s (%.2f tiles a second) %s" % [how, pace, str(row)])
	h.haste = 0.0
	h.haste_t = 0.0
	h.chill_t = 0.0
	_line(ok, "%s: %s; how far he comes for every 100 of one who only runs: ten rolls, ten with the stick held, ten with 0.1 and with 0.3 s of running after each: %s" % [c, said, "; ".join(rows)])
	# (a swipe kept, however early; the getting up; a blow rolled through)
	_home()
	await _tick()
	var r0: int = h.roll.rolls
	h.auto_roll = h.world + EAST * 3.0
	await _tick()
	await _tick()
	h.auto_roll = h.world - EAST * 3.0
	await _run(0.62)
	var kept: bool = h.roll.rolls == r0 + 2 and h.roll.busy() and (h.roll.mv["dir"] as Vector2).x < -0.9
	_run_on(true)
	while h.roll.busy() and h.roll.active():
		await _tick()
	var up := 0.0
	var stood: Vector2 = h.world
	while h.world.distance_to(stood) < 0.02 and up < 1.0:
		up += await _tick()
	_run_on(false)
	_home()
	await _tick()
	var a = _foe_at(h.world + Vector2(1.4, 1.2))
	var b = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != a and not m.boss and not m.elite:
			b = m
			break
	var k0: int = h.roll.through
	h.auto_roll = h.world + EAST * 3.0
	await _tick()
	await _tick()
	var life0: float = h.life
	h.hurt_by(20.0, "phys", [], {}, a)
	h.hurt_by(20.0, "phys", [], {}, a)
	h.hurt_by(20.0, "phys", [], {}, b)
	h.trap_by = "a spike trap"
	h.hurt(20.0, true)
	h.trap_by = ""
	var two: bool = h.roll.through == k0 + 2 and is_equal_approx(h.life, life0)
	while h.roll.busy() and float(h.roll.mv["t"]) < float(Free.PLAIN["safe"]) + 0.03:
		await _tick()
	h.hurt_by(20.0, "phys", [], {}, a)
	var late: bool = h.roll.busy() and h.life < life0 and h.roll.through == k0 + 2
	await _run(0.6)
	_line(kept and up <= 0.18 + 1.0 / 30.0 and two and late, "%s: a swipe made at the start of a roll is kept and made as he is up %s; he runs %.2f s after the roll (with the frame it takes); one struck at by two of them early in it: two blows rolled through (%s), the trap's no dodge; struck late in it he is hurt %s"
		% [c, str(kept), up, str(two), str(late)])
	for m in [a, b]:
		if m != null and is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	h.life = h.max_life


func _sheet(c: String) -> void:
	_bare_floor()
	await _hero(c)
	var out := {"hero": c, "pace": h.walk_pace()}
	var rolls_: Dictionary = await _ten(-1.0)
	out["rolls"] = rolls_
	out["rolls and runs"] = await _ten(0.25)
	out["runs"] = await _runs(maxf(float(rolls_["secs"]), float(out["rolls and runs"]["secs"])))
	var f := FileAccess.open("%s/%s_way.json" % [dir, c], FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	_line(true, "%s: his way kept" % c)


# =====================================================================================================================
# HIS PICTURES: a strip of a move, every second picture, cut out round the middle of the screen (he is there: the picture follows him)

var _strip: Array = []
## (only the pictures that are kept are drawn: it needs --fixed-fps, and that nothing of the game lives on the drawing's own clock)
func _shot(crop: Vector2i) -> void:
	RenderingServer.render_loop_enabled = true
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var mid := Vector2i(img.get_width() / 2, img.get_height() / 2 + 10)
	_strip.append(img.get_region(Rect2i(mid - crop / 2, crop)))
	RenderingServer.render_loop_enabled = false
	await M.get_tree().process_frame


func _lay_strip(name: String, cols: int) -> void:
	if _strip.is_empty():
		return
	var c: Vector2i = _strip[0].get_size()
	var out := Image.create(c.x * cols, c.y * ceili(_strip.size() / float(cols)), false, _strip[0].get_format())
	for i in _strip.size():
		out.blit_rect(_strip[i], Rect2i(Vector2i.ZERO, c), Vector2i(i % cols, i / cols) * c)
	out.save_png("%s/%s.png" % [dir, name])
	_strip = []


## So far back from `spot` as the floor is clear, against the way he will go.
func _back(spot: Vector2, way: Vector2, far: float) -> Vector2:
	return h.roll._end_of(spot, -way, far)


## The ways he goes in a strip: across the screen, and down it.
const WAYS := {"across": Vector2(0.7071, -0.7071), "down": Vector2(0.7071, 0.7071), "up": Vector2(-0.7071, -0.7071), "back": Vector2(-0.7071, 0.7071)}


## The plain roll: out of his run and on into it, twice in a row; out of a blow and into one.
func _strip_plain(c: String) -> void:
	await _hero(c, [], false)
	h.unhurt = true
	var crop := Vector2i(300, 230) if c == "demon" else Vector2i(168, 168)
	for w in (["across", "down"] if M._arg("ways") == "" else M._arg("ways").split(",")):
		var way: Vector2 = WAYS[w]
		var spot: Vector2 = h.world
		h.world = _back(spot, way, 3.0)
		h.auto_dir = (Iso.to_screen(way.x, way.y) - Iso.to_screen(0, 0)).normalized()
		await _run(0.35)
		for f in 48:
			if f in [4, 14]:
				h.auto_roll = h.world + way * 3.0
			if f == 26:
				h.auto_dir = Vector2.ZERO
			if f in [38]:
				h.auto_roll = h.world + way * 3.0
			if f >= 27 and f < 36 or f > 40:
				h.auto_attack = true
			if f % 2 == 0:
				await _shot(crop)
			else:
				await M.get_tree().process_frame
		h.auto_dir = Vector2.ZERO
		_lay_strip("%s_roll_%s" % [c, w], 6 if c == "demon" else 12)
		await _run(0.8)
		h.world = spot
	_line(true, "%s: his plain roll's strips" % c)


## What his talents turn it into, one after another: {name: [talents, how long]}
const TURNS := {
	"warrior": {"thrust": ["thickskin", "rollthrust"], "thrust_axe": ["battleaxe", "rollthrust"], "thrust_hammer": ["warhammer", "rollthrust"]},
	"ranger": {"trap_tumble": ["lightstep", "minefield", "fleet", "rolltumble"]},
	"mage": {"flamewarp": ["flamewarp"], "stormwarp": ["stormwarp", "rollblink"], "frostwarp": ["frostwarp"]},
	"tinkerer": {"rocket": ["bombsaway", "rollbomb"]},
	"demon": {"shadow": ["dmpursuit"]},
	"warlock": {"shadow": ["branded", "rollshadow"], "phantom": ["phantomstep"]},
	"brawler": {"jump": ["vlightfeet", "vfirestarter"], "shoulder": ["rollshoulder"]},
	"necromancer": {"swap": ["ncswap"]}, "assassin": {"dash": ["asthrough"], "gone": ["asshadow"]}, "cannoneer": {"cannonball": ["cnkick"], "barrel": ["cnleave"]},
	"gladiator": {"sidestep": ["glside"], "sidestep_two": ["glside"]}, "cleric": {"rush": ["clpush"]}, "spellslinger": {"load": ["ssload"]},
}
func _turns(c: String) -> void:
	for name in TURNS[c]:
		if M._arg("turn") != "" and M._arg("turn") != name:
			continue
		await _hero(c, TURNS[c][name], false)
		if name == "sidestep_two":
			load("res://scripts/heroes/six_arms.gd")._as(M.loot.gear["mainhand"], "Twin Swords")
			M.loot.derive()
			h.dress(M.loot.gear["mainhand"])
			await _run(0.2)
		h.unhurt = true
		var spot: Vector2 = h.world
		for w in (["across", "down"] if M._arg("ways") == "" else M._arg("ways").split(",")):
			var way: Vector2 = WAYS[w]
			h.roll.waits = {}
			_clear_waits()
			h.world = _back(spot, way, 2.6)
			var side := way.orthogonal()
			# (the thrust's first foe a good way off: it is a lunge of 3.5 tiles)
			crowd([way * (3.0 if name.begins_with("thrust") else 1.6), way * 2.4 + side * 0.5, way * 3.0 - side * 0.5, way * 4.3 + side * 0.2, side * 1.2, -side * 1.3])
			for m in foes_:
				if name == "shadow" and foes_.find(m) % 2 == 0 and c == "demon":
					m.set_alight(5.0, 5.0)
			# (one of her dead near where she rolls to)
			if name == "swap":
				h.kit.raise_at(h.world + way * 2.6)
			taps = maxf(1.0, h.avg_hit(0, 1.0))
			h.auto_dir = (Iso.to_screen(way.x, way.y) - Iso.to_screen(0, 0)).normalized()
			await _run(0.1)
			h.auto_dir = Vector2.ZERO
			var from: Vector2 = h.world
			var kind0 := ""
			var stood: Array = foes_.map(func(m): return m.world)
			for f in (90 if name == "gone" else 44):
				# (GONE: struck at in the roll by one of them; and they may walk)
				if name == "gone" and f == 4:
					for m in foes_:
						m.speed = 2.0
					h.unhurt = false
					h.hurt_by(20.0, "phys", [], {}, foes_[0])
				if f == 2:
					h.auto_roll = h.world + way * 3.0
				if f == 4:
					kind0 = h.roll.last_kind
				if f % 2 == 0:
					await _shot(Vector2i(300, 230))
				else:
					await M.get_tree().process_frame
			var went: float = h.world.distance_to(from)
			_lay_strip("%s_%s_%s" % [c, name, w], 6 if name != "gone" else 9)
			if h.roll.rolls == 0:
				print("TURN no roll: busy %s kit %s big %s move %s act %s" % [h.roll.busy(), h.kit.roll_busy() if h.kit != null else "", h.big.active() if h.big != null else "", h.kit.move if h.kit != null else "", h._act])
			print("TURN %s %s %s: kind %s, %.2f tiles, waits %s, taps lost %s, they went %s" % [c, name, w, kind0, went, str(h.roll.waits), str(lost()), str(range(foes_.size()).map(func(q): return snappedf(foes_[q].world.distance_to(stood[q]), 0.1)))])
			for m in foes_:
				if is_instance_valid(m):
					m.world = Vector2(-50, -50)
					m.state = "sleep"
			await _run(0.5)
		h.world = spot
	_line(true, "%s: what his roll turns into" % c)


# =====================================================================================================================
# HARM A SECOND: only striking, against striking and rolling in turns. The kindest case for the roll: he is put back where he stood at once, so that the roll costs him nothing
# but its time, and he rolls the moment his blow has gone.

func _dummy(at: Vector2):
	crowd([at - h.world])
	return foes_[0] if not foes_.is_empty() else null


## (how many blows of his landed in the last of them)
var _blows_ := 0
var _empty_ := false


func _harm(secs: float, rolling: bool) -> float:
	_blows_ = 0
	var last_life := INF
	var spot: Vector2 = h.world
	var m = _dummy(spot + Vector2(1.35, 0.0))
	if m == null:
		return 0.0
	h.face = Vector2(1, 0)
	var t := 0.0
	var life0: float = m.life
	var was_life: float = m.life
	while t < secs:
		if m.life < last_life - 0.5:
			_blows_ += 1 if last_life < INF else 0
			if M._arg("told") != "":
				print("BLOW %s %.2f %.1f" % ["rolling" if rolling else "striking", t, last_life - m.life])
		last_life = m.life
		m.world = spot + Vector2(1.35, 0.0)
		m.state = "chase"
		m.seen = true
		m.stun_t = 0.0
		h.world = spot
		h.life = h.max_life
		h.mana = h.max_mana
		var busy: bool = h.roll.busy()
		h.auto_attack = true
		if rolling and not busy:
			# (his blow has gone: a melee's has struck, a shot's is in the air)
			var gone: bool = m.life < was_life - 0.5
			if h.kit != null and not h.kit.attack.is_empty() and h.kit.windup.is_empty() and int(h.kit.attack["skill"]) == 0:
				gone = true
			# (LOAD ON THE ROLL at its best: a roll each time her shots are gone, and only then)
			if _empty_:
				gone = float(h.kit.reload_t) > 0.0
			if gone:
				h.auto_roll = h.world + Vector2(0, 1) * 3.0
				was_life = m.life
		elif busy:
			was_life = m.life
		t += await _tick()
	h.auto_attack = false
	var got: float = (life0 - m.life) / t
	await _run(0.7)
	m.world = Vector2(-50, -50)
	m.state = "sleep"
	h.world = spot
	return got


## (no critical hits, his weapon always as hard: check_heroes6.gd _even)
func _no_luck() -> void:
	h.stats["crit_chance"] = 0.0
	h.stats["dmg_max"] = h.stats["dmg_min"]
	h.might = 0.0


func _strength(c: String) -> void:
	_bare_floor()
	var rows: Array = []
	var ok := true
	for tal in ([[]] + ([["fleet", "rolltumble"]] if c == "ranger" else ([["ssload"]] if c == "spellslinger" else ([["glside"]] if c == "gladiator" else [])))):
		await _hero(c, tal)
		_no_luck()
		h.unhurt = true
		var long: float = float(M._arg("secs")) if M._arg("secs") != "" else 9.0
		var a := await _harm(long, false)
		var na := _blows_
		await _hero(c, tal)
		_no_luck()
		h.unhurt = true
		var r0: int = h.roll.rolls
		var b := await _harm(long, true)
		rows.append("%s: striking %.0f a second, striking and rolling %.0f (%.0f of 100; %d rolls; blows %d and %d)" % ["plain" if tal.is_empty() else str(tal[-1]), a, b, 100.0 * b / maxf(1.0, a), h.roll.rolls - r0, na, _blows_])
		# (the blows are counted, not weighed: each weighs a little more or less than the last. A talent whose gift is a shot or a reload is told, and not judged here)
		ok = ok and (_blows_ <= na or b <= a * 1.02 or tal in [["fleet", "rolltumble"], ["ssload"]])
		if tal == ["ssload"]:
			_empty_ = true
			await _hero(c, tal)
			_no_luck()
			h.unhurt = true
			b = await _harm(long, true)
			_empty_ = false
			rows.append("the same, rolling only when her six are gone: %.0f a second (blows %d)" % [b, _blows_])
	_line(ok, "%s: %s" % [c, "; ".join(rows)])


## `--frpart=pics --list=14`: one list of his own pictures, one after another, as he goes across the screen (--ways): <dir>/<hero>_list14.png
func _pics(c: String) -> void:
	await _hero(c, Array(M._arg("talents").split(",")) if M._arg("talents") != "" else [], false)
	var way: Vector2 = WAYS["across" if M._arg("ways") == "" else M._arg("ways")]
	h._turn(way)
	await _run(0.2)
	# (a name: one of his painted moves, painted_moves.gd)
	var by: String = M._arg("list")
	var own = h.painted.with(by) if not by.is_valid_int() else null
	var L: int = own.named(by) if own != null else (int(by) if by.is_valid_int() else h.art.named(by))
	var side: int = h._side
	var shown = own if own != null else (h._town_moves(side, L) if by.is_valid_int() else h.art)
	var cnt: int = shown.count(side, L)
	h.set_process(false)
	for i in range(0, cnt, maxi(1, cnt / 24)):
		var g: Dictionary = shown.frame(side, L, i)
		h._wear(g["tex"])
		h._sprite.offset = g["offset"]
		h._sprite.scale = Vector2.ONE * float(g["scale"])
		if own != null:
			h.layer = h.painted.layer(shown, side, L, i)
		await _shot(Vector2i(168, 168))
	h.set_process(true)
	_lay_strip("%s_list%s%s" % [c, by, M._arg("talents")], 12)
	_line(true, "%s: list %s, %d pictures" % [c, by, cnt])


## `--frpart=cards`: the tree of each hero with a card of the roll's opened, as a phone has it (`--card=<id>` that one, else the first of free_roll_words.gd): <dir>/<hero>_card_<id>.png
func _cards(c: String) -> void:
	const W := preload("res://scripts/free_roll_words.gd")
	await _hero(c, [], false)
	h.first_levels = false
	# (his bag open, the game waits by what is drawn)
	RenderingServer.render_loop_enabled = true
	var inv = M._inv
	var ids: Array = [M._arg("card")] if M._arg("card") != "" else W.TEXT.get(c, {}).keys().slice(0, 1)
	if c == "mage" and M._arg("card") == "":
		ids = ["rollblink"]
	for id in ids:
		if not inv.visible:
			inv.toggle()
		inv._page = "talents"
		inv.queue_redraw()
		await M._wait(0.3)
		inv._tal.sel = id
		inv.queue_redraw()
		await M._wait(0.4)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_card_%s.png" % [dir, c, id])
	inv.toggle()
	_line(true, "%s: the cards %s" % [c, str(ids)])


## `--frpart=burning --of=demon`: the Shadow Step in a crowd of eight that all burn, there and back without end, against his tap and against his tap with a step whenever it is back:
## the harm a second to all of them, how often he steps, and how much of the time nothing can touch him.
func _burning(c: String) -> void:
	_bare_floor()
	for how in ["tapping", "stepping", "both"]:
		await _hero(c, ["dmpursuit"])
		h.stats["crit_chance"] = 0.0
		h.unhurt = true
		h.world += Vector2(6, 0)
		var mid: Vector2 = h.world + Vector2(2.4, 0)
		crowd([Vector2(1.4, 0.4), Vector2(1.6, -0.5), Vector2(2.2, 0.2), Vector2(2.6, -0.4), Vector2(3.0, 0.5), Vector2(3.4, 0.0), Vector2(2.0, 0.8), Vector2(2.8, -0.8)])
		var stood: Array = foes_.map(func(m): return m.world)
		var t := 0.0
		var safe := 0.0
		var r0: int = h.roll.rolls
		while t < 10.0:
			for i in foes_.size():
				foes_[i].world = stood[i]
				foes_[i].stun_t = 0.0
			h.mana = h.max_mana
			h.auto_attack = how != "stepping"
			var to: Vector2 = mid - h.world
			if how != "tapping" and not h.roll.busy() and h.roll.ready_("shadow"):
				h.auto_roll = h.world + to.normalized() * 3.0
			var dt := await _tick()
			safe += minf(dt, h._invuln)
			t += dt
		h.auto_attack = false
		var sum: float = foes_.reduce(func(a, m): return a + 1000000.0 - m.life, 0.0)
		_line(true, "%s, %s: %.0f harm a second to the eight, %d steps in 10 s, untouched %.0f of 100" % [c, how, sum / t, h.roll.rolls - r0, 100.0 * safe / t])
		for m in foes_:
			m.world = Vector2(-50, -50)
			m.state = "sleep"


## `--frpart=unseen --of=assassin`: gone for 3 seconds, and off five tiles to the side: the floor's boss goes on at the place where he last saw him, no blow of his finds him; one of the
## others stands where it stood; the one he strikes knows him again, the others do not.
func _unseen(c: String) -> void:
	var hall := Vector2.ZERO
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			hall = m.world
	await _hero(c, ["asshadow"], false)
	h.walked = 5.0
	h.unhurt = true
	# (whom he strikes)
	crowd([Vector2(1.2, 0.0), Vector2(3.0, 2.0), Vector2(3.0, -2.0)])
	h.kit._vanish_for(3.0)
	await _run(0.2)
	h._turn(Vector2(1, 0))
	for i in 40:
		foes_[0].world = h.world + Vector2(1.2, 0.0)
		h.auto_attack = true
		await _tick()
	print("UNSEEN stabs %s, lost %s, act %s, windup %s" % [h.kit.stabs, str(foes_.map(func(m): return 1000000.0 - m.life)), h.kit.attack, h.kit.windup])
	_line(not h.unseen.lost(foes_[0]) and h.unseen.lost(foes_[1]) and h.unseen.lost(foes_[2]), "%s strikes one: that one knows him (%s), the other two do not (%s, %s)" % [c, str(not h.unseen.lost(foes_[0])), str(h.unseen.lost(foes_[1])), str(h.unseen.lost(foes_[2]))])
	h.unseen.stop()
	h.auto_attack = false
	await _run(0.6)
	# (the boss, out on the same open floor, awake)
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	M.PortalRun.gateless = true
	# (in his own hall)
	boss.world = hall
	for i in 16:
		var off := Vector2.from_angle(TAU * i / 16.0)
		if h.roll._end_of(boss.world, off, 7.0).distance_to(boss.world) > 6.5:
			h.world = boss.world + off * 3.0
			break
	boss.seen = true
	var up := func() -> void:
		if boss.waits or boss.state == "sleep":
			boss.waits = false
			boss.wake_up()
	for i in 45:
		up.call()
		await _tick()
	crowd([Vector2(3.0, 1.0), Vector2(2.4, -1.4), Vector2(1.2, 0.0)])
	for m in foes_:
		m.speed = 2.0
	h.unhurt = false
	h.life = h.max_life
	var at: Vector2 = h.world
	h.kit._vanish_for(3.0)
	var stood: Array = foes_.map(func(m): return m.world)
	var life0: float = h.life
	# (off five tiles, the way that is clear)
	for i in 16:
		var off := Vector2.from_angle(TAU * i / 16.0 + 1.6) * 5.0
		if h.roll._end_of(at, off.normalized(), 5.0).distance_to(at) > 4.6:
			h.world = at + off
			break
	var near_at := 99.0
	var near_him := 99.0
	var acts := {}
	var t := 0.0
	while h.unseen.on():
		up.call()
		t += await _tick()
		near_at = minf(near_at, boss.world.distance_to(at))
		near_him = minf(near_him, boss.world.distance_to(h.world))
		acts[boss.state] = int(acts.get(boss.state, 0)) + 1
	var went: Array = range(3).map(func(i): return snappedf(foes_[i].world.distance_to(stood[i]), 0.1))
	_line(near_at < 3.3 and near_at < near_him - 1.0 and acts.has("recover") and h.life >= life0, "%s gone for %.1f s, he five tiles off: the boss (%s) came to %.1f tiles of where he last saw him, to him never nearer than %.1f; what he was at, pictures each: %s; the others went %s tiles; his life %s" % [c, t, boss.kind, near_at, near_him, str(acts), str(went), "whole" if h.life >= life0 else "less by %.0f" % (life0 - h.life)])
	M.PortalRun.gateless = false
