/**
 * @typedef {Object} ProductItem
 * @property {number|string} id
 * @property {string} title
 * @property {string} category
 * @property {string} description
 * @property {number} price
 * @property {string} thumbnail
 */

/** @type {ProductItem[]} */
let productList = [];
let productShown = 0;
const productPerPage = 4;

/** @type {ProductItem[]} */
const JUGUETES_RESISTENTES = [
   {
      id: 1,
      title: "Pelota Maciza Titan",
      category: "Mordida Extrema",
      description: "Pelota de caucho natural de alta densidad pensada para perros con mordida potente y juegos de rebote.",
      price: 18.50,
      thumbnail: "./assets/img/productos/pelota-titan.jpg"
   },
   {
      id: 2,
      title: "Soga Trenzada Doble Nudo",
      category: "Tironeo",
      description: "Soga trenzada resistente para juegos de tracción y descarga de energía diaria.",
      price: 14.99,
      thumbnail: "./assets/img/productos/soga-nudo.jpg"
   },
   {
      id: 3,
      title: "Hueso Dental Armor",
      category: "Masticación",
      description: "Hueso reforzado para masticadores intensos y entretenimiento prolongado.",
      price: 16.20,
      thumbnail: "./assets/img/productos/hueso-armor.jpg"
   },
   {
      id: 4,
      title: "Disco Volador Indestructible",
      category: "Aire Libre",
      description: "Disco volador flexible y resistente al mordisqueo para correr y atrapar al aire libre.",
      price: 15.75,
      thumbnail: "./assets/img/productos/disco-volador.jpg"
   },
   {
      id: 5,
      title: "Dispensador de Snacks Reforzado",
      category: "Enriquecimiento",
      description: "Juguete dispensador de premios para estimular el olfato y prolongar el juego.",
      price: 21.00,
      thumbnail: "./assets/img/productos/dispensador-snacks.jpg"
   },
   {
      id: 6,
      title: "Aro de Tracción Reforzado",
      category: "Tironeo",
      description: "Aro resistente para juegos de tira y afloja y entrenamiento diario.",
      price: 19.40,
      thumbnail: "./assets/img/productos/aro-traccion.jpg"
   },
   {
      id: 7,
      title: "Mordillo Texturado Anti-Estrés",
      category: "Masticación",
      description: "Mordillo con relieves para morder y entretener a perros con mordida fuerte.",
      price: 17.30,
      thumbnail: "./assets/img/productos/mordillo-dental.jpg"
   },
   {
      id: 8,
      title: "Pesa Rellenable Mini Pro",
      category: "Mordida Extrema",
      description: "Juguete con forma de pesa resistente a impactos y mordidas continuas.",
      price: 22.50,
      thumbnail: "./assets/img/productos/pesa-rellenable.jpg"
   }
];

function apiProducts() {
   const articleCard = document.getElementById('product-container');
   if (!articleCard) return;

   articleCard.innerHTML = '<p>Cargando productos...</p>';

   fetch('https://dummyjson.com/products?limit=8')
      .then((res) => {
         if (!res.ok) {
            throw new Error(`Error HTTP: ${res.status}`);
         }
         return res.json();
      })
      .then((data) => {
         const apiItems = Array.isArray(data.products) ? data.products : [];
         productList = JUGUETES_RESISTENTES.map((juguete, index) => ({
            ...juguete,
            id: apiItems[index]?.id || juguete.id
         }));

         articleCard.innerHTML = '';
         productShown = 0;
         addProducts();
      })
      .catch((err) => {
         console.warn('Cargando catálogo local de respaldo:', err);
         productList = JUGUETES_RESISTENTES;
         articleCard.innerHTML = '';
         productShown = 0;
         addProducts();
      });
}

function addProducts() {
   const articleCard = document.getElementById('product-container');
   const btnAdd = /** @type {HTMLButtonElement | null} */ (document.getElementById('mostrar-products'));
   if (!articleCard) return;

   const nextProducts = productList.slice(productShown, productShown + productPerPage);
   const fragment = document.createDocumentFragment();

   nextProducts.forEach((product) => {
      const article = document.createElement('article');
      article.className = 'product-card';

      const priceNum = Number(product.price) || 0;

      article.innerHTML = `
         <img src="${product.thumbnail}" alt="Foto de ${product.title}" loading="lazy" class="product-img">

         <div class="product-content">
            <span class="product-category">${product.category}</span>
            <h4 class="product-title">${product.title}</h4>
            <p class="product-description">${product.description}</p>
            <p class="product-price">
               <span>Precio: $</span>
               <span>${priceNum.toFixed(2)}</span>
            </p>
            <button type="button" class="product-button">Agregar al Carrito</button>
         </div>
      `;

      fragment.appendChild(article);
   });

   articleCard.appendChild(fragment);
   productShown += nextProducts.length;

   if (btnAdd) {
      const sinMasProductos = productShown >= productList.length;
      btnAdd.style.display = sinMasProductos ? 'none' : 'inline-block';
      btnAdd.disabled = sinMasProductos;
   }

   document.dispatchEvent(new CustomEvent('products:loaded'));
}

document.addEventListener('DOMContentLoaded', () => {
   const articleCard = document.getElementById('product-container');
   const btnAdd = document.getElementById('mostrar-products');

   if (articleCard) {
      apiProducts();
   }

   if (btnAdd) {
      btnAdd.style.display = 'none';
      btnAdd.addEventListener('click', addProducts);
   }
});