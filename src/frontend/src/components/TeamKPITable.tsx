import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import { StatusKPI, PeriodeKPI, type TeamKPI } from '../backend';
import TeamKPIDialog from './TeamKPIDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { useDeleteTeamKPI, useGetAllProgramTimelines } from '../hooks/useQueries';
import { toast } from 'sonner';

interface Props {
  kpis: TeamKPI[];
  isLoading: boolean;
  canEdit: boolean;
}

export default function TeamKPITable({ kpis, isLoading, canEdit }: Props) {
  const [editingKPI, setEditingKPI] = useState<TeamKPI | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const deleteKPI = useDeleteTeamKPI();
  const { data: programs = [] } = useGetAllProgramTimelines();

  const getProgramName = (id: bigint): string => {
    if (id === BigInt(0)) return '-';
    const program = programs.find(p => p.id === id);
    return program?.namaProgram || '-';
  };

  const getStatusBadge = (status: StatusKPI) => {
    switch (status) {
      case StatusKPI.BelumTercapai:
        return <Badge variant="destructive">Belum Tercapai</Badge>;
      case StatusKPI.DalamProgres:
        return <Badge className="bg-chart-3 text-white">Dalam Progres</Badge>;
      case StatusKPI.Tercapai:
        return <Badge className="bg-chart-2 text-white">Tercapai</Badge>;
    }
  };

  const getPeriodeBadge = (periode: PeriodeKPI) => {
    switch (periode) {
      case PeriodeKPI.Pekanan:
        return <Badge variant="outline">Pekanan</Badge>;
      case PeriodeKPI.Bulanan:
        return <Badge variant="outline">Bulanan</Badge>;
      case PeriodeKPI.Triwulan:
        return <Badge variant="outline">Triwulan</Badge>;
      case PeriodeKPI.Tahunan:
        return <Badge variant="outline">Tahunan</Badge>;
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteKPI.mutateAsync(deletingId);
      toast.success('KPI berhasil dihapus');
      setDeletingId(null);
    } catch (error) {
      toast.error('Gagal menghapus KPI');
      console.error(error);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Memuat data...</div>;
  }

  if (kpis.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg">
        <p className="text-muted-foreground">Belum ada KPI yang terdaftar</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama KPI</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Program Terkait</TableHead>
              <TableHead>Tim/PIC</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Realisasi</TableHead>
              <TableHead>Periode</TableHead>
              <TableHead>Tanggal Mulai</TableHead>
              <TableHead>Tanggal Selesai</TableHead>
              <TableHead>Status</TableHead>
              {canEdit && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {kpis.map((kpi) => {
              const achievement = Number(kpi.targetKPI) > 0 
                ? Math.round((Number(kpi.realisasiKPI) / Number(kpi.targetKPI)) * 100)
                : 0;
              
              return (
                <TableRow key={kpi.id.toString()}>
                  <TableCell className="font-medium">{kpi.namaKPI}</TableCell>
                  <TableCell className="max-w-xs truncate">{kpi.deskripsi || '-'}</TableCell>
                  <TableCell>{getProgramName(kpi.programTerkaitId)}</TableCell>
                  <TableCell>{kpi.timPIC}</TableCell>
                  <TableCell>{Number(kpi.targetKPI)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{Number(kpi.realisasiKPI)}</span>
                      <span className="text-xs text-muted-foreground">({achievement}%)</span>
                    </div>
                  </TableCell>
                  <TableCell>{getPeriodeBadge(kpi.periode)}</TableCell>
                  <TableCell>{kpi.tanggalMulaiKPI || '-'}</TableCell>
                  <TableCell>{kpi.tanggalSelesaiKPI || '-'}</TableCell>
                  <TableCell>{getStatusBadge(kpi.status)}</TableCell>
                  {canEdit && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingKPI(kpi)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingId(kpi.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {editingKPI && (
        <TeamKPIDialog
          open={!!editingKPI}
          onOpenChange={(open) => !open && setEditingKPI(null)}
          kpi={editingKPI}
        />
      )}

      <DeleteConfirmDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Hapus KPI"
        description="Apakah Anda yakin ingin menghapus KPI ini? Tindakan ini tidak dapat dibatalkan."
        isDeleting={deleteKPI.isPending}
      />
    </>
  );
}
