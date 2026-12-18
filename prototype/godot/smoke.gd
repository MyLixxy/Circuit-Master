extends Node3D
## Billboard wisps in world space so the plume stays above the damaged part.
var wisps := []
var age := 5.0

func _ready():
	var gradient := GradientTexture2D.new()
	gradient.fill = GradientTexture2D.FILL_RADIAL
	gradient.fill_from = Vector2(0.5,0.5)
	gradient.fill_to = Vector2(1,0.5)
	gradient.gradient = Gradient.new()
	gradient.gradient.colors = PackedColorArray([Color("b8bebd"),Color("939aa000")])
	for i in 16:
		var puff := Sprite3D.new()
		puff.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		puff.texture = gradient
		add_child(puff)
		wisps.append(puff)
	hide()

func start(pos):
	position = pos
	age = 0
	show()

func _process(dt):
	if not visible:
		return
	age += dt
	if age>2.6:
		hide()
	for i in wisps.size():
		var puff: Sprite3D = wisps[i]
		var t := age-i*0.072
		puff.visible = t>0 and t<1.45
		if puff.visible:
			puff.pixel_size = 0.005+t*0.017
			puff.modulate = Color(0.32+t*0.47,0.31+t*0.47,0.32+t*0.47,0.67-t*0.45)
			puff.position = Vector3(sin(t*6+age*2)*0.18*t+t*t*0.34,1.7*t,cos(t*5)*0.22)
