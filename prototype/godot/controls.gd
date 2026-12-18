extends Node
## One pointer owns the gesture until release. Pinch cancels a pending action.
var app
var hud
var bench
var camera: Camera3D
var contacts := {}
var mode := ""
var start := Vector2.ZERO
var zoom := 1.0
var yaw := -0.205
var tilt := 0.95
var destination := Vector3(-0.205,0.95,1)
var lead := -1
var dragging := false
var anchor := Vector2.ZERO

func setup(game):
	app = game
	bench = app.bench
	hud = app.hud
	camera = app.camera
	get_viewport().size_changed.connect(update_camera)
	update_camera()

func center():
	destination = Vector3(-0.205,0.95,1)

func adjust_zoom(factor):
	destination.z = clampf(destination.z*factor,0.68,2.15)

func _process(dt):
	if not camera:
		return
	var pose := Vector3(yaw,tilt,zoom)
	if pose.is_equal_approx(destination):
		return
	pose = pose.lerp(destination,1-exp(-dt*15))
	yaw = pose.x
	tilt = pose.y
	zoom = pose.z
	update_camera()

func update_camera():
	var focus := Vector3(0.55*(zoom-1),-0.89+1.34*(zoom-1),0)
	camera.position = focus + Vector3(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt))*19.5/zoom
	camera.look_at(focus)
	var viewport_size := Vector2(get_viewport().size)
	var aspect := viewport_size.aspect()
	camera.fov = rad_to_deg(2*atan(tan(deg_to_rad(16.5))*maxf(1.0,1.28/aspect)))
	if hud.compact():
		camera.fov *= 1.06
		camera.look_at(focus-Vector3.UP*0.14)
	if lead>=0:
		show_sockets()

func _input(e):
	if e is InputEventKey and e.pressed and not e.echo:
		var keys := {KEY_T:"probe",KEY_SPACE:"power",KEY_R:"reset",KEY_F:"flip",KEY_C:"home",
			KEY_1:"100",KEY_2:"390",KEY_3:"2200",KEY_H:"help",KEY_M:"sound",KEY_ESCAPE:"close"}
		if hud.help:
			if e.keycode in [KEY_H,KEY_ESCAPE]:
				app.action("close")
		elif e.keycode in keys and e.keycode!=KEY_ESCAPE and contacts.is_empty():
			app.action(keys[e.keycode])
	elif e is InputEventMouseButton:
		if e.button_index==MOUSE_BUTTON_LEFT:
			pointer(0,e.position,e.pressed,e.canceled)
		elif e.pressed and not hud.help and contacts.is_empty():
			if e.button_index==MOUSE_BUTTON_WHEEL_UP:
				adjust_zoom(1.12)
			elif e.button_index==MOUSE_BUTTON_WHEEL_DOWN:
				adjust_zoom(1/1.12)
	elif e is InputEventScreenTouch:
		pointer(e.index,e.position,e.pressed,e.canceled)
	elif e is InputEventMouseMotion or e is InputEventScreenDrag:
		move(e.index if e is InputEventScreenDrag else 0,e.position)

func pointer(id,p,down,cancelled):
	if down:
		contacts[id] = p
		if contacts.size()>1:
			cancel()
			mode = "pinch"
			return
		start = p
		hud.pressed = hud.hit(p)
		hud.queue_redraw()
		if hud.pressed or hud.help:
			mode = "ui"
			return
		mode = identify(p)
		if mode in ["red","blue"]:
			if hud.step>=0 or app.model.burnt or app.model.scorched:
				mode = "locked"
				return
			lead = 0 if mode=="red" else 1
			anchor = screen(bench.ends[lead])-p
			show_sockets()
			app.notify("Choose a strip. Release outside the board to unplug.",60)
		return
	if not contacts.has(id):
		return
	contacts.erase(id)
	if cancelled or mode=="pinch":
		cancel()
	elif mode=="ui":
		var key = hud.pressed
		cancel()
		if key and hud.hit(p)==key:
			app.action(key)
	elif lead>=0:
		if dragging:
			move_plug(p+anchor)
		var slot: int = hud.target+1 if dragging else 0
		app.model.set(mode,slot)
		bench.cable(lead,bench.plug(lead,slot))
		lead = -1
		cancel()
		app.refresh()
		app.sound.play("click")
		if not app.model.powered:
			app.notify("Lead unplugged. Drag the plug back to a strip." if not slot else "Connected to strip %d." % slot)
	elif not dragging and mode in ["flip","resistor","power"]:
		app.action(mode)
	cancel()

func cancel():
	if lead>=0:
		lead = -1
		app.refresh()
	hud.pressed = ""
	hud.sockets.clear()
	hud.target = -1
	hud.queue_redraw()
	mode = ""
	dragging = false

func move(id,p):
	if not contacts.has(id):
		var key = hud.hit(p)
		var interactive = key or (not hud.help and identify(p)!="orbit")
		Input.set_default_cursor_shape(Input.CURSOR_POINTING_HAND if interactive else Input.CURSOR_ARROW)
		if hud.hover!=key:
			hud.hover = key
			hud.queue_redraw()
		return
	var old: Vector2 = contacts[id]
	contacts[id] = p
	if contacts.size()==2 and not hud.help:
		var ids = contacts.keys()
		var other: Vector2 = contacts[ids[0] if ids[1]==id else ids[1]]
		adjust_zoom(other.distance_to(p)/maxf(other.distance_to(old),1))
		return
	if mode in ["ui","pinch",""] or hud.help:
		return
	dragging = dragging or start.distance_to(p)>8*hud.unit
	if not dragging:
		return
	if lead>=0:
		move_plug(p+anchor)
	else:
		destination.x -= (p.x-old.x)*0.006/hud.unit
		destination.y = clampf(destination.y+(p.y-old.y)*0.005/hud.unit,0.32,1.49)

func screen(pos):
	return camera.unproject_position(pos)

func identify(p):
	var scale = hud.unit*zoom
	for i in 2:
		if p.distance_to(screen(bench.ends[i]+Vector3.UP*0.26))<30*scale:
			return ["red","blue"][i]
	if p.distance_to(screen(bench.LED+Vector3.UP*1.11))<47*scale:
		return "flip"
	if p.distance_to(screen(bench.rocker.position))<47*scale:
		return "power"
	if p.distance_to(screen(bench.RES+Vector3.UP*0.54))<54*scale:
		return "resistor"
	return "orbit"

func show_sockets():
	hud.sockets.clear()
	for i in range(1,13):
		hud.sockets.append(screen(bench.plug(lead,i)))
	hud.queue_redraw()

func move_plug(p):
	var v = Plane(Vector3.UP,bench.TOP).intersects_ray(camera.project_ray_origin(p),camera.project_ray_normal(p))
	if v==null:
		return
	hud.target = -1
	var best := 0.42
	for i in 12:
		var offset: float = absf(v.x-bench.strip(i+1))
		if absf(v.z)<2.4 and offset<best:
			hud.target = i
			best = offset
	var end: Vector3 = bench.plug(lead,hud.target+1) if hud.target>=0 else v.clamp(Vector3(-5,0,-3),Vector3(5,1,3))
	bench.cable(lead,end+Vector3.UP*0.29)
	hud.queue_redraw()

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and not contacts.is_empty():
		contacts.clear()
		cancel()
