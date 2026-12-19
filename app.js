const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev";
const username = "coalition";
const password = "skills-test";

const $ = (selector) => document.querySelector(selector);
const setText = (selector, value) => { const element = $(selector); if (element) element.textContent = value; };

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date);
}

function showError(message) {
  const banner = $("#error-banner");
  banner.textContent = message;
  banner.hidden = false;
}

function makeChart(history) {
  const canvas = $("#bloodPressureChart");
  if (!canvas || typeof Chart === "undefined") return;
  const latest = [...history].reverse().slice(0, 6).reverse();
  new Chart(canvas, {
    type: "line",
    data: {
      labels: latest.map(item => `${item.month?.slice(0, 3) || ""} ${item.year || ""}`),
      datasets: [
        { label: "Systolic", data: latest.map(item => item.blood_pressure?.systolic?.value), borderColor: "#c56b9a", backgroundColor: "#c56b9a", tension: 0.42, pointRadius: 5, pointHoverRadius: 7 },
        { label: "Diastolic", data: latest.map(item => item.blood_pressure?.diastolic?.value), borderColor: "#8966c7", backgroundColor: "#8966c7", tension: 0.42, pointRadius: 5, pointHoverRadius: 7 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { font: { family: "Manrope", size: 10 }, color: "#829196" } },
        y: { min: 60, max: 180, ticks: { stepSize: 20, font: { family: "Manrope", size: 10 }, color: "#829196" }, grid: { color: "#edf0ef" }, border: { display: false } }
      }
    }
  });
}

function renderPatient(patient) {
  setText("#profile-name", patient.name || "Jessica Taylor");
  setText("#dob", formatDate(patient.date_of_birth));
  setText("#gender", patient.gender || "—");
  setText("#phone", patient.phone_number || "—");
  setText("#emergency", patient.emergency_contact || "—");
  setText("#insurance", patient.insurance_type || "—");

  const history = patient.diagnosis_history || [];
  const latest = history[history.length - 1] || {};
  const systolic = latest.blood_pressure?.systolic;
  const diastolic = latest.blood_pressure?.diastolic;
  setText("#systolic-value", systolic?.value ? `${systolic.value}` : "—");
  setText("#systolic-status", systolic?.levels || "No data");
  setText("#diastolic-value", diastolic?.value ? `${diastolic.value}` : "—");
  setText("#diastolic-status", diastolic?.levels || "No data");
  setText("#respiratory-value", latest.respiratory_rate?.value ? `${latest.respiratory_rate.value} bpm` : "—");
  setText("#respiratory-status", latest.respiratory_rate?.levels || "No data");
  setText("#temperature-value", latest.temperature?.value ? `${latest.temperature.value}°F` : "—");
  setText("#temperature-status", latest.temperature?.levels || "No data");
  setText("#heart-value", latest.heart_rate?.value ? `${latest.heart_rate.value} bpm` : "—");
  setText("#heart-status", latest.heart_rate?.levels || "No data");

  const diagnoses = $("#diagnostic-list");
  const diagnosticRows = patient.diagnostic_list || [];
  diagnoses.innerHTML = diagnosticRows.length ? diagnosticRows.map(item => `<div class="diagnostic-row"><span>${escapeHtml(item.name)}</span><span>${escapeHtml(item.description)}</span><span>${escapeHtml(item.status)}</span></div>`).join("") : '<div class="loading-row">No diagnostic records available.</div>';

  const labs = $("#lab-list");
  const labResults = patient.lab_results || [];
  labs.innerHTML = labResults.length ? labResults.map((item, index) => `<div class="lab-row"><span>${escapeHtml(item)}</span><button type="button" aria-label="Download ${escapeHtml(item)}" data-download="${index}"><i data-lucide="download"></i></button></div>`).join("") : '<div class="loading-row">No lab results available.</div>';

  makeChart(history);
  if (window.lucide) window.lucide.createIcons();
}

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = String(value ?? "");
  return node.innerHTML;
}

async function loadPatient() {
  try {
    const credentials = btoa(`${username}:${password}`);
    const response = await fetch(API_URL, { headers: { Authorization: `Basic ${credentials}`, Accept: "application/json" } });
    if (!response.ok) throw new Error(`API request failed (${response.status})`);
    const patients = await response.json();
    const patient = Array.isArray(patients) ? patients.find(item => item.name === "Jessica Taylor") : null;
    if (!patient) throw new Error("Jessica Taylor's patient record was not found.");
    renderPatient(patient);
  } catch (error) {
    showError(error.message);
  } finally {
    if (window.lucide) window.lucide.createIcons();
  }
}

window.addEventListener("DOMContentLoaded", loadPatient);
