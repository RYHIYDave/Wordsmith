## THE WARPED WORDSMITH'S EIGHT SIDES ALL MOVE (the launch audit, 13 Dec 2026; fix D): his four straight sides are his painted
## ones borrowed (art/act1_figs/wsboss.ts: toward the front's, sideL the frontL's, away the backL's, side the back's), and the bake
## had lost them, so seen from those four he stood frozen in his first picture through every charge and blow. For every list of
## his and every side: the pictures it plays are those of the side it borrows from, frame for frame (and so as many different).
##   --only=wssides --shots=<dir>      prints "WS SIDES: right <n> / wrong <n>", a line for each list and side that is wrong.
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
## (side: the side it borrows from; baked_figure.gd EIGHT_ORDER: front 0, back 1, toward 2, frontL 3, sideL 4, backL 5, away 6, side 7)
const LENDER := {2: 0, 4: 3, 6: 5, 7: 1}


func run(_main, _hero, _dir: String) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
	var art = BakedFigure.new("res://assets/monsters", "wsboss", info)
	var right := 0
	var wrong := 0
	for list in art._names:
		var k: int = art._names[list]
		for side in art._lists.size():
			var mine: PackedInt32Array = art._lists[side][k]
			var from: int = LENDER.get(side, side)
			var theirs: PackedInt32Array = art._lists[from][k]
			var kinds := {}
			for v in mine:
				kinds[v] = true
			var their_kinds := {}
			for v in theirs:
				their_kinds[v] = true
			if mine == theirs and kinds.size() == their_kinds.size():
				right += 1
			else:
				wrong += 1
				print("WS SIDES wrong: %s side %d: %d different pictures, side %d has %d" % [list, side, kinds.size(), from, their_kinds.size()])
	print("WS SIDES: right %d / wrong %d" % [right, wrong])
