export function contrast(a: string, b: string) {
  function luminance(hex: string) {
    const linear = [1, 3, 5].map(i => {
      const x = parseInt(hex.slice(i, i + 2), 16) / 255;
      return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    });
    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
  }
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

export function workload(count: number, minutes: number, exceptions: number, review: number) {
  const manual = count * minutes;
  const left = exceptions * minutes + (count - exceptions) * review;
  return { manual, left, saved: manual - left };
}

export function routeOrders(available: number, units: number, paid: number, source: boolean, issue: string) {
  return [
    { stage: 'Phone', task: 'Phone', problem: issue, clear: 'Label fits the sample', action: 'Send to the designer' },
    { stage: 'Order', task: 'Order', problem: units > available ? (units - available) + (units - available === 1 ? ' lamp short' : ' lamps short') : '', clear: 'Ready to reserve', action: 'Ask about a split delivery' },
    { stage: 'Reply', task: 'Reply', problem: source ? '' : 'No approved delivery answer', clear: 'Use the approved delivery note', action: 'Ask the shop to reply' },
    { stage: 'Receipt', task: 'Payment', problem: paid !== units * 90 ? '$' + Math.abs(units * 90 - paid) + (paid < units * 90 ? ' short' : ' over') : '', clear: 'Payment matches', action: 'Send to accounts' },
  ];
}
