## THE PHYSICIAN'S NEW FIGHT (floor 14; the owner's yes to its drawing, docs/audit/2026-12-23/physician-fight/fight_drawn.png: "Yes, the new moves"): the
## switch and his pictures. OFF; `--physicianfight=1` turns it on for a run (main.gd), and with it the figure painted anew (physician_anew.gd
## PHYSICIAN_ANEW), which it stands on. His rules: act2/ph_fight.gd; what stands and lies in his hall (beds, lamp, broken boards, leeches): act2/ph_hall.gd;
## his painter: src/art/physician_fight.ts, baked by tools/physician_fight_bake.ts.
extends RefCounted

static var PHYSICIAN_FIGHT: bool = preload("res://scripts/late_flags.gd").of("physician_fight", "PHYSICIAN_FIGHT", false)

const DRAWN := "physician_fight"
const LISTS := "res://assets/monsters/physician_fight_lists.json"
const KEYS := "res://assets/monsters/physician_fight_keys.json"
const RULES := "res://scripts/act2/ph_fight.gd"
## The crown of his hat over the floor, game pixels, standing; in a list, that much more (or less).
const TOP := 57.0
## He stands a tenth taller than he is painted (monster.gd `look`): the owner's phone is small.
const BIG := 1.1
const HIGH := {"rap": 14.0, "clubhit": 12.0, "clubidle": 8.0, "clubwalk": 8.0, "die": 10.0, "ratrun": -26.0, "ratidle": -26.0, "op": -4.0, "push": 2.0}
static var _lists = null
static var _keys = null


static func on() -> bool:
	return PHYSICIAN_FIGHT and load("res://scripts/physician_anew.gd").PHYSICIAN_ANEW


static func flags(arg: Callable) -> void:
	if arg.call("physicianfight") != "":
		PHYSICIAN_FIGHT = arg.call("physicianfight") == "1"
		if PHYSICIAN_FIGHT:
			load("res://scripts/physician_anew.gd").PHYSICIAN_ANEW = true


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
	return _lists


## Where the middle of his glass, the needle's point and his lens are in a picture of his: [mid, tip, lens], dots from his floor point; [] if he has none.
static func keys_of(list: String, side: int, i: int) -> Array:
	if _keys == null:
		_keys = JSON.parse_string(preload("res://scripts/ink.gd").words(KEYS))
	var L = _keys.get(list)
	if L == null or side >= L.size() or L[side] == null or i >= L[side].size() or L[side][i] == null:
		return []
	var q: Array = L[side][i]
	return [Vector2(q[0], q[1]) * BIG, Vector2(q[2], q[3]) * BIG, Vector2(q[4], q[5]) * BIG]


## The list of colours he is looked up in: what is in the glass `juice` ("", "red", "green", "blue").
static func ink(juice: String) -> String:
	return "res://assets/monsters/%s_ink%s.png" % [DRAWN, "" if juice == "" else "_" + juice]


## HIS COLOURS LOOKED UP, AND THE TWO LIGHTS ON HIM: what is in his glass; and the lamp: a warm edge on his hat, his beak and his shoulders, on the side it
## hangs (`way`, from him to it), `lamp` strong; `foot` his floor point, `high` how tall he is in this move (screen up). No line is drawn round him.
const LIT := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 way = vec2(0.7, -0.7);
uniform float lamp = 0.0;
uniform float foot = 0.0;
uniform float high = 44.0;
// (what is in his glass: where it is, how far it reaches; its colour; how strong)
uniform vec3 glass = vec3(0.0, 0.0, 1.0);
uniform vec3 glass_hot = vec3(0.75, 0.9, 0.51);
uniform float glass_k = 0.0;
bool none(sampler2D t, vec2 at) { return texelFetch(ink, ivec2(int(texture(t, at).r * 255.0 + 0.5), 0), 0).a < 0.5; }
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	c.rgb = min(c.rgb * 1.2 + 0.012, vec3(1.0));
	// WHAT IS IN THE GLASS ON HIM: his near side, his beak, the brim: strongest close by, and along every edge that is turned to it; none on what is far or
	// turned away; in five hard steps
	if (glass_k > 0.0 && c.a > 0.5) {
		vec2 g = glass.xy - world;
		float r = length(g) / glass.z;
		vec2 d = normalize(g + vec2(0.01)) * TEXTURE_PIXEL_SIZE;
		float e = none(TEXTURE, UV + d * 1.4) ? 1.0 : (none(TEXTURE, UV + d * 3.2) ? 0.7 : 0.0);
		float f = clamp(1.1 - r, 0.0, 1.0) * 0.55 + e * clamp(1.5 - r, 0.0, 1.0) * 0.8;
		// (what is bright by itself, the glass and what is in it, his beak, keeps its own colour)
		f *= 1.0 - 0.85 * smoothstep(0.62, 0.92, max(c.r, max(c.g, c.b)));
		f = min(0.9, floor(f * 5.0) / 5.0 * glass_k) * step(0.2, r);
		c.rgb = c.rgb * (1.0 - 0.6 * f) + f * glass_hot * (0.12 + 0.8 * max(c.r, max(c.g, c.b)));
	}
	// THE LAMP OVER HIM falls on what is turned up to it: how much of him stands between a dot and the lamp says how much is left of it, in four hard steps; it makes
	// his own colours brighter (the lining mint, the coat violet, the beak bone), and only the very edge is the lamp's own gold
	if (lamp > 0.0 && c.a > 0.5) {
		vec2 d = way * TEXTURE_PIXEL_SIZE;
		float open = 0.0;
		for (int i = 0; i < 4; i++) open += none(TEXTURE, UV + d * (1.2 + 4.0 * float(i))) ? 0.25 : 0.0;
		float high_up = clamp((foot - world.y) / high, 0.0, 1.0);
		float k = floor(min(1.0, open * 0.75 + high_up * 0.35) * 4.0 + 0.5) / 4.0 * lamp;
		// (never burnt white: what is brighter than can be shown keeps its own hue)
		c.rgb *= vec3(1.0) + k * vec3(0.95, 0.8, 0.5);
		c.rgb /= max(1.0, max(c.r, max(c.g, c.b)));
		if (none(TEXTURE, UV + d * 1.2) && world.y < foot - high * 0.4) c.rgb = mix(c.rgb, vec3(1.0, 0.8, 0.5) * (0.35 + 0.65 * max(c.r, max(c.g, c.b))), 0.55 * lamp);
	}
	// (the hall's light on him counts by half, and never burns him out: he keeps his own colours)
	vec3 T = min(tint.rgb, vec3(1.45));
	c.rgb *= mix(vec3(1.0), 1.0 / max(T, vec3(0.3)), 0.6) * T;
	c.rgb /= max(1.0, max(c.r, max(c.g, c.b)));
	c.a *= tint.a;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""


static func hold(m) -> void:
	m.art.keep_ms = 3000
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	for l in ["idle", "rap", "needle", "lens"]:
		m.art.want(l, here)
	var h = m.h2
	if h != null and h.get("dose") != null:
		if h.dose == "red" or h.act != null:
			m.art.want("clubidle", here)
			m.art.want("clubhit", here)
			m.art.want("ratrun", here)
		if h.half:
			for l in ["fling", "push", "op"]:
				m.art.want(l, here)
	if m.life < m.max_life * 0.25:
		for s in [4, 7]:
			m.art.want("die", s)
