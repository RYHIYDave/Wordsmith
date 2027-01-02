## THE ROLL IS FREE, CHECKED (free_roll.gd; `--only=freeroll --swipeholdall=1 --shots=<dir>`; `--of=<hero>,<hero>` only those; `--frpart=<part>`). A line a step (FREEROLL nn OK or
## WRONG). The parts:
##   plain   every hero on a long bare floor: ten rolls in a row, and ten times a roll and a run on at once, against one who only runs as long; the same hasted and chilled; how
##           long from roll to roll, how much of it untouched, a swipe made early in a roll kept, and a blow rolled through counted as one dodged, once.
##   gone    a blow rolled through whose maker is gone already, his arrow still in the air: no script error, counted once
##   sheet   where he was, a picture a frame, as he ran, rolled, and rolled and ran on: <dir>/<hero>_way.json, for tools/free_roll_sheet.py; and his pictures along the way
##   words   Guarding, Binding and Surging behind the third move: what his big move leaves of them
##   items   the uniques that spoke of the old swipe move, each worn: its card, and what it does (free_roll_words.gd ITEMS); `itemcards`: their cards as the bag has them
##   strip   every second picture of a roll out of a run and of one out of a blow, at the phone's size, from two sides: <dir>/<hero>_roll.png
extends "res://scripts/check_big_moves.gd"

const Free := preload("res://scripts/free_roll.gd")
const Words := preload("res://scripts/words.gd")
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


func _gone(c: String) -> void:
	await _hero(c)
	var ears = preload("res://scripts/check_small_mends.gd").Ears.new()
	OS.add_logger(ears)
	var a = _foe_at(h.world + Vector2(1.4, 1.2))
	M._monsters.take_off(a)
	if is_instance_valid(a):
		a.free()
	var k0: int = h.roll.through
	h.auto_roll = h.world + EAST * 3.0
	await _tick()
	await _tick()
	var life0: float = h.life
	for k in 2:
		h.blow_by = a
		h.hurt_by(20.0, "phys", [], {}, null, h.world + EAST)
		h.blow_by = null
	OS.remove_logger(ears)
	_line(ears.n == 0 and h.roll.through == k0 + 1 and is_equal_approx(h.life, life0), "%s: two blows of one already gone, in one roll: %d rolled through, %d script errors" % [c, h.roll.through - k0, ears.n])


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
## What an item turns it into, or makes of it: {name: [his talents, the item, the pictures at which he swipes again, "" the same way or "back"]}
const WORN := {
	"mage": {"shortcut": [["frostwarp"], "shortway", [20], "back"]},
	"tinkerer": {"towline": [[], "towline", [], ""]},
	"brawler": {"springheel": [[], "sprungheels", [10], ""]},
	"warlock": {"cloven": [[], "clovenboots", [16, 30], "back"]},
	"warrior": {"hollowcrown": [[], "hollowcrown", [], ""], "shackles": [["thickskin", "rollthrust"], "brokenshackles", [16, 30], "back"]},
	"ranger": {"hairtrigger": [[], "hairtrigger", [], ""]},
}
func _itemturns(c: String) -> void:
	if WORN.has(c):
		await _turns(c, WORN[c])


func _turns(c: String, table: Dictionary = TURNS[c]) -> void:
	for name in table:
		if M._arg("turn") != "" and M._arg("turn") != name:
			continue
		var worn_: Array = table[name] if WORN.get(c, {}).has(name) else []
		await _hero(c, worn_[0] if not worn_.is_empty() else table[name], false)
		if not worn_.is_empty():
			await _wear(worn_[1])
			if name == "cloven":
				h.kit._become("demon")
				h.kit.pact = h.kit.W["pact"]["full"]
			if name == "towline":
				h.kit.golems = []
				h.kit._plant(1, h.world + Vector2(1.0, 0.6), 1.0)
				await _run(1.4)
		if name == "sidestep_two":
			load("res://scripts/heroes/six_arms.gd").arm(M.loot, "two")
			M.loot.derive()
			h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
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
				if not worn_.is_empty() and f in worn_[2]:
					h.auto_roll = h.world + way * 3.0 * (-1.0 if worn_[3] == "back" and (worn_[2] as Array).find(f) % 2 == 0 else 1.0)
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
		if not worn_.is_empty():
			if name == "cloven":
				h.kit._become("man")
			_unwear()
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


## `--frpart=itemcards --of=warrior`: every card of free_roll_words.gd ITEMS as the bag shows it, in pairs, as it is without the free roll and with it: <dir>/items.png; none of them runs
## out of its card at the phone's size; and every word behind that spoke of his dodge, before and after.
func _itemcards(c: String) -> void:
	const W := preload("res://scripts/free_roll_words.gd")
	await _hero(c, [], false)
	RenderingServer.render_loop_enabled = true
	M.loot.level = 30
	var U = load("res://scripts/check_unique_texts.gd").new()
	U.M = M
	U.h = h
	U.L = M.loot
	U.inv = M._inv
	for id in M.loot._uniques["defs"]:
		U.pieces[id] = M.loot.unique_pieces(id)
	if not M._inv.visible:
		M._inv.toggle()
	await M._wait(0.4)
	var pairs: Array = []
	var over: Array = []
	for id in W.ITEMS.keys() + W.ITEMS_MINE.keys():
		var it: Dictionary = U._mid(id)
		W.ON = false
		var was: Image = await U._card_image(it)
		W.ON = true
		pairs.append([was, await U._card_image(it)])
		var f: Array = U._fit(it)
		if f[2] > f[3] or f[1] > f[4]:
			over.append(id)
		print("CARD %s | %s" % [it["name"], " / ".join(PackedStringArray(M._inv.does_of(it)))])
	U._sheet(pairs, 3, "%s/items.png" % dir)
	M._inv.toggle()
	_line(over.is_empty(), "%d items' cards, none runs out of its card at the phone's size %s" % [pairs.size(), str(over)])
	var left: Array = []
	var said := 0
	for id in Words.data()["words"]:
		var w: Dictionary = Words.data()["words"][id]
		if w.has("dodge_said"):
			said += 1
			print("WORD %s | %s | %s" % [w["name"], w["dodge_said"], w["behindText"]])
		var t: String = str(w.get("behindText", "")).to_lower()
		if t.contains("dodge") and not RegEx.create_from_string("\\+\\d+ dodge").search(t):
			left.append(id)
	_line(said > 0 and left.is_empty(), "%d words behind say it of the swipe and hold; none still speaks of a dodge of his %s" % [said, str(left)])
	W.lay_words(Words.data()["words"])
	W.ON = false
	W.lay_words(Words.data()["words"])
	var back: bool = str(Words.data()["words"]["surging"]["behindText"]).begins_with("On dodge") and not Words.data()["words"]["surging"].has("dodge_said")
	W.ON = true
	W.lay_words(Words.data()["words"])
	_line(back and str(Words.data()["words"]["surging"]["behindText"]).begins_with("On swipe and hold"), "with the free roll off they read as they did")


## `--frpart=burning --of=demon`: the Shadow Step in a crowd of eight that all burn, there and back without end, against his tap and against his tap with a step whenever it is back:
## the harm a second to all of them, how often he steps, and how much of the time nothing can touch him.
func _burning(c: String) -> void:
	_bare_floor()
	for how in ["tapping", "stepping", "both"]:
		await _hero(c, ["dmpursuit"] if c == "demon" else [])
		# (THE CLOVEN BOOTS: the Warlock as the demon, his step without a wait)
		if c == "warlock":
			await _wear("clovenboots")
			h.kit._become("demon")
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
			if c == "warlock":
				h.kit.pact = h.kit.W["pact"]["full"]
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
	# (and of those the furthest from him: past him he would only be met on the way)
	var best := -1.0
	for i in 16:
		var off := Vector2.from_angle(TAU * i / 16.0 + 1.6) * 5.0
		if h.roll._end_of(at, off.normalized(), 5.0).distance_to(at) > 4.6 and (at + off).distance_to(boss.world) > best:
			best = (at + off).distance_to(boss.world)
			h.world = at + off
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


# =====================================================================================================================
# THE WORDS BEHIND THE THIRD MOVE, AND THE ITEMS THAT SPOKE OF THE OLD SWIPE

## `--frpart=words`: Guarding, Binding and Surging behind the swipe's slot, and his big move made: what is left on the floor (where: how far from where it began, how far from
## where he stands at its end) and how often the Surge comes, once a use.
func _words(c: String) -> void:
	for tal in ([["greatsword"], ["battleaxe"], ["warhammer"]] if c == "warrior" else [[]]):
		var said: Array = []
		var ok := true
		for w in ["guarding", "binding", "surging"]:
			await _hero(c, tal, false)
			h.unhurt = true
			h.loadout.practice = true
			h.loadout.set_level(10, true)
			for i in 3:
				for k in h.loadout.behind[i].size():
					h.loadout.behind[i][k] = null
			h.loadout.behind[2][0] = w
			h.loadout.refresh()
			await _run(0.1)
			_clear_waits()
			var way := Vector2(1, 0)
			crowd([Vector2(2.0, 0.1), Vector2(2.6, -0.5), Vector2(3.2, 0.4), Vector2(4.2, 0.1), Vector2(5.0, -0.3), Vector2(5.4, 0.5)])
			if c == "necromancer":
				h.kit.raise_at(h.world + Vector2(1.0, 1.0))
			h.wakes.list.clear()
			var from: Vector2 = h.world
			var heard: float = h.last._heard.get("surge_wave", -99.0)
			var surges := 0
			var got: Array = []
			h.aim_hold.start(way, "test")
			await _run(0.15)
			var t := 0.0
			while h.big.held() and t < 2.6:
				h.aim_hold.aim(way.rotated([0.12, 0.0, -0.12][int(t / 0.55) % 3]) if c == "tinkerer" else way, 0.6)
				t += await _tick()
				if float(h.last._heard.get("surge_wave", -99.0)) > heard:
					heard = h.last._heard["surge_wave"]
					surges += 1
			var at: Vector2 = h.big.spot()
			h.aim_hold.let_go()
			t = 0.0
			while t < 2.5:
				t += await _tick()
				if float(h.last._heard.get("surge_wave", -99.0)) > heard:
					heard = h.last._heard["surge_wave"]
					surges += 1
				for z in h.wakes.list:
					var kind: String = {"guarding": "ward", "binding": "snare"}.get(w, "-")
					if z["kind"] == kind and not z.has("seen_"):
						z["seen_"] = true
						var p := Vector2(z["x"], z["y"])
						got.append("%.1f s, %.1f from the start, %.1f from its spot, %.1f from him" % [t, p.distance_to(from), p.distance_to(at), p.distance_to(h.world)])
			if w == "surging":
				ok = ok and surges == 1
				said.append("surging: %d" % surges)
			else:
				ok = ok and got.size() >= 1
				said.append("%s: %d (%s)" % [w, got.size(), "; ".join(got.slice(0, 3))])
			h.loadout.behind[2][0] = null
			h.loadout.practice = false
			h.aim_hold.clear()
			for m in foes_:
				if is_instance_valid(m):
					m.world = Vector2(-50, -50)
					m.state = "sleep"
		_line(ok, "%s: behind %s: %s" % [Aimed.key_of(h), Aimed.says(h, "name"), " | ".join(said)])


func _wear(id: String) -> void:
	var L = M.loot
	var it: Dictionary = L.unique_piece(id)
	L.gear["ring1" if it["slot"] == "ring" else str(it["slot"])] = it
	L.derive()
	h.unhurt = true
	h.life = h.max_life
	await _tick()
	print("ITEM %s | %s | %s" % [id, it["name"], " / ".join(PackedStringArray(M._inv.does_of(it)))])


func _unwear() -> void:
	var L = M.loot
	for s in L.EQUIP:
		if L.gear[s] != null and L.gear[s].get("unique") != null:
			L.gear[s] = null
	L.derive()


## A swipe the way `way`; what it made, and where he is when it is over (or after `secs`).
func _roll_it(way: Vector2, secs := -1.0) -> String:
	var r0: int = h.roll.rolls
	h.auto_roll = h.world + way * 3.0
	var t := 0.0
	while h.roll.rolls == r0 and t < 1.2:
		t += await _tick()
	var kind: String = h.roll.last_kind if h.roll.rolls > r0 else "none"
	t = 0.0
	while h.roll.busy() and (secs < 0.0 or t < secs):
		t += await _tick()
	return kind if kind != "" else "roll"


## Struck at now by the first of the crowd: whether it hurt him.
func _hurts() -> bool:
	h.unhurt = false
	h.life = h.max_life
	h.hurt_by(20.0, "phys", [], {}, foes_[0] if not foes_.is_empty() else null)
	var hurt: bool = h.life < h.max_life
	h.life = h.max_life
	h.unhurt = true
	return hurt


func _away() -> void:
	for m in foes_:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"


func _items(c: String) -> void:
	_bare_floor()
	match c:
		"warrior":
			await _hero(c, ["thickskin", "rollthrust"])
			await _wear("brokenshackles")
			h.world += Vector2(8, 0)
			var kinds: Array = []
			var hurt := false
			for i in 4:
				var way := EAST * (1.0 if i % 2 == 0 else -1.0)
				if i == 2:
					crowd([Vector2(0, 5)])
					h.auto_roll = h.world + way * 3.0
					await _tick()
					await _tick()
					hurt = h.roll.bigger() and _hurts()
					while h.roll.busy():
						await _tick()
					kinds.append(h.roll.last_kind)
				else:
					kinds.append(await _roll_it(way))
			_line(kinds == ["rollthrust", "rollthrust", "rollthrust", "rollthrust"] and h.roll.waits.is_empty() and hurt, "Broken Shackles: four swipes in a row: %s, waits %s; struck in one he is hurt: %s" % [str(kinds), str(h.roll.waits), str(hurt)])
			h.talents = []
			h.talents_changed()
			_clear_waits()
			h.auto_roll = h.world + EAST * 3.0
			await _tick()
			await _tick()
			var plain_: bool = h.roll.busy() and not _hurts()
			while h.roll.busy():
				await _tick()
			h.aim_hold.start(EAST, "test")
			await _run(1.2)
			h.aim_hold.let_go()
			await _tick()
			await _tick()
			var big_: bool = h.big.st == "go" and not _hurts()
			await _run(1.0)
			var wait_: float = h._lunge_cd
			_line(plain_ and big_ and wait_ > 10.0, "Broken Shackles: the plain roll and the big move protect him as ever (%s, %s), and the big move waits (%.0f s left)" % [str(plain_), str(big_), wait_])
			_unwear()
			# PIROUETTE, WIDOWFALL: with the big moves
			for q in [["pivot", ["greatsword"]], ["pivot", ["greatsword", "gswhirlwind"]], ["widowfall", ["battleaxe"]]]:
				var with: Array = []
				for on in [false, true]:
					await _hero(c, q[1])
					_no_luck()
					if on:
						await _wear(q[0])
						_no_luck()
					h.world += Vector2(4, 0)
					# (beside where he lands, out of the big move's own way)
					crowd([Vector2(7.0, 1.6)] if q[0] == "pivot" else [Vector2(6.0, 1.95), Vector2(6.0, 0.5)])
					taps = maxf(1.0, h.avg_hit(0, 1.0))
					h.aim_hold.start(EAST, "test")
					await _run(2.6)
					h.aim_hold.let_go()
					await _run(1.2)
					with.append(lost())
					with.append(foes_.any(func(m): return m.bleed_t > 0.0))
					h.aim_hold.clear()
					_away()
				_line(float(with[0][0]) == 0.0 and float(with[2][0]) > 0.4 and (q[0] == "pivot" or (not with[1] and with[3])), "%s, %s: his big move without it %s (bleeding %s), with it %s (%s), in taps" % [q[0], q[1][-1], str(with[0]), str(with[1]), str(with[2]), str(with[3])])
				_unwear()
			# THE HOLLOW CROWN
			await _hero(c)
			await _wear("hollowcrown")
			h.wakes.list.clear()
			h.world += Vector2(5, 0)
			var at: Vector2 = h.world
			await _roll_it(EAST)
			await _roll_it(EAST)
			var snares: Array = h.wakes.list.filter(func(z): return z["kind"] == "snare")
			var left: float = float(h.roll.waits["snare"][0]) if h.roll.waits.has("snare") else -1.0
			h.wakes.list.clear()
			h.aim_hold.start(EAST, "test")
			await _run(1.2)
			h.aim_hold.let_go()
			await _run(1.0)
			h.aim_hold.clear()
			var by_big: int = h.wakes.list.filter(func(z): return z["kind"] == "snare").size()
			_clear_waits()
			h.world = at + Vector2(3, 0)
			h.roll.waits = {}
			h.world = at
			await _roll_it(EAST)
			crowd([at - h.world + Vector2(2.0, 0.0)])
			foes_[0].world = at
			await _run(0.2)
			var held: float = foes_[0].bind_t
			_line(snares.size() == 1 and Vector2(snares[0]["x"], snares[0]["y"]).distance_to(at) < 0.05 and left > 1.5 and held > 1.5 and by_big == 0, "The Hollow Crown: two rolls, %d Snare, where the first began; the next in %.1f s; who walks onto it is held (%.1f s left); his big move leaves %d" % [snares.size(), left, held, by_big])
			_away()
			_unwear()
			# THE GHOSTWRITER
			h.loadout.practice = true
			h.loadout.set_level(10, true)
			h.loadout.front[0][0] = "fire"
			await _wear("ghostwriter")
			h.loadout.refresh()
			_line(str(h.loadout.r(2)["element"]) == "fire", "The Ghostwriter: Flame in front of his tap, and the big move is %s" % h.loadout.r(2)["element"])
			h.loadout.front[0][0] = null
			h.loadout.practice = false
			_unwear()
		"mage":
			await _hero(c)
			await _wear("shortway")
			h.world += Vector2(10, 0)
			var secs: float = h.uniques.ut["shortWay"]["secs"]
			var a: Vector2 = h.world
			var k1 := await _roll_it(EAST)
			var far: float = h.world.distance_to(a)
			await _run(0.6)
			var left0: float = h.roll.waits["warp"][0]
			var k2 := await _roll_it(EAST)
			var off: float = h.world.distance_to(a)
			var k3 := await _roll_it(EAST)
			var left1: float = h.roll.waits["warp"][0]
			_line(k1 == "warp" and far > 5.7 and k2 == "warp" and off < 0.3 and k3 == "roll" and left1 < left0, "Shortcut (%.1f s): %s of %.1f tiles, 0.6 s later %s to %.2f from where she began, then a %s; the wait went on (%.1f, then %.1f)" % [secs, k1, far, k2, off, k3, left0, left1])
			h.roll.waits = {}
			a = h.world
			await _roll_it(-EAST)
			await _run(secs + 0.2)
			_line(await _roll_it(EAST) == "roll", "Shortcut: %.1f s after it a swipe is the plain roll" % (secs + 0.2))
			h.talents = ["stormwarp", "rollblink"]
			h.talents_changed()
			h.roll.waits = {}
			h.world = a
			var got: Array = [await _roll_it(EAST), snappedf(h.world.distance_to(a), 0.1), await _roll_it(EAST), snappedf(h.world.distance_to(a), 0.1), await _roll_it(EAST), snappedf(h.world.distance_to(a), 0.1), await _roll_it(EAST), snappedf(h.world.distance_to(a), 0.1), await _roll_it(EAST)]
			_line(got[0] == "warp" and got[3] < 0.3 and got[4] == "warp" and got[5] > 5.0 and got[7] < 0.3 and got[8] == "roll", "Shortcut with Blink: out, back, out, back, and then a roll: %s" % str(got))
			_unwear()
		"tinkerer":
			await _hero(c)
			await _wear("towline")
			h.world += Vector2(6, 0)
			var K = h.kit
			h.mana = h.max_mana
			K.golems = []
			K._whistle_or_send() if K.has_method("_whistle_or_send") else K._plant(1, h.world + Vector2(1.2, 0.8), 1.0)
			await _run(1.5)
			var gold0: int = M.loot.gold
			var up: Array = K._up()
			var g0 := Vector2(up[0]["x"], up[0]["y"]) if not up.is_empty() else Vector2.ZERO
			crowd([Vector2(6.0, 1.6)])
			taps = maxf(1.0, h.avg_hit(0, 1.0))
			var kind := await _roll_it(EAST)
			await _run(0.9)
			up = K._up()
			var g1 := Vector2(up[0]["x"], up[0]["y"]) if not up.is_empty() else Vector2.INF
			_line(kind == "rocket" and g1.distance_to(h.world) < 3.0 and g1.distance_to(g0) > 3.0 and lost()[0] > 0.0 and h.roll.waits.has("rocket"), "The Tow Line: a %s; the Golem %.1f tiles on, %.1f from her; who stands there lost %s taps; the wait %s" % [kind, g1.distance_to(g0), g1.distance_to(h.world), str(lost()), str(h.roll.waits)])
			_away()
			_unwear()
			h.talents = ["bombsaway", "rollbomb"]
			h.talents_changed()
			await _wear("companyscrip")
			h.roll.waits = {}
			M.loot.gold = 5000
			var k2: Array = [await _roll_it(-EAST), await _roll_it(EAST), await _roll_it(-EAST)]
			var paid: int = 5000 - M.loot.gold
			var none: bool = h.roll.waits.is_empty()
			M.loot.gold = 0
			k2.append(await _roll_it(EAST))
			k2.append(await _roll_it(EAST))
			_line(k2 == ["rocket", "rocket", "rocket", "rocket", "roll"] and none and paid > 0, "The Company Scrip: three in a row for %d gold and no wait; without gold one, and then a roll: %s" % [paid, str(k2)])
			M.loot.gold = gold0
			_unwear()
			h.talents = []
			h.talents_changed()
			await _wear("companyscrip")
			_line(await _roll_it(EAST) == "roll", "The Company Scrip gives no Rocket Jump by itself")
			# (her hold: sent, and at once again)
			M.loot.gold = 5000
			K = h.kit
			crowd([Vector2(3.0, 0.0)])
			var sent: Array = []
			for i in 3:
				var g1_: int = M.loot.gold
				var u0: int = h.uses[1]
				h.auto_whirl = true
				await _run(0.5)
				h.auto_whirl = false
				await _run(0.4)
				sent.append([h.uses[1] - u0, g1_ - M.loot.gold, snappedf(K.cd[1], 0.1)])
			_line(sent.all(func(q): return q[0] >= 1 and q[1] > 0 and q[2] <= 0.0), "The Company Scrip: her hold (%s) three times in a row, [uses, gold, its wait after]: %s" % [Words.skill(h.loadout.id(1))["name"], str(sent)])
			M.loot.gold = gold0
			_away()
			_unwear()
		"warlock":
			await _hero(c)
			await _wear("clovenboots")
			h.world += Vector2(8, 0)
			var man := await _roll_it(EAST)
			h.kit._become("demon")
			h.kit.pact = h.kit.W["pact"]["full"]
			var kinds: Array = []
			for i in 4:
				kinds.append(await _roll_it(EAST * (1.0 if i % 2 == 0 else -1.0)))
			_line(man == "roll" and kinds == ["shadow", "shadow", "shadow", "shadow"] and h.roll.waits.is_empty(), "The Cloven Boots: as a man a %s; as the demon %s, waits %s" % [man, str(kinds), str(h.roll.waits)])
			h.kit._become("man")
			_unwear()
		"demon":
			await _hero(c)
			await _wear("clovenboots")
			h.world += Vector2(8, 0)
			var kinds: Array = []
			for i in 4:
				kinds.append(await _roll_it(EAST * (1.0 if i % 2 == 0 else -1.0)))
			var drops: bool = false
			for i in 400:
				var got = M.loot.make_pool_unique("boots")
				drops = drops or got != null and got.get("unique") == "clovenboots"
			_line(kinds == ["shadow", "shadow", "shadow", "shadow"] and h.roll.waits.is_empty() and drops, "The Cloven Boots, the Demon: no stone taken, %s, waits %s; he can find them: %s" % [str(kinds), str(h.roll.waits), str(drops)])
			_unwear()
			h.auto_roll = h.world + EAST * 3.0
			_line(await _roll_it(EAST) == "roll", "taken off, his roll is a roll")
		"brawler":
			await _hero(c)
			await _wear("sprungheels")
			h.world += Vector2(4, 0)
			var a: Vector2 = h.world
			var r0: int = h.roll.rolls
			await _roll_it(EAST, 0.3)
			var mid: float = h.world.distance_to(a)
			h.auto_roll = h.world + EAST * 3.0
			await _tick()
			await _tick()
			var again: bool = h.roll.busy() and h.roll.mv.has("again")
			var t := 0.3
			h.auto_roll = h.world + EAST * 3.0
			while h.roll.busy() and h.roll.rolls < r0 + 3:
				t += await _tick()
			var far: float = h.world.distance_to(a)
			var third: String = h.roll.last_kind
			await _run(0.7)
			_line(again and h.roll.rolls == r0 + 3 and third == "" and far > mid + 4.5 and h.roll.waits.has("jump"), "Springheel: jumped again at %.1f tiles, down %.1f from where he began after %.2f s; the third swipe a %s; waits %s" % [mid, far, t, third if third != "" else "roll", str(h.roll.waits)])
			_unwear()
			for with in [[], ["vlightfeet"]]:
				await _hero(c, with)
				await _wear("lastround")
				h.world += Vector2(8, 0)
				var first := await _roll_it(EAST)
				var w0: Dictionary = h.roll.waits.duplicate(true)
				crowd([Vector2(1.2, 0.1)])
				await _run(0.3)
				var row: Array = []
				# (three taps, and the swipe with the third blow just gone)
				var life0: float = foes_[0].life
				for i in 3:
					foes_[0].world = h.world + Vector2(1.2, 0.1)
					h.kit._press("tap")
					await _run(0.1)
				t = 0.0
				while not h.roll.combo_over() and t < 3.0:
					foes_[0].world = h.world + h.face * 1.2
					t += await _tick()
				await _run(0.25)
				var struck: float = life0 - foes_[0].life
				row.append(await _roll_it(-EAST))
				row.append(await _roll_it(EAST))
				_line(first == ("jump" if with.size() else "roll") and row[0] == "jump" and row[1] == "roll" and struck > 0.0, "The Last Round, %s: with no combo a swipe is a %s (waits %s); straight after its last hit a %s, and then a %s; waits %s" % ["with Light Feet" if with.size() else "without Light Feet", first, str(w0), row[0], row[1], str(h.roll.waits)])
				_away()
				_unwear()
		"ranger":
			await _hero(c)
			await _wear("hairtrigger")
			h.world += Vector2(5, 0)
			var K = h.kit
			K.traps.clear()
			var at: Vector2 = h.world
			await _roll_it(EAST)
			await _roll_it(EAST)
			var lying: int = K.traps.size()
			var there: Vector2 = Vector2(K.traps[0]["x"], K.traps[0]["y"]) if lying > 0 else Vector2.INF
			crowd([at - h.world + Vector2(-2.4, 0.0)])
			taps = maxf(1.0, h.avg_hit(0, 1.0))
			var n0: int = h.uniques.told.size()
			h.auto_attack = true
			var t := 0.0
			var off := false
			while t < 2.0 and not off:
				foes_[0].world = at + Vector2(-2.4, 0.0)
				await _tick()
				t += 1.0 / 30.0
				off = h.uniques.told.slice(n0).any(func(e): return e["id"] == "hairtrigger")
			h.auto_attack = false
			_line(lying == 1 and there.distance_to(at) < 0.1 and off, "The Hair Trigger: two rolls, %d trap, where the first began (%.2f off); an arrow over it sets it off after %.2f s: %s" % [lying, there.distance_to(at), t, str(off)])
			_away()
			_unwear()
		_:
			await _hero(c)
			await _wear("hollowcrown")
			h.wakes.list.clear()
			h.world += Vector2(5, 0)
			await _roll_it(EAST)
			_line(h.wakes.list.filter(func(z): return z["kind"] == "snare").size() == 1, "%s, The Hollow Crown: his roll leaves a Snare" % c)
			_unwear()


## `--frpart=told --of=warrior --tofloor=9 --kinds=deer,drowned`: every blow a kind has is told to a roll it finds him in: he stands before it, rolling without end, for 24 seconds, and what it
## does is counted: how often a blow went by him, and whether one hurt him. (`--kinds=all`: every kind of that floor, `--skip=bat,archer` but those; `--secs=12`; `--away=3.4`: so far off he starts)
func _told(c: String) -> void:
	if M._arg("tofloor") != "":
		RenderingServer.render_loop_enabled = true
		M.set_class(c, true)
		M.loot.level = 30
		await M.go_to("floor" + M._arg("tofloor"), "down")
		await M._wait(1.5)
		RenderingServer.render_loop_enabled = false
	_bare_floor()
	await _hero(c)
	var at: Vector2 = h.world + Vector2(12, 0)
	M.PortalRun.gateless = true
	var kinds: Array = Array(M._arg("kinds").split(","))
	if kinds == ["all"]:
		kinds = M._monsters.list.filter(func(q): return is_instance_valid(q) and not q.dead).reduce(func(o, q): o[q.kind] = 1; return o, {}).keys()
		kinds = kinds.filter(func(k): return not M._arg("skip").split(",").has(k))
	for kind in kinds:
		h.world = at
		var m = null
		for q in M._monsters.list:
			if is_instance_valid(q) and not q.dead and q.kind == kind:
				m = q
				break
		if m == null:
			m = M._monsters.call_up(kind, at + Vector2(1.8, 0), 900, Vector2(-1, 0))
		if m == null:
			print("TOLD %s: not to be had on this floor; there are: %s" % [kind, str(M._monsters.list.filter(func(q): return is_instance_valid(q)).reduce(func(o, q): o[q.kind] = 1; return o, {}).keys())])
			continue
		m.world = at + Vector2(float(M._arg("away")) if M._arg("away") != "" else 1.8, 0)
		m.elite = false
		m.max_life = 1e7
		m.life = 1e7
		h.unhurt = false
		h.life = h.max_life
		M._monsters.wake(m)
		var k0: int = h.roll.through
		var acts := {}
		var by := {}
		var hurt := 0
		var t := 0.0
		while t < (float(M._arg("secs")) if M._arg("secs") != "" else 24.0):
			# (not a roll that goes anywhere: the state of one, its first moment over and over)
			h.roll.mv = {"kind": "", "from": at, "to": at, "t": 0.0, "dur": 9.0, "up": 0.1, "safe": 9.0, "dir": Vector2(1, 0), "hit": [], "struck": false, "past": {}, "landed": false, "kit": h.kit}
			h._invuln = 0.2
			h.world = at
			h.held = 0.0
			h.frozen_t = 0.0
			var was: int = h.roll.through
			t += await _tick()
			var what: String = str(m.act["id"]) if m.get("act") is Dictionary and (m.act as Dictionary).has("id") else str(m.state)
			acts[what] = int(acts.get(what, 0)) + 1
			if h.roll.through > was:
				by[what] = int(by.get(what, 0)) + h.roll.through - was
			if h.life < h.max_life:
				hurt += 1
				h.life = h.max_life
		h.roll.stop()
		_line(h.roll.through > k0 and hurt == 0, "%s: %d blows went by him in his roll (%s), %d hurt him; what it was at: %s" % [kind, h.roll.through - k0, str(by), hurt, str(acts.keys())])
		m.world = Vector2(-50, -50)
		m.state = "sleep"
		await _run(0.2)


## `--frpart=shackles`: BROKEN SHACKLES, what no cooldown makes of each bigger roll: the harm a second of one who only taps and of one who only rolls, back and forth through them,
## against one enemy and against eight; and how fast he goes with it, rolling on and on, against his run.
const WITH := {"warrior": "rollthrust", "mage": "stormwarp", "tinkerer": "rollbomb", "demon": "dmpursuit", "warlock": "rollshadow", "brawler": "vlightfeet", "assassin": "asthrough", "cannoneer": "cnkick", "cleric": "clpush"}
func _shackles(c: String) -> void:
	if not WITH.has(c):
		return
	_bare_floor()
	var said: Array = []
	for many in [1, 8]:
		for how in ["tapping", "rolling"]:
			await _hero(c, [WITH[c]])
			await _wear("brokenshackles")
			_no_luck()
			h.unhurt = true
			h.world += Vector2(8, 0)
			var mid: Vector2 = h.world + Vector2(1.4, 0)
			crowd([Vector2(1.4, 0.0), Vector2(1.6, -0.7), Vector2(2.2, 0.4), Vector2(2.6, -0.4), Vector2(3.0, 0.5), Vector2(3.4, 0.0), Vector2(2.0, 0.9), Vector2(2.8, -0.9)].slice(0, many))
			var stood: Array = foes_.map(func(m): return m.world)
			var t := 0.0
			while t < 8.0:
				for i in foes_.size():
					foes_[i].world = stood[i]
					foes_[i].stun_t = 0.0
				h.mana = h.max_mana
				h.auto_attack = how == "tapping"
				if how == "rolling" and not h.roll.busy():
					# (so that whoever stands in the middle is met, whatever the roll's length)
					h.auto_roll = h.world + (mid + Vector2(1.1, 0) * float(many > 1) - h.world).normalized() * 3.0
				t += await _tick()
			h.auto_attack = false
			said.append(foes_.reduce(func(a, m): return a + 1000000.0 - m.life, 0.0) / t)
			_away()
			await _run(1.0)
	h.world = Vector2(4.5, h.map.h / 2 + 0.5)
	h.roll.stop()
	h.kit.roll_breaks() if h.kit != null else null
	var from: Vector2 = h.world
	var secs := 0.0
	while h.world.x < from.x + 28.0 and secs < 6.0:
		if not h.roll.busy():
			h.auto_roll = h.world + EAST * 3.0
		secs += await _tick()
	_line(true, "%s, %s with no cooldown: one enemy, tapping %.0f a second and only rolling %.0f (%.0f of 100); eight, %.0f and %.0f (%.0f of 100); on and on he goes %.1f tiles a second, running %.1f" % [c, WITH[c], said[0], said[1], 100.0 * said[1] / maxf(1.0, said[0]),
		said[2], said[3], 100.0 * said[3] / maxf(1.0, said[2]), h.world.distance_to(from) / secs, h.walk_pace()])
	_unwear()


## `--frpart=round --of=brawler`: THE LAST ROUND, a Jump each time he may have one for nothing, over the one enemy and back, and his combos between; without Fire Starter and with it
## (then his first hit after a Jump is the last of a combo, and the next Jump is free again): the harm a second against his tapping alone, and how much of it nothing can touch him.
func _round(c: String) -> void:
	_bare_floor()
	var said: Array = []
	for q in [["tapping", ["vlightfeet"]], ["with The Last Round", ["vlightfeet"]], ["and Fire Starter", ["vlightfeet", "vfirestarter"]]]:
		await _hero(c, q[1])
		await _wear("lastround")
		_no_luck()
		h.unhurt = true
		h.world += Vector2(8, 0)
		crowd([Vector2(1.3, 0.0)])
		var stood: Vector2 = foes_[0].world
		var t := 0.0
		var safe := 0.0
		var r0: int = h.roll.rolls
		while t < 12.0:
			foes_[0].world = stood
			foes_[0].stun_t = 0.0
			h.mana = h.max_mana
			var off: Vector2 = stood - h.world
			h.auto_attack = not h.roll.busy() and (q[0] == "tapping" or not h.kit.r5_done)
			h.auto_dir = Iso.to_screen(off.x, off.y).normalized() if off.length() > 1.5 and not h.roll.busy() else Vector2.ZERO
			if q[0] != "tapping" and not h.roll.busy() and h.roll.combo_over() and (h.kit.mv.is_empty() or float(h.kit.mv.get("f", 0.0)) > 14.0):
				# (over him and down beside him)
				h.auto_roll = h.world + off.normalized() * 3.0
			var dt := await _tick()
			safe += minf(dt, h._invuln)
			t += dt
		h.auto_attack = false
		h.auto_dir = Vector2.ZERO
		said.append("%s %.0f a second, %d jumps, untouched %.0f of 100" % [q[0], (1000000.0 - foes_[0].life) / t, h.roll.rolls - r0, 100.0 * safe / t])
		_away()
		await _run(1.0)
		_unwear()
	_line(true, "%s, 12 s at one enemy: %s" % [c, "; ".join(said)])


## `--frpart=bigitems --of=warrior`: his big moves with Pirouette, with Widowfall, and with Surging and Guarding behind them, a strip each from when they are let go.
func _bigitems(c: String) -> void:
	for q in [["pirouette", ["greatsword"], "pivot"], ["widowfall", ["battleaxe"], "widowfall"], ["surging_guarding", ["greatsword"], ""]]:
		await _hero(c, q[1], false)
		h.unhurt = true
		if q[2] != "":
			await _wear(q[2])
		else:
			h.loadout.practice = true
			h.loadout.set_level(10, true)
			h.loadout.behind[2][0] = "surging"
			if h.loadout.behind[2].size() > 1:
				h.loadout.behind[2][1] = "guarding"
			h.loadout.refresh()
		var way: Vector2 = WAYS["across"]
		var spot: Vector2 = h.world
		h.world = _back(spot, way, 3.0)
		var side := way.orthogonal()
		crowd([way * 2.0, way * 3.2 + side * 0.4, way * 6.0 + side * 1.4, way * 6.4 - side * 1.2, way * 7.6 + side * 0.4, side * 1.4])
		h.aim_hold.start(way, "test")
		await _run(2.6)
		h.aim_hold.let_go()
		for f in 48:
			if f % 2 == 0:
				await _shot(Vector2i(300, 230))
			else:
				await M.get_tree().process_frame
		_lay_strip("%s_big_%s" % [c, q[0]], 6)
		h.aim_hold.clear()
		_away()
		if q[2] != "":
			_unwear()
		else:
			h.loadout.behind[2][0] = null
			if h.loadout.behind[2].size() > 1:
				h.loadout.behind[2][1] = null
			h.loadout.practice = false
			h.loadout.refresh()
		h.world = spot
		await _run(0.6)
	_line(true, "%s: his big moves with the items and the words" % c)


## `--frpart=sounds --of=<the new six>`: what is played for his plain roll and for what his stone makes of it: [sound, seconds after the swipe].
const OWN := {"necromancer": [["nc_roll"], ["ncswap"], []], "assassin": [["as_roll"], ["asthrough", "asshadow"], ["as_dash", "as_gone"]], "cannoneer": [["cn_roll"], ["cnkick"], ["cn_leap", "cn_belly"]],
	"gladiator": [["gl_roll"], ["glside"], ["gl_sidestep"]], "cleric": [["cl_roll"], ["clpush"], ["cl_rush"]], "spellslinger": [["ss_roll"], ["ssload"], []]}
func _sounds(c: String) -> void:
	_bare_floor()
	var said: Array = []
	var ok := true
	for k in 2:
		await _hero(c, OWN[c][1] if k == 1 else [])
		h.world += Vector2(6, 0)
		crowd([Vector2(1.5, 0.3)])
		h.kit.sounds.clear()
		var heard: Array = []
		var last: String = ""
		h.auto_roll = h.world + EAST * 3.0
		var t := 0.0
		while t < 1.1:
			var asked: int = h.sfx.asked
			t += await _tick()
			# (struck at in it, for Gone)
			if c == "assassin" and k == 1 and t > 0.09 and t < 0.13:
				h.unhurt = false
				h.hurt_by(20.0, "phys", [], {}, foes_[0])
				h.unhurt = true
			if h.sfx.asked > asked and h.sfx.last_player != null and h.sfx.last_player.stream != null:
				var n_: String = h.sfx.last_player.stream.resource_path.get_file().get_basename()
				heard.append([n_, snappedf(t, 0.01)])
		var names: Array = heard.map(func(q): return str(q[0]).rstrip("0123456789").trim_suffix("_"))
		for want_ in OWN[c][0] if k == 0 else OWN[c][2]:
			ok = ok and names.has(want_)
		said.append("%s %s" % ["plain" if k == 0 else str(OWN[c][1]), str(heard)])
		_away()
	_line(ok, "%s: %s" % [c, " | ".join(said)])
