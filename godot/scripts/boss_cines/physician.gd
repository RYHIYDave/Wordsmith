## THE PHYSICIAN'S ENTRANCE (floor 14), for boss_cine.gd: THE EXAMINATION (its art: src/art/physician_scene.ts, physician_entrance.ts,
## physician_theatre.ts and physician_eye.ts, baked by tools/bake_physician_entrance.ts). Behind PHYSICIAN_INTRO, off: `--physicianintro=1`.
## HE WAITS before his gallery (`wait`), wiping his great lens in the one light there is; on the benches behind him, in the dark, his patients,
## bowed; now and then one nods and jerks awake. No gate: it begins as the hero comes within `meet` tiles, who walks the last few to a mark.
##   THE LAMPS come up one after another round the gallery: every seat is taken. Close on him: half a round more, and the cloth stops.
##   THE KNOCK: the cane down on the boards, once; every head snaps up on that same picture, and the eyes are open. Nothing. Then all of them
##   together turn to the hero.
##   THE EYE: he comes in at us with the lens before his face, and it fills the glass: it wanders, finds us, closes to a point; one slow blink.
##   WHAT HE SEES: the hero in the ring of it, and the surgeon's lines drawing themselves there: throat, shoulder, belly. "Say ah."
##   The lens is shut with a snap; the cane comes up like a blade; he stands as his fight has him; and THEY CLAP, dull, not quite together.
## IT TOUCHES NOBODY. The eye and the ring are laid in the world over everything but his line (his line lifted over them while they are there: _cover), so the line read is the
## game's own; they are gone the moment the entrance is, on time or cut short.
## HIS AUDIENCE stays through his fight, their heads going after the hero (Audience: 30 sprites off one sheet, 1.8 MB), and bows as he dies. It is
## there on a retry too, when his entrance does not play (act2/physician.gd spawned).
## HIS PICTURES HERE ARE FIGURES OF THEIR OWN (physician_entrance, _house, _eye), as the Queen's are: his fight's files not touched.
extends RefCounted

static var PHYSICIAN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/physician_entrance_times.gd")
const DIR := "res://assets/monsters"
const LINE := "Say ah."

## (the lamps, the first and how long between them; the cut to him, close; the cane; the knock; the heads round to the hero; in at us; the eye;
## the ring; his line; back in the theatre; the clapping)
const LAMP := [0.15, 0.17]
const CLOSE := 1.2
const RAISE := CLOSE + T.LOOK
const KNOCK := RAISE + T.KNOCK
const TURN := KNOCK + 0.55
const LEAN := KNOCK + 0.85
const EYE := LEAN + T.LEAN
const RING := EYE + T.EYES
const SAY := RING + 0.1
const BACK := RING + 1.7
const CLAP := BACK + 0.4
const OVER := BACK + T.FOLD

const ENTRANCE := {
	"switch": "PHYSICIAN_INTRO",
	"wait": {"at": "at_work", "clip": "idle"},
	"meet": 7.5,
	"walk": {"to": "mark", "until": CLOSE},
	"cam": "cam",
	"long": OVER,
	"breath": 1.2,
	"no_ring": true,
	"bare": true,
	"zoom": 1.0, "ease": 7.0, "line_beside": 14.0,
	## (close on him: from the waist up; and behind the eye and the ring, where he is not to be seen)
	"open": [[CLOSE - 0.1, RAISE + 0.1], [EYE - 0.1, BACK + 0.12]],
	## (the hero in the picture for the lamps, out of it close on him, in again for the knock; under the ring, and back)
	"flips": 4,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "low", "name": "gust", "db": -21.0, "pitch": 0.45},
		{"t": CLOSE, "do": "clip", "clip": "look", "from": 0.004},
		{"t": CLOSE + 0.04, "do": "own", "fn": "low", "name": "owl_ruffle", "db": -9.0, "pitch": 0.8},
		{"t": RAISE, "do": "clip", "clip": "raise", "from": 0.004},
		{"t": KNOCK, "do": "clip", "clip": "struck", "from": 0.004},
		{"t": KNOCK, "do": "own", "fn": "low", "name": "atkClub", "db": 3.0, "pitch": 0.8},
		{"t": KNOCK, "do": "own", "fn": "low", "name": "break_wood", "db": -9.0, "pitch": 0.62},
		{"t": KNOCK, "do": "kick", "n": 5.0},
		{"t": TURN, "do": "own", "fn": "low", "name": "owl_ruffle", "db": -7.0, "pitch": 0.6},
		{"t": LEAN, "do": "clip", "clip": "lean", "from": 0.004},
		{"t": EYE - 0.1, "do": "own", "fn": "low", "name": "gust", "db": -8.0, "pitch": 0.5},
		{"t": EYE + T.FOUND, "do": "own", "fn": "low", "name": "ward_tick", "db": -9.0, "pitch": 0.6},
		{"t": EYE + 1.2, "do": "own", "fn": "low", "name": "step_water", "db": -13.0, "pitch": 0.6},
		{"t": RING, "do": "clip", "clip": "struck", "from": 0.004},
		{"t": RING + 0.3, "do": "own", "fn": "low", "name": "quill_nib", "db": -13.0, "pitch": 1.15},
		{"t": RING + 0.68, "do": "own", "fn": "low", "name": "quill_nib", "db": -13.0, "pitch": 1.0},
		{"t": RING + 1.06, "do": "own", "fn": "low", "name": "quill_nib", "db": -13.0, "pitch": 1.25},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.0, "says": true},
		## (his name comes up a second after it is asked for: hud.gd NAME_AT)
		{"t": CLAP - 0.75, "do": "name", "secs": 3.2, "at": 0.8},
		{"t": BACK, "do": "clip", "clip": "fold", "from": 0.004},
		{"t": BACK + T.SNAP, "do": "own", "fn": "low", "name": "click", "db": -4.0, "pitch": 0.7},
		{"t": BACK + T.BLADE - 0.06, "do": "own", "fn": "low", "name": "atkSteel", "db": -9.0, "pitch": 1.25},
	],
}


static func low(c, b: Dictionary) -> void:
	c.m.mgr.sfx.play(str(b["name"]), float(b["db"]))
	if c.m.mgr.sfx.last_player != null:
		c.m.mgr.sfx.last_player.pitch_scale = float(b["pitch"])


## HIS LINE IN THE RING'S PICTURE, by the camera behind it: where the slip's middle is from him and how wide it is (world units, `line_beside`
## 14); how close the camera is, at most, and so how big it is read; how far it begins from the ring (the screen's dots).
const LINE_AT := Vector2(74, -78)
const LINE_W := 92.0
const LINE_BIG := 3.0
const LINE_GAP := 22.0


static func his_line(c, b: Dictionary) -> void:
	c.m.call_line(LINE, float(b["secs"]))


## WHERE HE STANDS: before his gallery, the operating table and its lamp well before him: nothing between him and the eye. From the gallery's
## own place on the floor (its anchor; the audience is hung from it too).
const GALLERY := Vector2(37.6042, 165.6042)
const FROM_GALLERY := Vector2(3.6, 3.6)
## Where the hero stands: to his right on the picture, a little nearer the eye, on open boards.
const MARK := Vector2(4.6, -2.7)


static func mark(_c) -> Vector2:
	return GALLERY + FROM_GALLERY + MARK


static func scene_of(m):
	return m.get_meta("physician_scene") if m.has_meta("physician_scene") and is_instance_valid(m.get_meta("physician_scene")) else null


static func audience_of(m):
	return m.get_meta("physician_audience") if m.has_meta("physician_audience") and is_instance_valid(m.get_meta("physician_audience")) else null


static func there(m) -> bool:
	return PHYSICIAN_INTRO and load("res://scripts/boss_cine.gd").BOSS_INTROS and m.mgr != null and m.mgr.map != null and int(m.mgr.map.depth) == 14 \
		and FileAccess.file_exists(DIR + "/physician_entrance.json")


## HIS AUDIENCE TAKEN IN, as he is set down on his floor (act2/physician.gd spawned).
static func seat(m) -> void:
	if not there(m) or audience_of(m) != null:
		return
	var a := Audience.new()
	a.m = m
	m.set_meta("physician_audience", a)
	m.mgr.add_child.call_deferred(a)


## AT HIS WORK, from the moment his floor is laid (boss_cine.gd wait).
static func at_work(m) -> Dictionary:
	if not there(m) or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var own = load("res://scripts/boss_cines/physician.gd")
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = GALLERY + FROM_GALLERY
	sc.at = Iso.to_screen(sc.world.x, sc.world.y)
	sc.own_art = m.art
	sc.art = own.figure("physician_entrance")[0]
	var e: Array = own.figure("physician_entrance_eye", true)
	sc.eye = e[0]
	sc.pics = e[1]
	m.art = sc.art
	m.set_meta("physician_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": MARK.normalized()}


## A figure of the entrance's, and what else its file says; `near`: its sheets not taken in till they are wanted.
static func figure(name: String, near := false) -> Array:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, name]))
	return [BakedFigure.new(DIR, name, data["info"], false, near), data.get("pics", {})]


## A picture of a figure's, on `s`: its point at the sprite's place.
static func show_on(s: Sprite2D, art, i: int, up := 0.0) -> void:
	if int(s.get_meta("pic", -1)) == i:
		return
	s.set_meta("pic", i)
	var f: Array = art._frames[i]
	var p: Dictionary = art._parts[int(f[5])]
	var k := int(f[0])
	if art.sheets[k] == null:
		art.sheets[k] = load(art._paths[k])
	s.texture = art.sheets[k]
	s.region_enabled = true
	s.region_rect = Rect2(f[1], f[2], f[3], f[4])
	s.offset = -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1)) - Vector2(0, up)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`), cut from shot to shot: the theatre, both of them in it; close on him at his lens, the first row over his
## shoulder; the theatre again, for the knock, the whole of him and of his house; behind the ring, he is where his line will stand clear of it.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	if t < CLOSE:
		return {"at": sc.at + Vector2(40, -106), "zoom": lerpf(1.5, 1.6, _e(0.0, CLOSE, t)) * k}
	if t < RAISE:
		return {"at": sc.at + Vector2(12, -116), "zoom": lerpf(3.1, 3.3, (t - CLOSE) / T.LOOK) * k}
	var z := 1.6 * k
	# (while the eye goes out and the ring comes in there is a blink of black: it moves in that)
	if t >= RING and t < BACK:
		# (his line, as big as there is room for beside the ring, up to LINE_BIG: close by it, level with the hero's chest)
		var room: float = V.x / 2.0 - sc.ring_px(V) - LINE_GAP * k - 26.0
		var big := minf(LINE_BIG * k, room / LINE_W)
		var x: float = sc.ring_px(V) + LINE_GAP * k + LINE_W * big / 2.0
		return {"at": sc.at + LINE_AT - Vector2(x, 10.0 * k) / big, "zoom": big}
	# (his name comes up under his feet)
	if t >= BACK:
		return {"at": sc.at + Vector2(38, -92), "zoom": 1.48 * k}
	return {"at": sc.at + Vector2(38, -108), "zoom": z}


## THE SURGEON'S LINES, laid on the hero's own picture as it is that frame, wherever there is hero under them: three curves in the picture's own
## dots from the hero's feet (y down), broken into dashes along their length. `drawn`: how much of all three is there (0 to 3), one after
## another. A pale pink, a dark edge under it, so that it reads on steel and on red alike.
const CUTS := """shader_type canvas_item;
render_mode unshaded;
uniform vec2 pts[15];
uniform float drawn = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float seg(vec2 p, vec2 a, vec2 b, out float h) {
	vec2 d = b - a;
	h = clamp(dot(p - a, d) / max(dot(d, d), 0.001), 0.0, 1.0);
	return length(p - a - d * h);
}
void fragment() {
	// (half a dot of the hero's own: a pencil's line)
	vec2 p = floor(at * 2.0) / 2.0 + 0.25;
	float a = texture(TEXTURE, UV).a;
	float lit = 0.0;
	float dark = 0.0;
	for (int c = 0; c < 3; c++) {
		float whole = 0.0;
		for (int i = 0; i < 4; i++) { whole += length(pts[c * 5 + i + 1] - pts[c * 5 + i]); }
		float upto = clamp(drawn - float(c), 0.0, 1.0) * whole;
		float gone = 0.0;
		float best = 99.0;
		float where = 0.0;
		for (int i = 0; i < 4; i++) {
			float h;
			vec2 A = pts[c * 5 + i];
			vec2 B = pts[c * 5 + i + 1];
			float d = seg(p, A, B, h);
			if (d < best) { best = d; where = gone + h * length(B - A); }
			gone += length(B - A);
		}
		if (where >= upto) { continue; }
		float on = step(fract(where / 4.0), 0.62);
		if (best < 0.7 && on > 0.5) { lit = 1.0; }
		if (best < 1.2) { dark = 1.0; }
	}
	COLOR = lit > 0.5 ? vec4(1.0, 0.8, 0.88, a) : vec4(0.1, 0.02, 0.09, a * dark * 0.6);
}"""


## HIS AUDIENCE: each patient a picture of their own, hung from their seat; the benches behind the rows, the rails before them, the lamps on the
## rails' ends. Till he is met, in the dark and bowed, one now and then nodding; the scene says what they do in it; else up, their heads after
## the hero.
class Audience extends Node:
	const UPS := 5
	var m
	var look
	var art
	var pics: Dictionary
	var at: Vector2
	var seats: Array = []
	var lamps: Array = []
	## (each lamp's light, 0 to 1; what they do: "bow", "up", "turn", "clap", "watch")
	var lit := [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
	var doing := "watch"
	var _clock := 0.0
	var _nod := {"i": -1, "t": 0.0, "next": 2.0}
	var _pat := 0.0
	var clap_loud := 1.0

	func _ready() -> void:
		process_priority = 49

	func _build() -> void:
		var own = load("res://scripts/boss_cines/physician.gd")
		var f: Array = own.figure("physician_entrance_house")
		art = f[0]
		pics = f[1]
		at = Iso.to_screen(GALLERY.x, GALLERY.y)
		# (drawn one after another at the gallery's own depth, the last row first)
		var n := 0
		for tier in [2, 1, 0]:
			n = _put(int(pics["bench"][tier]), Vector2.ZERO, n)[1]
			var row: Array = []
			for i in pics["seats"].size():
				if int(pics["seats"][i]["tier"]) == tier:
					row.append(i)
			row.sort_custom(func(a, b): return pics["seats"][a]["at"][1] < pics["seats"][b]["at"][1])
			for i in row:
				var q: Dictionary = pics["seats"][i]
				var r := _put(int(q["bow"][0]), Vector2(q["at"][0], q["at"][1]), n)
				n = r[1]
				seats.append({"s": r[0], "q": q, "i": i, "tempo": 0.3 + 0.2 * fposmod(i * 0.618, 1.0), "off": fposmod(i * 0.377, 1.0), "look": 2, "wait": 0.0})
			n = _put(int(pics["rail"][tier]), Vector2.ZERO, n)[1]
			for i in [tier * 2, tier * 2 + 1]:
				var r2 := _put(int(pics["lamp"][0]), Vector2(pics["lamps"][i][0], pics["lamps"][i][1]), n)
				n = r2[1]
				lamps.append({"s": r2[0], "i": i, "at": at + Vector2(pics["lamps"][i][0], pics["lamps"][i][1]), "glow": _glow(at + Vector2(pics["lamps"][i][0], float(pics["lamps"][i][1]) - 11.0))})

	func _put(i: int, off: Vector2, n: int) -> Array:
		var s := Sprite2D.new()
		s.centered = false
		var down := 0.004 * (n + 1)
		s.position = at + Vector2(off.x, down)
		s.set_meta("down", down - off.y)
		load("res://scripts/boss_cines/physician.gd").show_on(s, art, i, down - off.y)
		look.stands.add_child(s)
		return [s, n + 1]

	func _glow(p: Vector2) -> Sprite2D:
		var g := GradientTexture2D.new()
		g.width = 64
		g.height = 64
		g.fill = GradientTexture2D.FILL_RADIAL
		g.fill_from = Vector2(0.5, 0.5)
		g.fill_to = Vector2(1.0, 0.5)
		g.gradient = Gradient.new()
		g.gradient.set_color(0, Color(0.78, 0.86, 0.5, 0.2))
		g.gradient.set_color(1, Color(0.78, 0.86, 0.5, 0.0))
		var s := Sprite2D.new()
		s.texture = g
		s.scale = Vector2.ONE * 1.8
		s.position = p
		s.z_index = 5
		var q := CanvasItemMaterial.new()
		q.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		s.material = q
		look.stands.add_child(s)
		return s

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.mgr == null or m.mgr.main == null:
			queue_free()
			return
		if art == null:
			look = m.mgr.main.look
			if look == null or not is_instance_valid(look) or look.get("stands") == null or look.stands == null:
				return
			_build()
		if not is_instance_valid(look):
			queue_free()
			return
		_clock += dt
		var hero = m.mgr.hero
		if hero == null or not is_instance_valid(hero):
			return
		# (far off, nothing of it moves)
		if hero.world.distance_to(GALLERY) > 26.0:
			return
		var now := "bow" if m.dead else doing
		_nodding(dt, now == "bow" and not m.dead)
		for L in lamps:
			var k: float = lit[int(L["i"])]
			_show(L["s"], int(pics["lamp"][1 if k > 0.3 else 0]))
			(L["glow"] as Sprite2D).modulate.a = k
			(L["s"] as Sprite2D).modulate = Color.WHITE * lerpf(0.35, 1.0, k) + Color(0, 0, 0, 1)
			if k > 0.0:
				look.spot((L["at"] + Vector2(0, 12)) / 2.0, 46.0, 0.6 * k)
		var all := 0.0
		for k in lit:
			all += float(k) / 6.0
		if all > 0.0:
			look.spot((at + Vector2(0, -40)) / 2.0, 120.0, 0.55 * all)
		for S in seats:
			_sit(S, now, hero, dt)
			# (as light as the lamps near them make them; in the dark, only just there)
			var lv := 0.0
			for L in lamps:
				lv += float(lit[int(L["i"])]) * clampf(1.35 - (L["at"] as Vector2).distance_to(at + Vector2(S["q"]["at"][0], S["q"]["at"][1])) / 130.0, 0.1, 1.0)
			var c := lerpf(0.2, 1.0, clampf(lv / 1.7, 0.0, 1.0))
			(S["s"] as Sprite2D).modulate = Color(c, c, lerpf(c, 1.0, 0.12 * (1.0 - c)), 1.0)
		if now == "clap":
			_clapping(dt)

	func _show(s: Sprite2D, i: int) -> void:
		load("res://scripts/boss_cines/physician.gd").show_on(s, art, i, float(s.get_meta("down")))

	func _sit(S: Dictionary, now: String, hero, dt: float) -> void:
		var q: Dictionary = S["q"]
		var s: Sprite2D = S["s"]
		match now:
			"bow":
				var i := 0
				if int(_nod["i"]) == int(S["i"]):
					var t: float = _nod["t"]
					i = 1 if t < 0.5 else 2 if t < 1.1 else 3 if t < 1.45 else 0
				_show(s, int(q["bow"][i]))
			"up":
				# (snapped up, all of them straight before them)
				_show(s, int(q["up"][2]))
			"clap":
				var p := fposmod(_clock / float(S["tempo"]) + float(S["off"]), 1.0)
				_show(s, int(q["clap"][0 if p < 0.42 else 1 if p < 0.6 or p > 0.86 else 2]))
			_:
				# (round to the hero: which of the five ways; in his fight each a little after the last)
				S["wait"] = float(S["wait"]) - dt
				if float(S["wait"]) <= 0.0 or now == "turn":
					S["wait"] = 0.14 + 0.3 * float(S["off"])
					var here: Vector2 = Iso.to_world(at + Vector2(q["at"][0], q["at"][1]))
					var d: Vector2 = hero.world - here
					# (they sit facing the middle of the theatre from round it: that way from their place on the curve)
					var mid := GALLERY + Vector2(1.5, 1.5)
					var face := (mid - here).angle()
					S["look"] = clampi(roundi(rad_to_deg(wrapf(face - d.angle(), -PI, PI)) / 26.0) + 2, 0, UPS - 1)
				_show(s, int(q["up"][int(S["look"])]))

	## (one of them, now and then, going off and jerking awake)
	func _nodding(dt: float, on: bool) -> void:
		_nod["t"] = float(_nod["t"]) + dt
		if int(_nod["i"]) >= 0:
			if float(_nod["t"]) > 1.45 or not on:
				_nod = {"i": -1, "t": 0.0, "next": randf_range(1.2, 3.4)}
		elif on and float(_nod["t"]) > float(_nod["next"]):
			_nod = {"i": randi() % 18, "t": 0.0, "next": 0.0}

	## (bandaged hands: soft, dull, many)
	func _clapping(dt: float) -> void:
		_pat -= dt
		if _pat > 0.0 or clap_loud <= 0.02:
			return
		_pat = randf_range(0.05, 0.1)
		var sfx = m.mgr.sfx
		sfx.play(["step_carpet", "tut_step", "step_earth"].pick_random(), -11.0 + linear_to_db(clap_loud))
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = randf_range(0.95, 1.5)

	func _exit_tree() -> void:
		for a in seats + lamps:
			for k in ["s", "glow"]:
				if a.has(k) and is_instance_valid(a[k]):
					a[k].queue_free()


## THE SCENE'S OWN THINGS, by its clock: the light on him, the lamps, what his audience does, the eye and the ring; and his fight's pictures given
## back to him, at the scene's end or cut short.
class Scene extends Node:
	var m
	var look
	var world: Vector2
	var at: Vector2
	var art
	var own_art
	var eye
	var pics: Dictionary
	var done := false
	var _over: Node2D
	var _black: ColorRect
	var _face: Node2D
	var _eye: Sprite2D
	var _ring: Node2D
	var _man: Node2D
	var _copies: Array = []
	var _lines: Sprite2D
	var _img := {}
	var _wipe := 0.0

	func _ready() -> void:
		# (after the stage, which turns the hero to him)
		process_priority = 50

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		var own = load("res://scripts/boss_cines/physician.gd")
		var A = own.audience_of(m)
		if c == null:
			_give_back()
			if A != null and A.doing != "clap":
				# (cut short)
				_settle(A)
			_clear()
			return
		var hero = m.mgr.hero
		look.spot((at + Vector2(0, -50)) / 2.0, 70.0, 0.95)
		if not c.waiting:
			# (his fight's pictures, which nothing holds while these are on him, kept in hand for the moment it begins: monsters.gd _hold_near)
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
			# (no ghost of a thumb over it, for one who has only begun: guide.gd)
			if m.mgr.main.guide != null:
				m.mgr.main.guide.gesture = {}
		if c.waiting:
			# (his work under a name of its own, so that the stage takes the scene up wherever he is in it: the cut to him hides the join)
			if str(m._list) == "idle" and art.has("wipe"):
				m.loop_list = "wipe"
				m._set_list("wipe", true)
			if A != null:
				A.doing = "bow"
				A.lit = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
			if hero != null and is_instance_valid(hero):
				var d: float = hero.world.distance_to(world)
				if d < 18.0:
					eye.fetch()
					eye.collect()
				_wiping(dt, d)
			return
		var t: float = c.t
		if t >= OVER - 0.001:
			_give_back()
			if A != null:
				A.doing = "clap"
				_fade_clap(A)
			_clear()
			return
		if t < CLOSE:
			_wiping(dt, 5.0)
		if A != null:
			for i in 6:
				var k := clampf((t - float(LAMP[0]) - float(LAMP[1]) * i) / 0.12, 0.0, 1.0)
				# (each catches, sinks, and comes up)
				if k > 0.0 and float(A.lit[i]) == 0.0:
					own.low(c, {"name": "click", "db": -13.0, "pitch": 0.8 + 0.05 * i})
				A.lit[i] = k * (0.55 + 0.45 * _e(0.12, 0.3, t - float(LAMP[0]) - float(LAMP[1]) * i))
			A.doing = "bow" if t < KNOCK or str(m._list) == "raise" else "up" if t < TURN else "turn" if t < CLAP else "clap"
		# (his line goes out with the ring)
		if t >= SAY and str(m._said) == LINE:
			m._said_t = clampf((BACK - t) * 2.5, 0.0, float(m._said_t))
		_cover(c, t)

	func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	## (the cloth on the glass, heard from near)
	func _wiping(dt: float, d: float) -> void:
		_wipe -= dt
		var on: bool = str(m._list) == "wipe" and fmod(float(m._anim_t), 4.0) < 2.1
		if _wipe > 0.0 or not on or d > 12.0:
			return
		_wipe = 0.55
		var sfx = m.mgr.sfx
		sfx.play("owl_ruffle", -15.0 - d * 0.7)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = randf_range(1.25, 1.4)

	func _settle(A) -> void:
		A.doing = "watch"
		A.lit = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]

	## (the clapping goes on into his fight, and dies away)
	func _fade_clap(A) -> void:
		var tw: Tween = A.create_tween()
		tw.tween_interval(0.7)
		tw.tween_property(A, "clap_loud", 0.0, 1.8)
		tw.tween_callback(func() -> void:
			A.doing = "watch"
			A.clap_loud = 1.0)
		A.lit = [1.0, 1.0, 1.0, 1.0, 1.0, 1.0]

	# --- the eye, and what it sees: laid over the world, in the screen's own dots from its middle ---

	## How many of the screen's dots to one of theirs: as big as holds the ring whole between the bars and, near a square screen, at its sides.
	func dots(V: Vector2) -> float:
		return minf(V.y * 0.82 / 240.0, V.x / 430.0)

	## (the ring's picture: near a square screen smaller, so that his line has room beside it)
	func ring_dots(V: Vector2) -> float:
		return minf(dots(V), V.x / 560.0)

	func ring_px(V: Vector2) -> float:
		return 118.0 * ring_dots(V)

	func _spr(p: Node2D, key: String, i := 0) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		load("res://scripts/boss_cines/physician.gd").show_on(s, eye, int(pics[key][i]))
		p.add_child(s)
		return s

	func _make() -> void:
		_over = Node2D.new()
		# (over the hero's own sparks and the game's writing in the world)
		_over.z_index = 70
		_over.z_as_relative = false
		m.mgr.add_child(_over)
		_black = ColorRect.new()
		_black.color = Color(0.02, 0.018, 0.025)
		_black.size = Vector2(6000, 4000)
		_black.position = -_black.size / 2.0
		_over.add_child(_black)
		_face = Node2D.new()
		_over.add_child(_face)
		_eye = _spr(_face, "eye")
		_eye.position = Vector2(pics["glass"][0], pics["glass"][1])
		_spr(_face, "face")
		_ring = Node2D.new()
		_over.add_child(_ring)
		_spr(_ring, "boards")
		_man = Node2D.new()
		_ring.add_child(_man)
		_spr(_ring, "through")

	func _cover(c, t: float) -> void:
		# (till two pictures after the camera is back: it moves a picture after it is told to)
		if t < EYE or t >= BACK + 0.06:
			_uncover()
			return
		if _over == null:
			_make()
		var V: Vector2 = m.get_viewport().get_visible_rect().size
		var inv: Transform2D = m.get_viewport().get_canvas_transform().affine_inverse()
		_over.global_transform = inv * Transform2D(0.0, V / 2.0)
		if m._say_node != null:
			m._say_node.z_as_relative = false
			m._say_node.z_index = 71
		var k := dots(V)
		_face.visible = t < RING - 0.04
		_ring.visible = t >= RING + 0.07 and t < BACK
		if _face.visible:
			var u := t - EYE
			var E: Array = pics["eye"]
			load("res://scripts/boss_cines/physician.gd").show_on(_eye, eye, int(E[clampi(int(u * 30.0), 0, E.size() - 1)]))
			# (he comes the last of the way in, and is never quite still)
			var z := k * (lerpf(0.86, 1.0, 1.0 - pow(1.0 - clampf(u / 0.22, 0.0, 1.0), 3.0)))
			_face.scale = Vector2(z, z)
			_face.position = Vector2(0.0, roundf(1.6 * sin(u * 2.4))) * k * 0.5
		if t >= EYE and t < BACK:
			m.mgr.hero.face = Vector2(1, 1).normalized()
		if _ring.visible:
			_ring.scale = Vector2.ONE * ring_dots(V)
			_sees(t - RING)

	## THE HERO IN THE RING: every picture the hero is drawn with this frame, three dots to one, and the lines on the figure's own.
	func _sees(u: float) -> void:
		var hero = m.mgr.hero
		var n := 0
		for s in hero.get_children():
			if not (s is Sprite2D) or not s.visible or s.texture == null or s.z_index != 0 or s == hero.get("_aura") or (s.material is CanvasItemMaterial and s.material.blend_mode != CanvasItemMaterial.BLEND_MODE_MIX):
				continue
			if n >= _copies.size():
				var q := Sprite2D.new()
				_man.add_child(q)
				_copies.append(q)
			_as(_copies[n], s)
			n += 1
		for i in range(n, _copies.size()):
			_copies[i].visible = false
		var him: Sprite2D = hero._sprite
		if _lines == null:
			_lines = Sprite2D.new()
			var sh := Shader.new()
			sh.code = CUTS
			var q := ShaderMaterial.new()
			q.shader = sh
			_lines.material = q
			_man.add_child(_lines)
		_man.move_child(_lines, -1)
		_as(_lines, him)
		_lines.material.set_shader_parameter("pts", _cuts(him))
		# (three strokes, each quick, a moment between)
		_lines.material.set_shader_parameter("drawn", _e(0.3, 0.52, u) + _e(0.68, 0.9, u) + _e(1.06, 1.28, u))
		_man.scale = Vector2.ONE * 3.0 * 58.0 / maxf(46.0, _tall)
		_man.position = Vector2(0, 12.0 + _tall / 2.0 * _man.scale.y)

	func _as(o: Sprite2D, s: Sprite2D) -> void:
		o.visible = true
		o.texture = s.texture
		o.centered = s.centered
		o.offset = s.offset
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		o.flip_h = s.flip_h
		o.scale = s.scale
		o.position = s.position
		o.modulate = s.modulate

	var _tall := 58.0

	## WHERE THE LINES GO, worked out from the hero's own painted figure this frame: the crown over the feet is so tall; the neck, the shoulder and
	## the waist are where a body so tall has them, as wide as the figure is painted there (no further out than a body is: a weapon, a sleeve or a
	## cloak beside it is not the body).
	func _cuts(s: Sprite2D) -> PackedVector2Array:
		var key := s.texture.get_instance_id()
		if not _img.has(key):
			var im: Image = s.texture.get_image()
			if im.is_compressed():
				im.decompress()
			_img[key] = _measure(im, s.offset - (Vector2(im.get_size()) / 2.0 if s.centered else Vector2.ZERO))
		var B: Dictionary = _img[key]
		_tall = lerpf(_tall, float(B["tall"]), 0.2)
		return B["pts"]

	func _measure(im: Image, o: Vector2) -> Dictionary:
		var solid := func(x: float, y: float) -> bool:
			var ix := floori(x - o.x)
			var iy := floori(y - o.y)
			return ix >= 0 and iy >= 0 and ix < im.get_width() and iy < im.get_height() and im.get_pixel(ix, iy).a > 0.6
		# (the crown: the first of a run of rows filled over the feet's middle)
		var top := -58.0
		for y in range(floori(o.y), -20):
			var ok := true
			for d in 5:
				var got := 0
				for x in range(-5, 6):
					got += 1 if solid.call(x, y + d) else 0
				ok = ok and got >= 4
			if ok:
				top = y
				break
		# (a tall hat is not the body: every hero stands on the same bones, 58 from the feet to the crown)
		var tall := -top
		var H := minf(tall, 58.0)
		top = -H
		# (a row's painted run through its middle, `most` of the height out at most)
		var run := func(at_h: float, most: float) -> Vector2:
			var y := top + at_h * H
			var x0 := 0.0
			while x0 > -most * H and solid.call(x0 - 1.0, y):
				x0 -= 1.0
			var x1 := 0.0
			while x1 < most * H and solid.call(x1 + 1.0, y):
				x1 += 1.0
			return Vector2(x0, x1)
		var N: Vector2 = run.call(0.37, 0.15)
		var S: Vector2 = run.call(0.46, 0.24)
		var W: Vector2 = run.call(0.62, 0.2)
		var Y := func(h: float) -> float: return top + h * H
		var pts := PackedVector2Array()
		for q in [[N.x, 0.315], [N.x * 0.6, 0.35], [(N.x + N.y) / 2.0, 0.365], [N.y * 0.6, 0.35], [N.y, 0.315]]:
			pts.append(Vector2(q[0], Y.call(q[1])))
		for q in [[N.y * 0.8, 0.375], [S.y * 0.75, 0.4], [S.y - 1.0, 0.45], [S.y - 1.5, 0.52], [S.y * 0.6, 0.58]]:
			pts.append(Vector2(q[0], Y.call(q[1])))
		for q in [[W.x + 1.0, 0.6], [W.x * 0.5, 0.645], [(W.x + W.y) / 2.0, 0.66], [W.y * 0.5, 0.645], [W.y - 1.0, 0.6]]:
			pts.append(Vector2(q[0], Y.call(q[1])))
		return {"tall": tall, "pts": pts}

	func _uncover() -> void:
		if _over != null and is_instance_valid(m) and m._say_node != null:
			m._say_node.z_as_relative = true
			m._say_node.z_index = 52
		if _over != null and is_instance_valid(_over):
			_over.queue_free()
		_over = null
		_copies = []
		_lines = null

	# --- his fight's own again ---

	func _give_back() -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		_uncover()
		if is_instance_valid(m) and m.has_meta("physician_scene"):
			m.remove_meta("physician_scene")
		queue_free()

	func _exit_tree() -> void:
		_uncover()
