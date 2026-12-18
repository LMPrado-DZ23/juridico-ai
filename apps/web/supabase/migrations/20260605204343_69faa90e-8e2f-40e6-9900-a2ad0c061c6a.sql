-- 1. Remover TODAS as políticas da tabela users para limpar o estado
DROP POLICY IF EXISTS "Admins can view all company users" ON public.users;
DROP POLICY IF EXISTS "Super Admins can view everything" ON public.users;
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can select own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can view company users" ON public.users;

-- 2. Criar a política mais básica possível que NÃO pode causar recursão
-- Pois ela não faz subqueries na mesma tabela nem em tabelas dependentes
CREATE POLICY "Users can select own profile" ON public.users
FOR SELECT TO authenticated
USING (auth.uid() = id);

-- 3. Garantir que a tabela tenha RLS habilitado
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
