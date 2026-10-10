import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/footer/footer";

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-green-50/20 to-white">
      <Navbar />
      {children}
      <Footer />
    </main>
  );
}