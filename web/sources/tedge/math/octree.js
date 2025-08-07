// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:Octree
// after:(v3newXYZ)
// include:(v3new)
// include:(v3setV)
// incldue:(v3addScaled)
// include:(v3eqSub,v3eqAdd)
// include:(v3setVA)
// }

class Octree
{
    constructor(min_bound, max_bound, x_dim, y_dim, z_dim)
    {
        this.entries = [];

        this.min = v3new();
        this.max = v3new();
        this.span = v3new();

        this.setDimension(x_dim, y_dim, z_dim);
        this.setMinMax(min_bound, max_bound);
        this._initialize();
    }

    setMinMax(min_bound, max_bound)
    {
        v3setV(this.min, min_bound);
        v3setV(this.max, max_bound);
        v3addScaled(this.min, Octree.EPSILON3, -1.0);
        v3addScaled(this.max, Octree.EPSILON3,  1.0);
        v3eqSub(this.span, this.max, this.min);
        this.span[0] *= (1.0 / this.x_dim);
        this.span[1] *= (1.0 / this.y_dim);
        this.span[2] *= (1.0 / this.z_dim);
    }

    setDimension(x_dim, y_dim, z_dim)
    {
        this.x_dim = x_dim | 0;
        this.y_dim = y_dim | 0;
        this.z_dim = z_dim | 0;
        this.dim2 = (this.x_dim * this.y_dim) | 0;
        this.dim3 = (this.dim2 * this.z_dim)  | 0;
        this.x_dim_1 = (this.x_dim - 1) | 0;
        this.y_dim_1 = (this.y_dim - 1) | 0;
        this.z_dim_1 = (this.z_dim - 1) | 0;
    }

    toCoord(x, y, z)
    {
        const xi = (((x - this.min[0]) / this.span[0])) | 0;
        const yi = (((y - this.min[1]) / this.span[1])) | 0;
        const zi = (((z - this.min[2]) / this.span[2])) | 0;

        const xi_c = (xi < 0) ? 0 :
                     (xi > this.x_dim_1) ? this.x_dim_1 :
                     xi;
        const yi_c = (yi < 0) ? 0 :
                     (yi > this.y_dim_1) ? this.y_dim_1 :
                     yi;
        const zi_c = (zi < 0) ? 0 :
                     (zi > this.z_dim_1) ? this.z_dim_1 :
                     zi;

        const index = ((zi_c * this.dim2) + (yi_c * this.x_dim) + xi_c) | 0;
        return index;
    }

    _initialize()
    {
        for (let i = 0; i < this.dim3; i++) 
        {
            this.entries.push([]);
        }
    }

    clear()
    {
        for (let i = 0; i < this.dim3; i++) 
        {
            let bin = this.entries[i];
            if (bin.length > 0) 
            {
                bin.splice(0, bin.length);
            }
        }
    }

    put(point, data)
    {
        let idx = this.toCoord(point[0], point[1], point[2]);
        this.entries[idx].push(data);
    }

    putBox(min, max, data)
    {
        const x0i = (((min[0] - this.min[0]) / this.span[0])) | 0;
        const y0i = (((min[1] - this.min[1]) / this.span[1])) | 0;
        const z0i = (((min[2] - this.min[2]) / this.span[2])) | 0;
        const x1i = (((max[0] - this.min[0]) / this.span[0])) | 0;
        const y1i = (((max[1] - this.min[1]) / this.span[1])) | 0;
        const z1i = (((max[2] - this.min[2]) / this.span[2])) | 0;

        const x0i_c = (x0i < 0) ? 0 :
                     (x0i > this.x_dim_1) ? this.x_dim_1 :
                     x0i;
        const y0i_c = (y0i < 0) ? 0 :
                     (y0i > this.y_dim_1) ? this.y_dim_1 :
                     y0i;
        const z0i_c = (z0i < 0) ? 0 :
                     (z0i > this.z_dim_1) ? this.z_dim_1 :
                     z0i;
        const x1i_c = (x1i < 0) ? 0 :
                     (x1i > this.x_dim_1) ? this.x_dim_1 :
                     x1i;
        const y1i_c = (y1i < 0) ? 0 :
                     (y1i > this.y_dim_1) ? this.y_dim_1 :
                     y1i;
        const z1i_c = (z1i < 0) ? 0 :
                     (z1i > this.z_dim_1) ? this.z_dim_1 :
                     z1i;

        for (let zitr = z0i_c; zitr <= z1i_c; zitr++)
        {
            for (let yitr = y0i_c; yitr <= y1i_c; yitr++)
            {
                for (let xitr = x0i_c; xitr <= x1i_c; xitr++)
                {
                    const index = ((zitr * this.dim2) + (yitr * this.x_dim) + xitr) | 0;
                    this.entries[idx].push(data);
                }
            }
        }
    }

    query(point)
    {
        let idx = this.toCoord(point[0], point[1], point[2], 0, 0, 0);
        return (this.entries[idx]);
    }

    queryBox(min, max)
    {
        const x0i = (((min[0] - this.min[0]) / this.span[0])) | 0;
        const y0i = (((min[1] - this.min[1]) / this.span[1])) | 0;
        const z0i = (((min[2] - this.min[2]) / this.span[2])) | 0;
        const x1i = (((max[0] - this.min[0]) / this.span[0])) | 0;
        const y1i = (((max[1] - this.min[1]) / this.span[1])) | 0;
        const z1i = (((max[2] - this.min[2]) / this.span[2])) | 0;

        const x0i_c = (x0i < 0) ? 0 :
                     (x0i > this.x_dim_1) ? this.x_dim_1 :
                     x0i;
        const y0i_c = (y0i < 0) ? 0 :
                     (y0i > this.y_dim_1) ? this.y_dim_1 :
                     y0i;
        const z0i_c = (z0i < 0) ? 0 :
                     (z0i > this.z_dim_1) ? this.z_dim_1 :
                     z0i;
        const x1i_c = (x1i < 0) ? 0 :
                     (x1i > this.x_dim_1) ? this.x_dim_1 :
                     x1i;
        const y1i_c = (y1i < 0) ? 0 :
                     (y1i > this.y_dim_1) ? this.y_dim_1 :
                     y1i;
        const z1i_c = (z1i < 0) ? 0 :
                     (z1i > this.z_dim_1) ? this.z_dim_1 :
                     z1i;

        let results = [];

        for (let zitr = z0i_c; zitr <= z1i_c; zitr++)
        {
            for (let yitr = y0i_c; yitr <= y1i_c; yitr++)
            {
                for (let xitr = x0i_c; xitr <= x1i_c; xitr++)
                {
                    const index = ((zitr * this.dim2) + (yitr * this.x_dim) + xitr) | 0;
                    results = results.concat(this.entries[index]);
                }
            }
        }

        return results;
    }

    queryExtent(point, extent)
    {
        let min = v3new();
        let max = v3new();
        v3eqSub(min, point, extent);
        v3eqAdd(max, point, extent);
        return this.queryBox(min, max);
    }

    static findBounds(vertices, min, max)
    {
        const numInVertices = (vertices.length / 3) | 0;
        v3setVA(min, vertices, 0);
        v3setVA(max, vertices, 0);
        const v3temp = v3new();
        for (let i = 1; i < numInVertices; i++) {
            v3setVA(v3temp, vertices, 3*i);
            if (v3temp[0] < min[0]) min[0] = v3temp[0];
            if (v3temp[1] < min[1]) min[1] = v3temp[1];
            if (v3temp[2] < min[2]) min[2] = v3temp[2];
            if (v3temp[0] > max[0]) max[0] = v3temp[0];
            if (v3temp[1] > max[1]) max[1] = v3temp[1];
            if (v3temp[2] > max[2]) max[2] = v3temp[2];
        }
    }
}
Octree.EPSILON3 = v3newXYZ(0.01, 0.01, 0.01);

// @end
