## AUDIT, SECOND PASS (art-heroes, 13 Dec 2026; report branch only, never merged): EACH WORD'S LOOK OVER ITS WHOLE LIFE.
## `--only=auditfx2 --shots=<dir> [--cases=a,b] [--secs=4]`, from main.gd's words set-up (floor 2, the pack of six before him, held
## still). For each word, in front and behind, two films: HIT (A at full life) and KILL (A at 1 life, so the blow kills it); each
## from the blow, SECS seconds, every 2nd frame kept as <dir>/fx2/<side>_<word>_<hit|kill>_NN.jpg. The same with no word, filmed
## at the start and again at the end, so that the two plain films show how much the picture moves with no word at all. Before each
## film: the pack set back in place, A brought back if the last film killed it, the world's dice seeded the same (seed 4242), and a
## second and a half for what the last one left to die away.
extends RefCounted

var M
var h
var out := ""
var secs := 4.0


func _revive() -> void:
	for m in M._w_pack:
		if is_instance_valid(m) and m.dead:
			m.dead = false
			m.visible = true
			m.modulate = Color.WHITE


func _film(side: String, words: Array, kill: bool, name: String) -> void:
	_revive()
	M._w_set(h, 0, side, words)
	await M._wait(1.5)
	M._w_reset(h)
	_revive()
	var a = M._w_pack[0]
	if kill and is_instance_valid(a):
		a.life = 1.0
	seed(4242)
	await M._w_strike(h)
	var n := int(secs * 30.0)
	for i in n:
		await RenderingServer.frame_post_draw
		if i % 2 == 0:
			var im: Image = M.get_viewport().get_texture().get_image()
			im.save_jpg("%s/fx2/%s_%02d.jpg" % [out, name, i / 2], 0.9)
	print("AUDITFX2 %s filmed (A %s)" % [name, "dead" if is_instance_valid(a) and a.dead else "standing"])


func run(main, hero, dir: String, cases: String, s: String) -> void:
	M = main
	h = hero
	out = dir
	if s != "":
		secs = float(s)
	DirAccess.make_dir_recursive_absolute(out + "/fx2")
	var words: Array = hero.Words.ids().filter(func(w): return not hero.Words.data()["wilds"].has(w) and not hero.Words.data().get("city", {}).get("ids", []).has(w))
	if cases != "":
		words = cases.split(",", false)
	await _film("front", [], false, "none_hit")
	await _film("front", [], true, "none_kill")
	for w in words:
		for side in ["front", "behind"]:
			await _film(side, [w], false, "%s_%s_hit" % [side, w])
			await _film(side, [w], true, "%s_%s_kill" % [side, w])
	await _film("front", [], false, "none2_hit")
	await _film("front", [], true, "none2_kill")
	print("AUDITFX2 done: %d words" % words.size())
