import { useState, useMemo } from 'react';
import { useGetAllProgramTimelines } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusTimeline, type ProgramTimeline } from '../backend';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function ProgramCalendarSection() {
  const { data: programs = [], isLoading } = useGetAllProgramTimelines();
  const [currentDate, setCurrentDate] = useState(new Date());

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  const previousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const getProgramsForDate = (day: number): ProgramTimeline[] => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return programs.filter(program => {
      if (!program.tanggalMulai || !program.tanggalSelesai) return false;
      return dateStr >= program.tanggalMulai && dateStr <= program.tanggalSelesai;
    });
  };

  const getStatusColor = (status: StatusTimeline) => {
    switch (status) {
      case StatusTimeline.Perencanaan:
        return 'bg-chart-3';
      case StatusTimeline.Berjalan:
        return 'bg-chart-2';
      case StatusTimeline.Selesai:
        return 'bg-chart-1';
      default:
        return 'bg-muted';
    }
  };

  const getStatusLabel = (status: StatusTimeline) => {
    switch (status) {
      case StatusTimeline.Perencanaan:
        return 'Perencanaan';
      case StatusTimeline.Berjalan:
        return 'Berjalan';
      case StatusTimeline.Selesai:
        return 'Selesai';
    }
  };

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  }, [firstDayOfMonth, daysInMonth]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">Memuat kalender...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <img src="/assets/generated/calendar-icon-transparent.dim_64x64.png" alt="" className="h-8 w-8" />
                Kalender Program
              </CardTitle>
              <CardDescription>Visualisasi timeline program dalam kalender</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={previousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-[180px] text-center font-semibold">
                {monthNames[currentMonth]} {currentYear}
              </div>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-chart-3"></div>
              <span className="text-sm">Perencanaan</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-chart-2"></div>
              <span className="text-sm">Berjalan</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-chart-1"></div>
              <span className="text-sm">Selesai</span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => (
              <div key={day} className="text-center font-semibold text-sm py-2 text-muted-foreground">
                {day}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square" />;
              }

              const dayPrograms = getProgramsForDate(day);
              const hasPrograms = dayPrograms.length > 0;

              return (
                <Popover key={day}>
                  <PopoverTrigger asChild>
                    <button
                      className={`aspect-square border rounded-lg p-1 hover:bg-accent transition-colors ${
                        hasPrograms ? 'border-primary' : 'border-border'
                      }`}
                    >
                      <div className="text-sm font-medium">{day}</div>
                      {hasPrograms && (
                        <div className="flex gap-1 mt-1 flex-wrap justify-center">
                          {dayPrograms.slice(0, 3).map((program, idx) => (
                            <div
                              key={idx}
                              className={`w-2 h-2 rounded-full ${getStatusColor(program.status)}`}
                            />
                          ))}
                          {dayPrograms.length > 3 && (
                            <div className="text-xs text-muted-foreground">+{dayPrograms.length - 3}</div>
                          )}
                        </div>
                      )}
                    </button>
                  </PopoverTrigger>
                  {hasPrograms && (
                    <PopoverContent className="w-80">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">Program pada {day} {monthNames[currentMonth]}</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {dayPrograms.map((program) => (
                            <div key={program.id.toString()} className="border rounded-lg p-2 space-y-1">
                              <div className="font-medium text-sm">{program.namaProgram}</div>
                              <div className="text-xs text-muted-foreground">
                                {program.tanggalMulai} - {program.tanggalSelesai}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className={`${getStatusColor(program.status)} text-white text-xs`}>
                                  {getStatusLabel(program.status)}
                                </Badge>
                                <span className="text-xs text-muted-foreground">{Number(program.progress)}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  )}
                </Popover>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
