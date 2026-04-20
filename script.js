 // ── ADD YOUR API KEY HERE ──
 const API_KEY = "ea9cdf68487a99cd36415a986e829fc3";
 const BASE    = "https://api.openweathermap.org/data/2.5";

 // Run search when user presses Enter
 document.getElementById("cityInput")
   .addEventListener("keydown", e => { if (e.key === "Enter") search(); });

 // ── MAIN SEARCH FUNCTION ──
 async function search() {
   const city = document.getElementById("cityInput").value.trim();
   if (!city) return showError("Please enter a city name.");

   clearError();
   showLoader(true);

   try {
     // Fetch current weather AND forecast at the same time
     const [curRes, fcRes] = await Promise.all([
       fetch(`${BASE}/weather?q=${city}&appid=${API_KEY}&units=metric`),
       fetch(`${BASE}/forecast?q=${city}&appid=${API_KEY}&units=metric`)
     ]);

     // Handle errors from the API
     if (!curRes.ok) {
       if (curRes.status === 404) throw new Error("City not found. Check spelling.");
       if (curRes.status === 401) throw new Error("Invalid API key. Check your key.");
       throw new Error("Something went wrong. Try again.");
     }

     // Convert responses to JSON
     const cur = await curRes.json();
     const fc  = await fcRes.json();

     showWeather(cur);   // fill the card
     showForecast(fc);   // fill the forecast row

   } catch (err) {
     showError(err.message);
   } finally {
     showLoader(false);  // always hide loader
   }
 }

 // ── FILL CURRENT WEATHER CARD ──
 function showWeather(d) {
   document.getElementById("city").textContent     = `${d.name}, ${d.sys.country}`;
   document.getElementById("icon").textContent     = getEmoji(d.weather[0].id);
   document.getElementById("temp").textContent     = `${Math.round(d.main.temp)}°C`;
   document.getElementById("desc").textContent     = d.weather[0].description;
   document.getElementById("humidity").textContent = `${d.main.humidity}%`;
   document.getElementById("wind").textContent     = `${Math.round(d.wind.speed * 3.6)} km/h`;
   document.getElementById("feels").textContent    = `${Math.round(d.main.feels_like)}°C`;
   document.getElementById("pressure").textContent = `${d.main.pressure} hPa`;

   document.getElementById("card").style.display = "block"; // show the card
 }

 // ── FILL 5-DAY FORECAST ──
 function showForecast(data) {
   const grid = document.getElementById("fcGrid");
   grid.innerHTML = ""; // clear old forecast

   // API gives 3-hour slots — pick one reading per day (every 8th = 24hrs)
   const daily = data.list.filter((_, i) => i % 8 === 0).slice(0, 5);

   daily.forEach(day => {
     const date = new Date(day.dt * 1000);
     const name = date.toLocaleDateString("en-US", { weekday: "short" });

     const item = document.createElement("div");
     item.className = "fc-item";
     item.innerHTML = `
       <div class="day">${name}</div>
       <div class="ico">${getEmoji(day.weather[0].id)}</div>
       <div class="hi">${Math.round(day.main.temp_max)}°</div>
       <div class="lo">${Math.round(day.main.temp_min)}°</div>
     `;
     grid.appendChild(item);
   });

   document.getElementById("forecast").style.display = "block"; // show forecast
 }

 // ── WEATHER EMOJI based on condition ID ──
 // Full list: https://openweathermap.org/weather-conditions
 function getEmoji(id) {
   if (id < 300) return "⛈";   // thunderstorm
   if (id < 400) return "🌦";   // drizzle
   if (id < 600) return "🌧";   // rain
   if (id < 700) return "❄";    // snow
   if (id < 800) return "🌫";   // fog/mist
   if (id === 800) return "☀";  // clear sky
   if (id <= 802) return "⛅";  // few/scattered clouds
   return "☁";                  // overcast
 }

 // ── SMALL HELPER FUNCTIONS ──
 function showError(msg)    { document.getElementById("error").textContent = msg; }
 function clearError()      { document.getElementById("error").textContent = ""; }
 function showLoader(show)  { document.getElementById("loader").style.display = show ? "block" : "none"; }