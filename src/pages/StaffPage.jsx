function StaffPage({
  isAdmin,
  staffCreateForm,
  setStaffCreateForm,
  onCreateStaff,
  togglePermission
}) {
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
      <section className="panel">
        <h2>Add Staff</h2>
        <form className="panel-form" onSubmit={onCreateStaff}>
          <label>
            Name
            <input
              required
              value={staffCreateForm.name}
              onChange={(e) => setStaffCreateForm((p) => ({ ...p, name: e.target.value }))}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              value={staffCreateForm.email}
              onChange={(e) => setStaffCreateForm((p) => ({ ...p, email: e.target.value }))}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              value={staffCreateForm.password}
              onChange={(e) => setStaffCreateForm((p) => ({ ...p, password: e.target.value }))}
            />
          </label>
          <div className="permission-list">
            {Object.keys(staffCreateForm.permissions).map((permissionKey) => (
              <label key={permissionKey} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={staffCreateForm.permissions[permissionKey]}
                  onChange={() => togglePermission(setStaffCreateForm, permissionKey)}
                />
                {permissionKey}
              </label>
            ))}
          </div>
          <button type="submit">Create Staff</button>
        </form>
      </section>
    </>
  );
}

export default StaffPage;
