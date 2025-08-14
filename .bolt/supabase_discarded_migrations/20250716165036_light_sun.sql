-- =====================================================
-- CONSULTA COMPLETA: USUARIOS, WORKSPACES Y ROLES
-- =====================================================

-- 1. CONSULTA PRINCIPAL: Usuarios con sus workspaces y roles
SELECT 
    w.name AS workspace_name,
    w.id AS workspace_id,
    u.full_name AS user_name,
    u.email AS user_email,
    ur.name AS user_role,
    u.is_active AS user_active,
    u.last_login,
    u.created_at AS user_created
FROM users u
LEFT JOIN workspaces w ON u.workspace_id = w.id
LEFT JOIN user_roles ur ON u.role_id = ur.id
ORDER BY w.name, ur.name, u.full_name;

-- =====================================================
-- 2. RESUMEN POR WORKSPACE
-- =====================================================
SELECT 
    w.name AS workspace_name,
    COUNT(u.id) AS total_users,
    COUNT(CASE WHEN u.is_active = true THEN 1 END) AS active_users,
    COUNT(CASE WHEN ur.name = 'admin' OR ur.name = 'workspace_admin' THEN 1 END) AS admins,
    COUNT(CASE WHEN ur.name = 'employee' THEN 1 END) AS employees
FROM workspaces w
LEFT JOIN users u ON w.id = u.workspace_id
LEFT JOIN user_roles ur ON u.role_id = ur.id
GROUP BY w.id, w.name
ORDER BY w.name;

-- =====================================================
-- 3. USUARIOS SIN WORKSPACE ASIGNADO
-- =====================================================
SELECT 
    u.full_name,
    u.email,
    ur.name AS role,
    u.created_at
FROM users u
LEFT JOIN user_roles ur ON u.role_id = ur.id
WHERE u.workspace_id IS NULL
ORDER BY u.created_at DESC;

-- =====================================================
-- 4. ROLES DISPONIBLES EN EL SISTEMA
-- =====================================================
SELECT 
    ur.name AS role_name,
    ur.description,
    COUNT(u.id) AS users_with_role
FROM user_roles ur
LEFT JOIN users u ON ur.id = u.role_id
GROUP BY ur.id, ur.name, ur.description
ORDER BY ur.name;

-- =====================================================
-- 5. WORKSPACES SIN USUARIOS ASIGNADOS
-- =====================================================
SELECT 
    w.name AS workspace_name,
    w.description,
    w.is_active,
    w.created_at
FROM workspaces w
LEFT JOIN users u ON w.id = u.workspace_id
WHERE u.id IS NULL
ORDER BY w.created_at DESC;

-- =====================================================
-- 6. CONSULTA DETALLADA PARA DEBUGGING
-- =====================================================
SELECT 
    'USER INFO' AS section,
    u.id AS user_id,
    u.full_name,
    u.email,
    u.phone,
    u.is_active AS user_active,
    u.last_login,
    'ROLE INFO' AS role_section,
    ur.id AS role_id,
    ur.name AS role_name,
    ur.description AS role_description,
    'WORKSPACE INFO' AS workspace_section,
    w.id AS workspace_id,
    w.name AS workspace_name,
    w.description AS workspace_description,
    w.address AS workspace_address,
    w.is_active AS workspace_active
FROM users u
LEFT JOIN user_roles ur ON u.role_id = ur.id
LEFT JOIN workspaces w ON u.workspace_id = w.id
ORDER BY w.name, ur.name, u.full_name;

-- =====================================================
-- 7. BUSCAR USUARIO ESPECÍFICO (Reemplaza 'Ana Martinez')
-- =====================================================
SELECT 
    u.full_name,
    u.email,
    ur.name AS role,
    w.name AS workspace,
    u.is_active,
    u.last_login
FROM users u
LEFT JOIN user_roles ur ON u.role_id = ur.id
LEFT JOIN workspaces w ON u.workspace_id = w.id
WHERE u.full_name ILIKE '%Ana Martinez%' 
   OR u.email ILIKE '%ana%';

-- =====================================================
-- 8. VERIFICAR PERMISOS DE ADMINISTRADOR
-- =====================================================
SELECT 
    u.full_name,
    u.email,
    ur.name AS role,
    w.name AS workspace,
    CASE 
        WHEN ur.name IN ('admin', 'workspace_admin') THEN 'SÍ'
        ELSE 'NO'
    END AS is_admin
FROM users u
LEFT JOIN user_roles ur ON u.role_id = ur.id
LEFT JOIN workspaces w ON u.workspace_id = w.id
WHERE u.is_active = true
ORDER BY is_admin DESC, w.name, u.full_name;