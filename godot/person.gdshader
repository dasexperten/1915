shader_type spatial;
render_mode cull_disabled;
// Clothes from the model, the face from a large portrait laid over the front of the head
uniform sampler2D map : source_color, filter_linear_mipmap_anisotropic;
uniform sampler2D nmap : hint_normal, filter_linear_mipmap_anisotropic;
uniform sampler2D face : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
uniform float hurt = 0.0;
void fragment() {
	vec4 f = texture(face, UV2);
	vec2 inside = step(vec2(0.0), UV2) * step(UV2, vec2(1.0));
	float k = f.a * COLOR.r * inside.x * inside.y;
	ALBEDO = mix(texture(map, UV).rgb, f.rgb, k);
	ALBEDO = mix(ALBEDO, vec3(0.35, 0.02, 0.01), hurt * 0.25);
	NORMAL_MAP = texture(nmap, UV).rgb;
	NORMAL_MAP_DEPTH = mix(1.2, 0.2, k);
	ROUGHNESS = mix(0.82, 0.5, k);
	RIM = 0.08;
	RIM_TINT = 0.6;
}
