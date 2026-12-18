extends Control
## All sizes are in design units. Drawing and hit tests share the same transform.
const GOLD := Color("ffca55")
const INK := Color("0b1722")
const LABEL := Color("a8bed0")
const WHITE := Color("f3f8ff")
const CYAN := Color("6ee4f6")
const MINT := Color("68efb5")
const RED := Color("ff846a")
const LINE := Color("384d60")
const PANEL := Color("101d2bf7")
const TILE := Color("203245")
var bold := FontVariation.new()
var logo := FontVariation.new()
var regular: Font
var buttons := {}
var hover := ""
var pressed := ""
var unit := 1.0
var w: float
var h: float
var fade := GradientTexture2D.new()

func _ready():
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(PRESET_FULL_RECT)
	regular = ThemeDB.fallback_font
	bold.base_font = regular
	bold.variation_embolden = 0.7
	logo.base_font = regular
	logo.variation_embolden = 1.15
	logo.variation_transform = Transform2D(Vector2(1,0),Vector2(-0.18,1),Vector2.ZERO)
	fade.fill_to = Vector2(0,1)
	fade.gradient = Gradient.new()
	fade.gradient.colors = PackedColorArray([Color("050e19fa"),Color("07142100")])
	fade.gradient.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CUBIC

func compact():
	return OS.has_feature("mobile") or get_viewport().size.y<=550

func begin():
	unit = minf(size.x/1190.0,size.y/625.0) if compact() else minf(size.x/1280.0,size.y/746.0)
	w = size.x/unit
	h = size.y/unit
	buttons.clear()
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*unit)

func hit(pos: Vector2) -> String:
	for key in buttons:
		if buttons[key].has_point(pos/unit):
			return key
	return ""

func panel(rect: Rect2, fill: Color, rad := 12, edge := Color.TRANSPARENT, shadow := 0):
	var style := StyleBoxFlat.new()
	style.bg_color = fill
	style.set_corner_radius_all(rad)
	style.set_border_width_all(1)
	style.border_color = edge
	style.shadow_color = Color(0,0.02,0.04,0.52)
	style.shadow_size = shadow
	style.shadow_offset = Vector2(0,shadow*0.45)
	draw_style_box(style,rect)

func text(s: String, x, y, fs, tint := WHITE, heavy := false, align := 0, face = null):
	var font: Font = face if face else (bold if heavy else regular)
	var pixels := maxi(1,roundi(fs*unit))
	var width := font.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels).x
	var p := Vector2(x*unit-width*align*0.5,y*unit+(font.get_ascent(pixels)-font.get_descent(pixels))*0.5)
	draw_set_transform(Vector2.ZERO)
	draw_string(font,p.round(),s,HORIZONTAL_ALIGNMENT_LEFT,-1,pixels,tint)
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE*unit)

func button(key, rect: Rect2, fill := TILE, edge := LINE, radius := 12):
	buttons[key] = rect
	if pressed == key:
		fill = fill.darkened(0.21)
	elif hover == key:
		fill = fill.lightened(0.12)
		edge = edge.lightened(0.23)
	panel(rect,fill,radius,edge,2)

func stroke(points, tint := WHITE, width := 2.0):
	draw_polyline(PackedVector2Array(points),tint,width,true)

func icon(key, x, y, tint := WHITE):
	var c := Vector2(x,y)
	var a := Vector2.RIGHT
	var b := Vector2.DOWN
	match key:
		"power":
			draw_arc(c+b,10,-1.0,PI+1.0,32,tint,2.6,true)
			draw_line(c-b*12,c+b, tint,2.6,true)
		"reset":
			draw_arc(c,10,-2.57,2.6,36,tint,2.4,true)
			stroke([c+Vector2(-9,-12),c+Vector2(-9,-4),c+Vector2(-1,-4)],tint,2.4)
		"sound","muted":
			stroke([c+Vector2(-11,-4),c+Vector2(-6,-4),c+Vector2(0,-10),c+b*10,
				c+Vector2(-6,4),c+Vector2(-11,4),c+Vector2(-11,-4)],tint)
			if key == "sound":
				for r in [6,11]:
					draw_arc(c,r,-0.86,0.86,16,tint,2,true)
			else:
				for s in [-1,1]:
					stroke([c+Vector2(5,4*s),c+Vector2(13,-4*s)],tint)
		"home":
			draw_circle(c,9,tint,false,2,true)
			for d in [a,b,-a,-b]:
				draw_line(c+d*6,c+d*13,tint,2,true)
		"help":
			draw_circle(c,11,tint,false,2,true)
			text("?",x,y-1,17,tint,true,1)
		"probe":
			stroke([c-a*14,c-a*7,c+Vector2(-3,-11),c+Vector2(3,11),c+a*7,c+a*14],tint,2.5)
		"flip":
			for s in [-1,1]:
				stroke([c+Vector2(-11,5)*s,c+Vector2(11,5)*s,c+Vector2(5,11)*s],tint,2.5)
		"plus","minus":
			stroke([c-a*9,c+a*9],tint,2.3)
			if key == "plus":
				stroke([c-b*9,c+b*9],tint,2.3)
		"detail","eco":
			for j in 3:
				var p := c+Vector2((j-1)*8,10)
				stroke([p,p-b*(9+j*6)],LABEL if j and key=="eco" else tint,5)
		"check":
			stroke([c+Vector2(-7,0),c+Vector2(-2,5),c+Vector2(8,-6)],tint,3)
		"bolt":
			draw_colored_polygon(PackedVector2Array([c+Vector2(0,-19),c+Vector2(15,-19),
				c+Vector2(3,-3),c+Vector2(14,-3),c+Vector2(-9,20),
				c+Vector2(-4,4),c+Vector2(-15,4)]),tint)

func part(x, y, ohms):
	var bands = {100:["7c3e23","151823","7c3e23"],390:["fc6d0f","ffffff","7c3e23"],
		2200:["c11c18","c11c18","c11c18"]}[ohms]
	draw_rect(Rect2(x-40,y-2,80,4),Color("becdd7"))
	draw_rect(Rect2(x-39,y-2,78,1),WHITE)
	panel(Rect2(x-25,y-9,50,18),Color("bc8a5a"),8)
	panel(Rect2(x-25,y-9,50,15),Color("eed3a0"),7)
	for i in 4:
		draw_rect(Rect2(x-16+i*9+(4 if i==3 else 0),y-9,4,18),Color("bd8233" if i==3 else bands[i]))
	draw_rect(Rect2(x-21,y-6,42,3),Color(1,1,1,0.33))
