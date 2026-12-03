## THE AUDIO OPTIONS (the card "Add audio options with volume sliders to the menu"; his words, 30 Nov 2026: “I’d like audio
## options with sliders”): four sliders, MASTER, MUSIC, EFFECTS and VOICES, each 0 to 100%, heard as they are dragged.
##   THE BUSES: every sound the game plays goes through one of three buses, each sent on to Master: the music (music.gd, the title
##   theme and every place's walk and fight) on Music; every recorded sound (sfx.gd play: blows, steps, monsters' growls and deaths,
##   the place's sounds now and then, the clicks) on Effects; the voices (sfx.gd voice: the hero's shouts, grunts, lines and his
##   death cry; play_path: what the hero and the town's people say, speech.gd, and a boss's called lines, monsters.gd speak) on
##   Voices. Each bus at 0 dB unless a slider moves it, so at full volume everything sounds as it did.
##   A SLIDER: its level, 0 to 100%, as the bus's loudness (100% as it was, 50% half as loud: linear_to_db); under 3% the bus is
##   muted and the slider says OFF (MUTE_BELOW). Pressed anywhere on its track the knob goes there and follows the finger or the
##   mouse while it is held; the arrow keys too (up and down a row, left and right 5%).
##   WHERE: the start screen's OPTIONS, AUDIO in place of SOUND: ON or OFF (title.gd, its page "audio"); and the pause panel, its
##   middle button "Audio" in place of "Sound on" (minimap.gd), the sliders in the panel, Back to it.
##   KEPT WITH THE DEVICE, not with the hero: in the game's settings file, user://touch.cfg (the aim's and the screen's choices
##   are there too), section "audio"; read back as the game starts (main.gd _ready: restore).
## THE SWITCH, AUDIO_OPTIONS: ON, at his yes to the pictures, 2 Dec 2026, by pop-up: “Yes, put them in (Recommended)”. With it
## off the options are as they were (SOUND: ON or OFF, "Sound on"), nothing read back, every bus at 0 dB. The buses and the routing
## are there either way (nothing changes at full volume). `--audio=0` turns it off for a run, `--audio=1` on. Checked by
## `--only=audiooptions` (check_audio_options.gd).
extends RefCounted

const PF := preload("res://scripts/pixel_font.gd")
const HitBuzz := preload("res://scripts/hit_buzz.gd")

static var AUDIO_OPTIONS := true

const BUSES := ["Master", "Music", "Effects", "Voices"]
const LABELS := {"Master": "MASTER", "Music": "MUSIC", "Effects": "EFFECTS", "Voices": "VOICES"}
const KEEP := "user://touch.cfg"
const MUTE_BELOW := 3
const STEP := 5

## Each bus's level, 0 to 100.
static var level := {"Master": 100, "Music": 100, "Effects": 100, "Voices": 100}


## The three buses, each sent on to Master, made where they are not yet (idempotent: sfx.gd and music.gd call it as they start).
static func ensure_buses() -> void:
	for b in ["Music", "Effects", "Voices"]:
		if AudioServer.get_bus_index(b) >= 0:
			continue
		AudioServer.add_bus()
		var i := AudioServer.bus_count - 1
		AudioServer.set_bus_name(i, b)
		AudioServer.set_bus_send(i, &"Master")
		AudioServer.set_bus_volume_db(i, 0.0)


## A bus set to a level (0 to 100; under MUTE_BELOW it is 0, the bus muted). Returns the level set.
static func set_level(bus: String, pct: int) -> int:
	ensure_buses()
	pct = clampi(pct, 0, 100)
	if pct < MUTE_BELOW:
		pct = 0
	level[bus] = pct
	var i := AudioServer.get_bus_index(bus)
	if i >= 0:
		AudioServer.set_bus_mute(i, pct == 0)
		AudioServer.set_bus_volume_db(i, linear_to_db(maxf(float(pct), 1.0) / 100.0))
	return pct


## (what a slider says: "OFF" muted, else its percent)
static func shown(bus: String) -> String:
	var v := int(level.get(bus, 100))
	return "OFF" if v == 0 else "%d%%" % v


## Kept with the device's other choices (user://touch.cfg, section "audio").
static func save() -> void:
	var cf := ConfigFile.new()
	cf.load(KEEP)
	for b in BUSES:
		cf.set_value("audio", str(b).to_lower(), int(level[b]))
	# (VIBRATION: ON or OFF, the buzz when he is hit: hit_buzz.gd)
	cf.set_value("vibration", "on", HitBuzz.on)
	cf.save(KEEP)


## Read back as the game starts (main.gd _ready), with the switch on; nothing kept, every bus at full.
static func restore() -> void:
	ensure_buses()
	var cf := ConfigFile.new()
	var ok := cf.load(KEEP) == OK
	# (VIBRATION: on unless kept off; read back whatever the audio switch)
	HitBuzz.on = not ok or cf.get_value("vibration", "on", true) != false
	if not AUDIO_OPTIONS:
		return
	for b in BUSES:
		var v = cf.get_value("audio", str(b).to_lower(), 100) if ok else 100
		set_level(b, int(v) if (v is int or v is float) else 100)


# --- a slider's row: its name, its track and knob, its level -------------------------------------------------------------------

## Where a row's parts are, in game pixels: the track (6 tall, in the row's middle), the name's left, the level's right; and the
## rect a press takes hold of it in (the track, a little either side of it, the row's whole height).
static func parts(r: Rect2, label_w: float) -> Dictionary:
	var val_w := PF.width("100%")
	var tx := r.position.x + label_w + 8.0
	var tw := r.size.x - label_w - 8.0 - val_w - 12.0
	var track := Rect2(tx, r.position.y + floorf(r.size.y / 2.0) - 3.0, tw, 6.0)
	return {"track": track, "grab": Rect2(tx - 6.0, r.position.y, tw + 12.0, r.size.y), "vx": r.end.x}


## The level a press at x on the track asks for.
static func pct_at(track: Rect2, x: float) -> int:
	return roundi(clampf((x - track.position.x) / maxf(1.0, track.size.x), 0.0, 1.0) * 100.0)


## The widest of the rows' names.
static func label_w() -> float:
	var w := 0.0
	for b in BUSES:
		w = maxf(w, PF.width(LABELS[b]))
	return w


## A row drawn (ui.ts box and block, the game's own button parts): its name; the track, a dark slot rimmed as a button is, filled
## in the friendly cyan up to the knob; the knob, a small button (lit and rimmed in cyan while held, under the pointer or picked by
## the keys); its level, or OFF in the faint colour.
static func draw_row(ci: CanvasItem, r: Rect2, bus: String, lw: float, lit: bool, T: Dictionary, P: Dictionary) -> void:
	var pp := parts(r, lw)
	var track: Rect2 = pp["track"]
	var v := int(level.get(bus, 100))
	var cy := r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0
	PF.draw(ci, LABELS[bus], r.position.x, cy, T["accent"] if lit else T["text"], {"shadow": P["black"]})
	_box(ci, track.position.x, track.position.y, track.size.x, track.size.y, T["slot"], T["edgeHi"] if lit else T["edge"])
	var kw := 8.0
	var kh := minf(r.size.y - 2.0, 16.0)
	var kx := track.position.x + roundf(track.size.x * v / 100.0) - kw / 2.0
	var fill := kx + kw / 2.0 - track.position.x - 1.0
	if v > 0 and fill > 0.0:
		_rect(ci, track.position.x + 1.0, track.position.y + 1.0, fill, track.size.y - 2.0, T["accentLo"])
		_rect(ci, track.position.x + 1.0, track.position.y + 1.0, fill, 1.0, T["accent"])
	_box(ci, kx, r.position.y + floorf((r.size.y - kh) / 2.0), kw, kh, T["hot"] if lit else T["bg2"], T["accent"] if lit else T["edgeHi"])
	PF.draw(ci, shown(bus), pp["vx"], cy, T["faint"] if v == 0 else T["text"], {"align": "right", "shadow": P["black"]})


static func _rect(ci: CanvasItem, x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		ci.draw_rect(Rect2(x, y, w, h), c)


static func _block(ci: CanvasItem, x: float, y: float, w: float, h: float, c: Color) -> void:
	if w < 4 or h < 4:
		_rect(ci, x, y, w, h, c)
		return
	_rect(ci, x + 1, y, w - 2, h, c)
	_rect(ci, x, y + 1, w, h - 2, c)
	_rect(ci, x + 0.5, y + 0.5, w - 1, h - 1, c)


static func _box(ci: CanvasItem, x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_block(ci, x, y, w, h, edge)
	if w < 4 or h < 4:
		_rect(ci, x + 0.5, y + 0.5, w - 1, h - 1, fill)
		return
	_rect(ci, x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(ci, x + 0.5, y + 1, w - 1, h - 2, fill)
