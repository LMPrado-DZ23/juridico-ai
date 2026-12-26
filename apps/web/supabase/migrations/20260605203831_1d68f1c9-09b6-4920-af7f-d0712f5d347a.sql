-- Adicionar política para garantir que o usuário consiga ler seu próprio perfil mesmo antes do estado completo carregar
CREATE POLICY "Users can select own profile" ON public.users
FOR SELECT TO authenticated
USING (auth.uid() = id);

-- Adicionar política para permitir que o master inicial se veja se a política anterior falhar
CREATE POLICY "Super Admins can view everything" ON public.users
FOR ALL TO authenticated
USING (
  id IN (
    SELECT u.id 
    FROM public.users u 
    JOIN public.roles r ON u.role_id = r.id 
    WHERE r.name = 'Super Admin' AND u.id = auth.uid()
  )
);
