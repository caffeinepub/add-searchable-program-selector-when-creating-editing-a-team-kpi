import { useState } from 'react';
import { useGetAllUnitDivisis, useGetAllKaryawans, useGetUnitDivisiFilterOptions, useFilterProgramTimelinesByUnitDivisi, useFilterTeamKPIsByUnitDivisi } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import type { ProgramTimeline, TeamKPI } from '../backend';

export default function ReportsSection() {
  const [reportType, setReportType] = useState<'programs' | 'kpis'>('programs');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const { data: unitDivisis = [] } = useGetAllUnitDivisis();
  const { data: karyawans = [] } = useGetAllKaryawans();
  const { data: filterOptions = [] } = useGetUnitDivisiFilterOptions();
  
  const { data: filteredPrograms = [], isLoading: programsLoading } = useFilterProgramTimelinesByUnitDivisi(selectedUnitId);
  const { data: filteredKPIs = [], isLoading: kpisLoading } = useFilterTeamKPIsByUnitDivisi(selectedUnitId);

  const getUnitDivisiName = (id: bigint): string => {
    const unit = unitDivisis.find(u => u.id === id);
    return unit?.namaUnit || '-';
  };

  const getKaryawanName = (id: bigint): string => {
    if (id === BigInt(0)) return '-';
    const karyawan = karyawans.find(k => k.id === id);
    return karyawan?.nama || '-';
  };

  const getProgramName = (id: bigint): string => {
    if (id === BigInt(0)) return '-';
    const program = filteredPrograms.find(p => p.id === id);
    return program?.namaProgram || '-';
  };

  const getSelectedUnitName = (): string => {
    if (selectedUnitId === 'all') return 'Semua Unit/Divisi';
    const option = filterOptions.find(opt => opt.id === selectedUnitId);
    return option?.displayLabel || 'Semua Unit/Divisi';
  };

  const filterProgramsByDateRange = (programs: ProgramTimeline[]): ProgramTimeline[] => {
    if (!startDate && !endDate) return programs;

    return programs.filter(program => {
      const itemStart = new Date(program.tanggalMulai);
      const itemEnd = new Date(program.tanggalSelesai);
      const rangeStart = startDate ? new Date(startDate) : null;
      const rangeEnd = endDate ? new Date(endDate) : null;

      // Check if program's date range overlaps with selected date range
      if (rangeStart && rangeEnd) {
        return itemStart <= rangeEnd && itemEnd >= rangeStart;
      } else if (rangeStart) {
        return itemEnd >= rangeStart;
      } else if (rangeEnd) {
        return itemStart <= rangeEnd;
      }
      return true;
    });
  };

  const filterKPIsByDateRange = (kpis: TeamKPI[]): TeamKPI[] => {
    if (!startDate && !endDate) return kpis;

    return kpis.filter(kpi => {
      const itemStart = new Date(kpi.tanggalMulaiKPI);
      const itemEnd = new Date(kpi.tanggalSelesaiKPI);
      const rangeStart = startDate ? new Date(startDate) : null;
      const rangeEnd = endDate ? new Date(endDate) : null;

      // Check if KPI's date range overlaps with selected date range
      if (rangeStart && rangeEnd) {
        return itemStart <= rangeEnd && itemEnd >= rangeStart;
      } else if (rangeStart) {
        return itemEnd >= rangeStart;
      } else if (rangeEnd) {
        return itemStart <= rangeEnd;
      }
      return true;
    });
  };

  const getFilteredData = (): ProgramTimeline[] | TeamKPI[] => {
    if (reportType === 'programs') {
      return filterProgramsByDateRange(filteredPrograms);
    } else {
      return filterKPIsByDateRange(filteredKPIs);
    }
  };

  const generatePDF = () => {
    try {
      const data = getFilteredData();
      const title = reportType === 'programs' ? 'Laporan Program Timeline' : 'Laporan Team KPI';
      
      // Create a simple HTML report
      const reportWindow = window.open('', '_blank');
      if (!reportWindow) {
        toast.error('Gagal membuka jendela laporan. Mohon izinkan popup.');
        return;
      }

      let tableRows = '';
      if (reportType === 'programs') {
        const programs = data as ProgramTimeline[];
        tableRows = programs.map(p => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${p.namaProgram}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${getUnitDivisiName(p.unitDivisiId)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${getKaryawanName(p.penanggungJawabId)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${p.tanggalMulai} - ${p.tanggalSelesai}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${p.status}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${Number(p.progress)}%</td>
          </tr>
        `).join('');
      } else {
        const kpis = data as TeamKPI[];
        tableRows = kpis.map(k => `
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.namaKPI}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${getProgramName(k.programTerkaitId)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.timPIC}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${Number(k.targetKPI)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${Number(k.realisasiKPI)}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.periode}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.tanggalMulaiKPI || '-'}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.tanggalSelesaiKPI || '-'}</td>
            <td style="border: 1px solid #ddd; padding: 8px;">${k.status}</td>
          </tr>
        `).join('');
      }

      const tableHeaders = reportType === 'programs' 
        ? '<th>Nama Program</th><th>Unit/Divisi</th><th>Penanggung Jawab</th><th>Tanggal</th><th>Status</th><th>Progress</th>'
        : '<th>Nama KPI</th><th>Program Terkait</th><th>Tim/PIC</th><th>Target</th><th>Realisasi</th><th>Periode</th><th>Tanggal Mulai</th><th>Tanggal Selesai</th><th>Status</th>';

      const dateRangeText = startDate || endDate 
        ? `Periode: ${startDate ? new Date(startDate).toLocaleDateString('id-ID') : 'Awal'} - ${endDate ? new Date(endDate).toLocaleDateString('id-ID') : 'Akhir'}`
        : 'Periode: Semua';

      reportWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f2f2f2; border: 1px solid #ddd; padding: 12px; text-align: left; }
            td { border: 1px solid #ddd; padding: 8px; }
            .header { margin-bottom: 20px; }
            .summary { margin-top: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 5px; }
            .filter-info { margin-top: 10px; padding: 10px; background-color: #e8f4f8; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title}</h1>
            <p>Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}</p>
            <div class="filter-info">
              <strong>Filter Unit/Divisi:</strong> ${getSelectedUnitName()}<br/>
              <strong>${dateRangeText}</strong>
            </div>
            <p>Total Data: ${data.length}</p>
          </div>
          <table>
            <thead>
              <tr>${tableHeaders}</tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <div class="summary">
            <h3>Ringkasan</h3>
            <p>Laporan ini berisi ${data.length} ${reportType === 'programs' ? 'program' : 'KPI'} yang terdaftar dalam sistem untuk ${getSelectedUnitName()}${startDate || endDate ? ' pada periode yang dipilih' : ''}.</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
        </html>
      `);
      reportWindow.document.close();
      
      toast.success('Laporan PDF siap dicetak');
    } catch (error) {
      toast.error('Gagal membuat laporan PDF');
      console.error(error);
    }
  };

  const generateExcel = () => {
    try {
      const data = getFilteredData();
      
      let csvContent = '';
      if (reportType === 'programs') {
        const programs = data as ProgramTimeline[];
        csvContent = 'Nama Program,Unit/Divisi,Penanggung Jawab,Tanggal Mulai,Tanggal Selesai,Status,Progress\n';
        csvContent += programs.map(p => 
          `"${p.namaProgram}","${getUnitDivisiName(p.unitDivisiId)}","${getKaryawanName(p.penanggungJawabId)}","${p.tanggalMulai}","${p.tanggalSelesai}","${p.status}",${Number(p.progress)}`
        ).join('\n');
      } else {
        const kpis = data as TeamKPI[];
        csvContent = 'Nama KPI,Program Terkait,Tim/PIC,Target KPI,Realisasi KPI,Periode,Tanggal Mulai KPI,Tanggal Selesai KPI,Status\n';
        csvContent += kpis.map(k => 
          `"${k.namaKPI}","${getProgramName(k.programTerkaitId)}","${k.timPIC}",${Number(k.targetKPI)},${Number(k.realisasiKPI)},"${k.periode}","${k.tanggalMulaiKPI || '-'}","${k.tanggalSelesaiKPI || '-'}","${k.status}"`
        ).join('\n');
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      const dateRange = startDate && endDate ? `_${startDate}_${endDate}` : '';
      link.setAttribute('download', `laporan_${reportType}_${selectedUnitId}${dateRange}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Laporan Excel berhasil diunduh');
    } catch (error) {
      toast.error('Gagal membuat laporan Excel');
      console.error(error);
    }
  };

  const isLoading = reportType === 'programs' ? programsLoading : kpisLoading;
  const dataCount = getFilteredData().length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Laporan</h2>
        <p className="text-muted-foreground">Unduh laporan program dan KPI dalam format PDF atau Excel</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pengaturan Laporan</CardTitle>
            <CardDescription>Pilih jenis laporan, filter, dan rentang tanggal yang ingin diunduh</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reportType">Jenis Laporan</Label>
              <Select value={reportType} onValueChange={(value: 'programs' | 'kpis') => setReportType(value)}>
                <SelectTrigger id="reportType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="programs">Program Timeline</SelectItem>
                  <SelectItem value="kpis">Team KPI</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitFilter">Filter berdasarkan Unit/Divisi</Label>
              <Select value={selectedUnitId} onValueChange={setSelectedUnitId}>
                <SelectTrigger id="unitFilter">
                  <SelectValue placeholder="Pilih Unit/Divisi" />
                </SelectTrigger>
                <SelectContent>
                  {filterOptions.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.displayLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Tanggal Awal</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="Pilih tanggal awal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Tanggal Akhir</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="Pilih tanggal akhir"
              />
            </div>

            <div className="pt-4 space-y-2">
              <Button onClick={generatePDF} className="w-full" variant="outline" disabled={isLoading}>
                <FileDown className="mr-2 h-4 w-4" />
                {isLoading ? 'Memuat...' : 'Unduh PDF'}
              </Button>
              <Button onClick={generateExcel} className="w-full" variant="outline" disabled={isLoading}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                {isLoading ? 'Memuat...' : 'Unduh Excel (CSV)'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informasi Laporan</CardTitle>
            <CardDescription>Detail tentang laporan yang akan diunduh</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Jenis:</span>
                <span className="text-sm font-medium">
                  {reportType === 'programs' ? 'Program Timeline' : 'Team KPI'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Unit/Divisi:</span>
                <span className="text-sm font-medium">
                  {getSelectedUnitName()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tanggal Awal:</span>
                <span className="text-sm font-medium">
                  {startDate ? new Date(startDate).toLocaleDateString('id-ID') : 'Tidak dibatasi'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tanggal Akhir:</span>
                <span className="text-sm font-medium">
                  {endDate ? new Date(endDate).toLocaleDateString('id-ID') : 'Tidak dibatasi'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Data:</span>
                <span className="text-sm font-medium">
                  {isLoading ? 'Memuat...' : dataCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tanggal Cetak:</span>
                <span className="text-sm font-medium">
                  {new Date().toLocaleDateString('id-ID')}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="text-sm font-semibold mb-2">Konten Laporan:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                {reportType === 'programs' ? (
                  <>
                    <li>• Header organisasi</li>
                    <li>• Daftar program dengan detail lengkap</li>
                    <li>• Status dan progress setiap program</li>
                    <li>• Filter berdasarkan Unit/Divisi</li>
                    <li>• Filter berdasarkan rentang tanggal</li>
                    <li>• Ringkasan pencapaian</li>
                  </>
                ) : (
                  <>
                    <li>• Header organisasi</li>
                    <li>• Daftar KPI dengan target dan realisasi</li>
                    <li>• Tanggal mulai dan selesai KPI</li>
                    <li>• Status pencapaian setiap KPI</li>
                    <li>• Filter berdasarkan Unit/Divisi</li>
                    <li>• Filter berdasarkan rentang tanggal</li>
                    <li>• Ringkasan performa tim</li>
                  </>
                )}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
