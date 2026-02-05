import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© 2025. Built with <Heart className="inline h-4 w-4 text-red-500 fill-red-500" /> using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">caffeine.ai</a></p>
          <p>Sistem Pelacakan Program Timeline & KPI</p>
        </div>
      </div>
    </footer>
  );
}
