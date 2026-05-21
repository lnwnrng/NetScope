// Shared ECharts styling for the light minimalist theme. Keeps the three
// charts consistent: one signature accent over a calm neutral ramp, hairline
// axes/splits, and a clean light tooltip.

export const CHART = {
  accent: '#64748B',
  accentLight: '#CBD5E1',
  accentArea: 'rgba(100,116,139,0.12)',
  ink: '#18181B',
  inkSoft: '#52525B',
  neutral: '#A1A1AA',
  neutralStrong: '#475569',
  axisLabel: '#71717A',
  axisLine: '#E5E5E5',
  splitLine: '#EFEFF1',
  fontFamily: 'Inter, "Microsoft YaHei", system-ui, sans-serif',
}

export function compactBytes(v: number): string {
  if (v >= 1024 ** 3) return (v / 1024 ** 3).toFixed(1) + 'G'
  if (v >= 1024 ** 2) return (v / 1024 ** 2).toFixed(1) + 'M'
  if (v >= 1024) return (v / 1024).toFixed(1) + 'K'
  return String(v)
}

export const baseTextStyle = {
  fontFamily: CHART.fontFamily,
  color: CHART.ink,
}

export const lightTooltip = {
  backgroundColor: '#FFFFFF',
  borderColor: CHART.axisLine,
  borderWidth: 1,
  padding: [6, 10] as [number, number],
  textStyle: { color: CHART.ink, fontSize: 11, fontFamily: CHART.fontFamily },
  extraCssText: 'box-shadow: 0 6px 24px rgba(24,24,27,0.10); border-radius: 10px;',
}

export const axisLabelStyle = { color: CHART.axisLabel, fontSize: 10, fontFamily: CHART.fontFamily }
export const axisLineStyle = { lineStyle: { color: CHART.axisLine } }
export const splitLineStyle = { lineStyle: { color: CHART.splitLine } }
