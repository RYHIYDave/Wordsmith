## A MONSTER CARRYING FROST LEAVES NOTHING: THE TRY (loot.gd on_kill; monster.gd _die). `--only=frostcarrier --shots=<dir>
## --phone=1266x585`. Floor 3, the ring lit (words fall). One of the floor's own monsters at a time, given a word to carry and words
## to fight with, struck dead as the wordsui check strikes (hurt 1e9); 0.5 s on, what word lies where it fell. Each: carrying FROST
## or SWIFT, fighting with none, with its carried word, with FROST and others, as a leader and not.
## Then every carrier the floor lays, as laid: its word lies where it fell, or (the Chained Rare in chains, one shut in, a Boneward's
## shield to him) it is not struck and lies there still, as the game means.
## One line a case, FROSTCARRIER ...: OK (its word lies) or WRONG; the last line FROSTCARRIER DONE: n, m WRONG.
extends RefCounted

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life


func run(main, hero, _out: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var L = M.loot
	L.level = 20
	L.ring_lit = true
	L.quest = ""
	L.taught = true
	L.derive()
	M.way_depth = 3
	await M.go_to("floor3", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(0.5)
	var cases := [
		["frost", [], false], ["frost", ["frost"], false], ["frost", ["frost", "swift", "power"], true], ["frost", ["swift", "power"], true],
		["swift", [], false], ["swift", ["frost", "swift", "power"], true], ["power", ["frost"], false],
	]
	var n := 0
	var wrong := 0
	for c in cases:
		var m = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and not o.boss and o.h2 == null:
				m = o
				break
		if m == null:
			print("FROSTCARRIER no monster left to try")
			break
		m.carries = [c[0]]
		m.words = (c[1] as Array).duplicate()
		m.elite = c[2]
		m.state = "sleep"
		m.world = M._spot_near(h.world, 3.0, m.world)
		await _run(0.2)
		var before: int = L._drops.filter(func(d): return d["kind"] == "word").size()
		m.hurt(1e9)
		await _run(0.5)
		var lying: Array = L._drops.filter(func(d): return d["kind"] == "word").map(func(d): return str(d["word"]))
		var new_ones: Array = lying.slice(before)
		var ok: bool = m.dead and new_ones == [c[0]]
		n += 1
		if not ok:
			wrong += 1
		print("FROSTCARRIER carries %s, fights with %s, leader %s: dead %s; lying now %s: %s" % [c[0], c[1], c[2], m.dead, new_ones, "OK" if ok else "WRONG"])
		for d in L._drops.duplicate():
			if d["kind"] == "word" and is_instance_valid(d["node"]):
				d["node"].queue_free()
		L._drops = L._drops.filter(func(d): return d["kind"] != "word")
	# (and every carrier the floor itself lays, as it is, struck dead where it stands, he 2.5 tiles off as the wordsui check sets him)
	for m in M._monsters.list.duplicate():
		if not is_instance_valid(m) or m.dead or m.boss or m.carries.is_empty():
			continue
		var w: String = str(m.carries[0])
		h.world = M._spot_near(m.world, 2.5, h.world)
		await _run(0.4)
		if m.dead:
			continue
		# (not to be struck, as the game means: the Chained Rare in his chains (monster.gd hurt: chained 1), one shut in behind a door
		# (monsters.gd shut_in), a Boneward's shield turned to him (glances): it lives, and leaves nothing yet)
		var guarded: bool = m.chained == 1 or M._monsters.shut_in(m) or m.glances(h.world)
		var before: int = L._drops.filter(func(d): return d["kind"] == "word").size()
		m.hurt(1e9)
		await _run(0.5)
		var lying: Array = L._drops.filter(func(d): return d["kind"] == "word").map(func(d): return str(d["word"]))
		var new_ones: Array = lying.slice(before)
		var ok: bool = (m.dead and new_ones.size() >= 1 and new_ones[0] == w) or (guarded and not m.dead and new_ones.is_empty())
		n += 1
		if not ok:
			wrong += 1
		print("FROSTCARRIER the floor's %s (%s; carries %s, rules %s, leader %s, champion %s): guarded %s, dead %s (life %.0f, state %s, waits %s, chained %s, glances %s, shut in %s); lying now %s: %s" % [m.title, m.kind, m.carries, m.h2 != null, m.elite, m.champion, guarded, m.dead, m.life, m.state, m.waits, m.chained, m.glances(h.world), M._monsters.shut_in(m), new_ones, "OK" if ok else "WRONG"])
	print("FROSTCARRIER DONE: %d, %d WRONG" % [n, wrong])
