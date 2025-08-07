// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TextureGenerator
// after:()
// include:(props)
// include:(Texture)
// include:($Logger,$3D,$Cache)
// }

class TextureGenerator
{
    static create(generator, optParams)
    {
        let params = props(optParams, {
            name: generator.name,
            size: 512,//$3D.canvas2dSize,
            pixelFormat: $3D.gl.RGBA,
            filterMode: DEFAULT,
            wrap: true,
            nocache: false
        });

        let texture;

        if (!params.nocache)
        {
            texture = $Cache.fetch("texture", params.name);
            if (texture)
            {
                return texture;
            }
        }

        texture = TextureGenerator._generate(generator, params);

        if (!params.nocache)
        {
            return $Cache.place("texture", texture.name, texture);
        }
        else
        {
            return texture;
        }
    }

    // @private
    static _generate(generator, params)
    {
        let texture = new Texture(params.name, params.filterMode);
        texture.clampS = !params.wrap;
        texture.clampT = !params.wrap;

        // @if[DEVO]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Generating texture " + texture.name);
        }
        // @endif

        let SIZE = params.size | 0;
        texture.pixelFormat = params.pixelFormat;
        texture.image = $3D.context2d.createImageData(SIZE, SIZE);

        let data = texture.image.data;
        for (let y = 0; y < SIZE; y++) 
        {
            for (let x = 0; x < SIZE; x++) 
            {
                let color = generator(x / SIZE, y / SIZE);
                data[4*(x+y*SIZE)+0] = color[0];
                data[4*(x+y*SIZE)+1] = color[1];
                data[4*(x+y*SIZE)+2] = color[2];
                data[4*(x+y*SIZE)+3] = (color.length > 3 ? color[3] : 255);
            }
        }
        texture.buffer(texture.image);

        return texture;
    }
}

// @end
