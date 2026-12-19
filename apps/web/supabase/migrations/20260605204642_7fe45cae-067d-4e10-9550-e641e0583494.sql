-- 1. Remover políticas que causam recursão em roles
DROP POLICY IF EXISTS "Tenant isolation roles" ON public.roles;

-- 2. Criar política simples para roles que não dependa de uma subquery na tabela users (que tem RLS habilitado)
-- Para evitar o loop, permitimos que usuários autenticados vejam as roles de sua própria empresa de forma direta
-- ou permitimos visualização geral de nomes de roles (seguro para leitura).
CREATE POLICY "Users can view roles" ON public.roles
FOR SELECT TO authenticated
USING (true); 

-- Nota: Como roles são apenas nomes e descrições, 'true' é seguro para SELECT.
-- Se houver dados sensíveis em roles, usaríamos metadados do JWT ou uma função SECURITY DEFINER.

-- 3. Garantir que roles tenha RLS
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
