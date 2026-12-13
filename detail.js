
const API_KEY = "a6b71ba796ac350b421a693ce9f8c711";
const API_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const BACKDROP_URL = "https://image.tmdb.org/t/p/original";

const movieId = new URLSearchParams(window.location.search).get("id");
const movieDetail = document.getElementById("movieDetail");

async function loadDetail() {
    if (!movieId) {
        movieDetail.innerHTML = "<p>Không tìm thấy phim.</p>";
        return;
    }

    try {
        const res = await fetch(
            `${API_URL}/movie/${movieId}?api_key=${API_KEY}&language=vi-VN`
        );

        if (!res.ok) throw new Error("Lỗi API");

        const movie = await res.json();

        const videoRes = await fetch(
            `${API_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=vi-VN`
        );

        const videos = await videoRes.json();
        const trailer = videos.results.find(v =>
            v.site === "YouTube" && v.type === "Trailer"
        );

        movieDetail.innerHTML = `
            <div class="detail-banner" style="background-image:url('${BACKDROP_URL + movie.backdrop_path}')">
                <div class="detail-content">
                    <img src="${IMAGE_URL + movie.poster_path}" alt="${movie.title}">
                    <div class="detail-info">
                        <h1>${movie.title}</h1>
                        <p><b>Ngày phát hành:</b> ${movie.release_date || "Chưa cập nhật"}</p>
                        <p><b>Đánh giá:</b> ⭐ ${movie.vote_average}</p>
                        <p><b>Thể loại:</b> ${movie.genres.map(g => g.name).join(", ")}</p>
                        <p><b>Nội dung:</b> ${movie.overview || "Chưa có nội dung."}</p>
                        ${trailer ? `<a class="btn" href="https://www.youtube.com/watch?v=${trailer.key}" target="_blank">Xem trailer</a>` : ""}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        movieDetail.innerHTML = "<p>Không tải được thông tin phim.</p>";
        console.error(error);
    }
}

loadDetail();

