// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:RectNode
// after:(SceneNode)
// include:($3D)
// include:(Shader,MeshPrimitives)
// include:(v3setXYZ,v4setRGBA)
// }

class RectNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.zOrder = NaN;

        this.shader = Shader.create(Shader);
        this.mesh = MeshPrimitives.create(MeshPrimitives.QUAD);

        this.x = 0.0;
        this.y = 0.0;
    }

    setColor(c)
    {
        v4setRGBA(this.color, c[0], c[1], c[2], c[3] || 1.0);
    }

    setSize(x, y, w, h, z)
    {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.zOrder = z || this.zOrder || 0.0;
        v3setXYZ(this.pos, x + (w - $3D.screenWidth)/2.0, - (y + (h - $3D.screenHeight)/2.0), this.zOrder);
        v3setXYZ(this.scale, w/2.0, h/2.0, 1.0);
        this.update(0);
    }
}

// @end
