## THE CLERIC'S TREE: its one stone that turns the roll; the rest to come (six_tree.gd).
extends RefCounted

const NODES := {
	"clpush": ["Push Through", "root", [2.5, 2.0], [], false, "You roll behind your ward: enemies you pass are thrown 1.2 tiles aside and take 60% damage. Bosses are only hit.", ["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
}
const PATHS := [{"id": "root", "name": "", "color": "#7af8f0", "label": {"node": "clpush", "side": "below"}}]
const ROOM := [0, 0, 5, 4]
const FIGURES := []
const SHAPE := "one stone"
