"use client";

import AdminGuard from "@/components/AdminGuard";
import NewItemPage from "./NewItemForm";

export default function Page() {
  return (
    <AdminGuard>
      <NewItemPage />
    </AdminGuard>
  );
}
