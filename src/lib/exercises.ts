export interface Exercise {
  id: string;
  name: string;
  category: 'upper' | 'lower' | 'core' | 'cardio' | 'full';
  description: string;
  targetMuscles: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  icon: string;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'bicep-curl',
    name: 'Bicep Curl',
    category: 'upper',
    description: 'Classic arm exercise targeting biceps',
    targetMuscles: ['Biceps', 'Forearms'],
    difficulty: 'beginner',
    icon: '💪',
  },
  {
    id: 'pushup',
    name: 'Push-Up',
    category: 'upper',
    description: 'Compound push exercise for chest and arms',
    targetMuscles: ['Chest', 'Triceps', 'Shoulders'],
    difficulty: 'intermediate',
    icon: '🏋️',
  },
  {
    id: 'squat',
    name: 'Squat',
    category: 'lower',
    description: 'Fundamental lower body exercise',
    targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    difficulty: 'beginner',
    icon: '🦵',
  },
  {
    id: 'burpee',
    name: 'Burpee',
    category: 'full',
    description: 'High-intensity full body movement',
    targetMuscles: ['Full Body', 'Core', 'Legs'],
    difficulty: 'advanced',
    icon: '🔥',
  },
  {
    id: 'jumping-jack',
    name: 'Jumping Jack',
    category: 'cardio',
    description: 'Classic cardio warm-up exercise',
    targetMuscles: ['Full Body', 'Cardiovascular'],
    difficulty: 'beginner',
    icon: '⭐',
  },
  {
    id: 'leg-raise',
    name: 'Leg Raise',
    category: 'core',
    description: 'Core strengthening exercise for abs',
    targetMuscles: ['Lower Abs', 'Hip Flexors'],
    difficulty: 'intermediate',
    icon: '🦿',
  },
  {
    id: 'plank',
    name: 'Plank',
    category: 'core',
    description: 'Isometric core stabilization',
    targetMuscles: ['Core', 'Shoulders', 'Back'],
    difficulty: 'beginner',
    icon: '📏',
  },
  {
    id: 'lunge',
    name: 'Lunge',
    category: 'lower',
    description: 'Single-leg lower body exercise',
    targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    difficulty: 'intermediate',
    icon: '🚶',
  },
  {
    id: 'mountain-climber',
    name: 'Mountain Climber',
    category: 'cardio',
    description: 'Dynamic core and cardio exercise',
    targetMuscles: ['Core', 'Shoulders', 'Cardiovascular'],
    difficulty: 'intermediate',
    icon: '⛰️',
  },
  {
    id: 'high-knee',
    name: 'High Knees',
    category: 'cardio',
    description: 'Running in place with high knee lift',
    targetMuscles: ['Hip Flexors', 'Cardiovascular'],
    difficulty: 'beginner',
    icon: '🏃',
  },
  {
    id: 'tricep-dip',
    name: 'Tricep Dip',
    category: 'upper',
    description: 'Bodyweight tricep exercise',
    targetMuscles: ['Triceps', 'Shoulders', 'Chest'],
    difficulty: 'intermediate',
    icon: '💺',
  },
  {
    id: 'shoulder-press',
    name: 'Shoulder Press',
    category: 'upper',
    description: 'Overhead pressing movement',
    targetMuscles: ['Shoulders', 'Triceps'],
    difficulty: 'intermediate',
    icon: '🙌',
  },
  {
    id: 'crunch',
    name: 'Crunch',
    category: 'core',
    description: 'Classic abdominal exercise',
    targetMuscles: ['Upper Abs'],
    difficulty: 'beginner',
    icon: '🔄',
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    category: 'lower',
    description: 'Hip extension for glutes',
    targetMuscles: ['Glutes', 'Hamstrings', 'Core'],
    difficulty: 'beginner',
    icon: '🌉',
  },
  {
    id: 'side-plank',
    name: 'Side Plank',
    category: 'core',
    description: 'Lateral core stabilization',
    targetMuscles: ['Obliques', 'Core', 'Shoulders'],
    difficulty: 'intermediate',
    icon: '↔️',
  },
  {
    id: 'box-jump',
    name: 'Box Jump',
    category: 'cardio',
    description: 'Explosive plyometric movement',
    targetMuscles: ['Quadriceps', 'Glutes', 'Calves'],
    difficulty: 'advanced',
    icon: '📦',
  },
];

export const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const getCategoryColor = (category: Exercise['category']) => {
  const colors = {
    upper: 'hsl(175 100% 50%)', // primary cyan
    lower: 'hsl(280 100% 65%)', // secondary purple
    core: 'hsl(145 100% 50%)', // accent green
    cardio: 'hsl(35 100% 55%)', // warning orange
    full: 'hsl(0 85% 60%)', // destructive coral
  };
  return colors[category];
};

export const getDifficultyColor = (difficulty: Exercise['difficulty']) => {
  const colors = {
    beginner: 'hsl(145 80% 45%)',
    intermediate: 'hsl(35 100% 55%)',
    advanced: 'hsl(0 85% 60%)',
  };
  return colors[difficulty];
};
