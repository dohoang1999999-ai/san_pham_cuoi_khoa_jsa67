
const API_KEY = "a6b71ba796ac350b421a693ce9f8c711";
const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

async function getMovies(endpoint) {
    try {
        const url = new URL(API_URL + endpoint);
        url.searchParams.set("api_key", API_KEY);
        url.searchParams.set("language", "vi-VN");

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Lỗi API: " + response.status);
        }

        const data = await response.json();
        return data.results || [];

    } catch (error) {
        console.error("Lỗi tải phim:", error);
        return [];
    }
}


function displayMovies(movies, elementId) {
    const container = document.getElementById(elementId);

    if (!movies || movies.length === 0) {
        container.innerHTML = "Không có phim.";
        return;
    }

    container.innerHTML = movies.map(movie => `
        <div class="movie">
            <a href="detail.html?id=${movie.id}">
                <img src="${IMAGE_URL + movie.poster_path}" alt="${movie.title}">
            </a>
            <h3>${movie.title}</h3>
            <p>${movie.release_date || "Chưa cập nhật"}</p>
            <p>⭐ ${movie.vote_average}</p>
            <a class="btn" href="detail.html?id=${movie.id}">Chi tiết</a>
        </div>
    `).join("");
}


async function loadHomeMovies() {
    const popular = await getMovies("/movie/popular");
    const nowPlaying = await getMovies("/movie/now_playing");
    const topRated = await getMovies("/movie/top_rated");

    displayMovies(popular, "popularMovies");
    displayMovies(nowPlaying, "nowPlayingMovies");
    displayMovies(topRated, "topRatedMovies");
}

loadHomeMovies();
