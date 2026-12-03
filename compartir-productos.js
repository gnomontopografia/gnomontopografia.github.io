// Compartir productos GNOMON sin modificar el flujo de compra.
(() => {
  const cards = [...document.querySelectorAll(".store-card.catalog-card[id]")];
  if (!cards.length) return;
  const dialog = document.querySelector("#product-share-dialog");
  const urlField = dialog.querySelector("#product-share-url");
  const heading = dialog.querySelector("#product-share-title");
  const status = dialog.querySelector("#product-share-status");
  const copyButton = dialog.querySelector("#product-share-copy");
  const whatsapp = dialog.querySelector("#product-share-whatsapp");
  let lastButton = null;
  function productData(card) {
    const name = card.querySelector("h3").textContent.trim();
    const text = card.querySelector(".store-description")?.textContent.trim() || "";
    const url = new URL("https://gnomontopografia.com/productos.html");
    url.hash = card.id;
    return {title: name + " | GNOMON", text: name + " — " + text, url: url.href};
  }
  function openOptions(data, button) {
    lastButton = button;
    heading.textContent = "Compartir " + data.title.replace(" | GNOMON", "");
    urlField.value = data.url;
    status.textContent = "";
    whatsapp.href = "https://wa.me/?text=" + encodeURIComponent(data.text + "\n" + data.url);
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
      urlField.focus();
      urlField.select();
    } else {
      window.prompt("Copia el enlace de este producto:", data.url);
    }
  }
  async function share(card, button) {
    const data = productData(card);
    if (typeof navigator.share === "function") {
      try {
        if (!navigator.canShare || navigator.canShare(data)) {
          await navigator.share(data);
          return;
        }
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }
    openOptions(data, button);
  }
  cards.forEach(card => {
    const button = card.querySelector("[data-share-product]");
    if (button) button.addEventListener("click", () => share(card, button));
  });
  copyButton.addEventListener("click", async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(urlField.value);
      status.textContent = "Enlace copiado.";
    } catch (_) {
      urlField.focus();
      urlField.select();
      try {
        if (document.execCommand("copy")) {
          status.textContent = "Enlace copiado.";
          return;
        }
      } catch (_) {}
      status.textContent = "Copia manualmente el enlace seleccionado.";
    }
  });
  dialog.addEventListener("close", () => lastButton?.focus());
  function revealLinkedProduct() {
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    const anchor = document.getElementById(hash);
    const card = anchor?.closest(".store-card.catalog-card");
    if (!card) return;
    const catalog = card.closest("[data-catalog]");
    const search = catalog?.querySelector("[data-search]");
    if (search) search.value = "";
    catalog?.querySelector('[data-filter="todos"]')?.click();
    cards.forEach(c => c.classList.toggle("shared-product-highlight", c === card));
    requestAnimationFrame(() => card.scrollIntoView({block:"start", behavior:"instant"}));
  }
  window.addEventListener("hashchange", revealLinkedProduct);
  if (document.readyState === "complete") revealLinkedProduct();
  else window.addEventListener("load", revealLinkedProduct, {once:true});
})();
