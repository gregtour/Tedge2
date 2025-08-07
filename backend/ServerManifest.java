/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;

class ServerManifest
{
	class AssetLocation 
	{
		protected String mLocation;
		protected boolean mCacheable;

		public AssetLocation(final String location)
		{
			mLocation = location;
			mCacheable = true;
		}

		public AssetLocation(final String location, final boolean cacheable)
		{
			mLocation = location;
			mCacheable = cacheable;
		}

		public String getLocation() 
		{
			return mLocation;
		}

		public boolean isCacheable() 
		{
			return mCacheable;
		}
	}

	protected String mIndex;
	protected ArrayList<AssetLocation> mAssetLocations;
	protected Map<String, String> mDefaults;

	public ServerManifest()
	{
		mIndex = null;
		mAssetLocations = new ArrayList<AssetLocation>();
		mDefaults = new HashMap<String, String>();
	}

	public void setIndex(final String index)
	{
		mIndex = index;
	}

	public String getIndex()
	{
		return mIndex;
	}

	public void addAssetLocation(final String assetLocation)
	{
		mAssetLocations.add(new AssetLocation(assetLocation));
	}

	public void addAssetLocation(final String assetLocation, final boolean cacheable)
	{
		mAssetLocations.add(new AssetLocation(assetLocation, cacheable));
	}

	public List<AssetLocation> getAssetLocations()
	{
		return mAssetLocations;
	}

	public void setDefault(final String key, final String value)
	{
		mDefaults.put(key, value);
	}

	public String getDefault(final String key)
	{
		return mDefaults.get(key);
	}
}
