import { NextResponse } from 'next/server';
import { invoiceService } from '@/services';
import { useAuthStore } from '@/store';

export async function GET(request, { params }) {
  const { id } = params;
  
  try {
    const response = await invoiceService.getInvoice(id);
    
    if (!response.success) {
      return NextResponse.json(
        { error: response.error?.message || 'Failed to fetch invoice' },
        { status: 404 }
      );
    }

    const invoice = response.data;
    const authState = useAuthStore.getState();
    const user = authState?.user;
    const company = user?.company || {};
    const currencySymbol = company?.currencySymbol || '$';
    const companyName = company?.companyName || company?.name || 'Your Company';
    const companyAddress = company?.address || '';
    const companyCity = company?.city || '';
    const companyPhone = company?.phone || '';
    const companyEmail = company?.email || '';
    
    const formatDate = (dateStr) => {
      if (!dateStr) return '';
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };
    
    const formatCurrency = (amount) => {
      const num = parseFloat(amount) || 0;
      return `${currencySymbol}${num.toFixed(2)}`;
    };
    
    const lines = invoice.lines || [];
    const subTotal = parseFloat(invoice.subTotal) || 0;
    const taxPercent = parseFloat(invoice.taxPercentage) || 0;
    const taxAmount = parseFloat(invoice.taxAmount) || 0;
    const total = parseFloat(invoice.total) || 0;
    
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoice.invoiceNumber || ''}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      color: #1a1a1a;
      line-height: 1.5;
      padding: 30px;
      background: #f5f5f5;
    }
    
    .invoice-wrapper {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .invoice-header {
      background: #1a1a1a;
      color: #ffffff;
      padding: 40px;
    }
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    
    .company-details h1 {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
      letter-spacing: -0.5px;
    }
    
    .company-details p {
      font-size: 12px;
      opacity: 0.8;
      margin-bottom: 2px;
    }
    
    .invoice-info {
      text-align: right;
    }
    
    .invoice-info h2 {
      font-size: 32px;
      font-weight: 700;
      letter-spacing: 2px;
      margin-bottom: 12px;
    }
    
    .invoice-info .detail {
      font-size: 12px;
      margin-bottom: 4px;
      opacity: 0.9;
    }
    
    .invoice-info .detail strong {
      font-weight: 600;
    }
    
    .invoice-body {
      padding: 40px;
    }
    
    .section-title {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #666666;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e5e5e5;
    }
    
    .bill-to-section {
      margin-bottom: 40px;
    }
    
    .bill-to-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
    }
    
    .customer-box {
      background: #fafafa;
      padding: 20px;
      border-radius: 8px;
    }
    
    .customer-box .name {
      font-size: 16px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 8px;
    }
    
    .customer-box .info {
      font-size: 12px;
      color: #525252;
      margin-bottom: 2px;
    }
    
    .items-section {
      margin-bottom: 40px;
    }
    
    .items-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .items-table thead {
      background: #1a1a1a;
      color: #ffffff;
    }
    
    .items-table th {
      padding: 14px 16px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: left;
    }
    
    .items-table th:nth-child(1) { width: 45%; }
    .items-table th:nth-child(2) { width: 12%; text-align: center; }
    .items-table th:nth-child(3) { width: 15%; text-align: right; }
    .items-table th:nth-child(4) { width: 13%; text-align: right; }
    .items-table th:nth-child(5) { width: 15%; text-align: right; }
    
    .items-table tbody tr {
      border-bottom: 1px solid #e5e5e5;
    }
    
    .items-table tbody tr:last-child {
      border-bottom: none;
    }
    
    .items-table td {
      padding: 16px;
      font-size: 12px;
      vertical-align: middle;
    }
    
    .items-table td:nth-child(2) { text-align: center; }
    .items-table td:nth-child(3) { text-align: right; }
    .items-table td:nth-child(4) { text-align: right; }
    .items-table td:nth-child(5) { text-align: right; }
    
    .item-name {
      font-weight: 600;
      color: #1a1a1a;
    }
    
    .item-description {
      font-size: 11px;
      color: #737373;
      margin-top: 4px;
    }
    
    .summary-section {
      display: flex;
      justify-content: flex-end;
    }
    
    .summary-table {
      width: 280px;
    }
    
    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #e5e5e5;
    }
    
    .summary-row:last-child {
      border-bottom: none;
    }
    
    .summary-row .label {
      color: #525252;
      font-size: 12px;
    }
    
    .summary-row .value {
      font-weight: 600;
      color: #1a1a1a;
      font-size: 12px;
    }
    
    .summary-row.total {
      background: #1a1a1a;
      color: #ffffff;
      padding: 20px;
      margin-top: 8px;
      border-radius: 8px;
      border-bottom: none;
    }
    
    .summary-row.total .label {
      font-size: 14px;
      font-weight: 600;
      color: #ffffff;
    }
    
    .summary-row.total .value {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
    }
    
    .notes-section {
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px solid #e5e5e5;
    }
    
    .notes-content {
      background: #fafafa;
      padding: 16px;
      border-radius: 6px;
      font-size: 12px;
      color: #525252;
      line-height: 1.6;
    }
    
    .invoice-footer {
      background: #fafafa;
      padding: 24px 40px;
      text-align: center;
      font-size: 11px;
      color: #737373;
      border-top: 1px solid #e5e5e5;
    }
    
    .invoice-footer p {
      margin-bottom: 4px;
    }
    
    @media print {
      body {
        padding: 0;
        background: #ffffff;
      }
      
      .invoice-wrapper {
        box-shadow: none;
        max-width: 100%;
      }
      
      .invoice-header {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .items-table thead {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .summary-row.total {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
    
    @page {
      size: A4;
      margin: 0;
    }
  </style>
</head>
<body>
  <div class="invoice-wrapper">
    <div class="invoice-header">
      <div class="header-content">
        <div class="company-details">
          <h1>${companyName}</h1>
          ${companyAddress ? `<p>${companyAddress}</p>` : ''}
          ${companyCity ? `<p>${companyCity}</p>` : ''}
          ${companyPhone ? `<p>Phone: ${companyPhone}</p>` : ''}
          ${companyEmail ? `<p>Email: ${companyEmail}</p>` : ''}
        </div>
        <div class="invoice-info">
          <h2>INVOICE</h2>
          <div class="detail"><strong>Invoice #:</strong> ${invoice.invoiceNumber || 'N/A'}</div>
          <div class="detail"><strong>Date:</strong> ${formatDate(invoice.date)}</div>
          ${invoice.dueDate ? `<div class="detail"><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</div>` : ''}
        </div>
      </div>
    </div>
    
    <div class="invoice-body">
      <div class="bill-to-section">
        <div class="section-title">Bill To</div>
        <div class="bill-to-grid">
          <div class="customer-box">
            <div class="name">${invoice.customerName || 'N/A'}</div>
            ${invoice.address ? `<div class="info">${invoice.address}</div>` : ''}
            ${invoice.city ? `<div class="info">${invoice.city}</div>` : ''}
          </div>
        </div>
      </div>
      
      <div class="items-section">
        <div class="section-title">Items</div>
        <table class="items-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Discount</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${lines.length > 0 ? lines.map(item => {
              const quantity = parseFloat(item.quantity) || 0;
              const rate = parseFloat(item.rate) || 0;
              const discount = parseFloat(item.discountPercent) || 0;
              const amount = quantity * rate * (1 - discount / 100);
              return `
              <tr>
                <td>
                  <div class="item-name">${item.description || 'Item'}</div>
                </td>
                <td>${quantity}</td>
                <td>${formatCurrency(rate)}</td>
                <td>${discount > 0 ? discount.toFixed(2) + '%' : '-'}</td>
                <td>${formatCurrency(amount)}</td>
              </tr>
              `;
            }).join('') : `
            <tr>
              <td colspan="5" style="text-align: center; padding: 30px; color: #737373;">No items</td>
            </tr>
            `}
          </tbody>
        </table>
      </div>
      
      <div class="summary-section">
        <div class="summary-table">
          <div class="summary-row">
            <span class="label">Sub Total</span>
            <span class="value">${formatCurrency(subTotal)}</span>
          </div>
          ${taxPercent > 0 ? `
          <div class="summary-row">
            <span class="label">Tax (${taxPercent.toFixed(2)}%)</span>
            <span class="value">${formatCurrency(taxAmount)}</span>
          </div>
          ` : ''}
          <div class="summary-row total">
            <span class="label">Total Due</span>
            <span class="value">${formatCurrency(total)}</span>
          </div>
        </div>
      </div>
      
      ${invoice.notes ? `
      <div class="notes-section">
        <div class="section-title">Notes</div>
        <div class="notes-content">${invoice.notes}</div>
      </div>
      ` : ''}
    </div>
    
    <div class="invoice-footer">
      <p>Thank you for your business!</p>
      <p>Please remit payment within the specified due date.</p>
    </div>
  </div>
  
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 300);
    };
  </script>
</body>
</html>`;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to generate invoice print view' },
      { status: 500 }
    );
  }
}
