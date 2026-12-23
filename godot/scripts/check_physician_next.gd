## THE PHYSICIAN'S ENTRANCE, ITS THREE PICTURES AND HIS FIGHT'S TENTH SECOND (`--only=nextbed --physicianintro=1 --herobaroff=1 --shots=<ABS dir>
## --phone=1266x585 --touch=1`): walked in as in check_boss_intro.gd; he counts; the lamp half way; his line; and ten seconds into his fight.
extends "res://scripts/check_boss_intro.gd"

const Phys := preload("res://scripts/boss_cines/physician.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	Cine.BOSS_INTROS = true
	var w := await _go_in("physician", "next")
	var boss = w.get("boss")
	if boss == null or not w["walked"]:
		_line(false, "walked in")
		return
	for q in [["counts", 1.6], ["drags", Phys.MID], ["points", Phys.SAY + 1.5]]:
		await _till(q[1])
		await _shot(q[0])
		print("NEXTBED %s: he %s, the hero %s" % [q[0], boss.world, h.world])
	await _till(Phys.OVER)
	for i in 3:
		await M.get_tree().process_frame
	_line(boss.cine == null and str(boss.art.name) == "physician" and Phys.scene_of(boss) == null, "his fight's own pictures on him (%s)" % boss.art.name)
	# (`--bedfight=0`: without the fight)
	if M._arg("bedfight") == "0":
		print("NEXTBED: %d checks, %d wrong" % [n, bad])
		return
	h.unhurt = true
	await M._wait(10.0)
	await _shot("fight")
	print("NEXTBED: %d checks, %d wrong" % [n, bad])


func _till(t: float) -> void:
	while Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._out and float(Cine._on.t) < t:
		await M.get_tree().process_frame


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir.path_join(name + ".png"))
