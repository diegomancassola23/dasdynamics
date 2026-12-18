// Machine-readable views of the blog for AI assistants: Markdown per entry,
// llms.txt and the MCP client configurations that point at it.
import { t } from '../i18n';
import { articleUrl, isoDay, type Entry } from './content';
import { AUTHOR } from './site';

export const markdownUrl = (e: Entry) => `/articles/${e.id}.md`;

/**
 * mcpdoc (LangChain, open source) serves our llms.txt to any MCP client.
 * mcpdoc does not pin the MCP SDK and breaks on mcp 2.x (FastMCP was renamed), so we pin mcp<2.
 */
export function mcpArgs(site: URL): string[] {
  return ['--from', 'mcpdoc', '--with', 'mcp<2', 'mcpdoc', '--urls', `dasdynamics:${new URL('/llms.txt', site).href}`, '--transport', 'stdio'];
}

const shellArg = (a: string) => (/[<>\s]/.test(a) ? `"${a}"` : a);
export const claudeCodeCommand = (site: URL) => `claude mcp add dasdynamics -- uvx ${mcpArgs(site).map(shellArg).join(' ')}`;

/** "Read with AI": open the assistant with a prompt that points at the Markdown version. */
export function readWithAiLinks(e: Entry, site: URL) {
  const q = encodeURIComponent(t('readAi.prompt', { url: new URL(markdownUrl(e), site).href }));
  return [
    { name: 'Claude', href: `https://claude.ai/new?q=${q}` },
    { name: 'ChatGPT', href: `https://chatgpt.com/?q=${q}` },
    { name: 'Perplexity', href: `https://www.perplexity.ai/search?q=${q}` },
    // Documented by VS Code ("Ask in VS Code"): opens GitHub Copilot Chat with the prompt.
    { name: 'VS Code', href: `vscode://GitHub.Copilot-Chat/chat?prompt=${q}` },
  ];
}

/** "Ask the blog": open an assistant told to use llms.txt as its source, no setup needed. */
export function askBlogLinks(site: URL) {
  const q = encodeURIComponent(t('ai.askPrompt', { url: new URL('/llms.txt', site).href }));
  return [
    { name: 'Claude', href: `https://claude.ai/new?q=${q}` },
    { name: 'ChatGPT', href: `https://chatgpt.com/?q=${q}` },
  ];
}

/** Format used by Claude Desktop, Cursor and Claude Code's .mcp.json. */
export const mcpServersConfig = (site: URL) => ({
  mcpServers: { dasdynamics: { command: 'uvx', args: mcpArgs(site) } },
});

/** Format used by VS Code (.vscode/mcp.json). */
export const vscodeConfig = (site: URL) => ({
  servers: { dasdynamics: { type: 'stdio', command: 'uvx', args: mcpArgs(site) } },
});

/** The entry as clean Markdown: a short header, then the source body with site links made absolute. */
export function entryMarkdown(e: Entry, site: URL): string {
  const d = e.data;
  const abs = (path: string) => new URL(path, site).href;
  const facts = [
    `- Author: ${AUTHOR.name}`,
    `- Published: ${isoDay(d.date)}`,
    d.updated && `- Updated: ${isoDay(d.updated)}`,
    `- Track: ${t(`tracks.${d.track}.name`)}`,
    d.versions.length > 0 && `- Versions: ${d.versions.join(', ')}`,
    d.tags.length > 0 && `- Tags: ${d.tags.join(', ')}`,
    d.verdict && `- Verdict: ${t(`verdicts.${d.verdict}.label`)} (${t(`verdicts.${d.verdict}.meaning`)})`,
    d.verdictNote && `- Verdict note: ${d.verdictNote}`,
    `- Source: ${abs(articleUrl(e))}`,
  ].filter(Boolean);
  const body = (e.body ?? '')
    .replace(/<!--[\s\S]*?-->\s*/g, '')
    .replace(/\]\(\//g, `](${abs('/')}`)
    .replace(/(src|href)="\//g, `$1="${abs('/')}`)
    .trim();
  return `# ${d.title}\n\n> ${d.description}\n\n${facts.join('\n')}\n\n${body}\n`;
}

export const textResponse = (body: string, type: string) =>
  new Response(body, { headers: { 'Content-Type': `${type}; charset=utf-8` } });
