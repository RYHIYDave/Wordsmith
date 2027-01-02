## “REDUCE ALL COOLDOWNS” DOES SO FOR EVERY HERO (hero.gd cool_by): `--only=coolby` (no screen needed). Each of the twelve, and the Warrior with the battleaxe: REAPING in front of his tap, his hold and his
## big move both waiting, one enemy felled by the tap: each wait must be shorter by what the card says. Then the wait nearly over: it is done at once and the move is ready the next moment, once and not twice.
## Of a move with several charges one is waited for, and one comes back. A line a hero, COOLBY.
extends RefCounted

const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
var M
var h
var bad := 0


func _waits() -> Array:
	return [0.0, h._whirl_cd, h._lunge_cd] if h.kit == null else Array(h.kit.cd).duplicate()


func _wait(secs: float) -> void:
	for i in [1, 2]:
		if h.kit != null:
			h.kit.charges[i] = h.kit.max_charges[i] - 1
			h.kit.cd[i] = secs
			h.kit.full[i] = secs
	if h.kit == null:
		h._whirl_cd = secs
		h._whirl_full = secs
		h._lunge_cd = secs
		h._lunge_full = secs


func _fell() -> bool:
	var m = M._monsters.call_up("skeleton", M._spot_near(h.world, 1.2, h.world), 900, Vector2.RIGHT)
	if m == null:
		return false
	m.life = 1.0
	h.hit_monster(m, 0, 1.0, false)
	return m.dead


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	M.loot.level = 30
	M.loot.ring_lit = true
	await M.go_to("floor2", "down")
	await M._wait(1.0)
	h.unhurt = true
	for c in HEROES + ["warrior with the battleaxe"]:
		var cls: String = str(c).get_slice(" ", 0)
		M.set_class(cls, true)
		h.talents = ["battleaxe"] if cls != c else []
		h.talents_changed()
		M.loot.level = 30
		M.loot.derive()
		h.loadout.set_level(30, true)
		await M._wait(0.2)
		for k in 3:
			for s in ["front", "behind"]:
				for j in h.loadout.slots(k, s).size():
					h.loadout.take(k, s, j)
		var why: String = h.loadout.put(0, "front", "reaping")
		h.loadout.refresh()
		var reap := float(h.loadout.r(0)["reap"])
		_wait(5.0)
		var fell := _fell()
		var w := _waits()
		var ok: bool = why == "" and fell and reap > 0.0 and absf(5.0 - w[1] - reap) < 0.01 and absf(5.0 - w[2] - reap) < 0.01
		# (nearly over: done with this kill, ready the next moment, and no charge more than that one)
		_wait(reap * 0.5)
		_fell()
		await M._wait(0.1)
		var back: bool = h._whirl_cd <= 0.0 and h._lunge_cd <= 0.0 if h.kit == null else h.kit.charges[1] == h.kit.max_charges[1] and h.kit.charges[2] == h.kit.max_charges[2]
		# (and nothing waits: nothing is given)
		_fell()
		await M._wait(0.1)
		var most: bool = h.kit == null or h.kit.charges[1] <= h.kit.max_charges[1] and h.kit.charges[2] <= h.kit.max_charges[2] and h.kit.cd[1] <= 0.0 and h.kit.cd[2] <= 0.0
		# (ONE MOVE'S WAIT ALONE, Dart's and Coup's: meldshigh_rules.gd cool_move; the other move's stands)
		var alone := true
		for i in [1, 2]:
			_wait(5.0)
			h.last.high.cool_move(i, 1.25)
			var one := _waits()
			alone = alone and absf(one[i] - 3.75) < 0.01 and absf(one[3 - i] - 5.0) < 0.01
		_wait(5.0)
		h.last.high.cool_move(2, 99.0)
		await M._wait(0.1)
		alone = alone and (h._lunge_cd <= 0.0 if h.kit == null else h.kit.charges[2] == h.kit.max_charges[2])
		if not alone:
			bad += 1
			print("COOLBY WRONG %s: one move's wait alone (Dart, Coup)" % c)
		if not (ok and back and most):
			bad += 1
		print("COOLBY one move's wait alone, %s: %s" % [c, "OK" if alone else "WRONG"])
		print("COOLBY %s %s: Reaping %.2f s, a kill takes %.2f s off his hold's wait and %.2f off his big move's; nearly over, both are ready: %s; nothing given twice: %s%s" % ["OK" if ok and back and most else "WRONG", c, reap,
			5.0 - w[1], 5.0 - w[2], back, most, "" if fell and why == "" else " (fell %s %s)" % [fell, why]])
	print("COOLBY DONE: %d heroes, %d wrong" % [HEROES.size() + 1, bad])
