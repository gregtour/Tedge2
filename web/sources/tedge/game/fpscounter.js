// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:FPSCounter
// after:(TextNode)
// include:(TimerNode)
// include:($Event)
// }

class FPSCounter extends TextNode
{
    constructor()
    {
        super("FPSCounter");

        this.dts = [];

        this.timer = new TimerNode("FPSTimer");
        this.timer.interval = 0.334;
        this.timer.timeEvent.addListener(this.counter.bind(this));
        this.addChild(this.timer);

        this.setSize(20, 20, 32, 32);
        this.updateText("FPS");

        $Event.subscribe("RESIZE", this, this.updatePosition.bind(this));
    }

    updatePosition()
    {
        this.setSize(20, 20, 32, 32);
    }

    counter()
    {
        let averageDt = 0;
        let averageFPS = 0;
        let maxDt = 0;
        let minFPS = 30;

        for (let dt of this.dts) {
            averageDt += dt;
            if (dt > maxDt) {
                maxDt = dt;
            }
        }
        if (this.dts.length > 0) {
            averageDt = (averageDt / this.dts.length) | 0;
            averageFPS = (1000.0 / averageDt) | 0;
            minFPS = (1000.0 / maxDt) | 0;
        }

        if (minFPS > 15) 
        {
            v4setRGBA(this.color, 0.8, 1.0, 0.8, 1.0);
        }
        else 
        {
            v4setRGBA(this.color, 1.0, 0.8, 0.8, 1.0);
        }

        this.updateText(averageFPS + " FPS");

        this.dts = [];
    }

    update(dt)
    {
        this.dts.push(1000.0 * dt);

        super.update(dt);
    }

    draw()
    {
        super.draw();
    }
}

// @end
