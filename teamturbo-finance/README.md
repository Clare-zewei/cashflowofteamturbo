# TeamTurbo Marketing Budget Intelligent Allocation System

A comprehensive SaaS marketing budget allocation system that uses three-category channel classification and real CAC data to provide intelligent budget allocation recommendations.

## 🚀 Features

### Core Functionality
- **Three-Category Channel Classification**: Direct Response, Relationship-Based, and Brand Investment channels
- **Real CAC Data Integration**: Uses actual customer acquisition costs for accurate projections
- **User-Customizable Configurations**: Flexible budget allocation with preset and custom options
- **Phased CAC Modeling**: Special handling for Content Marketing with building, growth, and mature phases
- **Intelligent Recommendations**: AI-powered optimization suggestions and risk analysis

### Channel Types Supported

#### 1. Direct Response Channels
- **Google Ads**: Multi-tier efficiency model ($400-$700+ CAC)
- **LinkedIn**: B2B focused with capacity limitations ($800-$1800 CAC)

#### 2. Relationship-Based Channels  
- **Customer Referral**: Setup costs with ongoing operational efficiency
- **Event/Trade Show**: High-value enterprise customer acquisition

#### 3. Brand Investment Channels
- **Content Marketing + SEO**: Phased effectiveness with long-term ROI

## 🛠 Technology Stack

- **Frontend**: React.js + Vite (Port 3030)
- **Backend**: Node.js + Express (Port 3031)  
- **Database**: PostgreSQL
- **Cache**: Redis
- **Deployment**: Docker Compose
- **Charts**: Recharts for data visualization

## 🐳 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose
- Ports 3030 and 3031 available

### One-Click Setup
```bash
# Clone and navigate to the project
cd teamturbo-finance

# Start all services
docker-compose up -d

# Verify services are running
curl http://localhost:3031/api/health
```

### Access Points
- **Frontend**: http://localhost:3030
- **Backend API**: http://localhost:3031
- **Health Check**: http://localhost:3031/api/health

## 📁 Project Structure

```
teamturbo-finance/
├── docker-compose.yml          # Multi-service Docker configuration
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChannelConfig/  # Channel configuration interface
│   │   │   ├── AllocationResult/  # Budget allocation display
│   │   │   ├── CACAnalysis/    # CAC analysis and recommendations
│   │   │   └── Dashboard/      # Budget input and preview
│   │   ├── services/           # API integration
│   │   └── styles/            # CSS styling
│   └── Dockerfile
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   ├── services/          # Business logic
│   │   │   └── allocationService.js  # Core allocation algorithm
│   │   ├── models/            # Data models
│   │   └── routes/            # API routes
│   └── Dockerfile
└── database/
    ├── init.sql               # Database schema and seed data
    └── migrations/            # Database changes
```

## 🎯 User Journey

### Step 1: Channel Configuration
1. Select from three channel categories
2. Choose specific channels and set budget percentages
3. Customize Content Marketing phases (optional)
4. Use quick templates or create custom allocation

### Step 2: Budget Setting
1. Input total marketing budget
2. Preview allocation across channels
3. View budget distribution and quick insights

### Step 3: Results & Analysis
1. Detailed allocation results with tier breakdowns
2. CAC efficiency analysis and timeline projections
3. Risk assessment and optimization recommendations

## 📊 API Endpoints

### Channel Management
- `GET /api/channels` - List all available channels
- `GET /api/channels/:id/configs` - Get channel tier configurations
- `GET /api/channels/content/phases` - Get content marketing phases

### Budget Allocation
- `POST /api/allocations/calculate` - Calculate budget allocation
```json
{
  "totalBudget": 50000,
  "configuration": {
    "Google Ads": {"percentage": 40},
    "LinkedIn": {"percentage": 20}, 
    "Content Marketing + SEO": {"percentage": 40}
  },
  "timeFrame": 12
}
```

### Configuration Management
- `GET /api/configurations` - List saved configurations
- `POST /api/configurations` - Save new configuration
- `PUT /api/configurations/:id` - Update configuration

## 🧮 Allocation Algorithm

### Core Logic
1. **Tier-based Allocation**: Each channel has efficiency tiers with different CAC ranges
2. **Budget Waterfall**: Fills highest efficiency tiers first, then moves to next tier
3. **Capacity Constraints**: Respects monthly acquisition limits for each channel
4. **Phased Calculation**: Special handling for Content Marketing's time-based effectiveness

### Example: Google Ads Allocation ($20,000)
- **High-efficiency tier**: $3,000 → 6 users @ $450 CAC
- **Medium-efficiency tier**: $4,000 → 6 users @ $600 CAC  
- **Low-efficiency tier**: $13,000 → 18 users @ $700 CAC
- **Total**: 30 users @ $630 weighted CAC

## 🔧 Development

### Local Development Setup
```bash
# Frontend
cd frontend
npm install
npm run dev

# Backend  
cd backend
npm install
npm run dev

# Database (if running locally)
psql -U postgres -d teamturbo_dev -f database/init.sql
```

### Environment Variables
```bash
# Frontend (.env)
VITE_API_URL=http://localhost:3031

# Backend
NODE_ENV=development
PORT=8080
DATABASE_URL=postgresql://postgres:teamturbo123@postgres:5432/teamturbo_dev
REDIS_URL=redis://redis:6379
```

### Testing the System
```bash
# Test health endpoint
curl http://localhost:3031/api/health

# Test allocation calculation
curl -X POST http://localhost:3031/api/allocations/calculate \
  -H "Content-Type: application/json" \
  -d '{"totalBudget": 50000, "configuration": {"Google Ads": {"percentage": 50}}, "timeFrame": 12}'

# View frontend
open http://localhost:3030
```

## 📈 Key Features Explained

### Multi-Tier Efficiency Modeling
Each channel has efficiency tiers that reflect real-world CAC scaling:
- **Google Ads**: Decreasing efficiency as budget increases
- **LinkedIn**: Limited B2B audience creates hard capacity caps
- **Content Marketing**: Time-based phases with improving efficiency

### Risk Diversification Analysis
- Channel concentration warnings
- Category balance recommendations  
- Timeline risk assessment
- CAC optimization suggestions

### Content Marketing Phased Model
- **Building Phase (1-6 months)**: High CAC ($1,500) due to setup costs
- **Growth Phase (7-12 months)**: Improving efficiency ($375 CAC)
- **Mature Phase (13+ months)**: Optimal performance ($250 CAC)

## 🚨 Validation Requirements

### Development Environment Verification
1. All four services start successfully
2. Database contains proper channel configurations
3. API endpoints return expected data structures
4. Frontend displays channel options and calculates allocations
5. CAC calculations are mathematically accurate

### Performance Standards
- Interface updates within 1 second
- Complex calculations complete within 3 seconds
- Database queries respond within 500ms
- Support for concurrent multi-user usage

## 🔍 Troubleshooting

### Common Issues
1. **Port conflicts**: Modify ports in docker-compose.yml if 3030/3031 are occupied
2. **Database connection**: Ensure PostgreSQL container is running
3. **Redis errors**: Check Redis container status and connection
4. **Frontend build errors**: Clear node_modules and reinstall dependencies

### Service Status Check
```bash
docker-compose ps
docker-compose logs backend
docker-compose logs frontend
```

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop and mobile
- **Interactive Charts**: Budget distribution and performance visualization  
- **Real-time Validation**: Instant feedback on configuration changes
- **Quick Templates**: Pre-built allocation strategies
- **Detailed Analytics**: CAC efficiency rankings and timeline analysis

## 🚀 Future Enhancements

- A/B testing for allocation strategies
- Machine learning-based CAC predictions
- Integration with actual marketing platforms
- Advanced attribution modeling
- Team collaboration features

## 📝 License

This project is built for TeamTurbo's marketing budget optimization needs.

---

**Note**: This system uses industry-standard CAC benchmarks and should be calibrated with your actual marketing performance data for optimal results.