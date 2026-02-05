import { useState } from 'react';
import { useGetAllUnitDivisis, useIsCallerAdminOrCoordinator } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
import UnitDivisiTable from './UnitDivisiTable';
import UnitDivisiDialog from './UnitDivisiDialog';

export default function UnitDivisiSection() {
  const [searchText, setSearchText] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: unitDivisis = [], isLoading } = useGetAllUnitDivisis();
  const { data: canEdit = false } = useIsCallerAdminOrCoordinator();

  const filteredUnitDivisis = searchText
    ? unitDivisis.filter(u => 
        u.namaUnit.toLowerCase().includes(searchText.toLowerCase()) ||
        u.kepalaUnit.toLowerCase().includes(searchText.toLowerCase())
      )
    : unitDivisis;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <img src="/assets/generated/department-icon-transparent.dim_64x64.png" alt="" className="h-8 w-8" />
                Manajemen Unit/Divisi
              </CardTitle>
              <CardDescription>Kelola data unit dan divisi organisasi</CardDescription>
            </div>
            {canEdit && (
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Unit/Divisi
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari unit/divisi..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <UnitDivisiTable
            unitDivisis={filteredUnitDivisis}
            isLoading={isLoading}
            canEdit={canEdit}
          />
        </CardContent>
      </Card>

      <UnitDivisiDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
}
