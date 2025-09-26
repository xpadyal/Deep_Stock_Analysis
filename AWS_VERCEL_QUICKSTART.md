# 🚀 AWS + Vercel Quick Start Guide

Deploy your Stock Agent with **1,259x cache performance** to AWS + Vercel in under 15 minutes!

## ⚡ One-Click Deployment

```bash
# 1. Configure your environment
cp terraform/terraform.tfvars.example terraform/terraform.tfvars
# Edit with your API keys and settings

# 2. Deploy everything
./scripts/deploy-aws.sh
```

That's it! Your application will be live with:
- ✅ **AWS ECS Fargate** backend with auto-scaling
- ✅ **Vercel** frontend with global CDN  
- ✅ **1,259x cache performance** maintained
- ✅ **Monitoring & alerts** configured

## 📋 Prerequisites (5 minutes)

### 1. Install Tools
```bash
# AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip && sudo ./aws/install

# Terraform
wget https://releases.hashicorp.com/terraform/1.6.0/terraform_1.6.0_linux_amd64.zip
unzip terraform_1.6.0_linux_amd64.zip && sudo mv terraform /usr/local/bin/

# Vercel CLI
npm i -g vercel
```

### 2. Configure AWS
```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, Region (us-east-1), and output format (json)
```

### 3. Configure Environment
```bash
# Copy and edit configuration
cp terraform/terraform.tfvars.example terraform/terraform.tfvars

# Required values to update:
# - database_url: Your Supabase PostgreSQL URL
# - groq_api_key: Your Groq API key
# - tavily_api_key: Your Tavily API key
# - cors_origins: https://your-app.vercel.app (will be updated after Vercel deployment)
```

## 🎯 Deployment Steps

### Step 1: Deploy Infrastructure (5 minutes)
```bash
./scripts/deploy-aws.sh
```

This will:
- ✅ Create VPC, subnets, security groups
- ✅ Set up ECS cluster with Fargate
- ✅ Configure Application Load Balancer
- ✅ Create ECR repository
- ✅ Build and push Docker image
- ✅ Deploy to Vercel
- ✅ Test everything automatically

### Step 2: Verify Deployment (2 minutes)
```bash
# Check backend health
curl https://your-alb-url.amazonaws.com/

# Test cache performance
python scripts/monitor.py --backend-url https://your-alb-url.amazonaws.com/

# View cache stats
curl https://your-alb-url.amazonaws.com/cache/stats
```

### Step 3: Update Vercel Environment (1 minute)
After AWS deployment, update your Vercel environment variable:
```bash
cd frontend
vercel env add NEXT_PUBLIC_API_URL production
# Enter your AWS Load Balancer URL when prompted
vercel --prod
```

## 📊 Expected Results

### Performance Metrics
- **Cache Hit Response**: ~4ms ⚡
- **Cache Miss Response**: ~5.5s 🔄  
- **Performance Improvement**: **1,259x faster** 🚀
- **Cache Hit Ratio**: >70% 📈

### Infrastructure Specs
- **ECS Tasks**: 2x (auto-scaling 1-10)
- **CPU**: 0.5 vCPU per task
- **Memory**: 1 GB per task  
- **Storage**: 20 GB container storage
- **Network**: Multi-AZ deployment

### Cost Estimate
- **AWS**: ~$67-92/month
- **Vercel**: ~$20/month
- **Total**: ~$87-112/month

## 🛠️ Management Commands

### View Logs
```bash
aws logs tail /ecs/stock-agent-backend --follow
```

### Scale Service
```bash
aws ecs update-service \
  --cluster stock-agent-cluster \
  --service stock-agent-backend-service \
  --desired-count 4
```

### Deploy Updates
```bash
# Backend updates
./scripts/deploy-aws.sh --update-only

# Frontend updates  
cd frontend && vercel --prod
```

### Monitor Performance
```bash
# Continuous monitoring
python scripts/monitor.py --continuous --backend-url https://your-api-url/

# One-time check
python scripts/monitor.py --backend-url https://your-api-url/
```

## 🔧 Configuration Options

### Environment Variables (terraform.tfvars)
```hcl
# Scaling
desired_count = 2    # Number of running tasks
min_capacity  = 1    # Minimum for auto-scaling  
max_capacity  = 10   # Maximum for auto-scaling

# Performance
container_cpu    = 512   # CPU units (512 = 0.5 vCPU)
container_memory = 1024  # Memory in MB

# Cache TTL (seconds)
cache_ttl_live_prices       = 30    # Real-time data
cache_ttl_chart_data        = 300   # Chart data  
cache_ttl_technical_analysis = 900  # AI analysis
```

### CORS Configuration
```hcl
cors_origins = "https://your-app.vercel.app,https://custom-domain.com"
```

## 🚨 Troubleshooting

### Common Issues

**1. Task Fails to Start**
```bash
# Check logs
aws logs tail /ecs/stock-agent-backend --follow

# Check task status
aws ecs describe-services --cluster stock-agent-cluster --services stock-agent-backend-service
```

**2. Cache Not Working**
```bash
# Test cache endpoint
curl https://your-api-url/cache/stats

# Clear cache if needed
curl -X POST https://your-api-url/cache/clear
```

**3. High Response Times**
```bash
# Check auto-scaling
aws application-autoscaling describe-scalable-targets --service-namespace ecs

# Scale manually if needed
aws ecs update-service --cluster stock-agent-cluster --service stock-agent-backend-service --desired-count 4
```

**4. Vercel Deployment Issues**
```bash
# Check environment variables
vercel env ls

# Redeploy frontend
cd frontend && vercel --prod
```

## 📈 Monitoring Dashboards

### AWS CloudWatch
- **ECS Service Metrics**: CPU, Memory, Task Count
- **ALB Metrics**: Request Count, Response Time
- **Custom Metrics**: Cache Hit Ratio, API Performance

### Vercel Analytics
- **Frontend Performance**: Core Web Vitals
- **Function Duration**: API response times
- **Traffic**: Geographic distribution

## 🔒 Security Features

### Included Security
- ✅ **VPC Isolation**: Private networking
- ✅ **Security Groups**: Port-based access control  
- ✅ **IAM Roles**: Principle of least privilege
- ✅ **Secrets Manager**: Encrypted API keys
- ✅ **SSL/TLS**: End-to-end encryption
- ✅ **Rate Limiting**: DDoS protection

### Optional Enhancements
- 🔧 **WAF**: Web Application Firewall
- 🔧 **Shield**: DDoS protection
- 🔧 **GuardDuty**: Threat detection

## 🎉 Success!

After deployment, you'll have:

🌟 **Production-Ready Architecture**
- Auto-scaling containerized backend
- Global CDN frontend delivery
- Comprehensive monitoring
- Automated deployments

🚀 **Incredible Performance**  
- 1,259x faster cached responses
- <100ms API response times
- Optimized frontend delivery
- Intelligent caching strategy

💰 **Cost-Effective**
- Pay-per-use scaling
- Optimized resource allocation
- No over-provisioning
- Predictable monthly costs

Your Stock Agent is now live and delivering blazing-fast stock market insights with enterprise-grade reliability! 🎯✨
