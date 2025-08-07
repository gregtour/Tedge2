// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// !last
// !alwaysInclude
// name:main
// include:(TankArenaScene)
// }

// @if [TankArena]

function startup() 
{
    new GameCanvas3D("game", document);

    $3D.loadScene(TankArenaScene);

    setTimeout(loop, 0);
}

function loop()
{
    $3D.tick();
    $3D.requestFrame(loop);
}

window.onload = startup;

// @endif

// @end
