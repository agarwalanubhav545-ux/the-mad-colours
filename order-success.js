const whatsappBtn =
document.getElementById(
  "whatsappOrderBtn"
);

if (whatsappBtn) {

  whatsappBtn.addEventListener(
    "click",
    function (e) {

      e.preventDefault();

      const order =
      JSON.parse(
        localStorage.getItem(
          "lastOrderData"
        )
      );

      if (!order) {
        alert(
          "No order found"
        );
        return;
      }

      const itemsText =
      order.items.map(item =>
        `• ${item.name} × ${item.qty} = ₹${item.price}`
      ).join("\n");

      const message =
`🛍 *NEW ORDER - THE MAD COLOURS*

👤 Name: ${order.customerName}

📞 Phone:
${order.phone}

📧 Email:
${order.email}

📍 Address:
${order.address},
${order.city},
${order.state}
${order.pincode}

🧾 *Items:*
${itemsText}

💳 Payment:
${order.paymentMethod}

💰 Total:
₹${order.totalAmount}

✅ Payment Status:
${order.paymentStatus}`;

      const phoneNumber =
      "918860570662";

      const whatsappURL =
`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

      window.open(
        whatsappURL,
        "_blank"
      );
    }
  );
}