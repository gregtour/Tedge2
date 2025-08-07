/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
class ServerThread extends Thread 
{
	protected GameManifest mManifest;
	protected String mPort;

	public ServerThread(final GameManifest manifest, final String port)
	{
		mManifest = manifest;
		mPort = port;
	}

	public void run() 
	{
		final GameServer server = new GameServer(mManifest);
		server.listen(mPort);
	}
}


public class BuildMain
{
	final static String FLAG_DEBUG = "-debug";
	final static String FLAG_RELEASE = "-release";
	final static String FLAG_WATCH = "-watch";
	final static String FLAG_TARGET = "-target";
	final static String FLAG_PORT = "-port";
	final static String FLAG_SERVER = "-server";

	public static void main(final String[] flags)
	{
		boolean startServer = false;
		boolean release = false;
		boolean watch = false;
		String target = "main.xml";
		String port = "8080";

		for (int i = 0; i < flags.length; i++)
		{
			final String flag = flags[i].toLowerCase();
			if (flag.equals(FLAG_RELEASE)) 
			{
				release = true;
			}
			else if (flag.equals(FLAG_DEBUG)) 
			{
				release = false;
			}
			else if (flag.equals(FLAG_WATCH)) 
			{
				watch = true;
			}
			else if (flag.equals(FLAG_TARGET))
			{
				target = flags[++i];
			}
			else if (flag.equals(FLAG_PORT))
			{
				port = flags[++i];
			}
			else if (flag.equals(FLAG_SERVER))
			{
				startServer = true;
			}
			else 
			{
				target = flag;
			}
		}

		final GameManifest manifest = new GameManifest(target);

		if (startServer)
		{
			System.out.println("Spawning thread for server.");
			final ServerThread serverThread = new ServerThread(manifest, port);
			serverThread.start();
		}

		final GameBuilder buildSystem = new GameBuilder(manifest);

		if (watch) 
		{
			System.out.println("Watching for file changes.");
			buildSystem.watch(release);
			System.out.println("Exiting.");
		}
		else
		{
			if (release) 
			{
				System.out.println("Starting release build.");
				if (buildSystem.buildRelease())
				{
					System.out.println("Build succeeded.");
				}
				else
				{
					System.out.println("Build failed.");
				}
			}
			else 
			{
				System.out.println("Starting debug build.");
				if (buildSystem.buildDebug())
				{
					System.out.println("Build succeeded.");
				}
				else
				{
					System.out.println("Build failed.");
				}
			}
		}
	}
}
