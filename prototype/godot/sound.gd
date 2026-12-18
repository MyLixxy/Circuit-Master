extends Node

# Short damped transients and tuned partials. No stream or recording dependency.
var bank := {}
var players := []
var cursor := 0

func _ready():
	for i in 4:
		var player := AudioStreamPlayer.new()
		add_child(player)
		players.append(player)
	bank.click = synth([830,1375],0.07,0.42)
	bank.switch = synth([235,464],0.13,0.65)
	bank.fault = synth([104,112,197],0.41,0.85)
	bank.pass_note = synth([659,988,1319],0.72,0.015)

func synth(notes, duration, grit):
	var wave := AudioStreamWAV.new()
	wave.format = AudioStreamWAV.FORMAT_16_BITS
	wave.mix_rate = 22050
	var data := PackedByteArray()
	var count := int(duration*wave.mix_rate)
	data.resize(count*2)
	for i in count:
		var t := i/float(wave.mix_rate)
		var value := 0.0
		for n in notes.size():
			var dt: float = maxf(0,t-n*duration*0.116)
			value += sin(TAU*notes[n]*dt)*exp(-6.0*dt/duration)
		value += grit*randf_range(-1,1)*exp(-t*128)
		data.encode_s16(i*2,int(8000*value*minf(t*2500,1.0)))
	wave.data = data
	return wave

func play(key):
	var player = players[cursor]
	player.stream = bank[key]
	player.play()
	cursor = (cursor+1)%players.size()
