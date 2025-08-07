// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:MeshPreviewScene
// after:(Scene)
// include:(SceneCamera,InspectCamera)
// include:(SceneNode,SpinningMesh)
// include:(MeshGenerator,TextureGenerator)
// include:(MeshLoader,TextureLoader)
// include:(Shader,TextureShader,NormalTestShader,NormalTextureShader,NormalColorShader,UVTestShader)
// include:(ChessPiece)
// include:(v3setXYZ)
// include:(m4new,m4setScaleV3,m4setRotQ,quatNewDegXYZ,v3newXYZ)
// include:($Input)
// }

class MeshPreviewScene extends Scene
{
    constructor()
    {
        super();

        const inspectable = true;
        const spinning = false;

        if (inspectable) {
            this.sceneCamera = new InspectCamera();
            this.sceneCamera.zoom = 10.0;
        } else {
            this.sceneCamera = new SceneCamera();
            v3setXYZ(this.sceneCamera.pos, 0.0, 2.0, 5.0);
        }
        this.simRoot.add(this.sceneCamera);

        if (spinning) {
            this.previewNode = new SpinningMesh("PreviewNode"); 
        } else {
            this.previewNode = new SceneNode("PreviewNode");
        }
        this.worldRoot.add(this.previewNode); 

        this.previewNode.mesh = null;
        this.previewNode.texture = null;
        this.previewNode.shader = null;

        this.shaders = [];
        this.currentShader = 0;

        this.meshes = [];
        this.textures = [];
        this.currentMeshTexture = 0;

        $Bench.provideSubscenes(this.meshNames().concat(this.shaderNames()));

        if ($Input.deviceSupportsTouch()) {
            this.uxRoot.addChild(new MobileOverlay());
        }
    }

    load()
    {
        super.load();

        this.loadShaders();
        this.loadMeshTextures();
    }

    start()
    {
        super.start();

        this.changeMeshTexture(0);
        this.changeShader(0);
    }

    changeShader(n)
    {
        this.currentShader = (this.currentShader + n + this.shaders.length) % this.shaders.length;
        this.previewNode.shader = this.shaders[this.currentShader];
    }

    changeMeshTexture(n)
    {
        this.currentMeshTexture = (this.currentMeshTexture + n + this.meshes.length) 
                % this.meshes.length;
        this.previewNode.mesh = this.meshes[this.currentMeshTexture];
        this.previewNode.texture = this.textures[this.currentMeshTexture];
    }

    update(dt)
    {
        if ($Input.keysHit([$Input.CONSTANTS.K_RIGHT, $Input.CONSTANTS.K_D]))
        {
            this.changeMeshTexture(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_LEFT, $Input.CONSTANTS.K_A]))
        {
            this.changeMeshTexture(-1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_UP, $Input.CONSTANTS.K_W]))
        {
            this.changeShader(1);
        }
        if ($Input.keysHit([$Input.CONSTANTS.K_DOWN, $Input.CONSTANTS.K_S]))
        {
            this.changeShader(-1);
        }

        super.update(dt);
    }

    loadShaders()
    {
        let shaderList = [
            NormalTestShader,
            NormalTextureShader,
            NormalColorShader,
            UVTestShader,
            Shader,
            TextureShader,
        ];

        for (let shader of shaderList) {
            this.shaders.push(this.asset(Shader.create(shader)));
        }
    }

    loadMeshTextures()
    {
        let defaultTexture = TextureLoader.create("test.png");

        let meshTextureList = [
            [ChessPiece.kingMesh(), defaultTexture],
            [ChessPiece.queenMesh(), defaultTexture],
            [ChessPiece.bishopMesh(), defaultTexture],
            [ChessPiece.knightMesh(), defaultTexture],
            [ChessPiece.rookMesh(), defaultTexture],
            [ChessPiece.pawnMesh(), defaultTexture],
            [MeshLoader.create("tank.obj", { transform: this.tankTransform() }), TextureLoader.create("thick.png")],
            [MeshLoader.create("bullet.obj", { transform: this.bulletTransform() }), TextureLoader.create("thick.png")]
        ];

        for (let meshTexture of meshTextureList)
        {
            this.meshes.push(this.asset(meshTexture[0]));
            this.textures.push(this.asset(meshTexture[1]));
        }
    }

    tankTransform()
    {
        let transform = m4new();
        let transformRot = quatNewDegXYZ(0.0, -90.0, 0.0);
        m4setRotQ(transform, transformRot);
        return transform;
    }

    bulletTransform()
    {
        let transform = m4new();
        m4setScaleV3(transform, v3newXYZ(0.10, 0.10, 0.30));
        return transform;
    }

    meshNames()
    {
        return [
            "Chess King",
            "Chess Queen",
            "Chess Bishop",
            "Chess Knight",
            "Chess Rook",
            "Chess Pawn",
            "Cyber Tank",
            "Cyber Bullet"
        ];
    }

    shaderNames()
    {
        return [
            "Normal Test Shader",
            "Normal Texture Shader",
            "Normal Color Shader",
            "UV Test Shader",
            "Plain Color Shader",
            "Texture Shader"
        ];
    }

    subscene(subscene)
    {
        let meshIndex = this.meshNames().indexOf(subscene);
        let shaderIndex = this.shaderNames().indexOf(subscene);

        if (meshIndex >= 0) {
            this.changeMeshTexture(meshIndex - this.currentMeshTexture);
        }
        else if (shaderIndex >= 0) {
            this.changeShader(shaderIndex - this.currentShader);
        }
    }
}

// @end
