/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
public class ServerMain
{
	final static String FLAG_PORT = "-port";
	final static String FLAG_TARGET = "-target";

	public static void main(final String[] flags)
	{
		String port = "8080";
		String target = "main.xml";

		for (int i = 0; i < flags.length; i++)
		{
			final String flag = flags[i].toLowerCase();
			if (flag.equals(FLAG_PORT)) 
			{
				port = flags[++i];
			}
			else if (flag.equals(FLAG_TARGET)) 
			{
				target = flags[++i];
			}
			else
			{
				target = flags[i];
			}
		}

		final GameServer server = new GameServer(target);
		server.listen(port);
	}
}




