const timeButtons = document.querySelectorAll(".time-btn");
const durationButtons = document.querySelectorAll(".duration-btn");
const totalPrice = document.getElementById("totalPrice");
const form = document.getElementById("scheduleForm");
const popup = document.getElementById("successPopup");
const bookingText = document.getElementById("bookingText");

const dateInput = document.getElementById("date");
const openCalendar = document.getElementById("openCalendar");
const calendarPopup = document.getElementById("calendarPopup");
const calendarMonth = document.getElementById("calendarMonth");
const calendarDays = document.getElementById("calendarDays");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

let selectedTime = "";
let selectedDuration = "5 Min";
let selectedPrice = 89;

let currentDate = new Date();
let selectedDate = "";

timeButtons.forEach(btn=>{
  btn.addEventListener("click",()=>{
    timeButtons.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    selectedTime = btn.innerText;
  });
});

durationButtons.forEach(btn=>{
  btn.addEventListener("click",()=>{
    durationButtons.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");

    selectedDuration = btn.innerText.split("\n")[0];
    selectedPrice = Number(btn.dataset.price);
    totalPrice.innerText = "₹" + selectedPrice;
  });
});

/* CUSTOM CALENDAR */

function renderCalendar(){
  calendarDays.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("en-IN",{
    month:"long",
    year:"numeric"
  });

  calendarMonth.innerText = monthName;

  const firstDay = new Date(year,month,1).getDay();
  const lastDate = new Date(year,month + 1,0).getDate();

  for(let i = 0; i < firstDay; i++){
    const empty = document.createElement("div");
    calendarDays.appendChild(empty);
  }

  for(let day = 1; day <= lastDate; day++){
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day";
    btn.innerText = day;

    const thisDate = new Date(year,month,day);
    const today = new Date();
    today.setHours(0,0,0,0);

    if(thisDate < today){
      btn.classList.add("disabled");
    }

    const formatted =
    `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

    if(formatted === selectedDate){
      btn.classList.add("selected");
    }

    btn.addEventListener("click",()=>{
      selectedDate = formatted;
      dateInput.value = formatted;

      document.querySelectorAll(".day").forEach(d=>d.classList.remove("selected"));
      btn.classList.add("selected");

      calendarPopup.classList.remove("active");
    });

    calendarDays.appendChild(btn);
  }
}

openCalendar.addEventListener("click",()=>{
  calendarPopup.classList.toggle("active");
  renderCalendar();
});

dateInput.addEventListener("click",()=>{
  calendarPopup.classList.toggle("active");
  renderCalendar();
});

prevMonth.addEventListener("click",()=>{
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
});

nextMonth.addEventListener("click",()=>{
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
});

/* FORM SUBMIT */

form.addEventListener("submit",(e)=>{
  e.preventDefault();

  const date = dateInput.value;
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if(!date){
    alert("Please select a date");
    return;
  }

  if(!selectedTime){
    alert("Please select a time slot");
    return;
  }

  const booking = {
    name,
    phone,
    date,
    time:selectedTime,
    duration:selectedDuration,
    price:selectedPrice
  };

  localStorage.setItem("videoBooking",JSON.stringify(booking));

  bookingText.innerHTML = `
    Hi <b>${name}</b>, your video call is scheduled on
    <b>${date}</b> at <b>${selectedTime}</b>.<br><br>
    Google Meet link will be sent to your entered WhatsApp number
    <b>2 hours before</b> the session.<br><br>
    Please join on time. Only <b>5 minutes late entry</b> is allowed;
    after that your booking may be cancelled.
  `;

  window.location.href = "payment.html";
});

renderCalendar();