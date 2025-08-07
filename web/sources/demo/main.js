// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// !last
// !alwaysInclude
// name:entrypoint 
// include:(openScene)
// include:($Bench,TimerNode)
// include:($Profiler)
// }

function startup() 
{
    new GameCanvas3D("game", document);

    openScene('loading');

    //$Profiler.addModule($Audio);
    //$Profiler.addModule($3D);
    ////$Profiler.addModule(vec3);
    ////$Profiler.addModule(vec3array);

    setTimeout(loop, 0);
}

function loop()
{
    $3D.tick();
    $3D.requestFrame(loop);
}

window.onload = startup;

// @end
