## THE MOUNTAIN'S SECOND HALF ANEW: the Quarry Golem (6), the Cliff Crawler (7), the canyon scorpion (8), the twisted deer (9), the Eyespawn and the
## Drowned (10) painted again (src/art/mountain2_*.ts, baked by tools/godot_bake_mountain2.ts into assets/mountain2/). MOUNTAIN_TWO_ANEW, OFF till the
## yes; `--mountaintwo=1` for a run. With it off nothing here is reached. (Beside small_anew.gd, the first half, and as it does it.)
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments: every list the game has of them is as long as it was and as fast,
##   and the figure keeps the old one's NAME, so that whatever asks a monster's figure by name has the answer it always had.
##   NEW BESIDE THOSE LISTS: `doze` and `wake`; `fly`, for one struck down as it is thrown and for one in three of the rest; held by a great blow, bent.
##   THREE LOOKS EACH, by its number: the same pictures in another list of colours (pal_<who>_<n>.png), so that they hold no more.
##   WHAT THEY THROW AND LEAVE is painted with them: the boulder and the glob in the figures' own lists, the rest in figures of their own (two_m_<kind>).
extends RefCounted

static var MOUNTAIN_TWO_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/mountain_two", "MOUNTAIN_TWO_ANEW", false)
## THE QUARRY GOLEM DONE RIGHT (src/art/golem_right*.ts, baked by tools/golem_right_bake.ts into assets/golem_right/): `--golemright=1`, OFF till the yes; with
## MOUNTAIN_TWO_ANEW on he takes the place of that switch's golem, his boulder and the marks of his fists with him. Four true sides; nine tones a stuff.
static var GOLEM_RIGHT: bool = preload("res://scripts/late_flags.gd").of("act1/mountain_two", "GOLEM_RIGHT", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/mountain2"
const RIGHT_DIR := "res://assets/golem_right"
const RIGHT := ["rgolem", "m_rgolem"]
## (its kind: the names of the figures the game draws it from today, and whom it is painted as)
const WHO := {
	"qgolem": [["qgolem", "qgolem4"], "golem"], "crawler": [["crawler", "centipede"], "crawler"], "scorpion": [["scorpion"], "scorpion"],
	"deer": [["deer"], "deer"], "spawn": [["spawn", "spawn4"], "spawn"], "drowned": [["drowned"], "drowned"],
}
const LOOKS := 3
## (how high its bar and its name stand: over its head, game pixels: its standing pictures' tops, a tail's, a crest's and a hat's counted, no spear's)
const TOPS := {"golem": 46.0, "rgolem": 58.0, "crawler": 25.0, "scorpion": 25.0, "deer": 34.0, "spawn": 34.0, "drowned": 32.0}
const LAIN := [0.2, 0.7]
const COLDER := [Color(0.8, 0.8, 0.9), Color(0.6, 0.6, 0.74)]
const WAKES := 13.0 / 30.0
static var _info = null
static var _info_right = null


## Whose pictures `who` is drawn from now, where they lie, their lists.
static func _now(who: String) -> String:
	return {"golem": "rgolem", "m_golem": "m_rgolem"}.get(who, who) if GOLEM_RIGHT else who


static func _dir(who: String) -> String:
	return RIGHT_DIR if who in RIGHT else DIR


static func _lists(who: String) -> Dictionary:
	if who in RIGHT:
		if _info_right == null:
			_info_right = JSON.parse_string(FileAccess.get_file_as_string(RIGHT_DIR + "/lists.json"))
		return _info_right
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


## The colours of `who` in its look `n`, on the sprite that shows it. (One tinted by a word, or cut off by a block before it, has a copy of its own: put
## right here.)
static func ink(S: Sprite2D, who: String, n: int) -> void:
	var key := "two_%s_%d" % [who, n]
	var own: ShaderMaterial = Ink.ink(_dir(who), key, "pal_%s_%d" % [who, n])
	if S.material == null or not S.material.has_meta("figure") or S.material.get_meta("figure") != key or S.material.has_meta("two_lit") or (S.material != own and not S.material.has_meta("cut")):
		S.material = own
	elif S.material.has_meta("cut"):
		S.material.set_shader_parameter("tint", Color(0, 0, 0, 0))


## STRUCK, IT IS NOT WHITE FROM HEAD TO FOOT: the light lies on the side the blow came from and goes with its planes, each dot three tones up in its own
## stuff (seven tones a stuff in its list, from the fourth place on), and is gone a little past its middle. On a copy of its colours, till the next picture.
static var _lit: Shader = null
static var _lit_right: Shader = null
const LIT := "if (int(t.r * 255.0 + 0.5) > 2) {\n\t\tint q = int(t.r * 255.0 + 0.5) - 3;\n\t\tint k = q % 7;\n\t\tfloat on = dot(world - lit_mid, lit_way) / lit_r;\n\t\tint up = on > 0.25 ? 3 : (on > -0.2 ? 1 : 0);\n\t\tc = mix(texelFetch(pal, ivec2(3 + q - k + min(6, k + up), 0), 0).rgb, vec3(1.0, 0.96, 0.88), on > 0.25 ? 0.4 : 0.0);\n\t}\n\t"


static func struck(m) -> void:
	var S: Sprite2D = m._sprite
	if S.material == null or not S.material.has_meta("figure") or m.mgr == null or m.mgr.hero == null:
		return
	var right: bool = m.has_meta("two") and str(m.get_meta("two")["who"]) in RIGHT
	if right and _lit_right == null:
		# (he has nine tones a stuff, not seven: as far up in his own)
		_lit_right = Shader.new()
		_lit_right.code = Ink.COLOURS.replace("varying vec2 world;", "uniform vec2 lit_mid;\nuniform vec2 lit_way;\nuniform float lit_r = 20.0;\nvarying vec2 world;").replace("COLOR = vec4(mix(c, tint", LIT.replace("q % 7", "q % 9").replace("min(6,", "min(8,").replace("0.25 ? 3 :", "0.25 ? 4 :") + "COLOR = vec4(mix(c, tint")
	if _lit == null:
		_lit = Shader.new()
		_lit.code = Ink.COLOURS.replace("varying vec2 world;", "uniform vec2 lit_mid;\nuniform vec2 lit_way;\nuniform float lit_r = 20.0;\nvarying vec2 world;").replace("COLOR = vec4(mix(c, tint", LIT + "COLOR = vec4(mix(c, tint")
	var way: Vector2 = Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - Iso.to_screen(m.world.x, m.world.y)
	var size: Vector2 = S.texture.get_size() * S.scale
	var M: ShaderMaterial = S.material.duplicate()
	M.shader = _lit_right if right else _lit
	M.set_meta("two_lit", true)
	M.set_shader_parameter("lit_way", way.normalized() if way.length() > 1.0 else Vector2(-0.7, -0.7))
	M.set_shader_parameter("lit_mid", S.to_global(S.offset + S.texture.get_size() * 0.5))
	M.set_shader_parameter("lit_r", maxf(8.0, minf(size.x, size.y) * 0.5))
	S.material = M
	S.self_modulate = Color.WHITE


static func figure(mgr, baked: Script, name: String, who: String):
	var key := "two_" + who
	if not mgr._figures.has(key):
		var fig = baked.new(_dir(who), key, _lists(who), false, true)
		fig.name = name
		fig.set_meta("two", who)
		mgr._figures[key] = fig
	return mgr._figures[key]


## One just made (monster.gd setup).
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("two") or not WHO.has(str(m.kind)) or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not str(m.art.name) in WHO[str(m.kind)][0]:
		return
	if _floor_of != m.mgr.get_instance_id():
		_floor_of = m.mgr.get_instance_id()
		_marks.clear()
	if LOOSE.has(str(m.kind)):
		marks_of(str(m.kind)).fetch()
	var who := _now(WHO[str(m.kind)][1])
	m.art = figure(m.mgr, m.art.get_script(), m.art.name, who)
	m.set_meta("two", {"who": who, "look": lot(m, LOOKS, 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""})


## What is shown of it now: `own` as its rules have it, or a list of these.
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("two") or not m.has_meta("two"):
		return own
	var d: Dictionary = m.get_meta("two")
	ink(m._sprite, d["who"], d["look"])
	var t: float = m._anim_t
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if float(d["thrown"]) > 0.0 or lot(m, 3, 9) == 0 else "die"
		# (come to rest, a tone darker and colder, then two: never taken for what stands)
		var lain: float = t - m.art.length(d["die"])
		var k: Color = COLDER[1] if lain > LAIN[1] else (COLDER[0] if lain > LAIN[0] else Color.WHITE)
		# (and in the light he fell in: the place tints only the living)
		if d.has("light"):
			k = Color(k.r * d["light"].r, k.g * d["light"].g, k.b * d["light"].b)
		m._sprite.modulate = Color(k.r, k.g, k.b, m._sprite.modulate.a)
		return {"list": d["die"], "i": int(t * m.art.fps(d["die"]))} if m._list == "die" else own
	if str(d["who"]) in RIGHT:
		d["light"] = m._sprite.modulate
	# (struck down within a moment of being thrown is struck down thrown)
	d["thrown"] = 0.4 if not m.thrown.is_empty() else maxf(0.0, float(d["thrown"]) - m.get_process_delta_time())
	if not own.is_empty() or m.frozen_t > 0.0 or m.state == "rise":
		return own
	if m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty():
		return {"list": "reel", "i": 2 if not m.thrown.is_empty() else 5}
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "doze", "i": 0}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0
	if float(d["woke"]) >= 0.0:
		var since: float = d["woke"]
		d["woke"] = since + m.get_process_delta_time()
		if since >= WAKES or not m._list in ["idle", "walk", "setOff"]:
			d["woke"] = -1.0
		else:
			return {"list": "wake", "i": int(since * 30.0)}
	return own


## One of its own pictures standing for a mark (act1/marks.gd _fig: the boulder, the glob): in the figure's own colours.
static func loose(S: Sprite2D, fig) -> void:
	if fig != null and fig.has_meta("two"):
		ink(S, fig.get_meta("two"), 0)


# --- WHAT THEY THROW AND LEAVE (src/art/mountain2_marks.ts; called first of all by act1/marks.gd and marks9.gd). Its reach, its times and what it does are the
# rules': here are only its pictures, each under a key of its own that goes when the mark goes. A mark's WARNING, before the blow, stays the game's.

const Iso := preload("res://scripts/iso.gd")
const OnGround := preload("res://scripts/on_ground.gd")
const LOOSE := {"qgolem": "m_golem", "scorpion": "m_scorpion", "deer": "m_deer", "drowned": "m_drowned"}
## (deer.gd, drowned.gd: fetched when first wanted, for they hold others that hold this one)
static var _deer = null
static var _drowned = null
static var _scorpion = null
static var _marks := {}
static var _floor_of := 0


## The pictures of what `kind` leaves, held as long as its floor (asked for off the game's thread as the first of its kind is made).
static func marks_of(kind: String):
	if not _marks.has(kind):
		var who := _now(LOOSE[kind])
		var fig = load("res://scripts/baked_figure.gd").new(_dir(who), "two_" + who, _lists(who), false, true)
		fig.set_meta("two", who)
		_marks[kind] = fig
	return _marks[kind]


## One picture of a mark: list `list`'s `i`th at `at`, as deep among what stands as `at` and `deeper` tiles (less than 0: behind); none at all: `i` below 0.
static func _put(P, p: Dictionary, key: String, kind: String, list: String, i: int, at: Vector2, way := Vector2(1, 0), deeper := 0.0) -> void:
	var s = p.get(key)
	if i < 0 or P.stands == null:
		if s != null and is_instance_valid(s):
			s.visible = false
		return
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		P.stands.add_child(s)
		p[key] = s
	var fig = marks_of(kind)
	var f: Dictionary = fig.frame(way.x, way.y, list, i)
	s.visible = true
	s.texture = f["tex"]
	# (what lies in the shade throws none of its own: his stones have a list without it)
	ink(s, _now(LOOSE[kind]), 1 if GOLEM_RIGHT and kind == "qgolem" and p.get("two_light", Color.WHITE).r < 0.95 else 0)
	var scr := Iso.to_screen(at.x, at.y)
	s.position = Vector2(scr.x, scr.y + 16.0 * deeper)
	s.offset = f["offset"] - Vector2(0, 16.0 * deeper)
	if deeper <= FLAT:
		OnGround.cut(s, P.map)


## (what lies on the floor lies behind whoever stands on it: as deep as its own far edge)
const FLAT := -5.0


## What of a mark stands or lies: true where all of it is drawn here.
static func stands(P, p: Dictionary) -> bool:
	if preload("res://scripts/hold_list.gd").held(str(p["a1"]).get_slice(":", 0)):
		return false
	if not GOLEM_RIGHT or not str(p["a1"]).begins_with("qgolem:"):
		return _stands(P, p)
	# (HIS STONES LIE IN THE LIGHT HE STANDS IN: a place with one light of its own tints its figures, not what they throw: solid_place.gd _light_one)
	var src = p.get("src")
	if src != null and is_instance_valid(src) and not src.dead:
		var c: Color = src._sprite.modulate
		p["two_light"] = Color(c.r, c.g, c.b)
	var done := _stands(P, p)
	for key in ["fx_two", "fx_stand"]:
		var s = p.get(key)
		if s != null and is_instance_valid(s):
			s.modulate = p.get("two_light", Color.WHITE)
	return done


static func _stands(P, p: Dictionary) -> bool:
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"qgolem:quake":
			_put(P, p, "fx_two", "qgolem", "quake", floori(t * 30.0) if t >= 0.0 else -1, at, Vector2(1, 0), FLAT)
			return true
		"qgolem:boulder":
			if float(p["hit"]) >= 1e9:
				return false
			var s = p.get("fx_stand")
			if s != null and is_instance_valid(s):
				s.visible = false
			var since: float = t - float(p["hit"])
			_put(P, p, "fx_two", "qgolem", "smash", floori(since * 30.0), Vector2(p["b"], p["c"]), Vector2(1, 0), FLAT if since > 0.35 and not GOLEM_RIGHT else 0.0)
			return true
		"scorpion:glob":
			_venom(P, p, t, at)
			return true
		"deer:charge":
			if _deer == null:
				_deer = load("res://scripts/act1/deer.gd")
			var f := Vector2(p["fx"], p["fy"])
			var n: int = _deer.hedge_to(p["d"])
			for j in _deer.hedge_at().size():
				var i: int = _deer.clump_frame(j, t) if j < n else -1
				# (its rise of 4, its standing of 12, its withering of 6: three pictures each)
				var q := -1 if i < 0 else (mini(2, i) if i < 4 else (3 + (i - 4) / 4 if i < 16 else 6 + (i - 16) / 2))
				if q >= 0 or p.has("fx_two_%d" % j):
					_put(P, p, "fx_two_%d" % j, "deer", "clump", clump_of(j, n) * 9 + q if q >= 0 else -1, at + f * float(_deer.hedge_at()[j]))
			return true
		"drowned:slick":
			if _drowned == null:
				_drowned = load("res://scripts/act1/drowned.gd")
			var way := Vector2(p["fx"], p["fy"])
			var since: float = t - float(_drowned.SLICK["lands"])
			_put(P, p, "fx_two_up", "drowned", "gush", floori(t * 20.0) if t >= 0.0 and t < 0.45 else -1, at, way, 1.6)
			# (on the shore sea water, not the Fen's black: shore/shore_way.gd `_drowned`)
			if p.has("ashore"):
				return true
			_put(P, p, "fx_two", "drowned", "slick", lying(since, float(p["dur"]) - t, _drowned.SLICK["spread"], _drowned.SLICK["fade"], 3, 2, 4, 1.5) if since >= 0.0 else -1, at, way, FLAT)
			return true
		"drowned:rime":
			var dur: float = p["dur"]
			_put(P, p, "fx_two", "drowned", "rime", mini(7, floori(t / dur * 8.0)), at, Vector2(1, 0), FLAT)
			if int(p["d"]) == 1:
				var i := 0 if t < 0.06 else (1 if t < 0.6 else (2 if t < 0.8 else (3 if t < 0.92 else -1)))
				_put(P, p, "fx_two_b", "drowned", "iceB", i, Vector2(p["b"], p["c"]), Vector2(1, 0), -0.05)
				_put(P, p, "fx_two_f", "drowned", "iceF", i, Vector2(p["b"], p["c"]), Vector2(1, 0), 0.05)
			return true
	return false


# --- THE SCORPION'S VENOM (src/art/scorpion_venom.ts): four pools, dealt out so that none comes twice running, each lit from the side the place's evening comes
# from; its rules are scorpion.gd's (SPIT: its reach, how long it lies, how long it is going), and a stain when it has done its harm.
const POOL := {"run": 6, "over": 0.36, "round": 12, "pace": 6.0, "sink": 6}
static var _last_pool := 0


static func _venom(P, p: Dictionary, t: float, at: Vector2) -> void:
	if _scorpion == null:
		_scorpion = load("res://scripts/act1/scorpion.gd")
	var since: float = t - float(p["hit"])
	var place = P.look.get("anew") if P.look != null else null
	if not p.has("two_pool"):
		_last_pool = (_last_pool + randi_range(1, 3)) % 4
		p["two_pool"] = _last_pool
		p["two_turn"] = false
		if place != null and is_instance_valid(place):
			var f: Vector2 = place._fall_at(at)
			p["two_turn"] = f.x - f.y < -0.05
			p["two_light"] = (place.in_shade as Color).lerp(place.in_light, clampf(place._light_at(at), 0.0, 1.0))
	if since < 0.0:
		# (THE LUMP in flight, drawn out the way it goes over the screen, and drops that fall behind it)
		var w: Vector3 = _scorpion.glob_at(p)
		var q := p.duplicate()
		q["t"] = t + 0.02
		var v: Vector3 = _scorpion.glob_at(q)
		var way := _on_screen(v) - _on_screen(w)
		var i := posmod(roundi(way.angle() / TAU * 16.0), 16)
		_lay(P, p, "fx_two_air", "glob", i * 3 + floori(t * 12.0) % 3, Vector2(w.x, w.y), 0.0, 2.0 * w.z)
		for k in 3:
			q["t"] = t - 0.05 * (k + 1)
			var u: Vector3 = _scorpion.glob_at(q)
			var high := 2.0 * u.z - 3.0 * (k + 1) * (k + 1)
			_lay(P, p, "fx_two_drop%d" % k, "fleck", k if q["t"] > 0.0 and high > 0.0 else -1, Vector2(u.x, u.y), 0.0, high)
		return
	for key in ["fx_two_air", "fx_two_drop0", "fx_two_drop1", "fx_two_drop2"]:
		_lay(P, p, key, "", -1, at)
	var left: float = float(p["hit"]) + float(_scorpion.SPIT["stays"]) - t
	var fade: float = _scorpion.SPIT["fade"]
	var i := 0
	if left < fade:
		i = int(POOL["run"]) + int(POOL["round"]) + clampi(floori((1.0 - left / fade) * int(POOL["sink"])), 0, int(POOL["sink"]) - 1)
	elif since < float(POOL["over"]):
		i = floori(since / float(POOL["over"]) * int(POOL["run"]))
	else:
		i = int(POOL["run"]) + floori((since - float(POOL["over"])) * float(POOL["pace"])) % int(POOL["round"])
	_lay(P, p, "fx_two", "pool%d" % int(p["two_pool"]), i, at, FLAT, 0.0, 0.0, clampf((float(p["dur"]) - t) / 0.7, 0.0, 1.0))
	_lay(P, p, "fx_two_mist", "steam", floori(since * 8.0 + int(p["two_pool"]) * 4) % 16 if left > 0.0 else -1, at, FLAT + 0.1, 0.0, 10.0, clampf(minf((since - 0.3) / 0.5, left / fade), 0.0, 1.0))
	_lay(P, p, "fx_two_up", "splash", floori(since * 30.0) if since < 0.66 else -1, at)


static func _on_screen(w: Vector3) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0, 2.0 * w.z)


## One picture of the venom: as `_put`, `high` dots over `at`; what lies (`deeper` below 0) only where there is ground (on_ground.gd; `tall`: what stands on it).
static func _lay(P, p: Dictionary, key: String, list: String, i: int, at: Vector2, deeper := 0.0, high := 0.0, tall := 0.0, clear := 1.0) -> void:
	if i < 0 and not p.has(key):
		return
	_put(P, p, key, "scorpion", list, i, at, Vector2(1, 0), deeper)
	var s = p.get(key)
	if i < 0 or s == null:
		return
	var turn: bool = p["two_turn"] and list != "glob" and list != "fleck"
	s.flip_h = turn
	if turn:
		s.offset.x = -s.offset.x - s.texture.get_width()
	s.offset.y -= roundf(high)
	var c: Color = p.get("two_light", Color.WHITE)
	s.modulate = Color(c.r, c.g, c.b, clear)
	if deeper < 0.0:
		OnGround.cut(s, P.map, tall)


## Which of the hedge's four clumps stands `j`th of `n`: never one twice running, the last third the low ones and at its very end the sprouts.
static func clump_of(j: int, n: int) -> int:
	var left := n - 1 - j
	return 3 if left < 2 else ([1, 3][left % 2] if left < n / 3 else [0, 1, 2, 3, 0, 3, 2, 1][j % 8])


## Which picture of what lies there: `grow` pictures as it spreads (over `g` seconds), `lie` going round, `go` as it shrinks over its last `s` seconds.
static func lying(since: float, left: float, g: float, s: float, grow: int, lie: int, go: int, pace: float) -> int:
	if left <= 0.0:
		return -1
	if left < s:
		return grow + lie + mini(go - 1, floori((1.0 - left / s) * go))
	return floori(since / g * grow) if since < g else grow + floori(since * pace) % lie


## Whether the old film of a mark on the floor is left undrawn now.
static func instead(p: Dictionary) -> bool:
	if preload("res://scripts/hold_list.gd").held(str(p["a1"]).get_slice(":", 0)):
		return false
	match str(p["a1"]):
		"qgolem:quake", "drowned:rime":
			return true
		"qgolem:boulder":
			return float(p["hit"]) < 1e9
		"scorpion:glob":
			return float(p["t"]) >= float(p["hit"])
		"drowned:slick":
			return float(p["t"]) >= 0.12
	return false
