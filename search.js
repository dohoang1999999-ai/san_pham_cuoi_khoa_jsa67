
const API_KEY = "a6b71ba796ac350b421a693ce9f8c711";
const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

const movieList = document.getElementById("movieList");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

async function searchMovies() {
    const keyword = searchInput.value.trim();

    if (!keyword) {
        movieList.innerHTML = "<p>Vui lòng nhập tên phim.</p>";
        return;
    }

    movieList.innerHTML = "<p>Đang tìm phim...</p>";

    try {
        const url = new URL(API_URL + "/search/movie");
        url.searchParams.set("api_key", API_KEY);
        url.searchParams.set("language", "vi-VN");
        url.searchParams.set("query", keyword);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Lỗi API: " + response.status);
        }

        const data = await response.json();
        displayMovies(data.results || []);

    } catch (error) {
        console.error("Lỗi tìm phim:", error);
        movieList.innerHTML = "<p>Lỗi kết nối API.</p>";
    }
}

function displayMovies(movies) {
    movieList.innerHTML = "";

    if (movies.length === 0) {
        movieList.innerHTML = "<p>Không tìm thấy phim.</p>";
        return;
    }

    movies.forEach(movie => {
        movieList.innerHTML += `
            <div class="movie">
                <img src="${movie.poster_path ? IMAGE_URL + movie.poster_path : ''}" alt="${movie.title || 'Phim'}">
                <h3>${movie.title || "Chưa có tên"}</h3>
                <p>${movie.release_date || "Chưa cập nhật"}</p>
                <p>Đánh giá: ${movie.vote_average ?? "Chưa có"}</p>
            </div>
        `;
    });
}

searchButton.addEventListener("click", searchMovies);

searchInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        searchMovies();
    }
});
