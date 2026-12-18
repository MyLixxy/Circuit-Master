extends Node3D
## Mesh utilities shared by the workbench and its instruments.
var finishes := {}
var shapes := {}

func material(hex: String, rough := 0.38, metal := 0.0) -> StandardMaterial3D:
	var key := [hex, rough, metal]
	if key not in finishes:
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(hex)
		m.roughness = rough
		m.metallic = metal
		finishes[key] = m
	return finishes[key]

func group(parent, pos := Vector3.ZERO) -> Node3D:
	var n := Node3D.new()
	parent.add_child(n)
	n.position = pos
	return n

func place(parent, shape, pos, finish) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	n.mesh = shape
	n.material_override = finish
	parent.add_child(n)
	n.position = pos
	return n

func box(parent, pos: Vector3, size: Vector3, finish, radius := 0.0) -> MeshInstance3D:
	var key := [size, radius]
	if key not in shapes:
		if radius > 0:
			shapes[key] = bevel(size * 0.5, radius)
		else:
			var cube := BoxMesh.new()
			cube.size = size
			shapes[key] = cube
	return place(parent, shapes[key], pos, finish)

# Project samples of each face onto a smaller cuboid, then offset along normals.
func bevel(extent: Vector3, radius: float) -> ArrayMesh:
	var inner := extent - Vector3.ONE * minf(radius, extent[extent.min_axis_index()] * 0.99)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var count := 0
	for axis in 3:
		var u := (axis + 1) % 3
		var v := (axis + 2) % 3
		for side in [-1, 1]:
			var first := count
			for i in 8:
				for j in 8:
					var p := Vector3.ZERO
					p[axis] = side * extent[axis]
					p[u] = sample_edge(i, extent[u], inner[u])
					p[v] = sample_edge(j, extent[v], inner[v]) * side
					var q := p.clamp(-inner, inner)
					var normal := (p - q).normalized()
					st.set_normal(normal)
					st.add_vertex(q + normal * (extent.x - inner.x))
					count += 1
					if i > 0 and j > 0:
						var k := first + i * 8 + j
						for index in [k-9,k-8,k,k,k-1,k-9]:
							st.add_index(index)
	return st.commit()

func sample_edge(i: int, outer: float, inner: float) -> float:
	if i > 3:
		return -sample_edge(7-i, outer, inner)
	return lerpf(-outer,-inner,i/3.0)

func post(parent, pos, radius: float, height: float, finish, top := -1.0) -> MeshInstance3D:
	var key := [radius, height, top]
	if key not in shapes:
		var shape := CylinderMesh.new()
		shape.radial_segments = 32
		shape.rings = 1
		shape.height = height
		shape.bottom_radius = radius
		shape.top_radius = radius if top < 0 else top
		shapes[key] = shape
	return place(parent, shapes[key], pos, finish)

func ball(parent, pos, radius, finish) -> MeshInstance3D:
	var mesh := SphereMesh.new()
	mesh.radius = radius
	mesh.height = radius * 2
	return place(parent,mesh,pos,finish)

func stamp(parent, pos, caption, size, ink := "26313c") -> Label3D:
	var l := Label3D.new()
	l.text = caption
	l.font_size = 80
	l.pixel_size = size / 60.0
	l.modulate = Color(ink)
	l.outline_size = 0
	l.rotation.x = -PI / 2
	l.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	l.alpha_cut = Label3D.ALPHA_CUT_OPAQUE_PREPASS
	parent.add_child(l)
	l.position = pos
	return l

# A continuous swept profile with a parallel-transported frame at the bends.
func tube(parent, path: Array, r: float, finish) -> MeshInstance3D:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var normal := Vector3.RIGHT
	var sides := 16
	for i in path.size():
		var tangent: Vector3 = (path[mini(i+1,path.size()-1)]-path[maxi(i-1,0)]).normalized()
		if absf(normal.dot(tangent)) > 0.99:
			normal = Vector3.UP if absf(tangent.y)<0.9 else Vector3.FORWARD
		normal = normal.slide(tangent).normalized()
		for j in sides:
			var n := normal.rotated(tangent,TAU*j/sides)
			st.set_normal(n)
			st.add_vertex(path[i]+n*r)
			if i > 0:
				var a := sides*i+j
				var b := sides*i+(j+1)%sides
				for index in [a-sides,a,b,b,b-sides,a-sides]:
					st.add_index(index)
	return place(parent,st.commit(),Vector3.ZERO,finish)

func arc(a: Vector3, b: Vector3, c: Vector3, d: Vector3, count := 24) -> Array:
	var path := []
	for j in count+1:
		path.append(a.bezier_interpolate(b,c,d,j/float(count)))
	return path

func shade(parent, pos, width, depth, opacity := 0.65, color := Color.BLACK):
	var m := StandardMaterial3D.new()
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	var tex := GradientTexture2D.new()
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5,0.5)
	tex.fill_to = Vector2(1,0.5)
	tex.gradient = Gradient.new()
	tex.gradient.colors = PackedColorArray([Color(color,opacity),Color(color,0.0)])
	m.albedo_texture = tex
	var quad := PlaneMesh.new()
	quad.size = Vector2(width,depth)
	var sh := place(parent,quad,pos,m)
	sh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return sh

# Identical sockets share one batch per finish.
func array_boxes(size: Vector3, positions: Array, finish):
	var shape := BoxMesh.new()
	shape.size = size
	var multi := MultiMesh.new()
	multi.transform_format = MultiMesh.TRANSFORM_3D
	multi.mesh = shape
	multi.instance_count = positions.size()
	for i in positions.size():
		multi.set_instance_transform(i,Transform3D(Basis.IDENTITY,positions[i]))
	var node := MultiMeshInstance3D.new()
	node.multimesh = multi
	node.material_override = finish
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)
