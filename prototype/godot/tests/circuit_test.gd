extends SceneTree
## Run with godot --headless --script res://tests/circuit_test.gd

const Circuit := preload("res://circuit.gd")
var board := Circuit.new()
var failures := 0


func _initialize() -> void:
	_test_reference_readings()
	_test_jumper_paths()
	_test_all_settings()
	if failures == 0:
		print("Level 1 passed reference readings, damage, reset and all 1,014 powered settings.")
	quit(1 if failures else 0)


func _check(ok: bool, message: String) -> void:
	if not ok:
		failures += 1
		push_error(message)


func _expect(state: String, ma := 0.0, volts := 0.0, watts := 0.0) -> void:
	var reading := board.solve()
	_check(reading.state == state, "Expected %s: %s" % [state, reading])
	_check(absf(reading.ma - ma) < 5e-7, "Expected %s mA: %s" % [ma, reading])
	_check(absf(reading.volts - volts) < 5e-7, "Expected %s V: %s" % [volts, reading])
	_check(absf(reading.watts - watts) < 5e-9, "Expected %s W: %s" % [watts, reading])


func _test_reference_readings() -> void:
	# Numerical fixtures from the web game's tests/level.test.ts.
	_expect("off")
	board.powered = true
	_expect("dim", 3.167421, 2.031674, 0.02207162)
	board.ohms = 390
	_expect("success", 17.5, 2.175, 0.1194375)
	board.reversed = true
	_expect("reverse", -8.99965e-4, -8.999649, 3.15875e-10)
	board.reversed = false
	board.ohms = 100
	_expect("burnout", 63.636364, 2.636364, 0.40495868)
	_check(board.burnt and board.scorched, "Both parts should be damaged")
	board.powered = false
	board.ohms = 390
	_expect("burnout", 63.636364, 2.636364, 0.40495868)
	board.powered = true
	_expect("burnout", 63.636364, 2.636364, 0.40495868)
	board.reset()
	_expect("off")
	_check(not board.burnt and not board.scorched, "Reset should repair both parts")


func _test_jumper_paths() -> void:
	board.powered = true
	board.red = 0
	board.blue = 0
	_expect("open")
	board.red = 4
	board.blue = 9
	_expect("open")
	board.red = 9
	_expect("short")
	board.blue = 3
	_expect("reverse", -8.99802e-4, -8.998020, 1.78122e-9)
	board.reversed = true
	board.ohms = 390
	_expect("success", 17.5, 2.175, 0.1194375)
	board.blue = 7
	_expect("burnout", 700.0, 9.0)
	_check(board.burnt and not board.scorched, "The resistor was bypassed")
	board.reset()
	_check(board.red == 3 and board.blue == 9 and board.ohms == 2200 and not board.reversed,
		"Reset should restore startup wiring and resistance")
	board.blue = 7
	board.powered = true
	_expect("open", 0.0, 0.0, 81.0 / 2200.0)
	board.ohms = 100
	_expect("hot", 0.0, 0.0, 0.81)
	_check(board.scorched and not board.burnt, "The LED was bypassed")
	board.powered = false
	_expect("hot", 0.0, 0.0, 0.81)


func _test_all_settings() -> void:
	var counts := {}
	for red in range(13):
		for blue in range(13):
			for polarity in [true, false]:
				for ohms in [100, 390, 2200]:
					board.reset()
					board.red = red
					board.blue = blue
					board.reversed = polarity
					board.ohms = ohms
					_expect("off")
					board.powered = true
					var reading := board.solve()
					counts[reading.state] = counts.get(reading.state, 0) + 1
					var passes: bool = ohms == 390 and (
						[red, blue] == ([9, 3] if polarity else [3, 9]))
					_check((reading.state == "success") == passes, "Incorrect win condition")
					_check(reading == board.solve(), "Repeated solves should be stable")
	_check(counts == {
		"open": 914, "short": 72, "dim": 2, "success": 2,
		"reverse": 12, "hot": 4, "burnout": 8,
	}, "Unexpected outcome frequencies: %s" % counts)
