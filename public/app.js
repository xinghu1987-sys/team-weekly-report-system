const state = {
  reports: [],
  authorFilter: "",
};

const elements = {
  authorFilter: document.querySelector("#authorFilter"),
  clearFilterButton: document.querySelector("#clearFilterButton"),
  form: document.querySelector("#reportForm"),
  formTitle: document.querySelector("#formTitle"),
  list: document.querySelector("#reportList"),
  newButton: document.querySelector("#newButton"),
  reportCount: document.querySelector("#reportCount"),
  reportId: document.querySelector("#reportId"),
  resetButton: document.querySelector("#resetButton"),
  statusText: document.querySelector("#statusText"),
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  const payload = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    throw new Error(payload?.error ?? `请求失败：${response.status}`);
  }

  return payload;
}

async function loadReports() {
  const query = state.authorFilter
    ? `?author=${encodeURIComponent(state.authorFilter)}`
    : "";
  state.reports = await requestJson(`/api/reports${query}`);
  renderReports();
}

function renderReports() {
  elements.reportCount.textContent = String(state.reports.length);
  elements.statusText.textContent = state.authorFilter
    ? `当前筛选：${state.authorFilter}`
    : "显示全部周报";

  if (state.reports.length === 0) {
    elements.list.innerHTML = '<div class="empty">暂无周报</div>';
    return;
  }

  elements.list.innerHTML = state.reports
    .map(
      (report) => `
        <article class="report-item">
          <div class="report-title">
            <strong>${escapeHtml(report.author)}</strong>
            <span class="week-badge">${escapeHtml(report.week)}</span>
          </div>
          <div class="report-grid">
            ${renderField("本周完成", report.done)}
            ${renderField("下周计划", report.nextPlan)}
            ${renderField("风险", report.risk || "无")}
          </div>
          <div class="report-actions">
            <button type="button" data-action="edit" data-id="${escapeHtml(report.id)}">编辑</button>
            <button class="danger" type="button" data-action="delete" data-id="${escapeHtml(report.id)}">删除</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderField(label, value) {
  return `
    <div class="report-field">
      <span>${label}</span>
      <p>${escapeHtml(value)}</p>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function readForm() {
  return {
    author: document.querySelector("#author").value.trim(),
    week: document.querySelector("#week").value.trim(),
    done: document.querySelector("#done").value.trim(),
    nextPlan: document.querySelector("#nextPlan").value.trim(),
    risk: document.querySelector("#risk").value.trim(),
  };
}

function resetForm() {
  elements.form.reset();
  elements.reportId.value = "";
  elements.formTitle.textContent = "新建周报";
}

function editReport(id) {
  const report = state.reports.find((item) => item.id === id);
  if (!report) {
    return;
  }

  elements.reportId.value = report.id;
  document.querySelector("#author").value = report.author;
  document.querySelector("#week").value = report.week;
  document.querySelector("#done").value = report.done;
  document.querySelector("#nextPlan").value = report.nextPlan;
  document.querySelector("#risk").value = report.risk;
  elements.formTitle.textContent = "编辑周报";
}

async function deleteReport(id) {
  const accepted = window.confirm("确认删除这条周报？");
  if (!accepted) {
    return;
  }

  await requestJson(`/api/reports/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await loadReports();
  resetForm();
}

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = elements.reportId.value;
  const payload = readForm();
  const method = id ? "PUT" : "POST";
  const url = id ? `/api/reports/${encodeURIComponent(id)}` : "/api/reports";

  try {
    await requestJson(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    resetForm();
    await loadReports();
  } catch (error) {
    elements.statusText.textContent = error.message;
  }
});

document
  .querySelector("#filterForm")
  .addEventListener("submit", async (event) => {
    event.preventDefault();
    state.authorFilter = elements.authorFilter.value.trim();
    await loadReports();
  });

elements.clearFilterButton.addEventListener("click", async () => {
  state.authorFilter = "";
  elements.authorFilter.value = "";
  await loadReports();
});

elements.newButton.addEventListener("click", resetForm);
elements.resetButton.addEventListener("click", resetForm);

elements.list.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const id = target.dataset.id;
  if (!id) {
    return;
  }

  if (target.dataset.action === "edit") {
    editReport(id);
  }

  if (target.dataset.action === "delete") {
    await deleteReport(id);
  }
});

loadReports().catch((error) => {
  elements.statusText.textContent = error.message;
});
