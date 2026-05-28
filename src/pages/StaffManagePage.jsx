import { useState } from "react";
import ModuleTabs from "../components/ModuleTabs";

function StaffManagePage({
  isAdmin,
  staff,
  onUpdateStaffByEmail,
  onDeleteStaffByEmail,
  togglePermission
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState({
    email: "",
    name: "",
    password: "",
    isActive: true,
    permissions: {
      diamond: true,
      customer: false,
      memo: false,
      invoice: false,
      staffManagement: false
    }
  });

  function selectStaff(member) {
    setIsDialogOpen(true);
    setForm({
      email: member.email,
      name: member.name || "",
      password: "",
      isActive: !!member.isActive,
      permissions: {
        diamond: !!member.permissions?.diamond,
        customer: !!member.permissions?.customer,
        memo: !!member.permissions?.memo,
        invoice: !!member.permissions?.invoice,
        staffManagement: !!member.permissions?.staffManagement
      }
    });
  }

  async function handleUpdate(event) {
    event.preventDefault();
    await onUpdateStaffByEmail(form.email, form);
  }

  async function handleDelete() {
    if (!form.email) return;
    await onDeleteStaffByEmail(form.email);
    setIsDialogOpen(false);
    setForm({
      email: "",
      name: "",
      password: "",
      isActive: true,
      permissions: {
        diamond: true,
        customer: false,
        memo: false,
        invoice: false,
        staffManagement: false
      }
    });
  }

  function handleSearch() {
    setSearchQuery(searchInput.trim().toLowerCase());
  }

  const filteredStaff = staff.filter((member) => {
    if (!searchQuery) return true;
    return (
      String(member.name || "").toLowerCase().includes(searchQuery) ||
      String(member.email || "").toLowerCase().includes(searchQuery) ||
      String(member.isActive ? "active" : "inactive").includes(searchQuery)
    );
  });

  if (!isAdmin) {
    return (
      <section className="panel">
        <h2>Staff Management</h2>
        <p>Only admin users can access this page.</p>
      </section>
    );
  }

  return (
    <>
      <ModuleTabs
        tabs={[
          { to: "/staff", label: "Add Staff" },
          { to: "/staff/manage", label: "Manage Staff" }
        ]}
      />
      <section className="panel">
        <h2>Staff Details / Update / Delete</h2>
        <div className="search-row">
          <input
            placeholder="Search by name, email, active"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="button" onClick={handleSearch}>
            Search
          </button>
        </div>
        {filteredStaff.length === 0 ? (
          <p>No staff users created yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Active</th>
                <th>Permissions</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((member) => (
                <tr key={member._id}>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>{member.isActive ? "Yes" : "No"}</td>
                  <td>
                    {Object.entries(member.permissions || {})
                      .filter((entry) => entry[1])
                      .map((entry) => entry[0])
                      .join(", ") || "No permission"}
                  </td>
                  <td>
                    <button type="button" onClick={() => selectStaff(member)}>
                      View/Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {isDialogOpen && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <section className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <h3>Selected Staff</h3>
            <form className="panel-form" onSubmit={handleUpdate}>
              <label>
                Email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </label>
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </label>
              <label>
                New Password (optional)
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
                Active account
              </label>
              <div className="permission-list">
                {Object.keys(form.permissions).map((permissionKey) => (
                  <label key={permissionKey} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.permissions[permissionKey]}
                      onChange={() => togglePermission(setForm, permissionKey)}
                    />
                    {permissionKey}
                  </label>
                ))}
              </div>
              <div className="action-row">
                <button type="submit">Update Staff</button>
                <button type="button" className="danger-btn" onClick={handleDelete}>
                  Delete Staff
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

export default StaffManagePage;
