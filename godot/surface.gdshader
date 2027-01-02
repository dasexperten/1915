shader_type spatial;
render_mode cull_back;
#include "res://haze.gdshaderinc"
// Every wall and stone: the photograph, weathering in world space, joints between dressed stones, and rain left between cobbles
uniform sampler2D map : source_color, hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D nmap : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D rmap : hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 tint = vec3(1.0);
uniform float rough = 1.0;
uniform float ndepth = 1.0;
uniform float grime = 0.8;
uniform vec2 block = vec2(0.0);   // height and length of a dressed stone, 0 = no joints
uniform bool wet = false;
uniform float metal = 0.0;
uniform vec3 glow = vec3(0.0);
uniform float cut = 0.0;
uniform sampler2D emap : source_color, hint_default_white, filter_linear_mipmap, repeat_enable;
varying vec3 wp;
void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	//SWAY
}
// random numbers from a small picture instead of a formula: the same weathering for a fraction of the work
uniform sampler2D noise : filter_linear, repeat_enable;
float h2(vec2 p) { return textureLod(noise, (floor(p) + 0.5) / 256.0, 0.0).r; }
float n2(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return textureLod(noise, (i + f + 0.5) / 256.0, 0.0).r; }
void fragment() {
	vec4 t = texture(map, UV);
	vec3 c = t.rgb * tint * COLOR.rgb;
	float r = texture(rmap, UV).g * rough;
	vec3 up = normalize((VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
	vec2 g = vec2(wp.x + wp.z, wp.y);
	float a = n2(g * 0.31) * 0.6 + n2(g * 1.3) * 0.4, b = n2(vec2(g.x * 2.2, g.y * 0.16));
	c *= mix(1.0, 0.62 + 0.62 * a, grime);
	c *= 1.0 - grime * 0.42 * smoothstep(0.52, 0.9, b);
	NORMAL_MAP = texture(nmap, UV).rgb;
	NORMAL_MAP_DEPTH = ndepth;
	if (block.x > 0.0) {
		vec3 an = abs(normalize(cross(dFdx(wp), dFdy(wp))));
		vec2 q = vec2(an.x > an.z ? wp.z : wp.x, wp.y);
		float px = length(fwidth(q));
		if (an.y < 0.4) {
			float rw = floor(q.y / block.x);
			vec2 k = vec2(q.x / block.y + mod(rw, 2.0) * 0.5, q.y / block.x), id = floor(k), f = fract(k);
			float wb = (n2(q * vec2(9.0, 11.0)) - 0.5) * 0.016 + (n2(q * 31.0) - 0.5) * 0.006;
			float e = min(min(f.x, 1.0 - f.x) * block.y, min(f.y, 1.0 - f.y) * block.x) + wb;
			float fd = 1.0 - smoothstep(0.006, 0.035, px);
			float j = (1.0 - smoothstep(0.002, 0.0075 + px * 0.7, e)) * mix(0.35, 1.0, fd);
			c *= (0.80 + 0.36 * h2(id)) * mix(vec3(1.05, 0.99, 0.92), vec3(0.96, 1.0, 1.03), h2(id + 7.0)) * (1.0 - 0.5 * j) * (0.90 + 0.2 * n2(q * vec2(3.1, 5.3) + h2(id) * 9.0));
			NORMAL = normalize(NORMAL + up * 0.35 * j);
		}
	}
	if (wet) {
		float w = n2(wp.xz * 0.27 + 3.0) * 0.72 + n2(wp.xz * 1.1) * 0.28;
		float pud = smoothstep(0.60, 0.74, w), damp = smoothstep(0.38, 0.7, w);
		c *= 1.0 - 0.38 * damp;
		r = mix(mix(r, 0.5, damp * 0.7), mix(0.17, 0.46, haze_k), pud);
		NORMAL_MAP_DEPTH *= 1.0 - pud * 0.93;
	}
	ALBEDO = c;
	ROUGHNESS = clamp(r, 0.05, 1.0);
	SPECULAR = 0.5;
	FOG = haze(wp, CAMERA_POSITION_WORLD);
	METALLIC = metal;
	EMISSION = glow * t.rgb * texture(emap, UV).rgb;
	//CUT
}
