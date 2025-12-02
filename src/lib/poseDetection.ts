// Pose detection utilities using MediaPipe
export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface PoseResults {
  poseLandmarks: PoseLandmark[] | null;
}

// MediaPipe landmark indices
export const POSE_LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32,
};

// Calculate angle between three points
export function calculateAngle(a: PoseLandmark, b: PoseLandmark, c: PoseLandmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return angle;
}

// Calculate distance between two points
export function calculateDistance(a: PoseLandmark, b: PoseLandmark): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

// Check if landmarks are visible
export function areLandmarksVisible(
  landmarks: PoseLandmark[],
  indices: number[],
  threshold = 0.7
): boolean {
  return indices.every(
    (i) => landmarks[i] && landmarks[i].visibility > threshold
  );
}

// Exercise detection types
export type ExerciseState = 'get_ready' | 'ready' | 'up' | 'down' | 'start' | 'squat' | 'plank' | 'jump' | 'open';

export interface ExerciseMetrics {
  reps: number;
  state: ExerciseState;
  feedback: string;
  accuracy: number;
  angles: Record<string, number>;
}

// Bicep Curl detection
export function detectBicepCurl(
  landmarks: PoseLandmark[],
  currentState: ExerciseState,
  currentReps: number,
  settings: { upAngle: number; downAngle: number; confidence: number }
): ExerciseMetrics {
  const required = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_ELBOW,
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_ELBOW,
    POSE_LANDMARKS.RIGHT_WRIST,
  ];

  if (!areLandmarksVisible(landmarks, required, settings.confidence)) {
    return {
      reps: currentReps,
      state: 'get_ready',
      feedback: 'Position not visible',
      accuracy: 0,
      angles: {},
    };
  }

  const leftAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.LEFT_SHOULDER],
    landmarks[POSE_LANDMARKS.LEFT_ELBOW],
    landmarks[POSE_LANDMARKS.LEFT_WRIST]
  );

  const rightAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER],
    landmarks[POSE_LANDMARKS.RIGHT_ELBOW],
    landmarks[POSE_LANDMARKS.RIGHT_WRIST]
  );

  const avgAngle = (leftAngle + rightAngle) / 2;
  let newState = currentState;
  let newReps = currentReps;
  let feedback = 'Good form';
  let accuracy = 85;

  if (avgAngle > 160) {
    feedback = 'Lower the weights';
    accuracy = 70;
  } else if (avgAngle < 40) {
    feedback = 'Full curl!';
    accuracy = 95;
  }

  if (currentState === 'get_ready') {
    if (avgAngle > settings.downAngle) {
      newState = 'ready';
      feedback = 'Ready to curl';
    } else {
      feedback = 'Stand straight with arms down';
    }
  } else if (currentState === 'up') {
    if (avgAngle > settings.downAngle) {
      newReps = currentReps + 1;
      newState = 'ready';
      feedback = 'Excellent rep!';
      accuracy = 95;
    }
  } else if (currentState === 'ready') {
    if (avgAngle < settings.upAngle) {
      newState = 'up';
    }
  }

  return {
    reps: newReps,
    state: newState,
    feedback,
    accuracy,
    angles: { elbow: avgAngle },
  };
}

// Squat detection
export function detectSquat(
  landmarks: PoseLandmark[],
  currentState: ExerciseState,
  currentReps: number,
  settings: { downAngle: number; confidence: number }
): ExerciseMetrics {
  const required = [
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.RIGHT_ANKLE,
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.RIGHT_SHOULDER,
  ];

  if (!areLandmarksVisible(landmarks, required, settings.confidence)) {
    return {
      reps: currentReps,
      state: 'get_ready',
      feedback: 'Position not visible',
      accuracy: 0,
      angles: {},
    };
  }

  const leftKneeAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.LEFT_HIP],
    landmarks[POSE_LANDMARKS.LEFT_KNEE],
    landmarks[POSE_LANDMARKS.LEFT_ANKLE]
  );

  const rightKneeAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.RIGHT_HIP],
    landmarks[POSE_LANDMARKS.RIGHT_KNEE],
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE]
  );

  const avgKneeAngle = (leftKneeAngle + rightKneeAngle) / 2;
  let newState = currentState;
  let newReps = currentReps;
  let feedback = 'Good form';
  let accuracy = 85;

  if (avgKneeAngle > 160) {
    feedback = 'Go lower';
  } else if (avgKneeAngle < 80) {
    feedback = 'Deep squat!';
    accuracy = 95;
  }

  if (currentState === 'get_ready') {
    if (avgKneeAngle > 160) {
      newState = 'ready';
      feedback = 'Ready position';
    }
  } else if (currentState === 'down') {
    if (avgKneeAngle > 160) {
      newReps = currentReps + 1;
      newState = 'ready';
      feedback = 'Rep counted!';
      accuracy = 95;
    }
  } else if (currentState === 'ready') {
    if (avgKneeAngle < settings.downAngle) {
      newState = 'down';
    }
  }

  return {
    reps: newReps,
    state: newState,
    feedback,
    accuracy,
    angles: { knee: avgKneeAngle },
  };
}

// Push-up detection
export function detectPushup(
  landmarks: PoseLandmark[],
  currentState: ExerciseState,
  currentReps: number,
  settings: { downAngle: number; confidence: number }
): ExerciseMetrics {
  const required = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.LEFT_ELBOW,
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.RIGHT_ELBOW,
    POSE_LANDMARKS.RIGHT_WRIST,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.RIGHT_HIP,
  ];

  if (!areLandmarksVisible(landmarks, required, settings.confidence)) {
    return {
      reps: currentReps,
      state: 'get_ready',
      feedback: 'Position not visible',
      accuracy: 0,
      angles: {},
    };
  }

  const leftElbowAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.LEFT_SHOULDER],
    landmarks[POSE_LANDMARKS.LEFT_ELBOW],
    landmarks[POSE_LANDMARKS.LEFT_WRIST]
  );

  const rightElbowAngle = calculateAngle(
    landmarks[POSE_LANDMARKS.RIGHT_SHOULDER],
    landmarks[POSE_LANDMARKS.RIGHT_ELBOW],
    landmarks[POSE_LANDMARKS.RIGHT_WRIST]
  );

  const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;
  let newState = currentState;
  let newReps = currentReps;
  let feedback = 'Good form';
  let accuracy = 85;

  if (avgElbowAngle > 160) {
    feedback = 'Go lower';
  } else if (avgElbowAngle < 70) {
    feedback = 'Deep push-up!';
    accuracy = 95;
  }

  if (currentState === 'get_ready') {
    if (avgElbowAngle > 160) {
      newState = 'ready';
      feedback = 'Ready position';
    }
  } else if (currentState === 'down') {
    if (avgElbowAngle > 160) {
      newReps = currentReps + 1;
      newState = 'ready';
      feedback = 'Excellent rep!';
      accuracy = 95;
    }
  } else if (currentState === 'ready') {
    if (avgElbowAngle < settings.downAngle) {
      newState = 'down';
    }
  }

  return {
    reps: newReps,
    state: newState,
    feedback,
    accuracy,
    angles: { elbow: avgElbowAngle },
  };
}

// Jumping Jack detection
export function detectJumpingJack(
  landmarks: PoseLandmark[],
  currentState: ExerciseState,
  currentReps: number,
  settings: { confidence: number }
): ExerciseMetrics {
  const required = [
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.RIGHT_WRIST,
    POSE_LANDMARKS.LEFT_ANKLE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  ];

  if (!areLandmarksVisible(landmarks, required, settings.confidence)) {
    return {
      reps: currentReps,
      state: 'get_ready',
      feedback: 'Position not visible',
      accuracy: 0,
      angles: {},
    };
  }

  const handsDistance = calculateDistance(
    landmarks[POSE_LANDMARKS.LEFT_WRIST],
    landmarks[POSE_LANDMARKS.RIGHT_WRIST]
  );

  const feetDistance = calculateDistance(
    landmarks[POSE_LANDMARKS.LEFT_ANKLE],
    landmarks[POSE_LANDMARKS.RIGHT_ANKLE]
  );

  const handsOpen = handsDistance > 0.5;
  const feetOpen = feetDistance > 0.25;

  let newState = currentState;
  let newReps = currentReps;
  let feedback = 'Keep going';
  let accuracy = 85;

  if (currentState === 'get_ready') {
    newState = 'ready';
    feedback = 'Ready to start';
  } else if (currentState === 'ready') {
    if (handsOpen && feetOpen) {
      newState = 'open';
      feedback = 'Open position';
    }
  } else if (currentState === 'open') {
    if (!handsOpen && !feetOpen) {
      newReps = currentReps + 1;
      newState = 'ready';
      feedback = 'Rep counted!';
      accuracy = 95;
    }
  }

  return {
    reps: newReps,
    state: newState,
    feedback,
    accuracy,
    angles: { hands: handsDistance * 100, feet: feetDistance * 100 },
  };
}

// Draw skeleton on canvas
export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: PoseLandmark[],
  width: number,
  height: number
): void {
  const connections = [
    [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.RIGHT_SHOULDER],
    [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.LEFT_ELBOW],
    [POSE_LANDMARKS.LEFT_ELBOW, POSE_LANDMARKS.LEFT_WRIST],
    [POSE_LANDMARKS.RIGHT_SHOULDER, POSE_LANDMARKS.RIGHT_ELBOW],
    [POSE_LANDMARKS.RIGHT_ELBOW, POSE_LANDMARKS.RIGHT_WRIST],
    [POSE_LANDMARKS.LEFT_SHOULDER, POSE_LANDMARKS.LEFT_HIP],
    [POSE_LANDMARKS.RIGHT_SHOULDER, POSE_LANDMARKS.RIGHT_HIP],
    [POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.RIGHT_HIP],
    [POSE_LANDMARKS.LEFT_HIP, POSE_LANDMARKS.LEFT_KNEE],
    [POSE_LANDMARKS.LEFT_KNEE, POSE_LANDMARKS.LEFT_ANKLE],
    [POSE_LANDMARKS.RIGHT_HIP, POSE_LANDMARKS.RIGHT_KNEE],
    [POSE_LANDMARKS.RIGHT_KNEE, POSE_LANDMARKS.RIGHT_ANKLE],
  ];

  // Draw connections
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 3;
  connections.forEach(([start, end]) => {
    if (landmarks[start] && landmarks[end]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[start].x * width, landmarks[start].y * height);
      ctx.lineTo(landmarks[end].x * width, landmarks[end].y * height);
      ctx.stroke();
    }
  });

  // Draw landmarks
  const keyLandmarks = [
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.LEFT_ELBOW,
    POSE_LANDMARKS.RIGHT_ELBOW,
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.RIGHT_WRIST,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.RIGHT_HIP,
    POSE_LANDMARKS.LEFT_KNEE,
    POSE_LANDMARKS.RIGHT_KNEE,
    POSE_LANDMARKS.LEFT_ANKLE,
    POSE_LANDMARKS.RIGHT_ANKLE,
  ];

  keyLandmarks.forEach((i) => {
    if (landmarks[i]) {
      ctx.beginPath();
      ctx.arc(landmarks[i].x * width, landmarks[i].y * height, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#ff00ff';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}
