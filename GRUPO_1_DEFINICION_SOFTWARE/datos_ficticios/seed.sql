-- ============================================================================
-- Seed de datos ficticios de laboratorio — SGA v0.1 (Grupo 1 - IAM)
-- Todos los correos usan el dominio reservado @example.test (RFC 2606)
-- Contrasenas almacenadas en SHA-1 sin sal en v0.1 (hallazgo INS-01 / T1-C01)
-- ============================================================================

TRUNCATE TABLE
    auditoria_iam,
    intentos_login,
    sesiones,
    notas,
    matriculas,
    materias,
    usuarios
RESTART IDENTITY CASCADE;

-- 12 usuarios ficticios: 2 administradores, 4 docentes, 6 estudiantes
-- Notas de laboratorio:
--   * docente3, estudiante2 y estudiante3 comparten "Verano2026!" (para ATA-06)
--   * estudiante1 ("Estudiante123") es cuenta objetivo en ATA-01 y actor A en ATA-02
INSERT INTO usuarios (id, nombre_completo, correo, rol, password_hash) VALUES
    (1,  'Elena Navarro (Admin)',    'admin1@example.test',      'administrador', 'ffcccd2f69f73017db11888b30650d66e03e33a7'),
    (2,  'Mateo Salazar (Admin)',    'admin2@example.test',      'administrador', 'c436ffcda455d9cfa19dc74492cd0249b51ac0e0'),
    (3,  'Camila Paredes',           'docente1@example.test',    'docente',       'd9949ea640ce8068cafc5b7626c5410a0ea37fdd'),
    (4,  'Diego Morales',            'docente2@example.test',    'docente',       '15f7a960e54beb83bdb9b09a275d8241a2223039'),
    (5,  'Valeria Cardenas',         'docente3@example.test',    'docente',       'fd63104495f5a603e1684359f837e081452f8f92'),
    (6,  'Andres Villalva',          'docente4@example.test',    'docente',       '86a46f09be4812c0ae4d2d3b7a9475919047204a'),
    (7,  'Lucia Mendoza',            'estudiante1@example.test', 'estudiante',    '8677b67ecce2326860978dd26d84ac5bb1948805'),
    (8,  'Carlos Benitez',           'estudiante2@example.test', 'estudiante',    'fd63104495f5a603e1684359f837e081452f8f92'),
    (9,  'Sofia Proano',             'estudiante3@example.test', 'estudiante',    'fd63104495f5a603e1684359f837e081452f8f92'),
    (10, 'Daniela Vera',             'estudiante4@example.test', 'estudiante',    '9070e3c1e54a7b3c093f6d9dbfd2174d790b7458'),
    (11, 'Gabriel Ortiz',            'estudiante5@example.test', 'estudiante',    'd7f79431143990468b767fa1ef1a41831e29aa0e'),
    (12, 'Paula Herrera',            'estudiante6@example.test', 'estudiante',    'e67c1c2732141c0781dda8a1ae1ff9687b5ec47b');

-- 10 materias ficticias del periodo 2026-2S
INSERT INTO materias (id, codigo, nombre, periodo, docente_id) VALUES
    (1,  'SEG-801', 'Seguridad Informatica',              '2026-2S', 3),
    (2,  'ARQ-802', 'Arquitectura de Software',           '2026-2S', 3),
    (3,  'BDD-803', 'Administracion de Bases de Datos',   '2026-2S', 4),
    (4,  'RED-804', 'Redes y Comunicaciones II',          '2026-2S', 4),
    (5,  'ING-805', 'Ingenieria de Requisitos',           '2026-2S', 5),
    (6,  'CAL-806', 'Aseguramiento de la Calidad',        '2026-2S', 5),
    (7,  'NUB-807', 'Computacion en la Nube',             '2026-2S', 6),
    (8,  'DEV-808', 'Integracion Continua y DevOps',      '2026-2S', 6),
    (9,  'AUD-809', 'Auditoria de Sistemas',              '2026-2S', 3),
    (10, 'ETI-810', 'Etica y Legislacion Informatica',    '2026-2S', 4);

-- 12 matriculas ficticias (dos por estudiante para facilitar pruebas de propiedad e IDOR)
INSERT INTO matriculas (id, estudiante_id, materia_id, periodo, estado) VALUES
    (1,  7,  1,  '2026-2S', 'activa'),
    (2,  8,  1,  '2026-2S', 'activa'),
    (3,  9,  2,  '2026-2S', 'activa'),
    (4,  10, 3,  '2026-2S', 'activa'),
    (5,  11, 4,  '2026-2S', 'activa'),
    (6,  12, 5,  '2026-2S', 'activa'),
    (7,  7,  3,  '2026-2S', 'activa'),
    (8,  8,  4,  '2026-2S', 'activa'),
    (9,  9,  6,  '2026-2S', 'activa'),
    (10, 10, 7,  '2026-2S', 'activa'),
    (11, 11, 8,  '2026-2S', 'activa'),
    (12, 12, 9,  '2026-2S', 'activa');

-- 12 notas ficticias (ID 1 pertenece a estudiante1; ID 2 pertenece a estudiante2 -> objetivo ATA-02)
INSERT INTO notas (id, matricula_id, estudiante_id, docente_id, parcial_1, parcial_2, nota_final, observacion) VALUES
    (1,  1,  7,  3, 8.50, 9.00, 8.75, 'Buen desempeno en practicas de laboratorio'),
    (2,  2,  8,  3, 6.00, 6.50, 6.25, 'Requiere refuerzo en control de acceso'),
    (3,  3,  9,  3, 9.20, 9.40, 9.30, 'Entrega sobresaliente de arquitectura'),
    (4,  4,  10, 4, 7.80, 8.10, 7.95, 'Consultas parametrizadas correctas'),
    (5,  5,  11, 4, 8.00, 7.50, 7.75, 'Laboratorio de segmentacion completado'),
    (6,  6,  12, 5, 9.00, 8.80, 8.90, 'Especificacion clara y trazable'),
    (7,  7,  7,  4, 8.40, 8.60, 8.50, 'Modelado relacional consistente'),
    (8,  8,  8,  4, 7.10, 7.30, 7.20, 'Revision de politicas de red pendiente'),
    (9,  9,  9,  5, 8.90, 9.10, 9.00, 'Plan de pruebas completo'),
    (10, 10, 10, 6, 8.20, 8.40, 8.30, 'Despliegue en contenedores validado'),
    (11, 11, 11, 6, 7.60, 8.00, 7.80, 'Pipeline de integracion funcional'),
    (12, 12, 12, 3, 9.10, 9.30, 9.20, 'Informe de hallazgos bien fundamentado');

-- 10 eventos base de auditoria IAM
INSERT INTO auditoria_iam (usuario_id, evento, recurso, resultado, ip_origen, detalle) VALUES
    (1,  'SEED_INICIAL', '/db/seed',         'ok', '127.0.0.1', 'Carga inicial de usuarios ficticios'),
    (1,  'CREAR_MATERIA','/api/materias/1',  'ok', '127.0.0.1', 'Materia SEG-801 registrada'),
    (2,  'CREAR_MATERIA','/api/materias/2',  'ok', '127.0.0.1', 'Materia ARQ-802 registrada'),
    (3,  'ACTUALIZAR_NOTA','/api/notas/1',   'ok', '127.0.0.1', 'Registro de calificacion parcial'),
    (3,  'ACTUALIZAR_NOTA','/api/notas/2',   'ok', '127.0.0.1', 'Registro de calificacion parcial'),
    (4,  'ACTUALIZAR_NOTA','/api/notas/4',   'ok', '127.0.0.1', 'Registro de calificacion parcial'),
    (5,  'ACTUALIZAR_NOTA','/api/notas/6',   'ok', '127.0.0.1', 'Registro de calificacion parcial'),
    (6,  'ACTUALIZAR_NOTA','/api/notas/10',  'ok', '127.0.0.1', 'Registro de calificacion parcial'),
    (7,  'CONSULTA_PERFIL','/api/usuarios/7','ok', '127.0.0.1', 'Verificacion inicial de perfil'),
    (8,  'CONSULTA_PERFIL','/api/usuarios/8','ok', '127.0.0.1', 'Verificacion inicial de perfil');

-- Sincronizar secuencias tras inserciones con IDs explicitos
SELECT setval('usuarios_id_seq',      (SELECT COALESCE(MAX(id), 1) FROM usuarios));
SELECT setval('materias_id_seq',      (SELECT COALESCE(MAX(id), 1) FROM materias));
SELECT setval('matriculas_id_seq',    (SELECT COALESCE(MAX(id), 1) FROM matriculas));
SELECT setval('notas_id_seq',         (SELECT COALESCE(MAX(id), 1) FROM notas));
SELECT setval('auditoria_iam_id_seq', (SELECT COALESCE(MAX(id), 1) FROM auditoria_iam));
