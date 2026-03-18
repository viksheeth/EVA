const robotButton = document.getElementById("robotButton");

let recognition = null;
let isListening = false;
let shouldAutoResumeListening = false;

const commandReplies = [
  {
    patterns: ["move forward", "forward", "walk forward", "go forward"],
    reply: "Moving forward.",
  },
  {
    patterns: ["move back", "back", "move backward", "go back"],
    reply: "Moving back.",
  },
  {
    patterns: ["turn left", "left"],
    reply: "Turning left.",
  },
  {
    patterns: ["turn right", "right"],
    reply: "Turning right.",
  },
  {
    patterns: ["stop", "halt"],
    reply: "Stopping now.",
  },
  {
    patterns: ["sleep"],
    reply: "I am getting sleepy.",
  },
  {
    patterns: ["smile", "happy"],
    reply: "I am smiling.",
  },
];

function setListeningState(active) {
  robotButton.classList.toggle("is-listening", active);
}

function setSpeakingState(active) {
  robotButton.classList.toggle("is-speaking", active);
}

function resumeListeningAfterSpeech() {
  if (!shouldAutoResumeListening || !recognition || isListening) {
    return;
  }

  try {
    recognition.start();
  } catch (error) {
    // Ignore repeated starts while the browser transitions recognition state.
  }
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1.15;
  utterance.onstart = () => {
    setSpeakingState(true);
  };
  utterance.onend = () => {
    setSpeakingState(false);
    resumeListeningAfterSpeech();
  };
  window.speechSynthesis.speak(utterance);
}

function replyFor(text) {
  const normalized = text.trim().toLowerCase();

  for (const item of commandReplies) {
    if (item.patterns.some((pattern) => normalized.includes(pattern))) {
      return item.reply;
    }
  }

  if (normalized.includes("hello") || normalized.includes("hi")) {
    return "Hello. I am EVA.";
  }

  if (normalized.includes("who are you")) {
    return "I am your robot friend.";
  }

  return "I am listening.";
}

function setupRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    speakText("Voice recognition is not available in this browser.");
    return null;
  }

  const recognizer = new SpeechRecognition();
  recognizer.lang = "en-US";
  recognizer.interimResults = false;
  recognizer.maxAlternatives = 1;

  recognizer.onstart = () => {
    isListening = true;
    setListeningState(true);
  };

  recognizer.onend = () => {
    isListening = false;
    setListeningState(false);
    if (shouldAutoResumeListening && !window.speechSynthesis.speaking) {
      resumeListeningAfterSpeech();
    }
  };

  recognizer.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const reply = replyFor(transcript);
    speakText(reply);
  };

  recognizer.onerror = () => {
    setListeningState(false);
  };

  return recognizer;
}

function toggleListening() {
  if (!recognition) {
    recognition = setupRecognition();
  }
  if (!recognition) {
    return;
  }

  if (isListening) {
    shouldAutoResumeListening = false;
    recognition.stop();
    return;
  }

  shouldAutoResumeListening = true;
  recognition.start();
}

robotButton.addEventListener("click", () => {
  toggleListening();
});

window.addEventListener("load", () => {
  speakText("Hello. Tap me to talk.");
});
