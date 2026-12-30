// Written with the pictures in public/shots: where each screen's corners are, from 0 to 1, clockwise from the top left.
export const shots: Record<string, { ratio: number; src: string; front: string; quad: [number, number][] }> = {
  "flowers-w": { ratio: 1.7778, src: "/shots/flowers-w.9ba5fa.webp", front: "/shots/flowers-w-front.0ee802.webp", quad: [[0.39199, 0.18353], [0.95204, 0.18353], [0.95204, 0.8058], [0.39199, 0.8058]] },
  "flowers-t": { ratio: 0.5, src: "/shots/flowers-t.464f4f.webp", front: "/shots/flowers-t-front.672490.webp", quad: [[0.09757, 0.4497], [0.90243, 0.4497], [0.90243, 0.70121], [0.09757, 0.70121]] },
  "flowersP-w": { ratio: 1.7778, src: "/shots/flowersP-w.054e10.webp", front: "/shots/flowersP-w-front.255400.webp", quad: [[0.48322, 0.10757], [0.70514, 0.11503], [0.71451, 0.98339], [0.48643, 0.99302]] },
  "flowersP-t": { ratio: 0.5, src: "/shots/flowersP-t.91696a.webp", front: "/shots/flowersP-t-front.5ba8be.webp", quad: [[0.15958, 0.46211], [0.69991, 0.46283], [0.71422, 1.05747], [0.15873, 1.06857]] },
  "plumbing-w": { ratio: 1.7778, src: "/shots/plumbing-w.e4c4cf.webp", front: "/shots/plumbing-w-front.6b8d0b.webp", quad: [[0.38976, 0.17698], [0.96139, 0.17698], [0.96139, 0.81213], [0.38976, 0.81213]] },
  "plumbing-t": { ratio: 0.5, src: "/shots/plumbing-t.a1092a.webp", front: "/shots/plumbing-t-front.74eda7.webp", quad: [[0.08924, 0.44866], [0.91076, 0.44866], [0.91076, 0.70538], [0.08924, 0.70538]] },
  "plumbingP-w": { ratio: 1.7778, src: "/shots/plumbingP-w.dd6a89.webp", front: "/shots/plumbingP-w-front.678fff.webp", quad: [[0.48974, 0.09228], [0.72905, 0.08391], [0.73209, 1.02364], [0.4856, 1.0128]] },
  "plumbingP-t": { ratio: 0.5, src: "/shots/plumbingP-t.a2cf47.webp", front: "/shots/plumbingP-t-front.5a69e5.webp", quad: [[0.16361, 0.46063], [0.73371, 0.45982], [0.73138, 1.10389], [0.14436, 1.09138]] },
  "payroll-w": { ratio: 1.7778, src: "/shots/payroll-w.04bd70.webp", front: "/shots/payroll-w-front.ffddee.webp", quad: [[0.3958, 0.1823], [0.93366, 0.17474], [0.93568, 0.78767], [0.38754, 0.76169]] },
  "payroll-t": { ratio: 0.5, src: "/shots/payroll-t.82590e.webp", front: "/shots/payroll-t-front.b43b7f.webp", quad: [[0.11337, 0.44578], [0.88663, 0.44578], [0.89706, 0.69141], [0.10294, 0.69141]] },
  "payrollP-w": { ratio: 1.7778, src: "/shots/payrollP-w.1080b0.webp", front: "/shots/payrollP-w-front.102da4.webp", quad: [[0.52941, 0.11503], [0.75587, 0.10757], [0.7595, 0.99302], [0.52662, 0.98339]] },
  "payrollP-t": { ratio: 0.5, src: "/shots/payrollP-t.639e2c.webp", front: "/shots/payrollP-t-front.4071ef.webp", quad: [[0.24123, 0.46283], [0.78042, 0.46211], [0.77956, 1.06857], [0.22527, 1.05747]] },
};

// The dental office behind the receptionist, wide and tall.
export const dental = {"w": "/shots/dental-w.6049ff.webp", "t": "/shots/dental-t.40009c.webp"};
