-- ============================================================================
-- Esquema base — Sistema de Gestion Academica (SGA v0.1)
-- Proyecto: Grupo 1 - Auditoria y Endurecimiento IAM (Tema 1)
-- ============================================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(120) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    rol VARCHAR(20) NOT NULL CHECK (rol IN ('administrador', 'docente', 'estudiante')),
    password_hash VARCHAR(255) NOT NULL,
    totp_habilitado BOOLEAN NOT NULL DEFAULT FALSE,
    totp_secreto_cifrado TEXT,
    totp_ultimo_paso BIGINT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS materias (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(120) NOT NULL,
    periodo VARCHAR(20) NOT NULL,
    docente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matriculas (
    id SERIAL PRIMARY KEY,
    estudiante_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    materia_id INTEGER NOT NULL REFERENCES materias(id) ON DELETE CASCADE,
    periodo VARCHAR(20) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa', 'retirada', 'aprobada')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (estudiante_id, materia_id, periodo)
);

CREATE TABLE IF NOT EXISTS notas (
    id SERIAL PRIMARY KEY,
    matricula_id INTEGER NOT NULL UNIQUE REFERENCES matriculas(id) ON DELETE CASCADE,
    estudiante_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    docente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    parcial_1 NUMERIC(4,2) NOT NULL DEFAULT 0 CHECK (parcial_1 >= 0 AND parcial_1 <= 10),
    parcial_2 NUMERIC(4,2) NOT NULL DEFAULT 0 CHECK (parcial_2 >= 0 AND parcial_2 <= 10),
    nota_final NUMERIC(4,2) NOT NULL DEFAULT 0 CHECK (nota_final >= 0 AND nota_final <= 10),
    observacion VARCHAR(255) NOT NULL DEFAULT '',
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sesiones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    jti VARCHAR(64) NOT NULL UNIQUE,
    familia_id VARCHAR(64),
    refresh_hash VARCHAR(255),
    activa BOOLEAN NOT NULL DEFAULT TRUE,
    ip_origen VARCHAR(64),
    user_agent VARCHAR(255),
    creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expira_en TIMESTAMPTZ NOT NULL,
    revocada_en TIMESTAMPTZ
);

-- CTL-T1-C03: refresh opaco de un solo uso, hash SHA-256 y familia.
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id SERIAL PRIMARY KEY,
    sesion_id INTEGER NOT NULL REFERENCES sesiones(id) ON DELETE CASCADE,
    token_hash CHAR(64) NOT NULL UNIQUE,
    familia_id VARCHAR(64) NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    reemplazado_por INTEGER,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expira_en TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS intentos_login (
    id SERIAL PRIMARY KEY,
    correo VARCHAR(150) NOT NULL,
    ip_origen VARCHAR(64),
    exitoso BOOLEAN NOT NULL,
    motivo VARCHAR(100) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auditoria_iam (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    evento VARCHAR(60) NOT NULL,
    recurso VARCHAR(120) NOT NULL,
    resultado VARCHAR(30) NOT NULL,
    ip_origen VARCHAR(64),
    detalle TEXT NOT NULL DEFAULT '',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario_activa ON sesiones (usuario_id, activa);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_sesion ON refresh_tokens (sesion_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_familia ON refresh_tokens (familia_id);
CREATE INDEX IF NOT EXISTS idx_intentos_login_correo_fecha ON intentos_login (correo, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_notas_estudiante ON notas (estudiante_id);
CREATE INDEX IF NOT EXISTS idx_notas_docente ON notas (docente_id);
CREATE INDEX IF NOT EXISTS idx_matriculas_estudiante ON matriculas (estudiante_id);
