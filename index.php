<?php
// index.php
session_start();
include 'includes/conexion.php';

// Obtener categorías
$categorias = ejecutarConsulta("SELECT * FROM categorias");

// Obtener productos de la primera categoría por defecto
$productos = [];
if(!empty($categorias)) {
    $categoria_id = $categorias[0]['id'];
    $productos = ejecutarConsulta("SELECT * FROM productos WHERE categoria_id = $categoria_id AND activo = 1");
}

// Obtener promociones activas
$promociones = ejecutarConsulta("SELECT * FROM promociones WHERE activa = 1");
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cafetería Aroma & Sabor</title>
    <link rel="stylesheet" href="style.css">
    <script>
        // Variables globales definidas desde PHP
        const CURRENT_USER = <?php echo isset($_SESSION['usuario']) ? json_encode($_SESSION['usuario']) : 'null'; ?>;
        const BASE_URL = '<?php echo $_SERVER['REQUEST_URI']; ?>';
    </script>
</head>
<body>
    <!-- Header -->
    <header class="header">
        <nav class="nav">
            <div class="logo">
                <h1>☕ Cafetería Aroma & Sabor</h1>
            </div>
            <button class="menu-toggle">☰</button>
            <ul class="nav-menu">
                <li><a href="#inicio">Inicio</a></li>
                <li><a href="#menu">Menú</a></li>
                <li><a href="#promociones">Promociones</a></li>
                <li><a href="#servicios">Servicios</a></li>
                <li><a href="#contacto">Contacto</a></li>
                
                <?php if(isset($_SESSION['usuario'])): ?>
                    <li class="login-item">
                        <a href="#" onclick="logoutUser()">Cerrar Sesión (<?php echo $_SESSION['usuario']['nombre']; ?>)</a>
                    </li>
                <?php else: ?>
                    <li class="login-item"><a href="#" onclick="showLoginModal()">Iniciar Sesión</a></li>
                <?php endif; ?>
                
                <li><a href="#" onclick="showReviewsModal()">Reseñas</a></li>
                <li><a href="#" onclick="imprimirMenu()">Imprimir Menú</a></li>
                <li><a href="#" onclick="showJobsModal()">Trabaja con Nosotros</a></li>
                <li><a href="#" class="reserva-btn" onclick="showReservaModal()">Reservar Mesa</a></li>
            </ul>
        </nav>
    </header>

    <!-- Sección Hero -->
    <section id="inicio" class="hero">
        <div class="hero-content">
            <h2>Bienvenido a tu momento perfecto</h2>
            <p>Descubre el auténtico sabor del café y la repostería artesanal en un ambiente acogedor y único.</p>
            <div class="hero-buttons">
                <button class="cta-button" onclick="scrollToSection('menu')">Ver Menú</button>
                <button class="cta-button secondary" onclick="scrollToSection('servicios')">Nuestros Servicios</button>
            </div>
        </div>
    </section>

    <!-- Sección Especialidades -->
    <section class="especialidades">
        <div class="container">
            <h2>Nuestras Especialidades</h2>
            <div class="especialidades-grid">
                <div class="especialidad">
                    <div class="especialidad-icon">☕</div>
                    <h3>Café de Especialidad</h3>
                    <p>Granos seleccionados de las mejores regiones del mundo, tostados artesanalmente para ofrecerte una experiencia única.</p>
                </div>
                <div class="especialidad">
                    <div class="especialidad-icon">🍰</div>
                    <h3>Repostería Artesanal</h3>
                    <p>Elaborada diariamente con ingredientes frescos y naturales, sin conservantes artificiales.</p>
                </div>
                <div class="especialidad">
                    <div class="especialidad-icon">🌱</div>
                    <h3>Opciones Saludables</h3>
                    <p>Amplia selección de alternativas veganas, sin gluten y bajas en azúcar para cuidar tu bienestar.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- Sección Menú -->
    <section id="menu" class="menu-section">
        <div class="container">
            <h2>Nuestro Menú</h2>
            
            <!-- Selector de categorías -->
            <div class="category-selector">
                <?php foreach($categorias as $index => $categoria): ?>
                    <button class="category-btn <?php echo $index === 0 ? 'active' : ''; ?>" 
                            data-category="<?php echo $categoria['id']; ?>">
                        <?php echo $categoria['icono'] . ' ' . ucfirst($categoria['nombre']); ?>
                    </button>
                <?php endforeach; ?>
            </div>

            <!-- Contenedor del menú -->
            <div class="menu-container">
                <?php foreach($productos as $producto): ?>
                    <div class="menu-item">
                        <h3><?php echo htmlspecialchars($producto['nombre']); ?></h3>
                        <div class="price">$<?php echo number_format($producto['precio'], 0, ',', '.'); ?></div>
                        <p class="description"><?php echo htmlspecialchars($producto['descripcion']); ?></p>
                        <button class="add-to-cart" onclick="addToCart(<?php echo $producto['id']; ?>, '<?php echo htmlspecialchars($producto['nombre']); ?>', <?php echo $producto['precio']; ?>)">
                            Añadir al Carrito
                        </button>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <!-- Sección Promociones -->
    <section id="promociones" class="promotions-section">
        <div class="container">
            <h2>Promociones Especiales</h2>
            <div class="promotions-container">
                <?php foreach($promociones as $promocion): ?>
                    <div class="promotion-card">
                        <h3><?php echo htmlspecialchars($promocion['nombre']); ?></h3>
                        <p><?php echo htmlspecialchars($promocion['descripcion']); ?></p>
                        <div class="discount">-<?php echo htmlspecialchars($promocion['descuento']); ?></div>
                        <div class="price">$<?php echo number_format($promocion['precio'], 0, ',', '.'); ?></div>
                        <button class="add-to-cart" onclick="addPromotionToCart(<?php echo $promocion['id']; ?>, '<?php echo htmlspecialchars($promocion['nombre']); ?>', <?php echo $promocion['precio']; ?>)">
                            Aprovechar Oferta
                        </button>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>

    <!-- Sección Servicios -->
    <section id="servicios" class="services-section">
        <div class="container">
            <h2>Nuestros Servicios</h2>
            <div class="services-grid">
                <div class="service-card">
                    <div class="service-icon">📦</div>
                    <h3>Take Away</h3>
                    <p>Lleva tu café y comida favorita donde quieras con nuestro servicio para llevar.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon">🏢</div>
                    <h3>Catering Empresas</h3>
                    <p>Servicio de desayunos y coffee breaks para empresas y eventos.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon">🎉</div>
                    <h3>Eventos Privados</h3>
                    <p>Celebra tus eventos especiales en un ambiente único y acogedor.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon">🚴</div>
                    <h3>Delivery</h3>
                    <p>Disfruta de nuestros productos en casa con nuestro servicio a domicilio.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- Sección comentarios -->
    <section class="testimonios">
        <div class="container">
            <h2>Lo que dicen nuestros clientes</h2>
            <div class="testimonio">
                <p>"El mejor café de la ciudad, sin duda. Ambiente acogedor, atención excelente y una repostería que te transporta. ¡Mi lugar favorito para comenzar el día!"</p>
                <span>- María González</span>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer id="contacto" class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>Contacto</h3>
                    <p>📍 Calle Principal, 123</p>
                    <p>📞 +54 11 1234-5678</p>
                    <p>✉️ hola@cafeteriaaroma.com</p>
                </div>
                <div class="footer-section">
                    <h3>Horario</h3>
                    <p>Lunes - Viernes: 7:00 - 20:00</p>
                    <p>Sábados - Domingos: 8:00 - 22:00</p>
                </div>
                <div class="footer-section">
                    <h3>Síguenos</h3>
                    <div class="social-links">
                        <a href="#">📘 Facebook</a>
                        <a href="#">📷 Instagram</a>
                        <a href="#">🐦 Twitter</a>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2024 Cafetería Aroma & Sabor. Todos los derechos reservados.</p>
            </div>
        </div>
    </footer>

    <!-- Carrito de Compras -->
    <div class="cart-sidebar" id="cartSidebar">
        <div class="cart-header">
            <h3>Tu Pedido</h3>
            <button class="close-cart" onclick="toggleCart()">×</button>
        </div>
        <div class="cart-items">
            <!-- Los productos del carrito se cargan aquí -->
        </div>
        <div class="cart-total">
            <p>Total: $<span id="cartTotal">0</span></p>
            <button class="checkout-btn" id="checkoutBtn" onclick="checkout()">Realizar Pedido</button>
        </div>
    </div>

    <!-- Botón del carrito -->
    <button class="cart-button" onclick="toggleCart()">
        🛒 <span class="cart-count" id="cartCount">0</span>
    </button>

    <!-- Notificación -->
    <div class="notification" id="notification"></div>

    <script src="script.js"></script>
</body>
</html>