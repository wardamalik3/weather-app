const weatherApiKey = 'cd45ab9b2ade007d0f461f7b8afc078c'; 
const geminiApiKey='AIzaSyBanHpshETHvIGQ2IoKS46qFPUbUhgdM2s'; 
const tempref = document.querySelector('.temp');
const iconref = document.getElementById('icon');
const textref = document.querySelector('.text');
const feelval = document.querySelector('#feellike');
const windRef = document.getElementById('wind');  
const humidityRef = document.getElementById('humidity'); 
const pressureRef = document.getElementById('pressure'); 
const countryname = document.querySelector('.countryname');
let temptobechange; // Declare the variable at the top
let forecastList = []; 
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('userInput');


let barChart, pieChart, lineChart;

window.onload = function() {
    fetchApi('Islamabad');
};

function getinput() {
    let city = document.querySelector('#searchcity').value;
    if (city) {
        fetchApi(city);
    } else {
        alert('Please enter a city name');
    }
}

async function fetchApi(city) {
    const apiKey = weatherApiKey;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log(data);
        if (data.cod !== 200) {
            throw new Error(data.message); 
        }

        const { temp, feels_like, humidity, pressure } = data.main;
        const { icon, description } = data.weather[0];
        const windSpeedMps = data.wind.speed;

        temptobechange = temp; 
        console.log(`The temp in deg C is: ${temptobechange}`);
        countryname.innerHTML = `${data.name}`; 
        tempref.innerHTML = `${temp}°C`;
        iconref.src = `http://openweathermap.org/img/wn/${icon}.png`;
        iconref.alt = description;
        textref.innerHTML = description;
        feelval.innerHTML = `Feels like: ${feels_like}°C`;
        windRef.innerHTML = `<i class="fa fa-cloud" aria-hidden="true"></i> Wind: ${windSpeedMps} m/s`;
        humidityRef.innerHTML = `<i class="fa fa-tint" aria-hidden="true"></i> Humidity: ${humidity}%`;
        pressureRef.innerHTML = `<i class="fas fa-gauge"></i> Pressure: ${pressure} hPa`;

      
        const forecast = await getForecast(data.coord.lat, data.coord.lon);
        if (forecast) {
            createCharts(forecast); 
        }

        document.querySelector('#searchcity').value = "";
    } catch (error) {
        console.error('Error fetching data:', error);
        tempref.innerHTML = 'Unable to fetch data';
        textref.innerHTML = '';
    }
}

async function getForecast(lat, lon) {
    const apiKey = weatherApiKey;
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        const data = await response.json();
        console.log(data);
        return data;
    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

const toggleball = document.querySelector('.toggleball'); 
const checkbox = document.getElementById('checkbox1');

checkbox.addEventListener('change', () => {
 
    if (checkbox.checked) {
       
        const fahrenheit = (temptobechange * 9/5) + 32;
        tempref.innerHTML = `${fahrenheit.toFixed(2)}°F`;
    } else {
        // Show Celsius again
        tempref.innerHTML = `${temptobechange}°C`;
    }
});

/// CHARTTTTSS CREATINGGG

function createCharts(forecast) {
    const labels = [];
    const temps = [];
    let sunnyCount = 0, cloudyCount = 0, rainyCount = 0;

    // Looppppp through the forecast and calculate weather conditions
    for (let i = 0; i < forecast.list.length; i += 8) {  
        const date = new Date(forecast.list[i].dt * 1000); 
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' })); 
        temps.push(forecast.list[i].main.temp); 

        const weather = forecast.list[i].weather[0].main.toLowerCase();
        if (weather === 'clear') sunnyCount++;
        else if (weather === 'clouds') cloudyCount++;
        else if (weather === 'rain') rainyCount++;
    }

    if (barChart) barChart.destroy();
    if (pieChart) pieChart.destroy();
    if (lineChart) lineChart.destroy();

    // Create bar chart
    const ctxBar = document.getElementById('barChart').getContext('2d');
    barChart = new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperature (°C)',
                data: temps,
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        },
        options: { scales: { y: { beginAtZero: true } } }
    });

    // Update pie chart data based on weather conditions
    const pieData = {
        labels: ['Sunny', 'Cloudy', 'Rainy'],
        datasets: [{
            label: 'Weather Conditions',
            data: [sunnyCount, cloudyCount, rainyCount],
            backgroundColor: [
                'rgba(255, 206, 86, 0.2)', 
                'rgba(75, 192, 192, 0.2)', 
                'rgba(255, 99, 132, 0.2)'
            ],
            borderColor: [
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(255, 99, 132, 1)'
            ],
            borderWidth: 1
        }]
    };

    const ctxPie = document.getElementById('pieChart').getContext('2d');
    pieChart = new Chart(ctxPie, {
        type: 'pie',
        data: pieData,
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                title: { display: true, text: 'Weather Conditions' }
            }
        }
    });

    // Create line chart
    const lineData = {
        labels: labels,
        datasets: [{
            label: 'Temperature (°C)',
            data: temps,
            fill: false,
            borderColor: 'rgba(75, 192, 192, 1)',
            tension: 0.1
        }]
    };

    const ctxLine = document.getElementById('lineChart').getContext('2d');
    lineChart = new Chart(ctxLine, {
        type: 'line',
        data: lineData,
        options: {
            responsive: true,
            plugins: { 
                legend: { position: 'top' },
                title: { display: true, text: 'Temperature Changes for the Next 5 Days' }
            },
            scales: { y: { beginAtZero: true } }
        }
    });
}



// tableee.htmlll code logiiicc 

async function getinputofforecast() {
    const city = document.querySelector('#searchcity').value;
    if (city) {
        const apiKey = 'cd45ab9b2ade007d0f461f7b8afc078c'; // Your API key
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

        try {
            const response = await fetch(url);
            const data = await response.json();
            console.log(data);
            if (data.cod !== '200') {
                throw new Error(data.message); 
            }

            forecastList = data.list; 
            populateForecastTable(forecastList);

            document.querySelector('#searchcity').value = ""; // Clear input field
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Unable to fetch data for the specified city. Please try again.');
        }
    } else {
        alert('Please enter a city name');
    }
}

function populateForecastTable(forecastList) {
    const tableBody = document.querySelector('#forecastTable tbody');
    tableBody.innerHTML = ''; // Clear previous data


    for (let i = 0; i < forecastList.length; i += 8) { 
        const date = new Date(forecastList[i].dt * 1000); 
        const temp = forecastList[i].main.temp; 
        const weatherDescription = forecastList[i].weather[0].description; 
        const windSpeed = forecastList[i].wind.speed; 

        // Create a new row
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${date.toLocaleDateString()}</td>
            <td>${temp.toFixed(1)} °C</td>
            <td>${weatherDescription}</td>
            <td>${windSpeed} m/s</td>
        `;
        tableBody.appendChild(row); 
    }
}


function sortTemperatureAscending(forecastList) {
    forecastList.sort((a, b) => a.main.temp - b.main.temp); 
    populateForecastTable(forecastList); 
}


function sortTemperatureDescending(forecastList) {
    forecastList.sort((a, b) => b.main.temp - a.main.temp); // Sort by temperature descendingggg
    populateForecastTable(forecastList); // Re-populate the table with sorted data
}

/////// Function to filter and display only rainy days
function filterRainyDays(forecastList) {
    const rainyDays = forecastList.filter(item => item.weather[0].main.toLowerCase() === 'rain'); //// Filter rainy days
    populateForecastTable(rainyDays); //// Populate the table with only rainy days
}

//// Function to find and display the day with the highest temperature
function findHighestTemperature(forecastList) {
    const highestTemp = forecastList.reduce((max, item) => (item.main.temp > max.main.temp ? item : max), forecastList[0]);
    populateForecastTable([highestTemp]); 
}



////logic of chatbot



// Handle user input
document.getElementById('btnclass').addEventListener('click', handleUserInput);
document.getElementById('chat-input').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleUserInput();
  }
});

async function handleUserInput() {
  const userQuery = userInput.value.trim().toLowerCase();
  if (!userQuery) return; // Don't process if input is empty

  // Display user message in chatbox
  displayMessage(`You: ${userQuery}`);

  if (userQuery.includes('temperature') || userQuery.includes('weather')) {
    // Use regex to extract the city name from the query
    const cityMatch = userQuery.match(/temperature in ([a-zA-Z\s]+)/) || userQuery.match(/weather in ([a-zA-Z\s]+)/);

    if (cityMatch && cityMatch[1]) {
      const city = cityMatch[1].trim(); // Extracted city name
      displayMessage(`Chatbot: Fetching weather for ${city}...`);
      await fetchWeatherData(city);  // Fetch and display weather data for the matched city
    } else {
      displayMessage('Chatbot: Please specify a city for the weather.');
    }
  } else {
    displayMessage('Chatbot: I can only help with weather queries.');
  }

  // Clear input field after processing
  userInput.value = '';
}

// Function to fetch weather data from OpenWeather API
async function fetchWeatherData(city) {
  const apiKey = 'cd45ab9b2ade007d0f461f7b8afc078c'; // Your API key
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    if (data.cod !== 200) {
      throw new Error(data.message); // Handle error if city not found
    }

    // Extract weather data
    const { temp, feels_like, humidity, pressure } = data.main;
    const { icon, description } = data.weather[0];
    const windSpeedMps = data.wind.speed;

    // Display weather data in chatbox
    displayMessage(`Chatbot: The current temperature in ${data.name} is ${temp}°C.`);
    displayMessage(`Chatbot: Weather: ${description}`);
    displayMessage(`Chatbot: Feels like: ${feels_like}°C`);
    displayMessage(`Chatbot: Wind Speed: ${windSpeedMps} m/s`);
    displayMessage(`Chatbot: Humidity: ${humidity}%`);
    displayMessage(`Chatbot: Pressure: ${pressure} hPa`);

    // Optional: Fetch forecast data if needed
    // const forecast = await getForecast(data.coord.lat, data.coord.lon);
    // createCharts(forecast); // Generate charts if you want to display forecast
  } catch (error) {
    displayMessage(`Chatbot: Sorry, I couldn't fetch the weather for ${city}. Please try again.`);
    console.error('Error fetching weather data:', error);
  }
}

// Function to display messages in the chatbox
function displayMessage(message) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message');
  messageElement.innerText = message;
  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight; // Scroll to the bottom
}