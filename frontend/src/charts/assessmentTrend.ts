import type { Assessment } from '../types/assessment'
import { AssessmentType } from '../constants/enums'

export function assessmentTrendOption(assessments: Assessment[]) {
  const chronological = [...assessments].reverse()

  const phq9Data = chronological
    .filter((a) => a.type === AssessmentType.PHQ9)
    .map((a) => ({ date: a.completedAt.slice(5, 10), score: a.totalScore }))

  const gad7Data = chronological
    .filter((a) => a.type === AssessmentType.GAD7)
    .map((a) => ({ date: a.completedAt.slice(5, 10), score: a.totalScore }))

  const allDates = Array.from(
    new Set(chronological.map((a) => a.completedAt.slice(5, 10)))
  ).sort()

  function fillSeries(typed: { date: string; score: number }[]) {
    const map = new Map(typed.map((item) => [item.date, item.score]))
    return allDates.map((date) => (map.has(date) ? map.get(date)! : null))
  }

  const hasPHQ9 = phq9Data.length > 0
  const hasGAD7 = gad7Data.length > 0

  const series = []
  if (hasPHQ9) {
    series.push({
      name: 'PHQ-9 总分',
      type: 'line',
      smooth: true,
      connectNulls: true,
      areaStyle: { opacity: 0.12 },
      data: fillSeries(phq9Data),
    })
  }
  if (hasGAD7) {
    series.push({
      name: 'GAD-7 总分',
      type: 'line',
      smooth: true,
      connectNulls: true,
      areaStyle: { opacity: 0.12 },
      data: fillSeries(gad7Data),
    })
  }

  return {
    grid: { left: 36, right: 16, top: 40, bottom: 28 },
    tooltip: { trigger: 'axis' },
    legend: { top: 0, right: 0 },
    xAxis: {
      type: 'category',
      data: allDates.length ? allDates : ['暂无数据'],
      boundaryGap: false,
    },
    yAxis: {
      min: 0,
      interval: 5,
    },
    series: series.length
      ? series
      : [
          {
            name: '暂无测评',
            type: 'line',
            data: [0],
          },
        ],
  }
}
