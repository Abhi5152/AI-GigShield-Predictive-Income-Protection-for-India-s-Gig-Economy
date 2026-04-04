import sqlite3
import uuid
import random
import time

def generate_dummy_data():
    conn = sqlite3.connect('gigshield.db')
    c = conn.cursor()
    
    names = ["Alice Chen", "Bob Smith", "Carlos Diaz", "Diana Ross", "Evan Wright", "Fiona Gallagher", "George Kim", "Hannah Lee", "Ian Martinez", "Jessica Wong"]
    vehicles = ["Bike", "EV", "Car"]
    modes = ["hyper_local", "inter_city", "night_shift"]
    
    print("Seeding database with realistic dummy history...")
    
    for name in names:
        user_id = str(uuid.uuid4())
        vtype = random.choice(vehicles)
        mode = random.choice(modes)
        base_risk = random.randint(20, 80)
        
        # Insert user
        c.execute("INSERT INTO users (id, name, vehicle_type, work_mode, base_risk) VALUES (?, ?, ?, ?, ?)",
                  (user_id, name, vtype, mode, base_risk))
                  
        # Insert baseline telemetry
        c.execute("INSERT INTO telemetry (user_id, rain_intensity, traffic_index, speed_kmh, device_battery, aqi_level, heart_rate) VALUES (?, ?, ?, ?, ?, ?, ?)",
                  (user_id, random.randint(0,20), random.randint(10,50), random.randint(20,60), random.randint(40,100), random.randint(30,100), random.randint(60,90)))
                  
        # Simulate a past claim for 50% of them
        if random.random() < 0.5:
            # Active policy first
            contract_hash = "0x" + str(uuid.uuid4()).replace("-", "")
            c.execute("INSERT INTO policies (user_id, status, contract_hash, premium_locked, coverage, activation_time) VALUES (?, ?, ?, ?, ?, ?)",
                      (user_id, "resolved", contract_hash, random.uniform(10, 30), random.uniform(200, 600), time.time() - 86400))
                      
            # Past claim
            claim_id = "CLM-" + str(uuid.uuid4())[:8].upper()
            is_fraud = random.random() < 0.2
            if is_fraud:
                c.execute("INSERT INTO claims (user_id, claim_id, status, reason, payout, tx_hash, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
                          (user_id, claim_id, "REJECTED_ANOMALY", "Suspicious Data Sequence", 0, None, "AI flags potential manipulation. Review pending."))
            else:
                payout = random.uniform(200, 600)
                tx_hash = "0x" + str(uuid.uuid4()).replace("-", "")
                c.execute("INSERT INTO claims (user_id, claim_id, status, reason, payout, tx_hash, note) VALUES (?, ?, ?, ?, ?, ?, ?)",
                          (user_id, claim_id, "SMART_CONTRACT_PAID", "Severe Weather Impairment", payout, tx_hash, f"Paid out ₹{payout:.2f} via automated node."))
                          
            # Some logs
            c.execute("INSERT INTO logs (user_id, log_text) VALUES (?, ?)", (user_id, f"[{time.strftime('%H:%M:%S')}] Historical data archive loaded for {name}."))

    conn.commit()
    conn.close()
    print("Database seeding complete. 10 dummy operator records created.")

if __name__ == "__main__":
    generate_dummy_data()
