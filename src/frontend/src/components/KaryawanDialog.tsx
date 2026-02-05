import { useState, useEffect } from 'react';
import { useCreateKaryawan, useUpdateKaryawan, useGetUnitDivisiDropdownOptions } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Karyawan } from '../backend';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  karyawan?: Karyawan;
}

export default function KaryawanDialog({ open, onOpenChange, karyawan }: Props) {
  const [formData, setFormData] = useState({
    nama: '',
    posisi: '',
    unitDivisiId: '',
    email: '',
  });

  const createKaryawan = useCreateKaryawan();
  const updateKaryawan = useUpdateKaryawan();
  const { data: unitDivisiOptions = [], isLoading: loadingUnits } = useGetUnitDivisiDropdownOptions();

  useEffect(() => {
    if (karyawan) {
      setFormData({
        nama: karyawan.nama,
        posisi: karyawan.posisi,
        unitDivisiId: karyawan.unitDivisiId.toString(),
        email: karyawan.email,
      });
    } else {
      setFormData({
        nama: '',
        posisi: '',
        unitDivisiId: '',
        email: '',
      });
    }
  }, [karyawan, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nama.trim() || !formData.email.trim()) {
      toast.error('Mohon lengkapi field yang wajib diisi');
      return;
    }

    const input: Karyawan = {
      id: karyawan?.id || BigInt(0),
      nama: formData.nama,
      posisi: formData.posisi,
      unitDivisiId: formData.unitDivisiId ? BigInt(formData.unitDivisiId) : BigInt(0),
      email: formData.email,
    };

    try {
      if (karyawan) {
        await updateKaryawan.mutateAsync({ id: karyawan.id, input });
        toast.success('Karyawan berhasil diperbarui');
      } else {
        await createKaryawan.mutateAsync(input);
        toast.success('Karyawan berhasil ditambahkan');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(karyawan ? 'Gagal memperbarui karyawan' : 'Gagal menambahkan karyawan');
      console.error(error);
    }
  };

  const isPending = createKaryawan.isPending || updateKaryawan.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{karyawan ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}</DialogTitle>
          <DialogDescription>
            {karyawan ? 'Perbarui informasi karyawan' : 'Tambahkan karyawan baru ke sistem'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nama">Nama *</Label>
            <Input
              id="nama"
              value={formData.nama}
              onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="posisi">Posisi</Label>
            <Input
              id="posisi"
              value={formData.posisi}
              onChange={(e) => setFormData({ ...formData, posisi: e.target.value })}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="unitDivisi">Unit/Divisi</Label>
            <Select
              value={formData.unitDivisiId}
              onValueChange={(value) => setFormData({ ...formData, unitDivisiId: value })}
              disabled={isPending || loadingUnits}
            >
              <SelectTrigger id="unitDivisi">
                <SelectValue placeholder={loadingUnits ? "Memuat..." : "Pilih Unit/Divisi"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Tidak ada</SelectItem>
                {unitDivisiOptions.map((option) => (
                  <SelectItem key={option.id.toString()} value={option.id.toString()}>
                    {option.displayLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isPending}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending || loadingUnits}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                karyawan ? 'Perbarui' : 'Tambah'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
