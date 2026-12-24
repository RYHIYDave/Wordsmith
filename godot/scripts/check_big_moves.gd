## EVERY HERO'S BIG MOVE, CHECKED AND LOOKED AT (heroes/big/*.gd; `--only=bigmoves --swipeholdall=1 --shots=<dir>`; `--of=<key>,<key>`: only those): each made by a hold of the check's in a
## crowd that cannot die: how far, how many, how hard against his tap, its wait; and <dir>/<key>.png, its moments side by side. A line a step (MOVE nn OK or WRONG).
extends "res://scripts/check_big.gd"

const CASES := {
	"warrior": ["warrior", ["greatsword"]], "warrior_axe": ["warrior", ["battleaxe"]], "warrior_hammer": ["warrior", ["warhammer"]], "ranger": ["ranger", []], "mage": ["mage", []],
	"warlock": ["warlock", []], "demon": ["demon", []], "tinkerer": ["tinkerer", []], "brawler": ["brawler", []],
}
const CROP := Vector2i(420, 300)
var sheet: Array = []
var foes_: Array = []
var taps := 1.0


func _move(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MOVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func crowd(spots: Array) -> void:
	var free: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.elite)
	foes_ = []
	for i in mini(spots.size(), free.size()):
		var m = free[i]
		m.world = h.world + spots[i]
		m.seen = true
		m.state = "chase"
		m.speed = 0.0
		m.max_life = 1000000.0
		m.life = 1000000.0
		m.thrown = {}
		m.stun_t = 0.0
		foes_.append(m)


## What each has lost, in taps of his.
func lost() -> Array:
	return foes_.map(func(m): return snappedf((1000000.0 - m.life) / taps, 0.1) if is_instance_valid(m) else -1.0)


func snap() -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var mid := Vector2i(img.get_width() / 2, img.get_height() / 2)
	sheet.append(img.get_region(Rect2i(mid - CROP / 2 + Vector2i(70, 0), CROP)))


func lay(name: String) -> void:
	if sheet.is_empty():
		return
	var cols := 4
	var out := Image.create(CROP.x * cols, CROP.y * ceili(sheet.size() / float(cols)), false, sheet[0].get_format())
	for i in sheet.size():
		out.blit_rect(sheet[i], Rect2i(Vector2i.ZERO, CROP), Vector2i(i % cols, i / cols) * CROP)
	out.save_png("%s/%s.png" % [dir, name])
	sheet = []


func till(secs: float) -> void:
	var t0: float = h.big.t
	while h.big.held() and h.big.t < secs:
		await M.get_tree().process_frame


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	var of: PackedStringArray = M._arg("of").split(",") if M._arg("of") != "" else PackedStringArray(CASES.keys())
	for key in of:
		await ready(CASES[key][0], CASES[key][1])
		await _run(0.3)
		taps = maxf(1.0, h.avg_hit(0, 1.0))
		_move(Aimed.key_of(h) == key and Aimed.has_move(h), "%s: %s" % [key, Aimed.says(h, "name")])
		var way := Vector2(1, 0)
		crowd([Vector2(2.0, 0.1), Vector2(2.6, -0.5), Vector2(3.2, 0.4), Vector2(4.2, 0.1), Vector2(5.0, -0.3), Vector2(5.4, 0.5)])
		var from: Vector2 = h.world
		h.aim_hold.start(way, "test")
		await _run(0.15)
		h.aim_hold.aim(way, 0.6)
		await snap()
		if str(h.big.D["kind"]) == "charge":
			if key == "tinkerer":
				for a in [0.12, 0.0, -0.12]:
					h.aim_hold.aim(way.rotated(a))
					await _run(0.55)
				await snap()
			else:
				for s in [0.9, 1.7, 2.45]:
					await till(s)
					await snap()
			var at: Vector2 = h.big.spot()
			h.aim_hold.let_go()
			for i in 12:
				await M.get_tree().process_frame
				if i > 0:
					await M.get_tree().process_frame
				await snap()
			await _run(0.8)
			_move(h.world.distance_to(from) < 7.2, "it went to %s, he stands %.1f from where he began" % [str((at - from).snapped(Vector2(0.1, 0.1))), h.world.distance_to(from)])
		else:
			for i in 10:
				await _run(0.2)
				await snap()
			h.aim_hold.let_go()
			for i in 5:
				await _run(0.1)
				await snap()
			await _run(0.5)
			_move(true, "he went %.1f tiles in it" % h.world.distance_to(from))
		var l := lost()
		_move(l.any(func(x): return x > 0.0), "each lost, in taps: %s" % str(l))
		var cd_: float = h._lunge_cd if h.kit == null else h.kit.cd[2]
		var want: float = h.big.D["cooldown"]
		_move(cd_ > want - 4.0 and cd_ <= want, "its wait %d s (%.1f left)" % [int(want), cd_])
		lay(key)
		h.aim_hold.clear()
	print("MOVES DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])
