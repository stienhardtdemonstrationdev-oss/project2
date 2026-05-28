import { useMemo, useState } from "react";

function InvoicePage({
  canUseInvoiceModule,
  customers,
  diamonds,
  invoices,
  onCreateInvoice,
  onFinalizeInvoice,
  onUpdateInvoice,
  onDeleteInvoice
}) {
  const [activeTab, setActiveTab] = useState("create-invoice");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [diamondSearchInput, setDiamondSearchInput] = useState("");
  const [diamondSearchQuery, setDiamondSearchQuery] = useState("");
  const [editDiamondSearchInput, setEditDiamondSearchInput] = useState("");
  const [editDiamondSearchQuery, setEditDiamondSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("summary");
  const [invoiceForm, setInvoiceForm] = useState({
    customerId: "",
    diamondIds: [],
    notes: ""
  });
  const [editForm, setEditForm] = useState({
    customerId: "",
    diamondIds: [],
    notes: ""
  });

  const invoiceEligibleDiamonds = useMemo(
    () => diamonds.filter((d) => d.status !== "Sold"),
    [diamonds]
  );
  const filteredCreateDiamonds = useMemo(() => {
    if (!diamondSearchQuery) return invoiceEligibleDiamonds;
    const q = diamondSearchQuery.toLowerCase();
    return invoiceEligibleDiamonds.filter(
      (d) =>
        String(d.sku || "").toLowerCase().includes(q) ||
        String(d.shape || "").toLowerCase().includes(q) ||
        String(d.color || "").toLowerCase().includes(q) ||
        String(d.clarity || "").toLowerCase().includes(q)
    );
  }, [invoiceEligibleDiamonds, diamondSearchQuery]);
  const filteredInvoices = useMemo(() => {
    if (!searchQuery) return invoices;
    return invoices.filter((invoice) => {
      const q = searchQuery.toLowerCase();
      return (
        String(invoice.invoiceNumber || "")
          .toLowerCase()
          .includes(q) ||
        String(invoice.customer?.name || "")
          .toLowerCase()
          .includes(q) ||
        String(invoice.status || "")
          .toLowerCase()
          .includes(q) ||
        String(invoice.diamonds?.map((d) => d.sku).join(", ") || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [invoices, searchQuery]);

  if (!canUseInvoiceModule) {
    return (
      <section className="panel">
        <h2>Invoice Management</h2>
        <p>You do not have permission to access invoice module.</p>
      </section>
    );
  }

  function toggleDiamond(id) {
    setInvoiceForm((prev) => ({
      ...prev,
      diamondIds: prev.diamondIds.includes(id)
        ? prev.diamondIds.filter((x) => x !== id)
        : [...prev.diamondIds, id]
    }));
  }

  function toggleEditDiamond(id) {
    setEditForm((prev) => ({
      ...prev,
      diamondIds: prev.diamondIds.includes(id)
        ? prev.diamondIds.filter((x) => x !== id)
        : [...prev.diamondIds, id]
    }));
  }

  async function handleCreateInvoice(event) {
    event.preventDefault();
    await onCreateInvoice(invoiceForm);
    setInvoiceForm({ customerId: "", diamondIds: [], notes: "" });
    setActiveTab("invoice-list");
  }

  function handleSearch() {
    setSearchQuery(searchInput.trim());
  }

  function handleDiamondSearch() {
    setDiamondSearchQuery(diamondSearchInput.trim());
  }

  function handleEditDiamondSearch() {
    setEditDiamondSearchQuery(editDiamondSearchInput.trim());
  }

  function openSummaryDialog(invoice) {
    setSelectedInvoice(invoice);
    setDialogMode("summary");
    setIsDialogOpen(true);
  }

  function openEditDialog(invoice) {
    setSelectedInvoice(invoice);
    setEditForm({
      customerId: invoice.customer?._id || "",
      diamondIds: invoice.diamonds?.map((d) => d._id) || [],
      notes: invoice.notes || ""
    });
    setEditDiamondSearchInput("");
    setEditDiamondSearchQuery("");
    setDialogMode("edit");
    setIsDialogOpen(true);
  }

  async function handleUpdateInvoice(event) {
    event.preventDefault();
    if (!selectedInvoice) return;
    await onUpdateInvoice(selectedInvoice._id, editForm);
    setIsDialogOpen(false);
    setSelectedInvoice(null);
  }

  async function handleDeleteInvoice() {
    if (!selectedInvoice) return;
    await onDeleteInvoice(selectedInvoice._id);
    setIsDialogOpen(false);
    setSelectedInvoice(null);
  }

  function handlePrintSummary() {
    if (!selectedInvoice) return;
    const printContent = document.getElementById("invoice-print-area");
    if (!printContent) return;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice Summary</title>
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
        <h2>Invoice Management</h2>
        <div className="mode-switch">
          <button
            type="button"
            className={activeTab === "create-invoice" ? "active" : ""}
            onClick={() => setActiveTab("create-invoice")}
          >
            Create Invoice
          </button>
          <button
            type="button"
            className={activeTab === "invoice-list" ? "active" : ""}
            onClick={() => setActiveTab("invoice-list")}
          >
            Invoice List
          </button>
        </div>

        {activeTab === "create-invoice" && (
          <form className="panel-form" onSubmit={handleCreateInvoice}>
            <label>
              Customer
              <select
                required
                value={invoiceForm.customerId}
                onChange={(e) => setInvoiceForm((p) => ({ ...p, customerId: e.target.value }))}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.company ? `(${c.company})` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Notes
              <input
                value={invoiceForm.notes}
                onChange={(e) => setInvoiceForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </label>
            <div className="selection-list">
              <div className="search-row">
                <input
                  placeholder="Search diamonds (sku, shape, color, clarity)"
                  value={diamondSearchInput}
                  onChange={(e) => setDiamondSearchInput(e.target.value)}
                />
                <button type="button" onClick={handleDiamondSearch}>
                  Search
                </button>
              </div>
              {filteredCreateDiamonds.map((d) => (
                <label key={d._id} className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={invoiceForm.diamondIds.includes(d._id)}
                    onChange={() => toggleDiamond(d._id)}
                  />
                  {d.sku} - {d.shape} - ${d.price} ({d.status})
                </label>
              ))}
            </div>
            <button type="submit">Create Invoice</button>
          </form>
        )}

        {activeTab === "invoice-list" && (
          <>
            <div className="search-row">
              <input
                placeholder="Search invoice no, customer, sku, status"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="button" onClick={handleSearch}>
                Search
              </button>
            </div>
            {filteredInvoices.length === 0 ? (
              <p>No invoices yet.</p>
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
                        <div className="action-row">
                          <button type="button" onClick={() => openSummaryDialog(invoice)}>
                            Summary
                          </button>
                          {invoice.status === "Draft" && (
                            <>
                              <button type="button" onClick={() => openEditDialog(invoice)}>
                                Update
                              </button>
                              <button type="button" className="danger-btn" onClick={() => openEditDialog(invoice)}>
                                Delete
                              </button>
                              <button type="button" onClick={() => onFinalizeInvoice(invoice._id)}>
                                Finalize
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </section>

      {isDialogOpen && selectedInvoice && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            {dialogMode === "summary" ? (
              <div id="invoice-print-area">
                <h2>Invoice Summary</h2>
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
                <p>
                  <strong>Notes:</strong> {selectedInvoice.notes || "-"}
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
                      <th>Status</th>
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
                        <td>{d.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="action-row mt-12">
                  <button type="button" onClick={handlePrintSummary}>
                    Print
                  </button>
                  <button type="button" onClick={() => setIsDialogOpen(false)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2>Update / Delete Invoice</h2>
                <form className="panel-form" onSubmit={handleUpdateInvoice}>
                  <label>
                    Customer
                    <select
                      required
                      value={editForm.customerId}
                      onChange={(e) => setEditForm((p) => ({ ...p, customerId: e.target.value }))}
                    >
                      <option value="">Select customer</option>
                      {customers.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name} {c.company ? `(${c.company})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Notes
                    <input
                      value={editForm.notes}
                      onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
                    />
                  </label>
                  <div className="selection-list">
                    <div className="search-row">
                      <input
                        placeholder="Search diamonds (sku, shape, color, clarity)"
                        value={editDiamondSearchInput}
                        onChange={(e) => setEditDiamondSearchInput(e.target.value)}
                      />
                      <button type="button" onClick={handleEditDiamondSearch}>
                        Search
                      </button>
                    </div>
                    {diamonds
                      .filter((d) => d.status !== "Sold" || editForm.diamondIds.includes(d._id))
                      .filter((d) => {
                        if (!editDiamondSearchQuery) return true;
                        const q = editDiamondSearchQuery.toLowerCase();
                        return (
                          String(d.sku || "").toLowerCase().includes(q) ||
                          String(d.shape || "").toLowerCase().includes(q) ||
                          String(d.color || "").toLowerCase().includes(q) ||
                          String(d.clarity || "").toLowerCase().includes(q)
                        );
                      })
                      .map((d) => (
                        <label key={d._id} className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={editForm.diamondIds.includes(d._id)}
                            onChange={() => toggleEditDiamond(d._id)}
                          />
                          {d.sku} - {d.shape} - ${d.price} ({d.status})
                        </label>
                      ))}
                  </div>
                  <div className="action-row">
                    <button type="submit">Update Invoice</button>
                    <button type="button" className="danger-btn" onClick={handleDeleteInvoice}>
                      Delete Invoice
                    </button>
                    <button type="button" onClick={() => setDialogMode("summary")}>
                      Back
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default InvoicePage;
