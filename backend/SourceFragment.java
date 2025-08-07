/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.util.List;
import java.util.Map;
import java.util.LinkedList;
import java.util.TreeMap;

public class SourceFragment
{
	public int mOrder;

	protected String mSource;
	protected Macro mBuildMacro;
	protected Map<String, String> mDefines;

	public SourceFragment()
	{
		mBuildMacro = null;
		mSource = null;
		mDefines = new TreeMap<String, String>();
	}

	public void replace(final String source)
	{
		mSource = source;
	}

	public void addDefine(final String searchString, final String replacementString)
	{
		mDefines.put(searchString, replacementString);
	}

	public void applyDefines()
	{
		if (mDefines == null) return;

		for (Map.Entry<String, String> entry : mDefines.entrySet())
		{
			final String key = entry.getKey();
			final String value = entry.getValue();

			// System.out.println("Applying define to replace '" + key + "' with '" + value + "'.");

			mSource = mSource.replace(key, value);
		}
	}

	public void setBuildMacro(final Macro macro)
	{
		mBuildMacro = macro;
	}

	public boolean hasBuildMacro()
	{
		return (mBuildMacro != null);
	}

	public boolean isNotEmpty()
	{
		return (mSource != null && mSource.length() > 0);
	}

	public String getSource()
	{
		return mSource;
	}

	public String getName()
	{
		if (mBuildMacro.hasLabel(Macro.NAME)) {
			return mBuildMacro.getLabel(Macro.NAME);
		}
		else
		{
			return "<anonymous>";
		}
	}

	public List<String> getAliases() {
		List<String> aliases = new LinkedList(mBuildMacro.getList(Macro.EXPORTS));
		if (mBuildMacro.hasLabel(Macro.NAME)) {
			aliases.add(mBuildMacro.getLabel(Macro.NAME));
		}
		return aliases;
	}

	public List<String> getStrictRequirements()
	{
		return mBuildMacro.getList(Macro.AFTER);
	}

	public List<String> getAllRequirements()
	{
		final List<String> requested = new LinkedList<String>();
		requested.addAll(mBuildMacro.getList(Macro.AFTER));
		requested.addAll(mBuildMacro.getList(Macro.INCLUDE));
		return requested;
	}

	public boolean forceInclude() {
		return mBuildMacro.hasFlag(Macro.ALWAYS_INCLUDE);
	}

	public boolean forceFirst() {
		return mBuildMacro.hasFlag(Macro.FIRST);
	}

	public boolean forceLast() {
		return mBuildMacro.hasFlag(Macro.LAST);
	}
}
