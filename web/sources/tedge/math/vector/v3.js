// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:v3new
// after:()
// include:()
// }
function v3new()
{
// @if[CAREFUL]
    if (arguments.length !== 0)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return new Float32Array(3);
}
// @end

// @build {
// function:va3new
// after:()
// include:()
// }
function va3new(count)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(count))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return new Float32Array(3 * count);
}
// @end

// @build {
// function:v3newXYZ
// after:()
// include:()
// }
function v3newXYZ(x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const result = new Float32Array(3);
    result[0] = x;
    result[1] = y;
    result[2] = z;
    return result;
}
// @end

// @build {
// function:v3newV
// after:()
// include:()
// }
function v3newV(v1)
{
// @if[CAREFUL]
    if (arguments.length !== 1 || v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return new Float32Array(v1);
}
// @end

// @build {
// function:v3setXYZ
// after:()
// include:()
// }
function v3setXYZ(o, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 || 
        o.length !== 3 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = x;
    o[1] = y;
    o[2] = z;
}
// @end

// @build {
// function:v3setV
// after:()
// include:()
// }
function v3setV(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0];
    o[1] = v1[1];
    o[2] = v1[2];
}
// @end

// @build {
// function:v3setVA
// after:()
// include:()   
// }
function v3setVA(o, va, voffs)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        typeof va !== "object" ||
        isNaN(voffs) ||
        (voffs + 3) > va.length)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = va[voffs];
    o[1] = va[voffs+1];
    o[2] = va[voffs+2];
}
// @end

// @build {
// function:va3setV
// after:()
// include:()   
// }
function va3setV(va, voffs, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        typeof va !== "object" ||
        isNaN(voffs) ||
        (voffs + 3) > va.length ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    va[voffs] = v1[0];
    va[voffs+1] = v1[1];
    va[voffs+2] = v1[2];
}
// @end

// @build {
// function:v3minV
// after:()
// include:()
// }
function v3minV(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    if (v1[0] < o[0]) o[0] = v1[0];
    if (v1[1] < o[1]) o[1] = v1[1];
    if (v1[2] < o[2]) o[2] = v1[2];
}
// @end

// @build {
// function:v3maxV
// after:()
// include:()
// }
function v3maxV(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    if (v1[0] > o[0]) o[0] = v1[0];
    if (v1[1] > o[1]) o[1] = v1[1];
    if (v1[2] > o[2]) o[2] = v1[2];
}
// @end

// @build {
// function:v3eqMin
// after:()
// include:()
// }
function v3eqMin(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = Math.min(v1[0], v2[0]);
    o[1] = Math.min(v1[1], v2[1]);
    o[2] = Math.min(v1[2], v2[2]);
}
// @end

// @build {
// function:v3eqMax
// after:()
// include:()
// }
function v3eqMax(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = Math.max(v1[0], v2[0]);
    o[1] = Math.max(v1[1], v2[1]);
    o[2] = Math.max(v1[2], v2[2]);
}
// @end

// @build {
// function:va3getMinMax
// after:()
// include:(v3new)
// include:(v3setVA)
// include:(v3minV)
// include:(v3maxV)
// }
function va3getMinMax(va, min, max)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        typeof va !== "object" ||
        min.length !== 3 ||
        max.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const v = v3new();
    v3setVA(min, va, 0);
    v3setVA(max, va, 0);
    for (let vi3 = 3; vi3 < va.length; vi3 += 3)
    {
        v3setVA(v, va, vi3);
        v3minV(min, v);
        v3maxV(max, v);
    }
}
// @end

// @build {
// function:v3add
// after:()
// include:()
// }
function v3add(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] += v1[0];
    o[1] += v1[1];
    o[2] += v1[2];
}
// @end

// @build {
// function:v3sub
// after:()
// include:()
// }
function v3sub(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] -= v1[0];
    o[1] -= v1[1];
    o[2] -= v1[2];
}
// @end

// @build {
// function:v3addScaled
// after:()
// include:()
// }
function v3addScaled(o, v1, s)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] += v1[0] * s;
    o[1] += v1[1] * s;
    o[2] += v1[2] * s;
}
// @end

// @build {
// function:v3eqAdd
// after:()
// include:()
// }
function v3eqAdd(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0] + v2[0];
    o[1] = v1[1] + v2[1];
    o[2] = v1[2] + v2[2];
}
// @end

// @build {
// function:v3eqSub
// after:()
// include:()
// }
function v3eqSub(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0] - v2[0];
    o[1] = v1[1] - v2[1];
    o[2] = v1[2] - v2[2];
}
// @end

// @build {
// function:v3eqAddScaled
// after:()
// include:()
// }
function v3eqAddScaled(o, v1, v2, s)
{
// @if[CAREFUL]
    if (arguments.length !== 4 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0] + v2[0] * s;
    o[1] = v1[1] + v2[1] * s;
    o[2] = v1[2] + v2[2] * s;
}
// @end

// @build {
// function:v3scale
// after:()
// include:()
// }
function v3scale(o, s)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] *= s;
    o[1] *= s;
    o[2] *= s;
}
// @end

// @build {
// function:v3multiply
// after:()
// include:()
// }
function v3multiply(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] *= v1[0];
    o[1] *= v1[1];
    o[2] *= v1[2];
}
// @end

// @build {
// function:v3eqScaled
// after:()
// include:()
// }
function v3eqScaled(o, v1, s)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        isNaN(s))
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0] * s;
    o[1] = v1[1] * s;
    o[2] = v1[2] * s;
}
// @end

// @build {
// function:v3eqMultiply
// after:()
// include:()
// }
function v3eqMultiply(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[0] * v2[0];
    o[1] = v1[1] * v2[1];
    o[2] = v1[2] * v2[2];
}
// @end

// @build {
// function:v3dot
// after:()
// include:()
// }
function v3dot(v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 2 || 
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]);
}
// @end

// @build {
// function:v3eqCross
// after:()
// include:()
// }
function v3eqCross(o, v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 || 
        o.length !== 3 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = v1[1] * v2[2] - v1[2] * v2[1];
    o[1] = v1[2] * v2[0] - v1[0] * v2[2];
    o[2] = v1[0] * v2[1] - v1[1] * v2[0];
}
// @end

// @build {
// function:v3distSqr
// after:()
// include:()
// }
function v3distSqr(v1, v2)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        v1.length !== 3 ||
        v2.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const dx = v1[0] - v2[0];
    const dy = v1[1] - v2[1];
    const dz = v1[2] - v2[2];
    return (dx * dx + dy * dy + dz * dz);
}
// @end

// @build {
// function:v3len2
// after:()
// include:()
// }
function v3len2(v1)
{
// @if[CAREFUL]
    if (arguments.length !== 1 || 
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return (v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2]);
}
// @end

// @build {
// function:v3len
// after:()
// include:()
// }
function v3len(v1)
{
// @if[CAREFUL]
    if (arguments.length !== 1 || 
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    return Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2]);
}
// @end

// @build {
// function:v3norm
// after:()
// include:()
// }
function v3norm(o)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        o.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const len2 = o[0] * o[0] + o[1] * o[1] + o[2] * o[2];
    const len = Math.sqrt(len2);
    const invLen = 1.0 / (len + 1e-7);
    o[0] *= invLen;
    o[1] *= invLen;
    o[2] *= invLen;
    return len;
}
// @end

// @build {
// function:v3eqNorm
// after:()
// include:()
// }
function v3eqNorm(o, v1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 3 ||
        v1.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const len2 = v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2];
    const len = Math.sqrt(len2);
    const invLen = 1.0 / (len + 1e-7);
    o[0] = v1[0] * invLen;
    o[1] = v1[1] * invLen;
    o[2] = v1[2] * invLen;
    return len;
}
// @end

// @build {
// function:v3eqTransformM3
// after:()
// include:()
// }
function v3eqTransformM3(o, v1, m3)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        o.length !== 3 ||
        m3.length !== 9)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const vx = v1[0];
    const vy = v1[1];
    const vz = v1[2];
    o[0] = vx * m3[0] + vy * m3[3] + vz * m3[6];
    o[1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
    o[2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
}
// @end

// @build {
// function:v3eqTransformM3Pos
// after:()
// include:()
// }
function v3eqTransformM3Pos(o, v1, m3, p)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        o.length !== 3 ||
        v1.length !== 3 ||
        m3.length !== 9 ||
        p.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const vx = v1[0];
    const vy = v1[1];
    const vz = v1[2];
    o[0] = vx * m3[0] + vy * m3[3] + vz * m3[6] + p[0];
    o[1] = vx * m3[1] + vy * m3[4] + vz * m3[7] + p[1];
    o[2] = vx * m3[2] + vy * m3[5] + vz * m3[8] + p[2];
}
// @end

// @build {
// function:v3eqTransformM4
// after:()
// include:()
// }
function v3eqTransformM4(o, v1, m4)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        o.length !== 3 ||
        v1.length !== 3 ||
        m4.length !== 16)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    const vx = v1[0];
    const vy = v1[1];
    const vz = v1[2];
    o[0] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
    o[1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
    o[2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
}
// @end

// @build {
// function:va3transformM3
// after:()
// include:()
// }
function va3transformM3(va, m3)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        typeof va !== "object" ||
        m3.length !== 9)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    for (let vi3 = 0; vi3 < va.length; vi3 += 3)
    {
        const vx = va[vi3];
        const vy = va[vi3+1];
        const vz = va[vi3+2];
        va[vi3] = vx * m3[0] + vy * m3[3] + vz * m3[6];
        va[vi3+1] = vx * m3[1] + vy * m3[4] + vz * m3[7];
        va[vi3+2] = vx * m3[2] + vy * m3[5] + vz * m3[8];
    }
}
// @end

// @build {
// function:va3transformM3P
// after:()
// include:()
// }
function va3transformM3P(va, m3, p)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        typeof va !== "object" ||
        m3.length !== 9 ||
        p.length !== 3)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    for (let vi3 = 0; vi3 < va.length; vi3 += 3)
    {
        const vx = va[vi3];
        const vy = va[vi3+1];
        const vz = va[vi3+2];
        va[vi3] = vx * m3[0] + vy * m3[3] + vz * m3[6] + p[0];
        va[vi3+1] = vx * m3[1] + vy * m3[4] + vz * m3[7] + p[1];
        va[vi3+2] = vx * m3[2] + vy * m3[5] + vz * m3[8] + p[2];
    }
}
// @end

// @build {
// function:va3transformM4
// after:()
// include:()
// }
function va3transformM4(va, m4)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        typeof va !== "object" ||
        m4.length !== 16)
    {
        console.log("v3: Illegal arguments.");
        debugger;
    }
// @endif
    for (let vi3 = 0; vi3 < va.length; vi3 += 3)
    {
        const vx = va[vi3];
        const vy = va[vi3+1];
        const vz = va[vi3+2];
        va[vi3] = vx * m4[0] + vy * m4[4] + vz * m4[8] + m4[12];
        va[vi3+1] = vx * m4[1] + vy * m4[5] + vz * m4[9] + m4[13];
        va[vi3+2] = vx * m4[2] + vy * m4[6] + vz * m4[10] + m4[14];
    }
}
// @end
