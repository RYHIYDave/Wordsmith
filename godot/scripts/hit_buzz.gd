## A BUZZ WHEN HE IS HIT (his words: “Can you make a phone vibrate when you get hit?”; his pick: “Every hit, harder ones stronger
## (Recommended)”): every blow that takes life from him buzzes the phone, a light tap for a small one, a stronger buzz for a big one.
##   HOW HARD: by the blow's share of his most life, up to a quarter: MS_LO at AMP_LO for next to none, MS_HI at AMP_HI for a quarter or more; between,
##   in step. (hero.gd hurt_by, where the blow takes his life; not what burns or poisons him, twice a second.)
##   A HARD ONE ROLLS OUT (26 Dec 2026, his words: “I'd like better haptic feedback when hit or hitting a particularly strong hit like a swipe belly flop from
##   the cannoneer”): from TAIL_AT on a second, softer buzz follows the first.
##   WHAT LANDS HARD, HIS OWN BLOWS AND THE BOSSES': `thump`, by how hard it kicks the screen (hero.gd kick), from THUMP_AT game pixels on: a belly flop 6, a small
##   shot 2. What keeps the screen shaking buzzes once, as it begins.
##   A CROWD: at most one buzz every 0.15 s; inside that, only a blow harder than the last buzz's buzzes again.
##   Never a blow of nothing, nor while he is fallen; never with VIBRATION: OFF in the options (title.gd), kept with the device's
##   other choices (user://touch.cfg, section "vibration": audio_opts.gd save and restore).
## Checked by `--only=hitbuzz` (check_hit_buzz.gd), the calls caught by `sink` in place of the phone's.
extends RefCounted

const MS_LO := 40
const MS_HI := 110
const AMP_LO := 0.55
const AMP_HI := 1.0
## (from this hard on, 0 to 1, a second buzz: so long after the first, how long, how strong beside it)
const TAIL_AT := 0.6
const TAIL_GAP_MS := 45
const TAIL_MS := 70
const TAIL_AMP := 0.5
## (the kick a thump begins at; the one that is as hard as it gets; and its buzz)
const THUMP_AT := 4.0
const THUMP_FULL := 9.0
const THUMP_LO := [45, 0.6]
const THUMP_HI := [120, 1.0]
const FULL_AT := 0.25
const WINDOW_MS := 150

## VIBRATION: ON or OFF (the options).
static var on := true
## (the last buzz: when, how hard)
static var _last_ms := -1000000
static var _last_amp := 0.0
## (for the check: given, it is called (ms, amplitude) in place of the phone's buzz)
static var sink := Callable()
## (and whether the second buzz follows)
static var tails := true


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
	_buzz(int(s["ms"]), float(s["amp"]), clampf(dmg / maxf(1.0, max_life) / FULL_AT, 0.0, 1.0) >= TAIL_AT)
	return true


## Something lands that kicks the screen `amount` game pixels, which stood at `was` already.
static func thump(amount: float, was := 0.0, now_ms := -1) -> bool:
	if not on or amount < THUMP_AT or amount < was + 1.0:
		return false
	var k := clampf((amount - THUMP_AT) / (THUMP_FULL - THUMP_AT), 0.0, 1.0)
	var amp := snappedf(lerpf(THUMP_LO[1], THUMP_HI[1], k), 0.01)
	var now: int = Time.get_ticks_msec() if now_ms < 0 else now_ms
	if now - _last_ms < WINDOW_MS and amp <= _last_amp:
		return false
	_last_ms = now
	_last_amp = amp
	_buzz(roundi(lerpf(THUMP_LO[0], THUMP_HI[0], k)), amp, amount >= 6.0)
	return true


static func _buzz(ms: int, amp: float, tail: bool) -> void:
	_send(ms, amp)
	if tail and tails:
		var tree := Engine.get_main_loop() as SceneTree
		if tree != null:
			tree.create_timer((ms + TAIL_GAP_MS) / 1000.0, true, false, true).timeout.connect(func(): if on: _send(TAIL_MS, snappedf(amp * TAIL_AMP, 0.01)))


static func _send(ms: int, amp: float) -> void:
	if sink.is_valid():
		sink.call(ms, amp)
	else:
		Input.vibrate_handheld(ms, amp)


## (the window forgotten: the check, between its steps)
static func reset() -> void:
	_last_ms = -1000000
	_last_amp = 0.0
