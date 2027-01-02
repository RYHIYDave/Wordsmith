## THE HEADSMAN'S FIGHT, NEW (floor 2's boss), behind HEADSMAN_FIGHT, off; `--headsmanfight=1` turns it on for a run, and it needs him painted anew
## (headsman_anew.gd HEADSMAN_ANEW). Off, nothing here is ever made and he fights as headsman.gd has him. Drawn first and passed by the owner:
## docs/audit/2026-12-23/headsman-fight/. His pictures: src/art/headsman_anew_fight.ts (tools/headsman_fight_bake.ts); what lies, flies and
## shines about him: headsman_fight_fx.gd.
## THE EDGE IS EVERYTHING: a thin white line on a headsman's axe, eight pieces of it (`shine`). WHITE he is quick, reaches far and lights the yard.
##   Stone breaks it (a stroke or a leap that ends in the floor, at the soonest BREAK_EVERY after the last time): DARK, he reaches half as far, is
##   slower, and a cloud lies over the yard, until he has honed it.
##   THE STROKE  every day: off the shoulder, down before him and through to his left. Behind him nothing reaches.
##   HEADS WILL ROLL  he runs to a basket of his and kicks it over; four heads come after the hero, bite and hold on. Struck, one flies the way of the
##     blow: into him, and he has it on his arm.
##   FROM THE WALL  up onto the battlements, along them, and down: the white line lies where his edge will land. Wood holds the axe fast.
##   HE HONES  on his own block, three seconds at the most; at the third blow that meets him he comes down with the whetted edge on the one who struck him.
##   THE AXE GOES ROUND  (from half his life) once round the yard, he after the hero with his bare hands. Struck as he reaches for it, he misses.
##   AT THE HEIGHT OF YOUR NECK  (from half his life) one flat stroke through everything that stands. Who dodges goes under it. Before the great
##     gallows he cuts it down on himself, once a fight; it lies there, and is wood.
##   HE DARTS  five to seven tiles, low over the stones, past the hero or up to him, and strikes out of it.
##   His walk, his stand, his end are today's with the new blade.
## THE YARD HE HAS IT IN (headsman_yard.gd, floor 2 painted anew): sixteen tiles by seventeen, free in the middle: he runs along the whole of its far wall, his axe
##   flies right across it and comes home, his great gallows stands along that wall and lies on the stones four seconds at the most. In today's yard, thirteen by
##   thirteen, he fights as he did there (`wide` false).
extends "res://scripts/headsman.gd"

static var HEADSMAN_FIGHT: bool = preload("res://scripts/late_flags.gd").of("headsman_fight", "HEADSMAN_FIGHT", false)

const Fx := preload("res://scripts/headsman_fight_fx.gd")
const Head := preload("res://scripts/headsman_head.gd")
const Iso := preload("res://scripts/iso.gd")
const DRAWN := "headsman_fight"
const DIR := "res://assets/monsters/"
const LISTS := DIR + "headsman_fight_lists.json"

## (seconds, tiles, shares of his roll)
const STROKE := {"long": 1.2, "lock": 0.44, "blow": 0.76, "done": 0.97, "reach": 4.05, "half": 0.46, "through": 1.3, "dmg": 0.28, "edge": 3.4}
const STROKE_D := {"long": 1.0, "lock": 0.5, "blow": 0.74, "done": 0.86, "reach": 2.35, "half": 0.6, "through": 0.7, "dmg": 0.26, "edge": 1.9}
const KICK := {"long": 0.8, "at": 0.4, "off": 1.5, "every": 20.0, "run": 7.4, "most": 1.7}
const HEADS := {"n": 4, "live": 8.0}
## (in the wide yard: up on its far wall by one of its ends, and along it till he is abreast of the hero, `least` tiles at the fewest)
const WALL := {"pace": 11.5, "least": 7.0, "off": 0.38, "up": 39.5}
const DART := {"crouch": 0.17, "fly": 0.42, "least": 5.0, "most": 7.0, "high": 9.0, "every": 5.0}
const LEAP := {"up": 0.6, "run": 0.95, "pace": 7.6, "lock": 0.46, "slam": 0.66, "long": 1.45, "fwd": 3.05, "reach": 1.45, "half": 1.85, "wide": 2.1, "dmg": 0.45, "lead": 0.5, "stuck": 2.0, "every": 15.0}
## (three seconds at the most; the third blow that meets him ends it: he is off his scaffold with the whetted edge, at the one who struck him)
const HONE := {"full": 2.8, "most": 3.0, "back": 0.0, "blows": 3}
const AXE := {"cast": 0.53, "round": 2.4, "reach": 0.55, "r": 0.95, "dmg": 0.5, "every": 17.0, "chase": 5.0, "claw": 0.24, "clawAt": 0.44, "clawReach": 1.9, "clawEvery": 0.95, "fetch": 6.5}
const NECK := {"long": 1.55, "lock": 0.78, "from": 1.0, "to": 1.24, "dmg": 0.46, "far": 10.0, "every": 15.0}
const GALLOWS := {"share": 0.1, "secs": 2.5, "deep": 5.2, "half": 4.6, "under": 4.4}
const BIT := 1.5
const BREAK_EVERY := 20.0
## (no great move again within this; and at least so many strokes between two great ones, so that the stroke is half of all he does)
const AGAIN := 14.0
## (what a stroke that finds nothing takes off his edge, of its eight)
const FADES := 1.5
const DARK_FOR := 4.0
const DASH_EVERY := 13.0
const WALL_UP := 45.0     # how high the battlements before the yard are, game pixels
const DECK_UP := 20.0     # his scaffold's boards
## HIS SOUNDS (assets/sound, `<name>_1.mp3` and on; [name, decibels]): his own, which carry their level (0 dB), and a few of the game's made softer for him.
const SOUNDS := {"stroke": ["headsman_swing", 0.0], "land": ["headsman_stone", 0.0], "break": ["headsman_chip", 0.0], "wood": ["headsman_beam", 0.0], "tear": ["headsman_tear", 0.0], "kick": ["headsman_basket", 0.0],
	"bite": ["headsman_teeth", 0.0], "bitten": ["break_bone", -8.0], "up": ["headsman_up", -11.0], "leap": ["headsman_gust", -8.0], "hone": ["headsman_whet", -11.5], "white": ["headsman_white", -9.0],
	"cast": ["headsman_round", 0.0], "catch": ["headsman_catch", -14.0], "claw": ["headsman_fist", -9.0], "miss": ["headsman_fist", -7.0], "neck": ["headsman_neck", 0.0], "gallows": ["headsman_gallows", 0.0], "end": ["headsman_death", 0.0], "coat": ["headsman_coat", 0.0],
	"cry": ["headsman_cry", -1.9], "pain": ["headsman_pain", 0.0], "spit": ["headsman_spit", 0.0]}
## And while he fights, the rest of what is heard a little under him (sfx.gd `mix`: [another sound in its place or "", decibels more, once only]; null: not at all).
const MIX := {"step_stone": ["", -5.0], "swing": ["", -1.0], "hit": ["", -1.0], "dodge": ["", -1.0], "lunge": ["", -1.0], "crit": ["", -1.0], "hurt": ["", -1.0], "slam": ["", -3.0], "gate_rise": ["headsman_gate", -6.0]}
const MIX_DEAD := {"slam": ["headsman_step", -10.0, true], "rare": null}

var fx = null
var begun_here := false
var room := Rect2()
const YARD_GRIT := ["#93a7ae", "#8a9ea8", "#6c8294", "#60798e", "#46566e"]
var wide := false       # whether his yard is the wide one
## His edge, 0 dead to 8 white; whether stone has broken it and it is not honed yet; when it last broke, and how long he has been dark.
var shine := 8.0
var dark := false
var dark_t := 0.0
var broke_at := -1000.0
var stuck_at := -1000.0
var last := {}          # when each great move last began
var strokes := 0        # strokes since the last great one
var next_in := 1        # and how many he makes before the next
var far_t := 0.0        # how long the hero has been out of his reach
var great := ""
var up := 0.0           # how high he is off the floor (game pixels)
var fallen := false     # the great gallows is down
var heads: Array = []
var bite_said := -9.0
var struck := 0         # blows that have reached him
var _art_was = null
var _dash := 6.0
var _was_at := Vector2.INF
var _held := 0.0         # how long he has walked and got nowhere
var _speed_of_hero := Vector2.ZERO
var _hero_was := Vector2.INF
## (for the checks: how often each move was used and how often it hit)
var used := {}
var landed := {}


## His life in the new fight, by what his table lays on (monster.gd asks as he is made); and by which hero comes: who_comes.gd, one table for all.
const LIFE := 2.2


func begun(m) -> void:
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life


## (monster.gd _take) While his axe is out of his hands, held in wood or on his knees, he takes half as much again from everybody.
const OPEN := ["stuck", "sit", "chase", "claw", "reach", "miss", "home", "under"]
func open_k() -> float:
	return 1.5 if act != null and act["id"] in OPEN else 1.0


static func on() -> bool:
	return HEADSMAN_FIGHT and Anew.HEADSMAN_ANEW


# --- his figure --------------------------------------------------------------------------------------------------------------------------------------

static var _lists = null
static var _mats := {}
static var _points = null


static func lists_of() -> Dictionary:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))
	return _lists


static func figure(m, name: String):
	if not m.mgr._info.has(name):
		m.mgr._info[name] = lists_of()[name]
	return m.mgr.figure_of(name)


## HIS LIGHT IS HIS EDGE: cold and white it lies on him from the side the blade is on, as far as it is sharp (`lit`, 0 to 1); dark, he is dark. And the moon
## has a cold rim along what of him stands toward it: hood, shoulders, hem.
const LIGHT := """
	vec4 c = texelFetch(ink, ivec2(n0, 0), 0);
	ivec2 q = ivec2(floor(UV / TEXTURE_PIXEL_SIZE));
	float l = max(c.r, max(c.g, c.b));
	c.rgb *= mix(0.66, 1.0, lit);
	float k = lit * (1.0 - smoothstep(24.0, 250.0, distance(world, edge)));
	k = floor(k * 6.0 + 0.5) / 6.0;
	// (his red stays red in it: a colour takes less of the cold than what is black or grey)
	float strong = l - min(c.r, min(c.g, c.b));
	// (and steel is lifted within its own tones, or its marks would drown in it)
	c.rgb *= 1.0 + 0.24 * k * smoothstep(0.12, 0.4, l) * (1.0 - smoothstep(0.6, 0.9, l)) * (1.0 - min(0.86, 1.5 * strong));
	c.rgb += vec3(0.60, 0.74, 1.0) * k * (0.055 + 0.36 * l * (1.0 - l) * (1.0 - l)) * (1.0 - min(0.86, 1.5 * strong));
	if (full(q - ivec2(1, 3), cell) && !full(q - ivec2(2, 6), cell)) c.rgb = mix(c.rgb, vec3(0.62, 0.76, 0.98), 0.62);
	else if (full(q - ivec2(2, 6), cell) && !full(q - ivec2(3, 8), cell)) c.rgb = mix(c.rgb, vec3(0.40, 0.52, 0.80), 0.34);
	COLOR = c * tint;
"""
static var _lit: Shader = null


static func lit_shader() -> Shader:
	if _lit == null:
		var code: String = Anew.ink().shader.code
		var last := "	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;"
		assert(code.contains(last))
		code = code.replace("varying vec2 world;", "uniform float lit = 1.0;\nuniform vec2 edge = vec2(0.0);\nuniform vec4 cell = vec4(0.0);\nvarying vec2 world;")
		code = code.replace("void fragment() {", "void fragment() {\n	int n0 = int(texture(TEXTURE, UV).r * 255.0 + 0.5);\n	if (n0 == 0) discard;")
		# (whether he is there at a dot of the sheet; beyond his own picture's edge he is not)
		var light := LIGHT
		for off in ["ivec2(1, 3)", "ivec2(2, 6)", "ivec2(3, 8)"]:
			light = light.replace("full(q - %s, cell)" % off, _full(off))
		code = code.replace(last, light)
		_lit = Shader.new()
		_lit.code = code
	return _lit


static func _full(off: String) -> String:
	return "(all(greaterThanEqual(q - %s, ivec2(cell.xy))) && texelFetch(TEXTURE, q - %s, 0).r > 0.002)" % [off, off]


## His pictures' colours with so much of his edge white.
static func ink(n: int) -> ShaderMaterial:
	if not _mats.has(n):
		var img: Image = (load(DIR + "headsman_fight_ink.png") as Texture2D).get_image()
		if img.is_compressed():
			img.decompress()
		img.convert(Image.FORMAT_RGBA8)
		for i in 8:
			img.set_pixel(1 + i, 0, Color("#fffdf6") if i < n else (Color("#5b5668") if i % 3 else Color("#494456")))
		var q: ShaderMaterial = Anew.ink().duplicate()
		q.shader = lit_shader()
		q.set_shader_parameter("ink", ImageTexture.create_from_image(img))
		q.set_meta("clips", true)
		_mats[n] = q
	return _mats[n]


## (monster.gd _show) The look-up put on what shows him.
func dress(m, sprite: CanvasItem) -> void:
	var q := ink(clampi(int(shine + 0.001), 0, 8))
	sprite.material = q
	# (his axe out of his hands, its light goes with it)
	var e = fx.edge_light() if fx != null else null
	q.set_shader_parameter("lit", shine / 8.0 * dawn() if e != null else 0.0)
	if e != null:
		q.set_shader_parameter("edge", e)
	var t = sprite.get("texture")
	if t is AtlasTexture:
		q.set_shader_parameter("cell", Vector4(t.region.position.x, t.region.position.y, t.region.end.x, t.region.end.y))
	# (his entrance's pictures are a tenth smaller: he comes up to his fight's size as it begins, and is not seen to jump)
	if _clock < 0.7:
		sprite.scale *= lerpf(0.909, 1.0, smoothstep(0.0, 0.7, _clock))


## (his light comes up as his fight begins, not at one stroke)
func dawn() -> float:
	return smoothstep(0.0, 0.8, _clock)


## Where his edge (0) or his left hand (1) is in the picture shown now, screen dots from his floor point; null: he has no axe in it.
func point(m, which: int):
	if _points == null:
		_points = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "headsman_fight_points.json"))
	var s := shown(m)
	var l: String = s.get("list", m._list)
	if not _points.has(l):
		return null
	var side: int = m.art.side_of(m.face.x, m.face.y)[0]
	var row: Array = _points[l][side]
	var n := row.size()
	var i: int = int(s["i"]) if s.has("i") else int(m._anim_t * m.art.fps(l))
	var p: Array = row[i % n if l in ["idle", "walk"] else clampi(i, 0, n - 1)]
	if p.size() == 5:
		return null if which == 0 else Vector2(p[3], p[4])
	return Vector2(p[0], p[1]) if which == 0 else Vector2(p[2], p[3])


## What he may show next, held while he is near (monsters.gd): never more than a few moves of the side he is seen from.
func hold(m) -> void:
	if fx == null and not m.dead and m.is_inside_tree():
		_lay(m)
	if m.art == null or m.art.name != DRAWN:
		Anew.hold(m)
		return
	m.art.keep_ms = 260
	m.art._trimmed = 0
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.dead:
		return
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)
	if act != null:
		for l in {"goto": ["kick"], "spring": ["run", "hone" if act.get("then", "") == "hone" else "run"], "run": ["leap"], "cast": ["chase"], "neck": ["under"]}.get(act["id"], []):
			m.art.want(l, here)
		return
	m.art.want("strokeD" if dark else "stroke", here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if wide and _dash < 0.6:
		m.art.want("spring", here)
	for q in {"leap": ["spring"], "axe": ["cast"], "neck": ["neck"], "heads": ["run"]}.get(great, []):
		m.art.want(q, here)


# --- the beginning of his fight ------------------------------------------------------------------------------------------------------------------------

## His yard's things of the fight (his baskets of heads) stand there from the first he is near, asleep or in his entrance.
func _lay(m) -> void:
	for q in m.mgr.map.rooms:
		if q["kind"] == "boss":
			room = Rect2(q["x"], q["y"], q["w"], q["h"])
	wide = room.size.x > 14.0
	# (the hero's own blows break no star of cracks into its stones and lay no brown oval on them: fx.gd)
	if wide and m.mgr.fx != null:
		m.mgr.fx.stones = PackedColorArray(YARD_GRIT.map(func(c): return Color(c)))
		m.mgr.fx.clean_floor = true
	fx = Fx.new()
	fx.name = "HeadsmanFight"
	fx.boss = m
	fx.h2 = self
	m.mgr.perils.add_child(fx)
	fx.lay(room)


func _begin(m) -> void:
	begun_here = true
	if fx == null:
		_lay(m)
	m.mgr.sfx.mix = MIX.duplicate()
	next_in = 1
	for k in ["heads", "leap", "axe", "neck"]:
		last[k] = -1000.0
	last["heads"] = _clock - KICK["every"] + 7.0
	_grow(m)


func _grow(m) -> void:
	var a = figure(m, DRAWN)
	if a != null and m.art != a:
		_art_was = m.art
		m.art = a
		m._set_list("idle", true)
		if _art_was.lazy:
			_art_was.let_go()


## (his own voices: none as he is struck, none over the hero's blows; monster.gd keeps silent for one who has this)
func hurt_voice(_m, _dmg: float, _crit: bool) -> void:
	pass


## A blow on him is seen where it lands, not all over him.
func flash_k(m) -> float:
	return 0.0 if m.art.name == DRAWN else 1.0


func lift(_m) -> float:
	return up


## (shadows.gd) On the wall and on his way down from it his shadow is not on the ground outside.
func shadowless(m) -> bool:
	return up > 4.0 and room.has_area() and not room.has_point(m.world)


## (sight.gd: a monster is drawn while the hero sees the tile it stands on) On the far wall, on his scaffold and across the yard he is drawn all the same, once his
## fight has begun and the hero is in his yard. Before that, in his entrance, and from outside the yard: as anything is.
func seen_by(m) -> bool:
	var hero = m.mgr.hero
	if begun_here and m.cine == null and hero != null and room.has_area() and room.grow(1.5).has_point(hero.world):
		return true
	var s = m.mgr.main.get("sight") if m.mgr.main != null else null
	if s == null or s.all:
		return true
	var x := floori(m.world.x)
	var y := floori(m.world.y)
	if x < 0 or y < 0 or x >= s.map.w or y >= s.map.h:
		return false
	var i: int = y * s.map.w + x
	return s.visible_now[i] == 1 or (m.dead and s.explored[i] == 1)


## (shadows.gd) In the wide yard the moon throws his own shadow, in the air too (yard_anew.gd): no round blot under him besides.
func lit_by_place() -> bool:
	return wide


## HIS ENTRANCE IS PLAYED IN ITS OWN BODY (boss_cine.gd begin): if his fight had begun before it (woken from afar), he has his fight's, which knows none of the scene's
## movements; he gets the scene's back, and his fight begins again after it.
func for_scene(m) -> void:
	if m.art == null or m.art.name != DRAWN or _art_was == null:
		return
	m.art = _art_was
	_art_was = null
	begun_here = false
	act = null
	up = 0.0
	m._set_list("idle", true)


func aloft(_m) -> bool:
	return up > 4.0 and not wide


## (up in the air and on the wall no blade reaches him; an arrow does not either)
func reachable(_m) -> bool:
	return act == null or not (act["id"] in ["spring", "run"] and not act.has("dart") or (act["id"] == "leap" and act["t"] < LEAP["slam"]))


## (dark, his reach is half: he comes nearer, or he would stand there with the hero just out of it)
func stands_at() -> float:
	return 1.4 if dark else super()


func slack() -> float:
	return 0.4 if dark else super()


func died(m) -> void:
	var was := up
	up = 0.0
	if fx == null:
		return
	if wide and (was > 4.0 or not _walkable(m, m.world)):
		# (struck dead up on his scaffold or in the air: he comes down off it into the open, and dies there, where one sees it)
		var to := _floor_near(m, m.world + (_middle() - m.world).limit_length(3.6))
		up = was
		fx.falls = {"from": m.world, "to": to, "up": was, "t": 0.0}
	elif not _walkable(m, m.world):
		m.world = _floor_near(m, m.world)
	for q in heads:
		if is_instance_valid(q):
			q.h2.quiet = true
	shine = 3.0 if not dark else shine
	act = null
	fx.over()
	snd(m, "end")
	snd_in(m, "coat", 1.15)
	m.mgr.sfx.mix.merge(MIX_DEAD, true)


func snd(m, name: String, more := 0.0) -> void:
	var s: Array = SOUNDS[name]
	m.mgr.sfx.play(s[0], s[1] + more)


## A sound of his `secs` from now.
func snd_in(m, name: String, secs: float) -> void:
	m.get_tree().create_timer(secs, false).timeout.connect(func(): snd(m, name) if is_instance_valid(m) else null)


## (monsters.gd wake) His own voice as he is woken, and no roar; in his entrance the scene has it.
func wake_voice(m) -> void:
	if m.cine == null or not is_instance_valid(m.cine):
		snd(m, "cry")


# --- each moment ------------------------------------------------------------------------------------------------------------------------------------------

func step(m, dt: float, hero) -> void:
	if not begun_here:
		_begin(m)
	if m.struck_t < dt * 1.5 and m.struck_t < 0.05:
		_was_struck(m, hero)
	if _hero_was != Vector2.INF and dt > 0.0:
		_speed_of_hero = _speed_of_hero.lerp(((hero.world - _hero_was) / dt).limit_length(6.0), minf(1.0, dt * 9.0))
	_hero_was = hero.world
	_look_on(m, hero, dt)
	_dash -= dt
	dark_t = dark_t + dt if dark else 0.0
	far_t = far_t + dt if act == null and hero.world.distance_to(m.world) > 4.4 else (0.0 if act == null else far_t)
	# (one the game itself has let go of is gone for him too, or no more would ever come)
	for q in heads:
		if is_instance_valid(q) and not q in m.mgr.list:
			q.queue_free()
	heads = heads.filter(func(q): return is_instance_valid(q) and not q.is_queued_for_deletion() and not q.dead)
	if act == null:
		great = _great(m, hero)
	if m.dead or not hero.alive:
		if act == null:
			super.step(m, dt, hero)
			return
	super.step(m, dt, hero)
	# (walking and getting nowhere, his own scaffold in his way: he springs over it, down before the hero)
	_held = _held + dt if act == null and mode == "walk" and m.world.distance_to(_was_at) < dt * 0.6 else 0.0
	_was_at = m.world
	if _held > 0.35 and hero.alive:
		_held = 0.0
		var to := _floor_near(m, hero.world + (m.world - hero.world).normalized() * 2.4)
		_do(m, "spring", hero, {"then": "", "from": m.world, "to": to, "up0": 0.0, "up1": 0.0, "long": 0.62})
		used["over"] = used.get("over", 0) + 1
		_look(m, to - m.world)
		snd(m, "up")


## THE PICTURE OF HIS FIGHT is held between the hero and the middle of the yard, a quarter closer, and high enough that the yard fills it and not the outside
## of its walls; the hero never nearer its lower edge than LOW dots (his buttons lie there).
const NEARER := 1.25
const LOW := 86.0
## (the wide yard: near while the two are near, and further off as they part)
const NEARER_WIDE := [1.25, 1.0]
func _look_on(m, hero, dt: float) -> void:
	if hero.scene_on or not hero.alive or not room.grow(0.6).has_point(hero.world) or not hero.is_inside_tree():
		return
	var mid := Iso.to_screen(room.get_center().x, room.get_center().y)
	var near: float = lerpf(NEARER_WIDE[0], NEARER_WIDE[1], smoothstep(4.0, 11.0, hero.world.distance_to(m.world))) if wide else NEARER
	var see: Vector2 = hero.get_viewport_rect().size / near
	var at: Vector2 = hero.position
	var c := Vector2(lerpf(at.x, mid.x, 0.6), lerpf(at.y, mid.y, 0.75) - 150.0)
	if wide:
		# (between the hero and him, drawn a little to the middle; on his way up to the wall it goes there before him; and never is his head out of it, nor the hero under his own buttons)
		var spot: Vector2 = m.world
		var high := up
		if act != null and act["id"] == "spring":
			spot = act["to"]
			high = maxf(up, act["up1"])
		var head := Iso.to_screen(spot.x, spot.y) - Vector2(0, high * 2.0 + 168.0)
		var V: Vector2 = hero.get_viewport_rect().size
		near = clampf((V.y - LOW - 62.0) / maxf(1.0, at.y - head.y), 0.78, near)
		see = V / near
		c = at.lerp(head + Vector2(0, 108.0), 0.5).lerp(mid, 0.2) - Vector2(0, 14)
		c.y = minf(c.y, head.y - 58.0 / near + see.y * 0.5)
	c.x = clampf(c.x, at.x - see.x * 0.5 + 130.0, at.x + see.x * 0.5 - 130.0)
	c.y = clampf(c.y, at.y - see.y * 0.5 + LOW / near, at.y + see.y * 0.5 - 70.0)
	# (he is dead and the way down has opened: it is shown, the hero with it)
	if wide and m.dead and m._dead_for > 1.5 and m.mgr.main != null:
		var S = m.mgr.main.get("_stairs")
		if S != null and int(S.opened) >= 0:
			var q: Dictionary = m.mgr.map.stairs[S.opened]
			var way := Iso.to_screen(float(q["x"]) + 1.2, float(q["y"]) + 0.6)
			c = (at + way + Iso.to_screen(m.world.x, m.world.y)) / 3.0
			near = 1.0
			see = hero.get_viewport_rect().size
			c.y = clampf(c.y, maxf(at.y, way.y) - see.y * 0.5 + LOW + 34.0, minf(at.y, way.y) + see.y * 0.5 - 90.0)
	hero.look_want = c - at + Vector2(0, 24)
	hero.look_zoom_want = near


func _ready_for(id: String, every: float) -> bool:
	return _clock - float(last[id]) >= maxf(every, AGAIN)


## The great move he means to make next ("" none is ready).
func _great(m, hero) -> String:
	if dark:
		return "hone" if dark_t >= DARK_FOR else ""
	var far: bool = hero.world.distance_to(m.world) > 4.4
	if strokes < next_in and not (far and far_t > 0.7):
		return ""
	var best := ""
	var oldest := INF
	var low: bool = m.life <= m.max_life * 0.5
	for q in [["neck", NECK["every"], low], ["axe", AXE["every"], low], ["leap", LEAP["every"], true], ["heads", KICK["every"], heads.is_empty()]]:
		if q[2] and _ready_for(q[0], q[1]):
			# (the one longest unused; before his own gallows he cannot help himself)
			var at: float = float(last[q[0]]) - (500.0 if q[0] == "neck" and not fallen and _by_gallows(m.world) else 0.0)
			if at < oldest:
				oldest = at
				best = q[0]
	return best


func _by_gallows(at: Vector2) -> bool:
	return fx != null and fx.has_gallows and at.x < room.position.x + GALLOWS["deep"] and absf(at.y - fx.gallows_y) < GALLOWS["half"]


## (headsman.gd asks for a number: 0 the stroke, 1 a dart, 2 the great move that is ready)
func _pick(m, dist: float, los: bool, hero) -> int:
	if not los:
		return -1
	if great != "":
		return 2
	var s: Dictionary = STROKE_D if dark else STROKE
	if dist <= float(s["reach"]) - 0.35:
		if _dash <= 0.0 and strokes > 0 and (wide or dist < 3.4):
			return 1
		return 0
	# (out of his reach in the wide yard: he is there in one dart)
	return 1 if wide and not dark and _dash <= 0.0 and dist < 10.0 else -1


func _start(m, i: int, hero, _bound_ok := true) -> void:
	match i:
		0:
			strokes += 1
			_do(m, "strokeD" if dark else "stroke", hero)
		1:
			if wide:
				_dart(m, hero)
				return
			var to: Vector2 = hero.world - m.world
			var f := to.normalized()
			var ways := [1, -1] if randf() < 0.5 else [-1, 1]
			for w in ways:
				if _walkable(m, beside(m.world, f, 1, 0.0, 1.5 * w)) and _walkable(m, beside(m.world, f, 1, 0.0, 0.8 * w)):
					_dash = DASH_EVERY * randf_range(0.85, 1.2)
					_do(m, "dashL" if w > 0 else "dashR", hero)
					return
			_dash = 2.0
			_start(m, 0, hero)
		_:
			var id := great
			great = ""
			strokes = 0
			next_in = 1 + randi() % 2
			last[id] = _clock
			match id:
				"heads":
					_do(m, "goto", hero, {"then": "kick", "to": _basket(m, hero), "pace": KICK["run"]})
					act["flow"] = m.mgr.flow_to(act["to"])
				"leap":
					_up_on_wall(m, hero)
				"axe":
					_do(m, "cast", hero)
				"neck":
					_do(m, "neck", hero)
				"hone":
					_do(m, "spring", hero, {"then": "hone", "from": m.world, "to": fx.block_at, "up0": up, "up1": DECK_UP, "long": 0.55})
					_look(m, act["to"] - m.world)
					snd(m, "up")


## HE DARTS: to a place five to seven tiles off from which his stroke reaches the hero, past him if he may, over open floor all the way.
func _dart(m, hero) -> void:
	var h: Vector2 = hero.world + (_speed_of_hero * 0.3).limit_length(1.2)
	var best := Vector2.INF
	var least := INF
	for i in 20:
		var a := Vector2.from_angle(i * TAU / 20.0 + randf() * 0.2)
		for far in [5.2, 6.0, 6.8]:
			var to: Vector2 = m.world + a * far
			if not room.grow(-1.2).has_point(to) or not m.mgr.clear(to.x, to.y, 0.5) or not m.mgr.clear(m.world.x + a.x * far * 0.5, m.world.y + a.y * far * 0.5, 0.3):
				continue
			var cost: float = absf(to.distance_to(h) - 2.7) * 2.0 + to.distance_to(room.get_center()) * 0.12 + randf() * 0.5
			if cost < least:
				least = cost
				best = to
	if best == Vector2.INF:
		_dash = 1.0
		if hero.world.distance_to(m.world) < 4.0:
			_start(m, 0, hero)
		return
	_dash = float(DART["every"]) * randf_range(0.85, 1.25)
	_do(m, "spring", hero, {"then": "", "dart": true, "from": m.world, "to": best, "up0": 0.0, "up1": 0.0, "long": float(DART["crouch"]) + float(DART["fly"])})
	used["dart"] = used.get("dart", 0) + 1
	_look(m, best - m.world)
	snd(m, "up", -3.0)


## Move `id` begun, turned to the hero.
func _do(m, id: String, hero, more := {}) -> void:
	var to: Vector2 = hero.world - m.world
	_look(m, to)
	act = {"i": 0, "id": id, "t": 0.0, "hand": 1, "hit": {}}
	act.merge(more, true)
	m.state = "act"
	used[id] = used.get(id, 0) + 1
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	var line: String = {"stroke": "Hold still.", "kick": "Heads will roll.", "hone": "", "leap": "The block awaits.", "neck": "Hold still."}.get(id, "")
	if line != "" and _clock - _last_call >= (24.0 if id == "stroke" else CALL_GAP):
		_last_call = _clock
		m.call_line(line, SAY_FOR)
	# (HOLD STILL: the clouds tear, and the moon falls through on the two of them)
	if line == "Hold still." and fx != null and (id == "neck" or _last_call == _clock):
		fx.tear((m.world + hero.world) * 0.5, 1.6 if id == "neck" else 1.35)


func _look(m, to: Vector2) -> void:
	if to.length() > 0.02:
		m.face = to.normalized()


## Over: he stands, and goes on `wait` seconds later.
func _stand(m, wait: float) -> void:
	act = null
	up = 0.0
	m.state = "chase"
	_to("stand")
	m._cd = wait * (1.35 if dark else 1.0)
	m._set_list("idle", true)


## What his figure shows in each move: its list and picture.
func shown(m) -> Dictionary:
	if m.art.name != DRAWN:
		return super.shown(m)
	if act == null or m.dead:
		return super.shown(m)
	var t: float = act["t"]
	var id: String = act["id"]
	var l: String = {"goto": "run", "sit": "hone"}.get(id, id)
	if id == "home":
		l = "chase"
	elif id == "stuck":
		l = "haul"
	var n: int = m.art.count(0, l)
	var i := int(t * m.art.fps(l))
	# (a dart: straight into the crouch, and flat out)
	if act.has("dart"):
		i = 2 + int(t / float(DART["crouch"]) * 4.0) if t < DART["crouch"] else 6 + int((t - float(DART["crouch"])) * 16.0)
	return {"list": l, "i": i % n if l in ["run", "chase", "haul", "hone", "bit", "reach"] else mini(i, n - 1)}


func _step_act(m, dt: float, hero) -> void:
	var t0: float = act["t"]
	# (dark, his strokes come a sixth slower)
	var rate := 0.86 if dark and act["id"] == "strokeD" else 1.0
	act["t"] = t0 + dt * rate
	var t: float = act["t"]
	var at := func(T: float) -> bool: return t0 < T and t >= T
	call("_on_" + str({"strokeD": "stroke", "dashL": "dash", "dashR": "dash"}.get(act["id"], act["id"])), m, dt, t, at, hero)


## A share of his roll done to the hero by move `id`, once a move. Whether it reached him.
func _strike(m, hero, id: String, mult: float, once := "") -> bool:
	if act != null and once == "" and act["hit"].has(id):
		return false
	if act != null and once == "":
		act["hit"][id] = true
	if not hero.alive:
		return false
	var safe: bool = hero._invuln > 0.0
	m.twice_act(hero, mult)
	m.fear_move = id
	m.harm_hero(hero, m._roll() * mult)
	m.fear_move = ""
	if not safe:
		landed[id] = landed.get(id, 0) + 1
	return not safe


# --- THE STROKE ----------------------------------------------------------------------------------------------------------------------------------------------

func _on_stroke(m, _dt: float, t: float, at: Callable, hero) -> void:
	var s: Dictionary = STROKE_D if act["id"] == "strokeD" else STROKE
	if t < s["lock"]:
		_look(m, hero.world + _speed_of_hero * 0.16 - m.world)
	if at.call(float(s["blow"]) - 0.14):
		snd(m, "stroke")
	if t >= float(s["blow"]) - 0.03 and t <= s["done"] and not act["hit"].has("stroke"):
		# (the blade comes down before him, then goes on through to his left: what it strikes is where it is)
		var rel := from_figure(m.world, m.face, 1, hero.world)
		var b: float = float(s["through"]) * clampf((t - float(s["blow"])) / (float(s["done"]) - float(s["blow"])), 0.0, 1.0)
		var bearing := atan2(rel.y, rel.x)
		if rel.length() <= float(s["reach"]) and bearing <= b + float(s["half"]) and bearing >= maxf(-float(s["half"]), b - float(s["half"]) * 1.6):
			_strike(m, hero, "stroke", s["dmg"])
	if at.call(s["blow"]):
		var e := beside(m.world, m.face, 1, s["edge"], 0.0)
		hero.kick(3.0)
		fx.cut(e, m.face, 1.0 if not dark else 0.0)
		act["edge"] = e
		if fx.wood_at(e, 0.35) and _clock - stuck_at > 12.0:
			act["wood"] = true
	if act.has("edge") and t >= float(s["done"]):
		var hit: bool = act["hit"].has("stroke")
		var e: Vector2 = act["edge"]
		act.erase("edge")
		if act.has("wood"):
			_stick(m, e)
			return
		if not hit and not dark:
			shine = maxf(1.0, shine - FADES)
			if shine <= 1.0:
				_stone(m, e)
	if t >= s["long"]:
		if not _inward(m, hero):
			_stand(m, 0.3)


## His edge has met stone: broken, if it has been white long enough.
func _stone(m, at: Vector2) -> void:
	if dark or _clock - broke_at < BREAK_EVERY or _clock < 5.0:
		return
	broke_at = _clock
	dark = true
	dark_t = 0.0
	shine = 0.0
	fx.broken(at)
	# (heard after the blow, not in it)
	snd_in(m, "break", 0.29)


## His edge is in wood: he hauls at it.
func _stick(m, at: Vector2) -> void:
	stuck_at = _clock
	var hit: Dictionary = act["hit"]
	act = {"i": 0, "id": "stuck", "t": 0.0, "hand": 1, "hit": hit}
	used["stuck"] = used.get("stuck", 0) + 1
	fx.splinters(at)
	snd(m, "wood")


func _on_stuck(m, _dt: float, t: float, _at: Callable, _hero) -> void:
	if t >= LEAP["stuck"]:
		fx.splinters(beside(m.world, m.face, 1, 2.6, 0.0), 0.5)
		_stand(m, 0.15)


func _on_dash(m, _dt: float, t: float, at: Callable, hero) -> void:
	if at.call(0.06):
		snd(m, "up", -5.0)
	if t >= 0.5:
		var p := beside(m.world, m.face, 1, 0.0, 1.5 if act["id"] == "dashL" else -1.5)
		if _walkable(m, p):
			m.world = p
		_stand(m, 0.0)
		if hero.alive and m.sees_hero(hero) and hero.world.distance_to(m.world) < 3.6:
			_start(m, 0, hero)


# --- HEADS WILL ROLL ----------------------------------------------------------------------------------------------------------------------------------------------

## Where he stands to kick the nearer of his baskets.
func _basket(m, _hero) -> Vector2:
	# (one that still stands, if there is one)
	var there: Array = fx.baskets.filter(func(b): return b["tip"] == 0)
	if there.is_empty():
		there = fx.baskets
	var best: Vector2 = there[0]["stand"]
	for q in there:
		if (q["stand"] as Vector2).distance_to(m.world) < best.distance_to(m.world):
			best = q["stand"]
	return best


## He runs somewhere over the floor.
func _on_goto(m, dt: float, t: float, _at: Callable, hero) -> void:
	var to: Vector2 = act["to"]
	var d: Vector2 = to - m.world
	if d.length() < 0.3 or t > float(KICK["most"]) + 0.6:
		if d.length() < 1.2:
			m.world = to
			if str(act["then"]) == "":
				_stand(m, 0.0)
				return
			_do(m, str(act["then"]), hero, {"of": to})
		else:
			_stand(m, 0.0)
		return
	var way: Vector2 = d.normalized() if d.length() < 2.0 else m.mgr.flow_dir(m.world, act["flow"])
	_go_over(m, way if way != Vector2.ZERO else d.normalized(), float(act["pace"]) * dt)


func _go_over(m, way: Vector2, far: float) -> void:
	_look(m, way)
	var s := way * far
	if m.mgr.clear(m.world.x + s.x, m.world.y, 0.3):
		m.world.x += s.x
	if m.mgr.clear(m.world.x, m.world.y + s.y, 0.3):
		m.world.y += s.y


func _on_kick(m, _dt: float, t: float, at: Callable, hero) -> void:
	var bk: Dictionary = fx.basket_by(act["of"])
	if t < KICK["at"]:
		_look(m, bk["at"] - m.world)
	if at.call(KICK["at"]):
		snd(m, "kick")
		hero.kick(2.0)
		bk["tip"] = 1
		bk["t"] = _clock
		bk["node"].queue_redraw()
		for i in int(HEADS["n"]):
			var a := TAU * i / float(HEADS["n"]) + randf_range(-0.4, 0.4)
			var land := _floor_near(m, hero.world + Vector2.from_angle(a) * randf_range(1.6, 2.6))
			var q = Head.make(m, bk["at"], land, 0.42 + 0.09 * i, i)
			if q != null:
				heads.append(q)
	if t >= KICK["long"]:
		_stand(m, 0.05)


## One of his heads, struck, has flown into him.
func bitten(m) -> void:
	used["bitten"] = used.get("bitten", 0) + 1
	if act != null and not (act["id"] in ["stroke", "strokeD", "goto", "kick", "dashL", "dashR", "neck"]):
		return
	if act != null and act["id"] == "neck" and act["t"] > 0.9:
		return
	fx.let_go_light()
	act = {"i": 0, "id": "bit", "t": 0.0, "hand": 1, "hit": {}}
	m.state = "act"
	snd(m, "bitten")


func _on_bit(m, _dt: float, t: float, _at: Callable, _hero) -> void:
	if t >= BIT:
		fx.shaken(m.world)
		_stand(m, 0.1)


# --- FROM THE WALL --------------------------------------------------------------------------------------------------------------------------------------------------

## The two walls he runs on are those between the yard and the eye: along x at `wall_y`, along y at `wall_x`.
func _up_on_wall(m, hero) -> void:
	if wide:
		_along_far_wall(m, hero)
		return
	var wx := room.end.x + 0.5
	var wy := room.end.y + 0.5
	var h: Vector2 = hero.world
	var on_y: bool = absf(wy - h.y) < absf(wx - h.x)
	var far: float = float(LEAP["run"]) * float(LEAP["pace"])
	var a := room.position + Vector2(1.0, 1.0)
	var b := room.end - Vector2(0.8, 0.8)
	# (he comes up on the wall so that his run ends abreast of the hero)
	var here: float = h.x if on_y else h.y
	var lo: float = a.x if on_y else a.y
	var hi: float = b.x if on_y else b.y
	var way := 1.0 if (here - far >= lo or here - lo > hi - here) else -1.0
	var start := clampf(here - way * far, lo, hi)
	var from := Vector2(start, wy) if on_y else Vector2(wx, start)
	_do(m, "spring", hero, {"then": "run", "from": m.world, "to": from, "up0": 0.0, "up1": WALL_UP, "long": LEAP["up"], "way": Vector2(way, 0) if on_y else Vector2(0, way)})
	used["leap"] = used.get("leap", 0) + 1
	_look(m, from - m.world)
	snd(m, "up")


## THE WHOLE OF THE FAR WALL: up at that end of it from which the run to the hero is the longer, and along it, behind his ropes, till he is abreast of him.
func _along_far_wall(m, hero) -> void:
	var x := room.position.x - float(WALL["off"])
	var lo := room.position.y + 0.9
	var hi := room.end.y - 0.7
	var y: float = clampf(hero.world.y, lo, hi)
	var way := 1.0 if y - lo >= hi - y else -1.0
	var start := lo if way > 0.0 else hi
	var far := maxf(absf(y - start), float(WALL["least"]))
	var from := Vector2(x, start)
	_do(m, "spring", hero, {"then": "run", "from": m.world, "to": from, "up0": 0.0, "up1": WALL["up"], "long": 0.55 + 0.022 * m.world.distance_to(from), "way": Vector2(0, way), "far": far})
	used["leap"] = used.get("leap", 0) + 1
	_look(m, from - m.world)
	snd(m, "up")


## A bound through the air, from `from` to `to`.
func _on_spring(m, _dt: float, t: float, _at: Callable, hero) -> void:
	var L: float = act["long"]
	var off: float = DART["crouch"] if act.has("dart") else 0.2
	var k := clampf((t - off) / (L - off), 0.0, 1.0)
	m.world = (act["from"] as Vector2).lerp(act["to"], k)
	up = lerpf(act["up0"], act["up1"], k) + (float(DART["high"]) if act.has("dart") else 34.0) * 4.0 * k * (1.0 - k)
	if act.has("dart") and t >= off and not act.has("gone"):
		act["gone"] = true
		fx.dust(m.world, (act["to"] as Vector2) - m.world)
	if t >= L and act.has("dart"):
		fx.dust(m.world, (act["from"] as Vector2) - m.world)
		_stand(m, 0.0)
		if hero.alive and m.sees_hero(hero) and hero.world.distance_to(m.world) < 3.9:
			_start(m, 0, hero)
		return
	if t >= L:
		var then: String = act["then"]
		var way: Vector2 = act.get("way", Vector2.ZERO)
		var top: float = act["up1"]
		if then == "run":
			act = {"i": 0, "id": "run", "t": 0.0, "hand": 1, "hit": {}, "way": way, "secs": float(act["far"]) / float(WALL["pace"]) if act.has("far") else float(LEAP["run"])}
			_look(m, way)
		elif then == "hone":
			act = {"i": 0, "id": "sit", "t": 0.0, "hand": 1, "hit": {}, "n": 0}
			m.face = Vector2(1, 1).normalized()
			used["hone"] = used.get("hone", 0) + 1
		else:
			_stand(m, 0.0)
			if then == "strike" and hero.alive:
				_start(m, 0, hero)
			return
		up = top


func _on_run(m, dt: float, t: float, _at: Callable, hero) -> void:
	var way: Vector2 = act["way"]
	m.world += way * float(WALL["pace"] if wide else LEAP["pace"]) * dt
	m.world.x = room.position.x - float(WALL["off"]) if wide else clampf(m.world.x, room.position.x + 0.8, room.end.x + 0.5)
	m.world.y = clampf(m.world.y, room.position.y + 0.8, room.end.y + 0.5)
	# (`warn`: 0.8 s before he lands: a moment before he leaves the wall)
	if t >= float(act["secs"]) - 0.14 and not act.has("spot"):
		act["spot"] = _spot(m, hero)
		fx.line_on(act["spot"][0], act["spot"][1], 0.8)
	if t >= act["secs"]:
		var s: Array = act["spot"]
		_do(m, "leap", hero, {"spot": s, "from": m.world})
		used["leap"] -= 1
		up = _wall_up()
		snd(m, "leap")


func _wall_up() -> float:
	return WALL["up"] if wide else WALL_UP


## Where his edge will land and the way it lies: ahead of the way the hero goes; and from which side, so that he lands on floor.
func _spot(m, hero) -> Array:
	var aim: Vector2 = hero.world + (_speed_of_hero * float(LEAP["lead"])).limit_length(1.9)
	if not _walkable(m, aim):
		aim = hero.world
	var d: Vector2 = aim - m.world
	var f: Vector2 = d.normalized() if d.length() > 0.1 else Vector2(-1, -1).normalized()
	# (wood near by takes the edge)
	var w = fx.wood_near(aim, 0.85)
	if w != null:
		aim = w
	var best := f
	var least := INF
	for turn in [0.0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.0]:
		var g: Vector2 = f.rotated(turn)
		var land: Vector2 = aim - g * float(LEAP["fwd"])
		if _walkable(m, land):
			var cost: float = absf(turn) * 1.2 + land.distance_to(_middle())
			if cost < least:
				least = cost
				best = g
	return [aim, best]


func _on_leap(m, _dt: float, t: float, at: Callable, hero) -> void:
	var s: Array = act["spot"]
	# (the line goes with the hero for the first of it, then lies still)
	if t < LEAP["lock"]:
		s = _spot(m, hero)
		if (s[0] as Vector2).distance_to(act["spot"][0]) < 2.0:
			act["spot"] = [(act["spot"][0] as Vector2).lerp(s[0], 0.34), ((act["spot"][1] as Vector2).lerp(s[1], 0.25)).normalized()]
		fx.line_move(act["spot"][0], act["spot"][1])
		s = act["spot"]
	var land: Vector2 = s[0] - (s[1] as Vector2) * float(LEAP["fwd"])
	if t < LEAP["slam"]:
		_look(m, s[0] - m.world if (s[0] - m.world).length() > 1.0 else s[1])
		var k := clampf(t / float(LEAP["slam"]), 0.0, 1.0)
		m.world = (act["from"] as Vector2).lerp(land, k)
		up = _wall_up() * (1.0 - k) + 52.0 * 4.0 * k * (1.0 - k) * 0.8
	if at.call(LEAP["slam"]):
		m.face = s[1]
		m.world = land if _walkable(m, land) else _floor_near(m, land)
		up = 0.0
		var a: Vector2 = s[0] - (s[1] as Vector2) * float(LEAP["half"])
		var b: Vector2 = s[0] + (s[1] as Vector2) * float(LEAP["half"])
		var d: float = hero.world.distance_to(Geometry2D.get_closest_point_to_segment(hero.world, a, b))
		if d <= float(LEAP["reach"]) + HERO_R * 0.5:
			if _strike(m, hero, "leap", LEAP["dmg"]):
				var way: Vector2 = hero.world - s[0]
				hero.knock(way.normalized() if way.length() > 0.05 else s[1], 1.1)
		fx.line_off()
		hero.kick(7.0)
		if fx.wood_at(s[0], 0.3):
			fx.slam(s[0], s[1], false, false)
			_stick(m, s[0])
			return
		fx.slam(s[0], s[1], not dark, true)
		snd(m, "land")
		_stone(m, s[0])
	if t >= LEAP["long"]:
		if not _inward(m, hero):
			_stand(m, 0.12)


## HE DRAWS THE FIGHT INTO THE YARD: by the near walls after a stroke or a leap, he strides off toward the open floor before his scaffold.
func _middle() -> Vector2:
	if wide:
		return room.get_center()
	return fx.scaffold + Vector2(-2.6, 2.0)


func _inward(m, hero) -> bool:
	if not hero.alive or (room.grow(-2.6).has_point(m.world) if wide else m.world.y < room.end.y - 3.6 and m.world.x < room.end.x - 3.6):
		return false
	var to := _floor_near(m, m.world + (_middle() - m.world).limit_length(3.4))
	if to.distance_to(m.world) < 1.2:
		return false
	_do(m, "goto", hero, {"then": "", "to": to, "pace": 5.6})
	act["flow"] = m.mgr.flow_to(to)
	used["inward"] = used.get("inward", 0) + 1
	return true


# --- HE HONES ----------------------------------------------------------------------------------------------------------------------------------------------------------

func _on_sit(m, dt: float, t: float, _at: Callable, hero) -> void:
	up = DECK_UP
	m.world = fx.block_at
	shine = minf(8.0, shine + 8.0 * dt / float(HONE["full"]))
	if not act.has("struck"):
		act["struck"] = struck
	var stung: bool = struck - int(act["struck"]) >= int(HONE["blows"])
	var n := floori(t)
	if n != int(act["n"]):
		act["n"] = n
		snd(m, "hone")
	if shine >= 8.0 or t >= HONE["most"] or stung:
		shine = 8.0
		dark = false
		broke_at = _clock
		snd(m, "white")
		fx.whitened()
		# (up at once: down before the hero)
		var to := _floor_near(m, hero.world + (m.world - hero.world).normalized() * 2.6)
		act = {"i": 0, "id": "spring", "t": 0.12, "hand": 1, "hit": {}, "then": "strike" if stung else "", "from": m.world, "to": to, "up0": DECK_UP, "up1": 0.0, "long": 0.5}
		_look(m, to - m.world)
		strokes = 0


# --- THE AXE GOES ROUND ----------------------------------------------------------------------------------------------------------------------------------------------

func _on_cast(m, _dt: float, t: float, at: Callable, hero) -> void:
	if t < 0.4:
		_look(m, hero.world - m.world)
	if at.call(float(AXE["cast"]) - 0.05):
		snd(m, "cast")
	if at.call(AXE["cast"]):
		fx.throw_axe(m.world + m.face * 1.6, room, AXE["round"], m.face)
	if t >= 0.74:
		act = {"i": 0, "id": "chase", "t": 0.0, "hand": 1, "hit": {}, "claw": 0.25}


## (the thrown axe on its way: fx has it; what it meets)
func _axe_hits(m, hero) -> void:
	if fx.axe.is_empty() or fx.axe["how"] != "round":
		return
	var p: Vector2 = fx.axe["at"]
	if hero.alive and p.distance_to(hero.world) < float(AXE["r"]) and _clock - float(fx.axe.get("cut", -9.0)) > 1.0:
		fx.axe["cut"] = _clock
		_strike(m, hero, "axe", AXE["dmg"], "axe")
	fx.axe["home"] = m.world + m.face * 0.6
	# (it goes with him till a quarter of a second before it is there)
	if float(fx.axe["t"]) < float(AXE["round"]) * 0.8 or not fx.axe.has("by"):
		fx.axe["by"] = hero.world


func _on_chase(m, dt: float, t: float, _at: Callable, hero) -> void:
	_axe_hits(m, hero)
	var d: Vector2 = hero.world - m.world
	act["claw"] = float(act["claw"]) - dt
	if fx.axe.is_empty() or float(fx.axe["t"]) >= float(AXE["round"]) - float(AXE["reach"]):
		if not fx.axe.is_empty():
			act = {"i": 0, "id": "reach", "t": 0.0, "hand": 1, "hit": {}, "struck": struck}
			_look(m, fx.axe["at"] - m.world)
			return
		_stand(m, 0.0)
		return
	if d.length() < float(AXE["clawReach"]) - 0.2 and float(act["claw"]) <= 0.0 and float(fx.axe["t"]) < float(AXE["round"]) - float(AXE["reach"]) - 0.55:
		act = {"i": 0, "id": "claw", "t": 0.0, "hand": 1, "hit": {}}
		used["claw"] = used.get("claw", 0) + 1
		_look(m, d)
		return
	if d.length() > 1.1:
		_go_over(m, d.normalized() if d.length() < 2.5 and m.sees_hero(hero) else m.mgr.flow_dir(m.world), float(AXE["chase"]) * m.slow() * dt)
	else:
		_look(m, d)


func _on_claw(m, _dt: float, t: float, at: Callable, hero) -> void:
	_axe_hits(m, hero)
	if t < 0.3:
		_look(m, hero.world - m.world)
	if at.call(float(AXE["clawAt"]) - 0.06):
		snd(m, "claw")
	if at.call(AXE["clawAt"]):
		var rel := from_figure(m.world, m.face, 1, hero.world)
		if rel.length() <= float(AXE["clawReach"]) + 0.3 and absf(atan2(rel.y, rel.x)) < 0.95:
			_strike(m, hero, "claw", AXE["claw"])
	if t >= 0.62:
		act = {"i": 0, "id": "chase", "t": 0.0, "hand": 1, "hit": {}, "claw": AXE["clawEvery"]}


## His hand is up for it: a blow now, and he misses.
func _on_reach(m, _dt: float, _t: float, _at: Callable, hero) -> void:
	_axe_hits(m, hero)
	if fx.axe.is_empty():
		_stand(m, 0.0)
		return
	_look(m, fx.axe["at"] - m.world if fx.axe["at"].distance_to(m.world) > 0.8 else m.face)
	if struck != int(act["struck"]):
		used["missed"] = used.get("missed", 0) + 1
		fx.axe_past()
		snd(m, "miss")
		act = {"i": 0, "id": "miss", "t": 0.0, "hand": 1, "hit": {}}
		return
	if float(fx.axe["t"]) >= float(AXE["round"]):
		fx.axe = {}
		snd(m, "catch")
		act = {"i": 0, "id": "caught", "t": 0.0, "hand": 1, "hit": {}}


func _on_caught(m, _dt: float, t: float, _at: Callable, _hero) -> void:
	if t >= 0.4:
		_stand(m, 0.1)


func _on_miss(m, _dt: float, t: float, at: Callable, _hero) -> void:
	if at.call(0.35):
		snd(m, "spit")
	if t >= 0.8:
		act = {"i": 0, "id": "home", "t": 0.0, "hand": 1, "hit": {}, "to": fx.post_stand, "flow": m.mgr.flow_to(fx.post_stand)}


## He runs for it where it stands in the gallows' post.
func _on_home(m, dt: float, t: float, _at: Callable, _hero) -> void:
	var d: Vector2 = (act["to"] as Vector2) - m.world
	# (heard a fifth of a second before it is out)
	if d.length() < 0.35 + float(AXE["fetch"]) * 0.2 and not act.has("torn"):
		act["torn"] = true
		snd(m, "tear")
	if d.length() < 0.35 or t > 3.4:
		_look(m, fx.post - m.world)
		fx.axe = {}
		fx.splinters(fx.post, 0.6)
		if not act.has("torn"):
			snd(m, "tear")
		act = {"i": 0, "id": "caught", "t": 0.0, "hand": 1, "hit": {}}
		return
	var way: Vector2 = d.normalized() if d.length() < 1.8 else m.mgr.flow_dir(m.world, act["flow"])
	_go_over(m, way if way != Vector2.ZERO else d.normalized(), float(AXE["fetch"]) * m.slow() * dt)


# --- AT THE HEIGHT OF YOUR NECK ----------------------------------------------------------------------------------------------------------------------------------------

func _on_neck(m, dt: float, t: float, at: Callable, hero) -> void:
	if t < NECK["lock"]:
		_look(m, hero.world - m.world)
	fx.thread(clampf(t / float(NECK["from"]), 0.0, 1.0) if t < NECK["to"] else 0.0)
	if at.call(float(NECK["from"]) - 0.6):
		snd(m, "cry")
	if at.call(float(NECK["from"]) - 0.47):
		snd(m, "neck")
	if t >= NECK["from"] and t <= NECK["to"] and not act["hit"].has("neck"):
		# (from his right round before him to far behind his left: it strikes as it passes; right behind him it does not come)
		var rel := from_figure(m.world, m.face, 1, hero.world)
		var b := lerpf(-1.7, 2.5, (t - float(NECK["from"])) / (float(NECK["to"]) - float(NECK["from"])))
		if atan2(rel.y, rel.x) <= b:
			act["hit"]["neck"] = true
			if b - atan2(rel.y, rel.x) < 0.9 and rel.length() <= NECK["far"] and room.grow(1.0).has_point(hero.world):
				if _under_it(hero):
					used["neck under"] = used.get("neck under", 0) + 1
				else:
					_strike(m, hero, "neck", NECK["dmg"], "neck")
	if at.call(1.08):
		hero.kick(4.0)
		fx.swept(m.world)
		if not fallen and _by_gallows(m.world):
			fallen = true
			fx.fell_gallows()
			act["gallows"] = true
	# (his own swing carries him round, in under it)
	var there: float = GALLOWS["under"] if wide else 3.8
	if act.has("gallows") and (m.world.x > room.position.x + there or wide):
		var p := Vector2(move_toward(m.world.x, room.position.x + there, (4.4 if wide else 2.6) * dt), m.world.y)
		if _walkable(m, p):
			m.world = p
	if act.has("gallows") and at.call(1.2):
		snd(m, "gallows")
	if act.has("gallows") and t >= 1.08 + 0.52:
		used["gallows"] = 1
		fx.gallows_down()
		hero.kick(9.0)
		m.damage(maxf(1.0, m.max_life * float(GALLOWS["share"])), "phys", false, true)
		if m.dead:
			return
		act = {"i": 0, "id": "under", "t": 0.0, "hand": 1, "hit": {}}
		fx.axe = {"how": "lies", "at": m.world + m.face.rotated(0.9) * 1.7, "t": 0.0}
		return
	if t >= NECK["long"] and not act.has("gallows"):
		_stand(m, 0.12)


## Whether a dodge of his carries him under the stroke now.
static func _under_it(hero) -> bool:
	return hero._act == "lunge" or hero._invuln > 0.0 or (hero.roll != null and hero.roll.active())


func _on_under(m, _dt: float, t: float, at: Callable, _hero) -> void:
	if at.call(0.35):
		snd(m, "pain")
	if t >= GALLOWS["secs"]:
		fx.axe = {}
		snd(m, "catch")
		act = {"i": 0, "id": "caught", "t": 0.0, "hand": 1, "hit": {}}


# --- struck ----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _was_struck(m, hero) -> void:
	struck += 1
	if fx != null:
		fx.hit_at(m, hero.world)
	if act != null and act["id"] == "sit":
		shine = maxf(0.0, shine - 8.0 * float(HONE["back"]) / float(HONE["full"]))


## The nearest floor to a place on which he can stand.
func _floor_near(m, at: Vector2) -> Vector2:
	var p := at.clamp(room.position + Vector2(0.6, 0.6), room.end - Vector2(0.6, 0.6)) if room.has_area() else at
	for r in 16:
		for a in 12:
			var q := p + Vector2.from_angle(a * TAU / 12.0) * r * 0.35
			if _walkable(m, q) and m.mgr.clear(q.x, q.y, 0.3) and (not room.has_area() or room.has_point(q)):
				return q
	return at
