## THE CHAINED ONE'S LIFE WITH BOSS_FEAR ON, CHECKED (boss_fear.gd "chained" "life" 0.6, laid as he is made: monster.gd setup).
## `--only=bossfearlife`: floor 3 laid in the story (normal), in hardcore and as an endless level at two depths (DELVE DEEPER's
## depth 1 and 2, the floor's own monsters as strong as their depth: main.gd endless_strength), the switch on and then off; his
## life read as laid, against the floor's file (assets/floor3/monsters.json, left at 2025: the multiplier does it) times the
## level's boss strength times 0.6, rounded as monster.gd rounds. And the Headsman (floor 2), switch on: his life his file's times
## his entry's "life" (Design's tune, part j: 0.32, 641), and his levers (headsman.gd) read as his entry has them, today's where it
## names none (lines 10 and 11, from 2 Dec 2026: before his entry they asked for today's); a run's own numbers for him (as
## `--fear=headsman.<lever>=` lays them) read as given, his life with them; his bound back (`flurry.backstep`, `vault.backstep`)
## in whole bounds of 1.5 tiles.
## One line each, BOSSFEARLIFE, and the sum.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Fear := preload("res://scripts/boss_fear.gd")
const Headsman := preload("res://scripts/headsman.gd")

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
	var hk := float(Fear.TABLE["headsman"]["life"])
	var hwant := maxf(1.0, roundf(float(file2) * hk))
	_line(hs == hwant, "switch ON, story: the Headsman's life %d (%d asked: his file's %d times his entry's %s)" % [hs, hwant, file2, hk])
	# (THE HEADSMAN TUNED, headsman.gd: every lever reads as his entry has it, today's where it names none; a run's own numbers as given)
	var hl: Array = _headsman_levers()
	var E: Dictionary = Fear.TABLE["headsman"]
	var want: Array = []
	for i in Headsman.ACTS.size():
		var a: Dictionary = Headsman.ACTS[i]
		var e: Dictionary = E.get(a["id"], {})
		var r: Array = []
		for k in ["rate", "after", "cooldown", "first", "chain", "near", "far"]:
			r.append(e.get(k, a.get(k, 1.0 if k == "rate" else ("" if k == "chain" else 0.0))))
		r.append(e.get("hit", 1.0))
		r.append(e.get("backstep", 0.0))
		want.append(r)
	want.append([E.get("stopAt", Headsman.GAIT["stopAt"]), E.get("slack", Headsman.GAIT["slack"]), E.get("pace", 1.0), E.get("hit", 1.0),
		E.get("life", 1.0), E.get("vaultMark", Headsman.VAULT["warnFrom"]), E.get("wheelEvery", Headsman.WHEEL["every"]), E.get("dashShare", 2.0),
		E.get("flurryCut1", Headsman.FLURRY["cuts"][0][3]), E.get("flurryCut2", Headsman.FLURRY["cuts"][1][3]), E.get("flurryCut3", Headsman.FLURRY["cuts"][2][3])])
	_line(Fear.has("headsman") and str(hl) == str(want), "switch ON, his entry: the Headsman's levers as his entry has them %s" % str(hl))
	Fear.set_run({"headsman.life": 0.5, "headsman.lunge.rate": 1.5, "headsman.flurry.chain": "lunge", "headsman.vault.near": 2.0,
		"headsman.vaultMark": 0.5, "headsman.flurryCut3": 1.2, "headsman.pace": 1.3})
	hl = _headsman_levers()
	_line(Fear.has("headsman") and float(hl[0][0]) == 1.5 and str(hl[3][4]) == "lunge" and float(hl[5][5]) == 2.0 and float(hl[Headsman.ACTS.size()][2]) == 1.3
		and float(hl[Headsman.ACTS.size()][5]) == 0.5 and float(hl[Headsman.ACTS.size()][10]) == 1.2, "a run's own numbers for him read as given: lunge rate %s, flurry chain %s, vault near %s, pace %s, vaultMark %s, flurryCut3 %s" % [
		hl[0][0], hl[3][4], hl[5][5], hl[Headsman.ACTS.size()][2], hl[Headsman.ACTS.size()][5], hl[Headsman.ACTS.size()][10]])
	var hs2 := await _lay(2, "normal", 0)
	_line(hs2 == maxf(1.0, roundf(float(file2) * 0.5)), "a run's own life for him, x0.5: %d" % hs2)
	# (his bound back: a move's backstep in whole bounds of 1.5 tiles; none unset, none on a move it is not given)
	Fear.set_run({"headsman.flurry.backstep": 2.0, "headsman.vault.backstep": 3.0})
	var nb: Array = []
	for i in Headsman.ACTS.size():
		nb.append(Headsman.bounds_of(i))
	_line(str(nb) == str([0, 0, 0, 1, 0, 2, 0]), "his bound back read as given: bounds before each move %s (flurry 2 tiles: 1 bound, vault 3: 2)" % str(nb))
	Fear.set_run({})
	Fear.BOSS_FEAR = was
	M.in_endless = false
	M.endless = 0
	M.delve = 1
	M.hero_mode = "normal"
	print("BOSSFEARLIFE: %d checks, %d wrong %s" % [n, bad.size(), bad])


## The Headsman's levers as his script reads them: each move's [rate, after, cooldown, first, chain, near, far, hit, backstep], then
## [stopAt, slack, pace, hit, life, vaultMark, wheelEvery, dashShare, flurryCut1, flurryCut2, flurryCut3].
static func _headsman_levers() -> Array:
	var o: Array = []
	for i in Headsman.ACTS.size():
		var r: Array = []
		for k in ["rate", "after", "cooldown", "first", "chain", "near", "far"]:
			r.append(Headsman.fear_of(i, k))
		r.append(Fear.move("headsman", Headsman.ACTS[i]["id"], "hit", 1.0))
		r.append(Fear.move("headsman", Headsman.ACTS[i]["id"], "backstep", 0.0))
		o.append(r)
	o.append([Headsman.fear("stopAt", Headsman.GAIT["stopAt"]), Headsman.fear("slack", Headsman.GAIT["slack"]), Headsman.fear("pace", 1.0),
		Headsman.fear("hit", 1.0), Headsman.fear("life", 1.0), Headsman.vault_mark(), Headsman.fear("wheelEvery", Headsman.WHEEL["every"]),
		Headsman.fear("dashShare", 2.0), Headsman.cut_dmg(0), Headsman.cut_dmg(1), Headsman.cut_dmg(2)])
	return o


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
