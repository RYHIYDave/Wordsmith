## THE JARS ON FLOOR 12 SEEN WHERE THEY LIE: the Crier's (act2/quest1115.gd) and the knight-captain's (act3/quest1620.gd). Each
## is a picture of the place's recorded look (its state `jar<i>`), and stood in the cistern's dark, with no light of its own
## but the look's recorded glow over it (additive, pale): a dark green jar on a dark floor, washed to the floor's grey, so that
## it could not be told from the floor until he was on it (the owner beat floor 19 two songbird pieces short, 10 Dec 2026,
## and asked that no quest piece be missed). While a jar lies untaken it has, as every other quest item: its name over it
## (the quest's own `jarLabel` / `captainJarLabel`, never drawn here till now) in the quests' green with its light and shaft
## (quest_look.gd mark); and the dark lifted round it (look.gd spot), as round the temple's keys (keybearers.gd).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Loot := preload("res://scripts/loot.gd")
const QuestLook := preload("res://scripts/quest_look.gd")

## (how high its name hangs over the floor, game pixels: over the jar's picture, 28 game pixels tall)
const UP := 30.0
## (the dark lifted round it, game pixels of the place: its middle this far over its foot, so far out, so strongly)
const LIFT := 14.0
const LIGHT_R := 26.0
const LIGHT_A := 0.7


## Its name hung over the jar `j` (the layout's {x, y}): a node among the figures, freed when it is taken or the place left.
static func name_jar(main, j: Dictionary, text: String) -> Node2D:
	var node := Node2D.new()
	node.position = Iso.to_screen(float(j["x"]), float(j["y"]))
	main.hero.get_parent().add_child(node)
	var label := Loot._Tag.new()
	label.text = text
	label.up = UP
	label.z_index = 60
	node.add_child(label)
	QuestLook.mark(node, label, main.look)
	return node


## Each frame while it lies: the dark lifted round the jar.
static func light(main, j: Dictionary) -> void:
	if main.look != null and main.look.has_method("spot"):
		main.look.spot(Iso.to_screen(float(j["x"]), float(j["y"])) / 2.0 + Vector2(0, -LIFT), LIGHT_R, LIGHT_A)


static func gone(node) -> void:
	if node != null and is_instance_valid(node):
		node.queue_free()
