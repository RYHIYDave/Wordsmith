## THE FLOOD SPIRIT'S PICTURES (`--only=flood --flood=1 --desert=1 --place=canyon --shots=<dir> --phone=1266x585 --touch=1`), as the
## phone shows them in the storm, the camera drawn back as for every great boss (act1/stone.gd): its six poses.
##   --which=stand,drawn,...    only those
extends RefCounted

const Spirit := preload("res://scripts/flood_spirit.gd")
const FAR := 270.0 / 330.0
const LEAN := Vector2(150, -150)
## pose, its yaw, where the hero stands (its room: x right, z toward the eye)
const STILLS := {
	"stand": ["stand", -0.35, Vector3(-4.4, 0, 3.6)],
	"drawn": ["drawn", -0.35, Vector3(-4.4, 0, 3.6)],
	"wave": ["fallen", 0.0, Vector3(-4.3, 0, 5.0)],
	"over": ["slam@1.24", -0.35, Vector3(-4.2, 0, 3.4)],
	"sweep": ["sweep@1.29", -0.5, Vector3(-3.6, 0, 5.0)],
	"spent": ["spent", -0.35, Vector3(-3.4, 0, 4.3)],
}

## (how far over its foot the picture looks)
const LIFT := {"stand": 125, "drawn": 180, "over": 165, "wave": 40, "sweep": 60, "spent": 20}


func run(main, hero, dir: String) -> void:
	var D = main.desert
	if D == null or not Spirit.FLOOD:
		print("FLOOD WRONG: a switch is off (--desert=1 --place=canyon --flood=1)")
		return
	main.loot.taught = true
	for m in main._monsters.list:
		m.world = Vector2(D.land["spots"]["bottle"][0], D.land["spots"]["bottle"][1])
	hero.walked = 9999.0
	D.dark = 1.0
	D.out = 1.0
	D.climb = 1.0
	var s = Spirit.new()
	D.stands.get_parent().add_child(s)
	s.set_up(D, hero)
	hero._cam.zoom = Vector2(FAR, FAR)
	hero.world = s.world_of(Vector3(-4.4, 0, 3.6))
	hero.home = hero.world
	await main._wait(6.0 if main._arg("which") == "" else 3.0)
	var which: String = main._arg("which")
	for k in STILLS:
		if which != "" and not k in which.split(","):
			continue
		var p: Array = STILLS[k]
		hero.world = s.world_of(p[2])
		hero.home = hero.world
		hero.face = Vector2(0, -1)
		hero.lean = Vector2(-p[2].x * 45.25 * 0.8, -p[2].z * 22.6 - LIFT.get(k, 105))
		s.stop = -1.0
		s.act = ""
		s.held = p[0] if not "@" in p[0] else "stand"
		s.yaw = p[1]
		s.film = 0.0
		s.wave["h"] = 0.0
		D.climb = 1.0
		if k == "wave":
			s.wave = {"on": true, "z": 0.4, "h": 4.5, "curl": 1.0}
			s.film = 0.9
		elif k == "spent":
			s.film = 0.55
			s.dry = 1.0
		elif k == "drawn":
			D.climb = 0.35
		await main._wait(1.2)
		if "@" in p[0]:
			s.play(p[0].split("@")[0])
			s.stop = float(p[0].split("@")[1])
			await main._wait(s.stop + 0.1)
		hero.life = hero.max_life
		hero.lean = Vector2(-p[2].x * 45.25 * 0.8, -p[2].z * 22.6 - LIFT.get(k, 105))
		await main.get_tree().process_frame
		await main._snap_plain(dir + "/" + k + ".png")
		print("FLOOD %s" % k)
	print("FLOOD DONE")
