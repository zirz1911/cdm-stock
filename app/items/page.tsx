"use client";

import AdminGuard from "@/components/AdminGuard";
import ItemsListPage from "./ItemsListPage";

export default function Page() {
  return (
    <AdminGuard>
      <ItemsListPage />
    </AdminGuard>
  );
}
