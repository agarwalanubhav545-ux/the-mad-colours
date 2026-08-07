const API_URL = "http://localhost:5000";

const trackForm =
  document.getElementById("trackForm");

const trackInput =
  document.getElementById("trackInput");

const trackResult =
  document.getElementById("trackResult");

trackForm.addEventListener(
  "submit",
  async function (e) {

    e.preventDefault();

    const value =
      trackInput.value.trim();

    if (!value) return;

    try {

      trackResult.innerHTML = `
        <p class="empty-text">
          Tracking orders...
        </p>
      `;

      const response =
        await fetch(
          `${API_URL}/track-order`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              query: value
            })
          }
        );

      const data =
        await response.json();

      if (
        !data.success ||
        !data.orders ||
        data.orders.length === 0
      ) {

        trackResult.innerHTML = `
          <p class="empty-text">
            No orders found 😕
          </p>
        `;

        return;
      }

      trackResult.innerHTML =
        data.orders.map(order => `

        <div class="order-card">

          <div class="order-top">

            <div>
              <div class="customer-name">
                ${order.customerName}
              </div>

              <div style="
                color:#999;
                margin-top:6px;
              ">
                ${order.orderDate
                  ? new Date(
                      order.orderDate
                    ).toLocaleString()
                  : ""}
              </div>
            </div>

            <div class="
              order-status
              ${(
                order.status ||
                "pending"
              ).toLowerCase()}
            ">
              ${order.status ||
                "Pending"}
            </div>

          </div>

          <div class="order-grid">

            <div class="info-box">
              <span>Phone</span>
              <strong>
                ${order.phone || "-"}
              </strong>
            </div>

            <div class="info-box">
              <span>Email</span>
              <strong>
                ${order.email || "-"}
              </strong>
            </div>

            <div class="info-box">
              <span>Address</span>
              <strong>
                ${order.address || ""}
                ${order.city || ""},
                ${order.state || ""}
              </strong>
            </div>

            <div class="info-box">
              <span>Payment</span>
              <strong>
                ${order.paymentMethod ||
                  "COD"}
              </strong>
            </div>

            <div class="info-box">
              <span>Payment Status</span>
              <strong style="
                color:
                ${order.paymentStatus ===
                "Paid"
                  ? "#00d084"
                  : "#ffb300"};
              ">
                ${order.paymentStatus ||
                  "Pending"}
              </strong>
            </div>

          </div>

          <div class="items-list">
            ${(order.items || [])
              .map(item => `
                <div class="item-row">
                  <span>
                    ${item.name}
                    × ${item.qty}
                  </span>

                  <strong>
                    ₹${item.price}
                  </strong>
                </div>
              `)
              .join("")}
          </div>

          <div class="total-price">
            ₹${order.totalAmount || 0}
          </div>

        </div>

      `).join("");

    } catch (error) {

      console.log(error);

      trackResult.innerHTML = `
        <p class="empty-text">
          Server not connected
        </p>
      `;
    }
  }
);