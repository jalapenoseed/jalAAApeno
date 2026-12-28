-- ModuleScript for a custom movement controller with its own jump action.
local Jump = {}
Jump.__index = Jump

function Jump.new()
    local self = setmetatable({coyote = 0.100, buffer = 0.130}, Jump)
    self:reset()
    return self
end

function Jump:reset()
    self.floor, self.press, self.waitForAir = -1, -1, false
end

function Jump:step(now, grounded, pressed)
    if not grounded then self.waitForAir = false end
    if grounded and not self.waitForAir then self.floor = now end
    if pressed then self.press = now end
    if self.floor < 0 or self.press < 0 or now - self.floor >= self.coyote
        or now - self.press > self.buffer then return false end
    self.floor, self.press, self.waitForAir = -1, -1, true
    return true
end

function Jump:apply(humanoid, now, pressed, speed)
    local root = humanoid.RootPart
    if not root or root.Anchored or humanoid.Health <= 0 or humanoid.Sit then
        self:reset()
        return false
    end
    if not self:step(now, humanoid.FloorMaterial ~= Enum.Material.Air, pressed) then return false end
    root:ApplyImpulse(Vector3.new(0, (speed - root.AssemblyLinearVelocity.Y) * root.AssemblyMass, 0))
    return true
end

return Jump
