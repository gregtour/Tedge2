/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;

import java.util.stream.Collectors;

public class BuildManifest
{
	class BuildRequirement 
	{
		protected String mType;
		protected String mName;

		public BuildRequirement(final String type, final String name)
		{
			mType = type;
			mName = name;
		}

		public String getType()
		{
			return mType;
		}

		public String getName()
		{
			return mName;
		}
	}

	class BuildLocation 
	{
		protected String mLocation;

		public BuildLocation(final String location)
		{
			mLocation = location;
		}

		public String getLocation()
		{
			return mLocation;
		}
	}

	protected String mName;
	protected ArrayList<BuildRequirement> mBuildRequirements;
	protected ArrayList<BuildLocation> mBuildLocations;
	protected Map<String, String> mDefaults;
	protected String mDestination;
	protected List<String> mCopyDestinations;

	public BuildManifest() 
	{
		mBuildRequirements = new ArrayList<BuildRequirement>();
		mBuildLocations = new ArrayList<BuildLocation>();
		mDefaults = new HashMap<String, String>();
		mDestination = "build.js";
		mCopyDestinations = new ArrayList<String>();
	}

	public void setName(final String name)
	{
		mName = name;
	}

	public String getName()
	{
		return mName;
	}

	public void setDefault(final String key, final String value)
	{
		mDefaults.put(key, value);
	}

	public String getDefault(final String key)
	{
		return mDefaults.get(key);
	}

	public List<String> getDefaultKeys()
	{
		return new ArrayList<String>(mDefaults.keySet());
	}

	public void addBuildRequirement(final String type, final String identifier)
	{
		mBuildRequirements.add(new BuildRequirement(type, identifier));
	}

	public List<BuildRequirement> getBuildRequirements()
	{
		return mBuildRequirements;
	}

	public void addBuildLocation(final String location)
	{
		mBuildLocations.add(new BuildLocation(location));
	}

	public List<String> getBuildLocations()
	{
		return mBuildLocations
			.stream()
			.map((bl) -> bl.getLocation())
			.collect(Collectors.toList());
	}

	public void setDestination(final String destination)
	{
		mDestination = destination;
	}

	public String getDestination()
	{
		return mDestination;
	}

	public void addCopyDestination(final String destination)
	{
		mCopyDestinations.add(destination);
	}

	public List<String> getCopyDestinations()
	{
		return mCopyDestinations;
	}
}
