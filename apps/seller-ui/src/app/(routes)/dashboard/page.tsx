"use client";
import { useQuery } from "@tanstack/react-query";
import {
  CommerceOverview,
  type CommerceOrder,
} from "@workspace/ui/components/commerce-overview";
import useSeller from "@/hooks/useSeller";
import axiosInstance from "@/utils/axiosInstance";

export default function SellerDashboard() {
  const { seller } = useSeller();
  const query = useQuery<CommerceOrder[]>({
    queryKey: ["seller-orders", seller?.activeShopId],
    queryFn: async () =>
      (await axiosInstance.get("/order/api/get-seller-orders")).data.orders ??
      [],
    enabled: !!seller?.activeShopId,
  });
  return (
    <CommerceOverview
      role="seller"
      name={seller?.name}
      orders={query.data ?? []}
      loading={query.isLoading}
      error={query.isError}
      retry={() => void query.refetch()}
    />
  );
}
