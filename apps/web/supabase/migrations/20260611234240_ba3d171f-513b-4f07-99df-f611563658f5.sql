-- Cria o usuário auditor. Senha removida da versão pública: gerada aleatoriamente; defina pelo fluxo de redefinição.
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, role, aud, confirmation_token, recovery_token, email_change_token_new, is_super_admin)
VALUES (
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'auditor@dz23.com.br',
    crypt(gen_random_uuid()::text, gen_salt('bf')),
    now(),
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    false
) RETURNING id;

-- The public.users table should be populated by a trigger, but let's check if it exists.
-- If not, we'll insert manually in the next step or check the trigger.
