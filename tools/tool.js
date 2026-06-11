// BAIZZLE — Shared tool logic
// All 4 tools use these shared functions

const API_URL = '/api/generate'; // Goes through our secure backend

function v(id) {
  return document.getElementById(id)?.value?.trim() || '';
}

function showError(msg) {
  const box = document.getElementById('errorBox');
  box.textContent = msg;
  box.style.display = 'block';
}

function hideError() {
  const box = document.getElementById('errorBox');
  if (box) box.style.display = 'none';
}

let loadingInterval = null;

function startLoading(messages) {
  hideError();
  document.getElementById('generateBtn').disabled = true;
  document.getElementById('loadingBar').style.display = 'block';
  document.getElementById('outputWrap').style.display = 'none';

  let i = 0;
  const el = document.getElementById('loadingMsg');
  if (el) el.textContent = messages[0];
  loadingInterval = setInterval(() => {
    i = (i + 1) % messages.length;
    if (el) el.textContent = messages[i];
  }, 2200);
}

function stopLoading() {
  clearInterval(loadingInterval);
  document.getElementById('loadingBar').style.display = 'none';
}

async function callAI(prompt, type) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, type })
    });

    const data = await res.json();
    stopLoading();

    if (data.error) {
      showError('Something went wrong. Please try again.');
      document.getElementById('generateBtn').disabled = false;
      return null;
    }

    const text = data.result;
    document.getElementById('outputWrap').style.display = 'block';
    document.getElementById('outputBox').textContent = text;
    document.getElementById('generateBtn').disabled = false;
    return text;

  } catch (err) {
    stopLoading();
    showError('Connection error. Please check your internet and try again.');
    document.getElementById('generateBtn').disabled = false;
    return null;
  }
}

function copyOutput() {
  const text = document.getElementById('outputBox').textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = event.target;
    const original = btn.textContent;
    btn.textContent = 'COPIED ✓';
    setTimeout(() => btn.textContent = original, 2000);
  });
}

function downloadOutput(filename = 'baizzle-output.txt') {
  const text = document.getElementById('outputBox').textContent;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function reset() {
  document.getElementById('outputWrap').style.display = 'none';
  document.getElementById('loadingBar').style.display = 'none';
  document.getElementById('generateBtn').disabled = false;
  hideError();
  document.querySelectorAll('input, textarea').forEach(el => el.value = '');
  document.querySelectorAll('select').forEach(el => el.value = '');
  document.querySelectorAll('.selector-btn').forEach(el => el.classList.remove('selected'));
  const first = document.querySelector('.selector-btn');
  if (first) first.classList.add('selected');
}
