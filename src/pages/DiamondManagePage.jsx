import { useState } from "react";
import ModuleTabs from "../components/ModuleTabs";

function DiamondManagePage({ diamonds, loading, onUpdateDiamond, onDeleteDiamond }) {
  const [selectedId, setSelectedId] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const selected = diamonds.find((d) => d._id === selectedId);
  const [form, setForm] = useState({
    sku: "",
    shape: "",
    carat: "",
    color: "",
    clarity: "",
    price: "",
    status: "Added"
  });

  function selectDiamond(diamond) {
    setSelectedId(diamond._id);
    setIsDialogOpen(true);
    setForm({
      sku: diamond.sku || "",
      shape: diamond.shape || "",
      carat: diamond.carat || "",
      color: diamond.color || "",
      clarity: diamond.clarity || "",
      price: diamond.price || "",
      status: diamond.status || "Added"
    });
  }

  async function handleUpdate(event) {
    event.preventDefault();
    if (!selectedId) return;
    await onUpdateDiamond(selectedId, {
      ...form,
      carat: Number(form.carat),
      price: Number(form.price)
    });
  }

  async function handleDelete() {
    if (!selectedId) return;
    await onDeleteDiamond(selectedId);
    setIsDialogOpen(false);
    setSelectedId("");
  }

  function handleSearch() {
    setSearchQuery(searchInput.trim().toLowerCase());
  }

  const filteredDiamonds = diamonds.filter((diamond) => {
    if (!searchQuery) return true;
    return (
      String(diamond.sku || "").toLowerCase().includes(searchQuery) ||
      String(diamond.shape || "").toLowerCase().includes(searchQuery) ||
      String(diamond.color || "").toLowerCase().includes(searchQuery) ||
      String(diamond.status || "").toLowerCase().includes(searchQuery)
    );
  });

  return (
    <>
      <ModuleTabs
        tabs={[
          { to: "/diamonds", label: "Add Diamonds" },
          { to: "/diamonds/manage", label: "Manage Diamonds" }
        ]}
      />
      <section className="panel">
        <h2>Diamond Details / Update / Delete</h2>
        <div className="search-row">
          <input
            placeholder="Search by SKU, shape, color, status"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="button" onClick={handleSearch}>
            Search
          </button>
        </div>
        {loading ? (
          <p>Loading diamonds...</p>
        ) : filteredDiamonds.length === 0 ? (
          <p>No diamonds found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Shape</th>
                <th>Carat</th>
                <th>Color</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDiamonds.map((diamond) => (
                <tr key={diamond._id}>
                  <td>{diamond.sku}</td>
                  <td>{diamond.shape}</td>
                  <td>{diamond.carat}</td>
                  <td>{diamond.color}</td>
                  <td>{diamond.status}</td>
                  <td>
                    <button type="button" onClick={() => selectDiamond(diamond)}>
                      View/Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {selected && isDialogOpen && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h3>Selected: {selected.sku}</h3>
            <form className="panel-form" onSubmit={handleUpdate}>
              <label>
                SKU
                <input
                  value={form.sku}
                  onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                />
              </label>
              <label>
                Shape
                <input
                  value={form.shape}
                  onChange={(e) => setForm((p) => ({ ...p, shape: e.target.value }))}
                />
              </label>
              <label>
                Carat
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.carat}
                  onChange={(e) => setForm((p) => ({ ...p, carat: e.target.value }))}
                />
              </label>
              <label>
                Color
                <input
                  value={form.color}
                  onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                />
              </label>
              <label>
                Clarity
                <input
                  value={form.clarity}
                  onChange={(e) => setForm((p) => ({ ...p, clarity: e.target.value }))}
                />
              </label>
              <label>
                Price
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                />
              </label>
              <label>
                Status
                <input
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                />
              </label>
              <div className="action-row">
                <button type="submit">Update Diamond</button>
                <button type="button" className="danger-btn" onClick={handleDelete}>
                  Delete Diamond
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

export default DiamondManagePage;
