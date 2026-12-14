## THE APP STORE'S PICTURES (the audit's launch blocker `ios-listing`): the game as it is, played by its own rules and pictured at
## an iPhone's own size, as checks/store_shots_check.gd and scripts/check_store.gd picture it for Google Play (the hero made ready
## the same way: his level, his talents spent, every word slot filled, the fingers' buttons up). Nothing of the game is changed;
## this only drives it, and draws nothing over it. One scene a run:
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -s res://checks/store_ios_check.gd -- \
##     --place=town --cls=<hero> --asapp=iOS --phone=2796x1290 --touch=1 --ios_scene=<scene> --store_out=<png> [scene's own]
## `--asapp=iOS`: the hero cards as the iPhone's app shows them (class_words.gd app_os). Not `--android=1`: the iPhone's screen.
## Scenes (docs/publishing/store/ios/README.md says which hero and which arguments made each picture):
##   fight    a pack of the floor's own coming at the hero, his blows flying into it (`--floor=`, `--level=`, `--hits=`,
##            `--move=hold|tap`, `--away=`, `--keep=`, `--kind=`, `--from=`)
##   burn     wordsmithing: the gear screen, a word pressed and then his weapon: BURN IT asked, what it could become on the card
##   gear     the gear screen, a fine piece of the floor's in his bag pointed at: its card open
##   cards    the hero choice, all six
##   town     his town by night, by the wordsmith's ring
##   boss     a floor's boss mid-act, its warning on the floor (`--boss=chained|queen|king`)
##   meld     the wordsmith's melding stone, two runes laid in, MELD pressed: the meld being made
##   talents  the talent tree
##   rim      the Shaft's Rim, endless open
extends SceneTree

const CheckStore := preload("res://scripts/check_store.gd")
const CheckCity := preload("res://scripts/check_city.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var S


func _arg(k: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return ""


func _initialize() -> void:
	change_scene_to_file("res://scenes/main.tscn")
	_go.call_deferred()


func _wait(s: float) -> void:
	await create_timer(s).timeout


## Nothing over the picture that a player would not have there: no card of a word just come by, no floor's name across the
## screen, no line of the guide's.
func _clean() -> void:
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.05)


func _go() -> void:
	# (the window at the screen's corner, so that the screen's own picture of it is whole: `--screen_out`)
	DisplayServer.window_set_position(Vector2i(0, 0))
	await _wait(3.0)
	M = current_scene
	h = M.hero
	S = CheckStore.new()
	S.M = M
	S.h = h
	h.unhurt = true
	M._touch.on = true
	M.loot.taught = true
	h.walked = 500.0
	# (the cult's strongholds already taught and their pages his: no quest lines at the top or on the left over a fight)
	if M.quest610 != null:
		M.quest610.roll_taught = true
		M.quest610.roll = "given"
	var lv := int(_arg("level")) if _arg("level") != "" else 14
	var out := _arg("store_out")
	match _arg("ios_scene"):
		"fight":
			var front: Array = Array(_arg("front").split(",")) if _arg("front") != "" else ["fire", "swift"]
			var behind: Array = Array(_arg("behind").split(",")) if _arg("behind") != "" else ["lightning", "vast"]
			await S._ready_hero(lv, front, behind, [[["frost", "lasting"], ["twin", "power"]], [["swift", "heavy"], ["lasting", "precise"]]], ["swift", "vast", "lasting", "frost", "twin", "precise"])
			await S._go(_arg("floor") if _arg("floor") != "" else "floor11")
			var near = _pack()
			print("STORE FIGHT pack: ", near.kind if near != null else "none")
			if near != null:
				var away := float(_arg("away")) if _arg("away") != "" else 5.5
				h.world = M._spot_near(near.world, away, h.world)
				var keep := float(_arg("keep")) if _arg("keep") != "" else 0.0
				for o in M._monsters.list:
					if not is_instance_valid(o) or o.dead:
						continue
					var d: float = o.world.distance_to(near.world)
					if d < 8.0:
						M._monsters.wake(o)
					elif keep > 0.0 and d > keep:
						o.queue_free()
				h.face = (near.world - h.world).normalized()
			await M._wait(float(_arg("settle")) if _arg("settle") != "" else 0.6)
			var hits := int(_arg("hits")) if _arg("hits") != "" else 10
			for i in hits:
				if _arg("move") == "hold":
					h.auto_whirl = true
				else:
					h.auto_attack = true
				await M._wait(0.1)
			await _clean()
			await M._snap(out)
			h.auto_whirl = false
		"boss":
			await _boss(_arg("boss") if _arg("boss") != "" else "chained", out)
		"burn":
			await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			if _arg("floor") != "":
				await S._go(_arg("floor"))
			for w in ["frost", "poison", "swift", "heavy", "vast", "fire"]:
				M.loot.give_word(w)
			M.loot.offered = ""
			# (a weapon of his own kind from the floor's finds, in his bag: the word goes onto it)
			var piece: Dictionary = _weapon(int(_arg("rarity")) if _arg("rarity") != "" else 2)
			M.loot.bag.append(piece)
			var at: int = M.loot.bag.size() - 1
			await M._wait(1.2)
			M._hud.floor_card = {}
			M._inv.open_on(0)
			M._inv._page = _arg("page") if _arg("page") != "" else "gear"
			await M._wait(0.6)
			var inv = M._inv
			var w := _arg("word") if _arg("word") != "" else "fire"
			var tile = _tile_of(inv, w)
			if tile != null:
				await _tap(inv, tile)
			await M._wait(0.3)
			await _tap(inv, inv._cell_rect(at))
			await M._wait(0.6)
			print("STORE BURN pending: ", not inv._pending.is_empty(), " word in hand: ", inv._word)
			if _arg("burned") == "1":
				inv._press("yes", null)
				await M._wait(0.9)
			await _clean()
			await M._snap(out)
		"gear":
			await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			if _arg("floor") != "":
				await S._go(_arg("floor"))
			for w in ["frost", "poison", "swift", "heavy", "vast"]:
				M.loot.give_word(w)
			M.loot.offered = ""
			# (`--dress=1`: a piece of the floor's own in every slot he has, a mix of finds (loot.gd roll_gear, plain, better, hoard),
			# worn as a press on it in the bag wears it: equip_from_bag; one that would not fit his weapon's other hand left out)
			if _arg("dress") == "1":
				var guard := 0
				var q0 := 0
				while guard < 400:
					guard += 1
					var empty: Array = M.loot.gear.keys().filter(func(k): return M.loot.gear[k] == null)
					if empty.is_empty():
						break
					var it: Dictionary = M.loot.roll_gear(q0 % 3)
					q0 += 1
					var sl: Array = M.loot.slots_for(it)
					if sl.any(func(x): return empty.has(x)) and str(it.get("slot", "")) != "mainhand":
						M.loot.bag.append(it)
						M.loot.equip_from_bag(M.loot.bag.size() - 1)
				print("STORE GEAR dressed: ", M.loot.gear.keys().filter(func(k): return M.loot.gear[k] != null).size(), " of ", M.loot.gear.size(), " slots")
			for q in 5:
				M.loot.bag.append(M.loot.roll_gear(2 + q % 2))
			# (the finest of a few of the floor's hoards, as a lucky find)
			var fine: Dictionary = {}
			for t in int(_arg("tries")) if _arg("tries") != "" else 40:
				var it: Dictionary = M.loot.roll_gear(2)
				if fine.is_empty() or int(it.get("rarity", 0)) > int(fine.get("rarity", 0)):
					fine = it
			M.loot.bag.append(fine)
			var at2: int = M.loot.bag.size() - 1
			await M._wait(1.2)
			M._hud.floor_card = {}
			M._inv.open_on(0)
			M._inv._page = _arg("page") if _arg("page") != "" else "gear"
			M._inv._word = ""
			await M._wait(0.6)
			M._inv._word = ""
			# (his finger's tap on the piece: its card pinned beside it, as a phone reads a piece)
			if _arg("tap") != "0":
				await _tap(M._inv, M._inv._cell_rect(at2))
			await M._wait(0.4)
			print("STORE GEAR the piece: ", fine.get("name", ""), " rarity ", fine.get("rarity", -1))
			await _clean()
			await M._snap(out)
		"cards":
			var cc = M.cards_up(M.place)
			cc.pointer = Vector2(2, 2)
			await _run_paused(1.0)
			await M._snap(out)
		"town":
			await S._ready_hero(lv, ["fire"], ["frost"], [[["lasting"], ["lightning"]], [["swift"], ["heavy"]]], ["vast", "swift", "lasting", "lightning", "splitting", "volatile"])
			await M.go_to("town", "start")
			await M._wait(2.0)
			h._turn(Vector2(1.0, 1.0).normalized())
			M._hud.floor_card = {}
			await M._wait(0.4)
			await _clean()
			await M._snap(out)
		"meld":
			await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			var L = M.loot
			var a := _arg("a") if _arg("a") != "" else "fire"
			var b := _arg("b") if _arg("b") != "" else "frost"
			print("STORE MELD step: town")
			await M.go_to("town", "start")
			await M._wait(2.0)
			# (the Meldstone given to the wordsmith long since: he melds)
			L.meld_ask = true
			L.meld = "open"
			L.meld_taught = true
			L.furnace = "done"
			for w in [a, b, "swift", "heavy", "poison", "vast", "lightning", "twin"]:
				L.give_word(w)
			if M.quest610 != null:
				M.quest610.dust = 12
			print("STORE MELD step: at the smith")
			h.world = M._spot_near(M.town.smith_at(), 1.4, h.world)
			await M._wait(0.4)
			M._hud.floor_card = {}
			M._inv.open_wordsmith()
			await M._wait(0.5)
			print("STORE MELD step: his screen ", M._inv.visible, " ", M._inv.wsmith)
			M._inv._press("ws_tab", null)
			await M._wait(0.4)
			print("STORE MELD step: the stone ", M._inv.wsmith)
			M._inv._ms_lay(a)
			await M._wait(0.5)
			M._inv._ms_lay(b)
			await M._wait(0.5)
			if _arg("pressed") != "0":
				M._inv._press("ws_meld", null)
				await M._wait(float(_arg("after")) if _arg("after") != "" else 0.9)
			print("STORE MELD ", a, " + ", b, " = ", Words.meld_of(a, b))
			await _clean()
			await M._snap(out)
		"meldprobe":
			# (LEAD: the Meldstone's state set on him before his town is laid, as the first staging of `meld` did: what then
			# holds the game; a line a second for 12 s)
			var L2 = M.loot
			L2.meld_ask = true
			L2.meld = "open"
			L2.meld_taught = _arg("taught") != "0"
			L2.furnace = _arg("furnace") if _arg("furnace") != "" else "done"
			if _arg("words") == "1":
				await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
				for w in ["fire", "frost", "swift", "heavy", "poison", "vast", "lightning", "twin"]:
					L2.give_word(w)
				if M.quest610 != null:
					M.quest610.dust = 12
			print("STORE PROBE set: meld ", L2.meld, " taught ", L2.meld_taught, " furnace ", L2.furnace, " burn_tut ", L2.burn_tut)
			M.go_to("town", "start")
			for i in 12:
				await _wait(1.0)
				print("STORE PROBE t=%d place %s going %s paused %s mini %s inv %s cards %s burn_tut %s" % [i + 1, M.place, M._going, paused,
					M._mini.open if M._mini != null else "-", M._inv.visible, M.get("_cards") != null and is_instance_valid(M.get("_cards")), L2.burn_tut])
			await _snap_any(out)
		"talents":
			await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			if _arg("floor") != "":
				await S._go(_arg("floor"))
			await M._wait(1.0)
			M._hud.floor_card = {}
			M._inv.open_talents()
			await M._wait(0.8)
			await _clean()
			await M._snap(out)
		"rim":
			await S._ready_hero(lv, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			M.way_depth = 20
			M.loot.cleared = 20
			M.endless = 1
			M.endless_floor = M.endless_floor_for(1, 20)
			await M.go_to("rim", "start")
			await M._wait(float(_arg("settle")) if _arg("settle") != "" else 7.0)
			if _arg("face") != "":
				var f := _arg("face").split(",")
				h._turn(Vector2(float(f[0]), float(f[1])).normalized())
			M._hud.floor_card = {}
			await M._wait(0.4)
			await _clean()
			await M._snap(out)
	print("STORE IOS SHOT ", out, " ", DisplayServer.window_get_size())
	# (`--screen_out=`: the screen itself as the window shows it, the engine's letterbox and all, to set beside the picture)
	if _arg("screen_out") != "":
		await RenderingServer.frame_post_draw
		var img: Image = DisplayServer.screen_get_image(DisplayServer.window_get_current_screen())
		var pos: Vector2i = DisplayServer.window_get_position()
		var sz: Vector2i = DisplayServer.window_get_size()
		if img != null:
			img.get_region(Rect2i(pos, sz)).save_png(_arg("screen_out"))
			print("STORE SCREEN ", _arg("screen_out"), " ", img.get_size(), " at ", pos)
	quit()


## A picture of the screen whatever holds the game.
func _snap_any(out: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png(out)


## The game paused (the hero cards hold it), its time run on all the same.
func _run_paused(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await process_frame
		t += 1.0 / 30.0


## A floor's boss mid-act, the hero at him, his warning on the floor (check_store.gd's own stagings).
func _boss(which: String, out: String) -> void:
	match which:
		"chained":
			await S._ready_hero(9, ["fire"], ["power"], [[["swift"], ["frost"]], [["heavy"], ["lightning"]]], ["swift", "heavy", "twin", "frost", "lightning", "precise"])
			await S._go("floor3")
			var b = M._d_boss()
			S._alone(b, 0.0)
			h.world = M._spot_near(b.world, 2.6, h.world)
			await M._wait(0.8)
			var i: int = b.h2.ACTS.map(func(x): return x["id"]).find(_arg("act") if _arg("act") != "" else "hook")
			b.h2._start(b, i, h)
			if _arg("move") == "hold":
				h.auto_whirl = true
			else:
				for k in 4:
					h.auto_attack = true
					await M._wait(0.1)
			await M._wait(float(_arg("at")) if _arg("at") != "" else 0.55)
			await _clean()
			await M._snap(out)
			h.auto_whirl = false
		"queen":
			await S._ready_hero(18, ["frost", "piercing"], ["lightning", "vast"], [[["fire", "lasting"], ["swift", "power"]], [["swift", "twin"], ["lasting", "heavy"]]], ["piercing", "vast", "swift", "fire", "lasting", "volatile"])
			await S._go("floor18")
			var q = null
			for o in M._monsters.list:
				if is_instance_valid(o) and o.boss and o.kind == "gqueen":
					q = o
			S._alone(q, 0.0)
			h.world = M._spot_near(q.world, 5.0, h.world)
			await M._wait(2.5)
			var A: Array = q.h2.acts()
			var k: int = A.map(func(x): return x["id"]).find(_arg("act") if _arg("act") != "" else "gqueen:shatter")
			CheckCity._ready_only(q, maxi(k, 0))
			await M._wait(float(_arg("at")) if _arg("at") != "" else 1.6)
			h.auto_attack = true
			await M._wait(0.3)
			await _clean()
			await M._snap(out)
		"king":
			await S._ready_hero(19, ["piercing", "swift"], ["lightning", "precise"], [[["frost", "lasting"], ["twin", "power"]], [["swift", "heavy"], ["lasting", "twin"]]], ["swift", "precise", "vast", "frost", "bleeding", "twin"])
			await S._go("floor19")
			var kg = M._d_boss()
			S._alone(kg, 0.0)
			for d in M._doors.map.doors:
				if d["kind"] == "bossgate" and int(d["want"]) == 1:
					M._doors._drop(d)
			M._doors._met = true
			M._doors.intro_t = 0.0
			kg.waits = false
			h.world = M._spot_near(kg.world + Vector2(2.0, 2.0), 6.0, h.world)
			await M._wait(1.0)
			var A2: Array = kg.h2.acts()
			kg.h2.start_act(kg, A2, A2.map(func(x): return x["id"]).find(_arg("act") if _arg("act") != "" else "gking:charge"), h)
			h.face = (kg.world - h.world).normalized()
			for i in 4:
				h.auto_attack = true
				await M._wait(0.1)
			await M._wait(float(_arg("at")) if _arg("at") != "" else 0.0)
			kg._not_yet = 0.0
			await _clean()
			await M._snap(out)


## A weapon of his own kind as the floor finds them (loot.gd roll_gear), of `rarity` or better, its room left for a word.
func _weapon(rarity: int) -> Dictionary:
	var kind: String = M.loot.own_kind()
	for i in 80:
		var it: Dictionary = M.loot.roll_gear(rarity)
		if str(it.get("slot", "")) == "mainhand" and str(it.get("kind", "")) == kind:
			return it
	return M.loot.roll_gear(rarity)


func _tile_of(inv, w: String):
	for c in inv._pouch:
		if not c.get("lex", false) and c["w"] == w:
			return c["r"]
	return null


## A tap on a place of the gear screen (inventory.gd _pressed and _released: what a finger's tap does there).
func _tap(inv, r: Rect2) -> void:
	var at := r.get_center()
	inv._mouse = at
	inv._pressed(at)
	inv._released(at)
	inv._mouse = Vector2(-1000, -1000)
	inv.queue_redraw()
	await process_frame
	await RenderingServer.frame_post_draw


## The nearest pack of three or more of the floor's own (not a boss, not a stronghold's guard: packs 9100 and on).
func _pack():
	var best = null
	var bd := 1e9
	var from := float(_arg("from")) if _arg("from") != "" else 0.0
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.dead or o.boss or o.pack_id >= 9100:
			continue
		if _arg("kind") != "" and not o.kind in _arg("kind").split(","):
			continue
		var n := 0
		for p in M._monsters.list:
			if is_instance_valid(p) and p != o and not p.dead and p.pack_id < 9100 and p.world.distance_to(o.world) < 5.0:
				n += 1
		var d: float = o.world.distance_to(h.world)
		if n >= 2 and d >= from and d < bd:
			bd = d
			best = o
	return best
