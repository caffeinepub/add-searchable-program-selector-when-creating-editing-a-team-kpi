import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import DashboardOverview from '../components/DashboardOverview';
import ProgramTimelineSection from '../components/ProgramTimelineSection';
import TeamKPISection from '../components/TeamKPISection';
import ReportsSection from '../components/ReportsSection';
import KaryawanSection from '../components/KaryawanSection';
import UnitDivisiSection from '../components/UnitDivisiSection';
import ProgramCalendarSection from '../components/ProgramCalendarSection';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Calendar, Target, FileText, Users, Building2, CalendarDays } from 'lucide-react';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="programs" className="gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Program</span>
            </TabsTrigger>
            <TabsTrigger value="kpis" className="gap-2">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">KPI</span>
            </TabsTrigger>
            <TabsTrigger value="employees" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Karyawan</span>
            </TabsTrigger>
            <TabsTrigger value="departments" className="gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Unit</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-2">
              <CalendarDays className="h-4 w-4" />
              <span className="hidden sm:inline">Kalender</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Laporan</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <DashboardOverview />
          </TabsContent>

          <TabsContent value="programs" className="space-y-6">
            <ProgramTimelineSection />
          </TabsContent>

          <TabsContent value="kpis" className="space-y-6">
            <TeamKPISection />
          </TabsContent>

          <TabsContent value="employees" className="space-y-6">
            <KaryawanSection />
          </TabsContent>

          <TabsContent value="departments" className="space-y-6">
            <UnitDivisiSection />
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <ProgramCalendarSection />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <ReportsSection />
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
