import { useState, useEffect } from 'react';
import { useCreateTeamKPI, useUpdateTeamKPI, useGetProgramDropdownOptions } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { StatusKPI, PeriodeKPI, type TeamKPI } from '../backend';
import { Principal } from '@icp-sdk/core/principal';
import ProgramSearchSelect from './ProgramSearchSelect';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kpi?: TeamKPI;
}

export default function TeamKPIDialog({ open, onOpenChange, kpi }: Props) {
  const [formData, setFormData] = useState({
    namaKPI: '',
    deskripsi: '',
    programTerkaitId: '',
    timPIC: '',
    targetKPI: 0,
    realisasiKPI: 0,
    periode: PeriodeKPI.Bulanan,
    status: StatusKPI.BelumTercapai,
    tanggalMulaiKPI: '',
    tanggalSelesaiKPI: '',
  });

  const createKPI = useCreateTeamKPI();
  const updateKPI = useUpdateTeamKPI();
  const { data: programOptions = [], isLoading: loadingPrograms } = useGetProgramDropdownOptions();

  useEffect(() => {
    if (kpi) {
      setFormData({
        namaKPI: kpi.namaKPI,
        deskripsi: kpi.deskripsi || '',
        programTerkaitId: kpi.programTerkaitId.toString(),
        timPIC: kpi.timPIC,
        targetKPI: Number(kpi.targetKPI),
        realisasiKPI: Number(kpi.realisasiKPI),
        periode: kpi.periode,
        status: kpi.status,
        tanggalMulaiKPI: kpi.tanggalMulaiKPI,
        tanggalSelesaiKPI: kpi.tanggalSelesaiKPI,
      });
    } else {
      setFormData({
        namaKPI: '',
        deskripsi: '',
        programTerkaitId: '',
        timPIC: '',
        targetKPI: 0,
        realisasiKPI: 0,
        periode: PeriodeKPI.Bulanan,
        status: StatusKPI.BelumTercapai,
        tanggalMulaiKPI: '',
        tanggalSelesaiKPI: '',
      });
    }
  }, [kpi, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.namaKPI.trim() || !formData.timPIC.trim()) {
      toast.error('Mohon lengkapi field yang wajib diisi');
      return;
    }

    if (!formData.tanggalMulaiKPI || !formData.tanggalSelesaiKPI) {
      toast.error('Tanggal Mulai KPI dan Tanggal Selesai KPI wajib diisi');
      return;
    }

    const input: TeamKPI = {
      id: kpi?.id || BigInt(0),
      namaKPI: formData.namaKPI,
      deskripsi: formData.deskripsi.trim() || undefined,
      programTerkaitId: formData.programTerkaitId ? BigInt(formData.programTerkaitId) : BigInt(0),
      timPIC: formData.timPIC,
      targetKPI: BigInt(formData.targetKPI),
      realisasiKPI: BigInt(formData.realisasiKPI),
      periode: formData.periode,
      status: formData.status,
      tanggalMulaiKPI: formData.tanggalMulaiKPI,
      tanggalSelesaiKPI: formData.tanggalSelesaiKPI,
      createdBy: kpi?.createdBy || Principal.anonymous(),
    };

    try {
      if (kpi) {
        await updateKPI.mutateAsync({ id: kpi.id, input });
        toast.success('KPI berhasil diperbarui');
      } else {
        await createKPI.mutateAsync(input);
        toast.success('KPI berhasil ditambahkan');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(kpi ? 'Gagal memperbarui KPI' : 'Gagal menambahkan KPI');
      console.error(error);
    }
  };

  const isPending = createKPI.isPending || updateKPI.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{kpi ? 'Edit KPI' : 'Tambah KPI Baru'}</DialogTitle>
          <DialogDescription>
            {kpi ? 'Perbarui informasi KPI' : 'Tambahkan KPI tim baru'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="namaKPI">Nama KPI *</Label>
              <Input
                id="namaKPI"
                value={formData.namaKPI}
                onChange={(e) => setFormData({ ...formData, namaKPI: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="deskripsi">Deskripsi (Opsional)</Label>
              <Textarea
                id="deskripsi"
                value={formData.deskripsi}
                onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                disabled={isPending}
                placeholder="Jelaskan tujuan atau aktivitas KPI ini..."
                rows={3}
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="programTerkait">Program Terkait</Label>
              <ProgramSearchSelect
                value={formData.programTerkaitId}
                onValueChange={(value) => setFormData({ ...formData, programTerkaitId: value })}
                options={programOptions}
                disabled={isPending || loadingPrograms}
                placeholder={loadingPrograms ? 'Memuat...' : 'Pilih Program'}
              />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="timPIC">Tim/PIC *</Label>
              <Input
                id="timPIC"
                value={formData.timPIC}
                onChange={(e) => setFormData({ ...formData, timPIC: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetKPI">Target KPI</Label>
              <Input
                id="targetKPI"
                type="number"
                min="0"
                value={formData.targetKPI}
                onChange={(e) => setFormData({ ...formData, targetKPI: parseInt(e.target.value) || 0 })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="realisasiKPI">Realisasi KPI</Label>
              <Input
                id="realisasiKPI"
                type="number"
                min="0"
                value={formData.realisasiKPI}
                onChange={(e) => setFormData({ ...formData, realisasiKPI: parseInt(e.target.value) || 0 })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="periode">Periode</Label>
              <Select
                value={formData.periode}
                onValueChange={(value) => setFormData({ ...formData, periode: value as PeriodeKPI })}
                disabled={isPending}
              >
                <SelectTrigger id="periode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={PeriodeKPI.Pekanan}>Pekanan</SelectItem>
                  <SelectItem value={PeriodeKPI.Bulanan}>Bulanan</SelectItem>
                  <SelectItem value={PeriodeKPI.Triwulan}>Triwulan</SelectItem>
                  <SelectItem value={PeriodeKPI.Tahunan}>Tahunan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as StatusKPI })}
                disabled={isPending}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={StatusKPI.BelumTercapai}>Belum Tercapai</SelectItem>
                  <SelectItem value={StatusKPI.DalamProgres}>Dalam Progres</SelectItem>
                  <SelectItem value={StatusKPI.Tercapai}>Tercapai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tanggalMulaiKPI">Tanggal Mulai KPI *</Label>
              <Input
                id="tanggalMulaiKPI"
                type="date"
                value={formData.tanggalMulaiKPI}
                onChange={(e) => setFormData({ ...formData, tanggalMulaiKPI: e.target.value })}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tanggalSelesaiKPI">Tanggal Selesai KPI *</Label>
              <Input
                id="tanggalSelesaiKPI"
                type="date"
                value={formData.tanggalSelesaiKPI}
                onChange={(e) => setFormData({ ...formData, tanggalSelesaiKPI: e.target.value })}
                disabled={isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending || loadingPrograms}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                kpi ? 'Perbarui' : 'Tambah'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
