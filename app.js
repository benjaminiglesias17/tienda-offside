
(()=>{
const products=Array.isArray(window.OFFSIDE_PRODUCTS)?window.OFFSIDE_PRODUCTS:[];
const cats=[['Importadas','importadas'],['Versión jugador','jugador'],['Retro','retro'],['Versión hincha','hincha'],['Shorts','shorts']];
const prov=['Fútbol argentino','Europa','Selecciones','Sudamérica'];
const provImages = {'Fútbol argentino': 'futbol-argentino','Europa': 'europa','Selecciones': 'selecciones','Sudamérica': 'conmebol'};
let category='',provenance='',query='',cart=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function matches(p){
const hay=[p.code,p.category,p.provenance,p.productType,p.team,p.model,p.sourceCategory].join(' ').toLocaleLowerCase('es');
return(!category||p.category===category)&&(!provenance||p.provenance===provenance)&&(!query||hay.includes(query));
}
function render(){
const found=products.filter(matches);
const searching=!!query;
const choosing=!!category&&!provenance&&!searching;
const showProducts=searching||!!(category&&provenance);
$('products').classList.toggle('hidden',!showProducts);
$('categories').classList.toggle('hidden',!!(category||searching));
$('browseTitle').classList.toggle('hidden',!!(category||searching));
$('categories').innerHTML=cats.map(([c,img])=>`<button class="category-card" data-cat="${esc(c)}"><span class="category-image"><img src="assets/Logos/${img}.webp" alt=""></span><span class="category-name">${esc(c)}</span><span class="category-link">VER CATEGORÍA <b>↗</b></span></button>`).join('');
$('crumbs').classList.toggle('hidden',!category&&!searching);
$('crumbs').innerHTML=`<button data-home>Inicio</button>${category?`<span>›</span><button data-cat="${esc(category)}">${esc(category)}</button>`:''}${provenance?`<span>›</span><b>${esc(provenance)}</b>`:''}${searching?`<span>›</span><b>Búsqueda</b>`:''}`;
$('subcategories').innerHTML=choosing
? `<div class="prov-heading">ELEGÍ LA PROCEDENCIA</div>` +
prov.map(p=>`
    <button class="subcat" data-prov="${esc(p)}">
        <span class="subcat-image">
            <img src="assets/Logos/${provImages[p]}.webp" alt="">
        </span>
        <div class="subcat-caption">
    <span class="subcat-name">${esc(p)}</span>
    <span class="subcat-arrow">↗</span>
    </div>
    </button>
`).join('')
: '';
$('resultsHead').classList.toggle('hidden',!showProducts);
$('resultsTitle').textContent=searching?'RESULTADOS DE BÚSQUEDA':provenance.toUpperCase();
$('resultsCount').textContent=`${found.length} productos`;
$('totalCount').textContent=products.length;
$('products').innerHTML=found.map(p=>`<article class="product" data-product="${esc(p.code)}" tabindex="0" role="button" aria-label="Ver ${esc(p.team)} ${esc(p.model)}"><div class="product-art">
  <img src="assets/productos/${esc(p.code)}/1.jpg"
       alt="${esc(p.team)} ${esc(p.model)}"
       onerror="this.style.display='none'; this.parentElement.innerHTML='<span>OFFSIDE · ${esc(p.code)}</span>';"></div><div class="product-info"><span class="tag">${esc(p.category)} · ${esc(p.provenance)}</span><h3>${esc(p.team)}</h3><div class="model">${esc(p.model||p.productType)}</div><div class="code">${esc(p.code)}</div><div class="product-actions"><button data-add="${esc(p.code)}">AGREGAR A MI PEDIDO</button><button data-consult="${esc(p.code)}">CONSULTAR</button></div></div></article>`).join('');
$('empty').classList.toggle('hidden',!showProducts||found.length!==0);
}
function updateCart(){
$('cartCount').textContent=cart.length;
$('cartItems').innerHTML=cart.length?cart.map(p=>`<div class="cart-row"><span><b>${esc(p.team)}</b><br>${esc(p.model)} · ${esc(p.code)}</span><button data-remove="${esc(p.code)}">Quitar</button></div>`).join(''):'<p>Tu pedido está vacío.</p>';
}
function openWhatsApp(message){
    const phone='5491123199258';

    if(!phone){
        alert('Todavía falta configurar WhatsApp.');
        return;
    }

    window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener'
    );
}
let toastTimer;

function showToast(message){
    let toast = document.getElementById('offsideToast');

    if(!toast){
        toast = document.createElement('div');
        toast.id = 'offsideToast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2200);
}

function addProduct(p){
    if(!p) return;

    if(cart.some(x => x.code === p.code)){
        showToast('Este producto ya está en tu pedido');
        return;
    }

    cart.push(p);
    updateCart();
    showToast('¡Producto agregado a tu pedido!');
}


function openProduct(p){
    if(!p)return;
    closeProduct();

    const photoCount = Number(window.OFFSIDE_GALLERIES?.[p.code] || 0);

    const photos = Array.from(
        {length: photoCount},
        (_,i) => `assets/productos/${p.code}/${i+1}.jpg`
    );

    let currentPhoto = 0;

    const modal = document.createElement('div');
    modal.className = 'product-modal';
    modal.id = 'productModal';

    function updateGallery(){
        const area = modal.querySelector('.product-modal-image');

        if(!photos.length){
            area.innerHTML = `
                <span>FOTO DEL PRODUCTO</span>
                <small>ESPACIO RESERVADO PARA LA FOTOGRAFÍA</small>
            `;
            return;
        }

        area.innerHTML = `
            <img class="product-gallery-photo"
                 src="${photos[currentPhoto]}"
                 alt="${esc(p.team)}">

            ${photos.length > 1 ? `
                <button class="gallery-arrow gallery-prev"
                        data-gallery-prev>‹</button>

                <button class="gallery-arrow gallery-next"
                        data-gallery-next>›</button>

                <div class="gallery-dots">
                    ${photos.map((photo,i) => `
                        <button
                            class="gallery-dot ${i===currentPhoto?'active':''}"
                            data-gallery-index="${i}"
                            aria-label="Foto ${i+1}">
                        </button>
                    `).join('')}
                </div>
            ` : ''}
        `;

        const img = area.querySelector('img');

        img.addEventListener('error', () => {
            area.innerHTML = `
                <span>FOTO DEL PRODUCTO</span>
                <small>NO SE PUDO CARGAR ESTA FOTOGRAFÍA</small>
            `;
        });
    }

    modal.innerHTML = `
        <div class="product-modal-card"
             role="dialog"
             aria-modal="true"
             aria-label="Detalle del producto">

            <button class="product-modal-close"
                    data-modal-close
                    aria-label="Cerrar">✕</button>

            <div class="product-modal-image"></div>

            <div class="product-modal-info">
                <span class="tag">
                    ${esc(p.category)} · ${esc(p.provenance)}
                </span>

                <h2>${esc(p.team)}</h2>

                <p class="modal-model">
                    ${esc(p.model||p.productType||'')}
                </p>

                <p class="modal-code">
                    CÓDIGO: ${esc(p.code)}
                </p>

                <div class="product-modal-actions">
                    <button data-modal-add="${esc(p.code)}">
                        AGREGAR A MI PEDIDO
                    </button>

                    <button data-modal-consult="${esc(p.code)}">
                        CONSULTAR ESTE PRODUCTO
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    updateGallery();

    modal.addEventListener('click',e => {
        if(e.target===modal || e.target.closest('[data-modal-close]')){
            closeProduct();
            return;
        }

        if(e.target.closest('[data-gallery-prev]')){
            currentPhoto = (currentPhoto-1+photos.length)%photos.length;
            updateGallery();
        }

        if(e.target.closest('[data-gallery-next]')){
            currentPhoto = (currentPhoto+1)%photos.length;
            updateGallery();
        }

        const dot = e.target.closest('[data-gallery-index]');

        if(dot){
            currentPhoto = Number(dot.dataset.galleryIndex);
            updateGallery();
        }

        const add = e.target.closest('[data-modal-add]');
        const consult = e.target.closest('[data-modal-consult]');

        if(add){
            addProduct(p);
            add.textContent = 'AGREGADO ✓';
        }

        if(consult){
            openWhatsApp(
                `Hola buenas, ¿Cómo estan? Estuve mirando la página de la Tienda OFFSIDE y me interesaria obtener informacion de disponibilidad, precio y talle del siguiente producto:\n\n ${p.team} - ${p.model} (${p.code}) \n\n Desde ya muchas gracias.`
            );
        }
    });
}
function closeProduct(){
const modal=$('productModal');
if(modal)modal.remove();
}
$('categories').addEventListener('click',e=>{
const b=e.target.closest('[data-cat]');
if(b){category=b.dataset.cat;provenance='';query='';$('search').value='';render();}
});
$('crumbs').addEventListener('click',e=>{
if(e.target.closest('[data-home]')){category='';provenance='';query='';$('search').value='';render();}
else if(e.target.closest('[data-cat]')){provenance='';query='';$('search').value='';render();}
});
$('subcategories').addEventListener('click',e=>{
const b=e.target.closest('[data-prov]');
if(b){provenance=b.dataset.prov;render();}
});
$('search').addEventListener('input',e=>{
query=e.target.value.trim().toLocaleLowerCase('es');
category='';provenance='';render();
});
$('products').addEventListener('click',e=>{
const a=e.target.closest('[data-add]');
const c=e.target.closest('[data-consult]');
if(a){const p=products.find(x=>x.code===a.dataset.add);addProduct(p);return;}
if(c){const p=products.find(x=>x.code===c.dataset.consult);if(p)openWhatsApp(`Hola! Quería consultar por: ${p.team} - ${p.model} (${p.code}).`);return;}
const card=e.target.closest('[data-product]');
if(card){const p=products.find(x=>x.code===card.dataset.product);openProduct(p);}
});
$('products').addEventListener('keydown',e=>{
if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-product]')){
e.preventDefault();
const p=products.find(x=>x.code===e.target.dataset.product);
openProduct(p);
}
});
$('cartItems').addEventListener('click',e=>{
const b=e.target.closest('[data-remove]');
if(b){cart=cart.filter(p=>p.code!==b.dataset.remove);updateCart();}
});
$('cartOpen').onclick=()=>{
$('cartPanel').classList.remove('hidden');
$('scrim').classList.remove('hidden');
};
function closeCart(){
$('cartPanel').classList.add('hidden');
$('scrim').classList.add('hidden');
}
$('cartClose').onclick=closeCart;
$('scrim').onclick=closeCart;
$('sendOrder').onclick=()=>{
if(!cart.length){alert('Agregá algún producto a tu pedido primero.');return;}
openWhatsApp('Hola buenas, ¿Cómo estan? Estuve mirando la página de la Tienda OFFSIDE y me interesaria obtener informacion de disponibilidad, precios y talles de los siguientes productos:\n\n' + cart.map(p => `- ${p.team} - ${p.model} (${p.code})`).join('\n') + '\n\nDesde ya muchas gracias');

};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeProduct();});
updateCart();
render();
})();
