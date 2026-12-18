extends RefCounted
## Level 1. The 9 V supply clips onto two strips of a fixed 3—R—7—LED—9 chain.
## Strip 0 means unplugged. Changing a setting takes effect at the next solve().

const SUPPLY := 9.0
const KNEE := 2.0
const DYNAMIC_OHMS := 10.0
const REVERSE_OHMS := 1.0e7
const MAX_WATTS := 0.25
const MAX_MA := 30.0

var ohms := 2200
var reversed := false
var red := 3
var blue := 9
var powered := false
var burnt := false
var scorched := false
var _trip: Dictionary = {}


func reset() -> void:
	ohms = 2200
	reversed = false
	red = 3
	blue = 9
	powered = false
	burnt = false
	scorched = false
	_trip.clear()


func solve() -> Dictionary:
	# Keep the meter frozen at the first damaging event until parts are replaced.
	if not _trip.is_empty():
		return _trip.duplicate()
	if not powered:
		return _reading("off")
	if red == blue and red != 0:
		return _reading("short") # The supply trips before either component conducts.
	if red not in [3, 7, 9] or blue not in [3, 7, 9]:
		return _reading("open")

	# Each pair of taps spans the resistor, the LED or both. A dangling arm
	# draws no current. The LED matches the web solver's piecewise linear model.
	if red != 9 and blue != 9:
		return _reading("open", 0.0, 0.0, SUPPLY * SUPPLY / ohms)

	var resistance := ohms if red == 3 or blue == 3 else 0
	var amps: float
	var volts: float
	var state: String
	if (red == 9) != reversed:
		amps = -SUPPLY / (resistance + REVERSE_OHMS)
		volts = amps * REVERSE_OHMS
		state = "reverse"
	else:
		amps = (SUPPLY - KNEE) / (resistance + DYNAMIC_OHMS)
		volts = KNEE + amps * DYNAMIC_OHMS
		state = "success" if amps >= 0.015 and amps <= 0.020 else "dim"
	return _reading(state, amps * 1000.0, volts, amps * amps * resistance)


func _reading(state: String, ma := 0.0, volts := 0.0, watts := 0.0) -> Dictionary:
	burnt = ma > MAX_MA
	scorched = watts > MAX_WATTS
	if burnt:
		state = "burnout"
	elif scorched:
		state = "hot"
	var result := {"state": state, "ma": ma, "volts": volts, "watts": watts}
	if burnt or scorched:
		_trip = result.duplicate()
	return result
