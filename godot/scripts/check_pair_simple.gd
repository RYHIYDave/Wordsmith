## THE LOBSTER AND THE CRANE IN THE RUNNING GAME (`--only=pairsimple --newfights=1 --placesanew=all --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 13, their yard (act2/pair/duet.gd).
##   `--what=moves [--pose=snap,shot] [--every=0.1] [--stands=1]`  each scene begun with the hero before it, and pictured every so often: <scene>_<ms>.png; he stands still (`--swipe=1.1`: taken by the
##                 claw he swipes so long after)
##   `--what=stills`  each of the eight moves as two pictures, its sign and its blow: still_<n>_<scene>_a.png, _b.png
##   `--what=beside`  both animals, front, side and behind, beside the hero and the Stoker as he is painted: beside_<n>.png
##   `--what=signs [--tries=60]`  the hero set down at random round the edge of what trembles, the move played: is he struck where it trembled, and only there (`--pictures=0`: no pictures)
##   `--what=fight --hero=warrior|ranger [--from=near|far] [--hand=good|middling|never] [--fights=3] [--secs=200]`  whole fights, both sides' lives the game's own: how long, each move how often begun
##                 and how often it struck, the openings, the gaps, the sounds. PAIRSIMPLE lines.
##   `--what=film --hero=... --from=...`  one fight from the entrance on, nothing on the glass (`--barefilm=1`), for tools/clean_film.sh
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const Pair := preload("res://scripts/pair_anew.gd")
const Bare := preload("res://scripts/bare_film.gd")
const Room := preload("res://scripts/room_signs.gd")

var M
var h
var sa
var ql
var D
var dir := ""
var home := Vector2.ZERO


func _a(k: String, or_ := "") -> String:
	return M._arg(k) if M._arg(k) != "" else or_


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(_a("seed", "7")))
	match _a("what", "moves"):
		"moves":
			await _enter()
			await _moves()
		"stills":
			await _enter()
			await _stills()
		"beside":
			await _enter()
			await _beside()
		"signs":
			await _enter()
			await _signs()
		"fight":
			await _fights()
		"film":
			await _film()
	print("PAIRSIMPLE done")


# --- the yard, the two of them, and nothing else -------------------------------------------------------------------------------------------------------------------

func _floor13() -> void:
	var cls := _a("hero", "warrior")
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 13))
	M.loot.derive()
	M.go_to("floor13", "down")
	await M._wait(1.5)
	h = M.hero
	sa = null
	ql = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "scraper":
			sa = m
		if is_instance_valid(m) and m.kind == "quill":
			ql = m
	if sa == null or ql == null:
		print("PAIRSIMPLE WRONG: no pair")
		return
	D = sa.h2.duet
	if M._touch != null:
		M._touch.set_process(false)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			home = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))


func _enter() -> void:
	await _floor13()
	h.unhurt = true
	_taught()
	for m in M._monsters.list.duplicate():
		if m != sa and m != ql:
			M._monsters.list.erase(m)
			m.queue_free()
	for m in [sa, ql]:
		m.waits = false
		m.state = "chase"
	sa.world = home + Vector2(-2.0, -1.0)
	ql.world = home + Vector2(0.5, -3.4)
	h.world = home + Vector2(1.4, 1.0)
	h._place()
	D.quiet = 99.0
	if _a("hud") != "1":
		_bare()
	await _secs(2.5)


func _bare() -> void:
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	M._hud.visible = false


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	h.walked = 9999.0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func _secs(s: float) -> void:
	# (nothing is drawn while it only waits; needs --fixed-fps)
	RenderingServer.render_loop_enabled = false
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	RenderingServer.render_loop_enabled = true
	for i in 3:
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.save_png("%s/%s.png" % [dir, name])


func _go(way: Vector2) -> void:
	h.auto_dir = way.limit_length(1.0)


## [scene, where he is, where she is, where the hero is (from the middle of the yard)]
const STAGES := {
	"snap": [Vector2(-3.4, -0.6), Vector2(1.0, -4.6), Vector2(2.0, 0.2)],
	"smash": [Vector2(-1.8, -0.4), Vector2(2.4, -4.4), Vector2(1.6, 0.2)],
	"shot": [Vector2(2.2, 2.4), Vector2(3.8, -3.6), Vector2(0.6, -1.0)],
	"stabs": [Vector2(-4.4, 1.6), Vector2(-1.0, -3.6), Vector2(0.6, 0.4)],
	"dive": [Vector2(-4.4, 0.4), Vector2(1.4, -3.6), Vector2(1.4, 1.2)],
	"wind": [Vector2(3.0, 3.0), Vector2(-2.6, -3.0), Vector2(0.4, 0.2)],
	"drop": [Vector2(-2.4, -1.2), Vector2(1.0, -3.6), Vector2(2.0, 1.6)],
	"shot2": [Vector2(2.2, 2.4), Vector2(3.8, -3.6), Vector2(0.6, -1.0)],
	"smash3": [Vector2(-1.8, -0.4), Vector2(2.4, -4.4), Vector2(1.6, 0.2)],
	"dive3": [Vector2(-4.4, 0.4), Vector2(1.4, -3.6), Vector2(1.4, 1.2)],
}


func _stage(k: String) -> void:
	D._over(99.0)
	D._let_him_go()
	D._flits.clear()
	D._waves = []
	D._scars = []
	D.done()
	D.yard = null
	for m in [sa, ql]:
		m.h2.gone = false
		m.h2.high = 0.0
		m.life = m.max_life
	h.auto_dir = Vector2.ZERO
	sa.world = home + STAGES[k][0]
	ql.world = home + STAGES[k][1]
	h.world = home + STAGES[k][2]
	h.life = h.max_life
	h._place()
	for m in [sa, ql]:
		m.face = (h.world - m.world).normalized()
		D._spots.erase(m.kind)
	D._him_goes = Vector2.ZERO
	await _secs(1.2)


func _moves() -> void:
	var which: Array = Array(_a("pose", "snap,smash,shot,stabs,dive,wind,drop").split(","))
	var every := float(_a("every", "0.1"))
	for k in which:
		await _stage(k)
		D._begin(k)
		var t := 0.0
		var due := 0.0
		var n := 0
		var swiped := false
		while t < 14.0 and D.at != "":
			if D.at == "claw" and _a("swipe") != "" and not swiped and not D._him.is_empty() and float(D._him["t"]) > float(_a("swipe")):
				swiped = true
				h.auto_roll = h.world + Vector2(1.6, -1.2)
			if t >= due and t >= float(_a("from_t", "0")) and t < float(_a("till_t", "99")):
				due += every
				await _snap("%s_%05d" % [k, roundi(t * 1000.0)])
				n += 1
			else:
				await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.unhurt = true
		print("PAIRSIMPLE move %s: %.2f s, %d pictures; told %s" % [k, t, n, D.told.slice(-4)])
		D.told = []


func _stills() -> void:
	pass


func _beside() -> void:
	pass


func _signs() -> void:
	pass


func _fights() -> void:
	pass


func _film() -> void:
	pass
