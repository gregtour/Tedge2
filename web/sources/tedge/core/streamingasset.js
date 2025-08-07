// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:StreamingAsset
// after:()
// exports:()
// }

class StreamingAsset
{
    constructor(name)
    {
        this.name = name || this.constructor.name;
        this.isReady = false;
    }

    ready()
    {
        if (!this.isReady)
        {
            this.isReady = true;
        }
    }

    getProgress()
    {
        return (this.isReady ? 1.0 : 0.0);
    }
}

// @end
