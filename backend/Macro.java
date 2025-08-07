/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/

import java.util.Set;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.TreeMap;
import java.util.LinkedList;
import java.util.Collections;

public class Macro
{
	public static String TRUE_FLAG = "true";

	public static String IF = "if";
	public static String IF_ALIAS = "ifdef";
	public static String BUILD = "build";
	public static String DEFINE = "define";
	public static String FEATURE = "feature";
	public static String VERBATIM = "verbatim";
	public static String CONSTLINK = "constlink";
	public static String ENDIF = "endif";
	public static String END = "end";

	protected static String DELIMITER = ";";
	protected static String LIST_MARKER = ":";
	protected static char LIST_INVALID_START = '[';
	protected static char LIST_START = '(';
	protected static char LIST_END = ')';
	protected static String LIST_DELIMITER = ",";

	public static String FIRST = "!first";
	public static String LAST = "!last";
	public static String ALWAYS_INCLUDE = "!alwaysInclude";

	public static String NAME = "name";
	public static String TYPE = "type";
	public static String MODULE = "module";
	public static String CLASS = "class";
	public static String FUNCTION = "function";
	public static String AFTER = "after";
	public static String INCLUDE = "include";
	public static String EXPORTS = "exports";

	protected static Set<String> labelKeys = Set.of(Macro.NAME, Macro.TYPE, Macro.MODULE, Macro.CLASS, Macro.FUNCTION);
	protected static Set<String> listKeys = Set.of(Macro.AFTER, Macro.INCLUDE, Macro.EXPORTS);

	public String command;
	public String annotation;
	public String condition;
	public String content;
	public int line;

	public Set<String> contentFlags;
	public Map<String,List<String>> contentLists;
	public Map<String,String> contentLabels;

	public Macro(final String command, final int line)
	{
		this.command = command;
		this.line = line;
		annotation = null;
		condition = null;
		content = null;
		contentFlags = null;
		contentLists = null;
	}

	public void setAnnotation(final String annotation)
	{
		this.annotation = annotation;
	}

	public void setCondition(final String condition)
	{
		this.condition = condition;
	}

	public void setContent(final String content)
	{
		this.content = content;
	}

	public boolean isNestedOpener()
	{
		return (Macro.IF.equals(command) || 
				Macro.IF_ALIAS.equals(command) || 
				Macro.BUILD.equals(command) ||
				Macro.FEATURE.equals(command) ||
				Macro.VERBATIM.equals(command));
	}

	public boolean isNestedClosing()
	{
		return (Macro.ENDIF.equals(command) || Macro.END.equals(command));
	}

	public String getClosingTag()
	{
		if (Macro.IF.equals(command)) return Macro.ENDIF;
		if (Macro.IF_ALIAS.equals(command)) return Macro.ENDIF;
		if (Macro.BUILD.equals(command)) return Macro.END;
		if (Macro.FEATURE.equals(command)) return Macro.END;
		if (Macro.VERBATIM.equals(command)) return Macro.END;
		return null;
	}

	public boolean eval(final Map<String, String> vars)
	{
		// for now, only support single key lookup - comparison with "true" string
		return Macro.TRUE_FLAG.equals(vars.get(condition));
	}

	public void parseContent() throws Exception
	{
		if (content != null && 
			contentFlags == null && contentLabels == null && contentLists == null)
		{
			contentFlags = new TreeSet<String>();
			contentLabels = new TreeMap<String,String>();
			contentLists = new TreeMap<String,List<String>>();

			final String[] clauses = content.split(Macro.DELIMITER);
			for (String clause : clauses)
			{
				if (clause.length() > 0)
				{
					final String[] parts = clause.split(LIST_MARKER);
					if (parts.length == 1)
					{
						contentFlags.add(clause);
					}
					else if (parts.length == 2)
					{
						final String listKey = parts[0];
						final String rhs = parts[1];

						if (labelKeys.contains(listKey))
						{
							if (Macro.NAME.equals(listKey))
							{
								contentLabels.put(listKey, rhs);
							}
							else
							{
								contentLabels.put(Macro.NAME, rhs);
								contentLabels.put(Macro.TYPE, listKey);
							}
						}
						else
						{
							final List<String> listElements = parseList(rhs);

							List<String> elementList = contentLists.get(listKey);
							if (elementList == null)
							{
								elementList = new LinkedList<String>();
								contentLists.put(listKey, elementList);
							}

							elementList.addAll(listElements);
						}
					}
					else
					{
						System.out.println("Could not parse macro content: '" + content + "'.");
						throw new Exception("Illegal macro content.");
					}
				}
			}

			/*
			for (String flag : contentFlags)
			{
				System.out.println("Flag: '" + flag + "'.");
			}

			for (String key : contentLabels.keySet())
			{
				System.out.println("Label '" + key + "': '" + contentLabels.get(key) + "'.");
			}

			for (String key : contentLists.keySet())
			{
				System.out.println("List '" + key + "':");
				List<String> list = contentLists.get(key);
				for (String el : list)
				{
					System.out.println(" * '" + el + "'");
				}
			}
			*/
		}
	}

	protected List<String> parseList(final String rhs) throws Exception
	{
		LinkedList<String> result = new LinkedList<String>();

		char[] rhsChars = rhs.toCharArray();
		
		int begin = 0;
		int end = rhsChars.length - 1;

		while (rhsChars[begin] == ' ') { begin++; }
		while (rhsChars[end] == ' ') { end--; }

		if (rhsChars[begin] == Macro.LIST_START)
		{
			if (rhsChars[end] != Macro.LIST_END)
			{
				System.out.println("Could not parse macro content list: '" + rhs + "'.");
				throw new Exception("Illegal macro list.");
			}

			final String listInterior = rhs.substring(begin + 1, end);
			final String[] listElements = listInterior.split(Macro.LIST_DELIMITER);

			for (String element : listElements)
			{
				if (element.length() > 0) 
				{
					// System.out.println("List element: " + element);
					result.add(element);
				}
			}
		}
		else
		{
			if (rhsChars[begin] == LIST_INVALID_START) {
				System.out.println("Using invalid syntax in macro content list: '" + rhs + "'.");
				throw new Exception("Invalid macro content list syntax.");
			}

			final String sanitized = rhs.substring(begin, end + 1);
			if (sanitized.length() > 0) {
				// System.out.println("Singleton list: " + sanitized);
				result.add(sanitized);
			}
		}

		return result;
	}

	public boolean hasFlag(final String key)
	{
		return (contentFlags != null && contentFlags.contains(key));
	}

	public boolean hasLabel(final String key)
	{
		return contentLabels.containsKey(key);
	}

	public List<String> getList(final String key)
	{
		if (contentLists != null && contentLists.containsKey(key))
		{
			return contentLists.get(key);
		}
		else
		{
			return Collections.<String>emptyList();
		}
	}

	public String getLabel(final String key) 
	{
		return contentLabels.get(key);
	}
}
