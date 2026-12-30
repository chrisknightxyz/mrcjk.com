// Written with the pictures in public/shots: where each screen's corners are, from 0 to 1, clockwise from the top left.
export const shots: Record<string, { ratio: number; src: string; front: string; quad: [number, number][] }> = {
  flowers: { ratio: 1.5, src: "/shots/flowers.208e53.webp", front: "/shots/flowers-front.0b0f21.webp", quad: [[0.03977, 0.08338], [0.78037, 0.08338], [0.77729, 0.77417], [0.04482, 0.77417]] },
  flowersT: { ratio: 0.75, src: "/shots/flowersT.38946d.webp", front: "/shots/flowersT-front.5e5289.webp", quad: [[0.15637, 0.12151], [0.65315, 0.1288], [0.6728, 0.93783], [0.16405, 0.95163]] },
  plumbing: { ratio: 1.5, src: "/shots/plumbing.977cf8.webp", front: "/shots/plumbing-front.505d94.webp", quad: [[0.21019, 0.1565], [0.9776, 0.11653], [0.97334, 0.89862], [0.21246, 0.84166]] },
  plumbingT: { ratio: 0.75, src: "/shots/plumbingT.b317ff.webp", front: "/shots/plumbingT-front.ef5a5d.webp", quad: [[0.13874, 0.1622], [0.64654, 0.15275], [0.63267, 1.02213], [0.1071, 1.00384]] },
  payroll: { ratio: 1.5, src: "/shots/payroll.ed5edd.webp", front: "/shots/payroll-front.e5992c.webp", quad: [[0.03979, 0.07177], [0.75609, 0.0735], [0.76931, 0.71773], [0.0589, 0.78365]] },
  payrollT: { ratio: 0.75, src: "/shots/payrollT.55c8bc.webp", front: "/shots/payrollT-front.8a3e85.webp", quad: [[0.25961, 0.11583], [0.76107, 0.10711], [0.74904, 0.95233], [0.23553, 0.93656]] },
};
