-- 1. Financial Categories
CREATE TABLE public.financial_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(company_id, name, type)
);

-- 2. Enhance Financial Transactions
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.financial_categories(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS payment_method TEXT; -- 'pix', 'boleto', 'transfer', 'card', 'cash'
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending'; -- 'pending', 'paid', 'overdue', 'cancelled'
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS contract_id UUID REFERENCES public.contracts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS fee_id UUID REFERENCES public.process_fees(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS recurring BOOLEAN DEFAULT false;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS installment_number INTEGER;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS total_installments INTEGER;

-- 3. Installments Grouping (Optional but useful for enterprise)
CREATE TABLE public.financial_installment_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    total_amount DECIMAL(15, 2) NOT NULL,
    installments_count INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES public.financial_installment_plans(id) ON DELETE SET NULL;

-- 4. Balance Update Trigger
CREATE OR REPLACE FUNCTION public.fn_update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- Only update if status is 'paid'
    IF (TG_OP = 'INSERT' AND NEW.status = 'paid') THEN
        IF (NEW.type = 'income') THEN
            UPDATE public.financial_accounts SET balance = balance + NEW.amount WHERE id = NEW.account_id;
        ELSE
            UPDATE public.financial_accounts SET balance = balance - NEW.amount WHERE id = NEW.account_id;
        END IF;
    ELSIF (TG_OP = 'UPDATE') THEN
        -- Handle status change from pending to paid
        IF (OLD.status <> 'paid' AND NEW.status = 'paid') THEN
            IF (NEW.type = 'income') THEN
                UPDATE public.financial_accounts SET balance = balance + NEW.amount WHERE id = NEW.account_id;
            ELSE
                UPDATE public.financial_accounts SET balance = balance - NEW.amount WHERE id = NEW.account_id;
            END IF;
        -- Handle status change from paid to cancelled/pending
        ELSIF (OLD.status = 'paid' AND NEW.status <> 'paid') THEN
            IF (OLD.type = 'income') THEN
                UPDATE public.financial_accounts SET balance = balance - OLD.amount WHERE id = OLD.account_id;
            ELSE
                UPDATE public.financial_accounts SET balance = balance + OLD.amount WHERE id = OLD.account_id;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER tr_update_account_balance
AFTER INSERT OR UPDATE ON public.financial_transactions
FOR EACH ROW EXECUTE FUNCTION public.fn_update_account_balance();

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.financial_categories TO authenticated;
GRANT ALL ON public.financial_categories TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.financial_installment_plans TO authenticated;
GRANT ALL ON public.financial_installment_plans TO service_role;

-- RLS
ALTER TABLE public.financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_installment_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation financial_categories" ON public.financial_categories 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

CREATE POLICY "Tenant isolation financial_installment_plans" ON public.financial_installment_plans 
FOR ALL TO authenticated USING (company_id = public.get_user_company_id()) WITH CHECK (company_id = public.get_user_company_id());

-- INDEXES
CREATE INDEX idx_transactions_account_id ON public.financial_transactions(account_id);
CREATE INDEX idx_transactions_status ON public.financial_transactions(status);
CREATE INDEX idx_transactions_date ON public.financial_transactions(transaction_date);
