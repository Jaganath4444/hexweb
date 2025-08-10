import { MapPinned } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-10 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-start gap-4 px-4 md:px-8">
        <div className="flex items-center gap-2">
          <MapPinned className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-card-foreground">
            GeoTask
          </h1>
        </div>
      </div>
    </header>
  );
}
