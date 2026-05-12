import React, { useState, useEffect, useRef } from 'react';
import { Package, Users, FileText, AlertTriangle, TrendingUp } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const StatCard = ({ title, value, icon, color, trend }) => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ color: 'var(--text-light)', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>{title}</p>
        <h3 style={{ fontSize: '1.8rem', marginTop: '0.5rem' }}>{value}</h3>
      </div>
      <div style={{ 
        width: '48px', height: '48px', 
        borderRadius: '12px', 
        backgroundColor: `${color}20`, color: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        {icon}
      </div>
    </div>
    {trend && (
      <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
        <TrendingUp size={16} color="var(--primary-color)" />
        <span style={{ color: 'var(--primary-color)', fontWeight: 600 }}>{trend}</span>
        <span style={{ color: 'var(--text-light)' }}>vs last month</span>
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    productsCount: 0,
    customersCount: 0,
    totalSales: 0,
    lowStockCount: 0,
    recentBills: [],
    salesData: { labels: [], values: [] },
    categoryData: [],
    categoryLabels: []
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/dashboard/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      }
    };
    fetchStats();
  }, []);

  const dashboardRef = useRef(null);

  const handleGenerateReport = async () => {
    const element = dashboardRef.current;
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Dashboard_Report_${Date.now()}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF', error);
      alert('Failed to export PDF.');
    }
  };

  const lineChartData = {
    labels: stats.salesData.labels.length > 0 ? stats.salesData.labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: stats.salesData.values.length > 0 ? stats.salesData.values : [0, 0, 0, 0, 0, 0],
        borderColor: '#e63946',
        backgroundColor: 'rgba(230, 57, 70, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const barChartData = {
    labels: stats.categoryLabels.length > 0
      ? stats.categoryLabels
      : ['Tiles', 'Hardware', 'Bathroom Accessories', 'Others'],
    datasets: [
      {
        label: 'Products in Category',
        data: stats.categoryData.length > 0
          ? stats.categoryData
          : [0, 0, 0, 0],
        backgroundColor: ['#e63946', '#3b82f6', '#f59e0b', '#10b981'],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y} products`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: '#9ca3af',
          stepSize: 1,
          callback: (v) => Math.floor(v) === v ? v : ''
        },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      x: {
        ticks: { color: '#9ca3af' },
        grid: { display: false }
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Dashboard Overview</h1>
          <p className="text-gray">Welcome back, here's what's happening today.</p>
        </div>
        <button className="btn btn-primary" onClick={handleGenerateReport}>Generate Report</button>
      </div>

      <div ref={dashboardRef}>
        <div className="dashboard-grid">
        <StatCard title="Total Revenue" value={`₹ ${stats.totalSales.toLocaleString()}`} icon={<FileText size={24} />} color="#e63946" />
        <StatCard title="Total Products" value={stats.productsCount} icon={<Package size={24} />} color="#111827" />
        <StatCard title="Total Customers" value={stats.customersCount} icon={<Users size={24} />} color="#3b82f6" />
        <StatCard title="Low Stock Alerts" value={stats.lowStockCount} icon={<AlertTriangle size={24} />} color="#f59e0b" />
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Revenue Analytics</h3>
          <Line data={lineChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Products by Category</h3>
          <Bar data={barChartData} options={barChartOptions} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem' }}>Recent Invoices</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Customer Name</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentBills.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No recent invoices.</td>
                </tr>
              ) : stats.recentBills.map((row, index) => (
                <tr key={index}>
                  <td style={{ fontWeight: 500 }}>{row._id.substring(0,8).toUpperCase()}</td>
                  <td>{row.customer ? row.customer.name : 'Unknown'}</td>
                  <td className="text-gray">{new Date(row.date).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 600 }}>₹ {row.grandTotal.toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-success`}>
                      Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Dashboard;
