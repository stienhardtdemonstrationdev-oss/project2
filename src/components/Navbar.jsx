import { Link, NavLink } from "react-router-dom";

function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        Diamond IMS
      </Link>

      {user ? (
        <nav className="nav-links">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/diamonds" end>
            Diamonds
          </NavLink>
          <NavLink to="/diamonds/manage" end>
            Manage Diamonds
          </NavLink>
          {(user.role === "admin" || user.permissions?.customer) && (
            <NavLink to="/customers" end>
              Customers
            </NavLink>
          )}
          {(user.role === "admin" || user.permissions?.memo) && (
            <NavLink to="/memos" end>
              Memos
            </NavLink>
          )}
          {(user.role === "admin" || user.permissions?.invoice) && (
            <NavLink to="/invoices" end>
              Invoices
            </NavLink>
          )}
          {(user.role === "admin" || user.permissions?.invoice) && (
            <NavLink to="/finalize" end>
              Finalize
            </NavLink>
          )}
          {user.role === "admin" && (
            <NavLink to="/staff" end>
              Staff
            </NavLink>
          )}
          {user.role === "admin" && (
            <NavLink to="/staff/manage" end>
              Manage Staff
            </NavLink>
          )}
          <button type="button" className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </nav>
      ) : (
        <nav className="nav-links">
          <NavLink to="/login">Login</NavLink>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
