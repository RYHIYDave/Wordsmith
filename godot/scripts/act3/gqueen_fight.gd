## THE QUEEN OF GLASS'S NEW FIGHT (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png, the owner's yes): behind GQUEEN_FIGHT, off; `--gqueenfight=1`
## for a run; it needs her painted anew (gqueen_anew.gd GQUEEN_ANEW, which it turns on). Her pictures: src/art/gqueen_fight.ts (gqueen_fight.json),
## painted without her train; the train: act3/gqueen_train.gd. What she lays on the floor: act3/gqueen_fight_marks.gd.
##   THE COMB (`rake`, her everyday blow): up like a statue, down at full length 0.74 s in; it carries her on; five furrows of poison stay.
##     Whoever stands on her train as she throws herself forward has jerked her back: she goes over backwards (`tug`), takes half again as much
##     harm while she lies, and the end of the train tears off. Three times, and there is no more of it to stand on.
##   THE LASH (`lash`, her other everyday blow): she turns her back on him on her heel, and goes on round, and her train sweeps after her like a tail:
##     half a circle, as far as it is long. He who stands beside her or behind her is swept off his feet; before her he is safe, or in a roll through it.
##     The comb and the lash take turns: never the comb twice running.
##   THE QUEEN'S MOVE (`line`, `fly`, `land`): along the squares of her floor, straight or slanting, as the queen on the board. Her line is hers from
##     TURN seconds in; its squares freeze one after another, and she is over them in a blink. Off her lines (a knight's leap away) she has none
##     to him, and glides a step first. The ice stays a while.
##   HER PIECES (`point`): five pawns of glass in a row, square by square, as on the page. One after another, never more than two at once, they come at him, each coming down so hard
##     that the square cracks; one he has got behind comes back after him. It strikes only slantwise: it leans back, and goes over onto the square beside the one before it. Straight before it
##     he is safe and it is stuck. Two blows break one; so does she, if she flies through it. One that gets across becomes a second queen, once a fight.
##   THE RING OF MIRRORS (`into`, `inring`, `falls`): she walks into a glass; six rise round him, she in each. A mirror shows him as well: where he is
##     missing, it is she. That one broken, she comes out on her face and lies there. Not found, she comes out of it over the floor at him.
##   SHE THROWS THE SUN (`place`, `sail`, `burnt`): she glides to the end of the hall he is farther from; three glasses rise far apart; her train goes up like a sail; dust gathers
##     along the whole way first, then the light runs it leg by leg, a triangle as large as the hall. A glass he strikes swings round, and she has it herself.
##   Glasses broken stay broken in her hall (`broken_glass`). Nobody says a word: LINE_AS_SHE_COMES is the one empty place for one.
## After a great move at least one comb before the next, unless he keeps away; the same great move never twice within 14 seconds.
##   ONE WHO KEEPS AWAY (`near`): she does not walk after him; every few seconds she sweeps over the floor to him, her train behind her, and the comb or the lash
##     comes straight out of it.
## Her numbers here are her own; boss_fear.gd's entry gives her life (`life`), and what it says of today's moves does not touch these.
extends "res://scripts/act3/gqueen.gd"

const Glass := preload("res://scripts/gqueen_anew.gd")
const Train := preload("res://scripts/act3/gqueen_train.gd")
const DATA := "res://assets/monsters/gqueen_fight.json"

static var GQUEEN_FIGHT := false
static var _hems := {}

const RK := {"long": 1.2, "go": 0.67, "hit": 0.74, "reach": 2.6, "half": 0.7, "lunge": 1.15, "over": 0.16, "at": 1.0, "more": 3.4}
const LN := {"long": 0.95, "go": 0.86, "turn": 0.29, "each": 0.055, "past": 2, "most": 9, "least": 3, "speed": 26.0, "ahead": 0.6, "glide": 0.46}
const TG := {"long": 2.7, "back": 0.7, "soft": 1.75, "more": 0.5, "tear": 4}
const PT := {"long": 1.15, "at": 0.5, "off": [-2, -1, 0, 1, 2], "ahead": 2}
const IN := {"long": 0.95, "go": 0.4, "step": 1.0}
const LS := {"long": 1.3, "go": 0.56, "stop": 0.82, "from": 150.0, "a": 95.0, "lag": 0.012, "to": 1.6, "most": 1.4}
const SN := {"long": 4.0, "up": 0.75, "throws": 1.75, "down": 3.4}
const FACTS := [
	{"id": "gqueen:rake", "clip": "rake", "long": 1.2, "hit": 0.74, "dmg": 0.42, "cooldown": 0.0, "first": 0.0, "after": 0.36, "near": 0.0, "far": 3.1},
	{"id": "gqueen:line", "clip": "line", "long": 0.95, "hit": 0.86, "dmg": 0.92, "cooldown": 14.0, "first": 2.0, "after": 0.0, "near": 0.6, "far": 9.5},
	{"id": "gqueen:fly", "clip": "fly", "long": 0.6, "hit": 0.0, "dmg": 0.92, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:land", "clip": "land", "long": 0.8, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:tug", "clip": "tug", "long": 2.7, "hit": 0.13, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:point", "clip": "point", "long": 1.15, "hit": 0.5, "dmg": 0.48, "cooldown": 24.0, "first": 7.0, "after": 0.05, "near": 0.0, "far": 11.0},
	{"id": "gqueen:into", "clip": "into", "long": 0.95, "hit": 0.4, "dmg": 0.0, "cooldown": 34.0, "first": 24.0, "after": 0.0, "near": 0.0, "far": 11.0},
	{"id": "gqueen:inring", "clip": "into", "long": 6.4, "hit": 6.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:falls", "clip": "falls", "long": 3.1, "hit": 0.3, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:sail", "clip": "sail", "long": 4.0, "hit": 1.75, "dmg": 0.45, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:burnt", "clip": "burnt", "long": 2.4, "hit": 0.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 999.0, "forced": true},
	{"id": "gqueen:lash", "clip": "lash", "long": 1.3, "hit": 0.74, "dmg": 0.42, "cooldown": 0.0, "first": 0.0, "after": 0.34, "near": 0.0, "far": 3.5},
	{"id": "gqueen:place", "clip": "walk", "long": 1.6, "hit": 9.0, "dmg": 0.0, "cooldown": 26.0, "first": 15.0, "after": 0.0, "near": 0.0, "far": 13.0},
	{"id": "gqueen:near", "clip": "walk", "long": 0.95, "hit": 9.0, "dmg": 0.0, "cooldown": 3.8, "first": 3.4, "after": 0.0, "near": 3.7, "far": 10.0},
]
## (her life in this fight, on top of boss_fear.gd's: long enough for all she does)
const LIFE := 4.4
const FLY_I := 2
const LAND_I := 3
const TUG_I := 4
const RING_I := 7
const FALLS_I := 8
const SAIL_I := 9
const BURNT_I := 10
const LASH_I := 11
const PLACE_I := 12
const GREAT := ["gqueen:line", "gqueen:point", "gqueen:into", "gqueen:place"]
## (how fast she sweeps to her place for it, tiles a second)
const SWEEP := 7.5
## (THE ONE LINE SHE MAY SAY, as she comes: empty till the owner gives one; doors.gd lines_of)
const LINE_AS_SHE_COMES := ""
## HER SOUNDS: [what is borrowed till hers is made, its loudness]; hers (assets/sound/<name>_1.mp3) is played as it is, 0 dB.
## docs/audit/2026-12-23/gqueen-fight/SOUNDS.md says what each is.
## (what is not hers in it, in her fight: no roar out of a throat of glass; his own steps and blows a little back)
## (sfx.gd mix)
const MIX := {"boss_roar": null, "step_carpet": ["", -3.0], "swing": ["", -3.0], "hit": ["", -2.0], "crit": ["", -3.0], "hurt": ["", -1.0], "power": ["", -1.0], "hex_flare": ["", -1.0]}
var _under := {}
var _under_till := -1.0
const SOUNDS := {"gqueen_comb": ["swing", 0.6], "gqueen_furrow": ["rake", 0.6], "gqueen_train": ["break_glass", 0.45], "gqueen_fall": ["slam", 0.55], "gqueen_freeze": ["frost", 0.4],
	"gqueen_flight": ["foe_lunge", 0.6], "gqueen_pawn": ["shock_ground", 0.4], "gqueen_shatter": ["mirror_break", 0.7], "gqueen_glass_in": ["mirror_rise", 0.6], "gqueen_beam": ["beam", 0.5],
	"gqueen_swing": ["mirror_swing", 0.7], "gqueen_end": ["mirror_crack", 0.8], "gqueen_lash": ["foe_lunge", 0.6]}

## HER VOICE, rare: [its loudness, how often at most in a fight, how long till it comes again]. docs/audit/2026-12-24/sounds/voices/HOW.md.
const VOICE := {"gqueen_roar_1": [0.0, 1, 0.0], "gqueen_roar_2": [0.0, 2, 14.0], "gqueen_hurt": [-1.0, 3, 0.0], "gqueen_death": [1.0, 1, 0.0]}
var train = null


static func hems() -> Dictionary:
	if _hems.is_empty():
		var all: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(DATA))
		_hems = all["hems"]
		_teeth = all.get("teeth", {})
	return _hems


## The way her comb's teeth go as it comes down (src/art/gqueen_fight.ts teethOf).
static var _teeth := {}
static func teeth() -> Dictionary:
	hems()
	return _teeth


func acts() -> Array:
	return FACTS


## (she glides: she needs no whole step to stop, and begins her next move wherever she is)
func gait() -> Dictionary:
	return GAIT.merged({"cycle": 0.05}, true)


func begun(m) -> void:
	super(m)
	m.max_life = roundf(m.max_life * LIFE)
	m.life = roundf(m.life * LIFE)


## (Mirroring on her: as much comes back at him in the whole fight as with today's life)
func mirrored(back: float) -> float:
	return maxf(1.0, roundf(back / LIFE))


func _id() -> String:
	return str(FACTS[act["i"]]["id"]) if act != null else ""


## Her own sound, or what is borrowed for it.
## (`told`: for the checks, what she was heard at: [her name for it, what was played])
static var told: Array = []
static func hear(sfx, name: String, k := 1.0) -> void:
	told.append([name, name if ResourceLoader.exists("res://assets/sound/%s_1.mp3" % name) else SOUNDS[name][0]])
	if told.size() > 40:
		told.pop_front()
	if ResourceLoader.exists("res://assets/sound/%s_1.mp3" % name):
		sfx.play(name, linear_to_db(k))
	else:
		sfx.play(SOUNDS[name][0], linear_to_db(float(SOUNDS[name][1]) * k))


## THE SOUNDS OF HER SIGNS, her windows and her sweep (docs/audit/2026-12-25/sounds/gqueen2/HOW.md), each at the level it carries: `n` which take (the shards: 1 the comb's, 2 the
## lash's, 3 her glass's way to him), 0: one after the other. On the heels of itself every second one is 3 dB down.
const TAKES := {"gqueen_shards": 3, "gqueen_square": 2, "gqueen_dust": 1, "gqueen_dark": 3, "gqueen_sweep": 2}
static var _took := {}
static func take(sfx, name: String, n := 0) -> void:
	var L: Dictionary = _took.get(name, {"i": 0, "at": -9.0, "down": false})
	L["down"] = not L["down"] if sfx._clock - float(L["at"]) < 0.9 and sfx._clock >= float(L["at"]) else false
	L["at"] = sfx._clock
	if n == 0:
		L["i"] = int(L["i"]) % int(TAKES[name]) + 1
		n = L["i"]
	_took[name] = L
	var file := "%s_%d" % [name, n]
	told.append([file, file])
	sfx.play_file(file, -3.0 if L["down"] else 0.0)


## A glass or a window goes out for good; many at once: two of them, a breath apart, no more.
static func goes_dark(node: Node, sfx, many := false) -> void:
	take(sfx, "gqueen_dark")
	if many:
		node.get_tree().create_timer(0.04).timeout.connect(func() -> void: take(sfx, "gqueen_dark"))


## (a mark of hers that strikes: whose it is, and by which of her moves)
func hers(m, move: String, d: Dictionary) -> Dictionary:
	return d.merged({"of": m, "roll_k": float(m.dmg_max) / float(m.last_roll) if float(m.last_roll) > 0.0 else 1.0, "fear_move": move})


func heard(m, name: String, k := 1.0) -> void:
	hear(m.mgr.sfx, name, k)


func cries(m, name: String) -> void:
	var V: Array = VOICE[name]
	var had: Dictionary = a1.get("cried", {})
	var sfx = m.mgr.sfx
	if int(had.get(name, 0)) >= int(V[1]) or sfx._clock < float(a1.get("till_" + name, -1.0)):
		return
	had[name] = int(had.get(name, 0)) + 1
	a1["cried"] = had
	a1["till_" + name] = sfx._clock + float(V[2])
	# (three hurts, in turn; the others by their own file)
	var file := name
	if name == "gqueen_hurt":
		file = "gqueen_hurt_%d" % had[name]
	if not ResourceLoader.exists("res://assets/sound/%s.mp3" % (file if name != "gqueen_death" else "gqueen_death_1")):
		return
	if name in ["gqueen_roar_1", "gqueen_death"]:
		# (what begins with it 3 dB lower)
		_under = MIX.merged({"*": [file, -3.0]})
		_under_till = sfx._clock + 0.7
		sfx.mix = _under
	told.append([file, file])
	sfx.play_file(file if name != "gqueen_death" else "gqueen_death_1", float(V[0]))


## (she cries out by the rule above, never at every blow: monster.gd)
func hurt_voice(_m, _dmg: float, _crit: bool) -> void:
	pass


## (in her new fight neither she nor her mirrors say anything)
func say(_m, _text: String, _secs := 0.0) -> void:
	pass


## (how he goes, for where he will be; and the hall as it is today)
func tick(m, dt: float, dist: float, hero) -> bool:
	if dt > 0.0:
		var v: Vector2 = (hero.world - (a1.get("hw", hero.world) as Vector2)) / dt
		a1["hv"] = (a1.get("hv", Vector2.ZERO) as Vector2).lerp(v if v.length() < 7.0 else Vector2.ZERO, minf(1.0, 9.0 * dt))
		a1["hw"] = hero.world
		a1["since"] = float(a1.get("since", 9.0)) + dt
		_eye_on(m, hero)
	return super(m, dt, dist, hero)


## THE PICTURE KEPT IN HER HALL: the nearer he stands to the walls on the eye's side, the more it looks the other way, so that their outer
## faces do not lie over its lower edge.
func _eye_on(m, hero) -> void:
	var F := hall_frame(m.mgr.main)
	if F.is_empty() or hero.world.distance_to(Vector2(F["x"], F["y"])) > 12.0:
		return
	var mid := Iso.to_screen(F["x"], F["y"]) + Vector2(0, -46)
	var off: Vector2 = mid - Iso.to_screen(hero.world.x, hero.world.y)
	hero.look_pace = 2.6
	if _id() in ["gqueen:place", "gqueen:sail"]:
		# (the whole of its way in the picture)
		var c := Iso.to_screen(F["x"], F["y"]) + Vector2(0, -34) - Iso.to_screen(hero.world.x, hero.world.y)
		hero.look_want = Vector2(clampf(c.x, -330.0, 330.0), clampf(c.y, -200.0, 170.0))
		return
	hero.look_want = Vector2(clampf(off.x * 0.34 + 40.0, -120.0, 140.0), clampf(off.y * 0.75 - 44.0, -172.0, 20.0))


## How many of her hall's glasses are broken (each that breaks in her moves is one of them, and is not put back).
func broken_glass(m, n := 1) -> void:
	var P := hall_of(m)
	if not P.is_empty():
		P["broke"] = mini(12, int(P.get("broke", 0)) + n)


# --- the train ---

## ONE MUST ALWAYS FIND HIM: while he stands behind her, as the eye sees it, she is half seen through.
var _seen_a := 1.0
func _let_him_be_seen(m) -> void:
	if m._sprite == null or m.dead:
		return
	var h = m.mgr.hero
	var d := Iso.to_screen(h.world.x - m.world.x, h.world.y - m.world.y)
	var over: bool = h.alive and absf(d.x) < 34.0 and d.y < -2.0 and d.y > -92.0
	_seen_a = move_toward(_seen_a, 0.46 if over else 1.0, m.get_process_delta_time() * 5.0)
	if _seen_a < 1.0 or m._sprite.modulate.a < 1.0 and m._sprite.modulate.a > 0.4:
		m._sprite.modulate.a = _seen_a


## (every frame she is shown: where it hangs on her in this very picture)
func shown(m) -> Dictionary:
	_hall(m)
	if m.mgr != null and m.art != null and m.art.name == Glass.DRAWN:
		_let_him_be_seen(m)
	if m.mgr == null or m.mgr.perils == null or m.art == null or m.art.name != Glass.DRAWN:
		return {}
	if train == null or not is_instance_valid(train):
		train = Train.new()
		train.map = m.mgr.map
		# (on the floor and all that lies there, under everybody and everything that stands)
		var st: Node = m.mgr.perils.stands
		st.get_parent().add_child(train)
		st.get_parent().move_child(train, st.get_index())
	var list: String = m._list
	var H: Array = hems().get(list, hems()["idle"])
	var i := int(m._anim_t * m.art.fps(list))
	i = posmod(i, H.size()) if list in ["idle", "walk", "fly"] else clampi(i, 0, H.size() - 1)
	var h: Array = H[i]
	var f := side_way(m.face)
	var root := beside(m.world, f, 1, float(h[0]) * Train.LEN, float(h[1]) * Train.LEN)
	train.visible = m.visible and not m.has_meta("glass_gone")
	if _id() == "gqueen:sail" and act != null:
		var t: float = act["t"]
		train.sail = smooth((t - 0.2) / 0.55) * (1.0 - smooth((t - float(SN["down"])) / 0.5))
	else:
		train.sail = maxf(0.0, train.sail - m.get_process_delta_time() * 3.0)
	if _id() == "gqueen:lash" and act != null and float(act["t"]) < float(LS["stop"]) + 0.1:
		var t: float = act["t"]
		var w: float = m.face.angle()
		train.whip = func(i: int) -> Vector2: return Vector2.from_angle(w + deg_to_rad(tail_at(maxf(0.0, t - float(LS["lag"]) * i))))
	else:
		train.whip = Callable()
	# (where a window's light lies on the hall's floor: the place says it, and what has gone dark is dark)
	train.lit_by(m.mgr.main.look.anew if m.mgr.main.look != null else null)
	var sfx = m.mgr.sfx
	var its: Dictionary = _under if sfx._clock < _under_till else MIX
	if not is_same(sfx.mix, its):
		sfx.mix = its
	sfx.mix_till = sfx._clock + 0.5
	if a1.has("glass_at"):
		# (she is in the glass: her train goes in after her, or comes out of it behind her)
		train.through = a1["glass_at"]
	elif not train.through.is_empty() and train.clear_of():
		train.through = []
	if _id() == "gqueen:inring":
		root = (a1["glass_at"][0] as Vector2) + (a1["glass_at"][1] as Vector2) * minf(3.2, 0.3 + float(act["t"]) * 5.0)
		train.go(m.get_process_delta_time(), root, -(a1["glass_at"][1] as Vector2), 0.0)
		return {"hide": true}
	train.go(m.get_process_delta_time(), root, -f.rotated(-deg_to_rad(float(h[3]))), float(h[2]) * Train.HIGH)
	return {}


## The way the picture she is shown in faces: the nearest eighth.
static func side_way(f: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(f.angle() / (TAU / 8.0)) * TAU / 8.0)


## Whether the hero stands on it: how far down it, or -1.
func on_train(hero) -> int:
	return train.under(hero.world) if train != null and is_instance_valid(train) and train.left > int(TG["tear"]) and open_to(hero) else -1


func _jerked(m, hero) -> bool:
	if on_train(hero) < 0:
		return false
	a1["tug"] = 1
	# (over with what she was at: forced() brings the rest)
	act["t"] = float(FACTS[act["i"]]["long"])
	return true


func _marks():
	return load("res://scripts/act3/gqueen_fight_marks.gd")


# --- her line on the board ---

static func square(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x), floori(p.y))


## Which of her eight lines goes to `p` from her square, and how many squares off: [way, squares], or [] if none does (`any`: the nearest
## of them all the same).
static func line_to(from: Vector2, p: Vector2, any := false) -> Array:
	var c := Vector2(square(from)) + Vector2(0.5, 0.5)
	var d := p - c
	var best := []
	var off := INF if any else 0.65
	for w in [Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, 1), Vector2i(-1, 1), Vector2i(-1, 0), Vector2i(-1, -1), Vector2i(0, -1), Vector2i(1, -1)]:
		var u := Vector2(w).normalized()
		var along := d.dot(u)
		if along <= 0.4:
			continue
		var side := absf(d.x * u.y - d.y * u.x)
		if side < off:
			off = side
			best = [w, along / Vector2(w).length()]
	return best


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	var FM = _marks()
	var id := str(a["id"])
	if not (id in GREAT):
		# (the comb and the lash take turns; and a great move that is ready goes before the lash)
		if id == "gqueen:lash":
			return str(a1.get("next", "rake")) == "lash" and not _great_now(m, _dist, _los)
		if id == "gqueen:near":
			return not _great_now(m, _dist, _los)
		return id != "gqueen:rake" or str(a1.get("next", "rake")) == "rake"
	# (between two great moves a plain one, unless he keeps away)
	if int(a1.get("plain", 1)) < 1 and _dist < 3.6 or float(a1.get("since", 9.0)) < 1.0:
		return false
	match id:
		"gqueen:line":
			return not _best_line(m, m.mgr.hero.world, 0.6).is_empty()
		"gqueen:point":
			return FM.rows(m, m.mgr.hero.world).size() >= 3 and not FM.any(m, "gqueen:f_pawn")
		"gqueen:into", "gqueen:place":
			return not FM.any(m, "gqueen:f_ring") and not FM.any(m, "gqueen:f_sun")
	return true


func _great_now(m, dist: float, los: bool) -> bool:
	for i in FACTS.size():
		var a: Dictionary = FACTS[i]
		if str(a["id"]) in GREAT and cds[i] <= 0.0 and dist >= float(a["near"]) and dist <= float(a["far"]) and can(m, a, dist, los):
			return true
	return false


## THE LASH: which way her train points `t` seconds in, degrees round from the way she is turned when her back is to him: half a circle, from her one
## side round behind her to the other.
static func tail_at(t: float) -> float:
	if t < float(LS["go"]):
		return lerpf(180.0 + float(LS["from"]), 180.0 + float(LS["a"]), smooth(t / 0.46))
	var u := clampf((t - float(LS["go"])) / (float(LS["stop"]) - float(LS["go"])), 0.0, 1.0)
	return 180.0 + float(LS["a"]) - 2.0 * float(LS["a"]) * pow(u, 1.35)


## The best line she has to `p`, from her own square or from one beside it (off her lines, a knight's leap away, she glides a step first): {"from": the
## square, "way": .., "far": squares to him, "off": how far beside it he is}, or {} if none passes within `within` of him.
func _best_line(m, p: Vector2, within: float) -> Dictionary:
	var own := square(m.world)
	var best := {}
	var least := within
	for i in range(-1, 2):
		for j in range(-1, 2):
			var s := own + Vector2i(i, j)
			var c := Vector2(s) + Vector2(0.5, 0.5)
			if (i != 0 or j != 0) and (not m.mgr.clear(c.x, c.y, 0.42, false) or not m.mgr.clear((c.x + m.world.x) / 2.0, (c.y + m.world.y) / 2.0, 0.42, false)):
				continue
			var got := line_to(c, p)
			if got.is_empty():
				continue
			var u := Vector2(got[0]).normalized()
			var off: float = absf((p - c).x * u.y - (p - c).y * u.x)
			# (rather from where she stands: a step only if it is worth it)
			var cost: float = off + (0.35 if m.world.distance_to(p) < 3.2 else 0.1) * m.world.distance_to(c)
			if cost < least and off < within and _lay_line(m, got[0], got[1], s).size() > 2:
				least = cost
				best = {"from": s, "way": got[0], "far": got[1], "off": off}
	return best


## Her line laid: the squares from her own on, two past him, as far as she can go.
func _lay_line(m, w: Vector2i, far: float, q := square(m.world)) -> Array:
	var out: Array = []
	var n := clampi(ceili(far) + int(LN["past"]), int(LN["least"]), int(LN["most"]))
	for i in range(0, n + 1):
		var s := q + w * i
		if i > 0 and not m.mgr.clear(s.x + 0.5, s.y + 0.5, 0.42, false):
			break
		out.append(s)
	return out


# --- what she does ---

func forced(_m) -> int:
	if int(a1.get("tug", 0)) == 1:
		return TUG_I
	if int(a1.get("fly", 0)) == 1:
		return FLY_I
	if int(a1.get("land", 0)) == 1:
		return LAND_I
	return -1


func reachable(_m) -> bool:
	return _id() != "gqueen:inring"


func start(m, a: Dictionary, hero) -> void:
	a1["struck"] = 0
	var id := str(a["id"])
	if id in GREAT:
		a1["plain"] = 0
		a1["since"] = 0.0
	if not a.get("forced", false):
		# (how many moves she has begun)
		a1["beats"] = int(a1.get("beats", 0)) + 1
	match id:
		"gqueen:rake":
			a1["plain"] = int(a1.get("plain", 0)) + 1
			a1["next"] = "lash"
			a1["from"] = m.world
			take(m.mgr.sfx, "gqueen_shards", 1)
			peril(m, "gqueen:f_rake", m.world, {"dur": 1e9, "dmg": 0.0, "act": act})
		"gqueen:lash":
			a1["plain"] = int(a1.get("plain", 0)) + 1
			a1["lashes"] = int(a1.get("lashes", 0)) + 1
			if randf() < 0.75 or int(a1["lashes"]) > 1:
				a1["next"] = "rake"
				a1["lashes"] = 0
			# (`w`: the way she is turned as her back is to him; her pictures begin with her facing him)
			a1["him"] = m.face
			m.face = side_way(m.face.rotated(deg_to_rad(-float(LS["from"]))))
			a1["gap"] = clampf(hero.world.distance_to(m.world) - float(LS["to"]), 0.0, float(LS["most"]))
			take(m.mgr.sfx, "gqueen_shards", 2)
			peril(m, "gqueen:f_lash", m.world, {"dur": 2.4, "dmg": 0.0, "act": act, "fx": m.face.x, "fy": m.face.y, "long": train.left * Train.LINK if train != null else 2.5})
		"gqueen:line":
			a1["line"] = []
			_aim(m, hero)
		"gqueen:fly":
			a1["fly"] = 2
			if (a1.get("line", []) as Array).is_empty():
				# (begun by itself, a check's doing: where she faces)
				_aim(m, hero)
			m.face = a1.get("way", m.face)
			a1["from"] = m.world
			heard(m, "gqueen_flight")
			if not a1.has("to"):
				cries(m, "gqueen_roar_2")
		"gqueen:land":
			a1["land"] = 2
			m.face = a1.get("way", m.face)
		"gqueen:tug":
			a1["tug"] = 2
			m.face = a1.get("tug_face", m.face)
			a1["from"] = m.world
			m.hex_t = TG["soft"]
			m.hex_more = TG["more"]
			train.tear(int(TG["tear"]))
			heard(m, "gqueen_train")
			cries(m, "gqueen_hurt")


		"gqueen:into":
			# (her glass rises before her, broad to the eye; she goes to it)
			var w := side_way(m.face)
			if w.x + w.y > 0.3:
				w = Vector2(-1, 0) if absf(w.x) < absf(w.y) else Vector2(0, -1)
			if absf(w.x) > 0.1 and absf(w.y) > 0.1:
				w = Vector2(signf(w.x), 0) if w.x < 0.0 else Vector2(0, signf(w.y))
			for k in 4:
				var q: Vector2 = m.world + w * 1.5
				if m.mgr.clear(q.x, q.y, 0.3, false):
					break
				w = Vector2(-w.y, w.x)
			m.face = w
			a1["glass_at"] = [m.world + w * 1.35, w]
			peril(m, "gqueen:f_door", a1["glass_at"][0], {"dur": 1e9, "act": act, "way": w})
			heard(m, "gqueen_glass_in")
		"gqueen:inring":
			a1["found"] = 0
			var p: Dictionary = _marks().raise_ring(m, hero)
			a1["ring"] = p
			m.world = p["spots"][int(p["true"])]
		"gqueen:falls":
			m.hex_t = 2.2
			m.hex_more = TG["more"]
			m.face = (hero.world - m.world).normalized() if hero.world.distance_to(m.world) > 0.05 else m.face
			a1.erase("glass_at")
			train.burst_out(m.world, -side_way(m.face))
			cries(m, "gqueen_hurt")
			heard(m, "gqueen_fall")
		"gqueen:place":
			a1["from"] = m.world
			a1["spot"] = _marks().sun_spot(m, hero)
			m.face = ((a1["spot"] as Vector2) - m.world).normalized() if m.world.distance_to(a1["spot"]) > 0.2 else m.face
			take(m.mgr.sfx, "gqueen_sweep")
		"gqueen:near":
			take(m.mgr.sfx, "gqueen_sweep")
		"gqueen:sail":
			# (down the hall; and turned to the eye with it, so that the whole sail is seen)
			var F := hall_frame(m.mgr.main)
			var down: Vector2 = Vector2(F["x"], F["y"]) - m.world if not F.is_empty() else m.face
			var turn := clampf(wrapf(down.angle() - PI / 4.0, -PI, PI), -PI / 4.0, PI / 4.0) + PI / 4.0
			m.face = Vector2.from_angle(turn)
			peril(m, "gqueen:f_sun", m.world, hers(m, "beam", _marks().sun_way(m, hero).merged({"dur": 1e9, "act": act, "dmg": m._roll() * float(a_dmg("gqueen:sail"))})))
			heard(m, "gqueen_glass_in")
		"gqueen:burnt":
			cries(m, "gqueen_hurt")
			m.hex_t = 2.0
			m.hex_more = TG["more"]


static func a_dmg(id: String) -> float:
	for a in FACTS:
		if a["id"] == id:
			return float(a["dmg"])
	return 0.0


## The light he sent back has reached her.
func burnt(m, hero) -> void:
	if _id() != "gqueen:sail" or m.dead:
		return
	_end(m, FACTS[act["i"]], hero)
	start_act(m, FACTS, BURNT_I, hero)
	# (told from within the marks' own round: if she dies of it, the mark of her end must not be laid while they are gone through, or it is lost)
	m.hurt.call_deferred(maxf(1.0, m.max_life * 0.03))


## Hers was the glass he broke (gqueen_fight_marks.gd).
func found_out(m, hero) -> void:
	a1["found"] = 1
	if _id() == "gqueen:inring":
		act["t"] = float(FACTS[RING_I]["long"])


func _aim(m, hero) -> void:
	var v: Vector2 = a1.get("hv", Vector2.ZERO)
	a1.erase("begins")
	var best := _best_line(m, hero.world + v * float(LN["ahead"]), 0.62)
	if best.is_empty():
		best = _best_line(m, hero.world, 0.62)
	if not best.is_empty():
		a1["way"] = Vector2(best["way"]).normalized()
		a1["line"] = _lay_line(m, best["way"], best["far"], best["from"])
		a1["begins"] = [m.world, Vector2(best["from"]) + Vector2(0.5, 0.5)]
		m.face = a1["way"]
		return
	var got := []
	if got.is_empty():
		# (he has stepped off them all: she goes by him)
		got = line_to(m.world, hero.world, true)
	if got.is_empty():
		a1["line"] = [square(m.world)]
		return
	a1["way"] = Vector2(got[0]).normalized()
	a1["line"] = _lay_line(m, got[0], got[1])
	m.face = a1["way"]


## (one goes straight over into the next: no picture of her standing between them)
func end(m, a: Dictionary, hero) -> void:
	match str(a["id"]):
		"gqueen:line":
			if int(a1.get("tug", 0)) != 1 and (a1["line"] as Array).size() > 1:
				start_act(m, FACTS, FLY_I, hero)
		"gqueen:fly":
			a1["fly"] = 0
			start_act(m, FACTS, LAND_I, hero)
		"gqueen:land":
			a1["land"] = 0
			a1.erase("glass_at")
		"gqueen:tug":
			a1["tug"] = 0
		"gqueen:lash":
			m.face = (a1.get("him", m.face) as Vector2)
		"gqueen:into":
			start_act(m, FACTS, RING_I, hero)
		"gqueen:place":
			start_act(m, FACTS, SAIL_I, hero)
		"gqueen:near":
			if hero.world.distance_to(m.world) < 3.3 and hero.alive:
				start_act(m, FACTS, LASH_I if str(a1.get("next", "rake")) == "lash" else 0, hero)
		"gqueen:inring":
			_onto_floor(m, hero)
			if int(a1.get("found", 0)) == 1:
				start_act(m, FACTS, FALLS_I, hero)
			else:
				# (over the floor at where he was a moment ago, two squares past him)
				var p: Dictionary = a1["ring"]
				var to: Vector2 = p.get("aim", hero.world)
				var way: Vector2 = (to - m.world).normalized() if to.distance_to(m.world) > 0.1 else m.face
				var far: float = to.distance_to(m.world) + 1.6
				while far > 0.6 and not m.mgr.clear((m.world + way * far).x, (m.world + way * far).y, 0.42, false):
					far -= 0.25
				a1["way"] = way
				a1["to"] = m.world + way * far
				a1["line"] = [square(m.world), square(a1["to"])]
				a1["glass_at"] = [m.world, -way]
				train.lay_through(m.world, -way)
				start_act(m, FACTS, FLY_I, hero)
	if int(a1.get("tug", 0)) == 1:
		start_act(m, FACTS, TUG_I, hero)


func broken(_m, _a: Dictionary, _hero) -> void:
	for k in ["fly", "land", "tug"]:
		a1[k] = 0
	if train != null and is_instance_valid(train):
		train.whip = Callable()
	a1.erase("glass_at")
	a1.erase("to")


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match str(a["id"]):
		"gqueen:rake":
			# (from the moment she throws herself forward till the comb is down)
			if t1 >= float(RK["go"]) and t0 < float(RK["hit"]):
				a1["tug_face"] = m.face
				if _jerked(m, hero):
					return
			# (it rushes before it lands: her own sound's height lies 0.23 s in)
			if crossed(t0, t1, float(RK["go"]) - 0.17):
				heard(m, "gqueen_comb")
			# (it carries her on, the whole of her behind it)
			_carry(m, float(RK["lunge"]) * (smooth((t1 - float(RK["go"])) / float(RK["over"])) - smooth((t0 - float(RK["go"])) / float(RK["over"]))))
			if crossed(t0, t1, a["hit"]):
				heard(m, "gqueen_furrow")
				var r := rel(m, hero)
				if r.length() <= float(RK["reach"]) and absf(atan2(r.y, r.x)) <= float(RK["half"]) * (1.0 if r.length() > 1.2 else 2.7) and open_to(hero):
					blow(m, hero, float(a["dmg"]))
				peril(m, "gqueen:f_furrow", m.world + m.face * float(RK["at"]), hers(m, "furrow", {"dur": RK["more"], "dmg": m._roll() * 0.1, "fx": m.face.x, "fy": m.face.y, "a": 0.0}))
				hero.kick(3.0)
		"gqueen:lash":
			# (nearer to him as she turns)
			slide(m, (a1["him"] as Vector2) * float(a1["gap"]) * (smooth((t1 - 0.05) / 0.45) - smooth((t0 - 0.05) / 0.45)))
			if crossed(t0, t1, float(LS["go"]) - 0.16):
				heard(m, "gqueen_lash")
			if int(a1["struck"]) == 0 and t1 > float(LS["go"]) and t0 < float(LS["stop"]) + 0.1 and open_to(hero) and train != null:
				var off: Vector2 = hero.world - m.world
				var at := fposmod(rad_to_deg(m.face.angle_to(off)) - 60.0, 360.0) + 60.0
				var on: float = float(LS["lag"]) * Train.LINKS * clampf(off.length() / 2.6, 0.0, 1.0)
				if off.length() <= train.left * Train.LINK + 0.35 and at <= tail_at(t0 - on) + 4.0 and at >= tail_at(t1 - on) - 4.0:
					a1["struck"] = 1
					blow(m, hero, float(a["dmg"]))
					# (the way it sweeps, and out from her)
					var way := off.normalized().rotated(-PI / 2.0) + off.normalized() * 0.7
					knock(hero, hero.world - way, 1.7)
					hero.kick(3.0)
		"gqueen:point":
			if crossed(t0, t1, PT["at"]):
				var at := 0
				for q in _marks().rows(m, hero.world):
					# (they rise one after another along their row)
					at += 1
					peril(m, "gqueen:f_pawn", Vector2(q[0]) + Vector2(0.5, 0.5), hers(m, "pawn", {"dur": 1e9, "dmg": m._roll() * float(a["dmg"]), "sq": q[0], "way": q[1], "st": "rise", "s": -0.07 * (at - 1), "life": 3, "steps": 0,
						"struck": -9.0, "cracks": [], "side": 0}))
				heard(m, "gqueen_glass_in", 0.6)
		"gqueen:line":
			if crossed(t0, t1, LN["turn"]):
				_aim(m, hero)
				if (a1["line"] as Array).size() > 1:
					peril(m, "gqueen:f_line", m.world, {"dur": 1e9, "dmg": 0.0, "act": act, "line": a1["line"], "left": -1.0})
					heard(m, "gqueen_freeze")
			if a1.has("begins") and t1 > float(LN["turn"]):
				# (onto the square her line begins on, while the squares before her freeze)
				m.world = (a1["begins"][0] as Vector2).lerp(a1["begins"][1], smooth((t1 - float(LN["turn"])) / float(LN["glide"])))
			if crossed(t0, t1, LN["go"]):
				a1["tug_face"] = m.face
				if _jerked(m, hero):
					return
		"gqueen:fly":
			var L: Array = a1["line"]
			var to: Vector2 = a1.get("to", Vector2(L[-1]) + Vector2(0.5, 0.5))
			var was: Vector2 = m.world
			var go: Vector2 = to - was
			var step_ := float(LN["speed"]) * (t1 - t0)
			m.world = to if go.length() <= step_ else was + go.normalized() * step_
			if int(a1["struck"]) == 0 and open_to(hero) and _over(hero.world, was, m.world):
				a1["struck"] = 1
				blow(m, hero, float(a["dmg"]))
				knock(hero, _beside_way(hero.world, was, m.face), 1.4)
			if m.world == to:
				a1.erase("to")
				act["t"] = float(a["long"])
		"gqueen:place":
			# (she sweeps there, quick and still, her train after her)
			var to: Vector2 = a1["spot"]
			var go: Vector2 = to - m.world
			var most: float = maxf(SWEEP, (a1["from"] as Vector2).distance_to(to) / 1.35) * smooth(minf(1.0, t1 / 0.22 + 0.15)) * (t1 - t0)
			if go.length() <= most:
				m.world = to
				act["t"] = float(a["long"])
			else:
				m.world += go.normalized() * most
				m.face = go.normalized()
		"gqueen:near":
			var off: Vector2 = hero.world + (a1.get("hv", Vector2.ZERO) as Vector2) * 0.2 - m.world
			if off.length() <= 2.1:
				act["t"] = float(a["long"])
			else:
				m.face = off.normalized()
				slide(m, m.face * minf(off.length() - 2.0, 7.0 * smooth(minf(1.0, t1 / 0.2 + 0.15)) * (t1 - t0)))
		"gqueen:into":
			_carry(m, 1.2 * (smooth((t1 - 0.3) / 0.6) - smooth((t0 - 0.3) / 0.6)))
		"gqueen:falls":
			_carry(m, 0.9 * (smooth(t1 / 0.34) - smooth(t0 / 0.34)))
			if crossed(t0, t1, 0.34):
				hero.kick(4.0)
		"gqueen:tug":
			var k := smooth(t1 / 0.5) - smooth(t0 / 0.5)
			_carry(m, -float(TG["back"]) * k)
			if crossed(t0, t1, 0.5):
				heard(m, "gqueen_fall")
				hero.kick(3.0)


## Carried over the floor the way she faces, as far as she fits.
func _carry(m, d: float) -> void:
	if absf(d) > 1e-5:
		slide(m, m.face * d)


## Whether she goes over whoever stands at `p` on her way from `a` to `b`: on the board, if he stands on one of the squares that froze; out of a glass, if he stands where
## the shards came up. (What one sees is what is struck: before, it was a strip nine tenths of a tile to either side of her.)
const FLY_HALF := 0.62
const SQUARE_HALF := 0.53
func _over(p: Vector2, a: Vector2, b: Vector2) -> bool:
	if a1.has("to"):
		return _near(p, a, b) <= FLY_HALF
	return _near(p, a, b) <= 1.0 and (a1["line"] as Array).slice(1).any(func(s): return absf(p.x - s.x - 0.5) <= SQUARE_HALF and absf(p.y - s.y - 0.5) <= SQUARE_HALF)


static func _near(q: Vector2, a: Vector2, b: Vector2) -> float:
	var d := b - a
	return q.distance_to(a + d * clampf((q - a).dot(d) / maxf(1e-9, d.length_squared()), 0.0, 1.0))


## (thrown out of her way to the side he is on)
static func _beside_way(p: Vector2, on: Vector2, way: Vector2) -> Vector2:
	var side := (p - on).dot(Vector2(-way.y, way.x))
	return p - (Vector2(-way.y, way.x) * (1.0 if side >= 0.0 else -1.0) + way * 0.6)


## HER END: she kneels, as the owner passed it; and the same crack runs through her and her last glass. Nobody says anything.
func died(m) -> void:
	m.mgr.sfx.mix = MIX
	m.mgr.sfx.mix_till = m.mgr.sfx._clock + 7.0
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")).begins_with("gqueen:f_") and str(p["a1"]) != "gqueen:f_end":
			p["over"] = true
	peril(m, "gqueen:f_end", m.world, {"dur": 16.0, "dmg": 0.0})
	broken_glass(m, 12)
