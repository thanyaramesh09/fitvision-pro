import { Link, useLocation } from 'react-router-dom';
import { Activity, User, Calendar, Play, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: Activity },
  { path: '/planner', label: 'Planner', icon: Calendar },
  { path: '/session', label: 'Workout', icon: Play },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Navigation() {
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-lg border-t border-border md:relative md:border-t-0 md:border-r md:w-20 md:min-h-screen md:flex md:flex-col">
      <div className="flex items-center justify-around md:flex-col md:items-center md:gap-2 md:py-6 md:flex-1">
        {/* Logo for desktop */}
        <div className="hidden md:flex md:mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Activity className="w-6 h-6 text-primary-foreground" />
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link key={item.path} to={item.path}>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  'relative w-12 h-12 md:w-14 md:h-14 transition-all duration-300',
                  isActive && 'text-primary bg-primary/10'
                )}
              >
                <Icon className={cn('w-5 h-5 md:w-6 md:h-6', isActive && 'animate-pulse-glow')} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary md:hidden" />
                )}
                <span className="sr-only">{item.label}</span>
              </Button>
            </Link>
          );
        })}

        {/* Sign out for desktop */}
        <div className="hidden md:flex md:mt-auto md:pb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={signOut}
            className="w-14 h-14 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
