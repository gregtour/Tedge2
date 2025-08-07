// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameLogger
// after:()
// include:()
// exports:($Logger)
// }

class GameLogger 
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Logger)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameLogger.");
        }
        // @endif

        $Logger = this;

        // @if[SUPER_VERBOSE]
        $Logger.VERBOSE = true;
        // @endif
    }

    alert(text)
    {
        console.error("Alert: " + text);
        alert(text);

        // @if[DEVO]
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Info: " + text]});
        }
        // @endif
    }

    info(text)
    {
        $Logger.log(text);
    }

    log(text) 
    {
        console.log(text);

        // @if[DEVO]
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Info: " + text]});
        }
        // @endif
    }

    warn(text) 
    {
        console.warn(text);

        // @if[DEVO]
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Warning: " + text]});
        }
        // @endif
    }

    error(text)
    {
        console.error(text);

        // @if[DEVO]
        if (parent) 
        {
            parent.postMessage({mtype: "log", args: ["Error: " + text]});
        }
        // @endif
    }
}

new GameLogger();

// @end
