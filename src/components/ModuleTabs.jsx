import { NavLink } from "react-router-dom";

function ModuleTabs({ tabs }) {
  return (
    <div className="module-tabs">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => (isActive ? "active" : "")}>
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}

export default ModuleTabs;
