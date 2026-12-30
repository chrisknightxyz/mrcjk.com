// Written with the pictures in public/shots: where each screen's corners are, from 0 to 1, clockwise from the top left.
export const shots: Record<string, { ratio: number; front: boolean; quad: [number, number][] }> = {
  flowers: { ratio: 1.5, front: false, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  flowersT: { ratio: 0.75, front: false, quad: [[0.19351, 0.18289], [0.6102, 0.189], [0.62622, 0.86683], [0.19948, 0.87839]] },
  plumbing: { ratio: 1.5, front: false, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  plumbingT: { ratio: 0.75, front: false, quad: [[0.1794, 0.19647], [0.63582, 0.18798], [0.62351, 0.96916], [0.15112, 0.95273]] },
  payroll: { ratio: 1.5, front: false, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  payrollT: { ratio: 0.75, front: false, quad: [[0.28955, 0.17813], [0.70943, 0.17082], [0.69911, 0.87898], [0.26915, 0.86577]] },
};
