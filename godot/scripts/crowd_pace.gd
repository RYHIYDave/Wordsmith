## THE PHONE DECIDES HOW MANY (HORDES, horde.gd): how many of a crowd may stand at once on THIS phone, found out as he plays.
##   WATCHED: while a crowd is awake, each picture's real length by the clock (from one step of the crowd to the next, the wait for the screen
##     in it); the middle one of the last WINDOW seconds. Not while more stand than are to (the ones of a wave before, still to be mown).
##   TOO SLOW (over AIM ms; 60 a second is 16.7): the next wave comes a quarter smaller than the one that was (than the most that stood of it), and the one after
##     it again if it has to be, never under LEAST at once. NOBODY IS EVER TAKEN AWAY: fewer come at a time, in more waves (horde.gd _regroup), the floor's whole number the same,
##     and so his gold and his levels.
##   GOOD for GOOD_FOR seconds with half as many as may stand, or more: the next wave a step bigger again, up to what the floor has.
##   KEPT in FILE from floor to floor and start to start. The hidden page tells it in a line (`said`, diag_page.gd).
## A phone held to fewer pictures a second (frame_cap.gd) is asked for those. `--crowdpace=0`: not asked, always as many as the floor has (the
## checks: a computer that draws without a graphics card is slower than any phone). Its check: `--only=crowdpace` (check_crowd_pace.gd).
extends RefCounted

static var ON := true

const AIM := 20.0
const WINDOW := 2.0
const GOOD_FOR := 10.0
const LEAST := 12
const MOST := 100
const LESS := 0.75
## (longer than this is no picture but a stop: a pause, the bag, another app; milliseconds)
const STOP := 500.0
const ASK := 0.25
const FILE := "user://crowd.json"

## (what this phone may have at once; what the last crowd was like: {at, of, mid, slow, stood}; {} none yet)
static var most := MOST
static var last := {}
static var _known := false

var cap := MOST
## (-1 the next wave smaller, 1 bigger, 0 as it is)
var owed := 0
## (from floor to floor: a floor may have no more than one crowd)
static var good := 0.0
var _of := MOST
var _was := 0
var _asked := 0
var _at := PackedFloat64Array()
var _ms := PackedFloat64Array()
var _slow := 0.0
## (the most that stood: of this wave, of this crowd)
var _peak := 0
var _stood := 0


static func know() -> void:
	if _known:
		return
	_known = true
	var d = JSON.parse_string(FileAccess.get_file_as_string(FILE)) if FileAccess.file_exists(FILE) else null
	if d is Dictionary:
		most = clampi(int(d.get("most", MOST)), LEAST, MOST)
		if d.get("last") is Dictionary and (d["last"] as Dictionary).has_all(["at", "of", "mid", "slow", "stood"]):
			last = d["last"]


static func keep() -> void:
	var f := FileAccess.open(FILE, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify({"most": most, "last": last}))


## The hidden page's line; "" with nothing to tell.
static func said() -> String:
	know()
	if last.is_empty():
		return ""
	return "%d of %d at once, %d ms a picture (slowest %d), most seen %d" % [int(last["at"]), int(last["of"]), roundi(float(last["mid"])), roundi(float(last["slow"])), int(last["stood"])]


static func aim() -> float:
	return maxf(AIM, 1200.0 / Engine.max_fps) if Engine.max_fps > 0 else AIM


## A crowd begins that has `of` at once: how many of it may stand.
func begins(of: int) -> int:
	know()
	_of = of
	_slow = 0.0
	_peak = 0
	_stood = 0
	_forget()
	return wave()


## Its next wave: how many may stand from now on.
func wave() -> int:
	if not ON:
		cap = _of
		return cap
	var had := most
	if owed < 0:
		most = maxi(LEAST, floori(mini(mini(most, _of), maxi(_peak, LEAST)) * LESS))
	elif owed > 0 and most < _of:
		most = mini(MOST, ceili(most / LESS))
	if owed != 0:
		owed = 0
		good = 0.0
		_forget()
	_peak = 0
	if most != had:
		keep()
	cap = mini(_of, most)
	return cap


## Every frame a crowd is awake, `n` of it standing.
func frame(n: int) -> void:
	var now := Time.get_ticks_usec()
	var ms := (now - _was) / 1000.0
	var first := _was == 0
	_was = now
	if first:
		return
	if ms > STOP:
		_forget()
		_was = now
		return
	_slow = maxf(_slow, ms)
	_peak = maxi(_peak, n)
	_stood = maxi(_stood, n)
	if n > cap + 2:
		_at.clear()
		_ms.clear()
		return
	_at.append(now / 1000000.0)
	_ms.append(ms)
	if now - _asked < ASK * 1000000.0:
		return
	var since := minf(ASK * 2.0, (now - _asked) / 1000000.0)
	_asked = now
	var from := 0
	while from < _at.size() and _at[from] < now / 1000000.0 - WINDOW:
		from += 1
	if from == 0:
		# (not two seconds of it yet)
		return
	_at = _at.slice(from)
	_ms = _ms.slice(from)
	var sorted := _ms.duplicate()
	sorted.sort()
	var mid := sorted[sorted.size() / 2]
	last = {"at": cap, "of": _of, "mid": snappedf(mid, 0.1), "slow": snappedf(_slow, 0.1), "stood": _stood}
	if mid > aim():
		good = 0.0
		owed = -1
	elif owed >= 0 and n * 2 >= cap:
		good += since
		if good >= GOOD_FOR:
			owed = 1


## None awake: what lies between two crowds is not counted.
func rests() -> void:
	_was = 0


func ends() -> void:
	rests()
	if ON:
		keep()


func _forget() -> void:
	_was = 0
	_at.clear()
	_ms.clear()
