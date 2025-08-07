// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Texture
// after:(StreamingAsset)
// include:($Logger,$3D)
// }

class Texture extends StreamingAsset
{
    constructor(name, filterMode)
    {
        super(name);

        this.url = null;

        this.isBuffered = false;

        this.image = null;
        this.width = $3D.canvas2dSize;
        this.height = $3D.canvas2dSize;

        this.webglFlip = true;
        this.pixelFormat = $3D.gl.RGB; // or $3D.gl.RGBA
        this.dataType = $3D.gl.UNSIGNED_BYTE;
        this.nearFilter = filterMode || $3D.gl.LINEAR;
        this.farFilter = filterMode || $3D.gl.LINEAR;
        this.clampS = false;
        this.clampT = false;

        this.glTexture = $3D.gl.createTexture();
    }

    buffer(bitmap) 
    {
        this.update(bitmap);
        this.isBuffered = true;
        this.ready();
    }

    update(bitmap)
    {
        if (bitmap) 
        {
            this.width = bitmap.width;
            this.height = bitmap.height;
        }
        
        $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);
        $3D.gl.pixelStorei($3D.gl.UNPACK_FLIP_Y_WEBGL, this.webglFlip);

        if (bitmap) 
        {
            $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0, 
                this.pixelFormat, this.pixelFormat, 
                this.dataType, bitmap);
        }
        else
        {
            $3D.gl.texImage2D($3D.gl.TEXTURE_2D, 0,
                this.pixelFormat, this.width, this.height, 0, this.pixelFormat,
                this.dataType, null);
        }
        
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MAG_FILTER, this.nearFilter);
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_MIN_FILTER, this.farFilter);
        
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_S, 
            this.clampS ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);
        $3D.gl.texParameteri($3D.gl.TEXTURE_2D, $3D.gl.TEXTURE_WRAP_T, 
            this.clampT ? $3D.gl.CLAMP_TO_EDGE : $3D.gl.REPEAT);

        if (bitmap)
        {
            $3D.gl.generateMipmap($3D.gl.TEXTURE_2D);
            $3D.gl.flush();
        }
    }


    bind(index) 
    {
        let _index = index || 0;

        if (!this.isBuffered) 
        {
            $Logger.error("Texture is not buffered.");
            return -1;
        }

        if (_index === 0) {
            $3D.gl.activeTexture($3D.gl.TEXTURE0);
        } else if (_index === 1) {
            $3D.gl.activeTexture($3D.gl.TEXTURE1);
        } else if (_index === 2) {
            $3D.gl.activeTexture($3D.gl.TEXTURE2);
        } else if (_index === 3) {
            $3D.gl.activeTexture($3D.gl.TEXTURE3);
        }

        $3D.gl.bindTexture($3D.gl.TEXTURE_2D, this.glTexture);

        return _index;
    }

    unbind() { }
}

// @end
