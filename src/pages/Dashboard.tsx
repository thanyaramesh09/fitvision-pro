import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, TrendingUp, Clock, Target, Play, Calendar, ChevronRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/integrations/supabase/client';

interface SessionStats {
  totalSessions: number;
  totalReps: number;
  avgAccuracy: number;
  totalMinutes: number;
}

export default function Dashboard() {
  const { profile, loading: profileLoading } = useProfile();
  const [stats, setStats] = useState<SessionStats>({
    totalSessions: 0,
    totalReps: 0,
    avgAccuracy: 0,
    totalMinutes: 0,
  });
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  useEffect(() => {
    if (profile) {
      fetchStats();
      fetchRecentSessions();
    }
  }, [profile]);

  const fetchStats = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('workout_sessions')
      .select('*')
      .eq('profile_id', profile.id)
      .eq('status', 'completed');

    if (data) {
      const totalReps = data.reduce((sum, s) => sum + (s.total_reps || 0), 0);
      const avgAccuracy = data.length > 0
        ? data.reduce((sum, s) => sum + (Number(s.avg_accuracy) || 0), 0) / data.length
        : 0;
      const totalMinutes = data.reduce((sum, s) => {
        if (s.started_at && s.ended_at) {
          const diff = new Date(s.ended_at).getTime() - new Date(s.started_at).getTime();
          return sum + diff / 60000;
        }
        return sum;
      }, 0);

      setStats({
        totalSessions: data.length,
        totalReps,
        avgAccuracy: Math.round(avgAccuracy),
        totalMinutes: Math.round(totalMinutes),
      });
    }
  };

  const fetchRecentSessions = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('workout_sessions')
      .select('*')
      .eq('profile_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) {
      setRecentSessions(data);
    }
  };

  const statsCards = [
    {
      label: 'Total Sessions',
      value: stats.totalSessions,
      icon: Activity,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Total Reps',
      value: stats.totalReps,
      icon: TrendingUp,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      label: 'Avg Accuracy',
      value: `${stats.avgAccuracy}%`,
      icon: Target,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      label: 'Minutes',
      value: stats.totalMinutes,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-bold">
              Welcome back,{' '}
              <span className="gradient-text">{profile?.name || 'Athlete'}</span>
            </h1>
            <p className="text-muted-foreground mt-1">
              Ready to crush your workout today?
            </p>
          </div>

          <Link to="/session">
            <Button variant="hero" size="lg" className="w-full md:w-auto group">
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
              Start Workout
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.label}
                className="stat-card"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 md:p-3 rounded-xl ${stat.bgColor}`}>
                      <Icon className={`w-5 h-5 md:w-6 md:h-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
                      <p className={`text-xl md:text-2xl font-heading font-bold ${stat.color}`}>
                        {stat.value}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link to="/planner">
            <Card className="exercise-card cursor-pointer group h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Weekly Planner</CardTitle>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-secondary/10">
                    <Calendar className="w-6 h-6 text-secondary" />
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Plan your workouts for the week
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/session">
            <Card className="exercise-card cursor-pointer group h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Quick Session</CardTitle>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <Play className="w-6 h-6 text-accent" />
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Start a workout with AI coaching
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSessions.length === 0 ? (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No sessions yet. Start your first workout!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Activity className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{session.exercise_type.replace('-', ' ')}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(session.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary">{session.total_reps} reps</p>
                      <p className="text-xs text-muted-foreground">
                        {session.avg_accuracy ? `${Math.round(Number(session.avg_accuracy))}% accuracy` : '-'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
