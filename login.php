<?php
// procesos/login.php
session_start();
include '../includes/conexion.php';

header('Content-Type: application/json');

if ($_POST['action'] == 'login') {
    $email = escapar($_POST['email']);
    $password = $_POST['password'];
    
    // Buscar usuario por email
    $sql = "SELECT * FROM usuarios WHERE email = '$email'";
    $resultado = ejecutarConsulta($sql);
    
    if (!empty($resultado)) {
        // Verificar contraseña
        if (password_verify($password, $resultado[0]['password'])) {
            $_SESSION['usuario'] = $resultado[0];
            echo json_encode([
                'success' => true, 
                'message' => 'Login exitoso',
                'usuario' => $resultado[0]
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Contraseña incorrecta'
            ]);
        }
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'El email no está registrado'
        ]);
    }
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Acción no válida'
    ]);
}
?>