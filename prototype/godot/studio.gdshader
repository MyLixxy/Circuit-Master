shader_type sky;
void sky() {
	vec3 d = EYEDIR;
	vec3 base = mix(vec3(0.05,0.075,0.12),vec3(0.65,0.75,0.91),smoothstep(0.05,0.9,d.y));
	float panels = smoothstep(0.72,0.76,abs(d.x)) * smoothstep(0.33,0.36,d.y) * (1.0-smoothstep(0.55,0.6,d.y));
	float rim = smoothstep(0.90,0.95,d.z) * smoothstep(0.04,0.15,d.y);
	COLOR = base + (panels+rim)*vec3(2.8,2.7,2.6);
}
