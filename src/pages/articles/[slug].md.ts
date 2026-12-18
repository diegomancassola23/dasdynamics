import type { APIContext } from 'astro';
import { getAll, type Entry } from '../../lib/content';
import { entryMarkdown, textResponse } from '../../lib/ai';

export async function getStaticPaths() {
  const all = await getAll();
  return all.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

export function GET({ props, site }: APIContext<{ entry: Entry }>) {
  return textResponse(entryMarkdown(props.entry, site!), 'text/markdown');
}
