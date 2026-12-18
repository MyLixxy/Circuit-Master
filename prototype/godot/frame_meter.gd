extends Node
## Sample completed engine frames, independently of physics and time scaling.
const SAMPLE_US := 15_000_000
enum Mode { LIVE, SAMPLING, HELD }
var mode := Mode.LIVE
var enabled := false
var fast := false
var hud
var first := 0
var previous := 0
var updated := 0
var intervals: Array[int] = []
var hint := ""

func _ready():
	get_viewport().size_changed.connect(reset)
	RenderingServer.frame_post_draw.connect(after_draw)

func configure(high: bool):
	Engine.max_fps = 144 if fast else (60 if high else 30)
	hud.cap = Engine.max_fps
	reset()

func toggle_target():
	fast = not fast
	configure(hud.detail)
	request_rate()

func toggle():
	enabled = not enabled
	hud.show_fps = enabled
	reset()

func reset(record := false):
	mode = Mode.SAMPLING if record else Mode.LIVE
	first = 0
	previous = 0
	intervals.clear()
	hud.sample = "Cancel" if record else "15 s"
	hud.metrics = ["Sampling…" if record else "Measuring…"]
	hud.queue_redraw()

func _notification(what):
	if not is_node_ready():
		return
	if what in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT]:
		reset()
	elif what in [NOTIFICATION_APPLICATION_RESUMED, NOTIFICATION_APPLICATION_FOCUS_IN]:
		reset()
		if fast:
			request_rate.call_deferred()

func request_rate():
	# Surface.setFrameRate is available on Android 11+. Zero clears our vote.
	# Check every bridge method in case an export template or OS lacks it.
	if not Engine.has_singleton("AndroidRuntime"):
		return
	hint = " · no hint"
	var surface = Engine.get_singleton("AndroidRuntime").getActivity()
	for method in ["getGodot", "getRenderView", "getView", "getHolder", "getSurface"]:
		if not surface or not surface.has_java_method(method):
			return
		surface = surface.call(method)
	if not surface or not surface.has_java_method("setFrameRate") or not surface.isValid():
		return
	surface.setFrameRate(144.0 if fast else 0.0, 0) # FRAME_RATE_COMPATIBILITY_DEFAULT
	if not JavaClassWrapper.get_exception():
		hint = " · requested" if fast else ""

func after_draw():
	if enabled and mode != Mode.HELD:
		measure(Time.get_ticks_usec())

func measure(now: int):
	if not previous:
		first = now
		previous = now
		updated = now
		return
	intervals.append(now - previous)
	previous = now
	var elapsed := now - first
	var held := mode == Mode.SAMPLING and elapsed >= SAMPLE_US
	if not held and now - updated < 1_000_000:
		return
	updated = now
	var sorted := intervals.duplicate()
	sorted.sort()
	var n := sorted.size()
	var size: Vector2i = get_viewport().size
	var scaled := Vector2i(Vector2(size) * get_viewport().scaling_3d_scale)
	var hz := DisplayServer.screen_get_refresh_rate()
	var display := "%.1f Hz" % hz if hz > 0 else "Hz unknown"
	hud.metrics = [
		"%s%.1f FPS  ·  %s  ·  %s%s" % ["Held  " if held else "", n*1e6/elapsed,
			"High" if hud.detail else "Eco", display, hint],
		"%.2f avg  ·  %.2f p95  ·  %.2f max ms" % [elapsed/1000.0/n,
			sorted[ceili(n*0.95)-1]/1000.0, sorted[-1]/1000.0],
		"3D ~%d×%d  ·  Output %d×%d" % [scaled.x, scaled.y, size.x, size.y]
	]
	if held:
		mode = Mode.HELD
		hud.sample = "Live"
	elif mode == Mode.LIVE:
		first = now
		intervals.clear()
	else:
		hud.sample = "%d s ×" % ceili((SAMPLE_US-elapsed)/1e6)
	hud.queue_redraw()
