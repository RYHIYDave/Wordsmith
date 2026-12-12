## FLOORS 7, 8 AND 10 LONGER, A FLOOR'S CHECK AND PICTURES (`--only=longer --longer=<N> --shots=<dir>`; main.gd LONGER,
## src/game/longer_floors.ts): the floor as it is (its remade one, floor<N>v2) and longer (floor<N>v3) side by side in numbers; the
## longer one laid: every monster on ground he may stand on, every pack, chest, area, stronghold gate, the waypoint and the boss's
## ground reached on foot from where he comes in (floor 10: the landing his stone is reached from); its strongholds, quests and
## boss as the remade floor has them; then pictured at the phone's size: where he comes in, its new places (floor 7 each lookout,
## floor 8 the second hollow, floor 10 its islands past the remade floor's last), its busiest spot, and the large map, all of it seen.
## Its monsters near the plan's figure, no pack bigger than the remade floor's biggest, no crowd much past its, no monster within 12
## tiles of a lookout.
## FLOORS 3 AND 5 LONGER (card 7; `--longer=3` or `--longer=5`): the same against today's floor (floor<N>, there being no remade one),
## every door and gate opened as he would open them (the lever pulled, the furnace put out, the temple door unlocked); its monsters
## half as many again or near it, no pack bigger than today's biggest, no crowd much past today's. Floor 3: THE STOKER'S WAY, its
## nine rooms reached, the Stoker's arena carved off the last of them, the Stoker in it, the furnace and its crank as today's;
## pictured: three of the way's rooms, the arena. Floor 5: THE CULT'S TEMPLE beyond the door, its rooms not reached with the door
## shut and every one reached with it open, every monster in it the cult's own, the keybearers' ground before the door (layout.json
## `keyGate`) walked on; pictured: the ground before the door, three of the temple's rooms.
## FLOOR 2 LONGER WITH THE CELL ROW (card 6; `--longer=2`): against today's floor (floor2) as 3 and 5 are, its figure the plan's packs
## (30 to about 45; the plan gives none for its monsters: more than today's, no more than half as much again); every door and gate
## opened as he opens them, the cell row's doors and the turnkey's gate among them (cell_row.gd lay_floor; its own check, `--only=
## cellrowfloor`); the Headsman as today's floor has him laid in the same run (his life as laid set by the boss-fear rule, boss_fear.gd,
## not his file's).
## FLOOR 4 LONGER (card 8; `--longer=4`): as floors 3 and 5, against today's floor; THE DIGGERS' BREACH laid (layout.json `breach`): its
## pass-by and gallery side rooms off a room of the main way, reached on foot; the watch's four dagger cultists at the pass-by, the
## lesser fleshmancer (drawn as `breachfm`) at the heap with his four daggers; the miners' strongbox held shut; what he raises (the
## golem) and the tide (the skeleton) the game's own; its main way longer than today's; pictured: the host room and its breach, the
## gallery. (The fight there: check_breach_floor.gd.)
## A line a thing, OK or WRONG; then the sum, LONGER.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const BossFear := preload("res://scripts/boss_fear.gd")
const NewFloor := preload("res://scripts/new_floor.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LONGER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	# (as the game reads a floor's files: as they are, or packed, new_floor.gd's layings among them)
	return JSON.parse_string(preload("res://scripts/packed.gd").text(path))


## (what a floor's files hold: its monsters, packs, named or rare, chests, rooms by kind, strongholds)
func _sum(dir: String) -> Dictionary:
	var L: Dictionary = _json(dir + "/layout.json")
	var Mo: Dictionary = _json(dir + "/monsters.json")
	var packs := {}
	var named := 0
	for m in Mo["monsters"]:
		if bool(m.get("boss", false)):
			continue
		packs[m.get("packId", -1)] = true
		if bool(m.get("elite", false)):
			named += 1
	var kinds := {}
	for r in L["rooms"]:
		kinds[r["kind"]] = int(kinds.get(r["kind"], 0)) + 1
	var chests: int = (L["props"] as Array).filter(func(p): return p["kind"] == "chest").size()
	var holds := 0
	if FileAccess.file_exists(dir + "/holds.json"):
		holds = (_json(dir + "/holds.json")["holds"] as Array).size()
	# (its biggest pack; and its biggest crowd: the most monsters within 8 tiles of one of them, and where)
	var count := {}
	var ms: Array = (Mo["monsters"] as Array).filter(func(m): return not bool(m.get("boss", false)))
	for m in ms:
		count[m.get("packId", -1)] = int(count.get(m.get("packId", -1), 0)) + 1
	var biggest := 0
	for k in count:
		biggest = maxi(biggest, int(count[k]))
	var crowd := 0
	var crowd_at := Vector2.ZERO
	for m in ms:
		var at := Vector2(float(m["x"]), float(m["y"]))
		var c := 0
		for o in ms:
			if at.distance_to(Vector2(float(o["x"]), float(o["y"]))) < 8.0:
				c += 1
		if c > crowd:
			crowd = c
			crowd_at = at
	return {"monsters": (Mo["monsters"] as Array).size() - 1, "packs": packs.size(), "named": named, "chests": chests, "rooms": kinds, "holds": holds, "biggest": biggest, "crowd": crowd, "crowd_at": crowd_at}


## Every tile reached on foot from `from` (4 ways round, the map's walk grid; and the tiles of `opened`, doors and gates as he opens
## them: floors 3 and 5).
func _reach(from: Vector2i, opened := {}) -> PackedByteArray:
	var W: int = M.map.w
	var H: int = M.map.h
	var got := PackedByteArray()
	got.resize(W * H)
	var q: Array[int] = [from.y * W + from.x]
	got[from.y * W + from.x] = 1
	var i := 0
	while i < q.size():
		var t: int = q[i]
		i += 1
		var x := t % W
		var y := t / W
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= H:
				continue
			var j := ny * W + nx
			if got[j] == 0 and (M.map.walkable(nx, ny) or opened.has(j)):
				got[j] = 1
				q.append(j)
	return got


## Whether a point is reached: its tile, or one within `r` tiles of it.
func _reached(got: PackedByteArray, p: Vector2, r := 1) -> bool:
	var W: int = M.map.w
	for dy in range(-r, r + 1):
		for dx in range(-r, r + 1):
			var x := int(floor(p.x)) + dx
			var y := int(floor(p.y)) + dy
			if x >= 0 and y >= 0 and x < W and y < M.map.h and got[y * W + x] == 1:
				return true
	return false


func _shot(dir: String, name: String, at: Vector2) -> void:
	h.world = M._free_near(at)
	await M._wait(1.4)
	# (the gear screen opened on a word come by from a chest at hand, as the game does for a hero with no word at work: DONE, as a
	# player who plays on presses it)
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
		await M._wait(0.3)
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 500.0
	# (the deal alone, as check_shuffle_each_visit.gd has it: NEW KINDS AND NEW WORDS EACH VISIT and THE BOSSES' WORDS NEW EACH VISIT
	# off for the check (main.gd visit_roll), so that the boss and the floor's own are set beside today's by their files; those rolls
	# have their own checks, --only=visitwords and --only=bosswords)
	M.visit_roll = false
	var d: int = int(Main.longer_arg[0]) if not Main.longer_arg.is_empty() else 7
	var place := "floor%d" % d
	var v2 := "res://assets/%sv2" % place
	# (floors 3 and 5: today's floor, there being no remade one)
	if not FileAccess.file_exists(v2 + "/layout.json"):
		v2 = "res://assets/%s" % place
	# (floors 3, 4 and 5: set beside today's floor, there being no remade one)
	var prison := d == 3 or d == 4 or d == 5
	# (floor 2, as 3, 4 and 5: set beside today's floor laid in this run, its doors opened as he opens them)
	var asis := prison or d == 2
	_line(Main.files_of(place) == place + "v3", "floor %d longer: its files %s" % [d, Main.files_of(place)])
	var was := _sum(v2)
	var now := _sum(M.dir_of(place))
	print("LONGER was (v2): %s" % [was])
	print("LONGER now (v3): %s" % [now])
	var pr := float(now["packs"]) / float(was["packs"])
	var mr := float(now["monsters"]) / float(was["monsters"])
	# (the plan's figure for its monsters, docs/gameplay/floors_1_to_10.md cards 3 to 5: about 270, 210 and 220; within about 5%)
	var plan: int = {7: 270, 8: 210, 10: 220}.get(d, 0)
	var off := absf(float(now["monsters"]) / float(plan) - 1.0) if plan > 0 else 1.0
	# (floors 3 and 5, card 7: their monster budget half as much again, the plan giving no figure: monsters x1.35 to x1.65 of
	# today's; more packs than today's, the temple's cult packs the larger kind's)
	var ok_n: bool = pr >= 1.35 and mr >= 1.35 and off <= 0.055
	if prison:
		ok_n = mr >= 1.35 and mr <= 1.65 and pr >= 1.15
		off = 0.0
	# (floor 2, card 6: its packs from 30 to about 45, within about 5%; its monsters more than today's, no more than half as much again)
	if d == 2:
		plan = 45
		off = absf(float(now["packs"]) / float(plan) - 1.0)
		ok_n = off <= 0.055 and mr > 1.0 and mr <= 1.65
	_line(ok_n and int(now["monsters"]) <= 347,
		"packs %d to %d (x%.2f), monsters %d to %d (x%.2f; the plan's about %d%s, %.1f%% off; floor 9 has 347), named or rare %d to %d, chests %d to %d" % [int(was["packs"]), int(now["packs"]), pr, int(was["monsters"]), int(now["monsters"]), mr, plan, " packs" if d == 2 else "", off * 100.0, int(was["named"]), int(now["named"]), int(was["chests"]), int(now["chests"])])
	# MORE PACKS OF TODAY'S SIZE, NOT BIGGER ONES: no pack bigger than the remade floor's biggest, and no crowd much past its
	_line(int(now["biggest"]) <= int(was["biggest"]) and float(now["crowd"]) <= float(was["crowd"]) * 1.15,
		"its biggest pack %d (the remade floor's %d); its biggest crowd, monsters within 8 tiles of one, %d at %.0f, %.0f (the remade floor's %d)" % [int(now["biggest"]), int(was["biggest"]), int(now["crowd"]), now["crowd_at"].x, now["crowd_at"].y, int(was["crowd"])])
	_line(int(now["holds"]) == int(was["holds"]), "its strongholds as the remade floor's: %d (was %d)" % [int(now["holds"]), int(was["holds"])])
	var lay: Dictionary = _json(M.dir_of(place) + "/layout.json")
	var mon: Dictionary = _json(M.dir_of(place) + "/monsters.json")
	await M._wait(0.4)
	# (floors 3 and 5: today's floor laid first, the switch off for it, and its boss and set pieces as the game makes them read:
	# THE BOSS AND THE FLOOR'S OWN AS TODAY, below)
	var today_laid := {}
	if asis:
		Main.longer_arg.erase(d)
		Main.longer_off.append(d)
		M.go_to(place, "start")
		await M._wait(3.0)
		for x in M._monsters.list:
			if is_instance_valid(x) and (x.boss or str(x.kind) in ["stoker", "keyblade", "keyflame"]):
				today_laid[str(x.kind)] = [x.title, x.max_life, x.dmg_min, x.dmg_max, x.words.duplicate()]
		Main.longer_off.erase(d)
		Main.longer_arg.append(d)
		M.go_to("town", "start")
		await M._wait(2.0)
	# (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd: `--longer_lay=<name>` lays that one of the floor's layings, as a game brought back
	# onto it would (main.gd visit_keep); without it, whichever this visit's number picks. Everything checked of the floor as laid is
	# read from the files of the laying laid (Main.files_of, once on it): its monsters, chests, areas, strongholds and lookouts. Its
	# numbers above (packs, crowds, strongholds) are today's laying's, the floor's own. --only=newfloor checks the layings themselves.)
	var forced: String = M._arg("longer_lay")
	if forced != "":
		NewFloor.on = true
		M.visit_keep = {"place": place, "layout": forced, "seed": 4242}
	M.go_to(place, "start")
	await M._wait(3.0)
	var laid_dir: String = M.dir_of(place)
	print("LONGER laid: %s" % Main.files_of(place))
	lay = _json(laid_dir + "/layout.json")
	mon = _json(laid_dir + "/monsters.json")
	_line(M.place == place and M.map != null and M.map.w == int(lay["w"]) and (forced == "" or Main.files_of(place) == forced), "laid: %s (%s), %dx%d" % [M.place, Main.files_of(place), M.map.w, M.map.h])
	# (floor 7: THE LOOKOUTS' LOOK, main.gd LOOKOUT_ART: its own recorded look with it on, `--lookouts=1`; the floor's own with it off)
	if d == 7:
		var lk_on: bool = Main.LOOKOUT_ART or Main.lookout_art_arg
		# (a new laying, its own recorded look: the lookouts' look is today's laying's)
		var want: String = ("floor7v3_lookouts" if lk_on else "floor7v3") if Main.files_of(place) == "floor7v3" else Main.files_of(place)
		_line(M.look != null and M.look.place == want, "its look %s (the lookouts' look %s)" % [M.look.place if M.look != null else "none", "on" if lk_on else "off"])
	# (floors 3 and 5: every door and gate opened as he opens them; `shut`: all but the temple door)
	var opened := {}
	var opened_but_temple := {}
	if asis:
		for dd in M.map.doors:
			for t in dd["tiles"] + dd.get("way", []):
				opened[int(t)] = true
				if dd["kind"] != "templedoor":
					opened_but_temple[int(t)] = true
	# (floor 2: the cell row's doors, banging open as he passes, and the turnkey's gate, risen: cell_row.gd)
	if d == 2 and M.cell_row != null:
		var CR = M.cell_row
		for kk in CR.door_ks:
			opened[kk.y * M.map.w + kk.x] = true
		for x in range(CR.gate_x, CR.gate_x + 3):
			opened[CR.gate_wall_y * M.map.w + x] = true
	var got := _reach(Vector2i(int(floor(M.map.start.x)), int(floor(M.map.start.y))), opened)
	var reached := 0
	for i in got.size():
		reached += got[i]
	# EVERY MONSTER ON GROUND, AND REACHED
	var in_wall: Array = []
	var away: Array = []
	# (each laid as its file sets it; and each as it stands once laid, but for the fliers: a vulture circles over the drop as
	# it comes for him, act1/vulture.gd)
	for m in mon["monsters"]:
		if m.get("boss", false):
			continue
		var at := Vector2(float(m["x"]), float(m["y"]))
		if not M.map.walkable(int(floor(at.x)), int(floor(at.y))):
			in_wall.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
		elif not _reached(got, at, 0):
			away.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.boss or o.summoned or o.kind == "vulture":
			continue
		if not M.map.walkable(int(floor(o.world.x)), int(floor(o.world.y))):
			in_wall.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
		elif not _reached(got, o.world, 0):
			away.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
	_line(in_wall.is_empty() and away.is_empty(), "every monster on ground he may stand on (%d in a wall%s) and reached on foot (%d not%s); %d tiles reached" % [in_wall.size(), "" if in_wall.is_empty() else ": " + ", ".join(in_wall.slice(0, 5)), away.size(), "" if away.is_empty() else ": " + ", ".join(away.slice(0, 5)), reached])
	# EVERY CHEST, AREA, GATE, THE WAYPOINT, THE BOSS'S GROUND
	var hold_rooms := {}
	var gates: Array = []
	var hj = _json(laid_dir + "/holds.json") if preload("res://scripts/packed.gd").has(laid_dir + "/holds.json") else {}
	for q in (hj.get("holds", []) if hj is Dictionary else []):
		hold_rooms[int(q["hall"])] = true
		gates.append(Vector2(float(q["gx"]), float(q["gy"]) + 1.5))
	var chests_off: Array = []
	for p in lay["props"]:
		if p["kind"] == "chest" and not _reached(got, Vector2(float(p["x"]), float(p["y"])), 1):
			chests_off.append("%.0f,%.0f" % [float(p["x"]), float(p["y"])])
	var rooms_off: Array = []
	for r in lay["rooms"]:
		if hold_rooms.has(int(r["id"])) or (d == 10 and int(r["w"]) >= 24 and int(r.get("path", 0)) < 0):
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		if not _reached(got, c, 3):
			rooms_off.append("%d %s" % [int(r["id"]), r["kind"]])
	var gates_off := gates.filter(func(g): return not _reached(got, g, 2))
	var wp = M.map.waypoint
	var wp_ok: bool = wp == null or _reached(got, Vector2(float(wp["x"]), float(wp["y"])), 2)
	var bossp: Vector2 = Vector2(float(lay["landing"]["x"]), float(lay["landing"]["y"])) if d == 10 and lay.get("landing") != null else Vector2(float(lay["boss"]["x"]), float(lay["boss"]["y"]))
	var boss_ok := _reached(got, bossp, 2)
	_line(chests_off.is_empty() and rooms_off.is_empty() and gates_off.is_empty() and wp_ok and boss_ok,
		"reached on foot: every chest (%s), every area (%s), the strongholds' gates (%d of %d), the waypoint (%s), the boss's %s (%s)" % ["all" if chests_off.is_empty() else "NOT " + ", ".join(chests_off), "all" if rooms_off.is_empty() else "NOT " + ", ".join(rooms_off), gates.size() - gates_off.size(), gates.size(), "yes" if wp_ok else "NO", "landing" if d == 10 else "ground", "yes" if boss_ok else "NO"])
	# THE BOSS, AND (FLOOR 10) HIS STONE
	var boss = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss:
			boss = o
	var want_boss := {2: "headsman", 3: "chained", 4: "amalgam", 5: "fleshmancer", 7: "queen", 8: "cantor", 10: "eye"}
	_line(boss != null and str(boss.kind) == str(want_boss.get(d, "")) and (d != 10 or (M.map.stone != null and M.map.landing != null)),
		"its boss %s%s" % [boss.kind if boss != null else "none", (", his stone at %s, the landing at %s" % [M.map.stone, M.map.landing]) if d == 10 else ""])
	# THE BOSS AS TODAY (the bosses “as now (they do not grow)”, docs/gameplay/floors_1_to_10.md; tools/godot_export.ts THE BOSS AS
	# TODAY): his name, words, life, blows and pay those of the remade floor's boss, in the file and as laid; only where he stands his own
	var b_was: Dictionary = {}
	var b_now: Dictionary = {}
	for m in _json(v2 + "/monsters.json")["monsters"]:
		if bool(m.get("boss", false)):
			b_was = m
	for m in mon["monsters"]:
		if bool(m.get("boss", false)):
			b_now = m
	var b_diff: Array = []
	for k in ["kind", "name", "words", "half", "life", "maxLife", "dmgMin", "dmgMax", "speed", "r", "xp", "shield", "carries", "seed"]:
		if str(b_was.get(k)) != str(b_now.get(k)):
			b_diff.append("%s %s (today %s)" % [k, b_now.get(k), b_was.get(k)])
	# (floors 3 and 5: his life as laid against today's floor laid in this run: the Chained One is laid with less life than his file's, today too)
	var b_life: float = float(b_was.get("maxLife", -1))
	# (in the game times his profile's life, as every boss's: monster.gd, boss_fear.gd BOSS_FEAR; the files do not change)
	if boss != null and b_life > 0.0 and BossFear.has(str(boss.kind)):
		b_life = maxf(1.0, roundf(b_life * float(BossFear.val(str(boss.kind), "life", 1.0))))
	if asis and boss != null and today_laid.has(str(boss.kind)):
		b_life = float(today_laid[str(boss.kind)][1])
	if boss == null or boss.title != str(b_was.get("name")) or str(boss.words) != str(b_was.get("words")) or absf(boss.max_life - b_life) > 0.5 \
			or boss.dmg_min != float(b_was.get("dmgMin", -1)) or boss.dmg_max != float(b_was.get("dmgMax", -1)) or boss.xp != float(b_was.get("xp", -1)):
		b_diff.append("laid as %s, life %s" % [boss.title if boss != null else "none", boss.max_life if boss != null else 0])
	_line(not b_was.is_empty() and b_diff.is_empty(),
		"its boss as today's: %s, life %s, blows %.1f to %.1f, pay %s%s" % [b_now.get("name"), b_now.get("maxLife"), float(b_now.get("dmgMin", 0)), float(b_now.get("dmgMax", 0)), b_now.get("xp"), ("" if b_diff.is_empty() else "; NOT: " + "; ".join(b_diff))])
	# (FLOORS 3 AND 5: THE BOSS AND THE FLOOR'S OWN AS TODAY: the Chained One and the Stoker, the Fleshmancer and the two keybearers,
	# as laid on the longer floor against today's floor laid in this run (its switch off): their names (their words), life and blows;
	# only where they stand is new)
	if asis:
		var said := []
		var same := not today_laid.is_empty()
		for kind in today_laid:
			var t: Array = today_laid[kind]
			var o = null
			for x in M._monsters.list:
				if is_instance_valid(x) and str(x.kind) == kind:
					o = x
			var ok: bool = o != null and o.title == str(t[0]) and absf(o.max_life - float(t[1])) < 0.5 and absf(o.dmg_min - float(t[2])) < 0.01 and absf(o.dmg_max - float(t[3])) < 0.01 and o.words == t[4]
			same = same and ok
			said.append("%s '%s' life %d blows %.1f to %.1f%s" % [kind, o.title if o != null else "-", o.max_life if o != null else 0, o.dmg_min if o != null else 0.0, o.dmg_max if o != null else 0.0, "" if ok else " (today's '%s' life %d blows %.1f to %.1f)" % [t[0], float(t[1]), float(t[2]), float(t[3])]])
		_line(same, "the boss and the floor's own as today's floor has them laid: %s" % ["; ".join(said)])
	# WHERE HE COMES IN
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.1)
	await M._snap("%s/f%d_1_start.png" % [dir, d])
	var k := 2
	# ITS NEW PLACES
	if d == 7:
		var looks: Array = lay.get("lookouts", [])
		_line(looks.size() == 3, "its lookouts: %d" % looks.size())
		for lk in looks:
			var c := Vector2(float(lk["x"]), float(lk["y"]))
			var near := 99.0
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and not o.boss:
					near = minf(near, o.world.distance_to(c))
			var chests: int = (lay["props"] as Array).filter(func(p): return p["kind"] == "chest" and Vector2(float(p["x"]), float(p["y"])).distance_to(c) < 5.0).size()
			# (THE LOOKOUTS ARE ITS BREATHS: no monster within 12 tiles of its middle, longer_floors.ts LONGER.quiet; in its file too)
			for m in mon["monsters"]:
				if not bool(m.get("boss", false)):
					near = minf(near, Vector2(float(m["x"]), float(m["y"])).distance_to(c))
			_line(near >= 12.0 and chests == 1 and _reached(got, c, 2), "a lookout at %.0f, %.0f (room %d): the nearest monster %.1f tiles off (12 the least), %d chest, reached" % [c.x, c.y, int(lk["room"]), near, chests])
			await _shot(dir, "f%d_%d_lookout" % [d, k], c + Vector2(1.0, 1.0))
			k += 1
	elif d == 8:
		var land: Dictionary = _json(laid_dir + "/land.json")
		var lairs: Array = (land["areas"] as Array).filter(func(a): return a["role"] == "lair")
		var ho: Dictionary = lairs[lairs.size() - 1]
		var c := Vector2(float(ho["blob"]["x"]), float(ho["blob"]["y"]))
		var champs := 0
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss and o.champion and o.world.distance_to(c) < 6.0:
				champs += 1
		_line(lairs.size() == 3 and champs > 0 and _reached(got, c, 2), "the second hollow at %.0f, %.0f (room %d, the canyon's third lair): %d of a champion's pack in it, reached" % [c.x, c.y, int(ho["room"]), champs])
		await _shot(dir, "f%d_%d_second_hollow" % [d, k], c + Vector2(2.0, 2.0))
		k += 1
	elif d == 10:
		# (its islands past the remade floor's last: the way's areas 16 on, three of them)
		var later: Array = (lay["rooms"] as Array).filter(func(r): return str(r["kind"]) in ["normal", "elite"] and int(r.get("path", -1)) >= 15)
		_line(later.size() >= 6, "its islands past the remade floor's last (15): %d" % later.size())
		for i in [0, later.size() / 2, later.size() - 1]:
			var r: Dictionary = later[i]
			var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			await _shot(dir, "f%d_%d_island_%d" % [d, k, int(r["path"])], c + Vector2(1.5, 1.5))
			k += 1
	elif d == 3:
		# THE STOKER'S WAY AND HIS ARENA
		var way: Array = (lay["rooms"] as Array).filter(func(r): return bool(r.get("stoker", false)))
		var way_off: Array = way.filter(func(r): return not _reached(got, Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0), 3))
		var ar = lay.get("arena")
		var last_id: int = int(way[way.size() - 1]["id"]) if not way.is_empty() else -1
		var stoker = null
		for o in M._monsters.list:
			if is_instance_valid(o) and str(o.kind) == "stoker":
				stoker = o
		var in_way := 0
		for m in mon["monsters"]:
			for r in way:
				if float(m["x"]) >= float(r["x"]) and float(m["x"]) < float(r["x"]) + float(r["w"]) and float(m["y"]) >= float(r["y"]) and float(m["y"]) < float(r["y"]) + float(r["h"]):
					in_way += 1
		var ar_c := Vector2.ZERO
		if ar != null:
			ar_c = Vector2(float(ar["room"]["x"]) + float(ar["room"]["w"]) / 2.0, float(ar["room"]["y"]) + float(ar["room"]["h"]) / 2.0)
		_line(way.size() == 9 and way_off.is_empty() and ar != null and int(ar["from"]) == last_id and M.map.furnace != null and M.map.arena != null and stoker != null and stoker.world.distance_to(ar_c) < 6.0 and _reached(got, ar_c, 3),
			"the Stoker's way: %d rooms (%s), %d not reached; %d of the floor's monsters in it; his arena off room %s (the way's last %d), reached; the furnace %s; the Stoker at %s" % [way.size(), way.map(func(r): return int(r["id"])), way_off.size(), in_way, ar["from"] if ar != null else "-", last_id, M.map.furnace != null, stoker.world if stoker != null else "none"])
		for i in [0, way.size() / 2, way.size() - 1]:
			var r: Dictionary = way[i]
			var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			await _shot(dir, "f%d_%d_stoker_way_%d" % [d, k, int(r["id"])], c + Vector2(1.0, 1.0))
			k += 1
		if ar != null:
			await _shot(dir, "f%d_%d_arena" % [d, k], ar_c + Vector2(0.0, 2.0))
			k += 1
	elif d == 4:
		# THE DIGGERS' BREACH
		var B = lay.get("breach")
		var BR = M.breach
		_line(B is Dictionary and BR != null, "the diggers' breach laid: %s" % [B])
		if B is Dictionary and BR != null:
			var host: Dictionary = M.map.room(int(B["host"]))
			var side: Array = [M.map.room(int(B["passby"])), M.map.room(int(B["gallery"]))]
			var side_ok := true
			for r in side:
				side_ok = side_ok and str(r.get("kind", "")) == "normal" and int(r.get("path", 0)) == -1 and _reached(got, Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0), 1)
			var last := 0
			for r in lay["rooms"]:
				last = maxi(last, int(r.get("path", 0)))
			_line(side_ok and int(host.get("path", -1)) > 0 and int(host.get("path", -1)) < last - 1 and str(host.get("kind", "")) == "normal",
				"its pass-by and gallery side rooms off room %d of the main way (%d of %d), reached on foot" % [int(B["host"]), int(host.get("path", -1)), last])
			var watch := 0
			for o in M._monsters.list:
				if is_instance_valid(o) and o.kind == "dagger" and FloorMap.in_room(side[0], o.world):
					watch += 1
			var fm = BR.fm_m
			var his := 0
			for o in M._monsters.list:
				if is_instance_valid(o) and fm != null and o != fm and o.pack_id == fm.pack_id:
					his += 1
			_line(watch == 4 and fm != null and fm.art.name == "breachfm" and fm.world.distance_to(BR.heap_foot()) <= 4.0 and his == 4,
				"the watch at the pass-by (%d dagger cultists); the lesser fleshmancer at the heap, drawn as %s, his daggers %d" % [watch, fm.art.name if fm else "-", his])
			_line(not BR.box_prop.is_empty() and int(BR.box_prop["state"]) == 2 and (mon["defs"] as Dictionary).has("golem") and (mon["defs"] as Dictionary).has("skeleton"),
				"the miners' strongbox held shut till he falls; the golem and the skeleton's own (what he raises, the tide)")
			var path_was := 0
			for r in _json(v2 + "/layout.json")["rooms"]:
				path_was = maxi(path_was, int(r.get("path", 0)))
			_line(last > path_was, "its main way longer: %d rooms to the boss's hall (today %d)" % [last, path_was])
			var mo := Vector2(float(B["mouth"][0]) + 1.5, float(B["mouth"][1]) + 4.0)
			await _shot(dir, "f%d_%d_breach_host" % [d, k], mo)
			k += 1
			await _shot(dir, "f%d_%d_breach_gallery" % [d, k], Vector2(BR.o) + Vector2(-9.0, -12.5))
			k += 1
	elif d == 5:
		# THE CULT'S TEMPLE BEYOND THE DOOR
		var temple: Array = (lay["rooms"] as Array).filter(func(r): return bool(r.get("temple", false)) and str(r["kind"]) != "boss")
		var shut := _reach(Vector2i(int(floor(M.map.start.x)), int(floor(M.map.start.y))), opened_but_temple)
		var behind: Array = temple.filter(func(r): return not _reached(shut, Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0), 1))
		var open_all: Array = temple.filter(func(r): return _reached(got, Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0), 3))
		var kinds := {}
		# (the cult's own: the dagger cultists, the cultists, a mini fleshmancer or a high priest leading an elite room; and a guardian's
		# lair's guardians, as ever)
		var cult := ["dagger", "cultist", "minifm", "priest"]
		var not_cult := 0
		for m in mon["monsters"]:
			if bool(m.get("boss", false)):
				continue
			for r in temple:
				if float(m["x"]) >= float(r["x"]) and float(m["x"]) < float(r["x"]) + float(r["w"]) and float(m["y"]) >= float(r["y"]) and float(m["y"]) < float(r["y"]) + float(r["h"]):
					kinds[m["kind"]] = int(kinds.get(m["kind"], 0)) + 1
					if not cult.has(str(m["kind"])) and str(m.get("figure", "")) != "guardian":
						not_cult += 1
		_line(temple.size() >= 10 and behind.size() == temple.size() and open_all.size() == temple.size() and not_cult == 0 and not kinds.is_empty(),
			"the cult's temple: %d rooms beyond the door (%s), %d not reached with the door shut, %d reached with it open; its monsters %s, %d not the cult's" % [temple.size(), temple.map(func(r): return int(r["id"])), behind.size(), open_all.size(), kinds, not_cult])
		var g = lay.get("keyGate")
		var g_ok: bool = g != null and M.map.key_gate != null
		if g_ok:
			for key in ["knife", "flame"]:
				var sp := Vector2(float(g[key]["x"]), float(g[key]["y"]))
				g_ok = g_ok and M.map.walkable(int(floor(sp.x)), int(floor(sp.y))) and _reached(shut, sp, 0)
		_line(g_ok, "the keybearers' ground before the door: %s, both spots walked on and reached with the door shut" % [g])
		if g != null:
			await _shot(dir, "f%d_%d_before_the_door" % [d, k], Vector2(float(g["mid"]["x"]), float(g["mid"]["y"])) + Vector2(float(g["face"]["x"]), float(g["face"]["y"])) * 13.0)
			k += 1
		for i in [0, temple.size() / 2, temple.size() - 1]:
			var r: Dictionary = temple[i]
			var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			await _shot(dir, "f%d_%d_temple_%d" % [d, k, int(r["id"])], c + Vector2(1.0, 1.0))
			k += 1
	# (ITS BUSIEST SPOT: where the most monsters stand within 8 tiles of one)
	await _shot(dir, "f%d_%d_busiest" % [d, k], now["crowd_at"] + Vector2(3.0, 3.0))
	k += 1
	# (`--at=x,y;x,y`: the hero set down at each such place and pictured)
	if M._arg("at") != "":
		for pair in M._arg("at").split(";"):
			var xy: PackedStringArray = str(pair).split(",")
			await _shot(dir, "f%d_at_%s_%s" % [d, xy[0], xy[1]], Vector2(float(xy[0]), float(xy[1])))
	# THE LARGE MAP, ALL OF IT SEEN
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M.sight != null:
		M.sight.see_all()
	M._mini.show_panel("map")
	await M._wait(0.5)
	await M._snap("%s/f%d_%d_map.png" % [dir, d, k])
	M._mini.show_panel("")
	print("LONGER: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
