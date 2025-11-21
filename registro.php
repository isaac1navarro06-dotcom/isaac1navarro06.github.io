<?php
// procesos/registro.php
session_start();
include '../includes/conexion.php';

header('Content-Type: application/json');

if ($_POST['action'] == 'registro') {
    $nombre = escapar($_POST['nombre']);
    $email = escapar($_POST['email']);
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
    $telefono = escapar($_POST['telefono']);
    
    try {
        // Verificar si el email ya existe
        $check_sql = "SELECT id FROM usuarios WHERE email = '$email'";
        $existe = ejecutarConsulta($check_sql);
        
        if (!empty($existe)) {
            echo json_encode([
                'success' => false, 
                'message' => 'El email ya está registrado'
            ]);
            exit;
        }
        
        // Insertar nuevo usuario
        $sql = "INSERT INTO usuarios (nombre, email, password, telefono) 
                VALUES ('$nombre', '$email', '$password', '$telefono')";
        
        if (ejecutarConsultaSimple($sql)) {
            // Obtener el usuario recién creado
            $usuario_sql = "SELECT * FROM usuarios WHERE email = '$email'";
            $usuario = ejecutarConsulta($usuario_sql);
            
            $_SESSION['usuario'] = $usuario[0];
            
            echo json_encode([
                'success' => true, 
                'message' => 'Registro exitoso. ¡Bienvenido!',
                'usuario' => $usuario[0]
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Error al crear la cuenta'
            ]);
        }
        
    } catch(Exception $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Error en el registro: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Acción no válida'
    ]);
}
?>