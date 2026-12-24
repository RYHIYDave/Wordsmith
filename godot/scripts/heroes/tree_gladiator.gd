## THE GLADIATOR'S TREE: its one stone that turns the roll; the rest to come (six_tree.gd).
extends RefCounted

const NODES := {
	"glside": ["Sidestep", "root", [2.5, 2.0], [], false, "You keep facing the enemy as you roll, and your next hit wins 9 favour.", ["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
}
const PATHS := [{"id": "root", "name": "", "color": "#7af8f0", "label": {"node": "glside", "side": "below"}}]
const ROOM := [0, 0, 5, 4]
const FIGURES := []
const SHAPE := "one stone"
