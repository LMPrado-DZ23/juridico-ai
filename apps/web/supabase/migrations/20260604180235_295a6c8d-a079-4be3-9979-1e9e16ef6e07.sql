-- BI Functions for Executive Dashboards

-- 1. Executive Summary KPIs
CREATE OR REPLACE FUNCTION public.get_bi_executive_summary(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  active_clients BIGINT,
  new_clients BIGINT,
  total_revenue NUMERIC,
  pending_revenue NUMERIC,
  conversion_rate NUMERIC,
  avg_resolution_days NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM public.clients WHERE status = 'active' AND company_id = get_user_company_id())::BIGINT,
    (SELECT COUNT(*) FROM public.clients WHERE created_at BETWEEN p_start_date AND p_end_date AND company_id = get_user_company_id())::BIGINT,
    COALESCE((SELECT SUM(amount) FROM public.financial_transactions WHERE type = 'income' AND status = 'paid' AND transaction_date BETWEEN p_start_date AND p_end_date AND company_id = get_user_company_id()), 0),
    COALESCE((SELECT SUM(amount) FROM public.financial_transactions WHERE type = 'income' AND status = 'pending' AND transaction_date BETWEEN p_start_date AND p_end_date AND company_id = get_user_company_id()), 0),
    COALESCE(
      (SELECT (COUNT(CASE WHEN status = 'active' THEN 1 END)::NUMERIC / NULLIF(COUNT(*), 0) * 100)
       FROM public.clients 
       WHERE created_at BETWEEN p_start_date AND p_end_date AND company_id = get_user_company_id()), 
      0
    ),
    COALESCE(
      (SELECT AVG(EXTRACT(DAY FROM (updated_at - created_at))) 
       FROM public.processes 
       WHERE status = 'closed' AND updated_at BETWEEN p_start_date AND p_end_date AND company_id = get_user_company_id()), 
      0
    );
END;
$$;

-- 2. Financial Evolution (Monthly Comparison)
CREATE OR REPLACE FUNCTION public.get_bi_financial_evolution(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  month_year TEXT,
  revenue NUMERIC,
  expense NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(transaction_date, 'YYYY-MM') as month_year,
    SUM(CASE WHEN type = 'income' AND status = 'paid' THEN amount ELSE 0 END) as revenue,
    SUM(CASE WHEN type = 'expense' AND status = 'paid' THEN amount ELSE 0 END) as expense
  FROM public.financial_transactions
  WHERE transaction_date BETWEEN p_start_date AND p_end_date
    AND company_id = get_user_company_id()
  GROUP BY month_year
  ORDER BY month_year;
END;
$$;

-- 3. Process Distribution
CREATE OR REPLACE FUNCTION public.get_bi_processes_distribution(p_type TEXT) -- 'area' or 'lawyer'
RETURNS TABLE (
  label TEXT,
  value BIGINT
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  IF p_type = 'area' THEN
    RETURN QUERY
    SELECT COALESCE(area, 'Sem Área'), COUNT(*)
    FROM public.processes
    WHERE company_id = get_user_company_id() AND deleted_at IS NULL
    GROUP BY area;
  ELSIF p_type = 'lawyer' THEN
    RETURN QUERY
    SELECT COALESCE(u.name, 'Sem Responsável'), COUNT(p.id)
    FROM public.processes p
    LEFT JOIN public.users u ON p.responsible_user_id = u.id
    WHERE p.company_id = get_user_company_id() AND p.deleted_at IS NULL
    GROUP BY u.name;
  END IF;
END;
$$;

-- 4. Client Growth
CREATE OR REPLACE FUNCTION public.get_bi_client_growth(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  month_year TEXT,
  new_clients BIGINT
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(created_at, 'YYYY-MM') as month_year,
    COUNT(*)::BIGINT
  FROM public.clients
  WHERE created_at BETWEEN p_start_date AND p_end_date
    AND company_id = get_user_company_id()
  GROUP BY month_year
  ORDER BY month_year;
END;
$$;

-- 5. Productivity (Tasks by Lawyer)
CREATE OR REPLACE FUNCTION public.get_bi_productivity_stats(p_start_date DATE, p_end_date DATE)
RETURNS TABLE (
  lawyer_name TEXT,
  tasks_completed BIGINT,
  tasks_pending BIGINT
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.name,
    COUNT(CASE WHEN t.status = 'done' THEN 1 END)::BIGINT,
    COUNT(CASE WHEN t.status != 'done' THEN 1 END)::BIGINT
  FROM public.users u
  LEFT JOIN public.tasks t ON u.id = t.responsible_user_id
  WHERE u.company_id = get_user_company_id()
    AND (t.created_at IS NULL OR t.created_at BETWEEN p_start_date AND p_end_date)
  GROUP BY u.name;
END;
$$;

-- 6. Revenue Breakdown (per client or area)
CREATE OR REPLACE FUNCTION public.get_bi_revenue_breakdown(p_type TEXT) -- 'client' or 'area'
RETURNS TABLE (
  label TEXT,
  value NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  IF p_type = 'client' THEN
    RETURN QUERY
    SELECT COALESCE(c.name, 'Geral'), SUM(ft.amount)
    FROM public.financial_transactions ft
    LEFT JOIN public.clients c ON ft.client_id = c.id
    WHERE ft.company_id = get_user_company_id() AND ft.type = 'income' AND ft.status = 'paid'
    GROUP BY c.name
    ORDER BY SUM(ft.amount) DESC
    LIMIT 10;
  ELSIF p_type = 'area' THEN
    RETURN QUERY
    SELECT COALESCE(p.area, 'Administrativo'), SUM(ft.amount)
    FROM public.financial_transactions ft
    LEFT JOIN public.processes p ON ft.process_id = p.id
    WHERE ft.company_id = get_user_company_id() AND ft.type = 'income' AND ft.status = 'paid'
    GROUP BY p.area
    ORDER BY SUM(ft.amount) DESC;
  END IF;
END;
$$;

-- Grants
GRANT EXECUTE ON FUNCTION public.get_bi_executive_summary TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_bi_financial_evolution TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_bi_processes_distribution TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_bi_client_growth TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_bi_productivity_stats TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_bi_revenue_breakdown TO authenticated;
