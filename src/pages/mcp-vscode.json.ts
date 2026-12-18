import type { APIContext } from 'astro';
import { vscodeConfig, textResponse } from '../lib/ai';

export const GET = ({ site }: APIContext) => textResponse(JSON.stringify(vscodeConfig(site!), null, 2) + '\n', 'application/json');
