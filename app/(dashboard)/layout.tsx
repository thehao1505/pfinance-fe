import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import RouteGuard from "@/components/RouteGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <div className="ml-[220px] flex flex-col min-h-screen">
          <Topbar />
          <main className="flex-1 p-6 md:p-8 overflow-y-auto animate-in">
            {children}
          </main>
        </div>
      </div>
    </RouteGuard>
  );
}
