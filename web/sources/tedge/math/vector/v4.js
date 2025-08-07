// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:v4new
// after:()
// include:()
// }
function v4new()
{
// @if[CAREFUL]
    if (arguments.length !== 0)
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// @endif
    return new Float32Array(4);
}
// @end

// @build {
// function:v4newXYZW
// after:()
// include:()
// }
function v4newXYZW(x, y, z, w)
{
// @if[CAREFUL]
    if (arguments.length !== 4 || 
        isNaN(x) || isNaN(y) || isNaN(z) || isNaN(w))
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// @endif
    const result = new Float32Array(4);
    result[0] = x;
    result[1] = y;
    result[2] = z;
    result[3] = w;
    return result;
}
// @end

// @build {
// function:v4setXYZW
// after:()
// include:()
// }
function v4setXYZW(o, x, y, z, w)
{
// @if[CAREFUL]
    if (arguments.length !== 5 || 
        o.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z) || isNaN(w))
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = x;
    o[1] = y;
    o[2] = z;
    o[3] = w;
}
// @end

// @build {
// function:v4setV
// after:()
// include:()   
// }
function v4setV(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 4 ||
        v1.length !== 4)
    {
        console.log("v4: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0];
    o[1] = v1[1];
    o[2] = v1[2];
    o[3] = v1[3];
}
// @end

// @build {
// function:v4newRGBA
// after:(v4newXYZW)
// include:()
// }
const v4newRGBA = v4newXYZW;
// @end

// @build {
// function:v4setRGBA
// after:(v4setXYZW)
// include:()
// }
const v4setRGBA = v4setXYZW;
// @end
