// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:ShadowMap
// }

class ShadowMap
{
    constructor()
    {
        this.size = $3D.canvas2dSize;
        this.casters = [];
        //this.lightPos = v3new();
        //this.lightOrientation
        this.lightMatrix = m4new();
        this.texture = new Texture();
    }

    addCaster(caster)
    {
        this.casters.push(caster);
    }

    generate()
    {
        if (!$3D.extensions["WEBGL_depth_texture"]) return;

    }

    getTexture()
    {
        return this.texture();
    }
}

// @end
