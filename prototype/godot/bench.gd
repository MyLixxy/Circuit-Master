extends "res://geometry.gd"

const TOP := 0.78
const PITCH := 0.56
const LED := Vector3(1.87,TOP,0.76)
const RES := Vector3(0.19,TOP,-0.20)
var navy = material("26374a",0.34,0.32)
var rubber = material("101722",0.53)
var alloy = material("d1d8df",0.23,0.78)
var brass = material("efa34a",0.3,0.68)
var yellow = material("ff9e14")
var ivory = material("b4b1a1",0.46)
var red = material("f22b1c",0.33)
var blue = material("167bf7",0.33)
var lamp: Node3D
var resistor: Node3D
var rocker: Node3D
var light: OmniLight3D
var lens := ShaderMaterial.new()
var halo: Sprite3D
var leads := [null,null]
var ends := [Vector3.ZERO,Vector3.ZERO]
var sun: DirectionalLight3D

func initialize():
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	var studio := ShaderMaterial.new()
	studio.shader = preload("res://studio.gdshader")
	env.sky.sky_material = studio
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("c4dbff")
	env.ambient_light_energy = 0.29
	get_world_3d().environment = env
	sun = DirectionalLight3D.new()
	add_child(sun)
	sun.rotation_degrees = Vector3(-49,-46,0)
	sun.light_color = Color("ffe2bf")
	sun.light_energy = 0.68
	sun.shadow_enabled = true
	sun.shadow_blur = 2.6
	sun.directional_shadow_max_distance = 38
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.shadow_bias = 0.018
	var rim := OmniLight3D.new()
	add_child(rim)
	rim.position = Vector3(4,4,-5)
	rim.light_color = Color("8ddfff")
	rim.omni_range = 14
	rim.light_energy = 1.55
	var surface := ShaderMaterial.new()
	surface.shader = preload("res://mat.gdshader")
	box(self,Vector3(0,-0.12,0),Vector3(100,0.24,100),surface)
	preload("res://props.gd").new().dress(self)
	chassis()
	breadboard()
	battery()
	make_lamp()

func chassis():
	box(self,Vector3(0,0.23,0),Vector3(10.76,0.44,5.56),rubber,0.21)
	box(self,Vector3(0,0.39,0),Vector3(10.74,0.14,5.54),yellow,0.06)
	box(self,Vector3(0,0.526,0),Vector3(10.8,0.27,5.6),navy,0.13)
	for x in [-5.04,5.04]:
		for z in [-2.46,2.46]:
			screw(self,Vector3(x,0.66,z))
	for i in 17:
		box(self,Vector3(-1.44+i*0.18,0.24,2.783),Vector3(0.095,0.17,0.012),navy)
	for x in [-4.3,4.3]:
		box(self,Vector3(x,0.22,2.77),Vector3(0.94,0.25,0.06),rubber,0.03)
		for i in 6:
			box(self,Vector3(x-0.31+i*0.125,0.22,2.8),Vector3(0.052,0.16,0.03),navy)
	stamp(self,Vector3(-3.91,0.666,2.39),"CM    /    01",0.14,"97abbc")

func screw(parent,pos):
	post(parent,pos,0.14,0.024,rubber)
	post(parent,pos+Vector3.UP*0.02,0.108,0.045,brass,0.097)
	for angle in [0.35,PI/2+0.35]:
		box(parent,pos+Vector3.UP*0.044,Vector3(0.135,0.005,0.031),rubber).rotation.y = angle

func strip(i) -> float:
	return -2.05+(i-1)*PITCH

func breadboard():
	var center := 1.03
	box(self,Vector3(center,0.668,0),Vector3(7.92,0.11,4.94),rubber,0.05)
	box(self,Vector3(center,TOP-0.105,0),Vector3(7.77,0.21,4.79),ivory,0.104)
	for sign_z in [-1,1]:
		var tint = red if sign_z < 0 else blue
		box(self,Vector3(center,TOP+0.003,sign_z*2.085),Vector3(6.72,0.008,0.046),tint)
		for side in [-1,1]:
			stamp(self,Vector3(center+side*3.55,TOP+0.01,sign_z*2.07),
				"+" if sign_z<0 else "−",0.27,"cf281e" if sign_z<0 else "175bc0")
		for j in 5:
			stamp(self,Vector3(center+sign_z*3.55,TOP+0.01,-1.16+j*0.48),"ABCDE"[j],0.165)
	var wells := []
	var rims := []
	var contacts := []
	for i in range(1,13):
		stamp(self,Vector3(strip(i),TOP+0.01,1.59),str(i),0.21)
		for j in 5:
			var pos := Vector3(strip(i),TOP,-1.16+j*0.48)
			rims.append(pos+Vector3.UP*0.002)
			wells.append(pos+Vector3.UP*0.006)
			contacts.append(pos+Vector3(0,0.011,-0.055))
		if i<12:
			box(self,Vector3(strip(i)+0.28,TOP+0.001,-0.22),Vector3(0.012,0.003,2.73),material("9e9a8e"))
	array_boxes(Vector3(0.248,0.005,0.248),rims,material("786c5f"))
	array_boxes(Vector3(0.189,0.006,0.189),wells,rubber)
	array_boxes(Vector3(0.164,0.003,0.045),contacts,material("4e4035"))

func battery():
	var cell := group(self,Vector3(-3.98,0.66,-0.53))
	box(cell,Vector3.ZERO,Vector3(1.72,0.22,3.21),rubber,0.1)
	box(cell,Vector3(0,0.34,0),Vector3(1.46,0.85,2.82),material("161f2b",0.29,0.42),0.17)
	box(cell,Vector3(0,0.36,-0.98),Vector3(1.48,0.87,0.93),material("e07e36",0.28,0.57),0.125)
	for j in 3:
		box(cell,Vector3(0,0.774,0.92+j*0.065),Vector3(1.19,0.006,0.025),brass)
	stamp(cell,Vector3(0,0.78,0.14),"9V",0.54,"faf6e8")
	stamp(cell,Vector3(0,0.78,0.64),"ALKALINE",0.145,"e9b466")
	for s in [-1,1]:
		stamp(cell,Vector3(s*0.36,0.799,-0.95),"+" if s<0 else "−",0.31,"351e12")
		post(cell,Vector3(s*0.36,0.39,-1.52),0.175,0.26,alloy).rotation.x = PI/2
	box(self,Vector3(-3.98,0.7,1.68),Vector3(1.42,0.17,0.9),rubber,0.084)
	rocker = group(self,Vector3(-3.98,0.82,1.68))
	box(rocker,Vector3.ZERO,Vector3(1.17,0.2,0.68),yellow,0.092)
	stamp(rocker,Vector3(-0.32,0.106,0),"O",0.19)
	stamp(rocker,Vector3(0.32,0.106,0),"I",0.19)

func plug(index, slot) -> Vector3:
	if slot == 0:
		return Vector3(-2+index*6,1.05,-2.4)
	return Vector3(strip(slot),TOP,-1.16+index*0.48)

func cable(index: int, end: Vector3):
	if leads[index]:
		leads[index].free()
	ends[index] = end
	var n := group(self)
	leads[index] = n
	var tint = red if index==0 else blue
	var start := Vector3(-4.34+0.72*index,1.05,-2.1)
	var mid := Vector3((start.x+end.x)*0.5,1.94+index*0.48,-2.38+index*0.16)
	var span := Vector3(0.65+absf(start.x-end.x)*0.16,0,0)
	var neck := end+Vector3.UP*0.45
	var path := arc(start,start+Vector3(0,0,-1.28),mid-span,mid)
	path.append_array(arc(mid,mid+span,neck+Vector3.UP*1.27,neck).slice(1))
	tube(n,path,0.079,tint)
	post(n,end+Vector3.UP*0.19,0.128,0.38,rubber)
	post(n,end+Vector3.UP*0.394,0.117,0.17,tint,0.09)
	for i in 3:
		post(n,end+Vector3.UP*(0.095+i*0.068),0.138,0.026,navy)
	shade(n,end+Vector3.UP*0.021,0.67,0.56)

func make_lamp():
	lens.shader = preload("res://lens.gdshader")
	lamp = group(self,LED)
	for s in [-1,1]:
		tube(lamp,arc(Vector3(s*0.56,0,0),Vector3(s*0.56,0.56,0),Vector3(s*0.175,0.18,0),Vector3(s*0.175,0.78,0)),0.047,alloy)
		stamp(lamp,Vector3(s*0.78,0.024,0), "+" if s<0 else "−",0.24,"aa2016")
	shade(self,LED+Vector3.UP*0.026,1.7,1.05)
	post(lamp,Vector3.UP*0.65,0.48,0.14,lens)
	post(lamp,Vector3.UP*0.95,0.41,0.55,lens)
	ball(lamp,Vector3.UP*1.225,0.41,lens)
	box(lamp,Vector3(0.429,0.65,0),Vector3(0.035,0.154,0.39),rubber)
	light = OmniLight3D.new()
	lamp.add_child(light)
	light.position.y = 1.1
	light.omni_range = 3
	light.light_color = Color("ff1705")
	var glow = shade(lamp,Vector3.ZERO,1,1,0.34,Color("ff2109"))
	halo = Sprite3D.new()
	halo.texture = glow.material_override.albedo_texture
	glow.free()
	halo.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	halo.pixel_size = 0.069
	halo.position.y = 1.18
	halo.no_depth_test = true
	lamp.add_child(halo)

func change_resistor(ohms, damaged):
	if resistor:
		resistor.free()
	resistor = group(self,RES)
	var body = material("573425" if damaged else "cba269",0.3)
	for s in [-1,1]:
		tube(resistor,arc(Vector3(s*1.12,0,0),Vector3(s*1.12,0.61,0),Vector3(s*1.12,0.54,0),Vector3(s*0.61,0.54,0)),0.049,alloy)
		ball(resistor,Vector3(s*0.56,0.54,0),0.267,body).scale.x = 0.82
	post(resistor,Vector3.UP*0.54,0.234,1.14,body).rotation.z = PI/2
	var bands = {100:["753321","141420","753321"],390:["ff630c","ffffff","753321"],2200:["ce1812","ce1812","ce1812"]}[ohms]
	for j in 4:
		var paint = brass if j==3 else material(bands[j])
		post(resistor,Vector3([-0.355,-0.157,0.044,0.359][j],0.54,0),0.24,0.106,paint).rotation.z = PI/2
	shade(resistor,Vector3.UP*0.026,2.24,0.83)
