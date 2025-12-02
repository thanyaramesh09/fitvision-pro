import { useState, useEffect } from 'react';
import { Calendar, Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EXERCISES, DAYS_OF_WEEK, getCategoryColor, Exercise } from '@/lib/exercises';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface DayPlan {
  exercises: string[];
}

export default function Planner() {
  const { profile } = useProfile();
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());
  const [weeklyPlan, setWeeklyPlan] = useState<Record<number, DayPlan>>({});
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      fetchWeeklyPlan();
    }
  }, [profile]);

  const fetchWeeklyPlan = async () => {
    if (!profile) return;

    const { data, error } = await supabase
      .from('weekly_plans')
      .select('*')
      .eq('profile_id', profile.id);

    if (data) {
      const plan: Record<number, DayPlan> = {};
      data.forEach((item) => {
        const exercises = Array.isArray(item.exercises) ? item.exercises as string[] : [];
        plan[item.day_of_week] = { exercises };
      });
      setWeeklyPlan(plan);
    }
    setLoading(false);
  };

  const saveDayPlan = async (dayIndex: number, exercises: string[]) => {
    if (!profile) return;

    const { error } = await supabase
      .from('weekly_plans')
      .upsert({
        profile_id: profile.id,
        day_of_week: dayIndex,
        exercises,
      }, { onConflict: 'profile_id,day_of_week' });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to save plan. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const addExercise = (exerciseId: string) => {
    const currentExercises = weeklyPlan[selectedDay]?.exercises || [];
    if (!currentExercises.includes(exerciseId)) {
      const newExercises = [...currentExercises, exerciseId];
      setWeeklyPlan({
        ...weeklyPlan,
        [selectedDay]: { exercises: newExercises },
      });
      saveDayPlan(selectedDay, newExercises);
    }
    setShowExercisePicker(false);
  };

  const removeExercise = (exerciseId: string) => {
    const currentExercises = weeklyPlan[selectedDay]?.exercises || [];
    const newExercises = currentExercises.filter((id) => id !== exerciseId);
    setWeeklyPlan({
      ...weeklyPlan,
      [selectedDay]: { exercises: newExercises },
    });
    saveDayPlan(selectedDay, newExercises);
  };

  const currentDayExercises = weeklyPlan[selectedDay]?.exercises || [];
  const exerciseDetails = currentDayExercises
    .map((id) => EXERCISES.find((e) => e.id === id))
    .filter(Boolean) as Exercise[];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold flex items-center gap-3">
              <Calendar className="w-8 h-8 text-primary" />
              Weekly Planner
            </h1>
            <p className="text-muted-foreground mt-1">
              Plan your workouts for each day
            </p>
          </div>
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedDay((prev) => (prev === 0 ? 6 : prev - 1))}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>

          <div className="flex gap-2 flex-1 justify-center">
            {DAYS_OF_WEEK.map((day, index) => (
              <button
                key={day}
                onClick={() => setSelectedDay(index)}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 min-w-[80px] ${
                  selectedDay === index
                    ? 'bg-primary text-primary-foreground shadow-lg glow-primary'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                } ${index === new Date().getDay() && selectedDay !== index ? 'ring-2 ring-accent/50' : ''}`}
              >
                <span className="hidden sm:inline">{day.slice(0, 3)}</span>
                <span className="sm:hidden">{day.slice(0, 1)}</span>
              </button>
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedDay((prev) => (prev === 6 ? 0 : prev + 1))}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Selected Day's Exercises */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{DAYS_OF_WEEK[selectedDay]}'s Workout</CardTitle>
            <Button onClick={() => setShowExercisePicker(true)} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Exercise
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
              </div>
            ) : exerciseDetails.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted/50 flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <p className="text-muted-foreground">No exercises planned for this day</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setShowExercisePicker(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add your first exercise
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {exerciseDetails.map((exercise, index) => (
                  <div
                    key={exercise.id}
                    className="exercise-card p-4 rounded-xl flex items-center justify-between"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${getCategoryColor(exercise.category)}20` }}
                      >
                        {exercise.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold">{exercise.name}</h3>
                        <p className="text-sm text-muted-foreground capitalize">
                          {exercise.category} • {exercise.difficulty}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeExercise(exercise.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exercise Picker Modal */}
        {showExercisePicker && (
          <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <Card className="w-full max-w-lg max-h-[80vh] overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border">
                <CardTitle>Select Exercise</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowExercisePicker(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto max-h-[60vh]">
                <div className="grid gap-2 p-4">
                  {EXERCISES.filter((e) => !currentDayExercises.includes(e.id)).map((exercise) => (
                    <button
                      key={exercise.id}
                      onClick={() => addExercise(exercise.id)}
                      className="exercise-card p-3 rounded-xl flex items-center gap-3 text-left hover:border-primary/50"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                        style={{ backgroundColor: `${getCategoryColor(exercise.category)}20` }}
                      >
                        {exercise.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{exercise.name}</h4>
                        <p className="text-xs text-muted-foreground capitalize">
                          {exercise.category} • {exercise.targetMuscles.slice(0, 2).join(', ')}
                        </p>
                      </div>
                      <Plus className="w-5 h-5 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
