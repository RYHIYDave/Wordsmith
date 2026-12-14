## THE TEST SWITCHES' GATE, ITS CHECK (test_switches.gd): `--only=testswitches`, run twice in the editor's binary, once plain and
## once with switches and `WS_` variables given, so that each reader is seen to obey both ways: main.gd _arg (through
## android_fit.gd), about_page.gd, diag_page.gd and music.gd from the command line, boss_fear.gd and hero.gd from the environment.
## A line a reader, then TESTSWITCHES. (A release export, where they are shut, cannot run a check: it starts as a player's.)
extends RefCounted


func run(main, _h, _d: String) -> void:
	var TS := preload("res://scripts/test_switches.gd")
	var rows := [
		["open (editor binary or debug build)", TS.open()],
		["main.gd _arg(\"only\")", main._arg("only")],
		["android_fit.gd on (by --androidfit, --android)", preload("res://scripts/android_fit.gd").on(main)],
		["about_page.gd ABOUT_PAGE (--about)", preload("res://scripts/about_page.gd").ABOUT_PAGE],
		["diag_page.gd DIAG_PAGE (--diag)", preload("res://scripts/diag_page.gd").DIAG_PAGE],
		["music.gd dip_on (--musicdip)", preload("res://scripts/music.gd").dip_on()],
		["boss_fear.gd BOSS_FEAR (WS_BOSS_FEAR)", preload("res://scripts/boss_fear.gd").BOSS_FEAR],
		["hero.gd BOSS_HIT_HARDER (WS_BOSS_HIT_HARDER)", preload("res://scripts/hero.gd").BOSS_HIT_HARDER],
	]
	for r in rows:
		print("TESTSWITCHES %s: %s" % [r[0], r[1]])
	print("TESTSWITCHES: %d readers" % rows.size())
