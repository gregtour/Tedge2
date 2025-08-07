// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TextureViewerScene
// after:(Scene)
// include:(SceneNode,SceneCamera)
// include:(MeshLoader)
// include:(MeshPrimitives)
// include:(TextureGenerator,TextureShader)
// include:(v3setXYZ)
// include:($Input,$Noise)
// }

// hex math
const SQRT_3_OVER_3 = Math.sqrt(3)/3.0;
const ONE_THIRD = 1.0/3.0;
const TWO_THIRDS = 2.0/3.0;

class TextureViewerScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;
        this.simRoot.add(this.sceneCamera);

        this.previewNode = new SceneNode("PreviewCube");
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);
        //MeshLoader.create("cube.obj");
        this.blendRoot.add(this.previewNode);

        this.textures = [];
        this.currentTexture = 0;

        $Bench.provideSubscenes(this.textureNames());
    }

    load()
    {
        super.load();

        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        this.previewNode.shader = this.asset(Shader.create(TextureShader));

        this.loadTextures();
    }

    start()
    {
        super.load();

        this.changeTexture(0);        
    }

    subscene(subscene)
    {
        let texIndex = this.textureNames().indexOf(subscene);
        if (texIndex >= 0) {
            this.changeTexture(texIndex - this.currentTexture);
        }
    }

    textureNames()
    {
        return [
            "CheckerBoard",
            "Marble CheckerBoard",
            "Grass",
            "Blanket",
            "Hazard Texture",
            "SFX Visualizer",
            "Hexagon Test",
            "Wood",
            "Crate",
            "Leaf",
            "Steel Grid",
            "Deep Purple",
            "Corrugated Steel",
            "Particle",
            "Mobile UI BG",
            "Mobile Joystick",
            "Mobile Button Unpressed",
            "Mobile Button Pressed"
        ];
    }

    loadTextures()
    {
        $Noise.setSeed(1);

        TextureViewerScene.perlin = $Noise.perlinSampler(20, 20, 7);

        let generators = [
            TextureViewerScene._CheckerBoard,
            TextureViewerScene._MarbleCheckerBoard,
            TextureViewerScene._Grass,
            TextureViewerScene._Blanket,
            TextureViewerScene._Hazard,
            TextureViewerScene._Visualizer,
            TextureViewerScene._Hexagon,
            TextureViewerScene._Wood,
            TextureViewerScene._Crate,
            TextureViewerScene._Leaf,
            TextureViewerScene._SteelGrid,
            TextureViewerScene._DeepPurple,
            TextureViewerScene._CorrugatedSteel,
            TextureViewerScene._Particle,
            TextureViewerScene._MobileControlsBackground,
            TextureViewerScene._MobileControlsYoke,
            TextureViewerScene._MobileControlsButtonA,
            TextureViewerScene._MobileControlsButtonB
        ];

        for (let generator of generators) {
            this.textures.push(this.asset(TextureGenerator.create(generator)));
        }
    }

    changeTexture(n)
    {
        this.currentTexture = (this.currentTexture + n + this.textures.length) 
                % this.textures.length;
        this.previewNode.texture = this.textures[this.currentTexture];
    }

    update(dt)
    {
        if ($Input.keysHit([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.changeTexture(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.changeTexture(-1);
        }

        super.update(dt);
    }

    static _CheckerBoard (x, y) 
    {
       let b = ((x * 16 | 0) ^ (y * 16 | 0)) & 0x1;
       return (b) ? [0, 0, 0] : [255, 255, 255];
    }

    static _MarbleCheckerBoard (x, y) {
       let b = ((x * 8 | 0) ^ (y * 8 | 0)) & 0x1;
       let g = $Noise.randint(0, 10);
       let gg = g * g;
       return (b) ? [g, g, g] : [255 - gg, 255 - gg, 255 - gg];
    }

    static _Grass (x, y) {
        let c = 10 * TextureViewerScene.perlin(50 * (x + y), 10 * (x - y));
        let g = 110 + c;
        return [g, g, g];
    }

    static _Blanket (x, y) {
        let c = 20 * Math.sin(x * 32.0) * Math.cos(y * 32.0);
        let g = 150 + c;
        return [0.7 * g, 0.8 * g, 1.0 * g];
    }

    static _Hazard (x, y) 
    {
        x *= 128; y *= 128;
        var c = ((128+x-y)%64 < 32) ? 1 : 0;
        var color = [];
        color[0] = 128 - c * 128 + $Noise.random(48);
        color[1] = 128 - c * 128 + $Noise.random(48);
        color[2] = 0;
        return color;
    }

    static _Visualizer (x, y) {
        let g = Math.cos(2 * x * 6.28) * Math.sin(2 * y * 6.28);
        g = 255 * (0.5 + g * 0.5);
        return [g, g, g];
    }

    static _Hexagon (x, y) {
        const S = 24.0 / 3.5;
        let xs = (S * x);
        let ys = (S * y);
        let q_frac = (SQRT_3_OVER_3 * xs - ONE_THIRD * ys);
        let r_frac = (TWO_THIRDS * ys);

        // rounding:
        let s_frac = -q_frac - r_frac;
        let q = Math.round(q_frac);
        let r = Math.round(r_frac);
        let s = Math.round(s_frac);
        let q_diff = Math.abs(q - q_frac);
        let r_diff = Math.abs(r - r_frac);
        let s_diff = Math.abs(s - s_frac);
        if (q_diff > r_diff && q_diff > s_diff)
        {
            q = -r - s;
        }
        else if (r_diff > s_diff)
        {
            r = -q - s;
        }
        else
        {
            s = -q - r;
        }

        // \rounding

        let c = (16 + 2 * q + r) % 4;

        let g = $Noise.randint(0, 10);
        let gg = g * g;
        return [[gg, gg, gg], [255 - gg, 255 - gg, 255 - gg], [128 + gg, 128 - gg, 128 + g], [94 - gg, 196 + g, 128 + gg]][c];
    }

    static _Wood (y, x) {
        let c = (Math.floor(Math.abs((x-0.2)*(y-0.4)*128))%3);
        c += (Math.floor(Math.abs((x-0.7)*(y-0.6)*128))%2);
        c += (Math.floor(Math.abs((x-0.1)*(y-0.9)*128))%3);
        c += (Math.floor(Math.abs((x-0.5)*(y-0.2)*128))%4);
        c += (Math.floor(Math.abs((x-0)*(y-1.0)*128))%3);
        c += (Math.floor(Math.abs((x-0.8)*(y-0.05)*128))%3);
        let color = [];
        color[0] = 192 - c * 32 + Math.random() * 20;
        color[1] = 128 - c * 32 + Math.random() * 20;
        color[2] = 96 - c * 32 + Math.random() * 20;
        return color;
    }

    static _Crate (x, y) {
        x *= 128; y *= 128;
        let c = (x < 10 || x > 117 || y < 10 || y > 117 ||
                Math.abs(x-y+256) < 7 || Math.abs(128-x-y) < 7) ? 1 : 0;
        let color = [];
        color[0] = 128 - c * 32 + Math.random() * 20;
        color[1] = 96 - c * 32 + Math.random() * 20;
        color[2] = 64 - c * 32 + Math.random() * 20;
        return color;
    }

    static _Leaf (x, y) {
        let c = Math.sin(x*y*2*Math.PI) * Math.sin(x/(y+0.1)*4*Math.PI) > 0.3 ? 194 + Math.random() * 64 : 0;
        return [Math.random()*64, c, Math.random()*128, c > 0 ? 255 : 0];
    }

    static _SteelGrid (x, y) {
        x *= 128; 
        y *= 128;
        let color = (x < 5 || x > 122 || y < 5 || y > 122 ||
                Math.abs(x-y) < 4 || Math.abs(128-x-y) < 4) ? 1 : 0;
        color = 100 - color * 96 + Math.random() * 20;
        return [color, color, color];
    }

    static _DeepPurple (x, y) {
        return [x*x*60 + y*x*45, y/(x+0.1), 255*x*y];
    }

    static _CorrugatedSteel (x, y) {
        let xx = x * 20 + y * 20; 
        let yy = 20 + y * 20 - x * 20;
        let c = ((xx ^ yy)%2) * 64;
        xx -= Math.floor(xx); 
        yy -= Math.floor(yy);
        if (xx < 0.2 || yy < 0.2) 
            c += 96;
        c += 32 + (Math.sin(x*62) + Math.sin(x*31)) * 64;
        return [c, c, c * 1.3];
    }

    static _Particle (x, y) {
        let c = Math.max(Math.sin(x*Math.PI) * Math.sin(y*Math.PI) - 0.2, 0) * 256;
        return [c, c, c, c];
    }

    static _MobileControlsBackground(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (255 * d2 * 4) | 0;
            return [200, 200, 200, a];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static _MobileControlsYoke(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a1 = 255 * d2 * 4 | 0;
            let a2 = 255 * (1.0 - d2) | 0;
            let a = Math.max(a1, a2);
            return [a, a, a, 255];
        } else {
            return [0, 0, 0, 0];
        }
    }

    static _MobileControlsButtonA(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 128 + a * (cx + cy + cx * cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }

    static _MobileControlsButtonB(x, y) {
        let cx = x - 0.5; let cy = y - 0.5;
        let d2 = cx * cx + cy * cy;
        if (d2 < 0.25) {
            let a = (0.9 * 255 * d2 * 4) | 0;
            let g = 64 + a * (-cx * cy - cx - cy) | 0;
            g = Math.max(Math.min(g, 255), 0);
            return [g, g, g, 200];
        } else {
            return [128, 128, 128, 0];
        }
    }
}


// @end
