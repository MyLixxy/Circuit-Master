extends SceneTree
## Repeatable moving-camera sample. The software renderer is not a device proxy.
func _initialize():
	run.call_deferred()

func run():
	var app = load("res://main.tscn").instantiate()
	root.add_child(app)
	app.action("390")
	app.action("power")
	print(RenderingServer.get_video_adapter_name()," ",root.size)
	for quality in [true,false]:
		app.quality(quality)
		for i in 8:
			await RenderingServer.frame_post_draw
		var start := Time.get_ticks_usec()
		for i in 30:
			app.controls.destination.x = -0.25+0.5*sin(i*TAU/30)
			await RenderingServer.frame_post_draw
		var elapsed := (Time.get_ticks_usec()-start)/1e6
		print("%s   %.2f FPS, %.1f ms/frame, final draw calls %s" % [
			"High" if quality else "Eco",30/elapsed,elapsed*1000/30,
			Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
	quit()
