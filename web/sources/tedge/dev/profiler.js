// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:GameProfiler
// after:($Logger)
// include:()
// exports:($Profiler)
// }

class GameProfiler
{
    constructor()
    {
        // @if[CAREFUL]
        if ($Profiler)
        {
            $Logger.error("Oh no, creating duplicate singleton module for GameProfiler.");
        }
        // @endif

        $Profiler = this;

        $Profiler.callstack = [];
        $Profiler.samples = {};
    }

    addModule(mod)
    {
        //debugger;
        if (mod === $Logger) 
        {
            $Logger.info("Cannot profile logger.");
            return;
        }
        for (let key of Object.getOwnPropertyNames(mod.constructor.prototype))
        {
            let element = mod[key];
            if (typeof element === "function" && key !== "constructor")
            {
                if (element.profiled) 
                {
                    $Logger.info("Function is already profiled.");
                }
                else
                {
                    mod[key] = $Profiler.createStub(mod, element);
                }
            }
        }
        /*
        for (let key in mod)
        {
            let element = mod[key];
            if (typeof element === "function")
            {
                if (element.profiled) 
                {
                    $Logger.info("Function is already profiled.");
                }
                else
                {
                    mod[key] = $Profiler.createStub(mod, element);
                }
            }
        }
        */
    }

    createStub(mod, func)
    {
        let modName = mod.constructor.name;
        let funcName = func.name;
        let profileKey = modName + ":" + funcName;

        $Logger.info("Creating profiler stub for " + profileKey);

        $Profiler.samples[profileKey] = 
        {
            count: 0,
            time: 0.0
        };

        let stub = function ()
        {
            let st = performance.now();
            let result = func.apply(this, arguments);
            let et = performance.now();

            $Profiler.samples[profileKey].count++;
            $Profiler.samples[profileKey].time += (et - st);
            return result;
        };
        return stub;
    }
}
new GameProfiler();

// @end
