## THE TURNKEY PAINTED ANEW (floor 2's Cell Row, a pack's leader: turnkey.gd): the switch, his pictures, his list of colours, and what he sends out.
## OFF till the owner's yes; `--turnkeyanew=1` turns it on for a run (anew.gd WITH: `--bossesanew=1` turns him on with the others). His painter and his
## moves: src/art/turnkey_anew.ts, _moves.ts (baked by tools/turnkey_anew_bake.ts); his irons off his hand: tools/turnkey_anew_fx_bake.ts.
## His rules, their times, reaches and numbers are turnkey.gd's and cell_row.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")

static var TURNKEY_ANEW := false

const DRAWN := "turnkey_anew"
const DIR := "res://assets/monsters"
const ROW := "res://assets/cellrow/"
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 3000
## Where the cosh comes down, tiles before him.
const COSH_AT := 1.35
## Where his irons leave his hand, tiles before him the way his picture faces; and how long till they are on their line from there.
const HAND_AT := 2.0
const TO_LINE := 0.2
const PINK := [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ff9a62"), Color("#ffe08a")]
const DUST := [Color("#2c2c4a"), Color("#474a68"), Color("#6c7288"), Color("#969eac")]
static var _tex := {}
static var _fx = null


static func moments() -> String:
	return "%s/%s.json" % [DIR, DRAWN] if TURNKEY_ANEW else "%s/turnkey8.json" % DIR


## His figure in place of today's, as he is made (turnkey.gd begun).
static func dress(m) -> void:
	if not TURNKEY_ANEW or m.mgr == null or m.art == null:
		return
	var F: Dictionary = m.mgr._figures
	if not F.has(DRAWN):
		var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s_lists.json" % [DIR, DRAWN]))
		F[DRAWN] = m.art.get_script().new(DIR, DRAWN, info)
		F[DRAWN].keep_ms = KEEP_MS
	m.art = F[DRAWN]


static func mine(m) -> bool:
	return m.art != null and m.art.name == DRAWN


## Each picture of him (turnkey.gd shown): his colours looked up in his list; what he may show next held while the hero is near; fallen, he is two
## tones darker and colder within the second.
static func shows(m) -> void:
	var S: Sprite2D = m._sprite
	if S.material == null or not S.material.has_meta("clips"):
		S.material = All.ink(load("%s/%s_ink.png" % [DIR, DRAWN]))
	_sounds(m)
	if m.dead:
		var k: float = clampf((m._dead_for - 2.4) / 0.6, 0.0, 1.0)
		S.modulate = Color.WHITE.lerp(Color(0.62, 0.62, 0.74), k)
		return
	var now := Time.get_ticks_msec()
	if now < int(m.get_meta("held_ms", 0)) or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 14.0:
		return
	m.set_meta("held_ms", now + 400)
	var here: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	for l in ["idle", "attack", "irons"]:
		m.art.want(l, here)
	for turn in [PI / 4.0, -PI / 4.0]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y, true)[0])
	if m.life < m.max_life * 0.4:
		m.art.want("die", here)


## His keys, heard: as he whirls, as the cosh comes down on them, and as the cloak pours. [list, seconds, sound, how loud (dB), how high]
const SOUNDS := [["irons", 0.34, "f3_chains", -7.0, 1.35], ["irons", 0.7, "f3_chains", -8.0, 1.6], ["attack", 0.84, "f3_chains", -9.0, 1.5], ["die", 0.14, "chain_snap", -7.0, 1.6],
	["die", 1.16, "f3_chains", -3.0, 1.2], ["die", 1.42, "coin", 0.0, 0.6], ["die", 1.6, "coin", -4.0, 0.8]]


static func _sounds(m) -> void:
	var t: float = m._anim_t
	var was: Array = m.get_meta("heard", ["", 0.0])
	var from: float = float(was[1]) if was[0] == m._list and t >= float(was[1]) else -1.0
	m.set_meta("heard", [m._list, t])
	if m.mgr.sfx == null or not m.visible:
		return
	for q in SOUNDS:
		if q[0] == m._list and from < q[1] and t >= q[1] and t < float(q[1]) + 0.2:
			m.mgr.sfx.play(q[2], q[3])
			if m.mgr.sfx.last_player != null:
				m.mgr.sfx.last_player.pitch_scale = q[4]


## THE VAULT'S KEY, left spinning where he fell, IS the one the hero takes: it lies where his pictures spin it, and is not drawn as the game's own till
## they have laid it flat. (When it may be taken is as ever.)
const SPUN := 0.76
const LAID := 2.36


static func key_at(m) -> Vector2:
	return m.world + axis(m) * SPUN


## The way his picture faces: one of eight, where he himself faces any way. What leaves his hand or his cosh begins there.
static func axis(m) -> Vector2:
	return Facings.axis(m.art, m.face)


static func key_hid(key: Node2D) -> void:
	key.modulate.a = 0.0
	# (its name, its light and its shaft with it: held back by one that stands in their place)
	var none := Node2D.new()
	key.add_child(none)
	key._named = none
	var laid := key.create_tween()
	laid.tween_interval(LAID)
	laid.tween_callback(func() -> void:
		key.modulate.a = 1.0
		key._named = null
		none.queue_free())


# --- WHAT HE SENDS OUT (cell_row.gd _draw_air) -------------------------------------------------------------------------------------------------

static func _pic(name: String) -> Texture2D:
	if not _tex.has(name):
		_tex[name] = load(ROW + name + ".png")
	return _tex[name]


static func _h(i: int, k: int) -> float:
	return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)


## HIS LINE OF THROW: a chain run out over the floor from him, link by link, slack; it pulls taut as he whirls, and burns from pink to gold; an open
## shackle at its end. `a`, `b` tiles; `k` how far along the warning is (1: it holds still).
static func line(air: CanvasItem, a: Vector2, b: Vector2, k: float) -> void:
	var A := Iso.to_screen(a.x, a.y)
	var B := Iso.to_screen(b.x, b.y)
	var full := A.distance_to(B)
	if full < 1.0:
		return
	var u := (B - A) / full
	var reach := full * clampf(k * 1.5, 0.0, 1.0)
	var slack := (1.0 - smoothstep(0.35, 0.9, k)) * 9.0
	# (a link lies on the floor: as long as the floor makes it that way, and as broad)
	var W := Iso.to_screen(b.x - a.x, b.y - a.y).normalized()
	var side_w: Vector2 = (b - a).normalized().rotated(PI / 2.0) * 0.13
	var v := Iso.to_screen(side_w.x, side_w.y)
	var step := Iso.to_screen((b - a).normalized().x * 0.3, (b - a).normalized().y * 0.3).length()
	var tone := 1.0 + 2.6 * k
	var col: Color = PINK[int(tone)].lerp(PINK[mini(int(tone) + 1, 4)], fposmod(tone, 1.0))
	# (thrown up the screen it begins past his own back, not on it)
	var past := 18.0 + 62.0 * maxf(0.0, -u.y)
	var n := int((reach - past) / step)
	for i in n:
		var d := past + (i + 0.5) * step
		var off := v.normalized() * slack * sin(i * 0.62) * minf(1.0, i / 5.0)
		var off1 := v.normalized() * slack * sin((i + 1) * 0.62) * minf(1.0, (i + 1) / 5.0)
		var c := A + u * d + off
		var w := (W * step + off1 - off).normalized()
		var fade := clampf((n - i) / 3.0, 0.35, 1.0)
		var hot := col.lerp(PINK[4], 0.55 if i % 7 == int(k * 21.0) % 7 else 0.0)
		if i % 2 == 0:
			var L := step * 0.72
			var ring := PackedVector2Array([c - w * L - v * 0.45, c - w * L * 0.5 - v, c + w * L * 0.5 - v, c + w * L - v * 0.45, c + w * L + v * 0.45, c + w * L * 0.5 + v, c - w * L * 0.5 + v, c - w * L + v * 0.45, c - w * L - v * 0.45])
			var under := PackedVector2Array()
			for p in ring:
				under.append(p + Vector2(0, 2))
			air.draw_polyline(under, Color(0.05, 0.02, 0.1, 0.6 * fade), 3.0)
			air.draw_polyline(ring, Color(PINK[1], 0.9 * fade), 3.0)
			# (its edge toward the light, thinner and hotter)
			air.draw_polyline(ring.slice(0, 5) if v.y > 0.0 else ring.slice(4, 9), Color(hot, fade), 2.0)
		else:
			air.draw_line(c - w * step * 0.62 + Vector2(0, 2), c + w * step * 0.62 + Vector2(0, 2), Color(0.05, 0.02, 0.1, 0.6 * fade), 4.0)
			air.draw_line(c - w * step * 0.62, c + w * step * 0.62, Color(PINK[1], fade), 4.0)
			air.draw_line(c - w * step * 0.5 - Vector2(0, 1), c + w * step * 0.5 - Vector2(0, 1), Color(hot, fade), 2.0)


## THE COSH ON THE FLOOR: torn dust in the floor's own colours, low, gone in a third of a second, and a dozen chips of stone. `at` tiles, `t` seconds since.
static func thud(air: CanvasItem, at: Vector2, t: float) -> void:
	var o := Iso.to_screen(at.x, at.y)
	var k := t / 0.34
	if k < 1.0:
		var out := 1.0 - (1.0 - k) * (1.0 - k)
		for i in 9:
			var a := TAU * (i + 0.7 * _h(i, 3)) / 9.0
			var r := (18.0 + 26.0 * out) * (0.7 + 0.5 * _h(i, 5))
			var c := o + Vector2(cos(a) * r, sin(a) * r * 0.5 - 5.0 * out * _h(i, 6))
			var s := (5.0 + 5.0 * _h(i, 7)) * (1.0 - 0.75 * k)
			var pts := PackedVector2Array()
			for j in 6:
				var g := TAU * j / 6.0 + a
				pts.append((c + Vector2(cos(g) * s * (0.55 + 0.7 * _h(i * 7 + j, 8)), sin(g) * s * 0.55 * (0.55 + 0.7 * _h(i * 7 + j, 9)))).round())
			air.draw_colored_polygon(pts, Color(DUST[i % 3], 0.7 * (1.0 - k)))
	for i in 12:
		var life := 0.28 + 0.22 * _h(i, 1)
		if t > life:
			continue
		var a := TAU * _h(i, 2)
		var go := 60.0 + 90.0 * _h(i, 4)
		var up := (90.0 + 130.0 * _h(i, 11)) * t - 560.0 * t * t
		var p := (o + Vector2(cos(a) * go * t, sin(a) * go * t * 0.5 - maxf(0.0, up))).round()
		var s := 2.0 + floorf(2.0 * _h(i, 12))
		air.draw_rect(Rect2(p + Vector2(0, 1), Vector2(s, s)), DUST[0])
		air.draw_rect(Rect2(p, Vector2(s, s - 1.0)), DUST[2 + i % 2])


## HIS IRONS off his hand: in the air, on the hero's ankles, lying where they fell. `R`: the row (cell_row.gd).
static func irons(air: CanvasItem, R) -> void:
	if _fx == null:
		_fx = JSON.parse_string(FileAccess.get_file_as_string(ROW + "irons_anew.json"))
	var I: Dictionary = R.irons
	var C: Dictionary = _fx["canvas"]
	var size := Vector2(float(C["w"]), float(C["h"]))
	var anchor := Vector2(float(C["ax"]), float(C["ay"]))
	var w: Vector2 = I["pos"]
	var t := float(I["t"])
	# (OUT OF HIS HAND: drawn from where his picture lets them go, and on to their line before they can be on anybody. Where they are, and whom they
	# strike, is the row's: `pos`)
	if I["state"] == "fly" and I.has("hand"):
		var till := clampf((float(I["aim"]) - 0.5) / float(R.IRONS_FLY), 0.03, TO_LINE)
		w += (Vector2(I["hand"]) - Vector2(I["start"])) * maxf(0.0, 1.0 - t / till)
	var at := Iso.to_screen(w.x, w.y)
	match I["state"]:
		"fly":
			var n := int(_fx["spin_frames"])
			var turn := t * float(_fx["spin_turns"]) * n
			var lift := Vector2(0, float(I["h"]) - 8.0)
			var back := -(Iso.to_screen(w.x + I["dir"].x, w.y + I["dir"].y) - at).normalized()
			# (its shade on the floor, two bars that turn with it)
			var g := TAU * turn / n + PI / 4.0
			var e := Vector2(cos(g) * 24.0, sin(g) * 12.0)
			air.draw_line(at - e, at + e, Color(0.03, 0.02, 0.08, 0.45), 5.0)
			for j in [2, 1, 0]:
				var f := posmod(int(turn) - j * 2, n)
				if t < j * 0.03:
					continue
				air.draw_texture_rect_region(_pic("irons_anew_fly"), Rect2((at - lift - anchor + back * 17.0 * j).round(), size), Rect2(f * size.x, 0, size.x, size.y), Color(1, 1, 1, [1.0, 0.34, 0.14][j]))
		"ankles":
			var moving: bool = R.hero.walked > float(I.get("walked", -1.0))
			I["walked"] = R.hero.walked
			var feet := Iso.to_screen(R.hero.world.x, R.hero.world.y)
			var f := (int(t * 8.0) % int(_fx["ankle_frames"])) if moving else 0
			var on := clampf((float(R.IRONS_SLOW_T) - t) / 0.4, 0.0, 1.0)
			air.draw_texture_rect_region(_pic("irons_anew_ankles"), Rect2((feet - anchor + Vector2(0, 2)).round(), size), Rect2(f * size.x, 0, size.x, size.y), Color(1, 1, 1, on))
			# (they snap shut: chips of hot iron, thrown up and falling)
			if t < 0.4:
				for i in 14:
					var a := TAU * _h(i, 21)
					var go := 50.0 + 110.0 * _h(i, 22)
					var up := (60.0 + 150.0 * _h(i, 23)) * t - 620.0 * t * t
					if up < 0.0 or t > 0.2 + 0.2 * _h(i, 24):
						continue
					var p := (feet + Vector2(cos(a) * go * t, sin(a) * go * t * 0.5 - 6.0 - up)).round()
					air.draw_rect(Rect2(p, Vector2(2.0 + i % 2, 2.0)), PINK[4] if t < 0.14 else PINK[3])
		"lie":
			var fade := 1.0 - clampf((t - float(R.IRONS_LIE) * 0.5) / (float(R.IRONS_LIE) * 0.5), 0.0, 1.0)
			air.draw_texture_rect(_pic("irons_anew_lie"), Rect2((at - anchor).round(), size), false, Color(0.86, 0.86, 0.94, fade))
