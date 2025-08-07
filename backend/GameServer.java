/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;

import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.IOException;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.Path;
import java.nio.file.FileVisitor;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.FileVisitResult;
import java.nio.file.attribute.BasicFileAttributes;

import java.nio.file.StandardOpenOption;

import java.net.InetSocketAddress;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

public class GameServer implements HttpHandler
{
	protected ServerManifest mServerManifest;
	protected String mTarget;
	protected String mPort;

	protected Map<String, Path> mFileNameToPath;
	protected Map<String, byte[]> mCachedFiles;

	protected HttpServer mWebServer;

	public GameServer(final String target)
	{
		this(new GameManifest(target));
		mTarget = target;
	}

	public GameServer(final GameManifest manifest)
	{
		mServerManifest = manifest.getServerManifest();
		mFileNameToPath = new HashMap<String, Path>();
		mCachedFiles = new HashMap<String, byte[]>();

		addFiles();
	}

	public void listen(final String port)
	{
		mPort = port;

		try
		{
			System.out.println("Starting game server on port: " + port);
			mWebServer = HttpServer.create(new InetSocketAddress(Integer.parseInt(port)), 0);
			mWebServer.createContext("/", this);
			mWebServer.createContext("/index.html", this);
			mWebServer.createContext("/test", this);
			mWebServer.setExecutor(null); // creates a default executor
			mWebServer.start();
		}
		catch (IOException e)
		{
			System.out.println("IOException");
			e.printStackTrace();
		}
	}

	/* HttpHandler */
	public void handle(final HttpExchange t) throws IOException 
	{
		System.out.println("Handling request.");

		final InputStream is = t.getRequestBody();
		//final String reqBody = read(is); // .. read the request body
		final String response = "Hello, Java HTTP World!";

		t.sendResponseHeaders(200, response.length());
		final OutputStream os = t.getResponseBody();
		os.write(response.getBytes());
		os.close();
	}

	protected void addFiles()
	{
		List<ServerManifest.AssetLocation> assetLocations = mServerManifest.getAssetLocations();

		for (ServerManifest.AssetLocation assetLocation : assetLocations)
		{
			boolean precache = assetLocation.isCacheable();

			addFilesForLocation(assetLocation.getLocation(), precache);
		}
	}

	protected void addFilesForLocation(final String location, final boolean cacheable)
	{
		List<Path> locationFiles = getFiles(location);

		for (Path filepath : locationFiles)
		{
			final String name = filepath.getFileName().toString();
			mFileNameToPath.put(name, filepath);

			if (cacheable)
			{
				try 
				{
					System.out.println("caching file: " + name);
					final byte[] data = Files.readAllBytes(filepath);
					mCachedFiles.put(name, data);
				}
				catch (IOException e)
				{
					System.out.println("IOException");
					e.printStackTrace();
				}
			}
			else
			{
				System.out.println("tracking uncached file: " + name);
			}
		}
	}

	protected List<Path> getFiles(final String location)
	{
		ArrayList<Path> result = new ArrayList<Path>();

		try
		{
			Files.walkFileTree(Paths.get(location), new SimpleFileVisitor<Path>() 
			{
				@Override
				public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException
				{
					if (attrs.isRegularFile())
					{
						result.add(file);
					}
					return FileVisitResult.CONTINUE;
				}
			});
		}
		catch (IOException e)
		{
			System.out.println("IOException");
			e.printStackTrace();
		}

		return result;
	}
}
