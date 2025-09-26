"""
Helper functions for enhanced technical analysis
"""

def analyze_comprehensive(current_price, change_percent, rsi, macd, macd_signal, 
                         sma_20, sma_50, bb_upper, bb_lower, total_return, 
                         volatility, volume):
    """
    Comprehensive analysis function that considers multiple technical factors
    """
    # Initialize scores for different factors
    bullish_score = 0
    bearish_score = 0
    
    # 1. Price Action Analysis
    if current_price > sma_20 > sma_50:
        bullish_score += 2  # Strong bullish trend
    elif current_price > sma_20:
        bullish_score += 1  # Moderate bullish
    elif current_price < sma_20 < sma_50:
        bearish_score += 2  # Strong bearish trend
    elif current_price < sma_20:
        bearish_score += 1  # Moderate bearish
    
    # 2. RSI Analysis
    if rsi < 30:
        bullish_score += 2  # Oversold - potential reversal
    elif rsi < 40:
        bullish_score += 1
    elif rsi > 70:
        bearish_score += 2  # Overbought - potential reversal
    elif rsi > 60:
        bearish_score += 1
    
    # 3. MACD Analysis
    if macd > macd_signal and macd > 0:
        bullish_score += 2  # Strong bullish momentum
    elif macd > macd_signal:
        bullish_score += 1  # Moderate bullish momentum
    elif macd < macd_signal and macd < 0:
        bearish_score += 2  # Strong bearish momentum
    elif macd < macd_signal:
        bearish_score += 1  # Moderate bearish momentum
    
    # 4. Bollinger Bands Analysis
    if current_price < bb_lower:
        bullish_score += 1  # Below lower band - potential bounce
    elif current_price > bb_upper:
        bearish_score += 1  # Above upper band - potential pullback
    
    # 5. Performance Analysis
    if total_return > 5:
        bullish_score += 1
    elif total_return < -5:
        bearish_score += 1
    
    # 6. Volatility Analysis (for risk assessment)
    if volatility > 30:
        risk_level = "HIGH"
    elif volatility > 15:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"
    
    # 7. Determine recommendation based on scores
    net_score = bullish_score - bearish_score
    
    if net_score >= 3:
        recommendation = "BUY"
        confidence_level = "HIGH"
        price_target = current_price * 1.08  # 8% target
    elif net_score >= 1:
        recommendation = "BUY"
        confidence_level = "MEDIUM"
        price_target = current_price * 1.05  # 5% target
    elif net_score <= -3:
        recommendation = "SELL"
        confidence_level = "HIGH"
        price_target = current_price * 0.92  # 8% downside
    elif net_score <= -1:
        recommendation = "SELL"
        confidence_level = "MEDIUM"
        price_target = current_price * 0.95  # 5% downside
    else:
        recommendation = "HOLD"
        confidence_level = "MEDIUM"
        price_target = current_price * 1.02  # 2% target
    
    return recommendation, confidence_level, price_target, risk_level

def get_price_action_analysis(current_price, sma_20, sma_50, bb_upper, bb_lower):
    """Get detailed price action analysis text"""
    # Calculate distances from moving averages
    sma_20_dist = ((current_price - sma_20) / sma_20) * 100 if sma_20 > 0 else 0
    sma_50_dist = ((current_price - sma_50) / sma_50) * 100 if sma_50 > 0 else 0
    
    # Calculate Bollinger Band position
    bb_position = "neutral"
    if current_price > bb_upper:
        bb_position = "above upper band (overbought)"
    elif current_price < bb_lower:
        bb_position = "below lower band (oversold)"
    elif current_price > (bb_upper + bb_lower) / 2:
        bb_position = "above middle band"
    else:
        bb_position = "below middle band"
    
    if current_price > sma_20 > sma_50:
        return f"Strong bullish trend with price ${current_price:.2f} above both moving averages (20-day: ${sma_20:.2f}, 50-day: ${sma_50:.2f}). Price is {bb_position} in Bollinger Bands (${bb_lower:.2f} - ${bb_upper:.2f}). This suggests continued upward momentum with strong support levels."
    elif current_price > sma_20:
        return f"Price ${current_price:.2f} above 20-day SMA (${sma_20:.2f}) but near 50-day SMA (${sma_50:.2f}), showing short-term bullish momentum. Positioned {bb_position} in Bollinger Bands. Watch for potential resistance at ${bb_upper:.2f} or support at ${sma_50:.2f}."
    elif current_price < sma_20 < sma_50:
        return f"Strong bearish trend with price ${current_price:.2f} below both moving averages (20-day: ${sma_20:.2f}, 50-day: ${sma_50:.2f}). Price is {bb_position} in Bollinger Bands. This indicates sustained selling pressure with potential support at ${bb_lower:.2f}."
    elif current_price < sma_20:
        return f"Price ${current_price:.2f} below 20-day SMA (${sma_20:.2f}), showing short-term bearish pressure. Positioned {bb_position} in Bollinger Bands. Monitor for potential bounce at ${bb_lower:.2f} or further decline toward ${sma_50:.2f}."
    else:
        return f"Mixed signals with price ${current_price:.2f} near moving averages (20-day: ${sma_20:.2f}, 50-day: ${sma_50:.2f}). Price is {bb_position} in Bollinger Bands (${bb_lower:.2f} - ${bb_upper:.2f}). This suggests consolidation phase - watch for breakout above ${bb_upper:.2f} or breakdown below ${bb_lower:.2f}."

def get_rsi_analysis(rsi):
    """Get detailed RSI analysis text"""
    if rsi > 70:
        return f"RSI at {rsi:.1f} indicates overbought conditions, suggesting potential pullback. This level typically signals that buying momentum may be exhausted and a price correction could be imminent. Consider taking profits or waiting for a pullback to enter long positions."
    elif rsi < 30:
        return f"RSI at {rsi:.1f} shows oversold conditions, suggesting potential bounce. This level indicates selling pressure may be exhausted and a price recovery could be forthcoming. This could present a buying opportunity for contrarian investors."
    elif rsi > 60:
        return f"RSI at {rsi:.1f} is approaching overbought levels (above 60). While not yet extreme, this suggests strong bullish momentum that may be getting stretched. Monitor for potential divergence with price action or signs of momentum weakening."
    elif rsi < 40:
        return f"RSI at {rsi:.1f} is approaching oversold levels (below 40). This indicates bearish momentum is building, but not yet extreme. Watch for potential support levels or signs of buying interest emerging at lower prices."
    else:
        return f"RSI at {rsi:.1f} shows neutral levels (40-60 range), indicating balanced momentum between buyers and sellers. This suggests the stock is in a consolidation phase with no clear directional bias. Wait for RSI to move above 60 (bullish) or below 40 (bearish) for clearer signals."

def get_macd_analysis(macd, macd_signal):
    """Get detailed MACD analysis text"""
    macd_diff = macd - macd_signal
    histogram_strength = "strong" if abs(macd_diff) > 0.1 else "weak" if abs(macd_diff) > 0.05 else "minimal"
    
    if macd > macd_signal and macd > 0:
        return f"Strong bullish momentum with MACD ({macd:.3f}) above signal line ({macd_signal:.3f}) and zero line. The {histogram_strength} histogram (difference: {macd_diff:.3f}) confirms accelerating upward momentum. This is the strongest bullish MACD signal, suggesting sustained buying pressure."
    elif macd > macd_signal:
        return f"Bullish crossover with MACD ({macd:.3f}) above signal line ({macd_signal:.3f}) but below zero line. The {histogram_strength} histogram suggests momentum is building but not yet confirmed. This indicates potential early bullish reversal - watch for MACD to cross above zero for confirmation."
    elif macd < macd_signal and macd < 0:
        return f"Strong bearish momentum with MACD ({macd:.3f}) below signal line ({macd_signal:.3f}) and zero line. The {histogram_strength} histogram confirms accelerating downward momentum. This is the strongest bearish MACD signal, suggesting sustained selling pressure and potential further declines."
    elif macd < macd_signal:
        return f"Bearish crossover with MACD ({macd:.3f}) below signal line ({macd_signal:.3f}) but above zero line. The {histogram_strength} histogram suggests momentum is weakening. This indicates potential early bearish reversal - watch for MACD to cross below zero for confirmation of trend change."
    else:
        return f"MACD showing mixed signals with MACD ({macd:.3f}) very close to signal line ({macd_signal:.3f}). The minimal histogram difference ({macd_diff:.3f}) suggests indecision between buyers and sellers. Wait for a clear crossover above or below the signal line for directional bias."

def get_volume_analysis(volume):
    """Get detailed volume analysis text"""
    if volume > 50000000:  # 50M+
        return f"High volume of {volume:,} shares indicates strong institutional interest and conviction in current price movements. This level of activity typically accompanies significant news events, earnings announcements, or major market developments. High volume confirms the validity of price trends and suggests continued momentum."
    elif volume > 20000000:  # 20M+
        return f"Above-average volume of {volume:,} shares suggests increased market activity and growing interest from both institutional and retail investors. This elevated volume level often precedes significant price movements and indicates higher conviction in current market sentiment."
    elif volume > 10000000:  # 10M+
        return f"Moderate volume of {volume:,} shares indicates normal trading activity with balanced participation from various market participants. This level suggests steady interest without excessive speculation, providing a stable foundation for price discovery."
    else:
        return f"Below-average volume of {volume:,} shares may indicate low market interest or reduced participation. This could suggest uncertainty among investors or a lack of significant catalysts. Low volume can make price movements more volatile and less reliable as indicators of true market sentiment."

def get_risk_assessment(volatility, total_return):
    """Get detailed risk assessment text"""
    # Determine risk level based on volatility
    if volatility > 30:
        risk_level = "HIGH"
        risk_desc = "significant price swings and high uncertainty"
        recommendation = "Consider smaller position sizes and tighter stop-losses"
    elif volatility > 15:
        risk_level = "MEDIUM" 
        risk_desc = "moderate price movements with normal market conditions"
        recommendation = "Standard position sizing appropriate with reasonable stop-losses"
    else:
        risk_level = "LOW"
        risk_desc = "stable price movements with lower uncertainty"
        recommendation = "Larger position sizes may be appropriate with wider stop-losses"
    
    # Add return context
    return_context = ""
    if total_return > 10:
        return_context = f" Despite high returns ({total_return:.1f}%),"
    elif total_return < -10:
        return_context = f" Combined with poor returns ({total_return:.1f}%),"
    
    return f"{risk_level} risk level with {volatility:.1f}% volatility indicating {risk_desc}.{return_context} This volatility level suggests {risk_level.lower()} uncertainty in price direction and potential for {risk_level.lower()} price fluctuations. {recommendation}. Monitor for volatility expansion or contraction as it can signal changing market conditions and risk profile."
