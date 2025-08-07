// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:FramebufferDemoScene
// after:(Scene)
// include:(DepthTextureShader)
// }

class FramebufferDemoScene extends Scene
{
    constructor()
    {
        super();

        this.sceneCamera = new SceneCamera();
        this.sceneCamera.pos[2] = 3.0;

        this.renderCamera = new SceneCamera();
        v3setXYZ(this.renderCamera.pos, 0.0, 0.0, 10.0);

        this.renderPerspectiveMtx = m4new();
        m4setPerspective(this.renderPerspectiveMtx,
            $3D.viewAngle, 
            1.0, 
            $3D.nearDist, 
            $3D.farDist);

        this.cube = new SpinningCube();
        v4setRGBA(this.cube.color, 0.5, 0.5, 0.8, 1.0);

        this.cube.texture = null;

        this.renderTargetWidth = 256;
        this.renderTargetHeight = 256;

        this.previewNode = new SceneNode("PreviewQuad");
        v3setXYZ(this.previewNode.pos, 0.0, 0.0, 0.5);

        this.previewNode.texture = null;

        this.simRoot.add(this.sceneCamera);
        this.simRoot.addChild(this.cube);
        this.simRoot.addChild(this.renderCamera);
        this.worldRoot.add(this.previewNode);
    }

    load()
    {
        this.auxFramebuffer = $3D.gl.createFramebuffer();

        this.renderColorTexture = this.createRenderTexture(
            $3D.gl.RGBA,
            $3D.gl.UNSIGNED_BYTE);

        this.renderDepthTexture = this.createRenderTexture(
            $3D.gl.DEPTH_COMPONENT,
            $3D.gl.UNSIGNED_SHORT);
            //$3D.gl.UNSIGNED_INT);
            //$3D.ext["WEBGL_depth_texture"].UNSIGNED_INT_24_8_WEBGL);

        this.cube.shader = this.asset(Shader.create(NormalColorShader));
        this.previewNode.mesh = this.asset(MeshPrimitives.create(MeshPrimitives.QUAD));
        //this.previewNode.shader = this.asset(Shader.create(TextureShader));
        this.previewNode.shader = this.asset(Shader.create(DepthTextureShader));

        super.load();
    }

    createRenderTexture(pixelFormat, dataType)
    {
        let renderTexture = new Texture();

        renderTexture.width = this.renderTargetWidth;
        renderTexture.height = this.renderTargetHeight;
        renderTexture.pixelFormat = pixelFormat;
        renderTexture.dataType = dataType;
        renderTexture.nearFilter = $3D.gl.LINEAR;
        renderTexture.farFilter = $3D.gl.LINEAR;
        renderTexture.clampS = true; 
        renderTexture.clampT = true;

        renderTexture.buffer(null);

        return renderTexture;
    }

    draw()
    {
        super.draw();
    }

    update(dt)
    {
        this.drawToRenderTexture();
        //this.previewNode.texture = this.renderColorTexture;
        this.previewNode.texture = this.renderDepthTexture;

        super.update(dt);
    }

    drawToRenderTexture()
    {
        $3D.setOrthoRendering(false);
        $3D.setDepthMask(true);
        $3D.setDepthTest(true);
        $3D.setBlendFunc(false);

        $3D.gl.bindFramebuffer(
            $3D.gl.FRAMEBUFFER, 
            this.auxFramebuffer);

        $3D.gl.framebufferTexture2D(
            $3D.gl.FRAMEBUFFER, 
            $3D.gl.COLOR_ATTACHMENT0,
            $3D.gl.TEXTURE_2D,
            this.renderColorTexture.glTexture,
            0);

        $3D.gl.framebufferTexture2D(
            $3D.gl.FRAMEBUFFER, 
            $3D.gl.DEPTH_ATTACHMENT,
            $3D.gl.TEXTURE_2D,
            this.renderDepthTexture.glTexture,
            0);
        
        $3D.gl.viewport(0, 0, this.renderTargetWidth, this.renderTargetHeight);
        $3D.gl.clear($3D.gl.COLOR_BUFFER_BIT | $3D.gl.DEPTH_BUFFER_BIT);

        m4setM4($3D.cameraViewMatrix, this.renderCamera.getMatrix());
        $3D.preferredPMatrix = this.renderPerspectiveMtx;

        this.cube.draw();

        // $3D.gl.bindFramebuffer(null);
    }
}

// @end
