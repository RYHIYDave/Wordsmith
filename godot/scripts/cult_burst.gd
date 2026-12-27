## THE CULTISTS' FIRE: THE GROUND UNDER HIM IS THE CIRCLE, AND IT BURSTS (perils.gd's marks "sigil", a cultist's, and "kb_sigil", the Flame keybearer's great one).
## His words, 26 Dec 2026: “Reimagine means take the idea and redraw it without using the previous attack as a template.  I want a circle that explodes, but I don’t want
## any of the old animation influenecing the new one.”
##   HE PRESSES THE FIRE INTO THE GROUND and drags it up again (his `attack`, src/art/cult_moves.ts cPull): under where the hero stood the joints of the floor glow, smoke is
##   squeezed out of them, its stones redden and lift; he tears his hands up: IT BURSTS (src/art/cult_burst.ts, baked by tools/godot_bake_cult_burst.ts into assets/cult/burst*):
##   once, whoever stands within `r`; nothing burns on. He falls or is stopped while he pulls: it sinks back and goes cold.
##   WHAT IS THROWN IS THE GROUND THAT LAY THERE: slabs or clods, in that floor's colours (small_trolls.gd stone_here, PAVED).
##   IN A CROWD (`place`): so many under way about him at once and no more, and no two on one another: there is always a way out between them.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
const OnGround := preload("res://scripts/on_ground.gd")
const SmallTrolls := preload("res://scripts/small_trolls.gd")
const DIR := "res://assets/cult"
## (`warn`: how long the ground is seen to grow hot; `cold`: sinking back; `rest`: how long the dent lies, and fades; `most` under way within `about` tiles of him, their middles
## `apart`, one beside him so far from him: six would close round him, four never do)
const T := {"warn": 1.0, "cold": 0.45, "rest": 1.9, "fade": 0.6, "fps": 20.0, "most": 4, "about": 6.0, "apart": 2.6, "beside": 2.9}
const COUNT := {"under": 18, "cold": 5, "wisps": 18, "burst": 20, "dent": 10}
const FLAT := -5.0
static var _at = null
static var _sheets := {}
static var _cut := {}


static func _under_way(p: Dictionary) -> bool:
	return p["kind"] in ["sigil", "kb_sigil"] and float(p["t"]) < 0.0 and not p.has("cold")


## Where one more may be begun now: under him; or, where the ground is hot there already, beside him, first of all where he is going; Vector2.INF: nowhere, not now.
static func place(P) -> Vector2:
	var h = P.hero
	var hot: Array = []
	for p in P.list:
		if _under_way(p):
			var at := Vector2(p["x"], p["y"])
			if at.distance_to(h.world) < float(T["about"]):
				hot.append(at)
	if hot.size() >= int(T["most"]):
		return Vector2.INF
	for turn in [-1.0, 0.0, 60.0, -60.0, 120.0, -120.0, 180.0]:
		var at: Vector2 = h.world if turn < -0.5 and turn > -1.5 else h.world + (h.face as Vector2).normalized().rotated(deg_to_rad(turn)) * float(T["beside"])
		if hot.all(func(q): return q.distance_to(at) >= float(T["apart"])) and (at == h.world or OnGround.ground_at(P.map, at.x, at.y)):
			return at
	return Vector2.INF


## A step of one (its clock has run on already): false once it is gone. `r` how far it reaches, `casts` whether he who made it is at it still, `open` whether the hero can be struck.
static func step(P, p: Dictionary, r: float, casts: bool, open: bool, kick: float) -> bool:
	var t: float = p["t"]
	if p.has("cold"):
		return t < float(p["cold"]) + float(T["cold"])
	if t >= -float(T["warn"]) and not p.has("heard"):
		p["heard"] = true
		P.sfx.play("cult_ground", -7.0)
	if t < -0.05 and not casts:
		p["cold"] = t
		return t > -float(T["warn"])
	if t >= 0.0 and int(p["done"]) == 0:
		p["done"] = 1
		if open and P.hero.world.distance_to(Vector2(p["x"], p["y"])) <= r:
			P._hurt(p, p["dmg"])
		P.sfx.play("cult_burst", -1.0)
		P.hero.kick(kick)
	return t < float(T["rest"]) + float(T["fade"])


## Its pictures among what stands: what lies there and the ground lifting (only where there is ground), the smoke out of the joints, the burst.
static func stands(P, p: Dictionary) -> void:
	if P.stands == null:
		return
	var great: bool = p["kind"] == "kb_sigil"
	var t: float = p["t"]
	if not p.has("stone"):
		p["stone"] = SmallTrolls.stone_here(P, Vector2(p["x"], p["y"]))
	var of := "_s" if great or p["stone"] in SmallTrolls.PAVED else "_c"
	if p.has("cold"):
		# (how far it had come: a little of it only is a little to put out)
		var k := (t - float(p["cold"])) / float(T["cold"])
		_one(P, p, "fx_cb", great, "cold" + of, floori(k * COUNT["cold"]), FLAT, clampf((1.0 - k) * 2.0, 0.0, 1.0) * clampf((float(p["cold"]) + float(T["warn"])) * 2.5, 0.0, 1.0), 12.0)
		_one(P, p, "fx_cb_smoke", great, "wisps", -1)
	elif t < 0.0:
		var i := floori((1.0 + t / float(T["warn"])) * COUNT["under"]) if t >= -float(T["warn"]) else -1
		_one(P, p, "fx_cb", great, "under" + of, i, FLAT, 1.0, 14.0)
		_one(P, p, "fx_cb_smoke", great, "wisps", i, 0.0)
	else:
		_one(P, p, "fx_cb", great, "dent" + of, mini(int(COUNT["dent"]) - 1, floori(t / float(T["rest"]) * COUNT["dent"])), FLAT, clampf((float(T["rest"]) + float(T["fade"]) - t) / float(T["fade"]), 0.0, 1.0))
		_one(P, p, "fx_cb_smoke", great, "wisps", -1)
		var b := floori(t * float(T["fps"]))
		_one(P, p, "fx_cb_up", great, "burst" + of, b if b < int(COUNT["burst"]) else -1, 0.0)


static func _one(P, p: Dictionary, key: String, great: bool, list: String, i: int, deeper := 0.0, clear := 1.0, tall := 0.0) -> void:
	var s = p.get(key)
	if i < 0:
		if s != null and is_instance_valid(s):
			s.visible = false
		return
	if _at == null:
		_at = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/burst.json"))
	var file := "burst_great" if great else "burst"
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		if not _sheets.has(file):
			_sheets[file] = load("%s/%s.png" % [DIR, file])
		s.texture = _sheets[file]
		s.material = Ink.ink(DIR, "burst_%s" % p["stone"])
		p[key] = s
	var L: Array = _at[file][list]
	var q: Array = L[mini(i, L.size() - 1)]
	var scr := Iso.to_screen(p["x"], p["y"]).round()
	s.visible = true
	s.modulate.a = clear
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(scr.x, scr.y + 16.0 * deeper)
	s.offset = Vector2(-float(q[4]), -float(q[5]) - 16.0 * deeper)
	if deeper < 0.0:
		# (what lies there: only where there is ground. Its lifting stones stand a little over it)
		OnGround.cut(s, P.map, tall)


## (a floor left: the great one's sheet is held only while it is wanted)
static func clear() -> void:
	_sheets.clear()
