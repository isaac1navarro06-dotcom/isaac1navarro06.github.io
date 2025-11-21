<?php
// procesos/logout.php
session_start();

// Destruir todas las variables de sesión
$_SESSION = array();

// Destruir la sesión
session_destroy();

header('Content-Type: application/json');
echo json_encode([
    'success' => true, 
    'message' => 'Sesión cerrada correctamente'
]);
?>