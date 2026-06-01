function normalizeText(value) {
    if (!value) return "";
    return value.toString().trim();
}

function demoImageForTopic(name) {
    const lowerName = name.toLowerCase();
    
    // Map các từ khóa liên quan đến môn học sang ảnh Unsplash tương ứng
    const imageMap = {
        "toán": "https://cdn.tgdd.vn/Files/2020/12/02/1310915/microsoftmathsolver3-_3000x1688-800-resize.jpg", // Ảnh toán học
        "tin học": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop",
        "công nghệ": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1000&auto=format&fit=crop", // Ảnh công nghệ
        "lịch sử": "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=1000&auto=format&fit=crop",
        "địa lý": "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1000&auto=format&fit=crop",
        "anh": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop",
        "văn": "https://images.unsplash.com/photo-1455390582262-044cdead277a?q=80&w=1000&auto=format&fit=crop",
        "Hóa": "https://images.unsplash.com/photo-1532187863486-abf91ad1b260?q=80&w=1000&auto=format&fit=crop", // Ảnh hóa học
        "sinh": "https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1000&auto=format&fit=crop",
        "lý": "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=1000&auto=format&fit=crop",
        "kinh tế và pháp luật": "https://s-aicmscdn.vietnamhoinhap.vn/vnhn-media/18/7/20/7_phap-luat-kinh-te.jpg?md5=WC7RTWwahug4d7SC1DTmCw&expires=1780280336",
        "kỹ năng mềm": "https://unica.vn/media/imagesck/1628308833_tam-quan-trong-ky-nang-mem-va-ky-nang-cung.png?v=1628308833"
    };
    for (const key in imageMap) {
        if (lowerName.includes(key)) {
            return imageMap[key];
        }
    }

    // Ảnh mặc định nếu không khớp từ khóa nào
    return "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1000&auto=format&fit=crop";
}

$(document).ready(function () {
    // 0. Cấu hình giao diện Sáng/Tối
    const themeToggle = document.getElementById("themeToggle");
    const savedTheme = localStorage.getItem("spark-theme") || "dark";

    const applyTheme = (theme) => {
        document.body.dataset.theme = theme;
        if (themeToggle) {
            themeToggle.innerHTML = theme === "dark" 
                ? '<i class="bi bi-moon-fill"></i> Tối' 
                : '<i class="bi bi-sun-fill"></i> Sáng';
        }
    };

    applyTheme(savedTheme);

    let currentQuestions = [];

    // 1. Load danh sách chủ đề
    async function init() {
        try {
            const topics = await API.fetchData("topics");
            const safeTopics = Array.isArray(topics) ? topics : [];

            if (safeTopics.length === 0) {
                $('#topic-list').html('<div class="col-12"><div class="alert alert-info mb-0">Hiện chưa có chủ đề nào để hiển thị. Vui lòng thử lại sau.</div></div>');
                return;
            }

            const html = safeTopics.map((t, index) => {
                const name = normalizeText(t.name || `Chủ đề ${index + 1}`);
                const description = normalizeText(t.description) || "Bộ câu hỏi được thiết kế để giúp bạn luyện tập nhanh và hiệu quả.";
                const image = /^(https?:)?\/\//i.test(String(t.image || ""))
                    ? t.image
                    : demoImageForTopic(name);

                return `
                    <div class="col-lg-4 col-md-6 subject-item">
                        <article class="topic-card subject-card h-100">
                            <div class="subject-visual">
                                <img src="${image}" alt="${name}" />
                            </div>
                            <div class="subject-body">
                                <p class="eyebrow">Môn học</p>
                                <h5 class="topic-title">${name}</h5>
                                <p class="topic-desc">${description}</p>
                                <div class="subject-footer">
                                    <span class="subject-pill">⚡ Bắt đầu ngay</span>
                                    <button class="btn btn-primary topic-btn" onclick="startQuiz('${t.id}', '${name.replace(/'/g, "\\'")}')">Bắt đầu làm bài</button>
                                </div>
                            </div>
                        </article>
                    </div>`;
            }).join('');

            $('#topic-list').html(html);
        } catch (error) {
            console.error('Lỗi khi tải chủ đề:', error);
            $('#topic-list').html('<div class="col-12"><div class="alert alert-warning mb-0">Không thể tải danh sách chủ đề lúc này. Vui lòng kiểm tra kết nối hoặc thử lại sau.</div></div>');
        }
    }

    function updateQuizProgress() {
        const answered = currentQuestions.filter((q, i) => $(`input[name="q${i}"]:checked`).length > 0).length;
        $('#quiz-progress').text(`${answered}/${currentQuestions.length} câu`);
    }

    // 2. Bắt đầu làm bài
    window.startQuiz = async (topicId, topicName) => {
        try {
            const allQuestions = await API.fetchData("questions");
            const safeQuestions = Array.isArray(allQuestions) ? allQuestions : [];
            currentQuestions = safeQuestions.filter(q => q.topicId == topicId);

            if (currentQuestions.length === 0) {
                alert("Chủ đề này chưa có câu hỏi!");
                return;
            }

            $(".hero").addClass("d-none");
            $("#topics .section-heading").addClass("d-none");
            $("#why").addClass("d-none"); // Ẩn lý do nên dùng khi làm bài
            $('#topic-container').addClass('d-none');
            $('#quiz-section').removeClass('d-none');
            $('#quiz-title').text(topicName);
            $('#btn-submit').text('Nộp bài ngay').prop('disabled', false);

            const html = currentQuestions.map((q, i) => `
                <article class="quiz-question-card">
                    <div class="quiz-question-meta">
                        <span class="quiz-question-number">Câu ${i + 1}</span>
                        <span class="quiz-question-level">${q.level || 'Trắc nghiệm'}</span>
                    </div>
                <h4 class="quiz-question-text">${q.content}</h4>
                <div class="quiz-options">
                    ${q.options.map((opt, idx) => `
                        <label class="quiz-option-card" for="q${i}_${idx}">
                            <input type="radio" name="q${i}" value="${idx}" id="q${i}_${idx}">
                            <span class="quiz-option-mark">${String.fromCharCode(65 + idx)}</span>
                            <span class="quiz-option-text">${opt}</span>
                        </label>`).join('')}
                </div>
            </article>`).join('');

            $('#question-container').html(html);
            updateQuizProgress();
        } catch (error) {
            console.error('Lỗi khi tải câu hỏi:', error);
            alert('Không thể tải câu hỏi lúc này. Vui lòng thử lại sau.');
        }
    };

    // Khi quay lại danh sách, hiện lại hero
    $('#btn-back-topics').click(function() {
        $(".hero").removeClass("d-none");
        $("#topics .section-heading").removeClass("d-none");
        $("#why").removeClass("d-none");
        $('#quiz-section').addClass('d-none');
        $('#topic-container').removeClass('d-none');
    });

    // Sự kiện nút đổi theme
    $('#themeToggle').click(function() {
        const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
        localStorage.setItem("spark-theme", nextTheme);
        applyTheme(nextTheme);
    });

    $('#question-container').on('change', 'input[type="radio"]', function () {
        $(this).closest('.quiz-option-card').addClass('selected');
        $(this).closest('.quiz-options').find('.quiz-option-card').not($(this).closest('.quiz-option-card')).removeClass('selected');
        updateQuizProgress();
    });

    // 3. Nộp bài
    $('#btn-submit').click(async function () {
        let score = 0;
        $(this).prop('disabled', true).text('Đã nộp bài');

        currentQuestions.forEach((q, i) => {
            const selected = $(`input[name="q${i}"]:checked`).val();
            const $questionCard = $('.quiz-question-card').eq(i);
            const $options = $questionCard.find('.quiz-option-card');

            $options.each(function (idx) {
                $(this).find('input').prop('disabled', true); // Vô hiệu hóa lựa chọn

                // Hiển thị đáp án đúng/sai
                if (idx == q.correct_answer) {
                    $(this).addClass('border-success bg-success-subtle shadow-sm');
                    $(this).append('<span class="ms-auto badge bg-success"><i class="bi bi-check-lg"></i> Đáp án đúng</span>');
                } else if (selected == idx) {
                    $(this).addClass('border-danger bg-danger-subtle');
                    $(this).append('<span class="ms-auto badge bg-danger"><i class="bi bi-x-lg"></i> Sai</span>');
                }
            });

            if (selected == q.correct_answer) score++;
        });

        const percent = Math.round((score / currentQuestions.length) * 100);
        $('#result-body').html(`
            <div class="py-3 text-center">
                <i class="bi bi-check-circle-fill text-success display-1"></i>
                <h3 class="mt-3">Bạn đạt: ${percent}%</h3>
                <p class="fs-5">Đúng ${score}/${currentQuestions.length} câu.</p>
                <p class="text-muted small">Cuộn xuống danh sách câu hỏi để xem chi tiết đáp án.</p>
            </div>
        `);
        new bootstrap.Modal($('#resultModal')).show();

        // Lưu kết quả
        await API.create("results", {
            studentName: "Học sinh",
            topicId: currentQuestions[0].topicId,
            score: percent,
            date: new Date().toLocaleString('vi-VN')
        });
    });

    $('#historyButton').click(openHistory);

    init();
});

async function openHistory() {
    $('#history-loading').removeClass('d-none');
    $('#history-content').addClass('d-none');
    $('#history-empty').addClass('d-none');

    try {
        const [topics, results] = await Promise.all([
            API.fetchData('topics'),
            API.fetchData('results')
        ]);

        const topicMap = topics.reduce((map, topic) => {
            map[topic.id] = topic.name;
            return map;
        }, {});

        const sortedResults = results
            .slice()
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        const rows = sortedResults.map(result => {
            return `<tr>
                        <td>${result.date}</td>
                        <td>${topicMap[result.topicId] || 'Không rõ'}</td>
                        <td><span class="badge bg-success">${result.score}%</span></td>
                    </tr>`;
        }).join('');

        $('#history-table-body').html(rows);
        if (rows.length === 0) {
            $('#history-empty').removeClass('d-none');
        }

        $('#history-loading').addClass('d-none');
        $('#history-content').removeClass('d-none');
        new bootstrap.Modal($('#historyModal')).show();
    } catch (error) {
        $('#history-loading').html(`<p class="text-danger">Không thể tải lịch sử. Vui lòng thử lại sau.</p>`);
        console.error(error);
    }
}

// Tìm kiếm môn học
$("#searchSubject").on("keyup", function () {
  const keyword = $(this).val().toLowerCase().trim();

  $(".subject-item").each(function () {
    const text = normalizeText($(this).text()).toLowerCase();
    const matches = text.includes(keyword);
    $(this).toggle(matches);
  });
});

// Xử lý đăng nhập Admin
const ADMIN_USERNAME = "admin123";
const ADMIN_PASSWORD = "1234567";

$("#openAdminLoginBtn").click(function() {
    new bootstrap.Modal(document.getElementById('adminLoginModal')).show();
});

$("#adminLoginForm").submit(function(e) {
    e.preventDefault();
    const username = $("#adminUsername").val();
    const password = $("#adminPassword").val();
    const errorDiv = $("#adminLoginError");

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Đăng nhập thành công
        localStorage.setItem('adminLoggedIn', 'true');
        window.location.href = 'admin.html';
    } else {
        // Đăng nhập thất bại
        errorDiv.removeClass('d-none');
        $("#adminPassword").val('');
    }
});