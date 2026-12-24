import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  CopyX,
  EyeOff,
  Play,
  Shuffle,
  HelpCircle,
  Target,
  Camera
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const PRESET_COUNTS = [20, 25, 30];

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TakeTestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();

  // phase: 'setup' (choose 20/25/30/all & shuffle) | 'active' (taking exam)
  const [phase, setPhase] = useState('setup');
  const [testInfo, setTestInfo] = useState(null);
  const [selectedCount, setSelectedCount] = useState('all'); // number | 'all'
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [starting, setStarting] = useState(false);

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  // Anti-cheat state (only active during phase === 'active')
  const [tabSwitches, setTabSwitches] = useState(0);
  const [cameraViolations, setCameraViolations] = useState(0);
  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [proctorStatus, setProctorStatus] = useState('idle'); // 'idle' | 'watching' | 'checking' | 'alert'
  const [blackoutReason, setBlackoutReason] = useState(''); // '' | 'screenshot' | 'blur' | 'camera'
  const [cameraViolationDetail, setCameraViolationDetail] = useState(null); // { count, max, reason }
  const [unlockCountdown, setUnlockCountdown] = useState(0);
  const [violationModal, setViolationModal] = useState(null); // { count, max, level }
  const [watermarkTime, setWatermarkTime] = useState(() =>
    new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })
  );

  const startedAtRef = useRef(new Date().toISOString());
  const autoSubmittedRef = useRef(false);
  const submittingRef = useRef(false);
  const tabSwitchesRef = useRef(0);
  const cameraViolationsRef = useRef(0);
  const lastCameraReasonRef = useRef('');
  const lastSwitchAtRef = useRef(0);
  const lastCameraStrikeAtRef = useRef(0);
  const lastCopyToastRef = useRef(0);
  const screenshotTimerRef = useRef(null);
  const instantShieldRef = useRef(null);
  const lastMultiTouchAtRef = useRef(0);
  const baselineHeightRef = useRef(typeof window !== 'undefined' ? window.innerHeight : 0);
  const lastOrientationRef = useRef(
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false
  );

  // Camera proctoring refs
  const cameraStreamRef = useRef(null);
  const proctorVideoRef = useRef(null);
  const proctorCanvasRef = useRef(null);
  const prevFrameDataRef = useRef(null);
  const lastProctorCallRef = useRef(0);
  const proctorInFlightRef = useRef(false);
  const darkStreakRef = useRef(0);
  const MAX_CAMERA_STRIKES = 3;

  const stopCameraStream = useCallback(() => {
    const stream = cameraStreamRef.current;
    if (stream) {
      stream.getTracks().forEach((tr) => {
        try {
          tr.onended = null;
          tr.stop();
        } catch {
          // ignore
        }
      });
      cameraStreamRef.current = null;
    }
    if (proctorVideoRef.current) {
      proctorVideoRef.current.srcObject = null;
    }
    prevFrameDataRef.current = null;
    darkStreakRef.current = 0;
    setCameraReady(false);
    setProctorStatus('idle');
  }, []);

  const activateInstantShield = useCallback(() => {
    instantShieldRef.current?.classList.add('active');
  }, []);

  const clearBlackout = useCallback(() => {
    if (screenshotTimerRef.current) {
      clearTimeout(screenshotTimerRef.current);
      screenshotTimerRef.current = null;
    }
    instantShieldRef.current?.classList.remove('active');
    setBlackoutReason('');
    setCameraViolationDetail(null);
    setUnlockCountdown(0);
  }, []);

  const isActive = phase === 'active' && Boolean(test);
  const preventCopy = isActive && test.prevent_copy !== false;
  const screenshotProtection = isActive && test.screenshot_protection !== false;
  const cameraProctoring = isActive && test.camera_proctoring !== false;
  const maxTabSwitches = isActive ? Number(test.max_tab_switches ?? 3) : 0;

  useEffect(() => {
    setLoading(true);
    setError('');
    setPhase('setup');
    setTest(null);
    api
      .get(`/api/tests/${id}/info`)
      .then((res) => {
        const info = res.test;
        setTestInfo(info);
        if (info.question_count >= 20) {
          setSelectedCount(20);
        } else {
          setSelectedCount('all');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStartTest = async () => {
    if (!testInfo) return;
    setStarting(true);
    setError('');
    setCameraError('');
    try {
      // Request front camera permission BEFORE starting if camera proctoring is enabled
      if (testInfo.camera_proctoring !== false) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error(
            "Brauzeringiz kamera nazoratini qo'llab-quvvatlamaydi. Chrome yoki Safari orqali oching."
          );
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
            audio: false
          });
          cameraStreamRef.current = stream;
          setCameraReady(true);
          setProctorStatus('watching');
        } catch {
          setCameraError(
            "Kamera nazorati yoqilgan testni boshlash uchun old kamera ruxsatini bering (Chrome/Safari → Ruxsat berish)."
          );
          setStarting(false);
          return;
        }
      }

      const countQuery = selectedCount === 'all' ? '' : `&count=${selectedCount}`;
      const res = await api.get(
        `/api/tests/${id}/take?shuffle=${shuffleEnabled ? 1 : 0}${countQuery}`
      );
      const loaded = res.test;
      setTest(loaded);
      setAnswers({});
      setCurrentIdx(0);
      setTabSwitches(0);
      setCameraViolations(0);
      tabSwitchesRef.current = 0;
      cameraViolationsRef.current = 0;
      lastCameraReasonRef.current = '';
      autoSubmittedRef.current = false;
      submittingRef.current = false;
      startedAtRef.current = new Date().toISOString();
      const mins = loaded.effective_time_limit_minutes || loaded.time_limit_minutes || 30;
      setSecondsLeft(mins * 60);
      baselineHeightRef.current = window.innerHeight;
      lastOrientationRef.current = window.innerWidth > window.innerHeight;
      setPhase('active');
      if (loaded.screenshot_protection !== false) {
        try {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } catch {
          // Fullscreen is optional (not supported in all mobile browsers like iOS Safari)
        }
      }
    } catch (err) {
      stopCameraStream();
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setStarting(false);
    }
  };

  // Add body class so @media print renders a solid black page during active exam
  useEffect(() => {
    if (!isActive || !screenshotProtection) return undefined;
    document.body.classList.add('exam-mode-active');
    const clockTimer = setInterval(() => {
      setWatermarkTime(
        new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })
      );
    }, 30000);
    return () => {
      clearInterval(clockTimer);
      document.body.classList.remove('exam-mode-active');
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, [isActive, screenshotProtection]);

  const showCopyBlockedToast = useCallback(() => {
    const now = Date.now();
    if (now - lastCopyToastRef.current < 1500) return;
    lastCopyToastRef.current = now;
    notify('Test davomida nusxa olish taqiqlangan!', 'warning');
  }, [notify]);

  const submitAttempt = useCallback(
    async (
      isAuto = false,
      overrideTabSwitches = null,
      violationReason = '',
      overrideCameraViolations = null,
      overrideCameraReason = ''
    ) => {
      if (!test || submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      setShowConfirm(false);
      setViolationModal(null);
      clearBlackout();
      stopCameraStream();
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }

      const finalSwitches =
        overrideTabSwitches !== null ? overrideTabSwitches : tabSwitchesRef.current;
      const finalCameraViolations =
        overrideCameraViolations !== null ? overrideCameraViolations : cameraViolationsRef.current;
      const finalCameraReason = overrideCameraReason || lastCameraReasonRef.current || '';

      try {
        const questionIds = test.questions.map((q) => q.id);
        const formattedAnswers = test.questions.map((q) => ({
          question_id: q.id,
          selected_option_id: answers[q.id] || null
        }));
        const res = await api.post('/api/attempts/submit', {
          test_id: test.id,
          started_at: startedAtRef.current,
          tab_switches: finalSwitches,
          camera_violations: finalCameraViolations,
          camera_violation_reason: finalCameraReason,
          question_ids: questionIds,
          answers: formattedAnswers
        });
        if (violationReason) {
          notify(violationReason, 'error');
        } else if (isAuto) {
          notify('Vaqt tugadi! Javoblaringiz avtomatik yuborildi.', 'warning');
        } else {
          notify('Test muvaffaqiyatli yakunlandi!', 'success');
        }
        navigate(`/results/${res.attempt.id}`, { replace: true });
      } catch (err) {
        submittingRef.current = false;
        setSubmitting(false);
        notify(err.message, 'error');
      }
    },
    [test, answers, navigate, notify, clearBlackout, stopCameraStream]
  );

  // Register AI camera proctoring violation (3-strike blackout + auto-finish)
  const recordCameraViolation = useCallback(
    (reason) => {
      if (!isActive || submittingRef.current || autoSubmittedRef.current) return;
      const now = Date.now();
      if (now - lastCameraStrikeAtRef.current < 5000) return;
      lastCameraStrikeAtRef.current = now;

      // Immediately black out the screen (0ms DOM shield)
      activateInstantShield();
      setProctorStatus('alert');

      const nextCount = cameraViolationsRef.current + 1;
      cameraViolationsRef.current = nextCount;
      lastCameraReasonRef.current = reason || "Qo'shimcha odam yoki telefon aniqlandi";
      setCameraViolations(nextCount);

      if (nextCount >= MAX_CAMERA_STRIKES) {
        autoSubmittedRef.current = true;
        submitAttempt(
          false,
          tabSwitchesRef.current,
          `Kamera nazorati: ${nextCount}-marta qoidabuzarlik (${lastCameraReasonRef.current}) sababli test avtomatik yakunlandi!`,
          nextCount,
          lastCameraReasonRef.current
        );
        return;
      }

      setBlackoutReason('camera');
      setCameraViolationDetail({
        count: nextCount,
        max: MAX_CAMERA_STRIKES,
        reason: lastCameraReasonRef.current
      });
      setUnlockCountdown(3);
      notify(`Kamera ogohlantirishi (${nextCount}/${MAX_CAMERA_STRIKES}): ${lastCameraReasonRef.current}`, 'error');
    },
    [isActive, activateInstantShield, submitAttempt, notify]
  );

  // Countdown before "Testga qaytish" unlocks after a camera violation
  useEffect(() => {
    if (unlockCountdown <= 0) return undefined;
    const t = setTimeout(() => setUnlockCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [unlockCountdown]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Attach live camera stream to PiP <video> and run AI proctoring + lens-cover checks
  useEffect(() => {
    if (!isActive || !cameraProctoring) return undefined;
    const stream = cameraStreamRef.current;
    const videoEl = proctorVideoRef.current;
    if (stream && videoEl) {
      videoEl.srcObject = stream;
      videoEl.play?.().catch(() => {});
    }

    // If student manually kills camera permission / stops track mid-exam
    const videoTrack = stream?.getVideoTracks?.()[0];
    if (videoTrack) {
      videoTrack.onended = () => {
        recordCameraViolation("Kamera uzib qo'yildi yoki yopildi!");
      };
    }

    const motionCanvas = document.createElement('canvas');
    motionCanvas.width = 64;
    motionCanvas.height = 48;
    const motionCtx = motionCanvas.getContext('2d', { willReadFrequently: true });

    const interval = setInterval(async () => {
      if (submittingRef.current || autoSubmittedRef.current) return;
      const vid = proctorVideoRef.current;
      if (!vid || vid.readyState < 2 || !motionCtx) return;

      motionCtx.drawImage(vid, 0, 0, 64, 48);
      const frame = motionCtx.getImageData(0, 0, 64, 48).data;

      let sumLum = 0;
      let sumLumSq = 0;
      let diffSum = 0;
      const pixelCount = 64 * 48;
      const prev = prevFrameDataRef.current;

      for (let i = 0; i < frame.length; i += 4) {
        const lum = frame[i] * 0.299 + frame[i + 1] * 0.587 + frame[i + 2] * 0.114;
        sumLum += lum;
        sumLumSq += lum * lum;
        if (prev) {
          diffSum += Math.abs(lum - prev[i / 4]);
        }
      }

      const meanLum = sumLum / pixelCount;
      const variance = Math.max(0, sumLumSq / pixelCount - meanLum * meanLum);
      const motionScore = prev ? diffSum / pixelCount : 0;

      const curLums = new Uint8Array(pixelCount);
      for (let i = 0; i < frame.length; i += 4) {
        curLums[i / 4] = frame[i] * 0.299 + frame[i + 1] * 0.587 + frame[i + 2] * 0.114;
      }
      prevFrameDataRef.current = curLums;

      // Instant local check: lens covered / completely black
      if (meanLum < 10 && variance < 8) {
        darkStreakRef.current += 1;
        if (darkStreakRef.current >= 2 && !blackoutReason) {
          darkStreakRef.current = 0;
          recordCameraViolation("Kamera obyektivi berkitib qo'yilgani aniqlandi!");
          return;
        }
      } else {
        darkStreakRef.current = 0;
      }

      // Skip AI frame check while a blackout overlay is already showing
      if (instantShieldRef.current?.classList.contains('active')) return;
      if (proctorInFlightRef.current) return;

      const now = Date.now();
      const elapsed = now - lastProctorCallRef.current;
      const shouldAnalyze = elapsed >= 7000 || (motionScore > 18 && elapsed >= 3200);
      if (!shouldAnalyze) return;

      const snapCanvas = proctorCanvasRef.current;
      if (!snapCanvas) return;
      snapCanvas.width = 320;
      snapCanvas.height = 240;
      const snapCtx = snapCanvas.getContext('2d');
      if (!snapCtx) return;
      snapCtx.drawImage(vid, 0, 0, 320, 240);
      const dataUrl = snapCanvas.toDataURL('image/jpeg', 0.62);

      proctorInFlightRef.current = true;
      lastProctorCallRef.current = now;
      setProctorStatus('checking');

      try {
        const res = await api.post('/api/proctor/analyze', { image_base64: dataUrl });
        if (res?.violation) {
          recordCameraViolation(res.reason_uz);
        } else {
          setProctorStatus('watching');
        }
      } catch {
        setProctorStatus('watching');
      } finally {
        proctorInFlightRef.current = false;
      }
    }, 1500);

    return () => {
      clearInterval(interval);
      if (videoTrack) videoTrack.onended = null;
    };
  }, [isActive, cameraProctoring, blackoutReason, recordCameraViolation]);

  // Trigger blackout shield synchronously (0ms) when screenshot / 3-finger / volume gesture happens
  const triggerScreenshotBlackout = useCallback(() => {
    if (!screenshotProtection || submittingRef.current) return;
    activateInstantShield();
    try {
      navigator.clipboard?.writeText('').catch(() => {});
    } catch {
      // ignore clipboard restrictions
    }
    setBlackoutReason('screenshot');
    if (screenshotTimerRef.current) {
      clearTimeout(screenshotTimerRef.current);
    }
    screenshotTimerRef.current = setTimeout(() => {
      instantShieldRef.current?.classList.remove('active');
      setBlackoutReason((prev) => (prev === 'screenshot' ? '' : prev));
    }, 2400);
    notify('Skrinshot olish taqiqlangan! Ekran qoraytirildi.', 'error');
  }, [screenshotProtection, notify, activateInstantShield]);

  // Register tab / window switch violation (3-strike policy)
  const recordTabSwitch = useCallback(() => {
    if (!isActive || submittingRef.current || autoSubmittedRef.current) return;

    if (screenshotProtection) {
      activateInstantShield();
      setBlackoutReason('blur');
    }

    if (maxTabSwitches <= 0) return;

    const now = Date.now();
    if (now - lastSwitchAtRef.current < 1200) return;
    lastSwitchAtRef.current = now;

    const nextCount = tabSwitchesRef.current + 1;
    tabSwitchesRef.current = nextCount;
    setTabSwitches(nextCount);

    if (nextCount >= maxTabSwitches) {
      autoSubmittedRef.current = true;
      submitAttempt(
        false,
        nextCount,
        `${nextCount}-marta boshqa oyna ochilgani sababli test qoidabuzarlik (past ko'rsatkich) bilan yakunlandi!`
      );
      return;
    }

    if (nextCount === 1) {
      setViolationModal({
        count: nextCount,
        max: maxTabSwitches,
        level: 'warned'
      });
    } else {
      setViolationModal({
        count: nextCount,
        max: maxTabSwitches,
        level: 'penalized'
      });
    }
  }, [isActive, screenshotProtection, maxTabSwitches, submitAttempt, activateInstantShield]);

  // Anti-copy, PrintScreen, DevTools & MOBILE screenshot / gesture guards (active phase only)
  useEffect(() => {
    if (!isActive) return undefined;

    const onCopyCutPaste = (e) => {
      if (!preventCopy) return;
      e.preventDefault();
      showCopyBlockedToast();
    };

    const onContextMenu = (e) => {
      if (!preventCopy) return;
      e.preventDefault();
      showCopyBlockedToast();
    };

    const onSelectStart = (e) => {
      if (!preventCopy) return;
      e.preventDefault();
    };

    const onDragStart = (e) => {
      if (!preventCopy) return;
      e.preventDefault();
    };

    const isVolumeKey = (e) => {
      const k = e.key || '';
      return (
        k === 'AudioVolumeDown' ||
        k === 'AudioVolumeUp' ||
        k === 'VolumeDown' ||
        k === 'VolumeUp' ||
        e.keyCode === 174 ||
        e.keyCode === 175
      );
    };

    const onKeyDown = (e) => {
      const key = String(e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      if (
        e.key === 'PrintScreen' ||
        e.keyCode === 44 ||
        isVolumeKey(e) ||
        (ctrlOrMeta && e.shiftKey && (key === 's' || key === '3' || key === '4' || key === '5'))
      ) {
        e.preventDefault();
        triggerScreenshotBlackout();
        return;
      }

      if (preventCopy) {
        if (
          e.key === 'F12' ||
          (ctrlOrMeta && ['c', 'x', 'a', 's', 'u', 'p'].includes(key)) ||
          (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key))
        ) {
          e.preventDefault();
          showCopyBlockedToast();
        }
      }
    };

    const onKeyUp = (e) => {
      if (e.key === 'PrintScreen' || e.keyCode === 44 || isVolumeKey(e)) {
        triggerScreenshotBlackout();
      }
    };

    // Mobile 3-finger screenshot gesture & multi-touch OS-intercept detection
    const onTouchStartOrMove = (e) => {
      if (!screenshotProtection || !e.touches) return;
      if (e.touches.length >= 2) {
        lastMultiTouchAtRef.current = Date.now();
      }
      if (e.touches.length >= 3) {
        triggerScreenshotBlackout();
      }
    };

    const onTouchCancel = () => {
      if (!screenshotProtection) return;
      if (Date.now() - lastMultiTouchAtRef.current < 800) {
        triggerScreenshotBlackout();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (screenshotProtection) activateInstantShield();
        recordTabSwitch();
      }
    };

    const onWindowBlur = () => {
      if (screenshotProtection) activateInstantShield();
      recordTabSwitch();
    };

    const onPageHideOrFreeze = () => {
      if (screenshotProtection) activateInstantShield();
      recordTabSwitch();
    };

    const onOrientationChange = () => {
      setTimeout(() => {
        baselineHeightRef.current = window.innerHeight;
        lastOrientationRef.current = window.innerWidth > window.innerHeight;
      }, 250);
    };

    const onViewportResize = () => {
      if (!screenshotProtection) return;
      const isLandscape = window.innerWidth > window.innerHeight;
      if (isLandscape !== lastOrientationRef.current) {
        lastOrientationRef.current = isLandscape;
        baselineHeightRef.current = window.innerHeight;
        return;
      }
      const baseline = baselineHeightRef.current || window.innerHeight;
      if (baseline > 0 && window.innerHeight < baseline * 0.8) {
        triggerScreenshotBlackout();
      } else if (window.innerHeight > baseline) {
        baselineHeightRef.current = window.innerHeight;
      }
    };

    document.addEventListener('copy', onCopyCutPaste);
    document.addEventListener('cut', onCopyCutPaste);
    document.addEventListener('paste', onCopyCutPaste);
    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('selectstart', onSelectStart);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('touchstart', onTouchStartOrMove, { capture: true, passive: true });
    document.addEventListener('touchmove', onTouchStartOrMove, { capture: true, passive: true });
    document.addEventListener('touchcancel', onTouchCancel, { capture: true, passive: true });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('freeze', onPageHideOrFreeze);
    window.addEventListener('pagehide', onPageHideOrFreeze);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('orientationchange', onOrientationChange);
    window.addEventListener('resize', onViewportResize);
    window.visualViewport?.addEventListener('resize', onViewportResize);

    return () => {
      if (screenshotTimerRef.current) clearTimeout(screenshotTimerRef.current);
      document.removeEventListener('copy', onCopyCutPaste);
      document.removeEventListener('cut', onCopyCutPaste);
      document.removeEventListener('paste', onCopyCutPaste);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('selectstart', onSelectStart);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('touchstart', onTouchStartOrMove, { capture: true });
      document.removeEventListener('touchmove', onTouchStartOrMove, { capture: true });
      document.removeEventListener('touchcancel', onTouchCancel, { capture: true });
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('freeze', onPageHideOrFreeze);
      window.removeEventListener('pagehide', onPageHideOrFreeze);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.removeEventListener('resize', onViewportResize);
      window.visualViewport?.removeEventListener('resize', onViewportResize);
    };
  }, [
    isActive,
    preventCopy,
    screenshotProtection,
    showCopyBlockedToast,
    triggerScreenshotBlackout,
    recordTabSwitch,
    activateInstantShield
  ]);

  // Countdown timer
  useEffect(() => {
    if (!isActive || secondsLeft === null || submitting) return undefined;
    if (secondsLeft <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        submitAttempt(true);
      }
      return undefined;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s !== null ? s - 1 : s));
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, secondsLeft, submitting, submitAttempt]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Test ma'lumotlari yuklanmoqda...</span>
      </div>
    );
  }

  if (error || !testInfo) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || 'Test topilmadi'}</div>
        <Link to="/tests" className="btn btn-secondary">
          <ArrowLeft size={16} /> Testlarga qaytish
        </Link>
      </div>
    );
  }

  // PHASE 1: Pre-Test Setup Screen (choose 20 / 25 / 30 / All + random shuffle)
  if (phase === 'setup') {
    const total = testInfo.question_count;
    const availablePresets = PRESET_COUNTS.filter((n) => n < total);
    const chosenNum = selectedCount === 'all' ? total : selectedCount;
    const estimatedMins =
      chosenNum < total
        ? Math.max(15, Math.min(testInfo.time_limit_minutes, Math.ceil(chosenNum * 1.5)))
        : testInfo.time_limit_minutes;

    return (
      <div>
        <Link
          to="/tests"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13.5,
            color: '#4f46e5',
            fontWeight: 600,
            marginBottom: 14
          }}
        >
          <ArrowLeft size={15} /> Testlar ro'yxatiga qaytish
        </Link>

        <div className="card pretest-card">
          <span className="badge badge-indigo" style={{ marginBottom: 10 }}>
            {testInfo.category}
          </span>
          <h1 style={{ margin: '0 0 8px', fontSize: 24 }}>{testInfo.title}</h1>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14.5, lineHeight: 1.55 }}>
            {testInfo.description || 'Testni boshlashdan oldin savollar sonini va tartibini tanlang.'}
          </p>

          <div className="pretest-meta-row">
            <span>
              <HelpCircle size={16} color="#4f46e5" /> Jami baza: <strong>{total} ta savol</strong>
            </span>
            <span>
              <Clock size={16} color="#4f46e5" /> Tanlangan vaqt: <strong>{estimatedMins} daq</strong>
            </span>
            <span>
              <Target size={16} color="#4f46e5" /> O'tish bali: <strong>{testInfo.pass_percentage}%</strong>
            </span>
          </div>

          <div className="form-group">
            <label style={{ fontSize: 14.5 }}>Nechta savol yechmoqchisiz?</label>
            <div className="count-picker-grid">
              {availablePresets.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`count-option-btn ${selectedCount === n ? 'active' : ''}`}
                  onClick={() => setSelectedCount(n)}
                >
                  <strong>{n} ta</strong>
                  <span>~{Math.max(15, Math.min(testInfo.time_limit_minutes, Math.ceil(n * 1.5)))} daq</span>
                </button>
              ))}
              <button
                type="button"
                className={`count-option-btn ${selectedCount === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCount('all')}
              >
                <strong>Barchasi</strong>
                <span>
                  {total} ta · {testInfo.time_limit_minutes} daq
                </span>
              </button>
            </div>
          </div>

          <label className="pretest-shuffle-toggle">
            <input
              type="checkbox"
              checked={shuffleEnabled}
              onChange={(e) => setShuffleEnabled(e.target.checked)}
            />
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Shuffle size={15} color="#4f46e5" />
                <span>Savollar va variantlarni random aralashtirish</span>
              </strong>
              <span>
                Har safar boshlaganda savollar bazadan tasodifiy tanlanib, A/B/C/D variantlar tartibi
                ham aralashib tushadi.
              </span>
            </div>
          </label>

          {(testInfo.prevent_copy ||
            testInfo.screenshot_protection ||
            testInfo.camera_proctoring ||
            testInfo.max_tab_switches > 0) && (
            <div className="alert alert-warning" style={{ marginTop: 18, marginBottom: 0 }}>
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                <strong>Xavfsizlik qoidalari:</strong>
                <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                  {testInfo.prevent_copy && <li>Nusxa olish (Copy/Paste/o'ng tugma) bloklangan.</li>}
                  {testInfo.screenshot_protection && (
                    <li>Skrinshot va chop etishda ekran qora fon bilan yopiladi.</li>
                  )}
                  {testInfo.camera_proctoring !== false && (
                    <li>
                      <strong>Old kamera nazorati (AI Proktering):</strong> yoningizda 2-odam yoki
                      ekranni rasmga olayotgan boshqa telefon aniqlansa ekran darhol qorayadi,{' '}
                      <strong>3-martadan so'ng</strong> test avtomatik yakunlanadi.
                    </li>
                  )}
                  {testInfo.max_tab_switches > 0 && (
                    <li>
                      Boshqa oyna/tab ochish chegarasi: <strong>{testInfo.max_tab_switches} marta</strong>{' '}
                      (1-marta ogohlantirish, keyingilarida past ko'rsatkichli jarima).
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="alert alert-error" style={{ marginTop: 14, marginBottom: 0 }}>
              <Camera size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{cameraError}</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            style={{ marginTop: 22 }}
            disabled={starting || total === 0}
            onClick={handleStartTest}
          >
            {starting ? <span className="spinner spinner-sm" /> : <Play size={18} />}
            <span>
              {starting
                ? 'Savollar tayyorlanmoqda...'
                : `Testni boshlash (${chosenNum} ta savol)`}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // PHASE 2: Active Exam
  const questions = test?.questions || [];
  if (questions.length === 0) {
    return (
      <div className="card empty-state">
        <h3>Bu testda savollar mavjud emas</h3>
        <Link to="/tests" className="btn btn-primary">
          Testlarga qaytish
        </Link>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const progressPct = Math.round((answeredCount / questions.length) * 100);
  const timerDanger = secondsLeft !== null && secondsLeft <= 60;
  const watermarkLabel = `${user?.full_name || 'Test'} • @${user?.username || 'user'} • ${watermarkTime}`;

  return (
    <div className={`take-test-root ${preventCopy ? 'exam-protected' : ''}`}>
      {/* Synchronous 0ms black overlay toggled directly via DOM ref (zero React render lag) */}
      {screenshotProtection && (
        <div ref={instantShieldRef} className="exam-instant-blackout" aria-hidden="true" />
      )}

      {/* Subtle diagonal watermark layer */}
      {screenshotProtection && (
        <div className="exam-watermark" aria-hidden="true">
          {Array.from({ length: 30 }).map((_, i) => (
            <span key={i}>{watermarkLabel}</span>
          ))}
        </div>
      )}

      {/* Full-screen BLACK blackout shield on screenshot / window blur / AI camera violation */}
      {blackoutReason && (
        <div className="exam-blackout-shield">
          <div className="exam-blackout-box">
            <ShieldAlert size={48} color="#f87171" />
            <h2>
              {blackoutReason === 'camera'
                ? `Kamera qoidabuzarligi (${cameraViolationDetail?.count || cameraViolations} / ${MAX_CAMERA_STRIKES})`
                : blackoutReason === 'screenshot'
                  ? 'Skrinshot olish taqiqlangan!'
                  : 'Ekran xavfsizlik sababli qoraytirildi'}
            </h2>
            <p>
              {blackoutReason === 'camera' ? (
                <>
                  <strong>{cameraViolationDetail?.reason || "Qo'shimcha odam yoki telefon aniqlandi!"}</strong>
                  <br />
                  Iltimos, kadrda yolg'iz qoling va boshqa telefonni olib tashlang. Yana{' '}
                  <strong>{Math.max(0, MAX_CAMERA_STRIKES - (cameraViolationDetail?.count || cameraViolations))} marta</strong>{' '}
                  qaytarilsa test avtomatik yakunlanadi!
                </>
              ) : blackoutReason === 'screenshot' ? (
                'Test savollarini rasmga olish yoki nusxalash man etiladi.'
              ) : (
                "Boshqa oyna yoki dasturga o'tilgani aniqlandi. Testni davom ettirish uchun quyidagi tugmani bosing."
              )}
            </p>
            {blackoutReason === 'blur' && (
              <button type="button" className="btn btn-primary" onClick={clearBlackout}>
                Testga qaytish
              </button>
            )}
            {blackoutReason === 'camera' && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={unlockCountdown > 0}
                onClick={() => {
                  setProctorStatus('watching');
                  clearBlackout();
                }}
              >
                {unlockCountdown > 0
                  ? `Testga qaytish (${unlockCountdown} s)`
                  : 'Testga qaytish'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hidden canvas for AI camera frame snapshots */}
      {cameraProctoring && <canvas ref={proctorCanvasRef} style={{ display: 'none' }} />}

      {/* Compact floating front-camera monitor (PiP) */}
      {cameraProctoring && (
        <div className={`proctor-pip-box ${proctorStatus === 'alert' ? 'alert' : ''}`}>
          <video ref={proctorVideoRef} autoPlay playsInline muted className="proctor-pip-video" />
          <div className="proctor-pip-badge">
            <span
              className={`proctor-dot ${
                proctorStatus === 'alert'
                  ? 'red'
                  : proctorStatus === 'checking'
                    ? 'amber'
                    : cameraReady
                      ? 'green'
                      : 'amber'
              }`}
            />
            <span>AI: {cameraViolations}/{MAX_CAMERA_STRIKES}</span>
          </div>
        </div>
      )}

      <div className="page-header" style={{ alignItems: 'center' }}>
        <div>
          <span className="badge badge-indigo" style={{ marginBottom: 6 }}>
            {test.category}
          </span>
          <h1>{test.title}</h1>
          <p>
            Tanlangan: <strong>{questions.length}</strong> / {test.total_bank_questions} ta savol
            {test.shuffled ? ' (random aralashtirilgan)' : ''} · O'tish bali: {test.pass_percentage}%
          </p>
        </div>
        <div className={`timer-pill ${timerDanger ? 'danger' : ''}`}>
          <Clock size={18} />
          <span>{formatTimer(secondsLeft ?? 0)}</span>
        </div>
      </div>

      {/* Security status bar */}
      {(preventCopy || screenshotProtection || maxTabSwitches > 0) && (
        <div className="exam-security-bar">
          <div className="exam-security-items">
            <span className="exam-sec-chip">
              <ShieldCheck size={14} /> Himoyalangan rejim
            </span>
            {preventCopy && (
              <span className="exam-sec-chip">
                <CopyX size={14} /> Nusxa olish bloklangan
              </span>
            )}
            {screenshotProtection && (
              <span className="exam-sec-chip">
                <EyeOff size={14} /> Skrinshot himoyasi faol
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {cameraProctoring && (
              <span
                className={`exam-sec-counter ${
                  cameraViolations === 0 ? '' : cameraViolations === 1 ? 'warn' : 'danger'
                }`}
              >
                <Camera size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Kamera: {cameraViolations} / {MAX_CAMERA_STRIKES}
              </span>
            )}
            {maxTabSwitches > 0 && (
              <span
                className={`exam-sec-counter ${
                  tabSwitches === 0 ? '' : tabSwitches === 1 ? 'warn' : 'danger'
                }`}
              >
                Oyna almashtirish: {tabSwitches} / {maxTabSwitches}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="take-layout">
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              color: '#64748b',
              fontSize: 13.5,
              fontWeight: 600
            }}
          >
            <span>
              Savol {currentIdx + 1} / {questions.length}
            </span>
            <span>{currentQuestion.points} ball</span>
          </div>

          <h2
            style={{
              margin: '0 0 14px',
              fontSize: 19,
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap'
            }}
          >
            {currentQuestion.question_text}
          </h2>

          {currentQuestion.image_url && (
            <div
              className="question-image-box"
              onClick={() => setZoomImage(resolveAssetUrl(currentQuestion.image_url))}
              title="Kattalashtirish uchun bosing"
            >
              <img
                src={resolveAssetUrl(currentQuestion.image_url)}
                alt={`${currentIdx + 1}-savol rasmi`}
                draggable={false}
              />
            </div>
          )}

          {currentQuestion.code_snippet && (
            <pre className="code-block">{currentQuestion.code_snippet}</pre>
          )}

          <div style={{ marginTop: 18 }}>
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`option-choice ${selected ? 'selected' : ''}`}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))
                  }
                >
                  <span className="option-letter">{opt.label}</span>
                  <span style={{ flex: 1, lineHeight: 1.45 }}>{opt.option_text}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 10,
              marginTop: 22,
              paddingTop: 16,
              borderTop: '1px solid #e2e8f0',
              flexWrap: 'wrap'
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={16} />
              <span>Oldingi</span>
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  <span>Keyingi</span>
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => setShowConfirm(true)}
                  disabled={submitting}
                >
                  <Send size={16} />
                  <span>Testni yakunlash</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="card">
          <h3 className="card-title" style={{ marginBottom: 6 }}>
            Savollar xaritasi
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
            Belgilangan: <strong>{answeredCount}</strong> / {questions.length}
          </p>

          <div className="q-nav-grid">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`q-nav-btn ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}`}
                  onClick={() => setCurrentIdx(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-success btn-block"
            onClick={() => setShowConfirm(true)}
            disabled={submitting}
          >
            <Send size={16} />
            <span>Yakunlash va yuborish</span>
          </button>
        </aside>
      </div>

      {/* Warning / Penalty modal after returning from another tab */}
      {violationModal && !blackoutReason && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ textAlign: 'center' }}>
            <div
              className={`violation-modal-icon ${
                violationModal.level === 'warned' ? 'warn' : 'danger'
              }`}
            >
              <ShieldAlert size={30} />
            </div>
            <h3 style={{ margin: '0 0 10px', fontSize: 20 }}>
              {violationModal.level === 'warned'
                ? `1-ogohlantirish (${violationModal.count} / ${violationModal.max})`
                : `${violationModal.count}-qoidabuzarlik (${violationModal.count} / ${violationModal.max})`}
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: '#334155', lineHeight: 1.55 }}>
              {violationModal.level === 'warned' ? (
                <>
                  Siz test vaqtida boshqa brauzer oynasi yoki tabga o'tdingiz. Bu birinchi
                  ogohlantirish — <strong>hali ballingiz kamaytirilmadi</strong>. Yana chiqsangiz
                  natijangiz past ko'rsatkich bilan belgilanadi!
                </>
              ) : (
                <>
                  Siz <strong>{violationModal.count}-marta</strong> boshqa oyna ochdingiz! Shu sababli
                  natijangiz <strong>past ko'rsatkichli jarima</strong> bilan belgilanadi. Yana{' '}
                  <strong>{violationModal.max - violationModal.count} marta</strong> chiqsangiz test
                  avtomatik yakunlanadi.
                </>
              )}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => setViolationModal(null)}
            >
              Tushundim, testga qaytish
            </button>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Testni yakunlaysizmi?</h3>
            </div>
            {answeredCount < questions.length ? (
              <div className="alert alert-warning">
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  Siz <strong>{questions.length - answeredCount} ta</strong> savolga hali javob
                  belgilamagansiz. Baribir yakunlaysizmi?
                </span>
              </div>
            ) : (
              <p style={{ margin: 0, color: '#475569', fontSize: 14.5 }}>
                Barcha <strong>{questions.length} ta</strong> savolga javob berildi. Natijani
                hisoblash uchun yuborasizmi?
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowConfirm(false)}
              >
                Ortga qaytish
              </button>
              <button
                type="button"
                className="btn btn-success"
                disabled={submitting}
                onClick={() => submitAttempt(false)}
              >
                {submitting ? <span className="spinner spinner-sm" /> : <Send size={15} />}
                <span>Ha, yuborish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {zoomImage && (
        <div className="image-lightbox" onClick={() => setZoomImage(null)}>
          <img src={zoomImage} alt="Kattalashtirilgan rasm" draggable={false} />
        </div>
      )}
    </div>
  );
}
