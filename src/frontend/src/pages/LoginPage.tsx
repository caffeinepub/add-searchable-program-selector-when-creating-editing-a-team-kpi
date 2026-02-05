import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <img src="/assets/generated/org-logo-transparent.dim_200x200.png" alt="Logo" className="h-16 w-16" />
            <div>
              <h1 className="text-4xl font-bold text-foreground">Program Timeline & KPI</h1>
              <p className="text-lg text-muted-foreground">Sistem Pelacakan untuk Organisasi Non-Profit</p>
            </div>
          </div>
          
          <img 
            src="/assets/generated/dashboard-hero.dim_800x400.png" 
            alt="Dashboard Preview" 
            className="rounded-lg shadow-2xl border border-border"
          />
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-card rounded-lg border border-border">
              <img src="/assets/generated/timeline-icon-transparent.dim_64x64.png" alt="Timeline" className="h-10 w-10" />
              <div>
                <p className="font-semibold text-sm">Timeline Program</p>
                <p className="text-xs text-muted-foreground">Kelola jadwal program</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-card rounded-lg border border-border">
              <img src="/assets/generated/kpi-icon-transparent.dim_64x64.png" alt="KPI" className="h-10 w-10" />
              <div>
                <p className="font-semibold text-sm">KPI Tim</p>
                <p className="text-xs text-muted-foreground">Pantau pencapaian</p>
              </div>
            </div>
          </div>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Selamat Datang</CardTitle>
            <CardDescription>
              Masuk untuk mengakses sistem pelacakan program dan KPI organisasi Anda
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Fitur Utama:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Dashboard interaktif dengan ringkasan program dan KPI</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Manajemen timeline program dengan status dan progress</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Pelacakan KPI tim dengan target dan realisasi</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">✓</span>
                  <span>Laporan yang dapat diunduh dalam format PDF dan Excel</span>
                </li>
              </ul>
            </div>

            <Button 
              onClick={login} 
              disabled={isLoggingIn}
              className="w-full"
              size="lg"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Masuk dengan Internet Identity
                </>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Sistem ini menggunakan Internet Identity untuk autentikasi yang aman
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
