## THE MIST WOLF PAINTED ANEW (floor 9's side boss): the switch, its pictures, its list of colours. OFF till the owner's yes; `--wolfanew=1` turns it on for
## a run (anew.gd ROWS). Its painter and its moves: src/art/mist_wolf_anew.ts, _moves.ts (baked by tools/mist_wolf_anew_bake.ts); what it does to the floor
## and the air: act1/mistwolf_fog.gd. Its rules, their times, reaches and numbers are act1/mistwolf.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "mistwolf_anew"
const LISTS := "res://assets/monsters/mistwolf_anew_lists.json"
const INK := "res://assets/monsters/mistwolf_anew_ink.png"

static var WOLF_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/mistwolf_anew", "WOLF_ANEW", false)

## ON HIS FROZEN LAKE (snow/wolf_lake.gd; main.gd _build says when he is there) he is drawn by other pictures, as he fights another fight: src/art/mist_wolf_hunt.ts, act1/wolf_hunt.gd.
const HUNT := "mistwolf_hunt"
const HUNT_LISTS := "res://assets/monsters/mistwolf_hunt_lists.json"
const HUNT_INK := "res://assets/monsters/mistwolf_hunt_ink.png"
static var on_ice := false

## The top of it as it stands, game pixels from the floor; how much higher it is in a move (reared up). Over it go its bar and its runes.
const TOP := 70.0
const HIGH := {"attack": 17.0, "claw": 38.0, "howl": 70.0, "cloud": 7.0, "arrive": 31.0, "nose": -14.0, "sink": -19.0, "tumble": -17.0, "cry": 70.0, "leap": 29.0, "haul": 5.0}
const HIGH_ICE := {"crouch": -3.0, "stalkL": -3.0, "stalkR": -3.0, "runL": 9.0, "runR": 9.0, "run": 9.0, "pounce": 20.0, "bound": 14.0, "skidL": -4.0, "skidR": -4.0, "round": -6.0, "slashL": 12.0, "slashR": 12.0, "fall": -12.0, "cry": 26.0, "haul": -4.0, "heave": 4.0, "goes": 10.0}
## How long its sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1200
## Its moves' lists, as its rules number them (mistwolf.gd ACTS).
const MOVES := ["attack", "claw", "lunge", "cloud", "howl"]
static var _lists = null
static var _hunt = null


static func mine(art) -> bool:
	return art != null and (art.name == DRAWN or art.name == HUNT)


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure it is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return (HUNT if on_ice else DRAWN) if WOLF_ANEW and figure == "mistwolf" else figure


static func lists_of(name := "") -> Variant:
	if name == HUNT:
		if _hunt == null:
			_hunt = JSON.parse_string(preload("res://scripts/ink.gd").words(HUNT_LISTS))[HUNT]
		return _hunt
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
	return _lists


## Its colours looked up; and where a blade lands on it (`blow`: where, world px, and how much), a third of the way to white, there and no further.
const STRUCK := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec3 blow = vec3(0.0);
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	if (blow.z > 0.0) {
		vec2 d = floor(world) - blow.xy;
		float r = length(d) * (1.0 + 0.35 * sin(atan(d.y, d.x) * 5.0 + blow.x));
		c.rgb = mix(c.rgb, vec3(0.93, 0.94, 1.0), r < 18.0 ? blow.z : r < 32.0 ? blow.z * 0.5 : 0.0);
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
const WHITE := 0.33


static func ink() -> ShaderMaterial:
	return All.ink(load(INK), STRUCK)


## (on his lake) HE GOES INTO THE MIST, OR INTO THE WIND: along `into.xy` (his way on the screen), from one end of him to the other, his fur draws out into long torn rags of mist, and
## they are gone: `into.z`, how much of him, 0 to 1; `feet`, where he stands. What goes last keeps its colours to the last.
const GOES := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec3 blow = vec3(0.0);
uniform vec3 into = vec3(1.0, 0.0, 0.0);
// (how far some of its rags hold on longer than others, dots)
uniform float uneven = 80.0;
uniform vec2 feet = vec2(0.0);
// (his back through the mist, as a fin: what of him is under this line, on the screen, is mist; torn along it)
uniform float line = 1e9;
float hash(float x) { return fract(sin(x * 127.1) * 43758.5453); }
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	if (c.a > 0.0 && into.z > 0.0) {
		vec2 d = floor(world) - feet + vec2(0.0, 42.0);
		float l = dot(d, into.xy);
		// (across his way, downward on the screen)
		float a = dot(d, vec2(-into.y, into.x)) * (into.x < 0.0 ? -1.0 : 1.0);
		// (tongue by tongue, no two as broad: some let go early, some hold on. Each is a rag of the mist: pointed, its upper edge in the moon, two tones under it; and his fur ends in it in tufts)
		float across = (a + 3.6 * sin(a * 0.13 + 1.0) + 3.0 * sin(l * 0.05 + a * 0.05)) / 11.0;
		float rag = floor(across);
		float side = fract(across) - 0.5;
		float u = l - mix(150.0, -190.0, into.z) + (hash(rag) - 0.5) * uneven;
		float fur = u + 30.0 * abs(side) + 11.0 * hash(floor(a * 0.5) + 3.0) - 12.0;
		if (fur > 0.0) {
			float out_ = max(0.0, u) / (24.0 + 32.0 * hash(rag + 31.0));
			float half_ = 0.62 * (1.0 - out_ * out_);
			side -= 0.3 * out_ * (hash(rag + 7.0) - 0.4);
			if (out_ > 1.0 || abs(side) > half_) { discard; }
			side = (side + half_) * 11.0;
			c.rgb = fur < 4.0 ? mix(c.rgb, vec3(0.541, 0.592, 0.824), 0.75) : side < 2.0 ? vec3(0.965, 0.976, 1.0) : side < 6.0 ? vec3(0.776, 0.824, 0.953) : vec3(0.600, 0.650, 0.870);
		}
	}
	if (line < 1e8) {
		// (in long flat steps, as the mist lies)
		float x = floor(world.x - feet.x);
		float u = floor(world.y) - floor(line + 3.5 * sin(x * 0.045) + 2.5 * sin(x * 0.113 + 2.0));
		if (u >= 0.0) { discard; }
		if (u >= -1.0) { c.rgb = vec3(0.835, 0.870, 0.975); } else if (u >= -6.0) { c.rgb = mix(c.rgb, vec3(0.500, 0.550, 0.800), 0.8); }
	}
	if (blow.z > 0.0) {
		vec2 d = floor(world) - blow.xy;
		float r = length(d) * (1.0 + 0.35 * sin(atan(d.y, d.x) * 5.0 + blow.x));
		c.rgb = mix(c.rgb, vec3(0.93, 0.94, 1.0), r < 18.0 ? blow.z : r < 32.0 ? blow.z * 0.5 : 0.0);
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""


static func ink_for(art) -> ShaderMaterial:
	return All.ink(load(HUNT_INK), GOES) if art.name == HUNT else ink()


static var _pale: ImageTexture = null


static var _breaths := {}


## THIN AS BREATH: its colours, `k` of the way to pale fog (its end: act1/wolf_looks.gd Ending), in twelve steps.
static func breath(k: float) -> ImageTexture:
	var n := roundi(clampf(k, 0.0, 1.0) * 12.0)
	if not _breaths.has(n):
		var im: Image = (load(INK) as Texture2D).get_image()
		im.convert(Image.FORMAT_RGBA8)
		for x in im.get_width():
			var c := im.get_pixel(x, 0)
			var q := c.lerp(Color(0.88, 0.92, 0.99), n / 12.0)
			im.set_pixel(x, 0, Color(q.r, q.g, q.b, c.a))
		_breaths[n] = ImageTexture.create_from_image(im)
	return _breaths[n]


## THE WOLVES THAT RUN IN ITS WAVE are of its fog: the same pictures by another list of colours, violet in the shade to white in the light; their mouths and teeth stay.
static func pale() -> ShaderMaterial:
	if _pale == null:
		var im: Image = (load(INK) as Texture2D).get_image()
		im.convert(Image.FORMAT_RGBA8)
		var fog := [Color("#4a4d7c"), Color("#666a98"), Color("#8b90b8"), Color("#aeb6d6"), Color("#d0d8ee"), Color("#f2f5ff")]
		for x in im.get_width():
			var c := im.get_pixel(x, 0)
			if c.r > c.b + 0.02:
				continue
			var l := pow(clampf(c.get_luminance() * 1.3, 0.0, 1.0), 0.62) * 4.99
			var q: Color = (fog[floori(l)] as Color).lerp(fog[mini(5, floori(l) + 1)], l - floorf(l))
			im.set_pixel(x, 0, Color(q.r, q.g, q.b, c.a))
		_pale = ImageTexture.create_from_image(im)
	return All.ink(_pale, STRUCK)


## What it may show next, held while the hero is near (monsters.gd): its stand and its walk from the side it is seen from and the two beside it; its moves
## from the one of the floor's four ways it would square up to; its death once it is low, from every side beside its own.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	# (its fight thought anew, off: the fog of its glade is there as he comes; what it may show next: act1/wolf_fight.gd)
	if m.h2 != null and m.h2.has_method("fog_at"):
		m.h2.holds(m)
		return
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		m.art.want("walk", here)
	else:
		for turn in [0.0, deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("walk", m.art.side_of(f.x, f.y)[0])
		var hero = m.mgr.hero
		if hero != null and is_instance_valid(hero):
			var d: Vector2 = hero.world - m.world
			var to := Vector2(signf(d.x), 0.0) if absf(d.x) > absf(d.y) else Vector2(0.0, signf(d.y))
			# (only those that may come within a second and a half)
			var cds = m.h2.cds if m.h2 != null and m.h2.get("cds") != null else []
			for i in MOVES.size():
				if i >= cds.size() or float(cds[i]) < 1.5:
					m.art.want(MOVES[i], m.art.side_of(to.x, to.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


## Reared up it is higher than the picture: the eye goes up with it as far as its head and its name need (hero.gd look_want), from the moment it gathers.
static func looked_up_to(m, hero, high: float) -> void:
	if not mine(m.art) or not hero.has_method("kick"):
		return
	var V: Vector2 = hero.get_viewport_rect().size
	var y: float = V.y / 2.0 + 24.0 + (m.position.y - hero.position.y) - (TOP + high) * 2.0 - 30.0
	if y < 26.0:
		hero.look_want = Vector2(0, maxf(-150.0, y - 26.0))


## Each picture of it (monster.gd _show, by anew.gd): its colours looked up while it shows these.
static func shows(m, list: String, _i: int) -> void:
	var s: CanvasItem = m._sprite
	# (down in the deep fog of its fight thought anew its name stands clear of its ears)
	var clear: float = 20.0 * m.h2.high() if m.h2 != null and m.h2.has_method("high") and list in ["nose", "sink", "walk"] else 0.0
	s.set_meta("top", lerpf(top(s), TOP + float((HIGH_ICE if m.art != null and m.art.name == HUNT else HIGH).get(list, 0.0)) + clear, 0.18))
	var has: bool = s.material != null and s.material.has_meta("clips")
	if mine(m.art) and not has:
		s.material = ink_for(m.art)
	elif has and not mine(m.art):
		s.material = null
	if mine(m.art):
		var k: float = WHITE if m._flash > 0.0 else 0.0
		var hero = m.mgr.hero
		if k > 0.0 and hero != null and is_instance_valid(hero):
			var mid: Vector2 = m.position - Vector2(0, 74)
			var from: Vector2 = hero.position - Vector2(0, 38)
			var at := from + (mid - from).limit_length(46.0)
			s.material.set_shader_parameter("blow", Vector3(at.x, at.y, k))
		else:
			s.material.set_shader_parameter("blow", Vector3.ZERO)


# --- ITS VOICE: rare, and of its own stuff ---

## It cries as its howl, as it dies, and as each quarter of its life goes; struck otherwise, only the fog of it gives.
static func struck(m) -> void:
	var left := ceili(4.0 * m.life / m.max_life)
	var was := int(m.get_meta("wolf_quarter", 4))
	if left < was:
		m.set_meta("wolf_quarter", left)
		m.mgr.voice("wolf_hurt", 0.7, -5.0)
	else:
		m.mgr.voice("smoke_puff", 0.3, -15.0)
