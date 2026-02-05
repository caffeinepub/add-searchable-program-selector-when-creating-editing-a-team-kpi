import { useState, useEffect } from 'react';
import { useCreateProgramTimeline, useUpdateProgramTimeline, useGetUnitDivisiDropdownOptions, useGetKaryawanDropdownOptions } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { StatusTimeline, type ProgramTimeline } from '../backend';
import { Principal } from '@icp-sdk/core/principal';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  program?: ProgramTimeline;
}

export default function ProgramTimelineDialog({ open, onOpenChange, program }: Props) {
  const [formData, setFormData] = useState({
    namaProgram: '',
    deskripsi: '',
    unitDivisiId: '',
    penanggungJawabId: '',
    tanggalMulai: '',
    tanggalSelesai: '',
    status: StatusTimeline.Perencanaan,
    progress: 0,
  });

  const createProgram = useCreateProgramTimeline();
  const updateProgram = useUpdateProgramTimeline();
  const { data: unitDivisiOptions = [], isLoading: loadingUnits } = useGetUnitDivisiDropdownOptions();
  const { data: karyawanOptions = [], isLoading: loadingKaryawan } = useGetKaryawanDropdownOptions();

  useEffect(() => {
    if (program) {
      setFormData({
        namaProgram: program.namaProgram,
        deskripsi: program.deskripsi,
        unitDivisiId: program.unitDivisiId.toString(),
        penanggungJawabId: program.penanggungJawabId.toString(),
        tanggalMulai: program.tanggalMulai,
        tanggalSelesai: program.tanggalSelesai,
        status: program.status,
        progress: Number(program.progress),
      });
    } else {
      setFormData({
        namaProgram: '',
        deskripsi: '',
        unitDivisiId: '',
        penanggungJawabId: '',
        tanggalMulai: '',
        tanggalSelesai: '',
        status: StatusTimeline.Perencanaan,
        progress: 0,
      });
    }
  }, [program, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.namaProgram.trim() || !formData.unitDivisiId) {
      toast.error('Mohon lengkapi field yang wajib diisi');
      return;
    }

    const input: ProgramTimeline = {
      id: program?.id || BigInt(0),
      namaProgram: formData.namaProgram,
      deskripsi: formData.deskripsi,
      unitDivisiId: BigInt(formData.unitDivisiId),
      penanggungJawabId: formData.penanggungJawabId ? BigInt(formData.penanggungJawabId) : BigInt(0),
      tanggalMulai: formData.tanggalMulai,
      tanggalSelesai: formData.tanggalSelesai,
      status: formData.status,
      progress: BigInt(formData.progress),
      createdBy: program?.createdBy || Principal.anonymous(),
    };

    try {
      if (program) {
        await updateProgram.mutateAsync({ id: program.id, input });
        toast.success('Program berhasil diperbarui');
      } else {
        await createProgram.mutateAsync(input);
        toast.success('Program berhasil ditambahkan');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(program ? 'Gagal memperbarui program' : 'Gagal menambahkan program');
      console.error(error);
    }
  };

  const isPending = createProgram.isPending || updateProgram.isPending;
  const isLoadingOptions = loadingUnits || loadingKaryawan;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{program ? 'Edit Program' : 'Tambah Program Baru'}</DialogTitle>
          <DialogDescription>
            {program ? 'Perbarui informasi program' : 'Tambahkan program timeline baru'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="namaProgram">Nama Program *</Label>
              <Input
                id="namaProgram"
                value={formData.namaProgram}
                onChange={(e) => setFormData({ ...formData, namaProgram: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="col-span-2 space-y-2">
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
              <Label htmlFor="unitDivisi">Unit/Divisi *</Label>
              <Select
                value={formData.unitDivisiId}
                onValueChange={(value) => setFormData({ ...formData, unitDivisiId: value })}
                disabled={isPending || isLoadingOptions}
              >
                <SelectTrigger id="unitDivisi">
                  <SelectValue placeholder={isLoadingOptions ? "Memuat..." : "Pilih Unit/Divisi"} />
                </SelectTrigger>
                <SelectContent>
                  {unitDivisiOptions.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      Belum ada unit/divisi
                    </div>
                  ) : (
                    unitDivisiOptions.map((option) => (
                      <SelectItem key={option.id.toString()} value={option.id.toString()}>
                        {option.displayLabel}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="penanggungJawab">Penanggung Jawab</Label>
              <Select
                value={formData.penanggungJawabId}
                onValueChange={(value) => setFormData({ ...formData, penanggungJawabId: value })}
                disabled={isPending || isLoadingOptions}
              >
                <SelectTrigger id="penanggungJawab">
                  <SelectValue placeholder={isLoadingOptions ? "Memuat..." : "Pilih Penanggung Jawab"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Tidak ada</SelectItem>
                  {karyawanOptions.map((option) => (
                    <SelectItem key={option.id.toString()} value={option.id.toString()}>
                      {option.displayLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tanggalMulai">Tanggal Mulai</Label>
              <Input
                id="tanggalMulai"
                type="date"
                value={formData.tanggalMulai}
                onChange={(e) => setFormData({ ...formData, tanggalMulai: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tanggalSelesai">Tanggal Selesai</Label>
              <Input
                id="tanggalSelesai"
                type="date"
                value={formData.tanggalSelesai}
                onChange={(e) => setFormData({ ...formData, tanggalSelesai: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as StatusTimeline })}
                disabled={isPending}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={StatusTimeline.Perencanaan}>Perencanaan</SelectItem>
                  <SelectItem value={StatusTimeline.Berjalan}>Berjalan</SelectItem>
                  <SelectItem value={StatusTimeline.Selesai}>Selesai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="progress">Progress (%)</Label>
              <Input
                id="progress"
                type="number"
                min="0"
                max="100"
                value={formData.progress}
                onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                disabled={isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending || isLoadingOptions}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                program ? 'Perbarui' : 'Tambah'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
