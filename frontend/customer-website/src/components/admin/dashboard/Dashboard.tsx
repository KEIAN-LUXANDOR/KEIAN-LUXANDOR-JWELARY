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
import useResource from '@/components/admin/hooks/useResource';
import { orderService } from '@/components/admin/orders/orderService';
import { productService } from '@/components/admin/products/productService';
import { customerService } from '@/components/admin/customers/customerService';
import { reviewService } from '@/components/admin/reviews/reviewService';
import { stockStatus } from '@/components/admin/products/productUtils';
import { useAuth } from '@/components/admin/users/useAuth';
import { monthlyRevenue, pctChange, revenue, salesBetween, salesByMetal } from '@/components/admin/reports/analytics';
import type { Order } from '@/components/admin/types/models';
import { daysAgo } from '@/components/admin/utils/dates';
import { formatCurrency, formatDate, formatNumber } from '@/components/admin/utils/format';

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
export default function Dashboard() {
  const { user } = useAuth();
  const { items: orders, loading } = useResource(orderService);
  const { items: products } = useResource(productService);
  const { items: customers } = useResource(customerService);
  const { items: reviews } = useResource(reviewService);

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

  const toShip = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing');
  const lowStock = products.filter((p) => p.status === 'active' && stockStatus(p) !== 'In stock').sort((a, b) => a.stock - b.stock);
  const pendingReviews = reviews.filter((r) => r.status === 'pending').length;
  const firstName = user?.name.split(/\s+/)[0] ?? '';

  return (
    <>
      <PageHeader title={`Welcome back${firstName ? `, ${firstName}` : ''}`} description="Your store over the last 30 days." />

      {(toShip.length > 0 || lowStock.length > 0 || pendingReviews > 0) && (
        <div className="alert alert--warning" role="status">
          <strong>To do: </strong>
          {[
            toShip.length > 0 && (
              <Link key="o" href="/admin/orders" className="link">
                {toShip.length} orders to ship
              </Link>
            ),
            lowStock.length > 0 && (
              <Link key="s" href="/admin/inventory" className="link">
                {lowStock.length} products low or out of stock
              </Link>
            ),
            pendingReviews > 0 && (
              <Link key="r" href="/admin/reviews" className="link">
                {pendingReviews} reviews to approve
              </Link>
            ),
          ]
            .filter(Boolean)
            .flatMap((el, i) => (i ? [' · ', el] : [el]))}
        </div>
      )}

      <div className="grid-stats">
        <StatCard label="Revenue" value={formatCurrency(stats.revenue)} icon="dollar" change={stats.revenueChange} />
        <StatCard label="Orders" value={formatNumber(stats.orders)} icon="cart" change={stats.ordersChange} />
        <StatCard label="Average order" value={formatCurrency(stats.aov)} icon="chart" change={stats.aovChange} />
        <StatCard label="New customers" value={formatNumber(stats.newCustomers)} icon="users" change={stats.customersChange} />
      </div>

      <div className="grid-3">
        <Card title="Revenue — last 12 months" actions={<Link href="/admin/reports" className="link">Reports</Link>}>
          <BarChart data={monthlyRevenue(orders, 12)} title="Revenue by month for the last 12 months" formatValue={compactMoney} />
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
          {lowStock.length === 0 ? (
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
