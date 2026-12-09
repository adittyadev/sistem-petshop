import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function AppLayout() {
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        terbuka={sidebarTerbuka}
        tutup={() => setSidebarTerbuka(false)}
      />

      <div className="min-h-screen lg:ml-64">
        <Navbar bukaSidebar={() => setSidebarTerbuka(true)} />

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
