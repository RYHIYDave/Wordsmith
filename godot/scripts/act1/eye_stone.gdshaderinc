// WHAT IS LEFT OF HIS STONE'S PAVING (act1/eye_stone.gd): one dot a sett, along the world's lines: red, it is there; green, it was before he bit; blue, he bit here. Not told: it is
// whole, a box.
uniform sampler2D setts : filter_nearest;
uniform vec4 laid = vec4(0.0);  // where among them the stone's middle lies; how many a tile has; 1: it is worn
ivec2 sett_at(vec2 p) { return clamp(ivec2(floor(vec2(p.x + p.y, p.y - p.x) * 0.70710678 * laid.z + laid.xy)), ivec2(0), ivec2(47)); }
/** Whether the sett at a place is there: tiles of the stone from its middle. */
bool sett(vec2 p) { return laid.w < 0.5 || texelFetch(setts, sett_at(p), 0).r > 0.5; }
