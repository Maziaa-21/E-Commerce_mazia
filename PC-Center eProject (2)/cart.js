// cart.js
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function addToCart(product){
    const index = cart.findIndex(item => item.name === product.name);
    if(index !== -1) cart[index].qty += 1;
    else cart.push({...product, qty:1});

    localStorage.setItem("cart", JSON.stringify(cart));
}