const API_URL = "http://localhost:5000";
const ordersList = document.getElementById("ordersList");

function showToast(message, type = "success") {
  const oldToast = document.querySelector(".toast");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2200);
}

async function loadOrders() {
  try {
    const res = await fetch(`${API_URL}/orders`);
    const data = await res.json();

    if (!data.success || data.orders.length === 0) {
      ordersList.innerHTML = `<p class="loading-text">No orders found</p>`;
      return;
    }

    ordersList.innerHTML = data.orders.map(order => `
      <div class="order-card">
        <div class="order-top">
          <div>
            <div class="customer-name">${order.customerName || "Customer"}</div>
            <div class="order-date">${order.orderDate || order.createdAt || ""}</div>
          </div>

          <select class="status-select" onchange="updateOrderStatus('${order._id}', this.value)">
            <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="Paid" ${order.status === "Paid" ? "selected" : ""}>Paid</option>
            <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
            <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
            <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
          </select>
        </div>

        <div class="order-grid">
          <div class="info-box">
            <span>Phone</span>
            <strong>${order.phone || "-"}</strong>
          </div>

          <div class="info-box">
            <span>Email</span>
            <strong>${order.email || "-"}</strong>
          </div>

          <div class="info-box">
            <span>Address</span>
            <strong>${order.address || "-"}, ${order.city || ""}, ${order.state || ""}, ${order.pincode || ""}</strong>
          </div>

          <div class="info-box">
            <span>Payment Method</span>
            <strong>${order.paymentMethod || "COD"}</strong>
          </div>

          <div class="info-box">
            <span>Payment Status</span>
            <strong style="color:${order.paymentStatus === "Paid" ? "#00d084" : "#ffb300"};">
              ${order.paymentStatus || "Pending"}
            </strong>
          </div>
        </div>

        <div class="order-items">
          ${(order.items || []).map(item => `
            <div class="item-row">
              <span>${item.name || "Product"} × ${item.qty || 1}</span>
              <strong>₹${item.price || 0}</strong>
            </div>
          `).join("")}
        </div>

        <div class="order-bottom">
          <span>Status: <strong>${order.status || "Pending"}</strong></span>
          <div class="total-price">₹${order.totalAmount || 0}</div>
        </div>
      </div>
    `).join("");

  } catch (error) {
    console.log(error);
    ordersList.innerHTML = `<p class="loading-text">Backend not connected</p>`;
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status })
    });

    const data = await res.json();

    if (data.success) {
      showToast("Order status updated", "success");
      loadOrders();
    } else {
      showToast("Status update failed", "error");
    }

  } catch (error) {
    console.log(error);
    showToast("Backend not connected", "error");
  }
}

loadOrders();