extends Node
## WHO IS DRAWN GREY: for a PACKED COPY of the game only, never the game itself (tools/pack_pictures.py --build with CI=1 on a copy of godot/ and tools/). Copied there to godot/scripts/ and
## named in its project.godot under [autoload] (GreyWatch="*res://scripts/grey_watch.gd"), it looks through the running game every third frame, whatever check is run: a picture that is packed and shown
## through a material that does not read its list is grey, and said once: GREYWATCH GREY. It does not see what a script draws by hand (_draw). Those who carry their list beside them and are read by a
## shader of their own may be said wrongly (the Cannoneer, his class changed in a check).
const Ink := preload("res://scripts/ink.gd")
var told := {}
var seen := {}
var n := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	process_priority = 100000

func _process(_d: float) -> void:
	n += 1
	if n % 3 == 0 and Ink.any:
		_look(get_tree().root)
	if n % 600 == 0:
		print("GREYWATCH %d frames, %d packed sheets seen worn, %d grey" % [n, seen.size(), told.size()])

func _look(x: Node) -> void:
	if x is CanvasItem and not (x as CanvasItem).visible:
		return
	if "texture" in x and x is CanvasItem:
		var t = x.get("texture")
		if t is Texture2D and Ink.listed(t):
			var c := x as CanvasItem
			while c.use_parent_material and c.get_parent() is CanvasItem:
				c = c.get_parent()
			var m = c.material
			var l = Ink.sheet_of(t).get_meta(&"ink_list")
			seen[Ink.sheet_of(t).get_instance_id()] = true
			if not (m != null and (Ink.looks_up(m) or (m.has_meta(&"ink_of") and int(m.get_meta(&"ink_of")) == l.get_instance_id()))):
				var s = x.get_script()
				var p = x.get_parent()
				var k := "%s (%s) under %s (%s): %s, material %s" % [x.name if not str(x.name).begins_with("@") else x.get_class(), s.resource_path if s != null else "-", p.name if p != null and not str(p.name).begins_with("@") else "?",
					p.get_script().resource_path if p != null and p.get_script() != null else "-", Ink.sheet_of(t).resource_path, m]
				if x.modulate.a > 0.0 and x.self_modulate.a > 0.0 and not told.has(k.get_slice(", material", 0)):
					told[k.get_slice(", material", 0)] = true
					print("GREYWATCH GREY ", k)
	for c in x.get_children():
		_look(c)
