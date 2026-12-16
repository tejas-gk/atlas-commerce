"use client";
import { useQuery } from "@tanstack/react-query";
import {
  CommerceOverview,
  type CommerceOrder,
} from "@workspace/ui/components/commerce-overview";
import useAdmin from "@/hooks/useAdmin";
import axiosInstance from "@/utils/axiosInstance";

export default function AdminDashboard() {
  const { admin } = useAdmin();
  const query = useQuery<CommerceOrder[]>({
    queryKey: ["admin-orders"],
    queryFn: async () =>
      (await axiosInstance.get("/order/api/get-admin-orders")).data.orders ??
      [],
  });
  return (
    <div className="p-4 sm:p-7 lg:p-8">
      <CommerceOverview
        role="admin"
        name={admin?.name}
        orders={query.data ?? []}
        loading={query.isLoading}
        error={query.isError}
        retry={() => void query.refetch()}
      />
    </div>
  );
}
