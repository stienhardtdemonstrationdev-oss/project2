import { useState } from "react";

function DiamondsPage({
  canUseDiamondModule,
  diamondForm,
  setDiamondForm,
  onCreateDiamond,
  onBulkUploadDiamond,
  loading
}) {
  const [addMode, setAddMode] = useState("single");
  const [excelFile, setExcelFile] = useState(null);

  async function handleExcelSubmit(event) {
    event.preventDefault();
    if (!excelFile) {
      return;
    }
    await onBulkUploadDiamond(excelFile);
    setExcelFile(null);
    event.target.reset();
  }

  if (!canUseDiamondModule) {
    return (
      <section className="panel">
        <h2>Diamonds</h2>
        <p>You do not have permission to access the diamond module.</p>
      </section>
    );
  }

  return (
    <>
      <section className="panel">
        <h2>Add Diamond</h2>
        <div className="mode-switch">
          <button
            type="button"
            className={addMode === "single" ? "active" : ""}
            onClick={() => setAddMode("single")}
          >
            Single Add
          </button>
          <button
            type="button"
            className={addMode === "excel" ? "active" : ""}
            onClick={() => setAddMode("excel")}
          >
            Bulk via Excel
          </button>
        </div>

        {addMode === "single" ? (
          <form className="panel-form" onSubmit={onCreateDiamond}>
            <label>
              SKU
              <input
                required
                value={diamondForm.sku}
                onChange={(e) => setDiamondForm((p) => ({ ...p, sku: e.target.value }))}
              />
            </label>
            <label>
              Shape
              <input
                required
                value={diamondForm.shape}
                onChange={(e) => setDiamondForm((p) => ({ ...p, shape: e.target.value }))}
              />
            </label>
            <label>
              Carat
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={diamondForm.carat}
                onChange={(e) => setDiamondForm((p) => ({ ...p, carat: e.target.value }))}
              />
            </label>
            <label>
              Color
              <input
                required
                value={diamondForm.color}
                onChange={(e) => setDiamondForm((p) => ({ ...p, color: e.target.value }))}
              />
            </label>
            <label>
              Clarity
              <input
                required
                value={diamondForm.clarity}
                onChange={(e) => setDiamondForm((p) => ({ ...p, clarity: e.target.value }))}
              />
            </label>
            <label>
              Price
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={diamondForm.price}
                onChange={(e) => setDiamondForm((p) => ({ ...p, price: e.target.value }))}
              />
            </label>
            <button type="submit">Save Diamond</button>
          </form>
        ) : (
          <form className="panel-form" onSubmit={handleExcelSubmit}>
            <label>
              Upload Excel (.xlsx/.xls)
              <input
                required
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
              />
            </label>
            <p className="muted">
              Required columns: <strong>sku, shape, carat, color, clarity, price</strong>
            </p>
            <button type="submit">Upload Excel</button>
          </form>
        )}
      </section>

      {loading && (
        <section className="panel">
          <p>Loading data...</p>
        </section>
      )}
    </>
  );
}

export default DiamondsPage;
