// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TextNode
// after:(SceneNode)
// include:($3D)
// include:(MeshPrimitives,Texture)
// include:(TextureShader)
// }

class TextNode extends RectNode
{
    constructor(name)
    {
        super(name);

        this._text = "";
        this.style = "white";
        this.strokeStyle = undefined;
        this.font = "lucida console";
        this.fontSize = 32;
        this.lineWidth = 2;
        this.centerX = false;
        this.centerY = false;

        this.shader = Shader.create(TextureShader);
        this.texture = new Texture();
    }

    set text(text)
    {
        this.updateText(text);
    }

    updateText(text)
    {
        this._text = text;

        $3D.context2d.clearRect(0, 0, $3D.canvas2dSize, $3D.canvas2dSize);
        $3D.context2d.fillStyle = this.style;
        if (this.strokeStyle) 
        {
            $3D.context2d.strokeStyle = this.strokeStyle;
            $3D.context2d.lineWidth = this.lineWidth;
        }
        $3D.context2d.font = this.fontSize + "px " + this.font;
        $3D.context2d.textBaseline = (this.centerY ? "center": "top");
        $3D.context2d.textAlign = (this.centerX ? "center" : "left")

        let measure = $3D.context2d.measureText(this._text);
        
        let w = 32; let h = 32;
        while (w < measure.width) {
            w *= 2;
        }
        while (h < this.fontSize) {
            h *= 2;
        }
        if (w > $3D.canvas2dSize) { w = $3D.canvas2dSize; }
        if (h > $3D.canvas2dSize) { h = $3D.canvas2dSize; }

        let tx = this.centerX ? w/2 : 0;
        let ty = this.centerY ? h/2 : 0;
        $3D.context2d.fillText(this._text, tx, ty, w);
        if (this.strokeStyle) 
        {
            $3D.context2d.strokeText(this._text, tx, ty, w);
        }
        
        let bitmap = $3D.context2d.getImageData(0, 0, w, h);
        this.texture.buffer(bitmap);

        this.setSize(this.x + (this.centerX ? -0.5 * w : 0.0), 
                     this.y + (this.centerY ? -0.5 * h : 0.0), 
                     w, h);
    }

    draw()
    {
        if (this.mesh.isReady && this.texture.isReady && this.shader.isReady) 
        {
            $3D.setBlendFunc(true, $3D.gl.SRC_COLOR, $3D.gl.ONE_MINUS_SRC_COLOR);

            super.draw();

            $3D.setBlendFunc(true);
        }
    }
}

// @end
