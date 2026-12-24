import { useEffect, useState, useCallback } from "react";
import "./AdminDashboard.css";
const API = "https://cadue-store.onrender.com";
const STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

 const getHeaders = useCallback(() => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
}), []);
const loadDashboard = useCallback(async () => {
      setLoading(true);
    setError("");

    try {
      const [statsResponse, ordersResponse] =
        await Promise.all([
          fetch(`${API}/api/admin/stats`, {
            headers: getHeaders(),
          }),
          fetch(`${API}/api/admin/orders`, {
            headers: getHeaders(),
          }),
        ]);

      if (!statsResponse.ok || !ordersResponse.ok) {
        throw new Error(
          "Unable to load dashboard. Check admin access."
        );
      }

      const statsData = await statsResponse.json();
      const ordersData = await ordersResponse.json();

      setStats(statsData);
      setOrders(ordersData.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
}, [getHeaders]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const updateStatus = async (orderId, status) => {
    setSavingId(orderId);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            ...getHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="admin-dashboard">
      <div className="admin-heading">
        <p>CADEAU MANAGEMENT</p>
        <h1>Admin Dashboard</h1>
        <span>Manage your store and customer orders</span>
      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <p className="admin-error">{error}</p>
      )}

      {!loading && stats && (
        <>
          <div className="admin-stats">
            <div className="admin-stat-card">
              <span>Customers</span>
              <strong>{stats.totalUsers ?? 0}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Orders</span>
              <strong>{stats.totalOrders ?? 0}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Order Value</span>
              <strong>₪{stats.totalOrderValue ?? 0}</strong>
                          </div>

            <div className="admin-stat-card">
              <span>Pending Orders</span>
              <strong>{stats.pendingOrders ?? 0}</strong>
            </div>
          </div>

          <div className="admin-orders-heading">
            <h2>Customer Orders</h2>
            <button onClick={loadDashboard}>
              Refresh
            </button>
          </div>

          {orders.length === 0 ? (
            <p>No orders found.</p>
          ) : (
            <div className="admin-orders-list">
              {orders.map((order) => (
                <article
                  className="admin-order-card"
                  key={order._id}
                >
                  <div className="admin-order-top">
                    <div>
                      <h3>
                        Order #{order._id.slice(-6)}
                      </h3>
                      <p>
                        {new Date(
                          order.createdAt
                        ).toLocaleString()}
                      </p>
                    </div>

                    <strong>₪{order.total}</strong>
                  </div>

                  <div className="admin-customer">
                    <p>
                      <b>Customer:</b>{" "}
                      {order.userId?.name ||
                        order.delivery?.name ||
                        "Unknown"}
                    </p>
                    <p>
                      <b>Email:</b>{" "}
                      {order.userId?.email || "N/A"}
                    </p>
                    <p>
                      <b>Phone:</b>{" "}
                      {order.delivery?.phone || "N/A"}
                    </p>
                    <p>
                      <b>Address:</b>{" "}
                      {order.delivery?.city || ""},{" "}
                      {order.delivery?.address || ""}
                    </p>
                    {order.delivery?.notes && (
                      <p>
                        <b>Notes:</b>{" "}
                        {order.delivery.notes}
                      </p>
                    )}
                  </div>

                  <div className="admin-order-items">
                    {(order.items || []).map(
                      (item, index) => (
                        <div key={index}>
                          <span>{item.name}</span>
                          <span>
                            {item.quantity} × ₪{item.price}
                          </span>
                        </div>
                      )
                    )}
                  </div>

                  <div className="admin-status-row">
                    <label htmlFor={`status-${order._id}`}>
                      Order Status
                    </label>

                    <select
                      id={`status-${order._id}`}
                      value={order.status || "Pending"}
                      disabled={savingId === order._id}
                      onChange={(e) =>
                        updateStatus(
                          order._id,
                          e.target.value
                        )
                      }
                    >
                      {STATUSES.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
