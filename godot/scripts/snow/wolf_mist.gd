## THE MIST ON THE MIST WOLF'S LAKE (snow/wolf_lake.gd): FIVE BANKS of it, low on the ice, each a handful of LONG TORN TONGUES (src/art/wolf_mist.ts paints them; tools/wolf_mist_bake.ts),
## all drawn out the same way by one slow wind, ice showing between them. Nothing of it lies over the whole picture: about a seventh of it in the quiet moments, a quarter at the most.
##   PALER THAN ANYTHING BUT THE MOON, in three clear steps, by how thick it is: a veil through which one sees the ice, a paler one, white. Never a step, a dark underside, a line round it: so it
##   was before, and read as ledges of slate. When a cloud goes before the moon and all the lake goes dark it stays pale: white mist closes round the hero, eyes burning in it.
##   IT CREEPS: each tongue goes down the wind (`LEAN`), some dots a second; it gathers behind, thins out before, and comes again behind: the bank stays, its mist goes through it.
##   IT MOVES AS ONE MASS (`Bank`): each has its place on the lake and drifts about it, out of the hero's way; it may be called (`call_to`): that is how it says that the wolf is in it: then it is
##   thick, its tongues closer and higher. It parts round legs and round stones (`part`), and a blow cuts a lane into it that closes again (`lane`: every blow of the hero's comes here by way of
##   `live`, act1/wolf_ground.gd); where it is cut it goes from its thin places in. Round the hero it is always open: it never stands between him and us.
##   IT COMES AND IT GOES (`comes`, `goes`: the ring of eyes), never as a sheet and never by fading: each tongue goes its own way over the ice, long and low, stretched as it goes. It comes from where
##   it lies anyway, the near ones first and faster; and more of it out of the icefall and from both edges of the picture. It goes from where the wolf breaks out: there it is torn open, the rim of the
##   hole rolls up and back; the rest is drawn away low toward the edges, torn into strips, and the last of them lie where the banks always lie.
##   EACH TONGUE IS A NODE OF ITS OWN among what stands, on its own line on the ice: who walks through a bank is in it, not before it and not behind it.
extends "res://scripts/act1/wolf_ground.gd"

const SHEET := "res://assets/wolf_lake/mist.png"
## Where the five lie, dots from the lake's middle, and which of the six each is.
const PLACES := [[Vector2(-392, -46), 0], [Vector2(262, -118), 1], [Vector2(436, 34), 4], [Vector2(-300, 128), 2], [Vector2(196, 150), 3]]
## How near a bank comes to the hero of itself, tiles.
const OFF := 4.3

## How far a tongue goes from where it gathers to where it is gone (half of it, dots); how much of the thickest of it there is in a bank that is not called.
const REACH := 100.0
const HAVE := 0.88

const CODE_ := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tongues : filter_nearest, repeat_disable;
uniform sampler2D cuts : filter_linear, repeat_disable;
uniform vec2 cell;
uniform vec2 at;
uniform vec2 org;
uniform vec2 span;
uniform float have = 1.0;
uniform float high = 1.0;
uniform float stretch = 1.0;
uniform float clock = 0.0;
uniform vec4 snort = vec4(0.0);
varying vec2 w;
const vec2 SIZE = vec2(320.0, 96.0);
const float FOOT = 60.0;
const float LEAN = 0.1;
const vec3 TONE[3] = { vec3(0.760, 0.822, 0.975), vec3(0.865, 0.905, 0.990), vec3(0.968, 0.982, 1.0) };
const float FULL[3] = { 0.40, 0.68, 0.93 };
void vertex() {
	VERTEX -= 0.013;
	w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy + 0.013;
}
void fragment() {
	vec2 p = floor(w) + 0.5;
	vec2 l = p - at;
	// (its line on the ice; what stands over that is drawn up as it is called)
	float line = LEAN * l.x;
	float up = line - l.y;
	up = up > 0.0 ? up / high : up;
	// (its threads slide a little over one another as it goes; drawn out as it is swept along)
	float along = l.x / stretch + 3.0 * sin(up * 0.31 + clock * 0.9);
	ivec2 q = ivec2(floor(vec2(along + SIZE.x * 0.5, FOOT + LEAN * along - up)));
	if (q.x < 1 || q.y < 1 || q.x >= int(SIZE.x) - 1 || q.y >= int(SIZE.y) - 1) discard;
	vec2 t = texelFetch(tongues, ivec2(cell) + q, 0).rg;
	if (t.r <= 0.0) discard;
	// (cut or parted, on the ice where it stands: every thread of it at its own length, so that its side is torn and never straight)
	float torn = (t.g - 0.5) * 52.0;
	float whole = clamp((texture(cuts, (vec2(p.x + torn, at.y + line) - org) / span).r - 0.16) / 0.66, 0.0, 1.0);
	// (and what his breath blows apart, right where one sees it)
	if (snort.w > 0.0) whole *= 1.0 - snort.w * (1.0 - smoothstep(0.62, 1.12, length((p - snort.xy) / vec2(snort.z, snort.z * 0.52)) + (t.g - 0.5) * 0.5));
	float d = t.r - (1.0 - have * whole);
	if (d <= 0.0) discard;
	int k = d > 0.5 ? 2 : d > 0.24 ? 1 : 0;
	COLOR = vec4(TONE[k == 2 && t.g < 0.42 ? 1 : k], FULL[k]);
}
"""

var lake
var banks: Array = []
var _sheet_px := Vector2.ZERO
## The stones and the plates, where no mist lies: [world, tiles].
var _stones: Array = []
static var _shader_: Shader = null


## ONE BANK: where it is (world) and where it goes; how high it stands, times what it is painted; how much of it the wind has torn away.
class Bank extends RefCounted:
	var of
	var n := 0
	var kind := 0
	var home := Vector2.ZERO
	var at := Vector2.ZERO
	var v := Vector2.ZERO
	## (called: to a place, so fast, tiles a second; it comes in slowly at the end)
	var to = null
	var pace := 0.0
	var tall := 1.0
	var tall_to := 1.0
	var rise := 0.0
	var rise_to := 0.0
	var thin := 0.0
	var thin_to := 0.0
	## (how fast it rises or sinks, and is torn away or gathers, a second)
	var quick := 0.8
	var own := 0.0
	## (called, it is thick: its tongues closer, none of them thin)
	var full := 0.0
	var full_to := 0.0
	## Its tongues: [node, across, down, when it begins, how fast; then its way to where the bank is to lie now: how far off it was (dots), after so long it goes, so long, since when; where it is
	## thrown aside on the way (dots), how much its rim rolls up, how much of it is torn off; how much there is of it before and after (one that is not always there)]
	var tongues: Array = []

	func call_to(p, pace_ := 4.0, tall_ := 1.0, quick_ := 1.6, rise_ := 0.0, full_ := 1.0) -> void:
		to = p
		pace = pace_
		tall_to = tall_
		rise_to = rise_
		full_to = full_
		quick = quick_

	func let_go() -> void:
		to = null
		tall_to = 1.0
		rise_to = 0.0
		full_to = 0.0
		quick = 0.7

	## THE WIND TAKES IT (his end): torn thinner and thinner, off with it along `way` (world), from `late` on.
	var off_with := Vector2.ZERO
	var late := 0.0

	func blown_off(way: Vector2, late_: float) -> void:
		off_with = way
		late = late_
		to = null

	## The bank is to lie at `p` (world) now: each of its tongues stays where it is seen, and goes there in its own time. `how` says of each, by where it is seen: [after so long, for so long, thrown
	## aside, rolled up, torn].
	func sends_to(p: Vector2, how: Callable) -> void:
		var s := Iso.to_screen(at.x, at.y)
		var n_ := Iso.to_screen(p.x, p.y)
		for q in tongues:
			var seen: Vector2 = s + _off(q) + _left(q)
			var h: Array = how.call(seen)
			q[5] = seen - (n_ + _off(q))
			q[6] = h[0]
			q[7] = h[1]
			q[8] = 0.0
			q[9] = h[2]
			q[10] = h[3]
			q[11] = h[4]
		at = p
		v = Vector2.ZERO

	## (where a tongue lies in the bank, without its own slow way down the wind)
	func _off(q: Array) -> Vector2:
		var o := Vector2(float(q[1]) * (1.0 - 0.22 * full), float(q[2]) * (1.0 - 0.18 * full))
		return o + Vector2(0, 0.1 * o.x)

	## (how far along its way it is)
	func _gone(q: Array) -> float:
		return 1.0 if float(q[7]) <= 0.0 else clampf((float(q[8]) - float(q[6])) / float(q[7]), 0.0, 1.0)

	## (what is still before it)
	func _left(q: Array) -> Vector2:
		var k := _gone(q)
		if k >= 1.0:
			return Vector2.ZERO
		return (q[5] as Vector2) * (1.0 - k * k * (3.0 - 2.0 * k)) + (q[9] as Vector2) * sin(PI * minf(1.0, k * 1.5))

	func step(dt: float) -> void:
		for q in tongues:
			q[8] = float(q[8]) + dt
		if off_with != Vector2.ZERO:
			late -= dt
			if late <= 0.0:
				v = v.move_toward(off_with * 4.2, dt * 5.0)
				thin = move_toward(thin, 1.0, dt * 0.62)
			at += v * dt
			return
		var want := Vector2.ZERO
		if to != null:
			var d: Vector2 = (to as Vector2) - at
			want = d.normalized() * minf(pace, d.length() * 3.2)
			v = v.move_toward(want, dt * pace * 4.0)
		else:
			# (about its place, so slowly that one sees it only by looking twice; the wind leans on it)
			own += dt
			var p: Vector2 = home + Vector2(0.9 * sin(own * 0.13 + n * 2.1), 0.9 * cos(own * 0.11 + n * 1.3))
			want = (p - at).limit_length(0.55)
			var h = of.hero
			if h != null and is_instance_valid(h):
				var off: Vector2 = at - h.world
				if off.length() < of.OFF:
					want += off.normalized() * (of.OFF - off.length()) * 1.1
			for o in of.banks:
				if o != self:
					var off: Vector2 = at - o.at
					if off.length() < 4.6:
						want += off.normalized() * (4.6 - off.length()) * 0.4
			v = v.move_toward(want.limit_length(1.7), dt * 1.2)
		at += v * dt
		tall = move_toward(tall, tall_to, dt * quick)
		rise = move_toward(rise, rise_to, dt * quick * 14.0)
		thin = move_toward(thin, thin_to, dt * quick)
		full = move_toward(full, full_to, dt * quick * 1.3)

	func lay(clock: float) -> void:
		var s: Vector2 = Iso.to_screen(at.x, at.y)
		for q in tongues:
			var u := fposmod(float(q[3]) + (clock + n * 7.0) * float(q[4]) / (2.0 * of.REACH), 1.0)
			var much := smoothstep(0.0, 0.22, u) * (1.0 - smoothstep(0.62, 1.0, u))
			much = lerpf(of.HAVE * much, 0.84 + 0.16 * much, full) * clampf(1.0 - thin * 1.05, 0.0, 1.0)
			var k := _gone(q)
			var pace := 0.0
			if k < 1.0:
				# (swept along it is long and low, and torn; the rim of the hole rolls up first)
				pace = 6.0 * k * (1.0 - k) * absf((q[5] as Vector2).x) / float(q[7])
				much *= 1.0 - float(q[11]) * smoothstep(0.18, 0.5, k) * (1.0 - smoothstep(0.68, 1.0, k))
			if not q[12].is_empty():
				much *= lerpf(q[12][0], q[12][1], smoothstep(q[12][2], q[12][3], k)) * (1.0 - 0.38 * smoothstep(0.75, 1.0, k) if float(q[12][1]) > 0.0 else 1.0)
			q[0].visible = much > 0.06
			if not q[0].visible:
				continue
			var off := Vector2(float(q[1]) * (1.0 - 0.22 * full) + (u * 2.0 - 1.0) * of.REACH * (1.0 - 0.35 * full), float(q[2]) * (1.0 - 0.18 * full))
			off.y += 0.1 * off.x
			var p := (s + off + _left(q)).round()
			var wide := 1.0 + clampf(pace / 1000.0, 0.0, 0.6)
			q[0].scale.x = wide
			q[0].position = p
			q[0].material.set_shader_parameter("at", p)
			q[0].material.set_shader_parameter("have", much)
			q[0].material.set_shader_parameter("stretch", wide)
			q[0].material.set_shader_parameter("high", (tall + rise / 26.0) * (1.0 - 0.32 * clampf(pace / 700.0, 0.0, 1.0)) * (1.0 + (float(q[10]) * sin(PI * minf(1.0, k * 2.4)) if k < 1.0 else 0.0)))
			q[0].material.set_shader_parameter("clock", clock + float(q[3]) * 9.0)
			if of.snort.w > 0.0 or of._snorted:
				q[0].material.set_shader_parameter("snort", of.snort)

	## Does it lie over `p` (world), its field drawn in by `less` dots?
	func over(p: Vector2, less := 0.0) -> bool:
		var d := Iso.to_screen(p.x - at.x, p.y - at.y)
		var q: Dictionary = of.lake.land_mist["banks"][kind]
		return thin < 0.6 and pow(d.x / (float(q["a"]) - less), 2.0) + pow(d.y / (float(q["b"]) - less * 0.4), 2.0) < 1.0


func lay_on(m, on_) -> void:
	name = "wolf_mist"
	icy = true
	mgr = m.mgr
	hero = mgr.hero
	lake = on_
	rock = lake.block
	stands_at = lake.lees
	home = lake.middle
	mid = lake.mid
	for q in lake.lees:
		_stones.append([Vector2(q[0], q[1]), 0.8])
	for q in lake.land["things"]:
		if str(q[0]).begins_with("small") or q[0] == "boat":
			_stones.append([Iso.to_world(mid + Vector2(q[1], q[2])), 0.7 if q[0] != "boat" else 1.5])
	# (whole over the lake and a little way up its banks; none lies round what stands there: those are parted each frame)
	var im := Image.create(GRID, GRID, false, Image.FORMAT_RGBA8)
	im.fill(Color.WHITE)
	_whole.resize(GRID * GRID)
	_whole.fill(1.0)
	im.resize(SIDE, SIDE, Image.INTERPOLATE_NEAREST)
	_pictures(im)
	_over.visible = false
	lake.flats.add_child(self)
	if _shader_ == null:
		_shader_ = Shader.new()
		_shader_.code = CODE_
	var sheet: Texture2D = load(SHEET)
	for i in PLACES.size():
		var b := Bank.new()
		b.of = self
		b.n = i
		b.kind = PLACES[i][1]
		b.home = Iso.to_world(mid + PLACES[i][0])
		b.at = b.home
		b.own = i * 3.0
		for q in lake.land_mist["banks"][b.kind]["tongues"]:
			b.tongues.append(_tongue(sheet, int(q[2]), float(q[0]), float(q[1]), float(q[3]), float(q[4])))
		banks.append(b)
	# (and what comes with them, and is not there else)
	for i in MORE.size():
		var b := Bank.new()
		b.of = self
		b.n = 7 + i
		b.at = Iso.to_world(mid)
		b.thin = 1.0
		b.thin_to = 1.0
		b.full = 0.42
		b.full_to = 0.42
		for j in MORE[i].size():
			var q: Array = MORE[i][j]
			b.tongues.append(_tongue(sheet, (j * 3 + i * 4 + 1) % int(lake.land_mist["tongue"]["kinds"]), q[0], q[1], fposmod(j * 0.38 + i * 0.2, 1.0), 14.0 + 3.0 * (j % 3)))
		more.append(b)
	for b in banks + more:
		b.lay(0.0)


## One tongue of the kind `k`, to lie so far across and down from its bank's middle.
func _tongue(sheet: Texture2D, k: int, across: float, down: float, begins: float, fast: float) -> Array:
	var T: Dictionary = lake.land_mist["tongue"]
	var m_ := ShaderMaterial.new()
	m_.shader = _shader_
	for u in [["tongues", sheet], ["cuts", _view.get_texture()], ["cell", Vector2((k % int(T["across"])) * int(T["w"]), (k / int(T["across"])) * int(T["h"]))], ["org", mid - SPAN / 2.0], ["span", SPAN]]:
		m_.set_shader_parameter(u[0], u[1])
	var n := Polygon2D.new()
	# (risen it is drawn up: room over it for that)
	var up := float(T["foot"]) * 1.9
	var h := Vector2(float(T["w"]) / 2.0, float(T["h"]) - float(T["foot"]))
	n.polygon = PackedVector2Array([Vector2(-h.x, -up), Vector2(h.x, -up), Vector2(h.x, h.y), Vector2(-h.x, h.y)])
	n.material = m_
	mgr.stands.add_child(n)
	return [n, across, down, begins, fast, Vector2.ZERO, 0.0, 0.0, 0.0, Vector2.ZERO, 0.0, 0.0, []]


## WHAT COMES WITH THEM. Out of the icefall: over the ice to where the wolf backs into it, two of its tongues before his feet and two behind them (dots, from his place; and from where it comes, from the
## lake's middle). From both edges of the picture: to the outer sides of the ring (from the ring's middle, both).
var more: Array = []
const MORE := [
	[[-58.0, 13.0], [40.0, 24.0], [-24.0, -14.0], [66.0, -26.0]],
	[[-300.0, -50.0], [-280.0, 22.0], [306.0, -48.0], [290.0, 30.0]],
]
const OUT_OF := [
	[Vector2(-80, -246), Vector2(0, -262), Vector2(72, -258), Vector2(140, -244)],
	[Vector2(-840, -80), Vector2(-820, 60), Vector2(840, -86), Vector2(820, 56)],
]
## Its places in the ring, from its middle (dots), and how high it stands there: behind the hero, up the picture, to his chest; at his sides; the two before him, toward us, low.
const SLOTS := [[Vector2(-6, -98), 1.0], [Vector2(-186, -34), 0.96], [Vector2(190, -26), 0.96], [Vector2(-128, 66), 0.62], [Vector2(134, 74), 0.62]]
var _middle := Vector2.ZERO
## (the hole he tore: where, which way it goes on, since when)
var _torn: Array = []


## (so long still it comes: what is cut into it closes at once)
var _closing := 0.0


## THE FOG COMES, for `secs`: round `mid_` (world); `him`: where the wolf goes into it. `tall`, `rise`: how high it stands behind the hero.
func comes(mid_: Vector2, him: Vector2, tall: float, rise: float, secs: float) -> void:
	_middle = mid_
	_closing = secs
	_torn.clear()
	var c := Iso.to_screen(mid_.x, mid_.y)
	# (those that lie near begin at once and are quick; the far ones begin later, and are as long on the way)
	var how := func(seen: Vector2) -> Array:
		var far := clampf(((seen - c) * Vector2(1.0, 1.6)).length() / 620.0, 0.0, 1.0)
		var late := lerpf(0.0, 0.24, far) * secs
		return [late, lerpf(0.62, 0.76, far) * secs, Vector2.ZERO, 0.0, 0.0]
	var free: Array = banks.duplicate()
	for s in SLOTS:
		var p: Vector2 = mid_ + Iso.to_world(s[0])
		var best = null
		for b in free:
			if best == null or b.at.distance_to(p) < best.at.distance_to(p):
				best = b
		free.erase(best)
		best.sends_to(p, how)
		best.call_to(p, 4.0, tall if s[1] > 0.7 else 0.8, 1.6, rise if s[1] > 0.7 else 0.0, 0.42)
	for i in more.size():
		var b: Bank = more[i]
		b.at = him if i == 0 else mid_
		b.to = b.at
		b.thin = 0.0
		b.thin_to = 0.0
		b.tall_to = 1.15 if i == 0 else 1.0
		var from: Vector2 = mid if i == 0 else c
		var s := Iso.to_screen(b.at.x, b.at.y)
		for j in b.tongues.size():
			var q: Array = b.tongues[j]
			q[5] = from + OUT_OF[i][j] - (s + b._off(q))
			q[6] = (0.03 * (j % 2) if i == 0 else 0.08 + 0.05 * (j % 3)) * secs
			q[7] = (0.44 + 0.04 * j if i == 0 else 0.80) * secs
			q[8] = 0.0
			q[9] = Vector2.ZERO
			q[10] = 0.0
			q[11] = 0.0
			# (thick as it comes; there it is a few torn strips more)
			q[12] = [0.0, 0.9, 0.0, 0.28]


## The hero goes on while it closes: its middle goes with him.
func shifts(d: Vector2) -> void:
	_middle += d
	for b in banks + more.slice(1):
		b.at += d
		if b.to != null:
			b.to += d


## THE FOG GOES, for `secs`: he breaks out of it at `at_` (world), `way` he goes.
func goes(at_: Vector2, way: Vector2, secs: float) -> void:
	var c := Iso.to_screen(at_.x, at_.y)
	_torn = [at_, way, 0.0, secs]
	# (it is thrown off all round him, its rim rolls up; then it is drawn away: near him first)
	var how := func(seen: Vector2) -> Array:
		var d := (seen - c) * Vector2(1.0, 1.6)
		var near := 1.0 - clampf(d.length() / 330.0, 0.0, 1.0)
		var off := d.normalized() if d.length() > 1.0 else Vector2(1, 0)
		return [lerpf(0.16, 0.0, near) * secs, lerpf(0.84, 0.92, near) * secs, off * Vector2(1.0, 0.55) * 118.0 * near, 0.7 * near, 0.08 + 0.34 * absf(sin(seen.x * 0.7 + seen.y))]
	for b in banks:
		b.sends_to(b.home + Vector2(0.9 * sin(b.own * 0.13 + b.n * 2.1), 0.9 * cos(b.own * 0.11 + b.n * 1.3)), how)
		b.let_go()
	# (what came with them goes back over the ice, out of the picture and to the foot of the fall)
	for i in more.size():
		var b: Bank = more[i]
		if b.thin > 0.5:
			continue
		var from: Vector2 = mid if i == 0 else Iso.to_screen(_middle.x, _middle.y)
		var s := Iso.to_screen(b.at.x, b.at.y)
		for j in b.tongues.size():
			var q: Array = b.tongues[j]
			var seen: Vector2 = s + b._off(q) + b._left(q)
			var h: Array = how.call(seen)
			# (its place is out there now: it is on its way to it)
			var out_: Vector2 = from + OUT_OF[i][j]
			var o := out_ - s
			o.y -= 0.1 * o.x
			q[1] = o.x / (1.0 - 0.22 * b.full)
			q[2] = o.y / (1.0 - 0.18 * b.full)
			q[5] = seen - (s + b._off(q))
			for e in 5:
				q[[6, 7, 9, 10, 11][e]] = h[e]
			q[8] = 0.0
			q[12] = [0.56, 0.0, 0.55, 0.95]


## (nothing of the ring's is there any more)
func _over_now() -> void:
	for i in more.size():
		var b: Bank = more[i]
		b.thin = 1.0
		b.thin_to = 1.0
		for j in b.tongues.size():
			b.tongues[j][1] = MORE[i][j][0]
			b.tongues[j][2] = MORE[i][j][1]
			b.tongues[j][7] = 0.0
			b.tongues[j][12] = []


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	t += dt
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt * (14.0 if _closing > 0.0 or _held(cuts[i][0], cuts[i][1]) else 1.0)
		if float(cuts[i][3]) > float(cuts[i][4]) + CLOSE:
			cuts.remove_at(i)
	for i in range(blown.size() - 1, -1, -1):
		blown[i][2] += dt
		if float(blown[i][2]) > BLOWN:
			blown.remove_at(i)
	_closing = maxf(0.0, _closing - dt)
	# (round the hero it is open, and before him, toward us, further)
	part(hero.world, 1.25, 1.0)
	part(hero.world + Vector2(0.7, 0.7), 1.15, 1.0)
	# (the bank he is in goes over what stands there, round its foot: no hole in it where his eyes are)
	for q in _stones:
		if holds == null or not holds.over(q[0], 10.0):
			part(q[0], q[1], 1.0)
	# (and round the pieces of the fall: one sees them go into the ice)
	if lake.ice != null and is_instance_valid(lake.ice):
		for b in lake.ice.blocks:
			if is_instance_valid(b) and b.stands():
				part(b.world, 1.25, 1.0)
				part(b.world + Vector2(0.6, 0.6), 1.0, 1.0)
	# (the hole he tore into it: wide at once, and wider)
	if not _torn.is_empty():
		_torn[2] = float(_torn[2]) + dt
		var u := float(_torn[2]) / float(_torn[3])
		var open_ := 1.0 - pow(1.0 - minf(1.0, u * 1.6), 2.0)
		var k := 1.0 - smoothstep(0.8, 1.15, u)
		for x in [0.0, 1.0, 2.0]:
			part((_torn[0] as Vector2) + (_torn[1] as Vector2) * x * open_, 0.5 + 1.9 * open_, k)
		if u > 1.2:
			_torn.clear()
			_over_now()
	for b in banks + more:
		b.step(dt)
		b.lay(t)
	_snorted = snort.w > 0.0
	_paint.queue_redraw()


## WHAT HIS BREATH BLOWS APART in the ring of eyes: where on the screen, how broad (half of it, dots), how much, 0 to 1 (act1/wolf_hunt.gd).
var snort := Vector4.ZERO
var _snorted := false


## THE BANK HE IS IN holds together about him, till he bursts out of it: what the hero cuts into it is small, and closed again before one has seen it. (His eyes are low in it, and never over
## bare ice.)
var holds = null


## (does a lane from `a` to `b`, on the small picture, go through that bank: a shot's comes from far off, and goes on far behind it)
func _held(a: Vector2, b: Vector2) -> bool:
	if holds == null:
		return false
	var c: Vector2 = on(holds.at)
	return (Geometry2D.get_closest_point_to_segment(c, a, b) if a != b else a).distance_to(c) < 3.4 * 45.25 * PX


func lane(a: Vector2, b: Vector2, r: float, stay := OPEN, whose = null) -> void:
	if _closing > 0.0 or _held(on(a), on(b)):
		super.lane(a, b, r * 0.5, 0.0, whose)
	else:
		super.lane(a, b, r, stay, whose)


## Before the wolf says what it does this frame (act1/wolf_hunt.gd).
func fresh() -> void:
	parted.clear()
	snort = Vector4.ZERO


## The bank nearest to `p`, of those that lie whole and are not called.
func nearest(p: Vector2, not_near := Vector2.INF, off := 0.0):
	var best = null
	for b in banks:
		if b.thin > 0.3 or not_near != Vector2.INF and b.at.distance_to(not_near) < off:
			continue
		if best == null or p.distance_to(b.at) < p.distance_to(best.at):
			best = b
	return best


func let_go() -> void:
	for b in banks:
		b.let_go()
	if _torn.is_empty():
		_over_now()


## (nothing of the glade's here)
func _moonlight(_near: bool) -> void:
	pass


func _leave() -> void:
	pass
