import React, { useRef, useState, useEffect } from 'react';
import { Download, Calendar } from 'lucide-react';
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
  ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import axios from 'axios';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement
);

const Reports = () => {
  const reportRef = useRef();
  
  const [stats, setStats] = useState({
    salesData: { labels: [], values: [] },
    categoryData: [],
    categoryLabels: [],
    allBills: []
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

  const lineChartData = {
    labels: stats.salesData.labels.length > 0 ? stats.salesData.labels : ['1 May', '2 May', '3 May', '4 May', '5 May', '6 May', '7 May'],
    datasets: [{
      label: 'Monthly Sales (₹)',
      data: stats.salesData.values.length > 0 ? stats.salesData.values : [4500, 8000, 3200, 12500, 6400, 9000, 15000],
      borderColor: '#e63946',
      backgroundColor: 'rgba(230, 57, 70, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }],
  };

  const doughnutData = {
    labels: stats.categoryLabels.length > 0 ? stats.categoryLabels : ['Tiles', 'Hardware', 'Bath Accessories', 'Others'],
    datasets: [{
      data: stats.categoryData.length > 0 ? stats.categoryData : [45, 25, 20, 10],
      backgroundColor: ['#111827', '#e63946', '#4b5563', '#e5e7eb'],
      borderWidth: 0,
    }],
  };

  const handleExportPDF = async () => {
    const element = reportRef.current;
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Sales_Report_${Date.now()}.pdf`);
    } catch (error) {
      console.error('Error exporting PDF', error);
      alert('Failed to export PDF.');
    }
  };

  // Process all bills to calculate Monthly Summary
  const monthlySummaryMap = {};
  stats.allBills.forEach(bill => {
    const date = new Date(bill.date);
    const monthKey = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
    
    if (!monthlySummaryMap[monthKey]) {
      monthlySummaryMap[monthKey] = {
        orders: 0,
        revenue: 0,
        tax: 0,
        profit: 0
      };
    }
    monthlySummaryMap[monthKey].orders += 1;
    monthlySummaryMap[monthKey].revenue += bill.grandTotal;
    monthlySummaryMap[monthKey].tax += bill.gst;
    monthlySummaryMap[monthKey].profit += bill.subTotal;
  });

  const monthlySummary = Object.keys(monthlySummaryMap).map(key => ({
    month: key,
    ...monthlySummaryMap[key]
  })).sort((a, b) => new Date(b.month) - new Date(a.month));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Sales Reports</h1>
          <p className="text-gray">Detailed analytics and revenue reports.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline">
            <Calendar size={18} /> This Month
          </button>
          <button className="btn btn-primary" onClick={handleExportPDF}>
            <Download size={18} /> Export PDF
          </button>
        </div>
      </div>

      <div ref={reportRef} style={{ padding: '1rem', backgroundColor: 'var(--background-color)' }}>
        <div className="dashboard-grid">
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Sales Trend (Last 6 Months)</h3>
            <Line data={lineChartData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Revenue by Category</h3>
            <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: '250px', height: '250px' }}>
                <Doughnut data={doughnutData} options={{ responsive: true }} />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3>Monthly Summary</h3>
            <button className="btn btn-outline" data-html2canvas-ignore>Download CSV</button>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Orders</th>
                  <th>Revenue</th>
                  <th>Tax (GST)</th>
                  <th>Net Profit (Subtotal)</th>
                </tr>
              </thead>
              <tbody>
                {monthlySummary.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No data available.</td>
                  </tr>
                ) : monthlySummary.map((summary, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500 }}>{summary.month}</td>
                    <td>{summary.orders}</td>
                    <td style={{ fontWeight: 600 }}>₹ {summary.revenue.toLocaleString()}</td>
                    <td>₹ {summary.tax.toLocaleString()}</td>
                    <td className="text-success" style={{ fontWeight: 600 }}>₹ {summary.profit.toLocaleString()}</td>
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

export default Reports;
