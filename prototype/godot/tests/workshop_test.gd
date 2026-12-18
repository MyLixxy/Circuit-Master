extends SceneTree
## Exercise input paths. Add -- --capture to save rendered PNGs to user://.
var app
var ui
var capture := "--capture" in OS.get_cmdline_user_args()
var failures := 0

func _initialize():
	run.call_deferred()

func check(ok, message):
	if not ok:
		push_error(message)
		failures += 1

func wait_frames(n):
	for i in n:
		await process_frame

func photo(name):
	if capture:
		await RenderingServer.frame_post_draw
		var path = "user://"+name+".png"
		check(root.get_texture().get_image().save_png(path)==OK,"Screenshot write error")
		print(ProjectSettings.globalize_path(path))

func tap(pos, touch := false):
	for down in [true,false]:
		var event
		if touch:
			event = InputEventScreenTouch.new()
		else:
			event = InputEventMouseButton.new()
			event.button_index = MOUSE_BUTTON_LEFT
		event.position = pos
		event.pressed = down
		root.push_input(event,true)
	await wait_frames(2)

func press(key):
	check(ui.buttons.has(key),"Missing button "+key)
	if key in ui.buttons:
		await tap(ui.buttons[key].get_center()*ui.unit,true)

func move_lead(index, slot):
	var from = app.controls.screen(app.bench.ends[index]+Vector3.UP*0.26)
	var to = app.controls.screen(app.bench.plug(index,slot))
	var event = InputEventScreenTouch.new()
	event.position = from
	event.pressed = true
	root.push_input(event,true)
	var drag = InputEventScreenDrag.new()
	drag.position = to
	root.push_input(drag,true)
	event.position = to
	event.pressed = false
	root.push_input(event,true)
	await wait_frames(2)

func run():
	app = load("res://main.tscn").instantiate()
	root.add_child(app)
	ui = app.hud
	await wait_frames(5)
	check(ui.result.state=="off","Initial circuit")
	await photo("workshop")
	await press("power")
	check(ui.result.state=="dim","Power switch")
	await press("390")
	check(ui.result.state=="success","390 ohm success")
	if capture:
		await create_timer(0.45).timeout
	await photo("lit")
	await press("probe")
	check(app.probe.visible,"Current trace enabled")
	await photo("trace")
	await press("probe")
	if capture:
		app.controls.destination = Vector3(0.32,0.68,1.56)
		await create_timer(0.9).timeout
		await photo("detail")
		await press("home")
		await create_timer(0.9).timeout
	await press("flip")
	check(ui.result.state=="reverse","Polarity")
	await press("flip")
	await move_lead(0,4)
	check(ui.result.state=="open","Open circuit")
	await move_lead(0,9)
	check(ui.result.state=="short","Short circuit")
	await move_lead(0,3)
	check(ui.result.state=="success","Reconnected")
	await press("100")
	check(ui.result.state=="burnout","Overload")
	if capture:
		await create_timer(0.6).timeout
	await photo("fault")
	await press("repair")
	check(ui.result.state=="off" and not app.model.burnt,"Repair")
	await tap(app.controls.screen(app.bench.rocker.position))
	check(ui.result.state=="dim","3D power switch")
	await press("help")
	await photo("guide")
	await press("tutorial")
	await press("power")
	await press("390")
	await press("flip")
	check(ui.step==-1 and ui.result.state=="reverse","Guided run")
	await press("flip")
	check(ui.result.state=="success","Completed guided run")
	await press("reset")
	await move_lead(1,7)
	await press("100")
	await press("power")
	check(ui.result.state=="hot" and not app.model.burnt,"Resistor-only overload")
	await press("reset")
	await tap(app.controls.screen(app.bench.ends[0]+Vector3.UP*0.26))
	check(app.model.red==0,"Unplug by tapping")
	await move_lead(0,3)
	check(app.model.red==3,"Reinsert parked lead")
	await press("detail")
	check(not ui.detail,"Quality toggle")
	await check_meter()
	check_camera()
	for player in app.sound.players:
		player.stop()
	await create_timer(0.25).timeout
	print("Workshop input checks finished with %d failures" % failures)
	quit(1 if failures else 0)


func check_camera():
	var point := Vector2(root.size)*Vector2(0.5,0.13)
	var event := InputEventScreenTouch.new()
	event.position = point
	event.pressed = true
	root.push_input(event,true)
	var drag := InputEventScreenDrag.new()
	drag.position = point+Vector2(48,0)
	root.push_input(drag,true)
	check(app.controls.destination.x < -0.21,"Orbit")
	event.index = 1
	event.position = point+Vector2(140,0)
	root.push_input(event,true)
	drag.index = 1
	drag.position = point+Vector2(200,0)
	root.push_input(drag,true)
	check(app.controls.destination.z > 1.3,"Pinch zoom")
	event.pressed = false
	root.push_input(event,true)
	event.index = 0
	root.push_input(event,true)
	var key := InputEventKey.new()
	key.keycode = KEY_C
	key.pressed = true
	root.push_input(key,true)
	check(app.controls.destination.z==1.0,"Keyboard recenter")


func check_meter():
	check(not ui.show_fps and Engine.max_fps==30,"Eco default, hidden meter")
	await press("fps")
	check(ui.show_fps and app.meter.enabled,"Open meter")
	await press("target")
	check(ui.cap==144 and Engine.max_fps==144 and not app.bench.sun.shadow_enabled,"Fast Eco")
	check(root.scaling_3d_scale==0.75 and root.msaa_3d==Viewport.MSAA_DISABLED,"Eco unchanged")
	await press("eco")
	check(ui.detail and Engine.max_fps==144 and app.bench.sun.shadow_enabled,"Fast High")
	check(root.scaling_3d_scale==1.0 and root.msaa_3d==Viewport.MSAA_4X,"High unchanged")
	await press("sample")
	check(app.meter.mode==app.meter.Mode.SAMPLING,"Start sample")
	# Deterministic post-draw timestamps, including one slow frame.
	app.meter.reset(true)
	app.meter.measure(1)
	for i in 1498:
		app.meter.measure(1+(i+1)*10000)
	app.meter.measure(15000001)
	check(ui.sample=="Live" and "Held  99.9 FPS" in ui.metrics[0],"Timed result")
	check("10.00 p95" in ui.metrics[1] and "20.00 max" in ui.metrics[1],"Tail timings")
	await wait_frames(2)
	await photo("meter")
	await press("sample")
	check(app.meter.mode==app.meter.Mode.LIVE,"Release sample")
	await press("target")
	check(Engine.max_fps==60,"High default restored")
	await press("detail")
	check(Engine.max_fps==30,"Eco default restored")
	await press("fps")
	check(not app.meter.enabled and "sample" not in ui.buttons,"Hide meter")
