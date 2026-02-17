
import config from "./config.js";
const apiKey = config.apiKey;

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const unitSelect = document.getElementById("unitSelect");
const resultDiv = document.getElementById("result");
const historyDiv = document.getElementById("history");
const historyContainer = document.getElementById("historyContainer");

const map = L.map('map', { zoomControl: false }).setView([31.9522, 35.2332], 8);

// const map = L.map("map").setView([31.9522, 35.2332], 7);//current 

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

let markers = [];

let searchHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];


async function getWeather(city, unit) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${apiKey}`;//find

  // const url=`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) {
    resultDiv.textContent = "City not found!";//
    return;
  }
  const data = await res.json();


  const tempUnit = unit === "metric" ? "C" : "F";//edit

resultDiv.innerHTML = "";

const cityName = document.createElement("h3");
cityName.textContent = `${data.name}, ${data.sys.country}`;

const temp = document.createElement("p");
temp.textContent = `Temp: ${data.main.temp} ${tempUnit}`;


const weather= document.createElement("p");
weather.textContent = `Weather: ${data.weather[0].description}`;


resultDiv.appendChild(cityName);
resultDiv.appendChild(temp);
resultDiv.appendChild(weather);


  markers.forEach(marker => map.removeLayer(marker));//one var

   debugger;//
  const marker = L.marker([data.coord.lat, data.coord.lon]).addTo(map);
  markers = [marker];//
  map.setView([data.coord.lat, data.coord.lon], 7);

  
  addToHistory(data.name);
}//

function addToHistory(city) {
  if (!searchHistory.includes(city)) {
    searchHistory.push(city);
    saveHistory(); 
    showHistory();
  }
}
function saveHistory() {
  localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
}

function showHistory() {
  historyDiv.innerHTML = ""; 

  if (searchHistory.length > 0) {
    // historyContainer.style.display = "block";
    historyContainer.classList.remove("hidden");
    searchHistory.forEach(city => {
      const cityBtn = document.createElement("button");
      cityBtn.textContent = city;
      cityBtn.className="history-item";
      cityBtn.onclick = () => getWeather(city, unitSelect.value);

      historyDiv.appendChild(cityBtn);
    });

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.className = "remove-btn";
    removeBtn.onclick = () => {
      searchHistory.pop();
      saveHistory();
      showHistory();
    };

    historyDiv.appendChild(removeBtn);
  } 
  else {
    // historyContainer.style.display = "none";
      historyContainer.classList.add("hidden");
  }
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  const unit = unitSelect.value;
  if (city) {
    getWeather(city, unit);
    cityInput.value = "";
  }
});

showHistory();
