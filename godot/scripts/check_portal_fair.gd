## HOW HARD A PLACE IS AS A LEVEL OF THE PORTAL'S (portal_run.gd; tools/portal_fair.sh): `--only=portalfair --portalrun=1 --fair=2:ledge,3:keep
## --cls=warrior [--hand=careless]`: a card as a level, the ledge as level 2, the keep as level 3, from its first step until its boss is awake, by the hand of
## check_run_time.gd (it goes for the boss, fights who is awake or near, evades half of what it sees coming; careless: never), the hero the
## level select makes for that level, Flame on his first move. (The bosses' own fights are measured by their own checks, WS_LEVEL=2.)
## A line each, PORTALFAIR: falls, the lowest his life was, the greatest blow (a share of life and barrier) and whose.
extends "res://scripts/check_run_time.gd"

var top := [0.0, ""]
var _seen := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	evades = M._arg("hand") != "careless"
	if M._touch != null:
		M._touch.on = false
	for spec in M._arg("fair").split(",", false):
		var n := int(spec.get_slice(":", 0))
		var card: String = spec.get_slice(":", 1)
		for cls in M._arg("cls").split(",", false):
			await _fair(cls, n, card)
	print("PORTALFAIR done")


func _fair(cls: String, n: int, card: String) -> void:
	var f: int = M.PortalRun.card(card)["floor"]
	seed(9000 + 100 * n + f + 1000 * int(M._arg("turn")))
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, n)
	# (WS_REAL: a real hero has his own words)
	if r.get("real") != true:
		r["front"] = [["fire"], [], []] if n < 6 else [["fire"], ["power"], []]
	r["oneLife"] = true
	r["asked"] = true
	M.in_endless = false
	SaveT.restore_run(M, r)
	M.portal = {"level": n, "card": card, "deck": M.PortalRun.in_deck().filter(func(q): return q != card), "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.points = 0
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % f)
	await M._wait(0.6)
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	if DisplayServer.get_name() == "headless":
		M._place.visible = false
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
	falls = 0
	falls_way = 0
	took = {}
	fell_to = []
	boss_met = false
	low_way = 1.0
	flasks = 0
	last_ev = -99.0
	winds = {}
	met = {}
	over = -1.0
	out_on = false
	top = [0.0, ""]
	_seen = 0
	_life_was = h.life
	var all: int = M._monsters.list.size()
	var on := _now()
	var wall := Time.get_ticks_msec()
	await _play(f, 1.0)
	_blows_seen()
	var boss := ""
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss += "%s %d life %.0f-%.0f " % [m.kind, m.max_life, m.dmg_min, m.dmg_max]
	print("PORTALFAIR " + JSON.stringify({"n": n, "f": f, "card": card, "cls": cls, "hand": "middling" if evades else "careless", "falls": falls_way, "low": snappedf(low_way, 0.01), "top": top, "t": roundi(_now() - on),
		"to_boss": boss_met, "met": met.size(), "all": all, "flasks": flasks, "life": roundi(h.max_life), "barrier": roundi(h.max_barrier), "took": took, "fell_to": fell_to,
		"power": M.loot.power(), "horde": M._monsters.horde.crowds.map(func(c): return int(c["most"])) if M._monsters.horde != null else [], "boss": boss, "wall": (Time.get_ticks_msec() - wall) / 1000}))
	h.revive(1.0)


func _mid(dt: float, t: float) -> bool:
	var was := falls
	var out: bool = super(dt, t)
	_blows_seen()
	# (each fall of a one-life game is asked of: here he goes on; three are enough to know)
	if falls > was and falls >= 3:
		boss_met = true
	return out


func _blows_seen() -> void:
	while h.blow_log != null and _seen < h.blow_log.size():
		var b: Dictionary = h.blow_log[_seen]
		_seen += 1
		var k := (float(b.get("dmg", 0.0)) + float(b.get("barrier", 0.0))) / maxf(1.0, h.max_life + h.max_barrier)
		if k > float(top[0]) and not boss_met:
			var by = b.get("by")
			top = [snappedf(k, 0.001), ("%s%s" % ["champion " if by.get("champion") else ("leader " if by.get("elite") else ("rabble " if by.get("rabble") else "")), by.kind]) if by != null and is_instance_valid(by) else str(h.struck_by)]
