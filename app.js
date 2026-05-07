const authKey = "learnflow_user";
const enrolledKey = "learnflow_enrolled";
const favoriteKey = "learnflow_favorites";
const themeKey = "learnflow_theme";
const dbKey = "learnflow_db";
const defaultEnrolledIds = ["ux-foundations", "javascript-pro", "data-analytics"];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function createStarterDb() {
  const legacyUser = safeJsonParse(localStorage.getItem(authKey), null);
  const legacyEnrolled = safeJsonParse(localStorage.getItem(enrolledKey), defaultEnrolledIds);
  const legacyFavorites = safeJsonParse(localStorage.getItem(favoriteKey), []);

  return {
    version: 1,
    user: legacyUser,
    enrolledIds: legacyEnrolled,
    favoriteIds: legacyFavorites,
    lessonProgress: {
      "ux-foundations": [0, 1, 2],
      "javascript-pro": [0, 1],
      "data-analytics": [0, 1, 2, 3]
    },
    notes: {
      "ux-foundations": "Remember to review usability testing examples before the live critique."
    },
    tasks: [
      { id: "task-1", title: "Finish JavaScript API workshop prep", courseId: "javascript-pro", done: false },
      { id: "task-2", title: "Upload UX portfolio draft", courseId: "ux-foundations", done: true }
    ],
    activity: [
      { id: "activity-1", text: "Completed Analytics dashboard review module", time: "Today" },
      { id: "activity-2", text: "Added UX Design Foundations to dashboard", time: "Yesterday" },
      { id: "activity-3", text: "Created first course note", time: "2 days ago" }
    ]
  };
}

function readDb() {
  const stored = safeJsonParse(localStorage.getItem(dbKey), null);
  const db = stored || createStarterDb();
  db.enrolledIds ||= defaultEnrolledIds;
  db.favoriteIds ||= [];
  db.lessonProgress ||= {};
  db.notes ||= {};
  db.tasks ||= [];
  db.activity ||= [];
  if (!stored) writeDb(db);
  return db;
}

function writeDb(db) {
  localStorage.setItem(dbKey, JSON.stringify(db));
}

function createId(prefix) {
  if (window.crypto?.randomUUID) return `${prefix}-${window.crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function updateDb(mutator) {
  const db = readDb();
  mutator(db);
  writeDb(db);
  return db;
}

function addActivity(text) {
  updateDb((db) => {
    db.activity = [
      { id: createId("activity"), text, time: "Just now" },
      ...db.activity
    ].slice(0, 8);
  });
}

function getCourseProgress(course) {
  const completedLessons = readDb().lessonProgress[course.id] || [];
  if (!completedLessons.length) return course.progress;
  return Math.round((completedLessons.length / course.syllabus.length) * 100);
}

function getCompletedLessons(courseId) {
  return readDb().lessonProgress[courseId] || [];
}

function setLessonComplete(courseId, lessonIndex, complete) {
  updateDb((db) => {
    const lessons = new Set(db.lessonProgress[courseId] || []);
    if (complete) {
      lessons.add(lessonIndex);
    } else {
      lessons.delete(lessonIndex);
    }
    db.lessonProgress[courseId] = [...lessons].sort((a, b) => a - b);
  });
}

function getCourseNote(courseId) {
  return readDb().notes[courseId] || "";
}

function setCourseNote(courseId, note) {
  updateDb((db) => {
    db.notes[courseId] = note;
  });
}

function getTasks() {
  return readDb().tasks;
}

function setTasks(tasks) {
  updateDb((db) => {
    db.tasks = tasks;
  });
}

function getDbSizeKb() {
  const value = localStorage.getItem(dbKey) || "";
  return Math.max(1, Math.round(new Blob([value]).size / 1024));
}

function getUser() {
  return readDb().user;
}

function setUser(user) {
  updateDb((db) => {
    db.user = user;
  });
  localStorage.setItem(authKey, JSON.stringify(user));
}

function getEnrolledIds() {
  return readDb().enrolledIds;
}

function setEnrolledIds(ids) {
  updateDb((db) => {
    db.enrolledIds = ids;
  });
  localStorage.setItem(enrolledKey, JSON.stringify(ids));
}

function getFavoriteIds() {
  return readDb().favoriteIds;
}

function setFavoriteIds(ids) {
  updateDb((db) => {
    db.favoriteIds = ids;
  });
  localStorage.setItem(favoriteKey, JSON.stringify(ids));
}

function isFavorite(courseId) {
  return getFavoriteIds().includes(courseId);
}

function toggleFavorite(courseId) {
  const favorites = getFavoriteIds();
  const nextFavorites = favorites.includes(courseId)
    ? favorites.filter((id) => id !== courseId)
    : [...favorites, courseId];
  setFavoriteIds(nextFavorites);
  return nextFavorites.includes(courseId);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(message) {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark-mode", isDark);
  $$(".theme-toggle").forEach((button) => {
    button.innerHTML = `
      <span class="theme-toggle-icon" aria-hidden="true">${isDark ? "☀" : "☾"}</span>
      <span>${isDark ? "Light" : "Dark"}</span>
    `;
    button.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  });
}

function setupTheme() {
  const storedTheme = localStorage.getItem(themeKey) || "dark";
  const nav = document.querySelector("header nav");
  const dashboardLink = document.querySelector('header .nav-link[href="dashboard.html"]');
  const button = document.createElement("button");
  button.className = "theme-toggle";
  button.type = "button";
  button.dataset.themeToggle = "true";
  if (dashboardLink) {
    dashboardLink.insertAdjacentElement("afterend", button);
  } else if (nav) {
    nav.appendChild(button);
  } else {
    button.classList.add("theme-toggle-floating");
    document.body.appendChild(button);
  }
  applyTheme(storedTheme);

  button.addEventListener("click", () => {
    const nextTheme = document.documentElement.classList.contains("dark-mode") ? "light" : "dark";
    localStorage.setItem(themeKey, nextTheme);
    applyTheme(nextTheme);
  });
}

function updateFavoriteButtons() {
  const favorites = getFavoriteIds();
  $$(".favorite-button").forEach((button) => {
    const active = favorites.includes(button.dataset.courseId);
    button.classList.toggle("active", active);
    button.textContent = button.classList.contains("favorite-wide")
      ? active ? "★ Favorited" : "☆ Add to Favorites"
      : active ? "★" : "☆";
    button.setAttribute("aria-label", `${active ? "Remove from" : "Add to"} favorites`);
  });
}

function setupFavoriteActions() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".favorite-button");
    if (!button) return;

    const courseId = button.dataset.courseId;
    const active = toggleFavorite(courseId);
    updateFavoriteButtons();
    document.dispatchEvent(new CustomEvent("favorites:change"));
    addActivity(`${active ? "Favorited" : "Removed favorite"} course`);
    showToast(active ? "Course added to favorites." : "Course removed from favorites.");
  });
}

function updateNavigation() {
  const user = getUser();
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  $$(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === currentPage || (currentPage === "" && href === "index.html"));
  });

  $$(".js-user-name").forEach((element) => {
    element.textContent = user?.name || "Guest Learner";
  });

  $$(".js-auth-action").forEach((element) => {
    if (user) {
      element.textContent = "Dashboard";
      element.setAttribute("href", "dashboard.html");
    }
  });
}

function courseCard(course) {
  const favorite = isFavorite(course.id);
  return `
    <article class="course-card glass-card overflow-hidden rounded-[2rem]">
      <div class="h-36 bg-gradient-to-br ${course.color} p-6 text-white">
        <div class="flex items-center justify-between">
          <span class="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">${course.category}</span>
          <span class="text-sm font-bold">${course.price}</span>
        </div>
        <h3 class="mt-8 text-2xl font-black">${course.title}</h3>
      </div>
      <div class="p-6">
        <p class="text-sm leading-6 text-slate-600">${course.description}</p>
        <div class="mt-5 grid grid-cols-3 gap-3 text-center text-sm">
          <div class="rounded-2xl bg-slate-50 p-3">
            <p class="font-black text-slate-900">${course.lessons}</p>
            <p class="text-xs text-slate-500">Lessons</p>
          </div>
          <div class="rounded-2xl bg-slate-50 p-3">
            <p class="font-black text-slate-900">${course.duration}</p>
            <p class="text-xs text-slate-500">Length</p>
          </div>
          <div class="rounded-2xl bg-slate-50 p-3">
            <p class="font-black text-slate-900">${course.rating}</p>
            <p class="text-xs text-slate-500">Rating</p>
          </div>
        </div>
        <div class="mt-6 flex items-center justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-slate-400">Instructor</p>
            <p class="font-bold text-slate-900">${course.instructor}</p>
          </div>
          <div class="flex items-center gap-2">
            <button class="favorite-button ${favorite ? "active" : ""}" type="button" data-course-id="${course.id}" aria-label="${favorite ? "Remove from" : "Add to"} favorites">${favorite ? "★" : "☆"}</button>
            <a class="btn-secondary px-4 py-2 text-sm" href="course-detail.html?id=${course.id}">View</a>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderFeaturedCourses() {
  const container = $("#featuredCourses");
  if (!container) return;
  container.innerHTML = courses.slice(0, 3).map(courseCard).join("");
}

function renderCoursesPage() {
  const grid = $("#courseGrid");
  const search = $("#courseSearch");
  const category = $("#categoryFilter");
  const level = $("#levelFilter");
  const sort = $("#sortCourses");
  const favoritesOnly = $("#favoritesOnly");
  if (!grid) return;

  const render = () => {
    const query = search?.value.toLowerCase().trim() || "";
    const selectedCategory = category?.value || "All";
    const selectedLevel = level?.value || "All";
    const favoriteIds = getFavoriteIds();
    const showFavoritesOnly = Boolean(favoritesOnly?.checked);
    let filtered = courses.filter((course) => {
      const matchesQuery =
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.instructor.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
      const matchesLevel = selectedLevel === "All" || course.level === selectedLevel;
      const matchesFavorites = !showFavoritesOnly || favoriteIds.includes(course.id);
      return matchesQuery && matchesCategory && matchesLevel && matchesFavorites;
    });

    if (sort?.value === "rating") {
      filtered = [...filtered].sort((a, b) => b.rating - a.rating);
    } else if (sort?.value === "popular") {
      filtered = [...filtered].sort((a, b) => b.students - a.students);
    } else if (sort?.value === "price-low") {
      filtered = [...filtered].sort((a, b) => Number(a.price.replace("$", "")) - Number(b.price.replace("$", "")));
    }

    grid.innerHTML = filtered.length
      ? filtered.map(courseCard).join("")
      : `<div class="glass-card col-span-full rounded-[2rem] p-10 text-center text-slate-600">No courses found. Try another keyword or category.</div>`;
  };

  const categories = ["All", ...new Set(courses.map((course) => course.category))];
  const levels = ["All", ...new Set(courses.map((course) => course.level))];
  if (category) {
    category.innerHTML = categories.map((item) => `<option value="${item}">${item}</option>`).join("");
  }
  if (level) {
    level.innerHTML = levels.map((item) => `<option value="${item}">${item}</option>`).join("");
  }

  search?.addEventListener("input", render);
  category?.addEventListener("change", render);
  level?.addEventListener("change", render);
  sort?.addEventListener("change", render);
  favoritesOnly?.addEventListener("change", render);
  document.addEventListener("favorites:change", render);
  render();
}

function renderCourseDetail() {
  const container = $("#courseDetail");
  if (!container) return;

  const courseId = new URLSearchParams(window.location.search).get("id") || courses[0].id;
  const course = courses.find((item) => item.id === courseId);
  if (!course) {
    container.innerHTML = `<div class="glass-card rounded-[2rem] p-10">Course not found. <a class="font-bold text-indigo-600" href="courses.html">Browse all courses</a>.</div>`;
    return;
  }

  const enrolledIds = getEnrolledIds();
  const isEnrolled = enrolledIds.includes(course.id);
  const favorite = isFavorite(course.id);
  const completedLessons = getCompletedLessons(course.id);
  const currentProgress = getCourseProgress(course);
  const note = getCourseNote(course.id);

  container.innerHTML = `
    <section class="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
      <div class="dark-card rounded-[2.5rem] p-8 text-white md:p-12">
        <span class="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">${course.category} • ${course.level}</span>
        <h1 class="mt-8 text-4xl font-black tracking-tight md:text-6xl">${course.title}</h1>
        <p class="mt-5 max-w-2xl text-lg leading-8 text-slate-200">${course.description}</p>
        <div class="mt-8 flex flex-wrap gap-3 text-sm font-bold">
          <span class="rounded-full bg-white/10 px-4 py-2">${course.duration}</span>
          <span class="rounded-full bg-white/10 px-4 py-2">${course.lessons} lessons</span>
          <span class="rounded-full bg-white/10 px-4 py-2">${formatNumber(course.students)} learners</span>
          <span class="rounded-full bg-white/10 px-4 py-2">${course.rating} rating</span>
        </div>
      </div>
      <aside class="glass-card rounded-[2.5rem] p-8">
        <p class="text-sm font-bold uppercase tracking-wide text-slate-400">Instructor</p>
        <h2 class="mt-2 text-3xl font-black">${course.instructor}</h2>
        <p class="mt-4 text-slate-600">Includes templates, project feedback, certificates, and lifetime access to course materials.</p>
        <div class="my-7 rounded-3xl bg-slate-50 p-5">
          <div class="flex items-end justify-between">
            <span class="text-sm font-bold text-slate-500">Course price</span>
            <span class="text-4xl font-black">${course.price}</span>
          </div>
        </div>
        <button class="favorite-button favorite-wide ${favorite ? "active" : ""} mb-3" type="button" data-course-id="${course.id}" aria-label="${favorite ? "Remove from" : "Add to"} favorites">${favorite ? "★ Favorited" : "☆ Add to Favorites"}</button>
        <button class="btn-primary w-full" id="enrollButton">${isEnrolled ? "Continue Learning" : "Enroll Now"}</button>
        <a class="btn-secondary mt-3 w-full" href="courses.html">Back to Courses</a>
      </aside>
    </section>
    <section class="mt-10 grid gap-6 lg:grid-cols-2">
      <div class="glass-card rounded-[2rem] p-8">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-2xl font-black">Interactive lesson tracker</h2>
            <p class="mt-2 text-sm text-slate-600">Check lessons as complete. Your progress is saved in localStorage.</p>
          </div>
          <span class="badge">${completedLessons.length}/${course.syllabus.length}</span>
        </div>
        <ul class="mt-6 space-y-4">
          ${course.syllabus.map((item, index) => `
            <li class="rounded-3xl bg-slate-50 p-4">
              <label class="flex cursor-pointer items-center gap-3 text-slate-700">
                <input class="lesson-checkbox h-5 w-5 accent-indigo-600" type="checkbox" data-course-id="${course.id}" data-lesson-index="${index}" ${completedLessons.includes(index) ? "checked" : ""}>
                <span class="font-bold">${item}</span>
              </label>
            </li>
          `).join("")}
        </ul>
      </div>
      <div class="glass-card rounded-[2rem] p-8">
        <h2 class="text-2xl font-black">Course progress</h2>
        <p class="mt-4 text-slate-600">Progress is calculated from your saved lesson checklist.</p>
        <div class="mt-6 h-4 overflow-hidden rounded-full bg-slate-100">
          <div class="h-full rounded-full bg-gradient-to-r ${course.color}" style="width: ${currentProgress}%"></div>
        </div>
        <p class="mt-3 font-bold text-slate-700">${currentProgress}% complete</p>
        <div class="mt-8">
          <h3 class="text-xl font-black">Private course note</h3>
          <textarea id="courseNote" class="form-input mt-4 min-h-36 resize-y" placeholder="Write study notes, questions, or reminders here...">${escapeHtml(note)}</textarea>
          <button class="btn-secondary mt-4 w-full" id="saveNoteButton">Save Note</button>
        </div>
      </div>
    </section>
  `;

  $("#enrollButton")?.addEventListener("click", () => {
    const nextIds = isEnrolled ? enrolledIds : [...enrolledIds, course.id];
    setEnrolledIds(nextIds);
    if (!isEnrolled) addActivity(`Enrolled in ${course.title}`);
    showToast(isEnrolled ? "Opening your course dashboard." : "Course added to your dashboard.");
    window.setTimeout(() => (window.location.href = "dashboard.html"), 800);
  });

  $$(".lesson-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      setLessonComplete(course.id, Number(checkbox.dataset.lessonIndex), checkbox.checked);
      addActivity(`${checkbox.checked ? "Completed" : "Reopened"} a lesson in ${course.title}`);
      showToast("Lesson progress saved.");
      renderCourseDetail();
    });
  });

  $("#saveNoteButton")?.addEventListener("click", () => {
    setCourseNote(course.id, $("#courseNote").value.trim());
    addActivity(`Updated notes for ${course.title}`);
    showToast("Course note saved to localStorage.");
  });
}

function renderDashboard() {
  const dashboard = $("#dashboard");
  if (!dashboard) return;

  const user = getUser() || { name: "Alex Morgan", email: "alex@example.com" };
  const enrolled = courses.filter((course) => getEnrolledIds().includes(course.id));
  const favorites = courses.filter((course) => getFavoriteIds().includes(course.id));
  const recommendations = courses.filter((course) => !getEnrolledIds().includes(course.id)).slice(0, 2);
  const tasks = getTasks();
  const openTasks = tasks.filter((task) => !task.done);
  const activity = readDb().activity;
  const averageProgress = enrolled.length
    ? Math.round(enrolled.reduce((total, course) => total + getCourseProgress(course), 0) / enrolled.length)
    : 0;

  dashboard.innerHTML = `
    <section class="dark-card rounded-[2.5rem] p-8 text-white md:p-10">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p class="font-bold text-indigo-200">Welcome back</p>
          <h1 class="mt-2 text-4xl font-black md:text-5xl">${user.name}</h1>
          <p class="mt-3 text-slate-300">${user.email}</p>
        </div>
        <button class="btn-secondary border-white/20 bg-white/10 text-white hover:border-white" id="logoutButton">Log out</button>
      </div>
    </section>
    <section class="mt-8 grid gap-5 md:grid-cols-4">
      <div class="glass-card rounded-[2rem] p-6">
        <p class="text-sm font-bold uppercase tracking-wide text-slate-400">Enrolled</p>
        <p class="mt-2 text-4xl font-black">${enrolled.length}</p>
      </div>
      <div class="glass-card rounded-[2rem] p-6">
        <p class="text-sm font-bold uppercase tracking-wide text-slate-400">Avg progress</p>
        <p class="mt-2 text-4xl font-black">${averageProgress}%</p>
      </div>
      <div class="glass-card rounded-[2rem] p-6">
        <p class="text-sm font-bold uppercase tracking-wide text-slate-400">Favorites</p>
        <p class="mt-2 text-4xl font-black">${favorites.length}</p>
      </div>
      <div class="glass-card rounded-[2rem] p-6">
        <p class="text-sm font-bold uppercase tracking-wide text-slate-400">Certificates</p>
        <p class="mt-2 text-4xl font-black">2</p>
      </div>
    </section>
    <section class="mt-8 grid gap-8 lg:grid-cols-[1.4fr_.8fr]">
      <div class="glass-card rounded-[2rem] p-6 md:p-8">
        <h2 class="text-2xl font-black">My Courses</h2>
        <div class="mt-6 space-y-5">
          ${enrolled.map((course) => `
            <a class="block rounded-3xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-lg" href="course-detail.html?id=${course.id}">
              <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <span class="badge">${course.category}</span>
                  <h3 class="mt-3 text-xl font-black">${course.title}</h3>
                  <p class="mt-1 text-sm text-slate-500">${course.instructor} • ${course.lessons} lessons</p>
                </div>
                <p class="text-2xl font-black text-indigo-600">${getCourseProgress(course)}%</p>
              </div>
              <div class="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full rounded-full bg-gradient-to-r ${course.color}" style="width: ${getCourseProgress(course)}%"></div>
              </div>
            </a>
          `).join("")}
        </div>
        <div class="mt-8 rounded-[2rem] bg-slate-50 p-5">
          <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h3 class="text-xl font-black">LocalStorage Database</h3>
              <p class="mt-1 text-sm text-slate-600">Your app data is saved locally as one JSON database record.</p>
            </div>
            <div class="flex flex-wrap gap-2 text-sm font-bold">
              <span class="rounded-full bg-white px-4 py-2">${getDbSizeKb()} KB</span>
              <span class="rounded-full bg-white px-4 py-2">${tasks.length} tasks</span>
              <span class="rounded-full bg-white px-4 py-2">${activity.length} activities</span>
            </div>
          </div>
          <button class="btn-secondary mt-5" id="exportDbButton">Copy Database JSON</button>
        </div>
      </div>
      <aside class="space-y-8">
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black">Smart Tasks</h2>
              <p class="mt-2 text-sm text-slate-600">${openTasks.length} open task${openTasks.length === 1 ? "" : "s"} saved locally.</p>
            </div>
            <span class="badge">${tasks.filter((task) => task.done).length}/${tasks.length || 1}</span>
          </div>
          <form id="taskForm" class="mt-5 flex gap-2">
            <input id="taskInput" class="form-input" type="text" placeholder="Add a study task">
            <button class="btn-primary shrink-0 px-5" type="submit">Add</button>
          </form>
          <div class="mt-5 space-y-3">
            ${tasks.map((task) => `
              <label class="flex cursor-pointer items-center gap-3 rounded-3xl bg-slate-50 p-4">
                <input class="task-checkbox h-5 w-5 accent-indigo-600" type="checkbox" data-task-id="${task.id}" ${task.done ? "checked" : ""}>
                <span class="${task.done ? "line-through opacity-60" : ""} text-sm font-bold text-slate-700">${escapeHtml(task.title)}</span>
              </label>
            `).join("") || `<p class="rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">No tasks yet. Add one above.</p>`}
          </div>
        </div>
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <h2 class="text-2xl font-black">Recent Activity</h2>
          <div class="mt-5 space-y-4">
            ${activity.slice(0, 5).map((item) => `
              <div class="rounded-3xl bg-slate-50 p-4">
                <p class="font-bold">${escapeHtml(item.text)}</p>
                <p class="mt-1 text-xs font-bold uppercase tracking-wide text-slate-400">${item.time}</p>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <h2 class="text-2xl font-black">Learning Streak</h2>
          <p class="mt-3 text-slate-600">You are on a mock 9-day streak. Complete one lesson today to keep it going.</p>
          <div class="mt-5 grid grid-cols-7 gap-2 text-center text-xs font-black">
            ${["M", "T", "W", "T", "F", "S", "S"].map((day, index) => `<div class="rounded-2xl ${index < 6 ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"} py-3">${day}</div>`).join("")}
          </div>
        </div>
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <h2 class="text-2xl font-black">Recommended</h2>
          <div class="mt-5 space-y-4">
            ${recommendations.map((course) => `
              <a class="block rounded-3xl bg-slate-50 p-4 transition hover:shadow-lg" href="course-detail.html?id=${course.id}">
                <p class="font-black">${course.title}</p>
                <p class="mt-1 text-sm text-slate-500">${course.level} • ${course.duration}</p>
              </a>
            `).join("")}
          </div>
        </div>
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <h2 class="text-2xl font-black">Upcoming</h2>
          <div class="mt-5 space-y-4">
            ${events.map((event) => `
              <div class="rounded-3xl bg-slate-50 p-4">
                <p class="font-black">${event.title}</p>
                <p class="mt-1 text-sm text-slate-500">${event.course}</p>
                <p class="mt-3 text-sm font-bold text-indigo-600">${event.date} at ${event.time}</p>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="glass-card rounded-[2rem] p-6 md:p-8">
          <h2 class="text-2xl font-black">Announcements</h2>
          <ul class="mt-5 space-y-3 text-slate-600">
            ${announcements.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>
      </aside>
    </section>
  `;

  $("#logoutButton")?.addEventListener("click", () => {
    localStorage.removeItem(authKey);
    showToast("You have been logged out.");
    window.setTimeout(() => (window.location.href = "index.html"), 700);
  });

  $("#taskForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#taskInput");
    const title = input.value.trim();
    if (!title) return;

    setTasks([{ id: createId("task"), title, courseId: "general", done: false }, ...getTasks()]);
    addActivity(`Added task: ${title}`);
    showToast("Task saved to localStorage.");
    renderDashboard();
  });

  $$(".task-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const nextTasks = getTasks().map((task) =>
        task.id === checkbox.dataset.taskId ? { ...task, done: checkbox.checked } : task
      );
      setTasks(nextTasks);
      addActivity(checkbox.checked ? "Completed a study task" : "Reopened a study task");
      renderDashboard();
    });
  });

  $("#exportDbButton")?.addEventListener("click", async () => {
    const databaseJson = JSON.stringify(readDb(), null, 2);
    try {
      await navigator.clipboard.writeText(databaseJson);
      showToast("Database JSON copied to clipboard.");
    } catch {
      window.prompt("Copy your local database JSON:", databaseJson);
    }
  });

  document.addEventListener("favorites:change", renderDashboard, { once: true });
}

function setupAuthForms() {
  const loginForm = $("#loginForm");
  const registerForm = $("#registerForm");

  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = $("#loginEmail").value.trim();
    const name = email.split("@")[0] || "Learner";
    setUser({ name: name.charAt(0).toUpperCase() + name.slice(1), email });
    addActivity("Logged in");
    showToast("Login successful.");
    window.setTimeout(() => (window.location.href = "dashboard.html"), 700);
  });

  registerForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#registerName").value.trim();
    const email = $("#registerEmail").value.trim();
    setUser({ name, email });
    addActivity("Created learner account");
    showToast("Account created.");
    window.setTimeout(() => (window.location.href = "dashboard.html"), 700);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupFavoriteActions();
  updateNavigation();
  renderFeaturedCourses();
  renderCoursesPage();
  renderCourseDetail();
  renderDashboard();
  setupAuthForms();
});
