## THE CANNONEER'S TREE: its one stone that turns the roll; the rest to come (six_tree.gd).
extends RefCounted

const NODES := {
	"cnkick": ["Kickback", "root", [2.5, 2.0], [], false, "Your roll becomes a shot into the floor: it throws you 4 tiles and hits enemies within 1.6 tiles of where you stood for 80% damage.", ["X......", "XX...X.", "XXXXXo.", "XX...X.", "X......"]],
}
const PATHS := [{"id": "root", "name": "", "color": "#7af8f0", "label": {"node": "cnkick", "side": "below"}}]
const ROOM := [0, 0, 5, 4]
const FIGURES := []
const SHAPE := "one stone"
