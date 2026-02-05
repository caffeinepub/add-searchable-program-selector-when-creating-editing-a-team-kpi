import { useGetAllProgramTimelines, useGetActiveProgramTimelines, useGetWeeklyActivePrograms, useGetAllTeamKPIs, useGetActiveKPICount, useGetAllUnitDivisis, useGetAllKaryawans } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, TrendingUp, Target, CheckCircle2 } from 'lucide-react';
import { StatusTimeline, StatusKPI } from '../backend';
import ProgramProgressChart from './ProgramProgressChart';
import KPIAchievementChart from './KPIAchievementChart';
import WeeklyActiveProgramsList from './WeeklyActiveProgramsList';
import EmptyStateMessage from './EmptyStateMessage';

export default function DashboardOverview() {
  const { data: allPrograms = [], isLoading: programsLoading } = useGetAllProgramTimelines();
  const { data: activePrograms = [] } = useGetActiveProgramTimelines();
  const { data: weeklyPrograms = [] } = useGetWeeklyActivePrograms();
  const { data: allKPIs = [], isLoading: kpisLoading } = useGetAllTeamKPIs();
  const { data: activeKPICount = BigInt(0) } = useGetActiveKPICount();
  const { data: unitDivisis = [], isLoading: unitsLoading } = useGetAllUnitDivisis();
  const { data: karyawans = [], isLoading: employeesLoading } = useGetAllKaryawans();

  const ongoingPrograms = allPrograms.filter(p => p.status === StatusTimeline.Berjalan).length;
  const achievedKPIs = allKPIs.filter(k => k.status === StatusKPI.Tercapai).length;
  const achievementPercentage = allKPIs.length > 0 ? Math.round((achievedKPIs / allKPIs.length) * 100) : 0;

  const isLoading = programsLoading || kpisLoading || unitsLoading || employeesLoading;
  const hasNoData = !isLoading && allPrograms.length === 0 && allKPIs.length === 0 && unitDivisis.length === 0 && karyawans.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Ringkasan program dan KPI organisasi Anda</p>
      </div>

      {hasNoData && (
        <EmptyStateMessage
          title="Belum Ada Data"
          description="Sistem belum memiliki data. Silakan mulai dengan menambahkan Unit/Divisi, kemudian Karyawan, Program, dan KPI melalui tab yang tersedia di atas."
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Program Aktif</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allPrograms.length}</div>
            <p className="text-xs text-muted-foreground">Total program terdaftar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Program Berjalan</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ongoingPrograms}</div>
            <p className="text-xs text-muted-foreground">Sedang dalam pelaksanaan</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">KPI Aktif</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(activeKPICount)}</div>
            <p className="text-xs text-muted-foreground">Total KPI terdaftar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pencapaian KPI</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{achievementPercentage}%</div>
            <p className="text-xs text-muted-foreground">{achievedKPIs} dari {allKPIs.length} KPI tercapai</p>
          </CardContent>
        </Card>
      </div>

      <WeeklyActiveProgramsList 
        programs={weeklyPrograms} 
        unitDivisis={unitDivisis}
        karyawans={karyawans}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <ProgramProgressChart programs={allPrograms} />
        <KPIAchievementChart kpis={allKPIs} />
      </div>
    </div>
  );
}
