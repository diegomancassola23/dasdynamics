import type { APIContext } from 'astro';
import { t } from '../i18n';
import { getAll, isArticle, isNote, TRACKS } from '../lib/content';
import { markdownUrl, textResponse } from '../lib/ai';

export async function GET({ site }: APIContext) {
  const all = await getAll();
  const abs = (path: string) => new URL(path, site!).href;
  const lines = [`# ${t('site.name')}`, '', `> ${t('ai.llmsSummary')}`, ''];

  for (const track of TRACKS) {
    const items = all.filter((e) => isArticle(e) && e.data.track === track);
    if (items.length === 0) continue;
    lines.push(`## ${t('ai.llmsArticles')}: ${t(`tracks.${track}.name`)}`, '');
    for (const e of items) lines.push(`- [${e.data.title}](${abs(markdownUrl(e))}): ${e.data.description}`);
    lines.push('');
  }

  const notes = all.filter(isNote);
  if (notes.length > 0) {
    lines.push(`## ${t('ai.llmsNotes')}`, '', t('ai.llmsNotesLead'), '');
    for (const e of notes) {
      const verdict = e.data.verdict ? ` (${t(`verdicts.${e.data.verdict}.label`)})` : '';
      lines.push(`- [${e.data.title}](${abs(markdownUrl(e))})${verdict}: ${e.data.description}`);
    }
    lines.push('');
  }

  lines.push(`## ${t('ai.llmsOptional')}`, '', `- [llms-full.txt](${abs('/llms-full.txt')}): ${t('ai.llmsFull')}`, '');
  return textResponse(lines.join('\n'), 'text/plain');
}
