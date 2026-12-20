## THE CARRION QUEEN'S ENTRANCE (floor 7), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern:
## boss_cines/headsman.gd.
## The hero comes onto her eyrie. The camera goes to her on her perch: she throws her wings up at once, high over her, and brings
## them down in one great clap: the gust of it bursts off the rock before her in dust and grit, the ledge shaken; as the dust
## flies she screams ("SKRAAAAA!" or one of her other two), her name; she spreads her wings wide and calls, rings of her call
## round her feet; the fight begins. Her gust and her call as the game draws them (queen.gd ACTS "queen:gust": list `gust`,
## 2.03 s, the clap at 1.07 s; "queen:call": list `call`, 1.73 s), the gust begun 0.15 s into its pictures so that her wings are
## going up from the first frame; her own sounds, and her line. Only her pictures: nobody is shoved, no flock comes.
## WHY NOT HER DIVE (tried first, 20 Dec 2026): its pictures carry her up out of the frame for a whole second (0.47 to 1.53 s),
## an empty perch on the screen. WHY THE CAMERA DOES NOT COME CLOSE: she is the biggest figure on her floor, and at zoom 2 her
## head and raised wings are cut off by the top of the screen; at 1 (a whole number still) all of her is in the frame. Her line
## goes beside her (`line_at`): over her, at zoom 1, it lay small across her own picture.
extends RefCounted

## (how far into her gust's pictures it is begun; and so when its clap falls, and when it is over)
const FROM := 0.15
const CLAP := 32.0 / 30.0 - FROM
const OVER := 61.0 / 30.0 - FROM
const CALL := 52.0 / 30.0

const ENTRANCE := {
	"long": OVER + CALL + 0.35,
	"zoom": 1.0, "toward": 0.97, "up": 120.0, "ease": 10.0, "line_at": "beside",
	"both": {"from": OVER - 0.2, "to": OVER + 1.0},
	"light": {"r": 90.0, "a": 0.95, "up": 60.0, "pool": "#ff4f8a", "pool_a": 0.3, "pool_r": 50.0, "pool_from": 0.0, "pool_in": 0.3},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "gust", "face": true, "from": FROM},
		{"t": 0.0, "do": "sound", "name": "boss_roar", "db": -6.0},
		{"t": 0.2, "do": "sound", "name": "swing", "db": -6.0},
		{"t": CLAP, "do": "kick", "n": 8.0},
		{"t": CLAP, "do": "hold", "secs": 0.1},
		{"t": CLAP, "do": "sound", "name": "gust", "db": 0.0},
		{"t": CLAP, "do": "sound", "name": "explode", "db": -6.0},
		{"t": CLAP + 0.5, "do": "line", "secs": 2.0},
		{"t": CLAP + 0.6, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "clip", "clip": "call", "face": true},
		{"t": OVER + 0.2, "do": "sound", "name": "boss_roar", "db": -3.0},
		{"t": OVER + 0.5, "do": "kick", "n": 3.0},
		{"t": OVER + CALL, "do": "idle"},
	],
}
