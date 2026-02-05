import { useState, useEffect } from 'react';
import { useCreateUnitDivisi, useUpdateUnitDivisi } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UnitDivisi } from '../backend';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unitDivisi?: UnitDivisi;
}

export default function UnitDivisiDialog({ open, onOpenChange, unitDivisi }: Props) {
  const [formData, setFormData] = useState({
    namaUnit: '',
    deskripsi: '',
    kepalaUnit: '',
  });

  const createUnitDivisi = useCreateUnitDivisi();
  const updateUnitDivisi = useUpdateUnitDivisi();

  useEffect(() => {
    if (unitDivisi) {
      setFormData({
        namaUnit: unitDivisi.namaUnit,
        deskripsi: unitDivisi.deskripsi,
        kepalaUnit: unitDivisi.kepalaUnit,
      });
    } else {
      setFormData({
        namaUnit: '',
        deskripsi: '',
        kepalaUnit: '',
      });
    }
  }, [unitDivisi, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.namaUnit.trim()) {
      toast.error('Mohon lengkapi field yang wajib diisi');
      return;
    }

    const input: UnitDivisi = {
      id: unitDivisi?.id || BigInt(0),
      namaUnit: formData.namaUnit,
      deskripsi: formData.deskripsi,
      kepalaUnit: formData.kepalaUnit,
    };

    try {
      if (unitDivisi) {
        await updateUnitDivisi.mutateAsync({ id: unitDivisi.id, input });
        toast.success('Unit/Divisi berhasil diperbarui');
      } else {
        await createUnitDivisi.mutateAsync(input);
        toast.success('Unit/Divisi berhasil ditambahkan');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(unitDivisi ? 'Gagal memperbarui unit/divisi' : 'Gagal menambahkan unit/divisi');
      console.error(error);
    }
  };

  const isPending = createUnitDivisi.isPending || updateUnitDivisi.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{unitDivisi ? 'Edit Unit/Divisi' : 'Tambah Unit/Divisi Baru'}</DialogTitle>
          <DialogDescription>
            {unitDivisi ? 'Perbarui informasi unit/divisi' : 'Tambahkan unit/divisi baru ke sistem'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="namaUnit">Nama Unit *</Label>
            <Input
              id="namaUnit"
              value={formData.namaUnit}
              onChange={(e) => setFormData({ ...formData, namaUnit: e.target.value })}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deskripsi">Deskripsi</Label>
            <Textarea
              id="deskripsi"
              value={formData.deskripsi}
              onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
              disabled={isPending}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kepalaUnit">Kepala Unit</Label>
            <Input
              id="kepalaUnit"
              value={formData.kepalaUnit}
              onChange={(e) => setFormData({ ...formData, kepalaUnit: e.target.value })}
              disabled={isPending}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                unitDivisi ? 'Perbarui' : 'Tambah'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
