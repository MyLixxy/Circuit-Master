extends Node3D
var bench = preload("res://bench.gd").new()
var model = preload("res://circuit.gd").new()
var hud = preload("res://hud.gd").new()
var probe = preload("res://probe.gd").new()
var sound = preload("res://sound.gd").new()
var smoke = preload("res://smoke.gd").new()
var camera := Camera3D.new()
var controls = preload("res://controls.gd").new()
var note_time := 0.0
var flash := 0.0
var lamp_tween: Tween
var facing_reverse := false
var rocker_tween: Tween
var boot := true
var meter = preload("res://frame_meter.gd").new()

func _ready():
	add_child(bench)
	bench.initialize()
	add_child(camera)
	camera.current = true
	var layer := CanvasLayer.new()
	add_child(layer)
	hud.model = model
	var shade := ColorRect.new()
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	shade.material = ShaderMaterial.new()
	shade.material.shader = preload("res://vignette.gdshader")
	layer.add_child(shade)
	probe.setup(self)
	probe.hide()
	layer.add_child(probe)
	layer.add_child(hud)
	add_child(sound)
	add_child(smoke)
	add_child(controls)
	controls.setup(self)
	meter.hud = hud
	add_child(meter)
	quality(not OS.has_feature("mobile"))
	refresh()
	boot = false

func quality(high: bool):
	hud.detail = high
	get_viewport().msaa_3d = Viewport.MSAA_4X if high else Viewport.MSAA_DISABLED
	get_viewport().scaling_3d_scale = 1.0 if high else 0.75
	bench.sun.shadow_enabled = high
	meter.configure(high)

func _process(dt):
	if note_time > 0:
		note_time -= dt
		if note_time<=0:
			hud.note = ""
			hud.queue_redraw()
	if flash > 0:
		flash = maxf(0,flash-dt)
		illuminate(flash*6.0)

func notify(msg, duration := 2.5):
	hud.note = msg
	note_time = duration
	hud.queue_redraw()

func action(key: String):
	hud.hover = ""
	hud.queue_redraw()
	match key:
		"probe":
			probe.visible = not probe.visible
			hud.tracing = probe.visible
			if hud.tracing:
				notify("Connected strips  ·  Moving dots show current direction.")
			else:
				notify("",0)
		"fps":
			meter.toggle()
		"sample":
			meter.reset(meter.mode == meter.Mode.LIVE)
		"target":
			meter.toggle_target()
			notify("Target %d FPS  ·  Display and system limits apply" % Engine.max_fps)
		"detail","eco":
			quality(not hud.detail)
			notify("High quality  ·  Shadows and smoothing" if hud.detail else "Eco  ·  Reduced resolution, no shadows")
		"sound","muted":
			hud.muted = not hud.muted
			AudioServer.set_bus_mute(0,hud.muted)
		"help","close":
			hud.help = not hud.help
		"plus","minus":
			controls.adjust_zoom(1.16 if key=="plus" else 1/1.16)
		"home":
			controls.center()
		"tutorial","reset","repair":
			hud.help = false
			probe.hide()
			hud.tracing = false
			hud.step = 0 if key=="tutorial" else -1
			controls.center()
			model.reset()
			flash = 0
			smoke.hide()
			refresh()
		_:
			if model.burnt or model.scorched:
				notify("Peak readings held. Reset to replace damaged parts.")
				return
			if key=="resistor":
				key = str({100:390,390:2200,2200:100}[model.ohms])
			if hud.step>=0:
				if key != ["power","390","flip"][hud.step]:
					notify("Follow the prompt or use Reset to leave the guide.",1.4)
					return
				hud.step += 1
			match key:
				"power":
					model.powered = not model.powered
				"flip":
					model.reversed = not model.reversed
				"100","390","2200":
					model.ohms = int(key)
				_:
					return
			if hud.step==3:
				hud.step = -1
				refresh()
				notify("Reverse bias stops current. Flip again to finish!",4.0)
			else:
				refresh()
	sound.play("switch" if key=="power" else "click")

func refresh():
	hud.note = ""
	note_time = 0
	var old: String = hud.result.get("state","")
	var result: Dictionary = model.solve()
	hud.result = result
	hud.queue_redraw()
	for index in 2:
		var end = bench.plug(index,[model.red,model.blue][index])
		if boot or end!=bench.ends[index]:
			bench.cable(index,end)
	if boot or bench.resistor.get_meta("value")!=model.ohms or model.scorched:
		bench.change_resistor(model.ohms,model.scorched)
		bench.resistor.set_meta("value",model.ohms)
		if not boot:
			lift(bench.resistor,bench.RES.y)
	if not boot and facing_reverse!=model.reversed:
		facing_reverse = model.reversed
		if lamp_tween:
			lamp_tween.kill()
		lamp_tween = lift(bench.lamp,bench.LED.y)
		lamp_tween.parallel().tween_property(bench.lamp,"rotation:y",PI if model.reversed else 0.0,0.27)
	if rocker_tween:
		rocker_tween.kill()
	rocker_tween = create_tween()
	rocker_tween.tween_property(bench.rocker,"rotation:z",-0.135 if model.powered else 0.135,0.12)
	var strength := 1.0 if result.state=="success" else (0.16 if result.state=="dim" else 0.0)
	illuminate(strength)
	if result.state==old:
		return
	match result.state:
		"success":
			sound.play("pass_note")
		"burnout","hot","short":
			sound.play("fault")
			if model.burnt:
				flash = 0.32
				illuminate(2)
				smoke.start(bench.LED+Vector3.UP*1.45)
			elif model.scorched:
				smoke.start(bench.RES+Vector3.UP*0.7)

func lift(obj, ground):
	var t = obj.create_tween().set_parallel().set_trans(Tween.TRANS_QUAD)
	t.tween_property(obj,"position:y",ground+0.52,0.13).set_ease(Tween.EASE_OUT)
	t.tween_property(obj,"position:y",ground,0.15).set_delay(0.13).set_ease(Tween.EASE_IN)
	return t

func illuminate(strength):
	bench.light.light_energy = strength*2.0
	bench.lens.set_shader_parameter("broken",model.burnt)
	bench.lens.set_shader_parameter("power",strength)
	bench.halo.visible = strength>0
	bench.halo.modulate.a = clampf(strength,0,1)
