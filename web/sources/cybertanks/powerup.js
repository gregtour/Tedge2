// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:PowerUp
// after:SceneNode
// include:()
// }

class PowerUp extends SceneNode
{
    constructor()
    {
        super();
    }
}
PowerUp.NONE = "none";
PowerUp.BOOST = "speed";
PowerUp.SHIELD = "shield";
PowerUp.RAPID = "rapid";
PowerUp.STEALTH = "ghost";
PowerUp.WALKER = "mech";
PowerUp.PLANE = "plane";

// @end
