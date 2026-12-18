extends RefCounted

# Bench dressing is separate from the playable circuit.
func dress(b):
	for i in 2:
		var p = b.group(b,Vector3(-7.15+i*1.64,0,-2.6-i*1.76))
		var tint = b.material("bc5825",0.31,0.78) if i==0 else b.alloy
		b.post(p,Vector3.UP*0.93,0.86,1.6,tint)
		for j in 22:
			b.post(p,Vector3.UP*(0.19+j*0.068),0.904,0.048,tint,0.881)
		for h in [0.12,1.78]:
			b.post(p,Vector3.UP*h,1.08,0.16,b.navy)
		b.post(p,Vector3.UP*1.865,0.94,0.02,b.ivory)
		b.post(p,Vector3.UP*1.886,0.45,0.03,b.navy)
		b.post(p,Vector3.UP*1.91,0.32,0.03,b.rubber)
		b.stamp(p,Vector3(0,1.89,0.69),"0.8 mm",0.16)
		b.shade(p,Vector3.UP*0.01,3.6,3.6)
	var driver = b.group(b,Vector3(6.91,0.38,0.76))
	driver.rotation.y = -0.41
	var hilt = b.group(driver)
	hilt.rotation.x = PI/2
	b.post(hilt,Vector3.UP*0.9,0.39,2.6,b.yellow)
	for y in [-0.46,-0.24,2.27]:
		b.post(hilt,Vector3.UP*y,0.4,0.16,b.rubber)
	for i in 10:
		var a = TAU*i/10
		b.post(hilt,Vector3(cos(a)*0.34,1,sin(a)*0.34),0.084,1.86,b.navy)
	b.post(hilt,Vector3.DOWN*0.71,0.19,0.42,b.navy,0.33)
	b.post(hilt,Vector3.DOWN*2.13,0.088,2.47,b.alloy)
	b.post(hilt,Vector3.DOWN*3.5,0.018,0.32,b.rubber,0.09)
	b.shade(driver,Vector3.DOWN*0.36,1.7,6.8)
	var meter = b.group(b,Vector3(5.25,0,-6.1))
	meter.rotation.y = -0.32
	b.box(meter,Vector3.UP*0.35,Vector3(3.34,0.69,4.68),b.yellow,0.27)
	b.box(meter,Vector3.UP*0.61,Vector3(3.02,0.36,4.42),b.navy,0.17)
	b.post(meter,Vector3.UP*0.9,0.98,0.29,b.rubber)
	b.box(meter,Vector3.UP*1.13,Vector3(0.39,0.32,1.68),b.navy,0.14).rotation.y = -0.6
	for i in 26:
		b.post(meter,Vector3(cos(i*0.23)*1.13,0.79,sin(i*0.23)*1.13),0.036,0.02,b.ivory)
	for i in 3:
		b.post(meter,Vector3(i-1,0.8,1.7),0.245,0.15,b.red if i!=1 else b.rubber)
		b.post(meter,Vector3(i-1,0.89,1.7),0.122,0.05,b.alloy)
		b.post(meter,Vector3(i-1,0.92,1.7),0.098,0.05,b.rubber)
	for i in 2:
		b.tube(b,b.arc(Vector3(-24,0.14+i*0.19,i*0.9),Vector3(-3,0.14,2),Vector3(-8,0.1,4+i),Vector3(-1,0.12,6.9)),0.105,b.red if i==0 else b.rubber)
	for pos in [Vector3(5.92,0.08,2.2),Vector3(6.28,0.08,1.85),Vector3(-6.3,0.08,0.36)]:
		b.post(b,pos,0.16,0.13,b.alloy)
		b.screw(b,pos+Vector3.UP*0.058)
		b.shade(b,Vector3(pos.x,0.01,pos.z),0.86,0.86)
