// Written with the pictures in public/shots: where each screen's corners are, from 0 to 1, clockwise from the top left.
export const shots: Record<string, { ratio: number; front: boolean; quad: [number, number][] }> = {
  flowers: { ratio: 1.5, front: true, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  flowersT: { ratio: 0.75, front: false, quad: [[0.15637, 0.12151], [0.65315, 0.1288], [0.6728, 0.93783], [0.16405, 0.95163]] },
  plumbing: { ratio: 1.5, front: false, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  plumbingT: { ratio: 0.75, front: false, quad: [[0.1533, 0.13772], [0.69921, 0.12759], [0.6859, 1.05997], [0.12083, 1.04035]] },
  payroll: { ratio: 1.5, front: false, quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  payrollT: { ratio: 0.75, front: false, quad: [[0.28955, 0.17813], [0.70943, 0.17082], [0.69911, 0.87898], [0.26915, 0.86577]] },
};
