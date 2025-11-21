-- Crear base de datos
CREATE DATABASE IF NOT EXISTS IAC;
USE IAC;

-- Tabla de usuarios
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    tipo ENUM('cliente', 'admin') DEFAULT 'cliente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías
CREATE TABLE categorias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(20)
);

-- Tabla de productos
CREATE TABLE productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    categoria_id INT,
    imagen VARCHAR(255),
    destacado BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Tabla de promociones
CREATE TABLE promociones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    descuento VARCHAR(20),
    fecha_inicio DATE,
    fecha_fin DATE,
    activa BOOLEAN DEFAULT TRUE
);

-- Tabla de pedidos
CREATE TABLE pedidos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL,
    estado ENUM('pendiente', 'confirmado', 'preparando', 'listo', 'entregado') DEFAULT 'pendiente',
    notas TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de detalles del pedido
CREATE TABLE detalle_pedido (
    id INT PRIMARY KEY AUTO_INCREMENT,
    pedido_id INT,
    producto_id INT,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Tabla de reservas
CREATE TABLE reservas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    nombre_cliente VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    fecha_reserva DATE NOT NULL,
    hora TIME NOT NULL,
    personas INT NOT NULL,
    comentarios TEXT,
    estado ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de trabajos
CREATE TABLE trabajos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    puesto VARCHAR(50) NOT NULL,
    experiencia TEXT NOT NULL,
    cv_path VARCHAR(255),
    foto_path VARCHAR(255),
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'revisado', 'contactado') DEFAULT 'pendiente'
);

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion, icono) VALUES 
('cafes', 'Nuestra selección de cafés especiales', '☕'),
('bebidas', 'Bebidas refrescantes y calientes', '🥤'),
('comidas', 'Platos y snacks deliciosos', '🥪'),
('reposteria', 'Postres y dulces artesanales', '🍰');

-- Insertar productos
INSERT INTO productos (nombre, descripcion, precio, categoria_id) VALUES 
('Espresso', 'Café intenso y aromático, perfecto para empezar el día con energía.', 2800, 1),
('Cappuccino', 'La combinación perfecta de espresso, leche vaporizada y espuma cremosa.', 3900, 1),
('Latte', 'Suave y cremoso, con un toque de arte latte en cada taza.', 4500, 1),
('Mocha', 'La deliciosa combinación de espresso, chocolate y leche vaporizada.', 5000, 1),
('Americano', 'Café espresso diluido en agua caliente, ideal para quienes prefieren un sabor más suave.', 3300, 1),
('Té Matcha', 'Té verde japonés en polvo, rico en antioxidantes y de sabor único.', 4200, 2),
('Chocolate Caliente', 'Preparado con auténtico chocolate belga y leche cremosa.', 4500, 2),
('Smoothie de Frutas', 'Mezcla refrescante de frutas de temporada y yogur natural.', 5000, 2),
('Limónada Casera', 'Refrescante bebida con limones naturales y un toque de menta.', 3600, 2),
('Tostada de Aguacate', 'Pan artesano tostado con aguacate, tomate cherry y semillas de sésamo.', 7200, 3),
('Bagel con Salmón', 'Bagel integral con salmón ahumado, queso crema y alcaparras.', 9800, 3),
('Ensalada César', 'Lechuga romana, pollo a la parrilla, crutones y nuestra salsa césar casera.', 8400, 3),
('Sándwich Club', 'Tres pisos de pan tostado con pavo, bacon, lechuga, tomate y mayonesa.', 7800, 3),
('Croissant', 'Hojaldre crujiente y mantecoso, horneado diariamente.', 2800, 4),
('Tarta de Queso', 'Nuestra famosa tarta de queso al horno con base de galleta.', 5000, 4),
('Brownie de Chocolate', 'Intenso y jugoso, con trozos de nuez y cobertura de chocolate.', 4200, 4),
('Magdalena de Arándanos', 'Esponjosa magdalena con arándanos frescos y crujiente de azúcar.', 2500, 4);

-- Insertar promociones
INSERT INTO promociones (nombre, descripcion, precio, descuento) VALUES 
('Desayuno Completo', 'Café + Zumo Natural + Tostada con Tomate y Aceite', 6200, '20%'),
('Merienda Dulce', 'Café o Infusión + Pastel a Elección', 4500, '15%'),
('Combo Parejas', '2 Cafés + 2 Porciones de Tarta + 1 Botella de Agua', 13500, '25%');

-- Insertar usuario de prueba
INSERT INTO usuarios (nombre, email, password, telefono) VALUES 
('Cliente Demo', 'cliente@ejemplo.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '123-456-789');
-- Password: 123456