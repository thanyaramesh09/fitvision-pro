import { useState, useEffect } from 'react';
import { User, Ruler, Scale, Award, Save } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useProfile, Profile } from '@/hooks/useProfile';

export default function ProfilePage() {
  const { profile, loading, updateProfile } = useProfile();
  const [formData, setFormData] = useState({
    name: '',
    height_cm: 170,
    weight_kg: 70,
    experience: 'beginner' as Profile['experience'],
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        height_cm: profile.height_cm || 170,
        weight_kg: profile.weight_kg || 70,
        experience: profile.experience || 'beginner',
      });
    }
  }, [profile]);

  const handleSave = async () => {
    setIsSaving(true);
    await updateProfile(formData);
    setIsSaving(false);
  };

  const experienceLevels: { value: Profile['experience']; label: string; description: string }[] = [
    { value: 'beginner', label: 'Beginner', description: '0-1 years of training' },
    { value: 'intermediate', label: 'Intermediate', description: '1-3 years of training' },
    { value: 'advanced', label: 'Advanced', description: '3+ years of training' },
  ];

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 rounded-full border-4 border-muted border-t-primary animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 animate-fade-in max-w-2xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold">Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal information
          </p>
        </div>

        {/* Avatar Section */}
        <Card className="overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20" />
          <CardContent className="pt-0">
            <div className="flex flex-col sm:flex-row items-center gap-4 -mt-12">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg glow-primary">
                <User className="w-10 h-10 text-primary-foreground" />
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-heading font-bold">{formData.name || 'Athlete'}</h2>
                <p className="text-muted-foreground capitalize">{formData.experience} Level</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-muted-foreground" />
                  Height (cm)
                </label>
                <Input
                  type="number"
                  value={formData.height_cm}
                  onChange={(e) => setFormData({ ...formData, height_cm: Number(e.target.value) })}
                  min={100}
                  max={250}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-muted-foreground" />
                  Weight (kg)
                </label>
                <Input
                  type="number"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData({ ...formData, weight_kg: Number(e.target.value) })}
                  min={30}
                  max={300}
                  step={0.1}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Experience Level */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" />
              Experience Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {experienceLevels.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setFormData({ ...formData, experience: level.value })}
                  className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                    formData.experience === level.value
                      ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                      : 'border-border hover:border-primary/30 hover:bg-muted/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{level.label}</p>
                      <p className="text-sm text-muted-foreground">{level.description}</p>
                    </div>
                    {formData.experience === level.value && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          variant="hero"
          size="lg"
          className="w-full"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </AppLayout>
  );
}
