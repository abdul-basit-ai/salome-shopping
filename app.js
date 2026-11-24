"use strict";

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const MAX_QUANTITY = 20;
  const SHIPPING = 5;
  const CART_KEY = "salome-bag-v1";
  const EMAIL = "salome.saez.P@gmail.com";
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* Shopping remains available in memory when storage is blocked. */ } },
  };

  const en = Object.fromEntries($$("[data-i18n]").map((element) => [element.dataset.i18n, element.innerHTML.replace(/<br\s*\/?>/gi, "\n")]));
  Object.assign(en, {
    cream: "Cream", white: "White", blue: "Light blue", green: "Light green", color: "Color", size: "Size", oneSize: "One size",
    chooseSize: "Choose your size", sizeGuide: "Fit notes", fitNote: "A relaxed, oversized fit in heavyweight 100% cotton. The model wears S and usually wears XS. Need exact measurements? Email Salome before ordering.",
    shirtDescription: "An entire little universe, drawn by hand. A small ONDES SAZ detail on the front, a world of characters on the back. Heavyweight 100% cotton with an easy, oversized fit.",
    toteDescription: "For market mornings, books, and all the little things you collect along the way. Durable cotton canvas, with Salome’s original illustration and plenty of personality.",
    photoNote: "Original product photography. Color options are confirmed personally; photos do not change with your selection.",
    addToBag: "Add to bag", selectSize: "Please choose a size to add this T-shirt.", added: "A little art, added to your bag.",
    deliveryDetail: "€5 delivery across Europe · 5–10 business days", availability: "Availability and payment confirmed by Salome after your request.",
    quantity: "Quantity", decrease: "Decrease quantity", increase: "Increase quantity", viewPhoto: "View photograph {number}", zoomPhoto: "Enlarge product photograph", productAlt: "{name}, photograph {number}",
    allCount: "2 pieces, a whole lot of personality.", singleCount: "1 piece, a whole lot of personality.", bagAria: "Open shopping bag, {count} items",
    emptyTitle: "Room for a little art.", emptyText: "Your bag is waiting for its first little piece of ONDES SAZ.", startExploring: "Explore the collection", remove: "Remove", subtotal: "Subtotal", delivery: "Europe delivery", total: "Estimated total",
    prepareOrder: "Prepare my order", orderNote: "A personal order, confirmed by email. No payment is taken on this website.", backToBag: "← Back to your bag", checkoutTitle: "Let’s make it yours.",
    checkoutIntro: "Add your delivery details. We’ll prepare a request for you to send to Salome by email — she’ll confirm availability and payment with you.", name: "Your name", email: "Email address", address: "Street address", city: "City", postcode: "Postal code", country: "European destination", chooseCountry: "Choose your country", notes: "A little note (optional)", notesPlaceholder: "A question, a color preference, anything…", continueEmail: "Prepare email request", detailsPrivacy: "Your delivery details stay in this tab and are included only in the email you choose to send.",
    readyTitle: "Your request is ready.", readyDescription: "One last step: open your email app and send the prepared message. Your order is only confirmed after Salome replies.", openEmail: "Open email app", copyRequest: "Copy order request", copied: "Order request copied. Paste it into an email or Instagram message.", copyFallback: "Select and copy the order details below.", previewRequest: "View your order request", preferInstagram: "Prefer Instagram? Send your request to @sazarchi.", requestSubject: "ONDES SAZ — Order request", requestHello: "Hi Salome! I’d like to request the following pieces:", requestDetails: "Delivery details", requestEnd: "Please confirm availability, payment details, and the delivery estimate. Thank you!", requestNotSent: "This is an order request. Availability and payment are confirmed by Salome.",
    changeLanguage: "Switch to French", darkTheme: "Switch to dark theme", lightTheme: "Switch to light theme", openMenu: "Open navigation", closeMenu: "Close navigation", close: "Close", limit: "You can request up to 20 of each selection. Contact Salome for larger orders.", filmError: "Please use the video’s play control to start the film.", pauseFilm: "Pause the little film", playFilm: "Play the little film",
  });
  const fr = {
    skip: "Aller à la collection", announcement: "Petite collection. Grande imagination.", shippingBanner: "Livraison en Europe · Tarif fixe de 5 €", shop: "La collection", story: "Notre petite histoire", goodToKnow: "Bon à savoir", bag: "Panier", sayHello: "Un petit bonjour",
    heroEyebrow: "Art indépendant. Objets du quotidien.", heroLine1: "Portez votre", heroLine2: "monde intérieur.", heroDescription: "Une imagination vagabonde. Quelques jolis dessins. Et deux petites pièces pour un quotidien qui vous ressemble un peu plus.", discover: "Découvrir la collection", meetSalome: "Rencontrer Salome", heroNote: "Dessiné à la main. Pour faire partie de votre histoire.", backView: "un autre point de vue", helloYou: "oh, bonjour vous.", stickerTop: "Un peu d’art", stickerBottom: "beaucoup de cœur", stageBottom: "Pas juste un T-shirt. Tout un petit univers.", scrollToExplore: "Explorer la suite", madeWithFeeling: "Toujours fait avec le cœur.",
    originalArt: "Illustrations originales", cotton: "100 % coton. 100 % caractère.", independent: "Un petit projet indépendant", europeDelivery: "Livraison dans toute l’Europe",
    collectionEyebrow: "La première d’une longue série, on espère.", collectionTitle1: "Votre quotidien.", collectionTitle2: "Un petit truc en plus.", collectionDescription: "Voici ONDES SAZ. Deux essentiels faciles à aimer, peuplés de personnages dessinés à la main.", allPieces: "Toutes les pièces", tshirts: "T-shirts", totes: "Tote bags", wearableArt: "L’art à porter", everydayCompanion: "Votre compagnon du quotidien", shirtImageCaption: "Un petit monde sur vos épaules.", toteImageCaption: "Pour vos affaires. Et vos rêveries.", shirtName: "Le T-shirt ONDES", toteName: "Le tote ONDES", shirtShort: "Coton épais · Coupe oversize", toteShort: "Toile de coton résistante · Sac du quotidien", chooseYours: "Choisir le vôtre", collectionFootnote: "Un projet personnel, du dessin aux petits détails. Merci d’être là.",
    artPhotoLabel: "Une idée qui prend vie.", artEyebrow: "Du croquis à votre quotidien", artTitle1: "Des objets simples.", artTitle2: "D’extraordinaires", artTitle3: "petits mondes.", artDescription: "Visages, formes, créatures et quelques heureux hasards. ONDES SAZ, c’est emporter votre imagination partout où la journée vous mène.", storyBehind: "L’histoire derrière les traits",
    storyEyebrow: "Un visage derrière chaque petit dessin", storyTitle1: "Moi, c’est Salome.", storyTitle2: "Enchantée.", storyText1: "Je dessine les mondes qui vivent dans ma tête. ONDES SAZ est ma première collection, née de mon amour pour le dessin, les histoires et l’idée que nos vêtements racontent quelque chose de nous.", storyText2: "Pas de grande marque. Juste moi, mon imagination et deux pièces que je suis heureuse de partager avec vous. J’espère qu’elles trouveront leur petite place dans votre quotidien.", followJourney: "Suivre la petite aventure", storyPhotoCaption: "La très sérieuse fondatrice. Évidemment.", storySmallNote: "un petit projet,\nun grand cœur.",
    motionEyebrow: "Encore mieux en vrai", motionTitle: "D’un peu plus près.", motionDescription: "Un tour, un mouvement, un nouveau détail. Découvrez le T-shirt au-delà des photos.", playFilm: "Lancer le petit film", pauseFilm: "Mettre le film en pause", videoFallback: "Votre navigateur ne prend pas en charge la vidéo.",
    faqEyebrow: "Quelques petites choses utiles", faqTitle1: "Bon à", faqTitle2: "savoir.", faqDescription: "Une autre question ? Je suis à un e-mail de vous.", letsTalk: "Parlons-en", faqOrderQ: "Comment commander ?", faqOrderA: "Choisissez vos pièces, tailles et couleurs, puis rendez-vous dans votre panier. Nous préparons votre demande à envoyer par e-mail. Je confirme personnellement la disponibilité, le paiement et la livraison. Vous pouvez aussi écrire à @sazarchi sur Instagram.", faqDeliveryQ: "Où livrez-vous ?", faqDeliveryA: "Dans toute l’Europe, au tarif fixe de 5 € par commande. La livraison prend généralement 5 à 10 jours ouvrés selon votre destination. Écrivez-moi pour une estimation plus précise avant de commander.", faqFitQ: "Comment taille le T-shirt ?", faqFitA: "Le T-shirt a une coupe ample et oversize, en 100 % coton épais, disponible en S, M, L et XL. Le modèle porte du S pour une taille habituelle XS. Demandez-moi les mesures avant de commander si vous hésitez.", faqColorsQ: "Quelles couleurs et disponibilités ?", faqColorsA: "Le T-shirt existe en crème, blanc, bleu clair et vert clair. Le tote existe en crème, bleu clair et vert clair. Les photos montrent les pièces originales ; votre couleur choisie est incluse dans la demande. Je confirme la disponibilité personnellement.", faqHelpQ: "Une question sur une commande ou un retour ?", faqHelpA: "Bien sûr. Écrivez à salome.saez.P@gmail.com avec les détails de votre commande pour toute question sur la livraison, les échanges ou les retours. Vérifiez les détails avec moi avant de confirmer votre commande.",
    helloEyebrow: "Des questions, des mots doux, ou juste un bonjour ?", helloTitle: "Ma boîte mail est ouverte.", footerNote: "Un peu d’art pour votre quotidien.\nFait avec le cœur. Porté à votre façon.", backToTop: "Retour en haut", aLittleGoodTaste: "Un peu de bon goût", yourBag: "Votre panier.",
    cream: "Crème", white: "Blanc", blue: "Bleu clair", green: "Vert clair", color: "Couleur", size: "Taille", oneSize: "Taille unique", chooseSize: "Choisissez votre taille", sizeGuide: "La coupe", fitNote: "Une coupe ample et oversize en 100 % coton épais. Le modèle porte du S pour une taille habituelle XS. Besoin des mesures exactes ? Écrivez à Salome avant de commander.",
    shirtDescription: "Tout un petit univers, dessiné à la main. Un petit détail ONDES SAZ devant, un monde de personnages dans le dos. Du coton épais 100 % naturel et une coupe oversize confortable.", toteDescription: "Pour les matins au marché, les livres et toutes les petites choses glanées en chemin. Une toile de coton résistante, une illustration originale de Salome et beaucoup de personnalité.", photoNote: "Photos des pièces originales. Les couleurs sont confirmées personnellement ; les photos ne changent pas selon votre sélection.", addToBag: "Ajouter au panier", selectSize: "Choisissez une taille pour ajouter ce T-shirt.", added: "Un peu d’art, ajouté à votre panier.", deliveryDetail: "Livraison en Europe : 5 € · 5 à 10 jours ouvrés", availability: "Disponibilité et paiement confirmés par Salome après votre demande.", quantity: "Quantité", decrease: "Diminuer la quantité", increase: "Augmenter la quantité", viewPhoto: "Voir la photo {number}", zoomPhoto: "Agrandir la photo du produit", productAlt: "{name}, photo {number}", allCount: "2 pièces, beaucoup de personnalité.", singleCount: "1 pièce, beaucoup de personnalité.", bagAria: "Ouvrir le panier, {count} articles",
    emptyTitle: "Une place pour un peu d’art.", emptyText: "Votre panier attend sa première petite pièce ONDES SAZ.", startExploring: "Explorer la collection", remove: "Retirer", subtotal: "Sous-total", delivery: "Livraison en Europe", total: "Total estimé", prepareOrder: "Préparer ma commande", orderNote: "Une commande personnelle, confirmée par e-mail. Aucun paiement n’est prélevé sur ce site.", backToBag: "← Retour au panier", checkoutTitle: "À vous de jouer.", checkoutIntro: "Ajoutez vos coordonnées de livraison. Nous préparons une demande à envoyer à Salome par e-mail. Elle confirmera la disponibilité et le paiement avec vous.", name: "Votre nom", email: "Adresse e-mail", address: "Adresse", city: "Ville", postcode: "Code postal", country: "Destination européenne", chooseCountry: "Choisissez votre pays", notes: "Un petit mot (facultatif)", notesPlaceholder: "Une question, une préférence de couleur…", continueEmail: "Préparer la demande par e-mail", detailsPrivacy: "Vos coordonnées restent dans cet onglet et sont incluses uniquement dans l’e-mail que vous choisissez d’envoyer.",
    readyTitle: "Votre demande est prête.", readyDescription: "Dernière étape : ouvrez votre application e-mail et envoyez le message préparé. Votre commande sera confirmée après la réponse de Salome.", openEmail: "Ouvrir l’application e-mail", copyRequest: "Copier la demande", copied: "Demande copiée. Collez-la dans un e-mail ou un message Instagram.", copyFallback: "Sélectionnez et copiez les détails ci-dessous.", previewRequest: "Voir votre demande", preferInstagram: "Plutôt Instagram ? Envoyez votre demande à @sazarchi.", requestSubject: "ONDES SAZ — Demande de commande", requestHello: "Bonjour Salome ! J’aimerais commander les pièces suivantes :", requestDetails: "Coordonnées de livraison", requestEnd: "Merci de confirmer la disponibilité, les modalités de paiement et le délai de livraison !", requestNotSent: "Ceci est une demande de commande. La disponibilité et le paiement sont confirmés par Salome.", changeLanguage: "Switch to English", darkTheme: "Activer le thème sombre", lightTheme: "Activer le thème clair", openMenu: "Ouvrir la navigation", closeMenu: "Fermer la navigation", close: "Fermer", limit: "Vous pouvez demander jusqu’à 20 exemplaires par sélection. Contactez Salome pour une commande plus importante.", filmError: "Utilisez la commande de lecture de la vidéo pour lancer le film.",
  };

  const products = {
    shirt: { id: "shirt", name: "shirtName", price: 20, colors: ["cream", "white", "blue", "green"], sizes: ["S", "M", "L", "XL"], images: ["images/shirt-back-worn..jpeg", "images/shirt-front-worn.jpeg"], description: "shirtDescription" },
    tote: { id: "tote", name: "toteName", price: 15, colors: ["cream", "blue", "green"], sizes: ["oneSize"], images: ["images/bag-only.jpeg", "images/bag-worn.jpeg"], description: "toteDescription" },
  };
  const swatches = { cream: "#e9e1cd", white: "#fafaf6", blue: "#b7d0de", green: "#b7c9a5" };
  // Country names are localized by the browser without an external request.
  const countries = ["AL", "AD", "AT", "BY", "BE", "BA", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "XK", "LV", "LI", "LT", "LU", "MT", "MD", "MC", "ME", "NL", "MK", "NO", "PL", "PT", "RO", "SM", "RS", "SK", "SI", "ES", "SE", "CH", "UA", "GB", "VA"];
  let language = storage.get("site-language") === "fr" ? "fr" : "en";
  let filter = "all";
  let detail = null;
  let cartStep = "bag";
  let checkoutDetails = {};
  let orderRequest = "";
  let toastTimer;
  let cart = readCart();

  function t(key, variables = {}) {
    let value = (language === "fr" ? fr[key] : en[key]) ?? en[key] ?? key;
    for (const [name, replacement] of Object.entries(variables)) value = value.replaceAll(`{${name}}`, replacement);
    return value;
  }
  function money(amount) { return new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-IE", { style: "currency", currency: "EUR" }).format(amount); }
  function countryName(code) { return new Intl.DisplayNames([language], { type: "region" }).of(code); }
  function itemKey(item) { return `${item.id}-${item.color}-${item.size}`; }
  function readCart() {
    try {
      const items = JSON.parse(storage.get(CART_KEY) || "[]");
      if (!Array.isArray(items)) return [];
      const clean = new Map();
      for (const item of items.slice(0, 30)) {
        const product = products[item?.id];
        if (!product || !product.colors.includes(item.color) || !product.sizes.includes(item.size) || !Number.isInteger(item.quantity) || item.quantity < 1) continue;
        const valid = { id: item.id, color: item.color, size: item.size, quantity: Math.min(item.quantity, MAX_QUANTITY) };
        const previous = clean.get(itemKey(valid));
        if (previous) previous.quantity = Math.min(MAX_QUANTITY, previous.quantity + valid.quantity);
        else clean.set(itemKey(valid), valid);
      }
      return [...clean.values()];
    } catch { return []; }
  }
  function saveCart() { storage.set(CART_KEY, JSON.stringify(cart)); updateBagCount(); }
  function updateBagCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    $("#bag-count").textContent = count;
    $$("[data-open-cart]").forEach((button) => button.setAttribute("aria-label", t("bagAria", { count })));
  }
  function subtotal() { return cart.reduce((sum, item) => sum + products[item.id].price * item.quantity, 0); }
  function swatchButton(color, selected, extra = "") {
    return `<button class="color-swatch ${color === selected ? "selected" : ""}" style="--swatch:${swatches[color]}" data-color="${color}" ${extra} aria-label="${t(color)}" title="${t(color)}" aria-pressed="${color === selected}"></button>`;
  }
  function renderCardColors() {
    $$("[data-card-colors]").forEach((group) => {
      const product = products[group.dataset.cardColors];
      const selected = group.dataset.selected || "cream";
      group.innerHTML = product.colors.map((color) => swatchButton(color, selected, `data-card-color="${product.id}"`)).join("");
    });
  }
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next;
    storage.set("site-language", next);
    $$("[data-i18n]").forEach((element) => { element.textContent = t(element.dataset.i18n); });
    const toggle = $("#language-toggle");
    toggle.innerHTML = `${next.toUpperCase()} <span aria-hidden="true">⌄</span>`;
    toggle.setAttribute("aria-label", t("changeLanguage"));
    updateThemeLabel();
    updateMenuLabel();
    updateBagCount();
    updateFilter();
    renderCardColors();
    if (detail && $("#product-dialog").open) renderProduct();
    if ($("#cart-dialog").open) renderCart();
    updateFilmLabel();
    $$("[data-close-dialog]").forEach((button) => button.setAttribute("aria-label", t("close")));
  }
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    storage.set("site-theme", theme);
    $("meta[name='theme-color']").content = theme === "dark" ? "#1b241d" : "#f7f6ee";
    updateThemeLabel();
  }
  function updateThemeLabel() {
    const isDark = document.documentElement.dataset.theme === "dark";
    $("#theme-toggle").innerHTML = icon(isDark ? "sun" : "moon");
    $("#theme-toggle").setAttribute("aria-label", t(isDark ? "lightTheme" : "darkTheme"));
  }
  function updateMenuLabel() { $("#menu-toggle").setAttribute("aria-label", t($("#mobile-nav").hidden ? "openMenu" : "closeMenu")); }
  function closeMenu() {
    $("#mobile-nav").hidden = true;
    $("#menu-toggle").setAttribute("aria-expanded", "false");
    $("#menu-toggle").innerHTML = icon("menu");
    updateMenuLabel();
  }
  function updateFilter() {
    $$("[data-product]").forEach((card) => { card.hidden = filter !== "all" && card.dataset.product !== filter; });
    $$("[data-filter]").forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active);
    });
    $("#collection-count").textContent = t(filter === "all" ? "allCount" : "singleCount");
  }
  function showToast(message) {
    const toast = $("#toast");
    const openDialogs = $$("dialog[open]");
    (openDialogs.at(-1) || document.body).append(toast);
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3800);
  }
  function openDialog(dialog) {
    closeMenu();
    $("#collection-video").pause();
    if (!dialog.open) dialog.showModal();
  }
  function openProduct(id) {
    const product = products[id];
    if (!product) return;
    const color = $(`[data-card-colors="${id}"]`).dataset.selected || "cream";
    detail = { id, color, size: id === "tote" ? "oneSize" : null, quantity: 1, image: 0, guide: false };
    renderProduct();
    openDialog($("#product-dialog"));
  }
  function renderProduct() {
    const product = products[detail.id];
    const alt = t("productAlt", { name: t(product.name), number: detail.image + 1 });
    $("#product-dialog-content").innerHTML = `<div class="product-detail-layout">
      <div class="detail-gallery"><button class="detail-main-image" id="zoom-product" aria-label="${t("zoomPhoto")}"><img src="${product.images[detail.image]}" alt="${alt}">${icon("zoom")}</button><div class="gallery-thumbs" role="group" aria-label="${t("motionTitle")}">${product.images.map((src, index) => `<button class="gallery-thumb ${index === detail.image ? "selected" : ""}" data-gallery-index="${index}" aria-label="${t("viewPhoto", { number: index + 1 })}" aria-pressed="${index === detail.image}"><img src="${src}" alt=""></button>`).join("")}</div><p class="gallery-note">${t("photoNote")}</p></div>
      <div class="detail-info"><p class="eyebrow">ONDES SAZ · COLLECTION 001</p><h2 id="product-dialog-title">${t(product.name)}</h2><p class="detail-price">${money(product.price)}</p><p class="detail-description">${t(product.description)}</p>
      <fieldset class="option-fieldset"><legend>${t("color")} — <span id="selected-color">${t(detail.color)}</span></legend><div class="detail-colors">${product.colors.map((color) => swatchButton(color, detail.color, "data-detail-color")).join("")}</div></fieldset>
      ${detail.id === "shirt" ? `<fieldset class="option-fieldset"><legend>${t("size")} — <span id="selected-size">${detail.size || t("chooseSize")}</span></legend><div class="sizes-label"><div class="size-options">${product.sizes.map((size) => `<button class="size-option ${detail.size === size ? "selected" : ""}" data-size="${size}" aria-pressed="${detail.size === size}">${size}</button>`).join("")}</div><button class="size-help" id="size-help" aria-expanded="${detail.guide}" aria-controls="size-guide">${t("sizeGuide")}</button></div><p class="size-guide" id="size-guide" ${detail.guide ? "" : "hidden"}>${t("fitNote")}</p></fieldset>` : `<p class="detail-availability">${t("oneSize")}</p>`}
      <div class="detail-buy"><div class="quantity-control" role="group" aria-label="${t("quantity")}"><button data-detail-quantity="-1" aria-label="${t("decrease")}" ${detail.quantity === 1 ? "disabled" : ""}>${icon("minus")}</button><output id="detail-quantity" aria-live="polite">${detail.quantity}</output><button data-detail-quantity="1" aria-label="${t("increase")}" ${detail.quantity === MAX_QUANTITY ? "disabled" : ""}>${icon("plus")}</button></div><button class="button button-dark" id="add-to-bag">${icon("bag")}<span>${t("addToBag")}</span><span id="add-price">${money(product.price * detail.quantity)}</span></button></div><p class="detail-delivery">${icon("truck")}${t("deliveryDetail")}</p><p class="detail-availability">${t("availability")}</p></div></div>`;
  }
  function addToCart() {
    if (!detail.size) {
      showToast(t("selectSize"));
      $(".size-option", $("#product-dialog")).focus();
      return;
    }
    const item = { id: detail.id, color: detail.color, size: detail.size, quantity: detail.quantity };
    const existing = cart.find((entry) => itemKey(entry) === itemKey(item));
    if (existing && existing.quantity + item.quantity > MAX_QUANTITY) { showToast(t("limit")); return; }
    if (existing) existing.quantity += item.quantity;
    else cart.push(item);
    saveCart();
    $("#product-dialog").close();
    cartStep = "bag";
    renderCart();
    openDialog($("#cart-dialog"));
    showToast(t("added"));
  }
  function renderCart() {
    if (!cart.length) {
      cartStep = "bag";
      $("#cart-content").innerHTML = `<div class="cart-empty">${icon("bag")}<h3>${t("emptyTitle")}</h3><p>${t("emptyText")}</p><button class="button button-dark" id="continue-shopping">${t("startExploring")}${icon("arrow")}</button></div>`;
      return;
    }
    if (cartStep === "checkout") return renderCheckout();
    if (cartStep === "ready") return renderRequest();
    $("#cart-content").innerHTML = `<div class="cart-items">${cart.map((item) => {
      const product = products[item.id];
      return `<article class="cart-item"><img src="${product.images[0]}" alt="${t(product.name)}"><div><div class="cart-item-top"><h3>${t(product.name)}</h3><span class="cart-item-price">${money(product.price * item.quantity)}</span></div><p class="cart-variant">${t(item.color)} · ${item.size === "oneSize" ? t("oneSize") : item.size}</p><div class="cart-item-actions"><div class="quantity-control" role="group" aria-label="${t("quantity")} — ${t(product.name)}"><button data-cart-action="decrease" data-key="${itemKey(item)}" aria-label="${t("decrease")}" ${item.quantity === 1 ? "disabled" : ""}>${icon("minus")}</button><output aria-live="polite">${item.quantity}</output><button data-cart-action="increase" data-key="${itemKey(item)}" aria-label="${t("increase")}" ${item.quantity === MAX_QUANTITY ? "disabled" : ""}>${icon("plus")}</button></div><button class="remove-item" data-cart-action="remove" data-key="${itemKey(item)}" aria-label="${t("remove")} ${t(product.name)} ${t(item.color)} ${item.size === "oneSize" ? t("oneSize") : item.size}">${t("remove")}</button></div></div></article>`;
    }).join("")}</div><div class="cart-summary"><div class="summary-row"><span>${t("subtotal")}</span><span>${money(subtotal())}</span></div><div class="summary-row"><span>${t("delivery")}</span><span>${money(SHIPPING)}</span></div><div class="summary-row total"><span>${t("total")}</span><span>${money(subtotal() + SHIPPING)}</span></div><button class="button button-dark" id="begin-checkout">${t("prepareOrder")}${icon("arrow")}</button><p class="order-reassurance">${t("orderNote")}</p></div>`;
  }
  function renderCheckout() {
    const field = (name, label, autocomplete, type = "text") => `<label>${t(label)}<input name="${name}" autocomplete="${autocomplete}" type="${type}" value="${escapeHTML(checkoutDetails[name] || "")}" maxlength="${name === "email" ? 254 : 180}" required></label>`;
    $("#cart-content").innerHTML = `<div class="checkout-panel"><button class="back-to-bag" id="back-to-bag">${t("backToBag")}</button><h3 tabindex="-1" id="checkout-title">${t("checkoutTitle")}</h3><p class="checkout-intro">${t("checkoutIntro")}</p><form class="checkout-form" id="checkout-form">${field("name", "name", "name")}${field("email", "email", "email", "email")}${field("address", "address", "street-address")}${field("city", "city", "address-level2")}${field("postcode", "postcode", "postal-code")}<label>${t("country")}<select name="country" autocomplete="country" required><option value="">${t("chooseCountry")}</option>${countries.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name, language)).map(({ code, name }) => `<option value="${code}" ${checkoutDetails.country === code ? "selected" : ""}>${name}</option>`).join("")}</select></label><label>${t("notes")}<textarea name="notes" maxlength="600" placeholder="${t("notesPlaceholder")}">${escapeHTML(checkoutDetails.notes || "")}</textarea></label><div class="summary-row total"><span>${t("total")}</span><span>${money(subtotal() + SHIPPING)}</span></div><button class="button button-dark" type="submit">${t("continueEmail")}${icon("mail")}</button><p class="order-reassurance">${t("detailsPrivacy")}</p></form></div>`;
  }
  function makeRequest() {
    const lines = cart.map((item) => `${item.quantity} × ${t(products[item.id].name)} — ${t(item.color)}, ${item.size === "oneSize" ? t("oneSize") : item.size} — ${money(products[item.id].price * item.quantity)}`);
    return [t("requestHello"), "", ...lines, "", `${t("subtotal")}: ${money(subtotal())}`, `${t("delivery")}: ${money(SHIPPING)}`, `${t("total")}: ${money(subtotal() + SHIPPING)}`, "", `${t("requestDetails")}:`, checkoutDetails.name, checkoutDetails.email, checkoutDetails.address, `${checkoutDetails.postcode} ${checkoutDetails.city}`, countryName(checkoutDetails.country), ...(checkoutDetails.notes ? ["", `${t("notes")}: ${checkoutDetails.notes}`] : []), "", t("requestEnd"), "", t("requestNotSent")].join("\n");
  }
  function renderRequest() {
    orderRequest = makeRequest();
    $("#cart-content").innerHTML = `<div class="request-ready"><span class="ready-icon">${icon("check")}</span><h3 tabindex="-1" id="request-title">${t("readyTitle")}</h3><p>${t("readyDescription")}</p><a class="button button-dark" id="email-order">${icon("mail")}${t("openEmail")}${icon("diagonal")}</a><button class="button button-outline" id="copy-order">${t("copyRequest")}</button><details class="request-preview"><summary>${t("previewRequest")}</summary><pre id="order-preview"></pre></details><a class="text-link" href="https://www.instagram.com/sazarchi/" target="_blank" rel="noopener noreferrer">${t("preferInstagram")}${icon("diagonal")}</a><button class="back-to-bag" id="back-to-bag">${t("backToBag")}</button></div>`;
    $("#email-order").href = `mailto:${EMAIL}?subject=${encodeURIComponent(t("requestSubject"))}&body=${encodeURIComponent(orderRequest)}`;
    $("#order-preview").textContent = orderRequest;
  }
  function focusCartHeading(selector) { $("#cart-content").scrollTop = 0; $(selector)?.focus({ preventScroll: true }); }
  function updateFilmLabel() {
    $("#play-film span").textContent = t($("#collection-video").paused ? "playFilm" : "pauseFilm");
    $("#play-film").setAttribute("aria-pressed", String(!$("#collection-video").paused));
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("button, a");
    if (!button) return;
    if (button.matches("[data-open-product]")) return openProduct(button.dataset.openProduct);
    if (button.matches("[data-open-cart]")) { renderCart(); return openDialog($("#cart-dialog")); }
    if (button.matches("[data-close-dialog]")) return button.closest("dialog").close();
    if (button.matches("[data-filter]")) { filter = button.dataset.filter; return updateFilter(); }
    if (button.matches("[data-card-color]")) {
      const group = button.closest("[data-card-colors]");
      group.dataset.selected = button.dataset.color;
      $$(".color-swatch", group).forEach((swatch) => { const active = swatch === button; swatch.classList.toggle("selected", active); swatch.setAttribute("aria-pressed", active); });
      return;
    }
    if (button.matches("[data-detail-color]")) {
      detail.color = button.dataset.color;
      $("#selected-color").textContent = t(detail.color);
      $$("[data-detail-color]").forEach((swatch) => { const active = swatch === button; swatch.classList.toggle("selected", active); swatch.setAttribute("aria-pressed", active); });
      return;
    }
    if (button.matches("[data-size]")) {
      detail.size = button.dataset.size;
      $("#selected-size").textContent = detail.size;
      $("#toast").classList.remove("visible");
      $$("[data-size]").forEach((size) => { const active = size === button; size.classList.toggle("selected", active); size.setAttribute("aria-pressed", active); });
      return;
    }
    if (button.matches("[data-gallery-index]")) {
      detail.image = Number(button.dataset.galleryIndex);
      const image = $(".detail-main-image img");
      image.src = products[detail.id].images[detail.image];
      image.alt = t("productAlt", { name: t(products[detail.id].name), number: detail.image + 1 });
      $$("[data-gallery-index]").forEach((thumb) => { const active = thumb === button; thumb.classList.toggle("selected", active); thumb.setAttribute("aria-pressed", active); });
      return;
    }
    if (button.matches("[data-detail-quantity]")) {
      detail.quantity = Math.max(1, Math.min(MAX_QUANTITY, detail.quantity + Number(button.dataset.detailQuantity)));
      $("#detail-quantity").textContent = detail.quantity;
      $("#add-price").textContent = money(products[detail.id].price * detail.quantity);
      $$("[data-detail-quantity]").forEach((control) => { control.disabled = control.dataset.detailQuantity === "-1" ? detail.quantity === 1 : detail.quantity === MAX_QUANTITY; });
      return;
    }
    if (button.matches("[data-cart-action]")) {
      const item = cart.find((entry) => itemKey(entry) === button.dataset.key);
      if (!item) return;
      const action = button.dataset.cartAction;
      if (action === "remove") cart = cart.filter((entry) => entry !== item);
      else item.quantity = Math.max(1, Math.min(MAX_QUANTITY, item.quantity + (action === "increase" ? 1 : -1)));
      saveCart();
      renderCart();
      const focusTarget = $(`[data-cart-action="${action}"][data-key="${button.dataset.key}"]:not(:disabled)`) || $(".cart-item-actions button:not(:disabled)") || $("#begin-checkout") || $("#continue-shopping");
      focusTarget?.focus({ preventScroll: true });
      return;
    }
    switch (button.id) {
      case "language-toggle": setLanguage(language === "en" ? "fr" : "en"); break;
      case "theme-toggle": setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); break;
      case "menu-toggle": {
        const open = $("#mobile-nav").hidden;
        $("#mobile-nav").hidden = !open;
        button.setAttribute("aria-expanded", open);
        button.innerHTML = icon(open ? "close" : "menu");
        updateMenuLabel();
        break;
      }
      case "size-help": detail.guide = !detail.guide; $("#size-guide").hidden = !detail.guide; button.setAttribute("aria-expanded", detail.guide); break;
      case "zoom-product": $("#zoom-image").src = products[detail.id].images[detail.image]; $("#zoom-image").alt = $(".detail-main-image img").alt; openDialog($("#zoom-dialog")); break;
      case "add-to-bag": addToCart(); break;
      case "continue-shopping": $("#cart-dialog").close(); $("#collection").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); break;
      case "begin-checkout": cartStep = "checkout"; renderCart(); focusCartHeading("#checkout-title"); break;
      case "back-to-bag": cartStep = "bag"; renderCart(); $("#begin-checkout")?.focus(); break;
      case "copy-order": {
        try { await navigator.clipboard.writeText(orderRequest); showToast(t("copied")); }
        catch { const preview = $(".request-preview"); preview.open = true; const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents($("#order-preview")); selection.removeAllRanges(); selection.addRange(range); showToast(t("copyFallback")); }
        break;
      }
      case "play-film": {
        const video = $("#collection-video");
        if (video.paused) { try { await video.play(); } catch { showToast(t("filmError")); } }
        else video.pause();
        break;
      }
    }
    if (button.closest("#mobile-nav")) closeMenu();
  });
  // The original event path survives icon replacement inside the menu button.
  document.addEventListener("click", (event) => { if (!event.composedPath().includes($(".site-header"))) closeMenu(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("#mobile-nav").hidden) { closeMenu(); $("#menu-toggle").focus(); }
    if (event.key !== "Tab") return;
    const dialog = $$("dialog[open]").at(-1);
    if (!dialog) return;
    const controls = $$("a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]", dialog).filter((element) => element.tabIndex >= 0 && element.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
  });
  document.addEventListener("input", (event) => { if (event.target.closest("#checkout-form")) checkoutDetails = Object.fromEntries(new FormData($("#checkout-form"))); });
  document.addEventListener("change", (event) => { if (event.target.closest("#checkout-form")) checkoutDetails = Object.fromEntries(new FormData($("#checkout-form"))); });
  document.addEventListener("submit", (event) => {
    if (event.target.id !== "checkout-form") return;
    event.preventDefault();
    if (!event.target.reportValidity()) return;
    checkoutDetails = Object.fromEntries([...new FormData(event.target)].map(([key, value]) => [key, value.trim()]));
    if (!countries.includes(checkoutDetails.country)) return;
    cartStep = "ready";
    renderCart();
    focusCartHeading("#request-title");
  });
  $$("dialog").forEach((dialog) => {
    let pointerStartedOutside = false;
    const isOutside = (event) => { const rect = dialog.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; };
    dialog.addEventListener("pointerdown", (event) => { pointerStartedOutside = event.target === dialog && isOutside(event); });
    dialog.addEventListener("click", (event) => { if (pointerStartedOutside && event.target === dialog && isOutside(event)) dialog.close(); pointerStartedOutside = false; });
    dialog.addEventListener("close", () => { if (dialog.contains($("#toast"))) document.body.append($("#toast")); });
  });
  const video = $("#collection-video");
  video.addEventListener("play", updateFilmLabel);
  video.addEventListener("pause", updateFilmLabel);
  document.addEventListener("visibilitychange", () => { if (document.hidden) video.pause(); });
  if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) video.pause(); }, { threshold: .1 });
    videoObserver.observe(video);
    const revealObserver = new IntersectionObserver((entries, observer) => { for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("reveal-ready"); observer.unobserve(entry.target); } }, { threshold: .06 });
    $$(".section-heading, .art-copy, .story-copy, .faq-intro").forEach((element) => revealObserver.observe(element));
  }
  window.addEventListener("storage", (event) => {
    if (event.key === CART_KEY || event.key === null) { cart = readCart(); cartStep = "bag"; updateBagCount(); if ($("#cart-dialog").open) renderCart(); }
  });
  matchMedia("(min-width: 701px)").addEventListener("change", (event) => { if (event.matches) closeMenu(); });
  function handleLegacyHash() {
    const id = location.hash.slice(1);
    if (id === "shirt" || id === "bag") openProduct(id === "shirt" ? "shirt" : "tote");
    if (id === "about") $("#story").scrollIntoView();
    if (id === "delivery") $("#good-to-know").scrollIntoView();
    if (id === "order") { renderCart(); openDialog($("#cart-dialog")); }
  }
  window.addEventListener("hashchange", handleLegacyHash);
  $("#year").textContent = new Date().getFullYear();
  setTheme(storage.get("site-theme") === "dark" ? "dark" : "light");
  setLanguage(language);
  handleLegacyHash();
})();
