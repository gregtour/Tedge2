/*
 Team Duck Game Engine v2.0
 Copyright (C) 2025
*/
import java.util.List;
import java.util.Map;
import java.util.LinkedList;
import java.util.TreeMap;

import java.io.IOException;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.Path;

public class SourceBuilder
{
	protected String mFilepath;

	protected SourceFragment mCurFragment;

	protected List<SourceFragment> mSourceFragments;

	protected Map<String, String> mVars;

	protected LinkedList<Macro> mMacroStack;

	protected StringBuilder mDebugBuilder;

	protected StringBuilder mOutputBuilder;

	protected StringBuilder mMacroCommandBuilder;
	protected StringBuilder mMacroAnnotationBuilder;
	protected StringBuilder mMacroConditionBuilder;
	protected StringBuilder mMacroContentBuilder;

	protected Macro mCurMacro;

	protected boolean mRelease;
	protected boolean mSourceInclusion;
	protected boolean mIncludeComment;

	protected boolean runOnce;

	protected int mLineCounter;

	public SourceBuilder(final String filepath,
						 final boolean isRelease, 
						 final Map<String, String> initialVars)
	{
		mFilepath = filepath;

		mCurFragment = null;
		mSourceFragments = new LinkedList<SourceFragment>();

		mVars = new TreeMap<String, String>(initialVars);

		mMacroStack = new LinkedList<Macro>();

		mOutputBuilder = null;

		mDebugBuilder = new StringBuilder();

		mMacroCommandBuilder = null;
		mMacroAnnotationBuilder = null;
		mMacroConditionBuilder = null;
		mMacroContentBuilder = null;
		mCurMacro = null;

		mSourceInclusion = true;
		mIncludeComment = false;
		mRelease = isRelease;
		mLineCounter = 1;

		runOnce = false;
	}

	public List<SourceFragment> getSourceFragments()
	{
		return mSourceFragments;
	}

	protected void startFragment()
	{
		if (mCurFragment != null)
		{
			endFragment();
		}

		mCurFragment = new SourceFragment();
		mOutputBuilder = new StringBuilder();
	}

	protected void endFragment()
	{
		mCurFragment.replace(mOutputBuilder.toString());
		
		if (mCurFragment.isNotEmpty() && mCurFragment.hasBuildMacro())
		{
			mSourceFragments.add(mCurFragment);
		}
	}

	protected void startMacro()
	{
		mMacroCommandBuilder = new StringBuilder();
	}

	protected void createMacro()
	{
		mCurMacro = new Macro(mMacroCommandBuilder.toString(), mLineCounter);
		mMacroCommandBuilder = null;
		mMacroAnnotationBuilder = new StringBuilder();
		mMacroConditionBuilder = new StringBuilder();
		mMacroContentBuilder = new StringBuilder();

		// debug info:
		mDebugBuilder.append("Macro @'" + mCurMacro.command + "' starting on line " + mLineCounter + "\n");
	}

	protected void endMacro() throws Exception
	{
		if (mMacroCommandBuilder != null)
		{
			createMacro();
		}

		mCurMacro.setAnnotation(mMacroAnnotationBuilder.toString());
		mCurMacro.setCondition(mMacroConditionBuilder.toString());
		mCurMacro.setContent(mMacroContentBuilder.toString());
		mMacroAnnotationBuilder = null;
		mMacroConditionBuilder = null;
		mMacroContentBuilder = null;

		//System.out.print("@'" + mCurMacro.command + "'\n");
		//System.out.print(" :'" + mCurMacro.annotation + "'\n");
		//System.out.print(" [" + mCurMacro.condition + "]\n");
		//System.out.print(" {" + mCurMacro.content + "}\n");

		if (mCurMacro.isNestedOpener())
		{
			mMacroStack.push(mCurMacro);
		}
		else if (mCurMacro.isNestedClosing())
		{
			Macro topMacro = mMacroStack.pop();
			if (!(mCurMacro.command.equals(topMacro.getClosingTag())))
			{
				mDebugBuilder.append("@'" + topMacro.command + "':" + topMacro.line + "\n");
				mDebugBuilder.append("@'" + mCurMacro.command + "'" + mCurMacro.line + "\n");
				throw new Exception("Closing macro does not match macro stack");
			}
			if (Macro.BUILD.equals(topMacro.command))
			{
				topMacro.parseContent();
				mCurFragment.setBuildMacro(topMacro);
				startFragment();
			}
			else if (Macro.VERBATIM.equals(topMacro.command))
			{
				mOutputBuilder.append("\n");
			}
		}
		else if (mCurMacro.command.equals(Macro.DEFINE))
		{
			if (mCurMacro.annotation != null && mCurMacro.condition != null &&
				mCurMacro.annotation.length() > 0 && mCurMacro.condition.length() > 0)
			{
				mCurFragment.addDefine(mCurMacro.annotation, mCurMacro.condition);
			}
			else
			{
				mDebugBuilder.append("@'" + mCurMacro.command + "':" + mCurMacro.line + "\n");
				mDebugBuilder.append(":'" + mCurMacro.annotation + "'\n");
				mDebugBuilder.append("['" + mCurMacro.condition + "']\n");
				throw new Exception("Define macro is missing annotation or condition.");
			}
		}
		else if (mCurMacro.command.equals(Macro.CONSTLINK))
		{
			if (mCurMacro.annotation != null && mCurMacro.condition != null &&
				mCurMacro.annotation.length() > 0 && mCurMacro.condition.length() > 0)
			{
				if (!constTextInlineEmbed(mCurMacro.annotation, mCurMacro.condition))
				{
					System.out.println("Failed to embed var: '" + mCurMacro.annotation + "'.");
				}
				else
				{
					mDebugBuilder.append("Embeded file '" + mCurMacro.condition + "'.");
				}
			}
			else
			{
				mDebugBuilder.append("@'" + mCurMacro.command + "':" + mCurMacro.line + "\n");
				mDebugBuilder.append(":'" + mCurMacro.annotation + "'\n");
				mDebugBuilder.append("['" + mCurMacro.condition + "']\n");
				throw new Exception("Constlink macro is missing annotation or condition.");
			}
		}

		mSourceInclusion = true;
		mIncludeComment = false;
		for (Macro m : mMacroStack)
		{
			if (Macro.IF.equals(m.command) || Macro.IF_ALIAS.equals(m.command)) 
			{
				if (!m.eval(mVars))
				{
					mSourceInclusion = false;
				}
			}
			else if (Macro.VERBATIM.equals(m.command))
			{
				mIncludeComment = true;
			}
		}

		mCurMacro = null;
	}

	public boolean build()
	{
		final String sourceText = loadFile();
		if (sourceText == null)
		{
			return false;
		}

		try
		{
			return buildThrowing(sourceText);
		}
		catch (Exception e)
		{
			mDebugBuilder.append("Build caused exceptions near " + mFilepath + ":" + mLineCounter + ";\n");
			System.out.print(mDebugBuilder.toString());
			e.printStackTrace();
			return false;
		}
	}

	protected boolean buildThrowing(final String source) throws Exception
	{
		if (runOnce) 
		{
			throw new Exception("SourceBuilder.build() can only be called once.");
		}
		runOnce = true;

		if (source.length() < 3) {
			System.out.println("Invalid empty file provided: " + mFilepath);
			return false;
		}

		startFragment();

		// comment parsing state machine states
		final int COMMENT_NONE = 0;
		final int COMMENT_INLINE = 1;
		final int COMMENT_BLOCK  = 2;

		// macro parsing state machine states
		final int MACRO_NONE = 0;
		final int MACRO_COMMAND = 1;
		final int MACRO_ANNOTATION = 2;
		final int MACRO_CONDITION = 3;
		final int MACRO_CONTENTS_INLINE = 4;
		final int MACRO_CONTENTS_BLOCK = 5;

		final char[] charArray = source.toCharArray();
		final int charArrayLen = charArray.length;
		final int charArrayLenMinus1 = charArrayLen - 1;

		int macroState = MACRO_NONE;
		int commentState = COMMENT_NONE;

		char lookbehind;
		char cur = '\0';
		char lookahead = charArray[0];

		char prevAppend = '\n';
		char prevSkip = '\0';
		int  repeatCount = 0;

		int charIndex;
		for (charIndex = 0; charIndex < charArrayLen; charIndex++)
		{
			// get character;
			// retain previous character, peek next character;
			lookbehind = cur;
			cur = lookahead;
			if (charIndex < charArrayLenMinus1) 
			{
				lookahead = charArray[charIndex + 1];
			} 
			else 
			{
				lookahead = '\0';
			}

			// check for inline and block comments
			// starting conditions only
			if (commentState == COMMENT_NONE)
			{
				if (cur == '/') {
					if (lookahead == '*') {
						commentState = COMMENT_BLOCK;
					}
					else if (lookahead == '/') {
						commentState = COMMENT_INLINE;
					}
				}
			}

			// do macro processing in (inline) commented source
			// this avoids macros for block commented-out sections
			if (commentState == COMMENT_INLINE)
			{
				if (macroState == MACRO_NONE)
				{
					if (cur == '@') {
						macroState = MACRO_COMMAND;
						startMacro();
					}
				}
				else
				{
					switch (macroState)
					{
						case MACRO_COMMAND:
						{
							if (cur == ':') {
								createMacro();
								macroState = MACRO_ANNOTATION;
							}
							else if (cur == '[') {
								createMacro();
								macroState = MACRO_CONDITION;
							}
							else if (cur == '\r') {
								// ignore CR
							}
							else if (cur == '\n') {
								createMacro();
								endMacro();
								macroState = MACRO_NONE;
							}
							else if (cur == ' ' || cur == '\t') {
								createMacro();
								macroState = MACRO_CONTENTS_INLINE;
							}
							else if (cur == '{') {
								createMacro();
								macroState = MACRO_CONTENTS_BLOCK;
							}
							else {
								mMacroCommandBuilder.append(cur);
							}
							break;
						}

						case MACRO_ANNOTATION:
						{
							if (cur == '[') {
								macroState = MACRO_CONDITION;
							}
							else if (cur == ' ' || cur == '\t') {
								macroState = MACRO_CONTENTS_INLINE;
							}
							else if (cur == '{') {
								macroState = MACRO_CONTENTS_BLOCK;
							}
							else if (cur == '\r') {
								// ignore CR
							}
							else if (cur == '\n') {
								endMacro();
								macroState = MACRO_NONE;
							}
							else {
								mMacroAnnotationBuilder.append(cur);
							}
							break;
						}

						case MACRO_CONDITION:
						{
							if (cur == ']') {
								macroState = MACRO_CONTENTS_INLINE;
							}
							else if (cur == '\r' || cur == '\t') {
								// ignore CR
							}
							else if (cur == '\n') {
								mDebugBuilder.append("Unclosed condition for macro @'" + mCurMacro.command + "' on line " + mLineCounter + "\n");
								throw new Exception("Unclosed macro condition.");
							}
							else {
								mMacroConditionBuilder.append(cur);
							}
							break;
						}

						case MACRO_CONTENTS_INLINE:
						{
							if (cur == '{') {
								macroState = MACRO_CONTENTS_BLOCK;
							}
							else if (cur == '[') {
								macroState = MACRO_CONDITION;
							}
							else if (cur == '\r' || cur == '\t') {
								// ignore CR
							} else if(cur == '\n') {
								endMacro();
								macroState = MACRO_NONE;
							}
							else if (cur == ' ') {
								// pass on non-deliminating whitespace
							}
							else {
								mMacroContentBuilder.append(cur);
							}
							break;
						}

						case MACRO_CONTENTS_BLOCK:
						{
							if (cur == '}') {
								endMacro();
								macroState = MACRO_NONE;
							}
							else if (cur == '\r') {
								// ignore CR
							}
							else if (cur == '/' || cur == ' ' || cur == '\t') {
								// pass on comment characters, whitespace
								// pass on non-deliminating whitespace
							}
							else if (cur == '\n') {
								// add delimiter for newlines
								mMacroContentBuilder.append(';');
							}
							else {
								mMacroContentBuilder.append(cur);
							}
							break;
						}

						default:
						{
							break;
						}
					}
				}
			}

			// include output
			if (mSourceInclusion)
			{
				if (mRelease)
				{
					// exclude comments in release builds
					// exclude macros in release builds
					// exclude conditional code in release builds
					if (mSourceInclusion && macroState == MACRO_NONE && 
							(commentState == COMMENT_NONE || mIncludeComment))
					{
						// strip duplicate whitespace; remove CR characters
						if ((cur == '\r') || 
							(cur == prevAppend && (cur == '\n' || cur == '\t' || cur == ' ')) ||
							(cur == ' ' && prevAppend == '\n'))
						{
							// pass
							if (cur == prevSkip) {
								repeatCount++;
							} else {
								repeatCount = 0;
								prevSkip = cur;
							}
							if (cur == '\t' || (cur == ' ' && repeatCount > 0 && (repeatCount % 4) == 0))
							{
								mOutputBuilder.append(' ');
							}
						}
						else
						{
							mOutputBuilder.append(cur);
							prevAppend = cur;
							prevSkip = '\0';
							repeatCount = 0;
						}
					}
					else
					{
						prevSkip = '\0';
						repeatCount = 0;
					}
				}
				else
				{
					// exclude macros in debug builds
					// exclude conditional code in debug builds
					if (mSourceInclusion && macroState == MACRO_NONE)
					{
						mOutputBuilder.append(cur);
					}
				}
			}

			// check for comment
			// closing conditions only
			if (commentState == COMMENT_BLOCK)
			{
				if (cur == '/' && lookbehind == '*') {
					commentState = COMMENT_NONE;
				}
			}
			else if (commentState == COMMENT_INLINE)
			{
				if (/*cur == '\r' || */ cur == '\n') {
					commentState = COMMENT_NONE;
				}
			}

			// line counter
			if (cur == '\n') {
				mLineCounter++;
			}
		}

		// end of build error checking
		if (mCurMacro != null) {
			mDebugBuilder.append("@'" + mCurMacro.command + "'\n");
			throw new Exception("Dangling macro found in parsing.");
		}
		if (mMacroStack.size() > 0) {
			for (Macro m : mMacroStack) {
				mDebugBuilder.append("@'" + m.command + "'\n");
			}
			throw new Exception("Unmatched nested macros found in parsing.");
		}
		if (commentState == COMMENT_BLOCK) {
			throw new Exception("Trailing block comment found in parsing.");
		}
		if (macroState != MACRO_NONE) {
			if (mMacroCommandBuilder != null) {
				mDebugBuilder.append("@'" + mMacroCommandBuilder.toString() + "'\n");
			}
			throw new Exception("Incomplete macro found in parsing.");
		}

		if (mCurFragment.isNotEmpty()) {
			mSourceFragments.add(mCurFragment);
		}

		return true;
	}

	protected boolean constTextInlineEmbed(final String constVarName, final String filename)
	{
		try {
			final Path sourceFilePath = Paths.get(mFilepath);
			final Path linkFilePath = Paths.get(filename);
			final Path parentDirectory = sourceFilePath.getParent();
			final Path linkDestination = parentDirectory.resolve(linkFilePath);

			final String embedText = Files.readString(linkDestination);

			mOutputBuilder.append("\nconst ");
			mOutputBuilder.append(constVarName);
			mOutputBuilder.append(" = `\n");
			mOutputBuilder.append(embedText);
			mOutputBuilder.append("`;\n");

			return true;
		}
		catch (IOException e)
		{
			System.out.println("IOException linking var: '" + constVarName + "' with file '" + filename + "'.");
			e.printStackTrace();
			return false;
		}
	}

	protected String loadFile()
	{
		try
		{
			final Path filepath = Paths.get(mFilepath);
			final String text = Files.readString(filepath);
			return text;
		}
		catch (IOException e)
		{
			System.out.println("IOException reading file: " + mFilepath);
			e.printStackTrace();
			return null;
		}
	}
}
