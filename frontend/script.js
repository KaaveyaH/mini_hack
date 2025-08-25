let questions = [];
let currentQuestion = 0;
let userAnswers = {};
let totalQuestions = 0;

document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("quiz-box")) {
    await loadQuestions();

    document.getElementById("next-btn").addEventListener("click", () => {
      if (currentQuestion < totalQuestions - 1) {
        currentQuestion++;
        showQuestion();
      } else {
        submitQuiz();
      }
    });
  }
});

async function loadQuestions() {
  try {
    const res = await fetch("http://localhost:5000/questions");
    questions = await res.json();
    totalQuestions = questions.length;
    showQuestion();
  } catch (err) {
    console.error("Error fetching questions:", err);
  }
}

function showQuestion() {
  const q = questions[currentQuestion];
  document.getElementById("question-text").textContent = q.question;

  const optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  q.options.forEach(option => {
    const btn = document.createElement("button");
    btn.textContent = option;
    btn.classList.add("option-btn");
    btn.onclick = () => {
      userAnswers[q.id] = option;
      document.querySelectorAll(".option-btn").forEach(b => b.style.background = "#f0f0f0");
      btn.style.background = "#90EE90"; // highlight selected
    };
    optionsDiv.appendChild(btn);
  });
}

async function submitQuiz() {
  try {
    const res = await fetch("http://localhost:5000/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: userAnswers })
    });

    const result = await res.json();

    document.getElementById("quiz-box").classList.add("hidden");
    document.getElementById("result-box").classList.remove("hidden");
document.getElementById("score-text").textContent =
  `You scored ${result.score} out of ${result.total}`;

// Grading Graph
const ctx = document.getElementById("scoreChart").getContext("2d");
new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["Correct", "Wrong"],
    datasets: [{
      label: "Quiz Performance",
      data: [result.score, result.total - result.score],
      backgroundColor: ["#4caf50", "#f44336"]
    }]
  },
  options: {
    responsive: true,
    plugins: { legend: { display: false } }
  }
});
  } catch (err) {
    console.error("Error submitting quiz:", err);
  }
}
