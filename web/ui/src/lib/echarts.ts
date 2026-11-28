// The dashboard's echarts build: core plus only the charts and components it
// draws, instead of the full ~1 MB bundle. Imported lazily by DashboardPage.
// The dark theme is registered by echarts/core itself; LegacyGridContainLabel
// keeps grid.containLabel working, which echarts 6 moved out of the core.
import * as echarts from "echarts/core"
import { LineChart, PieChart } from "echarts/charts"
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components"
import { LegacyGridContainLabel } from "echarts/features"
import { CanvasRenderer } from "echarts/renderers"

echarts.use([
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  LegacyGridContainLabel,
  CanvasRenderer,
])

export { echarts }
