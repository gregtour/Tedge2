// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TextureLoader
// after:()
// include:($Logger,$Cache,Texture)
// }

class TextureLoader
{
    static create(url, options)
    {
        let texture = $Cache.fetch("texture", url);
        if (texture)
        {
            return texture;
        }
        texture = TextureLoader._load(url, options);
        return $Cache.place("texture", texture.name, texture);
    }

    // @private
    static _load(url, options)
    {
        let texture = new Texture(url, options);

        // @if[DEVO]
        if ($Logger.VERBOSE)
        {
            $Logger.log("Loading texture " + texture.name);
        }
        // @endif

        texture.url = url;
        texture.image = new Image();
        texture.image.onload = TextureLoader._onload.bind(this, texture);
        texture.image.src = texture.url;

        return texture;
    }

    // @private
    static _onload(texture)
    {
        texture.buffer(texture.image);
    }
}

// @end
