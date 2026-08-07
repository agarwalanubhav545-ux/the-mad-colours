const API_URL = "http://localhost:5000";

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const subtotalAmount = document.getElementById("subtotalAmount");
const checkoutForm = document.getElementById("checkoutForm");

let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

function showToast(message, type = "success") {
  const oldToast = document.querySelector(".toast");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2200);
}

function calculateTotal() {
  return cart.reduce((sum, item) => {
    const price = Number(item.price || 0);
    const qty = Number(item.qty || 1);
    return sum + price * qty;
  }, 0);
}

function loadCheckoutItems() {
  checkoutItems.innerHTML = "";

  if (cart.length === 0) {
    checkoutItems.innerHTML = `<p class="empty-cart">Your cart is empty</p>`;
    subtotalAmount.innerText = "₹0";
    checkoutTotal.innerText = "₹0";
    return;
  }

  cart.forEach((item) => {
    checkoutItems.innerHTML += `
      <div class="checkout-item">
        <img src="${item.image}" alt="${item.name}">

        <div class="checkout-item-info">
          <h4>${item.name}</h4>
          <p>₹${Number(item.price || 0)}</p>
          <small>Qty: ${Number(item.qty || 1)}</small>
        </div>
      </div>
    `;
  });

  const total = calculateTotal();

  subtotalAmount.innerText = "₹" + total;
  checkoutTotal.innerText = "₹" + total;
}

async function saveOrder(orderData) {
  const response = await fetch(`${API_URL}/order/place`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(orderData)
  });

  return await response.json();
}

checkoutForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  if (cart.length === 0) {
    showToast("Cart is empty", "error");
    return;
  }

  const total = calculateTotal();
  const selectedPayment = document.querySelector('input[name="payment"]:checked').value;

  const orderData = {
    customerName: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("email").value,
    address: document.getElementById("address").value,
    city: document.getElementById("city").value,
    state: document.getElementById("state").value,
    pincode: document.getElementById("pincode").value,
    paymentMethod: selectedPayment,

    items: cart.map(item => ({
      productId: item.productId,
      name: item.name,
      price: Number(item.price || 0),
      qty: Number(item.qty || 1),
      image: item.image
    })),

    totalAmount: total,
    status: selectedPayment === "COD" ? "Pending" : "Paid",
    paymentStatus: selectedPayment === "COD" ? "Pending" : "Paid",
    orderDate: new Date().toISOString()
  };

  try {
    if (selectedPayment === "COD") {
      const data = await saveOrder(orderData);

      if (data.success) {
        showToast("Order placed successfully 🎉", "success");

        localStorage.setItem("lastOrderData", JSON.stringify(orderData));
        localStorage.removeItem("cartItems");

        setTimeout(() => {
          window.location.href = "order-success.html";
        }, 700);
      } else {
        showToast("Order failed", "error");
      }

      return;
    }

    const razorpayResponse = await fetch(`${API_URL}/create-razorpay-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: total
      })
    });

    const razorpayData = await razorpayResponse.json();

    if (!razorpayData.success) {
      showToast("Failed to initialize payment", "error");
      return;
    }

    const options = {
      key: "rzp_test_SvZtAueWEjip2E",

      amount: razorpayData.order.amount,
      currency: "INR",
      name: "THE MAD COLOURS",
      description: "Premium Fashion Payment",
      order_id: razorpayData.order.id,

      handler: async function (response) {
        orderData.razorpayPaymentId = response.razorpay_payment_id;
        orderData.razorpayOrderId = response.razorpay_order_id;
        orderData.razorpaySignature = response.razorpay_signature;

        const data = await saveOrder(orderData);

        if (data.success) {
          showToast("Payment successful 🎉", "success");

          localStorage.setItem("lastOrderData", JSON.stringify(orderData));
          localStorage.removeItem("cartItems");

          setTimeout(() => {
            window.location.href = "order-success.html";
          }, 700);
        } else {
          showToast("Payment done but order save failed", "error");
        }
      },

      theme: {
        color: "#d4af37"
      }
    };

    const rzp = new Razorpay(options);
    rzp.open();

  } catch (error) {
    console.log(error);
    showToast("Something went wrong", "error");
  }
});

loadCheckoutItems();