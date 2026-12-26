## A BUZZ WHEN HE IS HIT, CHECKED (--only=hitbuzz; hit_buzz.gd, hero.gd hurt_by, title.gd's options), a line a step (OK or
## WRONG), the buzzes caught (HitBuzz.sink) in place of the phone's, in two runs of the game as if the app were started again:
##   A blow on him asks for a buzz; a harder blow a longer, stronger one; a quarter of his life the most. A crowd's blows within
##   0.15 s: one buzz (a harder one inside it buzzes again). A blow of nothing, or on him fallen: none.
##   THE OPTIONS: VIBRATION: ON (pictured); pressed, OFF: a blow then buzzes nothing; kept in the device's settings file.
##   STARTED AGAIN: OFF read back as the game starts. Then the file put back as a fresh one, and the sum, HIT BUZZ.
extends RefCounted

const HitBuzz := preload("res://scripts/hit_buzz.gd")
const AudioOpts := preload("res://scripts/audio_opts.gd")

static var stage := 0
static var n := 0
static var bad: Array = []
static var calls: Array = []

var M
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HITBUZZ %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


static func _caught(ms: int, amp: float) -> void:
	calls.append([ms, amp])


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	HitBuzz.sink = Callable(get_script(), "_caught")
	HitBuzz.tails = false
	await _frames(10)
	if stage == 1:
		_again()
		return
	n = 0
	bad = []
	HitBuzz.on = true
	# A BLOW ON HIM (the hero's own way: hurt, before his armour)
	calls = []
	HitBuzz.reset()
	var life0: float = hero.life
	hero._invuln = 0.0
	hero.unhurt = false
	hero.hurt(5.0, true)
	_line(hero.life < life0 and calls.size() == 1, "a blow on him (%.0f of %.0f life): a buzz %s" % [life0 - hero.life, hero.max_life, str(calls)])
	# HARDER, STRONGER
	calls = []
	HitBuzz.reset()
	HitBuzz.hit(2.0, 100.0, true, 1000)
	HitBuzz.hit(12.0, 100.0, true, 2000)
	HitBuzz.hit(25.0, 100.0, true, 3000)
	HitBuzz.hit(80.0, 100.0, true, 4000)
	var grows: bool = calls.size() == 4 and calls[0][0] < calls[1][0] and calls[1][0] < calls[2][0] and calls[0][1] < calls[1][1] and calls[1][1] < calls[2][1]
	_line(grows and calls[2] == calls[3] and calls[3][0] == HitBuzz.MS_HI and is_equal_approx(calls[3][1], 1.0) and calls[0][0] >= 15 and calls[0][1] >= 0.3, "a harder blow, a longer, stronger buzz; a quarter of his life the most (110 ms, 1.0): %s" % str(calls))
	# WHAT LANDS HARD (hero.gd kick): a small shot not, a belly flop, a greater one more; what goes on shaking, once
	calls = []
	HitBuzz.reset()
	HitBuzz.thump(2.0, 0.0, 5000)
	var small := calls.size()
	HitBuzz.thump(6.0, 0.0, 6000)
	HitBuzz.thump(9.0, 0.0, 7000)
	HitBuzz.thump(9.0, 8.8, 8000)
	_line(small == 0 and calls.size() == 2 and calls[0][0] >= 60 and calls[1][0] > calls[0][0] and calls[1][1] > calls[0][1], "a kick of 2: none; 6, a belly flop; 9; a shaking that goes on: no more: %s" % str(calls))
	calls = []
	HitBuzz.reset()
	hero.kick(6.0)
	_line(calls.size() == 1, "the hero's own kick of 6 buzzes: %s" % str(calls))
	# THE SECOND BUZZ of a hard one, softer, after it
	calls = []
	HitBuzz.reset()
	HitBuzz.tails = true
	HitBuzz.hit(40.0, 100.0, true, 9000)
	await M.get_tree().create_timer(0.6, true, false, true).timeout
	HitBuzz.tails = false
	_line(calls.size() == 2 and calls[1][1] < calls[0][1], "a hard blow rolls out: %s" % str(calls))
	# A CROWD
	calls = []
	HitBuzz.reset()
	for i in 6:
		HitBuzz.hit(5.0, 100.0, true, 10000 + i * 20)
	var crowd := calls.size()
	HitBuzz.hit(5.0, 100.0, true, 10000 + 160)
	_line(crowd == 1 and calls.size() == 2, "six blows within 0.15 s: one buzz (%d); one 0.16 s after the first: another (%d)" % [crowd, calls.size()])
	calls = []
	HitBuzz.reset()
	HitBuzz.hit(3.0, 100.0, true, 20000)
	HitBuzz.hit(30.0, 100.0, true, 20050)
	HitBuzz.hit(10.0, 100.0, true, 20100)
	_line(calls.size() == 2 and calls[1][1] > calls[0][1], "inside the window, a harder blow buzzes again, a softer one not: %s" % str(calls))
	# NOTHING, FALLEN
	calls = []
	HitBuzz.reset()
	HitBuzz.hit(0.0, 100.0, true, 30000)
	HitBuzz.hit(20.0, 100.0, false, 31000)
	_line(calls.is_empty(), "a blow of nothing, a blow on him fallen: no buzz")
	# THE OPTIONS
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _frames(3)
	ts._pressed("options")
	await _frames(3)
	var labels: Array = ts._items().map(func(m): return m[1])
	_line(labels.has("VIBRATION: ON"), "the options: VIBRATION: ON, on by default (%s)" % ", ".join(labels))
	if dir != "":
		await M._snap(dir + "/options.png")
	ts._pressed("vibrate")
	await _frames(2)
	labels = ts._items().map(func(m): return m[1])
	calls = []
	HitBuzz.reset()
	life0 = hero.life
	hero._invuln = 0.0
	hero.unhurt = false
	hero.hurt(5.0, true)
	HitBuzz.hit(30.0, 100.0, true, 40000)
	_line(not HitBuzz.on and labels.has("VIBRATION: OFF") and calls.is_empty() and hero.life < life0, "pressed: VIBRATION: OFF; a blow then buzzes nothing (%s)" % str(calls))
	var cf := ConfigFile.new()
	_line(cf.load(AudioOpts.KEEP) == OK and cf.get_value("vibration", "on", true) == false, "kept in %s, section vibration: on = %s" % [AudioOpts.KEEP, str(cf.get_value("vibration", "on", "-"))])
	# STARTED AGAIN (on put back first, so that only the file can make it off)
	HitBuzz.on = true
	stage = 1
	M.get_tree().reload_current_scene()


func _again() -> void:
	_line(not HitBuzz.on, "started again: VIBRATION: OFF read back as the game starts")
	calls = []
	HitBuzz.reset()
	HitBuzz.hit(30.0, 100.0, true, 50000)
	_line(calls.is_empty(), "and a blow buzzes nothing")
	var cf := ConfigFile.new()
	if cf.load(AudioOpts.KEEP) == OK and cf.has_section("vibration"):
		cf.erase_section("vibration")
		cf.save(AudioOpts.KEEP)
	AudioOpts.restore()
	_line(HitBuzz.on, "nothing kept: on again")
	print("HIT BUZZ: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()
