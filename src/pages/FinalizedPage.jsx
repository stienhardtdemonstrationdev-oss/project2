import { useMemo, useState } from "react";

function FinalizedPage({ canUseInvoiceModule, invoices }) {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const finalizedInvoices = useMemo(
    () => (invoices || []).filter((invoice) => invoice.status === "Finalized"),
    [invoices]
  );

  const filteredInvoices = useMemo(() => {
    if (!searchQuery) return finalizedInvoices;
    const q = searchQuery.toLowerCase();
    return finalizedInvoices.filter((invoice) => {
      return (
        String(invoice.invoiceNumber || "").toLowerCase().includes(q) ||
        String(invoice.customer?.name || "").toLowerCase().includes(q) ||
        String(invoice.diamonds?.map((d) => d.sku).join(", ") || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [finalizedInvoices, searchQuery]);

  if (!canUseInvoiceModule) {
    return (
      <section className="panel">
        <h2>Finalized Invoices</h2>
        <p>You do not have permission to access finalized invoices.</p>
      </section>
    );
  }

  function handleSearch() {
    setSearchQuery(searchInput.trim());
  }

  function openSummary(invoice) {
    setSelectedInvoice(invoice);
    setIsDialogOpen(true);
  }

  function handlePrintSummary() {
    if (!selectedInvoice) return;
    const printContent = document.getElementById("finalized-print-area");
    if (!printContent) return;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Finalized Invoice</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { margin: 0 0 12px; }
            p { margin: 4px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background: #f5f5f5; }
          </style>
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <>
      <section className="panel">
        <h2>Finalized Invoices</h2>
        <div className="search-row">
          <input
            placeholder="Search invoice no, customer, sku"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="button" onClick={handleSearch}>
            Search
          </button>
        </div>

        {filteredInvoices.length === 0 ? (
          <p>No finalized invoices found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((invoice) => (
                <tr key={invoice._id}>
                  <td>{invoice.invoiceNumber}</td>
                  <td>{invoice.customer?.name || "-"}</td>
                  <td>{invoice.diamonds?.map((d) => d.sku).join(", ")}</td>
                  <td>${invoice.totalAmount}</td>
                  <td>{invoice.status}</td>
                  <td>
                    <button type="button" onClick={() => openSummary(invoice)}>
                      Summary / Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {isDialogOpen && selectedInvoice && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <div id="finalized-print-area">
              <h2>Finalized Invoice Summary</h2>
              <p>
                <strong>Invoice No:</strong> {selectedInvoice.invoiceNumber}
              </p>
              <p>
                <strong>Customer:</strong> {selectedInvoice.customer?.name || "-"}
              </p>
              <p>
                <strong>Status:</strong> {selectedInvoice.status}
              </p>
              <p>
                <strong>Total:</strong> ${selectedInvoice.totalAmount}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Shape</th>
                    <th>Carat</th>
                    <th>Color</th>
                    <th>Clarity</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.diamonds?.map((d) => (
                    <tr key={d._id}>
                      <td>{d.sku}</td>
                      <td>{d.shape}</td>
                      <td>{d.carat}</td>
                      <td>{d.color}</td>
                      <td>{d.clarity}</td>
                      <td>${d.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="action-row mt-12">
              <button type="button" onClick={handlePrintSummary}>
                Print
              </button>
              <button type="button" onClick={() => setIsDialogOpen(false)}>
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default FinalizedPage;
