## THE SWIPE OF ALL THE OTHER HEROES (check_swipe_true.gd --cls=<hero>): every blow of the Brawler, the Demon (--demonhero=1), the Mage and the Tinkerer.
##   --film=all       every picture of every blow, cut out round him, today and new: <dir>/<hero>_<today|new>_<way>_<move>_<nn>.png and <hero>.json (tools/swipe_heroes.py)
##   --film=allfilm   (under Godot's movie writer, tools/swipe_heroes_film.sh) the new one, his blows at full speed, then at half. SHOWN <full from> <half from> <to>
##   --film=allmeasure  how far each path's front lies from the figure's own painted dots
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Iso := preload("res://scripts/iso.gd")
const BLOWS := {
	"brawler": ["jab", "cross", "hook", "roundkick", "push", "spinkick", "elbow", "uppercut", "knee", "hammerfist", "flyknee"],
	"demon": ["tap", "tap2"],
	"mage": ["tap", "hold"],
	"tinkerer": ["hold"],
}
const LONG := {"brawler": 40, "demon": 30, "mage": 26, "tinkerer": 24}
var C
var M
var h


func _init(check) -> void:
	C = check
	M = C.M
	h = C.h


func names() -> Array:
	var only: String = M._arg("moves")
	return Array(only.split(",")) if only != "" else BLOWS[h.cls]


## He makes blow `id` the way `way`: the Brawler's asked of his kit by name, the others' as a press.
func ask(id: String, way: Vector2) -> void:
	var at: Vector2 = h.world + way * 1.6
	h._turn(way)
	if h.cls == "brawler":
		h.kit._clear_own()
		h.kit.queue.append({"id": id, "globe": -1, "tx": at.x, "ty": at.y, "m": null, "x": at.x, "y": at.y})
		h.kit._start()
	elif id == "hold":
		h.auto_whirl = true
	else:
		h.auto_attack = true


func ready_again(way: Vector2) -> void:
	C.back(way)
	h.kit._clear_own()
	h.kit.swing_t = 0.0
	for i in 3:
		h.kit.charges[i] = maxi(int(h.kit.charges[i]), 1) if h.kit.get("charges") != null else 1


func stills() -> void:
	h.fx.holds = false
	var log := {}
	var ways: Array = Array(M._arg("ways").split(",")) if M._arg("ways") != "" else ["0", "3"]
	for on in ([false, true] if M._arg("both") != "0" else [true]):
		Swipe.ON = on
		for w in ways:
			var way: Vector2 = Iso.screen_dir_to_world(C.WAYS[int(w)].normalized()).normalized()
			for id: String in names():
				if id != "tap2":
					ready_again(way)
					await C.frames(14)
					while h.cls == "demon" and h.kit.roar_t >= 0.0:
						await C.frames(1)
				ask(id, way)
				var seen := []
				for k in LONG[h.cls]:
					await RenderingServer.frame_post_draw
					var img: Image = M.get_viewport().get_texture().get_image()
					var c: Vector2 = C.M.get_viewport().get_canvas_transform() * h.position
					img.convert(Image.FORMAT_RGBA8)
					var r := Rect2i(int(c.x) - 330, int(c.y) - 290, 660, 440)
					var shot := Image.create(660, 440, false, Image.FORMAT_RGBA8)
					shot.blit_rect(img, r, Vector2i(maxi(0, -r.position.x), maxi(0, -r.position.y)))
					shot.save_png("%s/%s_%s_%s_%s_%02d.png" % [C.dir, h.cls, "new" if on else "today", w, id, k])
					seen.append(h.swipe.at_now if on and h.swipe != null else [])
					await M.get_tree().process_frame
				log["%s|%s|%s" % ["new" if on else "today", w, id]] = seen
	var f := FileAccess.open("%s/%s.json" % [C.dir, h.cls], FileAccess.WRITE)
	f.store_string(JSON.stringify(log))
	f.close()
	print("STILLS done ", h.cls)


func film() -> void:
	h.fx.holds = false
	Swipe.ON = true
	var way: Vector2 = Iso.screen_dir_to_world(C.WAYS[0].normalized()).normalized()
	ready_again(way)
	await C.frames(60)
	while h.cls == "demon" and h.kit.roar_t >= 0.0:
		await C.frames(1)
	await C.frames(20)
	C.bare()
	var row: Array = {"brawler": ["jab", "cross", "hook", "roundkick", "push", "spinkick", "uppercut", "hammerfist"], "demon": ["held"], "mage": ["tap", "hold", "tap"],
		"tinkerer": ["hold"]}[h.cls]
	var from := Engine.get_process_frames()
	var half := from
	for slow in [false, true]:
		seed(5)
		if slow:
			half = Engine.get_process_frames()
			Engine.time_scale = 0.5
		var facing := way
		for id: String in row:
			if h.cls == "mage" or h.cls == "tinkerer" or id in ["roundkick", "uppercut"]:
				facing = way if facing != way else Iso.screen_dir_to_world(C.WAYS[3].normalized()).normalized()
			if h.world.distance_to(C.spot) > 1.2 or h.cls in ["mage", "tinkerer"] or id in ["roundkick", "uppercut"]:
				ready_again(facing)
				await _for(0.12)
			if id == "held":
				# (the finger kept down: one hand after the other)
				var t := 0.0
				while t < 3.0:
					h.auto_attack = true
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
				h.auto_attack = false
				continue
			ask(id, facing)
			if h.cls == "brawler":
				# (the next as he comes out of this one, as in his own rows)
				await _for(0.05)
				var hit: int = [12, 14, 15, 16, 0, 17, 20, 15, 21, 22, 24, 23, 17][["jab", "cross", "hook", "roundkick", "dodge", "push", "elbow", "uppercut", "knee", "spinkick", "spinkickClose", "hammerfist", "flyknee"].find(id)]
				while not h.kit.mv.is_empty() and float(h.kit.mv["f"]) < hit + 7:
					await _for(0.01)
			else:
				await _for({"mage": 0.85, "tinkerer": 1.6}[h.cls])
		await _for(0.45)
	Engine.time_scale = 1.0
	print("SHOWN %d %d %d" % [from, half, Engine.get_process_frames()])


func _for(secs: float) -> void:
	var t := 0.0
	while t < secs - 1e-4:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## Every path against the pictures themselves: in each picture of a blow, how far from its tip is the nearest dot the painter painted; and, so that the number is known to
## mean something, the same against the picture of another side.
func measure() -> void:
	var wrong := 0
	var P = preload("res://scripts/swing_path.gd")
	var clips: Dictionary = P.of(Swipe.group_of(h))
	for list in clips:
		var n := 0
		var worst := 0.0
		var other := 0.0
		var sides := {}
		for clip in clips[list]:
			for side in 8:
				for i in range(clip.from, clip.to + 1):
					if i >= h.art.count(side, list):
						continue
					var t: Vector3 = clip.seen(clip.point(clip.place(i), 1, side))
					var d := _near(side, list, i, Vector2(t.x, t.y))
					worst = maxf(worst, d)
					other += _near((side + 3) % 8, list, i, Vector2(t.x, t.y))
					sides[side] = true
					n += 1
		if n == 0:
			print("SWIPE NONE: %s %d: he has no such pictures here" % [h.cls, list])
			continue
		var ok: bool = worst <= 4.0 and sides.size() == 8
		wrong += 0 if ok else 1
		print("SWIPE %s: %s %d: %d paths, %d pictures, 8 sides; the tip at most %.1f dots from a painted dot (against another side's picture %.1f in the middle)" % ["OK" if ok else "WRONG", h.cls, list, clips[list].size(), n, worst, other / n])
	print("SWIPE measured, %s, %d wrong" % [h.cls, wrong])


var _imgs := {}


func _near(side: int, list: int, i: int, p: Vector2) -> float:
	var f: Dictionary = h.art.frame(side, list, i)
	var tex: Texture2D = f["tex"]
	var sheet: Texture2D = tex.atlas if tex is AtlasTexture else tex
	if not _imgs.has(sheet):
		_imgs[sheet] = sheet.get_image()
		if _imgs[sheet].is_compressed():
			_imgs[sheet].decompress()
	var img: Image = _imgs[sheet]
	var r: Rect2 = tex.region if tex is AtlasTexture else Rect2(Vector2.ZERO, tex.get_size())
	var q: Vector2 = p / float(f["scale"]) - f["offset"]
	var best := 30.0
	for y in range(maxi(0, int(q.y) - 30), mini(int(r.size.y), int(q.y) + 31)):
		for x in range(maxi(0, int(q.x) - 30), mini(int(r.size.x), int(q.x) + 31)):
			var d := q.distance_to(Vector2(x + 0.5, y + 0.5)) * float(f["scale"])
			if d < best and img.get_pixel(int(r.position.x) + x, int(r.position.y) + y).a > 0.5:
				best = d
	return best
