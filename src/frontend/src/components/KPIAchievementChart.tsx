import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import type { TeamKPI } from '../backend';
import { StatusKPI } from '../backend';

interface Props {
  kpis: TeamKPI[];
}

export default function KPIAchievementChart({ kpis }: Props) {
  const tercapai = kpis.filter(k => k.status === StatusKPI.Tercapai).length;
  const dalamProgres = kpis.filter(k => k.status === StatusKPI.DalamProgres).length;
  const belumTercapai = kpis.filter(k => k.status === StatusKPI.BelumTercapai).length;
  const total = kpis.length;

  const chartData = [
    {
      name: 'Tercapai',
      value: tercapai,
      color: 'oklch(var(--chart-2))',
      percentage: total > 0 ? ((tercapai / total) * 100).toFixed(1) : '0',
    },
    {
      name: 'Dalam Progres',
      value: dalamProgres,
      color: 'oklch(var(--chart-3))',
      percentage: total > 0 ? ((dalamProgres / total) * 100).toFixed(1) : '0',
    },
    {
      name: 'Belum Tercapai',
      value: belumTercapai,
      color: 'oklch(var(--chart-4))',
      percentage: total > 0 ? ((belumTercapai / total) * 100).toFixed(1) : '0',
    },
  ];

  const chartConfig = {
    value: {
      label: 'Jumlah KPI',
    },
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent === 0) return null;

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="font-semibold text-sm"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pencapaian KPI</CardTitle>
        <CardDescription>Distribusi status KPI tim dalam bentuk donut chart</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomLabel}
                outerRadius={100}
                innerRadius={60}
                fill="#8884d8"
                dataKey="value"
                paddingAngle={2}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <ChartTooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{data.name}</span>
                            <span className="text-sm font-bold">{data.value}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {data.percentage}% dari total
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value, entry: any) => `${value}: ${entry.payload.value}`}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
