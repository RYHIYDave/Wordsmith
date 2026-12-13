## AUDIT ONLY: the hero on the gear screen, frame by frame (`--only=audit_doll --cls=<c>`): which of his idle pictures is drawn each
## frame, against the same in play; 90 frames of each; the screen's frames saved for a contact sheet (<shots>/doll_<cls>_NNN.png).
extends RefCounted

const BakedHero := preload("res://scripts/baked_hero.gd")
var M
var h


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	await M.go_to(M.home_place(), "gate")
	await M._wait(1.5)
	var art = h.art
	var side := 0 if art.sides() == 2 else BakedHero.SIDES.find("toward")
	var n: int = art.count(side, BakedHero.IDLE)
	print("DOLLAUDIT %s: art %s, sides %d, idle frames on the doll's side %d" % [h.cls, art.get_script().resource_path if art.get_script() else str(art), art.sides(), n])
	var seq: Array = []
	var play: Array = []
	for i in 90:
		await M.get_tree().process_frame
		play.append(str(h._sprite.texture.region) if h._sprite.texture is AtlasTexture else str(h._sprite.texture))
	M._inv.toggle()
	await M._wait(0.5)
	var regs: Array = []
	for i in 90:
		await M.get_tree().process_frame
		var f: Dictionary = art.frame(side, BakedHero.IDLE, int(M._inv._t * 30.0) % n)
		regs.append(str(f["tex"].region))
		seq.append(int(M._inv._t * 30.0) % n)
		if i < 24:
			M._snap(dir + "/doll_%s_%03d.png" % [h.cls, i])
			await M.get_tree().process_frame
	var changes := 0
	for i in range(25, regs.size()):
		if regs[i] != regs[i - 1]:
			changes += 1
	var pchanges := 0
	for i in range(1, play.size()):
		if play[i] != play[i - 1]:
			pchanges += 1
	print("DOLLAUDIT %s: gear screen: picture indices %s" % [h.cls, seq.slice(24, 90)])
	print("DOLLAUDIT %s: gear screen: the picture changed %d times in 66 frames; in play, %d times in 90 frames" % [h.cls, changes, pchanges])
	M._inv.toggle()
