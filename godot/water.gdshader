shader_type spatial;
render_mode unshaded;
#include "res://haze.gdshaderinc"
// The Golden Horn: five sizes of wave, each drifting its own way, mirroring the same sky
uniform sampler2D s0 : source_color, filter_linear;
uniform sampler2D s1 : source_color, filter_linear;
uniform vec3 moon = vec3(0.0, 1.0, 0.0);
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
vec2 nd(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0); float a = hh(i), b = hh(i + vec2(1.0, 0.0)), c = hh(i + vec2(0.0, 1.0)), d = hh(i + vec2(1.0, 1.0)); return du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx); }
void fragment() {
	float t = TIME, k = haze_k;
	vec3 e = w - CAMERA_POSITION_WORLD;
	float L = length(e);
	vec3 d = e / L;
	vec2 p = w.xz;
	mat2 M = mat2(vec2(0.8, 0.6), vec2(-0.6, 0.8));
	vec2 q = p * 0.2, n = nd(q + vec2(t * 0.10, t * 0.16)) * 0.055;
	q = M * p * 0.52; n += nd(q + vec2(-t * 0.28, t * 0.2)) * M * 0.062;
	q = M * M * p * 1.3; n += nd(q + vec2(t * 0.5, t * 0.36)) * M * M * 0.058 / (1.0 + L * 0.012);
	q = M * p * 3.1 + 4.0; n += nd(q - vec2(t * 0.9, t * 0.5)) * M * 0.085 / (1.0 + L * 0.05);
	q = p * 7.3; n += nd(q + vec2(t * 1.1, -t * 1.5)) * 0.075 / (1.0 + L * 0.12);
	n *= 1.25 / (1.0 + L * 0.004);
	float fr = 0.04 + 0.96 * pow(1.0 - clamp(-d.y + dot(n, d.xz) * 0.7, 0.0, 1.0), 4.0);
	vec3 r = reflect(d, normalize(vec3(n.x, 1.0, n.y)));
	r.y = abs(r.y);
	vec3 c = mix(mix(vec3(0.10, 0.12, 0.13), vec3(0.010, 0.022, 0.045), k), evening(s0, s1, r, moon), mix(0.22, 0.86, fr)) * mix(0.72, 0.86, k) + vec3(0.003, 0.008, 0.014);
	float sh0 = ns(p * vec2(1.4, 2.4) + vec2(t * 0.25, -t * 0.5)), e0 = smoothstep(-399.4 + sh0 * 1.6, -396.1, w.z);
	c += vec3(0.16, 0.18, 0.22) * e0 * smoothstep(0.35, 0.75, sh0 + ns(p * 5.0 + t) * 0.3);
	c += vec3(1.0, 0.95, 0.8) * pow(max(dot(r, moon), 0.0), 420.0) * mix(0.5, 1.1, smoothstep(12.0, 80.0, L));
	c += vec3(1.0, 0.55, 0.2) * smoothstep(560.0, 785.0, -w.z) * step(0.62, hh(vec2(floor(w.x / 9.0), 3.0))) * 0.32 * ns(vec2(w.x * 0.2, w.z * 0.35 + t));
	c += vec3(1.0, 0.6, 0.28) * pow(max(dot(r, LOW), 0.0), 70.0) * 1.6 * (1.0 - k);
	vec4 h = haze(w, CAMERA_POSITION_WORLD);
	ALBEDO = mix(c, h.rgb, h.a);
}
