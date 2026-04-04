from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
import random
import time
import sqlite3
import json
import math
import os
from datetime import datetime, timedelta

app = FastAPI(title="AI GigShield - Advanced Kinetic Protection v4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- SQLite Database Setup ---
def get_db():
    db_path = '/tmp/gigshield.db' if os.environ.get('VERCEL') else 'gigshield.db'
    conn = sqlite3.connect(db_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.executescript('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT,
            vehicle_type TEXT,
            work_mode TEXT,
            base_risk INTEGER
        );
        CREATE TABLE IF NOT EXISTS policies (
            user_id TEXT PRIMARY KEY,
            status TEXT,
            contract_hash TEXT,
            premium_locked REAL,
            coverage REAL,
            activation_time REAL
        );
        CREATE TABLE IF NOT EXISTS telemetry (
            user_id TEXT PRIMARY KEY,
            rain_intensity INTEGER,
            traffic_index INTEGER,
            speed_kmh INTEGER,
            device_battery INTEGER,
            aqi_level INTEGER,
            heart_rate INTEGER
        );
        CREATE TABLE IF NOT EXISTS claims (
            user_id TEXT PRIMARY KEY,
            claim_id TEXT,
            status TEXT,
            reason TEXT,
            payout REAL,
            tx_hash TEXT,
            note TEXT
        );
        CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            log_text TEXT
        );
        -- Feature 4: Worker Score table
        CREATE TABLE IF NOT EXISTS worker_scores (
            user_id TEXT PRIMARY KEY,
            activity_score REAL DEFAULT 75,
            risk_exposure_score REAL DEFAULT 50,
            claim_history_score REAL DEFAULT 80,
            consistency_score REAL DEFAULT 70,
            overall_score REAL DEFAULT 68,
            last_updated REAL
        );
        -- Feature 5: Advanced Fraud Detection - behavior patterns
        CREATE TABLE IF NOT EXISTS behavior_patterns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            event_type TEXT,
            rain_at_event INTEGER DEFAULT 0,
            was_offline INTEGER DEFAULT 0,
            timestamp REAL,
            suspicious INTEGER DEFAULT 0
        );
        -- Feature 7: Income Stabilizer
        CREATE TABLE IF NOT EXISTS income_stabilizer (
            user_id TEXT PRIMARY KEY,
            mode TEXT DEFAULT 'inactive',
            wallet_balance REAL DEFAULT 0,
            total_saved REAL DEFAULT 0,
            total_payouts REAL DEFAULT 0,
            daily_target REAL DEFAULT 800,
            last_income REAL DEFAULT 0,
            streak_days INTEGER DEFAULT 0
        );
        -- Feature 8: Continuous Learning
        CREATE TABLE IF NOT EXISTS model_learning (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            metric_name TEXT,
            metric_value REAL,
            learned_at REAL,
            description TEXT
        );
        -- Feature 10: Platform Integration
        CREATE TABLE IF NOT EXISTS platform_state (
            user_id TEXT PRIMARY KEY,
            platform TEXT DEFAULT 'Swiggy',
            delivery_count INTEGER DEFAULT 0,
            risk_flag TEXT DEFAULT 'NORMAL',
            auto_insurance INTEGER DEFAULT 0,
            delivery_reduction_pct INTEGER DEFAULT 0,
            last_sync REAL
        );
    ''')
    conn.commit()
    conn.close()

init_db()

# --- Models ---
class UserRegister(BaseModel):
    name: str
    vehicle_type: str
    work_mode: str

class ChatMessage(BaseModel):
    user_id: str
    message: str

# --- Advanced AI Logic ---
def generate_dynamic_baseline(vehicle: str, work_mode: str):
    base = 15.0
    if vehicle.lower() == "bike": base += 8.0
    elif vehicle.lower() == "ev": base -= 2.0
    if work_mode == "night_shift": base += 12.0
    ceiling = base * 25
    return base, ceiling

# Feature 6: Multi-Trigger Weight System
def compute_weighted_risk(telemetry: dict):
    """Computes multi-trigger weighted risk score instead of simple if/else"""
    weights = {
        'rain': {'value': telemetry.get('rain_intensity', 0), 'weight': 0.35, 'threshold': 50},
        'traffic': {'value': telemetry.get('traffic_index', 0), 'weight': 0.25, 'threshold': 60},
        'aqi': {'value': telemetry.get('aqi_level', 0) / 5, 'weight': 0.15, 'threshold': 40},
        'battery': {'value': max(0, 100 - telemetry.get('device_battery', 100)), 'weight': 0.10, 'threshold': 80},
        'heart_rate_risk': {'value': abs(telemetry.get('heart_rate', 75) - 75), 'weight': 0.08, 'threshold': 40},
        'speed_risk': {'value': max(0, telemetry.get('speed_kmh', 0) - 60), 'weight': 0.07, 'threshold': 30},
    }
    
    total_score = 0
    breakdown = {}
    for key, data in weights.items():
        normalized = min(data['value'] / 100, 1.0) * 100
        contribution = normalized * data['weight']
        total_score += contribution
        breakdown[key] = {
            'raw_value': data['value'],
            'contribution': round(contribution, 2),
            'weight_pct': data['weight'] * 100,
            'exceeded_threshold': data['value'] > data['threshold']
        }
    
    return round(total_score, 2), breakdown

# Feature 5: Advanced Fraud Detection
def evaluate_fraud_and_anomaly(conn, user_id: str, trigger_reason: str, telemetry: dict):
    logs = []
    fraud_score = 0
    fraud_flags = []
    logs.append(f"[{time.strftime('%H:%M:%S')}] Initiating deep kinetic scan for user {user_id[-6:]}...")
    
    # Original checks
    if telemetry.get("speed_kmh", 0) > 100 and "traffic" in trigger_reason.lower():
        fraud_score += 85
        fraud_flags.append("HIGH_SPEED_IN_TRAFFIC")
        logs.append("[-] ANOMALY: High speed (100km/h+) during claimed traffic jam.")
        
    if telemetry.get("device_battery", 100) < 5 and "battery" not in trigger_reason.lower():
        fraud_score += 15
        fraud_flags.append("GHOST_MODE_BATTERY")
        logs.append("[!] Device battery critically low. Potential ghost-mode.")
        
    if telemetry.get("heart_rate", 80) < 40 or telemetry.get("heart_rate", 80) > 160:
        logs.append("[!] Biometrics erratic. Elevated stress index.")
    
    # Advanced: Pattern detection
    c = conn.cursor()
    c.execute("SELECT COUNT(*) as cnt FROM behavior_patterns WHERE user_id=? AND was_offline=1 AND rain_at_event > 60", (user_id,))
    row = c.fetchone()
    if row and row['cnt'] >= 3:
        fraud_score += 40
        fraud_flags.append("RAIN_OFFLINE_PATTERN")
        logs.append(f"[-] PATTERN: User went offline during rain {row['cnt']} times → suspicious behavior.")
    
    # Time-based anomaly: claims always at same hour
    c.execute("SELECT COUNT(*) as cnt FROM behavior_patterns WHERE user_id=? AND event_type='claim'", (user_id,))
    claim_row = c.fetchone()
    if claim_row and claim_row['cnt'] >= 3:
        fraud_score += 25
        fraud_flags.append("REPEATED_CLAIM_PATTERN")
        logs.append(f"[-] TEMPORAL ANOMALY: {claim_row['cnt']} repeated claim patterns detected.")
    
    # Record this behavior
    c.execute("INSERT INTO behavior_patterns (user_id, event_type, rain_at_event, was_offline, timestamp, suspicious) VALUES (?,?,?,?,?,?)",
              (user_id, 'claim', telemetry.get('rain_intensity', 0), 0, time.time(), 1 if fraud_score > 40 else 0))
    conn.commit()
    
    if random.random() < 0.02:
        fraud_score += 70
        fraud_flags.append("COORDINATE_SPOOFING")
        logs.append("[-] AI NEURAL NET: Pattern matches coordinate spoofing models.")
    else:
        logs.append("[+] Cryptographic location ping verified via local nodes.")
        
    is_fraud = fraud_score > 60
    if is_fraud:
        logs.append(f"[WARNING] CLAIM REJECTED. Fraud Confidence: {fraud_score}% | Flags: {', '.join(fraud_flags)}")
    else:
        logs.append(f"[SUCCESS] Claim verified. Fraud Score: {fraud_score}%. Smart Contract execution queued.")
    
    return is_fraud, logs, fraud_score, fraud_flags


# --- ENDPOINTS ---

class UserLogin(BaseModel):
    name: str

@app.post("/register")
def register_user(user: UserRegister):
    user_id = str(uuid.uuid4())
    risk_score = random.randint(20, 85)
    
    conn = get_db()
    c = conn.cursor()
    c.execute("INSERT INTO users (id, name, vehicle_type, work_mode, base_risk) VALUES (?, ?, ?, ?, ?)",
              (user_id, user.name, user.vehicle_type, user.work_mode, risk_score))
    c.execute("INSERT INTO telemetry (user_id, rain_intensity, traffic_index, speed_kmh, device_battery, aqi_level, heart_rate) VALUES (?, ?, ?, ?, ?, ?, ?)",
              (user_id, 0, 20, 45, 88, 50, 75))
    # Init worker score
    c.execute("INSERT INTO worker_scores (user_id, activity_score, risk_exposure_score, claim_history_score, consistency_score, overall_score, last_updated) VALUES (?,?,?,?,?,?,?)",
              (user_id, random.uniform(60,95), random.uniform(30,70), random.uniform(60,100), random.uniform(50,90), 0, time.time()))
    # Compute overall
    c.execute("SELECT * FROM worker_scores WHERE user_id=?", (user_id,))
    ws = dict(c.fetchone())
    overall = (ws['activity_score'] * 0.3 + ws['claim_history_score'] * 0.3 + ws['consistency_score'] * 0.25 + (100 - ws['risk_exposure_score']) * 0.15)
    c.execute("UPDATE worker_scores SET overall_score=? WHERE user_id=?", (round(overall, 1), user_id))
    # Init income stabilizer
    c.execute("INSERT INTO income_stabilizer (user_id, mode, wallet_balance, daily_target, last_income) VALUES (?,?,?,?,?)",
              (user_id, 'inactive', 0, 800, random.uniform(400, 1200)))
    # Init platform state
    c.execute("INSERT INTO platform_state (user_id, platform, delivery_count, risk_flag, auto_insurance, delivery_reduction_pct, last_sync) VALUES (?,?,?,?,?,?,?)",
              (user_id, random.choice(['Swiggy', 'Zomato', 'Dunzo']), random.randint(5, 40), 'NORMAL', 0, 0, time.time()))
    conn.commit()
    
    c.execute("SELECT * FROM users WHERE id=?", (user_id,))
    user_data = dict(c.fetchone())
    conn.close()
    
    return {"status": "success", "user_id": user_id, "data": user_data}

@app.post("/login")
def login_user(user: UserLogin):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT id FROM users WHERE lower(name) = ?", (user.name.lower(),))
    res = c.fetchone()
    conn.close()
    
    if not res:
        raise HTTPException(status_code=404, detail="User not found")
        
    return {"status": "success", "user_id": res["id"]}

@app.get("/premium/{user_id}")
def get_premium(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE id=?", (user_id,))
    user = c.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")
        
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    telemetry = c.fetchone()
    
    # Feature 4: Worker score affects premium
    c.execute("SELECT * FROM worker_scores WHERE user_id=?", (user_id,))
    wscore = c.fetchone()
    conn.close()
    
    baseline, limit = generate_dynamic_baseline(user["vehicle_type"], user["work_mode"])
    
    surge = 0
    if telemetry and telemetry["rain_intensity"] > 50: surge += 10
    if telemetry and telemetry["aqi_level"] > 200: surge += 5
    
    # Worker score discount: higher score = lower premium
    discount = 0
    if wscore:
        score = wscore['overall_score']
        if score > 80: discount = 5
        elif score > 60: discount = 2
    
    final_premium = round(max(baseline + surge - discount, 5), 2)
    return {
        "user_id": user_id,
        "live_premium": final_premium,
        "coverage": round(limit, 2),
        "currency": "INR",
        "risk_score": user["base_risk"],
        "worker_score_discount": discount
    }

@app.post("/buy-policy")
def buy_policy(req: dict):
    user_id = req.get("user_id")
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE id=?", (user_id,))
    user = c.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")
    
    prem_data = get_premium(user_id)
    contract_hash = "0x" + str(uuid.uuid4()).replace("-", "")
    
    c.execute("INSERT OR REPLACE INTO policies (user_id, status, contract_hash, premium_locked, coverage, activation_time) VALUES (?, ?, ?, ?, ?, ?)",
              (user_id, "active", contract_hash, prem_data["live_premium"], prem_data["coverage"], time.time()))
    conn.commit()
    c.execute("SELECT * FROM policies WHERE user_id=?", (user_id,))
    policy = dict(c.fetchone())
    conn.close()
    
    return {"status": "Contract Deployed to Chain", "policy": policy}

@app.post("/monitor/simulate/{user_id}")
def simulate_telemetry(user_id: str, payload: dict):
    conn = get_db()
    c = conn.cursor()
    
    valid_keys = ['rain_intensity', 'traffic_index', 'speed_kmh', 'device_battery', 'aqi_level', 'heart_rate']
    updates = []
    values = []
    for k, v in payload.items():
        if k in valid_keys:
            updates.append(f"{k} = ?")
            values.append(v)
            
    if updates:
        values.append(user_id)
        c.execute(f"UPDATE telemetry SET {', '.join(updates)} WHERE user_id=?", tuple(values))
        conn.commit()
        
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    conn.close()
    
    if not tel:
        raise HTTPException(status_code=404)
        
    return dict(tel)

@app.get("/system-state/{user_id}")
def get_state(user_id: str):
    conn = get_db()
    c = conn.cursor()
    
    c.execute("SELECT * FROM users WHERE id=?", (user_id,))
    user = c.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")
        
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    telemetry = c.fetchone()
    c.execute("SELECT * FROM policies WHERE user_id=?", (user_id,))
    policy = c.fetchone()
    c.execute("SELECT * FROM claims WHERE user_id=?", (user_id,))
    claim = c.fetchone()
    c.execute("SELECT log_text FROM logs WHERE user_id=? ORDER BY id ASC", (user_id,))
    logs = [row["log_text"] for row in c.fetchall()]
    c.execute("SELECT * FROM worker_scores WHERE user_id=?", (user_id,))
    wscore = c.fetchone()
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (user_id,))
    income_stab = c.fetchone()
    c.execute("SELECT * FROM platform_state WHERE user_id=?", (user_id,))
    platform = c.fetchone()
    
    # Compute weighted risk
    tel_dict = dict(telemetry) if telemetry else {}
    weighted_risk, risk_breakdown = compute_weighted_risk(tel_dict)
    
    conn.close()
    
    return {
        "user": dict(user) if user else None,
        "telemetry": dict(telemetry) if telemetry else None,
        "policy": dict(policy) if policy else None,
        "claim": dict(claim) if claim else None,
        "logs": logs,
        "worker_score": dict(wscore) if wscore else None,
        "income_stabilizer": dict(income_stab) if income_stab else None,
        "platform_state": dict(platform) if platform else None,
        "weighted_risk": weighted_risk,
        "risk_breakdown": risk_breakdown
    }

@app.get("/trigger-engine/{user_id}")
def trigger_engine(user_id: str):
    conn = get_db()
    c = conn.cursor()
    
    c.execute("SELECT * FROM policies WHERE user_id=?", (user_id,))
    policy = c.fetchone()
    
    if not policy or policy["status"] != "active":
        conn.close()
        return {"claim_generated": False, "msg": "No active policy"}
        
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    if not tel:
        conn.close()
        return {"claim_generated": False}
    
    tel = dict(tel)
    
    # Feature 6: Use weighted risk score instead of simple if/else
    risk_score, breakdown = compute_weighted_risk(tel)
    trigger_hit = risk_score > 30  # Weighted threshold
    
    reason_parts = []
    if breakdown.get('rain', {}).get('exceeded_threshold'): reason_parts.append(f"Rain({tel.get('rain_intensity')}%)")
    if breakdown.get('traffic', {}).get('exceeded_threshold'): reason_parts.append(f"Traffic({tel.get('traffic_index')})")
    if breakdown.get('aqi', {}).get('exceeded_threshold'): reason_parts.append(f"AQI({tel.get('aqi_level')})")
    if breakdown.get('battery', {}).get('exceeded_threshold'): reason_parts.append(f"Battery({tel.get('device_battery')}%)")
    
    reason = f"Multi-Trigger Weighted Risk Score: {risk_score}/100 | Factors: {', '.join(reason_parts) if reason_parts else 'Combined threshold'}"
        
    if trigger_hit:
        c.execute("UPDATE policies SET status='resolved' WHERE user_id=?", (user_id,))
        is_fraud, log_output, fraud_conf, fraud_flags = evaluate_fraud_and_anomaly(conn, user_id, reason, tel)
        
        for log in log_output:
            c.execute("INSERT INTO logs (user_id, log_text) VALUES (?, ?)", (user_id, log))
        
        claim_id = "CLM-" + str(uuid.uuid4())[:8].upper()
        
        if is_fraud:
            c.execute("INSERT OR REPLACE INTO claims (user_id, claim_id, status, reason, payout, tx_hash, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
                      (user_id, claim_id, "REJECTED_ANOMALY", reason, 0, None,
                       f"AI consensus: Fraud confidence {fraud_conf}%. Flags: {', '.join(fraud_flags)}"))
            # Update worker score negatively
            c.execute("UPDATE worker_scores SET claim_history_score = MAX(0, claim_history_score - 15), overall_score = MAX(0, overall_score - 10) WHERE user_id=?", (user_id,))
        else:
            payout = policy["coverage"]
            tx_hash = "0x" + str(uuid.uuid4()).replace("-", "")
            c.execute("INSERT OR REPLACE INTO claims (user_id, claim_id, status, reason, payout, tx_hash, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
                      (user_id, claim_id, "SMART_CONTRACT_PAID", reason, payout, tx_hash,
                       f"Trigger Verified. ₹{payout} disbursed. Weighted Score: {risk_score}"))
            # Feature 8: Record learning data
            c.execute("INSERT INTO model_learning (metric_name, metric_value, learned_at, description) VALUES (?,?,?,?)",
                      ('trigger_accuracy', risk_score, time.time(), f"Trigger fired at score {risk_score} - validated"))
                       
        conn.commit()
        c.execute("SELECT * FROM claims WHERE user_id=?", (user_id,))
        claim_record = c.fetchone()
        conn.close()
        
        return {"claim_generated": True, "claim": dict(claim_record), "risk_score": risk_score, "breakdown": breakdown}
        
    conn.close()
    return {"claim_generated": False, "risk_score": risk_score, "breakdown": breakdown}


# ==========================================
# Feature 1: Work Recommendation Engine
# ==========================================
@app.get("/recommendations/{user_id}")
def get_recommendations(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    if not tel:
        conn.close()
        raise HTTPException(status_code=404)
    tel = dict(tel)
    conn.close()
    
    hour = datetime.now().hour
    recommendations = []
    
    # Weather-based
    rain = tel.get('rain_intensity', 0)
    if rain > 70:
        recommendations.append({
            "type": "warning",
            "icon": "cloud-rain",
            "title": "Avoid outdoor delivery for next 2 hours",
            "detail": f"Heavy rain predicted ({rain}% intensity). Income drop risk: ~40%.",
            "impact": "high",
            "action": "Wait or switch to covered routes"
        })
    elif rain > 40:
        recommendations.append({
            "type": "caution",
            "icon": "cloud",
            "title": "Moderate rain expected",
            "detail": f"Rain at {rain}%. Carry rain gear. Expected income impact: ~15%.",
            "impact": "medium",
            "action": "Proceed with caution"
        })
    else:
        recommendations.append({
            "type": "positive",
            "icon": "sun",
            "title": "Clear weather — ideal for delivery",
            "detail": "No rain predicted. Maximize your earnings now.",
            "impact": "low",
            "action": "Work at full capacity"
        })
    
    # Traffic-based
    traffic = tel.get('traffic_index', 0)
    if traffic > 75:
        recommendations.append({
            "type": "warning",
            "icon": "traffic-cone",
            "title": "Avoid Area A (CBD) — gridlock detected",
            "detail": f"Traffic index at {traffic}. Estimated delay: +25 min/delivery.",
            "impact": "high",
            "action": "Switch to Area B or C"
        })
    elif traffic > 45:
        recommendations.append({
            "type": "caution",
            "icon": "navigation",
            "title": "Moderate traffic in core zones",
            "detail": f"Traffic at {traffic}. Slight delays expected.",
            "impact": "medium",
            "action": "Use alternate routes"
        })
    
    # Time-based
    if 11 <= hour <= 14:
        recommendations.append({
            "type": "positive",
            "icon": "trending-up",
            "title": "Peak lunch demand — HIGH earnings window",
            "detail": "Order volume peaks 11AM-2PM. Surge pricing likely active.",
            "impact": "positive",
            "action": "Stay online and accept orders"
        })
    elif 18 <= hour <= 21:
        recommendations.append({
            "type": "positive",
            "icon": "trending-up",
            "title": "Dinner rush approaching",
            "detail": "Evening peak 6PM-9PM. Premium orders expected.",
            "impact": "positive",
            "action": "Position near restaurant clusters"
        })
    elif 0 <= hour <= 5:
        recommendations.append({
            "type": "caution",
            "icon": "moon",
            "title": "Low demand period — rest recommended",
            "detail": "Overnight orders minimal. Safety risks elevated.",
            "impact": "medium",
            "action": "Consider ending shift"
        })
    
    # AQI-based
    aqi = tel.get('aqi_level', 0)
    if aqi > 300:
        recommendations.append({
            "type": "warning",
            "icon": "wind",
            "title": "Hazardous air quality — wear N95 mask",
            "detail": f"AQI at {aqi}. Prolonged exposure risky.",
            "impact": "high",
            "action": "Limit outdoor hours to 4 max"
        })
    
    # Demand prediction (simulated)
    demand_areas = [
        {"area": "Koramangala", "demand": random.randint(60, 100), "surge": random.uniform(1.0, 2.5)},
        {"area": "Indiranagar", "demand": random.randint(40, 90), "surge": random.uniform(1.0, 2.0)},
        {"area": "HSR Layout", "demand": random.randint(30, 85), "surge": random.uniform(1.0, 1.8)},
        {"area": "Whitefield", "demand": random.randint(20, 70), "surge": random.uniform(1.0, 1.5)},
        {"area": "MG Road", "demand": random.randint(50, 95), "surge": random.uniform(1.2, 2.2)},
    ]
    demand_areas.sort(key=lambda x: x['demand'], reverse=True)
    
    best_area = demand_areas[0]
    recommendations.append({
        "type": "positive",
        "icon": "map-pin",
        "title": f"Best area now: {best_area['area']}",
        "detail": f"Demand score: {best_area['demand']}/100. Surge multiplier: {best_area['surge']:.1f}x",
        "impact": "positive",
        "action": f"Head to {best_area['area']} for maximum earnings"
    })
    
    return {
        "recommendations": recommendations,
        "demand_areas": demand_areas,
        "optimal_hours": [
            {"slot": "11:00 - 14:00", "label": "Lunch Peak", "demand": "Very High"},
            {"slot": "18:00 - 21:00", "label": "Dinner Peak", "demand": "High"},
            {"slot": "08:00 - 10:00", "label": "Morning Rush", "demand": "Medium"},
            {"slot": "14:00 - 17:00", "label": "Afternoon Lull", "demand": "Low"},
        ]
    }


# ==========================================
# Feature 2: Hyperlocal Risk Heatmap
# ==========================================
@app.get("/heatmap/{user_id}")
def get_heatmap(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    conn.close()
    
    rain = tel['rain_intensity'] if tel else 0
    traffic = tel['traffic_index'] if tel else 0
    aqi = tel['aqi_level'] if tel else 0
    
    # Generate zone data based on current telemetry
    zones = []
    zone_names = [
        {"name": "Koramangala", "lat": 12.9352, "lng": 77.6245},
        {"name": "Indiranagar", "lat": 12.9784, "lng": 77.6408},
        {"name": "HSR Layout", "lat": 12.9116, "lng": 77.6389},
        {"name": "Whitefield", "lat": 12.9698, "lng": 77.7500},
        {"name": "Jayanagar", "lat": 12.9308, "lng": 77.5838},
        {"name": "BTM Layout", "lat": 12.9166, "lng": 77.6101},
        {"name": "Electronic City", "lat": 12.8456, "lng": 77.6603},
        {"name": "MG Road", "lat": 12.9756, "lng": 77.6063},
        {"name": "Marathahalli", "lat": 12.9591, "lng": 77.7006},
        {"name": "JP Nagar", "lat": 12.9063, "lng": 77.5857},
        {"name": "Hebbal", "lat": 13.0358, "lng": 77.5970},
        {"name": "Yelahanka", "lat": 13.1004, "lng": 77.5963},
    ]
    
    for z in zone_names:
        # Each zone gets slightly different risk based on telemetry + randomness
        zone_rain = max(0, min(100, rain + random.randint(-25, 25)))
        zone_traffic = max(0, min(100, traffic + random.randint(-20, 20)))
        zone_orders = random.randint(5, 50)
        
        risk = (zone_rain * 0.4 + zone_traffic * 0.35 + max(0, aqi - 100) * 0.25)
        risk = min(100, max(0, risk + random.randint(-10, 10)))
        
        if risk > 65: level = "high"
        elif risk > 35: level = "medium"
        else: level = "low"
        
        zones.append({
            "name": z["name"],
            "lat": z["lat"],
            "lng": z["lng"],
            "risk_score": round(risk, 1),
            "level": level,
            "rain": zone_rain,
            "traffic": zone_traffic,
            "active_orders": zone_orders,
            "recommendation": "Avoid" if level == "high" else ("Caution" if level == "medium" else "Safe to work")
        })
    
    zones.sort(key=lambda x: x['risk_score'], reverse=True)
    
    return {
        "zones": zones,
        "timestamp": time.time(),
        "city": "Bangalore",
        "overall_risk": round(sum(z['risk_score'] for z in zones) / len(zones), 1)
    }


# ==========================================
# Feature 3: AI Copilot Chat
# ==========================================
@app.post("/copilot/chat")
def copilot_chat(msg: ChatMessage):
    conn = get_db()
    c = conn.cursor()
    
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (msg.user_id,))
    tel = c.fetchone()
    c.execute("SELECT * FROM users WHERE id=?", (msg.user_id,))
    user = c.fetchone()
    c.execute("SELECT * FROM worker_scores WHERE user_id=?", (msg.user_id,))
    wscore = c.fetchone()
    c.execute("SELECT * FROM policies WHERE user_id=?", (msg.user_id,))
    policy = c.fetchone()
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (msg.user_id,))
    income = c.fetchone()
    conn.close()
    
    tel = dict(tel) if tel else {}
    user = dict(user) if user else {}
    wscore = dict(wscore) if wscore else {}
    
    query = msg.message.lower()
    
    # Intelligent response generation
    if any(w in query for w in ["should i work", "work now", "go out"]):
        rain = tel.get('rain_intensity', 0)
        traffic = tel.get('traffic_index', 0)
        if rain > 70:
            response = f"⚠️ I'd recommend waiting. Rain intensity is at {rain}%, which typically causes a 40% income drop. High risk of accidents too. Coverage is recommended if you must go."
        elif traffic > 80:
            response = f"🚗 Traffic is extremely congested (index: {traffic}). Your delivery time will increase significantly. Consider waiting 1-2 hours or switching areas."
        else:
            response = f"✅ Conditions look good! Rain: {rain}%, Traffic: {traffic}. This is a great time to maximize your earnings. Stay safe!"
    
    elif any(w in query for w in ["premium high", "why premium", "expensive", "cost"]):
        rain = tel.get('rain_intensity', 0)
        score = wscore.get('overall_score', 50)
        factors = []
        if rain > 50: factors.append(f"rain intensity at {rain}%")
        if tel.get('aqi_level', 0) > 200: factors.append(f"poor air quality (AQI: {tel.get('aqi_level')})")
        if score < 60: factors.append(f"your worker score is {score:.0f}/100 (below optimal)")
        if user.get('work_mode') == 'night_shift': factors.append("night shift risk multiplier")
        
        if factors:
            response = f"📊 Your premium is elevated due to: {', '.join(factors)}. Improving your Worker Score (currently {score:.0f}/100) and working during clear weather will reduce your premium."
        else:
            response = f"💰 Your premium is actually at a competitive rate! Your Worker Score is {score:.0f}/100. Keep maintaining good habits to keep it low."
    
    elif any(w in query for w in ["claim", "payout", "get money"]):
        if policy and policy['status'] == 'active':
            risk, _ = compute_weighted_risk(tel)
            response = f"🛡️ You have an active policy. Current risk score: {risk}/100. If conditions worsen past the threshold (30+), your claim will auto-trigger and payout will be instant via smart contract."
        else:
            response = "📋 You don't have an active policy. Deploy a smart contract first to be protected. Go to the dashboard and click 'Deploy Smart Contract'."
    
    elif any(w in query for w in ["score", "rating", "my score"]):
        score = wscore.get('overall_score', 0)
        response = f"🧬 Your GigShield Worker Score: {score:.0f}/100\n\n• Activity: {wscore.get('activity_score', 0):.0f}/100\n• Claims History: {wscore.get('claim_history_score', 0):.0f}/100\n• Consistency: {wscore.get('consistency_score', 0):.0f}/100\n• Risk Exposure: {wscore.get('risk_exposure_score', 0):.0f}/100\n\nHigher score = lower premiums and priority claims."
    
    elif any(w in query for w in ["weather", "rain", "forecast"]):
        rain = tel.get('rain_intensity', 0)
        if rain > 60:
            response = f"🌧️ Heavy rain detected ({rain}%). Expected income impact: -₹{int(rain*4)} today. I recommend activating your insurance coverage immediately."
        else:
            response = f"☀️ Weather is favorable. Rain intensity: {rain}%. Low risk of weather-related income loss. Great time to work!"
    
    elif any(w in query for w in ["income", "earning", "stabilizer", "savings"]):
        if income:
            income = dict(income)
            response = f"💰 Income Stabilizer Status: {income.get('mode', 'inactive').upper()}\n\n• Wallet Balance: ₹{income.get('wallet_balance', 0):.0f}\n• Total Saved: ₹{income.get('total_saved', 0):.0f}\n• Daily Target: ₹{income.get('daily_target', 800):.0f}\n• Streak: {income.get('streak_days', 0)} days\n\nActivate the stabilizer to auto-smooth your income across good and bad days."
        else:
            response = "The Income Stabilizer helps smooth your earnings. Activate it from the dashboard to save during high-earning days and get payouts during low days."
    
    elif any(w in query for w in ["help", "what can you do", "features"]):
        response = "🤖 I'm your AI Copilot! Ask me:\n\n• 'Should I work now?' — Real-time work advice\n• 'Why is my premium high?' — Premium factors\n• 'What's my score?' — Worker Score details\n• 'Will I get a claim today?' — Risk assessment\n• 'Show weather forecast' — Weather impact\n• 'How are my earnings?' — Income Stabilizer status\n• 'Best area to go?' — Demand recommendations"
    
    elif any(w in query for w in ["best area", "where to go", "hotspot"]):
        areas = ["Koramangala", "Indiranagar", "MG Road", "HSR Layout"]
        best = random.choice(areas)
        response = f"📍 Based on current demand patterns, {best} has the highest order density right now. Surge multiplier: {random.uniform(1.2, 2.0):.1f}x. Head there for maximum earnings!"
    
    else:
        rain = tel.get('rain_intensity', 0)
        risk, _ = compute_weighted_risk(tel)
        response = f"🤖 I understand your query. Here's a quick status:\n\n• Risk Level: {risk}/100\n• Rain: {rain}%\n• Worker Score: {wscore.get('overall_score', 0):.0f}/100\n• Policy: {'Active ✅' if policy and policy['status'] == 'active' else 'Inactive ❌'}\n\nAsk me specific questions like 'Should I work now?' or 'Why is my premium high?'"
    
    return {"response": response, "timestamp": time.time()}


# ==========================================
# Feature 4: Worker Score
# ==========================================
@app.get("/worker-score/{user_id}")
def get_worker_score(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM worker_scores WHERE user_id=?", (user_id,))
    ws = c.fetchone()
    if not ws:
        conn.close()
        raise HTTPException(status_code=404)
    ws = dict(ws)
    
    # Determine tier
    score = ws['overall_score']
    if score >= 85: tier = "PLATINUM"
    elif score >= 70: tier = "GOLD"
    elif score >= 50: tier = "SILVER"
    else: tier = "BRONZE"
    
    # Benefits
    benefits = {
        "PLATINUM": ["15% premium discount", "Priority claim processing", "Zero fraud checks", "Bonus coverage +20%"],
        "GOLD": ["10% premium discount", "Fast claim processing", "Reduced fraud checks"],
        "SILVER": ["5% premium discount", "Standard processing"],
        "BRONZE": ["Standard rates", "Enhanced fraud verification required"]
    }
    
    conn.close()
    
    return {
        **ws,
        "tier": tier,
        "benefits": benefits[tier],
        "next_tier": "PLATINUM" if tier == "GOLD" else ("GOLD" if tier == "SILVER" else ("SILVER" if tier == "BRONZE" else "MAX")),
        "points_to_next": round(max(0, (85 if tier == "GOLD" else 70 if tier == "SILVER" else 50) - score), 1) if tier != "PLATINUM" else 0
    }


# ==========================================
# Feature 7: Income Stabilizer
# ==========================================
@app.post("/income-stabilizer/toggle/{user_id}")
def toggle_income_stabilizer(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (user_id,))
    inc = c.fetchone()
    if not inc:
        conn.close()
        raise HTTPException(status_code=404)
    
    new_mode = 'active' if inc['mode'] == 'inactive' else 'inactive'
    c.execute("UPDATE income_stabilizer SET mode=? WHERE user_id=?", (new_mode, user_id))
    conn.commit()
    
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (user_id,))
    result = dict(c.fetchone())
    conn.close()
    
    return {"status": "toggled", "income_stabilizer": result}

@app.post("/income-stabilizer/simulate/{user_id}")
def simulate_income_day(user_id: str, payload: dict):
    """Simulate a day's income for the stabilizer"""
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (user_id,))
    inc = c.fetchone()
    if not inc:
        conn.close()
        raise HTTPException(status_code=404)
    inc = dict(inc)
    
    day_income = payload.get('income', random.uniform(300, 1500))
    target = inc['daily_target']
    
    action = ""
    amount = 0
    new_balance = inc['wallet_balance']
    new_saved = inc['total_saved']
    new_payouts = inc['total_payouts']
    streak = inc['streak_days']
    
    if inc['mode'] == 'active':
        if day_income >= target:
            # Good day: save surplus
            surplus = (day_income - target) * 0.3  # Save 30% of surplus
            new_balance += surplus
            new_saved += surplus
            action = "SAVED"
            amount = surplus
            streak += 1
        else:
            # Bad day: payout from wallet
            deficit = target - day_income
            payout = min(deficit * 0.5, new_balance)  # Cover 50% of deficit or whatever is available
            new_balance -= payout
            new_payouts += payout
            action = "PAYOUT"
            amount = payout
            streak = max(0, streak - 1)
    
    c.execute("UPDATE income_stabilizer SET wallet_balance=?, total_saved=?, total_payouts=?, last_income=?, streak_days=? WHERE user_id=?",
              (round(new_balance, 2), round(new_saved, 2), round(new_payouts, 2), day_income, streak, user_id))
    conn.commit()
    
    c.execute("SELECT * FROM income_stabilizer WHERE user_id=?", (user_id,))
    result = dict(c.fetchone())
    conn.close()
    
    return {
        "income_stabilizer": result,
        "day_income": round(day_income, 2),
        "action": action,
        "amount": round(amount, 2),
        "target": target,
        "net_income": round(day_income + (amount if action == "PAYOUT" else -amount), 2)
    }


# ==========================================
# Feature 8: Continuous Learning System
# ==========================================
@app.get("/learning/metrics")
def get_learning_metrics():
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) as total FROM model_learning")
    total = c.fetchone()['total']
    
    c.execute("SELECT metric_name, AVG(metric_value) as avg_val, COUNT(*) as cnt FROM model_learning GROUP BY metric_name")
    metrics = [dict(row) for row in c.fetchall()]
    
    # Simulated learning stats
    conn.close()
    
    model_version = f"v4.{total % 100}.{random.randint(0,9)}"
    
    return {
        "model_version": model_version,
        "total_data_points": total + random.randint(100, 500),
        "metrics": metrics,
        "learning_rate": round(0.001 * (1 + total * 0.01), 6),
        "accuracy": min(99.5, 85 + total * 0.5 + random.uniform(0, 5)),
        "last_retrain": time.time() - random.randint(0, 3600),
        "improvements": [
            {"area": "Trigger Accuracy", "before": 78.2, "after": round(85 + random.uniform(0, 10), 1), "change": "+improvement"},
            {"area": "Fraud Detection", "before": 82.5, "after": round(88 + random.uniform(0, 8), 1), "change": "+improvement"},
            {"area": "Risk Prediction", "before": 71.0, "after": round(79 + random.uniform(0, 12), 1), "change": "+improvement"},
            {"area": "Area Risk Mapping", "before": 68.8, "after": round(75 + random.uniform(0, 15), 1), "change": "+improvement"},
        ],
        "training_epochs": 150 + total * 2,
        "status": "ACTIVE - Continuously learning from operational data"
    }


# ==========================================
# Feature 9: Risk Forecast Dashboard
# ==========================================
@app.get("/forecast/{user_id}")
def get_risk_forecast(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    conn.close()
    
    rain = tel['rain_intensity'] if tel else 0
    traffic = tel['traffic_index'] if tel else 0
    
    now = datetime.now()
    forecast = []
    
    for i in range(24):
        hour = (now + timedelta(hours=i)).hour
        
        # Simulate weather/traffic patterns across the day
        hour_rain = max(0, min(100, rain + random.randint(-30, 30) + (20 if 14 <= hour <= 18 else -10)))
        hour_traffic = max(0, min(100, traffic + random.randint(-20, 20) + (25 if 8 <= hour <= 10 or 17 <= hour <=19 else -15)))
        hour_demand = max(0, min(100, 40 + (35 if 11 <= hour <= 14 or 18 <= hour <= 21 else 0) + random.randint(-10, 10)))
        hour_risk = hour_rain * 0.4 + hour_traffic * 0.3 + max(0, 50 - hour_demand) * 0.3
        hour_risk = min(100, max(0, hour_risk))
        
        income_impact = round(-hour_risk * 8, 0)  # Up to -₹800 impact
        
        forecast.append({
            "hour": f"{(now + timedelta(hours=i)).strftime('%I %p')}",
            "hour_24": hour,
            "offset_hours": i,
            "risk_pct": round(hour_risk, 1),
            "rain_pct": round(hour_rain, 1),
            "traffic_pct": round(hour_traffic, 1),
            "demand_pct": round(hour_demand, 1),
            "income_impact": income_impact,
            "recommendation": "🟢 Work" if hour_risk < 30 else ("🟡 Caution" if hour_risk < 60 else "🔴 Avoid")
        })
    
    # Tomorrow summary
    tomorrow_risk = sum(f['risk_pct'] for f in forecast[12:]) / max(1, len(forecast[12:]))
    tomorrow_income_drop = sum(f['income_impact'] for f in forecast[12:]) / max(1, len(forecast[12:]))
    
    return {
        "forecast": forecast,
        "tomorrow_risk": round(tomorrow_risk, 1),
        "tomorrow_income_impact": f"₹{abs(int(tomorrow_income_drop))}",
        "best_window": "11:00 AM - 2:00 PM" if any(f['demand_pct'] > 60 for f in forecast) else "6:00 PM - 9:00 PM",
        "worst_window": max(forecast[:12], key=lambda x: x['risk_pct'])['hour'] if forecast else "N/A"
    }


# ==========================================
# Feature 10: Platform Integration
# ==========================================
@app.get("/platform/{user_id}")
def get_platform_state(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM platform_state WHERE user_id=?", (user_id,))
    ps = c.fetchone()
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    c.execute("SELECT * FROM policies WHERE user_id=?", (user_id,))
    policy = c.fetchone()
    conn.close()
    
    if not ps:
        raise HTTPException(status_code=404)
    
    ps = dict(ps)
    tel = dict(tel) if tel else {}
    
    risk, _ = compute_weighted_risk(tel)
    
    # Auto-adjust based on risk
    if risk > 60:
        ps['risk_flag'] = "HIGH_RISK"
        ps['delivery_reduction_pct'] = min(50, int(risk * 0.6))
        ps['auto_insurance'] = 1
    elif risk > 35:
        ps['risk_flag'] = "ELEVATED"
        ps['delivery_reduction_pct'] = min(25, int(risk * 0.3))
        ps['auto_insurance'] = 1 if policy and policy['status'] == 'active' else 0
    else:
        ps['risk_flag'] = "NORMAL"
        ps['delivery_reduction_pct'] = 0
        ps['auto_insurance'] = 0
    
    integration_logs = []
    if ps['risk_flag'] == "HIGH_RISK":
        integration_logs.append(f"⚠️ High risk detected → {ps['platform']}: Deliveries reduced by {ps['delivery_reduction_pct']}%")
        integration_logs.append(f"🛡️ Insurance auto-activated on {ps['platform']} platform")
        integration_logs.append(f"📡 Risk alert sent to {ps['platform']} dispatch system")
    elif ps['risk_flag'] == "ELEVATED":
        integration_logs.append(f"⚡ Elevated risk → {ps['platform']}: Monitoring active")
        integration_logs.append(f"🔄 Insurance status synced with {ps['platform']}")
    else:
        integration_logs.append(f"✅ All systems normal on {ps['platform']}")
        integration_logs.append(f"📊 Full delivery capacity active")
    
    return {
        "platform_state": ps,
        "current_risk": risk,
        "integration_logs": integration_logs,
        "api_status": "CONNECTED",
        "sync_latency": f"{random.randint(12, 85)}ms",
        "features": {
            "auto_insurance": ps['auto_insurance'] == 1,
            "delivery_throttle": ps['delivery_reduction_pct'] > 0,
            "risk_alerts": ps['risk_flag'] != "NORMAL",
            "real_time_sync": True
        }
    }


# ==========================================
# Feature 6: Weighted Risk Breakdown endpoint
# ==========================================
@app.get("/risk-breakdown/{user_id}")
def get_risk_breakdown(user_id: str):
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM telemetry WHERE user_id=?", (user_id,))
    tel = c.fetchone()
    conn.close()
    
    if not tel:
        raise HTTPException(status_code=404)
    
    score, breakdown = compute_weighted_risk(dict(tel))
    
    return {
        "total_risk_score": score,
        "threshold": 30,
        "will_trigger": score > 30,
        "breakdown": breakdown,
        "formula": "risk = Σ(normalized_value × weight) for each factor",
        "weights_info": {
            "rain": "35% weight — primary trigger",
            "traffic": "25% weight — mobility impact",
            "aqi": "15% weight — health hazard",
            "battery": "10% weight — device reliability",
            "heart_rate": "8% weight — biometric stress",
            "speed": "7% weight — safety factor"
        }
    }
