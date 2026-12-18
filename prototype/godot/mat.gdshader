shader_type spatial;
varying vec2 at;
void vertex() {
	at = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}
float grid(vec2 p, float width) {
	vec2 d = abs(fract(p - 0.5) - 0.5) / fwidth(p);
	return 1.0 - smoothstep(0.0, width, min(d.x,d.y));
}
void fragment() {
	float grit = fract(52.982 * fract(dot(floor(at*220.0),vec2(0.06711,0.00584))));
	float line = grid(at*2.0,1.25)*0.16 + grid(at*0.4,1.6)*0.16;
	vec2 d = abs(at) - vec2(5.3,2.7);
	float ao = smoothstep(-0.18,0.75,length(max(d,0.0))+min(max(d.x,d.y),0.0));
	float fade = 1.0-smoothstep(5.0,13.0,length(at));
	ALBEDO = (vec3(0.02,0.135,0.19) + vec3(0.25,0.48,0.46)*line + (grit-0.5)*0.026)
		* mix(0.24,1.0,ao)*mix(0.42,1.0,fade);
	ROUGHNESS = 0.7;
}
