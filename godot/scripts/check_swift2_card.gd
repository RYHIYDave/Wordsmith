## FIX L, ITS CHECK (the launch audit of 13 Dec 2026, docs/audit/2026-12-13/text-story.md C1): Swift II's card said 38% increased
## action speed, where the game gives 30%. `--only=swift2card --shots=<dir>`. A line a thing, OK or WRONG, then SWIFT2CARD.
##   1  the number on Swift II's card in front is the share of the time between uses the game takes off at 0 points: words.gd
##      action_share of Swift's pace (25%) times melds52.gd SWIFT2_FAST, written as words.gd _pct writes it (30%);
##   2  Swift's own card, by the same measure (action_share of its 25%: 20%), as it is: the two cards read alike (the attack
##      page says Swift II's the same way: words.gd resolve, "Swift II: +N action speed").
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Melds52 := preload("res://scripts/melds52.gd")

var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("SWIFT2CARD %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _first_pct(t: String) -> int:
	var rx := RegEx.new()
	rx.compile("(\\d+)% increased action speed")
	var m := rx.search(t)
	return int(m.get_string(1)) if m != null else -1


func run(_main, _hero, _dir: String) -> void:
	var two_card := _first_pct(str(Words.word("swift2")["frontText"]))
	var one_card := _first_pct(str(Words.word("swift")["frontText"]))
	var two_game := int(Words._pct(Words.action_share(1.25 * Melds52.SWIFT2_FAST)).trim_suffix("%"))
	var one_game := int(Words._pct(Words.action_share(1.25)).trim_suffix("%"))
	_line(two_card == two_game, "Swift II's card: %d%%; the game at 0 points: %d%%" % [two_card, two_game])
	_line(one_card == one_game, "Swift's card: %d%%; the game at 0 points: %d%%" % [one_card, one_game])
	print("SWIFT2CARD: %d lines, %d WRONG" % [n, bad])
