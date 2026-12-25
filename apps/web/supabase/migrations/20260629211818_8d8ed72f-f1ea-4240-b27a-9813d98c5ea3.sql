
INSERT INTO public.core_subscription_plans (code, name, price_monthly, price_yearly, config, is_active) VALUES
('free', 'Free', 0, 0, '{"max_users":1,"vault_storage_gb":0.5,"ai_tokens_monthly":10000,"monthly_documents":2,"signatures_per_month":2}'::jsonb, true),
('starter', 'Starter', 97, 970, '{"max_users":3,"vault_storage_gb":2,"ai_tokens_monthly":50000,"monthly_documents":10,"signatures_per_month":10}'::jsonb, true),
('pro', 'Pro', 297, 2970, '{"max_users":10,"vault_storage_gb":10,"ai_tokens_monthly":200000,"monthly_documents":50,"signatures_per_month":50}'::jsonb, true),
('business', 'Business', 697, 6970, '{"max_users":30,"vault_storage_gb":50,"ai_tokens_monthly":1000000,"monthly_documents":200,"signatures_per_month":200}'::jsonb, true),
('enterprise', 'Enterprise', 1997, 19970, '{"max_users":999,"vault_storage_gb":500,"ai_tokens_monthly":10000000,"monthly_documents":999999,"signatures_per_month":999999}'::jsonb, true)
ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, price_monthly=EXCLUDED.price_monthly, price_yearly=EXCLUDED.price_yearly, config=EXCLUDED.config, is_active=true;
