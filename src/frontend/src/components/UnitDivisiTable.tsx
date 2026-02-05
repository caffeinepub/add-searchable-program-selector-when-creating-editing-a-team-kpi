import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { UnitDivisi } from '../backend';
import UnitDivisiDialog from './UnitDivisiDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { useDeleteUnitDivisi } from '../hooks/useQueries';
import { toast } from 'sonner';

interface Props {
  unitDivisis: UnitDivisi[];
  isLoading: boolean;
  canEdit: boolean;
}

export default function UnitDivisiTable({ unitDivisis, isLoading, canEdit }: Props) {
  const [editingUnitDivisi, setEditingUnitDivisi] = useState<UnitDivisi | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const deleteUnitDivisi = useDeleteUnitDivisi();

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteUnitDivisi.mutateAsync(deletingId);
      toast.success('Unit/Divisi berhasil dihapus');
      setDeletingId(null);
    } catch (error) {
      toast.error('Gagal menghapus unit/divisi');
      console.error(error);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Memuat data...</div>;
  }

  if (unitDivisis.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg">
        <p className="text-muted-foreground">Belum ada unit/divisi yang terdaftar</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Unit</TableHead>
              <TableHead>Deskripsi</TableHead>
              <TableHead>Kepala Unit</TableHead>
              {canEdit && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {unitDivisis.map((unitDivisi) => (
              <TableRow key={unitDivisi.id.toString()}>
                <TableCell className="font-medium">{unitDivisi.namaUnit}</TableCell>
                <TableCell>{unitDivisi.deskripsi}</TableCell>
                <TableCell>{unitDivisi.kepalaUnit}</TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingUnitDivisi(unitDivisi)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingId(unitDivisi.id)}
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

      {editingUnitDivisi && (
        <UnitDivisiDialog
          open={!!editingUnitDivisi}
          onOpenChange={(open) => !open && setEditingUnitDivisi(null)}
          unitDivisi={editingUnitDivisi}
        />
      )}

      <DeleteConfirmDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Hapus Unit/Divisi"
        description="Apakah Anda yakin ingin menghapus unit/divisi ini? Tindakan ini tidak dapat dibatalkan."
        isDeleting={deleteUnitDivisi.isPending}
      />
    </>
  );
}
