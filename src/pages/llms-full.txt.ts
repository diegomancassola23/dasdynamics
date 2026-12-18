import type { APIContext } from 'astro';
import { t } from '../i18n';
import { getAll } from '../lib/content';
import { entryMarkdown, textResponse } from '../lib/ai';

export async function GET({ site }: APIContext) {
  const all = await getAll();
  const head = `# ${t('site.name')}\n\n> ${t('ai.llmsSummary')}\n`;
  return textResponse([head, ...all.map((e) => entryMarkdown(e, site!))].join('\n---\n\n'), 'text/plain');
}
