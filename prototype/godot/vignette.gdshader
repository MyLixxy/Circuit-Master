shader_type canvas_item;
void fragment(){
	vec2 uv = UV - vec2(0.5);
	float v = smoothstep(0.1,0.55,dot(uv,uv));
	COLOR = vec4(0.012,0.028,0.07,0.52*v);
}
