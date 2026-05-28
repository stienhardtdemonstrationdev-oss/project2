import { useMemo, useState } from "react";

function CustomersPage({
  canUseCustomerModule,
  customers,
  onCreateCustomer,
  onUpdateCustomer,
  onDeleteCustomer
}) {
  const phonePattern = "^\\+?[0-9]{10,15}$";
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [customerForm, setCustomerForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    address: ""
  });
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    address: ""
  });

  const filteredCustomers = useMemo(() => {
    if (!searchQuery) return customers;
    const q = searchQuery.toLowerCase();
    return customers.filter((c) => {
      return (
        String(c.name || "").toLowerCase().includes(q) ||
        String(c.company || "").toLowerCase().includes(q) ||
        String(c.email || "").toLowerCase().includes(q) ||
        String(c.phone || "").toLowerCase().includes(q)
      );
    });
  }, [customers, searchQuery]);

  if (!canUseCustomerModule) {
    return (
      <section className="panel">
        <h2>Customers</h2>
        <p>You do not have permission to manage customers.</p>
      </section>
    );
  }

  async function handleCreateCustomer(event) {
    event.preventDefault();
    await onCreateCustomer(customerForm);
    setCustomerForm({ name: "", company: "", phone: "", email: "", address: "" });
  }

  function handleSearch() {
    setSearchQuery(searchInput.trim());
  }

  function openEditDialog(customer) {
    setSelectedCustomer(customer);
    setEditForm({
      name: customer.name || "",
      company: customer.company || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || ""
    });
    setIsDialogOpen(true);
  }

  async function handleUpdateCustomer(event) {
    event.preventDefault();
    if (!selectedCustomer) return;
    await onUpdateCustomer(selectedCustomer._id, editForm);
    setIsDialogOpen(false);
    setSelectedCustomer(null);
  }

  async function handleDeleteCustomer() {
    if (!selectedCustomer) return;
    await onDeleteCustomer(selectedCustomer._id);
    setIsDialogOpen(false);
    setSelectedCustomer(null);
  }

  return (
    <>
      <section className="panel">
        <h2>Add Customer</h2>
        <form className="panel-form" onSubmit={handleCreateCustomer}>
          <label>
            Name
            <input
              required
              value={customerForm.name}
              onChange={(e) => setCustomerForm((p) => ({ ...p, name: e.target.value }))}
            />
          </label>
          <label>
            Company
            <input
              value={customerForm.company}
              onChange={(e) => setCustomerForm((p) => ({ ...p, company: e.target.value }))}
            />
          </label>
          <label>
            Phone
            <input
              pattern={phonePattern}
              title="Phone must be 10-15 digits, optional leading +"
              value={customerForm.phone}
              onChange={(e) => setCustomerForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={customerForm.email}
              onChange={(e) => setCustomerForm((p) => ({ ...p, email: e.target.value }))}
            />
          </label>
          <label>
            Address
            <input
              value={customerForm.address}
              onChange={(e) => setCustomerForm((p) => ({ ...p, address: e.target.value }))}
            />
          </label>
          <button type="submit">Save Customer</button>
        </form>
      </section>

      <section className="panel">
        <h2>Customer List</h2>
        <div className="search-row">
          <input
            placeholder="Search name, company, email, phone"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="button" onClick={handleSearch}>
            Search
          </button>
        </div>
        {filteredCustomers.length === 0 ? (
          <p>No customers found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer._id}>
                  <td>{customer.name}</td>
                  <td>{customer.company || "-"}</td>
                  <td>{customer.phone || "-"}</td>
                  <td>{customer.email || "-"}</td>
                  <td>{customer.address || "-"}</td>
                  <td>
                    <button type="button" onClick={() => openEditDialog(customer)}>
                      Update / Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {isDialogOpen && selectedCustomer && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h2>Update / Delete Customer</h2>
            <form className="panel-form" onSubmit={handleUpdateCustomer}>
              <label>
                Name
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                />
              </label>
              <label>
                Company
                <input
                  value={editForm.company}
                  onChange={(e) => setEditForm((p) => ({ ...p, company: e.target.value }))}
                />
              </label>
              <label>
                Phone
                <input
                  pattern={phonePattern}
                  title="Phone must be 10-15 digits, optional leading +"
                  value={editForm.phone}
                  onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                />
              </label>
              <label>
                Address
                <input
                  value={editForm.address}
                  onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
                />
              </label>
              <div className="action-row">
                <button type="submit">Update Customer</button>
                <button type="button" className="danger-btn" onClick={handleDeleteCustomer}>
                  Delete Customer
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

export default CustomersPage;
