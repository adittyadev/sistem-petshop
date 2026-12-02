import { FileBarChart } from "lucide-react";

export default function LaporanSegera({ judul }) {
  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">{judul}</h1>
      <div className="grid place-items-center rounded-xl bg-white p-12 text-center shadow">
        <FileBarChart size={40} className="text-slate-400" />
        <p className="mt-3 font-semibold text-slate-700">
          Halaman ini sedang disiapkan
        </p>
      </div>
    </div>
  );
}
