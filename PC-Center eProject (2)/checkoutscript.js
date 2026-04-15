let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Render cart on page load
document.addEventListener("DOMContentLoaded", renderCart);

// Add to cart function
function addToCart(product){
  const index = cart.findIndex(item => item.name === product.name);
  if(index !== -1){
    cart[index].qty += 1;
  } else {
    cart.push({...product, qty:1});
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

// Render cart in order summary
function renderCart() {
  const productsDiv = document.getElementById("products");
  const subtotalEl = document.getElementById("subtotal");
  const totalEl = document.getElementById("total");

  if(!productsDiv || !subtotalEl || !totalEl) return;

  productsDiv.innerHTML = "";

  if(cart.length === 0){
    productsDiv.innerHTML = "<p>Your cart is empty</p>";
    subtotalEl.innerText = "Rs. 0";
    totalEl.innerText = "Rs. 0";
    return;
  }

  let subtotal = 0;

  cart.forEach((item,index)=>{
    subtotal += item.price * item.qty;

    productsDiv.innerHTML += `
      <div class="product">
        <span class="badge">${item.qty}</span>
        <img src="${item.img}" alt="${item.name}">
        <div style="flex:1;">
          <div>${item.name}</div>
          <small>Rs. ${item.price}</small>
        </div>
        <button onclick="removeItem(${index})" style="background:red;color:white;border:none;padding:5px 10px;border-radius:5px;cursor:pointer;">X</button>
      </div>
    `;
  });

  subtotalEl.innerText = "Rs. " + subtotal;
  totalEl.innerText = "Rs. " + (subtotal + 500); // Shipping included
}

// Remove item from cart
function removeItem(index){
  cart.splice(index,1);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

