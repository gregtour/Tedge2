// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:TimerNode
// after:(SceneNode)
// include:(EventEmitter)
// exports:()
// }

class TimerNode extends SceneNode
{
    constructor(name)
    {
        super(name);

        this.timeAcc = 0.0;
        this.interval = 1.0;
        this.timeEvent = new EventEmitter(this.name + ":timer");
    }

    update(dt)
    {
        this.timeAcc += dt;

        let fireCount = 0;
        while (this.timeAcc > this.interval) 
        {
            fireCount++;
            this.timeAcc -= this.interval;
        }

        if (fireCount > 0)
        {
            this.timeEvent.fire(fireCount);
        }

        super.update(dt);
    }
}

// @end
