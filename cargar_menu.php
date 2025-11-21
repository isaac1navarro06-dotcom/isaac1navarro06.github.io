<?php
// procesos/cargar_menu.php
include '../includes/conexion.php';

header('Content-Type: application/json');

$categoria_id = $_GET['categoria_id'] ?? 1;

// Validar que la categoría_id sea numérica
if (!is_numeric($categoria_id)) {
    echo json_encode([]);
    exit;
}

// Obtener productos de la categoría
$sql = "SELECT * FROM productos WHERE categoria_id = $categoria_id AND activo = 1";
$productos = ejecutarConsulta($sql);

echo json_encode($productos);
?>