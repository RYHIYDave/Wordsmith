## A STAND-IN FOR GOOGLE'S REWARDED AD (admob_ads.gd), for the checks and pictures (`--ad=fake`), as fake_storekit.gd stands in
## for Apple's side of the shop: the same few calls (start, can_offer, show, step, waiting, playing), and an ad that "plays" for
## `secs` on a screen of its own (ad_revive.gd draws it: TEST AD, the time left) and then rewards. What it is to do next is set on
## it: not loaded (`answer` "no_fill"), closed before its reward ("closed"), or not reachable at all (`can` false).
extends RefCounted

## (consent given and AdMob started, as admob_ads.gd `can`)
var can := true
## (what WATCH AD does: "reward", "closed" (shut before the reward), "no_fill" (no ad to show))
var answer := "reward"
## (how long the ad "plays"; and how long it takes to load, if it is not loaded yet)
var secs := 3.0
var load_secs := 0.0
## (an ad is on the screen; and how long it has played)
var playing := false
var t := 0.0
## (how many ads were asked for, shown, and watched to their reward)
var asked := 0
var shown := 0
var rewarded := 0
var said := ""
var _done = null
var _wait := 0.0
var _want = null


func start(_owner = null) -> bool:
	return true


## (there is a consent message to open again: OPTIONS, AD CHOICES; and how often it was opened)
var form := false
var changed := 0
func can_change() -> bool:
	return form


func change() -> void:
	changed += 1


func can_offer() -> bool:
	return can


func show(done: Callable) -> void:
	asked += 1
	if not can or answer == "no_fill":
		said = "no ad"
		done.call(false)
		return
	if load_secs > 0.0:
		_want = done
		_wait = 0.0
		return
	_play(done)


func _play(done: Callable) -> void:
	shown += 1
	playing = true
	t = 0.0
	_done = done


func waiting() -> bool:
	return _want != null


## Each frame (the game held while it plays: ad_revive.gd runs it).
func step(dt: float) -> void:
	if _want != null:
		_wait += dt
		if _wait >= load_secs:
			var w = _want
			_want = null
			_play(w)
		return
	if not playing:
		return
	t += dt
	var end := secs * (0.4 if answer == "closed" else 1.0)
	if t >= end:
		playing = false
		var ok := answer == "reward"
		if ok:
			rewarded += 1
		said = "rewarded" if ok else "closed early"
		var d = _done
		_done = null
		if d != null:
			d.call(ok)


## (the time left, for its screen)
func left() -> float:
	return maxf(0.0, secs - t)
