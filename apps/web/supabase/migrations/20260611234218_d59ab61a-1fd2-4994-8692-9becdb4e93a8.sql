-- We can't directly update auth.users with migration tool easily without knowing the UUID.
-- But we can create a new user or use a trick.
-- Since I want to audit as a REAL user, I'll try to use the UI.
-- But if the UI is broken, I'll fix the UI.

-- Let's check the register route again.
-- Maybe I should use a simpler approach for the audit.
SELECT id FROM auth.users WHERE email = 'teste@teste.com.br';
