shader_type spatial;
#include "res://haze.gdshaderinc"
// Glass with a photographed room or shop behind it: the picture shifts with the eye, so it reads as depth
uniform sampler2D pic : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform vec2 grid = vec2(3.0, 2.0);
uniform bool shop = true;
uniform float power = 1.0;
varying vec3 wp;
varying vec3 vc;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; vc = COLOR.rgb; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void fragment() {
	vec3 gn = normalize(cross(dFdx(wp), dFdy(wp)));
	vec3 e = normalize(wp - CAMERA_POSITION_WORLD);
	if (dot(gn, e) > 0.0) gn = -gn;
	vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), gn));
	vec3 q = e / max(-dot(e, gn), 0.3);
	float id = floor(UV.x / 2.0);
	vec2 f = clamp(vec2(UV.x - id * 2.0, 1.0 - UV.y), 0.0, 1.0);
	id = shop ? floor(vc.r * 10.0 + 0.5) : mod(id + floor(h2(floor(wp.xz * 0.21)) * 4.0), 4.0);
	vec2 p = 0.5 + (f - 0.5) * (shop ? 0.84 : 0.62) + vec2(dot(q, rt), q.y) * (shop ? 0.05 : 0.12);
	p = clamp(p, 0.01, 0.99);
	vec2 c = vec2(mod(id, grid.x), floor(id / grid.x));
	vec2 u = (c + vec2(p.x, 1.0 - p.y)) / grid;
	vec3 r = textureGrad(pic, u, dFdx(f) / grid.x, dFdy(f) / grid.y).rgb;
	float d = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
	ALBEDO = vec3(0.012, 0.010, 0.009);
	ROUGHNESS = 0.12;
	FOG = haze(wp, CAMERA_POSITION_WORLD);
	EMISSION = r * mix(0.45, 1.0, smoothstep(0.0, 0.12, d)) * power * (shop ? vec3(1.0) : vec3(1.15, 0.95, 0.72) * (0.7 + 0.6 * h2(floor(wp.xz * 0.33 + wp.y * 0.29))));
}
