## THE WAITING BETWEEN TOWN AND LEVEL, MEASURED (portal_ahead.gd; `--only=portalwait --portalrun=1 --levels=2:ossuary,7:keep`): each level gone to from his
## town by the wheel as one goes, and home again by its light, by the wall clock; a screen or none (without one: the game's own work alone, nothing drawn).
## A line a trip, PORTALWAIT: the longest still picture and all over 50 ms, from the moment the light has him till 3 s after he stands there; the town's
## frames while it fetches; the memory held.
extends RefCounted

const PR := preload("res://scripts/portal_run.gd")
const Ahead := preload("res://scripts/portal_ahead.gd")
var M
var h
var _at: Array = []
var _on := false


func _drawn() -> void:
	if _on:
		_at.append(Time.get_ticks_usec())


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	if DisplayServer.get_name() == "headless":
		M.get_tree().process_frame.connect(_drawn)
	else:
		RenderingServer.frame_post_draw.connect(_drawn)
	var L: PackedStringArray = M._arg("levels").split(",", false) if M._arg("levels") != "" else PackedStringArray(["2:ossuary", "7:keep", "10:fen", "16:garden"])
	Ahead.watch = true
	var stay := float(M._arg("stay")) if M._arg("stay") != "" else 12.0
	for i in L.size():
		var lv := int(L[i].get_slice(":", 0))
		await _trip(lv, L[i].get_slice(":", 1), stay)
	print("PORTALWAIT DONE")


func _gaps() -> Array:
	var out: Array = []
	for i in range(1, _at.size()):
		out.append((_at[i] - _at[i - 1]) / 1000.0)
	return out


func _told(g: Array) -> Dictionary:
	var s: Array = g.duplicate()
	s.sort()
	if s.is_empty():
		return {}
	return {"longest": roundi(s[-1]), "over50": s.filter(func(x): return x > 50.0).map(func(x): return roundi(x)).slice(-8), "mid": snappedf(s[s.size() / 2], 0.1), "p95": snappedf(s[int(s.size() * 0.95)], 0.1), "frames": s.size()}


static func held() -> Dictionary:
	var o: Array = []
	OS.execute("grep", ["-E", "VmRSS|VmHWM", "/proc/%d/status" % OS.get_process_id()], o)
	var r := RegEx.create_from_string("(VmHWM|VmRSS):\\s+(\\d+)")
	var v := {}
	for m in r.search_all(str(o[0]) if not o.is_empty() else ""):
		v["now" if m.get_string(1) == "VmRSS" else "most"] = roundi(float(m.get_string(2)) / 1024.0)
	v["pictures"] = roundi(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
	return v


## The longest pieces of the laying, and what they were: a list to work from.
func _pieces(what: String) -> void:
	var L: Array = Ahead.told
	Ahead.told = []
	L.sort_custom(func(a, b): return a[0] > b[0])
	print("PIECES %s: %s" % [what, ", ".join(L.slice(0, 14).map(func(e): return "%s %.1f" % [e[1], e[0]]))])


func _secs(s: float) -> void:
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < s * 1000.0:
		await M.get_tree().process_frame


func _trip(lv: int, card: String, stay: float) -> void:
	M.set_class(M._arg("cls") if M._arg("cls") != "" else "warrior", true)
	preload("res://scripts/save.gd").restore_run(M, {"cls": h.cls, "level": 12, "way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20), "oneLife": true, "ring": true, "asked": true})
	M.portal = {"level": lv, "card": card, "deck": ["ward", "gate", "yard", "ledge"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
	M.loot.taught = true
	M.loot.burn_tut = "done"
	h.walked = 1000.0
	M._build(M.home_place(), "start")
	M._arrived()
	h.unhurt = true
	await _secs(1.0)
	# --- the town, while the next level is fetched
	_at = []
	_on = true
	await _secs(stay)
	_on = false
	var town := _told(_gaps())
	var mem_town := held()
	# --- in
	var P = M.town.portal
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	h.world = Vector2(P.at.x - 0.2, P.at.y + 2.6)
	h._place()
	M.town.way_out._armed = true
	var t := Time.get_ticks_msec()
	while is_instance_valid(P) and not P.state in ["taking", "gone"] and Time.get_ticks_msec() - t < 60000:
		await M.get_tree().process_frame
	_at = []
	_on = true
	_drawn()
	var t0 := Time.get_ticks_usec()
	while M.is_home(M.place) and Time.get_ticks_msec() - t < 90000:
		await M.get_tree().process_frame
	while M.ahead != null and M.ahead.going:
		await M.get_tree().process_frame
	var there := (Time.get_ticks_usec() - t0) / 1000000.0
	await _secs(3.0)
	_on = false
	var into := _told(_gaps())
	_pieces("in " + M.place)
	await _secs(2.0)
	var mem_in := held()
	print("PORTALWAIT IN %s" % JSON.stringify({"level": lv, "card": card, "place": M.place, "secs": snappedf(there, 0.01), "still": into, "town": town, "mem_town": mem_town, "mem_level": mem_in}))
	# --- home: his boss gone, the light come up, into it
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	M.floor_won()
	await _secs(stay)
	_at = []
	_on = true
	await M.get_tree().process_frame
	_drawn()
	t0 = Time.get_ticks_usec()
	M._into_light()
	while M.ahead != null and M.ahead.going:
		await M.get_tree().process_frame
	var back := (Time.get_ticks_usec() - t0) / 1000000.0
	await _secs(3.0)
	_on = false
	var home := _told(_gaps())
	_pieces("home " + M.place)
	await _secs(1.0)
	print("PORTALWAIT HOME %s" % JSON.stringify({"level": lv, "card": card, "place": M.place, "secs": snappedf(back, 0.01), "still": home, "mem_town": held()}))
