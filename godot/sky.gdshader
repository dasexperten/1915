shader_type sky;
#include "res://haze.gdshaderinc"
uniform sampler2D s0 : source_color, filter_linear;
uniform sampler2D s1 : source_color, filter_linear;
uniform vec3 moon = vec3(0.0, 1.0, 0.0);
float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void sky() {
	vec3 d = EYEDIR, c = evening(s0, s1, d, moon);
	if (!AT_CUBEMAP_PASS) {
		vec2 g = d.xz / (d.y + 0.55) * 230.0, i = floor(g);
		float m0 = hh(i + 7.0), s = step(0.984, hh(i)) * (1.0 - smoothstep(0.0, 0.14 + 0.3 * m0 * m0, length(fract(g) - 0.5))) * (0.25 + 1.5 * m0 * m0 * m0);
		c += s * smoothstep(0.12, 0.5, d.y) * 0.8 * haze_k * haze_k;
		vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), moon)), y = cross(moon, x);
		vec2 p = vec2(dot(d, x), dot(d, y)) / 0.0197;
		float on = dot(d, moon) > 0.0 ? 1.0 - smoothstep(0.96, 1.03, length(p)) : 0.0;
		on *= smoothstep(-0.03, 0.03, p.x + 0.54 * sqrt(max(0.0, 1.0 - p.y * p.y)));
		float sp = (1.0 - smoothstep(0.2, 0.32, length(p - vec2(-0.28, 0.33)))) + (1.0 - smoothstep(0.22, 0.38, length(p - vec2(-0.08, -0.28)))) + (1.0 - smoothstep(0.12, 0.24, length(p - vec2(0.24, 0.18))));
		c = mix(c, vec3(1.7, 1.56, 1.24) * (1.0 - 0.28 * min(sp, 1.0)), on * mix(0.12, 1.0, haze_k));
	}
	COLOR = c;
}
