# Tesla Stock Investment Advisor 🚀

A comprehensive decision support web application for Tesla stock investment analysis built with HTML, CSS, and JavaScript using Plotly.js for interactive visualizations.

## 📊 Overview

This application helps investors make informed decisions about Tesla stock investments through:
- Real-time statistical analysis
- Interactive data visualizations
- Risk assessment and recommendations
- Portfolio projection simulations

## 🎯 Features

### Business Context
- Clear problem statement on landing page
- Target audience identification (retail investors, portfolio managers, day traders)
- Decision support framework for buy/sell/hold recommendations

### Interactive Elements
✅ **Date Range Selector**: Analyze data from 30 days to all available historical data  
✅ **Investment Amount Slider**: Adjust investment from $1,000 to $100,000  
✅ **Risk Tolerance Selector**: Choose Conservative, Moderate, or Aggressive strategy  
✅ **Chart Type Toggles**: Switch between Price Trends, Volume Analysis, and Volatility charts

### Visualizations
✅ **Price Trend Charts**: Interactive Plotly charts with 7-day and 30-day moving averages  
✅ **Volume Analysis**: Color-coded trading volume bars (green = price up, red = price down)  
✅ **Volatility Dashboard**: 20-day rolling volatility with risk threshold indicators  
✅ **Investment Projection**: Portfolio value simulation based on your investment amount  
✅ **Confidence Gauge**: Visual risk assessment indicator (0-100%)  
✅ **Statistical Summary**: 6-card dashboard showing key metrics

### Decision Guidance
✅ **Smart Recommendations**: AI-driven buy/sell/hold decisions based on technical analysis  
✅ **Risk Level Indicators**: Clear Low/Medium/High risk badges  
✅ **Actionable Insights**: Specific trading advice (entry points, stop-losses, targets)  
✅ **Metric Explanations**: Clear descriptions of what each statistic means

### Professional Design
✅ **Modern UI**: Clean Tesla-inspired red and blue color scheme  
✅ **Mobile Responsive**: Works seamlessly on desktop, tablet, and mobile devices  
✅ **Professional Typography**: Inter font family for optimal readability  
✅ **Smooth Animations**: Hover effects and transitions for better UX

## 🚀 Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Visualization Library**: Plotly.js 2.26.0
- **Fonts**: Google Fonts (Inter)
- **Deployment**: Netlify
- **Version Control**: Git/GitHub

## 📁 Project Structure

```
Assignment 3/
├── index.html          # Main HTML structure
├── styles.css          # Professional CSS styling
├── app.js             # Application logic and data processing
├── README.md          # Project documentation
├── netlify.toml       # Netlify deployment configuration
└── ../TSLA.csv        # Tesla stock price data
```

## 🛠️ Installation & Local Development

1. **Clone the repository**
   ```bash
   cd "Data Wrangling/Assignment 3"
   ```

2. **Ensure TSLA.csv is in the parent directory**
   - The app expects the CSV file at `../TSLA.csv`

3. **Open with a local server**
   - Option 1: Use Python
     ```bash
     python3 -m http.server 8000
     ```
   - Option 2: Use VS Code Live Server extension
   - Option 3: Use any local development server

4. **Access the application**
   - Open browser to `http://localhost:8000`

## 📊 How to Use

1. **Configure Analysis Parameters**
   - Select your preferred analysis period (30-180 days or all data)
   - Adjust investment amount using the slider
   - Choose your risk tolerance level
   - Select chart type to display

2. **Run Analysis**
   - Click "Run Analysis" button
   - View personalized recommendation
   - Review statistical summary dashboard
   - Interact with visualizations

3. **Interpret Results**
   - **Recommendation Badge**: Shows buy/sell/hold decision
   - **Risk Level**: Indicates investment risk (Low/Medium/High)
   - **Insights**: Provides specific actionable advice
   - **Charts**: Hover over data points for detailed information
   - **Confidence Score**: Overall investment confidence (0-100%)

## 🌐 Deployment to Netlify

### Method 1: Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify init
netlify deploy --prod
```

### Method 2: GitHub + Netlify
1. Push code to GitHub repository
2. Go to [Netlify](https://www.netlify.com/)
3. Click "Add new site" → "Import an existing project"
4. Connect to GitHub and select your repository
5. Configure build settings (leave default for static site)
6. Click "Deploy site"

### Method 3: Drag & Drop
1. Go to [Netlify](https://app.netlify.com/drop)
2. Drag the Assignment 3 folder to the upload area
3. Wait for deployment to complete

**Note**: Ensure TSLA.csv is accessible from the deployed directory structure.

## 📈 Technical Implementation

### Data Analysis Features
- **Statistical Calculations**: Mean, volatility, price change percentage
- **Moving Averages**: 7-day and 30-day moving averages for trend analysis
- **Volatility Analysis**: Standard deviation-based risk assessment
- **Portfolio Simulation**: Real-time investment projection calculations

### Recommendation Algorithm
The app uses a multi-factor analysis approach:
1. **Trend Detection**: Compares current price vs. moving averages
2. **Volatility Assessment**: Calculates risk based on price standard deviation
3. **Risk Alignment**: Matches recommendations to user's risk tolerance
4. **Actionable Outputs**: Generates specific entry/exit points and targets

## 🎓 Assignment Requirements Met

✅ **Clear Business Context**: Problem statement visible on landing page  
✅ **Interactive Elements**: 4+ interactive controls (date range, slider, dropdown, toggles)  
✅ **Results Visualization**: 5+ chart types (price, volume, volatility, projection, gauge)  
✅ **Decision Guidance**: Clear recommendations with risk indicators and insights  
✅ **Professional Design**: Modern, mobile-responsive, consistent branding

## 📝 License

Educational project for Data Wrangling course.

## 👥 Author

Sarah Guzman - Data Wrangling Course Assignment 3

---

**⚠️ Disclaimer**: This application is for educational purposes only. It should not be used as the sole basis for investment decisions. Always consult with a qualified financial advisor before making investment choices.
