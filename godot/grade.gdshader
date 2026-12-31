shader_type canvas_item;
// The last touch of the original picture: cooler shade, warmer light, dark corners
uniform sampler2D scr : hint_screen_texture, filter_linear;
uniform float k = 0.0;
void fragment() {
	vec3 c = textureLod(scr, SCREEN_UV, 0.0).rgb;
	float l = dot(c, vec3(0.25, 0.65, 0.1));
	c = mix(vec3(l), c, 1.09);
	c *= pow(mix(mix(vec3(0.90, 0.98, 1.13), vec3(1.05, 1.0, 0.93), smoothstep(0.22, 0.75, l)), vec3(0.95, 0.98, 1.06), k), vec3(0.6));
	float r = length(UV - 0.5);
	c *= pow(1.0 - 0.42 * smoothstep(0.42, 0.85, r), 0.55);
	COLOR = vec4(mix(c, vec3(0.078, 0.031, 0.055), 0.42 * clamp((r * 1.414 - 0.6) / 0.4, 0.0, 1.0)), 1.0);
}
