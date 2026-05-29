const wishlistGrid = document.getElementById("wishlistGrid");

let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

function renderWishlist(){
  if(wishlist.length === 0){
    wishlistGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:70px;background:#1d0a0c;border-radius:28px;">
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:42px;color:#d4a85f;">
          Your wishlist is empty
        </h2>
        <p style="color:#c9b8ae;margin:12px 0 24px;">
          Save your favourite styles from homepage.
        </p>
        <button onclick="location.href='homepage.html'"
          style="padding:14px 28px;border:none;border-radius:999px;background:linear-gradient(135deg,#d6b56f,#b9822d);font-weight:700;cursor:pointer;">
          BACK TO SHOP
        </button>
      </div>
    `;
    return;
  }

  wishlistGrid.innerHTML = wishlist.map((item,index)=>`
    <div class="product-card">
      <div class="product-image ${item.imageClass}"></div>

      <button class="heart-btn active" onclick="removeWishlist(${index})">♥</button>

      <div class="product-content">
        <h3>${item.name}</h3>
        <p>${item.price}</p>
        <button onclick="location.href='homepage.html'">View Product</button>
      </div>
    </div>
  `).join("");
}

function removeWishlist(index){
  wishlist.splice(index,1);
  localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
  renderWishlist();
}

renderWishlist();