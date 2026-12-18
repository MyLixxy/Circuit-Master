extends Control
## Project the hidden metal strips onto the board. The dots indicate conventional
## current direction only. They are deliberately slow enough to follow by eye.
const AMBER := Color("ffd25f")
const BLUE := Color("5cdcff")
const LIVE := Color("68efb5")
const DARK := Color("0b1324cf")
var app
var scale_factor := 1.0

func setup(game):
	app = game
	mouse_filter = Control.MOUSE_FILTER_IGNORE

func _process(_dt):
	if visible and not app.hud.help:
		queue_redraw()

func view(slot, z):
	var pos = Vector3(app.bench.strip(slot),app.bench.TOP+0.02,z)
	return app.camera.unproject_position(pos)

func segment(a,b,color,width):
	draw_line(a,b,DARK,(width+5)*scale_factor,true)
	draw_line(a,b,color,width*scale_factor,true)

func _draw():
	if app.hud.help or app.controls.lead>=0:
		return
	var model = app.model
	var state = app.hud.result.state
	scale_factor = app.hud.unit
	for i in range(1,13):
		var color: Color = AMBER if model.red==i else (BLUE if model.blue==i else Color("f0ece1"))
		if i not in [3,7,9,model.red,model.blue]:
			color = Color("91aab3")
		segment(view(i,-1.16),view(i,0.76),color,4)
		for j in 5:
			draw_circle(view(i,-1.16+j*0.48),3.3*scale_factor,DARK)
	if state in ["success","dim"] or (state=="open" and app.hud.result.watts>0):
		var route := [view(model.red,-1.16)]
		var forward: bool = model.red==3
		if forward:
			route.append_array([view(3,-0.2),view(7,-0.2)])
			if model.blue==9:
				route.append_array([view(7,0.76),view(9,0.76)])
		else:
			if model.red==9:
				route.append_array([view(9,0.76),view(7,0.76)])
			route.append_array([view(7,-0.2),view(3,-0.2)])
		route.append(view(model.blue,-0.68))
		for i in range(1,route.size()):
			segment(route[i-1],route[i],LIVE,5)
		var length := 0.0
		var t := Time.get_ticks_msec()*0.001
		for i in range(1,route.size()):
			var p: Vector2 = route[i-1]
			var step: Vector2 = route[i]-p
			var span := step.length()
			var delay := 56.0*scale_factor
			var at := fposmod(t*delay*(0.7 if state=="dim" else 1.8)-length,delay)
			while at<span:
				var dot := p + step.normalized()*at
				draw_circle(dot,6*scale_factor,DARK)
				draw_circle(dot,4*scale_factor,Color.WHITE)
				at += delay
			length += span
