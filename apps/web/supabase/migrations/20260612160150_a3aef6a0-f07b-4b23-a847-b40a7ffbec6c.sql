CREATE OR REPLACE FUNCTION public.current_user_company_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_id FROM public.users WHERE id = auth.uid() LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_chat_participant(_room_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.chat_participants cp
    WHERE cp.room_id = _room_id
      AND cp.user_id = _user_id
  )
$$;

GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_chat_participant(uuid, uuid) TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_rooms TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_participants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_messages TO authenticated;
GRANT SELECT, INSERT ON public.core_audit_logs TO authenticated;
GRANT SELECT, INSERT ON public.finops_usage_logs TO authenticated;
GRANT ALL ON public.chat_rooms TO service_role;
GRANT ALL ON public.chat_participants TO service_role;
GRANT ALL ON public.chat_messages TO service_role;
GRANT ALL ON public.core_audit_logs TO service_role;
GRANT ALL ON public.finops_usage_logs TO service_role;

DROP POLICY IF EXISTS "Users can view chat participants" ON public.chat_participants;
DROP POLICY IF EXISTS "Users can view their chat rooms" ON public.chat_rooms;
DROP POLICY IF EXISTS "Users can view chat messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can insert chat messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can insert chat rooms" ON public.chat_rooms;
DROP POLICY IF EXISTS "Users can update their chat rooms" ON public.chat_rooms;
DROP POLICY IF EXISTS "Users can insert chat participants" ON public.chat_participants;
DROP POLICY IF EXISTS "Users can update chat participants" ON public.chat_participants;
DROP POLICY IF EXISTS "Users can insert company audit logs" ON public.core_audit_logs;
DROP POLICY IF EXISTS "Users can insert company finops logs" ON public.finops_usage_logs;

CREATE POLICY "Users can view accessible chat rooms"
ON public.chat_rooms
FOR SELECT
TO authenticated
USING (
  public.is_chat_participant(id, auth.uid())
  OR (type = 'internal' AND company_id = public.current_user_company_id())
);

CREATE POLICY "Users can create company chat rooms"
ON public.chat_rooms
FOR INSERT
TO authenticated
WITH CHECK (company_id = public.current_user_company_id());

CREATE POLICY "Users can update accessible chat rooms"
ON public.chat_rooms
FOR UPDATE
TO authenticated
USING (
  public.is_chat_participant(id, auth.uid())
  OR (type = 'internal' AND company_id = public.current_user_company_id())
)
WITH CHECK (company_id = public.current_user_company_id());

CREATE POLICY "Users can view accessible chat participants"
ON public.chat_participants
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR public.is_chat_participant(room_id, auth.uid())
);

CREATE POLICY "Users can create own chat participant row"
ON public.chat_participants
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own chat participant row"
ON public.chat_participants
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view accessible chat messages"
ON public.chat_messages
FOR SELECT
TO authenticated
USING (public.is_chat_participant(room_id, auth.uid()));

CREATE POLICY "Users can insert own chat messages"
ON public.chat_messages
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND public.is_chat_participant(room_id, auth.uid())
);

CREATE POLICY "Users can insert company audit logs"
ON public.core_audit_logs
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND (company_id IS NULL OR company_id = public.current_user_company_id())
);

CREATE POLICY "Users can insert company finops logs"
ON public.finops_usage_logs
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND company_id = public.current_user_company_id()
);