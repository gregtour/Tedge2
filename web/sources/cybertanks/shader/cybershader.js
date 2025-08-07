// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:CyberTankShader
// after:(Shader)
// include:()
// }

// @constlink:CYBER_TANK_VERTEX_SHADER [objectshader.vertex.glsl]

// @constlink:CYBER_TANK_FRAGMENT_SHADER [objectshader.pixel.glsl]


class CyberTankShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = CYBER_TANK_VERTEX_SHADER;
        this.fragmentShaderSource = CYBER_TANK_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
    }
}

// @end

// @build {
// class:CyberArenaShader
// after:(Shader)
// include:()
// }

// @constlink:CYBER_ARENA_VERTEX_SHADER [arenashader.vertex.glsl]

// @constlink:CYBER_ARENA_FRAGMENT_SHADER [arenashader.pixel.glsl]


class CyberArenaShader extends Shader 
{
    constructor(name)
    {
        super(name);

        this.vertexShaderSource = CYBER_ARENA_VERTEX_SHADER;
        this.fragmentShaderSource = CYBER_ARENA_FRAGMENT_SHADER;

        this.addAttribute("uv", "aTexCoord");
        this.addAttribute("normal", "aNormal");

        this.addUniform("texture", "uSampler", "1i", 0);
        this.addUniform("pulse", "uPulse", "1f", 0.0);
    }
}

// @end

