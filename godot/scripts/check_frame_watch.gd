## THE STOPWATCH of a watched copy of the game (tools/frame_cost_copy.py --watch): each function it is put round says on() as it
## begins and off() as it ends; what it calls that is watched too is counted to that one, not to it. The game itself never loads it.
extends RefCounted

static var run := false
static var stack: Array = []
## (key: [microseconds of its own, times run])
static var sums := {}


static func on(key: String) -> void:
	if run:
		stack.append([key, Time.get_ticks_usec(), 0])


static func off() -> void:
	if stack.is_empty():
		return
	var e: Array = stack.pop_back()
	var took: int = Time.get_ticks_usec() - int(e[1])
	if not stack.is_empty():
		stack[-1][2] += took
	var s: Array = sums.get_or_add(e[0], [0, 0])
	s[0] += took - int(e[2])
	s[1] += 1
