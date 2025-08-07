// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:ChessBoard
// after:(Scene)
// include:(SceneNode)
// include:(MeshPrimitives)
// include:(TextureGenerator)
// incldue:(TextureShader)
// include:($Noise)
// include:(v3setXYZ)
// include:(quatSetDegX)
// }

class ChessBoard extends SceneNode
{
    constructor()
    {
        super("ChessBoard");

        v3setXYZ(this.scale, 8.0, 8.0, 1.0);
        quatSetDegX(this.rot, -90.0);
        //quatSetDegXYZ(this.rot, -90.0, 0.0, 0.0);
    }

    load()
    {
        $Noise.setSeed(1);

        this.texture = this.scene.asset(TextureGenerator.create(function (x, y) {
           let b = ((x * 8 | 0) ^ (y * 8 | 0)) & 0x1;
           let g = $Noise.randint(0, 10);
           let gg = g * g;
           return (b) ? [g, g, g] : [255 - gg, 255 - gg, 255 - gg];
        }));

        this.mesh = this.scene.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        
        this.shader = this.scene.asset(Shader.create(TextureShader));
    }
}

// @end
