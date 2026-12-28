extends RefCounted

var coyote := 0.100
var buffer := 0.130
var last_floor := -1.0
var last_press := -1.0
var wait_for_air := false

func reset() -> void:
    last_floor = -1.0
    last_press = -1.0
    wait_for_air = false

func step(now: float, grounded: bool, pressed: bool) -> bool:
    if not grounded:
        wait_for_air = false
    if grounded and not wait_for_air:
        last_floor = now
    if pressed:
        last_press = now
    if last_floor < 0 or last_press < 0 or now - last_floor >= coyote or now - last_press > buffer:
        return false
    last_floor = -1.0
    last_press = -1.0
    wait_for_air = true
    return true

func apply(body: CharacterBody3D, now: float, pressed: bool, speed := 5.1) -> bool:
    if not step(now, body.is_on_floor(), pressed):
        return false
    var up := body.up_direction.normalized()
    body.velocity += up * (speed - body.velocity.dot(up))
    return true
