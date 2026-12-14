## SCRATCH (scratch/level-load-timing, never merged): where a change of level's time goes. Marks in main.gd _build and go_to,
## Packed.text's gunzip and Packed.pic's loads summed; read by check_level_load.gd.
extends RefCounted

static var t0 := 0
static var last := 0
static var marks: Array = []
static var gz_us := 0
static var gz_bytes := 0
static var gz_n := 0
static var pic_us := 0
static var pic_n := 0


static func begin() -> void:
	t0 = Time.get_ticks_usec()
	last = t0
	marks = []
	gz_us = 0
	gz_bytes = 0
	gz_n = 0
	pic_us = 0
	pic_n = 0


static func mark(label: String) -> void:
	var now := Time.get_ticks_usec()
	marks.append([label, now - last, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED), Performance.get_monitor(Performance.OBJECT_COUNT)])
	last = now
