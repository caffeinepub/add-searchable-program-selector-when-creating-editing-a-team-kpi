import { useState, useMemo } from 'react';
import { useFilterTeamKPIsByProgramAndPIC, useIsCallerAdminOrCoordinator, useGetAllProgramTimelines, useGetKPIProgramFilterOptions, useGetKPIPICFilterOptions } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Search } from 'lucide-react';
import TeamKPITable from './TeamKPITable';
import TeamKPIDialog from './TeamKPIDialog';

export default function TeamKPISection() {
  const { data: canEdit = false } = useIsCallerAdminOrCoordinator();
  const { data: programs = [] } = useGetAllProgramTimelines();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<string>('0');
  const [selectedPIC, setSelectedPIC] = useState<string>('all');

  const { data: programFilterOptions = [], isLoading: loadingProgramOptions } = useGetKPIProgramFilterOptions();
  const { data: picFilterOptions = [], isLoading: loadingPICOptions } = useGetKPIPICFilterOptions();

  const programIdForQuery = selectedProgram === '0' ? null : selectedProgram;
  const picForQuery = selectedPIC === 'all' ? null : selectedPIC;

  const { data: kpis = [], isLoading } = useFilterTeamKPIsByProgramAndPIC(programIdForQuery, picForQuery);

  const getProgramName = (id: bigint): string => {
    if (id === BigInt(0)) return '';
    const program = programs.find(p => p.id === id);
    return program?.namaProgram || '';
  };

  const filteredKPIs = useMemo(() => {
    if (!searchQuery.trim()) return kpis;
    const query = searchQuery.toLowerCase();
    return kpis.filter(k => 
      k.namaKPI.toLowerCase().includes(query) ||
      getProgramName(k.programTerkaitId).toLowerCase().includes(query) ||
      k.timPIC.toLowerCase().includes(query) ||
      (k.deskripsi && k.deskripsi.toLowerCase().includes(query))
    );
  }, [kpis, searchQuery, programs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team KPI</h2>
          <p className="text-muted-foreground">Kelola dan pantau pencapaian KPI tim</p>
        </div>
        {canEdit && (
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tambah KPI
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari KPI..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <div className="space-y-2 min-w-[200px]">
            <Label htmlFor="filterProgram">Filter berdasarkan Program</Label>
            <Select
              value={selectedProgram}
              onValueChange={setSelectedProgram}
              disabled={loadingProgramOptions}
            >
              <SelectTrigger id="filterProgram">
                <SelectValue placeholder={loadingProgramOptions ? "Memuat..." : "Pilih Program"} />
              </SelectTrigger>
              <SelectContent>
                {programFilterOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.displayLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 min-w-[200px]">
            <Label htmlFor="filterPIC">Filter berdasarkan PIC</Label>
            <Select
              value={selectedPIC}
              onValueChange={setSelectedPIC}
              disabled={loadingPICOptions}
            >
              <SelectTrigger id="filterPIC">
                <SelectValue placeholder={loadingPICOptions ? "Memuat..." : "Pilih PIC"} />
              </SelectTrigger>
              <SelectContent>
                {picFilterOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.displayLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <TeamKPITable kpis={filteredKPIs} isLoading={isLoading} canEdit={canEdit} />
      
      {isDialogOpen && (
        <TeamKPIDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
        />
      )}
    </div>
  );
}
