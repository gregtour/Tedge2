/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.io.File;
import java.io.IOException;

import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;

import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.ParserConfigurationException;

import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;
import org.w3c.dom.NamedNodeMap;
import org.w3c.dom.Node;

import org.xml.sax.SAXException;

public class GameManifest
{
	protected String mName;
	protected BuildManifest mBuildManifest;
	protected ServerManifest mServerManifest;
	protected String mTarget;

	public GameManifest(final String target)
	{
		mName = "<none>";
		mTarget = target;
		mBuildManifest = new BuildManifest();
		mServerManifest = new ServerManifest();
		parse();
	}

	public String getName()
	{
		return mName;
	}

	public BuildManifest getBuildManifest()
	{
		return mBuildManifest;
	}

	public ServerManifest getServerManifest()
	{
		return mServerManifest;
	}

	private static boolean _hasAttribute(final Node node, final String attributeName)
	{
		return (_getAttribute(node, attributeName) != null);
	}

	private static String _getAttribute(final Node node, final String attributeName)
	{
		if (!node.hasAttributes())
		{
			return null;
		}
		final NamedNodeMap attributes = node.getAttributes();
		final Node item = attributes.getNamedItem(attributeName);
		if (item == null) 
		{
			return null;
		}
		return item.getNodeValue();
	}

	protected boolean parse()
	{
		System.out.println("Parsing manifest: " + mTarget);
		try 
		{
			final DocumentBuilderFactory docFactory = DocumentBuilderFactory.newInstance();
			docFactory.setValidating(false);
			docFactory.setIgnoringElementContentWhitespace(true);
			final DocumentBuilder docBuilder = docFactory.newDocumentBuilder();
			final File manifestFile = new File(mTarget);

			final Document manifest = docBuilder.parse(manifestFile);
			final Element root = manifest.getDocumentElement();

			if (root.hasAttribute("name"))
			{
				mName = root.getAttribute("name");
				System.out.println("manifest name: " + mName);
				mBuildManifest.setName(mName);
			}

			/*
				<build>
					<sourceFiles in="sources" />
					<required type="fragment" name="entrypoint" />
					<required type="module" name="WorkbenchClient" />
					<required type=function" name="openScene" />
				</build>
			*/

			final NodeList buildElements = root.getElementsByTagName("build");

			for (int i = 0; i < buildElements.getLength(); i++)
			{
				final Node buildParent = buildElements.item(i);
				final NodeList childNodes = buildParent.getChildNodes();

				for (int j = 0; j < childNodes.getLength(); j++)
				{
					final Node buildNode = childNodes.item(j);
					final String buildTag = buildNode.getNodeName();

					if (buildTag.equals("dest"))
					{
						final String location = _getAttribute(buildNode, "out");
						mBuildManifest.setDestination(location);
						System.out.println("Build destination file: " + location);
					}
					else if (buildTag.equals("copy"))
					{
						final String location = _getAttribute(buildNode, "out");
						mBuildManifest.addCopyDestination(location);
						System.out.println("Copy destination file: " + location);
					}
					else if (buildTag.equals("sourceFiles")) 
					{
						final String location = _getAttribute(buildNode, "in");
						mBuildManifest.addBuildLocation(location);
						System.out.println("Build search directory: " + location);
					}
					else if (buildTag.equals("required"))
					{
						final String type = _getAttribute(buildNode, "type");
						final String name = _getAttribute(buildNode, "name");
						mBuildManifest.addBuildRequirement(type, name);
						System.out.println("Build required '" + type + "': " + name);
					}
					else if (buildTag.equals("default") || buildTag.equals("set"))
					{
						final NamedNodeMap keyValues = buildNode.getAttributes();
						for (int k = 0; k < keyValues.getLength(); k++)
						{
							final Node kvNode = keyValues.item(k);
							mBuildManifest.setDefault(kvNode.getNodeName(), kvNode.getNodeValue());	
						}
					}
				}
			}

			/*
				<server>
					<default port="8000" />
					<serveFiles in="static" />
					<serveFiles in="artifact" cache="false" />
					<index name="workbench.html" />
				</server>
			*/
			final NodeList serverElements = root.getElementsByTagName("server");

			for (int i = 0; i < serverElements.getLength(); i++)
			{
				final Node serverParent = serverElements.item(i);
				final NodeList childNodes = serverParent.getChildNodes();

				for (int j = 0; j < childNodes.getLength(); j++)
				{
					final Node serverNode = childNodes.item(j);
					final String serverTag = serverNode.getNodeName();

					if (serverTag.equals("index"))
					{
						final String indexName = _getAttribute(serverNode, "name");
						mServerManifest.setIndex(indexName);
						System.out.println("Server index: " + indexName);
					}
					else if (serverTag.equals("serveFiles"))
					{
						final String location = _getAttribute(serverNode, "in");
						if (_hasAttribute(serverNode, "cache"))
						{
							final String cacheable = _getAttribute(serverNode, "cache");
							mServerManifest.addAssetLocation(location, cacheable.equals("true"));
						}
						else
						{
							mServerManifest.addAssetLocation(location);
						}
						System.out.println("Server search path: " + location);
					}
					else if (serverTag.equals("default"))
					{
						final NamedNodeMap keyValues = serverNode.getAttributes();
						for (int k = 0; k < keyValues.getLength(); k++)
						{
							final Node kvNode = keyValues.item(k);
							mServerManifest.setDefault(kvNode.getNodeName(), kvNode.getNodeValue());	
						}
					}
				}
			}

			return true;
		}
		catch (ParserConfigurationException e)
		{
			System.out.println("ParserConfigurationException");
			e.printStackTrace();
		}
		catch (IOException e)
		{
			System.out.println("IOException");
			e.printStackTrace();
		}
		catch (SAXException e)
		{
			System.out.println("SAXException");
			e.printStackTrace();
		}

		return false;
	}
}
