// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SDF
// after:()
// include:(v3len2)
// }

class SDFOperator
{
    constructor(a, b, op, k) {
        this.a = a;
        this.b = b;
        this.op = op;
        this.k = k;
    }

    setSmoothing(k) {
        this.k = k;
    }

    apply(point) {
        let d1 = this.a.apply(point);
        let d2 = this.b.apply(point);
        return this.op(d1, d2, this.k);
    }
}

class SDF
{
    static raymarch(sdf, point, ray, maxIterations, maxDepth, epsilon)
    {
        let iteration = isNaN(maxIterations) ? SDF.maxIterations : maxIterations;
        const far = isNaN(maxDepth) ? SDF.maxDepth : maxDepth;
        const e = isNaN(epsilon) ? SDF.epsilon : epsilon;
        const farSquared = far * far;

        v3norm(ray);

        while (iteration--)
        {
            let dist = sdf.apply(point);
            if (isNaN(dist)) {
                return null;
            }

            if (Math.abs(dist) < e) {
                return point;
            }
            v3addScaled(point, ray, dist);
            if (v3len2(point) > far) {
                return null;
            }
        }

        return null;
        //return point;
    }

    static normal(sdf, point, epsilon)
    {
        const e = isNaN(epsilon) ? SDF.epsilon : epsilon;
        v3setXYZ(SDF.n_00, point[0]+e, point[1], point[2]);
        v3setXYZ(SDF.n_01, point[0]-e, point[1], point[2]);
        v3setXYZ(SDF.n_10, point[0], point[1]+e, point[2]);
        v3setXYZ(SDF.n_11, point[0], point[1]-e, point[2]);
        v3setXYZ(SDF.n_20, point[0], point[1], point[2]+e);
        v3setXYZ(SDF.n_21, point[0], point[1], point[2]-e);
        SDF.n_result[0] = sdf.apply(SDF.n_00) - sdf.apply(SDF.n_01);
        SDF.n_result[1] = sdf.apply(SDF.n_10) - sdf.apply(SDF.n_11);
        SDF.n_result[2] = sdf.apply(SDF.n_20) - sdf.apply(SDF.n_21);
        v3norm(SDF.n_result);
        return SDF.n_result;
    }

    static union(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.min(d1, d2);
        }, 0.0);
    }

    static intersect(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.max(d1, d2);
        }, 0.0);
    }

    static subtract(sdf_a, sdf_b) {
        return new SDFOperator(sdf_a, sdf_b, function (d1, d2) {
            return Math.max(d1, -d2);
        }, 0.0);
    }

    static smoothUnion(sdf_a, sdf_b, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 + 0.5*(d2 - d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return d1 * h + d2 * h_1 - k * h * h_1;
        }, k);
    }

    static smoothIntersect(sdf_a, sdf_b, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 - 0.5*(d2 - d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return d1 * h + d2 * h_1 + k * h * h_1;
        }, k);
    }

    static smoothSubtract(sdf_b, sdf_a, k) {
        return new SDFOperator(sdf_a, sdf_b, function(d1, d2, k) {
            let h = Math.min(Math.max(0.5 - 0.5*(d2 + d1)/k, 0.0), 1.0);
            let h_1 = 1.0 - h;
            return -d1 * h + d2 * h_1 - k * h * h_1;
        }, k);
    }
}

SDF.maxIterations = 40;
SDF.maxDepth = 1e3;
SDF.epsilon = 1e-3;
SDF.n_00 = v3new();
SDF.n_01 = v3new();
SDF.n_10 = v3new();
SDF.n_11 = v3new();
SDF.n_20 = v3new();
SDF.n_21 = v3new();
SDF.n_result = v3new();

class SDFAffineTransform
{
    constructor(sdf, pos, rot)
    {
        this.sdf = sdf;
        this.pos = v3new();
        this.rot = quatNew();
        this.mat4 = m4new();
        if (pos) {
            v3setV(this.pos, pos);
        }
        if (rot) {
            quatSetQ(this.rot, rot);
        }
        this._updateMatrix();
        this.point4 = v4new();
        this.point3 = v3new();
    }

    setTranslationRotation(pos, rot)
    {
        v3setV(this.pos, pos);
        quatSetQ(this.rot, rot);
        this._updateMatrix();
    }

    setTranslation(pos) {
        v3setV(this.pos, pos);
        this._updateMatrix();
    }

    setRotation(rot) {
        quatSetQ(this.rot, rot);
        this._updateMatrix();
    }

    _updateMatrix() {
        m4setView(this.mat4, this.pos, this.rot);
    }

    apply(point)
    {
        //v4setXYZW(this.point4, point[0], point[1], point[2], 1.0);
        //v4eqTransformM4(this.point4, this.point4, this.mat4);
        v3eqTransformM4(this.point3, point, this.mat4);
        //v3setXYZ(this.point3, this.point4[0], this.point4[1], this.point4[2]);
        return this.sdf.apply(this.point3);
    }
}

class SDFShape
{
    constructor(x, y, z) { 
        this.center = v3newXYZ(x, y, z);
        this._dist = v3new();
    }

    setPos(x, y, z) {
        v3setXYZ(this.center, x, y, z);
    }

    apply(point) 
    { 
        v3eqSub(this._dist, point, this.center);
        return v3len(this._dist);
    }
}

class SDFSphere extends SDFShape
{
    constructor(x, y, z, radius)
    {
        super(x, y, z);
        this.radius = radius;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);
        return v3len(this._dist) - this.radius;
    }
}

class SDFCylinder extends SDFShape
{
    constructor(x, y, z, radius, height)
    {
        super(x, y, z);
        this.setSize(radius, height);
    }

    setSize(radius, height) {
        this.radius = radius;
        this.halfHeight = 0.5 * height;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);
        let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - this.radius;
        let dy = Math.abs(this._dist[1]) - this.halfHeight;

        if (dr < 0.0 && dy < 0.0) {
            return Math.max(dr, dy);
        }

        dr = Math.max(dr, 0.0);
        dy = Math.max(dy, 0.0);

        return Math.sqrt(dr * dr + dy * dy);
    }
}

class SDFCone extends SDFCylinder
{
    constructor(x, y, z, radius, height)
    {
        super(x, y, z, radius, height);
        //this.bot = v3new();
    }

    setSize(radius, height)
    {
        super.setSize(radius, height);
        this.top = v3newXYZ(0.0, this.halfHeight, 0.0);
        v3add(this.top, this.center);
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);

        let k = 0.5 - 0.5 * (this._dist[1] / this.halfHeight);
        
        if (k < 0.0) {
            v3eqSub(this._dist, point, this.top);
            return v3len(this._dist);
        }
        else if (k <= 1.0) {
            let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - k * this.radius;
            return dr * 0.9;
        }
        else
        {
            let dy = this._dist[1] - this.halfHeight;
            let dr = Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]) - this.radius;
            if (dr < 0.0) {
                return Math.abs(dy)
            }
            else
            {
                return Math.sqrt(dr*dr + dy * dy)
            }
        }
    }
}

class SDFBox extends SDFShape
{
    constructor(x, y, z, width, height, length)
    {
        super(x, y, z);
        this.min = v3new();
        this.max = v3new();
        this.setSize(width, height, length);
    }

    setPos(x, y, z) 
    {
        v3setXYZ(this.center, x, y, z);
        this._updateMinMax();
    }

    setSize(width, height, length) 
    {
        this.halfWidth = width * 0.5;
        this.halfHeight = height * 0.5;
        this.halfLength = length * 0.5;
        this._updateMinMax();
    }

    _updateMinMax() {
        v3setXYZ(this.min, -this.halfWidth, -this.halfHeight, -this.halfLength);
        v3add(this.min, this.center);
        v3setXYZ(this.max, this.halfWidth, this.halfHeight, this.halfLength);
        v3add(this.max, this.center);
    }

    apply(point) {
        v3setXYZ(this._dist,
            point[0] < this.min[0] ?
                this.min[0] - point[0] :
                    point[0] < this.max[0] ?
                        Math.max(this.min[0] - point[0], point[0] - this.max[0]) :
                        point[0] - this.max[0],
            point[1] < this.min[1] ?
                this.min[1] - point[1] :
                    point[1] < this.max[1] ?
                        Math.max(this.min[1] - point[1], point[1] - this.max[1]) :
                        point[1] - this.max[1],
            point[2] < this.min[2] ?
                this.min[2] - point[2] :
                    point[2] < this.max[2] ?
                        Math.max(this.min[2] - point[2], point[2] - this.max[2]) :
                        point[2] - this.max[2]
        );

        if (this._dist[0] < 0.0 && this._dist[1] < 0.0 && this._dist[2] < 0.0) {
            return Math.max(this._dist[0], Math.max(this._dist[1], this._dist[2]));
        }

        v3setXYZ(this._dist,
            Math.max(this._dist[0], 0.0),
            Math.max(this._dist[1], 0.0),
            Math.max(this._dist[2], 0.0));

        return v3len(this._dist);
    }
}

class SDFTorus extends SDFShape
{
    constructor(x, y, z, radius_a, radius_b)
    {
        super(x, y, z);
        this.setSize(radius_a, radius_b);
    }

    setSize(radius_a, radius_b) {
        this.radius_a = radius_a;
        this.radius_b = radius_b;
    }

    apply(point) {
        v3eqSub(this._dist, point, this.center);

        let d0 = Math.abs(this.radius_a - Math.sqrt(this._dist[0] * this._dist[0] + this._dist[2] * this._dist[2]));
        let d1 = Math.sqrt(d0*d0 + this._dist[1]*this._dist[1]) - this.radius_b;
        return d1;
    }
}

// @end
