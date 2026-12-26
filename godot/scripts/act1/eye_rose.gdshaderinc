// HIS LIGHT GOES PINK (his laser, eye_feast.gd LASER): what his gold makes of a colour, told again in his pink, as light as it was. `rose` 0: his gold.
uniform float rose = 0.0;
const vec3 ROSE[7] = vec3[](vec3(0.078, 0.055, 0.160), vec3(0.243, 0.078, 0.286), vec3(0.463, 0.106, 0.400), vec3(0.729, 0.157, 0.506), vec3(0.957, 0.314, 0.651), vec3(1.000, 0.584, 0.800), vec3(1.000, 0.863, 0.945));
vec3 rosy(vec3 c, float k) {
	float y = clamp(dot(c, vec3(0.34, 0.52, 0.14)) * 1.06, 0.0, 0.999) * 6.0;
	int i = int(y);
	return mix(c, mix(ROSE[i], ROSE[i + 1], y - float(i)), k);
}
