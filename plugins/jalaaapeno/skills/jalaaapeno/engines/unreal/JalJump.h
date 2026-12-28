#pragma once
#if defined(WITH_ENGINE) && WITH_ENGINE
#include "GameFramework/Character.h"
#include "GameFramework/CharacterMovementComponent.h"
#endif

// One per character. Use simulation seconds and a latched press edge.
struct FJalJump
{
    double Coyote = 0.100, Buffer = 0.130;
    double LastFloor = -1.0, LastPress = -1.0;
    bool WaitForAir = false;

    void Reset() { LastFloor = LastPress = -1.0; WaitForAir = false; }

    bool Step(double Now, bool Grounded, bool Pressed)
    {
        if (!Grounded) WaitForAir = false;
        if (Grounded && !WaitForAir) LastFloor = Now;
        if (Pressed) LastPress = Now;
        if (LastFloor < 0 || LastPress < 0 || Now - LastFloor >= Coyote ||
            Now - LastPress > Buffer) return false;
        LastFloor = LastPress = -1.0;
        WaitForAir = true;
        return true;
    }

#if defined(WITH_ENGINE) && WITH_ENGINE
    bool Apply(ACharacter& Hero, double Now, bool Pressed)
    {
        auto* Movement = Hero.GetCharacterMovement();
        if (!Movement || (!Movement->IsMovingOnGround() && !Movement->IsFalling()))
        {
            Reset();
            return false;
        }
        if (!Step(Now, Movement->IsMovingOnGround(), Pressed)) return false;
        // Launch once, retaining lateral velocity even after walking off a ledge.
        Hero.LaunchCharacter(FVector(0, 0, Movement->JumpZVelocity), false, true);
        return true;
    }
#endif
};
