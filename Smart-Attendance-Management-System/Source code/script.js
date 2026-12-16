const STORAGE_KEY = "vvitu_smart_attendance_v1";

const DEFAULT_DATA = {
  threshold: 75,
  students: [
    { id: "2025DAMBT10025", name: "A Sidhardha Kumar", section: "CSE(AI)-A" },
    { id: "2025DAMBT10030", name: "A Rahul", section: "CSE(AI)-A" },
    { id: "2025DAMBT10034", name: "A Venkata Vivekananda", section: "CSE(AI)-A" },
    { id: "2025DAMBT10037", name: "A Naveen Kumar", section: "CSE(AI)-A" },
    { id: "2025DAMBT10044", name: "A Barghav Rama Teja", section: "CSE(AI)-A" }
  ],
  timetable: [
    { id: "TT1", periodNo: 1, subjectCode: "CS201", subjectName: "Software Engineering", faculty: "Mr. T. Kameshwarao" },
    { id: "TT2", periodNo: 2, subjectCode: "CS202", subjectName: "Data Structures", faculty: "Mr. T. Kameshwarao" },
    { id: "TT3", periodNo: 3, subjectCode: "CS203", subjectName: "Database Management Systems", faculty: "Mr. T. Kameshwarao" }
  ],
  sessions: [
    {
      id: "S1",
      date: "2026-12-14",
      timetableId: "TT1",
      subjectCode: "CS201",
      subjectName: "Software Engineering",
      periodNo: 1,
      markedBy: "Mr. T. Kameshwarao",
      records: {
        "2025DAMBT10025": "Present",
        "2025DAMBT10030": "Present",
        "2025DAMBT10034": "Absent",
        "2025DAMBT10037": "Present",
        "2025DAMBT10044": "Present"
      }
    },
    {
      id: "S2",
      date: "2026-12-15",
      timetableId: "TT1",
      subjectCode: "CS201",
      subjectName: "Software Engineering",
      periodNo: 1,
      markedBy: "Mr. T. Kameshwarao",
      records: {
        "2025DAMBT10025": "Present",
        "2025DAMBT10030": "Absent",
        "2025DAMBT10034": "Absent",
        "2025DAMBT10037": "Late",
        "2025DAMBT10044": "Present"
      }
    },
    {
      id: "S3",
      date: "2026-12-15",
      timetableId: "TT2",
      subjectCode: "CS202",
      subjectName: "Data Structures",
      periodNo: 2,
      markedBy: "Mr. T. Kameshwarao",
      records: {
        "2025DAMBT10025": "Present",
        "2025DAMBT10030": "Present",
        "2025DAMBT10034": "Present",
        "2025DAMBT10037": "Absent",
        "2025DAMBT10044": "Present"
      }
    }
  ],
  leaveRequests: [
    {
      id: "LR1",
      studentId: "2025DAMBT10034",
      studentName: "A Venkata Vivekananda",
      type: "On-Duty",
      subjectCode: "CS201",
      date: "2026-12-15",
      proof: "Hackathon_OD_04.pdf",
      reason: "Attended Inter-University Coding Hackathon",
      status: "Pending"
    }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn("Could not read localStorage:", err);
  }
  return structuredClone(DEFAULT_DATA);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function isAttended(status) {
  return status === "Present" || status === "Late" || status === "On-Duty";
}

function getStatusBadge(pct) {
  if (pct < state.threshold) return { label: "Shortage", cls: "badge-shortage" };
  if (pct < state.threshold + 5) return { label: "Near-Limit", cls: "badge-warn" };
  return { label: "Normal", cls: "badge-normal" };
}

function computeSummaries() {
  const summaries = [];
  state.students.forEach((student) => {
    state.timetable.forEach((tt) => {
      const matchingSessions = state.sessions.filter((s) => s.subjectCode === tt.subjectCode);
      const conducted = matchingSessions.length;
      const attended = matchingSessions.filter((s) => isAttended(s.records[student.id])).length;
      const pct = conducted === 0 ? 100 : Math.round((attended / conducted) * 100);
      summaries.push({
        studentId: student.id,
        studentName: student.name,
        subjectCode: tt.subjectCode,
        subjectName: tt.subjectName,
        conducted,
        attended,
        pct
      });
    });
  });
  return summaries;
}

function renderAll() {
  document.querySelectorAll(".thresholdText").forEach((el) => {
    el.textContent = state.threshold;
  });
  renderFacultyView();
  renderStudentView();
  renderAdminView();
}

function renderFacultyView() {
  const sessionSelect = document.getElementById("sessionSelect");
  const prevVal = sessionSelect.value;
  sessionSelect.innerHTML = state.timetable
    .map((tt) => `<option value="${tt.id}">Period ${tt.periodNo} — ${tt.subjectCode}: ${tt.subjectName}</option>`)
    .join("");
  if (prevVal && state.timetable.some((t) => t.id === prevVal)) {
    sessionSelect.value = prevVal;
  }

  const markingBody = document.getElementById("markingTableBody");
  markingBody.innerHTML = state.students
    .map(
      (st) => `
      <tr>
        <td>${st.id}</td>
        <td>${st.name}</td>
        <td>
          <select class="att-status-select" data-student="${st.id}">
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
            <option value="On-Duty">On-Duty</option>
          </select>
        </td>
      </tr>`
    )
    .join("");

  const summaries = computeSummaries();
  const defaulters = summaries.filter((s) => s.conducted > 0 && s.pct < state.threshold);
  const pendingLeaves = state.leaveRequests.filter((l) => l.status === "Pending");

  document.getElementById("facPeriodsCount").textContent = state.timetable.length;
  document.getElementById("facSubmittedCount").textContent = state.sessions.length;
  document.getElementById("facPendingLeaves").textContent = pendingLeaves.length;
  document.getElementById("facDefaulterCount").textContent = defaulters.length;

  const leaveList = document.getElementById("facultyLeaveList");
  if (state.leaveRequests.length === 0) {
    leaveList.innerHTML = `<p class="muted">No leave or on-duty requests submitted.</p>`;
  } else {
    leaveList.innerHTML = state.leaveRequests
      .map((req) => {
        const actions =
          req.status === "Pending"
            ? `<div class="inline-group">
                <button class="btn btn-sm btn-approve" onclick="handleLeaveDecision('${req.id}', 'Approved')">Approve</button>
                <button class="btn btn-sm btn-reject" onclick="handleLeaveDecision('${req.id}', 'Rejected')">Reject</button>
              </div>`
            : `<span class="badge ${req.status === "Approved" ? "badge-normal" : "badge-shortage"}">${req.status}</span>`;
        return `
          <div class="list-item">
            <div>
              <h4>${req.studentName} (${req.studentId}) — ${req.type}</h4>
              <p>${req.subjectCode} • ${req.date} • Proof: ${req.proof}</p>
              <p>${req.reason}</p>
            </div>
            ${actions}
          </div>`;
      })
      .join("");
  }

  const subjFilter = document.getElementById("reportSubjectFilter");
  const prevSubj = subjFilter.value || "ALL";
  subjFilter.innerHTML =
    `<option value="ALL">All Subjects</option>` +
    state.timetable.map((t) => `<option value="${t.subjectCode}">${t.subjectCode} — ${t.subjectName}</option>`).join("");
  subjFilter.value = prevSubj;

  const query = (document.getElementById("reportSearch").value || "").toLowerCase();
  const filtered = summaries.filter((row) => {
    const matchSubj = subjFilter.value === "ALL" || row.subjectCode === subjFilter.value;
    const matchText =
      row.studentName.toLowerCase().includes(query) ||
      row.studentId.toLowerCase().includes(query) ||
      row.subjectName.toLowerCase().includes(query);
    return matchSubj && matchText;
  });

  document.getElementById("facultyReportBody").innerHTML = filtered
    .map((row) => {
      const badge = getStatusBadge(row.pct);
      return `
        <tr>
          <td>${row.studentId}</td>
          <td>${row.studentName}</td>
          <td>${row.subjectCode} — ${row.subjectName}</td>
          <td>${row.conducted}</td>
          <td>${row.attended}</td>
          <td><strong>${row.pct}%</strong></td>
          <td><span class="badge ${badge.cls}">${badge.label}</span></td>
        </tr>`;
    })
    .join("");
}

function renderStudentView() {
  const switcher = document.getElementById("studentSwitcher");
  const prevStudent = switcher.value;
  switcher.innerHTML = state.students.map((s) => `<option value="${s.id}">${s.name} (${s.id})</option>`).join("");
  if (prevStudent && state.students.some((s) => s.id === prevStudent)) {
    switcher.value = prevStudent;
  }
  const activeId = switcher.value || state.students[0].id;

  const summaries = computeSummaries().filter((s) => s.studentId === activeId);
  const totalConducted = summaries.reduce((acc, s) => acc + s.conducted, 0);
  const totalAttended = summaries.reduce((acc, s) => acc + s.attended, 0);
  const overallPct = totalConducted === 0 ? 100 : Math.round((totalAttended / totalConducted) * 100);
  const overallBadge = getStatusBadge(overallPct);

  document.getElementById("studentOverallPct").textContent = `${overallPct}%`;
  const badgeEl = document.getElementById("studentOverallBadge");
  badgeEl.textContent = overallBadge.label;
  badgeEl.className = `badge ${overallBadge.cls}`;

  const shortageSubjects = summaries.filter((s) => s.conducted > 0 && s.pct < state.threshold);
  const alertBox = document.getElementById("studentAlertBox");
  if (shortageSubjects.length > 0) {
    alertBox.textContent = `Shortage Alert: Your attendance is below ${state.threshold}% in ${shortageSubjects
      .map((s) => `${s.subjectName} (${s.pct}%)`)
      .join(", ")}.`;
    alertBox.classList.remove("hidden");
  } else {
    alertBox.classList.add("hidden");
  }

  document.getElementById("studentSubjectBody").innerHTML = summaries
    .map((s) => {
      const b = getStatusBadge(s.pct);
      return `
        <tr>
          <td>${s.subjectCode} — ${s.subjectName}</td>
          <td>${s.conducted}</td>
          <td>${s.attended}</td>
          <td><strong>${s.pct}%</strong></td>
          <td><span class="badge ${b.cls}">${b.label}</span></td>
        </tr>`;
    })
    .join("");

  const leaveSubj = document.getElementById("leaveSubject");
  leaveSubj.innerHTML = state.timetable
    .map((t) => `<option value="${t.subjectCode}">${t.subjectCode} — ${t.subjectName}</option>`)
    .join("");

  const myLeaves = state.leaveRequests.filter((l) => l.studentId === activeId);
  const myLeaveList = document.getElementById("studentLeaveList");
  myLeaveList.innerHTML =
    myLeaves.length === 0
      ? `<p class="muted">No requests submitted yet.</p>`
      : myLeaves
          .map(
            (req) => `
          <div class="list-item">
            <div>
              <h4>${req.type} • ${req.subjectCode} (${req.date})</h4>
              <p>${req.reason} • Proof: ${req.proof}</p>
            </div>
            <span class="badge ${
              req.status === "Approved" ? "badge-normal" : req.status === "Rejected" ? "badge-shortage" : "badge-warn"
            }">${req.status}</span>
          </div>`
          )
          .join("");
}

function renderAdminView() {
  document.getElementById("thresholdInput").value = state.threshold;
  document.getElementById("adminSessionBody").innerHTML = state.sessions
    .map((s) => {
      const total = Object.keys(s.records).length;
      const present = Object.values(s.records).filter(isAttended).length;
      return `
        <tr>
          <td>${s.date}</td>
          <td>Period ${s.periodNo}</td>
          <td>${s.subjectCode} — ${s.subjectName}</td>
          <td>${s.markedBy}</td>
          <td>${present} / ${total}</td>
        </tr>`;
    })
    .join("");
}

window.handleLeaveDecision = function (reqId, decision) {
  const req = state.leaveRequests.find((r) => r.id === reqId);
  if (!req) return;
  req.status = decision;

  if (decision === "Approved") {
    state.sessions.forEach((s) => {
      if (s.date === req.date && s.subjectCode === req.subjectCode && s.records[req.studentId]) {
        s.records[req.studentId] = req.type === "On-Duty" ? "On-Duty" : "Present";
      }
    });
  }
  saveState();
  renderAll();
  showToast(`Request ${decision.toLowerCase()} and attendance recalculated.`);
};

document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("sessionDate").value = today;
  document.getElementById("leaveDate").value = today;

  document.getElementById("roleSelect").addEventListener("change", (e) => {
    const role = e.target.value;
    document.getElementById("facultyView").classList.toggle("hidden", role !== "faculty");
    document.getElementById("studentView").classList.toggle("hidden", role !== "student");
    document.getElementById("adminView").classList.toggle("hidden", role !== "admin");
  });

  document.getElementById("markAllPresentBtn").addEventListener("click", () => {
    document.querySelectorAll(".att-status-select").forEach((sel) => {
      sel.value = "Present";
    });
    showToast("All students marked Present. Click Submit Session to save.");
  });

  document.getElementById("submitSessionBtn").addEventListener("click", () => {
    const date = document.getElementById("sessionDate").value;
    const ttId = document.getElementById("sessionSelect").value;
    const tt = state.timetable.find((t) => t.id === ttId);
    if (!date || !tt) return;

    const duplicate = state.sessions.some(
      (s) => s.date === date && s.subjectCode === tt.subjectCode && s.periodNo === tt.periodNo
    );
    if (duplicate) {
      showToast("Duplicate session prevented: attendance already submitted for this date & period.");
      return;
    }

    const records = {};
    document.querySelectorAll(".att-status-select").forEach((sel) => {
      records[sel.dataset.student] = sel.value;
    });

    state.sessions.push({
      id: "S" + (state.sessions.length + 1),
      date,
      timetableId: tt.id,
      subjectCode: tt.subjectCode,
      subjectName: tt.subjectName,
      periodNo: tt.periodNo,
      markedBy: tt.faculty,
      records
    });

    saveState();
    renderAll();
    showToast(`Session saved for ${tt.subjectName} (${date}, Period ${tt.periodNo}).`);
  });

  document.getElementById("reportSearch").addEventListener("input", renderFacultyView);
  document.getElementById("reportSubjectFilter").addEventListener("change", renderFacultyView);
  document.getElementById("studentSwitcher").addEventListener("change", renderStudentView);

  document.getElementById("leaveForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const studentId = document.getElementById("studentSwitcher").value;
    const student = state.students.find((s) => s.id === studentId);
    state.leaveRequests.unshift({
      id: "LR" + (state.leaveRequests.length + 1),
      studentId,
      studentName: student.name,
      type: document.getElementById("leaveType").value,
      subjectCode: document.getElementById("leaveSubject").value,
      date: document.getElementById("leaveDate").value,
      proof: document.getElementById("leaveProof").value.trim(),
      reason: document.getElementById("leaveReason").value.trim(),
      status: "Pending"
    });
    e.target.reset();
    document.getElementById("leaveDate").value = today;
    saveState();
    renderAll();
    showToast("Leave / On-Duty request submitted for faculty approval.");
  });

  document.getElementById("thresholdForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = Number(document.getElementById("thresholdInput").value);
    if (val >= 50 && val <= 95) {
      state.threshold = val;
      saveState();
      renderAll();
      showToast(`Attendance threshold updated to ${val}%.`);
    }
  });

  document.getElementById("subjectForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = document.getElementById("newSubjectCode").value.trim().toUpperCase();
    const name = document.getElementById("newSubjectName").value.trim();
    const periodNo = Number(document.getElementById("newPeriodNo").value);
    const faculty = document.getElementById("newFacultyName").value.trim();

    if (state.timetable.some((t) => t.subjectCode === code)) {
      showToast(`Subject ${code} already exists in the timetable.`);
      return;
    }

    state.timetable.push({
      id: "TT" + (state.timetable.length + 1),
      periodNo,
      subjectCode: code,
      subjectName: name,
      faculty
    });
    e.target.reset();
    saveState();
    renderAll();
    showToast(`Added ${code} — ${name} (Period ${periodNo}) to timetable.`);
  });

  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const rows = [["RegdNo", "StudentName", "SubjectCode", "SubjectName", "Conducted", "Attended", "Percentage", "Status"]];
    computeSummaries().forEach((r) => {
      rows.push([r.studentId, r.studentName, r.subjectCode, r.subjectName, r.conducted, r.attended, `${r.pct}%`, getStatusBadge(r.pct).label]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attendance_report.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Attendance report exported as CSV.");
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = structuredClone(DEFAULT_DATA);
    saveState();
    renderAll();
    showToast("Demo data reset to initial state.");
  });

  renderAll();
});
