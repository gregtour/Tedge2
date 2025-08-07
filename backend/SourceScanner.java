/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/

import java.util.List;
import java.util.Set;
import java.util.Map;
import java.util.LinkedList;
import java.util.TreeSet;
import java.util.TreeMap;

import java.io.IOException;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.Path;
import java.nio.file.FileVisitor;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.FileVisitResult;
import java.nio.file.attribute.BasicFileAttributes;
import java.nio.file.attribute.FileTime;

public class SourceScanner
{
	protected static String JS_EXTENSION = ".js";
	protected static String GLSL_EXTENSION = ".glsl";
	protected static String JSON_EXTENSION = ".json";
	protected static Set<String> FILE_EXTENSIONS = Set.of(
		SourceScanner.JS_EXTENSION, 
		SourceScanner.JSON_EXTENSION,
		SourceScanner.GLSL_EXTENSION);
	protected static Set<String> SOURCE_FILE_EXTENSIONS = Set.of(
		SourceScanner.JS_EXTENSION);

	protected BuildManifest mBuildManifest;

	protected Set<Path> mFiles;
	protected Map<Path, FileTime> mModifiedTimes;

	public SourceScanner(final BuildManifest buildManifest)
	{
		mBuildManifest = buildManifest;
		mFiles = null;
		mModifiedTimes = null;
		updateFileScan();
	}

	public boolean updateFileScan()
	{
		final Set<Path> newFiles = new TreeSet<Path>();
		final Map<Path, FileTime> newTimes = new TreeMap<Path, FileTime>();

		try
		{
			final List<String> buildLocations = mBuildManifest.getBuildLocations();
			for (String folder : buildLocations)
			{
				Files.walkFileTree(Paths.get(folder), new SimpleFileVisitor<Path>() 
				{
					@Override
					public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException
					{
						if (attrs.isRegularFile())
						{
							if (hasRelatedExtension(file)) 
							{
								newFiles.add(file);
								newTimes.put(file, attrs.lastModifiedTime());
							}
						}
						return FileVisitResult.CONTINUE;
					}
				});

			}
		}
		catch (IOException e)
		{
			System.out.println("IOException");
			e.printStackTrace();
			return false;
		}

		if (deltaSetMap(newFiles, newTimes))
		{
			mFiles = newFiles;
			mModifiedTimes = newTimes;
			return true;
		}

		return false;
	}

	public boolean hasSourceExtension(final Path file)
	{
		final String filepath = file.toString();
		for (String extension : SourceScanner.SOURCE_FILE_EXTENSIONS)
		{
			if (filepath.toLowerCase().indexOf(extension) > 0)
			{
				return true;
			}
		}
		return false;
	}

	public boolean hasRelatedExtension(final Path file)
	{
		final String filepath = file.toString();
		for (String extension : SourceScanner.FILE_EXTENSIONS)
		{
			if (filepath.toLowerCase().indexOf(extension) > 0)
			{
				return true;
			}
		}
		return false;
	}

	public List<String> getSourceFiles()
	{
		final List<String> result = new LinkedList<String>();

		for (Path p : mFiles) {
			if (hasSourceExtension(p)) {
				result.add(p.toString());
			}
		}

		return result;
	}

	private boolean deltaSetMap(Set<Path> newFiles, Map<Path, FileTime> newTimes)
	{
		if (mFiles == null || mModifiedTimes == null) return true;
		if (newFiles == null || newTimes == null) return false;

		boolean result = false;

		// check file added
		for (Path p : newFiles) {
			if (!mFiles.contains(p)) {
				System.out.println("File '" + p.toString() + "' was added.");
				result = true;
			}
		}

		// check file removed
		for (Path p : mFiles) {
			if (!newFiles.contains(p)) {
				System.out.println("File '" + p.toString() + "' was removed.");
				result = true;
			}
		}

		// check time comparison
		for (Path p : mFiles) 
		{
			final FileTime prevTime = mModifiedTimes.get(p);
			final FileTime curTime  = newTimes.get(p);

			if (prevTime != null && curTime != null)
			{
				if (!prevTime.equals(curTime)) 
				{
					System.out.println("File '" + p.toString() + "' was modified.");
					result = true;
				}
			}
		}

		return result;
	}
}
