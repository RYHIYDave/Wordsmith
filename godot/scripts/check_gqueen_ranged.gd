## THE QUEEN OF GLASS, FOUGHT FROM FAR (`--rangedhand=far|watch|stand` beside `--only=gqueendeadly`: check_gqueen_deadly.gd lays it over): what check_ranged_hand.gd does for the
## finished bosses, for her: he keeps six to eight tiles off and shoots; a line RANGED {json} a fight. Here is what only she has: the names of her moves, her pieces, and the ring of
## mirrors, in which he shoots at the glass he is not seen in (a middling hand: at a wrong one first, once in three).
extends "res://scripts/check_ranged_hand.gd"

const FF := preload("res://scripts/act3/gqueen_fight.gd")
const HERS := {"rake": "comb", "furrow": "comb", "fly": "line", "land": "line", "point": "pieces", "pawn": "pieces", "second": "pieces", "into": "ring", "inring": "ring", "wrong glass": "ring", "wrong": "ring",
	"falls": "", "tug": "", "burnt": "", "place": "sun", "sail": "sun", "beam": "sun", "near": "comb"}
const Deadly := preload("res://scripts/check_gqueen_deadly.gd")

var _pick := -1
var _pick_of = null


func _find():
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and str(m.kind) == "gqueen":
			return m
	return null


func _start(b) -> void:
	super(b)
	P = Deadly.new()
	P.M = M
	P.h = h
	P.kind = kind
	P._boss = b


func _named(raw: String) -> String:
	return str(HERS.get(raw, raw))


func _raw() -> Array:
	var r := super()
	# (out of a glass not found, and over the floor: the ring's end, not her line)
	if r[1] == "fly" and R.a1.has("to") or r[1] in ["fly", "land"] and str(_now.get("id", "")) == "ring":
		r[1] = "inring"
	return r


func _read(dt: float) -> void:
	super(dt)
	P._w = []
	P.own_marks(boss, dangers, t)
	# (she sweeps to him: he has to be off)
	if P._id_of(boss, P._act(boss)) == "gqueen:near" and not _now.is_empty():
		_now["moved"] = true
	# (one of her pieces broken by him: that is his answer to it)
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "gqueen:f_pawn" and int(p["life"]) < 3 and not p.has("_told"):
			p["_told"] = true
			_piece_answered()
	# (a piece that leans over where he stands asks something of him, whatever she is at by then)
	if dangers.any(func(x): return str(x.get("label", "")) == "pawn" and P._inside(boss, x, h.world)):
		_piece_answered()


func _piece_answered() -> void:
	if str(_now.get("id", "")) == "pieces":
		_now["moved"] = true
		return
	for k in range(B["moves"].size() - 1, -1, -1):
		if B["moves"][k]["id"] == "pieces":
			B["moves"][k]["moved"] = true
			return


func _ring() -> Dictionary:
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "gqueen:f_ring" and float(p["left"]) < 0.0 and (p.get("panes", []) as Array).size() > 0:
			return p
	return {}


func _shoots() -> void:
	var p := _ring()
	if p.is_empty():
		super()
		# (a piece that has come near him first)
		for q in M._monsters.perils.list:
			if str(q.get("a1", "")) == "gqueen:f_pawn" and q["st"] in ["stand", "hop", "stuck"] and h.world.distance_to(Vector2(q["x"], q["y"])) < 2.6:
				var at := Vector2(q["x"], q["y"])
				h._turn((at - h.world).normalized())
				h.touch_aim[0] = at
				h.touch_aim[1] = at
				h.auto_attack = true
				break
		return
	if float(p["t"]) < 1.3:
		return
	if not is_same(_pick_of, p):
		_pick_of = p
		_pick = int(p["true"]) if randf() < 0.67 else randi() % p["spots"].size()
	if p["panes"][_pick].gone:
		_pick = int(p["true"])
	var to: Vector2 = (p["spots"][_pick] as Vector2) - h.world
	h._turn(to.normalized())
	h.touch_aim[0] = p["spots"][_pick]
	h.touch_aim[1] = p["spots"][_pick]
	h.auto_attack = true


## (in the ring he stands and shoots: she is in one of them, and nowhere to run from)
func _far_hand(dt: float) -> void:
	if not _ring().is_empty() and float(_ring()["t"]) < 5.7:
		h.auto_dir = Vector2.ZERO
		_moved("ring") if _now.is_empty() else _moved()
		_band()
		_shoots()
		return
	super(dt)


## (IN A FILM the fight is kept in the middle of her hall, off its near walls: these would fill the picture; and his rain of arrows once or twice in it, no more)
var _rains := 0
var _rained := -30.0


func _in_hall(q: Vector2) -> bool:
	if not preload("res://scripts/bare_film.gd").ON:
		return super(q)
	return _room.size.x <= 0.0 or q.x > _room.position.x + 2.0 and q.y > _room.position.y + 2.0 and q.x < _room.end.x - 3.6 and q.y < _room.end.y - 5.0 and q.x + q.y < 194.5


func _process(dt: float) -> void:
	super(dt)
	if on and h != null and preload("res://scripts/bare_film.gd").ON and h.auto_whirl:
		if t - _rained > 26.0 and t > 9.0 and _rains < 2:
			_rains += 1
			_rained = t
		elif t - _rained > 0.5:
			h.auto_whirl = false


## (her pieces are no monsters of their own)
func _helpers() -> Array:
	return []
