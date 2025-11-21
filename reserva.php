<?php
// procesos/reserva.php
session_start();
include '../includes/conexion.php';

header('Content-Type: application/json');

if ($_POST['action'] == 'reserva') {
    $nombre = escapar($_POST['nombre']);
    $email = escapar($_POST['email']);
    $telefono = escapar($_POST['telefono']);
    $fecha = escapar($_POST['fecha']);
    $hora = escapar($_POST['hora']);
    $personas = (int)$_POST['personas'];
    $comentarios = escapar($_POST['comentarios'] ?? '');
    
    // Obtener usuario_id si está logueado
    $usuario_id = isset($_SESSION['usuario']) ? $_SESSION['usuario']['id'] : 'NULL';
    
    try {
        $sql = "INSERT INTO reservas (usuario_id, nombre_cliente, email, telefono, fecha_reserva, hora, personas, comentarios) 
                VALUES ($usuario_id, '$nombre', '$email', '$telefono', '$fecha', '$hora', $personas, '$comentarios')";
        
        if (ejecutarConsultaSimple($sql)) {
            echo json_encode([
                'success' => true, 
                'message' => '✅ Reserva realizada con éxito. Te esperamos el ' . $fecha . ' a las ' . $hora . ' horas.'
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Error al procesar la reserva'
            ]);
        }
        
    } catch(Exception $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Error al procesar la reserva: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Acción no válida'
    ]);
}
?>