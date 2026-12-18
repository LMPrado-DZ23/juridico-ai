-- 1. Ensure master entities exist
INSERT INTO public.companies (id, name)
VALUES ('00000000-0000-0000-0000-000000000001', 'DZ23 Master')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.roles (id, name, description, company_id)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'Super Admin',
  'Acesso total ao sistema',
  '00000000-0000-0000-0000-000000000001'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Trigger Function for Auto-Sync
CREATE OR REPLACE FUNCTION public.handle_new_user_sync()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, company_id, role_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário Novo'),
    '00000000-0000-0000-0000-000000000001', -- Default Master Company
    '00000000-0000-0000-0000-000000000002'  -- Default Super Admin (Adjust as needed for production)
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, users.full_name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Bind Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_sync();

-- 4. Fix RLS Recursion and Permissions
DROP POLICY IF EXISTS "Admins can view all company users" ON public.users;
CREATE POLICY "Admins can view all company users" 
ON public.users FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.users AS u
    JOIN public.roles AS r ON u.role_id = r.id
    WHERE u.id = auth.uid() 
    AND u.company_id = users.company_id
    AND r.name IN ('Super Admin', 'Administrador')
  )
);

-- 5. Logging Table
CREATE TABLE IF NOT EXISTS public.auth_event_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  event_type TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

GRANT SELECT, INSERT ON public.auth_event_logs TO authenticated;
GRANT ALL ON public.auth_event_logs TO service_role;
ALTER TABLE public.auth_event_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own logs" ON public.auth_event_logs FOR SELECT USING (auth.uid() = user_id);
