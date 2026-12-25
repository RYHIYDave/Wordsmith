## THE TURNKEY PAINTED ANEW, HIM OF THE GREAT KEY (floor 2's Cell Row, a pack's leader): the switch, his pictures, his list of colours, and what he sends out.
## OFF till the owner's yes; `--turnkeyanew=1` turns it on for a run (anew.gd WITH: `--bossesanew=1` turns him on with the others). His painter and his
## moves: src/art/turnkey_key.ts, _moves.ts (baked by tools/turnkey_key_bake.ts); his lock's floor and bars: tools/turnkey_key_fx_bake.ts.
## His rules with the switch on: turnkey_key.gd (off: turnkey.gd, as ever).
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")

static var TURNKEY_ANEW := false

const DRAWN := "turnkey_anew"
const DIR := "res://assets/monsters"
const ROW := "res://assets/cellrow/"
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 900
const PINK := [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ff9a62"), Color("#ffe08a")]
const DUST := [Color("#2c2c4a"), Color("#474a68"), Color("#6c7288"), Color("#969eac")]
static var _tex := {}
static var _fx = null


## His rules, as he is made (monster.gd setup).
static func rules():
	return load("res://scripts/turnkey_key.gd").new()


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
		var k: float = clampf((m._dead_for - 3.5) / 0.5, 0.0, 1.0)
		S.modulate = Color.WHITE.lerp(Color(0.62, 0.62, 0.74), k)
		return
	var now := Time.get_ticks_msec()
	if now < int(m.get_meta("held_ms", 0)) or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 14.0:
		return
	m.set_meta("held_ms", now + 400)
	var here: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	for l in ["idle", "right"] + m.h2.soon():
		m.art.want(l, here)
	for turn in [PI / 4.0, -PI / 4.0]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y, true)[0])
	if m.life < m.max_life * 0.4:
		m.art.want("die", here)


## HOW HE SOUNDS: one act, one sound, of what it is: iron and stone, deep; his keys ring once, low, as he comes and as they slide off him. Nothing at his steps, nothing
## as he is struck (the hero's blade is heard). Of a sound with several takes the one that fits is named: they are not alike.
## `said`: what he has played, for a film's list of sounds (check_turnkey_anew.gd).
static var said: Array = []
static func say(s, name: String, db: float, pitch := 1.0, take := 0) -> void:
	if s == null:
		return
	var n := int(s.played.get(name, 0))
	s.play(name, db)
	# (the same sound asked for again within a moment is not played, and the last player is another's)
	if int(s.played.get(name, 0)) == n or s.last_player == null:
		return
	var p: AudioStreamPlayer = s.last_player
	if take > 0:
		var path := "res://assets/sound/%s_%d.mp3" % [name, take]
		if ResourceLoader.exists(path):
			p.stream = load(path)
			p.play()
	p.pitch_scale = pitch
	said.append([name, p.stream.resource_path.get_file(), pitch, db])


## A sound made for him, once the game has it; till then one borrowed for it.
static func say_new(s, name: String, db: float, old: String, old_db: float, old_pitch := 1.0, old_take := 0) -> void:
	if s != null and ResourceLoader.exists("res://assets/sound/%s_1.mp3" % name):
		say(s, name, db)
	else:
		say(s, old, old_db, old_pitch, old_take)


## His fall, heard: the key driven in; his keys, once for all of them; the great key humming when it stands alone.
## [list, seconds, sound, how loud (dB), how high, which take] (his other sounds: turnkey_key.gd)
const SOUNDS := [["die", 0.2, "golem_hammer", -3.0, 0.85, 2], ["die", 1.05, "f3_ball", -6.0, 0.62, 1, "turnkey_keysdown"], ["die", 2.3, "bell_muffled", -8.0, 0.6, 2]]


static func _sounds(m) -> void:
	var t: float = m._anim_t
	var was: Array = m.get_meta("heard", ["", 0.0])
	var from: float = float(was[1]) if was[0] == m._list and t >= float(was[1]) else -1.0
	m.set_meta("heard", [m._list, t])
	if m.mgr.sfx == null or not m.visible:
		return
	for q in SOUNDS:
		if q[0] == m._list and from < q[1] and t >= q[1] and t < float(q[1]) + 0.2:
			if q.size() > 6:
				say_new(m.mgr.sfx, q[6], 0.0, q[2], q[3], q[4], q[5])
			else:
				say(m.mgr.sfx, q[2], q[3], q[4], q[5])


## THE VAULT'S KEY is one of those that slid off him: it lies before the heap his coat makes, and is not seen till the last of them is down. (When it may be taken
## is as ever.)
const SPUN := 1.05
## (and his end is seen whole first, with a second of quiet after it)
const LAID := 4.6


static func key_at(m) -> Vector2:
	return m.world + axis(m) * SPUN


## The way his picture faces: one of eight, where he himself faces any way. What leaves his hand or his key begins there.
static func axis(m) -> Vector2:
	return Facings.axis(m.art, m.face)


## HIS LANTERN where it hangs now: x, y in tiles, how high, how bright (turnkey_anew.json `lamps`, tools/turnkey_key_bake.ts): its light on the floor and on whoever
## stands in it is row_anew.gd's. (On him it is painted.)
static var _lamps := {}
static func lamp_of(m) -> Vector4:
	if _lamps.is_empty():
		_lamps = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, DRAWN]))["lamps"]
	var L: Array = _lamps.get(m._list, [])
	if L.is_empty():
		return Vector4.ZERO
	var i := int(m._anim_t * m.art.fps(m._list))
	var q: Array = L[i % L.size() if m._list in ["idle", "walk"] else clampi(i, 0, L.size() - 1)]
	var f := axis(m)
	var at: Vector2 = m.world + f * float(q[0]) + Vector2(f.y, -f.x) * float(q[1])
	return Vector4(at.x, at.y, float(q[2]), float(q[3]))


## The vault's key, his great key's own small sister (as he falls: turnkey.gd died).
static func vault_key() -> Node2D:
	return load("res://scripts/turnkey_vault_key.gd").new()


## The same as the hero holds it (minimap.gd).
static func held_key() -> Texture2D:
	if not _tex.has("held"):
		_tex["held"] = load("res://assets/hud/vaultkey_anew.png")
	return _tex["held"]


## How the pictures of what leaves him are laid out (tools/turnkey_key_things_bake.ts).
static func fx() -> Dictionary:
	if _fx == null:
		_fx = JSON.parse_string(preload("res://scripts/ink.gd").words(ROW + "irons_anew.json"))
	return _fx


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
## Two of them, from his hand to either side of where the pair will have opened to (turnkey_key.gd wide).
static func line(air: CanvasItem, a: Vector2, b: Vector2, k: float) -> void:
	var v := (b - a).normalized().orthogonal()
	var d := a.distance_to(b)
	# (the shade of the irons he whirls: chains, dark, that wander over one another; what burns in it burns on their links, late)
	for q in [[-0.75, -0.4, 0.0], [0.7, 0.15, 2.1], [0.05, 0.8, 4.4]]:
		_line(air, a + v * 0.4 * q[0], b + v * (0.4 + 0.15 * d) * q[1], k, q[2])


static func _line(air: CanvasItem, a: Vector2, b: Vector2, k: float, odd := 0.0) -> void:
	var A := Iso.to_screen(a.x, a.y)
	var B := Iso.to_screen(b.x, b.y)
	var full := A.distance_to(B)
	if full < 1.0:
		return
	var u := (B - A) / full
	var reach := full * clampf(k * 1.5, 0.0, 1.0)
	var slack := (1.0 - 0.75 * smoothstep(0.35, 0.95, k)) * 10.0
	var dark := Color(0.055, 0.03, 0.13)
	var lit := smoothstep(0.35, 0.95, k)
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
		var off := v.normalized() * slack * (sin(i * 0.62 + odd) + 0.35 * odd * sin(i * 0.23 + odd)) * minf(1.0, i / 5.0)
		var off1 := v.normalized() * slack * (sin((i + 1) * 0.62 + odd) + 0.35 * odd * sin((i + 1) * 0.23 + odd)) * minf(1.0, (i + 1) / 5.0)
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
			air.draw_polyline(under, Color(dark, 0.5 * fade), 3.0)
			air.draw_polyline(ring, Color(dark, 0.85 * fade), 3.0)
			# (its edge toward the light, thinner and hotter)
			air.draw_polyline(ring.slice(0, 5) if v.y > 0.0 else ring.slice(4, 9), Color(hot, fade * lit), 2.0)
		else:
			air.draw_line(c - w * step * 0.62 + Vector2(0, 2), c + w * step * 0.62 + Vector2(0, 2), Color(dark, 0.5 * fade), 4.0)
			air.draw_line(c - w * step * 0.62, c + w * step * 0.62, Color(dark, 0.85 * fade), 4.0)
			air.draw_line(c - w * step * 0.5 - Vector2(0, 1), c + w * step * 0.5 - Vector2(0, 1), Color(hot, fade * lit * 0.8), 2.0)


## THE KEY ON THE FLOOR, and a bar up through it: torn dust in the floor's own colours, low, gone in a third of a second, and a dozen chips of stone. `at` tiles, `t` seconds since.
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
