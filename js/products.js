function getArticlesFromStorage() {
   try {
      const raw = JSON.parse(localStorage.getItem('shoppingCard'));
      return Array.isArray(raw) ? raw : [];
   } catch {
      return [];
   }
}

function getCountFromStorage() {
   const parsed = parseInt(localStorage.getItem('productCount'), 10);
   return Number.isNaN(parsed) ? 0 : parsed;
}

let articles = getArticlesFromStorage();
let countP = getCountFromStorage();

function updateCount() {
   const countEl = document.querySelector('#count');
   if (!countEl) return;
   countEl.textContent = countP !== 0 ? String(countP) : '';
}

function normalizeImgPath(src) {
   const clean = String(src || '').trim().replace(/\\/g, '/');
   if (!clean || clean.includes('fondo.jpg')) return '';
   if (
      clean.startsWith('http://') ||
      clean.startsWith('https://') ||
      clean.startsWith('data:') ||
      clean.startsWith('./')
   ) {
      return clean;
   }
   if (clean.startsWith('/')) {
      return `.${clean}`;
   }
   return `./${clean}`;
}

function findProductImgInDom(title, fallbackCard) {
   const extractSrc = (card) => {
      if (!card) return '';
      const img = card.querySelector('img');
      const rawSrc = img ? (img.getAttribute('src') || img.currentSrc || '') : '';
      return normalizeImgPath(rawSrc);
   };

   const direct = extractSrc(fallbackCard);
   if (direct) return direct;

   const normalizedTitle = String(title || '').trim().toLowerCase();
   const cards = document.querySelectorAll('#product-container .product-card, .product-card');
   for (const card of cards) {
      const cardTitle = card.querySelector('.product-title')?.textContent.trim().toLowerCase();
      const src = extractSrc(card);
      if (cardTitle === normalizedTitle && src) {
         return src;
      }
   }

   return '';
}

function syncCartStorage() {
   articles = getArticlesFromStorage().map((item) => {
      const title = String(item.title || '').trim();
      const existingImg = normalizeImgPath(item.img);
      return {
         ...item,
         title,
         img: existingImg || findProductImgInDom(title)
      };
   });

   countP = articles.reduce((acc, item) => acc + (Number(item.count) || 0), 0);
   localStorage.setItem('shoppingCard', JSON.stringify(articles));
   localStorage.setItem('productCount', JSON.stringify(countP));
   updateCount();
}

function handleProductContainerClick(event) {
   const btnAdd = event.target.closest('.product-button');
   if (!btnAdd) return;

   const product = btnAdd.closest('.product-card');
   if (!product) return;

   const titleEl = product.querySelector('.product-title');
   const priceEl = product.querySelector('.product-price span:last-child');
   if (!titleEl || !priceEl) return;

   const productTitle = titleEl.textContent.trim();
   const productPrice = parseFloat(priceEl.textContent.trim()) || 0;
   const productImg = findProductImgInDom(productTitle, product);

   articles = getArticlesFromStorage();
   const existingItem = articles.find((item) => item.title === productTitle);

   if (existingItem) {
      existingItem.count += 1;
      if (!existingItem.img && productImg) {
         existingItem.img = productImg;
      }
   } else {
      articles.push({
         title: productTitle,
         price: productPrice,
         count: 1,
         img: productImg
      });
   }

   countP = getCountFromStorage() + 1;
   updateCount();

   localStorage.setItem('shoppingCard', JSON.stringify(articles));
   localStorage.setItem('productCount', JSON.stringify(countP));

   if (typeof handleAddToCart === 'function') {
      handleAddToCart();
   }
}

function setupContactForm() {
   const form = document.getElementById('contact-form');
   const feedback = document.getElementById('form-feedback');
   if (!form || !feedback) return;

   form.addEventListener('submit', async (event) => {
      event.preventDefault();
      feedback.className = 'feedback-msg';
      feedback.textContent = '';

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (name.length < 2) {
         feedback.classList.add('error');
         feedback.textContent = 'Ingresá tu nombre (mínimo 2 caracteres).';
         form.name.focus();
         return;
      }

      if (!validEmail) {
         feedback.classList.add('error');
         feedback.textContent = 'Ingresá un correo electrónico válido.';
         form.email.focus();
         return;
      }

      if (message.length < 5) {
         feedback.classList.add('error');
         feedback.textContent = 'Escribí un mensaje de al menos 5 caracteres.';
         form.message.focus();
         return;
      }

      try {
         const response = await fetch(form.action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
         });

         if (response.ok) {
            feedback.classList.add('success');
            feedback.textContent = '¡Mensaje enviado! Te responderemos a la brevedad.';
            form.reset();
         } else {
            feedback.classList.add('error');
            feedback.textContent = 'No se pudo enviar el mensaje. Revisá el endpoint de Formspree.';
         }
      } catch {
         feedback.classList.add('error');
         feedback.textContent = 'Error de conexión al enviar el formulario.';
      }
   });
}

document.addEventListener('DOMContentLoaded', () => {
   updateCount();

   const productContainer = document.querySelector('#product-container');
   if (productContainer) {
      productContainer.addEventListener('click', handleProductContainerClick);
   }

   setupContactForm();
});

document.addEventListener('products:loaded', () => {
   syncCartStorage();
});