/* =============================================
   HUMAN VERIFICATION PROTOCOL — Prototype
   A gift for Elon Musk
   Anonymous + Human (no identity revealed)
   ============================================= */

// -----------------------------------------------
// GLOBAL STATE
// -----------------------------------------------
const state = {
  currentScreen: "screen-feed",
  alertTimeLeft: 60,
  callTimeLeft: 60,
  alertInterval: null,
  callInterval: null,
  mediaStream: null,
  challengesCompleted: 0,
  challengesRequired: 2,
  currentChallenge: null,
};

// -----------------------------------------------
// CHALLENGE CATALOG (none reveal identity)
// Random, silly, physical actions — impossible
// for a bot to predict or script in real time.
// -----------------------------------------------
const CHALLENGES = [
  "Stick your phone out of the window for 3 seconds, then bring it back in.",
  "Spin the camera 360° around yourself slowly.",
  "Show me 3 fingers with your left hand, then 2 with your right.",
  "Touch your right ear with your left hand.",
  "Show me any blue object you have nearby.",
  "Make a funny face sticking out your tongue.",
  "Raise your right arm and count to 3 out loud.",
  "Grab any book and open it to a random page.",
  "Show me the palm of your left hand, wide open.",
  "Point your finger at the ceiling for 2 seconds.",
  "Wink your left eye twice in a row.",
  "Pick up any object and pass it from one hand to the other.",
  "Show me the sole of one of your shoes.",
  "Make the peace sign with your right hand.",
  "Tap the table 3 times with your knuckles.",
];

// Operator "dialogue" lines (simulated)
const OPERATOR_LINES = [
  "Hi. I'm a verified human operator. This will take less than a minute.",
  "I won't ask for your name or any personal information.",
  "Your anonymity is guaranteed. I just need to confirm you're a real person.",
  "I'll ask you to do a couple of random physical actions. That's all.",
  "When you're ready, do what I tell you and press the green button.",
];

// -----------------------------------------------
// UTILITIES
// -----------------------------------------------
const $ = (id) => document.getElementById(id);

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  state.currentScreen = id;
  window.scrollTo(0, 0);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function pickRandom(arr, exclude) {
  let choice;
  do {
    choice = arr[Math.floor(Math.random() * arr.length)];
  } while (choice === exclude && arr.length > 1);
  return choice;
}

// -----------------------------------------------
// SCREEN 1 → 2: trigger the bot alert
// -----------------------------------------------
$("trigger-alert").addEventListener("click", () => {
  startAlertCountdown();
  showScreen("screen-alert");
});

function startAlertCountdown() {
  state.alertTimeLeft = 60;
  $("alert-timer").textContent = formatTime(state.alertTimeLeft);

  clearInterval(state.alertInterval);
  state.alertInterval = setInterval(() => {
    state.alertTimeLeft--;
    $("alert-timer").textContent = formatTime(state.alertTimeLeft);
    if (state.alertTimeLeft <= 0) {
      clearInterval(state.alertInterval);
      showResult(false, "⏱ TIME'S UP",
        "You didn't start verification in time. Your account has been preventively suspended.");
    }
  }, 1000);
}

// -----------------------------------------------
// SCREEN 2 → 3: start video call
// -----------------------------------------------
$("start-verification").addEventListener("click", async () => {
  clearInterval(state.alertInterval);
  showScreen("screen-call");
  startCallCountdown();
  speakOperator(OPERATOR_LINES[0]);
  await requestCamera();
  // Operator "talks" → then first challenge
  setTimeout(() => speakOperator(OPERATOR_LINES[1]), 3500);
  setTimeout(() => speakOperator(OPERATOR_LINES[2]), 7000);
  setTimeout(() => speakOperator(OPERATOR_LINES[3]), 10500);
  setTimeout(() => {
    speakOperator(OPERATOR_LINES[4]);
    issueChallenge();
  }, 14000);
});

// Video call countdown
function startCallCountdown() {
  state.callTimeLeft = 60;
  const timer = $("call-timer");
  timer.textContent = formatTime(state.callTimeLeft);
  timer.classList.remove("urgent");

  clearInterval(state.callInterval);
  state.callInterval = setInterval(() => {
    state.callTimeLeft--;
    timer.textContent = formatTime(state.callTimeLeft);
    if (state.callTimeLeft <= 10) timer.classList.add("urgent");
    if (state.callTimeLeft <= 0) {
      clearInterval(state.callInterval);
      stopCamera();
      showResult(false, "⏱ VERIFICATION FAILED",
        "You didn't complete the challenges in time. Possible bot detected. Account suspended.");
    }
  }, 1000);
}

// Real camera access (WebRTC)
async function requestCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: 720, height: 480 },
      audio: false,
    });
    state.mediaStream = stream;
    const video = $("user-video");
    video.srcObject = stream;
    $("user-overlay").classList.add("hidden");
  } catch (err) {
    $("user-overlay").innerHTML =
      `<div class="waiting" style="color:#f4212e;max-width:80%;text-align:center">
        ⚠ Could not access camera.<br/>
        <small style="color:#8899a6">Allow access and reload. For the demo you can continue by pressing "I completed the challenge".</small>
      </div>`;
    // Demo fallback: allow continuing without camera
    $("btn-completed").disabled = false;
  }
}

function stopCamera() {
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach(t => t.stop());
    state.mediaStream = null;
  }
}

// Operator "speech" (text bubble)
function speakOperator(text) {
  const el = $("operator-speech");
  el.style.opacity = 0;
  setTimeout(() => {
    el.textContent = text;
    el.style.opacity = 1;
  }, 200);
}

// Issue a challenge
function issueChallenge() {
  state.currentChallenge = pickRandom(CHALLENGES, state.currentChallenge);
  $("challenge-text").textContent = state.currentChallenge;
  updateProgress();
  $("btn-completed").disabled = false;
  $("btn-skip").disabled = false;
  speakOperator("Let's go. Do this 👇 and press the green button when you're done.");
}

function updateProgress() {
  const el = $("challenge-progress");
  if (el) el.textContent = `${state.challengesCompleted} / ${state.challengesRequired}`;
}

// -----------------------------------------------
// CALL BUTTONS
// -----------------------------------------------
$("btn-completed").addEventListener("click", () => {
  state.challengesCompleted++;
  updateProgress();
  $("btn-completed").disabled = true;
  $("btn-skip").disabled = true;

  if (state.challengesCompleted >= state.challengesRequired) {
    speakOperator("Perfect. I've confirmed you're human. Ending video call...");
    $("challenge-text").textContent = "✓ Challenges complete. Verification in progress...";
    setTimeout(() => {
      clearInterval(state.callInterval);
      stopCamera();
      showResult(true);
    }, 2200);
  } else {
    speakOperator("Good. Now one more challenge...");
    $("challenge-text").textContent = "Waiting for next challenge...";
    setTimeout(issueChallenge, 1800);
  }
});

$("btn-skip").addEventListener("click", () => {
  speakOperator("OK, here's another one.");
  $("btn-completed").disabled = true;
  $("btn-skip").disabled = true;
  setTimeout(issueChallenge, 1200);
});

// -----------------------------------------------
// SCREEN 4: RESULT
// -----------------------------------------------
function showResult(success, title, text) {
  const box = $("result-box");
  if (success) {
    box.classList.remove("fail");
    $("result-icon").textContent = "✓";
    $("result-title").textContent = "Verification complete";
    $("result-text").textContent =
      "We've confirmed there's a human behind this account. We didn't save your face, your name, or any personal data. Your anonymity is intact.";
  } else {
    box.classList.add("fail");
    $("result-icon").textContent = "✕";
    $("result-title").textContent = title || "Verification failed";
    $("result-text").textContent = text || "We couldn't verify there's a human behind the account.";
  }
  showScreen("screen-result");
}

$("btn-return").addEventListener("click", () => {
  // Full reset so you can demo it again
  state.challengesCompleted = 0;
  state.currentChallenge = null;
  clearInterval(state.alertInterval);
  clearInterval(state.callInterval);
  stopCamera();
  $("user-overlay").classList.remove("hidden");
  $("user-overlay").innerHTML =
    '<div class="waiting"><div class="spinner"></div><div>Requesting camera access...</div><small>Video is not recorded or stored.</small></div>';
  $("challenge-text").textContent = "Waiting for instructions from the operator...";
  updateProgress();
  $("btn-completed").disabled = true;
  $("btn-skip").disabled = true;
  showScreen("screen-feed");
});

// -----------------------------------------------
// SAFETY / CLEANUP: stop camera if user closes
// -----------------------------------------------
window.addEventListener("beforeunload", stopCamera);
document.addEventListener("visibilitychange", () => {
  // If user hides the tab during verification, that's suspicious
  if (document.hidden && state.currentScreen === "screen-call") {
    speakOperator("⚠ You left the window. Come back immediately or you'll be flagged as a bot.");
  }
});
