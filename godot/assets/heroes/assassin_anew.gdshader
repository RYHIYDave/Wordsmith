shader_type canvas_item;
// THE ASSASSIN'S PICTURES ARE NUMBERS OF COLOURS, one byte a dot (tools/heroes6_assassin_bake.ts): this gives each dot its colour.
// `row`: which daggers he has (0 to 3) * 9 + how many marks he has left (0 to 8): his smile is as wide as that. Draw with nearest filtering.
uniform sampler2D colours : filter_nearest, repeat_disable;
uniform int row = 0;
varying vec4 tint;

void vertex() {
	tint = COLOR;
}

void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = texelFetch(colours, ivec2(n, row), 0) * tint;
}
