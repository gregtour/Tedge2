// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:CyberTeam    
// after:(v4newRGBA)
// include:($Noise)
// }

class CyberTeam
{
    static getColorForTeam(team)
    {
        return CyberTeam.TEAM_COLORS[team];
    }

    static getRandomTeam()
    {
        return $Noise.randint(0,CyberTeam.NUM_TEAMS-1);
    }
}
CyberTeam.NUM_TEAMS = 8;
CyberTeam.BOUNDARY_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.NEUTRAL_COLOR = v4newRGBA(0.0, 0.0, 1.0, 1.0);
CyberTeam.TEAM_COLORS = [
    v4newRGBA(1.0, 0.0, 0.0, 1.0),
    v4newRGBA(0.0, 1.0, 0.0, 1.0),
    v4newRGBA(0.0, 0.8, 1.0, 1.0),
    v4newRGBA(0.8, 0.0, 1.0, 1.0),
    v4newRGBA(1.0, 0.6, 0.0, 1.0),
    v4newRGBA(1.0, 1.0, 0.0, 1.0),
    v4newRGBA(1.0, 1.0, 1.0, 1.0),
    v4newRGBA(1.0, 0.0, 1.0, 1.0)
    //v4newRGBA(0.0, 0.0, 1.0, 1.0),
];

// @end
