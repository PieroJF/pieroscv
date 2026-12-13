// All lengths are in SVG units. This is a planar illustration, not a robot controller.
const toDegrees = 180 / Math.PI;
export function solveArm(x: number, y: number) {
  const dx = x - 475, dy = y - 310;
  const a = 226, b = 217;
  const elbow = -Math.acos(Math.min(1, Math.max(-1, (dx*dx+dy*dy-a*a-b*b)/(2*a*b))));
  const shoulder = Math.atan2(dy, dx) - Math.atan2(b*Math.sin(elbow), a+b*Math.cos(elbow));
  const ex = 475 + a*Math.cos(shoulder), ey = 310 + a*Math.sin(shoulder);
  return {
    upper: `translate(475 310) rotate(${shoulder * toDegrees})`,
    lower: `translate(${ex} ${ey}) rotate(${(shoulder+elbow) * toDegrees})`,
  };
}

export function sampleCycle(t: number, reverse: boolean) {
  // Rest-to-rest quintic interpolation keeps velocity and acceleration continuous.
  function ease(from: number, to: number) {
    const u = Math.min(1, Math.max(0, (t-from)/(to-from)));
    return u*u*u*(10 + u*(-15 + 6*u));
  }
  const from = reverse ? 294 : 125, to = reverse ? 125 : 294;
  const step = ease(.4,.65);
  const x = from + (to-from)*step;
  const y = 186 + 79*ease(0,.16) - 101*ease(.24,.4) - 168*step*(1-step)
    + 101*ease(.65,.8) - 79*ease(.87,1);
  const width = 37 - 5*ease(.16,.24) + 5*ease(.8,.87);
  const partY = t >= .24 && t <= .8 ? y+86 : 351;
  const stage = t < .24 ? 'Pick' : t < .65 ? 'Transfer' : t < 1 ? 'Place' : 'Cycle complete';
  return { x, y, width, partX: x, partY, stage };
}
