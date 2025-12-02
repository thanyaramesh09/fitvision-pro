import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Sliders, Save, RotateCcw } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface CalibrationSettings {
  bicepCurlDownAngle: number;
  bicepCurlUpAngle: number;
  squatDownAngle: number;
  pushupDownAngle: number;
  holdFrames: number;
  confidenceThreshold: number;
}

const DEFAULT_SETTINGS: CalibrationSettings = {
  bicepCurlDownAngle: 160,
  bicepCurlUpAngle: 50,
  squatDownAngle: 90,
  pushupDownAngle: 90,
  holdFrames: 3,
  confidenceThreshold: 0.7,
};

export default function Settings() {
  const [settings, setSettings] = useState<CalibrationSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const saved = localStorage.getItem('fitsight-calibration');
    if (saved) {
      setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('fitsight-calibration', JSON.stringify(settings));
    toast({
      title: 'Settings saved',
      description: 'Your calibration settings have been saved.',
    });
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem('fitsight-calibration', JSON.stringify(DEFAULT_SETTINGS));
    toast({
      title: 'Settings reset',
      description: 'Calibration settings have been reset to defaults.',
    });
  };

  const settingsConfig = [
    {
      key: 'bicepCurlDownAngle' as keyof CalibrationSettings,
      label: 'Bicep Curl - Extended Angle',
      description: 'Arm angle when fully extended',
      min: 140,
      max: 180,
      unit: '°',
    },
    {
      key: 'bicepCurlUpAngle' as keyof CalibrationSettings,
      label: 'Bicep Curl - Flexed Angle',
      description: 'Arm angle when fully curled',
      min: 30,
      max: 80,
      unit: '°',
    },
    {
      key: 'squatDownAngle' as keyof CalibrationSettings,
      label: 'Squat - Down Position',
      description: 'Knee angle at bottom of squat',
      min: 70,
      max: 120,
      unit: '°',
    },
    {
      key: 'pushupDownAngle' as keyof CalibrationSettings,
      label: 'Push-Up - Down Position',
      description: 'Elbow angle at bottom of push-up',
      min: 70,
      max: 110,
      unit: '°',
    },
    {
      key: 'holdFrames' as keyof CalibrationSettings,
      label: 'Hold Frames',
      description: 'Frames to hold position before counting rep',
      min: 1,
      max: 10,
      unit: ' frames',
    },
    {
      key: 'confidenceThreshold' as keyof CalibrationSettings,
      label: 'Pose Confidence',
      description: 'Minimum confidence for pose detection',
      min: 0.5,
      max: 0.95,
      step: 0.05,
      unit: '',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Calibrate detection thresholds for accurate tracking
          </p>
        </div>

        {/* Calibration Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-accent" />
              Calibration Thresholds
            </CardTitle>
            <CardDescription>
              Adjust these values to fine-tune pose detection accuracy for your body
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {settingsConfig.map((config) => (
              <div key={config.key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="font-medium">{config.label}</label>
                    <p className="text-sm text-muted-foreground">{config.description}</p>
                  </div>
                  <span className="text-lg font-mono font-semibold text-primary">
                    {settings[config.key]}{config.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={config.min}
                  max={config.max}
                  step={config.step || 1}
                  value={settings[config.key]}
                  onChange={(e) =>
                    setSettings({ ...settings, [config.key]: Number(e.target.value) })
                  }
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary/30 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleReset} className="flex-1">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button variant="hero" onClick={handleSave} className="flex-1">
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>

        {/* Info Card */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Tip:</strong> If the app is counting reps too
              early or too late, adjust the angle thresholds. Lower values mean you need to go
              deeper into the movement. Higher hold frames prevent accidental counts.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
