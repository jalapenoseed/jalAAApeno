extends SceneTree

var assist = preload("res://jal_jump.gd").new()
var body := CharacterBody3D.new()
var ticks := 0
var jumped := false

func box(parent: CollisionObject3D, size: Vector3) -> void:
    var collision := CollisionShape3D.new()
    var shape := BoxShape3D.new()
    shape.size = size
    collision.shape = shape
    parent.add_child(collision)
    root.add_child(parent)

func _initialize() -> void:
    var floor_body := StaticBody3D.new()
    floor_body.position.y = -0.5
    box(floor_body, Vector3(8, 1, 8))
    body.position.y = 0.52
    box(body, Vector3.ONE)

func _physics_process(dt: float) -> bool:
    ticks += 1
    if ticks > 80:
        push_error("Godot failed to complete landing and jump")
        quit(1)
        return true
    body.velocity.y -= 15.5 * dt
    var fired: bool = assist.apply(body, ticks * dt, ticks == 1)
    if fired:
        if jumped or not body.is_on_floor() or not is_equal_approx(body.velocity.y, 5.1):
            push_error("Launch did not match ground contact")
            quit(1)
            return true
        jumped = true
    body.move_and_slide()
    if jumped and body.position.y > 0.65:
        print("PASS Godot buffered landing and takeoff")
        quit(0)
        return true
    return false
