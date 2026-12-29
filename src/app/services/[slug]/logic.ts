export const archive = [
  {subject:'Material', source:'Studio ledger', answer:'Blue ink on cotton paper.'},
  {subject:'Print run', source:'Edition register', answer:'The printer numbered 32 copies.'},
  {subject:'Artist', source:'', answer:'The print is unsigned. Ask the curator.'},
];

export function sortFruit(weights: (number|null)[], minimum:number) {
  return weights.map(weight => weight === null ? 'Check' : weight >= minimum ? 'Box' : 'Juice');
}

export function allocate(stops:number, riders:number) {
  return Array.from({length:riders}, (_,i) =>
    Math.floor(stops / riders) + (i < stops % riders ? 1 : 0));
}

// A fictional 42 × 60 cm sheet. The press cuts a regular grid, one orientation per run.
export function impose(width:number, height:number, quantity:number) {
  if (![width,height,quantity].every(Number.isSafeInteger) || width<1 || height<1 || quantity<1 || quantity>1000) return null;
  const grid = (w:number,h:number)=>({columns:Math.floor(42/w),rows:Math.floor(60/h),w,h});
  const a=grid(width,height), b=grid(height,width);
  const best=b.columns*b.rows>a.columns*a.rows?b:a;
  const capacity=best.columns*best.rows;
  if (!capacity) return null;
  const sheets=Math.ceil(quantity/capacity);
  return {...best,capacity,sheets,spare:sheets*capacity-quantity};
}

// Only the two documented facts can be returned. Unrecognized requests stay visible.
export function lookup(question:string) {
  const text=question.trim().toLowerCase();
  if (!text) return [];
  const facts=[];
  if (/\b(materials?|made of|ink|paper|medium|printed on|colou?r)\b/.test(text)) facts.push(archive[0]);
  if (/\b(print run|edition|copies|how many|quantity)\b/.test(text)) facts.push(archive[1]);
  if (/\b(artist|who|author|signed|maker|creator)\b/.test(text)) facts.push(archive[2]);
  if (!facts.length || /\b(price|worth|cost|when|where|year|date|size|value|buy|how much)\b/.test(text))
    facts.push({subject:'Open question',source:'',answer:'No matching record. Ask the curator.'});
  return facts;
}

export function batch(text:string, minimum:number) {
  const readings=text.trim()?text.split(','):[];
  const weights=readings.map(raw=>/^\d{1,3}$/.test(raw.trim()) && Number(raw)>0 ? Number(raw):null);
  const bins=sortFruit(weights,minimum);
  return readings.map((raw,i)=>({raw:raw.trim(),weight:weights[i],bin:bins[i]}));
}

export function seating(guests:number,slot:number) {
  const tables=[[2,2,4,6],[2,4],[2,2,6]][slot];
  if (!tables || !Number.isInteger(guests) || guests<1) return null;
  return tables.find(size=>size>=guests)??null;
}

export function pitch(units:number,output:number) {
  return ['Two tides a day.',units+' turbine'+(units===1?'':'s')+' at '+output+' kW.',units*output+' kW in total.'];
}
