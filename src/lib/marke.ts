import { bereiche as roh, farben } from '../../marke/farben.mjs';

export type BereichId = keyof typeof roh;
export const bereiche = roh;
export { farben };
