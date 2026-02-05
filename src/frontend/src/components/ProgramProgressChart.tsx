import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import type { ProgramTimeline } from '../backend';
import { StatusTimeline } from '../backend';

interface Props {
  programs: ProgramTimeline[];
}

export default function ProgramProgressChart({ programs }: Props) {
  const perencanaan = programs.filter(p => p.status === StatusTimeline.Perencanaan).length;
  const berjalan = programs.filter(p => p.status === StatusTimeline.Berjalan).length;
  const selesai = programs.filter(p => p.status === StatusTimeline.Selesai).length;
  const total = programs.length;

  const chartData = [
    {
      name: 'Perencanaan',
      value: perencanaan,
      color: 'oklch(var(--chart-1))',
      percentage: total > 0 ? ((perencanaan / total) * 100).toFixed(1) : '0',
    },
    {
      name: 'Berjalan',
      value: berjalan,
      color: 'oklch(var(--chart-2))',
      percentage: total > 0 ? ((berjalan / total) * 100).toFixed(1) : '0',
    },
    {
      name: 'Selesai',
      value: selesai,
      color: 'oklch(var(--chart-3))',
      percentage: total > 0 ? ((selesai / total) * 100).toFixed(1) : '0',
    },
  ];

  const chartConfig = {
    value: {
      label: 'Jumlah Program',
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
        <CardTitle>Progress Program</CardTitle>
        <CardDescription>Distribusi status program dalam bentuk donut chart</CardDescription>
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
