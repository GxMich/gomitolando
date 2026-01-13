/* script.js AGGIORNATO */

// INCOLLA QUI L'URL DELLA TUA WEB APP GOOGLE SCRIPT
const API_URL = "https://script.google.com/macros/s/AKfycbwOubChlVEiM02DRYNtGnKKBtK4s5R9NIVgkCFNuoha_o7cC0DvSzY_UteIyR3F3dK3FQ/exec"; 

let cart = JSON.parse(localStorage.getItem('gomitolando_cart')) || [];
let allProducts = [];

// Caricamento Prodotti dal Database (Google Sheets)
async function loadProducts() {
    try {
        // 1. Scarica i prodotti dal Database Google Sheets
        const response = await fetch(`${API_URL}?op=getProducts`);
        allProducts = await response.json();
        
        // 2. Gestione visualizzazione Griglia (Home vs Shop)
        const gridElement = document.getElementById('product-grid');
        
        if(gridElement) {
            // Verifica se siamo nella pagina "shop.html"
            const isShopPage = window.location.pathname.includes('shop.html');

            if (isShopPage) {
                // Se siamo nello Shop, mostra TUTTI i prodotti
                renderProducts(allProducts);
            } else {
                // Se siamo nella Home (o altrove), mostra solo i primi 10
                renderProducts(allProducts.slice(0, 9));
            }
        }
        
        // 3. Se siamo nella pagina di dettaglio prodotto
        if(window.location.pathname.includes('product.html')) {
            loadSingleProduct();
        }

        // 4. Se siamo nel pannello Admin
        if(window.location.pathname.includes('admin.html') && typeof renderAdminList === 'function') {
            renderAdminList();
        }

    } catch (error) {
        console.error("Errore caricamento prodotti:", error);
        const gridElement = document.getElementById('product-grid');
        if(gridElement) {
            gridElement.innerHTML = '<p class="text-center text-danger">Impossibile caricare i prodotti al momento.</p>';
        }
    }
}

// Render Prodotti in Vetrina
function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    if(!grid) return;
    grid.innerHTML = '';
    
    // Aggiungo una classe per l'animazione CSS (da definire o inline)
    products.forEach((product, index) => {
        // Calcolo un piccolo ritardo per fare l'effetto a cascata
        const delay = index * 100; 
        
        grid.innerHTML += `
            <div class="col-md-4 mb-5" style="animation: fadeIn 0.5s ease forwards; animation-delay: ${delay}ms; opacity: 0">
                <div class="card product-card h-100" onclick="goToProduct('${product.id}')" style="cursor:pointer">
                    <div style="height: 300px; overflow: hidden;">
                        <img src="${product.image}" class="card-img-top w-100 h-100" style="object-fit:cover;" alt="${product.name}">
                    </div>
                    <div class="card-body text-center pt-4 pb-4">
                        <h5 class="card-title font-playfair fs-4">${product.name}</h5>
                        <p class="text-muted small text-uppercase" style="letter-spacing: 1px;">${product.category || 'Artigianato'}</p>
                        <span class="text-accent fw-bold">Scopri di più &rarr;</span>
                    </div>
                </div>
            </div>
        `;
    });
}

function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

// Carica dettaglio singolo prodotto (tramite URL param)
function loadSingleProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const product = allProducts.find(p => String(p.id) === String(id));

    if(product) {
        document.getElementById('p-image').src = product.image;
        document.getElementById('p-name').innerText = product.name;
        document.getElementById('p-desc').innerText = product.description;
        // Nascondiamo il prezzo esplicito, usiamo "Info"
        // document.getElementById('p-price').innerText = "€ " + product.price; 
        
        // Gestione bottone Aggiungi
        const btn = document.getElementById('btn-add-main');
        btn.onclick = () => addToCart(product);
    }
}

// Gestione "La mia Selezione" (Ex Carrello)
function addToCart(product) {
    const existing = cart.find(p => String(p.id) === String(product.id));
    if(!existing) {
        cart.push(product);
        saveCart();
        alert("Aggiunto alla tua lista dei desideri!");
    } else {
        alert("Prodotto già presente nella lista.");
    }
    updateCartUI();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('gomitolando_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const countSpan = document.getElementById('cart-count');
    if(countSpan) countSpan.innerText = cart.length;

    const cartItemsContainer = document.getElementById('cart-items');
    if(cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        if(cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-center">La tua lista è vuota.</p>';
        } else {
            cart.forEach((item, index) => {
                cartItemsContainer.innerHTML += `
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <strong>${item.name}</strong><br>
                            <small class="text-muted">Rif: ${item.id}</small>
                        </div>
                        <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">&times;</button>
                    </div>
                `;
            });
        }
    }
}

function openCart() {
    document.getElementById('cart-sidebar').classList.add('active');
    updateCartUI();
}

function closeCart() {
    document.getElementById('cart-sidebar').classList.remove('active');
}

// INVIO RICHIESTA VIA WHATSAPP (Cuore della vetrina)
function sendRequest() {
    const name = document.getElementById('c-name').value;
    
    if(!name) {
        alert("Per favore, scrivi il tuo nome per presentarti.");
        return;
    }

    if(cart.length === 0) {
        alert("La lista è vuota.");
        return;
    }

    let msg = `Ciao! Sono ${name}. Ho visitato la tua vetrina e vorrei maggiori informazioni su questi articoli:\n\n`;
    
    cart.forEach(item => {
        msg += `- ${item.name} (Codice: ${item.id})\n`;
    });

    msg += `\nSono disponibili? Quali sono i tempi di realizzazione? Grazie!`;

    // Sostituisci col tuo numero reale
    const phoneNumber = "3490595725"; 
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(msg)}`;
    
    // Pulisce carrello e apre WA
    cart = [];
    saveCart();
    updateCartUI();
    closeCart();
    window.open(url, '_blank');
}

// Inizializzazione
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartUI();
    
    const cartBtn = document.getElementById('cart-btn');
    if(cartBtn) cartBtn.addEventListener('click', openCart);
    
    const closeCartBtn = document.getElementById('close-cart');
    if(closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
});
/* GESTIONE COOKIE BANNER */

document.addEventListener("DOMContentLoaded", () => {
    // Controlla se l'utente ha già fatto una scelta
    const consent = localStorage.getItem("gomitolando_cookie_consent");
    
    // Se non c'è scelta, mostra il banner dopo 2 secondi
    if (!consent) {
        setTimeout(() => {
            document.getElementById("cookie-banner").classList.add("show");
        }, 2000);
    }
});

function acceptCookies() {
    localStorage.setItem("gomitolando_cookie_consent", "accepted");
    document.getElementById("cookie-banner").classList.remove("show");
}

function rejectCookies() {
    localStorage.setItem("gomitolando_cookie_consent", "rejected");
    document.getElementById("cookie-banner").classList.remove("show");
}

function resetCookies() {
    // Per debugging o se l'utente vuole cambiare idea
    localStorage.removeItem("gomitolando_cookie_consent");
    alert("Preferenze cookie resettate. Ricarica la pagina per vedere il banner.");
    location.reload();
}