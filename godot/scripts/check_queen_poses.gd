## THE CARRION QUEEN'S ENTRANCE, ITS STILLS (pictures only; nothing of the game reads this): `--only=queenposes --shots=<ABS dir>`, the floor's
## laying by WS_LAYING. The hero set down before her perch, the Queen of her fight put out of sight, the camera where the scene would have it.
## WS_QP=perch: her perch as it is, near and at the game's own zoom. WS_QP=poses: the scene's moments (assets of WS_QP_ART, a folder of pictures).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BG := preload("res://scripts/act1/boss_ground.gd")

var M
var h
var dir := ""
var boss


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## The camera held on a point of the screen's world at a zoom, and a picture taken.
func _shot(name: String, at: Vector2, z: float) -> void:
	h.lean = at - h.position - Vector2(0, -24)
	h._cam.zoom = Vector2(z, z)
	h._cam.reset_smoothing()
	await _frames(4)
	h.lean = at - h.position - Vector2(0, -24)
	await M._snap(dir.path_join("%s_%s.png" % [OS.get_environment("WS_LAYING"), name]))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	var C = load("res://scripts/check_boss_intro.gd").new()
	C.M = M
	C.h = h
	await C._onto(7)
	boss = C._boss("queen")
	h.unhurt = true
	var g: Dictionary = BG.of(7)
	var p := Vector2(g["perch"]["x"], g["perch"]["y"])
	var a := Vector2(g["area"]["x"], g["area"]["y"])
	print("QP laying ", preload("res://scripts/new_floor.gd").pick, " perch ", p, " boss ", boss.world, " way in ", a)
	# (what is floor round her: `.` floor, `#` not; her perch P)
	for y in range(floori(p.y) - 9, floori(p.y) + 12):
		var row := ""
		for x in range(floori(p.x) - 9, floori(p.x) + 12):
			row += "P" if Vector2i(x, y) == Vector2i(p.floor()) else ("." if M.map.walkable(x, y) else "#")
		print("QP ", row)
	h.world = M._free_near(p + (a - p).normalized() * 6.0)
	h.face = (p - h.world).normalized()
	h.held = 999.0
	await _frames(20)
	boss.visible = OS.get_environment("WS_QP_BOSS") == "1"
	boss.set_process(false)
	boss.set_physics_process(false)
	var at: Vector2 = Iso.to_screen(p.x, p.y)
	print("QP at ", at, " hero ", h.position, " boss ", boss.position)
	await _shot("perch_game", h.position + Vector2(0, -24), 1.0)
	await _shot("perch_near", at + Vector2(0, -70), 1.7)
	M.get_tree().quit()
