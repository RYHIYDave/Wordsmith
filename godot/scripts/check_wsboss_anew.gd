## THE WARPED WORDSMITH PAINTED ANEW, IN THE RUNNING GAME (`--only=wsbossanew --wsbossanew=1 --shots=<dir> --phone=1266x585 --touch=1`): the bottom of the shaft.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him (`--pose=<name>[,<name>]`: only those; `--face=x,y`: the way to the hero)
##   `--what=look`   he and the hero side by side, in the saddle and on foot (with `--wsbossanew=0` for today's)
##   `--what=hall`   the empty hall, for his drawn fight
##   `--what=today`  every move of his as it stands, for the pairs of his drawn look (tools/wsboss_look_drawn.py): the switch off, no buttons, `--zoom=1.5` closer; `--pose=` as above
##   `--what=new`    the new look of every move, six moments each (wsbossanew=1); `--pose=` as above
##   `--what=ailing` burning, poisoned and chilled, each once: WSAILS lines
##   `--what=sides`  the eight sides he is seen from, in the game: his stand's pictures, none cut, none missing; what is held in memory
##   `--what=signs`  every sign of his measured against what it warns of (check_wsboss_signs.gd)
##   `--what=fight`  his entrance and a played fight to his death, one run (check_wsboss_anew_film.gd)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const WS := preload("res://scripts/act3/wsboss.gd")
const AN := preload("res://scripts/act3/wsboss_anew.gd")

## [name, act, seconds into it, where the hero stands from him (tiles), on foot, his meld]
const POSES := [
	["charge", "charge", [0.95, 1.17, 1.4, 1.95], Vector2(5.0, 0.6), false, ""], ["gore", "gore", [0.66, 0.767, 0.9], Vector2(2.6, 0.4), false, ""], ["stomp", "stomp", [0.95, 1.1, 1.25, 1.5], Vector2(3.0, 1.2), false, ""],
	["power", "power", [0.7, 1.3, 1.42, 1.6], Vector2(3.6, 1.6), false, ""], ["flame", "flame", [0.6, 1.0, 2.6], Vector2(3.4, 2.0), false, ""], ["frost", "frost", [0.6, 0.95, 1.2], Vector2(4.4, 0.6), false, ""],
	["lightning", "lightning", [0.6, 1.0, 2.0], Vector2(3.8, 1.8), false, ""], ["poison", "poison", [0.6, 1.0, 2.2], Vector2(3.4, 2.2), false, ""], ["winded", "winded", [1.0], Vector2(2.6, 1.4), false, ""],
	["meld", "meld", [0.5, 1.15, 1.267, 1.45, 3.4], Vector2(4.2, 0.8), true, "eruption"], ["spent", "spent", [1.2], Vector2(2.2, 1.6), true, ""],
	["fall", "fall", [0.35, 0.7, 1.0, 1.8, 2.95, 3.1, 4.4], Vector2(6.0, 2.0), false, ""], ["death", "death", [0.7, 1.05, 1.27, 1.6, 2.2], Vector2(2.8, 1.8), true, ""],
]

## The new look's, each move at six moments (`--what=new`).
const NEW := [
	["ash", "fall", [3.2, 3.8, 4.2, 4.6, 5.0, 5.35], Vector2(6.0, 2.0), false, ""], ["wave", "stomp", [1.1, 1.18, 1.28, 1.42, 1.62, 3.2], Vector2(3.4, 1.8), false, ""], ["hammer", "power", [1.42, 1.5, 1.7, 2.85, 3.1, 5.2], Vector2(3.6, 1.6), false, ""],
	["charge", "charge", [0.5, 0.9, 1.15, 1.35, 1.6, 1.95], Vector2(5.0, 0.6), false, ""], ["gore", "gore", [0.45, 0.67, 0.7, 0.74, 0.8, 0.95], Vector2(2.6, 0.4), false, ""], ["stomp", "stomp", [0.6, 0.95, 1.1, 1.2, 1.4, 1.65], Vector2(3.0, 1.2), false, ""],
	["power", "power", [0.7, 1.27, 1.35, 1.45, 2.0, 2.85], Vector2(3.6, 1.6), false, ""], ["flame", "flame", [0.6, 0.88, 1.0, 1.2, 2.2, 2.9], Vector2(3.4, 2.0), false, ""], ["frost", "frost", [0.6, 0.85, 0.95, 1.15, 1.5, 2.6], Vector2(4.4, 0.6), false, ""],
	["lightning", "lightning", [0.55, 0.85, 1.1, 1.9, 2.6, 3.6], Vector2(3.8, 1.8), false, ""], ["poison", "poison", [0.6, 0.95, 1.1, 1.8, 3.0, 3.6], Vector2(1.6, 1.4), false, ""],
	["fall", "fall", [0.6, 1.8, 2.9, 3.1, 3.4, 4.6], Vector2(6.0, 2.0), false, ""], ["meld", "meld", [0.5, 0.8, 1.4, 2.0, 2.1, 2.2], Vector2(4.2, 0.8), true, "scald"], ["high", "meld", [0.5, 0.9, 1.4, 1.8, 2.1, 2.3], Vector2(4.2, 0.8), true, "thunder"],
	["swing", "meld", [0.8, 1.0, 2.35, 2.45, 2.55, 2.62], Vector2(4.2, 0.8), true, "eruption"],
	["eruption", "meld", [2.6, 3.0, 3.6, 4.1, 4.8, 6.0], Vector2(4.2, 0.8), true, "eruption"], ["hailstorm", "meld", [2.8, 3.4, 3.9, 4.4, 5.0, 6.0], Vector2(4.2, 0.8), true, "hailstorm"], ["thunder", "meld", [3.4, 3.8, 3.95, 4.05, 4.4, 5.2], Vector2(4.2, 0.8), true, "thunder"],
	["avalanche", "meld", [2.8, 3.8, 4.4, 4.9, 5.8, 7.0], Vector2(4.2, 0.8), true, "avalanche"], ["contagion", "meld", [3.1, 3.7, 4.4, 5.2, 6.2, 7.4], Vector2(4.2, 0.8), true, "contagion"], ["scald", "meld", [2.7, 3.3, 3.7, 4.4, 5.6, 7.6], Vector2(4.2, 0.8), true, "scald"],
	["blight", "meld", [2.8, 3.6, 4.0, 4.2, 5.0, 7.6], Vector2(4.2, 0.8), true, "blight"], ["fumes", "meld", [2.9, 3.6, 4.4, 4.7, 5.6, 7.0], Vector2(4.2, 0.8), true, "fumes"], ["wildfire", "meld", [2.9, 4.2, 5.6, 6.2, 6.5, 6.8], Vector2(4.2, 0.8), true, "wildfire"],
	["frostbite", "meld", [2.5, 3.0, 4.0, 5.0, 6.0, 7.2], Vector2(4.2, 0.8), true, "frostbite"], ["broken", "meld", [1.0, 1.3, 1.5, 1.7, 2.2, 3.4], Vector2(1.6, 0.8), true, "wildfire"], ["death", "death", [1.0, 2.2, 2.9, 3.3, 4.2, 5.3], Vector2(2.8, 1.8), true, ""],
]
## The same moments as November's films show (tools/wsboss_melds_stills.py: a meld's film is a second ahead of the game's, whose words hang longer).
const STILLS := [
	["power", "power", [1.2, 1.42, 1.75, 2.72], Vector2(3.6, 1.6), false, ""], ["end", "death", [2.95, 3.35, 3.9, 5.7], Vector2(2.8, 1.8), true, ""],
	["eruption", "meld", [2.5, 3.0, 3.5, 4.5], Vector2(4.2, 0.8), true, "eruption"], ["hailstorm", "meld", [2.7, 3.5, 5.0, 5.5], Vector2(4.2, 0.8), true, "hailstorm"], ["avalanche", "meld", [3.5, 4.33, 4.6, 5.5], Vector2(2.6, -2.2), true, "avalanche"],
	["thunder", "meld", [3.0, 4.05, 4.5, 6.02], Vector2(2.4, 1.6), true, "thunder"], ["contagion", "meld", [3.0, 3.5, 4.0, 4.6], Vector2(4.2, 0.8), true, "contagion"], ["scald", "meld", [3.0, 3.6, 5.5, 6.5], Vector2(4.2, 0.8), true, "scald"],
	["blight", "meld", [2.7, 3.4, 4.2, 5.5], Vector2(5.2, 0.6), true, "blight"], ["fumes", "meld", [3.0, 4.0, 4.7, 5.6], Vector2(3.4, 1.4), true, "fumes"], ["wildfire", "meld", [3.0, 4.0, 5.4, 6.1], Vector2(4.2, 0.8), true, "wildfire"],
	["frostbite", "meld", [2.6, 3.2, 4.5, 6.0], Vector2(3.6, 1.4), true, "frostbite"], ["frost", "frost", [0.85, 1.5, 2.5, 3.5], Vector2(4.4, 0.6), false, ""], ["flame", "flame", [1.5, 2.5, 3.5, 5.0], Vector2(3.4, 2.0), false, ""],
	["lightning", "lightning", [1.5, 2.5, 3.0, 4.05], Vector2(3.8, 1.8), false, ""], ["poison", "poison", [1.5, 2.2, 2.7, 3.5], Vector2(1.6, 1.4), false, ""],
]
## (HIS SIZE BESIDE NOVEMBER'S: every move at its greatest moment, once, for tools/wsboss_beside.py; lines WSSCALE <move> how many of the screen's dots one of the hero's is)
const BESIDE := [
	["charge", "charge", [0.95], Vector2(5.0, 0.6), false, ""], ["gore", "gore", [0.8], Vector2(2.6, 0.4), false, ""], ["stomp", "stomp", [0.95], Vector2(3.0, 1.2), false, ""], ["power", "power", [2.72], Vector2(3.6, 1.6), false, ""],
	["flame", "flame", [2.5], Vector2(3.4, 2.0), false, ""], ["frost", "frost", [1.5], Vector2(4.4, 0.6), false, ""], ["lightning", "lightning", [3.0], Vector2(3.8, 1.8), false, ""], ["poison", "poison", [2.7], Vector2(1.6, 1.4), false, ""],
	["fall", "fall", [2.0], Vector2(6.0, 2.0), false, ""], ["shade", "meld", [1.2], Vector2(4.2, 0.8), true, "eruption"], ["eruption", "meld", [3.5], Vector2(4.2, 0.8), true, "eruption"], ["hailstorm", "meld", [5.0], Vector2(4.2, 0.8), true, "hailstorm"],
	["thunder", "meld", [4.05], Vector2(4.4, 0.6), true, "thunder"], ["avalanche", "meld", [5.5], Vector2(2.6, -2.2), true, "avalanche"], ["contagion", "meld", [4.6], Vector2(4.2, 0.8), true, "contagion"], ["scald", "meld", [6.0], Vector2(4.2, 0.8), true, "scald"],
	["blight", "meld", [4.6], Vector2(5.2, 0.6), true, "blight"], ["fumes", "meld", [4.7], Vector2(3.4, 1.4), true, "fumes"], ["wildfire", "meld", [6.58], Vector2(4.2, 0.8), true, "wildfire"], ["frostbite", "meld", [4.5], Vector2(3.6, 1.4), true, "frostbite"],
	["death", "death", [1.6], Vector2(2.8, 1.8), true, ""],
]
## Today's moves at their greatest moments (seconds from the act's beginning; a meld's own begins at his slam, 1.27 s in).
const TODAY := [
	["charge", "charge", [1.0, 1.25, 1.45], Vector2(5.0, 0.6), false, ""], ["gore", "gore", [0.7, 0.767, 0.85], Vector2(2.6, 0.4), false, ""], ["stomp", "stomp", [0.95, 1.2, 1.4], Vector2(3.0, 1.2), false, ""],
	["power", "power", [0.7, 1.3, 1.45], Vector2(3.6, 1.6), false, ""], ["flame", "flame", [1.0, 2.2, 2.9], Vector2(3.4, 2.0), false, ""], ["frost", "frost", [0.9, 1.2, 1.5], Vector2(4.4, 0.6), false, ""],
	["lightning", "lightning", [0.9, 1.9, 2.5], Vector2(3.8, 1.8), false, ""], ["poison", "poison", [1.0, 2.0, 3.0], Vector2(1.6, 1.4), false, ""],
	["fall", "fall", [0.6, 1.8, 3.1], Vector2(6.0, 2.0), false, ""], ["meld", "meld", [0.6, 1.0, 1.15], Vector2(4.2, 0.8), true, "scald"],
	["eruption", "meld", [3.0, 3.6, 4.2], Vector2(4.2, 0.8), true, "eruption"], ["hailstorm", "meld", [2.6, 3.4, 4.2], Vector2(4.2, 0.8), true, "hailstorm"], ["thunder", "meld", [2.96, 3.03, 3.12], Vector2(4.2, 0.8), true, "thunder"],
	["avalanche", "meld", [3.0, 3.8, 4.8], Vector2(4.2, 0.8), true, "avalanche"], ["contagion", "meld", [2.6, 3.6, 4.6], Vector2(4.2, 0.8), true, "contagion"], ["scald", "meld", [2.9, 4.2, 5.4], Vector2(4.2, 0.8), true, "scald"],
	["blight", "meld", [2.4, 3.1, 3.6], Vector2(4.2, 0.8), true, "blight"], ["fumes", "meld", [3.2, 4.2, 4.9], Vector2(4.2, 0.8), true, "fumes"], ["wildfire", "meld", [3.2, 4.4, 5.5], Vector2(4.2, 0.8), true, "wildfire"],
	["frostbite", "meld", [2.4, 3.6, 4.8], Vector2(4.2, 0.8), true, "frostbite"], ["death", "death", [0.7, 1.27, 1.6], Vector2(2.8, 1.8), true, ""],
]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M._arg("what") == "fight":
		await M._wait(0.4)
		await load("res://scripts/check_wsboss_far.gd" if M._arg("film").begins_with("far") else "res://scripts/check_wsboss_anew_film.gd").new().fight(M, h, d)
		return
	if M._arg("what") == "signs":
		await load("res://scripts/check_wsboss_signs.gd").new().run(M, h, d)
		return
	seed(7)
	await M._wait(0.4)
	h.loadout.set_level(20, true)
	M.open_endless(20)
	M.final_open = true
	M.go_final()
	while boss == null or M.place != "final":
		await M.get_tree().process_frame
		for x in M._monsters.list:
			if is_instance_valid(x) and x.kind == "wsboss":
				boss = x
	h = M.hero
	h.unhurt = true
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	h.walked = 9999.0
	await _calm(9.0 if M._arg("what") in ["look", "", "poses"] else 3.0)
	M.loot.msgs.clear()
	match M._arg("what"):
		"look":
			await _look()
		"hall":
			await _hall()
		"today", "new", "stills", "beside":
			for c in M.get_children():
				if c is CanvasLayer:
					c.visible = false
			var cam: Camera2D = M.get_viewport().get_camera_2d()
			if cam != null and M._arg("zoom") != "":
				cam.zoom *= float(M._arg("zoom"))
			await _poses(TODAY if M._arg("what") == "today" else ({"stills": STILLS, "beside": BESIDE}.get(M._arg("what"), NEW)))
		"forge":
			for c in M.get_children():
				if c is CanvasLayer:
					c.visible = false
			await _forge()
		"ailing":
			await _ailing()
		"sides":
			await _sides()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		if is_instance_valid(boss) and boss.h2.act == null:
			boss.h2.a1["wait"] = 9.0
			boss.h2.a1["runs"] = 0
			boss.h2.a1["windNext"] = 0
			boss.h2.a1["fallDue"] = 0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _stand(foot: bool, off: Vector2) -> void:
	boss.world = Vector2(12, 12)
	boss.h2.act = null
	boss.state = "chase"
	boss.life = boss.max_life * (0.4 if foot else 0.9)
	boss.h2.a1["foot"] = 1 if foot else 0
	h.world = boss.world + off
	h._place()
	h.life = h.max_life
	boss.face = off.normalized()
	# (what he laid before is let run out, not cut off: its pictures go with it)
	for p in M._monsters.perils.list:
		p["dur"] = minf(float(p["dur"]), float(p["t"]) + 0.05)


func _look() -> void:
	# (`--far=1.7` the hero so much further off, so that he hides nothing of the boar; then without the buttons too)
	var far := 1.0 if M._arg("far") == "" else float(M._arg("far"))
	if far > 1.0:
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
	for foot in [false, true]:
		var k := 0
		for off in [Vector2(2.4, 0.6), Vector2(0.4, 2.4), Vector2(1.7, 1.7), Vector2(-2.6, 0.3), Vector2(-1.8, -1.8), Vector2(0.3, -2.6)]:
			_stand(foot, off * far)
			await _calm(0.9)
			_stand(foot, off * far)
			await _calm(0.2)
			await _snap("look_%s%d" % ["foot" if foot else "saddle", k])
			k += 1
	print("WSANEW LOOK done")


## The empty hall, for the drawn fight (tools/wsboss_fight_drawn.py): nobody in it, no buttons.
func _hall() -> void:
	_stand(false, Vector2(0.5, 0.5))
	h.world = Vector2(12, 12)
	h._place()
	await _calm(1.6)
	boss.set_process(false)
	M._monsters.set_process(false)
	boss.position = Vector2(-9000, -9000)
	boss.world = Vector2(-90, -90)
	h.modulate.a = 0.0
	h.visible = false
	M._monsters.perils.list.clear()
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	if M._arg("zoom") != "":
		var cam: Camera2D = M.get_viewport().get_camera_2d()
		if cam != null:
			cam.zoom *= float(M._arg("zoom"))
	for i in 3:
		await M.get_tree().process_frame
	await _snap("hall")


## `--what=forge --meld=scald,thunder --word=flame`: every picture of one meld coming together, or of one word struck out of the saddle's iron, from its beginning to `--till=2.6`: <name>_<picture>.png.
## `--off=x,y` where the hero stands from him, `--hurried=1` as he does it low on life, `--out=1` held out of reach.
func _forge() -> void:
	var till := 2.6 if M._arg("till") == "" else float(M._arg("till"))
	for word in [false, true]:
		for w in M._arg("word" if word else "meld").split(",", false):
			var off := Vector2(3.4, 0.8)
			if M._arg("off") != "":
				var f := M._arg("off").split_floats(",") as PackedFloat64Array
				off = Vector2(f[0], f[1])
			_stand(not word, off)
			await _calm(1.4)
			_stand(not word, off)
			if M._arg("hurried") != "":
				boss.life = boss.max_life * 0.2
			if not word:
				boss.h2.a1["meld"] = (WS.D()["meldIds"] as Array).find(w)
				boss.h2.a1["highNext"] = 1 if M._arg("out") != "" else 0
			boss.h2.start_act(boss, boss.h2.acts(), WS.ix(w if word else "meld"), h)
			var act = boss.h2.act
			var n := 0
			var was := -1.0
			while is_same(boss.h2.act, act) and float(act["t"]) < till and n < 300:
				await _snap("%s_%03d" % [w, n])
				n += 1
				was = act["t"]
				if M._arg("struck") != "" and was > float(M._arg("struck")):
					preload("res://scripts/act3/ws_anew_rules.gd").broken(boss.h2, boss, h)
					for k in 24:
						await _snap("%s_%03d" % [w, n])
						n += 1
						await M.get_tree().process_frame
					break
				await M.get_tree().process_frame
			print("WSFORGE %s: %d pictures, to %.2f s" % [w, n, was])
			# (what was heard of him, and what of the forge and its voices still sounds)
			var sfx = M._monsters.sfx
			print("WSHEARD %s: %s; still sounding: %s" % [w, ", ".join(sfx.heard.filter(func(q): return str(q[0]).begins_with("ws")).slice(-14).map(func(q): return q[0])),
				", ".join(sfx._voices.filter(func(v): return v.playing and v.stream != null and (v.stream.resource_path.get_file().begins_with("wsw_") or v.stream.resource_path.get_file().begins_with("wsg_"))).map(func(v): return v.stream.resource_path.get_file()))])


func _ailing() -> void:
	for foot in [false, true]:
		for q in ["none", "burn_t", "poison_t", "chill_t"]:
			_stand(foot, Vector2(3.4, 1.0))
			for k in ["burn_t", "poison_t", "chill_t"]:
				boss.set(k, 4.0 if k == q else 0.0)
			await _calm(0.5)
			await _snap("ails_%s_%s" % ["foot" if foot else "saddle", q])
			var over = M.fx.figures._tints.get(boss.get_instance_id()) if M.get("fx") != null else null
			print("WSAILS %s: %s" % [q, "no tint" if over == null or not over.visible else "tinted, by his own look-up %s" % (over.material == load("res://scripts/anew.gd").flat(boss._sprite))])


func _sides() -> void:
	var most := 0.0
	var bad := 0
	for foot in [false, true]:
		for k in 8:
			_stand(foot, Vector2.from_angle(k * PI / 4.0) * 3.0)
			await _calm(0.35)
			var held := 0.0
			for a in [boss.art, M._monsters.figure_of(AN.SHADE)]:
				if a != null:
					for s in a.sheets:
						held += s.get_width() * s.get_height() / 1e6 if s != null else 0.0
			most = maxf(most, held)
			var side: int = boss.art.side_of(boss.face.x, boss.face.y, true)[0]
			var ok: bool = boss._sprite.texture != null and boss._list != "" and not boss._sprite.flip_h
			bad += 0 if ok else 1
			print("WSANEW SIDE %s %d: painted from side %d, %s, %.1f MB held" % ["foot" if foot else "saddle", k, side, "ok" if ok else "WRONG", held])
	print("WSANEW SIDES %s: the most held %.1f MB" % ["OK" if bad == 0 else "%d WRONG" % bad, most])


func _poses(list := POSES) -> void:
	for q in list:
		if M._arg("pose") != "" and not (q[0] in M._arg("pose").split(",")):
			continue
		var off: Vector2 = q[3]
		if M._arg("face") != "":
			var f := M._arg("face").split_floats(",") as PackedFloat64Array
			off = Vector2(f[0], f[1]).normalized() * off.length()
		_stand(q[4], off)
		await _calm(1.4)
		_stand(q[4], off)
		if q[0] == "fall":
			boss.world = Vector2(8.5, 11.0)
			h.world = boss.world + off
		if str(q[5]) != "":
			boss.h2.a1["meld"] = (WS.D()["meldIds"] as Array).find(q[5])
		boss.h2.a1["fx"] = boss.face.x
		boss.h2.a1["fy"] = boss.face.y
		boss.h2.start_act(boss, boss.h2.acts(), WS.ix(q[1]), h)
		var last := 0.0
		var since := 0.0
		var i := 0
		var broke := false
		while i < q[2].size() and since < 12.0 and is_instance_valid(boss):
			await M.get_tree().process_frame
			since += M.get_process_delta_time()
			if M._arg("what") == "beside":
				M.fx.floaters.clear()
				if M.fx._text != null:
					M.fx._text.visible = false
				h.bar_off = true
				boss._bar = 0.0
			if q[0] == "broken" and since > 1.2 and not broke:
				broke = true
				preload("res://scripts/act3/ws_anew_rules.gd").broken(boss.h2, boss, h)
			# (the hero has read the warning, and stands in the strip that is spared)
			if q[0] == "avalanche" and M._arg("what") in ["stills", "beside"]:
				for p in boss.mgr.perils.list:
					if str(p.get("a1", "")) == "wsboss:avalanche" and float(p["t"]) > 0.9:
						var f := Vector2(p["fx"], p["fy"])
						h.world = Vector2(12, 12) + Vector2(f.y, -f.x) * float(p["lay"].get("side", 1)) * 7.15
			if q[0] == "ash" and since > 0.5:
				h.world = Vector2(15.0, 7.5)
			if q[0] == "high":
				boss.h2.a1["high"] = 1
				if boss._list == "hailstorm":
					boss._list = "meldhigh"
			var at: float = boss.h2.act["t"] if boss.h2.act != null and q[0] != "broken" and since < float(boss.h2.acts()[WS.ix(q[1])]["long"]) else since
			last = at
			if at >= float(q[2][i]) - 0.001:
				await _snap("%s_%d" % [q[0], i])
				if M._arg("what") == "beside":
					print("WSSCALE %s %.4f" % [q[0], h.get_global_transform_with_canvas().get_scale().x * M.get_viewport().get_texture().get_width() / M.get_viewport().get_visible_rect().size.x])
				i += 1
		print("WSANEW %s: %d pictures, the last at %.2f" % [q[0], i, last])
		# (and what stands there once he is gone: nothing of him)
		if q[0] == "death":
			var gone := 0.0
			var n := 0
			while gone < 0.7 and n < 200:
				await M.get_tree().process_frame
				n += 1
				if not is_instance_valid(boss) or boss.dead:
					gone += M.get_process_delta_time()
					if is_instance_valid(boss) and boss._sprite.visible:
						print("WSANEW death: HE STANDS THERE AGAIN, WRONG")
			await _snap("death_after")
	print("WSANEW POSES done")
