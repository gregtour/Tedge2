// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:SortedTupleList
// }

class SortedTupleList
{
    constructor()
    {
        this.store = [];
    }

    clear()
    {
        this.store = [];
    }

    contains(element)
    {
        return (this.getIndex(element) >= 0);
    }

    static compare(e1, e2) 
    {
        let diff0 = e1[0] - e2[0];
        if (diff0 !== 0) {
            return diff0;
        }
        let diff1 = e1[1] - e2[1];
        return diff1;
    }

    _bsearch(element)
    {
        let a = 0;
        let b = this.store.length;

        while (a !== b) {
            let mid = (a + (b - a)/2) | 0;
            let fetch = this.store[mid];
            let diff = SortedTupleList.compare(fetch, element);
            if (diff < 0) {
                a = mid + 1;
            }
            else if (diff > 0) {
                b = mid;
            }
            else {
                a = b = mid;
            }
        }

        return a;
    }

    add(element)
    {
        let index = this._bsearch(element);
        this.store.splice(index, 0, element);
        return index;
    }

    getIndex(element)
    {
        let index = this._bsearch(element);
        let fetch = this.store[index];
        if (fetch && SortedTupleList.compare(fetch, element) === 0) 
        {
            return index;
        }

        return -1;
    }

    addAll(list)
    {
        for (let element of list)
        {
            this.add(element);
        }
    }

    remove(element)
    {
        let index = this.getIndex(element);
        if (index >= 0) {
            this.store.splice(index, 1);
            return true;
        }
        return false;
    }

    removeAt(index)
    {
        this.store.splice(index, 1);
    }

    length()
    {
        return this.store.length;
    }

    get(index)
    {
        return this.store[index];
    }

    toList()
    {
        return this.store.slice();
    }

    shift()
    {
        return this.store.shift();
    }

    pop()
    {
        return this.store.pop();
    }
}

// @end
