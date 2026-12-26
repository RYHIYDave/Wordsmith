## THE PAIR'S FIGHT, AS IT WAS DRAWN (floor 13, painted anew, behind pair_anew.gd PAIR_ANEW; docs/audit/2026-12-23/pair/fight_drawn.png): HE CUTS, SHE SEWS. What the
## two do TOGETHER is run from here, one for the two of them, stepped once a frame by whichever of them is stepped first; what each does by itself is
## snipper.gd's (the Scraper) and sewer.gd's (the Quill).
##   THE LINES: three washing lines stand along the far side of the hall, a wet sheet on each. A sheet cut down does not come back.
##   THE SHEET: the Scraper runs to a line, rears and cuts it; the sheet flies up and comes down where the hero is (its shadow goes before it, following him
##     a third of a second, then still). On him: he sees nothing but their shadows on the cloth, goes at half his pace, and is out after three blows, a
##     dash or 4 s. But if the Quill stands under it, it takes HER: she staggers about blind.
##   THE NET: each takes an end of a sheet and they run at him with it. It is patched in one place, and there it is thin: through there he goes free, and
##     they run into each other and lie tied up in it. Anywhere else it takes him along, wraps him and throws him.
##   After every second blow they change places round him. No great move again within 14 s.
##   WHERE IT WILL STRIKE is seen on the ground for the whole of the wind-up (`sign_of`, `_Marks._sign`): the ground of just that place goes dark, his frayed along its rim like the ground he
##     cuts, hers with her thread laid round it; the rim is pink and grows, and burns gold in the last quarter.
##   THE ONE WHO KEEPS HIS DISTANCE (`_comes_after`): neither walks after him for long: the Scraper runs at him and snips, the Quill comes over with a few wingbeats, one after the other.
##   HE THROWS HIS SHEARS (`throws`): two runs after one who keeps off in vain, and he sends the right ones after him, flat along the ground, once, eight tiles at the most; there they stick, and
##     he has to go for them with his claw empty (`_step_thrown`). That while is the archer's.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Cloth := preload("res://scripts/act2/pair/cloth.gd")
const At := preload("res://scripts/pair_anew_at.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const Pair := preload("res://scripts/pair_anew.gd")
const BothSeen := preload("res://scripts/both_seen.gd")

const AGAIN := 14.0
## (after a great move, so long of plain blows)
const PLAIN := 3.2
const FIRST := 3.2
const LINE_LONG := 4.1
const LINE_HIGH := 92.0
const SHEET_FLIES := 1.05
const SHEET_FOLLOWS := 0.33
const SHEET_R := 1.45
const UNDER := 4.0
const UNDER_PACE := 0.45
const BLIND := 3.4
const BLIND_BLOWS := 5
const NET_FROM := 7.0
## (he holds his end two tiles off from him, she hers one: so far from the sheet's middle each runs, that it is 3.5 tiles wide)
const NET_HIS := 3.7
const NET_HERS := 2.7
const NET_PACE := 6.4
const NET_PAST := 3.2
const NET_TAUT := 0.7
const NET_SPAN := 0.5
const PATCH_HALF := 0.62
const TIED := 2.4
const RUN := 6.2

var mgr
var sa = null
var ql = null
var hero
## What they are at together: "" nothing; "to_line", "cut", "falls", "under"; "to_net", "net", "tied".
var at := ""
var t := 0.0
var clock := 0.0
var again := {"sheet": 0.0, "net": 0.0, "rip": 7.0, "hem": 0.0, "pin": 5.0, "sew": 12.0, "draw": 0.0}
var quiet := FIRST
var last := ""
## Their plain blows since they last changed places.
var blows := 0
## (each of the hall's lines: {a, b, cloth, full})
var lines: Array = []
var _posts: Array = []
var _mid := Vector2.ZERO
var _which := -1
var _target := Vector2.ZERO
var _from := PackedVector3Array()
var _sheet = null
var _cover = null
var _uses := 0
var _net := {}
var _wrap := 0.0
var _wrapped = null
var _marks: Node2D
var floor_signs: Node2D
var _threads: Node2D
var _frame := -1
var _tidied := 1.0
var _hurt_at := {}
var _litter: Array = []
## One of them left: `alone`; since when; where the other lies, whose tool it takes up.
var alone := false
var _left_at := -1.0
var _cried := false
var _lies := Vector2.ZERO
var _wind_by := ""
var _wind_till := -1.0
## THE HEM: {holes, u, side (which side of it he was on as she began: the thread lies in a loop round that side), t, state: "sews", "slack", "taut", "gone"}.
var hem := {}
## HIS SHADOW SEWN DOWN: {at (where he is held), spot (the shadow's middle), t}.
var pin := {}
var _pinned_off := -9.0
var _to_pin := Vector2.INF
## Where she is going to begin her hem, and by when.
var _to_hem := Vector2.INF
var _hem_by := 0.0
var _hem_tries := 0
## THE CUT IN THE GROUND: {a, b (its ends), t, open (0 to 1), shut (0 to 1: how much of it is darned), side}.
var seam := {}
var _rip_from := Vector2.ZERO
var _darn_due := 0.0
var _pricks: Array = []
var _was := Vector2.INF
var _great := 0
## (told to a check: what came of each great move)
var told: Array = []


static func of(m):
	var got = m.mgr.get_meta("duet") if m.mgr.has_meta("duet") else null
	if got == null or got.gone():
		if got != null:
			got.done()
		got = load("res://scripts/act2/pair/duet.gd").new()
		got.mgr = m.mgr
		m.mgr.set_meta("duet", got)
	if m.kind == "scraper":
		got.sa = m
	else:
		got.ql = m
	return got


func gone() -> bool:
	return (sa == null or not is_instance_valid(sa)) and (ql == null or not is_instance_valid(ql))


static func up(m) -> bool:
	return m != null and is_instance_valid(m) and not m.dead and m.state != "sleep"


static func ready(m) -> bool:
	return up(m) and m.state != "act" and m.state != "rise" and not m.waits and m.frozen_t <= 0.0 and m.stun_t <= 0.0 and m.stagger_t <= 0.0


## (to its left as the art has it)
static func left(u: Vector2) -> Vector2:
	return Vector2(u.y, -u.x)


static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


# --- THE FRAME'S STEP ---

func step(dt: float, h) -> void:
	var f := Engine.get_process_frames()
	if f == _frame:
		return
	_frame = f
	hero = h
	clock += dt
	t += dt
	if lines.is_empty() and up(sa):
		_hang()
	for k in again:
		again[k] = float(again[k]) - dt
	_cry_out()
	_wave(dt)
	_step_wrap(dt)
	_step_litter(dt)
	_tidy(dt)
	_step_hem(dt)
	_step_pin(dt)
	_step_seam(dt)
	_step_thrown(dt)
	if alone:
		_alone_step()
	_comes_after(dt)
	_goes_round(dt)
	if clock - _left_at > GRIEF + 1.0 or not alone:
		BothSeen.step(hero, [sa, ql].filter(up))
	if _marks != null:
		_marks.queue_redraw()
	match at:
		"":
			quiet -= dt
			if quiet <= 0.0:
				_next()
		"draw":
			# (there they wait for him a breath)
			if t > 3.0 or t > 0.8 and minf(hero.world.distance_to(sa.world) if up(sa) else 0.0, hero.world.distance_to(ql.world) if up(ql) else 0.0) < 2.4:
				_over(0.3)
		"to_line":
			_to_line()
		"cut":
			if not _cutting() and t > 0.05:
				_be("")
		"falls":
			_falls(dt)
		"under":
			_under(dt)
		"to_net":
			_to_net()
		"net":
			_run_net(dt)
		"tied":
			_heap()
			if t > TIED:
				_free_sheet()
				_over(PLAIN)
		"to_rip":
			_to_rip()
		"rip":
			if not (up(sa) and sa.h2.act != null and sa.h2.doing() == "scraper:rip"):
				_ripped()
		"to_darn":
			_to_darn()
		"darn":
			if not (up(ql) and ql.h2.act != null and ql.h2.doing() == "quill:darn"):
				# (called off it: what is still open draws together by itself)
				if not seam.is_empty():
					seam["late"] = true
				_over(1.5)
		"to_sew":
			_to_sew()
		"sew":
			if not (up(ql) and ql.h2.act != null and ql.h2.doing() == "quill:sew"):
				_over(2.0)


func _be(next: String) -> void:
	at = next
	t = 0.0


func _over(wait: float) -> void:
	_be("")
	quiet = wait


## WHAT COMES NEXT of what they do together or he does great: the one they have not done for longest, if its fourteen seconds are out and there is room
## for it. While the ground is open neither the sheet nor the net; and first of all she darns it, once it has gaped long enough.
var _done_at := {"sheet": -9.0, "net": -8.0, "rip": -7.0}

const SEWS := 3.6

func _next() -> void:
	quiet = 0.4
	if alone or not hero.alive or not pin.is_empty() or not hem.is_empty() and hem["state"] != "gone":
		return
	if not seam.is_empty():
		if clock > _darn_due and ready(ql):
			_go_darn()
		return
	if not ready(sa) or not ready(ql) or sa.h2.bare or not thrown.is_empty():
		return
	# (she sews him up when somebody stands beside them, never for one who is farther off than SEWS: he could but watch)
	if not keeps_off() and hero.world.distance_to(sa.world) < SEWS and float(again["sew"]) <= 0.0 and sa.life < sa.max_life * 0.75 and _great >= 2:
		again["sew"] = 24.0
		_great = 0
		_be("to_sew")
		ql.h2.go(ql, _on_him(), RUN)
		return
	var order := ["sheet", "net", "rip"]
	order.sort_custom(func(x, y): return float(_done_at[x]) < float(_done_at[y]))
	for k in order:
		if float(again[k]) > 0.0:
			continue
		if (k == "sheet" and _begin_sheet()) or (k == "net" and _begin_net()) or (k == "rip" and _begin_rip()):
			_done_at[k] = clock
			_great += 1
			return
	# (what is due has no room where he stands, in a corner or by the wall: they break off to the middle of the hall, and he has to come out to them)
	# (one who keeps his distance does not come: they go after him instead)
	if float(again["draw"]) <= 0.0 and not keeps_off() and (maxf(again["net"], again["rip"]) < -1.0 or minf(again["net"], again["rip"]) < -5.0):
		_draw_out()


func _draw_out() -> void:
	again["draw"] = 7.0
	var off: Vector2 = (_mid - hero.world).normalized()
	for x in [[sa, 0.9], [ql, -0.9]]:
		var p: Vector2 = _mid + off * 0.6 + left(off) * float(x[1])
		if _free_at(p):
			x[0].h2.go(x[0], p, RUN)
	_be("draw")


## ONE WHO KEEPS HIS DISTANCE (`keeps_off`: for some seconds now neither of them has been near him). So many tiles from one of them for so long (`FAR_FOR`), and it no longer walks after him: the
## Scraper runs at him till his shears reach where he is running to, and they are drawn back; the Quill is there in a few wingbeats, on another side of him. One of them at a time, and so long
## between two of them. Their blows, their wind-ups and what they weigh are as ever. What he works out: his roll, or past the side the shears come from, and he is rid of them for a while.
const FAR := 4.6
const FAR_FOR := {"scraper": 2.4, "quill": 3.2}
const COMES_EACH := 5.0
const COMES_MOST := 1.8
## (from how far off he is at the blow it is begun: he with his shears, she with her needle; he with her needle)
const COMES_TO := {"scraper": 2.8, "quill": 2.5}
var _far_t := {"scraper": 0.0, "quill": 0.0}
var _came := -9.0
var _comes = null
var _come_t := 0.0
var _him_was := Vector2.INF
var _him_goes := Vector2.ZERO
var _off_k := 0.0
var _ahead := false


## HIS SHEARS, THROWN: {at, u (which way), far (how far they go), gone, turned, state: "flies", "sticks"}. And his runs at one who keeps off that came to nothing
## since he last threw them: with his shears, with the net, through the ground.
const TOSS_FAR := 8.0
const TOSS_PACE := 12.5
const TOSS_WIDE := 0.62
const TOSS_FROM := 1.7
const FETCH_PACE := 3.0
var thrown := {}
## (below half of his life THE OTHER PAIR after it, his left ones, to where the hero is running)
var also := {}
var in_vain := 0
var _ran_at := -1.0
var _flown: Array = []


## Whether he throws them now, at one so far off as `far`.
func throws(m) -> bool:
	if alone or m.h2.armed or m.h2.bare or not m.art.has("toss") or in_vain < 2 or not thrown.is_empty() or not keeps_off() or not at in ["", "to_darn", "darn"] or not pin.is_empty():
		return false
	var d: float = hero.world.distance_to(m.world)
	# (nor over the open cut: he could not go for them)
	var g := gap()
	if d < 3.0 or d > TOSS_FAR + 0.6 or not g.is_empty() and Geometry2D.segment_intersects_segment(m.world, m.world + (hero.world - m.world).normalized() * TOSS_FAR, g[0], g[1]) != null:
		return false
	return clear_run(m.world, (hero.world - m.world).normalized(), d) >= d - 0.6


## (snipper.gd: which way they will go, and how far: as he draws them back, till `TOSS_AIMS`)
func toss_way(m) -> Dictionary:
	var u := aims(m, 0.35 + hero.world.distance_to(m.world) / TOSS_PACE)
	var far := clear_run(m.world, u, TOSS_FAR)
	# (where he will be lies behind something: at him as he stands, or a little to the side of it, whichever flies farthest; never at his own feet)
	if far < hero.world.distance_to(m.world) - 0.5:
		var at: Vector2 = (hero.world - m.world).normalized()
		for turn in [0.0, 0.2, -0.2, 0.4, -0.4]:
			var other := clear_run(m.world, at.rotated(turn), TOSS_FAR)
			if other > far + 0.5:
				far = other
				u = at.rotated(turn)
	return {"u": u, "far": far}


func toss(m, way: Dictionary, second := false, faster := 1.0) -> void:
	in_vain = 0
	told.append("he throws the other pair too" if second else "he throws his shears")
	var T := {"at": m.world + (way["u"] as Vector2) * TOSS_FROM, "u": way["u"], "far": maxf(TOSS_FROM + 0.4, float(way["far"])), "gone": TOSS_FROM, "turned": 0.0, "state": "flies", "struck": false, "by": m.h2.act, "pace": TOSS_PACE * faster}
	if second:
		also = T
	else:
		thrown = T


func _step_thrown(dt: float) -> void:
	_step_one(thrown, dt)
	_step_one(also, dt)
	_draw_loose()


func _step_one(T: Dictionary, dt: float) -> void:
	if T.is_empty():
		return
	if T["state"] != "flies":
		T["stuck"] = float(T.get("stuck", 0.0)) + dt
		return
	var go := minf(float(T["pace"]) * dt, float(T["far"]) - float(T["gone"]))
	T["gone"] = float(T["gone"]) + go
	T["at"] = (T["at"] as Vector2) + (T["u"] as Vector2) * go
	T["turned"] = float(T["turned"]) + dt * 26.0
	if not T["struck"] and up(sa) and A1.open_to(hero) and hero.world.distance_to(T["at"]) <= TOSS_WIDE + A1.HERO_R:
		T["struck"] = true
		sa.h2.blow(sa, hero, 0.8 * weight(sa))
		hero.knock(T["u"], 1.0)
		hero.kick(5.0)
	if float(T["gone"]) >= float(T["far"]) - 0.01:
		T["state"] = "sticks"
		_sound("pair_stuck")
		hero.kick(2.0)


## What has been broken off him while his socket is open, and where: [place, since when, how big, which way it was flung or dragged, its own number].
var bled: Array = []
var _bled_n := 0
func bleeds(p: Vector2, big: float, way := Vector2.RIGHT) -> void:
	_bled_n += 1
	bled.append([p, clock, big, way, _bled_n])
	if bled.size() > 46:
		bled.pop_front()


## (he has them again, or needs them no more)
func has_shears(second := false) -> void:
	if second:
		also = {}
	else:
		thrown = {}


## Where they lie, or fly: his own picture of them (src/art/pair_anew_moves.ts `spun`).
func _draw_loose() -> void:
	if sa == null or not is_instance_valid(sa) or sa.art == null or not sa.art.has("spun") or _marks == null:
		return
	var n: int = sa.art.count(0, "spun")
	for i in 2:
		var T: Dictionary = [thrown, also][i]
		if T.is_empty():
			if _flown.size() > i:
				_flown[i][0].visible = false
				_flown[i][1].visible = false
				_flown[i][2].visible = false
			continue
		if _flown.size() <= i:
			while _flown.size() <= i:
				var two: Array = []
				# (its own shade on the ground, and itself over it)
				for dark in [true, false]:
					var s := Sprite2D.new()
					s.centered = false
					if dark:
						var M := ShaderMaterial.new()
						M.shader = Shader.new()
						M.shader.code = "shader_type canvas_item; render_mode unshaded; void fragment() { COLOR = vec4(0.05, 0.03, 0.14, texture(TEXTURE, UV).r > 0.001 ? 0.55 : 0.0); }"
						s.material = M
					else:
						s.material = Pair.ink("scraper_anew").duplicate()
					floor_signs.add_child(s)
					two.append(s)
				# (and the gleam on its blades at each turn)
				var g := Node2D.new()
				g.draw.connect(_gleam.bind(g, _flown.size()))
				floor_signs.add_child(g)
				two.append(g)
				_flown.append(two)
		var f: Dictionary = sa.art.frame(0.0, 1.0, "spun", posmod(int(float(T["turned"]) / TAU * n), n))
		var flies: bool = T["state"] == "flies"
		var foot: Vector2 = Iso.to_screen(T["at"].x, T["at"].y)
		# (it goes out of his claw a man's knee high and comes down as it goes; stuck, it trembles)
		var high := 0.0
		var jolt := Vector2.ZERO
		if flies:
			var k := clampf((float(T["gone"]) - TOSS_FROM) / maxf(0.1, float(T["far"]) - TOSS_FROM), 0.0, 1.0)
			high = 24.0 * (1.0 - k * k)
		else:
			var a: float = T.get("stuck", 0.0)
			jolt = Vector2(sin(a * 95.0) * 5.0, sin(a * 80.0 + 1.0) * 1.5) * exp(-a * 4.5)
		_flown[i][2].visible = flies
		_flown[i][2].position = foot - Vector2(0.0, high)
		_flown[i][2].queue_redraw()
		for d in 2:
			var s: Sprite2D = _flown[i][d]
			s.texture = f["tex"]
			s.offset = f["offset"]
			s.flip_h = f["flip"]
			s.scale = Vector2.ONE * float(f["scale"]) * 0.5 * LOOSE_BIG
			s.visible = d == 1 or flies
			s.position = (foot + (Vector2(5.0 + high * 0.5, 3.0 + high * 0.25) if d == 0 else Vector2(0.0, -high) + jolt)).round()


func _gleam(on: Node2D, i: int) -> void:
	var T: Dictionary = [thrown, also][i]
	if T.is_empty() or T["state"] != "flies":
		return
	# (the wind of it, torn, behind it; and twice a turn the low sun on a blade)
	var a: float = T["turned"]
	for j in 3:
		var P := PackedVector2Array()
		for q in 7:
			var an := a + j * TAU / 3.0 - q * 0.16
			P.append(Vector2(cos(an) * (30.0 + 5.0 * j), sin(an) * (15.0 + 2.5 * j)))
		on.draw_polyline(P, Color(0.96, 0.94, 0.9, 0.5), 2.0)
	var k := fposmod(a / PI, 1.0)
	if k < 0.34:
		var at_ := Vector2(cos(a) * 22.0, sin(a) * 11.0)
		var r := 15.0 * (1.0 - k / 0.34) + 4.0
		for way: Vector2 in [Vector2(1, 0), Vector2(0, 1), Vector2(0.45, 0.45), Vector2(0.45, -0.45)]:
			on.draw_line(at_ - way * r, at_ + way * r, Color("fff6dc"), 2.0)


const LOOSE_BIG := 2.0

func _near() -> float:
	return minf(hero.world.distance_to(sa.world) if up(sa) else INF, hero.world.distance_to(ql.world) if up(ql) else INF)


func keeps_off() -> bool:
	return _off_k > 0.5


func far_off() -> bool:
	return keeps_off() or _near() > FAR - 0.6


## Where he will be in `secs`.
func ahead(secs: float) -> Vector2:
	return hero.world + _him_goes * secs


func _comes_after(dt: float) -> void:
	if _him_was != Vector2.INF and dt > 0.0:
		_him_goes = _him_goes.lerp((hero.world - _him_was).limit_length(5.0 * dt) / dt, clampf(dt * 8.0, 0.0, 1.0))
	_him_was = hero.world
	# (a run of his is in vain if a second and a half after it his shears have not had him)
	if _ran_at >= 0.0 and clock - _ran_at > 1.5:
		if float(_hurt_at.get("scraper", -9.0)) < _ran_at - 0.2:
			in_vain += 1
		_ran_at = -1.0
	_off_k = lerpf(_off_k, 1.0 if _near() > 3.3 else 0.0, clampf(dt / 4.0, 0.0, 1.0))
	# (one is on its way: after him till he is within its reach)
	if _comes != null:
		_come_t += dt
		if not up(_comes) or not _comes.h2.going() or not at in ["", "to_darn", "darn"]:
			_comes = null
		else:
			var stop: float = COMES_TO[_comes.kind] + (0.9 if _comes == sa and alone else 0.0)
			var him := ahead(0.42)
			if _comes.world.distance_to(him) < stop + 0.15 or _come_t > COMES_MOST:
				if _comes == sa:
					_ran_at = clock
				_comes.h2.stop_going()
				_comes._cd = 0.0
				if _comes == ql:
					ql.h2._stab = 0.0
				_comes = null
			else:
				var p := _beside_him(_comes, him, stop)
				if p != Vector2.INF:
					_comes.h2._go["to"] = p
		return
	for m in [sa, ql]:
		if m == null or not is_instance_valid(m):
			continue
		if not ready(m) or m.h2.going() or hero.world.distance_to(m.world) < FAR:
			_far_t[m.kind] = 0.0
			continue
		_far_t[m.kind] = float(_far_t[m.kind]) + dt
	if not hero.alive or not at in ["", "to_darn", "darn"] or not pin.is_empty() or _to_pin != Vector2.INF or _to_hem != Vector2.INF or not hem.is_empty() and hem["state"] != "gone" or clock - _came < COMES_EACH:
		return
	for m in [sa, ql]:
		if not up(m) or float(_far_t[m.kind]) < float(FAR_FOR[m.kind]) or alone and not m.h2.armed or m == sa and (m.h2.bare or in_vain >= 2 and throws(m)):
			continue
		# (the lance is the longer way to him)
		if alone and m == sa and m.h2._lance < 0.8 and hero.world.distance_to(m.world) < 7.5:
			continue
		var stop: float = COMES_TO[m.kind] + (0.9 if m == sa and alone else 0.0)
		var best := _beside_him(m, ahead(0.42), stop)
		if best == Vector2.INF:
			continue
		_came = clock
		_far_t[m.kind] = 0.0
		_comes = m
		_come_t = 0.0
		m.h2.go(m, best, RUN + (0.8 if m == ql else 0.5))
		told.append("the %s comes after him" % m.kind)
		return


## ROUND WHAT STANDS IN THE WAY: a tub, a heap, a post is seen over but not walked through; one of them that walks and does not get on for half a second goes round it.
var _held := {}
## (one wedged where it does not fit: out of there to the nearest open ground, whatever is between)
var _wedged := {}
func _goes_round(dt: float) -> void:
	for m in [sa, ql]:
		if m == null or not is_instance_valid(m):
			continue
		if _wedged.has(m.kind):
			m.world = m.world.move_toward(_wedged[m.kind], 5.0 * dt)
			if m.world.distance_to(_wedged[m.kind]) < 0.05 or m.dead:
				_wedged.erase(m.kind)
			continue
		var was: Array = _held.get(m.kind, [m.world, 0.0])
		# (it would go on, and is still where it was half a second ago)
		var G: Dictionary = m.h2.gait()
		# (the cut between him and the hero is no thing to go round: he waits on his side of it, or goes round its end)
		if m == sa and not gap().is_empty() and seam.has("cut") and Geometry2D.segment_intersects_segment(m.world, hero.world, gap()[0], gap()[1]) != null:
			_held.erase(m.kind)
			continue
		var on: bool = ready(m) and hero.alive and not at in ["draw", "sew", "under"] and hero.world.distance_to(m.world) > float(G["stopAt"]) + float(G["slack"]) + 0.3 and m.world.distance_to(was[0]) < 0.4
		var t_: float = float(was[1]) + dt if on else 0.0
		_held[m.kind] = [was[0] if on else m.world, t_]
		if t_ < 0.45:
			continue
		_held[m.kind] = [m.world, 0.0]
		var to: Vector2 = (hero.world - m.world).normalized()
		var best := Vector2.INF
		var most := -INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for d in [1.2, 2.0, 3.0]:
				if not _fits_through(m.world, w, d):
					break
				var p: Vector2 = m.world + w * d
				# (from there on a clear way toward him)
				var on_: Vector2 = (hero.world - p).normalized()
				var good: float = minf(4.0, clear_run(p, on_, 4.0)) - 0.5 * d + 0.6 * w.dot(to)
				if good > most:
					most = good
					best = p
		if best != Vector2.INF:
			m.h2.go(m, best, 4.4)
			continue
		for r in [0.5, 0.8, 1.1, 1.5, 2.0, 2.6]:
			for i in 16:
				var p: Vector2 = m.world + Vector2.from_angle(i * TAU / 16.0) * r
				if mgr.clear(p.x, p.y, 0.45) and mgr.sees(p, hero.world) and (not _wedged.has(m.kind) or p.distance_to(hero.world) < (_wedged[m.kind] as Vector2).distance_to(hero.world)):
					_wedged[m.kind] = p
			if _wedged.has(m.kind):
				break


## (as broad as they are: act1.gd `slide`)
func _fits_through(a: Vector2, w: Vector2, far: float) -> bool:
	var d := 0.0
	while d < far:
		d += 0.2
		if not mgr.clear(a.x + w.x * d, a.y + w.y * d, 0.42) or not mgr.clear(a.x + w.x * d, a.y + w.y * (d - 0.2), 0.42):
			return false
	return true


## A place `stop` from him where `m` can stand: on its own side of him; she on another side than the Scraper. INF: none it can get to.
func _beside_him(m, him: Vector2, stop: float) -> Vector2:
	var off: Vector2 = (m.world - him).normalized()
	var best := Vector2.INF
	var least := INF
	var g := gap()
	var o = sa if m == ql else ql
	for a in [0.0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]:
		var p: Vector2 = him + off.rotated(a) * stop
		if not mgr.clear(p.x, p.y, 0.42) or not mgr.sees(p, hero.world):
			continue
		if m == sa and not g.is_empty() and Geometry2D.segment_intersects_segment(m.world, p, g[0], g[1]) != null:
			continue
		var cost: float = absf(a) + (2.0 * maxf(0.0, off.rotated(a).dot((o.world - him).normalized())) if up(o) and m == ql else 0.0)
		if cost < least:
			least = cost
			best = p
	return best


## Which way a blow of `m`'s goes: at him, as ever; at one who keeps his distance and runs, to where he will be as it falls, `secs` on.
func aims(m, secs: float) -> Vector2:
	var him: Vector2 = ahead(secs * 0.9) if keeps_off() and _him_goes.length() > 1.5 else hero.world
	return (him - m.world).normalized() if him.distance_to(m.world) > 0.5 else (hero.world - m.world).normalized()


## NEVER BOTH WOUND UP AT ONCE (but in the net): who is drawing back now, and until when.
func wind(who: String, secs: float) -> void:
	_wind_by = who
	_wind_till = clock + secs


## (she has waited for her turn: he leaves her the next one)
var _asks := -9.0

func may_wind(who: String) -> bool:
	if who == "scraper" and clock - _asks < 0.12:
		return false
	return clock >= _wind_till or _wind_by == who


## Whether one of them may hurt him now: the two together never within a second of one another at their full weight.
func weight(m) -> float:
	var other: float = -9.0
	for k in _hurt_at:
		if k != m.kind:
			other = maxf(other, _hurt_at[k])
	_hurt_at[m.kind] = clock
	return 0.35 if clock - other < 1.0 else 1.0


## After every second blow each is somewhere else: he a third of the way round the hero, she over to the other side.
func change_places() -> void:
	# (nor round one who keeps his distance: there they come after him, one at a time: `_comes_after`)
	if keeps_off():
		return
	# (not while she has his shadow fast, or is sewing: she stands, and it is seen)
	if not ready(sa) or sa.h2.bare or not hero.alive or at != "" or not pin.is_empty() or _to_pin != Vector2.INF or _to_hem != Vector2.INF or not hem.is_empty() and hem["state"] != "gone":
		return
	var a0: float = (sa.world - hero.world).angle()
	# (and rather toward the middle of the hall: the fight does not creep into its corners)
	var ways := [2.0, -2.0, 1.4, -1.4, 2.7]
	ways.sort_custom(func(x, y): return _mid.distance_to(hero.world + Vector2.from_angle(a0 + x) * 3.0) < _mid.distance_to(hero.world + Vector2.from_angle(a0 + y) * 3.0))
	for da in ways:
		var p: Vector2 = hero.world + Vector2.from_angle(a0 + da) * 3.0
		# (beside him as we see it, rather than between us and him)
		if p.x + p.y > hero.world.x + hero.world.y + 2.6 or not mgr.clear(p.x, p.y, 0.42) or not mgr.sees(p, hero.world):
			continue
		sa.h2.go(sa, p, RUN)
		if ready(ql):
			for db in [PI, PI + 0.7, PI - 0.7]:
				var q: Vector2 = hero.world + Vector2.from_angle(a0 + da + db) * 2.3
				if q.x + q.y < hero.world.x + hero.world.y + 1.6 and mgr.clear(q.x, q.y, 0.42):
					ql.h2.go(ql, q, RUN + 1.0)
					break
		return


# --- THE HALL'S LINES ---

func _free_at(p: Vector2) -> bool:
	return mgr.clear(p.x, p.y, 0.3)


func _hang() -> void:
	var mid: Vector2 = sa.world
	for r in mgr.map.rooms:
		if Rect2(r["x"], r["y"], r["w"], r["h"]).has_point(sa.world):
			mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	_mid = mid
	# (along the two far sides, that no sheet ever hangs between us and the fight)
	for want in [[Vector2(1.2, -5.6), Vector2(1, 0)], [Vector2(-5.6, 1.2), Vector2(0, 1)], [Vector2(-4.4, -4.4), Vector2(0.7071, -0.7071)]]:
		var u: Vector2 = want[1]
		for in_ in 14:
			var c: Vector2 = mid + (want[0] as Vector2) * (1.0 - in_ * 0.05)
			var a := c - u * LINE_LONG / 2.0
			var b := c + u * LINE_LONG / 2.0
			if _free_at(a) and _free_at(b) and _free_at(c):
				# (the left one of the two first, as we see it)
				if a.x - a.y > b.x - b.y:
					var s := a
					a = b
					b = s
				_line(a, b)
				break
	_marks = _Marks.new()
	_marks.duet = self
	mgr.perils.add_child(_marks)
	floor_signs = preload("res://scripts/act2/pair/floor_signs.gd").new()
	floor_signs.duet = self
	mgr.perils.add_child(floor_signs)
	_threads = _Threads.new()
	_threads.duet = self
	mgr.stands.add_child(_threads)


func _line(a: Vector2, b: Vector2) -> void:
	var c = Cloth.new()
	c.fps = 9.0
	c.warm = true
	c.pleat = 0.75
	mgr.stands.add_child(c)
	lines.append({"a": a, "b": b, "cloth": c, "full": true, "seed": lines.size() * 1.7})
	for p in [a, b]:
		var post := _Post.new()
		post.position = Iso.to_screen(p.x, p.y)
		post.to = Iso.to_screen(b.x, b.y) - post.position if p == a else Vector2.ZERO
		mgr.stands.add_child(post)
		_posts.append(post)


## Where a point of the sheet on line `L` hangs, `u` along it and `v` down it.
func _hung(L: Dictionary, u: float, v: float) -> Vector3:
	var p: Vector2 = (L["a"] as Vector2).lerp(L["b"], 0.05 + 0.9 * u)
	var a := (L["b"] as Vector2) - (L["a"] as Vector2)
	var side := Vector2(-a.y, a.x).normalized()
	var w := clock * 1.6 + float(L["seed"])
	var blow := (sin(u * 11.0 - w) * 0.10 + sin(u * 4.0 - w * 0.6) * 0.09) * v
	p += side * blow
	return Vector3(p.x, p.y, LINE_HIGH - 7.0 * sin(PI * u) - v * (77.0 + 4.0 * sin(u * 9.0 + w)))


func _wave(dt: float) -> void:
	for L in lines:
		if not L["full"]:
			continue
		var c = L["cloth"]
		if c._due - dt <= 0.0:
			for j in Cloth.NV + 1:
				for i in Cloth.NU + 1:
					c.put(i, j, _hung(L, float(i) / Cloth.NU, float(j) / Cloth.NV))
		var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
		c.lay(m.x + m.y, dt)


# --- THE SHEET COMES DOWN ---

func _begin_sheet() -> bool:
	var best := -1
	var far := 11.0
	for i in lines.size():
		if not lines[i]["full"]:
			continue
		var d: float = sa.world.distance_to(_stand_at(lines[i]))
		if d < far:
			far = d
			best = i
	if best < 0:
		return false
	_which = best
	again["sheet"] = AGAIN
	last = "sheet"
	_be("to_line")
	sa.h2.go(sa, _stand_at(lines[best]), RUN)
	return true


## Where he stands to cut it: before its middle, on the hall's side of it, a claw's length off.
func _stand_at(L: Dictionary) -> Vector2:
	var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
	var a := (L["b"] as Vector2) - (L["a"] as Vector2)
	var side := Vector2(-a.y, a.x).normalized()
	if (side.x + side.y) < 0.0:
		side = -side
	for d in [1.7, 1.4, 2.1]:
		if mgr.clear(m.x + side.x * d, m.y + side.y * d, 0.42):
			return m + side * d
	return m + side


func _to_line() -> void:
	if not up(sa) or t > 3.2:
		_over(1.0)
		return
	if sa.h2.going() or not ready(sa):
		return
	var L: Dictionary = lines[_which]
	var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
	sa.h2.begin(sa, "scraper:cut", hero, (m - sa.world).normalized())
	_be("cut")


func _cutting() -> bool:
	return up(sa) and sa.h2.act != null and sa.h2.doing() == "scraper:cut"


## His shears are shut: the line is through (snipper.gd).
func cut_through() -> void:
	if at != "cut":
		return
	var L: Dictionary = lines[_which]
	L["full"] = false
	_sheet = L["cloth"]
	_sheet.warm = false
	_sheet.pleat = 0.3
	_sheet.fps = 30.0
	_from = _sheet.pts.duplicate()
	_target = hero.world
	_ahead = far_off()
	_be("falls")


func _falls(dt: float) -> void:
	# (its shadow goes after him a third of a second; then it comes down where it comes down)
	# (one who keeps his distance and is running: ahead of him by some of what is left of its fall)
	if t < SHEET_FOLLOWS:
		_target = _target.lerp(hero.world + (_him_goes * 0.4 if _ahead else Vector2.ZERO), clampf(dt * 14.0, 0.0, 1.0))
	var k := clampf(t / SHEET_FLIES, 0.0, 1.0)
	_lay_flying(_sheet, k, _target)
	if k < 1.0:
		return
	_sound("pair_sheet")
	hero.kick(2.0)
	if up(ql) and ql.world.distance_to(_target) < SHEET_R + 0.35 and not ql.h2.aloft(ql):
		told.append("sheet on her")
		_free_sheet()
		ql.h2.begin(ql, "quill:blind", hero, ql.face)
		_over(PLAIN)
	elif hero.alive and hero.world.distance_to(_target) < SHEET_R and not hero.untouched():
		told.append("sheet on him")
		_free_sheet()
		_cover = Cloth.Cover.new()
		_cover.hero = hero
		for m in [sa, ql]:
			if up(m):
				_cover.foes.append(m)
		mgr.stands.get_parent().add_child(_cover)
		_uses = _swings()
		_be("under")
		_sound("pair_under")
		# (the two draw apart, one to each side of him, and come: he sees which is which by their shadows alone)
		_draw_apart()
	else:
		told.append("sheet on nobody")
		_litter.append([_sheet, 0.0, _sheet.pts.duplicate()])
		_sheet = null
		_over(PLAIN)


func _draw_apart() -> void:
	var was := Vector2.INF
	for w in [[sa, 3.4, 5.0], [ql, 3.6, 5.6]]:
		if not up(w[0]) or not ready(w[0]):
			continue
		var best := Vector2.INF
		var most := -INF
		for i in 12:
			var v := Vector2.from_angle(i * TAU / 12.0)
			var p: Vector2 = hero.world + v * float(w[1])
			if not mgr.clear(p.x, p.y, 0.42) or not mgr.sees(p, hero.world):
				continue
			# (beside him on the picture, and far from the other)
			var good := absf(v.x - v.y) * 1.2 + (minf(5.0, p.distance_to(was)) if was != Vector2.INF else -0.3 * p.distance_to(w[0].world))
			if good > most:
				most = good
				best = p
		if best != Vector2.INF:
			was = best
			w[0].h2.go(w[0], best, w[2])


## She does not stand between us and him: her place is over there, on his far side.
func _tidy(dt: float) -> void:
	# (she holds his shadow, or sews: she stands where she is)
	if not pin.is_empty() or _to_pin != Vector2.INF or _to_hem != Vector2.INF or keeps_off():
		return
	_tidied -= dt
	if _tidied > 0.0 or at != "" or not ready(ql) or ql.h2.going():
		return
	if ql.world.x + ql.world.y < hero.world.x + hero.world.y + 0.4:
		return
	_tidied = 2.5
	var away: Vector2 = (sa.world - hero.world).normalized() if up(sa) else Vector2(0.7, -0.7)
	var best := Vector2.INF
	var least := INF
	for i in 10:
		var v := Vector2.from_angle(PI * 0.75 + i * PI / 9.0)
		var p: Vector2 = hero.world + v * 2.4
		if not mgr.clear(p.x, p.y, 0.42) or v.dot(away) > 0.6:
			continue
		var cost := p.distance_to(ql.world) + maxf(0.0, v.dot(away)) * 2.0
		if cost < least:
			least = cost
			best = p
	if best != Vector2.INF:
		ql.h2.go(ql, best, RUN)


## The sheet on its way: torn off its line end by end, up over them, open like a hand, and down.
func _lay_flying(c, k: float, to: Vector2) -> void:
	var W := Cloth.NU + 1
	for j in Cloth.NV + 1:
		for i in W:
			var u := float(i) / Cloth.NU
			var v := float(j) / Cloth.NV
			var a := _from[j * W + i]
			# (the cut end goes first)
			var q := _sm(clampf((k - 0.16 * u) / 0.8, 0.0, 1.0))
			# (flat: along the picture's width, a little in the round)
			var e := Vector2(u * 2.0 - 1.0, v * 2.0 - 1.0)
			var r := 1.0 - 0.16 * absf(e.x * e.y)
			var flat := to + Vector2(e.x * 1.25 + e.y * 1.0, -e.x * 1.25 + e.y * 1.0) * r * SHEET_R * 0.66
			var belly := (1.0 - e.length_squared() * 0.5) * 26.0 * sin(PI * clampf(k * 1.1, 0.0, 1.0))
			var ripple := 7.0 * sin(u * 9.0 + v * 4.0 + k * 9.0) * (1.0 - k)
			var p := Vector2(a.x, a.y).lerp(flat, q)
			var z := lerpf(a.z, 44.0 * (1.0 - _sm((k - 0.72) / 0.28)) + 2.0, q) + 60.0 * sin(PI * q) * (1.0 - 0.3 * v) + belly + ripple
			c.put(i, j, Vector3(p.x, p.y, maxf(0.0, z)))
	c.shadow = 0.0
	c.lay(lerpf(_from[0].x + _from[0].y, to.x + to.y + 1.2, k), 1.0)


func _swings() -> int:
	return int(hero.uses[0]) + int(hero.uses[1]) + 100 * int(hero.uses[2])


func _under(dt: float) -> void:
	var n := _swings() - _uses
	if n >= 100 or hero._act == "lunge":
		_out(true)
		return
	while _cover != null and _cover.cuts < mini(n, 3):
		_cover.slash()
		_sound("pair_tear", -2.0)
	hero.chill(0.12, 1.0 - UNDER_PACE)
	if n >= 3 or t >= UNDER or not hero.alive or _cover == null or not (up(sa) or up(ql)):
		_out(n >= 3)


func _out(by_him: bool) -> void:
	told.append("out from under after %.1f s%s" % [t, "" if by_him else ", by itself"])
	if _cover != null and is_instance_valid(_cover):
		_cover.throw_off()
	_cover = null
	_sound("pair_tear")
	_over(PLAIN)


func under() -> bool:
	return at == "under"


# --- THE NET ---

const EIGHT := 8

func clear_run(a: Vector2, u: Vector2, far: float) -> float:
	var d := 0.0
	while d < far:
		if not mgr.clear(a.x + u.x * (d + 0.3), a.y + u.y * (d + 0.3), 0.36):
			return d
		d += 0.3
	return far


## Whether a sheet of the hall hangs right behind `p` as one sees it (cream on cream: the net would be lost before it), 0 to 1.
func _hangs_behind(p: Vector2) -> float:
	var worst := 0.0
	for L in lines:
		if L["full"]:
			var d: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0 - p
			var up_ := -(d.x + d.y) * 16.0
			if absf(d.x - d.y) * 32.0 < 190.0 and up_ > -20.0:
				worst = maxf(worst, clampf((130.0 - up_) / 60.0, 0.0, 1.0))
	return worst


func _begin_net() -> bool:
	if not ready(ql):
		return false
	var best := {}
	var least := INF
	for i in EIGHT:
		var u := Vector2.from_angle(i * TAU / EIGHT)
		# (never straight across the picture: the sheet would be seen edge on, and one of them before the other)
		if absf(u.x + u.y) < 0.5:
			continue
		for from in [NET_FROM, NET_FROM - 1.0, NET_FROM - 2.0]:
			for by in [0.0, 0.5, -0.5]:
				var c: Vector2 = hero.world - u * from + left(u) * by
				var s := c - left(u) * NET_HIS
				var q := c + left(u) * NET_HERS
				if not mgr.clear(s.x, s.y, 0.42) or not mgr.clear(q.x, q.y, 0.42) or not mgr.sees(s, hero.world) or not mgr.sees(q, hero.world):
					continue
				var far := minf(clear_run(s, u, from + NET_PAST), clear_run(q, u, from + NET_PAST))
				if far < from + 0.8:
					continue
				# (the shorter way for both; and rather toward us than away)
				var cost: float = maxf(sa.world.distance_to(s), ql.world.distance_to(q) * 0.7) - 0.25 * far - 3.4 * (u.x + u.y) + absf(by) * 0.6 + (NET_FROM - from) * 1.4 + 8.0 * maxf(_hangs_behind((s + q) / 2.0), maxf(_hangs_behind(q), _hangs_behind(s)))
				if cost < least:
					least = cost
					best = {"u": u, "s": s, "q": q, "far": far}
	if best.is_empty():
		return false
	_net = best
	_net["gone"] = 0.0
	# (never where he stands: a good step to one side of him)
	var c: Vector2 = (best["s"] as Vector2) + left(best["u"]) * NET_HIS
	var him: float = (hero.world - c).dot(left(best["u"]))
	var by := 1.05 if randf() < 0.5 else -1.05
	_net["patch"] = him + by if absf(him + by) < 1.2 else him - by
	_net["done"] = 0
	again["net"] = AGAIN
	last = "net"
	_be("to_net")
	sa.h2.go(sa, best["s"], RUN + 0.8)
	ql.h2.go(ql, best["q"], RUN + 1.6)
	return true


func _to_net() -> void:
	if not up(sa) or not up(ql) or t > 2.6:
		_stop_going()
		_over(1.0)
		return
	if sa.h2.going() or ql.h2.going() or not ready(sa) or not ready(ql):
		return
	var u: Vector2 = _net["u"]
	sa.h2.begin(sa, "scraper:net", hero, u)
	ql.h2.begin(ql, "quill:net", hero, u)
	var c = Cloth.new()
	mgr.stands.add_child(c)
	c.shadow = 0.36
	_sheet = c
	_sound("pair_taut")
	_be("net")


func _stop_going() -> void:
	for m in [sa, ql]:
		if up(m):
			m.h2.stop_going()


func _netting(m, id: String) -> bool:
	return up(m) and m.h2.act != null and m.h2.doing() == id and m.frozen_t <= 0.0 and m.stun_t <= 0.0 and m.stagger_t <= 0.0


## Where the sheet's two ends are held: his shears' points, her needle's (tiles, and dots up).
func net_ends() -> Array:
	var i := clampi(int(float(sa.h2.act["t"]) if sa.h2.act != null else 0.0) * 24, 0, At.CLAW_NET.size() - 1)
	if sa.h2.act != null:
		i = clampi(int(A1.act_clock(sa.h2.acts()[sa.h2.act["i"]], sa.h2.act["t"]) * 24.0), 0, At.CLAW_NET.size() - 1)
	var u: Vector2 = _net["u"]
	var a: Vector3 = At.CLAW_NET[i]
	var b: Vector3 = At.POINT_NET[i]
	var pa: Vector2 = sa.world + u * a.x + left(u) * a.y
	var pb: Vector2 = ql.world + u * b.x + left(u) * b.y
	return [Vector3(pa.x, pa.y, a.z), Vector3(pb.x, pb.y, b.z)]


func _run_net(dt: float) -> void:
	if not _netting(sa, "scraper:net") or not _netting(ql, "quill:net"):
		# (one of them stopped: the sheet falls between them)
		for m in [sa, ql]:
			if up(m) and m.h2.act != null and m.h2.doing() in ["scraper:net", "quill:net"]:
				m.h2.let_go(m)
		_drop(_sheet)
		_sheet = null
		_over(2.0)
		return
	var u: Vector2 = _net["u"]
	var ends := net_ends()
	_lay_net(ends)
	if t < NET_TAUT:
		return
	var a := Vector2(ends[0].x, ends[0].y)
	var b := Vector2(ends[1].x, ends[1].y)
	var before: float = (hero.world - (a + b) / 2.0).dot(u)
	var go := minf(NET_PACE * dt, float(_net["far"]) - float(_net["gone"]))
	for m in [sa, ql]:
		m.world += u * go
	_net["gone"] = float(_net["gone"]) + go
	var way := b - a
	var along: float = (hero.world - a).dot(way) / maxf(way.length_squared(), 0.01)
	if int(_net["done"]) == 0 and before <= go + 0.22 and before > -0.7 and along > -0.02 and along < 1.02:
		var off: float = absf(along * way.length() - way.length() / 2.0 - float(_net["patch"]))
		if off <= PATCH_HALF:
			_through()
			return
		if A1.open_to(hero) and not hero.untouched():
			_caught(u)
			return
		# (over it with a dash: it goes on without him)
		_net["done"] = 1
	if float(_net["gone"]) >= float(_net["far"]) - 0.01:
		told.append("net past him")
		in_vain += 1
		for m in [sa, ql]:
			m.h2.let_go(m)
		_drop(_sheet)
		_sheet = null
		_over(PLAIN)


func boss_ready() -> bool:
	return up(sa) and up(ql) and sa.h2.act != null and ql.h2.act != null


func _lay_net(ends: Array) -> void:
	var a: Vector3 = ends[0]
	var b: Vector3 = ends[1]
	var u: Vector2 = _net["u"]
	var on := clampf((t - NET_TAUT) / 0.2, 0.0, 1.0)
	var out := _sm(t / 0.34)
	var wide := Vector2(a.x, a.y).distance_to(Vector2(b.x, b.y))
	for j in Cloth.NV + 1:
		for i in Cloth.NU + 1:
			var k := float(i) / Cloth.NU
			var v := float(j) / Cloth.NV
			var p := a.lerp(b, k)
			var bow := sin(PI * k)
			var blow := (0.62 * on * (0.35 + 0.65 * v) + 0.09 * sin(k * 17.0 + t * 21.0) * v) * bow
			var q := Vector2(p.x, p.y) - u * blow
			var z := lerpf(p.z, minf(a.z, b.z) + 4.0, bow * 0.35) - (15.0 - 9.0 * minf(1.0, t / NET_TAUT)) * bow - v * out * (54.0 + 3.0 * sin(k * 15.0 + t * 17.0))
			_sheet.put(i, j, Vector3(q.x, q.y, maxf(1.0, z)))
	var mid := 0.5 + float(_net["patch"]) / maxf(wide, 0.1)
	_sheet.patch = Vector2(mid - PATCH_HALF / wide, mid + PATCH_HALF / wide)
	var c := (Vector2(a.x, a.y) + Vector2(b.x, b.y)) / 2.0 - u * 0.3 * on
	_sheet.lay(c.x + c.y, 1.0)


## Through the patch: it tears; the two are snatched together by what they hold, and lie tied up in it.
func _through() -> void:
	told.append("through the patch")
	in_vain += 1
	_net["done"] = 1
	_sound("pair_tear", 2.0)
	_rags(hero.world, 14)
	_free_sheet()
	var c: Vector2 = (sa.world + ql.world) / 2.0 + (_net["u"] as Vector2) * 0.5
	var l := left(_net["u"])
	for m in [sa, ql]:
		m.h2.let_go(m)
	sa.h2.a1["to"] = c - l * 1.15
	ql.h2.a1["to"] = c + l * 0.95
	sa.h2.begin(sa, "scraper:tied", hero, -l)
	ql.h2.begin(ql, "quill:tied", hero, l)
	_heap_at = c
	_heap_l = l
	_sheet = Cloth.new()
	_sheet.shadow = 0.0
	mgr.stands.add_child(_sheet)
	_sound("pair_roll")
	hero.kick(4.0)
	_be("tied")


var _heap_at := Vector2.ZERO
var _heap_l := Vector2.ZERO

## The heap pulls now his way, now hers.
static func _pull(u: float) -> float:
	return 0.42 * sin(u * 4.3) * (1.0 - 0.5 * smoothstep(1.2, 1.5, u) * (1.0 - smoothstep(1.6, 1.8, u)))


func struggle(t0: float, t1: float) -> Vector2:
	return _heap_l * (_pull(t1) - _pull(t0))


## What of the sheet lies over the two of them, between his tail and hers: a dome of it, pushed at from within.
func _heap() -> void:
	if _sheet == null or not is_instance_valid(_sheet) or not up(sa) or not up(ql):
		return
	var c: Vector2 = (sa.world + ql.world) / 2.0
	for j in Cloth.NV + 1:
		for i in Cloth.NU + 1:
			var x := float(i) / Cloth.NU * 2.0 - 1.0
			var y := float(j) / Cloth.NV * 2.0 - 1.0
			var r := minf(1.0, sqrt(x * x + y * y * 0.8))
			var f := _heap_l * x * (1.05 + 0.1 * sin(y * 5.0)) + Vector2(0.7071, 0.7071) * (y * 0.62 + 0.1 * sin(x * 9.0))
			var push := 9.0 * sin(t * 15.0 + x * 4.0) * (1.0 - r) + 6.0 * sin(t * 11.0 - y * 5.0) * (1.0 - r)
			_sheet.put(i, j, Vector3(c.x + f.x, c.y + f.y, maxf(0.0, 40.0 * pow(maxf(0.0, 1.0 - r * r), 0.6) + push + 3.0 * sin(x * 13.0) * (1.0 - r))))
	_sheet.patch = Vector2(0.5, 0.72)
	_sheet.pleat = 0.5
	_sheet.lay(c.x + c.y + 1.3, 1.0)


func _caught(u: Vector2) -> void:
	told.append("caught in the net")
	_net["done"] = 1
	_free_sheet()
	_wrap = 0.85
	_wrapped = _Wrap.new()
	_wrapped.hero = hero
	mgr.stands.add_child(_wrapped)
	ql.fear_move = "net"
	ql.h2.blow(ql, hero, 0.72 * weight(ql), false)
	ql.fear_move = ""
	hero.knock(u, 2.4)
	hero.root_by_meld(0.6)
	hero.kick(5.0)
	_sound("pair_sheet")
	for m in [sa, ql]:
		m.h2.let_go(m)
	_over(PLAIN)


func _free_sheet() -> void:
	if _sheet != null and is_instance_valid(_sheet):
		_sheet.queue_free()
	_sheet = null


func _step_wrap(dt: float) -> void:
	if _wrapped == null:
		return
	_wrap -= dt
	if _wrap <= 0.0 or not hero.alive:
		if is_instance_valid(_wrapped):
			_wrapped.queue_free()
			_rags(hero.world, 8)
		_wrapped = null


# --- THE HEM: SHE SEWS THE GROUND TOWARD HIM, AND PULLS ---

## A hole her everyday needle left; it closes by itself.
func hole(p: Vector2) -> void:
	_pricks.append([p, clock])
	if _pricks.size() > 12:
		_pricks.pop_front()


func begin_hem(m) -> bool:
	# (she sews ACROSS THE PICTURE: from straight before or behind, her stitches would stand edge on, and she before them. So she goes to his one side first)
	var best := Vector2.INF
	var least := INF
	for e in [1.0, -1.0]:
		var u: Vector2 = Pair.Facings.axis(m.art, Vector2(0.7071, -0.7071) * e)
		for d in [3.2, 2.8, 3.8, 2.4]:
			var p: Vector2 = hero.world - u * d
			if not mgr.clear(p.x, p.y, 0.4) or not mgr.sees(p, hero.world) or clear_run(p, u, 7.0) < 6.3:
				continue
			# (out over the open middle of the yard, not off its edge)
			if (p + u * 3.6).distance_to(_mid) > (5.4 if far_off() else 3.4):
				continue
			var cost: float = p.distance_to(m.world) + absf(d - 3.2) + 1.2 * (p + u * 3.6).distance_to(_mid)
			if cost < least:
				least = cost
				best = p
	# (however far off he is: she is there in a few wingbeats)
	if best == Vector2.INF or best.distance_to(m.world) > (12.0 if far_off() else 7.0):
		return false
	again["hem"] = AGAIN
	_to_hem = best
	_hem_by = clock + 2.6
	m.h2.go(m, best, RUN)
	return true


## (come to where she begins it: down goes the needle; he is gone from there: she lets it be)
func _at_the_hem(m) -> void:
	var to: Vector2 = hero.world - m.world
	var u: Vector2 = Pair.Facings.axis(m.art, Vector2(0.7071, -0.7071) * (1.0 if to.x - to.y > 0.0 else -1.0))
	_to_hem = Vector2.INF
	if to.dot(u) < 0.6 or absf(to.dot(left(u))) > 1.9 or clear_run(m.world, u, 7.0) < 6.0:
		# (he has moved: after him, twice; then she lets it be)
		_hem_tries += 1
		if _hem_tries > 2 or not begin_hem(m):
			_hem_tries = 0
			again["hem"] = 2.0
			told.append("no hem: he is gone from there")
		return
	_hem_tries = 0
	var s: float = signf(to.dot(left(u)))
	hem = {"holes": [], "u": u, "side": s if s != 0.0 else 1.0, "t": 0.0, "state": "sews"}
	m.h2.begin(m, "quill:hem", hero, u)
	_clears_the_row()


## (he goes out of the way of it, that her row is seen; and comes back for the hero as she pulls)
func _clears_the_row() -> void:
	if not up(sa) or hem.is_empty() or hem["state"] != "sews":
		return
	sa._cd = maxf(sa._cd, 0.5)
	if not ready(sa) or sa.h2.going() or not up(ql) or ql.h2.act == null:
		return
	var u: Vector2 = hem["u"]
	var from: Vector2 = hem["holes"][0] if not hem["holes"].is_empty() else ql.world + u * 1.5
	var a := from - u * 1.0
	var b := from + u * 6.4
	if Geometry2D.get_closest_point_to_segment(sa.world, a, b).distance_to(sa.world) > 2.3:
		return
	var best := Vector2.INF
	var least := INF
	for i in 16:
		for d in [2.6, 3.4, 4.4]:
			var p: Vector2 = sa.world + Vector2.from_angle(i * TAU / 16.0) * d
			if Geometry2D.get_closest_point_to_segment(p, a, b).distance_to(p) < 2.6 or p.distance_to(hero.world) < 2.4 or not mgr.clear(p.x, p.y, 0.42):
				continue
			# (behind it as we see it, not before it)
			var cost: float = d + 2.0 * maxf(0.0, (p.x + p.y) - (from.x + from.y))
			if cost < least:
				least = cost
				best = p
	if best != Vector2.INF:
		sa.h2.go(sa, best, RUN + 1.0)


func stitch(p: Vector2) -> void:
	if hem.is_empty():
		return
	hem["holes"].append(p)
	# (which side of it he is on is settled as she comes past him)
	var s: float = signf((hero.world - p).dot(left(hem["u"])))
	if (hero.world - p).dot(hem["u"]) > -0.4 and s != 0.0:
		hem["side"] = s


func hem_done(m) -> void:
	if hem.is_empty() or hem["holes"].size() < 3:
		hem = {}
		return
	hem["state"] = "slack"
	hem["t"] = 0.0
	m.h2.begin(m, "quill:haul", hero, -(hem["u"] as Vector2))
	_sound("pair_taut", -3.0)


## THE THREAD LIES IN A LOOP on the side he was on, from the first hole to the last: whoever is in it as she pulls is hers. [as far along, as far out: 0 to 1]
const LOOP := 2.0
## (how long one stitch of it stands over the ground, tiles)
const STITCH_LONG := 0.62

func in_loop(p: Vector2, room := 0.0) -> bool:
	var h: Array = hem["holes"]
	var a: Vector2 = h[0]
	var b: Vector2 = h[h.size() - 1]
	var way := b - a
	var k := (p - a).dot(way) / maxf(0.01, way.length_squared())
	var out := (p - a).dot(left(hem["u"])) * float(hem["side"])
	return k > 0.0 and k < 1.0 and out > -0.12 - room and out < LOOP * pow(sin(PI * k), 0.6) + room


func hauling(m, t0: float, t1: float) -> void:
	if hem.is_empty() or not A1.crossed(t0, t1, 0.7):
		return
	hem["state"] = "taut"
	hem["t"] = 0.0
	_sound("pair_taut", 3.0)
	hero.kick(3.0)
	if up(sa) and in_loop(sa.world, 0.25) and not in_loop(hero.world):
		told.append("she pulls his legs away")
		if sa.h2.act == null or sa.h2.doing().begins_with("scraper:snip"):
			sa.h2.begin(sa, "scraper:trip", hero, sa.face)
			sa.h2.act["rate"] = 0.32
			_sound("pair_roll")
	if in_loop(hero.world) and A1.open_to(hero) and not hero.untouched():
		told.append("dragged in")
		hem["got"] = true
		m.fear_move = "haul"
		m.h2.blow(m, hero, 0.65 * weight(m), false)
		m.fear_move = ""
		var to: Vector2 = m.world - hero.world
		if to.length() > 1.6:
			hero.knock(to.normalized(), to.length() - 1.4)
	elif not in_loop(hero.world):
		told.append("over the thread")


func _step_hem(dt: float) -> void:
	if _to_hem != Vector2.INF and (not up(ql) or clock > _hem_by or not ql.h2.going()):
		if up(ql) and ready(ql) and at == "" and clock <= _hem_by and ql.world.distance_to(_to_hem) < 0.8:
			if may_wind("quill"):
				_at_the_hem(ql)
		else:
			_to_hem = Vector2.INF
	if hem.is_empty():
		return
	hem["t"] = float(hem["t"]) + dt
	_clears_the_row()
	if hem["state"] in ["sews", "slack"] and not (up(ql) and ql.h2.act != null and ql.h2.doing() in ["quill:hem", "quill:haul"]):
		hem["state"] = "gone"
		hem["t"] = 0.0
	elif hem["state"] == "taut" and float(hem["t"]) > 0.7:
		hem["state"] = "gone"
		hem["t"] = 0.0
	elif hem["state"] == "gone" and float(hem["t"]) > 2.0:
		hem = {}


# --- HIS SHADOW SEWN DOWN ---

## (where the late light throws his shadow: tiles from him to its middle)
const SHADOW := Vector2(1.0, -0.05)
const PIN_FOR := 4.0
const LEASH := 0.5

## In the shade of a sheet that still hangs, or of the fallen dark at the hall's rim, he throws none.
func in_shade(p: Vector2) -> bool:
	for L in lines:
		if not L["full"]:
			continue
		var a: Vector2 = L["a"]
		var b: Vector2 = L["b"]
		var by := Vector2(1.8, -0.02)
		if Geometry2D.is_point_in_polygon(p, PackedVector2Array([a - by * 0.1, b - by * 0.1, b + by, a + by])):
			return true
	return false


func begin_pin(m) -> bool:
	var spot: Vector2 = hero.world + SHADOW
	# (only where the whole of it lies on open ground, and nothing that stands before it hides it from us)
	for k in [1.0, 2.0, 3.0]:
		var e: Vector2 = hero.world + SHADOW * k
		if not mgr.clear(e.x, e.y, 0.3) or not mgr.clear(e.x + 0.9, e.y + 0.9, 0.3):
			return false
	var best := Vector2.INF
	var least := INF
	for i in 16:
		var v := Vector2.from_angle(i * TAU / 16.0)
		var p := spot + v * 2.4
		# (a body's length from him, that one sees the thread between)
		if not mgr.clear(p.x, p.y, 0.4) or p.distance_to(hero.world) < 2.3 or not mgr.sees(p, hero.world):
			continue
		# (from the side, that one sees whose needle it is and what it goes for)
		# (and clear of the other one)
		var cost: float = p.distance_to(m.world) + (1.2 if absf(v.x - v.y) < 0.6 else 0.0) + (2.0 if up(sa) and p.distance_to(sa.world) < 2.4 else 0.0)
		if cost < least:
			least = cost
			best = p
	if best == Vector2.INF or best.distance_to(m.world) > (12.0 if far_off() else 6.0):
		return false
	again["pin"] = AGAIN
	_to_pin = best
	m.h2.go(m, best, RUN)
	return true


func pinned_at(m, p: Vector2) -> void:
	_sound("pair_needle", 3.0)
	if in_shade(hero.world):
		told.append("no shadow: her needle sticks")
		m.h2.begin(m, "quill:stuck", hero, m.face)
		return
	if (hero.world + SHADOW).distance_to(p) > 0.85 or not hero.alive or hero.untouched() or hero._act == "lunge":
		told.append("his shadow got away")
		return
	told.append("shadow sewn down")
	pin = {"at": hero.world, "spot": hero.world + SHADOW, "t": 0.0}
	_sew_shade()
	# (he draws off, that one sees what is sewn; and comes for it)
	if up(sa) and ready(sa):
		var best := Vector2.INF
		var least := INF
		for i in 12:
			var v := Vector2.from_angle(i * TAU / 12.0)
			var p2: Vector2 = hero.world + v * 3.2
			var cost: float = p2.distance_to(sa.world) + (4.0 if v.x + v.y > 0.9 or absf(v.x - v.y) < 0.7 else 0.0)
			if mgr.clear(p2.x, p2.y, 0.42) and mgr.sees(p2, hero.world) and cost < least:
				least = cost
				best = p2
		if best != Vector2.INF:
			sa.h2.go(sa, best, RUN)
		sa._cd = 1.05


## HIS WHOLE SHADOW, as the yard's own light throws it at this moment (solid_place.gd), stays where it is, darker than any other; and round its edge the stitches' places.
func _sew_shade() -> void:
	var place = mgr.main.get("prison_anew") if mgr.get("main") != null else null
	if place == null or place.get("_shades") == null or not place._shades.has(hero.get_instance_id()):
		return
	var from: Sprite2D = place._shades[hero.get_instance_id()][1]
	if from == null or from.texture == null or not (from.material is ShaderMaterial):
		return
	var s: Sprite2D = from.duplicate()
	var mat: ShaderMaterial = from.material.duplicate()
	mat.set_shader_parameter("shade", Vector3(0.09, 0.05, 0.23))
	mat.set_shader_parameter("every", 1.0)
	s.material = mat
	s.visible = true
	from.get_parent().add_child(s)
	pin["shade"] = s
	# (round its edge: from its middle outward, two and twenty ways, to the last dot of him)
	var im: Image = s.texture.get_image()
	if im.is_compressed():
		im.decompress()
	var R := s.region_rect if s.region_enabled else Rect2(Vector2.ZERO, im.get_size())
	var listed: bool = int(mat.get_shader_parameter("sort") if mat.get_shader_parameter("sort") != null else 0) > 0
	var there := func(p: Vector2) -> bool:
		if p.x < 0.0 or p.y < 0.0 or p.x >= R.size.x or p.y >= R.size.y:
			return false
		var c := im.get_pixelv(Vector2i(R.position + p))
		return c.r > 0.002 if listed else c.a > 0.5
	var mid := Vector2.ZERO
	var n := 0
	for y in range(0, int(R.size.y), 3):
		for x in range(0, int(R.size.x), 3):
			if there.call(Vector2(x, y)):
				mid += Vector2(x, y)
				n += 1
	if n < 8:
		return
	mid /= n
	var o: Vector2 = s.offset - (R.size / 2.0 if s.centered else Vector2.ZERO)
	var far := R.size.length() / 2.0
	var edge := PackedVector2Array()
	for i in 22:
		var w := Vector2.from_angle(i * TAU / 22.0)
		var r := far
		while r > 2.0 and not there.call(mid + w * r):
			r -= 1.0
		var q := mid + w * r
		if s.flip_h:
			q.x = R.size.x - q.x
		edge.append(s.global_transform * (o + q))
	var qm := mid
	if s.flip_h:
		qm.x = R.size.x - qm.x
	pin["edge"] = edge
	pin["mid"] = s.global_transform * (o + qm)


func was_pinned() -> bool:
	return not pin.is_empty() or clock - _pinned_off < 0.1


## His shears shut (snipper.gd): on the thread, if it is there.
func shears_shut(m) -> void:
	if pin.is_empty():
		return
	for p in [pin["spot"], pin["at"], ((pin["spot"] as Vector2) + (pin["at"] as Vector2)) / 2.0]:
		var d: Vector2 = (p as Vector2) - m.world
		if d.dot(m.face) > 0.6 and d.dot(m.face) < 4.4 and absf(d.dot(left(m.face))) < 1.35:
			told.append("his shears cut the thread")
			_loose()
			return


func _loose() -> void:
	_pinned_off = clock
	if pin.has("shade") and is_instance_valid(pin["shade"]):
		pin["shade"].queue_free()
	_rags((pin["spot"] as Vector2), 5)
	pin = {}


func _step_pin(dt: float) -> void:
	# (come to where she can reach it: down goes the needle)
	if _to_pin != Vector2.INF and (not up(ql) or not ql.h2.going()):
		if up(ql) and ready(ql) and at == "" and ql.world.distance_to(_to_pin) < 0.8:
			if may_wind("quill"):
				ql.h2.begin(ql, "quill:pin", hero, hero.world + SHADOW - ql.world)
				_to_pin = Vector2.INF
		else:
			_to_pin = Vector2.INF
	if pin.is_empty():
		return
	pin["t"] = float(pin["t"]) + dt
	if hero._act == "lunge" or float(pin["t"]) > PIN_FOR or not hero.alive or not up(ql):
		told.append("loose after %.1f s" % pin["t"])
		_loose()
		return
	# (he can turn and strike and shift his feet; not walk)
	var off: Vector2 = hero.world - (pin["at"] as Vector2)
	if off.length() > LEASH:
		hero.world = (pin["at"] as Vector2) + off.normalized() * LEASH


# --- HE CUTS THE GROUND, AND SHE DARNS IT ---

## (it runs through the yard's middle from one edge of the paving to the other, so far to either side of it at the most; it takes him as long as it always did)
const RIP_HALF := 6.0
const RIP_LEAST := 7.0
const RIP_SECS := 1.25
## (no strip narrower than this between it and the yard's edge, that nobody can be shut into)
const RIP_ROOM := 3.0
const GAPES := 6.5
## (half of how wide it gapes, tiles: three quarters of the hero's height as one sees it)
const SEAM_HALF := 1.14

## How far from its middle line it is open now.
func seam_half() -> float:
	return SEAM_HALF * _sm(clampf(0.3 + float(seam.get("t", 9.0)) / 0.5, 0.0, 1.0)) if seam.has("cut") else 0.3


func _begin_rip() -> bool:
	var best := {}
	var least := INF
	for i in EIGHT:
		var u := Vector2.from_angle(i * TAU / EIGHT)
		var n := left(u)
		for by in [0.0, 0.45, -0.45]:
			var c: Vector2 = hero.world + n * by
			var off: float = (_mid - c).dot(n)
			if absf(off) > 2.6:
				continue
			var at_: float = (_mid - c).dot(u)
			var k0 := maxf(-clear_run(c, -u, 10.0), at_ - RIP_HALF)
			var k1 := minf(clear_run(c, u, 10.0), at_ + RIP_HALF)
			var a := c + u * k0
			if k1 - k0 < RIP_LEAST or k0 > -1.8 or not mgr.clear(a.x, a.y, 0.42):
				continue
			# (room for whoever is on either side of it)
			var m0 := c + u * (k0 + k1) / 2.0
			if clear_run(m0, n, RIP_ROOM + SEAM_HALF + 0.3) < RIP_ROOM + SEAM_HALF or clear_run(m0, -n, RIP_ROOM + SEAM_HALF + 0.3) < RIP_ROOM + SEAM_HALF:
				continue
			# (across the picture, through the middle, long; and he not far from where it begins)
			var cost: float = 1.2 * absf(off) + 6.0 * (1.0 - absf(u.x - u.y) / 1.4143) - 0.6 * (k1 - k0) + 0.25 * sa.world.distance_to(a) + absf(by)
			if cost < least:
				least = cost
				best = {"u": u, "a": a, "far": k1 - k0 - 2.4}
	if best.is_empty():
		return false
	again["rip"] = AGAIN
	best["pace"] = maxf(5.6, float(best["far"]) / RIP_SECS)
	_net = best
	_be("to_rip")
	sa.h2.go(sa, best["a"], clampf(sa.world.distance_to(best["a"]) / 1.5, RUN + 0.6, 8.5))
	return true


func _to_rip() -> void:
	if not up(sa) or t > 2.4:
		_over(1.0)
		return
	if sa.h2.going() or not ready(sa) or not may_wind("scraper"):
		return
	wind("scraper", 0.6)
	_net["gone"] = 0.0
	_rip_from = sa.world + (_net["u"] as Vector2) * 0.3
	sa.h2.begin(sa, "scraper:rip", hero, _net["u"])
	_be("rip")


## (snipper.gd, as he goes) He runs, and it opens behind his shears; whoever is before them is cut and thrown aside.
func ripping(m, t1: float, dt: float) -> void:
	var u: Vector2 = m.face
	if t1 < 0.5 or not _net.has("far"):
		return
	if seam.is_empty():
		seam = {"a": _rip_from, "b": _rip_from, "t": 0.0, "shut": 0.0, "side": 0.0}
		_sound("pair_rip")
	var go := minf(float(_net["pace"]) * dt, float(_net["far"]) - float(_net["gone"]))
	m.world += u * go
	_net["gone"] = float(_net["gone"]) + go
	seam["b"] = m.world + u * 2.4
	var d: Vector2 = hero.world - m.world
	var f := d.dot(u)
	var s := d.dot(left(u))
	if int(m.h2.act["a"]) == 0 and f > 0.6 and f < 3.9 and absf(s) < 0.62 + A1.HERO_R and A1.open_to(hero):
		m.h2.act["a"] = 1
		m.h2.blow(m, hero, 0.92 * weight(m))
		hero.knock(left(u) * (1.0 if s >= 0.0 else -1.0), 1.4)
		hero.kick(4.0)
	if float(_net["gone"]) >= float(_net["far"]) - 0.01:
		if int(m.h2.act["a"]) == 0:
			in_vain += 1
		m.h2.let_go(m)
		_ripped()


func _ripped() -> void:
	if seam.is_empty() or (seam["b"] as Vector2).distance_to(seam["a"]) < 1.5:
		seam = {}
		_over(1.5)
		return
	told.append("the ground is cut, %.1f tiles" % (seam["b"] as Vector2).distance_to(seam["a"]))
	seam["t"] = 0.0
	seam["cut"] = true
	_darn_due = clock + GAPES
	if mgr.map.keep_off == null:
		mgr.map.keep_off = _off_it
	# (all three clear of it: he to its far side from the hero, she to the hero's side but well off, till she comes to darn it)
	var mid := ((seam["a"] as Vector2) + (seam["b"] as Vector2)) / 2.0
	var way := ((seam["b"] as Vector2) - (seam["a"] as Vector2)).normalized()
	var n := left(way)
	var s := -1.0 if (hero.world - mid).dot(n) >= 0.0 else 1.0
	for w in [[sa, n * s, [3.0, 2.6, 2.2], 5.0], [ql, n * s, [3.6, 3.0, 2.4], 6.0]]:
		if not up(w[0]) or not ready(w[0]):
			continue
		for k in w[2]:
			var p: Vector2 = mid + (w[1] as Vector2) * float(k) + way * (0.0 if w[0] == sa else 2.2)
			if mgr.clear(p.x, p.y, 0.42):
				w[0].h2.go(w[0], p, w[3])
				break
	_over(1.5)


## The seam that is still open: [from, to]; [] none. She closes it from the end she began at (`from_b`) to the other.
func gap() -> Array:
	if seam.is_empty():
		return []
	var a: Vector2 = seam["a"]
	var b: Vector2 = seam["b"]
	var k := float(seam["shut"])
	if k >= 0.96:
		return []
	return [a, b.lerp(a, k)] if seam.get("from_b", false) else [a.lerp(b, k), b]


func _off_it(x: float, y: float, r: float) -> bool:
	var g := gap()
	if g.is_empty() or not seam.has("cut"):
		return false
	var p := Vector2(x, y)
	return Geometry2D.get_closest_point_to_segment(p, g[0], g[1]).distance_to(p) < seam_half() + minf(r, 0.2)


## Round its nearer end, for one who stands with it between him and where he is going; null: it is not in his way.
func round_seam(from: Vector2, to: Vector2):
	var g := gap()
	if g.is_empty() or not seam.has("cut") or Geometry2D.segment_intersects_segment(from, to, g[0], g[1]) == null:
		return null
	var u: Vector2 = (g[1] - g[0]).normalized()
	var e0: Vector2 = g[0] - u * (seam_half() + 0.7)
	var e1: Vector2 = g[1] + u * (seam_half() + 0.7)
	var c0 := from.distance_to(e0) + e0.distance_to(to)
	var c1 := from.distance_to(e1) + e1.distance_to(to)
	if not mgr.clear(e0.x, e0.y, 0.42):
		c0 += 99.0
	if not mgr.clear(e1.x, e1.y, 0.42):
		c1 += 99.0
	# (no way round it: he waits on his side)
	if minf(c0, c1) > 90.0:
		return null
	return e0 if c0 < c1 else e1


func _go_darn() -> void:
	var a: Vector2 = seam["a"]
	var b: Vector2 = seam["b"]
	var u := (b - a).normalized()
	# (her back to him: she stands on his side of it and bends over it; and begins at the end nearer to her)
	seam["side"] = 1.0 if (hero.world - (a + b) / 2.0).dot(left(u)) >= 0.0 else -1.0
	seam["from_b"] = ql.world.distance_to(b) < ql.world.distance_to(a)
	var p := _darns_at(0.0)
	if not mgr.clear(p.x, p.y, 0.3):
		seam["from_b"] = not seam["from_b"]
		p = _darns_at(0.0)
	_be("to_darn")
	ql.h2.go(ql, p, maxf(RUN, ql.world.distance_to(p) / 1.8))


## Where she stands with so much of it darned.
func _darns_at(k: float) -> Vector2:
	var a: Vector2 = seam["a"]
	var b: Vector2 = seam["b"]
	var n := left((b - a).normalized()) * float(seam["side"])
	var at_ := b.lerp(a, k) if seam.get("from_b", false) else a.lerp(b, k)
	return at_ + n * (SEAM_HALF + 0.5)


func _to_darn() -> void:
	if seam.is_empty():
		_over(1.0)
		return
	if not up(ql) or t > 2.6:
		seam["late"] = true
		_over(1.0)
		return
	if ql.h2.going() or not ready(ql):
		return
	var u := ((seam["b"] as Vector2) - (seam["a"] as Vector2)).normalized()
	ql.h2.begin(ql, "quill:darn", hero, -left(u) * float(seam["side"]))
	told.append("she darns it")
	_be("darn")


## (`t1`: seconds into it: stitch by stitch from one end to the other, two seconds)
func darning(m, t1: float) -> void:
	if seam.is_empty():
		return
	var k := clampf((t1 - 0.3) / 2.1, 0.0, 1.0)
	seam["shut"] = maxf(float(seam["shut"]), k)
	if up(m):
		m.world = m.world.move_toward(_darns_at(k), 0.35)


## Whoever stands in it is out of it again, to the side he is nearer.
func _put_out(p: Vector2, most: float, free: Callable = Callable()) -> Vector2:
	if not free.is_valid():
		free = func(x: float, y: float) -> bool: return mgr.map.fits(x, y, 0.3)
	var g := gap()
	if g.is_empty():
		return p
	var q := Geometry2D.get_closest_point_to_segment(p, g[0], g[1])
	var d := p - q
	if d.length() >= most:
		return p
	var to := q + (d.normalized() if d.length() > 0.02 else left((g[1] - g[0]).normalized())) * most
	if free.call(to.x, to.y):
		return to
	# (no ground there: out along its edge, or on its other side; never left standing in it)
	var u := (g[1] - g[0] as Vector2).normalized()
	for k in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0, 3.0, -3.0]:
		for s in [1.0, -1.0]:
			var at_: Vector2 = q + u * k + (to - q) * s
			if free.call(at_.x, at_.y):
				return at_
	return to if mgr.map.walkable(floori(to.x), floori(to.y)) else p


func _step_seam(dt: float) -> void:
	if seam.is_empty():
		return
	seam["t"] = float(seam["t"]) + dt
	if seam.get("late", false):
		seam["shut"] = float(seam["shut"]) + dt / 1.6
	if float(seam["shut"]) >= 1.0:
		seam["done"] = float(seam.get("done", 0.0)) + dt
		if float(seam["done"]) > 2.2:
			seam = {}
			if mgr.map.keep_off == Callable(_off_it):
				mgr.map.keep_off = null
		return
	# (nobody walks across: he is kept on the side he is on; a dash carries him over)
	if not seam.has("cut"):
		return
	for m in [sa, ql]:
		if up(m) and not (m == ql and (ql.h2.aloft(ql) or ql.h2.doing() == "quill:darn")):
			var to := _put_out(m.world, seam_half() + 0.24)
			m.world = m.world.move_toward(to, 7.0 * dt)
	if hero.alive and hero._act != "lunge":
		hero.world = _put_out(hero.world, seam_half() + 0.16, hero._clear)


# --- SHE SEWS UP HIS WOUNDS ---

func _on_him() -> Vector2:
	# (her back to the hero: she stands on his side of him)
	var v: Vector2 = (hero.world - sa.world).normalized()
	return sa.world + v * 0.45


func _to_sew() -> void:
	if not up(ql) or not up(sa) or t > 2.6:
		_over(1.0)
		return
	if ql.h2.going() or not ready(ql) or sa.h2.act != null:
		return
	var p := _on_him()
	ql.world = p
	ql.h2.begin(ql, "quill:sew", hero, sa.world - p)
	told.append("she sews him up")
	_be("sew")


func sewing(m, dt: float, struck: bool) -> void:
	if not up(sa) or struck:
		told.append("struck from her sewing after %.1f s" % t)
		m.h2.let_go(m)
		var p: Vector2 = sa.world + (sa.world - hero.world).normalized() * 2.0 if sa != null and is_instance_valid(sa) else m.world
		if mgr.clear(p.x, p.y, 0.4):
			m.h2.go(m, p, RUN)
		_over(2.0)
		return
	sa.life = minf(sa.max_life, sa.life + sa.max_life * 0.02 * dt)
	m.world = m.world.lerp(_on_him(), clampf(dt * 6.0, 0.0, 1.0))


# --- WHAT IS LEFT LYING ---

## A sheet let go of: it falls together where it is, lies, and is soaked away.
func _drop(c) -> void:
	if c != null and is_instance_valid(c):
		_litter.append([c, 0.0, c.pts.duplicate()])


func _step_litter(dt: float) -> void:
	var keep: Array = []
	for L in _litter:
		var c = L[0]
		if not is_instance_valid(c):
			continue
		L[1] = float(L[1]) + dt
		var k: float = L[1]
		if k > 3.4:
			c.queue_free()
			continue
		if k < 0.45:
			var mid := Vector2.ZERO
			for p in c.pts:
				mid += Vector2(p.x, p.y)
			mid /= c.pts.size()
			var src: PackedVector3Array = L[2]
			for n in src.size():
				var p := src[n]
				var f := _sm(k / 0.4)
				var g := Vector2(p.x, p.y).lerp(mid, 0.28 * f)
				c.pts[n] = Vector3(g.x, g.y, lerpf(p.z, 4.0 + 3.0 * sin((n % (Cloth.NU + 1)) * 0.62 + (n / (Cloth.NU + 1)) * 0.5), f))
			c.patch = Vector2(2.0, 2.0)
			c.shadow = 0.0
			c.lay(mid.x + mid.y - 0.6, 1.0)
		c.alpha = clampf((3.4 - k) / 0.9, 0.0, 1.0)
		if c.alpha < 1.0:
			c.queue_redraw()
		keep.append(L)
	_litter = keep


func _rags(at_: Vector2, n: int) -> void:
	var r := _Rags.new()
	r.n = n
	r.position = Iso.to_screen(at_.x, at_.y)
	mgr.stands.add_child(r)


## One of them falls: nothing of what they were at together is left hanging in the air; and the other goes and takes up its tool.
func fell(m) -> void:
	_stop_going()
	if _cover != null and is_instance_valid(_cover):
		_cover.throw_off()
	_cover = null
	if at in ["net", "falls"]:
		_drop(_sheet)
		_sheet = null
	else:
		_free_sheet()
	var o = ql if m == sa else sa
	if m == ql:
		pin = {}
		hem = {}
	if not seam.is_empty():
		seam["late"] = true
	if up(o) and o.h2.act != null and o.h2.doing() in ["scraper:net", "quill:net", "scraper:tied", "quill:tied", "quill:sew", "quill:darn"]:
		o.h2.let_go(o)
	if m == ql and sa != null and is_instance_valid(sa):
		# (he will have her needle: his shears are where they are)
		sa.h2.whole()
	alone = true
	_left_at = clock
	_lies = m.world
	_over(PLAIN)
	# (the fall is looked at, the first one's and the last one's: the picture goes to it and near)
	EndLook.on(m, hero, 1.5, GRIEF - 0.2 if up(o) else 4.2, 40.0, 0.8)


## So long the one that is left rears up and cries over the other, and does nothing else: the fall is seen whole before the fight goes on, and who is left says so itself.
const GRIEF := 2.9
const EndLook := preload("res://scripts/end_look.gd")

func grieves(m) -> bool:
	return alone and up(m) and not m.h2.armed and clock - _left_at < GRIEF


## THE ONE THAT IS LEFT: a moment it stands; then to where the other lies, and up with what it held.
func _alone_step() -> void:
	var o = sa if up(sa) else (ql if up(ql) else null)
	if o != null and not _cried and clock - _left_at > 0.8:
		_cried = true
		_cry("scraper_roar" if o.kind == "scraper" else "quill_roar", -3.0)
	if o == null or o.h2.armed or clock - _left_at < GRIEF or not ready(o):
		return
	if o.world.distance_to(_lies) > 1.5 and clock - _left_at < GRIEF + 2.5:
		if not o.h2.going():
			var to: Vector2 = _lies + (o.world - _lies).normalized() * 1.2
			o.h2.go(o, to, RUN)
		return
	o.h2.take_up(o)
	_sound("pair_stuck")
	told.append("%s takes up the other's tool" % o.kind)


func done() -> void:
	for x in _posts:
		if is_instance_valid(x):
			x.queue_free()
	for L in lines:
		if is_instance_valid(L["cloth"]):
			L["cloth"].queue_free()


## THEIR SOUNDS, each by a name of its own: a file of that name (assets/sound/pair_snip_1.mp3, ...) is played as it is; till there is one, what stands beside it
## here, borrowed: [the game's own, dB, pitch]. Never more than two of theirs in a second, nor two within a quarter of one.
const SOUNDS := {"pair_snip": ["scraper_claw", -5.0, 1.35], "pair_line": ["scraper_claw", -3.0, 1.0], "pair_sheet": ["owl_ruffle", -1.0, 0.75], "pair_under": ["gust", -12.0, 0.7],
	"pair_tear": ["flesh_tear", -8.0, 1.0], "pair_taut": ["gust", -8.0, 1.5], "pair_shell": ["slam", -17.0, 1.6], "pair_roll": ["slam", -9.0, 0.8],
	"pair_needle": ["atkShield", -14.0, 1.9], "pair_rip": ["ledge_crumble", -7.0, 1.2], "pair_stuck": ["atkShield", -10.0, 1.3]}
var _rang: Array = []

func _room() -> bool:
	_rang = _rang.filter(func(x): return clock - float(x) < 1.0)
	return _rang.size() < 2 and (_rang.is_empty() or clock - float(_rang.back()) >= 0.25)


## A CRY of theirs counts as one of the two, and is never left out: it waits till there is room, and nothing else of theirs is heard before it.
var _cries: Array = []

func _cry(name: String, db: float) -> void:
	_cries.append([name, db])
	_cry_out()


func _cry_out() -> void:
	if _cries.is_empty() or not _room():
		return
	_rang.append(clock)
	var c: Array = _cries.pop_front()
	mgr.sfx.play(c[0], c[1])


func _sound(name: String, db := 0.0) -> void:
	if not _cries.is_empty() or not _room():
		return
	_rang.append(clock)
	if not mgr.sfx._takes_of(name).is_empty():
		mgr.sfx.play(name, db)
		return
	var s: Array = SOUNDS[name]
	mgr.sfx.play(s[0], float(s[1]) + db)
	if mgr.sfx.last_player != null:
		mgr.sfx.last_player.pitch_scale = s[2]


# --- WHERE IT WILL STRIKE ---

## The very ground a move will strike (a hero whose middle stands outside it is not touched), as an outline on the floor's plane, and how far on its wind-up is, 0 to 1:
## [[outline, k, whose hand: "cut" or "sewn"], ...]. Made of the numbers the blow itself is reckoned with.
func signs() -> Array:
	var out: Array = []
	var HR := A1.HERO_R
	if at == "falls":
		out.append([_round(_target, SHEET_R), clampf(t / SHEET_FLIES, 0.0, 1.0), "sheet", {"id": "sheet", "o": _target, "u": Vector2(1, 0).rotated(0.35), "r": SHEET_R}])
	if at == "to_rip" and _net.has("a"):
		# (he runs to where he begins it: the ground is scored already)
		var u: Vector2 = _net["u"]
		out.append([_way(_net["a"], u, 0.55, 3.95 + float(_net["far"]), 0.66 + HR), clampf(0.12 + 0.2 * t, 0.0, 0.42), "cut", _by_way("rip", _net["a"], u, 0.55, 3.95 + float(_net["far"]), 0.66 + HR)])
	for T in [thrown, also]:
		if T.is_empty() or T["state"] != "flies" or T["struck"]:
			continue
		out.append([_lane(T["at"], T["u"], -0.2, float(T["far"]) - float(T["gone"]) + TOSS_WIDE + HR, TOSS_WIDE + HR), 1.0, "cut", {"id": "toss", "o": T["at"], "u": T["u"], "from": -0.2, "to": float(T["far"]) - float(T["gone"]) + TOSS_WIDE + HR, "half": TOSS_WIDE + HR, "flies": true}])
	for m in [sa, ql]:
		if not up(m) or m.h2.act == null:
			continue
		var id: String = m.h2.doing()
		var a: float = m.h2.act["t"]
		var u: Vector2 = m.face
		var l := left(u)
		var o: Vector2 = m.world
		match id:
			"scraper:snipl", "scraper:snipr":
				if a < m.h2.HIT:
					var s: float = m.h2.side()
					out.append([_rod(o + u * m.h2.BLADE[0].x + l * m.h2.BLADE[0].y * s, o + u * m.h2.BLADE[1].x + l * m.h2.BLADE[1].y * s, m.h2.WIDE + HR), a / m.h2.HIT, "cut", {"id": "snip", "o": o, "u": u, "l": l * s, "a": o + u * m.h2.BLADE[0].x + l * m.h2.BLADE[0].y * s, "b": o + u * m.h2.BLADE[1].x + l * m.h2.BLADE[1].y * s, "r": m.h2.WIDE + HR}])
			"scraper:jab":
				if a < m.h2.JAB_HIT:
					out.append([_rod(o + u * m.h2.JAB_BLADE[0].x + l * m.h2.JAB_BLADE[0].y, o + u * m.h2.JAB_BLADE[1].x + l * m.h2.JAB_BLADE[1].y, 0.3 + HR), a / m.h2.JAB_HIT, "sewn", {"id": "jab", "o": o, "foot": o, "u": u, "tip": 4.5, "a": o + u * m.h2.JAB_BLADE[0].x + l * m.h2.JAB_BLADE[0].y, "b": o + u * m.h2.JAB_BLADE[1].x + l * m.h2.JAB_BLADE[1].y, "r": 0.3 + HR}])
			"scraper:toss", "scraper:toss2":
				if a < m.h2.TOSS_GO and m.h2.toss_to.has("u"):
					out.append([_lane(o, m.h2.toss_to["u"], TOSS_FROM - 0.4, float(m.h2.toss_to["far"]) + TOSS_WIDE + HR, TOSS_WIDE + HR), a / m.h2.TOSS_GO, "cut", {"id": "toss", "o": o, "u": m.h2.toss_to["u"], "from": TOSS_FROM - 0.4, "to": float(m.h2.toss_to["far"]) + TOSS_WIDE + HR, "half": TOSS_WIDE + HR}])
			"scraper:lance":
				# (as he runs what lies behind him is free again)
				out.append([_way(o, u, 0.0 if a < 0.7 else -0.4, 4.0 + float(m.h2._far) - float(m.h2._ran), 0.55 + HR), minf(1.0, a / 0.7), "sewn", _by_way("lance", o, u, 0.0 if a < 0.7 else -0.4, 4.0 + float(m.h2._far) - float(m.h2._ran), 0.55 + HR)])
			"scraper:rip":
				if _net.has("far"):
					out.append([_way(o, u, 0.55, 3.95 + float(_net["far"]) - float(_net["gone"]), 0.66 + HR), minf(1.0, 0.42 + 0.58 * a / 0.5), "cut", _by_way("rip", o, u, 0.55, 3.95 + float(_net["far"]) - float(_net["gone"]), 0.66 + HR)])
			"quill:stab":
				if a < 0.6:
					out.append([_round(o + u * m.h2.STAB_AT, m.h2.STAB_R + HR * 0.5), a / 0.6, "sewn", {"id": "stab", "o": o + u * m.h2.STAB_AT, "foot": o, "u": u, "tip": 2.55, "r": m.h2.STAB_R + HR * 0.5}])
			"quill:pin":
				if a < 0.6:
					# (the needle is for his shadow: it is caught if its middle lies in here)
					out.append([_round(o + u * m.h2.STAB_AT, 0.85), a / 0.6, "sewn", {"id": "pin", "o": o + u * m.h2.STAB_AT, "foot": o, "u": u, "tip": 2.55, "r": 0.85}])
			"quill:hem":
				# (the holes to come, one after another along the row)
				for i in m.h2.STITCHES:
					var at_: float = 0.45 + m.h2.EACH * i + 0.14
					if a < at_:
						var go: float = m.h2.HEM_PACE * (at_ - maxf(a, 0.45))
						out.append([_round(o + u * (m.h2.HEM_AHEAD + go), 0.42 + HR), clampf(1.0 - (at_ - a) / 1.1, 0.14, 1.0), "sewn", {"id": "hem", "o": o, "u": u, "go": m.h2.HEM_AHEAD + go, "r": 0.42 + HR, "first": out.is_empty() or out[-1][3]["id"] != "hem", "from": m.h2.HEM_AHEAD + go - 0.42 - HR, "to": m.h2.HEM_AHEAD + m.h2.HEM_PACE * (0.59 + m.h2.EACH * (m.h2.STITCHES - 1) - maxf(a, 0.45)) + 0.42 + HR}])
			"quill:swing":
				if a < 0.5:
					out.append([_fan(o, u, l, -1.45, 1.5, m.h2.SWING_FAR + HR), a / 0.5, "cut", {"id": "swing", "o": o, "u": u, "r": m.h2.SWING_FAR + HR}])
			"quill:whirl":
				if a < 2.2:
					out.append([_round(o, 2.5), minf(1.0, a / 0.5), "cut", {"id": "whirl", "o": o, "r": 2.5}])
	if hem.has("holes") and hem["holes"].size() > 2 and hem["state"] == "slack":
		# (whoever stands within her thread as she pulls it is dragged to her: the stones in it are gathered up)
		var a: Vector2 = hem["holes"][0]
		var b: Vector2 = hem["holes"][-1]
		var w := (b - a).normalized()
		var n: Vector2 = left(hem["u"]) * float(hem["side"])
		var P := PackedVector2Array([a])
		for i in 17:
			P.append(a.lerp(b, i / 16.0) + n * LOOP * pow(maxf(0.0, sin(PI * i / 16.0)), 0.6))
		P.append(b)
		out.append([P, clampf(float(hem["t"]) / 0.7, 0.0, 1.0), "sewn", {"id": "loop", "a": a, "b": b, "o": a.lerp(b, 0.5), "u": n, "from": 0.15, "to": LOOP, "half": a.distance_to(b) * 0.42, "mid": a.lerp(b, 0.5) + n * LOOP * 0.5}])
	if at in ["to_net", "net"] and _net.has("u") and int(_net["done"]) == 0:
		out.append_array(_net_signs())
	return out


## The net's: the ground it will be run over, but for the strip its patch comes along: there one goes through.
func _net_signs() -> Array:
	var u: Vector2 = _net["u"]
	var l := left(u)
	var a: Vector2
	var b: Vector2
	var k := clampf(t / 2.0, 0.05, 0.25)
	var gone := 0.0
	if at == "net":
		if not up(sa) or not up(ql) or sa.h2.act == null or ql.h2.act == null:
			return []
		var e := net_ends()
		a = Vector2(e[0].x, e[0].y)
		b = Vector2(e[1].x, e[1].y)
		k = 0.25 + 0.75 * clampf(t / NET_TAUT, 0.0, 1.0)
		gone = float(_net["gone"])
	else:
		# (where their ends will be, once they stand)
		var P: Vector3 = At.CLAW_NET[0]
		var Q: Vector3 = At.POINT_NET[0]
		a = (_net["s"] as Vector2) + u * P.x + l * P.y
		b = (_net["q"] as Vector2) + u * Q.x + l * Q.y
	var way := (b - a).normalized()
	var long := a.distance_to(b)
	var far: float = float(_net["far"]) - gone
	var c := long / 2.0 + float(_net["patch"])
	var out: Array = []
	for s in [[-0.02 * long, c - PATCH_HALF], [c + PATCH_HALF, 1.02 * long]]:
		if s[1] - s[0] > 0.15:
			out.append([_way(a + way * (float(s[0]) + float(s[1])) / 2.0, u, -0.2, far + 0.2, (float(s[1]) - float(s[0])) / 2.0), k, "net", _by_way("net", a + way * (float(s[0]) + float(s[1])) / 2.0, u, -0.2, far + 0.2, (float(s[1]) - float(s[0])) / 2.0)])
	return out


static func _round(c: Vector2, r: float) -> PackedVector2Array:
	var P := PackedVector2Array()
	for i in 32:
		P.append(c + Vector2.from_angle(i * TAU / 32.0) * r)
	return P


## (all that is nearer than `r` to the line from `a` to `b`)
static func _rod(a: Vector2, b: Vector2, r: float) -> PackedVector2Array:
	var w := (b - a).angle()
	var P := PackedVector2Array()
	for i in 15:
		P.append(b + Vector2.from_angle(w - PI / 2.0 + PI * i / 14.0) * r)
	for i in 15:
		P.append(a + Vector2.from_angle(w + PI / 2.0 + PI * i / 14.0) * r)
	return P


static func _lane(o: Vector2, u: Vector2, from: float, to: float, half: float) -> PackedVector2Array:
	# (its corners worn round, as a slit's are)
	var l := left(u)
	var P := PackedVector2Array()
	var r := minf(half * 0.45, (to - from) * 0.4)
	for c in [[to - r, half - r, 0.0], [from + r, half - r, PI / 2.0], [from + r, r - half, PI], [to - r, r - half, PI * 1.5]]:
		for i in 6:
			var an: float = PI / 2.0 + float(c[2]) - PI / 2.0 * (1.0 - i / 5.0)
			P.append(o + u * (float(c[0]) + cos(an) * r) + l * (float(c[1]) + sin(an) * r))
	return P


## (the same, and no farther than there is ground to stand on: no mark lies over a heap, the corn or a wall)
func _way(o: Vector2, u: Vector2, from: float, to: float, half: float) -> PackedVector2Array:
	return _lane(o, u, from, _so_far(o, u, from, to, half), half)


## The same ground, told for the floor (floor_signs.gd).
func _by_way(id: String, o: Vector2, u: Vector2, from: float, to: float, half: float) -> Dictionary:
	return {"id": id, "o": o, "u": u, "from": from, "to": _so_far(o, u, from, to, half), "half": half}


func _so_far(o: Vector2, u: Vector2, from: float, to: float, half: float) -> float:
	var l := left(u)
	var last := from + 0.6
	var d := from
	while d <= to:
		for s in [0.0, 0.7, -0.7]:
			var p: Vector2 = o + u * d + l * half * float(s)
			if mgr.map.fits(p.x, p.y, 0.12):
				last = maxf(last, d)
		if d - last > 1.2:
			break
		d += 0.25
	return minf(to, last + 0.3)


static func _fan(o: Vector2, u: Vector2, l: Vector2, a0: float, a1: float, r: float) -> PackedVector2Array:
	var P := PackedVector2Array([o])
	for i in 25:
		var an := lerpf(a0, a1, i / 24.0)
		P.append(o + (u * cos(an) + l * sin(an)) * r)
	return P


# --- READ BY A CHECK (check_boss_profile.gd) ---

## What of his act `id`, only now begun, will strike, where and when, for a player who reads it: {shape, ..., len: until it may strike, until}; {} nothing.
func danger(m, id: String, rate: float, pad: float) -> Dictionary:
	var e := A1.HERO_R + pad
	var u: Vector2 = m.face
	match id:
		"scraper:snipl", "scraper:snipr":
			var s := 1.0 if id == "scraper:snipl" else -1.0
			var l0 := (0.28 - 0.42 - e) * s
			var l1 := (0.5 + 0.42 + e) * s
			return {"shape": "lane", "at": m.world, "face": u, "hand": 1, "f0": 0.4, "f1": 3.8 + e, "l0": minf(l0, l1), "l1": maxf(l0, l1), "len": m.h2.HIT / rate, "until": (m.h2.HIT + 0.05) / rate}
		"scraper:jab":
			return {"shape": "lane", "at": m.world, "face": u, "hand": 1, "f0": 1.2, "f1": 4.7 + e, "l0": -0.35 - e, "l1": 0.25 + e, "len": m.h2.JAB_HIT, "until": m.h2.JAB_HIT + 0.05}
		"scraper:toss", "scraper:toss2":
			var second := id == "scraper:toss2"
			return {"shape": "fn", "len": m.h2.TOSS_GO, "until": 1.05, "fn": func(p: Vector2) -> bool:
				var T: Dictionary = also if second else thrown
				var w: Dictionary = m.h2.toss_to if T.is_empty() else T
				var d: Vector2 = p - m.world
				return w.has("u") and absf(d.cross(w["u"])) < TOSS_WIDE + e and d.dot(w["u"]) > (0.0 if T.is_empty() else float(T["gone"]) - 0.6) and d.dot(w["u"]) < float(w["far"]) + 0.5}
		"scraper:lance":
			return {"shape": "lane", "at": m.world, "face": u, "hand": 1, "f0": -0.6, "f1": 4.2 + float(m.h2._far), "l0": -0.55 - e, "l1": 0.55 + e, "len": 0.7, "until": 0.75 + float(m.h2._far) / m.h2.LANCE_PACE}
		"scraper:rip":
			return {"shape": "lane", "at": m.world, "face": u, "hand": 1, "f0": 0.5, "f1": 4.2 + float(_net["far"]), "l0": -0.62 - e, "l1": 0.62 + e, "len": 0.5, "until": 0.55 + float(_net["far"]) / float(_net["pace"])}
		"scraper:net":
			var way := left(_net["u"])
			var mid: Vector2 = (_net["s"] as Vector2) + way * (NET_HIS + float(_net["patch"]))
			var c: Vector2 = (_net["s"] as Vector2) + way * NET_HIS
			return {"shape": "fn", "len": 1.3, "until": 0.75 + float(_net["far"]) / NET_PACE, "fn": func(p: Vector2) -> bool: return absf((p - c).dot(way)) < 1.95 and absf((p - mid).dot(way)) > 0.4}
		"quill:stab":
			return {"shape": "circle", "c": m.world + u * m.h2.STAB_AT, "r": m.h2.STAB_R + e, "len": 0.6 / rate, "until": 0.65 / rate}
		"quill:pin":
			var c: Vector2 = m.world + u * m.h2.STAB_AT - SHADOW
			return {"shape": "circle", "c": c, "r": 0.95, "len": 0.6 / rate, "until": 0.65 / rate}
		"quill:hem":
			return {"shape": "lane", "at": m.world, "face": u, "hand": 1, "f0": 0.6, "f1": 8.2, "l0": -0.42 - e, "l1": 0.42 + e, "len": 0.59, "until": 2.85}
		"quill:haul":
			return {"shape": "fn", "len": 0.7, "until": 0.75, "fn": func(p: Vector2) -> bool: return not hem.is_empty() and hem["holes"].size() > 2 and in_loop(p, 0.1)}
		"quill:swing":
			return {"shape": "sector", "at": m.world, "face": u, "hand": 1, "r": m.h2.SWING_FAR + e, "b0": -1.55, "b1": 1.55, "len": 0.5, "until": 0.75}
		"quill:whirl":
			return {"shape": "circle", "follow": true, "r": 2.5 + e, "len": 0.5, "until": 2.25}
	return {}


# --- WHAT IS DRAWN OF IT ---

## Flat on the floor: the falling sheet's shadow; the shadow of the shears that go back to cut.
class _Marks extends Node2D:
	const Iso2 := preload("res://scripts/iso.gd")
	var duet

	## (when both of them are stunned nothing of theirs is stepped: whoever has landed in the cut is put out of it all the same)
	func _process(_dt: float) -> void:
		# (both fallen: nobody steps the fight any more, and no mark of theirs stays on the ground)
		if not duet.up(duet.sa) and not duet.up(duet.ql):
			queue_redraw()
		var h = duet.hero
		if h != null and is_instance_valid(h) and h.alive and duet.seam.has("cut") and h._act != "lunge" and h.scene_pace <= 0.0:
			h.world = duet._put_out(h.world, duet.seam_half() + 0.16, h._clear)

	func _draw() -> void:
		_ground()
		for q in duet.bled:
			_splash(q)
		_hem_lies()
		_pinned()
		_reaches()

	const BLACK := Color("100d28")
	const SHINE := Color("444064")
	const HOT := Color("ff4f8a")
	const STONE := Color("cec4ca")
	const DEEP: Array[Color] = [Color("2e1c34"), Color("4a3040")]
	## (the courses of earth under the paving: from, to, dots under the far edge)
	const COURSES := [[0.0, 4.0, Color("8d8494")], [4.0, 6.0, Color("5a4656")], [6.0, 11.0, Color("7c5644")], [11.0, 14.0, Color("936a4c")], [14.0, 19.0, Color("684438")], [19.0, 22.0, Color("7a5040")], [22.0, 28.0, Color("4a3038")]]
	const LIP_PALE: Array[Color] = [Color("b0a5aa"), Color("9c919a"), Color("bcb0b2")]
	const LIP_DARK: Array[Color] = [Color("5e4c66"), Color("4e3e5a"), Color("6e5a72")]
	const EARTH: Array[Color] = [Color("140c20"), Color("28182e"), Color("4e2e3a")]

	static func _wave_of(i: int, c: int) -> float:
		return 1.6 * sin(i * 0.31 + c * 1.9) + 0.9 * sin(i * 0.83 + c * 0.7) if c > 0 else 0.0

	## WHAT A BLOW BREAKS OFF HIM, where it lies: chips of his blue-black plate, their broken edge pale, now and then the end of a leg, and a little dark water, flung away from the blow or dragged along his way. It dries.
	func _splash(q: Array) -> void:
		var age: float = duet.clock - float(q[1])
		if age > 14.0:
			return
		var n: int = q[4]
		var big: float = q[2]
		var c := _px(q[0])
		var w: Vector2 = q[3]
		var way := Iso2.to_screen(w.x, w.y).normalized()
		var side := Vector2(-way.y, way.x)
		var out := clampf((14.0 - age) / 2.0, 0.0, 1.0)
		# (the water: a thin torn wetness on the stones, drawn out along the way; gone in a few seconds)
		var wet := clampf(1.0 - age / 7.0, 0.0, 1.0)
		if wet > 0.0:
			for i in 7:
				var o := way * big * (22.0 * _h(n + i, 92) - 4.0) + side * (_h(n + i, 93) - 0.5) * 13.0 * big
				o.y *= 0.62
				var e := way * (4.0 + 11.0 * _h(n + i, 94)) * big
				e.y *= 0.62
				draw_line(c + o, c + o + e, Color(0.13, 0.11, 0.24, 0.42 * wet), 2.0 + 2.5 * _h(n + i, 95))
				if i % 3 == 0:
					draw_line(c + o + Vector2(1, -1), c + o + e * 0.4 + Vector2(1, -1), Color(0.72, 0.78, 0.95, 0.5 * wet), 1.0)
		# (the chips: thrown, they fall and lie; no two alike)
		var many: int = 2 + int(big * 2.2) if big >= 0.9 else (2 if n % 3 == 0 else 0)
		for i in many:
			var far := (8.0 + 26.0 * _h(n * 3 + i, 101)) * big
			var fly := clampf(age / (0.22 + 0.2 * _h(n + i, 102)), 0.0, 1.0)
			var o := way * far * fly + side * (_h(n * 3 + i, 103) - 0.5) * far * 1.1 * fly
			o.y *= 0.62
			var up := 26.0 * _h(n + i, 104) * 4.0 * fly * (1.0 - fly)
			var at := (c + o - Vector2(0, up)).round()
			var turn := _h(n * 3 + i, 105) * TAU + (1.0 - fly) * 9.0
			if i == 0 and n % 5 == 0:
				# (the end of a leg: two joints and a claw)
				var k := Vector2(cos(turn), sin(turn) * 0.62)
				draw_line(at + Vector2(1, 2), at + k * 15.0 + Vector2(1, 2), Color(0.08, 0.05, 0.16, 0.45 * out), 3.0)
				draw_line(at, at + k * 8.0, Color(Color("8e2c34"), out), 3.0)
				draw_line(at + k * 8.0, at + k * 8.0 + k.rotated(0.7) * 8.0, Color(Color("c65a48"), out), 2.0)
				draw_line(at - k * 1.0, at + k * 1.5, Color(Color("f0dcc0"), out), 4.0)
				continue
			var r := (3.0 + 4.0 * _h(n * 3 + i, 106)) * (0.7 + 0.4 * big)
			var P := PackedVector2Array()
			var corners := 4 + int(_h(n + i, 107) * 2.0)
			for a in corners:
				var an := turn + a * TAU / corners + (_h(n + i * 7 + a, 108) - 0.5) * 0.9
				P.append(at + Vector2(cos(an) * r * (0.7 + 0.6 * _h(n + i * 7 + a, 109)), sin(an) * r * 0.62))
			if Geometry2D.triangulate_polygon(P).size() == 0:
				continue
			var low := P.duplicate()
			for a in low.size():
				low[a] += Vector2(1, 2 + up * 0.6)
			draw_colored_polygon(low, Color(0.08, 0.05, 0.16, 0.4 * out))
			draw_colored_polygon(P, Color([Color("2c3258"), Color("3c4674"), Color("56648e")][int(_h(n + i, 110) * 2.99)], out))
			draw_line(P[0], P[1], Color(Color("e8d8b8") if _h(n + i, 111) > 0.35 else Color("9aa8d0"), out), 1.5)

	static func _h(a: int, b: int) -> float:
		return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)

	func _px(w: Vector2, up := 0.0) -> Vector2:
		return (Iso2.to_screen(w.x, w.y) - Vector2(0.0, up)).round()

	func _thread(a: Vector2, b: Vector2, hot := false, w := 3.0) -> void:
		draw_line(a + Vector2(0, 1), b + Vector2(0, 1), Color(0.05, 0.03, 0.14, 0.45), w)
		draw_line(a, b, HOT if hot else BLACK, w)
		draw_line(a - Vector2(0, 1), b - Vector2(0, 1), Color("ffc890") if hot else SHINE, 1.0)

	func _oval(c: Vector2, rx: float, ry: float, col: Color) -> void:
		var p := PackedVector2Array()
		for i in 14:
			p.append(c + Vector2(cos(i * TAU / 14.0) * rx, sin(i * TAU / 14.0) * ry))
		draw_colored_polygon(p, col)

	func _prick(p: Vector2, a := 1.0, i := 0) -> void:
		for k in 5:
			var an := k * 1.3 + i
			draw_line(p, p + Vector2(cos(an) * 11.0, sin(an) * 5.0), Color(BLACK, 0.6 * a), 1.0)
		_oval(p, 6.0, 3.4, Color(STONE, a))
		_oval(p + Vector2(0, 0.6), 5.0, 2.8, Color(BLACK, a))

	## THE CUT: black, as wide as three quarters of a man is high, its edges torn and thinly lit, the ground's thickness seen at the far one; and what she has darned of it.
	func _ground() -> void:
		var S: Dictionary = duet.seam
		if S.is_empty():
			return
		var a: Vector2 = S["a"]
		var b: Vector2 = S["b"]
		var long := a.distance_to(b)
		if long < 0.4:
			return
		var u := (b - a) / long
		var nn := Vector2(u.y, -u.x)
		# (`nn`: the side of it that is farther up the picture)
		if nn.x + nn.y > 0.0:
			nn = -nn
		var gone: float = clampf((float(S.get("done", 0.0)) - 1.0) / 1.2, 0.0, 1.0)
		var shut: float = clampf(float(S["shut"]), 0.0, 1.0)
		var G: Array = duet.gap() if S.has("cut") else [a, b]
		var n := maxi(10, int(long / 0.17))
		var half: float = duet.SEAM_HALF * (clampf(0.45 + float(S["t"]) / 0.5, 0.0, 1.0) if S.has("cut") else 0.62)
		var k0 := (G[0] as Vector2).distance_to(a) if G.size() > 0 else long
		var k1 := (G[1] as Vector2).distance_to(a) if G.size() > 0 else long
		var top := PackedVector2Array()
		var low := PackedVector2Array()
		var line := PackedVector2Array()
		for i in n + 1:
			var k := long * i / n
			var p := a + u * k + nn * (0.13 * sin(k * 2.1 + 0.6) + 0.07 * sin(k * 5.3))
			line.append(_px(p))
			# (it opens behind his shears; it narrows to its ends, and to where she has got to)
			var x := clampf((k - k0) / 1.7, 0.0, 1.0) * clampf((k1 - k) / (1.7 if S.has("cut") else 2.6), 0.0, 1.0)
			# (widest in its middle)
			var w := half * pow(x, 0.7) * (0.84 + 0.26 * sin(PI * clampf((k - k0) / maxf(0.1, k1 - k0), 0.0, 1.0)))
			top.append(_px(p + nn * w * (0.86 + 0.3 * _h(i, 3))))
			low.append(_px(p - nn * w * (0.86 + 0.3 * _h(i, 9))))
		var on := PackedInt32Array()
		for i in n:
			if top[i].distance_to(low[i]) > 3.0 or top[i + 1].distance_to(low[i + 1]) > 3.0:
				on.append(i)
		# WHAT IS UNDER THE PAVING, seen as through a tear in cloth: the cut courses of earth under the far lip, and deep violet below
		for i in on:
			var q := PackedVector2Array([top[i], top[i + 1], low[i + 1], low[i]])
			if Geometry2D.triangulate_polygon(q).size() > 0:
				draw_colored_polygon(q, DEEP[0])
			var wide := maxf(top[i].distance_to(low[i]), 0.0)
			var wide1 := maxf(top[i + 1].distance_to(low[i + 1]), 0.0)
			for c in COURSES.size():
				var y0: float = COURSES[c][0]
				var y1: float = COURSES[c][1]
				var a0 := minf(wide * 0.86, y0 + _wave_of(i, c))
				var a1 := minf(wide1 * 0.86, y0 + _wave_of(i + 1, c))
				var b0 := minf(wide * 0.86, y1 + _wave_of(i, c + 1))
				var b1 := minf(wide1 * 0.86, y1 + _wave_of(i + 1, c + 1))
				if b0 > a0 + 0.6 or b1 > a1 + 0.6:
					var P := PackedVector2Array([top[i] + Vector2(0, a0), top[i + 1] + Vector2(0, a1), top[i + 1] + Vector2(0, b1), top[i] + Vector2(0, b0)])
					if Geometry2D.triangulate_polygon(P).size() > 0:
						draw_colored_polygon(P, COURSES[c][2])
			# (the cut stones' sides: a joint here and there, and the low sun on their upper edge, broken)
			if wide > 6.0 and _h(i, 13) > 0.68:
				draw_line(top[i] + Vector2(0, 1), top[i] + Vector2(0, 4), Color("463848"), 1.0)
			if wide > 6.0 and _h(i, 9) > 0.5:
				draw_line(top[i] + Vector2(1, 0), top[i + 1] - Vector2(2, 0), Color("cfc4c6"), 1.5)
			# (a root)
			if wide > 20.0 and i % 11 == 5:
				var was := top[i] + Vector2(0, 7)
				for j in range(1, 7):
					var p := top[i] + Vector2((_h(i, 12) - 0.5) * 3.4 * j + 2.0 * sin(j * 1.7 + i), 7.0 + minf(wide * 0.55, 3.4 * j))
					draw_line(was, p, Color("b08a62").lerp(Color("6a4a3a"), j / 7.0), 2.5 - 0.3 * j)
					was = p
			# (small stones in the earth, and what fell in and lies below)
			if wide > 14.0 and _h(i, 5) > 0.5:
				draw_rect(Rect2((top[i] + Vector2(2, 9.0 + 4.0 * _h(i, 6))).round(), Vector2(4, 3)), Color("a88a6c"))
			if wide > 24.0 and _h(i, 7) > 0.45:
				draw_rect(Rect2(top[i].lerp(low[i], 0.72 + 0.12 * _h(i, 8)).round(), Vector2(5, 3)), DEEP[1])
		# ITS LIPS: along both edges whole stones turn up as cloth does along a cut: the near one lit and pale, the far one dark, no two as high; and it all runs out to nothing at both ends
		for far_ in [true, false]:
			var E: PackedVector2Array = top if far_ else low
			var i := 0
			var turn := 0
			while i < n:
				var by := 1 + int(_h(i, 41) * 2.4)
				var e := mini(n, i + by)
				var wide := top[i].distance_to(low[i])
				var wide1 := top[e].distance_to(low[e])
				turn += 1
				if wide > 5.0 and wide1 > 5.0 and _h(turn, 43 if far_ else 44) > (0.45 if far_ else 0.25):
					# (a stone's foot on the edge, its head up and back over the paving)
					var lift := (3.0 + (11.0 if far_ else 5.0) * pow(_h(turn, 45 if far_ else 46), 1.4)) * clampf(minf(wide, wide1) / 26.0, 0.25, 1.0)
					var back := (_px(a + nn * (0.14 + 0.16 * _h(turn, 47))) - _px(a)) * (1.0 if far_ else -1.0)
					var f0 := E[i].lerp(E[e], 0.04)
					var f1 := E[i].lerp(E[e], 0.94)
					var skew := (f1 - f0) * 0.5 * (_h(turn, 48) - 0.5)
					var h0 := f0 + back - Vector2(0, lift * (0.6 + 0.8 * _h(turn, 49))) + skew
					var h1 := f1 + back - Vector2(0, lift * (0.6 + 0.8 * _h(turn, 50))) + skew
					# (its shade on the paving behind it)
					draw_colored_polygon(PackedVector2Array([f0 + Vector2(3, 3), f1 + Vector2(6, 3), f1 + back + Vector2(9, 5), f0 + back + Vector2(6, 5)]), Color(0.1, 0.05, 0.2, 0.35)) if far_ else null
					var P := PackedVector2Array([f0, f1, h1, h0])
					if Geometry2D.triangulate_polygon(P).size() > 0:
						var tone: Color = (LIP_DARK if far_ else LIP_PALE)[int(_h(turn, 51) * 2.99)]
						draw_colored_polygon(P, tone)
						# (how thick it is: its upper rim catches the light; its foot is dark)
						draw_line(h0, h1, Color("d8ced0") if not far_ else Color("c0b2b8"), 1.5)
						draw_line(f0, f1, Color("3a2848"), 2.0)
						draw_line(h1, f1, Color("3a2848"), 1.0)
				i = e
		# THE THREADS: they hang loose over the lips, and a few still hold across, like the last stitches of a seam
		for i in on:
			var wide := top[i].distance_to(low[i])
			if wide < 8.0:
				continue
			if _h(i, 60) > 0.6:
				var from := low[i] - Vector2(0, 3)
				var was := from
				for j in range(1, 5):
					var p := from + Vector2((_h(i, 61) - 0.5) * 14.0 * j / 4.0, -3.0 * sin(j * 0.9) + 2.4 * j)
					draw_line(was, p, Color("e8dccc"), 1.0)
					was = p
			if _h(i, 62) > 0.62:
				var from := top[i] - Vector2(0, 2)
				var was := from
				for j in range(1, 6):
					var p := from + Vector2((_h(i, 63) - 0.5) * 9.0 * sin(j * 0.7), minf(wide * 0.6, 4.2 * j))
					draw_line(was, p, Color("cbb9c4"), 1.0)
					was = p
			if i % 9 == 4 and _h(i, 64) > 0.3:
				var p0 := top[i] - Vector2(4, 4)
				var p1 := low[mini(n, i + 1)] + Vector2(3, 2)
				var was := p0
				for j in range(1, 9):
					var x := j / 8.0
					var p := p0.lerp(p1, x) + Vector2(5.0 * sin(PI * 2.0 * x) * (_h(i, 66) - 0.5), (3.0 + 9.0 * _h(i, 65)) * sin(PI * x))
					draw_line(was + Vector2(0, 1), p + Vector2(0, 1), BLACK, 3.0)
					draw_line(was, p, Color("6a6494"), 1.0)
					was = p
				_oval(p0, 3.0, 2.0, BLACK)
				_oval(p1, 3.0, 2.0, BLACK)
		# (darned: drawn together with great stitches)
		if shut > 0.0 or gone > 0.0:
			var ink := 1.0 - gone
			for i in n:
				var k := long * (i + 0.5) / n
				if k > k0 and k < k1:
					continue
				draw_line(line[i], line[i + 1], Color(BLACK, 0.85 * ink), 2.0)
				if i % 2 == 0:
					var c := (line[i] + line[i + 1]) / 2.0
					var y := (_px(a + nn * 0.3) - _px(a))
					var x := (_px(a + u * 0.13) - _px(a))
					draw_line(c - x - y, c + x + y, Color(BLACK, ink), 3.0)
					draw_line(c + x - y, c - x + y, Color(BLACK, ink), 3.0)
					draw_line(c - x - y - Vector2(0, 1), c + x + y - Vector2(0, 1), Color(SHINE, ink), 1.0)

	## HER STITCHES, the loop the thread lies in, and the thread pulled tight.
	func _hem_lies() -> void:
		for q in duet._pricks:
			var age: float = duet.clock - float(q[1])
			if age < 1.6:
				_prick(_px(q[0]), clampf((1.6 - age) / 0.6, 0.0, 1.0))
		var H: Dictionary = duet.hem
		if H.is_empty() or H["holes"].is_empty():
			return
		var h: Array = H["holes"]
		var a := 1.0 if H["state"] != "gone" else clampf((2.0 - float(H["t"])) / 0.5, 0.0, 1.0)
		for i in h.size():
			_prick(_px(h[i]), a, i)
		if H["state"] in ["sews", "slack"]:
			# (great standing stitches: out of one hole, over, and in again)
			for i in h.size():
				if i == h.size() - 1 and H["state"] == "sews":
					break
				var p0: Vector2 = h[i]
				var p1: Vector2 = p0 + (H["u"] as Vector2) * duet.STITCH_LONG
				_prick(_px(p1), a, i + 3)
				draw_line(_px(p1), _px(h[i + 1]) if i + 1 < h.size() else _px(p1), Color(BLACK, 0.5), 1.0)
				draw_line(_px(p0) + Vector2(5, 3), _px(p1) + Vector2(5, 3), Color(0.08, 0.05, 0.22, 0.4), 3.0)
				var was := _px(p0)
				for j in range(1, 11):
					var k := j / 10.0
					var p := _px(p0.lerp(p1, k), 15.0 * pow(sin(PI * k), 0.7))
					_thread(was, p, false, 4.0)
					was = p
		if h.size() > 2 and H["state"] in ["slack", "taut"]:
			# (the slack of it lies out round the side he was on, and is drawn in as she pulls)
			var k0 := 1.0 if H["state"] == "slack" else clampf(1.0 - float(H["t"]) / 0.09, 0.0, 1.0)
			var grow := clampf(float(H["t"]) / 0.25, 0.0, 1.0) if H["state"] == "slack" else 1.0
			var out: Vector2 = duet.left(H["u"]) * float(H["side"]) * duet.LOOP * k0 * grow
			var from: Vector2 = h[0]
			var to: Vector2 = h[h.size() - 1]
			var pts := PackedVector2Array()
			for j in 25:
				var k := j / 24.0
				pts.append(_px(from.lerp(to, k) + out * pow(maxf(0.0, sin(PI * k)), 0.6) * (1.0 + 0.06 * sin(k * 17.0))))
			# (pulled tight it is one straight line from the first hole to her bill: _Threads)
			if H["state"] == "taut" and k0 <= 0.0:
				return
			# (her thread, and it glows: whoever stands within it as she pulls is dragged to her; gold in the last quarter)
			var u_ := clampf(float(H["t"]) / 0.7, 0.0, 1.0)
			var taut: bool = H["state"] == "taut"
			var rim := HOT if taut else Color(HOT, 0.35 + 0.65 * smoothstep(0.0, 0.5, u_)).lerp(GOLD, clampf((u_ - 0.75) / 0.25, 0.0, 1.0))
			for j in 24:
				_thread(pts[j], pts[j + 1], taut, 5.0)
				draw_line(pts[j], pts[j + 1], rim, 3.0)

	## HIS SHADOW, stitched to the ground round its edge, the thread's end on the ground.
	func _pinned() -> void:
		var P: Dictionary = duet.pin
		if P.is_empty():
			return
		var o := _px(P["at"])
		var c := _px(P["spot"])
		var way := (c - o)
		var side := Vector2(-way.y, way.x).normalized()
		var pts := PackedVector2Array()
		for q in [[0.05, 0.0], [0.25, 7.0], [0.7, 11.0], [1.15, 12.0], [1.5, 8.0], [1.72, 5.0], [1.86, 0.0], [1.72, -5.0], [1.5, -8.0], [1.15, -13.0], [0.7, -10.0], [0.25, -6.0]]:
			pts.append((o + way * float(q[0]) + side * float(q[1])).round())
		if P.has("edge"):
			# (his very shadow lies there: the stitches cross its edge all round, one after another in a blink)
			var E: PackedVector2Array = P["edge"]
			var inv := get_global_transform().affine_inverse()
			var m: Vector2 = P["mid"]
			var many := mini(E.size(), int(4.0 + float(P["t"]) * 60.0))
			for i in many:
				var p: Vector2 = (inv * E[i]).round()
				var out := (E[i] - m).normalized()
				var along := Vector2(-out.y, out.x)
				_oval(p + out * 8.0, 3.0, 2.0, STONE)
				for s in [1.0, -1.0]:
					draw_line(p - out * 7.0 - along * 5.0 * s, p + out * 9.0 + along * 5.0 * s, BLACK, 3.0)
				draw_line(p - out * 7.0 - along * 5.0 - Vector2(0, 1), p + out * 9.0 + along * 5.0 - Vector2(0, 1), Color("9a96c4"), 1.0)
			return
		draw_colored_polygon(pts, Color(0.06, 0.03, 0.2, 0.78))
		for i in pts.size():
			for half in [0.0, 0.5]:
				var p: Vector2 = pts[i].lerp(pts[(i + 1) % pts.size()], half)
				_oval(p, 3.0, 2.0, STONE)
				draw_line(p + Vector2(-5, -4), p + Vector2(5, 4), BLACK, 3.0)
				draw_line(p + Vector2(5, -4), p + Vector2(-5, 4), BLACK, 3.0)
				draw_line(p + Vector2(-5, -5), p + Vector2(5, 3), SHINE, 1.0)

	const GOLD := Color("ffd884")

	## THE SHADE OF HIS LANCE, in the folds that run before him.
	func _reaches() -> void:
		var m = duet.sa
		if duet.up(m) and m.h2.act != null and m.h2.doing() == "scraper:lance" and float(m.h2.act["t"]) < 0.7:
			var k: float = float(m.h2.act["t"]) / 0.7
			_spike(m.world, m.face, duet.left(m.face), 1.4, lerpf(3.0, 4.0 + float(m.h2._far), k), 0.2, 0.2 + 0.35 * k)

	func _spike(o: Vector2, u: Vector2, l: Vector2, from: float, to: float, half: float, a: float) -> void:
		var pts := PackedVector2Array([_px(o + u * from + l * half * 0.6), _px(o + u * lerpf(from, to, 0.6) + l * half), _px(o + u * to), _px(o + u * lerpf(from, to, 0.6) - l * half), _px(o + u * from - l * half * 0.6)])
		if Geometry2D.triangulate_polygon(pts).size() > 0:
			draw_colored_polygon(pts, Color(0.08, 0.04, 0.2, a))


## The thread between her needle and what it is fast in, up in the air among them.
class _Threads extends Node2D:
	const Iso2 := preload("res://scripts/iso.gd")
	const At2 := preload("res://scripts/pair_anew_at.gd")
	var duet

	func _process(_dt: float) -> void:
		if not duet.up(duet.ql):
			visible = false
			return
		visible = true
		position = Vector2(0.0, (duet.ql.world.x + duet.ql.world.y + 0.3) * 16.0)
		queue_redraw()

	func _on(w: Vector2, up: float) -> Vector2:
		return (Iso2.to_screen(w.x, w.y) - Vector2(0.0, up) - position).round()

	func _line(a: Vector2, b: Vector2, sag: float, hot: bool) -> void:
		var was := a
		for i in range(1, 13):
			var k := i / 12.0
			var p := (a.lerp(b, k) + Vector2(0.0, sag * sin(PI * k))).round()
			draw_line(was, p, Color("ff4f8a") if hot else Color("100d28"), 3.0)
			draw_line(was - Vector2(0, 1), p - Vector2(0, 1), Color("ffc890") if hot else Color("444064"), 1.0)
			was = p

	func _draw() -> void:
		var q = duet.ql
		if not duet.up(q):
			return
		var u: Vector2 = q.face
		if q.h2.act != null and q.h2.doing() == "quill:haul" and duet.hem.has("holes") and duet.hem["holes"].size() > 2 and duet.hem["state"] in ["slack", "taut"]:
			var i := clampi(int(float(q.h2.act["t"]) * 30.0), 0, At2.POINT_HAUL.size() - 1)
			var e: Vector3 = At2.POINT_HAUL[i]
			var beak: Vector2 = q.world + u * e.x + duet.left(u) * e.y
			var taut: bool = duet.hem["state"] == "taut"
			var h: Array = duet.hem["holes"]
			if taut and duet.hem.get("got", false):
				_line(_on(h[0], 2.0), _on(duet.hero.world, 24.0), 0.0, true)
				_line(_on(duet.hero.world, 24.0), _on(beak, e.z), 0.0, true)
			else:
				_line(_on(h[0 if taut else h.size() - 1], 2.0), _on(beak, e.z), 0.0 if taut else 16.0, taut)
		elif not duet.pin.is_empty() and q.h2.act == null:
			var foot: Vector2 = (get_parent().get_global_transform().affine_inverse() * (duet.pin["mid"] as Vector2) - position).round() if duet.pin.has("mid") else _on(duet.pin["spot"], 1.0)
			_line(foot, _on(q.world + u * 1.45, 104.0), 12.0, false)


## A line's post; from the first of the two the line goes to the other.
class _Post extends Node2D:
	const HIGH := 95.0
	var to := Vector2.ZERO

	func _draw() -> void:
		# (as the hall's own: four dots wide, plum, a foot and a head to it)
		draw_line(Vector2(0, 0), Vector2(HIGH * 0.62, HIGH * 0.3), Color(0.08, 0.05, 0.22, 0.4), 3.0)
		draw_rect(Rect2(-2, -HIGH, 4, HIGH), Color("2a203e"))
		draw_rect(Rect2(0, -HIGH, 2, HIGH), Color("3c2c48"))
		draw_rect(Rect2(-3, -HIGH - 2, 6, 3), Color("2a203e"))
		draw_rect(Rect2(-5, -3, 10, 4), Color("2a203e"))
		draw_rect(Rect2(-4, -4, 8, 2), Color("523848"))
		if to != Vector2.ZERO:
			var was := Vector2(0, -HIGH + 2)
			for i in range(1, 13):
				var k := i / 12.0
				var p := Vector2(0, -HIGH + 2).lerp(to + Vector2(0, -HIGH + 2), k) + Vector2(0, 7.0 * sin(PI * k))
				draw_line(was, p, Color("2a1e40"), 2.0)
				was = p


## He is wrapped up in it.
class _Wrap extends Node2D:
	const Cl := preload("res://scripts/act2/pair/cloth.gd")
	var hero
	var age := 0.0

	func _process(dt: float) -> void:
		age += dt
		if hero != null and is_instance_valid(hero):
			position = hero.position + Vector2(0, 1)
		queue_redraw()

	func _draw() -> void:
		for i in 4:
			var y := -14.0 - i * 13.0
			var tilt := (7.0 if i % 2 else -7.0) + 2.0 * sin(age * 25.0 + i)
			var w := 19.0 - absf(i - 1.4) * 2.0
			var p := PackedVector2Array([Vector2(-w, y - tilt - 6), Vector2(w, y + tilt - 6), Vector2(w, y + tilt + 7), Vector2(-w, y - tilt + 7)])
			draw_colored_polygon(p, Cl.LINEN[4 + i % 2])
			draw_line(p[0], p[1], Cl.LINEN[6], 2.0)
			draw_line(p[3], p[2], Cl.LINEN[2], 2.0)
			draw_line(p[1], p[2], Cl.RIM, 1.0)
			draw_line(p[0], p[3], Cl.RIM, 1.0)


## Scraps torn off and flying.
class _Rags extends Node2D:
	const Cl := preload("res://scripts/act2/pair/cloth.gd")
	var n := 12
	var age := 0.0

	func _process(dt: float) -> void:
		age += dt
		if age > 0.8:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		for i in n:
			var a := i * 2.399
			var v := 50.0 + 70.0 * fposmod(i * 0.618, 1.0)
			var p := Vector2(cos(a) * v * age * 1.3, sin(a) * v * age * 0.6 - 34.0 - 95.0 * age + 190.0 * age * age)
			var big := 5.0 + 5.0 * fposmod(i * 0.414, 1.0)
			var f := cos(age * 14.0 + i)
			var col: Color = Cl.GOLD[2 + i % 2] if i % 3 == 0 else Cl.LINEN[4 + i % 3]
			draw_colored_polygon(PackedVector2Array([p, p + Vector2(big, -2.0 * f - 2.0), p + Vector2(big + 2.0, 3.0 * f + 3.0), p + Vector2(1.0, 4.0 + f)]), Color(col, clampf((0.8 - age) / 0.25, 0.0, 1.0)))
