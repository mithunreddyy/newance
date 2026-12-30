export const seats = ['A','B','C'].flatMap(row => [1,2,3,4].map(n=>row+n));

export const letters = [
  { subject:'Paper samples', question:'Can I get a sample?', topic:'paper' },
  { subject:'Studio pickup', question:'Can I collect my prints?', topic:'pickup' },
  { subject:'Rush order', question:'Can you print 600 by tomorrow?', topic:'rush' },
];

const handbook = [
  { topic:'paper', source:'Paper guide, p. 2', reply:'We offer a free set of six paper samples.' },
  { topic:'pickup', source:'Collection guide, p. 4', reply:'Collect your prints at the studio from 9 to 5 on weekdays.' },
];

export type Evidence = 'verified'|'missing'|'conflict';
export function sortMail(inbox:typeof letters, evidence:Evidence='verified') {
  return inbox.map(letter=>({
    ...letter, match:evidence==='verified' ? handbook.find(rule=>rule.topic===letter.topic) : undefined
  }));
}

export const depot = { name:'Depot', x:0, y:4 };
export const deliveries = [
  { name:'Print shop', x:1, y:1 },
  { name:'Flower market', x:4, y:0 },
  { name:'Museum', x:5, y:3 },
  { name:'Bookshop', x:3, y:5 },
];

// When the bridge closes, cross the river at the south end of the grid.
export function crossesRiver(from:number,to:number) {
  return (from<3)!==(to<3);
}

// Four addresses give at most 24 possible orders on the street grid.
export function planRun(selected: string[], closed=false) {
  const stops = deliveries.filter(stop=>selected.includes(stop.name));
  let best = { order:stops, blocks:Infinity };
  function visit(from:typeof depot, order:typeof stops, blocks:number) {
    if (blocks>=best.blocks) return;
    if (order.length===stops.length) {
      best = {order,blocks};
      return;
    }
    for (const next of stops) {
      if (order.includes(next)) continue;
      const vertical=closed && crossesRiver(from.x,next.x)?10-from.y-next.y:Math.abs(next.y-from.y);
      visit(next, [...order,next], blocks+Math.abs(next.x-from.x)+vertical);
    }
  }
  visit(depot,[],0);
  return best;
}

export function reconcile(payments:number[]) {
  return payments.map((amount,i)=>{
    const balance = 90-amount;
    const status = balance===0?'Matched':'$'+Math.abs(balance)+(balance>0?' short':' over');
    return {id:1045+i,amount,balance,status};
  });
}
