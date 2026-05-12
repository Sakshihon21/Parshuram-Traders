import React, { useState, useEffect } from 'react';
import { AlertTriangle, Archive, RefreshCw } from 'lucide-react';
import axios from 'axios';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [criticalCount, setCriticalCount] = useState(0);
  const [lowCount, setLowCount] = useState(0);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products');
      const fetchedProducts = res.data.data;
      
      let critical = 0;
      let low = 0;

      const processedProducts = fetchedProducts.map(p => {
        let status = 'In Stock';
        if (p.stock < 20) {
          status = 'Critical';
          critical++;
        } else if (p.stock < 50) {
          status = 'Low Stock';
          low++;
        }
        return { ...p, status };
      });

      setProducts(processedProducts);
      setCriticalCount(critical);
      setLowCount(low);
    } catch (error) {
      console.error('Error fetching inventory products', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleUpdateStock = async (product) => {
    const newStock = window.prompt(`Enter new stock quantity for ${product.name}:`, product.stock);
    if (newStock !== null && !isNaN(newStock) && newStock >= 0) {
      try {
        await axios.put(`http://localhost:5000/api/products/${product._id}`, { stock: Number(newStock) });
        fetchProducts();
      } catch (error) {
        console.error('Error updating stock', error);
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Inventory Management</h1>
          <p className="text-gray">Monitor stock levels and receive low stock alerts.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ flex: 1, backgroundColor: '#fee2e2', border: '1px solid #fca5a5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AlertTriangle size={32} color="#dc2626" />
            <div>
              <h3 style={{ color: '#991b1b', marginBottom: '0.25rem' }}>Critical Stock Alerts</h3>
              <p style={{ color: '#b91c1c' }}>{criticalCount} item(s) are critically low. Order immediately.</p>
            </div>
          </div>
        </div>
        <div className="card" style={{ flex: 1, backgroundColor: '#fef3c7', border: '1px solid #fcd34d' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Archive size={32} color="#d97706" />
            <div>
              <h3 style={{ color: '#92400e', marginBottom: '0.25rem' }}>Low Stock Items</h3>
              <p style={{ color: '#b45309' }}>{lowCount} item(s) are running below minimum levels.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem' }}>Stock Status</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Current Stock</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No products found.</td>
                </tr>
              ) : products.map((item) => (
                <tr key={item._id} style={{ backgroundColor: item.status === 'Critical' ? '#fef2f2' : 'transparent' }}>
                  <td style={{ fontWeight: 500 }}>{item.name}</td>
                  <td>
                    <span style={{ 
                      fontWeight: 'bold', 
                      color: item.status === 'Critical' ? '#dc2626' : item.status === 'Low Stock' ? '#d97706' : '#059669'
                    }}>
                      {item.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      item.status === 'Critical' ? 'badge-danger' : 
                      item.status === 'Low Stock' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }} onClick={() => handleUpdateStock(item)}>
                      <RefreshCw size={14} /> Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
