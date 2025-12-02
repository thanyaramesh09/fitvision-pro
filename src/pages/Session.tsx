import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Square, Camera, CameraOff, Activity, Timer, Target, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EXERCISES, getCategoryColor } from '@/lib/exercises';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  drawSkeleton,
  detectBicepCurl,
  detectSquat,
  detectPushup,
  detectJumpingJack,
  ExerciseMetrics,
  ExerciseState,
  PoseLandmark,
} from '@/lib/poseDetection';

declare global {
  interface Window {
    Pose: any;
    Camera: any;
  }
}

export default function Session() {
  const { profile } = useProfile();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const metricsIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [selectedExercise, setSelectedExercise] = useState<string>('bicep-curl');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [metrics, setMetrics] = useState<ExerciseMetrics>({
    reps: 0,
    state: 'get_ready',
    feedback: 'Select an exercise to begin',
    accuracy: 0,
    angles: {},
  });
  const [elapsedTime, setElapsedTime] = useState(0);
  const [poseInstance, setPoseInstance] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load calibration settings
  const getSettings = () => {
    const saved = localStorage.getItem('fitsight-calibration');
    const defaults = {
      bicepCurlDownAngle: 160,
      bicepCurlUpAngle: 50,
      squatDownAngle: 90,
      pushupDownAngle: 90,
      holdFrames: 3,
      confidenceThreshold: 0.7,
    };
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  };

  // Initialize MediaPipe Pose
  useEffect(() => {
    const loadMediaPipe = async () => {
      try {
        // Load scripts dynamically
        const loadScript = (src: string) =>
          new Promise<void>((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
              resolve();
              return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => resolve();
            script.onerror = reject;
            document.head.appendChild(script);
          });

        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');

        const pose = new window.Pose({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
        });

        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        setPoseInstance(pose);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load MediaPipe:', error);
        toast({
          title: 'Error',
          description: 'Failed to load pose detection. Please refresh the page.',
          variant: 'destructive',
        });
        setIsLoading(false);
      }
    };

    loadMediaPipe();
  }, []);

  // Handle pose results
  const onPoseResults = useCallback(
    (results: { poseLandmarks?: PoseLandmark[] }) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const video = videoRef.current;

      if (!canvas || !ctx || !video) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (results.poseLandmarks && isSessionActive) {
        const settings = getSettings();
        let newMetrics: ExerciseMetrics;

        switch (selectedExercise) {
          case 'bicep-curl':
            newMetrics = detectBicepCurl(
              results.poseLandmarks,
              metrics.state,
              metrics.reps,
              {
                upAngle: settings.bicepCurlUpAngle,
                downAngle: settings.bicepCurlDownAngle,
                confidence: settings.confidenceThreshold,
              }
            );
            break;
          case 'squat':
            newMetrics = detectSquat(results.poseLandmarks, metrics.state, metrics.reps, {
              downAngle: settings.squatDownAngle,
              confidence: settings.confidenceThreshold,
            });
            break;
          case 'pushup':
            newMetrics = detectPushup(results.poseLandmarks, metrics.state, metrics.reps, {
              downAngle: settings.pushupDownAngle,
              confidence: settings.confidenceThreshold,
            });
            break;
          case 'jumping-jack':
            newMetrics = detectJumpingJack(results.poseLandmarks, metrics.state, metrics.reps, {
              confidence: settings.confidenceThreshold,
            });
            break;
          default:
            newMetrics = {
              reps: metrics.reps,
              state: metrics.state,
              feedback: 'Exercise not supported yet',
              accuracy: 0,
              angles: {},
            };
        }

        setMetrics(newMetrics);
        drawSkeleton(ctx, results.poseLandmarks, canvas.width, canvas.height);
      }

      ctx.restore();
    },
    [isSessionActive, selectedExercise, metrics]
  );

  // Set up pose callback
  useEffect(() => {
    if (poseInstance) {
      poseInstance.onResults(onPoseResults);
    }
  }, [poseInstance, onPoseResults]);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraPermission('granted');

        // Start pose detection loop
        const detectPose = async () => {
          if (videoRef.current && poseInstance && videoRef.current.readyState >= 2) {
            await poseInstance.send({ image: videoRef.current });
          }
          if (cameraPermission === 'granted') {
            requestAnimationFrame(detectPose);
          }
        };

        detectPose();
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      setCameraPermission('denied');
      toast({
        title: 'Camera access denied',
        description: 'Please enable camera access to use pose detection.',
        variant: 'destructive',
      });
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraPermission('pending');
  };

  // Start session
  const startSession = async () => {
    if (!profile) {
      toast({
        title: 'Profile required',
        description: 'Please complete your profile first.',
        variant: 'destructive',
      });
      return;
    }

    // Create session in database
    const { data, error } = await supabase
      .from('workout_sessions')
      .insert({
        profile_id: profile.id,
        exercise_type: selectedExercise,
        status: 'active',
      })
      .select()
      .single();

    if (error || !data) {
      toast({
        title: 'Error',
        description: 'Failed to start session. Please try again.',
        variant: 'destructive',
      });
      return;
    }

    setSessionId(data.id);
    setIsSessionActive(true);
    setMetrics({
      reps: 0,
      state: 'get_ready',
      feedback: 'Get into position',
      accuracy: 0,
      angles: {},
    });
    setElapsedTime(0);

    // Start timer
    const timerInterval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    // Start recording
    if (canvasRef.current) {
      const stream = canvasRef.current.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.start(1000);
      mediaRecorderRef.current = recorder;
    }

    // Start metrics posting interval
    metricsIntervalRef.current = setInterval(async () => {
      if (data.id) {
        await supabase.from('session_metrics').insert({
          session_id: data.id,
          reps: metrics.reps,
          accuracy: metrics.accuracy,
          form_feedback: metrics.feedback,
        });
      }
    }, 5000);

    // Store timer ref for cleanup
    return () => clearInterval(timerInterval);
  };

  // Stop session
  const stopSession = async () => {
    setIsSessionActive(false);

    // Stop recording
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    // Clear metrics interval
    if (metricsIntervalRef.current) {
      clearInterval(metricsIntervalRef.current);
    }

    // Update session in database
    if (sessionId) {
      await supabase
        .from('workout_sessions')
        .update({
          status: 'completed',
          ended_at: new Date().toISOString(),
          total_reps: metrics.reps,
          avg_accuracy: metrics.accuracy,
        })
        .eq('id', sessionId);

      toast({
        title: 'Session completed!',
        description: `Great workout! You completed ${metrics.reps} reps.`,
      });
    }

    setSessionId(null);
  };

  // Timer display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const exercise = EXERCISES.find((e) => e.id === selectedExercise);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold">Workout Session</h1>
            <p className="text-muted-foreground mt-1">
              Real-time AI-powered pose detection
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video / Canvas Area */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="overflow-hidden">
              <div className="relative aspect-video bg-muted">
                <video
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full object-cover hidden"
                  playsInline
                  muted
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Overlay UI */}
                {cameraPermission === 'granted' && isSessionActive && (
                  <>
                    {/* Stats overlay */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between">
                      <div className="bg-card/80 backdrop-blur-sm px-4 py-2 rounded-xl">
                        <p className="text-xs text-muted-foreground">REPS</p>
                        <p className="text-3xl font-heading font-bold text-primary">
                          {metrics.reps}
                        </p>
                      </div>
                      <div className="bg-card/80 backdrop-blur-sm px-4 py-2 rounded-xl">
                        <p className="text-xs text-muted-foreground">TIME</p>
                        <p className="text-xl font-mono font-bold text-foreground">
                          {formatTime(elapsedTime)}
                        </p>
                      </div>
                      <div className="bg-card/80 backdrop-blur-sm px-4 py-2 rounded-xl">
                        <p className="text-xs text-muted-foreground">STATE</p>
                        <p className="text-lg font-bold text-accent capitalize">
                          {metrics.state.replace('_', ' ')}
                        </p>
                      </div>
                    </div>

                    {/* Feedback bar */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 video-overlay">
                      <div
                        className={`text-center py-3 rounded-xl font-semibold text-lg ${
                          metrics.feedback.includes('Excellent') || metrics.feedback.includes('counted')
                            ? 'bg-accent/90 text-accent-foreground'
                            : metrics.feedback.includes('not visible')
                            ? 'bg-destructive/90 text-destructive-foreground'
                            : 'bg-primary/90 text-primary-foreground'
                        }`}
                      >
                        {metrics.feedback}
                      </div>
                    </div>
                  </>
                )}

                {/* Camera permission states */}
                {cameraPermission === 'pending' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <Camera className="w-16 h-16 mx-auto text-muted-foreground" />
                      <p className="text-muted-foreground">
                        {isLoading ? 'Loading pose detection...' : 'Camera not started'}
                      </p>
                      <Button onClick={startCamera} disabled={isLoading}>
                        <Camera className="w-4 h-4 mr-2" />
                        Enable Camera
                      </Button>
                    </div>
                  </div>
                )}

                {cameraPermission === 'denied' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <AlertCircle className="w-16 h-16 mx-auto text-destructive" />
                      <p className="text-muted-foreground">Camera access denied</p>
                      <p className="text-sm text-muted-foreground">
                        Please enable camera in your browser settings
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Controls */}
            <div className="flex gap-4">
              {cameraPermission === 'granted' ? (
                <>
                  {!isSessionActive ? (
                    <Button
                      variant="hero"
                      size="lg"
                      className="flex-1"
                      onClick={startSession}
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Start Session
                    </Button>
                  ) : (
                    <Button
                      variant="destructive"
                      size="lg"
                      className="flex-1"
                      onClick={stopSession}
                    >
                      <Square className="w-5 h-5 mr-2" />
                      Stop Session
                    </Button>
                  )}
                  <Button variant="outline" size="lg" onClick={stopCamera}>
                    <CameraOff className="w-5 h-5" />
                  </Button>
                </>
              ) : (
                <Button
                  variant="hero"
                  size="lg"
                  className="flex-1"
                  onClick={startCamera}
                  disabled={isLoading}
                >
                  <Camera className="w-5 h-5 mr-2" />
                  {isLoading ? 'Loading...' : 'Enable Camera'}
                </Button>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Current Exercise */}
            {exercise && (
              <Card className="gradient-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Current Exercise</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                      style={{ backgroundColor: `${getCategoryColor(exercise.category)}20` }}
                    >
                      {exercise.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{exercise.name}</h3>
                      <p className="text-sm text-muted-foreground capitalize">
                        {exercise.targetMuscles.slice(0, 2).join(', ')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Exercise Selector */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Select Exercise</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[400px] overflow-y-auto">
                <div className="grid gap-2">
                  {EXERCISES.slice(0, 6).map((ex) => (
                    <button
                      key={ex.id}
                      onClick={() => !isSessionActive && setSelectedExercise(ex.id)}
                      disabled={isSessionActive}
                      className={`exercise-card p-3 rounded-xl flex items-center gap-3 text-left transition-all ${
                        selectedExercise === ex.id
                          ? 'border-primary bg-primary/10'
                          : ''
                      } ${isSessionActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                        style={{ backgroundColor: `${getCategoryColor(ex.category)}20` }}
                      >
                        {ex.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{ex.name}</h4>
                        <p className="text-xs text-muted-foreground capitalize">
                          {ex.category}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Live Stats */}
            {isSessionActive && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary animate-pulse" />
                    Live Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Accuracy</span>
                    <span className="font-semibold text-accent">{metrics.accuracy}%</span>
                  </div>
                  {Object.entries(metrics.angles).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center">
                      <span className="text-muted-foreground capitalize">{key} Angle</span>
                      <span className="font-mono">{Math.round(value)}°</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
