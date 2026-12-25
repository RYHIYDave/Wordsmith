## A FILM WITH NOTHING ON THE GLASS (`--barefilm=1`; the game itself never sets it): of all that is written and drawn over the play only a boss's own name and life at the top
## stay, and his name's card in his entrance. Away are the globe, the flask, the buttons, the attacks, the map, the place's and the floor's names, the quests, what has just
## happened, the thumb's marks and the gold ring, the numbers and words that rise off a blow, the bars and badges over heads, the hero's own bar and what he says; and nothing falls
## to be picked up. A boss of the film carries no words (`wordless`): his name is his plain name.
extends RefCounted

static var ON := false


## Every boss there without the words he carries, told once a picture by the film (a floor is laid anew when one goes in).
static func wordless(main) -> void:
	for b in main._monsters.list:
		if is_instance_valid(b) and b.boss and not (b.words.is_empty() and b.carries.is_empty()):
			b.words = []
			b.carries = []
			b.title = str(b.def.get("name", b.title)).trim_prefix("The ")


## What of the glass stays: the bosses' names and lives (hud.gd _draw).
static func bars(hud, W: float) -> void:
	var boss = hud._boss()
	if boss == null or boss.dead or boss.state == "sleep" or boss.waits:
		return
	if boss.h2 != null and boss.h2.has_method("hittable") and not boss.h2.hittable(boss):
		return
	var two = hud._partner(boss)
	var shown: Array = [boss] if two == null or two.state == "sleep" else ([boss, two] if boss.kind == "scraper" else [two, boss])
	var bw := 150.0 if shown.size() == 1 else 120.0
	for i in shown.size():
		var x := roundf(W / 2.0 - (shown.size() * (bw + 14.0) - 14.0) / 2.0 + i * (bw + 14.0))
		var m = shown[i]
		hud._text(m.title, x + floorf(bw / 2.0), 4.0, hud.P["fr4"], {"align": "center", "shadow": hud.P["ink"]})
		hud._rect(x - 1, 14.0, bw + 2, 6, hud.T["ink"])
		hud._rect(x, 15.0, bw, 4, hud.T["lifeLo"])
		hud._rect(x, 15.0, roundf(bw * maxf(0.0, m.life) / m.max_life), 4, hud.T["life"])


## The film's hero: a plain weapon, no word in it or on what he does (nothing burns, nothing freezes over the boss); no talent (most of them burn or call), no lesson, no level waiting.
## `strong`: against one who has the life of five, his talents stay, and where his run had a word that burns, freezes or poisons he has Power, which shows only in the blow.
const PLAINLY := ["power", "swift", "precise", "heavy"]

static func plain(h, strong := false) -> void:
	for i in 3:
		for side in ["front", "behind"]:
			for j in h.loadout.slots(i, side).size():
				var w = h.loadout.slots(i, side)[j]
				if w == null:
					continue
				print("BAREFILM move %d %s %s" % [i, side, w])
				if strong and str(w) in PLAINLY:
					continue
				h.loadout.take(i, side, j)
				if strong and side == "front":
					print("BAREFILM   power for it: %s" % h.loadout.put(i, side, "power"))
	if not strong:
		h.talents = []
	print("BAREFILM talents %s" % [h.talents])
	h.talents_changed()
	h.arm()


## Every sound written down and the music kept by itself, from here on (sfx_log.gd); `heard`: put beside the raw film.
static var _log = null

static func hears(main, boss) -> void:
	_log = load("res://scripts/sfx_log.gd").put_on(main, func() -> float: return Engine.get_frames_drawn() / 30.0)
	_log.boss = boss
	mark("music")


static func heard(dir: String) -> void:
	if _log != null:
		_log.write(dir + "/sounds.json")


## For the cutting (tools/clean_film.sh): `what` and which picture of Godot's own film it is.
static func mark(what: String) -> void:
	print("FILM %d %s" % [Engine.get_frames_drawn(), what])
