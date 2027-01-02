shader_type spatial;
render_mode cull_disabled;
#include "res://haze.gdshaderinc"
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
// Clothes from the model, the face from a large portrait laid over the front of the head: eyes that close, a mouth that opens.
// COLOR: r where the portrait lies, g where there is cloth, b above the belt. UV2 runs over the portrait.
uniform sampler2D map : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D nmap : hint_normal, filter_linear_mipmap_anisotropic;
uniform sampler2D rmap : hint_default_white, filter_linear_mipmap_anisotropic;
// the weave of real linen and real wool, seen only from near
uniform sampler2D linen_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D linen_d : hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D wool_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D wool_d : hint_default_white, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float weave = 0.0;
uniform sampler2D face : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float has_face = 0.0;
uniform vec4 dye = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec4 dye2 = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec4 eye0;
uniform vec4 eye1;
uniform vec4 mouth;
uniform float size = 0.36;
uniform vec4 tone = vec4(0.0);   // a borrowed costume: the strip of neck under the collar takes his own colour of skin (srgb)
uniform vec3 tone0 = vec3(1.0);
uniform float blink = 0.0;
uniform float talk = 0.0;
void lid(inout vec3 c, vec4 e, vec2 u) {
	vec2 q = (u - e.xy) / vec2(e.z * 1.12, e.w * 1.5 + 0.0015);
	float in0 = 1.0 - smoothstep(0.8, 1.0, dot(q, q));
	if (in0 <= 0.0) return;
	float top = e.w * 1.25 * sqrt(max(1.0 - q.x * q.x, 0.0)), line = mix(top, -top * 0.75, blink), y = e.y - u.y;
	vec3 s = textureLod(face, vec2(mix(e.x, u.x, 0.8), e.y - e.w * 1.75 - 0.012 - (y - line) * 0.25), 2.0).rgb;
	vec3 l = mix(s * mix(0.88, 0.66, smoothstep(0.0, e.w * 2.2, y - line)), vec3(0.05, 0.03, 0.025), smoothstep(0.0045, 0.0, abs(y - line)) * 0.8);
	c = mix(c, l, smoothstep(line - 0.0014, line + 0.0011, y) * in0);
}
void fragment() {
	vec2 inside = step(vec2(0.0), UV2) * step(UV2, vec2(1.0));
	float on = inside.x * inside.y, dx = (UV2.x - mouth.x) / mouth.z, ly = mouth.y - mouth.w * min(dx * dx, 1.4);
	vec2 u = UV2;   // the jaw drops: the lower face is taken from a little higher up
	float low = smoothstep(ly - 0.006, ly + 0.010, UV2.y) * (1.0 - smoothstep(0.12, 0.2, UV2.y - ly)) * (1.0 - smoothstep(1.2, 2.4, abs(dx)));
	u.y -= talk * low * 0.030;
	vec4 f = texture(face, u, -0.5);
	float k = f.a * COLOR.r * on * has_face;
	vec3 base = texture(map, UV, -0.7).rgb;
	float near0 = weave * COLOR.g * (1.0 - smoothstep(2.5, 7.0, length(wp - CAMERA_POSITION_WORLD)));
	float lum = dot(base, vec3(0.3, 0.6, 0.1)), light = smoothstep(0.22, 0.42, lum), skin = smoothstep(0.05, 0.14, base.r - base.b) * light;
	near0 *= 1.0 - skin;
	if (tone.a > 0.5) { float fl = COLOR.r * smoothstep(1.25, 1.55, base.r / max(base.g, 0.01)) * smoothstep(0.03, 0.08, base.r); base *= mix(vec3(1.0), pow(tone.rgb / tone0, vec3(2.2)), fl); near0 *= 1.0 - fl; }
	vec2 wv = UV * mix(20.0, 14.0, light);
	base *= mix(1.0, mix(texture(wool_d, wv).r, texture(linen_d, wv).r, light) * 2.0, near0 * 0.55);
	vec4 dy = mix(dye2, dye, COLOR.b);
	base = mix(base, dy.rgb * (dot(base, vec3(0.3, 0.6, 0.1)) * 1.7 + 0.02), dy.a * COLOR.g);
	vec3 c = mix(base, f.rgb, k);
	if (k > 0.05) {
		vec3 e = f.rgb;
		if (blink > 0.02) { lid(e, eye0, UV2); lid(e, eye1, UV2); }
		float h = 0.026 * talk * max(0.0, 1.0 - dx * dx * 1.1), y = UV2.y - ly - h * 0.55;
		if (h > 0.0008) e = mix(e, mix(vec3(0.045, 0.012, 0.012), vec3(0.42, 0.38, 0.33), smoothstep(-h * 0.2, -h * 0.8, y) * 0.55 * (1.0 - dx * dx)), smoothstep(h, h * 0.55, abs(y)));
		c = mix(base, e, k);
	}
	ALBEDO = FRONT_FACING ? c : c * 0.34;
	vec3 nm = texture(nmap, UV).rgb;
	nm.xy += (mix(texture(wool_n, wv).xy, texture(linen_n, wv).xy, light) - 0.5) * near0 * 0.55;
	NORMAL_MAP = nm;
	NORMAL_MAP_DEPTH = mix(1.25, 0.25, k);
	ROUGHNESS = mix(mix(0.82, clamp(texture(rmap, UV).g, 0.35, 1.0), step(0.5, weave)), 0.52, k);
	SPECULAR = 0.5;
	FOG = haze(wp, CAMERA_POSITION_WORLD);
	float fz = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.2);
	EMISSION = c * vec3(0.10, 0.035, 0.02) * k + (c * 0.8 + 0.035) * fz * mix(haze_cool, haze_warm, 0.35) * 0.75;
}
