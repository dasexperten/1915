// One haze for everything, and the evening sky: the same formulas as mat.js of the browser game
global uniform vec3 haze_cool;
global uniform vec3 haze_warm;
global uniform float haze_k;
global uniform float haze_den;
const vec3 LOW = vec3(0.49826, 0.12955, -0.85701);
vec4 haze(vec3 w, vec3 eye) {
	vec3 d = w - eye;
	float L = max(length(d), 0.001);
	d /= L;
	float s = pow(max(dot(d, LOW), 0.0), 5.0), h = exp(-max(min(w.y, eye.y) - 4.0, 0.0) * 0.012);
	float f = 1.0 - exp(-pow(L * haze_den, 1.15) * (0.7 + 0.9 * s * (1.0 - haze_k * 0.6)) * h);
	return vec4(mix(haze_cool, haze_warm, s), clamp(f, 0.0, 0.94));
}
vec3 eq(sampler2D t, vec3 d, float o) { return textureLod(t, vec2(fract((atan(d.z, d.x) + o) / TAU + 0.5), 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI), 0.0).rgb; }
vec3 evening(sampler2D s0, sampler2D s1, vec3 d, vec3 moon) {
	float k = haze_k;
	d.y = max(d.y, 0.004);
	vec3 a = eq(s0, d, 1.882) * vec3(1.34, 1.03, 0.72);
	a *= a * 0.35 + 0.85;
	vec3 b = eq(s1, d, 1.568) * vec3(0.34, 0.40, 0.68), c = mix(a * 1.25, b * 0.62, k);
	float m = max(dot(d, moon), 0.0);
	c += vec3(0.5, 0.55, 0.7) * (pow(m, 900.0) * 0.5 + pow(m, 30.0) * 0.06) * k;
	float s = max(dot(d, LOW), 0.0);
	c += vec3(1.0, 0.55, 0.22) * (pow(s, 7.0) * 0.35 + pow(s, 60.0) * 1.2 + pow(s, 900.0) * 7.0) * (1.0 - k) * (1.0 - k);
	return mix(c, mix(haze_cool, haze_warm, pow(s, 5.0)), 0.85 * exp(-d.y * 15.0));
}
