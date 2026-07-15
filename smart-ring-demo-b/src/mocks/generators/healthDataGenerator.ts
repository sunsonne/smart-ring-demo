// ⚠️⚠️⚠️ DEMO ONLY · 严禁复制到生产工程 ⚠️⚠️⚠️
// 健康数据假数据生成器 — 按指标 + 时间窗动态生成 sin/cos 波形。

import type { DataPoint, Metric, SleepStagePoint } from '@/services/types';

const HOUR = 3600 * 1000;
const STEP_MS = 30 * 60 * 1000; // 30 分钟一个点,演示图表足够

function rand(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function generatePoints(
  metric: Metric,
  startMs: number,
  endMs: number,
  customerSeed: number,
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let t = startMs; t <= endMs; t += STEP_MS) {
    const dayHour = (t / HOUR) % 24;
    const isNight = dayHour < 7 || dayHour > 22;
    let value = 0;
    switch (metric) {
      case 'heart_rate':
        value = (isNight ? 58 : 75) + Math.sin(t / HOUR) * 6 + rand(t / 1000 + customerSeed) * 5;
        break;
      case 'spo2':
        value = 97 + Math.sin(t / HOUR / 3) * 1 + rand(t / 1000 + customerSeed) * 1;
        break;
      case 'temperature':
        value = 36.5 + Math.sin(t / HOUR / 6) * 0.3 + rand(t / 1000 + customerSeed) * 0.2;
        break;
      case 'steps':
        value = isNight ? 0 : Math.floor(rand(t / 1000 + customerSeed) * 400);
        break;
      case 'sleep':
        value = isNight ? 1 + Math.floor(rand(t / 1000 + customerSeed) * 4) : 0;
        break;
    }
    points.push({
      ts: new Date(t).toISOString(),
      value: Math.round(value * 10) / 10,
    });
  }
  return points;
}

export function generateSleepStages(startMs: number, endMs: number): SleepStagePoint[] {
  const points: SleepStagePoint[] = [];
  const DAY = 24 * HOUR;
  for (let t = startMs; t <= endMs; t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10);
    points.push({
      ts: d,
      awake: 30 + Math.floor(rand(t) * 30),
      light: 200 + Math.floor(rand(t + 1) * 60),
      deep: 80 + Math.floor(rand(t + 2) * 40),
      rem: 60 + Math.floor(rand(t + 3) * 40),
    });
  }
  return points;
}
