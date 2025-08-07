// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// module:AssetCache
// after:($Logger)
// include:()
// exports:($Cache)
// }

class AssetCache
{
    constructor ()
    {
        // @if[CAREFUL]
        if ($Cache)
        {
            $Logger.error("Oh no, creating duplicate singleton module for AssetCache.");
        }
        // @endif

        $Cache = this;
        $Cache.purgeCache();
    }

    purgeCache()
    {
        $Logger.log("Purging asset cache.");
        $Cache.cachedResources = {};
    }

    key(assetType, assetNameUnique)
    {
        return "cached_" + assetType + "_" + assetNameUnique;
    }

    fetch(assetType, assetNameUnique)
    {
        let key = $Cache.key(assetType, assetNameUnique);
        let lookupAsset = $Cache.cachedResources[key];
        if (lookupAsset) 
        {
            // @if[CAREFUL]
            if ($Logger.VERBOSE) 
            {
                $Logger.info("Using cached asset: " + key);
            }
            // @endif
            return lookupAsset;
        }
        // @if[CAREFUL]
        if ($Logger.VERBOSE) 
        {
            $Logger.info("No cached asset: " + key);
        }
        // @endif
        return null;
    }

    place(assetType, assetNameUnique, asset)
    {
        // @if[CAREFUL]
        if (asset && assetType && assetNameUnique && assetType.length && assetNameUnique.length)
        {
        // @endif
            let key = $Cache.key(assetType, assetNameUnique);
            $Cache.cachedResources[key] = asset;

            // @if[CAREFUL]
            if ($Logger.VERBOSE)
            {
                $Logger.info("Placing asset in cache: " + key);
            }
            // @endif
        // @if[CAREFUL]
        }
        else
        {
            if (!(asset)) 
            {
                $Logger.error("Tried to cache null asset - " + assetType + ":" + assetNameUnique);
            }
            else
            {
                $Logger.error("Tried to cache nameless asset - " + assetType + ":" + assetNameUnique);
            }
        }
        // @endif

        return asset;
    }

    make(assetType, assetNameUnique, typeConstructor, constructorArgs)
    {
        return $Cache.fetch(assetType, assetNameUnique) ||
            $Cache.place(assetType, assetNameUnique, 
                new typeConstructor(...constructorArgs));
    }
}

new AssetCache();

// @end
