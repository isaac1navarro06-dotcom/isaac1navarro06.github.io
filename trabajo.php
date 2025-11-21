<?php
// procesos/trabajo.php
include '../includes/conexion.php';

header('Content-Type: application/json');

if ($_POST['action'] == 'trabajo') {
    $nombre = escapar($_POST['nombre']);
    $email = escapar($_POST['email']);
    $telefono = escapar($_POST['telefono']);
    $puesto = escapar($_POST['puesto']);
    $experiencia = escapar($_POST['experiencia']);
    
    // Manejar archivos subidos
    $cv_path = '';
    $foto_path = '';
    
    // Directorio de uploads
    $upload_dir = "../assets/uploads/";
    if (!file_exists($upload_dir)) {
        mkdir($upload_dir, 0777, true);
    }
    
    // Procesar CV
    if (isset($_FILES['cv']) && $_FILES['cv']['error'] == 0) {
        $cv_name = time() . '_' . basename($_FILES['cv']['name']);
        $cv_target = $upload_dir . $cv_name;
        
        // Validar tipo de archivo
        $cv_type = strtolower(pathinfo($cv_target, PATHINFO_EXTENSION));
        $allowed_cv_types = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
        
        if (in_array($cv_type, $allowed_cv_types)) {
            if (move_uploaded_file($_FILES['cv']['tmp_name'], $cv_target)) {
                $cv_path = $cv_name;
            }
        }
    }
    
    // Procesar foto
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] == 0) {
        $foto_name = time() . '_' . basename($_FILES['foto']['name']);
        $foto_target = $upload_dir . $foto_name;
        
        // Validar tipo de archivo
        $foto_type = strtolower(pathinfo($foto_target, PATHINFO_EXTENSION));
        $allowed_foto_types = ['jpg', 'jpeg', 'png'];
        
        if (in_array($foto_type, $allowed_foto_types)) {
            if (move_uploaded_file($_FILES['foto']['tmp_name'], $foto_target)) {
                $foto_path = $foto_name;
            }
        }
    }
    
    try {
        $sql = "INSERT INTO trabajos (nombre, email, telefono, puesto, experiencia, cv_path, foto_path) 
                VALUES ('$nombre', '$email', '$telefono', '$puesto', '$experiencia', '$cv_path', '$foto_path')";
        
        if (ejecutarConsultaSimple($sql)) {
            echo json_encode([
                'success' => true, 
                'message' => '✅ Solicitud enviada con éxito. Revisaremos tu información y te contactaremos pronto.'
            ]);
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'Error al enviar la solicitud'
            ]);
        }
        
    } catch(Exception $e) {
        echo json_encode([
            'success' => false, 
            'message' => 'Error al enviar la solicitud: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Acción no válida'
    ]);
}
?>