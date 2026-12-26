// THE GREAT STONE WILL COME DOWN HERE (chained_signs.gd): its shade, square and rough, grows on the paving; the slabs under it give, each its own way, and in the joints that open
// the enemy's light burns, gold at the last. With it the shade of him who throws it: his back, his arms, the chain.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float k = 0.0;
uniform float side = 2.0;
uniform float turn = 0.0;
uniform float clock = 0.0;
// (its shade is not the great stone's but what `cap` says alone: the anchor's)
uniform bool boxy = true;
uniform int caps = 0;
uniform vec4 cap[24];
uniform vec2 thick[24];
// (the floor alone gives, the shade is painted by another: act1/queen_signs.gd, stoker_signs.gd)
uniform bool bare = false;
// (not round but long: which way, how far out each way along it and across; none: round)
uniform vec4 ext = vec4(1.0, 0.0, 0.0, 0.0);
// (and how much wider it grows a tile, from its near end)
uniform float flare = 0.0;
uniform float deep_ = 1.0;
// (how many of them stay where they lie, only stirred: all of them sunk, each its own way, would make a net of dark joints)
uniform float still = 0.0;
// (the Stoker's own ember in the joints)
uniform bool ember = false;
// (a long thin thing's shade, along which the joints glow: from where, which way; from how far to how far, where it grows broad, how near the blow is)
uniform vec4 along_ = vec4(0.0);
uniform vec4 glow = vec4(0.0);
varying vec2 at;
void vertex() { at = VERTEX; }
float sunk(vec3 s) {
	float d = distance(s.xy, c) / (side * 1.12);
	if (ext.z > 0.0) {
		float along = dot(s.xy - c, ext.xy);
		vec2 q_ = abs(vec2(along, dot(s.xy - c, vec2(-ext.y, ext.x)))) - ext.zw;
		q_.y -= flare * clamp(along + ext.z, 0.0, 2.0 * ext.z);
		d = 0.62 + max(q_.x, q_.y) / 0.62;
		d = max(d, 0.0);
	}
	float q = clamp(1.3 - d, 0.0, 1.0) * step(d, 1.1);
	float jump = sin(clock * 38.0 + s.z * 40.0) * 1.3 * step(0.55, k) * step(0.001, q);
	if (h1(s.xy + 31.0) < still) return floor(max(0.0, jump) * 0.8 + 0.5) * step(0.001, q);
	return floor(k * q * (7.0 + 8.0 * s.z) * deep_ + jump + 0.5) * step(0.001, q);
}
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 per = vec2(dFdx(SCREEN_UV.x) / dFdx(at.x), dFdy(SCREEN_UV.y) / dFdy(at.y));
	vec2 p = floor(at) + 0.5, w = to_w(p);
	if (!on_floor(w)) { discard; }
	// (the slabs, sunk: a nearer one before a farther one)
	vec3 s = slab(w);
	float d0 = sunk(s), low = d0, riser = 0.0;
	if (d0 > 0.0 && slab(to_w(p - vec2(0.0, d0))).xy != s.xy) {
		vec3 b = slab(to_w(p - vec2(0.0, d0)));
		float d1 = sunk(b);
		if (slab(to_w(p - vec2(0.0, d1))).xy == b.xy) { low = d1; s = b; } else { riser = 1.0; }
	}
	vec3 col = texture(scr, SCREEN_UV - vec2(0.0, low) * per).rgb;
	vec2 on = to_w(p - vec2(0.0, low));
	col *= 1.0 + (s.z - 0.5) * 0.34 * step(0.5, low);
	// (its edge toward the light, where it has tipped)
	if (low > 1.5 && riser < 0.5 && from_joint(on) < 0.055 && slab(to_w(p - vec2(0.0, low + 3.0))).xy != s.xy) { col = mix(col, vec3(0.95, 0.78, 0.62), 0.42); }
	float wet = 0.0;
	if (laying == 3) {
		// WET SAND has no stones to sink: it gives in one ragged dish, the water in it comes up, dark first, then standing in the hollows with the sky on it, and in that the enemy's light
		float d = distance(w, c) / (side * 1.16) + 0.34 * (vn(w * 1.5 + 4.0) - 0.5) + 0.14 * (vn(w * 5.0) - 0.5);
		wet = clamp((1.06 - d) * 3.2, 0.0, 1.0) * min(1.0, k * 1.6);
		riser = 0.0; low = 0.0;
		col = texture(scr, SCREEN_UV - vec2(0.0, floor(7.0 * k * smoothstep(1.0, 0.25, d) + 0.5)) * per).rgb;
		if (wet > grain(at)) {
			col *= vec3(0.70, 0.70, 0.80);
			float pool = vn(w * 1.9 + 11.0) + 0.45 * (1.0 - d) * k, line = vn(vec2(p.x * 0.035 + clock * 0.8, floor(p.y / 4.0) * 1.7));
			if (pool > 0.62) {
				col = line > 0.72 ? vec3(0.62, 0.64, 0.74) : line > 0.52 ? vec3(0.36, 0.39, 0.50) : vec3(0.23, 0.25, 0.36);
				if (k > 0.45 && line > 0.60 && vn(w * 2.6 + 31.0) > 1.0 - 0.62 * k) { col = hot(clamp(k * 1.05 - 0.22, 0.0, 1.0)); }
			}
		} else if (d < 1.16 && d > 0.98 && vn(w * 3.1 + 7.0) > 0.45 && k > 0.2) { col *= 1.20; wet = 1.0; } else { wet = 0.0; }
	}
	// THE SHADE
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, r = to_w(g) - c;
	r = vec2(r.x * cos(turn) + r.y * sin(turn), r.y * cos(turn) - r.x * sin(turn));
	float half_ = side * mix(0.4, 1.0, k * (2.0 - k));
	bool wide = abs(r.x) > abs(r.y);
	float along = wide ? r.y : r.x, e = wide ? sign(r.x) : 2.0 * sign(r.y);
	float bite = (h1(vec2(floor(along * 3.1 + 7.0), e)) * 0.17 + h1(vec2(floor(along * 8.0), e + 9.0)) * 0.10);
	// (a corner knocked off it, another way each)
	float corner = max(0.0, abs(r.x) + abs(r.y) - half_ * (1.66 + 0.2 * h1(vec2(sign(r.x), sign(r.y)))));
	float dist = max(abs(r.x), abs(r.y)) + bite + corner - half_;
	float soft = mix(0.75, 0.07, k);
	float shade = bare || !boxy ? 0.0 : clamp(0.5 - dist / soft, 0.0, 1.0);
	for (int i = 0; i < caps; i++) {
		vec2 a = cap[i].xy, b = cap[i].zw, q = to_w(g) - a, ba = b - a;
		float u = clamp(dot(q, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
		float dd = length(q - ba * u) - mix(thick[i].x, thick[i].y, u) + 0.1 * h1(floor(to_w(g) * 9.0));
		shade = max(shade, clamp(0.5 - dd / (soft * 0.6), 0.0, 1.0));
	}
	float dark = shade > 0.96 ? 1.0 : step(grain(at), shade);
	float deep = dark * mix(0.55, 0.80, k);
	if (laying == 3) { deep = min(1.0, deep * 1.12); }
	col = mix(col, col * vec3(0.20, 0.17, 0.32), deep);
	// (the joints that open)
	float heat = clamp((k - 0.3) / 0.7, 0.0, 1.0);
	float lit = heat * (ext.z > 0.0 ? 0.9 : clamp(1.25 - distance(on, c) / (side * 1.1), 0.0, 1.0)) * (0.72 + 0.28 * sin(clock * 17.0 + s.z * 30.0));
	if (riser > 0.5) {
		// (it does not burn in every one: where the most weight will come)
		float in_ = lit - 0.34 * h1(s.xy + 2.0) - 0.10 * h1(floor(g / 6.0));
		col = in_ > 0.16 ? hot(in_ * 1.12) : (bare && !ember) || laying == 3 ? texture(scr, SCREEN_UV).rgb * vec3(0.40, 0.36, 0.46) : vec3(0.035, 0.02, 0.055);
		if (ember && in_ > 0.16) { col = h1(floor(g / 3.0) + s.xy) > 0.30 + 0.5 * k ? vec3(0.035, 0.02, 0.055) : in_ > 0.72 ? vec3(1.0, 0.80, 0.40) : in_ > 0.38 ? vec3(0.98, 0.46, 0.12) : vec3(0.80, 0.16, 0.10); }
	} else if (from_joint(on) < 0.028 && low > 0.0) {
		col *= 0.40;
	}
	// THE EMBER in the joints along it: crooked as the joints run, a piece here, a piece there, more and more of them, from his feet outward
	float lit_ = 0.0;
	if (glow.y > 0.0) {
		vec2 v = on - along_.xy;
		float far_ = dot(v, along_.zw), aside = abs(v.x * along_.w - v.y * along_.z), broad = far_ > glow.z ? 0.80 : 0.36;
		if (far_ > glow.x && far_ < glow.y && aside < broad * (0.65 + 0.6 * h1(s.xy + 5.0)) && from_joint(on) < 0.034) {
			float piece = h1(floor(on * 3.3) + 7.0) - 0.9 * glow.w + 0.35 * clamp((far_ - glow.x) / (glow.y - glow.x), 0.0, 1.0);
			if (piece < 0.12) {
				lit_ = clamp(0.35 + 0.65 * glow.w - 0.5 * h1(floor(on * 7.0)) + 0.08 * sin(clock * 21.0 + s.z * 30.0), 0.05, 1.0);
				col = lit_ > 0.72 ? vec3(1.0, 0.80, 0.40) : lit_ > 0.42 ? vec3(0.98, 0.46, 0.12) : vec3(0.72, 0.15, 0.10);
			}
		}
	}
	COLOR = vec4(col, 1.0);
	if (lit_ <= 0.0 && wet <= 0.0 && low < 0.5 && dark < 0.5 && riser < 0.5) {
		// (one that stays: dust shaken over it, paler or darker than it lay)
		vec2 v_ = s.xy - c;
		float along = dot(v_, ext.xy);
		bool out_ = ext.z > 0.0 ? abs(along) > ext.z || abs(dot(v_, vec2(-ext.y, ext.x))) > ext.w + 0.25 + flare * (along + ext.z) : length(v_) > side * 1.2;
		if (still <= 0.0 || out_ || from_joint(w) < 0.03) { discard; }
		COLOR.rgb = col * (1.0 + (s.z - 0.42) * 0.46 * min(1.0, k * 2.5));
	}
}
