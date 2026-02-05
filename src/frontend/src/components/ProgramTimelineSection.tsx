import { useState, useMemo } from 'react';
import { useGetAllProgramTimelines, useIsCallerAdminOrCoordinator, useGetAllUnitDivisis, useGetAllKaryawans, useGetUnitDivisiFilterOptions } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Search } from 'lucide-react';
import ProgramTimelineTable from './ProgramTimelineTable';
import ProgramTimelineDialog from './ProgramTimelineDialog';

export default function ProgramTimelineSection() {
  const { data: programs = [], isLoading } = useGetAllProgramTimelines();
  const { data: canEdit = false } = useIsCallerAdminOrCoordinator();
  const { data: unitDivisis = [] } = useGetAllUnitDivisis();
  const { data: karyawans = [] } = useGetAllKaryawans();
  const { data: unitFilterOptions = [], isLoading: loadingUnitOptions } = useGetUnitDivisiFilterOptions();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<string>('all');

  const getUnitDivisiName = (id: bigint): string => {
    const unit = unitDivisis.find(u => u.id === id);
    return unit?.namaUnit || '';
  };

  const getKaryawanName = (id: bigint): string => {
    if (id === BigInt(0)) return '';
    const karyawan = karyawans.find(k => k.id === id);
    return karyawan?.nama || '';
  };

  const filteredByUnit = useMemo(() => {
    if (selectedUnit === 'all') return programs;
    return programs.filter(p => p.unitDivisiId.toString() === selectedUnit);
  }, [programs, selectedUnit]);

  const filteredPrograms = useMemo(() => {
    if (!searchQuery.trim()) return filteredByUnit;
    const query = searchQuery.toLowerCase();
    return filteredByUnit.filter(p => 
      p.namaProgram.toLowerCase().includes(query) ||
      getUnitDivisiName(p.unitDivisiId).toLowerCase().includes(query) ||
      getKaryawanName(p.penanggungJawabId).toLowerCase().includes(query)
    );
  }, [filteredByUnit, searchQuery, unitDivisis, karyawans]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Program Timeline</h2>
          <p className="text-muted-foreground">Kelola jadwal dan progress program organisasi</p>
        </div>
        {canEdit && (
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Program
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari program..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="space-y-2 min-w-[200px]">
          <Label htmlFor="filterUnit">Filter berdasarkan Unit/Divisi</Label>
          <Select
            value={selectedUnit}
            onValueChange={setSelectedUnit}
            disabled={loadingUnitOptions}
          >
            <SelectTrigger id="filterUnit">
              <SelectValue placeholder={loadingUnitOptions ? "Memuat..." : "Pilih Unit/Divisi"} />
            </SelectTrigger>
            <SelectContent>
              {unitFilterOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.displayLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <ProgramTimelineTable programs={filteredPrograms} isLoading={isLoading} canEdit={canEdit} />
      
      {isDialogOpen && (
        <ProgramTimelineDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
        />
      )}
    </div>
  );
}
