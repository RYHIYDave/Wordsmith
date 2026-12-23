## WHAT HIS INK DOES TO HIS HALL (censor_anew.gd, off): at half his life THE WINDOWS RUN BLACK from the top down, one after another, and their day goes off
## the floor with them; as he dies the ink lets go of everything: every struck face is clean again, it runs down off them, and the day comes back.
## It is the hall of marble faces' (faces_anew.gd, floor 15 painted anew, main.gd `prison_anew`): what of it is asked for is asked for by name, and in
## a hall that has none of it (today's library) nothing is done. It harms nobody and changes no rule.
extends Node

const RUN := 1.5
var m
var _k := 0.0
var _half := false
var _panes_left: Array = []
var _next := 0.0
var _whole: Image = null
var _fell := -1.0
var _ink: Array = []
var _rows_done := -1


func _place():
	var main = m.mgr.main if m.mgr != null else null
	var P = main.get("prison_anew") if main != null else null
	return P if P != null and is_instance_valid(P) and P.get("_sun_img") != null and P.get("_panes") != null else null


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	var P = _place()
	if P == null:
		return
	if not m.dead:
		if not _half and m.life <= m.max_life * 0.5 and not m.waits:
			_half = true
			_whole = P._sun_img.duplicate()
			_panes_left = P._panes.filter(func(q): return float(q["k"]) <= 0.0 and q["mid"].distance_to(m.world) < 24.0)
			_panes_left.sort_custom(func(a, b): return a["mid"].distance_squared_to(m.world) < b["mid"].distance_squared_to(m.world))
			_panes_left = _panes_left.slice(0, 8)
			m.mgr.sfx.play("pitch_pour", -3.0)
		if _half:
			_next -= dt
			if _next <= 0.0 and not _panes_left.is_empty():
				_next = 0.8
				_panes_left.pop_front()["k"] = 0.01
			if _k < 1.0:
				_k = minf(1.0, _k + dt / RUN)
				_shade(P)
		return
	if _fell < 0.0:
		_fell = 0.0
		_next = 0.6
	var was := _fell
	_fell += dt
	# (as the strokes run off the nine behind him, they run off all the hall's)
	if was < 0.5 and _fell >= 0.5:
		var faces: Array = P._drip.filter(func(f): return Vector2(float(f[0]), float(f[1])).distance_to(m.world) < 15.0)
		faces.shuffle()
		for i in mini(44, faces.size()):
			var f: Array = faces[i]
			var o := Vector2(float(f[0]), float(f[1]))
			P._falls.append({"a": Vector3(o.x + 0.2, o.y + 0.2, float(f[2])), "b": Vector3(o.x + 0.8, o.y + 0.8, 0.0), "t": -0.03 * i, "n": 9})
		m.mgr.sfx.play("pitch_pour", -2.0)
	_clean(P, smoothstep(0.55, 1.7, _fell))
	if _whole != null and _fell > 1.2 and _k > 0.0:
		_k = maxf(0.0, _k - dt / 1.2)
		_shade(P)
		if _k <= 0.0:
			for q in P._panes:
				if q["mid"].distance_to(m.world) < 24.0:
					q["k"] = 0.0
			P._tell_all()


## The day that falls through his great window, blacked out from its top as far as `_k`: hair by hair, as his brush would.
func _shade(P) -> void:
	var H: int = _whole.get_height()
	var W: int = _whole.get_width()
	var row := int(_k * (H + 10) / 2.0)
	if row == _rows_done:
		return
	_rows_done = row
	var img: Image = _whole.duplicate()
	for x in range(0, W, 3):
		var run := int(clampf(row * 2.0 - 10.0 * fposmod(sin(x * 12.9898) * 43758.5453, 1.0), 0.0, H))
		if _k >= 1.0:
			run = H
		if run > 0:
			img.fill_rect(Rect2i(x, H - run, 3, run), Color(0, 0, 0))
	P._sun_img = img
	(P._sun_pic as ImageTexture).update(img)


## Every number of the place that is ink, `k` of the way to the marble under it.
func _clean(P, k: float) -> void:
	if k <= 0.0 or _ink.size() == 1:
		return
	var img: Image = P._tones.get_image()
	var r: Dictionary = P.head["more"]["rows"]
	if _ink.is_empty():
		for i in 9:
			_ink.append([img.get_pixel(int(r["ink"]) + 1 + i, 0), img.get_pixel(int(r["marble"]) + 1 + i, 0)])
	for i in 9:
		img.set_pixel(int(r["ink"]) + 1 + i, 0, (_ink[i][0] as Color).lerp(_ink[i][1], k))
	(P._tones as ImageTexture).update(img)
	if k >= 1.0:
		_ink = [0]
