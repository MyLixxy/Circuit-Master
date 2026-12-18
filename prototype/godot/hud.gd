extends "res://instruments.gd"

var model
var result: Dictionary
var tracing := false
var muted := false
var detail := true
var cap := 60
var show_fps := false
var sample := "15 s"
var metrics := []
var help := false
var note := ""
var sockets := []
var target := -1
var step := -1
const MESSAGES := {
	"off":"Choose a resistor, then switch on the power.",
	"open":"Open LED path. Connect red to 3 and blue to 9.",
	"short":"Supply tripped. Move the plugs to different strips.",
	"reverse":"Reverse bias blocks current. Flip the LED.",
	"dim":"Too dim. Lower resistance to increase current.",
	"hot":"Resistor overheated. Reset and use the full series path.",
	"burnout":"LED burnt out above 30 mA. Reset and add resistance.",
	"success":"Level complete!  Your LED is glowing safely."
}

func _draw():
	if result.is_empty():
		return
	begin()
	draw_texture_rect(fade,Rect2(0,0,w,207),false)
	draw_texture_rect(fade,Rect2(0,h,w,-213),false)
	icon("bolt",46,53,GOLD)
	text("CIRCUIT",73,40,23,WHITE,true,0,logo)
	text("MASTER",69,65,23,GOLD,true,0,logo)
	draw_line(Vector2(210,27),Vector2(210,80),LINE,1.5)
	text("L E V E L   0 1",237,34,14,GOLD,true)
	text("Light the red LED",236,65,30,WHITE,true)
	var left := w-649
	button("fps",Rect2(left,24,70,58),Color("145e55") if show_fps else PANEL)
	text("FPS",left+35,53,19,WHITE,true,1)
	button("target",Rect2(left+76,24,126,58),PANEL)
	text("Target %d" % cap,left+139,53,17,CYAN if cap==144 else WHITE,true,1)
	if show_fps:
		button("sample",Rect2(left+208,24,92,58),PANEL)
		text(sample,left+254,53,18,GOLD,true,1)
		panel(Rect2(24,92,430,18+26*metrics.size()),PANEL,12,LINE)
		for i in metrics.size():
			text(metrics[i],37,114+26*i,18,MINT if i==0 else WHITE)
	for i in 5:
		var key = ["probe","reset","detail" if detail else "eco","muted" if muted else "sound","help"][i]
		var x := w-309+64*i
		button(key,Rect2(x-29,24,58,58),Color("145e55") if key=="probe" and tracing else PANEL)
		icon(key,x,53,CYAN if key=="eco" else WHITE)
	for i in 3:
		var key = ["plus","home","minus"][i]
		var y := h*0.45 + (i-1)*61
		button(key,Rect2(w-79,y-26,52,52),PANEL)
		icon(key,w-53,y)
	for i in sockets.size():
		var p: Vector2 = sockets[i]/unit
		draw_circle(p,18 if i==target else 14,GOLD if i==target else INK)
		draw_circle(p,15,WHITE,false,1.5,true)
		text(str(i+1),p.x,p.y,16,INK if i==target else WHITE,true,1)
	var status: String = result.state
	var tint := MINT if status=="success" else (RED if status in ["burnout","hot","short"] else GOLD)
	var msg: String = note if note else MESSAGES[status]
	if step>=0 and note.is_empty():
		msg = ["1 / 3    Switch on power to measure LED current.",
			"2 / 3    Too dim at 2.2 kΩ. Select 390 Ω to allow more current.",
			"3 / 3    17.5 mA is safe. Flip the LED to test its polarity."][step]
	var length := bold.get_string_size(msg,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x + 74
	panel(Rect2((w-length)/2,h-203,length,48),PANEL,24,LINE,6)
	var dot := Vector2((w-length)/2+26,h-179)
	if status=="success":
		draw_circle(dot,12,MINT)
		icon("check",dot.x,dot.y,INK)
	else:
		draw_circle(dot,11,Color(tint,0.15))
		draw_circle(dot,5,tint)
	text(msg,w/2+12,h-180,18,tint if status in ["success","hot","burnout"] else WHITE,true,1)
	dock(tint)
	if help:
		guide()
	elif hover and not pressed:
		var tips = {"probe":"Trace current  ·  T","plus":"Zoom in","minus":"Zoom out","reset":"Reset level  ·  R","home":"Center view  ·  C",
			"detail":"High quality  ·  Switch to Eco","eco":"Eco quality  ·  Switch to High",
			"sound":"Mute sound  ·  M","muted":"Enable sound  ·  M","help":"Field guide  ·  H"}
		if hover in tips:
			var y := 110.0
			if hover in ["plus","minus","home"]:
				y = buttons[hover].get_center().y
			var right := w-99 if y!=110 else minf(w-26,buttons[hover].get_center().x+96)
			panel(Rect2(right-228,y-18,228,36),INK)
			text(tips[hover],right-114,y,15,WHITE,false,1)

func dock(tint):
	var x := (w-1160)/2
	var y := h-82
	panel(Rect2(x,y-60,1160,120),PANEL,22,LINE,10)
	var damage: bool = model.burnt or model.scorched
	var ma = absf(result.ma)
	for i in 2:
		var px := x+28+i*173
		var accent := CYAN if i==0 else WHITE
		if damage:
			accent = RED
		var label := "LED CURRENT" if i==0 else "R1 POWER"
		text(("PEAK LED" if i==0 else "PEAK R1") if damage else label,px,y-35,15,LABEL,true)
		var reading := "%.1f" % ma if i==0 else "%.3f" % result.watts
		var span = bold.get_string_size(reading,HORIZONTAL_ALIGNMENT_LEFT,-1,32).x
		text(reading,px-1,y-3,32,accent,true)
		text("mA" if i==0 else "W",px+span+6,y+1,18,accent,true)
		text("Target  15–20 mA" if i==0 else "Limit  0.25 W",px,y+31,16,
			MINT if result.state=="success" else LABEL)
	for dx in [180,355,784]:
		draw_line(Vector2(x+dx,y-36),Vector2(x+dx,y+36),LINE)
	for i in 3:
		var value = [100,390,2200][i]
		var center := x+436+130*i
		var selected: bool = model.ohms==value
		button(str(value),Rect2(center-59,y-42,118,84),Color("463924") if selected else TILE,GOLD if selected else LINE)
		part(center,y-15,value)
		text(["100 Ω","390 Ω","2.2 kΩ"][i],center,y+18,19,GOLD if selected else WHITE,true,1)
	button("flip",Rect2(x+806,y-42,132,84))
	icon("flip",x+872,y-14,CYAN if model.reversed else WHITE)
	text("Flip LED",x+872,y+18,18,WHITE,true,1)
	var key := "repair" if damage else "power"
	var color: Color = tint if damage else (MINT if model.powered else GOLD)
	button(key,Rect2(x+955,y-42,185,84),color,color.lightened(0.25))
	icon("reset" if damage else key,x+987,y,INK)
	text("Reset" if damage else ("Power off" if model.powered else "Power on"),x+1068,y,22,INK,true,1)

func guide():
	buttons.clear()
	draw_rect(Rect2(0,0,w,h),Color("030811b8"))
	var x := w/2-323
	var y := h/2-285
	panel(Rect2(x,y,646,570),PANEL,23,LINE,15)
	text("FIELD GUIDE    /    01",x+38,y+39,15,GOLD,true)
	text("Light the red LED",x+37,y+84,32,WHITE,true)
	var rows = [
		["01    Limit the current","Select a resistor or tap its body to cycle. Aim for 15–20 mA.",
		"With the LED forward, I ≈ (9 V − 2 V) / (R + 10 Ω)."],
		["02    Complete the loop","Drag the red and blue plugs to numbered strips 3 and 9.",
		"Each strip joins A–E. The resistor spans 3–7, the LED 7–9."],
		["03    Check polarity","Tap the LED to flip it. Its + leg faces the positive supply.",
		"Reset replaces parts after burnout or overheating."]]
	for i in 3:
		var ty := y+144+i*94
		text(rows[i][0],x+38,ty,19,CYAN,true)
		text(rows[i][1],x+38,ty+29,17)
		text(rows[i][2],x+38,ty+53,17,LABEL)
	text("Drag to orbit   ·   Pinch to zoom   ·   Pulse shows current flow",x+38,y+436,16,LABEL)
	button("tutorial",Rect2(x+38,y+477,258,62))
	text("Guided run",x+167,y+508,20,WHITE,true,1)
	button("close",Rect2(x+312,y+477,296,62),GOLD)
	text("Back to bench",x+460,y+508,20,INK,true,1)
