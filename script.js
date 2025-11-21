// Estado de la aplicación
let cart = JSON.parse(localStorage.getItem('cafeteria_cart')) || [];
let currentCategory = 1;
let currentUser = CURRENT_USER || null;
let currentRating = 0;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    updateCart();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    // Selector de categorías
    document.querySelectorAll('.category-btn').forEach(button => {
        button.addEventListener('click', function() {
            const categoryId = this.getAttribute('data-category');
            filterMenu(categoryId);
        });
    });
    
    // Menú móvil
    const menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            document.querySelector('.nav-menu').classList.toggle('show');
        });
    }
    
    // Cerrar menú al hacer clic en un enlace
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', function() {
            document.querySelector('.nav-menu').classList.remove('show');
        });
    });
}

// Funciones del menú
function filterMenu(categoryId) {
    currentCategory = categoryId;
    
    // Actualizar botones activos
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`.category-btn[data-category="${categoryId}"]`).classList.add('active');
    
    // Cargar menú via AJAX
    loadMenu(categoryId);
}

function loadMenu(categoryId) {
    fetch(`procesos/cargar_menu.php?categoria_id=${categoryId}`)
        .then(response => response.json())
        .then(productos => {
            const container = document.querySelector('.menu-container');
            if (container && productos) {
                container.innerHTML = productos.map(producto => `
                    <div class="menu-item">
                        <h3>${producto.nombre}</h3>
                        <div class="price">$${parseFloat(producto.precio).toFixed(0)}</div>
                        <p class="description">${producto.descripcion}</p>
                        <button class="add-to-cart" onclick="addToCart(${producto.id}, '${producto.nombre.replace(/'/g, "\\'")}', ${producto.precio})">
                            Añadir al Carrito
                        </button>
                    </div>
                `).join('');
            }
        })
        .catch(error => {
            console.error('Error cargando menú:', error);
        });
}

// Funciones del carrito
function addToCart(itemId, itemName, itemPrice) {
    const existingItem = cart.find(item => item.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: itemId,
            name: itemName,
            price: parseFloat(itemPrice),
            quantity: 1
        });
    }
    
    saveCart();
    updateCart();
    showNotification(`${itemName} añadido al carrito`);
}

function addPromotionToCart(promoId, promoName, promoPrice) {
    cart.push({
        id: 'promo_' + promoId,
        name: promoName,
        price: parseFloat(promoPrice),
        quantity: 1,
        isPromotion: true
    });
    
    saveCart();
    updateCart();
    showNotification(`Promoción ${promoName} añadida al carrito`);
}

function saveCart() {
    localStorage.setItem('cafeteria_cart', JSON.stringify(cart));
}

function updateCart() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCount = document.getElementById('cartCount');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (cartCount) cartCount.textContent = totalItems;
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.toggle('open');
        
        if (sidebar.classList.contains('open')) {
            renderCart();
        }
    }
}

function renderCart() {
    const itemsContainer = document.querySelector('.cart-items');
    const totalElement = document.getElementById('cartTotal');
    
    if (!itemsContainer || !totalElement) return;
    
    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p style="text-align: center; padding: 2rem;">Tu carrito está vacío</p>';
        totalElement.textContent = '0';
        return;
    }
    
    itemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-price">$${item.price.toFixed(0)}</span>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="decreaseQuantity(${item.isPromotion ? "'" + item.id + "'" : item.id})">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="increaseQuantity(${item.isPromotion ? "'" + item.id + "'" : item.id})">+</button>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.isPromotion ? "'" + item.id + "'" : item.id})">×</button>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalElement.textContent = total.toFixed(0);
}

function increaseQuantity(itemId) {
    const item = cart.find(item => item.id == itemId);
    if (item) {
        item.quantity += 1;
        saveCart();
        updateCart();
        renderCart();
    }
}

function decreaseQuantity(itemId) {
    const item = cart.find(item => item.id == itemId);
    if (item) {
        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            removeFromCart(itemId);
            return;
        }
        saveCart();
        updateCart();
        renderCart();
    }
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id != itemId);
    saveCart();
    updateCart();
    renderCart();
    showNotification('Producto eliminado del carrito');
}

// CHECKOUT
function checkout() {
    if (cart.length === 0) {
        showNotification('Tu carrito está vacío', 'error');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    showNotification('Procesando tu pedido...', 'info');
    
    // Enviar pedido al servidor
    fetch('procesos/procesar_pedido.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            cart: cart,
            usuario_id: currentUser ? currentUser.id : null
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            generarTicket(data.pedido_id);
            aplicarDescuentoSuperclasico();
            showNotification('¡Pedido realizado con éxito!', 'success');
            cart = [];
            saveCart();
            updateCart();
            renderCart();
            toggleCart();
        } else {
            showNotification('Error al procesar el pedido', 'error');
        }
    })
    .catch(error => {
        showNotification('Error de conexión', 'error');
    });
}

// Función para generar y descargar ticket TXT
function generarTicket(pedidoId) {
    const compra = {
        id: 'TKT-' + pedidoId,
        fecha: new Date().toLocaleString(),
        cliente: currentUser ? currentUser.nombre : 'Cliente Caféamigo',
        productos: cart.map(item => ({
            nombre: item.name,
            precio: item.price,
            cantidad: item.quantity,
            subtotal: (item.price * item.quantity)
        }))
    };

    let contenido = `
==================================================
            CAFÉ AROMA & SABOR
==================================================
Fecha: ${compra.fecha}
N° Ticket: ${compra.id}
Cliente: ${compra.cliente}
==================================================
           DETALLE DE PRODUCTOS
==================================================
`;

    let total = 0;
    compra.productos.forEach((producto, index) => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;
        contenido += `
${(index + 1).toString().padStart(2, '0')}. ${producto.nombre}
     Cantidad: ${producto.cantidad} x $${producto.precio.toFixed(0)}
     Subtotal: $${subtotal.toFixed(0)}
`;
    });

    const iva = total * 0.21;
    const totalConIva = total + iva;

    contenido += `
==================================================
SUBTOTAL: $${total.toFixed(0)}
IVA (21%): $${iva.toFixed(0)}
TOTAL: $${totalConIva.toFixed(0)}
==================================================
        
      ¡Gracias por su visita!
   Esperamos verle pronto nuevamente
        
==================================================
    `;

    // Crear y descargar archivo
    const blob = new Blob([contenido], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket_${compra.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// LOGIN Y REGISTRO
function showLoginModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal" onclick="closeModal()">&times;</span>
            <h3>Iniciar Sesión</h3>
            <form id="loginForm">
                <input type="email" name="email" placeholder="Correo electrónico" required>
                <input type="password" name="password" placeholder="Contraseña" required>
                <button type="submit">Ingresar</button>
            </form>
            <p>¿No tienes cuenta? <a href="#" onclick="showRegisterModal()">Regístrate</a></p>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        loginUser(formData);
    });
}

function showRegisterModal() {
    closeModal();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal" onclick="closeModal()">&times;</span>
            <h3>Registrarse</h3>
            <form id="registerForm">
                <input type="text" name="nombre" placeholder="Nombre completo" required>
                <input type="email" name="email" placeholder="Correo electrónico" required>
                <input type="password" name="password" placeholder="Contraseña" required>
                <input type="tel" name="telefono" placeholder="Teléfono">
                <button type="submit">Registrarse</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        registerUser(formData);
    });
}

function loginUser(formData) {
    formData.append('action', 'login');
    
    fetch('procesos/login.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('¡Login exitoso!', 'success');
            closeModal();
            setTimeout(() => {
                location.reload();
            }, 1000);
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        showNotification('Error de conexión', 'error');
    });
}

function registerUser(formData) {
    formData.append('action', 'registro');
    
    fetch('procesos/registro.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('¡Registro exitoso!', 'success');
            closeModal();
            setTimeout(() => {
                location.reload();
            }, 1000);
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        showNotification('Error de conexión', 'error');
    });
}

function logoutUser() {
    fetch('procesos/logout.php')
    .then(response => response.json())
    .then(data => {
        showNotification('Sesión cerrada', 'info');
        setTimeout(() => {
            location.reload();
        }, 1000);
    })
    .catch(error => {
        showNotification('Error al cerrar sesión', 'error');
    });
}

// RESERVAS
function showReservaModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal" onclick="closeModal()">&times;</span>
            <h3>Reservar Mesa</h3>
            <form id="reservaForm">
                <input type="text" name="nombre" placeholder="Nombre completo" required>
                <input type="email" name="email" placeholder="Correo electrónico" required>
                <input type="tel" name="telefono" placeholder="Teléfono" required>
                <input type="date" name="fecha" required min="${new Date().toISOString().split('T')[0]}">
                <select name="hora" required>
                    <option value="">Selecciona horario</option>
                    <option value="08:00">08:00 AM</option>
                    <option value="09:00">09:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">01:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="15:00">03:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                    <option value="17:00">05:00 PM</option>
                    <option value="18:00">06:00 PM</option>
                    <option value="19:00">07:00 PM</option>
                </select>
                <select name="personas" required>
                    <option value="">Número de personas</option>
                    <option value="1">1 persona</option>
                    <option value="2">2 personas</option>
                    <option value="3">3 personas</option>
                    <option value="4">4 personas</option>
                    <option value="5">5 personas</option>
                    <option value="6">6 personas</option>
                </select>
                <textarea name="comentarios" placeholder="Comentarios adicionales (opcional)" rows="3"></textarea>
                <button type="submit">Confirmar Reserva</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('reservaForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        procesarReserva(formData);
    });
}

function procesarReserva(formData) {
    formData.append('action', 'reserva');
    
    fetch('procesos/reserva.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message, 'success');
            closeModal();
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        showNotification('Error de conexión', 'error');
    });
}

// TRABAJOS
function showJobsModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal" onclick="closeModal()">&times;</span>
            <h3>Trabaja con Nosotros</h3>
            <p>¿Te apasiona el café y el servicio al cliente? ¡Únete a nuestro equipo!</p>
            <form id="jobForm" enctype="multipart/form-data">
                <input type="text" name="nombre" placeholder="Nombre completo" required>
                <input type="email" name="email" placeholder="Correo electrónico" required>
                <input type="tel" name="telefono" placeholder="Teléfono" required>
                
                <select name="puesto" required>
                    <option value="">Selecciona puesto</option>
                    <option value="barista">Barista</option>
                    <option value="cocina">Ayudante de Cocina</option>
                    <option value="mesero">Mesero/a</option>
                    <option value="cajero">Cajero/a</option>
                    <option value="limpieza">Personal de Limpieza</option>
                    <option value="gerente">Gerente</option>
                </select>
                
                <textarea name="experiencia" placeholder="Experiencia previa y por qué quieres trabajar con nosotros..." rows="4" required></textarea>
                
                <div class="file-upload" onclick="document.getElementById('cvUpload').click()">
                    <span class="upload-icon">📎</span>
                    <strong>Subir CV (Opcional)</strong>
                    <p>Haz clic para seleccionar archivo</p>
                    <input type="file" name="cv" id="cvUpload" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onchange="showFileName(this)">
                    <small>Formatos: PDF, DOC, JPG, PNG (Máx. 5MB)</small>
                </div>
                <div id="fileName" style="margin-top: 0.5rem; font-size: 0.9rem; color: #666;"></div>
                
                <div class="file-upload" onclick="document.getElementById('photoUpload').click()">
                    <span class="upload-icon">📷</span>
                    <strong>Subir Foto Personal (Opcional)</strong>
                    <p>Haz clic para seleccionar foto</p>
                    <input type="file" name="foto" id="photoUpload" accept=".jpg,.jpeg,.png" onchange="showPhotoName(this)">
                    <small>Formatos: JPG, PNG (Máx. 2MB)</small>
                </div>
                <div id="photoName" style="margin-top: 0.5rem; font-size: 0.9rem; color: #666;"></div>
                
                <button type="submit">Enviar Solicitud</button>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('jobForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        procesarTrabajo(formData);
    });
}

function procesarTrabajo(formData) {
    formData.append('action', 'trabajo');
    
    fetch('procesos/trabajo.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message, 'success');
            closeModal();
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        showNotification('Error de conexión', 'error');
    });
}

// RESEÑAS
function showReviewsModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal" onclick="closeModal()">&times;</span>
            <h3>Reseñas de Clientes</h3>
            <div class="reviews-container">
                <div class="review">
                    <div class="review-header">
                        <strong>María González</strong>
                        <div class="rating">★★★★★</div>
                    </div>
                    <p>"El mejor café de la ciudad, sin duda. Ambiente acogedor y atención excelente."</p>
                    <small>Hace 2 días</small>
                </div>
                <div class="review">
                    <div class="review-header">
                        <strong>Carlos López</strong>
                        <div class="rating">★★★★☆</div>
                    </div>
                    <p>"Me encanta venir los fines de semana. Los brownies son increíbles."</p>
                    <small>Hace 1 semana</small>
                </div>
                <div class="review">
                    <div class="review-header">
                        <strong>Ana Martínez</strong>
                        <div class="rating">★★★★★</div>
                    </div>
                    <p>"El servicio delivery es rápido y la comida llega perfecta. ¡Muy recomendable!"</p>
                    <small>Hace 3 días</small>
                </div>
            </div>
            ${currentUser ? `
            <form class="add-review" id="reviewForm">
                <h4>Deja tu reseña</h4>
                <textarea placeholder="Comparte tu experiencia..." required></textarea>
                <div class="rating-input">
                    <span>Calificación:</span>
                    <div class="stars" id="ratingStars">
                        <span onclick="setRating(1)">☆</span>
                        <span onclick="setRating(2)">☆</span>
                        <span onclick="setRating(3)">☆</span>
                        <span onclick="setRating(4)">☆</span>
                        <span onclick="setRating(5)">☆</span>
                    </div>
                </div>
                <button type="submit">Enviar Reseña</button>
            </form>
            ` : '<p><a href="#" onclick="showLoginModal(); closeModal();">Inicia sesión</a> para dejar una reseña</p>'}
        </div>
    `;
    document.body.appendChild(modal);
    
    if (currentUser) {
        document.getElementById('reviewForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const reviewText = this.querySelector('textarea').value;
            if (currentRating === 0) {
                showNotification('Por favor selecciona una calificación', 'error');
                return;
            }
            showNotification('¡Reseña enviada con éxito!', 'success');
            closeModal();
        });
    }
}

function setRating(rating) {
    currentRating = rating;
    const stars = document.querySelectorAll('#ratingStars span');
    stars.forEach((star, index) => {
        star.textContent = index < rating ? '★' : '☆';
        star.classList.toggle('active', index < rating);
    });
}

// Funciones para mostrar nombres de archivos
function showFileName(input) {
    const fileNameDiv = document.getElementById('fileName');
    if (input.files.length > 0) {
        fileNameDiv.innerHTML = `<strong>Archivo seleccionado:</strong> ${input.files[0].name}`;
    }
}

function showPhotoName(input) {
    const photoNameDiv = document.getElementById('photoName');
    if (input.files.length > 0) {
        photoNameDiv.innerHTML = `<strong>Foto seleccionada:</strong> ${input.files[0].name}`;
    }
}

// DESCUENTO SUPERCLÁSICO
function aplicarDescuentoSuperclasico() {
    const ganoSuperclasico = Math.random() > 0.5;
    
    if (ganoSuperclasico) {
        showNotification('🎉 ¡Felicidades! Por ganar el superclásico tienes 20% de descuento en tu próxima visita!', 'success');
    }
}

// IMPRIMIR MENÚ
function imprimirMenu() {
    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Menú - Cafetería Aroma & Sabor</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { color: #8B4513; text-align: center; }
                .categoria { margin: 20px 0; }
                .producto { margin: 10px 0; }
                .precio { float: right; font-weight: bold; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            <h1>Menú - Cafetería Aroma & Sabor</h1>
            <div class="categoria">
                <h2>CAFES</h2>
                <div class="producto"><strong>Espresso</strong><span class="precio">$2800</span><br><em>Café intenso y aromático, perfecto para empezar el día con energía.</em></div>
                <div class="producto"><strong>Cappuccino</strong><span class="precio">$3900</span><br><em>La combinación perfecta de espresso, leche vaporizada y espuma cremosa.</em></div>
                <div class="producto"><strong>Latte</strong><span class="precio">$4500</span><br><em>Suave y cremoso, con un toque de arte latte en cada taza.</em></div>
                <div class="producto"><strong>Mocha</strong><span class="precio">$5000</span><br><em>La deliciosa combinación de espresso, chocolate y leche vaporizada.</em></div>
                <div class="producto"><strong>Americano</strong><span class="precio">$3300</span><br><em>Café espresso diluido en agua caliente, ideal para quienes prefieren un sabor más suave.</em></div>
            </div>
            <div class="categoria">
                <h2>BEBIDAS</h2>
                <div class="producto"><strong>Té Matcha</strong><span class="precio">$4200</span><br><em>Té verde japonés en polvo, rico en antioxidantes y de sabor único.</em></div>
                <div class="producto"><strong>Chocolate Caliente</strong><span class="precio">$4500</span><br><em>Preparado con auténtico chocolate belga y leche cremosa.</em></div>
                <div class="producto"><strong>Smoothie de Frutas</strong><span class="precio">$5000</span><br><em>Mezcla refrescante de frutas de temporada y yogur natural.</em></div>
                <div class="producto"><strong>Limónada Casera</strong><span class="precio">$3600</span><br><em>Refrescante bebida con limones naturales y un toque de menta.</em></div>
            </div>
            <div class="categoria">
                <h2>COMIDAS</h2>
                <div class="producto"><strong>Tostada de Aguacate</strong><span class="precio">$7200</span><br><em>Pan artesano tostado con aguacate, tomate cherry y semillas de sésamo.</em></div>
                <div class="producto"><strong>Bagel con Salmón</strong><span class="precio">$9800</span><br><em>Bagel integral con salmón ahumado, queso crema y alcaparras.</em></div>
                <div class="producto"><strong>Ensalada César</strong><span class="precio">$8400</span><br><em>Lechuga romana, pollo a la parrilla, crutones y nuestra salsa césar casera.</em></div>
                <div class="producto"><strong>Sándwich Club</strong><span class="precio">$7800</span><br><em>Tres pisos de pan tostado con pavo, bacon, lechuga, tomate y mayonesa.</em></div>
            </div>
            <div class="categoria">
                <h2>REPOSTERIA</h2>
                <div class="producto"><strong>Croissant</strong><span class="precio">$2800</span><br><em>Hojaldre crujiente y mantecoso, horneado diariamente.</em></div>
                <div class="producto"><strong>Tarta de Queso</strong><span class="precio">$5000</span><br><em>Nuestra famosa tarta de queso al horno con base de galleta.</em></div>
                <div class="producto"><strong>Brownie de Chocolate</strong><span class="precio">$4200</span><br><em>Intenso y jugoso, con trozos de nuez y cobertura de chocolate.</em></div>
                <div class="producto"><strong>Magdalena de Arándanos</strong><span class="precio">$2500</span><br><em>Esponjosa magdalena con arándanos frescos y crujiente de azúcar.</em></div>
            </div>
        </body>
        </html>
    `);
    ventanaImpresion.document.close();
    ventanaImpresion.print();
}

// Utilidades
function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth'
        });
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    if (type === 'error') {
        notification.style.background = '#ff4444';
    } else if (type === 'info') {
        notification.style.background = '#3388ff';
    } else {
        notification.style.background = '#2E8B57';
    }
    
    notification.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Navegación suave para enlaces internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});