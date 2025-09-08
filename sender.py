import streamlit as st
import requests
import pandas as pd
import matplotlib.pyplot as plt
import pywhatkit as kit
import time

# --- Streamlit Page Setup ---
st.set_page_config(page_title="Flood Alert System", layout="wide")
st.title("🌧️ Flood Alert System with WhatsApp Alerts")

# --- OpenWeather API Key ---
API_KEY = "1c65e384cf2bfd47db88deacce6f2a5e"

# --- Phone Numbers ---
SENDER_NUMBER = "+919368346102"   # ✅ your number (must be logged into WhatsApp Web)
RECEIVER_NUMBER = "+918968529439" # ✅ farmer's number (must have WhatsApp)

# --- Location Detection ---
def get_location():
    try:
        res = requests.get("https://ipinfo.io/json")
        data = res.json()
        loc = data["loc"].split(",")
        lat, lon = float(loc[0]), float(loc[1])
        city = data.get("city", "Unknown City")
        return lat, lon, city
    except:
        return 26.9124, 75.7873, "Jaipur"  # fallback if API fails

# --- Classify Flood Risk ---
def classify_risk(rain):
    if rain > 40:
        return "🌊 High Flood Risk", "red"
    elif rain > 20:
        return "🌧️ Moderate Flood Risk", "yellow"
    elif rain > 10:
        return "🌱 Low Flood Risk", "green"
    else:
        return None, "green"

# --- Fetch Weather Forecast ---
def get_flood_alert(lat, lon):
    url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    res = requests.get(url)
    data = res.json()

    alerts, forecast_data = [], []
    for item in data.get("list", []):
        rain = item.get("rain", {}).get("3h", 0)
        dt_txt = item.get("dt_txt", "Unknown time")
        risk, _ = classify_risk(rain)
        forecast_data.append({"datetime": dt_txt, "rain": rain})
        if risk:
            alerts.append(f"{risk} → {rain} mm at {dt_txt}")

    return alerts, forecast_data

# --- WhatsApp Sending Function ---
def send_whatsapp_alert(message, phone=RECEIVER_NUMBER):
    try:
        kit.sendwhatmsg_instantly(phone, message, wait_time=20, tab_close=True)
        time.sleep(15)  # give time to deliver
        st.success(f"📩 WhatsApp alert sent to {phone}")
    except Exception as e:
        st.error(f"Failed to send WhatsApp message: {e}")

# --- Main App ---
lat, lon, location_name = get_location()
st.info(f"📍 Location detected: {location_name} (Lat: {lat}, Lon: {lon})")

# Button 1: Check Flood Alerts
if st.button("Check Flood Alerts"):
    alerts, forecast_data = get_flood_alert(lat, lon)

    if alerts:
        st.error("🚨 Flood Risk Detected!")
        for alert in alerts:
            st.write(alert)

        # Send WhatsApp Alert
        send_whatsapp_alert("🚨 Flood Risk Alert! Heavy rainfall expected. Protect your crops.")

        # --- Graph ---
        df = pd.DataFrame(forecast_data)
        df["datetime"] = pd.to_datetime(df["datetime"])
        df["date"] = df["datetime"].dt.date
        daily_rain = df.groupby("date")["rain"].sum().reset_index()

        colors = [classify_risk(r)[1] for r in daily_rain["rain"]]
        st.subheader("📊 Daily Rainfall Forecast (mm)")
        fig, ax = plt.subplots()
        ax.bar(daily_rain["date"], daily_rain["rain"], color=colors, edgecolor="black")
        st.pyplot(fig)

    else:
        st.success("✅ No flood risk detected.")

# Button 2: Test WhatsApp Alert
if st.button("Test WhatsApp Alert"):
    send_whatsapp_alert("✅ Test Alert: WhatsApp system is working!")
