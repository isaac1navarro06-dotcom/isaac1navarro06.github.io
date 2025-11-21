<?php
// procesos/procesar_pedido.php
session_start();
include '../includes/conexion.php';

header('Content-Type: application/json');

// Leer datos JSON del request
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if ($data && isset($data['cart'])) {
    $cart = $data['cart'];
    $usuario_id = isset($data['usuario_id']) ? $data['usuario_id'] : null;
    
    // Calcular total
    $total = 0;
    foreach ($cart as $item) {
        $total += $item['price'] * $item['quantity'];
    }
    
    try {
        // Iniciar transacción
        mysqli_begin_transaction($conexion);

        // Forzar tipos y preparar datos
        $total = (float)$total;
        $usuario_id_param = is_null($usuario_id) ? null : (int)$usuario_id;

        // Preparar statement para insertar pedido
        $stmt_pedido = mysqli_prepare($conexion, "INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)");
        if ($stmt_pedido === false) {
            throw new Exception('Error preparando statement de pedido: ' . mysqli_error($conexion));
        }

        // Bind: 'id' puede ser NULL; pasamos null o int
        mysqli_stmt_bind_param($stmt_pedido, 'id', $usuario_id_param, $total);
        if (!mysqli_stmt_execute($stmt_pedido)) {
            throw new Exception('Error ejecutando insert pedido: ' . mysqli_stmt_error($stmt_pedido));
        }

        $pedido_id = mysqli_insert_id($conexion);
        mysqli_stmt_close($stmt_pedido);

        // Preparar statement para insertar detalles del pedido
        $stmt_detalle = mysqli_prepare($conexion, "INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)");
        if ($stmt_detalle === false) {
            throw new Exception('Error preparando statement de detalle: ' . mysqli_error($conexion));
        }

        // Insertar detalles del pedido (solo productos, no promociones)
        foreach ($cart as $item) {
            if (!isset($item['isPromotion'])) {
                // Forzar tipos
                $producto_id = (int)$item['id'];
                $cantidad = (int)$item['quantity'];
                $precio_unitario = (float)$item['price'];

                // Bind y ejecutar
                mysqli_stmt_bind_param($stmt_detalle, 'iiid', $pedido_id, $producto_id, $cantidad, $precio_unitario);
                if (!mysqli_stmt_execute($stmt_detalle)) {
                    throw new Exception('Error insertando detalle: ' . mysqli_stmt_error($stmt_detalle));
                }
            }
        }

        mysqli_stmt_close($stmt_detalle);

        // Confirmar transacción
        mysqli_commit($conexion);

        echo json_encode([
            'success' => true,
            'message' => 'Pedido procesado correctamente',
            'pedido_id' => $pedido_id,
            'total' => $total
        ]);

    } catch(Exception $e) {
        mysqli_rollback($conexion);
        echo json_encode([
            'success' => false,
            'message' => 'Error al procesar el pedido: ' . $e->getMessage()
        ]);
    }
    
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Datos del carrito no recibidos'
    ]);
}
?>