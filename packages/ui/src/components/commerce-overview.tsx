"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Package,
  ShoppingBag,
  Wallet,
  Clock3,
  Search,
  Plus,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export interface CommerceOrder {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  user?: { name?: string; email?: string };
  shop?: { name?: string };
}
interface Props {
  role: "seller" | "admin";
  name?: string;
  orders: CommerceOrder[];
  loading: boolean;
  error: boolean;
  retry: () => void;
}

const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const paid = (o: CommerceOrder) =>
  ["paid", "processing", "shipped", "delivered", "completed"].includes(
    o.status.toLowerCase(),
  );

export function CommerceOverview({
  role,
  name,
  orders,
  loading,
  error,
  retry,
}: Props) {
  const [days, setDays] = useState(30);
  const [tab, setTab] = useState("All orders");
  const [search, setSearch] = useState("");
  const [sortNewest, setSortNewest] = useState(true);
  const period = useMemo(
    () =>
      orders.filter(
        (o) => new Date(o.createdAt).getTime() >= Date.now() - days * 86400000,
      ),
    [orders, days],
  );
  const pending = period.filter((o) =>
    ["pending", "processing", "paid"].includes(o.status.toLowerCase()),
  );
  const revenue = period
    .filter(paid)
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const delivered = period.filter((o) =>
    ["delivered", "completed"].includes(o.status.toLowerCase()),
  ).length;
  const chart = useMemo(
    () =>
      Array.from({ length: days }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - days + index + 1);
        const key = date.toDateString();
        return {
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          revenue: period
            .filter(
              (o) => paid(o) && new Date(o.createdAt).toDateString() === key,
            )
            .reduce((sum, o) => sum + Number(o.total || 0), 0),
        };
      }),
    [period, days],
  );
  const visible = period
    .filter(
      (o) =>
        (tab !== "Needs attention" || pending.includes(o)) &&
        `${o.id} ${o.user?.name || ""} ${o.shop?.name || ""} ${o.status}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort(
      (a, b) =>
        (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) *
        (sortNewest ? 1 : -1),
    );
  const metrics = [
    {
      label: "Order revenue",
      value: money(revenue),
      detail: "Paid orders in selected period",
      icon: Wallet,
      tone: "purple",
    },
    {
      label: "Total orders",
      value: period.length.toLocaleString(),
      detail: `Last ${days} days`,
      icon: ShoppingBag,
      tone: "blue",
    },
    {
      label: "Needs attention",
      value: pending.length.toLocaleString(),
      detail: "Pending, paid or processing",
      icon: Clock3,
      tone: "orange",
    },
    {
      label: "Delivered",
      value: delivered.toLocaleString(),
      detail: "Completed deliveries",
      icon: Package,
      tone: "green",
    },
  ];
  return (
    <div className="atlas-overview">
      <div className="atlas-page-heading">
        <div>
          <p className="atlas-eyebrow">
            {role === "seller"
              ? "YOUR STORE, AT A GLANCE"
              : "MARKETPLACE OVERVIEW"}
          </p>
          <h1>Welcome back{name ? `, ${name.split(" ")[0]}` : ""}</h1>
          <p>
            Here’s what’s happening with your{" "}
            {role === "seller" ? "store" : "marketplace"} today.
          </p>
        </div>
        <a
          className="atlas-primary"
          href={
            role === "seller"
              ? "/dashboard/create-product"
              : "/dashboard/sellers"
          }
        >
          {role === "seller" ? (
            <Plus size={16} />
          ) : (
            <SlidersHorizontal size={16} />
          )}
          {role === "seller" ? "Add product" : "Manage sellers"}
        </a>
      </div>
      {error && (
        <div role="alert" className="atlas-error">
          <span>
            We couldn’t load your orders. Check your connection and try again.
          </span>
          <button onClick={retry}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      )}
      <div className="atlas-section-heading">
        <h2>Performance overview</h2>
        <label className="atlas-period">
          Period{" "}
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
      </div>
      <div className="atlas-metrics" aria-busy={loading}>
        {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
          <article className="atlas-card atlas-metric" key={label}>
            <div>
              <span className={`atlas-icon ${tone}`}>
                <Icon size={19} />
              </span>
              <h3>{label}</h3>
            </div>
            <strong>{loading || error ? "—" : value}</strong>
            <p>{detail}</p>
          </article>
        ))}
      </div>
      <div className="atlas-dashboard-grid">
        <section className="atlas-card atlas-revenue">
          <div className="atlas-section-heading">
            <div>
              <h2>Revenue overview</h2>
              <p>Paid order value over time</p>
            </div>
            <span className="atlas-legend">Revenue</span>
          </div>
          {loading ? (
            <div className="atlas-chart-empty">Loading performance…</div>
          ) : error ? (
            <div className="atlas-chart-empty">Performance is unavailable</div>
          ) : period.length === 0 ? (
            <div className="atlas-chart-empty">
              <Wallet size={28} />
              <h3>No paid orders yet</h3>
              <p>Revenue will appear when paid orders arrive.</p>
            </div>
          ) : (
            <div className="atlas-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chart}
                  margin={{ top: 20, right: 10, bottom: 0, left: 0 }}
                >
                  <CartesianGrid stroke="#efedf3" vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    minTickGap={45}
                    tick={{ fontSize: 11, fill: "#8b8795" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v) => `$${v}`}
                    tick={{ fontSize: 11, fill: "#8b8795" }}
                  />
                  <Tooltip
                    formatter={(value) => money(Number(value))}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #eae8ef",
                      fontSize: 13,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8054e8"
                    fill="#f0eafb"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
        <section className="atlas-card atlas-work">
          <span className="atlas-icon purple">
            <Clock3 size={20} />
          </span>
          <h2>Needs your attention</h2>
          <p>
            Keep your operations moving by starting with orders that need
            attention.
          </p>
          <div className="atlas-work-count">
            <strong>{loading || error ? "—" : pending.length}</strong>
            <span>orders to review</span>
          </div>
          <a className="atlas-secondary" href="/dashboard/orders">
            Review orders <ArrowRight size={16} />
          </a>
          <a
            className="atlas-text-link"
            href={
              role === "seller"
                ? "/dashboard/all-products"
                : "/dashboard/products"
            }
          >
            Manage your products <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
      <section className="atlas-card atlas-orders">
        <div className="atlas-section-heading">
          <div>
            <h2>Recent orders</h2>
            <p>A clear view of your latest transactions</p>
          </div>
          <a className="atlas-text-link" href="/dashboard/orders">
            View all orders <ArrowRight size={15} />
          </a>
        </div>
        <div className="atlas-table-toolbar">
          <div className="atlas-tabs" role="tablist" aria-label="Order view">
            {["All orders", "Needs attention"].map((t) => (
              <button
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                key={t}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="atlas-table-controls">
            <label className="atlas-search">
              <Search size={16} />
              <input
                aria-label="Search recent orders"
                placeholder="Search orders or customers"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <button
              className="atlas-secondary"
              onClick={() => setSortNewest((v) => !v)}
            >
              {sortNewest ? "Newest first" : "Oldest first"}
            </button>
          </div>
        </div>
        <div className="atlas-table-scroll">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                {role === "admin" && <th>Seller</th>}
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.slice(0, 7).map((o) => (
                <tr key={o.id}>
                  <td className="atlas-order-id">
                    #{o.id.slice(-7).toUpperCase()}
                  </td>
                  <td>{o.user?.name || "Guest customer"}</td>
                  {role === "admin" && <td>{o.shop?.name || "—"}</td>}
                  <td>
                    {new Date(o.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td>{money(Number(o.total || 0))}</td>
                  <td>
                    <span
                      className={`atlas-status ${["delivered", "completed", "paid"].includes(o.status.toLowerCase()) ? "green" : ["cancelled", "failed"].includes(o.status.toLowerCase()) ? "red" : "orange"}`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <a
                      aria-label={`View order ${o.id}`}
                      href={
                        role === "admin"
                          ? `/order/${o.id}`
                          : `/dashboard/invoice/${o.id}`
                      }
                    >
                      <ArrowUpRight size={17} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(loading || error || visible.length === 0) && (
          <div className="atlas-empty">
            <ShoppingBag size={25} />
            <h3>
              {loading
                ? "Loading orders…"
                : error
                  ? "Orders unavailable"
                  : search
                    ? "No matching orders"
                    : "No orders in this view"}
            </h3>
            <p>
              {search
                ? "Try another customer name or order number."
                : "Your orders will appear here as they arrive."}
            </p>
          </div>
        )}
        <footer>
          Showing {Math.min(visible.length, 7)} of {visible.length} orders{" "}
          <span>Last {days} days</span>
        </footer>
      </section>
    </div>
  );
}
