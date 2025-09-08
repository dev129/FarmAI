import streamlit as st
import requests
import pandas as pd
import matplotlib.pyplot as plt

# --- Page setup ---
st.set_page_config(page_title="Flood Alert System", layout="wide")

st.markdown("""
    <style>
    .stButton>button {
        background: linear-gradient(135deg, #22c55e, #16a34a);
        color: white;
        border-radius: 10px;
        padding: 0.5rem 1rem;
    }
    </style>
""", unsafe_allow_html=True)

st.title("🌧️ Flood Alert System")
st.write("Get notified if heavy rainfall is expected in your current area.")

# --- API Key (yours) ---
API_KEY = "1c65e384cf2bfd47db88deacce6f2a5e"

# --- Function to get user location by IP ---
def get_location():
    try:
        res = requests.get("https://ipinfo.io/json")
        data = res.json()
        loc = data["loc"].split(",")
        lat, lon = float(loc[0]), float(loc[1])
        city = data.get("city", "Unknown City")
        region = data.get("region", "")
        country = data.get("country", "")
        return lat, lon, f"{city}, {region}, {country}"
    except Exception as e:
        st.error(f"Could not detect location: {e}")
        # Default fallback: Jaipur
        return 26.7563, 75.8135, "Manipal University Jaipur"

# --- Helper: classify flood risk ---
def classify_risk(rain):
    if rain > 40:
        return "🌊 High Flood Risk", "red"
    elif rain > 20:
        return "🌧️ Moderate Flood Risk", "yellow"
    elif rain > 10:
        return "🌱 Low Flood Risk", "green"
    else:
        return None, "green"

# --- Function to fetch flood alerts ---
def get_flood_alert(lat, lon):
    forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    weather_url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"

    try:
        response = requests.get(forecast_url)
        response.raise_for_status()
        data = response.json()
        alerts = []
        forecast_data = []

        for item in data.get('list', []):
            rain = item.get('rain', {}).get('3h', 0)
            dt_txt = item.get('dt_txt', "Unknown time")
            risk, _ = classify_risk(rain)
            forecast_data.append({"datetime": dt_txt, "rain": rain})
            if risk:
                alerts.append(f"{risk} → {rain} mm at {dt_txt}")

        return alerts, forecast_data, "forecast"

    except requests.RequestException:
        # Fall back to Current Weather API
        try:
            res = requests.get(weather_url)
            res.raise_for_status()
            data = res.json()
            rain = data.get("rain", {}).get("1h", 0)
            alerts = []
            if rain > 10:
                risk, _ = classify_risk(rain)
                alerts.append(f"{risk} → {rain} mm (last 1h)")
            forecast_data = [{"datetime": "Now", "rain": rain}]
            return alerts, forecast_data, "weather"
        except Exception as e:
            st.error(f"Error fetching weather data: {e}")
            return [], [], "error"

# --- Main App ---
lat, lon, location_name = get_location()
st.info(f"📍 Location detected: {location_name} (Lat: {lat}, Lon: {lon})")

if st.button("Check Flood Alerts"):
    alerts, forecast_data, source = get_flood_alert(lat, lon)

    if alerts:
        st.error("🚨 Flood Risk Detected!")
        for alert in alerts:
            st.write(alert)

        # --- Extra Flood Risk Explanation ---
        st.warning("""
        🌊 Heavy rainfall increases the chances of flooding due to:
        - **Stream Stage (Water Height):** Rising river/stream levels may exceed flood thresholds.
        - **Rainfall Accumulation & Intensity:** More rain in less time = faster flooding.
        - **Flow Rate (Discharge):** Faster river flow raises flood danger.
        - **Soil Saturation:** Wet ground cannot absorb more water → runoff increases.
        - **Geography & Topography:** Low-lying areas and valleys are at higher risk.

        👉 Stay alert and follow local weather advisories.
        """)
    else:
        st.success("✅ No heavy rain detected for the next few days.")

    # --- Show daily rainfall summary chart (only if forecast API worked) ---
    if source == "forecast" and forecast_data:
        df = pd.DataFrame(forecast_data)
        df["datetime"] = pd.to_datetime(df["datetime"])
        df["date"] = df["datetime"].dt.date
        daily_rain = df.groupby("date")["rain"].sum().reset_index()

        # Assign colors based on risk
        colors = []
        for rain in daily_rain["rain"]:
            _, color = classify_risk(rain)
            colors.append(color)

        st.subheader("📊 Daily Rainfall Forecast (mm)")
        fig, ax = plt.subplots(figsize=(6, 4))
        ax.bar(daily_rain["date"], daily_rain["rain"], color=colors, edgecolor="black")
        ax.set_ylabel("Rainfall (mm)")
        ax.set_xlabel("Date")
        ax.set_title("Rainfall per Day (Color-Coded by Flood Risk)")

        # --- Add custom legend ---
        import matplotlib.patches as mpatches
        legend_patches = [
            mpatches.Patch(color="green", label="Low Risk (<20 mm)"),
            mpatches.Patch(color="yellow", label="Moderate Risk (20–40 mm)"),
            mpatches.Patch(color="red", label="High Risk (>40 mm)")
        ]
        ax.legend(handles=legend_patches, loc="upper right")

        st.pyplot(fig)
        
        
