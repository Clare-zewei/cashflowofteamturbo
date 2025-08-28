-- Revenue forecasting configuration table
CREATE TABLE IF NOT EXISTS revenue_configurations (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    config_name VARCHAR(100),
    pricing_model VARCHAR(50) DEFAULT 'per_user', -- per_user, per_workspace
    price_tiers JSONB NOT NULL, -- [{"name": "Basic", "price": 29, "percentage": 40}, ...]
    trial_conversion_rate DECIMAL(5,4) DEFAULT 0.15,
    retention_rates JSONB DEFAULT '{"month_1": 0.85, "month_6": 0.75, "month_12": 0.70}',
    ltv_multipliers JSONB DEFAULT '{"Google Ads": 1.0, "LinkedIn": 1.5, "Content Marketing + SEO": 1.2, "Customer Referral": 1.35, "Event/Trade Show": 2.25}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Revenue forecasting results table
CREATE TABLE IF NOT EXISTS revenue_forecasts (
    id SERIAL PRIMARY KEY,
    allocation_result_id INTEGER REFERENCES allocation_results(id),
    revenue_config_id INTEGER REFERENCES revenue_configurations(id),
    month INTEGER NOT NULL,
    new_revenue DECIMAL(12, 2) DEFAULT 0,
    renewal_revenue DECIMAL(12, 2) DEFAULT 0,
    upgrade_revenue DECIMAL(12, 2) DEFAULT 0,
    churn_revenue DECIMAL(12, 2) DEFAULT 0,
    net_mrr_change DECIMAL(12, 2) DEFAULT 0,
    total_mrr DECIMAL(12, 2) DEFAULT 0,
    channel_contributions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Human resource cost configuration table
CREATE TABLE IF NOT EXISTS hr_configurations (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    config_name VARCHAR(100),
    current_team JSONB NOT NULL, -- [{"role": "Developer", "count": 3, "salary": 8000}, ...]
    benefits_rate DECIMAL(5,4) DEFAULT 0.35,
    expansion_triggers JSONB NOT NULL, -- [{"mrr_threshold": 50000, "role": "Sales Rep", "timing": "immediate"}, ...]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Operational cost configuration table
CREATE TABLE IF NOT EXISTS operational_configurations (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    config_name VARCHAR(100),
    fixed_costs JSONB NOT NULL, -- [{"category": "Legal", "monthly_cost": 2000}, ...]
    variable_costs JSONB NOT NULL, -- [{"category": "Cloud Infrastructure", "cost_per_user": 5, "tier_breakpoints": [...]}, ...]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Financial analysis results table
CREATE TABLE IF NOT EXISTS financial_analyses (
    id SERIAL PRIMARY KEY,
    revenue_forecast_id INTEGER REFERENCES revenue_forecasts(id),
    hr_config_id INTEGER REFERENCES hr_configurations(id),
    operational_config_id INTEGER REFERENCES operational_configurations(id),
    month INTEGER NOT NULL,
    total_revenue DECIMAL(12, 2) DEFAULT 0,
    marketing_costs DECIMAL(12, 2) DEFAULT 0,
    hr_costs DECIMAL(12, 2) DEFAULT 0,
    operational_costs DECIMAL(12, 2) DEFAULT 0,
    net_profit DECIMAL(12, 2) DEFAULT 0,
    cash_flow DECIMAL(12, 2) DEFAULT 0,
    cumulative_cash DECIMAL(12, 2) DEFAULT 0,
    metrics JSONB, -- Financial ratios, KPIs, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Company profile table for current financial state
CREATE TABLE IF NOT EXISTS company_profiles (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    company_name VARCHAR(200),
    current_mrr DECIMAL(12, 2) DEFAULT 0,
    current_customers INTEGER DEFAULT 0,
    current_cash DECIMAL(12, 2) DEFAULT 0,
    monthly_burn_rate DECIMAL(12, 2) DEFAULT 0,
    founded_date DATE,
    industry VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Smart alerts configuration table
CREATE TABLE IF NOT EXISTS alert_configurations (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    alert_type VARCHAR(50), -- 'content_phase', 'team_expansion', 'cash_flow'
    trigger_conditions JSONB NOT NULL,
    message_template TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default revenue configuration
INSERT INTO revenue_configurations (user_id, config_name, pricing_model, price_tiers, trial_conversion_rate, retention_rates, ltv_multipliers) VALUES
('default', 'Default SaaS Configuration', 'per_user', 
 '[{"name": "Basic", "price": 29, "percentage": 40}, {"name": "Pro", "price": 79, "percentage": 45}, {"name": "Enterprise", "price": 199, "percentage": 15}]',
 0.15,
 '{"month_1": 0.85, "month_6": 0.75, "month_12": 0.70, "month_24": 0.65}',
 '{"Google Ads": 1.0, "LinkedIn": 1.5, "Content Marketing + SEO": 1.2, "Customer Referral": 1.35, "Event/Trade Show": 2.25}'
);

-- Insert default HR configuration
INSERT INTO hr_configurations (user_id, config_name, current_team, benefits_rate, expansion_triggers) VALUES
('default', 'Default Team Structure', 
 '[{"role": "CTO", "count": 1, "salary": 15000}, {"role": "Senior Developer", "count": 2, "salary": 12000}, {"role": "Junior Developer", "count": 2, "salary": 8000}, {"role": "Designer", "count": 1, "salary": 7000}, {"role": "Marketing Manager", "count": 1, "salary": 9000}]',
 0.35,
 '[{"mrr_threshold": 50000, "role": "Sales Representative", "salary": 8000, "timing": "immediate"}, {"mrr_threshold": 100000, "role": "Marketing Specialist", "salary": 7000, "timing": "immediate"}, {"mrr_threshold": 200000, "role": "Customer Success Manager", "salary": 8500, "timing": "immediate"}]'
);

-- Insert default operational configuration
INSERT INTO operational_configurations (user_id, config_name, fixed_costs, variable_costs) VALUES
('default', 'Default Operations', 
 '[{"category": "Legal & Compliance", "monthly_cost": 2000}, {"category": "Insurance", "monthly_cost": 800}, {"category": "Accounting", "monthly_cost": 1500}, {"category": "Software Subscriptions", "monthly_cost": 3000}]',
 '[{"category": "Cloud Infrastructure", "cost_per_user": 5, "tier_breakpoints": [{"users": 1000, "cost_per_user": 4}, {"users": 5000, "cost_per_user": 3}]}, {"category": "Third-party Services", "cost_per_user": 2, "tier_breakpoints": []}]'
);

-- Insert default company profile
INSERT INTO company_profiles (user_id, company_name, current_mrr, current_customers, current_cash, monthly_burn_rate, founded_date, industry) VALUES
('default', 'TeamTurbo', 25000, 120, 500000, 45000, '2023-01-01', 'SaaS');

-- Insert default alert configurations
INSERT INTO alert_configurations (user_id, alert_type, trigger_conditions, message_template) VALUES
('default', 'content_phase', '{"month": 7}', 'Content marketing enters growth phase! Expected CAC improvement from $1500 to $375.'),
('default', 'content_phase', '{"month": 13}', 'Content marketing reaches maturity! Optimal CAC of $250 expected.'),
('default', 'team_expansion', '{"type": "mrr_threshold"}', 'MRR milestone reached! Consider expanding team: {role} recommended.'),
('default', 'cash_flow', '{"runway_months": 6}', 'Cash runway warning: {months} months remaining at current burn rate.');