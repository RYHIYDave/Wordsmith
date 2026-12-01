## THE CHAINED ONE'S LIFE WITH BOSS_FEAR ON, CHECKED (boss_fear.gd "chained" "life" 0.6, laid as he is made: monster.gd setup).
## `--only=bossfearlife`: floor 3 laid in the story (normal), in hardcore and as an endless level at two depths (DELVE DEEPER's
## depth 1 and 2, the floor's own monsters as strong as their depth: main.gd endless_strength), the switch on and then off; his
## life read as laid, against the floor's file (assets/floor3/monsters.json, left at 2025: the multiplier does it) times the
## level's boss strength times 0.6, rounded as monster.gd rounds. And the Headsman (floor 2, not in the FEAR table) as his file
## has him, switch on.
## One line each, BOSSFEARLIFE, and the sum.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Fear := preload("res://scripts/boss_fear.gd")

var M
var h
var n := 0
var bad: Array = []


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var was: bool = Fear.BOSS_FEAR
	var file3 := _file_life(3, "chained")
	var file2 := _file_life(2, "headsman")
	print("BOSSFEARLIFE the floors' files: the Chained One %d (floor 3), the Headsman %d (floor 2)" % [file3, file2])
	_line(file3 == 2025, "floor 3's file has the Chained One at %d (2025 asked: the file is left as it was)" % file3)
	for on in [true, false]:
		Fear.BOSS_FEAR = on
		var k: float = float(Fear.TABLE["chained"]["life"]) if on else 1.0
		for mode in [["story", "normal", 0], ["hardcore", "hardcore", 0], ["endless, depth 1", "normal", 1], ["endless, depth 2", "normal", 2]]:
			var got := await _lay(3, str(mode[1]), int(mode[2]))
			var s := 1.0
			if int(mode[2]) > 0:
				s = float(M.endless_strength(3)["boss"])
			var want := maxf(1.0, roundf(maxf(1.0, roundf(float(file3) * s)) * k))
			_line(got == want, "switch %s, %s: the Chained One's life %d (%d asked%s)" % ["ON" if on else "OFF", mode[0], got, want,
				", 1215 the story's" if on and int(mode[2]) == 0 else ""])
	Fear.BOSS_FEAR = true
	var hs := await _lay(2, "normal", 0)
	_line(hs == float(file2), "switch ON, story: the Headsman's life %d (%d asked: not in the FEAR table, as his file has him)" % [hs, file2])
	Fear.BOSS_FEAR = was
	M.in_endless = false
	M.endless = 0
	M.delve = 1
	M.hero_mode = "normal"
	print("BOSSFEARLIFE: %d checks, %d wrong %s" % [n, bad.size(), bad])


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BOSSFEARLIFE %2d %s %s" % [n, "right" if ok else "WRONG", what])


static func _file_life(f: int, kind: String) -> int:
	var d = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor%d/monsters.json" % f))
	for m in d["monsters"]:
		if m["boss"] and str(m["kind"]) == kind:
			return int(m["maxLife"])
	return -1


## Floor `f` laid fresh (the floor 3 test Warrior's run), in `mode`, as an endless level at depth `endless` (Endless 1 at that
## delve depth; 0: the story's floor); the boss's life as laid, -1 none.
func _lay(f: int, mode: String, endless: int) -> float:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.hero_mode = mode
	M.dungeon_words = []
	M.in_endless = endless > 0
	M.endless = maxi(0, mini(endless, 1))
	M.delve = maxi(1, endless)
	await M.go_to("floor%d" % f, "down")
	await M._wait(0.3)
	var b = M._d_boss()
	if b == null:
		return -1.0
	return float(b.max_life)
