import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Edit, Trash2 } from 'lucide-react';
import { StatusTimeline, type ProgramTimeline } from '../backend';
import ProgramTimelineDialog from './ProgramTimelineDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { useDeleteProgramTimeline, useGetAllUnitDivisis, useGetAllKaryawans } from '../hooks/useQueries';
import { toast } from 'sonner';

interface Props {
  programs: ProgramTimeline[];
  isLoading: boolean;
  canEdit: boolean;
}

export default function ProgramTimelineTable({ programs, isLoading, canEdit }: Props) {
  const [editingProgram, setEditingProgram] = useState<ProgramTimeline | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const deleteProgram = useDeleteProgramTimeline();
  const { data: unitDivisis = [] } = useGetAllUnitDivisis();
  const { data: karyawans = [] } = useGetAllKaryawans();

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
        return <Badge variant="secondary">Perencanaan</Badge>;
      case StatusTimeline.Berjalan:
        return <Badge className="bg-chart-2 text-white">Berjalan</Badge>;
      case StatusTimeline.Selesai:
        return <Badge className="bg-chart-1 text-white">Selesai</Badge>;
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteProgram.mutateAsync(deletingId);
      toast.success('Program berhasil dihapus');
      setDeletingId(null);
    } catch (error) {
      toast.error('Gagal menghapus program');
      console.error(error);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Memuat data...</div>;
  }

  if (programs.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg">
        <p className="text-muted-foreground">Belum ada program yang terdaftar</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Program</TableHead>
              <TableHead>Unit/Divisi</TableHead>
              <TableHead>Penanggung Jawab</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
              {canEdit && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {programs.map((program) => (
              <TableRow key={program.id.toString()}>
                <TableCell className="font-medium">{program.namaProgram}</TableCell>
                <TableCell>{getUnitDivisiName(program.unitDivisiId)}</TableCell>
                <TableCell>{getKaryawanName(program.penanggungJawabId)}</TableCell>
                <TableCell className="text-sm">
                  {program.tanggalMulai} - {program.tanggalSelesai}
                </TableCell>
                <TableCell>{getStatusBadge(program.status)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={Number(program.progress)} className="w-20" />
                    <span className="text-sm text-muted-foreground">{Number(program.progress)}%</span>
                  </div>
                </TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingProgram(program)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingId(program.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {editingProgram && (
        <ProgramTimelineDialog
          open={!!editingProgram}
          onOpenChange={(open) => !open && setEditingProgram(null)}
          program={editingProgram}
        />
      )}

      <DeleteConfirmDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Hapus Program"
        description="Apakah Anda yakin ingin menghapus program ini? Tindakan ini tidak dapat dibatalkan."
        isDeleting={deleteProgram.isPending}
      />
    </>
  );
}
