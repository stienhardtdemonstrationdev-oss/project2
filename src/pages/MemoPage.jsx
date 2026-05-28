import { useMemo, useState } from "react";

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function MemoPage({
  canUseMemoModule,
  customers,
  diamonds,
  memos,
  onCreateMemo,
  onConvertMemo,
  onUpdateMemo,
  onDeleteMemo
}) {
  const today = new Date();
  const todayStr = formatLocalDate(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const maxDate = new Date(today);
  maxDate.setFullYear(maxDate.getFullYear() + 1);
  const maxDateStr = formatLocalDate(new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()));
  const [activeTab, setActiveTab] = useState("create-memo");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [diamondSearchInput, setDiamondSearchInput] = useState("");
  const [diamondSearchQuery, setDiamondSearchQuery] = useState("");
  const [editDiamondSearchInput, setEditDiamondSearchInput] = useState("");
  const [editDiamondSearchQuery, setEditDiamondSearchQuery] = useState("");
  const [memoForm, setMemoForm] = useState({
    customerId: "",
    diamondIds: [],
    notes: "",
    fromDate: todayStr,
    toDate: ""
  });
  const [selectedMemo, setSelectedMemo] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    customerId: "",
    diamondIds: [],
    notes: "",
    fromDate: "",
    toDate: ""
  });

  const memoEligibleDiamonds = useMemo(
    () => diamonds.filter((d) => ["Added", "Available", "On Hold"].includes(d.status)),
    [diamonds]
  );
  const filteredCreateDiamonds = useMemo(() => {
    if (!diamondSearchQuery) return memoEligibleDiamonds;
    const q = diamondSearchQuery.toLowerCase();
    return memoEligibleDiamonds.filter(
      (d) =>
        String(d.sku || "").toLowerCase().includes(q) ||
        String(d.shape || "").toLowerCase().includes(q) ||
        String(d.color || "").toLowerCase().includes(q) ||
        String(d.clarity || "").toLowerCase().includes(q)
    );
  }, [memoEligibleDiamonds, diamondSearchQuery]);
  const filteredMemos = useMemo(() => {
    if (!searchQuery) return memos;
    return memos.filter((memo) => {
      const q = searchQuery.toLowerCase();
      return (
        String(memo.memoNumber || "")
          .toLowerCase()
          .includes(q) ||
        String(memo.customer?.name || "")
          .toLowerCase()
          .includes(q) ||
        String(memo.status || "")
          .toLowerCase()
          .includes(q) ||
        String(memo.diamonds?.map((d) => d.sku).join(", ") || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [memos, searchQuery]);

  if (!canUseMemoModule) {
    return (
      <section className="panel">
        <h2>Memo Management</h2>
        <p>You do not have permission to access memo module.</p>
      </section>
    );
  }

  function toggleDiamond(id) {
    setMemoForm((prev) => ({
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

  async function handleCreateMemo(event) {
    event.preventDefault();
    await onCreateMemo(memoForm);
    setMemoForm({ customerId: "", diamondIds: [], notes: "", fromDate: todayStr, toDate: "" });
    setActiveTab("memo-list");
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

  function openEditDialog(memo) {
    setSelectedMemo(memo);
    setEditForm({
      customerId: memo.customer?._id || "",
      diamondIds: memo.diamonds?.map((d) => d._id) || [],
      notes: memo.notes || "",
      fromDate: memo.fromDate ? memo.fromDate.slice(0, 10) : todayStr,
      toDate: memo.toDate ? memo.toDate.slice(0, 10) : ""
    });
    setEditDiamondSearchInput("");
    setEditDiamondSearchQuery("");
    setIsDialogOpen(true);
  }

  async function handleUpdateMemo(event) {
    event.preventDefault();
    if (!selectedMemo) return;
    await onUpdateMemo(selectedMemo._id, editForm);
    setIsDialogOpen(false);
    setSelectedMemo(null);
  }

  async function handleDeleteMemo() {
    if (!selectedMemo) return;
    await onDeleteMemo(selectedMemo._id);
    setIsDialogOpen(false);
    setSelectedMemo(null);
  }

  return (
    <>
      <section className="panel">
        <h2>Memo Management</h2>
        <div className="mode-switch">
          <button
            type="button"
            className={activeTab === "create-memo" ? "active" : ""}
            onClick={() => setActiveTab("create-memo")}
          >
            Create Memo
          </button>
          <button
            type="button"
            className={activeTab === "memo-list" ? "active" : ""}
            onClick={() => setActiveTab("memo-list")}
          >
            Memo List
          </button>
        </div>

        {activeTab === "create-memo" && (
          <form className="panel-form" onSubmit={handleCreateMemo}>
            <label>
              Customer
              <select
                required
                value={memoForm.customerId}
                onChange={(e) => setMemoForm((p) => ({ ...p, customerId: e.target.value }))}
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
                value={memoForm.notes}
                onChange={(e) => setMemoForm((p) => ({ ...p, notes: e.target.value }))}
              />
            </label>
            <label>
              From Date
              <input
                required
                type="date"
                min={todayStr}
                max={maxDateStr}
                value={memoForm.fromDate}
                onChange={(e) => setMemoForm((p) => ({ ...p, fromDate: e.target.value }))}
              />
            </label>
            <label>
              To Date
              <input
                required
                type="date"
                min={memoForm.fromDate || todayStr}
                max={maxDateStr}
                value={memoForm.toDate}
                onChange={(e) => setMemoForm((p) => ({ ...p, toDate: e.target.value }))}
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
                    checked={memoForm.diamondIds.includes(d._id)}
                    onChange={() => toggleDiamond(d._id)}
                  />
                  {d.sku} - {d.shape} - ${d.price}
                </label>
              ))}
            </div>
            <button type="submit">Create Memo</button>
          </form>
        )}

        {activeTab === "memo-list" && (
          <>
            <div className="search-row">
              <input
                placeholder="Search memo no, customer, sku, status"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="button" onClick={handleSearch}>
                Search
              </button>
            </div>
            {filteredMemos.length === 0 ? (
              <p>No memos yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Memo No</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Time Period</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMemos.map((memo) => (
                    <tr key={memo._id}>
                      <td>{memo.memoNumber}</td>
                      <td>{memo.customer?.name || "-"}</td>
                      <td>{memo.diamonds?.map((d) => d.sku).join(", ")}</td>
                      <td>${memo.totalAmount}</td>
                      <td>
                        {memo.fromDate ? memo.fromDate.slice(0, 10) : "-"} to{" "}
                        {memo.toDate ? memo.toDate.slice(0, 10) : "-"}
                      </td>
                      <td>{memo.status}</td>
                      <td>
                        <div className="action-row">
                          {memo.status === "Open" ? (
                            <>
                              <button type="button" onClick={() => onConvertMemo(memo._id)}>
                                Convert
                              </button>
                              <button type="button" onClick={() => openEditDialog(memo)}>
                                Update
                              </button>
                              <button type="button" className="danger-btn" onClick={() => openEditDialog(memo)}>
                                Delete
                              </button>
                            </>
                          ) : (
                            "-"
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

      {isDialogOpen && selectedMemo && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h2>Update / Delete Memo</h2>
            <form className="panel-form" onSubmit={handleUpdateMemo}>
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
              <label>
                From Date
                <input
                  required
                  type="date"
                  min={todayStr}
                  max={maxDateStr}
                  value={editForm.fromDate}
                  onChange={(e) => setEditForm((p) => ({ ...p, fromDate: e.target.value }))}
                />
              </label>
              <label>
                To Date
                <input
                  required
                  type="date"
                  min={editForm.fromDate || todayStr}
                  max={maxDateStr}
                  value={editForm.toDate}
                  onChange={(e) => setEditForm((p) => ({ ...p, toDate: e.target.value }))}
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
                  .filter((d) => !["Sold", "On Invoice"].includes(d.status) || editForm.diamondIds.includes(d._id))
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
                <button type="submit">Update Memo</button>
                <button type="button" className="danger-btn" onClick={handleDeleteMemo}>
                  Delete Memo
                </button>
                <button type="button" onClick={() => setIsDialogOpen(false)}>
                  Close
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default MemoPage;
