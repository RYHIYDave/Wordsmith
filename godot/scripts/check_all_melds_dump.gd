## EVERY MELD ALONE, WRITTEN OUT (the card make-both-melds-on-one-side-fully-work, 2 Dec 2026): `--only=allmeldsdump --dump=<file>
## --shots=<dir>` (`--part=text`, `--part=resolve`, `--part=fight`: one part alone). The ten melds' dump (check_ten_melds_dump.gd)
## over every melded word and every ranked and level 2 word the game knows, each alone in front and behind: its texts, every move's
## resolve with it at 0 and 100 points, and the Warrior's fight with it on his Strike and his Whirlwind's turn, stepped by hand.
## Written before a side could carry two melds' twists and after: every meld alone must play exactly as before, the two files the
## same to the byte.
extends "res://scripts/check_ten_melds_dump.gd"


func run(main, hero, dir: String) -> void:
	var all: Array = []
	for w in Words.data()["words"]:
		if Words.is_meld(w) or Words.is_rank(w):
			all.append(str(w))
	all.sort()
	# (`--ids=a,b`: those alone, to look at a difference closely)
	var only: String = str(main._arg("ids"))
	if only != "":
		var want := Array(only.split(","))
		all = all.filter(func(w): return want.has(w))
	ids = all
	print("ALLMELDS DUMP: %d words" % ids.size())
	super.run(main, hero, dir)
