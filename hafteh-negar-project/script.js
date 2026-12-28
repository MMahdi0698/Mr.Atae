const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");
const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");
const resetButton = document.getElementById("resetButton");

const dayNames = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const todayIndex = (new Date().getDay() + 1) % 7;

let habits = [];

try {
  habits = JSON.parse(localStorage.getItem("haftehNegarHabits")) || [];
} catch (error) {
  habits = [];
}

function saveHabits() {
  localStorage.setItem("haftehNegarHabits", JSON.stringify(habits));
}

function toPersianNumber(number) {
  return Number(number).toLocaleString("fa-IR");
}

function getWeekRange() {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - todayIndex);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const format = date => date.toLocaleDateString("fa-IR", {
    day: "numeric",
    month: "short"
  });

  return `${format(start)} تا ${format(end)}`;
}

function getCompletion(checks) {
  const completed = checks.filter(Boolean).length;
  return {
    completed,
    percent: Math.round((completed / 7) * 100)
  };
}

function getBestStreak() {
  let best = 0;

  habits.forEach(habit => {
    let current = 0;

    habit.checks.forEach(isDone => {
      if (isDone) {
        current++;
        best = Math.max(best, current);
      } else {
        current = 0;
      }
    });
  });

  return best;
}

function updateStats() {
  const totalChecks = habits.length * 7;
  const doneChecks = habits.reduce((sum, habit) => {
    return sum + habit.checks.filter(Boolean).length;
  }, 0);

  const overallPercent = totalChecks === 0
    ? 0
    : Math.round((doneChecks / totalChecks) * 100);

  const todayDone = habits.filter(habit => habit.checks[todayIndex]).length;

  document.getElementById("overallPercent").textContent =
    `${toPersianNumber(overallPercent)}٪`;
  document.getElementById("overallCount").textContent =
    `${toPersianNumber(doneChecks)} از ${toPersianNumber(totalChecks)}`;
  document.getElementById("overallBar").style.width = `${overallPercent}%`;
  document.getElementById("bestStreak").textContent =
    toPersianNumber(getBestStreak());
  document.getElementById("todayCount").textContent =
    `${toPersianNumber(todayDone)} / ${toPersianNumber(habits.length)}`;
  document.getElementById("habitTotal").textContent =
    `${toPersianNumber(habits.length)} عادت`;
}

function createHabitRow(habit) {
  const row = document.createElement("article");
  row.className = "habit-row";

  const top = document.createElement("div");
  top.className = "habit-top";

  const titleWrap = document.createElement("div");
  titleWrap.className = "habit-title-wrap";

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "⌫";
  deleteButton.setAttribute("aria-label", `حذف ${habit.title}`);
  deleteButton.addEventListener("click", () => {
    habits = habits.filter(item => item.id !== habit.id);
    saveHabits();
    render();
  });

  const textWrap = document.createElement("div");
  const title = document.createElement("div");
  title.className = "habit-name";
  title.textContent = habit.title;

  const meta = document.createElement("div");
  meta.className = "habit-meta";

  const completion = getCompletion(habit.checks);
  meta.textContent = `${toPersianNumber(completion.completed)} از ۷ روز این هفته`;

  textWrap.append(title, meta);
  titleWrap.append(deleteButton, textWrap);

  const percent = document.createElement("div");
  percent.className = "habit-progress";
  percent.textContent = `${toPersianNumber(completion.percent)}٪`;

  top.append(titleWrap, percent);

  const days = document.createElement("div");
  days.className = "days";

  dayNames.forEach((dayName, index) => {
    const dayButton = document.createElement("button");
    dayButton.type = "button";
    dayButton.className = "day";
    dayButton.setAttribute("aria-label", `${habit.title} - ${dayName}`);
    dayButton.setAttribute("aria-pressed", String(habit.checks[index]));

    if (habit.checks[index]) {
      dayButton.classList.add("done");
    }

    if (index === todayIndex) {
      dayButton.classList.add("today");
    }

    const stamp = document.createElement("span");
    stamp.className = "day-stamp";

    const label = document.createElement("span");
    label.textContent = dayName;

    dayButton.append(stamp, label);
    dayButton.addEventListener("click", () => {
      habit.checks[index] = !habit.checks[index];
      saveHabits();
      render();
    });

    days.appendChild(dayButton);
  });

  row.append(top, days);
  return row;
}

function render() {
  habitList.innerHTML = "";

  habits.forEach(habit => {
    habitList.appendChild(createHabitRow(habit));
  });

  emptyState.style.display = habits.length === 0 ? "block" : "none";
  updateStats();
}

habitForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = habitInput.value.trim();

  if (!title) {
    formMessage.textContent = "لطفاً نام عادت را وارد کن.";
    habitInput.focus();
    return;
  }

  habits.push({
    id: Date.now(),
    title,
    checks: [false, false, false, false, false, false, false]
  });

  habitInput.value = "";
  formMessage.textContent = "";
  saveHabits();
  render();
  habitInput.focus();
});

habitInput.addEventListener("input", () => {
  formMessage.textContent = "";
});

resetButton.addEventListener("click", () => {
  if (habits.length === 0) {
    return;
  }

  const confirmed = confirm("همه علامت‌های این هفته پاک شوند؟");

  if (!confirmed) {
    return;
  }

  habits.forEach(habit => {
    habit.checks = [false, false, false, false, false, false, false];
  });

  saveHabits();
  render();
});

document.getElementById("weekRange").textContent = getWeekRange();
render();
