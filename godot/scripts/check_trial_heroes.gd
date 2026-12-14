## THE LEVEL SELECT'S TEST HEROES (fix/trial-heroes; the launch audit's balance part, ten worst 10): `--only=trialheroes
## --shots=<dir>`. For each class and each floor from the second, the test hero the level select makes (main.gd trial_run,
## assets/loot/trials.json), put on as the game puts him on (Save.restore_run, loot.derive): a line a hero, OK or WRONG.
##   LEVEL    his level the game's own hero level for the floor (loot.gd XP_BY_LEVEL targets, level_target).
##   BARRIER  some Barrier on him (the boss tuning's test heroes all wear some: docs/gameplay/bosses_and_barrier.md part a).
##   ATTRS    his attribute points those of his level, as the first game's forTrial gives them (5 a level past the first, of every
##            three two to his class's own attribute): his three together his class's start and 5 for each level past the first.
## Then the sum, TRIALHEROES.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Loot := preload("res://scripts/loot.gd")

var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TRIALHEROES %03d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(M, h, _dir: String) -> void:
	var T: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/trials.json"))["trials"]
	for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		M.set_class(cls, true)
		var start: float = M.loot.attrs["str"] + M.loot.attrs["dex"] + M.loot.attrs["int"]
		for f in range(2, 21):
			if not T[cls].has(str(f)):
				_line(false, "%s floor %d: no test hero in the file" % [cls, f])
				continue
			M.set_class(cls, true)
			Save.restore_run(M, M.trial_run(cls, f))
			M.loot.derive()
			var want: int = Loot.level_target(f)
			var lv: int = M.loot.level
			var sum: float = M.loot.attrs["str"] + M.loot.attrs["dex"] + M.loot.attrs["int"]
			_line(lv == want and h.max_barrier > 0.0 and is_equal_approx(sum, start + 5.0 * (lv - 1)),
				"%s floor %d: level %d (the floor's %d), Barrier %.0f, life %.0f, attributes %s (%.0f, his level's %.0f)" % [cls, f, lv, want,
				h.max_barrier, h.max_life, str(M.loot.attrs), sum, start + 5.0 * (lv - 1)])
	print("TRIALHEROES: %d checks, WRONG: %s" % [n, str(bad)])
