"use client";
import React, { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { Search, Eye, Download, Package } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/utils/axiosInstance";
import Link from "next/link";
import useSeller from "@/hooks/useSeller";
import { Input } from "@workspace/ui/components/input";
import { exportCsv } from "@workspace/ui/lib/export-csv";
import { Card } from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";

const fetchOrders = async () => {
  const res = await axiosInstance.get("/order/api/get-seller-orders");
  return res.data.orders ?? [];
};

const STATUS_TABS = [
  "All",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-500/10 text-amber-700 border border-amber-200/80",
  Processing: "bg-blue-500/10 text-blue-700 border border-blue-200/80",
  Shipped: "bg-violet-500/10 text-violet-700 border border-violet-200/80",
  Delivered: "bg-emerald-500/10 text-emerald-700 border border-emerald-200/80",
  Paid: "bg-emerald-500/10 text-emerald-700 border border-emerald-200/80",
  Cancelled: "bg-red-500/10 text-red-600 border border-red-200/80",
  Refunded: "bg-slate-500/10 text-slate-600 border border-slate-200/80",
};

const STATUS_DOTS: Record<string, string> = {
  Pending: "bg-amber-400",
  Processing: "bg-blue-400",
  Shipped: "bg-violet-400",
  Delivered: "bg-emerald-400",
  Paid: "bg-emerald-400",
  Cancelled: "bg-red-400",
  Refunded: "bg-slate-400",
};

const AVATAR_PALETTE = [
  "bg-violet-500",
  "bg-emerald-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-pink-500",
  "bg-cyan-600",
];

function getInitials(name: string) {
  return (name || "G")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function avatarBg(name: string) {
  const code = (name || "G").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_PALETTE[code % AVATAR_PALETTE.length];
}

export default function OrdersPage() {
  const { seller } = useSeller();
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  const {
    data: allOrders = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["seller-orders", seller?.activeShopId],
    queryFn: fetchOrders,
    staleTime: 1000 * 60 * 5,
    enabled: !!seller?.activeShopId,
  });

  const KPI_CARDS = [
    {
      label: "Total orders",
      value: String(allOrders.length),
      badge: "All customer orders",
      positive: true,
    },
    {
      label: "Order value",
      value: new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(
        allOrders.reduce(
          (sum: number, o: any) => sum + Number(o.total || 0),
          0,
        ),
      ),
      badge: "Across all order statuses",
      positive: true,
    },
    {
      label: "Pending",
      value: String(
        allOrders.filter((o: any) => o.status === "Pending").length,
      ),
      badge: "Awaiting processing",
      positive: false,
    },
    {
      label: "Delivered",
      value: String(
        allOrders.filter((o: any) => o.status === "Delivered").length,
      ),
      badge: "Completed deliveries",
      positive: true,
    },
  ];

  const tabCounts = useMemo(() => {
    const map: Record<string, number> = { All: allOrders.length };
    for (const tab of STATUS_TABS.slice(1)) {
      map[tab] = allOrders.filter((o: any) => o.status === tab).length;
    }
    return map;
  }, [allOrders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "All") return allOrders;
    return allOrders.filter((o: any) => o.status === activeTab);
  }, [allOrders, activeTab]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        id: "customer",
        header: "Customer",
        cell: ({ row }: any) => {
          const name = row.original.user?.name ?? "Guest";
          const email = row.original.user?.email ?? "";
          return (
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${avatarBg(name)}`}
              >
                {getInitials(name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#242329] truncate">
                  {name}
                </p>
                {email && (
                  <p className="text-[11px] text-muted-foreground/50 truncate">
                    {email}
                  </p>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "order",
        header: "Order ID",
        cell: ({ row }: any) => (
          <span className="font-mono text-xs tracking-wide text-[#55515f] bg-[#f3f5e1] px-2 py-1 rounded-lg">
            #{row.original.id.slice(-8).toUpperCase()}
          </span>
        ),
      },
      {
        id: "date",
        header: "Date",
        cell: ({ row }: any) => {
          const d = new Date(row.original.createdAt);
          return (
            <div>
              <p className="text-sm text-[#242329] tabular-nums">
                {d.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="text-[11px] text-muted-foreground/40 tabular-nums">
                {d.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          );
        },
      },
      {
        id: "items",
        header: "Items",
        cell: ({ row }: any) => {
          const count = Array.isArray(row.original.items)
            ? row.original.items.length
            : (row.original.itemCount ?? "—");
          return (
            <span className="text-sm text-muted-foreground tabular-nums">
              {count === "—"
                ? "—"
                : `${count} ${count === 1 ? "item" : "items"}`}
            </span>
          );
        },
      },
      {
        id: "total",
        header: "Total",
        cell: ({ row }: any) => {
          const v = row.original.total;
          const formatted = typeof v === "number" ? v.toFixed(2) : v;
          return (
            <span className="text-sm font-semibold text-[#242329] tabular-nums">
              ${formatted}
            </span>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }: any) => {
          const s: string = row.original.status ?? "Pending";
          const cls =
            STATUS_STYLES[s] ??
            "bg-slate-500/10 text-slate-600 border border-slate-200/80";
          const dot = STATUS_DOTS[s] ?? "bg-slate-400";
          return (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${cls}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
              {s}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }: any) => (
          <Link
            href={`/order/${row.original.id}`}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-transparent text-muted-foreground/40 transition-all duration-150 hover:border-[#e8e7ec] hover:bg-white hover:text-[#242329] hover:shadow-sm"
          >
            <Eye size={14} />
          </Link>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: filteredOrders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: "includesString",
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
  });

  return (
    <div className="space-y-6 pb-8">
      {isError && (
        <div className="atlas-error" role="alert">
          <span>We couldn’t load your data. Please try again.</span>
          <button onClick={() => void refetch()}>Retry</button>
        </div>
      )}
      {/* ── Page header ─────────────────────────────────── */}
      <div className="seller-page-header">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.05em] text-[#242329]">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track and manage all customer orders
          </p>
        </div>
        <Button
          onClick={() =>
            exportCsv("atlas-orders.csv", [
              ["Order ID", "Customer", "Amount (USD)", "Status", "Date"],
              ...table
                .getRowModel()
                .rows.map(({ original: o }: any) => [
                  o.id,
                  o.user?.name ?? "Guest",
                  o.total,
                  o.status,
                  o.createdAt,
                ]),
            ])
          }
          disabled={isLoading || allOrders.length === 0}
          size="sm"
          variant="outline"
          className="h-10 gap-1.5 rounded-2xl border-[#e8e7ec] bg-white px-4 text-[#55515f] hover:bg-[#f6f5f8] hover:text-[#242329]"
        >
          <Download size={14} /> Export CSV
        </Button>
      </div>

      {/* ── KPI cards ───────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPI_CARDS.map(({ label, value, badge, positive }) => (
          <Card
            key={label}
            className="rounded-[12px] border border-[#e8e7ec] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.07)]"
          >
            {/* label */}
            <p className="text-[13px] font-medium text-[#888]">{label}</p>

            {/* metric + sparkline row */}
            <div className="mt-1.5 flex items-end justify-between gap-2">
              <p className="text-[2rem] font-bold leading-none tracking-tight text-[#111]">
                {isLoading || isError ? "—" : value}
              </p>
            </div>

            {/* trend badge */}
            <div className="mt-2.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  positive
                    ? "bg-[#e6f9f0] text-[#16a34a]"
                    : "bg-orange-50 text-orange-600"
                }`}
              >
                {badge}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Table card ──────────────────────────────────── */}
      <Card className="seller-panel overflow-hidden rounded-[30px] border-0">
        {/* Toolbar */}
        <div className="seller-toolbar space-y-3 px-5 py-3.5">
          {/* Status filter tabs */}
          <div className="flex items-center gap-0.5 rounded-2xl border border-[#e0e4be] bg-white/70 p-1 w-fit flex-wrap">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`h-8 rounded-xl px-3 text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab
                    ? "seller-tab-active"
                    : "seller-tab hover:text-foreground"
                }`}
              >
                {tab}
                {(tabCounts[tab] ?? 0) > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums leading-none ${
                      activeTab === tab
                        ? "bg-violet-100 text-violet-700"
                        : "bg-[#f0f2de] text-muted-foreground/60"
                    }`}
                  >
                    {tabCounts[tab]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search row */}
          <div className="flex items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
              />
              <Input
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Search by name or order ID…"
                className="h-9 rounded-2xl border-[#e0e4be] bg-white pl-8 text-sm"
              />
            </div>
            <p className="ml-auto text-xs text-muted-foreground/50 tabular-nums">
              {table.getRowModel().rows.length} / {allOrders.length} orders
            </p>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-lime-400/30 border-t-lime-500" />
          </div>
        ) : (
          <table className="seller-table w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr
                  key={hg.id}
                  className="border-b border-[#ecefd8] bg-[#faf8ec]"
                >
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/50"
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="py-20 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#f5f7e8]">
                      <Package size={22} className="text-muted-foreground/30" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No orders found
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/40">
                      {activeTab !== "All"
                        ? `No ${activeTab.toLowerCase()} orders yet`
                        : "Your customer orders will appear here"}
                    </p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#eff1df] transition-colors duration-100"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-5 py-3.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* Footer legend */}
        {!isLoading && allOrders.length > 0 && (
          <div className="flex items-center justify-between border-t border-[#ecefd8] px-5 py-3">
            <p className="text-xs text-muted-foreground/50">
              Showing {table.getRowModel().rows.length} of {allOrders.length}{" "}
              orders
            </p>
            <div className="flex items-center gap-4">
              {[
                { label: "Delivered", cls: "bg-emerald-400" },
                { label: "Pending", cls: "bg-amber-400" },
                { label: "Processing", cls: "bg-blue-400" },
                { label: "Shipped", cls: "bg-violet-400" },
                { label: "Cancelled", cls: "bg-red-400" },
              ].map((s) => (
                <span
                  key={s.label}
                  className="flex items-center gap-1.5 text-[10px] text-muted-foreground/50"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${s.cls}`} />
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
