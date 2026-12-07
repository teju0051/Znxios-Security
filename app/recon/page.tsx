import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ZnxiosRecon } from "@/components/ZnxiosRecon";

export default function ReconPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09080e] text-white">
      <Navbar />
      <main className="flex-1 pt-24">
        <ZnxiosRecon />
      </main>
      <Footer />
    </div>
  );
}
