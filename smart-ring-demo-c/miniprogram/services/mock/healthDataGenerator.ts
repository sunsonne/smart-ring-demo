/* eslint-disable */
/**
 * MOCK 心率/血氧/睡眠 假数据生成器
 * ⚠️ 仅 Demo 演示用,真实数值规则由算法工程师 T3 定义
 *
 * 4 种 scenario:
 *   NORMAL    静息 60-75,白天 70-90,血氧 96-99
 *   SLEEP     夜间 55-65,深睡占比高,血氧 96-98
 *   EXERCISE  含峰值段 140-160,血氧 95-99
 *   ABNORMAL  14:00 起 5 分钟持续 110+,触发"健康参考提醒"
 */

import type { HealthScenario, ReportDetail } from '../types'

interface DailyMetrics {
  hr: ReportDetail['hr']
  spo2: ReportDetail['spo2']
  sleep: ReportDetail['sleep']
  motion: ReportDetail['motion']
}

// 用 daysAgo 派生稳定 seed,保证同一报告每次打开数据一致
function seededRandom(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function rangeRandom(rand: () => number, min: number, max: number): number {
  return min + rand() * (max - min)
}

/**
 * 生成 24 个时刻点(每小时一个,简化版,够主页/详情图表展示)
 */
function buildSeries(
  scenario: HealthScenario,
  baseTs: number,
  rand: () => number,
): Array<{ tsUtc: number; value: number }> {
  const series: Array<{ tsUtc: number; value: number }> = []
  for (let h = 0; h < 24; h++) {
    let value: number
    switch (scenario) {
      case 'SLEEP':
        value = h >= 22 || h < 7 ? rangeRandom(rand, 55, 65) : rangeRandom(rand, 70, 85)
        break
      case 'EXERCISE':
        // 早上 7-8 点跑步,下午 18-19 点健身
        if ((h >= 7 && h < 9) || (h >= 18 && h < 20)) value = rangeRandom(rand, 130, 155)
        else value = rangeRandom(rand, 70, 90)
        break
      case 'ABNORMAL':
        // 14 点持续偏快
        if (h === 14) value = rangeRandom(rand, 108, 118)
        else value = rangeRandom(rand, 70, 90)
        break
      default: // NORMAL
        value = h >= 22 || h < 7 ? rangeRandom(rand, 60, 72) : rangeRandom(rand, 72, 88)
    }
    series.push({ tsUtc: baseTs + h * 3_600_000, value: Math.round(value) })
  }
  return series
}

function buildSpo2(
  scenario: HealthScenario,
  baseTs: number,
  rand: () => number,
): Array<{ tsUtc: number; value: number }> {
  const series: Array<{ tsUtc: number; value: number }> = []
  for (let h = 0; h < 24; h++) {
    let value: number
    if (scenario === 'EXERCISE' && ((h >= 7 && h < 9) || (h >= 18 && h < 20))) {
      value = rangeRandom(rand, 94, 96)
    } else {
      value = rangeRandom(rand, 96, 99)
    }
    series.push({ tsUtc: baseTs + h * 3_600_000, value: Math.round(value * 10) / 10 })
  }
  return series
}

export function generateDailyMetrics(scenario: HealthScenario, dateBaseTs: number, daysAgo: number): DailyMetrics {
  const rand = seededRandom(daysAgo * 31 + scenario.length)
  const hrSeries = buildSeries(scenario, dateBaseTs, rand)
  const spo2Series = buildSpo2(scenario, dateBaseTs, rand)

  const hrValues = hrSeries.map((p) => p.value)
  const restingHr = Math.min(...hrSeries.slice(0, 7).concat(hrSeries.slice(22)).map((p) => p.value))
  const spo2Values = spo2Series.map((p) => p.value)

  const sleepBase = {
    NORMAL: { total: 420, deep: 110, light: 240, rem: 60, awake: 10 },
    SLEEP: { total: 510, deep: 165, light: 270, rem: 70, awake: 5 },
    EXERCISE: { total: 390, deep: 105, light: 220, rem: 55, awake: 10 },
    ABNORMAL: { total: 360, deep: 80, light: 230, rem: 40, awake: 10 },
  }[scenario]

  const stepsBase = scenario === 'EXERCISE' ? 12000 : scenario === 'SLEEP' ? 4500 : 7800
  const activeBase = scenario === 'EXERCISE' ? 75 : 35

  return {
    hr: {
      resting: Math.round(restingHr),
      avg: Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length),
      max: Math.max(...hrValues),
      min: Math.min(...hrValues),
      series: hrSeries,
    },
    spo2: {
      avg: Math.round((spo2Values.reduce((a, b) => a + b, 0) / spo2Values.length) * 10) / 10,
      min: Math.min(...spo2Values),
      series: spo2Series,
    },
    sleep: {
      totalMin: sleepBase.total,
      deepMin: sleepBase.deep,
      lightMin: sleepBase.light,
      remMin: sleepBase.rem,
      awakeMin: sleepBase.awake,
    },
    motion: {
      steps: stepsBase + Math.round(rand() * 1000),
      activeMin: activeBase + Math.round(rand() * 15),
    },
  }
}

/**
 * 生成单 tick(供 MockBleClient 数据流使用,Demo 中仅做演示)
 */
export function generateTick(scenario: HealthScenario): { hr: number; spo2: number } {
  const rand = Math.random
  switch (scenario) {
    case 'SLEEP':
      return { hr: 55 + Math.round(rand() * 10), spo2: 96 + Math.round(rand() * 2) }
    case 'EXERCISE':
      return { hr: 130 + Math.round(rand() * 25), spo2: 94 + Math.round(rand() * 4) }
    case 'ABNORMAL':
      return { hr: 105 + Math.round(rand() * 15), spo2: 96 + Math.round(rand() * 3) }
    default:
      return { hr: 70 + Math.round(rand() * 18), spo2: 96 + Math.round(rand() * 3) }
  }
}
