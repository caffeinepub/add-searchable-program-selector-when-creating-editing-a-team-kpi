import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from 'lucide-react';
import type { ProgramTimeline, UnitDivisi, Karyawan } from '../backend';
import { StatusTimeline } from '../backend';

interface Props {
  programs: ProgramTimeline[];
  unitDivisis: UnitDivisi[];
  karyawans: Karyawan[];
}

export default function WeeklyActiveProgramsList({ programs, unitDivisis, karyawans }: Props) {
  const getUnitDivisiName = (id: bigint): string => {
    const unit = unitDivisis.find(u => u.id === id);
    return unit?.namaUnit || '-';
  };

  const getKaryawanName = (id: bigint): string => {
    if (id === BigInt(0)) return '-';
    const karyawan = karyawans.find(k => k.id === id);
    return karyawan?.nama || '-';
  };

  const getStatusBadge = (status: StatusTimeline) => {
    switch (status) {
      case StatusTimeline.Perencanaan:
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Perencanaan</Badge>;
      case StatusTimeline.Berjalan:
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Berjalan</Badge>;
      case StatusTimeline.Selesai:
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Selesai</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle>Program Berjalan Minggu Ini</CardTitle>
        </div>
        <CardDescription>
          Daftar program yang aktif selama minggu ini ({new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })})
        </CardDescription>
      </CardHeader>
      <CardContent>
        {programs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Tidak ada program aktif minggu ini</p>
          </div>
        ) : (
          <div className="space-y-4">
            {programs.map((program) => (
              <div
                key={program.id.toString()}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-base">{program.namaProgram}</h4>
                    {getStatusBadge(program.status)}
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>
                      <span className="font-medium">Unit/Divisi:</span> {getUnitDivisiName(program.unitDivisiId)}
                    </p>
                    <p>
                      <span className="font-medium">Penanggung Jawab:</span> {getKaryawanName(program.penanggungJawabId)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{Number(program.progress)}%</div>
                    <div className="text-xs text-muted-foreground">Progress</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
