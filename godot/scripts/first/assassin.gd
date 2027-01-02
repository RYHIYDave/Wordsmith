## THE ASSASSIN DRAWN NEW (first.gd): what of his is more than pictures. What he does, whom, how hard and how far stays heroes/assassin.gd's.
##   WHICH PICTURE: his stabs (four), Deathblow and Dagger Storm by the clock of the move itself (`_his`); everything else as first.gd finds it by its name.
##   HIS SHADOW (`darts`): he sinks into it, it darts along the floor to where he comes up, and is gone. It is the floor itself, darker, with a thin cyan edge (assassin_shadow.gdshader): a friend's; never a hole.
##   HIS BLADES have the colours of the pair he carries (`dressed`); unseen by his enemies he is a dark shape.
extends "res://scripts/first/first.gd"

## The five tones of a blade as painted (src/art/first/assassin.ts BLADE), darkest first; the same five of each pair of daggers (heroes/assassin.gd colours).
const BLADE := ["#1f1e50ff", "#40568cff", "#86a8c2ff", "#dcebeeff", "#fffef8ff"]
const PAIRS := {"plain": [], "black_glass": ["#07061a", "#131236", "#2c2450", "#5e5294", "#c8f4fa"], "bone": ["#3a2c40", "#7a6258", "#b48e68", "#e6c68c", "#fbf0cc"], "copper": ["#3c1626", "#7a322e", "#ac5638", "#e2865a", "#ffdcb4"],
	# (his own unique daggers, heroes/new_uniques.gd: black glass with a cyan vein; pale and thin; bronze gone red at the edge; bright steel; blued steel)
	"aspatience": ["#05040f", "#0e0c2a", "#1a173f", "#22b4d6", "#9df6f2"], "ascloak": ["#101a38", "#23425e", "#62909c", "#a8ccd0", "#f0fffa"],
	"asslow": ["#26102e", "#5c0c26", "#94142e", "#8c8cc0", "#f2f0f4"], "assheaths": ["#2a1230", "#54262c", "#bc8424", "#fbe084", "#fffbe0"],
	"asshears": ["#1a1640", "#34306a", "#8c8cc0", "#e6eafa", "#ffffff"]}
## The mask, and the eyes in it, tones of its own in his pictures: of his empty cloak they are night.
const EMPTY := ["#322a4aff", "#665e7cff", "#8a8398ff", "#a49ca4ff", "#beb6b2ff", "#dcd2c4ff", "#f0e8d6ff", "#fbf3e0ff", "#fffcf0ff", "#a4f8c0ff"]
## The five tones of his trail (src/art/first/assassin_stroke.ts AIR), and which of a word's own row (swipe_true.gd TONES) each is then.
const TRAIL := {"#167fb4ff": 5, "#22b4d6ff": 4, "#3fd9e8ff": 3, "#9df6f2ff": 2, "#ffffffff": 0}
## How broad his shadow is on the floor as he goes into it and comes up (dots), and as it darts.
const POOL := 29.0
const DART := 17.0

## the shadows on the floor: {a, b: from, to (tiles); t; go: how long it is on its way; stay: how long it lies there after}
var darts: Array = []
## When his Deathblow was let go (his kit's clock; -1: no more), and whether there was nobody.
var _come := -1.0
var _tap := {}
## (the blow that has just rocked him: [list, when])
var _hurt: Array = []
## (how far he had gone when he ran off out of a blow; -1: he did not)
var _out := -1.0
## (his daggers come home: which picture of `big_end` he is at, and when that was told; below 0: none is on its way yet)
var _home := -1.0
var _home_at := 0.0
var _was_attack := {}
var _dress := ""
var _lists := {}


func large() -> bool:
	return lists.has("tap4")


# --- which picture ---

func pic(a, side: int, list: int, i: int) -> Dictionary:
	as_worn()
	var q := _his(a, list)
	if q.is_empty():
		return super(a, side, list, i)
	_clock = h._clock
	var n: int = lists[q[0]]["n"]
	var j := clampi(q[1], 0, n - 1)
	_t = j / float(lists[q[0]]["fps"])
	return _shown(q[0], j, side)


## The picture of each of the first three in which the next takes over from it (src/art/first/assassin_moves.ts COMBO).
const HANDS_ON := [11, 9, 11]
## Whether the blow before is still in him, so that this one is wound up straight out of it (`b`: which of the four); else he winds up out of his guard.
func _flows(b: int) -> bool:
	if b == 0 or now.is_empty():
		return b == 0
	return now["name"] == "tap%d" % b and int(now["i"]) < int(HANDS_ON[b - 1]) + 7


func _moving() -> bool:
	return h.kit._way_of() >= 0


## [list, picture] of his own moves by their own clock; [] none of them.
func _his(a, list: int) -> Array:
	var kit = h.kit
	if kit == null or not h.alive or not kit.has_method("chain"):
		_come = -1.0
		return []
	# (his roll turned, THROUGH THEM: into his shadow, along the floor, and up)
	var mv = h.roll.get("mv") if h.roll != null else null
	if mv is Dictionary and str(mv.get("kind", "")) == "asthrough":
		_tap = {}
		_come = -1.0
		var t: float = mv["t"]
		var dur: float = mv["dur"]
		if t < 0.05:
			return ["hold", 1 + int(t * 30.0)]
		return ["hold", 3] if t < dur - 0.04 else ["rise", int((t - dur + 0.04) * 30.0)]
	var at: Dictionary = kit.attack
	if at.is_empty():
		_was_attack = {}
	elif not is_same(at, _was_attack):
		_was_attack = at
		_tap = {"n": "tap%d" % (int(at.get("blow", 0)) + 1), "at": kit._clock - float(at["age"]), "wind": float(at["wind"]), "pace": float(at.get("pace", 1.0)), "late": not _flows(int(at.get("blow", 0)))} if int(at["skill"]) == 0 else {}
		if int(at["skill"]) != 1 or float(at["age"]) < float(at["wind"]):
			_come = -1.0
	if str(kit.move.get("kind", "")) == "chain":
		_tap = {}
		_come = -1.0
		return [str(kit.move["pic"]), int(float(kit.move["t"]) * 30.0 + 0.01)]
	if h.big != null and (h.big.st != "" or float(h.big.end_t) >= 0.0):
		_tap = {}
		_come = -1.0
		return _storm(name_of(a, list))
	# (the cloak is shut already, and he may do as he likes; left alone he ends it)
	if _home >= 21.0 and at.is_empty() and not _moving() and name_of(a, list) == "stand" and _homeward() < int(lists["big_end"]["n"]):
		return ["big_end", int(_home)]
	_home = -1.0
	if (h.roll != null and h.roll.get("mv") is Dictionary and not (h.roll.mv as Dictionary).is_empty()) or name_of(a, list) in ["roll", "struck_f", "struck_b", "flick"]:
		_tap = {}
		_come = -1.0
		return []
	# HE IS STRUCK: told to painted_moves.gd, which shows it of others; of him here, where he stands and does nothing else
	if h.painted != null and h.painted._struck != "":
		_hurt = [h.painted._struck, kit._clock]
		h.painted._struck = ""
	# DEATHBLOW: into the shadow as it is wound up; behind them, up out of it
	if not at.is_empty() and int(at["skill"]) == 1 and _come < 0.0:
		var t: float = float(at["age"]) - float(at["wind"])
		if t < 0.0:
			if darts.is_empty() or float(darts[-1]["go"]) > 0.0:
				darts.append({"a": h.world, "b": h.world, "t": 0.0, "go": 0.0, "stay": float(at["wind"]) + 0.1})
			return ["hold", int(float(at["age"]) / maxf(0.01, float(at["wind"])) * 3.0 + 0.01)]
		# (nobody was there: he comes up where he went down)
		return ["rise", int(t * 30.0)]
	if _come >= 0.0:
		var j := int((kit._clock - _come) * 30.0 + 0.01)
		if j < int(lists["hold_end"]["n"]) and not (_moving() and j > 13):
			return ["hold_end", j]
		_come = -1.0
		if _moving() and j < int(lists["hold_end"]["n"]) - 5 and not h.in_town:
			_out = h.walked
	# STAB: wound up as the rules have it, then on to its end, unless he goes
	if not _tap.is_empty():
		var L: Dictionary = lists[_tap["n"]]
		var t: float = kit._clock - float(_tap["at"]) - float(_tap["wind"])
		var j := int((1.0 + t / maxf(0.01, float(_tap["wind"]))) * float(L["hit"]) + 0.01) if t < 0.0 else int(L["hit"]) + int(t * 30.0 * float(_tap["pace"]) + 0.01)
		if j < int(L["hit"]) and bool(_tap["late"]):
			return [str(_tap["n"]).replace("tap", "in"), j]
		if j < int(L["n"]) and (not at.is_empty() or not _moving()):
			return [_tap["n"], j]
		_tap = {}
		if _moving() and j < int(L["n"]) - 5 and not h.in_town:
			_out = h.walked
	# HE RUNS OFF OUT OF A BLOW: the dagger that stood out ahead of his fist turns back along his arm in the first steps, and then he runs on in them
	if _out >= 0.0:
		if _moving() and name_of(a, list) == "run":
			var j := int((h.walked - _out) / float(lists["run"]["stride"]) * 16.0)
			return ["run_out", j] if j < int(lists["run_out"]["n"]) else ["run", posmod(j, 16)]
		_out = -1.0
	if not _hurt.is_empty():
		var j := int((kit._clock - float(_hurt[1])) * 30.0 + 0.01)
		if j < int(lists[_hurt[0]]["n"]) and not _moving() and at.is_empty():
			return [_hurt[0], j]
		_hurt = []
	return []


## DAGGER STORM: the cloak is shut round him, and he creeps in it as he goes; thrown open it stays open till the knives tear loose.
func _storm(what: String) -> Array:
	var kit = h.kit
	if h.big.st == "hold" or what == "big_in":
		_home = -1.0
	elif _home >= 0.0 or what == "big_end" or _tears():
		return ["big_end", mini(_homeward(), int(lists["big_end"]["n"]) - 1)]
	if what.begins_with("big_go"):
		var j := int((kit._clock - float(h.big._gone_at)) * 30.0 + 0.01)
		return ["big_go", j] if j < int(lists["big_go"]["n"]) else ["big_wait", (j - int(lists["big_go"]["n"])) % int(lists["big_wait"]["n"])]
	if what in ["big_in", "big_1", "big_2", "big_3"] and h.big.st == "hold":
		if _moving() and float(h.big.t) > 0.15:
			return ["big_walk", posmod(int(h.walked / float(lists["big_walk"]["stride"]) * int(lists["big_walk"]["n"])), int(lists["big_walk"]["n"]))]
		if what == "big_in":
			return []
		return [what, int(kit._clock * 30.0) % int(lists[what]["n"])]
	return []


## Whether the first of his daggers is about to tear loose: he gathers himself for it, as many pictures before as the blow of `big_end` has.
func _tears() -> bool:
	var before: float = float(lists["big_end"]["hit"]) / 30.0
	return h.kit.knives.any(func(q): return q["st"] == "home" or q["st"] == "in" and float(q["t"]) >= float(h.kit.N["stick"]) + float(q.get("late", 0.0)) - before)


## THE CLOTH CATCHES THEM, one after another, and gives; as long as one is on its way the catching goes on (pictures 15 to 21 again), and with the last he whips it shut.
func _homeward() -> int:
	var t: float = h.kit._clock
	if _home < 0.0:
		_home = 0.0
	else:
		_home += clampf(t - _home_at, 0.0, 0.1) * 30.0
	_home_at = t
	if _home >= 21.0 and _home < 22.0 and not h.kit.knives.is_empty():
		_home -= 6.0
	return int(_home + 0.01)


## (heroes/assassin.gd) His Deathblow is let go: his shadow goes from `from` to `to`, and he comes up there; `late`: when the blade is in, seconds.
func through(from: Vector2, to: Vector2, late: float) -> void:
	_come = h.kit._clock
	_tap = {}
	for q in darts:
		if float(q["go"]) <= 0.0:
			_lifted(q)
	darts = darts.filter(func(q): return float(q["go"]) > 0.0)
	darts.append({"a": from, "b": to, "t": 0.0, "go": maxf(0.07, late - 0.1), "stay": 0.16})


## (and from one to the next, with marks to spare; or his roll turned)
func dart(from: Vector2, to: Vector2, secs: float) -> void:
	darts.append({"a": from, "b": to, "t": 0.0, "go": secs, "stay": 0.07})


## When the blade is in, after he is gone, seconds.
func late() -> float:
	return float(lists["hold_end"]["hit"]) / 30.0


## Whether he is in the floor just now.
func sunk() -> bool:
	return not now.is_empty() and (now["name"] == "hold" and int(now["i"]) >= 2 or now["name"] == "hold_end" and int(now["i"]) < 4)


func shades() -> Array:
	return [] if sunk() else super()


## NOBODY IS MOVED BY A HIT: nor by a knife that is no blade near its picture.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	if i == 0 or i == 1 and strikes():
		return {}
	var out: Vector2 = m.world - h.world
	return {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0 if quiet or i == 2 else 1, "shove": 0.0, "throw": 0.0, "high": 0.0, "chips": 0.6}


# --- his colours ---

func _list_for(look_: String) -> Texture2D:
	if not _lists.has(look_):
		var cols := PackedByteArray()
		for i in file.cols.size() / 4:
			var k := Color8(file.cols[i * 4], file.cols[i * 4 + 1], file.cols[i * 4 + 2], file.cols[i * 4 + 3])
			var c := "#" + k.to_html()
			var at := BLADE.find(c)
			if look_ == "unseen":
				var l := k.get_luminance()
				k = Color(["#0a1220", "#101c2e", "#1a2c42"][0 if l < 0.12 else (1 if l < 0.45 else 2)], k.a * 0.8) if k.a > 0.95 else Color("#6cf4f0", k.a)
			elif look_ == "cloak":
				# (THE EMPTY CLOAK, heroes/assassin_own.gd: the cloth as it is, and nobody in it: the mask and its eyes are night)
				if c in EMPTY:
					k = Color(["#0a0f1e", "#0e1526", "#141d30"][clampi(int(k.get_luminance() * 3.0), 0, 2)], k.a)
				elif at >= 0:
					k = Color(0, 0, 0, 0)
			elif look_ == "shade":
				k = Color("#3fdff0", 0.55 if k.a > 0.95 else 0.0)
			elif look_.begins_with("word "):
				k = Color(swipe().TONES[look_.trim_prefix("word ")][TRAIL[c]]) if TRAIL.has(c) else k
			elif at >= 0 and not (PAIRS.get(look_, []) as Array).is_empty():
				k = Color(PAIRS[look_][at])
			cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		_lists[look_] = File._list(cols)
	return _lists[look_]


## The pair he carries, or the dark of one nobody sees: laid on all his sheets at once.
func as_worn() -> void:
	# (in the bag the game stands still: which pair it is now is asked there)
	if h.get_tree().paused:
		h.kit.colours()
	var to: String = "unseen" if h.unseen != null and h.unseen.on() else str(h.kit.held_look())
	if to == _dress:
		return
	_dress = to
	file.dress(_list_for(to))


## His own shape where he has just been, in one clean cyan (heroes/assassin_look.gd): {the picture, the paint}.
func shade_of() -> Dictionary:
	if now.is_empty():
		return {}
	return {"f": file.frame(int(now["L"]["at"][now["side"]][now["i"]])), "paint": Ink.over(null, _list_for("shade"))}


# --- his shadow on the floor ---

## A WORD LAID ON A MOVE COLOURS ITS TRAIL (fire, frost, poison ...): swipe_true.gd's own tones for it; without one it is cyan.
var _word := [-1, 0]


func _worded_trail() -> void:
	if _stroke == null or not _stroke.visible or swipe() == null or now.is_empty():
		return
	if int(_word[0]) != _blow:
		_word = [_blow, swipe().of(h).row_of(0 if str(now["name"]).begins_with("tap") else 1)]
	if int(_word[1]) > 0:
		_stroke.texture = file.frame(int(now["L"]["over"][now["side"]][now["i"]]))["tex"]
		_stroke.material = Ink.over(null, _list_for("word " + swipe().NAMES[int(_word[1])]))


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	_worded_trail()
	for q in darts:
		q["t"] = float(q["t"]) + dt
		if float(q["t"]) >= float(q["go"]) + float(q["stay"]):
			_lifted(q)
	darts = darts.filter(func(q): return float(q["t"]) < float(q["go"]) + float(q["stay"]))
	if h.fx == null:
		return
	for q in darts:
		if not is_instance_valid(q.get("node")) or q["node"].get_parent() != h.fx:
			var n := Node2D.new()
			n.name = "AssassinShadow"
			var m := ShaderMaterial.new()
			m.shader = preload("res://scripts/first/assassin_shadow.gdshader")
			n.material = m
			n.draw.connect(_draw_floor.bind(n, q))
			h.fx.add_child(n)
			q["node"] = n
		q["node"].queue_redraw()


func _lifted(q: Dictionary) -> void:
	if is_instance_valid(q.get("node")):
		q["node"].queue_free()
	q.erase("node")


func _on(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, h.map.lift_at(p.x, p.y) if h.map != null and not h.map.height.is_empty() else 0.0)


func _draw_floor(n: Node2D, q: Dictionary) -> void:
	var go: float = q["go"]
	var t: float = q["t"]
	var a := _on(q["a"])
	var b := _on(q["b"])
	var head := b
	var tail := b
	var r := POOL
	if go > 0.0:
		# (its head is there in so long; its tail leaves a little later and is drawn in after it)
		var u := clampf(t / go, 0.0, 1.0)
		var v := clampf((t - go * 0.4) / go, 0.0, 1.0)
		head = a.lerp(b, 1.0 - (1.0 - u) * (1.0 - u))
		tail = a.lerp(b, v * v)
		r = lerpf(DART, POOL, clampf((t - go * 0.75) / 0.06, 0.0, 1.0)) if float(q["stay"]) > 0.1 else DART
		r *= clampf((go + float(q["stay"]) - t) / 0.08, 0.0, 1.0)
	else:
		r = POOL * clampf(t / 0.05 + 0.35, 0.0, 1.0)
	if r < 2.0:
		return
	var m: ShaderMaterial = n.material
	m.set_shader_parameter(&"head", head)
	m.set_shader_parameter(&"tail", tail)
	m.set_shader_parameter(&"r", r)
	m.set_shader_parameter(&"beat", h._clock)
	n.draw_rect(Rect2(head, Vector2.ZERO).expand(tail).grow(r + 4.0), Color.WHITE)


func gone() -> void:
	super()
	for q in darts:
		_lifted(q)
	darts.clear()
