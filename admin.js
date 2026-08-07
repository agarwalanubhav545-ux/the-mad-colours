const API_URL = "http://localhost:5000";

const productForm =
  document.getElementById("productForm");

const productModal =
  document.getElementById("productModal");

const productModalOverlay =
  document.getElementById(
    "productModalOverlay"
  );

const openProductModal =
  document.getElementById(
    "openProductModal"
  );

const closeProductModal =
  document.getElementById(
    "closeProductModal"
  );

const adminProductGrid =
  document.getElementById(
    "adminProductGrid"
  );

/* OPEN MODAL */

if (openProductModal) {

  openProductModal
  .addEventListener(
    "click",
    () => {

      productModal
      .classList
      .add("active");

      productModalOverlay
      .classList
      .add("active");
    }
  );
}

/* CLOSE MODAL */

if (closeProductModal) {

  closeProductModal
  .addEventListener(
    "click",
    () => {

      productModal
      .classList
      .remove("active");

      productModalOverlay
      .classList
      .remove("active");
    }
  );
}

if (productModalOverlay) {

  productModalOverlay
  .addEventListener(
    "click",
    () => {

      productModal
      .classList
      .remove("active");

      productModalOverlay
      .classList
      .remove("active");
    }
  );
}

/* SAVE PRODUCT */

if (productForm) {

  productForm
  .addEventListener(
    "submit",
    async function (e) {

      e.preventDefault();

      const productData = {

        name:
          document
          .getElementById(
            "productName"
          ).value,

        category:
          document
          .getElementById(
            "productCategory"
          ).value,

        price:
          Number(
            document
            .getElementById(
              "productPrice"
            ).value
          ),

        mrp:
          Number(
            document
            .getElementById(
              "productMrp"
            ).value || 0
          ),

        stock:
          Number(
            document
            .getElementById(
              "productStock"
            ).value
          ),

        image:
          document
          .getElementById(
            "productImage"
          ).value,

        sizes:
          document
          .getElementById(
            "productSizes"
          ).value,

        description:
          document
          .getElementById(
            "productDescription"
          ).value
      };

      try {

        const res =
          await fetch(
            `${API_URL}/products`,
            {
              method:"POST",

              headers:{
                "Content-Type":
                "application/json"
              },

              body:
              JSON.stringify(
                productData
              )
            }
          );

        const data =
          await res.json();

        if(data.success){

          alert(
            "Product Added Successfully 🎉"
          );

          productForm.reset();

          productModal
          .classList
          .remove("active");

          productModalOverlay
          .classList
          .remove("active");

          loadAdminProducts();

        } else {

          alert(
            "Product save failed"
          );
        }

      } catch(error){

        console.log(error);

        alert(
          "Backend not connected"
        );
      }
    }
  );
}

/* LOAD PRODUCTS */

async function loadAdminProducts(){

  if(!adminProductGrid)
  return;

  try {

    const res =
      await fetch(
        `${API_URL}/products`
      );

    const products =
      await res.json();

    if(
      !products ||
      products.length === 0
    ){

      adminProductGrid.innerHTML =
      `
      <p style="
        color:#999;
        text-align:center;
      ">
        No Products Added
      </p>
      `;

      return;
    }

    adminProductGrid.innerHTML =
    products.map(product => `

      <div class="admin-product-card">

        <img
          src="${product.image}"
          alt="${product.name}"
        >

        <h3>
          ${product.name}
        </h3>

        <p>
          ₹${product.price}
        </p>

        <small>
          ${product.category}
        </small>

      </div>

    `).join("");

  } catch(error){

    console.log(error);
  }
}

loadAdminProducts();