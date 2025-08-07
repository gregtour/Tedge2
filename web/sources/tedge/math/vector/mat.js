// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:m3new
// after:()
// include:()
// }
function m3new()
{
// @if[CAREFUL]
    if (arguments.length !== 0)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    const m3 = new Float32Array(9);
    m3[0] = 1.0;
    m3[4] = 1.0;
    m3[8] = 1.0;
    return m3;
}
// @end

// @build {
// function:m4new
// after:()
// include:()
// }
function m4new()
{
// @if[CAREFUL]
    if (arguments.length !== 0)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    const m4 = new Float32Array(16);
    m4[0] = 1.0;
    m4[5] = 1.0;
    m4[10] = 1.0;
    m4[15] = 1.0;
    return m4;
}
// @end

// @build {
// function:m3multiply
// after:()
// include:()
// }
function m3multiply(o, m3b)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 9 ||
        m3b.length !== 9 ||
        o === m3b)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    const m3a = new Float32Array(o);
    for (let i = 0; i < 3; i++)
    {
        const i3 = 3*i;
        for (let j = 0; j < 3; j++)
        {
            o[i3 + j] = 0.0;
            for (let k = 0; k < 3; k++)
            {
                o[i3 + j] += m3b[i3 + k] * m3a[3*k + j];
            }
        }
    }
}
// @end

// @build {
// function:m3eqMultiply
// after:()
// include:()
// }
function m3eqMultiply(o, m3a, m3b)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        o.length !== 9 ||
        m3a.length !== 9 ||
        m3b.length !== 9 ||
        o === m3a ||
        o === m3b)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    for (let i = 0; i < 3; i++)
    {
        const i3 = 3*i;
        for (let j = 0; j < 3; j++)
        {
            o[i3 + j] = 0.0;
            for (let k = 0; k < 3; k++)
            {
                o[i3 + j] += m3b[i3 + k] * m3a[3*k + j];
            }
        }
    }
}
// @end

// @build {
// function:m4multiply
// after:()
// include:()
// }
function m4multiply(o, m4b)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 16 ||
        m4b.length !== 16 ||
        o === m4b)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    const m4a = new Float32Array(o);
    for (let i = 0; i < 4; i++)
    {
        const i4 = 4*i;
        for (let j = 0; j < 4; j++)
        {
            o[i4 + j] = 0.0;
            for (let k = 0; k < 4; k++)
            {
                o[i4 + j] += m4b[i4 + k] * m4a[4*k + j];
            }
        }
    }
}
// @end

// @build {
// function:m4eqMultiply
// after:()
// include:()
// }
function m4eqMultiply(o, m4a, m4b)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        o.length !== 16 ||
        m4a.length !== 16 ||
        m4b.length !== 16 ||
        o === m4a ||
        o === m4b)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    for (let i = 0; i < 4; i++)
    {
        const i4 = 4*i;
        for (let j = 0; j < 4; j++)
        {
            o[i4 + j] = 0.0;
            for (let k = 0; k < 4; k++)
            {
                o[i4 + j] += m4b[i4 + k] * m4a[4*k + j];
            }
        }
    }
}
// @end

// @build {
// function:m3setM3
// after:()
// include:()
// }
function m3setM3(o, m3)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 9 ||
        m3.length !== 9)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    for (let i = 0; i < 9; i++) 
    {
        o[i] = m3[i];
    }
}
// @end

// @build {
// function:m4setM4
// after:()
// include:()
// }
function m4setM4(o, m4)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 16 ||
        m4.length !== 16)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    for (let i = 0; i < 16; i++) 
    {
        o[i] = m4[i];
    }
}
// @end

// @build {
// function:m3setI
// after:()
// include:()
// }
function m3setI(m3)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        m3.length !== 9)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    m3[0] = 1.0;
    m3[1] = 0.0;
    m3[2] = 0.0;
    m3[3] = 0.0;
    m3[4] = 1.0;
    m3[5] = 0.0;
    m3[6] = 0.0;
    m3[7] = 0.0;
    m3[8] = 1.0;
}
// @end

// @build {
// function:m4setI
// after:()
// include:()
// }
function m4setI(m4)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        m4.length !== 16)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4[0] = 1.0;
    m4[1] = 0.0;
    m4[2] = 0.0;
    m4[3] = 0.0;
    m4[4] = 0.0;
    m4[5] = 1.0;
    m4[6] = 0.0;
    m4[7] = 0.0;
    m4[8] = 0.0;
    m4[9] = 0.0;
    m4[10] = 1.0;
    m4[11] = 0.0;
    m4[12] = 0.0;
    m4[13] = 0.0;
    m4[14] = 0.0;
    m4[15] = 1.0;
}
// @end

// @build {
// function:m3setM4
// after:()
// include:()
// }
function m3setM4(o, m4)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 9 ||
        m4.length !== 16)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = m4[0];
    o[1] = m4[1];
    o[2] = m4[2];
    o[3] = m4[4];
    o[4] = m4[5];
    o[5] = m4[6];
    o[6] = m4[8];
    o[7] = m4[9];
    o[8] = m4[10];
}
// @end

// @build {
// function:m4setM3
// after:()
// include:()
// }
function m4setM3(o, m3)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        o.length !== 16 ||
        m3.length !== 9)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = m3[0];
    o[1] = m3[1];
    o[2] = m3[2];
    o[3] = 0.0;
    o[4] = m3[3];
    o[5] = m3[4];
    o[6] = m3[5];
    o[7] = 0.0;
    o[8] = m3[6];
    o[9] = m3[7];
    o[10] = m3[8];
    o[11] = 0.0;
    o[12] = 0.0;
    o[13] = 0.0;
    o[14] = 0.0;
    o[15] = 1.0;
}
// @end

// @build {
// function:m4setM3Pos
// after:()
// include:()
// }
function m4setM3Pos(o, m3, p)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        o.length !== 16 ||
        m3.length !== 9 ||
        p.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    o[0] = m3[0];
    o[1] = m3[1];
    o[2] = m3[2];
    o[3] = 0.0;
    o[4] = m3[3];
    o[5] = m3[4];
    o[6] = m3[5];
    o[7] = 0.0;
    o[8] = m3[6];
    o[9] = m3[7];
    o[10] = m3[8];
    o[11] = 0.0;
    o[12] = p[0];
    o[13] = p[1];
    o[14] = p[2];
    o[15] = 1.0;
}
// @end

// @build {
// function:m4setPos
// after:()
// include:(m4setI)
// }
function m4setPos(m4, pos)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        pos.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    m4[12] = pos[0];
    m4[13] = pos[1];
    m4[14] = pos[2];
}
// @end

// @build {
// function:m4setInvPos
// after:()
// include:(m4setI)
// }
function m4setInvPos(m4, pos)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        pos.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    m4[12] = -pos[0];
    m4[13] = -pos[1];
    m4[14] = -pos[2];
}
// @end

// @build {
// function:m3setScaleS
// after:()
// include:(m4setI)
// }
function m3setScaleS(m3, u)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m3.length !== 9 ||
        isNaN(u))
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    m3setI(m3);
    m3[0] = u;
    m3[4] = u;
    m3[8] = u;
}
// @end

// @build {
// function:m3setScaleV3
// after:()
// include:(m4setI)
// }
function m3setScaleV3(m3, v)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m3.length !== 9 ||
        v.length !== 3)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    m3setI(m3);
    m3[0] = v[0];
    m3[4] = v[1];
    m3[8] = v[2];
}
// @end

// @build {
// function:m4setScaleS
// after:()
// include:(m4setI)
// }
function m4setScaleS(m4, u)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        isNaN(u))
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    m4[0] = u;
    m4[5] = u;
    m4[10] = u;
}
// @end

// @build {
// function:m4setScaleV3
// after:()
// include:(m4setI)
// }
function m4setScaleV3(m4, v)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        v.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    m4[0] = v[0];
    m4[5] = v[1];
    m4[10] = v[2];
}
// @end

// @build {
// function:m3setRotQ
// after:()
// include:()
// }
function m3setRotQ(m3, q)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m3.length !== 9 ||
        q.length !== 4)
    {
        console.log("m3: Illegal arguments.");
        debugger;
    }
// @endif
    const qw = q[0];
    const qx = q[1];
    const qy = q[2];
    const qz = q[3];
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;

    m3[0] = 1.0 - (yy2 + zz2);
    m3[1] = xy2 + wz2;
    m3[2] = xz2 - wy2;
    m3[3] = xy2 - wz2;
    m3[4] = 1.0 - (xx2 + zz2);
    m3[5] = yz2 + wx2;
    m3[6] = xz2 + wy2;
    m3[7] = yz2 - wx2;
    m3[8] = 1.0 - (xx2 + yy2);
}
// @end

// @build {
// function:m4setRotQ
// after:()
// include:()
// }
function m4setRotQ(m4, q)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        m4.length !== 16 ||
        q.length !== 4)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    const qw = q[0];
    const qx = q[1];
    const qy = q[2];
    const qz = q[3];
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;

    m4[0] = 1.0 - (yy2 + zz2);
    m4[1] = xy2 + wz2;
    m4[2] = xz2 - wy2;
    m4[3] = 0.0;
    m4[4] = xy2 - wz2;
    m4[5] = 1.0 - (xx2 + zz2);
    m4[6] = yz2 + wx2;
    m4[7] = 0.0;
    m4[8] = xz2 + wy2;
    m4[9] = yz2 - wx2;
    m4[10] = 1.0 - (xx2 + yy2);
    m4[11] = 0.0;
    m4[12] = 0.0;
    m4[13] = 0.0;
    m4[14] = 0.0;
    m4[15] = 1.0;
}
// @end

// @build {
// function:m4setWorld
// after:(m4new)
// include:(m4setPos)
// include:(m4setRotQ)
// include:(m4setScaleV3)
// include:(m4setInvPos)
// include:(m4eqMultiply)
// }
const __m4worldtempPos = m4new();
const __m4worldtempRot = m4new();
const __m4worldtempScale = m4new();
const __m4worldtempOrigin = m4new();
const __m4worldtempR1 = m4new();
const __m4worldtempR2 = m4new();
function m4setWorld(m4, pos, rot, scale, origin)
{
// @if[CAREFUL]
    if (arguments.length !== 5 ||
        m4.length !== 16 ||
        pos.length !== 3 ||
        rot.length !== 4 ||
        scale.length !== 3 ||
        origin.length !== 3)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif

    // fromTranslation(pos)
    //m4setPos(out, pos);
    // * fromQuat(rot)
    //m4setRotQ(__tempMat4C, rot);
    //m4multiply(out, __tempMat4C);
    // * fromScaling(scale)
    //if (scale[0] !== 1.0 || scale[1] !== 1.0 || scale[2] !== 1.0)
    //{
    //    m4setScaleS(__tempMat4C, scale);
    //    m4multiply(out, __tempMat4C);
    //}
    // * fromTranslation(-origin)
    //if (origin[0] !== 0.0 || origin[1] !== 0.0 || origin[2] !== 0.0)
    //{
    //    v3eqScaled(__tempInvertPos, origin, -1.0);
    //    m4setPos(__tempMat4C, __tempInvertPos);
    //    m4multiply(out, __tempMat4C);
    //}

    m4setPos(__m4worldtempPos, pos);
    m4setRotQ(__m4worldtempRot, rot);
    m4setScaleV3(__m4worldtempScale, scale);
    m4setInvPos(__m4worldtempOrigin, origin);
    m4eqMultiply(__m4worldtempR1, __m4worldtempPos, __m4worldtempRot);  // = pos * rot
    m4eqMultiply(__m4worldtempR2, __m4worldtempR1, __m4worldtempScale); // *= scale
    m4eqMultiply(m4, __m4worldtempR2, __m4worldtempOrigin);             // *= origin
}
// @end

// @build {
// function:m4setView
// after:()
// include:(m4new,quatNew)
// include:(quatEqInverse)
// include:(m4setInvPos)
// include:(m4eqMultiply)
// }
const __quatViewtempInv = quatNew();
const __m4viewtempPos = m4new();
const __m4viewtempRot = m4new();
function m4setView(m4, pos, q)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        m4.length !== 16 ||
        pos.length !== 3 ||
        q.length !== 4)
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    quatEqInverse(__quatViewtempInv, q);
    m4setInvPos(__m4viewtempPos, pos);
    m4setRotQ(__m4viewtempRot, __quatViewtempInv);
    //m4eqMultiply(m4, __m4viewtempPos, __m4viewtempRot);
    m4eqMultiply(m4, __m4viewtempRot, __m4viewtempPos);
    /*
    const d = q[0]*q[0] + q[1]*q[1] + q[2]*q[2] + q[3]*q[3];
    const dInv = 1.0 / (d + 1e-7);
    const qw = q[0] * dInv;
    const qx = -q[1] * dInv;
    const qy = -q[2] * dInv;
    const qz = -q[3] * dInv;
    const x2 = 2.0 * qx;
    const y2 = 2.0 * qy;
    const z2 = 2.0 * qz;
    const wx2 = qw * x2;
    const wy2 = qw * y2;
    const wz2 = qw * z2;
    const xx2 = qx * x2;
    const xy2 = qx * y2;
    const xz2 = qx * z2;
    const yy2 = qy * y2;
    const yz2 = qy * z2;
    const zz2 = qz * z2;
    m4[0] = 1.0 - (yy2 + zz2);
    m4[1] = xy2 + wz2;
    m4[2] = xz2 - wy2;
    m4[3] = 0.0;
    m4[4] = xy2 - wz2;
    m4[5] = 1.0 - (xx2 + zz2);
    m4[6] = yz2 + wx2;
    m4[7] = 0.0;
    m4[8] = xz2 + wy2;
    m4[9] = yz2 - wx2;
    m4[10] = 1.0 - (xx2 + yy2);
    m4[11] = 0.0;
    m4[12] = -pos[0];
    m4[13] = -pos[1];
    m4[14] = -pos[2];
    m4[15] = 1.0;*/
}
// @end

// @build {
// function:m4setPerspective
// after:()
// include:(m4setI)
// }
function m4setPerspective(m4, fovy, aspect, near, far)
{
// @if[CAREFUL]
    if (arguments.length !== 5 ||
        m4.length !== 16 ||
        isNaN(fovy) || 
        isNaN(aspect) || 
        isNaN(near) || 
        isNaN(far))
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    const ftan = 1.0 / Math.tan(0.5 * fovy);
    m4[0] = ftan / aspect;
    m4[5] = ftan;
    m4[10] = (far + near) / (near - far);
    m4[11] = -1.0;
    m4[14] = 2.0 * far * near / (near - far);
    m4[15] = 0.0;
}
// @end

// @build {
// function:m4setOrtho
// after:()
// include:(m4setI)
// }
function m4setOrtho(m4, left, right, bottom, top, near, far)
{
// @if[CAREFUL]
    if (arguments.length !== 7 ||
        m4.length !== 16 ||
        isNaN(left) || isNaN(right) || 
        isNaN(bottom) || isNaN(top) ||
        isNaN(near) || isNaN(far))
    {
        console.log("m4: Illegal arguments.");
        debugger;
    }
// @endif
    m4setI(m4);
    const invLR = 1.0 / (left - right);
    const invBT = 1.0 / (bottom - top);
    const invNF = 1.0 / (near - far);
    m4[0]  = -2.0 * invLR;
    m4[5]  = -2.0 * invBT;
    m4[10] =  2.0 * invNF;
    m4[15] = 1.0;
    m4[12] = (left + right) * invLR;
    m4[13] = (top + bottom) * invBT;
    m4[14] = (far + near) * invNF;
}
// @end
