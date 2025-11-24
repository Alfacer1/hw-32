
const API_KEY = "d5d41b55";
const API_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;
const DEBOUNCE_DELAY_MS = 300;

//  1. ФУНКЦІЯ DEBOUNCING
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

//2. ФУНКЦІЇ ВІДОБРАЖЕННЯ 

const createMovieCard = (movie) => {
  const poster =
    movie.Poster && movie.Poster !== "N/A"
      ? `<img src="${movie.Poster}" alt="Постер ${movie.Title}" class="movie-poster">`
      : `<div class="movie-poster-placeholder">Постер недоступний</div>`;

  return `
        <div class="movie-card">
            ${poster}
            <div class="movie-info">
                <h3>${movie.Title}</h3>
                <p><strong>Рік:</strong> ${movie.Year || "N/A"}</p>
                <p><strong>Тип:</strong> ${movie.Type || "N/A"}</p>
            </div>
        </div>
    `;
};

const displayResults = (movies) => {
  if (!resultsContainer || !statusMessage) return;

  statusMessage.textContent = "";

  if (movies && movies.length > 0) {
    const movieCardsHtml = movies.map(createMovieCard).join("");
    resultsContainer.innerHTML = movieCardsHtml;
  } else {
    resultsContainer.innerHTML = "";
    statusMessage.textContent = "⚠️ Фільмів за вашим запитом не знайдено.";
  }
};

// 3. ЛОГІКА ПОШУКУ

const fetchMovies = async (query) => {
  if (!resultsContainer || !statusMessage) return;

  if (query.length < 2) {
    statusMessage.textContent = "Введіть принаймні 2 символи для пошуку...";
    resultsContainer.innerHTML = "";
    return;
  }

  statusMessage.textContent = "Завантаження результатів...";

  try {
    const response = await fetch(`${API_URL}&s=${query}`);

    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status}`);
    }

    const data = await response.json();

    if (data.Response === "True") {
      displayResults(data.Search);
    }
    else if (
      data.Error === "Incorrect IMDb ID." ||
      data.Error === "Movie not found!"
    ) {
      displayResults([]);
    }
    else if (response.status === 401 || data.Error === "Invalid API key!") {
      throw new Error("Invalid API key. Check the key in script.js.");
    }
    else {
      throw new Error(data.Error || "Unknown API error.");
    }
  } catch (error) {
    console.error("Помилка під час отримання даних:", error);
    resultsContainer.innerHTML = "";
    statusMessage.textContent = `❌ Помилка: ${error.message}`;
  }
};

// 4. ІНІЦІАЛІЗАЦІЯ

let searchInput, resultsContainer, statusMessage;

document.addEventListener("DOMContentLoaded", () => {
  searchInput = document.getElementById("searchInput");
  resultsContainer = document.getElementById("resultsContainer");
  statusMessage = document.getElementById("statusMessage");

  if (!searchInput || !resultsContainer || !statusMessage) {
    console.error(
      "Помилка: Не знайдено один або кілька елементів DOM. Перевірте ID в index.html!"
    );
    return;
  }

  const debouncedFetchMovies = debounce(fetchMovies, DEBOUNCE_DELAY_MS);

  searchInput.addEventListener("input", (event) => {
    const query = event.target.value.trim();

    if (query.length > 0) {
      debouncedFetchMovies(query);
    } else {
      statusMessage.textContent = "Введіть назву фільму для початку пошуку.";
      resultsContainer.innerHTML = "";
    }
  });

  statusMessage.textContent = "Введіть назву фільму для початку пошуку.";
});
