## THE LINE AT THE TOP, NO FLICKER (the launch audit's `quest-flicker`): `--only=questflicker --shots=<dir>`. Floor 2 as a new
## hero comes to it carrying the MASTER RUNE-STONE (its fight lesson not yet done), played by the game's own autopilot
## (check_autorun.gd _play) for WS_FLICKER_SECS seconds (100); each frame the line the HUD itself drew (hud.gd shown_banner) and
## whether a fight is on (main.gd _in_fight). Printed: every change of the line, how often it went between the fight lesson and
## the quest's line, each kind's shortest stay, and the fights' stretches and the gaps between them. Then QUESTFLICKER.
extends RefCounted

var M
var h
var dir := ""


func _kind(b: Dictionary) -> String:
	var c := str(b.get("caption", ""))
	if c == "HOW TO PLAY":
		return "fight"
	if c == "QUEST":
		return "quest"
	if b.is_empty() or (str(b.get("text", "")) == "" and not b.has("lines")):
		return "none"
	return "other:" + str(b.get("text", ""))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var secs := float(OS.get_environment("WS_FLICKER_SECS")) if OS.has_environment("WS_FLICKER_SECS") else 100.0
	# (a new hero who has taken the stone on floor 1 and comes down the stairs to floor 2)
	var L = M.loot
	L.ring_lit = false
	L.quest = "heart"
	L.body_searched = true
	L.taught = false
	L.prompt_t = 0.0
	await M.go_to("floor2", "down")
	await M._wait(1.0)
	var AR = load("res://scripts/check_autorun.gd").new()
	AR.M = M
	AR.h = h
	AR.dir = dir
	AR.CAP = secs
	var log: Array = []
	var state := {"t": 0.0, "kind": "", "since": 0.0, "fight": false, "fsince": 0.0, "done": false}
	var stays := {}
	var fights: Array = []
	var gaps: Array = []
	var swaps := [0]
	var watch := func() -> void:
		while not state["done"]:
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			state["t"] += dt
			var k := _kind(M._hud.shown_banner)
			if k != state["kind"]:
				if state["kind"] != "":
					var stay: float = state["t"] - state["since"]
					stays[state["kind"]] = minf(stays.get(state["kind"], INF), stay)
					if (state["kind"] == "fight" and k == "quest") or (state["kind"] == "quest" and k == "fight"):
						swaps[0] += 1
				print("QUESTFLICKER %6.1f s: %s" % [state["t"], k])
				state["kind"] = k
				state["since"] = state["t"]
			var f: bool = M._in_fight()
			if f != state["fight"]:
				(fights if state["fight"] else gaps).append(state["t"] - state["fsince"])
				state["fight"] = f
				state["fsince"] = state["t"]
	watch.call()
	var r: Dictionary = await AR._play(2, 1.0)
	state["done"] = true
	await M.get_tree().process_frame
	gaps.pop_front()
	gaps.sort()
	fights.sort()
	print("QUESTFLICKER the floor: %s" % r)
	print("QUESTFLICKER fights (s, sorted): %s" % [fights.map(func(x): return snappedf(x, 0.1))])
	print("QUESTFLICKER gaps between fights (s, sorted): %s" % [gaps.map(func(x): return snappedf(x, 0.1))])
	var shortest := {}
	for k in stays:
		shortest[k] = snappedf(stays[k], 0.1)
	print("QUESTFLICKER: %d swaps between the fight lesson and the quest's line in %.0f s; each line's shortest stay %s" % [swaps[0], state["t"], shortest])
