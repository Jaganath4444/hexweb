import GeotaskContainer from "@/components/geotask-container";
import { Header } from "@/components/header";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <GeotaskContainer />
      </main>
    </div>
  );
}
