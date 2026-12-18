import type { APIContext } from 'astro';
import { mcpServersConfig, textResponse } from '../lib/ai';

export const GET = ({ site }: APIContext) => textResponse(JSON.stringify(mcpServersConfig(site!), null, 2) + '\n', 'application/json');
