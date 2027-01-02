## THE DRUMMER'S FIGHT, on the field he stands on (battle.gd). He is drawn by drummer.gd, what he does
## to the snow is drummer_field.gd's; here is what he wants, what hurts, and how his army comes.
##   THE CLUB HAS TWO JOBS. Close before him it strikes at the hero (sweep, slam, lift) and the army stands still; further off it goes up,
##     and down on the drum: the ring runs out, and each man it passes takes one great stride and one blow, and stands again.
##   THE ARMY comes from the sides, each man to a place of his own: a tile and a half from any other, NEAR of them at most within three tiles
##     of the hero (`_place_for`).
##   UNDER HIS BELLY he stamps. When the hero is far he may charge, eight to ten tiles, and slides on.
##   THE DRUM STRUCK rings, and his next beat is spoiled (`pained`).
##   AT TWO THIRDS the ice and the tower go, the beat is quicker. AT ONE THIRD he breaks the drum, and beats the ground: the whole army is awake.
##   HE FALLS, and as the frost has run up him the whole army is snow for good.
## He stands frozen till the hero is near (`found_by`); `_enter` is the place of his entrance: the ice off him, and the first beat, at which
## every head turns.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const Drummer := preload("res://scripts/snow/drummer.gd")
const Field := preload("res://scripts/snow/drummer_field.gd")
const TILE := Drummer.TILE
## (as the boss of the floor whose place it takes: about twice and a half his kind's 600, shuffle_visit.gd; portal_run.gd FIGHT says how long it lasts)
const LIFE := 2200.0
## (thick hide: what comes faster than this share of his life in a second goes only half as deep, beyond the first THICK of it)
const PACE_MOST := 1.0 / 50.0
const THICK := 0.02
const DMG := [44.0, 60.0]
## (his men strike so many times as hard as on the road: there one meets them two and three at a time, here in turn)
const MEN_HIT := 0.65
const DEF := {"kind": "drummer", "name": "The Drummer", "life": 600, "dmgMin": 20, "dmgMax": 26, "speed": 0, "radius": 1.3, "range": 3.0, "windup": 1.0, "cooldown": 2,
	"xp": 300, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
const FINDS := 11.0
## (how high over his feet his club goes, by move: for the camera)
const TALL := {"wake": 500.0, "beat": 500.0, "slam": 480.0, "lift": 440.0, "stamp": 500.0, "smash": 530.0, "pound": 530.0, "fall": 420.0}
const MEN := 44
## (once he is awake the way back is shut: a rank of his men stands across it, so far from the field's middle)
const SHUT := 18.0
## (the most within three tiles of the hero; how far apart; how near him they stand to strike)
const NEAR := 6
const APART := 1.55
const SPEAR := 2.1
## By look: how fast his moves go, his beat; how long he waits after a blow, and between two beats; how far a man strides at a beat.
const RATE := [0.0, 1.0, 1.12, 1.16]
const BEAT_RATE := [0.0, 1.0, 1.32, 1.0]
const RESTS := [0.0, 0.7, 0.5, 0.45]
const BEATS := [0.0, 2.6, 1.3, 0.0]
const STRIDES := [0.0, 4.0, 4.6, 5.0]
## (the shares of a blow of his)
const HITS := {"sweep": 1.0, "slam": 1.15, "stamp": 1.15, "pound": 1.1, "charge": 1.1, "thrown": 1.05, "man thrown": 0.55}

var snow = null
var main = null
var hero = null
var mgr = null
var D
var F = null
var boss = null
var at := Vector2.ZERO
var men: Array = []
## (his fight has the field: battle.gd's own round stands still)
var on := false
var state := "frozen"
var threats: Array = []
var told := {}
var clock := 0.0
var spoiled := false
var _rest := 0.0
var _beat_in := 0.0
var _charge_in := 6.0
var _lift_in := 2.0
var _stamp_in := 0.0
var _last := ""
var _want := ""
## (the side he runs off to, rid of whoever is under him; NONE: at the hero)
const NONE := 999
var _run_side := NONE
var _turn_t := 0.0
var _side := -45
var _rung := 0.0
var _hushed := 0
var _deep := 0.0
var _rung_t := -9.0
var _hit_at := -9.0
var hit_by := ""
var _club := Vector2.INF
var _took := false
var _fling := {}
var _struck_in_charge := false
var _led := {}
var _turn_of_blow := 0.0
var _places_t := 0.0
var _stray_t := 0.0
var _down := -1.0
var _zoom := 1.0
var _focus := Vector2.INF
var _heads := false
var _called := 0
var _enter_t := 0.0
## (the ice he stands in; which slab of it went last; when the club first came down; he has met him before)
const IceOn := preload("res://scripts/snow/drummer_ice.gd")
var Ice = null
var _slab := 0
var _struck_at := -1.0
var short := false
var _bars: CanvasLayer = null
var _bars_k := 0.0
var _bars_to := 0.0
var _rank: Array = []


## Laid down on his field as the floor begins (battle.gd begin), his army round him.
func lay(s) -> void:
	snow = s
	main = s.main
	hero = s.hero
	mgr = s.monsters
	at = Vector2(s.land["spots"]["boss"][0], s.land["spots"]["boss"][1])
	mgr._defs["drummer"] = DEF
	mgr.boss_recs = []
	boss = mgr.call_up_as({"kind": "drummer", "name": "The Drummer", "figure": "snow_a", "r": 1.3, "life": LIFE, "maxLife": LIFE, "dmgMin": DMG[0], "dmgMax": DMG[1], "speed": 0.0,
		"boss": true, "xp": 1200, "words": [], "half": [], "carries": []}, at, -7, Vector2(0.7, -0.7))
	boss.state = "sleep"
	# (so that a fall in his fight wakes the hero outside his field, main.gd retry_here; he himself is laid anew by battle.gd again)
	mgr.boss_recs.append({"m": {"kind": "drummer"}, "own": true})
	D = Drummer.new()
	snow.stands.add_child(D)
	D.set_up(at, snow.flats)
	D.mind = self
	D.play("frozen", -45, "")
	# (those of the floor who stand on his field are his; and more of them round it, all but on the way in)
	for m in mgr.list:
		if is_instance_valid(m) and m.kind == "snow_spear" and m.world.distance_to(at) < 17.0:
			men.append(m)
	var way_in := Vector2(97, 62)
	# (where the hero will stand as he meets him, and the way to it, nobody stands)
	for m in men.duplicate():
		if m.world.distance_to(at + MARK) < 3.0 or Geometry2D.get_closest_point_to_segment(m.world, at + MARK, way_in).distance_to(m.world) < 2.0:
			men.erase(m)
			mgr.take_off(m)
	var spots: Array = []
	for i in 400:
		var p := at + Vector2.from_angle(i * 2.39996) * (5.6 + 13.0 * sqrt(i / 400.0))
		if not _stands_free(p) or Geometry2D.get_closest_point_to_segment(p, way_in, at).distance_to(p) < 3.6 or p.distance_to(at + MARK) < 3.0 or _screen(p - at).y < -130.0:
			continue
		if spots.any(func(q): return q.distance_to(p) < 2.0) or men.any(func(m): return m.world.distance_to(p) < 1.8):
			continue
		spots.append(p)
	for p in spots:
		if men.size() < MEN:
			_call(p)
	# (the thaw that goes with the hero does not wake them)
	for m in men:
		m.h2.halted = 1e9
		m.dmg_min *= MEN_HIT
		m.dmg_max *= MEN_HIT


static func _screen(w: Vector2) -> Vector2:
	return Iso.to_screen(w.x, w.y)


func _call(p: Vector2):
	if not mgr._plain.has("snow_spear"):
		return null
	var d: Dictionary = mgr._plain["snow_spear"].duplicate(true)
	d["xp"] = 0
	var K: Array = ["snow_a", "snow_b", "snow_c", "snow_d"]
	d["figure"] = K[_called % 4] if mgr._figures.has(K[_called % 4]) else d["figure"]
	d["seed"] = fposmod(_called * 0.618034, 1.0)
	_called += 1
	var m = mgr.call_up_as(d, p, 20, Vector2(0.62, -0.785).rotated(sin(_called * 2.1) * 0.25))
	m.own_seed = d["seed"]
	m.h2.spawned(m)
	m.state = "sleep"
	if state != "frozen":
		m.h2.halted = 1e9
		m.dmg_min *= MEN_HIT
		m.dmg_max *= MEN_HIT
	men.append(m)
	return m


func _stands_free(p: Vector2, r := 0.4) -> bool:
	return mgr.map.walkable(floori(p.x), floori(p.y)) and mgr.clear(p.x, p.y, r)


## (he himself has room there)
func _room(p: Vector2) -> bool:
	if p.distance_to(at) > SHUT - 3.6 and p.distance_to(at) > D.world.distance_to(at):
		return false
	for o in [Vector2.ZERO, Vector2(2.2, 0), Vector2(-2.2, 0), Vector2(0, 2.2), Vector2(0, -2.2)]:
		if not mgr.map.walkable(floori(p.x + o.x), floori(p.y + o.y)):
			return false
	return true


## All that is his taken off the field.
func leave() -> void:
	state = "gone"
	set_process(false)
	for m in men + _rank + [boss]:
		if is_instance_valid(m):
			mgr.take_off(m)
	if F != null:
		F.clear()
		F.queue_free()
		F = null
	D.queue_free()
	hero.lean = Vector2.ZERO
	hero.fling_lift = 0.0
	hero._cam.zoom = Vector2.ONE
	_shows(false)
	Drummer.let_go()


# --- what the game asks of him ---

func found_by(h) -> bool:
	return state == "frozen" and h.alive and h.world.distance_to(at) < FINDS


func reached() -> bool:
	return state != "dead"


func bears() -> float:
	return 2.0 / 3.0 if D.look == 1 else (1.0 / 3.0 if D.look == 2 else 0.0)


## A blow has struck him. Before his breast it strikes the drum: it rings; enough of it, and his next beat is spoiled.
func pained(dmg: float, crit: bool) -> void:
	D._flash = maxf(D._flash, 0.3 if crit else 0.16)
	told["hurt"] = int(told.get("hurt", 0)) + 1
	# (without his drum and his ice he is torn deeper with every blow: the last third is short; what comes too fast goes half as deep)
	var more := dmg * 1.8 if D.look == 3 and state == "fights" else 0.0
	_deep += dmg + more
	var over := clampf(_deep - boss.max_life * THICK, 0.0, dmg + more)
	_deep -= over
	# (at a third of his life he is where the next look begins: nothing takes him back from there)
	if D.look == 3 or boss.life > boss.max_life * bears() + 1.0:
		boss.life = clampf(boss.life - more + over * 0.5, minf(1.0, boss.life), maxf(boss.life, 1.0) if more > 0.0 else boss.max_life)
	var r := rel(hero.world)
	if D.look == 3 or state != "fights" or r.x < 20.0 or absf(rad_to_deg(atan2(r.y, r.x - 20.0))) > 42.0 or r.length() > 125.0:
		if clock - float(told.get("cried", -9.0)) > 2.2 and (crit or randf() < 0.2):
			told["cried"] = clock
			F.say("chained_hurt", -11.0, 0.6)
		return
	_rung += dmg
	if clock - _rung_t > 0.18:
		F.rings(D, not spoiled)
	_rung_t = clock
	# (once spoiled, he strikes the harder for it: the next takes nearly twice as much, till a beat has sounded)
	if not spoiled and _rung > boss.max_life * 0.03 * (1.0 + 0.9 * _hushed):
		spoiled = true
		_hushed += 1
		_rung = 0.0
		told["spoiled"] = int(told.get("spoiled", 0)) + 1
		F.say("bell_muffled", -5.0, 1.25)


## Where a place of the floor is from him: forward and to his left, his own lengths.
func rel(w: Vector2) -> Vector2:
	var d: Vector2 = w - D.world
	return Vector2(d.dot(D.way(1, 0)), d.dot(D.way(0, 1))) * TILE * TILE


func _tiles(a: Vector2, f: float, l: float) -> float:
	return a.distance_to(D.world + D.way(f, l))


# --- each frame ---

func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero) or D == null:
		return
	clock += dt
	var life: float = boss.max_life if is_instance_valid(boss) else LIFE
	_deep = maxf(0.0, _deep - life * PACE_MOST * dt)
	_rung = maxf(0.0, _rung - life * 0.01 * dt)
	var far: float = hero.world.distance_to(D.world)
	if far < 46.0 and state == "frozen":
		for m in ["frozen", "wake"]:
			Drummer.ready_up(m, 1)
	if far < 30.0:
		_field()
	_camera(dt, far)
	_bars_go(dt)
	if on:
		snow._clear_him(dt)
	if snow.jump > 0.0:
		snow.jump = maxf(0.0, snow.jump - dt / 0.6)
		snow._mat_g.set_shader_parameter("jump", snow.jump)
	if state == "frozen":
		if is_instance_valid(boss) and (boss.state != "sleep" or found_by(hero)):
			_enter()
		return
	threats = threats.filter(func(T): return clock < T["until"])
	_body()
	match state:
		"enters": _entering(dt)
		"fights":
			if hero.alive:
				_mind(dt)
		"dead": _dying(dt)
	_blows(dt)
	_flung(dt)
	_army(dt)
	# (he has fallen: nobody goes on)
	if not hero.alive and state == "enters":
		_shows(false)


## HIS ENTRANCE'S PLACE (its own scene is a later order): the ice cracks off him where he stands, and the first beat: no man strikes at it;
## every head turns.
func _enter() -> void:
	state = "enters"
	on = true
	if is_instance_valid(boss) and boss.state == "sleep":
		mgr.wake(boss)
	_field()
	F.set_process(true)
	# (whoever followed him here off the road is ice again: here one moves at the beat)
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and not m.h2.frozen:
			m.h2.freeze(m, 1e9)
	D.field = F
	_shut_the_way()
	_enter_t = 0.0
	_heads = true
	# (where he gets up if he falls here, outside the field; and the five others' pictures make room for his)
	main.boss_fight_begun(_outside(), {}, true)
	snow.folk_off(at)
	for m in Drummer.IN_LOOK[1]:
		Drummer.ready_up(m, 1)
	Ice = IceOn.new()
	D.add_child(Ice)
	_shows(true)


## The place on the way he came that is well outside the rank that shuts it, and nobody beside it.
func _outside() -> Vector2:
	var best := at + Vector2(-9.0, 26.0)
	var far := -1.0
	for w in snow.land["way"]:
		var p := Vector2(w[0], w[1])
		var d := p.distance_to(at)
		if d < SHUT + 6.0 or d > SHUT + 16.0 or p.y < at.y or not _stands_free(p):
			continue
		var near := 9.0
		for m in mgr.list:
			if is_instance_valid(m) and not m.dead:
				near = minf(near, m.world.distance_to(p))
		if near > far:
			far = near
			best = p
	return best


## (made as the hero comes near: the camera draws back before the fight begins, and the evening must go on over its picture)
func _field() -> void:
	if F != null:
		return
	F = Field.new()
	main._place.add_child(F)
	F.mind = self
	F.set_up(snow, men)
	F.set_process(false)


func _shut_the_way() -> void:
	var last := Vector2.INF
	for i in 240:
		var p := at + Vector2.from_angle(0.1 + i * PI * 0.9 / 240.0) * (SHUT + 0.9)
		if not _stands_free(p, 0.2) or (last != Vector2.INF and last.distance_to(p) < 1.5) or mgr.list.any(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(p) < 1.1):
			continue
		last = p
		var m = _call(p)
		if m != null:
			men.erase(m)
			_rank.append(m)
			m.face = (at - p).normalized()


## HIS ENTRANCE, by its clock (seconds): the hero walks up to him, and there is no sound but the snow under his feet; one crack runs up the frozen
## trunk; the ice leaves him in slabs, the club first; he gathers himself, and the club that has hung over the drum since that day comes down,
## once: the snow jumps off the whole field, the ice drops off the army, every head turns to the hero. Then the fight.
const CRACKS := [1.5, 2.9]
const SHEDS := [3.0, 4.3]
const WAKES := 3.05
const HEADS_FOR := 2.1
const MARK := Vector2(-4.5, 6.1)

func _entering(dt: float) -> void:
	var was := _enter_t
	_enter_t += dt
	var foot := _screen(D.world)
	# (his name comes when the club has come down, not before)
	if _struck_at < 0.0:
		main._hud.card = {}
	if short and was <= 0.0:
		# (woken outside his field and come again: no scene, the ice off him and the beat)
		_enter_t = SHEDS[0]
		was = _enter_t - 0.001
	# THE HERO: to his mark, and there he stands and looks
	var go: Vector2 = at + MARK - hero.world
	if hero.alive:
		if not short and _enter_t < 2.6 and go.length() > 0.2 and hero.world.distance_to(at) > MARK.length() - 0.4:
			hero.scene_pace = 0.8
			hero.auto_dir = _screen(go).normalized()
		else:
			hero.scene_pace = 0.0
			hero.auto_dir = Vector2.ZERO
			hero.held = maxf(hero.held, 0.12)
			hero.face = (at - hero.world).normalized()
		hero._invuln = maxf(hero._invuln, 0.2)
	if Ice != null:
		var c := clampf((_enter_t - CRACKS[0]) / (CRACKS[1] - CRACKS[0]), 0.0, 1.0)
		# (by jerks: it runs, and stops, and runs)
		c = clampf(floorf(c * 5.0) / 5.0 + smoothstep(0.0, 0.45, fmod(c * 5.0, 1.0)) / 5.0, 0.0, 1.0)
		var s := clampf((_enter_t - SHEDS[0]) / (SHEDS[1] - SHEDS[0]), 0.0, 1.0)
		if not short:
			for i in 5:
				var k: float = CRACKS[0] + (CRACKS[1] - CRACKS[0]) * i / 5.0
				if was < k and _enter_t >= k:
					F.say("break_glass", -13.0 + i * 1.5, 0.55 + i * 0.07)
					snow.grains(D.position + Ice.tip() / Drummer.ZOOM, 5, 40.0)
		if s > 0.0 and int(s * 9.0) != _slab:
			_slab = int(s * 9.0)
			var x := lerpf(-215.0, 90.0, s)
			var y := -105.0 if x < -130.0 else (-125.0 if x < -20.0 else -150.0)
			F.pieces(D.position + Vector2(x, y) / Drummer.ZOOM, foot.y + 26.0, 4, "ice", 70.0, 3.0, 1.0)
			F.pieces(D.position + Vector2(x + 14.0, y + 40.0) / Drummer.ZOOM, foot.y + 20.0, 5, "ice", 120.0, 1.3, 0.8)
			snow.grains(D.position + Vector2(x, y) / Drummer.ZOOM, 16, 90.0, 60.0)
			F.say("shatter" if _slab % 3 == 0 else "break_glass", -6.0, 0.55 + randf() * 0.12)
			if _slab % 3 == 1:
				hero.kick(1.6)
				F.say("slab_quake", -9.0, 0.9)
		Ice.set_to(c, s)
		if s >= 1.0:
			Ice.queue_free()
			Ice = null
	if was < WAKES and _enter_t >= WAKES:
		D.play("wake", -45)
		if short:
			D.t = 34.0
		F.say("chained_roar", -9.0, 0.5)
	if D.move == "wake" and _struck_at < 0.0 and D.t >= 71.0:
		_struck_at = _enter_t
	# (THE NAME, low, as the heads turn)
	if _struck_at > 0.0 and was < _struck_at + 0.7 and _enter_t >= _struck_at + 0.7:
		main.boss_card("The Drummer", 2.7)
		main._hud.card["t"] = 0.8
		main._hud.card["at"] = 0.79
	if _struck_at > 0.0 and _enter_t > _struck_at + (0.9 if short else HEADS_FOR) and D.move == "idle":
		_heads = false
		state = "fights"
		_rest = 0.5
		_beat_in = 1.2
		hero.scene_pace = 0.0
		hero.auto_dir = Vector2.ZERO
		_shows(false)
		for m in _led.keys():
			if _led[m].has("looks"):
				_led.erase(m)
				if is_instance_valid(m) and not m.dead:
					m.h2.led = null
					m.h2.freeze(m, 1e9)
		Drummer.keep(1)
	elif _struck_at > 0.0 and D.move == "wake":
		pass


## (the club has come down on the drum for the first time: drummer.gd's own pictures say when, drummer_field.gd what the drum does)
func _field_jumps() -> void:
	snow.jump = 1.0
	var half: Vector2 = get_viewport_rect().size / 2.0 / _zoom
	var c: Vector2 = hero._cam.get_screen_center_position()
	for i in 230:
		var p := c + Vector2(randf_range(-half.x, half.x), randf_range(-half.y, half.y))
		if p.y > snow.ridge(p.x) + 14.0:
			snow.grains(p, 4, 190.0, 6.0)


## The screen's own things (his life, the buttons, the map) away while the scene has him.
func _shows(scene: bool) -> void:
	if main._hud != null:
		main._hud.card_only = scene
		main._hud.queue_redraw()
	if main._mini != null:
		main._mini.visible = not scene
	hero.modulate.a = 1.0
	if _bars == null:
		_bars = CanvasLayer.new()
		_bars.layer = 20
		add_child(_bars)
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_bars.add_child(r)
	_bars_to = 0.09 if scene else 0.0


func _bars_go(dt: float) -> void:
	if _bars == null:
		return
	_bars_k = move_toward(_bars_k, _bars_to, dt * 0.16)
	var V: Vector2 = get_viewport_rect().size
	for i in 2:
		var r: ColorRect = _bars.get_child(i)
		r.size = Vector2(V.x, roundf(V.y * _bars_k))
		r.position = Vector2(0, 0.0 if i == 0 else V.y - r.size.y)


# --- WHAT HE DOES NEXT ---

func busy() -> bool:
	return not D.move in ["idle", "walk"]


func _mind(dt: float) -> void:
	_beat_in -= dt
	_charge_in -= dt
	_lift_in -= dt
	_stamp_in -= dt
	if busy():
		_aim(dt)
		return
	if _want == "":
		_rest -= dt
		if is_instance_valid(boss) and boss.life <= boss.max_life * bears() + 1.0 and D.look < 3:
			_want = "shake" if D.look == 1 else "smash"
			_club = Vector2.INF
		elif _rest <= 0.0:
			_want = _choose()
	# (he turns, a side at a time, till he faces whom he means; and only then begins)
	var to: Vector2 = hero.world - D.world
	var goal: int = D.side_to(to, _want if _want != "" else "idle")
	if _want == "beat" or _want == "smash" or _want == "shake" or _want == "pound":
		goal = D.side_to(to, _want)
	if _want == "charge" and _run_side != NONE:
		goal = _run_side
	_turn_t -= dt
	if D.side != goal and not (_want == "stamp"):
		if _turn_t <= 0.0:
			_turn_t = 0.2 if D.look == 1 else 0.15
			var step := 45 if angle_difference(deg_to_rad(D.side), deg_to_rad(goal)) > 0.0 else -45
			D.turn(_known(D.side + step))
		if D.move != "walk":
			D.still = true
			D.play("walk")
		return
	if _want == "":
		_go(dt)
		return
	_begin(_want)


static func _known(a: int) -> int:
	a = posmod(a, 360)
	return -45 if a == 315 else a


## (nothing to do yet: nearer to him, never on to him)
func _go(_dt: float) -> void:
	var r := rel(hero.world)
	var on_way: bool = r.length() > (175.0 if D.look < 3 else 120.0) and _room(D.world + D.way(24, 0))
	D.still = not on_way
	if on_way and D.move != "walk":
		D.play("walk")
	elif not on_way and D.move != "idle":
		D.play("idle")


func _spot(m: String, f: int, what: String) -> Vector2:
	var s: int = D.side_to(hero.world - D.world, m)
	var p: Array = D.at_frame(m, s, f, what)
	return D.world + D.way_of(s, float(p[0]), float(p[1]))


func _choose() -> String:
	var r := rel(hero.world)
	var far := r.length()
	# (under him, or right before his breast, where the club cannot come: his feet; and the drum, which one may spoil from there)
	if absf(r.y) < 27.0 and r.x > -46.0 and r.x < 78.0:
		# (rid of him: he runs, over whoever is there, and has his distance)
		if _charge_in <= 0.0:
			var best := 10.5
			for k in Drummer.info("charge")["sides"]:
				var far_on := _runs(D.way_of(int(k), 1, 0))
				if far_on > best:
					best = far_on
					_run_side = int(k)
			if _run_side != NONE:
				return "charge"
		if _stamp_in <= 0.0:
			return "pound" if D.look == 3 else "stamp"
		return "beat" if D.look < 3 and _beat_in <= 0.0 else ("sweep" if r.x > 50.0 else "")
	var pool := {}
	# (without a drum the ground is all he beats: and for that he comes to the hero)
	if D.look == 3 and far < 150.0:
		pool["pound"] = 2.4
	if far < 205.0:
		pool["sweep"] = 1.0
		if D.look < 3:
			if hero.world.distance_to(_spot("slam", 34, "club")) < 2.6:
				pool["slam"] = 1.5
			if _lift_in <= 0.0 and hero.world.distance_to(_spot("lift", 29, "hold")) < 2.4:
				pool["lift"] = 1.6
		# (long without a beat, he remembers what he is)
		if D.look < 3 and _beat_in < (-5.0 if D.look == 1 else -3.5):
			pool["beat"] = 3.0
	else:
		if D.look < 3 and _beat_in <= 0.0:
			pool["beat"] = 3.0
		if D.look < 3 and _beat_in > 0.4 and _lift_in <= 0.0 and far < 330.0 and not F.near(_screen(_spot("lift", 29, "hold")), 90.0).is_empty():
			pool["lift"] = 1.5
	if _charge_in <= 0.0 and far > 130.0 and _runs(hero.world - D.world) >= 9.0:
		pool["charge"] = 2.2
	if pool.size() > 1:
		pool.erase(_last if _last != "pound" else "")
	var sum := 0.0
	for k in pool:
		sum += pool[k]
	var q := randf() * sum
	for k in pool:
		q -= pool[k]
		if q <= 0.0:
			return k
	return ""


## (how far he can run that way)
func _runs(d: Vector2) -> float:
	var w := d.normalized()
	var s := 0.0
	while s < 16.0 and _room(D.world + w * (s + 1.0)):
		s += 0.5
	return s


func _begin(m: String) -> void:
	_want = ""
	_last = m
	_rest = RESTS[D.look] if m != "pound" else 1.0
	_club = Vector2.INF
	_took = false
	D.still = false
	D.veer = 0.0
	D.rate = BEAT_RATE[D.look] if m == "beat" else (1.0 if m in ["shake", "smash"] else RATE[D.look])
	told["move:" + m] = int(told.get("move:" + m, 0)) + 1
	var s: int = D.side_to(hero.world - D.world, m if m != "charge" else "gather")
	match m:
		"charge":
			D.play("gather", s if _run_side == NONE else _run_side, "charge")
			_charge_in = 11.0 if D.look == 1 else 8.0
			_struck_in_charge = false
			_aim_run()
			_threat("charge", 36.0 / 30.0 / float(D.rate) + maxf(0.0, hero.world.distance_to(D.world) - 5.0) / 11.0, func(p: Vector2) -> bool:
				var u: Vector2 = D.way(1, 0).normalized().rotated(D.veer)
				return Geometry2D.get_closest_point_to_segment(p, D.world, D.world + u * 17.0).distance_to(p) < 2.0, 0.8)
			return
		"sweep":
			_threat(m, 29.0 / 30.0 / D.rate, func(p: Vector2) -> bool:
				var r := rel(p)
				return r.length() > 78.0 and r.length() < 222.0 and r.x > -30.0, 0.35)
		"slam":
			_threat(m, 34.0 / 30.0 / D.rate, func(p: Vector2) -> bool: return p.distance_to(_lands("slam", 34)) < 1.95)
		"lift":
			_lift_in = 9.0
			_threat(m, 28.0 / 30.0 / D.rate, func(p: Vector2) -> bool: return p.distance_to(_lands("lift", 29, "hold")) < 1.6)
		"stamp":
			_stamp_in = 3.0
			_threat(m, 34.0 / 30.0 / D.rate, func(p: Vector2) -> bool: return _tiles(p, 44, 0) < 2.7 or _tiles(p, 8, 0) < 1.7)
		"pound":
			_stamp_in = 2.0
			_threat(m, 40.0 / 30.0 / D.rate, func(p: Vector2) -> bool: return _tiles(p, 52, 0) < 2.8 or p.distance_to(_lands("pound", 40)) < 1.9 or _tiles(p, 8, 0) < 1.7)
		"smash":
			# (what he will not do again without a drum is let go of first)
			Drummer.keep(2, ["idle", "walk", "sweep", "gather", "charge", "slide", "smash"])
		"beat":
			_beat_in = BEATS[D.look] + 2.4 / D.rate
	D.play(m, s)


func _lands(m: String, f: int, what := "club") -> Vector2:
	var p: Array = D.at_frame(m, D.side, f, what)
	return D.world + D.way(float(p[0]), float(p[1]))


func _threat(what: String, secs: float, f: Callable, lasts := 0.12) -> void:
	threats.append({"what": what, "born": clock, "strike": clock + secs, "until": clock + secs + lasts, "in": f})


func _aim_run() -> void:
	var u: Vector2 = D.way(1, 0).normalized()
	if _run_side != NONE:
		return
	D.veer = clampf(u.angle_to((hero.world - D.world).normalized()), -0.3, 0.3)


## While the club goes up he shifts his weight toward where it must fall; a third of a second before it falls he has chosen.
func _aim(dt: float) -> void:
	if not hero.alive:
		return
	var t: float = D.t
	var need := Vector2.ZERO
	var pace := 1.6
	match D.move:
		"slam":
			if t < 23.0:
				need = hero.world - _lands("slam", 34)
		"lift":
			if t < 20.0 and _last == "lift":
				need = hero.world - _lands("lift", 29, "hold")
				if need.length() > 3.0:
					need = Vector2.ZERO
		"stamp", "pound":
			if t < 24.0:
				need = hero.world - (D.world + D.way(44 if rel(hero.world).x > 20.0 else 20, 0))
				pace = 1.9
		"gather":
			if t < 27.0:
				_aim_run()
			return
		"charge":
			if D.after != "slide":
				D.after = "slide"
				D.rounds = 1
				D.rate = 0.72
			return
		"slide":
			# (and from there he drums)
			D.rate = 1.0
			_beat_in = -6.0
			_run_side = NONE
			return
	if need.length() > 0.05:
		var s := need.limit_length(pace * dt * D.rate)
		if _room(D.world + s):
			D.world += s


# --- HIS BLOWS ---

## (each picture of a move as it comes: drummer.gd, after the field has had it)
func at_picture(m: String, f: int) -> void:
	match m:
		"wake":
			if f == 71:
				_field_jumps()
		"slam":
			if f == 34 and hero.world.distance_to(_lands("slam", 34)) < 1.75:
				_hits("slam", hero.world - D.world, 1.6)
		"stamp":
			if f == 34 and (_tiles(hero.world, 44, 0) < 2.5 or _tiles(hero.world, 8, 0) < 1.5):
				_hits("stamp", hero.world - (D.world + D.way(20, 0)), 2.2)
		"pound":
			if f == 40 and (_tiles(hero.world, 52, 0) < 2.6 or hero.world.distance_to(_lands("pound", 40)) < 1.7 or _tiles(hero.world, 8, 0) < 1.5):
				_hits("pound", hero.world - (D.world + D.way(20, 0)), 2.2)
		"shake":
			if f == 26:
				for k in Drummer.IN_LOOK[2]:
					Drummer.ready_up(k, 2)
			if f == 58:
				Drummer.keep(2)
		"smash":
			if f == 39:
				for k in Drummer.IN_LOOK[3]:
					Drummer.ready_up(k, 3)
			if f == 60:
				Drummer.keep(3)


## (between the pictures too: the club along the ground, the trunk closing, he himself as he runs)
func _blows(_dt: float) -> void:
	if state != "fights":
		return
	var h: Vector2 = hero.world
	match D.move:
		"sweep":
			if D.t >= 29.4 and D.t <= 41.0:
				var c: Array = D.part("club")
				var p: Vector2 = D.world + D.way(float(c[0]), float(c[1]))
				var was := _club if _club != Vector2.INF else p
				_club = p
				var trunk: Vector2 = p.lerp(D.world + D.way(66, 0), 0.62)
				if Geometry2D.get_closest_point_to_segment(h, was, p).distance_to(h) < 1.25 or Geometry2D.get_closest_point_to_segment(h, p, trunk).distance_to(h) < 0.95:
					_hits("sweep", (p - was) + (h - D.world).normalized() * 0.3, 3.0)
		"lift":
			if D.t >= 27.0 and D.t <= 31.0 and not _took and hero.held <= 0.0 and Act1.open_to(hero) and h.distance_to(_lands("lift", 29, "hold")) < 1.35:
				_took = true
				told["taken"] = int(told.get("taken", 0)) + 1
				F.say("watch_hurt", -4.0, 0.8)
				F.say("chained_roar", -8.0, 0.7)
			if _took and _fling.is_empty():
				var g: Array = D.part("hold")
				if not hero.alive:
					_took = false
					hero.fling_lift = 0.0
				elif D.t < 51.5:
					hero.held = 0.15
					hero.world = D.world + D.way(float(g[0]), float(g[1]))
					hero.fling_lift = lerpf(hero.fling_lift, maxf(0.0, float(g[2]) * Drummer.PX - 34.0), 0.5)
				else:
					var w: Vector2 = D.way(1, 0).normalized()
					var to: Vector2 = hero.world + w * 0.5
					for i in 14:
						var q: Vector2 = hero.world + w * (i + 1) * 0.5
						if _stands_free(q):
							to = q
					if not _stands_free(to):
						to = main._free_near(to)
					_fling = {"from": hero.world, "to": to, "h": hero.fling_lift, "t": 0.0, "long": 0.5}
					F.say("swing", 0.0, 0.6)
		"charge", "slide":
			if not _struck_in_charge and (D.move == "charge" or D.t < 22.0):
				var a: Vector2 = D.world + D.way(10, 0)
				var b: Vector2 = D.world + D.way(92, 0)
				if Geometry2D.get_closest_point_to_segment(h, a, b).distance_to(h) < 1.55:
					var u: Vector2 = D.way(1, 0).normalized()
					var side: float = signf(u.cross(h - D.world))
					if _hits("charge", u + u.orthogonal() * -side * 1.3, 3.2):
						_struck_in_charge = true


func _flung(dt: float) -> void:
	if _fling.is_empty():
		return
	_fling["t"] += dt
	var k := minf(1.0, _fling["t"] / _fling["long"])
	hero.held = 0.1
	hero.world = (_fling["from"] as Vector2).lerp(_fling["to"], k)
	hero.fling_lift = maxf(0.0, _fling["h"] * (1.0 - k * k) + 60.0 * k * (1.0 - k))
	if k >= 1.0 or not hero.alive:
		hero.fling_lift = 0.0
		hero.held = 0.0
		_fling = {}
		_took = false
		snow.grains(hero.position, 22, 150.0, 8.0)
		_hits("thrown", Vector2.ZERO, 0.0)


## THE HERO STRUCK by `what`, thrown `far` tiles along `way`. No two blows within 0.42 s, his or his men's.
func _hits(what: String, way: Vector2, far: float) -> bool:
	if not Act1.open_to(hero) or clock - _hit_at < 0.42 or not is_instance_valid(boss):
		return false
	_hit_at = clock
	hit_by = what
	boss.h2.struck_by(what)
	told["hits"] = int(told.get("hits", 0)) + 1
	boss.harm_hero(hero, boss._roll() * float(HITS[what]))
	if way.length() > 0.01:
		hero.knock(way.normalized(), far)
	hero.shake()
	if hero.fx != null and hero.fx.has_method("hold_for"):
		hero.fx.hold_for(0.1)
	snow.grains(hero.position - Vector2(0, 30), 12, 150.0, 20.0)
	F.say("stagger_hit", -4.0, 0.7)
	return true


## (a man of his, flung, comes down where the hero is: drummer_field.gd)
func man_lands(p: Vector2) -> void:
	if state == "fights" and Iso.to_world(p).distance_to(hero.world) < 1.1:
		_hits("man thrown", hero.world - D.world, 1.0)


# --- HE HIMSELF, in the game's eyes: the place of him nearest the hero ---

func _body() -> void:
	if not is_instance_valid(boss) or boss.dead:
		return
	var a: Vector2 = D.world + D.way(-44, 0)
	var b: Vector2 = D.world + D.way(66, 0)
	var p := Geometry2D.get_closest_point_to_segment(hero.world, a, b)
	var d: Vector2 = p - hero.world
	# (under him, he is struck a little further on, never at no distance at all)
	if d.length() < 0.7:
		p = hero.world + (D.world + D.way(20, 0) - hero.world).normalized() * 0.7 if hero.world.distance_to(D.world + D.way(20, 0)) > 0.1 else hero.world + D.way(13, 0)
	boss.world = p
	boss.face = D.way(1, 0).normalized()
	if boss.state == "sleep":
		boss.state = "chase"
	# (and the rank behind the hero does not let him by)
	var off: Vector2 = hero.world - at
	if off.length() > SHUT and hero.held <= 0.0:
		hero._slide(-off.normalized() * minf(0.4, off.length() - SHUT))
	# (his legs are in the way)
	if D.move in ["idle", "walk", "beat", "sweep", "slam", "lift"] and hero._act != "lunge" and hero.held <= 0.0:
		for q in [[32, 18], [22, -18], [-38, 17], [-50, -16]]:
			var o: Vector2 = hero.world - (D.world + D.way(q[0], q[1]))
			if o.length() < 0.72 and o.length() > 0.001:
				hero._slide(o.normalized() * (0.72 - o.length()))


func _camera(dt: float, far: float) -> void:
	if state == "dead" and _down > 6.5:
		_zoom = move_toward(_zoom, 1.0, dt * 0.12)
		hero.lean = hero.lean.move_toward(Vector2.ZERO, dt * 260.0)
		hero._cam.zoom = Vector2.ONE * _zoom
		return
	if far > 26.0 and state == "frozen":
		if _zoom != 1.0:
			_zoom = 1.0
			hero._cam.zoom = Vector2.ONE
			hero.lean = Vector2.ZERO
		return
	# (his entrance: drawn in on the frozen trunk while it is still, the hero small beside it; back out for the blow)
	var close: bool = state == "enters" and not short and _enter_t < SHEDS[0] + 0.7
	_zoom = lerpf(_zoom, lerpf(Drummer.ZOOM, 1.0, smoothstep(13.0, 24.0, far)) if state == "frozen" else (1.12 if close else Drummer.ZOOM), 1.0 - exp(-dt * (1.5 if close else 3.4)))
	if absf(_zoom - Drummer.ZOOM) < 0.002:
		_zoom = Drummer.ZOOM
	hero._cam.zoom = Vector2.ONE * _zoom
	# (both of them whole: between the two, and never so far over that the hero is lost)
	var beast: Vector2 = D.position + Vector2(0, -150)
	var mid: Vector2 = hero.position.lerp(beast, (0.72 if close else 0.55) if state != "frozen" else 0.5 * smoothstep(22.0, 12.0, far))
	var half: Vector2 = get_viewport_rect().size / 2.0 / _zoom
	mid = hero.position + (mid - hero.position).clamp(-half + Vector2(230, 190), half - Vector2(230, 120))
	# (his club at its highest is in the picture too, as long as the hero is)
	if state == "enters":
		# (the club at its highest is whole in the picture; and once it has come down, the field and the army on it are)
		mid.y = minf(hero.position.y - half.y + half.y * 0.18 + 40.0, D.position.y - (330.0 if close else 500.0) + half.y * 0.8) if _struck_at < 0.0 else D.position.y - 95.0
	elif state != "frozen":
		mid.y = maxf(minf(mid.y, D.position.y - float(TALL.get(D.move, 390.0)) + half.y - 24.0), hero.position.y - half.y + 112.0)
	if _focus == Vector2.INF:
		_focus = hero.position
	_focus = _focus.lerp(mid, 1.0 - exp(-dt * (4.0 if state != "enters" or _struck_at < 0.0 else 6.5)))
	hero.lean = _focus - hero.position + Vector2(0, 24)


# --- HIS ARMY ---

## The ring has come to a man (drummer_field.gd): one great stride and one blow, and he stands again.
func wake(m) -> void:
	if _led.has(m) or state == "dead":
		return
	if _heads:
		# (the ice drops off him, and he looks at the hero)
		m.h2.thaw(m, true)
		m.h2.led = self
		_led[m] = {"to": m.world, "t": 0.0, "looks": 0.1 + 0.45 * m.own_seed, "on": false, "struck": true, "pace": 0.0}
		if m.h2.near(m):
			snow.grains(m.position, 9, 110.0, 52.0)
			F.pieces(m.position - Vector2(0, 34), m.position.y + 4.0, 4, "ice", 120.0, 0.9, 0.6)
		return
	if state != "fights" or m.h2.for_good:
		return
	var p: Vector2 = _place_for(m, STRIDES[D.look])
	m.h2.thaw(m, true)
	m.h2.shiver = 0.01
	m.h2.ice = 0.3
	m.h2.led = self
	m.h2.act = null
	snow.grains(m.position, 7, 105.0, 52.0)
	told["woken"] = int(told.get("woken", 0)) + 1
	_led[m] = {"to": p, "t": 0.0, "pace": maxf(3.0, m.world.distance_to(p) / 0.5), "struck": false, "on": D.look == 3}


func _taken(but) -> Array:
	var out: Array = []
	for m in men:
		if is_instance_valid(m) and not m.dead and m.visible and m != but:
			out.append(_led[m]["to"] if _led.has(m) else m.world)
	return out


## Where a man goes: beside the hero if there is a place left there and he can reach it, never between him and the beast; else nearer, outside
## three tiles; always a tile and a half from everybody.
func _place_for(m, stride: float) -> Vector2:
	var h: Vector2 = hero.world
	var others := _taken(m)
	var d: Vector2 = m.world - h
	var close := others.filter(func(q): return q.distance_to(h) < 3.05).size()
	var free := func(p: Vector2) -> bool: return _stands_free(p, 0.3) and others.all(func(q): return q.distance_to(p) >= APART)
	if d.length() < 2.55 and close < NEAR and free.call(m.world):
		return m.world
	var beast: Vector2 = D.world - h
	if close < 6 and d.length() < stride + SPEAR:
		var best := Vector2.INF
		for k in 24:
			var u := d.normalized().rotated((k + 1) / 2 * 0.2618 * (1.0 if k % 2 == 0 else -1.0))
			if beast.length() < 9.0 and absf(u.angle_to(beast)) < 0.75:
				continue
			var p := h + u * SPEAR
			if p.distance_to(m.world) <= stride + 0.6 and free.call(p):
				best = p
				break
		if best != Vector2.INF:
			return best
	# (those who wait stand wider)
	var wide := func(p: Vector2) -> bool: return _stands_free(p, 0.3) and others.all(func(q): return q.distance_to(p) >= (2.1 if q.distance_to(h) > 3.05 else APART))
	var far := maxf(3.5 if D.look < 3 else 4.6, d.length() - stride)
	for k in 13:
		var u := d.normalized().rotated((k + 1) / 2 * 0.16 * (1.0 if k % 2 == 0 else -1.0))
		for more in [0.0, 1.2]:
			var p: Vector2 = h + u * (far + more)
			if p.distance_to(m.world) <= stride + 0.8 and wide.call(p):
				return p
	return m.world


## A man led by him (soldier.gd step): to his place, his one blow, his ice.
func lead(s, m, dt: float) -> bool:
	if not _led.has(m):
		return false
	var q: Dictionary = _led[m]
	q["t"] += dt
	if q.has("looks"):
		if s.mode != "stand":
			s._to("stand")
		m.state = "chase"
		if q["t"] > q["looks"]:
			m.face = m.face.slerp((hero.world - m.world).normalized(), 1.0 - exp(-dt * 9.0)).normalized()
		s._show(m)
		return true
	if s.act != null:
		s._step_act(m, s.acts(), dt, hero)
		return true
	var to: Vector2 = q["to"] - m.world
	var seen: Vector2 = hero.world - m.world
	if to.length() > 0.08 and (q["on"] or q["t"] < 0.62):
		var step: float = minf(to.length(), q["pace"] * dt)
		s.slide(m, to.normalized() * step)
		m.face = m.face.slerp((to if seen.length() > 3.4 or q["on"] == false and q["t"] < 0.3 else seen).normalized(), 0.35).normalized()
		m.state = "chase"
		if s.mode != "walk":
			s._to("walk")
		s.gt += step / float(s.GAIT["pace"]) * (0.7 if q["pace"] > 5.0 else 1.0)
		s._show(m)
		return true
	if s.mode != "stand":
		s._to("stand")
	m.state = "chase"
	if seen.length() > 0.01:
		m.face = m.face.slerp(seen.normalized(), 0.3).normalized()
	s._show(m)
	var can: bool = seen.length() < 2.35 and hero.alive and hero.held <= 0.0
	if q["on"]:
		# (the last half minute: all awake, and they strike by turns)
		if can and _turn_of_blow <= 0.0 and not _near_blow(0.75):
			_turn_of_blow = 1.5
			s.start_act(m, s.acts(), 0, hero)
		return true
	if can and not q["struck"]:
		q["struck"] = true
		s.start_act(m, s.acts(), 0, hero)
		return true
	_led.erase(m)
	s.led = null
	s.freeze(m)
	return true


## (his own blow about to land)
func _near_blow(secs: float) -> bool:
	return threats.any(func(T): return T["strike"] - clock < secs and T["what"] != "charge")


## Whether a man's thrust may land now: none within 0.42 s of another blow, nor just before one of his.
func may_strike(_m) -> bool:
	if clock - _hit_at < 0.42 or _near_blow(0.42) or not _fling.is_empty() or _took or not Act1.open_to(hero):
		return false
	_hit_at = clock
	hit_by = "the army"
	return true


func _army(dt: float) -> void:
	_turn_of_blow -= dt
	for m in _led.keys():
		if not is_instance_valid(m) or m.dead or not m.visible:
			_led.erase(m)
	men = men.filter(func(m): return is_instance_valid(m) and not m.dead)
	F.men = men
	# (whoever is out of his ice and led by nobody is ice again)
	_stray_t -= dt
	if _stray_t <= 0.0:
		_stray_t = 0.3
		for m in mgr.list:
			if is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and not m.h2.frozen and not _led.has(m):
				m.h2.led = null
				m.h2.freeze(m, 1e9)
	if D.look == 3 and state == "fights":
		_places_t -= dt
		if _places_t <= 0.0:
			_places_t = 0.25
			_all_awake()
	# (never a heap: who is one too many gives way, outward)
	var close := men.filter(func(m): return m.visible and not m.h2.frozen and m.world.distance_to(hero.world) < 3.0)
	if close.size() > NEAR:
		close.sort_custom(func(a, b): return a.world.distance_squared_to(hero.world) < b.world.distance_squared_to(hero.world))
		for m in close.slice(NEAR):
			if _led.has(m) and m.h2.act == null:
				_led[m]["to"] = hero.world + (m.world - hero.world).normalized() * 4.4
				_led[m]["pace"] = 7.0
	told["near_most"] = maxi(int(told.get("near_most", 0)), men.filter(func(m): return m.visible and not m.h2.frozen and m.world.distance_to(hero.world) < 3.0).size())


## THE WHOLE ARMY AWAKE: rings of places round the hero, each man in the nearest that is free.
func _all_awake() -> void:
	for m in men:
		if not m.visible:
			continue
		if not _led.has(m):
			if m.h2.frozen:
				wake(m)
			if not _led.has(m):
				continue
		_led[m]["on"] = true
		if m.h2.act == null:
			_led[m]["to"] = _place_for(m, 5.0)
			_led[m]["pace"] = 4.3 if m.world.distance_to(hero.world) < 5.0 else 5.4


## (after each beat: whoever is gone comes again, from outside the picture)
func fill() -> void:
	var back := men.filter(func(m): return not m.visible and not F.flies(m))
	var lack := MEN - 6 - men.size()
	var half: Vector2 = get_viewport_rect().size / 2.0 / _zoom + Vector2(60, 90)
	var c: Vector2 = _focus
	var tries := 0
	while (lack > 0 or not back.is_empty()) and tries < 260:
		tries += 1
		var p: Vector2 = hero.world + Vector2.from_angle(randf() * TAU) * randf_range(11.0, 30.0)
		var s := _screen(p) - c
		if (absf(s.x) < half.x and absf(s.y) < half.y) or not _stands_free(p) or men.any(func(m): return m.visible and m.world.distance_to(p) < APART):
			continue
		if not back.is_empty():
			var m = back.pop_back()
			m.world = p
			m.position = _screen(p)
			m.visible = true
			m.life = m.max_life
		else:
			_call(p)
			lack -= 1


# --- THE BEAT ---

## (drummer_field.gd asks as the club comes down on the drum) A beat that is no beat: the skin was struck, it only thuds.
func beat_is_dead() -> bool:
	if spoiled and D.move == "beat" and state == "fights":
		spoiled = false
		told["dead beats"] = int(told.get("dead beats", 0)) + 1
		_rest = 1.1
		return true
	told["beats"] = int(told.get("beats", 0)) + 1
	_hushed = 0
	fill.call_deferred()
	return false


# --- HIS FALL ---

func die() -> void:
	state = "dead"
	_down = 0.0
	threats.clear()
	if _took or not _fling.is_empty():
		_took = false
		_fling = {}
		hero.held = 0.0
		hero.fling_lift = 0.0
		if not _stands_free(hero.world):
			hero.world = main._free_near(hero.world)
	D.look = 3
	D.rate = 1.0
	D.still = false
	D.play("fall", D.side_to(hero.world - D.world, "fall"), "")


func _dying(dt: float) -> void:
	var was := _down
	_down += dt
	if D.move == "fall" and D.t >= 112.0:
		D.cold = minf(1.0, D.cold + dt / 1.6)
	if D.cold >= 1.0 and not told.has("snow"):
		told["snow"] = clock
		_led.clear()
		F.say("frost", 0.0)
		F.say("bell_muffled", -6.0, 0.8)
		for m in mgr.list:
			if is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_"):
				m.h2.led = null
				if not m.h2.frozen:
					m.h2.freeze(m)
				m.h2.for_good = true
				if m.h2.near(m):
					snow.grains(m.position, 5, 60.0, 50.0)
	# (the field is the floor's again)
	if was < 14.0 and _down >= 14.0:
		on = false
		F.set_process(false)
		snow.ring = hero.world
		Drummer.keep(3, ["fall"])
