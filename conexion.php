<?php
// includes/conexion.php
session_start();

$conexion = mysqli_connect("localhost", "root", "matiasingrid1", "IAC");
if(!$conexion) { 
    die("Error al conectar con la BD: " . mysqli_connect_error()); 
}

// Función para ejecutar consultas y obtener resultados como array
function ejecutarConsulta($sql) {
    global $conexion;
    $resultado = mysqli_query($conexion, $sql);
    if (!$resultado) {
        die("Error en consulta: " . mysqli_error($conexion));
    }
    
    $datos = [];
    while ($fila = mysqli_fetch_assoc($resultado)) {
        $datos[] = $fila;
    }
    return $datos;
}

// Función para ejecutar INSERT, UPDATE, DELETE
function ejecutarConsultaSimple($sql) {
    global $conexion;
    $resultado = mysqli_query($conexion, $sql);
    if (!$resultado) {
        die("Error en consulta: " . mysqli_error($conexion));
    }
    return $resultado;
}

// Función para escapar strings y prevenir SQL injection
function escapar($str) {
    global $conexion;
    return mysqli_real_escape_string($conexion, $str);
}
?>