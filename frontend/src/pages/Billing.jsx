import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, FileText, Printer, Download, Package } from 'lucide-react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  const printRef = useRef();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, custRes] = await Promise.all([
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/customers')
        ]);
        setProducts(prodRes.data.data);
        setCustomers(custRes.data.data);
      } catch (error) {
        console.error('Error fetching data for billing', error);
      }
    };
    fetchData();
  }, []);

  const handleAddItem = () => {
    if (!selectedProduct) return;
    const product = products.find(p => p._id === selectedProduct);
    const newItem = {
      product: product._id, // store product ID for backend
      name: product.name,
      price: product.price,
      quantity: parseInt(quantity),
      total: product.price * parseInt(quantity)
    };
    setItems([...items, newItem]);
    setSelectedProduct('');
    setQuantity(1);
  };

  const removeItem = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const subTotal = items.reduce((sum, item) => sum + item.total, 0);
  const gst = subTotal * 0.18; // 18% GST
  const grandTotal = subTotal + gst;

  const handleGenerateInvoice = async () => {
    if (!selectedCustomer) {
      alert('Please select a customer.');
      return;
    }
    if (items.length === 0) {
      alert('Please add items to the invoice.');
      return;
    }

    try {
      const billData = {
        customer: selectedCustomer,
        items: items.map(item => ({
          product: item.product,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        })),
        subTotal,
        gst,
        grandTotal,
        paymentMethod
      };

      await axios.post('http://localhost:5000/api/bills', billData);
      alert('Invoice generated successfully! Stock has been updated.');
      
      // Reset form
      setItems([]);
      setSelectedCustomer('');
      setPaymentMethod('Cash');
      
    } catch (error) {
      console.error('Error generating invoice', error);
      alert('Failed to generate invoice.');
    }
  };

  const handleDownloadPDF = async () => {
    const element = printRef.current;
    if (!element) return;
    
    // Hide action buttons temporarily during capture if needed, though html2canvas does it directly.
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${Date.now()}.pdf`);
    } catch (error) {
      console.error('Error generating PDF', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Billing System</h1>
          <p className="text-gray">Create new invoices and process payments.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Left Side - Add Items */}
        <div style={{ flex: '2' }}>
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Add Products</h3>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
                <label className="form-label">Select Product</label>
                <select 
                  className="form-control"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                >
                  <option value="">-- Choose Product --</option>
                  {products.map(p => (
                    <option key={p._id} value={p._id}>{p.name} - ₹{p.price} (Stock: {p.stock})</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label className="form-label">Quantity</label>
                <input 
                  type="number" 
                  className="form-control" 
                  min="1" 
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <button className="btn btn-primary" onClick={handleAddItem} disabled={!selectedProduct}>
                <Plus size={18} /> Add
              </button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Invoice Items</h3>
            {items.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <Package size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>No items added yet. Please add products to generate the bill.</p>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500 }}>{item.name}</td>
                      <td>₹ {item.price}</td>
                      <td>{item.quantity}</td>
                      <td style={{ fontWeight: 600 }}>₹ {item.total}</td>
                      <td>
                        <button onClick={() => removeItem(idx)} style={{ color: 'var(--primary-color)', background: 'transparent', padding: '0.5rem', border: 'none', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Side - Summary */}
        <div style={{ flex: '1' }}>
          <div className="card" style={{ position: 'sticky', top: '2rem' }} ref={printRef}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} /> Bill Summary
            </h3>
            
            <div className="form-group">
              <label className="form-label">Customer Name</label>
              <select 
                className="form-control"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
              >
                <option value="">-- Select Customer --</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select 
                className="form-control"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <div style={{ margin: '2rem 0', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-gray">Subtotal:</span>
                <span style={{ fontWeight: 500 }}>₹ {subTotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="text-gray">GST (18%):</span>
                <span style={{ fontWeight: 500 }}>₹ {gst.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px dashed var(--border-color)' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>Grand Total:</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                  ₹ {grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem', padding: '0.75rem' }} disabled={items.length === 0} onClick={handleGenerateInvoice} data-html2canvas-ignore="true">
              Generate Invoice
            </button>
            <div style={{ display: 'flex', gap: '1rem' }} className="no-print" data-html2canvas-ignore="true">
              <button className="btn btn-outline" style={{ flex: 1 }} disabled={items.length === 0} onClick={handlePrint}>
                <Printer size={18} /> Print
              </button>
              <button className="btn btn-outline" style={{ flex: 1 }} disabled={items.length === 0} onClick={handleDownloadPDF}>
                <Download size={18} /> PDF
              </button>
            </div>
            {/* Adding styles for print to hide buttons */}
            <style>
              {`
                @media print {
                  .no-print, button {
                    display: none !important;
                  }
                  body * {
                    visibility: hidden;
                  }
                  .card {
                    box-shadow: none;
                    border: none;
                  }
                  .card, .card * {
                    visibility: visible;
                  }
                  .card {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                  }
                }
              `}
            </style>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;
