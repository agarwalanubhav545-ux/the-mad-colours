const booking = JSON.parse(localStorage.getItem("videoBooking")) || {};

document.getElementById("userName").innerText = booking.name || "Customer";
document.getElementById("bookingDate").innerText = booking.date || "--";
document.getElementById("bookingTime").innerText = booking.time || "--";
document.getElementById("bookingDuration").innerText = booking.duration || "5 Min";
document.getElementById("amountPay").innerText = "₹" + (booking.price || 89);

document.getElementById("verifyPaymentBtn").addEventListener("click",()=>{
  localStorage.setItem("bookingStatus","secure");
  window.location.href = "booking-secure.html";
});