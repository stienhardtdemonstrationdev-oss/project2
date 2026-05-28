import { useMemo } from "react";

function DashboardPage({ user, health, diamonds, staff, memos }) {
  const expiringMemos = useMemo(() => {
    if (user.role !== "admin") return [];
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastNoticeDate = new Date(startToday);
    lastNoticeDate.setDate(lastNoticeDate.getDate() + 3);

    return (memos || [])
      .filter((memo) => memo.status === "Open" && memo.toDate)
      .map((memo) => {
        const expiry = new Date(memo.toDate);
        const expiryDay = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
        const msDiff = expiryDay.getTime() - startToday.getTime();
        const daysLeft = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
        return { ...memo, daysLeft };
      })
      .filter((memo) => new Date(memo.toDate) <= lastNoticeDate)
      .sort((a, b) => new Date(a.toDate) - new Date(b.toDate));
  }, [memos, user.role]);

  return (
    <section className="panel">
      <h2>Dashboard</h2>
      <p className="status">{health}</p>
      <p className="muted">
        Logged in as {user.name} ({user.role})
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Diamonds</h3>
          <p>{diamonds.length}</p>
        </div>
        <div className="stat-card">
          <h3>Available</h3>
          <p>{diamonds.filter((d) => d.status === "Available").length}</p>
        </div>
        <div className="stat-card">
          <h3>Sold</h3>
          <p>{diamonds.filter((d) => d.status === "Sold").length}</p>
        </div>
        {user.role === "admin" && (
          <div className="stat-card">
            <h3>Total Staff</h3>
            <p>{staff.length}</p>
          </div>
        )}
      </div>

      {user.role === "admin" && (
        <div className="notice-box">
          <h3>Memo Expiry Notices (next 3 days)</h3>
          {expiringMemos.length === 0 ? (
            <p className="muted">No memo expires within 3 days.</p>
          ) : (
            <ul className="notice-list">
              {expiringMemos.map((memo) => (
                <li key={memo._id}>
                  <strong>{memo.memoNumber}</strong> - {memo.customer?.name || "No customer"} - expires{" "}
                  {memo.toDate?.slice(0, 10)} (
                  {memo.daysLeft < 0
                    ? `${Math.abs(memo.daysLeft)} day(s) overdue`
                    : `${memo.daysLeft} day(s) left`}
                  )
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
