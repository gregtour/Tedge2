// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TankArenaScene
// after:(Scene)
// include:(TankBase)
// include:(PlayerTank)
// include:(CyberCamera)
// include:(FreeAxisNoClipCamera)
// include:(BulletFactory)
// include:(MeshLoader,TextureLoader,TextureShader)
// include:(MobileOverlay)
// include:(v3setXYZ)
// }

class TankArenaScene extends Scene
{
    constructor()
    {
        super();

        this.pulse = 0.0;
        this.pulseSpeed = 0.2;

        this.arena = new TankBase();

        // let cyberTexture = TextureLoader.create("thick.png", $3D.gl.NEAREST);

        this.playerTank = new PlayerTank("Player1");
        v3setXYZ(this.playerTank.scale, 1.0, 1.0, 1.0);
        v3setXYZ(this.playerTank.pos, 0.0, TankBase.LEVEL_HEIGHT * (TankBase.NUM_FLOORS - 1) + 0.5, 0.0);

        this.bulletFactory = new BulletFactory();

        this.sceneCamera = new CyberCamera();
        this.sceneCamera.setTarget(this.playerTank, this.playerTank.hull, 12.0, -20.0, true);
        //this.sceneCamera = new InspectCamera();
        //this.sceneCamera = new FreeAxisNoClipCamera();

        this.worldRoot.addChild(this.arena);
        this.worldRoot.addChild(this.playerTank);
        this.worldRoot.addChild(this.bulletFactory);
        this.simRoot.addChild(this.sceneCamera);

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }

        // @if [DEVO]
        $Bench.provideSubscenes([
            "none",
            "plane",
            "mech",
            "speed",
            "rapid",
            "ghost",
            "shield"
        ])
        // @endif
    }

    // @if [DEVO]
    subscene(subscene)
    {
        this.playerTank.powerUp = subscene;
    }
    // @endif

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

    draw()
    {
        super.draw();
    }
}

// @end
