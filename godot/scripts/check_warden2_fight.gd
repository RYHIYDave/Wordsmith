## THE WARDEN DRAWN ANEW, A WHOLE FIGHT ON FILM (act1/warden2.gd). `--only=warden2fight --shots=<dir> --phone=1266x585 --touch=1
## --wardenredraw=1` (0: the old one), with `--write-movie <file>.avi` for its sound (tools/warden2_film.sh ... fight). Floor 1, his own
## hall, the level select's test hero of that floor (`WS_PROFILE_CLS`, warrior) played by the profile run's player (check_boss_profile.gd;
## `WS_PROFILE_FILM_PLAYER`, good), by the fight's own rules throughout; on past his fall. Nothing written over it. `WS_W2_SECS`: at most so
## many seconds (60); `WS_W2_LIFE`: his life so many times his own, so that a film may be long enough to see all he does (1). Each frame
## <dir>/f<n>.png. Lines WARDEN2FIGHT; the last WARDEN2FIGHT DONE.
extends RefCounted

const W2 := preload("res://scripts/act1/warden2.gd")
const Fear := preload("res://scripts/boss_fear.gd")

var M


class Late extends Node:
	var M
	var playing := false

	func _ready() -> void:
		process_priority = 10000

	func _process(_dt: float) -> void:
		if playing and M._touch != null:
			M._touch.on = true


## THE OLD ONE'S FIGHT BESIDE THE NEW ONE'S (`WS_W2_TALLY="1 2 3"`, headless, --fixed-fps 60; run it with --wardenredraw=0 and =1): the six
## test heroes of his floor, careless and good, a fight each for every number given (its seed), his own life (WS_PROFILE_CLS, WS_PROFILE_PLAYERS narrow it); one line a fight: seconds,
## his moves, his blows that landed and what they took, as a share of that hero whole.
## (`WS_W2_NOFORCE=1`: he neither holds nor throws, so that what those two do is told from what the pictures do)
func _tally(P, seeds: PackedStringArray) -> void:
	var most := [0.0]
	M.get_tree().process_frame.connect(func() -> void:
		if P._boss != null and is_instance_valid(P._boss):
			var n := 0.0
			for t in P._boss.art.sheets:
				if t != null:
					n += t.get_width() * t.get_height() * 4.0 / 1048576.0
			most[0] = maxf(most[0], n))
	W2.answer = OS.get_environment("WS_W2_NOFORCE") != "1"
	var who: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	for player in (OS.get_environment("WS_PROFILE_PLAYERS") if OS.has_environment("WS_PROFILE_PLAYERS") else "careless good").split(" ", false):
		for cls in who:
			for n in seeds:
				seed(hash("%s %s %s" % [player, cls, n]))
				W2.force_n = 0
				var rec: Dictionary = await P._fight(cls, 1, player, 120.0)
				var took := 0.0
				for b in rec.get("blows", []):
					took += float(b["share"])
				print("WARDEN2TALLY %s %s %s %s secs %.1f begun %d landed %d took %.3f falls %d thrown %d" % [("new" if W2.answer else "bare") if W2.WARDEN_REDRAW else "old", player, cls, n,
					rec["t"], rec["begun_ids"].size(), rec["blows"].size(), took, rec["falls"], W2.force_n])
	print("WARDEN2TALLY his pictures hold %.1f MB at the most" % most[0])
	print("WARDEN2TALLY DONE")


func run(main, hero, dir: String) -> void:
	M = main
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.loot.taught = true
	M.loot.ring_lit = true
	hero.walked = 1e6
	var P = preload("res://scripts/check_boss_profile.gd").new()
	P.M = M
	P.h = hero
	P.dir = dir
	P.kind = "warden"
	Fear.BOSS_FEAR = true
	Fear.set_live("warden", true)
	M.visit_roll = false
	if OS.has_environment("WS_W2_TALLY"):
		await _tally(P, OS.get_environment("WS_W2_TALLY").split(" ", false))
		return
	var secs := float(OS.get_environment("WS_W2_SECS")) if OS.has_environment("WS_W2_SECS") else 60.0
	var life := float(OS.get_environment("WS_W2_LIFE")) if OS.has_environment("WS_W2_LIFE") else 1.0
	var cls: String = OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior"
	var player: String = "careless" if OS.get_environment("WS_PROFILE_FILM_PLAYER") == "careless" else "good"
	seed(int(OS.get_environment("WS_PROFILE_FILM_SEED")) if OS.has_environment("WS_PROFILE_FILM_SEED") else 4242)
	var most := [0.0, 0]
	var once := {}
	# (the profile's player is not a thumb on the glass: the touch stick is off for him while he plays, and on for the words on the
	# screen, which are the phone's)
	var late := Late.new()
	late.M = M
	M.add_child(late)
	M._hud.process_priority = 10001
	var hands := func() -> void:
		if late.playing and M._touch != null:
			M._touch.on = false
	M.get_tree().process_frame.connect(hands)
	M.get_tree().physics_frame.connect(hands)
	P.before_fight = func() -> void:
		hero.walked = 1e6
		late.playing = true
		if M._hud != null:
			M._hud.floor_card = {}
		var b = P._boss if P._boss != null else M._d_boss()
		if b != null and not once.has(b):
			once[b] = true
			b.max_life = b.max_life * life
			b.life = b.max_life
	var count := func() -> void:
		var b = P._boss
		if b == null or not is_instance_valid(b):
			return
		var n := 0.0
		for t in b.art.sheets:
			if t != null:
				n += t.get_width() * t.get_height() * 4.0 / 1048576.0
		most[0] = maxf(most[0], n)
	M.get_tree().process_frame.connect(count)
	# (his hammer from picture to picture, all through it: act1/warden2_holds.gd)
	var Holds = preload("res://scripts/act1/warden2_holds.gd")
	Holds.watch = true
	var hands_on := {}
	M.get_tree().process_frame.connect(func() -> void:
		if P._boss != null and is_instance_valid(P._boss) and P._boss.has_meta("holds"):
			hands_on["h"] = P._boss.get_meta("holds"))
	var rec: Dictionary = await P._fight(cls, 1, player, secs, dir, secs)
	hero.auto_dir = Vector2.ZERO
	# (he steps aside as the Warden falls, so that the fall is seen)
	hero.auto_attack = false
	hero.auto_whirl = false
	hero.practice = true
	var n := 0
	while FileAccess.file_exists("%s/f%04d.png" % [dir, n]):
		n += 1
	var t := 0.0
	while t < 4.5:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [dir, n])
		n += 1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		hero.auto_dir = Vector2(-1.0, 0.25).normalized() if t < 0.75 else Vector2.ZERO
	M.get_tree().process_frame.disconnect(count)
	M.get_tree().process_frame.disconnect(hands)
	M.get_tree().physics_frame.disconnect(hands)
	print("WARDEN2FIGHT BEGIN ", Engine.get_process_frames() - n)
	print("WARDEN2FIGHT drawn from %s; %s, %s player: %s in %.1f s; his moves %s; landed: %s" % ["warden2" if W2.WARDEN_REDRAW and W2.ready() else "warden", cls, player,
		"won" if rec.get("won", false) else "not won", rec.get("t", 0.0), str(rec.get("begun_ids", [])),
		", ".join(rec.get("blows", []).map(func(x): return "%s %.0f%%" % [x["mv"], float(x["share"]) * 100.0]))])
	print("WARDEN2FIGHT his pictures hold %.1f MB at the most; the hero held and thrown %d times" % [most[0], W2.force_n])
	if hands_on.has("h"):
		var s: Dictionary = hands_on["h"].seen
		print("WARDEN2FIGHT his hammer: %d pictures, its head at most %.1f from one to the next (27 across); jumps %s; from hold to hold %s" % [s["n"], s["most"], s["jumps"], s["went"].keys()])
	print("WARDEN2FIGHT DONE")
