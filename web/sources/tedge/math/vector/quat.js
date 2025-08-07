// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// function:quatNew
// after:()
// include:()
// }
function quatNew()
{
// @if[CAREFUL]
    if (arguments.length !== 0)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = new Float32Array(4);
    q[0] = 1.0;
    return q;
}
// @end

// @build {
// function:quatNewWXYZ
// after:()
// include:()
// }
function quatNewWXYZ(w, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        isNaN(w) || isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = new Float32Array(4);
    q[0] = w;
    q[1] = x;
    q[2] = y;
    q[3] = z;
    return q;
}
// @end

// @build {
// function:quatNewQ
// after:()
// include:()
// }
function quatNewQ(q2)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = new Float32Array(4);
    q[0] = q2[0];
    q[1] = q2[1];
    q[2] = q2[2];
    q[3] = q2[3];
    return q;
}
// @end

// @build {
// function:quatNewDegXYZ
// after:()
// include:(quatNew,quatSetDegXYZ)
// }
function quatNewDegXYZ(x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetDegXYZ(q, x, y, z);
    return q;
}
// @end

// @build {
// function:quatNewRadXYZ
// after:()
// include:(quatNew,quatSetRadXYZ)
// }
function quatNewRadXYZ(x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetRadXYZ(q, x, y, z);
    return q;
}
// @end

// @build {
// function:quatNewDegX
// after:()
// include:(quatNew,quatSetDegX)
// }
function quatNewDegX(x)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetDegX(q, x);
    return q;
}
// @end

// @build {
// function:quatNewRadX
// after:()
// include:(quatNew,quatSetRadX)
// }
function quatNewRadX(x)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetRadX(q, x);
    return q;
}
// @end

// @build {
// function:quatNewDegY
// after:()
// include:(quatNew,quatSetDegY)
// }
function quatNewDegY(y)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetDegY(q, y);
    return q;
}
// @end
// @build {

// function:quatNewRadY
// after:()
// include:(quatNew,quatSetRadY)
// }
function quatNewRadY(y)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetRadY(q, y);
    return q;
}
// @end

// @build {
// function:quatNewDegZ
// after:()
// include:(quatNew,quatSetDegZ)
// }
function quatNewDegZ(z)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetDegZ(q, z);
    return q;
}
// @end

// @build {
// function:quatNewRadZ
// after:()
// include:(quatNew,quatSetRadZ)
// }
function quatNewRadZ(z)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q = quatNew();
    quatSetRadZ(q, z);
    return q;
}
// @end

// @build {
// function:quatSetI
// after:()
// include:()
// }
function quatSetI(q)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        q.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    q[0] = 1.0;
    q[1] = 0.0;
    q[2] = 0.0;
    q[3] = 0.0;
}
// @end

// @build {
// function:quatSetWXYZ
// after:()
// include:()
// }
function quatSetWXYZ(q, w, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 5 ||
        q.length !== 4 ||
        isNaN(w) || isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    q[0] = w;
    q[1] = x;
    q[2] = y;
    q[3] = z;
}
// @end

// @build {
// function:quatSetQ
// after:()
// include:()
// }
function quatSetQ(q, q2)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    q[0] = q2[0];
    q[1] = q2[1];
    q[2] = q2[2];
    q[3] = q2[3];
}
// @end

// @build {
// function:quatSetDegXYZ
// after:()
// include:(quatSetRadXYZ)
// }
function quatSetDegXYZ(q, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatSetRadXYZ(q, TORAD * x, TORAD * y, TORAD * z);
}
// @end

// @build {
// function:quatSetDegZYX
// after:()
// include:(quatSetRadZYX)
// }
function quatSetDegZYX(q, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatSetRadZYX(q, TORAD * x, TORAD * y, TORAD * z);
}
// @end

// @build {
// function:quatSetDegX
// after:()
// include:(quatSetRadX)
// }
function quatSetDegX(q, x)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatSetRadX(q, TORAD * x);
}
// @end

// @build {
// function:quatSetDegY
// after:()
// include:(quatSetRadY)
// }
function quatSetDegY(q, y)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatSetRadY(q, TORAD * y);
}
// @end

// @build {
// function:quatSetDegZ
// after:()
// include:(quatSetRadZ)
// }
function quatSetDegZ(q, z)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatSetRadZ(q, TORAD * z);
}
// @end


// @build {
// function:quatSetRadZYX
// after:()
// include:()
// }
function quatSetRadZYX(q, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const x2 = 0.5 * x;
    const y2 = 0.5 * y;
    const z2 = 0.5 * z;
    // q1 = [cosx, sinx, 0, 0]
    // q2 = [cosy, 0, siny, 0]
    // q3 = [cosz, 0, 0, sinz]
    const q1x = Math.sin(x2); const q1w = Math.cos(x2);
    const q2y = Math.sin(y2); const q2w = Math.cos(y2);
    const q3z = Math.sin(z2); const q3w = Math.cos(z2);
    // q = (q1 * q2) * q3
    const q12w = q1w * q2w;
    const q12x = q1x * q2w;
    const q12y = q1w * q2y;
    const q12z = q1x * q2y;
    q[0] = q12w * q3w - q12z * q3z;
    q[1] = q12x * q3w + q12y * q3z;
    q[2] = -q12x * q3z + q12y * q3w;
    q[3] = q12w * q3z + q12z * q3w;
}
// @end

// @build {
// function:quatSetRadXYZ
// after:()
// include:()
// }
function quatSetRadXYZ(q, x, y, z)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        isNaN(x) || isNaN(y) || isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const x2 = 0.5 * x;
    const y2 = 0.5 * y;
    const z2 = 0.5 * z;
    // q1 = [cosx, sinx, 0, 0]
    // q2 = [cosy, 0, siny, 0]
    // q3 = [cosz, 0, 0, sinz]
    const q1x = Math.sin(x2); const q1w = Math.cos(x2);
    const q2y = Math.sin(y2); const q2w = Math.cos(y2);
    const q3z = Math.sin(z2); const q3w = Math.cos(z2);
    // q = (q3 * q2) * q1
    const q32w = q3w * q2w;
    const q32x = -q3z * q2y;
    const q32y = q3w * q2y;
    const q32z = q3z * q2w;
    q[0] = q32w * q1w - q32x * q1x;
    q[1] = q32w * q1x + q32x * q1w;
    q[2] = q32y * q1w + q32z * q1x;
    q[3] = -q32y * q1x + q32z * q1w;
}
// @end

// @build {
// function:quatSetRadX
// after:()
// include:()
// }
function quatSetRadX(q, x)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const x2 = 0.5 * x;
    // q1 = [cosx, sinx, 0, 0]
    q[0] = Math.cos(x2);
    q[1] = Math.sin(x2);
    q[2] = 0.0;
    q[3] = 0.0;
}
// @end

// @build {
// function:quatSetRadY
// after:()
// include:()
// }
function quatSetRadY(q, y)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const y2 = 0.5 * y;
    // q2 = [cosy, 0, siny, 0]
    q[0] = Math.cos(y2);
    q[1] = 0.0;
    q[2] = Math.sin(y2);
    q[3] = 0.0;
}
// @end

// @build {
// function:quatSetRadZ
// after:()
// include:()
// }
function quatSetRadZ(q, z)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const z2 = 0.5 * z;
    // q3 = [cosz, 0, 0, sinz]
    q[0] = Math.cos(z2);
    q[1] = 0.0;
    q[2] = 0.0;
    q[3] = Math.sin(z2);
}
// @end

// @build {
// function:quatNorm
// after:()
// include:()
// }
function quatNorm(q)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        q.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const len2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
    const len = Math.sqrt(len2);
    const invLen = 1.0 / (len + 1e-7);
    q[0] *= invLen;
    q[1] *= invLen;
    q[2] *= invLen;
    q[3] *= invLen;
}
// @end

// @build {
// function:quatInverse
// after:()
// include:()
// }
function quatInverse(q)
{
// @if[CAREFUL]
    if (arguments.length !== 1 ||
        q.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const d = q[0]*q[0] + q[1]*q[1] + q[2]*q[2] + q[3]*q[3];
    const dInv = 1.0 / (d + 1e-7);
    q[0] *= dInv;
    q[1] *= -dInv;
    q[2] *= -dInv;
    q[3] *= -dInv;
}
// @end

// @build {
// function:quatEqInverse
// after:()
// include:()
// }
function quatEqInverse(q, q1)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        q1.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const d = q1[0]*q1[0] + q1[1]*q1[1] + q1[2]*q1[2] + q1[3]*q1[3];
    const dInv = 1.0 / (d + 1e-7);
    q[0] = q1[0] * dInv;
    q[1] = -q1[1] * dInv;
    q[2] = -q1[2] * dInv;
    q[3] = -q1[3] * dInv;
}
// @end

// @build {
// function:quatMultiply
// after:()
// include:()
// }
function quatMultiply(q, q2)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const aw = q[0];
    const ax = q[1];
    const ay = q[2];
    const az = q[3];
    const bw = q2[0];
    const bx = q2[1];
    const by = q2[2];
    const bz = q2[3];
    q[0] = aw * bw - ax * bx - ay * by - az * bz;
    q[1] = aw * bx + ax * bw + ay * bz - az * by;
    q[2] = aw * by - ax * bz + ay * bw + az * bx;
    q[3] = aw * bz + ax * by - ay * bx + az * bw;
}
// @end

// @build {
// function:quatEqMultiply
// after:()
// include:()
// }
function quatEqMultiply(q, q1, q2)
{
// @if[CAREFUL]
    if (arguments.length !== 3 ||
        q.length !== 4 ||
        q1.length !== 4 ||
        q2.length !== 4)
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const aw = q1[0];
    const ax = q1[1];
    const ay = q1[2];
    const az = q1[3];
    const bw = q2[0];
    const bx = q2[1];
    const by = q2[2];
    const bz = q2[3];
    q[0] = aw * bw - ax * bx - ay * by - az * bz;
    q[1] = aw * bx + ax * bw + ay * bz - az * by;
    q[2] = aw * by - ax * bz + ay * bw + az * bx;
    q[3] = aw * bz + ax * by - ay * bx + az * bw;
}
// @end

// @build {
// function:quatEqSlerp
// after:()
// include:()
// }
function quatEqSlerp(q, q1, q2, alpha)
{
// @if[CAREFUL]
    if (arguments.length !== 4 ||
        q.length !== 4 ||
        q1.length !== 4 ||
        q2.length !== 4 ||
        isNaN(alpha))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const aw = q1[0];
    const ax = q1[1];
    const ay = q1[2];
    const az = q1[3];
    const bw = q2[0];
    const bx = q2[1];
    const by = q2[2];
    const bz = q2[3];

    let sign = 1.0;
    let cosOmega = aw * bw + ax * bx + ay * by + az * bz;
    
    if (cosOmega < 0.0)
    {
        sign = -1.0;
        cosOmega = -cosOmega;
    }

    let sf, ef;

    if ((1.0 - cosOmega) > 1e-6)
    {
        const omega = Math.acos(cosOmega);
        const sinOmega = Math.sin(omega);
        sf = Math.sin((1.0 - alpha) * omega) / sinOmega;
        ef = Math.sin(alpha * omega) / sinOmega;
    }
    else
    {
        sf = 1.0 - alpha;
        ef = alpha;
    }

    q[0] = sf * sign * aw + ef * bw;
    q[1] = sf * sign * ax + ef * bx;
    q[2] = sf * sign * ay + ef * by;
    q[3] = sf * sign * az + ef * bz;
}
// @end

// @build {
// function:quatRotateDegX
// after:()
// include:(quatRotateRadX)
// }
function quatRotateDegX(q, x)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatRotateRadX(q, x * TORAD);
}
// @end

// @build {
// function:quatRotateDegY
// after:()
// include:(quatRotateRadY)
// }
function quatRotateDegY(q, y)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatRotateRadY(q, y * TORAD);
}
// @end

// @build {
// function:quatRotateDegX
// after:()
// include:(quatRotateRadX)
// }
function quatRotateDegZ(q, z)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const TORAD = (Math.PI/180.0);
    quatRotateRadZ(q, z * TORAD);
}
// @end

// @build {
// function:quatRotateRadX
// after:()
// include:()
// }
function quatRotateRadX(q, x)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(x))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const x2 = 0.5 * x;
    // q2 = [cosx, sinx, 0, 0]
    const q2w = Math.cos(x2);
    const q2x = Math.sin(x2);
    q[0] = q1w * q2w - q1x * q2x;
    q[1] = q1w * q2x + q1x * q2w;
    q[2] = q1y * q2w + q1z * q2x;
    q[3] = -q1y * q2x + q1z * q2w;
}
// @end

// @build {
// function:quatRotateRadY
// after:()
// include:()
// }
function quatRotateRadY(q, y)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(y))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const y2 = 0.5 * y;
    // q2 = [cosx, 0, siny, 0]
    const q2w = Math.cos(y2);
    const q2y = Math.sin(y2);
    q[0] = q1w * q2w - q1y * q2y;
    q[1] = q1x * q2w - q1z * q2y;
    q[2] = q1w * q2y + q1y * q2w;
    q[3] = q1x * q2y + q1z * q2w;
}
// @end

// @build {
// function:quatRotateRadZ
// after:()
// include:()
// }
function quatRotateRadZ(q, z)
{
// @if[CAREFUL]
    if (arguments.length !== 2 ||
        q.length !== 4 ||
        isNaN(z))
    {
        console.log("quat: Illegal arguments.");
        debugger;
    }
// @endif
    const q1w = q[0];
    const q1x = q[1];
    const q1y = q[2];
    const q1z = q[3];
    const z2 = 0.5 * z;
    // q2 = [cosx, 0, 0, sinz]
    const q2w = Math.cos(z2);
    const q2z = Math.sin(z2);
    q[0] = q1w * q2w - q1z * q2z;
    q[1] = q1x * q2w + q1y * q2z;
    q[2] = -q1x * q2z + q1y * q2w;
    q[3] = q1w * q2z + q1z * q2w;
}
// @end
