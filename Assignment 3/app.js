// Global variables
let stockData = [];
let currentChartType = 'price';

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    loadCSVData();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Investment amount slider
    const investmentSlider = document.getElementById('investmentAmount');
    const amountValue = document.getElementById('amountValue');
    investmentSlider.addEventListener('input', function() {
        amountValue.textContent = parseInt(this.value).toLocaleString();
    });

    // Chart type toggle buttons
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            toggleButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentChartType = this.dataset.chart;
        });
    });

    // Analyze button
    document.getElementById('analyzeBtn').addEventListener('click', runAnalysis);
}

// Load CSV data
async function loadCSVData() {
    try {
        const response = await fetch('TSLA.csv');
        const csvText = await response.text();
        parseCSV(csvText);
    } catch (error) {
        console.error('Error loading CSV:', error);
        alert('Error loading data. Please ensure TSLA.csv is in the current directory.');
    }
}

// Parse CSV data
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    
    stockData = lines.slice(1).map(line => {
        const values = line.split(',');
        return {
            date: new Date(values[0]),
            open: parseFloat(values[1]),
            high: parseFloat(values[2]),
            low: parseFloat(values[3]),
            close: parseFloat(values[4]),
            adjClose: parseFloat(values[5]),
            volume: parseInt(values[6])
        };
    }).filter(row => !isNaN(row.close)); // Filter out any invalid rows
    
    // Sort by date
    stockData.sort((a, b) => a.date - b.date);
}

// Filter data based on selected date range
function filterDataByRange(days) {
    if (days === 'all') return stockData;
    
    const today = new Date(stockData[stockData.length - 1].date);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    return stockData.filter(d => d.date >= startDate);
}

// Calculate statistics
function calculateStatistics(data) {
    const closes = data.map(d => d.close);
    const volumes = data.map(d => d.volume);
    
    const currentPrice = closes[closes.length - 1];
    const firstPrice = closes[0];
    const avgPrice = closes.reduce((a, b) => a + b, 0) / closes.length;
    const minPrice = Math.min(...closes);
    const maxPrice = Math.max(...closes);
    const priceChange = ((currentPrice - firstPrice) / firstPrice) * 100;
    
    // Calculate volatility (standard deviation)
    const mean = avgPrice;
    const squaredDiffs = closes.map(price => Math.pow(price - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / closes.length;
    const volatility = (Math.sqrt(variance) / mean) * 100;
    
    // Calculate daily returns
    const dailyReturns = [];
    for (let i = 1; i < closes.length; i++) {
        dailyReturns.push(((closes[i] - closes[i-1]) / closes[i-1]) * 100);
    }
    
    const avgDailyReturn = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
    
    // Calculate moving averages
    const ma7 = calculateMovingAverage(closes, 7);
    const ma30 = calculateMovingAverage(closes, 30);
    
    return {
        currentPrice,
        avgPrice,
        minPrice,
        maxPrice,
        priceChange,
        volatility,
        avgDailyReturn,
        ma7: ma7[ma7.length - 1],
        ma30: ma30[ma30.length - 1],
        totalVolume: volumes.reduce((a, b) => a + b, 0)
    };
}

// Calculate moving average
function calculateMovingAverage(data, period) {
    const result = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            result.push(null);
        } else {
            const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
            result.push(sum / period);
        }
    }
    return result;
}

// Generate recommendation based on analysis
function generateRecommendation(stats, riskTolerance, investmentAmount) {
    let recommendation = '';
    let recommendationEmoji = '';
    let riskLevel = '';
    let insights = [];
    
    const { currentPrice, avgPrice, priceChange, volatility, avgDailyReturn, ma7, ma30 } = stats;
    
    // Determine trend
    const isBullish = currentPrice > avgPrice && ma7 > ma30;
    const isBearish = currentPrice < avgPrice && ma7 < ma30;
    
    // Risk assessment based on volatility
    if (volatility < 5) {
        riskLevel = 'LOW';
    } else if (volatility < 10) {
        riskLevel = 'MEDIUM';
    } else {
        riskLevel = 'HIGH';
    }
    
    // Generate recommendation based on conditions
    if (isBullish && riskTolerance === 'aggressive') {
        recommendation = 'STRONG BUY';
        recommendationEmoji = '🚀';
        insights.push(`Tesla shows strong bullish momentum with price above the ${avgPrice.toFixed(2)} average`);
        insights.push(`7-day MA ($${ma7.toFixed(2)}) is above 30-day MA ($${ma30?.toFixed(2) || 'N/A'}), indicating upward trend`);
        insights.push(`Consider investing $${investmentAmount.toLocaleString()} for potential ${Math.abs(avgDailyReturn * 30).toFixed(1)}% monthly return`);
        insights.push(`Set stop-loss at $${(currentPrice * 0.93).toFixed(2)} (7% below current price)`);
    } else if (isBullish && riskTolerance !== 'conservative') {
        recommendation = 'BUY';
        recommendationEmoji = '📈';
        insights.push(`Positive trend detected with ${priceChange.toFixed(2)}% gain in selected period`);
        insights.push(`Current price ($${currentPrice.toFixed(2)}) suggests good entry point`);
        insights.push(`Recommended investment: 60-80% of planned amount ($${(investmentAmount * 0.7).toLocaleString()})`);
        insights.push(`Monitor daily and set target at $${(currentPrice * 1.10).toFixed(2)} (+10%)`);
    } else if (isBearish && riskTolerance === 'conservative') {
        recommendation = 'SELL / AVOID';
        recommendationEmoji = '⛔';
        insights.push(`Bearish indicators detected - price below average by ${Math.abs(priceChange).toFixed(2)}%`);
        insights.push(`High volatility (${volatility.toFixed(2)}%) increases investment risk`);
        insights.push(`If holding: Consider selling to minimize losses`);
        insights.push(`If buying: Wait for price stabilization around $${(currentPrice * 0.95).toFixed(2)}`);
    } else if (volatility > 10) {
        recommendation = 'HOLD / WAIT';
        recommendationEmoji = '⏸️';
        insights.push(`High volatility (${volatility.toFixed(2)}%) detected - market is unstable`);
        insights.push(`Current holders should maintain positions and avoid panic selling`);
        insights.push(`New investors should wait for volatility to decrease below 8%`);
        insights.push(`Consider dollar-cost averaging strategy - invest ${(investmentAmount / 4).toLocaleString()} weekly over 4 weeks`);
    } else {
        recommendation = 'HOLD';
        recommendationEmoji = '✋';
        insights.push(`Market showing neutral signals - no clear trend direction`);
        insights.push(`Current price ($${currentPrice.toFixed(2)}) is near average ($${avgPrice.toFixed(2)})`);
        insights.push(`Maintain current positions and monitor for breakout above $${(avgPrice * 1.05).toFixed(2)}`);
        insights.push(`Set alerts for significant price movements (±5%)`);
    }
    
    // Add risk-specific insights
    if (riskLevel === 'HIGH') {
        insights.push(`⚠️ WARNING: High risk investment - only allocate funds you can afford to lose`);
    }
    
    return {
        recommendation,
        recommendationEmoji,
        riskLevel,
        insights,
        description: generateDescription(recommendation, stats)
    };
}

// Generate recommendation description
function generateDescription(recommendation, stats) {
    const descriptions = {
        'STRONG BUY': `Based on comprehensive analysis, Tesla stock demonstrates exceptional momentum with strong bullish indicators. The current market conditions align well with aggressive investment strategies. The stock has shown a ${stats.priceChange.toFixed(2)}% return in the selected period with positive daily momentum.`,
        'BUY': `Tesla stock presents a favorable investment opportunity with positive trend indicators. The technical analysis suggests upward momentum, making it suitable for moderate to aggressive investors. Consider this as a strategic entry point with proper risk management.`,
        'HOLD': `The current market conditions suggest maintaining existing positions. While there's no immediate cause for concern, the lack of strong directional indicators makes this an optimal time to monitor rather than increase exposure.`,
        'HOLD / WAIT': `Market volatility is elevated, creating uncertainty in short-term price movements. This is an ideal time for patience. Current holders should maintain their positions, while prospective investors should wait for more stable conditions before entering.`,
        'SELL / AVOID': `The technical indicators and market conditions suggest caution. Current data shows bearish trends that may result in further downside. Conservative investors should consider reducing exposure or waiting for better entry points.`
    };
    
    return descriptions[recommendation] || 'Analysis complete. Please review the metrics and insights below.';
}

// Run analysis
function runAnalysis() {
    const dateRange = document.getElementById('dateRange').value;
    const investmentAmount = parseInt(document.getElementById('investmentAmount').value);
    const riskTolerance = document.getElementById('riskTolerance').value;
    
    // Filter data
    const filteredData = filterDataByRange(dateRange);
    
    if (filteredData.length === 0) {
        alert('No data available for selected range');
        return;
    }
    
    // Calculate statistics
    const stats = calculateStatistics(filteredData);
    
    // Generate recommendation
    const recInfo = generateRecommendation(stats, riskTolerance, investmentAmount);
    
    // Update UI
    updateStatistics(stats);
    updateRecommendation(recInfo);
    createVisualizations(filteredData, stats, investmentAmount);
    
    // Show sections
    document.getElementById('recommendationSection').style.display = 'block';
    document.getElementById('statsSection').style.display = 'block';
    document.getElementById('visualizationSection').style.display = 'block';
    
    // Smooth scroll to results
    document.getElementById('recommendationSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Update statistics display
function updateStatistics(stats) {
    document.getElementById('currentPrice').textContent = `$${stats.currentPrice.toFixed(2)}`;
    document.getElementById('avgPrice').textContent = `$${stats.avgPrice.toFixed(2)}`;
    
    const changeElement = document.getElementById('priceChange');
    const changeValue = stats.priceChange;
    changeElement.textContent = `${changeValue >= 0 ? '+' : ''}${changeValue.toFixed(2)}%`;
    changeElement.style.color = changeValue >= 0 ? '#22c55e' : '#ef4444';
    
    document.getElementById('volatility').textContent = `${stats.volatility.toFixed(2)}%`;
    document.getElementById('minPrice').textContent = `$${stats.minPrice.toFixed(2)}`;
    document.getElementById('maxPrice').textContent = `$${stats.maxPrice.toFixed(2)}`;
}

// Update recommendation display
function updateRecommendation(recInfo) {
    document.getElementById('recommendationBadge').textContent = recInfo.recommendationEmoji;
    document.getElementById('recommendationTitle').textContent = recInfo.recommendation;
    document.getElementById('recommendationText').textContent = recInfo.description;
    
    const riskBadge = document.getElementById('riskBadge');
    riskBadge.textContent = recInfo.riskLevel;
    riskBadge.className = 'risk-badge ' + recInfo.riskLevel.toLowerCase();
    
    const insightsList = document.getElementById('insightsList');
    insightsList.innerHTML = recInfo.insights.map(insight => `<li>${insight}</li>`).join('');
}

// Create visualizations
function createVisualizations(data, stats, investmentAmount) {
    const dates = data.map(d => d.date.toISOString().split('T')[0]);
    const closes = data.map(d => d.close);
    const volumes = data.map(d => d.volume);
    const highs = data.map(d => d.high);
    const lows = data.map(d => d.low);
    
    // Main chart based on current selection
    if (currentChartType === 'price') {
        createPriceChart(dates, closes, highs, lows, data);
    } else if (currentChartType === 'volume') {
        createVolumeChart(dates, volumes, closes);
    } else if (currentChartType === 'volatility') {
        createVolatilityChart(data);
    }
    
    // Secondary chart - Investment projection
    createInvestmentProjection(dates, closes, investmentAmount);
    
    // Confidence gauge
    createConfidenceGauge(stats);
}

// Create price trend chart
function createPriceChart(dates, closes, highs, lows, data) {
    const ma7 = calculateMovingAverage(closes, 7);
    const ma30 = calculateMovingAverage(closes, 30);
    
    const trace1 = {
        x: dates,
        y: closes,
        type: 'scatter',
        mode: 'lines',
        name: 'Close Price',
        line: { color: '#e82127', width: 2.5 }
    };
    
    const trace2 = {
        x: dates,
        y: ma7,
        type: 'scatter',
        mode: 'lines',
        name: '7-Day MA',
        line: { color: '#00a4e4', width: 2, dash: 'dot' }
    };
    
    const trace3 = {
        x: dates,
        y: ma30,
        type: 'scatter',
        mode: 'lines',
        name: '30-Day MA',
        line: { color: '#22c55e', width: 2, dash: 'dash' }
    };
    
    const layout = {
        title: 'Tesla Stock Price Trends with Moving Averages',
        xaxis: { title: 'Date' },
        yaxis: { title: 'Price ($)' },
        hovermode: 'x unified',
        showlegend: true,
        height: 450
    };
    
    Plotly.newPlot('mainChart', [trace1, trace2, trace3], layout, { responsive: true });
}

// Create volume chart
function createVolumeChart(dates, volumes, closes) {
    const colors = closes.map((close, i) => {
        if (i === 0) return '#64748b';
        return close > closes[i-1] ? '#22c55e' : '#ef4444';
    });
    
    const trace = {
        x: dates,
        y: volumes,
        type: 'bar',
        name: 'Volume',
        marker: { color: colors }
    };
    
    const layout = {
        title: 'Trading Volume Analysis (Color: Green = Price Up, Red = Price Down)',
        xaxis: { title: 'Date' },
        yaxis: { title: 'Volume' },
        height: 450
    };
    
    Plotly.newPlot('mainChart', [trace], layout, { responsive: true });
}

// Create volatility chart
function createVolatilityChart(data) {
    const dates = data.map(d => d.date.toISOString().split('T')[0]);
    const closes = data.map(d => d.close);
    
    // Calculate rolling volatility (20-day window)
    const volatilities = [];
    const volatilityDates = [];
    
    for (let i = 19; i < closes.length; i++) {
        const window = closes.slice(i - 19, i + 1);
        const mean = window.reduce((a, b) => a + b, 0) / window.length;
        const squaredDiffs = window.map(price => Math.pow(price - mean, 2));
        const variance = squaredDiffs.reduce((a, b) => a + b, 0) / window.length;
        const volatility = (Math.sqrt(variance) / mean) * 100;
        
        volatilities.push(volatility);
        volatilityDates.push(dates[i]);
    }
    
    const trace = {
        x: volatilityDates,
        y: volatilities,
        type: 'scatter',
        mode: 'lines',
        fill: 'tozeroy',
        name: 'Volatility',
        line: { color: '#f59e0b', width: 2 }
    };
    
    const layout = {
        title: '20-Day Rolling Volatility (%)',
        xaxis: { title: 'Date' },
        yaxis: { title: 'Volatility (%)' },
        height: 450,
        shapes: [
            {
                type: 'line',
                x0: volatilityDates[0],
                x1: volatilityDates[volatilityDates.length - 1],
                y0: 10,
                y1: 10,
                line: { color: '#ef4444', width: 2, dash: 'dash' }
            }
        ],
        annotations: [
            {
                x: volatilityDates[Math.floor(volatilityDates.length / 2)],
                y: 10,
                text: 'High Risk Threshold',
                showarrow: false,
                yshift: 10
            }
        ]
    };
    
    Plotly.newPlot('mainChart', [trace], layout, { responsive: true });
}

// Create investment projection chart
function createInvestmentProjection(dates, closes, investmentAmount) {
    const firstPrice = closes[0];
    const shares = investmentAmount / firstPrice;
    const portfolioValues = closes.map(price => shares * price);
    const returns = portfolioValues.map(val => ((val - investmentAmount) / investmentAmount) * 100);
    
    const trace1 = {
        x: dates,
        y: portfolioValues,
        type: 'scatter',
        mode: 'lines',
        name: 'Portfolio Value',
        fill: 'tozeroy',
        line: { color: '#e82127', width: 2.5 }
    };
    
    const trace2 = {
        x: dates,
        y: Array(dates.length).fill(investmentAmount),
        type: 'scatter',
        mode: 'lines',
        name: 'Initial Investment',
        line: { color: '#64748b', width: 2, dash: 'dash' }
    };
    
    const layout = {
        title: `Investment Projection: $${investmentAmount.toLocaleString()} Initial Investment (${shares.toFixed(2)} shares)`,
        xaxis: { title: 'Date' },
        yaxis: { title: 'Portfolio Value ($)' },
        hovermode: 'x unified',
        showlegend: true,
        height: 450,
        annotations: [
            {
                x: dates[dates.length - 1],
                y: portfolioValues[portfolioValues.length - 1],
                text: `Current: $${portfolioValues[portfolioValues.length - 1].toLocaleString('en-US', {maximumFractionDigits: 0})}<br>${returns[returns.length - 1] >= 0 ? '+' : ''}${returns[returns.length - 1].toFixed(2)}%`,
                showarrow: true,
                arrowhead: 2,
                ax: -60,
                ay: -40,
                bgcolor: returns[returns.length - 1] >= 0 ? '#dcfce7' : '#fee2e2',
                bordercolor: returns[returns.length - 1] >= 0 ? '#22c55e' : '#ef4444'
            }
        ]
    };
    
    Plotly.newPlot('secondaryChart', [trace1, trace2], layout, { responsive: true });
}

// Create confidence gauge
function createConfidenceGauge(stats) {
    // Calculate confidence score (0-100)
    let confidence = 50; // Base confidence
    
    // Adjust based on price change
    if (stats.priceChange > 0) {
        confidence += Math.min(stats.priceChange, 20);
    } else {
        confidence += Math.max(stats.priceChange, -20);
    }
    
    // Adjust based on volatility (lower is better)
    if (stats.volatility < 5) {
        confidence += 15;
    } else if (stats.volatility < 10) {
        confidence += 5;
    } else {
        confidence -= 15;
    }
    
    // Adjust based on trend
    if (stats.currentPrice > stats.avgPrice) {
        confidence += 10;
    } else {
        confidence -= 10;
    }
    
    // Clamp between 0 and 100
    confidence = Math.max(0, Math.min(100, confidence));
    
    const data = [{
        domain: { x: [0, 1], y: [0, 1] },
        value: confidence,
        title: { text: `${confidence.toFixed(0)}%` },
        type: 'indicator',
        mode: 'gauge+number',
        gauge: {
            axis: { range: [null, 100] },
            bar: { color: confidence >= 70 ? '#22c55e' : confidence >= 40 ? '#f59e0b' : '#ef4444' },
            steps: [
                { range: [0, 40], color: '#fee2e2' },
                { range: [40, 70], color: '#fef3c7' },
                { range: [70, 100], color: '#dcfce7' }
            ],
            threshold: {
                line: { color: '#e82127', width: 4 },
                thickness: 0.75,
                value: confidence
            }
        }
    }];
    
    const layout = {
        height: 300,
        margin: { t: 0, b: 0 }
    };
    
    Plotly.newPlot('confidenceGauge', data, layout, { responsive: true });
}
