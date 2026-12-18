shader_type spatial;
uniform float power = 0.0;
uniform bool broken = false;

void fragment() {
	float facing = clamp(dot(VIEW,NORMAL),0.0,1.0);
	float edge = pow(1.0-facing,2.0);
	float core = pow(facing,8.0);
	// Reflection of two rectangular studio lights in the rounded epoxy.
	vec3 r = reflect(-VIEW,NORMAL);
	float panel = smoothstep(0.88,0.94,dot(r,normalize(vec3(-0.75,0.82,0.21))));
	panel *= 1.0-smoothstep(0.04,0.11,abs(r.x+0.66));
	float stripe = smoothstep(0.94,0.98,dot(r,normalize(vec3(0.84,-0.3,0.12))));
	vec3 epoxy = mix(vec3(0.48,0.009,0.035),vec3(0.92,0.052,0.014),edge);
	ALBEDO = broken ? vec3(0.13,0.073,0.079) : epoxy;
	ROUGHNESS = broken ? 0.52 : 0.17;
	METALLIC = 0.12;
	vec3 internal = vec3(0.95,0.017,0.006) + vec3(1.0,0.91,0.58)*core;
	EMISSION = internal*power + (broken ? vec3(0.0) :
		vec3(0.81,0.62,0.57)*panel + vec3(0.51,0.16,0.11)*stripe + vec3(0.22,0.01,0.012)*edge);
}
