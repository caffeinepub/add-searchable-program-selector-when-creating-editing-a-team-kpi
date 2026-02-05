import { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Trash2 } from 'lucide-react';
import type { Karyawan } from '../backend';
import KaryawanDialog from './KaryawanDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import { useDeleteKaryawan, useGetAllUnitDivisis } from '../hooks/useQueries';
import { toast } from 'sonner';

interface Props {
  karyawans: Karyawan[];
  isLoading: boolean;
  canEdit: boolean;
}

export default function KaryawanTable({ karyawans, isLoading, canEdit }: Props) {
  const [editingKaryawan, setEditingKaryawan] = useState<Karyawan | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const deleteKaryawan = useDeleteKaryawan();
  const { data: unitDivisis = [] } = useGetAllUnitDivisis();

  const getUnitDivisiName = (id: bigint): string => {
    if (id === BigInt(0)) return '-';
    const unit = unitDivisis.find(u => u.id === id);
    return unit?.namaUnit || '-';
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteKaryawan.mutateAsync(deletingId);
      toast.success('Karyawan berhasil dihapus');
      setDeletingId(null);
    } catch (error) {
      toast.error('Gagal menghapus karyawan');
      console.error(error);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Memuat data...</div>;
  }

  if (karyawans.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg">
        <p className="text-muted-foreground">Belum ada karyawan yang terdaftar</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Posisi</TableHead>
              <TableHead>Unit/Divisi</TableHead>
              <TableHead>Email</TableHead>
              {canEdit && <TableHead className="text-right">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {karyawans.map((karyawan) => (
              <TableRow key={karyawan.id.toString()}>
                <TableCell className="font-medium">{karyawan.nama}</TableCell>
                <TableCell>{karyawan.posisi}</TableCell>
                <TableCell>{getUnitDivisiName(karyawan.unitDivisiId)}</TableCell>
                <TableCell>{karyawan.email}</TableCell>
                {canEdit && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingKaryawan(karyawan)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingId(karyawan.id)}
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

      {editingKaryawan && (
        <KaryawanDialog
          open={!!editingKaryawan}
          onOpenChange={(open) => !open && setEditingKaryawan(null)}
          karyawan={editingKaryawan}
        />
      )}

      <DeleteConfirmDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={handleDelete}
        title="Hapus Karyawan"
        description="Apakah Anda yakin ingin menghapus karyawan ini? Tindakan ini tidak dapat dibatalkan."
        isDeleting={deleteKaryawan.isPending}
      />
    </>
  );
}
