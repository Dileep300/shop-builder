// app.js
// Starts the app: load the saved shop (or make a new one) and draw it.
// In M1 there are temporary test buttons so you can see the shared template
// change with each product type. M2 replaces them with the real setup form.

let shop = ShopStore.loadShop() || ShopConfig.createDefaultShop("watches");

function draw() {
  document.getElementById("shop-root").innerHTML = ShopRender.renderShop(shop);
  document.getElementById("current-type").textContent =
    "Current type: " + ShopConfig.PRODUCT_TYPES[shop.type].label;
}

function chooseType(type) {
  shop = ShopConfig.createDefaultShop(type);
  const sample = ShopConfig.PRODUCT_TYPES[type].sample;
  shop.products.push({
    id: "p1", name: sample.name, price: sample.price,
    status: "available", photo: "", fields: sample.fields
  });
  const result = ShopStore.saveShop(shop);
  if (!result.ok) alert(result.error);
  draw();
}

function resetAll() {
  ShopStore.clearShop();
  shop = ShopConfig.createDefaultShop("watches");
  draw();
}

// Build the temporary type buttons from config, so a new type appears automatically.
const bar = document.getElementById("dev-buttons");
Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  const b = document.createElement("button");
  b.textContent = ShopConfig.PRODUCT_TYPES[type].label;
  b.onclick = () => chooseType(type);
  bar.appendChild(b);
});
document.getElementById("reset-btn").onclick = resetAll;

draw();
