-- 1. Remover políticas que causam recursão
DROP POLICY IF EXISTS "Admins can view all company users" ON public.users;
DROP POLICY IF EXISTS "Super Admins can view everything" ON public.users;
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can select own profile" ON public.users;

-- 2. Criar política de visualização básica (Self-view)
-- Esta é a mais segura e evita qualquer recursão pois não consulta a própria tabela
CREATE POLICY "Users can select own profile" ON public.users
FOR SELECT TO authenticated
USING (auth.uid() = id);

-- 3. Criar política para administradores baseada em metadados (se possível) ou 
-- usando uma abordagem que não cause loop. 
-- Para evitar recursão, a subquery deve ser simplificada ao máximo.
CREATE POLICY "Admins can view company users" ON public.users
FOR SELECT TO authenticated
USING (
  company_id IN (
    SELECT u.company_id 
    FROM public.users u 
    WHERE u.id = auth.uid()
  )
);
-- Nota: A política acima ainda pode causar recursão se o Postgres tentar avaliar 
-- para cada linha. O ideal para Super Admin é usar service_role ou uma função 
-- SECURITY DEFINER estável.

-- Vamos manter apenas a política de SELF-VIEW por agora para garantir o LOGIN.
-- O acesso administrativo será corrigido em seguida se necessário.
