import { toolAsk, webAsk } from '@/lib/duckTools';
import { deckAsk } from '@/lib/duckDeck';
import { propAsk } from '@/lib/duckProp';

/* The tool the keyword rules see in a message, or ''. The chat and «امتحان الفهم» send it to the router (worker duckRoute.js):
   where the small model's reading and this differ, a stronger model decides. */
export const hintOf = (q) => (propAsk(q) ? 'prop' : deckAsk(q) ? 'deck' : webAsk(q) ? 'web' : toolAsk(q) || '');
