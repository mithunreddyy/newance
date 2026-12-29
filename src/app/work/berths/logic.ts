// Each string is a cabin, from the window to the door. A dot is a free berth.
const trains = [
  { day: 'Tonight', cabins: ['..XX','X...','X.X.','..X.'] },
  { day: 'Tomorrow', cabins: ['X..X','XX..','....','X..X'] },
];

export function findBerths(size:number, timetable = trains) {
  if (!Number.isInteger(size) || size < 1 || size > 5) return null;
  for (const {day,cabins} of timetable) {
    for (const [index,cabin] of cabins.entries()) {
      const first = cabin.indexOf('.'.repeat(size));
      if (first !== -1) return {day,cabins,index,first,size};
    }
  }
  return null;
}
