## THE SWAMP COLOSSUS'S STONE, floor 10 (game/act1_layout.ts stoneOn lays it: an island of its own beyond the halls, the water all round
## it but for a jetty down from the middle of its near edge; game.ts updateStone, acrossToStone, meetOutdoorBoss; main.ts zoomWanted;
## render.ts mothLean):
##   ACROSS TO IT: walking to within 0.8 of the landing on the boss's ground (the middle of his ground) carries the hero across, the
##     curtain drawn as for any way: set down 2.4 tiles out along the jetty from the stone's near edge, at its middle, facing the stone;
##     the boss woken. BACK: walking out past 3.2 tiles along the jetty carries him back to the landing (set down 1.4 tiles each way off
##     it, facing away from it), before the fight begins or once it is won, not in the middle of it.
##   HIS GROUND COME INTO (meetOutdoorBoss, BOSS_INTRO): the boss woken, his roar, his line said and his name across the screen.
##   THE PICTURE DRAWN BACK (his 9 Nov 07:48: “The camera needs to zoom out during the fight, you can’t really see anything from where
##     it is currently.”): on the stone and its jetty the world drawn larger than the screen and shrunk to it, so that at least 500 by
##     330 game pixels are seen, eased in and out (2.5 a second); and the picture leaning up toward him in the water, 55 game pixels;
##     as his phase ends and he changes, nothing hurting the hero, the picture turned on him, all of him on the screen, his middle at
##     the water 0.6 of the way down it. The lean glides 3 a second.
## (Left out: the game's boss's ground is a blob of its own shape; here "come into" is "well inside the boss's room", its bounding
## box less a tile and a half each side.)
extends Node

const F := preload("res://scripts/act1/colossus_fight.gd")
const Colossus := preload("res://scripts/act1/colossus.gd")
const Art := preload("res://scripts/act1/colossus_art.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
const Giant := preload("res://scripts/act1/eye_giant.gd")
const Gate := preload("res://scripts/act1/f10_gate.gd")
const Belly := preload("res://scripts/act1/eye_belly.gd")
const Inside := preload("res://scripts/act1/eye_belly_draw.gd")
const Feast := preload("res://scripts/act1/eye_feast.gd")
const FeastShow := preload("res://scripts/act1/eye_feast_draw.gd")
const Army := preload("res://scripts/act1/eye_feast_army.gd")
const BossCine := preload("res://scripts/boss_cine.gd")

## (game.ts STONE_LANDING: how near the landing carries him across)
const LANDING := 0.8
## (main.ts COLOSSUS_VIEW; render.ts COLOSSUS_LEAN, COLOSSUS_SHOW, MOTH_LEAN.glide)
const VIEW := {"h": 330.0, "w": 500.0, "ease": 2.5}
const LEAN := 55.0
const SHOW := 0.6
const GLIDE := 3.0
## (the game's screen, game pixels)
const SCREEN := Vector2(480, 270)
## (main.gd CURTAIN: the curtain drawn as he goes, and lifted)
const CURTAIN := 0.35

var main
var map
var hero
var monsters
var stone := Vector2.INF
var landing := Vector2.INF
var met := false
## (him painted again: from his middle at the water to over his eye at its highest and his bar over that; from the hero's feet to the picture's bottom)
const ALL_OF_HIM := 174.0
## (in his phase 3, hauled up on the edge: over his eye as it is wound up to be thrown down)
const CLOSE_BY := 174.0
const UNDER_HERO := 64.0
var zoom := 1.0
var lean := Vector2.ZERO
var _going := false
## (FLOOR 10'S WAY IN TO ITS BOSS, act1/f10_gate.gd, on: whether the causeway's end carries him over again: only once he has walked
## ARM back from it)
var _armed := true


func _ready() -> void:
	# (after the hero's own step, which sets his camera: the picture drawn back and leaned over it)
	process_priority = 100
	if map.stone != null:
		stone = Vector2(float(map.stone["cx"]), float(map.stone["cy"]))
	if map.landing != null:
		landing = Vector2(float(map.landing["x"]), float(map.landing["y"]))
	if stone != Vector2.INF and Feast.on(main):
		_opens()


## (floor 10's map keeps two rows of its flags shut, four and two, on both sides of where the jetty comes in, though they are whole and but five low kerb stones stand on them: HE EATS THE FLOOR is
## walked all over, and only the kerb stones themselves are in one's way (KERBS; one whose sett he bit away is gone with it, act1/eye_feast_draw.gd `_props`). What the fight takes from it, it asks for itself: eye_feast_boss.gd `_tiles`)
const KERBS := [Vector2(2.5, 1.58), Vector2(3.6, 1.58), Vector2(4.7, 1.58), Vector2(2.5, 3.42), Vector2(3.6, 3.42)]  # (src/art/fen_anew.ts `kerb`, tiles from the stone's middle)
func _opens() -> void:
	var half := {}
	for ty in range(floori(stone.y) - 13, floori(stone.y) + 14):
		for tx in range(floori(stone.x) - 13, floori(stone.x) + 14):
			var i: int = ty * int(map.w) + tx
			var p := F.world_to_stone(stone, tx + 0.5, ty + 0.5)
			if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h or p.x < 0.0 or p.x > 17.0 or p.y < 0.0 or p.y > 11.4 or map.tiles[i] != map.FLOOR or map.walk[i] == 1:
				continue
			map.walk[i] = 1
			if p.y > 11.0:
				half[i] = true
	if half.is_empty():
		return
	# (one of them lies half over its front edge: only the half that is stone)
	var old = map.fence
	map.fence = func(x: float, y: float, r: float) -> bool:
		if half.has(floori(y) * int(map.w) + floori(x)) and F.world_to_stone(stone, x, y).y > 10.8:
			return false
		for k in KERBS:
			var d := Vector2(x, y) - stone - (k as Vector2)
			if absf(d.x) < 0.15 + r * 0.5 and absf(d.y) < 0.11 + r * 0.5:
				return false
		return old == null or old.call(x, y, r)


## (BOSS INTROS) Whether his entrance is to be played: for HE EATS THE FLOOR (act1/eye_feast.gd) the one with his new body.
func _scene(b) -> bool:
	return BossCine.takes(b) and (not Feast.on(main) or _cine().get("EYE_ANEW_INTRO") == true)


func _cine():
	return load("res://scripts/boss_cines/%s.gd" % ("eye_anew" if Feast.on(main) else "eye"))


func _boss():
	for m in monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			return m
	return null


func _process(dt: float) -> void:
	if stone == Vector2.INF or hero == null:
		return
	_meet()
	_ways()
	if Feast.on(main):
		_feast(dt)
		return
	_camera(dt)
	if Anew.EYE_ANEW:
		_pads_in -= dt
		if _pads_in <= 0.0:
			_pads_in = 0.4
			_pads()
		# (what stands is shown and hidden by where the hero is, every frame: these stay under)
		for c in _under:
			if is_instance_valid(c):
				c.visible = false
		# (in his belly nothing of the hall is seen; and whatever ends that, his third act or the hero's, the hall comes back)
		if not Inside.now.is_empty():
			var b = _boss()
			var f = b.h2.a1.get("fight") if b != null and b.h2 != null else null
			if f == null or not f.mode in ["swallow", "belly", "retch"]:
				Inside.close()
				hero.ride_lift = 0.0
			elif main.look != null:
				var q6 = main.get("quest610")
				Inside.hide_hall(main.look.stands, [main.look.get("_glow_root"), q6.get("pillars") if q6 != null else null])


## HE EATS THE FLOOR (act1/eye_feast.gd): his fight begun anew, or over, or left: the stone whole again. The picture stands on all of his stone and leans a
## little after the hero, further back where all of him is up.
var _held_by = null
func _feast(dt: float) -> void:
	var b = _boss()
	var f = b.h2.a1.get("fight") if b != null and b.h2 != null else null
	Army.step(main, stone, dt, f if f != null else _held_by)
	if f != null:
		_held_by = f
	elif _held_by != null and _held_by.mode != "won":
		# (he is made anew: begun again)
		_held_by = null
		FeastShow.close()
		load("res://scripts/act1/eye_feast_boss.gd").put_back()
		Inside.close()
		hero.ride_lift = 0.0
	if not FeastShow.G.is_empty() and float(FeastShow.G["end"]) >= 0.0:
		FeastShow.ending(dt, hero)
	if not Inside.now.is_empty():
		var q6 = main.get("quest610")
		Inside.hide_hall(main.look.stands, [main.look.get("_glow_root"), q6.get("pillars") if q6 != null else null])
	var cam: Camera2D = hero._cam
	if cam == null:
		return
	var f2 = FeastShow.G.get("f")
	var here: bool = on_stone() or not Inside.now.is_empty() or (f2 != null and f2.mode in ["swallow", "belly"])
	var px := func(w: Vector2) -> Vector2: return Vector2(w.x - w.y, (w.x + w.y) * 0.5) * 32.0
	var o: Vector2 = px.call(hero.world)
	var mid: Vector2 = px.call(stone)
	var want := 1.0
	var to := Vector2.ZERO
	var fast := 2.6
	if not Inside.now.is_empty():
		# (inside him there is no outside: his flesh goes on to every edge of the picture)
		zoom = SCREEN.y / 366.0
		lean = mid + Vector2(0, -44.0) - o
		# (his eye's end: near enough to be seen)
		var near := FeastShow.near()
		if near > 0.0:
			zoom = lerpf(zoom, 1.45, near)
			lean = (mid + Vector2(0, -44.0)).lerp(FeastShow.near_at() + Vector2(0, -8.0), near) - o
		cam.zoom = Vector2(zoom, zoom)
		RenderingServer.set_default_clear_color(Color("#0b0610"))
		cam.offset += lean + Vector2(0, roundf(Giant.tip) * 2.0)
		return
	if here:
		# (nearer while no more of him is out than an arm)
		want = 0.93
		var at := Vector2(0, -44.0)
		var pull := 0.3
		if f2 != null:
			var k: String = f2.mv.get("k", "")
			if k in ["spit", "eye"]:
				# (all of him under his bar, his lid clear of it, and the hero over the buttons)
				at = Vector2((float(f2.mv["u"]) - 8.5) * 22.0, -242.0)
				want = 0.70
				pull = 0.12
				fast = 5.0
				if k == "eye":
					# (drawn back it stands high over his crown: room for it; and stuck in the stone, it and the hero are what one looks at: a little nearer)
					var t_: float = f2.mv.get("t", 0.0)
					var hit_: float = f2.mv["hit"]
					var high_ := smoothstep(hit_ - 0.80, hit_ - 0.42, t_) * (1.0 - smoothstep(hit_ - 0.02, hit_ + 0.12, t_))
					var near_ := smoothstep(hit_ + 0.10, hit_ + 0.30, t_) * (1.0 - smoothstep(hit_ + float(Feast.EYE["stuck"]) - 0.1, hit_ + float(Feast.EYE["stuck"]) + 0.2, t_))
					at.y += -52.0 * high_ + 22.0 * near_
					want += -0.05 * high_ + 0.055 * near_
			elif k == "laser":
				# (all of him, all of the stone he hunts the hero over; nearer while his eye lies there)
				var t_: float = f2.mv.get("t", 0.0)
				var lies_ := smoothstep(float(f2.mv["ends"]) + 0.2, float(f2.mv["ends"]) + 0.7, t_) * (1.0 - smoothstep(float(f2.mv["home"]) - 0.1, float(f2.mv["home"]) + 0.2, t_))
				var fires_: float = f2.mv["fires"]
				var high_ := smoothstep(fires_ - 0.95, fires_ - 0.5, t_) * (1.0 - smoothstep(fires_ + 0.02, fires_ + 0.25, t_))
				at = Vector2((float(f2.mv["u"]) - 8.5) * 16.0, -214.0 + 30.0 * lies_ - 46.0 * high_)
				want = 0.68 + 0.06 * lies_ - 0.035 * high_
				pull = 0.10
				fast = 5.0
			elif k == "arm":
				# (ALL OF THE ARM IS IN THE PICTURE as it stands drawn back; before the far side, higher and a little further off)
				var r2: Vector2 = f2.mv["root"]
				if r2.y < 0.0 and r2.x > -0.4 and r2.x < 17.4:
					at = Vector2((r2.x - 8.5) * 18.0, -229.0)
					want = 0.76
					pull = 0.12
				else:
					at = Vector2(90.0 * signf(r2.x - 8.5), -96.0)
					want = 0.85
					pull = 0.20
				fast = 6.5
			elif k == "drink":
				# (when he is gone and the waves come, a little nearer)
				var comes: bool = float(f2.mv.get("t", 0.0)) > float(Feast.DRINK["back"]) - 0.4
				at = Vector2(0, -232.0 if not comes else -196.0)
				want = 0.63 if not comes else 0.70
				pull = 0.1
			elif k == "rake":
				# (all of him behind the one end, and all of the stone to the other)
				var rears_ := 1.0 - smoothstep(float(Feast.RAKE["rise"]) + float(Feast.RAKE["reach"]) - 0.02, float(Feast.RAKE["rise"]) + float(Feast.RAKE["reach"]) + 0.4, float(f2.mv.get("t", 0.0)))
				at = Vector2(128.0 * f2.side, -138.0 - 44.0 * rears_)
				want = 0.72 - 0.03 * rears_
				pull = 0.10
				fast = 5.0
			elif k in ["bite", "jam"]:
				var q: Dictionary = Feast.bite_at(f2.mv["site"])
				# (all of him under his bar: the further back he comes up, the higher it looks)
				at = Vector2(FeastShow.uv(q["u"], q["v"]).x * 0.42, -212.0 if float(q["v"]) < 5.0 else -70.0)
				want = 0.71 if float(q["v"]) < 5.0 else 0.79
				pull = 0.24
				fast = 5.0
				if k == "jam" and float(f2.mv.get("t", 0.0)) > 0.4:
					# (held fast he is there for a while, and his eye before one: a little nearer)
					at.y = -221.0 if float(q["v"]) < 5.0 else -62.0
					want = 0.74 if float(q["v"]) < 5.0 else 0.86
					fast = 1.6
			elif k == "close" or f2.mode == "swallow":
				var in_ := smoothstep(0.9, 2.1, f2.ph_t if f2.mode == "swallow" else 0.0)
				at = FeastShow.uv(f2.isle["u"], f2.isle["v"]) + Vector2(0, -96.0 + 34.0 * in_)
				want = 0.86 + 0.62 * in_
				fast = 4.0
				pull = 0.1
			elif f2.mode == "won":
				at = FeastShow.uv(f2.isle.get("u", 8.5), f2.isle.get("v", 6.0)) + Vector2(0, -218.0)
				want = 0.68
				pull = 0.1
		to = (mid + at).lerp(o + Vector2(0, -90.0), pull) - o
	zoom += (want - zoom) * (1.0 - exp(-dt * fast))
	if absf(want - zoom) < 0.002:
		zoom = want
	cam.zoom = Vector2(zoom, zoom)
	# (the picture stands still in the hall while he runs about on it: it is where it looks that glides, not how far it is from him)
	if here:
		if _looks == Vector2.INF:
			_looks = o + lean
		_looks = _looks.lerp(o + to, 1.0 - exp(-dt * (3.4 if fast < 3.0 else 5.5)))
		lean = _looks - o
	else:
		_looks = Vector2.INF
		lean = lean.lerp(Vector2.ZERO, 1.0 - exp(-dt * GLIDE))
	cam.offset += lean
	cam.offset.y += roundf(float(FeastShow.G.get("tip", 0.0)) * 0.35)
	# (his entrance has the camera, and gives it back: boss_cines/eye_anew.gd framed)
	if b != null and b.has_meta("eye_scene") and is_instance_valid(b.get_meta("eye_scene")):
		var out: Array = b.get_meta("eye_scene").framed(cam.global_position + cam.offset, zoom, get_viewport().get_visible_rect().size, dt)
		cam.zoom = Vector2.ONE * float(out[1])
		cam.offset = (out[0] as Vector2) - cam.global_position


var _looks := Vector2.INF


## (him painted again: the water's plants where he comes up go under as he rises: they stood before him, laid over his eye)
var _pads_in := 0.0
var _under := {}


func _pads() -> void:
	var b = _boss()
	var f = b.h2.a1.get("fight") if b != null and b.h2 != null else null
	if f == null or main.look == null or not (f.ph > 1 or f.mode == "change"):
		return
	var at := F.stone_to_world(stone, F.HIS_PLACE.x, F.HIS_PLACE.y)
	var mid := Vector2((at.x - at.y) * 32.0, (at.x + at.y) * 16.0)
	var box := Rect2(mid + Vector2(-620, -900), Vector2(1240, 1040))
	for c in main.look.stands.get_children():
		if c is Sprite2D and not c.has_meta("mon") and box.has_point(c.position):
			var r: Rect2 = c.get_rect()
			if r.size.x < 420.0 and r.size.y < 520.0:
				_under[c] = true
		elif c is Node2D and c.has_meta("look") and not c.has_meta("mon") and not c is Sprite2D and box.has_point(c.position) and c.position.y < mid.y:
			_under[c] = true


## (meetOutdoorBoss) His ground come into: he wakes, roars, says his line, and his name comes up across the screen.
func _meet() -> void:
	if met or not hero.alive:
		return
	var b = _boss()
	if b == null:
		return
	var inside := false
	for r in map.rooms:
		if r.get("kind", "") == "boss":
			var pad := 1.5
			inside = hero.world.x >= float(r["x"]) + pad and hero.world.y >= float(r["y"]) + pad and hero.world.x <= float(r["x"]) + float(r["w"]) - pad and hero.world.y <= float(r["y"]) + float(r["h"]) - pad
	# (set down on his stone at once, from the list of bosses: met, though he never came by the shore)
	if not inside and b.world.distance_to(hero.world) > 6.0 and not on_stone():
		return
	met = true
	# (THE BOSS FOUGHT AGAIN, main.gd BOSS_RETRY: his fight begun; he would wake where the way over begins: the causeway's near end by
	# its gateway (act1/f10_gate.gd, on), or beside the landing)
	if main != null:
		main.boss_fight_begun(wake_spot(), {}, true)
	# (BOSS INTROS, his own switch on, boss_cines/eye.gd: he sleeps on, and his line and his name are kept for his entrance, on the stone)
	if _scene(b):
		_cine().ahead()
		# (set down on his stone already, from the list of bosses, boss_fight.gd: nothing carries him over, which would wake him: _carry)
		if on_stone() and b.state == "sleep":
			b.wake_up()
		return
	if b.state == "sleep":
		monsters.wake(b)
	b.call_line(Colossus.LINES.pick_random(), Colossus.INTRO["sayFor"])
	if main != null:
		main.boss_card(b.title, Colossus.INTRO["secs"])


## (BOSS_RETRY) Where one fallen in his fight wakes: on the causeway's deck a little out from its gateway, facing the way over; or,
## without the causeway, where coming back sets one down, beside the landing.
func wake_spot() -> Vector2:
	var G = map.f10gate
	if G != null:
		return G.at(1.5)
	return landing + Vector2(1.4, 1.4) if landing != Vector2.INF else hero.world


## (BOSS_RETRY) His fight begun again from nothing, he where the way over begins: as when he first stood there, his ground already
## come into (met: no second roar as he wakes in it), the boss asleep till he is carried over (as _carry wakes him), the way over
## armed again.
func again() -> void:
	met = true
	_armed = true


## (updateStone) Across to the stone from the landing; back from the far end of its jetty, before his fight begins or once it is won.
func _ways() -> void:
	if _going or (main != null and main._going) or not hero.alive:
		return
	var G = map.f10gate
	if G != null:
		# (the causeway's far end carries him over; the landing nowhere)
		var s: float = G.along(hero.world)
		if s < G.len - Gate.ARM:
			_armed = true
		if _armed and s >= G.len - Gate.END and G.on_deck(hero.world, -0.6):
			_armed = false
			_carry(true)
			return
	elif landing != Vector2.INF and hero.world.distance_to(landing) < LANDING:
		_carry(true)
		return
	var p := F.world_to_stone(stone, hero.world.x, hero.world.y)
	if p.y > F.STONE["d"] + F.JETTY["out"] and absf(p.x - F.STONE["w"] / 2.0) < F.JETTY["half"] + 0.5:
		var b = _boss()
		var f = b.h2.a1.get("fight") if b != null and b.h2 != null else null
		if f == null or f.mode == "idle" or f.mode == "won":
			_carry(false)


## (leave 'stoneIn' / 'stoneOut', acrossToStone) The curtain drawn, him carried across, the curtain lifted.
func _carry(inward: bool) -> void:
	_going = true
	var curtain: ColorRect = main._curtain if main != null else null
	# (FLOOR 10'S WAY IN TO ITS BOSS: through the mist's own colour, a little slower, not the curtain's black)
	var G = map.f10gate
	if curtain != null and G != null:
		curtain.color = Color(Gate.MIST, curtain.color.a)
	if curtain != null:
		var tw := create_tween()
		tw.tween_property(curtain, "color:a", 1.0, Gate.MIST_IN if G != null else CURTAIN)
		await tw.finished
	hero._knock_t = 0.0
	if inward:
		# (BOSS_RETRY: over to his stone, his fight begun, whether or not his ground was met this time: after a fall, it was)
		if main != null and main.retry.is_empty():
			main.boss_fight_begun(wake_spot(), {}, true)
		hero.world = F.stone_to_world(stone, F.STONE["w"] / 2.0, F.STONE["d"] + F.JETTY["in"])
		hero._turn(Vector2(-sqrt(0.5), -sqrt(0.5)))
		var b = _boss()
		if b != null and b.state == "sleep":
			# (his entrance to come: awake without his roar)
			if _scene(b):
				b.wake_up()
			else:
				monsters.wake(b)
		# (and its scene made ready now, while nothing is seen)
		if b != null and _scene(b):
			_cine().ready_up(b, stone)
			for i in 4:
				await get_tree().process_frame
	elif G != null:
		# (back onto the causeway, a little short of its end, facing the clearing)
		hero.world = G.at(G.len - Gate.BACK_AT)
		hero._turn(-Gate.ALONG)
		_armed = false
	else:
		hero.world = landing + Vector2(1.4, 1.4)
		hero._turn(Vector2(sqrt(0.5), sqrt(0.5)))
	if curtain != null:
		var back := create_tween()
		back.tween_property(curtain, "color:a", 0.0, Gate.MIST_OUT if G != null else CURTAIN)
		await back.finished
		curtain.color = Color(0, 0, 0, 0)
	_going = false


## Whether the hero is on the stone or its jetty.
func on_stone() -> bool:
	return F.on_stone_or_jetty(F.world_to_stone(stone, hero.world.x, hero.world.y))


## (zoomWanted, mothLean) The picture drawn back on the stone and leaned toward him.
func _camera(dt: float) -> void:
	var cam: Camera2D = hero._cam
	if cam == null:
		return
	var here := on_stone() or not Inside.now.is_empty()
	var want := minf(1.0, minf(SCREEN.y / VIEW["h"], SCREEN.x / VIEW["w"])) if here else 1.0
	# (HIM PAINTED AGAIN, eye_anew.gd: HIS EYE ON THE PICTURE. On a phone the top of the screen and his bar cut it off in all of his phase 2, and in his phase 3 as it is wound up: there
	# the picture is drawn back so far, by where the hero stands, that all of him is under his bar, the hero well over the buttons)
	var over := 0.0
	if here and Anew.EYE_ANEW:
		var b0 = _boss()
		var f0 = b0.h2.a1.get("fight") if b0 != null and b0.h2 != null else null
		if f0 != null and (f0.ph > 1 or f0.mode == "change") and (f0.mode == "fight" or f0.mode == "change" or f0.mode == "between"):
			var at0 := F.stone_to_world(stone, F.HIS_PLACE.x, F.HIS_PLACE.y)
			over = (hero.world.x + hero.world.y - at0.x - at0.y) * 8.0 + (ALL_OF_HIM if f0.ph == 2 else CLOSE_BY)
			want = minf(want, SCREEN.y / clampf(over + UNDER_HERO, VIEW["h"], 452.0))
		if f0 != null and f0.mode in ["swallow", "belly", "retch"]:
			if _belly_view(f0, dt):
				return
		if f0 == null and float(Giant.G.get("end", -1.0)) >= 0.0 and float(Giant.G["end"]) < 9.0:
			# (and through his end, to the last of him)
			var at0 := F.stone_to_world(stone, F.HIS_PLACE.x, F.HIS_PLACE.y)
			over = (hero.world.x + hero.world.y - at0.x - at0.y) * 8.0 + CLOSE_BY
			want = minf(want, SCREEN.y / clampf(over + UNDER_HERO, VIEW["h"], 452.0))
	zoom += (want - zoom) * (1.0 - exp(-dt * VIEW["ease"]))
	if absf(want - zoom) < 0.004:
		zoom = want
	cam.zoom = Vector2(zoom, zoom)
	if Anew.EYE_ANEW and here:
		# (drawn so far back, the picture looks over the place's own end: dark water there, no black)
		RenderingServer.set_default_clear_color(Color("#0e1a17"))
	# (the world's picture as the renderer's camera sees it, game pixels)
	var H := SCREEN.y / zoom
	var to := Vector2.ZERO
	if here:
		to.y = -minf(LEAN, H * 0.24)
		if over > 0.0:
			to.y = -clampf(over - H / 2.0, 0.0, H / 2.0 - UNDER_HERO)
		var b = _boss()
		var f = b.h2.a1.get("fight") if b != null and b.h2 != null else null
		if f != null and (f.mode == "between" or f.mode == "change"):
			var at := F.stone_to_world(stone, F.HIS_PLACE.x, F.HIS_PLACE.y)
			to.x = (at.x - at.y - (hero.world.x - hero.world.y)) * 16.0
			if not Anew.EYE_ANEW:
				to.y = (at.x + at.y - (hero.world.x + hero.world.y)) * 8.0 + (0.5 - SHOW) * H
	var k := 1.0 - exp(-dt * GLIDE)
	lean += (to - lean) * k
	# (the picture leaned: what was drawn so far toward him is seen; picture pixels, two to a game pixel)
	cam.offset += lean * 2.0
	# (the stone tips under his great blows: a hand's breadth toward him, and back)
	if here and Anew.EYE_ANEW:
		cam.offset.y += roundf(Giant.tip) * 2.0
	# (BOSS INTROS: his entrance has the camera, and gives it back: boss_cines/eye.gd framed)
	var b2 = _boss()
	if b2 != null and b2.has_meta("eye_scene") and is_instance_valid(b2.get_meta("eye_scene")):
		var out: Array = b2.get_meta("eye_scene").framed(cam.global_position + cam.offset, zoom, get_viewport().get_visible_rect().size, dt)
		cam.zoom = Vector2.ONE * float(out[1])
		cam.offset = (out[0] as Vector2) - cam.global_position


## HE SWALLOWS YOU (act1/eye_belly.gd): the picture goes after the hero into his jaws; within, it stands still on all of his belly; out again, on all of him.
## True: it has been seen to.
func _belly_view(f, dt: float) -> bool:
	var cam: Camera2D = hero._cam
	var o := Vector2(hero.world.x - hero.world.y, (hero.world.x + hero.world.y) * 0.5) * 16.0
	var to := func(w: Vector2) -> Vector2: return Vector2(w.x - w.y, (w.x + w.y) * 0.5) * 16.0
	if f.mode == "swallow" and Inside.now.is_empty():
		var t: float = f.shovel.t
		var k := smoothstep(1.6, 3.0, t)
		var left: bool = f.shovel.end == "l"
		var maw: Vector2 = to.call(F.stone_to_world(stone, 1.2 if left else F.STONE["w"] - 1.2, 4.4))
		var all: Vector2 = to.call(F.stone_to_world(stone, 5.0 if left else F.STONE["w"] - 5.0, 1.6))
		var in_it := smoothstep(4.1, 5.0, t)
		zoom += (lerpf(SCREEN.y / 400.0, 1.5, in_it) - zoom) * (1.0 - exp(-dt * 4.0))
		lean += (Vector2.ZERO.lerp(all.lerp(maw, in_it) - o, k) - lean) * (1.0 - exp(-dt * 6.0))
	elif not Inside.now.is_empty():
		zoom = SCREEN.y / 424.0
		var m: Vector2 = to.call(F.stone_to_world(stone, Belly.MID.x, Belly.MID.y))
		lean = m + Vector2(0, -36.0) - o + Vector2(0, 12.0)
	else:
		# (out again: at once on all of him)
		var at: Vector2 = to.call(F.stone_to_world(stone, 8.5, 1.6))
		var want := SCREEN.y / 420.0
		zoom = want if f.ph_t < F.Belly.RETCH["out"] + 0.1 else zoom + (want - zoom) * (1.0 - exp(-dt * 2.5))
		var way := at + Vector2(0, -34.0) - o
		lean = way if f.ph_t < F.Belly.RETCH["out"] + 0.1 else lean + (way - lean) * (1.0 - exp(-dt * 9.0))
	cam.zoom = Vector2(zoom, zoom)
	RenderingServer.set_default_clear_color(Color("#0e1a17") if Inside.now.is_empty() else Color("#0b0610"))
	cam.offset += lean * 2.0 + Vector2(0, roundf(Giant.tip) * (2.0 if Inside.now.is_empty() else 0.0))
	return true


## Gone with its floor: the picture as ever, and his pictures let go (a phone holds only what the fight wants while it is on).
func _exit_tree() -> void:
	if Anew.EYE_ANEW:
		RenderingServer.set_default_clear_color(ProjectSettings.get_setting("rendering/environment/defaults/default_clear_color", Color.BLACK))
	if hero != null and is_instance_valid(hero) and hero._cam != null:
		hero._cam.zoom = Vector2.ONE
	Inside.close()
	FeastShow.close()
	Army.close()
	if main != null and is_instance_valid(main) and main.sfx != null:
		main.sfx.mix = {}
	load("res://scripts/act1/eye_feast_boss.gd").put_back()
	Art.let_go_all()
	Giant.let_go_all()
