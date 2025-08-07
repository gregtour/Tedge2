/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.lang.StringBuilder;

import java.io.File;
import java.io.IOException;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.Path;
import java.nio.file.FileVisitor;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.FileVisitResult;
import java.nio.file.attribute.BasicFileAttributes;

import java.nio.file.StandardOpenOption;

import java.util.List;
import java.util.Set;
import java.util.Map;
import java.util.ArrayList;
import java.util.LinkedList;
import java.util.TreeSet;
import java.util.HashSet;
import java.util.TreeMap;

public class GameBuilder
{
	protected String VAR_DEVO = "DEVO";
	protected String FLAG_TRUE = "true";
	protected String FLAG_FALSE = "false";

	protected String mTarget;
	protected BuildManifest mBuildManifest;
	protected SourceScanner mSourceScanner;

	protected Map<String, String> mMacroVars;

	public GameBuilder(final String target)
	{
		this(new GameManifest(target));
		mTarget = target;
	}

	public GameBuilder(final GameManifest manifest)
	{
		mBuildManifest = manifest.getBuildManifest();
		mMacroVars = new TreeMap<String, String>();

		List<String> defaultKeys = mBuildManifest.getDefaultKeys();
		for (String key : defaultKeys)
		{
			mMacroVars.put(key, mBuildManifest.getDefault(key));
		}

		mSourceScanner = new SourceScanner(mBuildManifest);
		mSourceScanner.updateFileScan();
	}

	public boolean buildRelease()
	{
		return doBuild(true);
	}

	public boolean buildDebug()
	{
		return doBuild(false);
	}

	public void watch(final boolean isRelease)
	{
		doBuild(isRelease);

		try 
		{
			while (true) 
			{
				Thread.sleep(1000);

				// check file mutations
				if (mSourceScanner.updateFileScan())
				{
					System.out.println("Detected file changes.");
					doBuild(isRelease);
				}
			}
		} 
		catch (InterruptedException e) 
		{
			System.out.println("Exiting.");
			return;
		}
	}

	protected boolean doBuild(final boolean isRelease)
	{
		mMacroVars.put(VAR_DEVO, isRelease ? FLAG_FALSE : FLAG_TRUE);
		mMacroVars.put("CAREFUL", isRelease ? FLAG_FALSE : FLAG_TRUE);
		mMacroVars.put(mBuildManifest.getName(), FLAG_TRUE);

		final List<String> sourceFiles = mSourceScanner.getSourceFiles();
		final ArrayList<SourceFragment> parsedFragments = new ArrayList<SourceFragment>();

		boolean success = true;

		for (String filepath : sourceFiles)
		{
			final SourceBuilder builder = new SourceBuilder(filepath, isRelease, mMacroVars);
			success = builder.build() && success;

			parsedFragments.addAll(builder.getSourceFragments());
		}

		if (success)
		{
			final List<SourceFragment> outputFragments = wellOrderedTransitiveClosure(parsedFragments);
		
			final String unifiedSource = concatFragments(outputFragments);

			if (!writeOutput(unifiedSource))
			{
				System.out.println("Failed to write output file.");
				return false;
			}
		}

		return success;
	}

	protected boolean setContainsAny(final Set<String> set, final List<String> list)
	{
		for (String el : list) {
			if (set.contains(el)) {
				return true;
			}
		}
		return false;
	}

	// quick and dirty
	// TODO: tree shaking optimization
	protected ArrayList<SourceFragment> wellOrderedTransitiveClosure(final ArrayList<SourceFragment> in)
	{
		final Map<String, String> requstorMap = new TreeMap<String, String>();
		final ArrayList<SourceFragment> out = new ArrayList<SourceFragment>(in.size());
		final Set<String> requested = new TreeSet<String>();

		boolean mutating = false;

		// add manifest requirements
		for (BuildManifest.BuildRequirement br : mBuildManifest.getBuildRequirements())
		{
			final String include = br.getName();
			requested.add(include);
			requstorMap.put(include, "manifest");
		}

		// find all included package requirements
		do {
			mutating = false;

			for (SourceFragment sf : in)
			{
				final List<String> aliases = sf.getAliases();
				final List<String> requirements = sf.getAllRequirements();

				boolean doInclude = setContainsAny(requested, aliases);

				if (doInclude || sf.forceInclude()) {
					for (String alias : aliases) {
						if (!requested.contains(alias)) {
							requested.add(alias);
							requstorMap.put(alias, sf.getName());
							mutating = true;
						}
					}
					for (String include : requirements) {
						if (!requested.contains(include)) {
							requested.add(include);
							requstorMap.put(include, sf.getName());
							mutating = true;
						}
					}
				}
			}

		} while (mutating);

		// prune unincluded modules
		final ArrayList<SourceFragment> filtered = new ArrayList<SourceFragment>(in.size());
		for (SourceFragment sf : in) {
			final String name = sf.getName();
			if (setContainsAny(requested, sf.getAliases()) || sf.forceInclude()) 
			{
				final String requestor = requstorMap.get(name);
				System.out.println("Including fragment: '" + name + "' requested by: '" + requestor + "'.");
				filtered.add(sf);
			}
			else
			{
				System.out.println("Excluding fragment: '" + name + "'.");
			}
		}

		// add requested sources in order
		final Set<SourceFragment> included = new HashSet<SourceFragment>();
		final Set<String> includedAliases = new TreeSet<String>();

		// !first tagged
		for (SourceFragment sf : filtered) {
			if (sf.forceFirst()) 
			{
				out.add(sf);
				included.add(sf);
				includedAliases.addAll(sf.getAliases());

				System.out.println("(First) Adding fragment: " + sf.getName());
			}
		}

		// add fragments that have strict requirements met
		do 
		{
			mutating = false;

			for (SourceFragment sf : filtered)
			{
				if (!included.contains(sf) && !sf.forceLast())
				{
					boolean canInclude = true;
					final List<String> requirements = sf.getStrictRequirements();
					for (String req : requirements) 
					{
						if (!includedAliases.contains(req)) {
							canInclude = false;
							break;
						}
					}

					if (canInclude) {
						out.add(sf);
						included.add(sf);
						includedAliases.addAll(sf.getAliases());
						mutating = true;

						System.out.println("Adding fragment: " + sf.getName());
					}
				}
			}
		}
		while (mutating);

		// !last tagged
		for (SourceFragment sf : filtered) {
			if (sf.forceLast()) 
			{
				out.add(sf);
				included.add(sf);

				System.out.println("(Last) Adding fragment: " + sf.getName());
			}
		}

		return out;
	}

	protected String concatFragments(final List<SourceFragment> sourceFragments)
	{
		StringBuilder sb = new StringBuilder();

		for (SourceFragment sf : sourceFragments)
		{
			sf.applyDefines();
			
			sb.append(sf.getSource());
		}

		return sb.toString();
	}

	protected boolean writeOutput(final String builtSrc)
	{
		final String mainOutput = mBuildManifest.getDestination();

		boolean status = true;

		status = writeOutputToFile(builtSrc, mainOutput) && status;

		for (String copyLocation : mBuildManifest.getCopyDestinations())
		{
			status = writeOutputToFile(builtSrc, copyLocation) && status;
		}

		return status;
	}

	protected boolean writeOutputToFile(final String builtSrc, final String filepath)
	{
		try
		{
			Files.writeString(
				Paths.get(filepath),
				builtSrc, 
				StandardOpenOption.CREATE,
				StandardOpenOption.WRITE,
				StandardOpenOption.TRUNCATE_EXISTING);
		}
		catch (IOException e)
		{
			System.out.println("IOException");
			e.printStackTrace();
			return false;
		}

		System.out.println("Saved to file '" + filepath + "'");

		return true;
	}
}
