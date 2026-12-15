import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';

const hostCameraHelp = 'If you are using the emulator, close other apps using the webcam and restart it through run-app.cmd. You can also choose a photo from files.';

export function usePhotoCamera(open: boolean) {
  const [permission, requestPermission] = useCameraPermissions();
  const ref = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const taking = useRef(false);
  const [capturing, setCapturing] = useState(false);
  const granted = permission?.granted === true;

  useEffect(() => {
    if (!open) {
      setReady(false);
      setError('');
      return;
    }
    if (!granted || ready || error) return;
    const timer = setTimeout(() => setError('Camera preview did not start. ' + hostCameraHelp), 10000);
    return () => clearTimeout(timer);
  }, [open, granted, ready, error, attempt]);

  const allow = useCallback(async () => {
    if (granted) return true;
    try {
      const next = permission?.canAskAgain === false ? permission : await requestPermission();
      if (next.granted) return true;
      setError(next.canAskAgain ? 'Allow camera access or choose a photo from files.' :
        'Enable Camera in Android Settings for Dose Rehearsal, or choose a photo from files.');
    } catch {
      setError('Could not open the camera permission prompt. Choose a photo from files.');
    }
    return false;
  }, [granted, permission, requestPermission]);

  async function takePhoto(quality: number) {
    if (!ready || !ref.current || taking.current) return null;
    taking.current = true;
    setCapturing(true);
    try {
      const photo = await ref.current.takePictureAsync({ quality });
      if (!photo?.uri) throw new Error('The camera did not return a photo. Try again or choose a file.');
      return photo.uri;
    } finally {
      taking.current = false;
      setCapturing(false);
    }
  }

  return {
    ref, granted, permission, ready, error, attempt, capturing, allow, takePhoto,
    retry: () => { setError(''); setReady(false); setAttempt((previous) => previous + 1); },
    onReady: () => { setError(''); setReady(true); },
    onError: () => { setReady(false); setError('Camera could not start. ' + hostCameraHelp); },
  };
}
