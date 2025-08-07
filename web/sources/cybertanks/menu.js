// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:CyberMenuBackground
// after:(SceneNode)
// include:(CyberArenaShader)
// include:(v3setXYZ,v4setRGBA)
// }

class CyberMenuBackground extends SceneNode
{
    constructor()
    {
        super();

        //this.cube = new SceneNode("MenuCube");
        v3setXYZ(this.pos, 0.0, 0.0, -4.0);
        v3setXYZ(this.scale, 3.0, 3.0, 1.0);
        v4setRGBA(this.color, 0.0, 0.0, 1.0, 1.0);

        this.time = 0.0;
    }

    load()
    {
        this.mesh = MeshPrimitives.create(MeshPrimitives.CUBE);
        this.texture = TextureLoader.create("thin.png");
        this.shader = Shader.create(CyberArenaShader);

        this.scene.asset(this.mesh);
        this.scene.asset(this.texture);
        this.scene.asset(this.shader);
    }

    draw()
    {
        this.shader.uniforms.pulse.value = 0.25 + 0.35 * (1.0 + Math.sin(6.28 * this.scene.pulse));
        super.draw();
    }
}

// @end

// @build {
// class:CyberArenaMenuScene
// after:(Scene)
// include:(CyberMenuBackground)
// include:(TextNode)
// include:()
// }

class CyberArenaMenuScene extends Scene
{
    constructor()
    {
        super();

        this.pulse = 0.0;
        this.pulseSpeed = 0.20;

        this.title = new TextNode("Title");
        this.title.fontSize = 96;
        this.title.centerX = true;
        this.title.centerY = false;
        this.title.x = $3D.screenWidth / 2.0;
        this.title.y = 0.0;
        this.title.style = "#ffffff";
        this.title.strokeStyle = "#00ff00";
        this.title.lineWidth = 3;
        this.title.text = "CyberTanks"

        this.subtitle = new TextNode("Subtitle");
        this.subtitle.fontSize = 52;
        this.subtitle.centerX = true;
        this.subtitle.centerY = false;
        this.subtitle.x = $3D.screenWidth / 2.0;
        this.subtitle.y = this.title.y + 108;
        this.subtitle.style = "#ffffff";
        this.subtitle.strokeStyle = "#ff00ef";
        this.subtitle.lineWidth = 1;
        this.subtitle.text = "ARENA";

        this.worldRoot.addChild(new CyberMenuBackground());
        this.uxRoot.addChild(this.title);
        this.uxRoot.addChild(this.subtitle);
    }

    load()
    {
        super.load();
    }

    start()
    {
        super.start();
    }

    update(dt)
    {
        this.pulse += this.pulseSpeed * dt;
        super.update(dt);
    }
}

// @end
