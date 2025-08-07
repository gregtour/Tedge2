// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:NetLogic
// after:($Logger)
// include:($Event)
// exports:($Net)
// }

class NetLogic
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Net)
        {
            $Logger.error("Oh no, creating duplicate singleton module for NetLogic.");
        }
        // @endif

        $Net = this;

        $Net.connected = false;
        $Net.clientId = -1;
        $Net.timeSync = 0.0;
        $Net.tickRate = 30.0;
        $Net.tickInterval = 1.0 / $Net.tickRate;
        $Net.ticker = 0.0;

        $Net.inEvents = [];
        $Net.outEvents = [];
        $Net.outDedupeIndex = {};
    }

    connect(addr)
    {
        $Net.connected = true;
    }

    send(netEvent, dedupeKey)
    {
        netEvent.time = $3D.curTimestep + $Net.timeSync;
        if (dedupeKey)
        {
            let dedupeIndex = $Net.outDedupeIndex[dedupeKey] || $Net.outEvents.length;
            $Net.outEvents[dedupeIndex] = netEvent;
            $Net.outDedupeIndex[dedupeKey] = dedupeIndex;
        }
        else
        {
            $Net.outEvents.push(netEvent);
        }
    }

    _recv(netEvent)
    {
        netEvent.time -= $Net.timeSync;
        netEvent.dt = Math.max(netEvent.time - $3D.curTimestep, 0.0);
    }

    tick(dt)
    {
        $Net.ticker += dt;

        if ($Net.ticker > $Net.tickInterval) 
        {
            $Net.ticker -= $Net.tickInterval;
            $Net._sendBatch();
        }

        $Net._recvBatch();
    }

    _sendBatch()
    {
        if ($Net.connected)
        {
            let packet = 
            {
                client: $Net.clientId,
                timeSync: $Net.timeSync,
                events: $Net.outEvents
            };

            $Net.socket.send(packet);
        }

        $Net.outEvents = [];
        $Net.outDedupeIndex = {};
    }

    _recvBatch(netEvent)
    {
        for (let netEvent of $Net.inEvents) 
        {
            $Logger.info("Received net event: " + JSON.stringify(netEvent));
            $Net._dispatch(netEvent);
        }

        $Net.inEvents = [];
    }
}

new NetLogic();

// @end
