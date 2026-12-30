'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Card from '@/components/admin/common/Card';
import StatCard from '@/components/admin/common/StatCard';
import Badge, { StatusBadge } from '@/components/admin/common/Badge';
import BarChart from '@/components/admin/charts/BarChart';
import DonutChart from '@/components/admin/charts/DonutChart';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import useResource from '@/lib/admin/hooks/useResource';
import { orderService } from '@/lib/api/admin/orders';
import { productService } from '@/lib/api/admin/products';
import { customerService } from '@/lib/api/admin/customers';
import { stockStatus } from '@/lib/admin/products/productUtils';
import { useAuth } from '@/lib/admin/users/useAuth';
import { monthlyRevenue, pctChange, revenue, salesBetween, salesByMetal, unpaidValue } from '@/lib/admin/reports/analytics';
import type { Order } from '@/lib/types/admin';
import { daysAgo } from '@/lib/admin/utils/dates';
import { formatCurrency, formatDate, formatNumber } from '@/lib/admin/utils/format';

const compactMoney = (v: number) => (v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${Math.round(v)}`);

const recentColumns: Column<Order>[] = [
  {
    key: 'number',
    header: 'Order',
    render: (o) => (
      <Link href={`/admin/orders/${o.id}`} className="cell-title">
        #{o.number}
      </Link>
    ),
  },
  { key: 'customer', header: 'Customer', render: (o) => o.customerName },
  { key: 'date', header: 'Date', render: (o) => formatDate(o.createdAt) },
  { key: 'total', header: 'Total', align: 'right', render: (o) => <span className="num">{formatCurrency(o.total)}</span> },
  { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
];

/** /dashboard — today's picture of the store. */
export default function DashboardPage() {
  const { user } = useAuth();
  const { items: orders, loading, error: ordersError } = useResource(orderService);
  const { items: products, loading: productsLoading, error: productsError } = useResource(productService);
  const { items: customers, error: customersError } = useResource(customerService);
  const loadError = ordersError ?? productsError ?? customersError;

  const stats = useMemo(() => {
    const now = new Date();
    const last30 = salesBetween(orders, daysAgo(30, now), now);
    const prev30 = salesBetween(orders, daysAgo(60, now), daysAgo(30, now));
    const newCustomers = customers.filter((c) => new Date(c.createdAt) >= daysAgo(30, now)).length;
    const prevCustomers = customers.filter((c) => new Date(c.createdAt) >= daysAgo(60, now) && new Date(c.createdAt) < daysAgo(30, now)).length;
    const aov = last30.length ? revenue(last30) / last30.length : 0;
    const prevAov = prev30.length ? revenue(prev30) / prev30.length : 0;
    return {
      revenue: revenue(last30),
      unpaid: unpaidValue(last30),
      revenueChange: pctChange(revenue(last30), revenue(prev30)),
      orders: last30.length,
      ordersChange: pctChange(last30.length, prev30.length),
      newCustomers,
      customersChange: pctChange(newCustomers, prevCustomers),
      aov,
      aovChange: pctChange(aov, prevAov),
      byMetal: salesByMetal(last30),
    };
  }, [orders, customers]);

  const waiting = orders.filter((o) => o.status === 'Pending');
  const toShip = orders.filter((o) => o.status === 'Processing');
  const lowStock = products.filter((p) => p.status === 'active' && stockStatus(p) !== 'In stock').sort((a, b) => a.stock - b.stock);
  const firstName = user?.name.split(/\s+/)[0] ?? '';

  return (
    <>
      <PageHeader title={`Welcome back${firstName ? `, ${firstName}` : ''}`} description="Your store over the last 30 days." />

      {loadError && (
        <p className="alert alert--error" role="alert">
          Some numbers could not be loaded, so this page is not complete. Check that the backend is running, then refresh. ({loadError})
        </p>
      )}
      {(waiting.length > 0 || toShip.length > 0) && (
        <div className="alert alert--warning" role="status">
          <strong>To do: </strong>
          {[
            waiting.length > 0 && (
              <Link key="w" href="/admin/orders" className="link">
                {waiting.length} new {waiting.length === 1 ? 'order' : 'orders'} waiting for payment
              </Link>
            ),
            toShip.length > 0 && (
              <Link key="o" href="/admin/orders" className="link">
                {toShip.length} {toShip.length === 1 ? 'order' : 'orders'} to ship
              </Link>
            ),
          ]
            .filter(Boolean)
            .flatMap((el, i) => (i ? [' · ', el] : [el]))}
        </div>
      )}

      <div className="grid-stats">
        <StatCard label="Order value" value={formatCurrency(stats.revenue)} icon="dollar" change={stats.revenueChange} note={stats.unpaid > 0 ? `${formatCurrency(stats.unpaid)} not paid yet` : undefined} />
        <StatCard label="Orders" value={formatNumber(stats.orders)} icon="cart" change={stats.ordersChange} />
        <StatCard label="Average order" value={formatCurrency(stats.aov)} icon="chart" change={stats.aovChange} />
        <StatCard label="New customers" value={formatNumber(stats.newCustomers)} icon="users" change={stats.customersChange} />
      </div>

      <div className="grid-3">
        <Card title="Order value — last 12 months" actions={<Link href="/admin/reports" className="link">Reports</Link>}>
          <BarChart data={monthlyRevenue(orders, 12)} title="Order value by month for the last 12 months" formatValue={compactMoney} />
        </Card>
        <Card title="Sales by metal — last 30 days">
          <DonutChart data={stats.byMetal} title="Share of sales by metal in the last 30 days" formatValue={compactMoney} />
        </Card>
      </div>

      <div className="grid-3">
        <Card title="Latest orders" actions={<Link href="/admin/orders" className="link">All orders</Link>}>
          <DataTable caption="Latest orders" columns={recentColumns} rows={orders.slice(0, 6)} rowKey={(o) => o.id} loading={loading} />
        </Card>
        <Card title="Low stock" actions={<Link href="/admin/inventory" className="link">Inventory</Link>}>
          <p className="muted" style={{ marginBottom: 10 }}>
            Pieces are made to order, so customers can still buy these.
          </p>
          {productsLoading ? (
            <p className="muted">Loading…</p>
          ) : lowStock.length === 0 ? (
            <p className="muted">Everything is well stocked.</p>
          ) : (
            <ul className="list-plain">
              {lowStock.slice(0, 7).map((p) => (
                <li key={p.id} className="list-row">
                  <Link href={`/admin/products/${p.id}`} className="link" style={{ textDecoration: 'none' }}>
                    {p.name}
                  </Link>
                  <Badge tone={p.stock === 0 ? 'danger' : 'warning'}>{p.stock === 0 ? 'Out of stock' : `${p.stock} left`}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
