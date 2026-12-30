import type { Line } from '@/stage/line';
import type { Identity } from '../studio/lab/identity';

export type Finish = { paper:number; offset:number; spacing:number; coverage:number; depth:boolean; line:Line|null; identity:Identity|null };
export const plates = {
  fell: { name:'Fell', service:'website', title:'Summit', note:'Keep the distance and climb above the map on a phone.' },
  umbra: { name:'Umbra', service:'animation', title:'Orbit', note:'Let the stars appear as the two discs meet.' },
  zest: { name:'Zest', service:'brand-identity', title:'Squeeze', note:'Give each flavor a shape that works in one ink.' },
};
export type Plate = keyof typeof plates;
export const keys = Object.keys(plates) as Plate[];
export type Print = { finish?:Finish; plate:Plate; angle:number; title:string; variant:number; mono?:boolean; note:string };
export function fresh(plate:Plate):Print {
  const {title,note}=plates[plate];
  return {plate,title,note,angle:0,variant:plate==='umbra'?38:0};
}
export function caption(print:Print) {
  return [print.title.trim() || 'Untitled','Reference · '+plates[print.plate].name,print.note.trim()].filter(Boolean).join('\n');
}
