## THE ASSASSIN'S TREE: its one stone that turns the roll; the rest to come (six_tree.gd).
extends RefCounted

const NODES := {
	"asthrough": ["Straight Through", "root", [2.5, 2.0], [], false, "Your roll leaves a mark on every enemy you pass through.", ["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
}
const PATHS := [{"id": "root", "name": "", "color": "#7af8f0", "label": {"node": "asthrough", "side": "below"}}]
const ROOM := [0, 0, 5, 4]
const FIGURES := []
const SHAPE := "one stone"
