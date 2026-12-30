// Written with the pictures in public/shots: where each screen's corners are, from 0 to 1, clockwise from the top left.
export const shots: Record<string, { ratio: number; src: string; front?: string; quad: [number, number][] }> = {
  flowers: { ratio: 1.5, src: "/shots/flowers.79f912.webp", front: "/shots/flowers-front.a916ae.webp", quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  flowersT: { ratio: 0.75, src: "/shots/flowersT.69beb2.webp", front: "/shots/flowersT-front.87a40a.webp", quad: [[0.15637, 0.12151], [0.65315, 0.1288], [0.6728, 0.93783], [0.16405, 0.95163]] },
  plumbing: { ratio: 1.5, src: "/shots/plumbing.b0845c.webp", front: "/shots/plumbing-front.87fb35.webp", quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  plumbingT: { ratio: 0.75, src: "/shots/plumbingT.239615.webp", quad: [[0.13874, 0.1622], [0.64654, 0.15275], [0.63267, 1.02213], [0.1071, 1.00384]] },
  payroll: { ratio: 1.5, src: "/shots/payroll.54bb23.webp", front: "/shots/payroll-front.d1789f.webp", quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  payrollT: { ratio: 0.75, src: "/shots/payrollT.1a2a68.webp", quad: [[0.25961, 0.11583], [0.76107, 0.10711], [0.74904, 0.95233], [0.23553, 0.93656]] },
};
