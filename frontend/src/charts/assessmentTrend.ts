import type { Assessment } from '../types/assessment'
import { AssessmentType } from '../constants/enums'

function formatLabel(iso: string, index: number) {
  const d = new Date(iso)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `#${index + 1} ${mm}-${dd} ${hh}:${mi}`
}

export function assessmentTrendOption(assessments: Assessment[]) {
  const chronological = [...assessments].reverse()

  if (!chronological.length) {
    return {
      grid: { left: 36, right: 16, top: 40, bottom: 28 },
      tooltip: { trigger: 'axis' },
      legend: { top: 0, right: 0 },
      xAxis: {
        type: 'category',
        data: ['暂无数据'],
        boundaryGap: false,
      },
      yAxis: { min: 0, interval: 5 },
      series: [
        {
          name: '暂无测评',
          type: 'line',
          data: [0],
        },
      ],
    }
  }

  const allTimes = chronological.map((a) => a.completedAt)
  const xAxisData = chronological.map((a, i) => formatLabel(a.completedAt, i))

  const phq9Map = new Map<string, number>()
  const gad7Map = new Map<string, number>()

  chronological.forEach((a) => {
    if (a.type === AssessmentType.PHQ9) {
      phq9Map.set(a.completedAt, a.totalScore)
    } else if (a.type === AssessmentType.GAD7) {
      gad7Map.set(a.completedAt, a.totalScore)
    }
  })

  function fillSeries(map: Map<string, number>) {
    return allTimes.map((t) => (map.has(t) ? map.get(t)! : null))
  }

  const hasPHQ9 = phq9Map.size > 0
  const hasGAD7 = gad7Map.size > 0

  const series = []
  if (hasPHQ9) {
    series.push({
      name: 'PHQ-9 总分',
      type: 'line',
      smooth: true,
      connectNulls: true,
      areaStyle: { opacity: 0.12 },
      data: fillSeries(phq9Map),
    })
  }
  if (hasGAD7) {
    series.push({
      name: 'GAD-7 总分',
      type: 'line',
      smooth: true,
      connectNulls: true,
      areaStyle: { opacity: 0.12 },
      data: fillSeries(gad7Map),
    })
  }

  return {
    grid: { left: 36, right: 16, top: 40, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const idx = params[0].dataIndex
        const date = new Date(allTimes[idx])
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
        let html = `<div style="font-weight:700;margin-bottom:4px;">${dateStr}</div>`
        params.forEach((p: any) => {
          if (p.value != null) {
            html += `<div>${p.marker} ${p.seriesName}: <strong>${p.value}</strong> 分</div>`
          }
        })
        return html
      },
    },
    legend: { top: 0, right: 0 },
    xAxis: {
      type: 'category',
      data: xAxisData,
      boundaryGap: false,
      axisLabel: {
        rotate: 25,
        fontSize: 11,
      },
    },
    yAxis: {
      min: 0,
      interval: 5,
    },
    series,
  }
}
