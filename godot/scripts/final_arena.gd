## THE BOTTOM OF THE SHAFT: THE WARPED WORDSMITH'S ARENA (game/final_arena.ts; game.ts enterArena, updateArena): endless mode's final
## boss, below the landing at the Shaft's Rim once the four shards are set in the bench. Its layout and the boss as the game spawns
## him there assets/final (tools/godot_final.ts), its look recorded whole (tools/godot_record.mjs final).
##   COMING DOWN   in the portal's light at its near side ("The Bottom of the Shaft", ENDLESS N, HARDCORE); the boss waits on his
##                 boar across the floor, facing him: he wakes as the hero comes near, or FINAL_WAKE (2.5 s) after he has come down.
##   AN ENDLESS LEVEL to the rest of the game: the boss as strong as the level reached (main.gd endless_strength); a death the hero's
##                 end. Walkable to its edge, held off the rubble by its round.
##   WON           "The Warped Wordsmith is undone."; the landing above closes behind him (the tablet used up: his pick, “Used up,
##                 collect again (Recommended)”). FINAL_WAY_UP (2 s) after: "The light above is open: stand in it to go back up.";
##                 stood in it FINAL_UP_HOLD (0.8 s) (one only walking through it as he gathers what was left stays), back at the Rim.
extends Node

var main
var hero
var monsters
var D: Dictionary = {}
var t := 0.0
var won := false
var won_t := 0.0
## how long after his fall the light above opens: never before his end is over (boss_end.gd)
var up := 0.0
var _armed := false
var _up := 0.0
var _gone := false
var _down_said := false
const NEAR := 0.7
## HIS ENTRANCE (boss_cines/wsboss.gd, its switch WS_INTRO; off, or he met before on this run, nothing of it: he wakes as below): laid as he is
## first seen here, begun AFTER s in, his fight begun as it ends.
const Entrance := preload("res://scripts/boss_cines/wsboss.gd")
const Cine := preload("res://scripts/boss_cine.gd")
var _asked := false
var _enters := false
var _begun := false


func _process(dt: float) -> void:
	if main == null or hero == null or monsters == null:
		return
	t += dt
	var boss = null
	for m in monsters.list:
		if is_instance_valid(m) and m.kind == "wsboss":
			boss = m
	if boss != null and not _asked:
		_asked = true
		if Entrance.may(main, boss):
			_enters = true
			Entrance.lay(main, hero, boss)
	if _enters:
		if boss == null or boss.dead or not hero.alive:
			_enters = false
		elif not _begun:
			hero.held = maxf(hero.held, 0.25)
			if t >= Entrance.AFTER:
				_begun = true
				Cine.begin(boss, hero, main)
				Entrance.cut_to(boss, hero)
		elif boss.cine == null:
			_enters = false
			boss.waits = false
			monsters.wake(boss)
	# (THE STORY'S LINES: who waits at the bottom, once the arena's big title is gone from over the message lines; once)
	if not _down_said and not _enters and t >= 0.5 and main._hud != null and main._hud.card.is_empty() and main._hud.floor_card.is_empty():
		_down_said = true
		preload("res://scripts/story_lines.gd").say_once(main.loot, "warpedDown", main.loot.MSG_QUEST)
	if boss != null and not boss.dead and not _enters and boss.state == "sleep" and t >= float(D.get("wake", 2.5)):
		monsters.wake(boss)
	var alive: bool = boss != null and not boss.dead
	if not alive and not won:
		won = true
		won_t = 0.0
		up = maxf(float(D.get("wayUp", 2.0)), preload("res://scripts/boss_end.gd").secs(boss) if boss != null else 0.0)
		_armed = false
		_up = 0.0
		main.final_open = false
		main.loot.say(str(D["text"]["won"]), Color("#8af078"))
		# (THE STORY'S LINES: who he was; once)
		preload("res://scripts/story_lines.gd").say_once(main.loot, "warpedFall", main.loot.MSG_QUEST)
	if not won or _gone:
		return
	var was := won_t
	won_t += dt
	if was < up and won_t >= up:
		main.loot.say(str(D["text"]["up"]), main.loot.MSG_QUEST)
		main.sfx.play("portal")
	var at := Vector2(float(D["arrive"]["x"]), float(D["arrive"]["y"]))
	if hero.world.distance_to(at) >= NEAR:
		_armed = true
		_up = 0.0
	elif won_t >= up and _armed:
		_up += dt
	if _up >= float(D.get("upHold", 0.8)) and hero.alive and not main._going:
		_gone = true
		# (THE PORTAL RUN: a level like any other, won: home, the next one dealt)
		if main.at_last_hall():
			main.go_home()
		else:
			main.go_to(main.home_place(), "start")
