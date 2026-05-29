const product = JSON.parse(localStorage.getItem("selectedProduct"));

const detailName = document.getElementById("detailName");
const detailPrice = document.getElementById("detailPrice");
const detailImage = document.getElementById("detailImage");

let qty = 1;

if(!product){
  location.href = "homepage.html";
}

detailName.innerText = product.name;
detailPrice.innerText = product.price;

detailImage.classList.add(product.imageClass);

document.querySelectorAll(".sizes button").forEach(button=>{
  button.addEventListener("click", ()=>{
    document.querySelectorAll(".sizes button").forEach(btn=>{
      btn.classList.remove("active");
    });

    button.classList.add("active");
  });
});

document.getElementById("plusBtn").addEventListener("click", ()=>{
  qty++;
  document.getElementById("qtyText").innerText = qty;
});

document.getElementById("minusBtn").addEventListener("click", ()=>{
  if(qty > 1){
    qty--;
    document.getElementById("qtyText").innerText = qty;
  }
});

document.getElementById("addCartBtn").addEventListener("click", ()=>{
  let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  const priceNumber = Number(product.price.replace("₹","").replace(",",""));

  const existing = cart.find(item => item.name === product.name);

  if(existing){
    existing.qty += qty;
  }else{
    cart.push({
      name:product.name,
      price:priceNumber,
      priceText:product.price,
      imageClass:product.imageClass,
      qty:qty
    });
  }

  localStorage.setItem("cartItems", JSON.stringify(cart));

 showToast("Added to cart");
});

document.getElementById("wishBtn").addEventListener("click", ()=>{
  let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

  const exists = wishlist.find(item => item.name === product.name);

  if(exists){
    wishlist = wishlist.filter(item => item.name !== product.name);
    document.getElementById("wishBtn").innerText = "♡ WISHLIST";
  }else{
    wishlist.push({
      name:product.name,
      price:product.price,
      imageClass:product.imageClass
    });

    document.getElementById("wishBtn").innerText = "♥ WISHLISTED";
  }

  localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
});

function showToast(message){

  const toast = document.createElement("div");

  toast.innerText = message;

  toast.style.position = "fixed";
  toast.style.bottom = "28px";
  toast.style.right = "28px";
  toast.style.background = "#d4a85f";
  toast.style.color = "#120405";
  toast.style.padding = "14px 22px";
  toast.style.borderRadius = "999px";
  toast.style.fontWeight = "700";
  toast.style.zIndex = "9999";
  toast.style.boxShadow = "0 12px 30px rgba(0,0,0,.35)";

  document.body.appendChild(toast);

  setTimeout(()=>{
    toast.remove();
  },1800);
}