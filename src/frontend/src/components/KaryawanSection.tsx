import { useState } from 'react';
import { useGetAllKaryawans, useIsCallerAdminOrCoordinator } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
import KaryawanTable from './KaryawanTable';
import KaryawanDialog from './KaryawanDialog';

export default function KaryawanSection() {
  const [searchText, setSearchText] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: karyawans = [], isLoading } = useGetAllKaryawans();
  const { data: canEdit = false } = useIsCallerAdminOrCoordinator();

  const filteredKaryawans = searchText
    ? karyawans.filter(k => 
        k.nama.toLowerCase().includes(searchText.toLowerCase()) ||
        k.email.toLowerCase().includes(searchText.toLowerCase()) ||
        k.posisi.toLowerCase().includes(searchText.toLowerCase())
      )
    : karyawans;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <img src="/assets/generated/employee-icon-transparent.dim_64x64.png" alt="" className="h-8 w-8" />
                Manajemen Karyawan
              </CardTitle>
              <CardDescription>Kelola data karyawan organisasi</CardDescription>
            </div>
            {canEdit && (
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Karyawan
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cari karyawan..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <KaryawanTable
            karyawans={filteredKaryawans}
            isLoading={isLoading}
            canEdit={canEdit}
          />
        </CardContent>
      </Card>

      <KaryawanDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
}
