-- Create channel types table
CREATE TABLE IF NOT EXISTS channel_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    characteristics TEXT,
    acquisition_time VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create channel configurations table
CREATE TABLE IF NOT EXISTS channel_configs (
    id SERIAL PRIMARY KEY,
    channel_type_id INTEGER REFERENCES channel_types(id),
    tier_name VARCHAR(50),
    budget_min DECIMAL(10, 2),
    budget_max DECIMAL(10, 2),
    cac_min DECIMAL(10, 2),
    cac_max DECIMAL(10, 2),
    monthly_capacity_min INTEGER,
    monthly_capacity_max INTEGER,
    setup_cost DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create content marketing phases table
CREATE TABLE IF NOT EXISTS content_phases (
    id SERIAL PRIMARY KEY,
    phase_name VARCHAR(50) NOT NULL,
    month_start INTEGER NOT NULL,
    month_end INTEGER,
    preset_cac DECIMAL(10, 2) NOT NULL,
    preset_users_per_month INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user configurations table
CREATE TABLE IF NOT EXISTS user_configurations (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(100),
    config_name VARCHAR(100),
    total_budget DECIMAL(10, 2),
    config_data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create allocation results table
CREATE TABLE IF NOT EXISTS allocation_results (
    id SERIAL PRIMARY KEY,
    configuration_id INTEGER REFERENCES user_configurations(id),
    channel_type_id INTEGER REFERENCES channel_types(id),
    allocated_budget DECIMAL(10, 2),
    expected_users INTEGER,
    calculated_cac DECIMAL(10, 2),
    tier_details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert initial channel types
INSERT INTO channel_types (name, category, characteristics, acquisition_time) VALUES
('Google Ads', 'direct_response', 'Immediate results after budget investment, high predictability', '1-7 days'),
('LinkedIn', 'direct_response', 'B2B focused, limited audience, efficiency drops significantly above $8,000', '3-14 days'),
('Customer Referral', 'relationship', 'Requires relationship building, includes setup costs', '2-month setup, then continuous'),
('Event/Trade Show', 'relationship', 'High-quality enterprise customers, higher LTV', 'Per event basis'),
('Content Marketing + SEO', 'brand_investment', 'High upfront investment, delayed but high long-term ROI', 'Phased effectiveness over 12+ months');

-- Insert Google Ads configurations
INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'high-efficiency', 3000, 6000, 400, 500, 12, 15
FROM channel_types WHERE name = 'Google Ads';

INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'medium-efficiency', 6000, 10000, 500, 700, 10, 12
FROM channel_types WHERE name = 'Google Ads';

INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'low-efficiency', 10000, NULL, 700, NULL, NULL, NULL
FROM channel_types WHERE name = 'Google Ads';

-- Insert LinkedIn configurations
INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'high-efficiency', 2000, 4000, 800, 1200, 4, 6
FROM channel_types WHERE name = 'LinkedIn';

INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'medium-efficiency', 4000, 8000, 1200, 1800, 3, 4
FROM channel_types WHERE name = 'LinkedIn';

-- Insert Customer Referral configuration
INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max, setup_cost)
SELECT id, 'standard', 750, 1200, 150, 150, 5, 8, 2000
FROM channel_types WHERE name = 'Customer Referral';

-- Insert Event/Trade Show configuration
INSERT INTO channel_configs (channel_type_id, tier_name, budget_min, budget_max, cac_min, cac_max, monthly_capacity_min, monthly_capacity_max)
SELECT id, 'standard', 8000, 15000, 1500, 3000, 3, 6
FROM channel_types WHERE name = 'Event/Trade Show';

-- Insert Content Marketing phases
INSERT INTO content_phases (phase_name, month_start, month_end, preset_cac, preset_users_per_month, description) VALUES
('Building Phase', 1, 6, 1500, 3, 'Includes $25,000 setup investment amortization'),
('Growth Phase', 7, 12, 375, 8, 'Setup investment returns start showing'),
('Mature Phase', 13, NULL, 250, 12, 'Content and SEO weight accumulation, optimal efficiency');