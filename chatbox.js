
const GEMINI_API_KEY = "AQ.Ab8RN6KY9fRxJv5jLj4hJNZat-_oNyy8jzw-iICdFO8GAfBkSQ";
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const TMDB_API_KEY = "a6b71ba796ac350b421a693ce9f8c711";
const TMDB_API_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500";

let history = [];

const chatToggle = document.getElementById("chatToggle");
const chatWindow = document.getElementById("chatWindow");
const chatClose = document.getElementById("chatClose");
const chatSend = document.getElementById("chatSend");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

if (chatToggle && chatWindow && chatClose && chatSend && chatInput && chatMessages) {
    chatToggle.onclick = () => chatWindow.style.display = "block";
    chatClose.onclick = () => chatWindow.style.display = "none";
    chatSend.onclick = sendMessage;

    chatInput.addEventListener("keydown", e => {
        if (e.key === "Enter") sendMessage();
    });
}

function addMessage(text, type) {
    const div = document.createElement("div");
    div.className = type;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
}

async function searchMovies(query) {
    const response = await fetch(
        `${TMDB_API_URL}/search/movie?api_key=${TMDB_API_KEY}&language=vi-VN&query=${encodeURIComponent(query)}`
    );

    if (!response.ok) throw new Error("TMDB đang gặp sự cố");

    const data = await response.json();
    return data.results || [];
}

async function askGemini(prompt) {
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const response = await fetch(GEMINI_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": GEMINI_API_KEY
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: "Bạn là Cinemax AI, trợ lý tư vấn phim. Trả lời tiếng Việt, thân thiện, ngắn gọn. Ưu tiên dữ liệu phim được cung cấp, không bịa thông tin."
                        }]
                    },
                    contents: [
                        ...history,
                        { role: "user", parts: [{ text: prompt }] }
                    ],
                    generationConfig: {
                        maxOutputTokens: 800
                    }
                })
            });

            const data = await response.json();

            if (response.ok) {
                const answer = data.candidates?.[0]?.content?.parts
                    ?.map(part => part.text || "")
                    .join("");

                if (!answer) throw new Error("AI không trả về nội dung");

                return answer;
            }

            if ([429, 500, 502, 503, 504].includes(response.status) && attempt < 2) {
                await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 2000));
                continue;
            }

            if (response.status === 400 || response.status === 404) {
                throw new Error("Model AI không hợp lệ hoặc yêu cầu chưa đúng.");
            }

            if (response.status === 403) {
                throw new Error("API Key không có quyền sử dụng Gemini.");
            }

            if (response.status === 429) {
                throw new Error("AI đang quá tải hoặc đã hết hạn mức API.");
            }

            throw new Error(data.error?.message || "Không thể kết nối AI.");

        } catch (error) {
            if (attempt === 2 || !["Failed to fetch"].includes(error.message)) {
                throw error;
            }

            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    throw new Error("AI hiện không phản hồi.");
}

async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    addMessage(message, "user-message");
    chatInput.value = "";
    chatSend.disabled = true;

    const loading = addMessage("Cinemax AI đang suy nghĩ...", "bot-message");

    try {
        let movies = [];

        try {
            movies = await searchMovies(message);
        } catch (error) {
            console.warn("TMDB lỗi:", error.message);
        }

        const movieData = movies.slice(0, 5).map(movie => ({
            title: movie.title,
            overview: movie.overview,
            release_date: movie.release_date,
            rating: movie.vote_average
        }));

        const prompt = `
Câu hỏi của người dùng: ${message}

Dữ liệu phim từ TMDB:
${JSON.stringify(movieData)}

Hãy trả lời câu hỏi. Nếu có dữ liệu phim thì tư vấn dựa trên dữ liệu.
Nếu không có dữ liệu thì trả lời bình thường và không tự bịa thông tin phim.
`;

        const answer = await askGemini(prompt);

        loading.textContent = answer;

        history.push(
            { role: "user", parts: [{ text: prompt }] },
            { role: "model", parts: [{ text: answer }] }
        );

        if (history.length > 20) {
            history = history.slice(-20);
        }

        if (movies.length > 0) {
            addMessage("🎬 Phim tham khảo từ TMDB:", "bot-message");

            movies.slice(0, 3).forEach(movie => {
                if (!movie.poster_path) return;

                const card = document.createElement("div");
                card.style.cssText =
                    "display:flex;gap:10px;margin:10px 0;background:#1e293b;padding:8px;border-radius:10px;";

                const img = document.createElement("img");
                img.src = TMDB_IMAGE_URL + movie.poster_path;
                img.style.cssText = "width:65px;border-radius:8px;object-fit:cover;";

                const info = document.createElement("div");
                info.style.cssText = "color:white;white-space:pre-line;";
                info.textContent =
                    `${movie.title}\n⭐ ${movie.vote_average}\n${movie.release_date || "Chưa cập nhật"}`;

                card.append(img, info);
                chatMessages.appendChild(card);
            });
        }

    } catch (error) {
        console.error("Cinemax AI:", error);
        loading.textContent = "Xin lỗi đại ca, AI đang gặp sự cố. Vui lòng thử lại sau.";
    } finally {
        chatSend.disabled = false;
        chatInput.focus();
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}
