## EVERY BOSS'S LIFE, AS HE STANDS THERE ONCE HE IS AWAKE (`--only=bosslife`, with --newfights=1 or without; --whocomes=0 for no row of the hero's): a line each,
## BOSSLIFE <fight> <kind> <life>.
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
const SIDE := ["stoker", "mistwolf", "warchief"]


func run(M, _hero, _dir: String) -> void:
	await M._wait(0.4)
	for q in range(1, 21) + ["final"]:
		seed(5)
		if q is String:
			M.open_endless(20)
			M.final_open = true
			M.go_final()
		else:
			M.go_to("floor%d" % q, "start")
		await M._wait(1.0)
		var got: Array = []
		for m in M._monsters.list:
			if is_instance_valid(m) and (m.boss or m.kind in SIDE or (m.art != null and str(m.art.name).begins_with("turnkey"))):
				got.append(m)
		M.hero.unhurt = true
		for m in got:
			m.waits = false
			m.cine = null
			M.hero.world = m.world + Vector2(2.5, 0)
			M.hero._place()
			m.wake_up()
			await M._wait(0.8)
			if is_instance_valid(m):
				print("BOSSLIFE %s %s %d" % [Anew.fight_name(m, m.art != null and str(m.art.name).begins_with("turnkey")), m.kind, roundi(m.max_life)])
	print("BOSSLIFE done")
