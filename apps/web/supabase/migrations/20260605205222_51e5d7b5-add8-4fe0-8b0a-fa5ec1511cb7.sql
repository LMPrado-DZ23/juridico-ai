-- 1. Create Profile Trigger Function
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email, company_id, role_id)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário'), 
    NEW.email,
    -- Default to Master Company and Super Admin Role if it's the specific test user, else handle differently
    CASE 
      WHEN NEW.email = 'teste@teste.com.br' THEN '00000000-0000-0000-0000-000000000001'::uuid
      ELSE (SELECT id FROM public.companies LIMIT 1) -- Better fallback needed for production
    END,
    CASE 
      WHEN NEW.email = 'teste@teste.com.br' THEN '00000000-0000-0000-0000-000000000002'::uuid
      ELSE (SELECT id FROM public.roles WHERE name != 'Super Admin' LIMIT 1)
    END
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    updated_at = now();
  RETURN NEW;
END;
$$;

-- 2. Create Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Ensure Master Data and Permissions
-- This assumes companies and roles exist from previous migrations or setup
INSERT INTO public.companies (id, name)
VALUES ('00000000-0000-0000-0000-000000000001', 'DZ23 Master')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.roles (id, name, description, company_id)
VALUES ('00000000-0000-0000-0000-000000000002', 'Super Admin', 'Acesso total ao sistema', '00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Grant permissions to Super Admin
INSERT INTO public.permissions (name, description)
VALUES ('master.view', 'Acesso ao Painel Master'),
       ('settings.diagnostic', 'Acesso ao Diagnóstico do Sistema')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000002', id FROM public.permissions WHERE name IN ('master.view', 'settings.diagnostic')
ON CONFLICT DO NOTHING;
