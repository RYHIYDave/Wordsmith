## THE NECROMANCER'S TREE: its one stone that turns the roll; the rest to come (six_tree.gd).
extends RefCounted

const NODES := {
	"ncswap": ["Change Places", "root", [2.5, 2.0], [], false, "Your roll swaps you with one of your skeletons near where you roll to. Nothing can hurt you on the way.", ["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
}
const PATHS := [{"id": "root", "name": "", "color": "#7af8f0", "label": {"node": "ncswap", "side": "below"}}]
const ROOM := [0, 0, 5, 4]
const FIGURES := []
const SHAPE := "one stone"
