import type { Metadata } from "next";
import AdminApp from "@/components/AdminApp";

export const metadata: Metadata = { title: "Admin | Deluxe Rate", robots: { index: false, follow: false } };

export default function Admin() {
  return (
    <main className="band"><div className="wrap">
      <h1>Admin</h1>
      <AdminApp />
    </div></main>
  );
}
