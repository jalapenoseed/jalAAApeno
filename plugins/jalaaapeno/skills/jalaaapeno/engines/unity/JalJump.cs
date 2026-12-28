// Own one instance per motor. Pass a pressed edge once per movement tick.
public sealed class JalJump
{
    public double Coyote = 0.100, Buffer = 0.130;
    double lastFloor = -1, lastPress = -1;
    bool waitForAir;

    public void Reset() { lastFloor = lastPress = -1; waitForAir = false; }

    public bool Step(double now, bool grounded, bool pressed)
    {
        if (!grounded) waitForAir = false;
        if (grounded && !waitForAir) lastFloor = now;
        if (pressed) lastPress = now;
        if (lastFloor < 0 || lastPress < 0 || now - lastFloor >= Coyote ||
            now - lastPress > Buffer) return false;
        lastFloor = lastPress = -1;
        waitForAir = true;
        return true;
    }

#if UNITY_5_3_OR_NEWER
    public bool Apply(UnityEngine.CharacterController motor, double now,
                      bool pressed, ref float verticalSpeed, float speed = 5.1f)
    {
        if (!Step(now, motor.isGrounded, pressed)) return false;
        verticalSpeed = speed;
        return true;
    }
#endif
}
