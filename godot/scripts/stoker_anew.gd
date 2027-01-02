## THE STOKER PAINTED ANEW (floor 3's side boss): the switch, his pictures, their list of colours, his fire's light on the floor. OFF till the owner's yes;
## `--stokeranew=1` turns it on for a run (anew.gd). His painter: src/art/stoker_anew.ts, _moves.ts, _fall.ts (baked by tools/stoker_anew_bake.ts); what he
## sends out: stoker_anew_fx.gd, on the layers of stoker_anew_hall.gd. His rules: stoker_anew_rules.gd (off: stoker.gd's, to the dot).
extends RefCounted

const Fx := preload("res://scripts/stoker_anew_fx.gd")

static var STOKER_ANEW: bool = preload("res://scripts/late_flags.gd").of("stoker_anew", "STOKER_ANEW", false)

const LISTS := "res://assets/monsters/stoker_anew_lists.json"
const INK := "res://assets/monsters/stoker_anew_ink.png"
const NAME := "stoker_anew"
## The top of him as he stands (his flue), game pixels from the floor: over it go his bar and his runes; and lower when he is bent.
const TOP := 78.0
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 500
static var _lists = null
static var _ink: Texture2D = null
## (the same list as he is once he has blown out: his iron still glowing)
static var _hot: Texture2D = null


## His rules as his fight begins (monster.gd setup): his own beside today's; null, today's.
static func rules() -> Variant:
	return load("res://scripts/stoker_anew_rules.gd").new() if STOKER_ANEW else null


static func figure_of(figure: String) -> String:
	return NAME if STOKER_ANEW and figure == "stoker" else figure


static func lists_of(name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))
	return _lists[name]


static func top(_sprite: CanvasItem, _name: String) -> float:
	return TOP


## His pictures are one byte a dot, each a place in a list of 256 colours (anew.gd ink).
static func ink() -> ShaderMaterial:
	if _ink == null:
		_ink = load(INK)
	return load("res://scripts/anew.gd").ink(_ink)


## His iron aglow: wherever it has been red hot before (the straw, violet, blue and rust burnt into it: src/art/stoker_anew.ts), it is so again; the black
## scale between stays black.
const BURNT := ["381824", "582e26", "7e4c2a", "a4703a", "c89a5c", "f0d49a", "1f1136", "33194a", "4c2a60", "6a4278", "906a98", "ccaac8", "121738", "1b254c", "293764", "3e5078", "687c9c", "aebccc", "36141e", "5a2620", "823e22", "ac602e", "d48c4c", "f6c68c"]
const GLOWS := ["8c1a1a", "d23c16", "fb7a1c", "ffb236", "ffe07c", "fffbe4"]
static func hot_ink() -> Texture2D:
	if _hot == null:
		if _ink == null:
			_ink = load(INK)
		var im: Image = _ink.get_image()
		im.convert(Image.FORMAT_RGBA8)
		for i in 256:
			var c := im.get_pixel(i, 0)
			for k in BURNT.size():
				var q := Color(BURNT[k])
				if c.a > 0.9 and absf(c.r - q.r) + absf(c.g - q.g) + absf(c.b - q.b) < 0.05:
					im.set_pixel(i, 0, Color(GLOWS[k % 6]))
					break
		_hot = ImageTexture.create_from_image(im)
	return _hot


## What he may show next, held while he is near (anew.gd holds): his stand and walk from the side he is seen from and the two beside it; of his moves what may
## come next, from the way he would begin it; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	var ai = m.h2
	var act = ai.act if ai != null else null
	# (turned round and round by his own fire he needs neither, from any side but the one he ends on)
	var spun: bool = act != null and act["list"] == "jet"
	if not spun:
		m.art.want("idle", here)
	if act == null:
		var hero = m.mgr.hero
		if hero != null and is_instance_valid(hero) and ai != null and ai.has_method("acts") and ai.cds.size() == ai.MOVES.size():
			var d: Vector2 = hero.world - m.world
			var to: int = m.art.side_of(d.x, d.y)[0]
			if d.length() < 5.0:
				# (the slam, from the one of sixteen ways he would strike it)
				var k := roundi(d.angle() / (PI / 8.0))
				var f0 := Vector2.from_angle((k if posmod(k, 2) == 0 else k + 1) * PI / 8.0)
				m.art.want("slam" if posmod(k, 2) == 0 else "slamB", m.art.side_of(f0.x, f0.y)[0])
				if not ai._row.is_empty() and ai._row[-1] == ai.SLAM:
					m.art.want("attack", to)
				if ai._since >= int(ai.RARE["between"]) and ai.cds[ai.SPIN] < 0.8 and m.life < m.max_life * float(ai.RARE["below"]):
					m.art.want("coil", to)
			if (d.length() > 3.0 or ai._near >= ai.STAYS) and ai.cds[1] < 0.8:
				m.art.want("start", to)
			if m.life < m.max_life * 0.54 and ai.cds[2] < 0.8:
				m.art.want("swell", to)
		for turn in [PI / 4.0, -PI / 4.0]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	else:
		var b: Vector2 = act["base"]
		var lists: Array = {"start": ["run"], "run": ["crash" if act.get("wall", true) else "brake"], "swell": ["jet"], "jet": ["cough", "jet"], "wheel": ["run"], "coil": ["attack"], "attack": ["settle"]}.get(str(act["list"]), [])
		for l in lists:
			m.art.want(l, m.art.side_of(b.x, b.y)[0])
		if act["list"] == "run" and act.get("wall", false) and (m.life < m.max_life * 0.5 or act.has("up")) and int(act["runs"]) == 1:
			var hero2 = m.mgr.hero
			var back: Vector2 = -b if hero2 == null else (hero2.world - (m.world + b * 2.0))
			m.art.want("wheel", m.art.side_of(back.x, back.y)[0])
		if act["list"] == "brake":
			var to2: Vector2 = act.get("next", -b)
			m.art.want("attack", m.art.side_of(to2.x, to2.y)[0])
		if act["list"] == "jet":
			var f2: Vector2 = b.rotated(PI / 2.0)
			m.art.want("jet", m.art.side_of(f2.x, f2.y)[0])
	if m.life < m.max_life * 0.12 and not spun:
		m.art.want("die", here)


## Each picture of him (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, list: String, i: int) -> void:
	var mine: bool = m.art != null and m.art.name == NAME
	var sprite: Sprite2D = m._sprite
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink()
	elif has and not mine:
		sprite.material = null
	if mine:
		sprite.position += Fx.jerked(m)
		if m.h2 != null and m.h2.get("fierce") == true and not sprite.material.has_meta("hot"):
			sprite.material.set_meta("hot", true)
			sprite.material.set_shader_parameter("ink", hot_ink())
		Fx.gleam(m, list, i)
