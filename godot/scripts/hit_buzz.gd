## A BUZZ WHEN HE IS HIT (his words: “Can you make a phone vibrate when you get hit?”; his pick: “Every hit, harder ones stronger
## (Recommended)”): every blow that takes life from him buzzes the phone, a light tap for a small one, a stronger buzz for a big one.
##   HOW HARD: by the blow's share of his most life, up to a quarter: at none, 15 ms at strength 0.3; at a quarter or more, 60 ms at
##   1.0; between, in step. (hero.gd hurt_by, where the blow takes his life; not what burns or poisons him, twice a second.)
##   A CROWD: at most one buzz every 0.15 s; inside that, only a blow harder than the last buzz's buzzes again.
##   Never a blow of nothing, nor while he is fallen; never with VIBRATION: OFF in the options (title.gd), kept with the device's
##   other choices (user://touch.cfg, section "vibration": audio_opts.gd save and restore).
## Checked by `--only=hitbuzz` (check_hit_buzz.gd), the calls caught by `sink` in place of the phone's.
extends RefCounted

const MS_LO := 15
const MS_HI := 60
const AMP_LO := 0.3
const AMP_HI := 1.0
const FULL_AT := 0.25
const WINDOW_MS := 150

## VIBRATION: ON or OFF (the options).
static var on := true
## (the last buzz: when, how hard)
static var _last_ms := -1000000
static var _last_amp := 0.0
## (for the check: given, it is called (ms, amplitude) in place of the phone's buzz)
static var sink := Callable()


## How a blow of `dmg` on a hero of `max_life` buzzes: {ms, amp}.
static func strength(dmg: float, max_life: float) -> Dictionary:
	var k := clampf(dmg / maxf(1.0, max_life) / FULL_AT, 0.0, 1.0)
	return {"ms": roundi(lerpf(MS_LO, MS_HI, k)), "amp": snappedf(lerpf(AMP_LO, AMP_HI, k), 0.01)}


## A blow on him: buzz, unless it is nothing, he is fallen, it is off, or a buzz as hard came within WINDOW_MS. `now_ms` for the
## check (else the clock's). Returns whether it buzzed.
static func hit(dmg: float, max_life: float, alive := true, now_ms := -1) -> bool:
	if not on or not alive or dmg <= 0.0:
		return false
	var now: int = Time.get_ticks_msec() if now_ms < 0 else now_ms
	var s := strength(dmg, max_life)
	if now - _last_ms < WINDOW_MS and float(s["amp"]) <= _last_amp:
		return false
	_last_ms = now
	_last_amp = s["amp"]
	if sink.is_valid():
		sink.call(s["ms"], s["amp"])
	else:
		Input.vibrate_handheld(s["ms"], s["amp"])
	return true


## (the window forgotten: the check, between its steps)
static func reset() -> void:
	_last_ms = -1000000
	_last_amp = 0.0
