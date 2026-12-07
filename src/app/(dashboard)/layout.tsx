import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Sidebar />
      <div className="min-h-screen lg:pl-[262px]">
        <Topbar />
        <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
          <footer className="mt-10 border-t border-slate-200/80 py-5 text-center text-[11px] text-slate-400">
            © 2026 BHUMI ONE · Real Estate Management OS · Built for Scale
          </footer>
        </main>
      </div>
    </div>
  );
}
