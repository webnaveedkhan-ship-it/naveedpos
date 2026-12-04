import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import * as ZXing from 'html5-qrcode/third_party/zxing-js.umd';
import {
  Camera,
  X,
  Flashlight,
  RefreshCw,
  AlertTriangle,
  Barcode,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  Check,
  Upload,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { playScanBeep, playErrorBeep, parseBarcodePayload } from '../../utils/barcodeScanner';

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.CODE_93,
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.DATA_MATRIX,
  Html5QrcodeSupportedFormats.ITF,
];

/**
 * Super-Robust Multi-Pass Photo Barcode Decoder:
 * 1. ZXing BrowserMultiFormatReader direct decode on loaded image element
 * 2. Native window.BarcodeDetector across supported formats
 * 3. Multi-angle canvas scan (0°, 90°, 180°, 270°) with Hybrid & GlobalHistogram binarizers
 * 4. High-contrast & adaptive grayscale thresholding pass (enhances dim / low-contrast barcode lines)
 * 5. Center-cropped zoom pass (focuses directly on barcode, eliminating packaging clutter)
 * 6. Upscaled pass (1.6x) for small or distant barcodes
 * 7. Library Fallback to Html5Qrcode.scanFile
 */
const decodeBarcodeFromPhoto = async (file) => {
  if (!file) return null;

  return new Promise((resolve) => {
    let imgUrl = '';
    try {
      imgUrl = URL.createObjectURL(file);
    } catch {
      return resolve(null);
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const cleanupAndResolve = (val) => {
      try {
        if (imgUrl) URL.revokeObjectURL(imgUrl);
      } catch (_) {}
      resolve(val ? String(val).trim() : null);
    };

    img.onload = async () => {
      try {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;
        if (!origW || !origH) {
          return cleanupAndResolve(null);
        }

        // ====================================================================
        // PASS 1: ZXing BrowserMultiFormatReader Direct Decode on Image
        // ====================================================================
        try {
          const hints = new Map();
          hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
            ZXing.BarcodeFormat.EAN_13,
            ZXing.BarcodeFormat.EAN_8,
            ZXing.BarcodeFormat.UPC_A,
            ZXing.BarcodeFormat.UPC_E,
            ZXing.BarcodeFormat.CODE_128,
            ZXing.BarcodeFormat.CODE_39,
            ZXing.BarcodeFormat.CODE_93,
            ZXing.BarcodeFormat.CODABAR,
            ZXing.BarcodeFormat.ITF,
            ZXing.BarcodeFormat.QR_CODE,
            ZXing.BarcodeFormat.DATA_MATRIX,
            ZXing.BarcodeFormat.AZTEC,
          ]);
          hints.set(ZXing.DecodeHintType.TRY_HARDER, true);

          if (typeof ZXing.BrowserMultiFormatReader === 'function') {
            const browserReader = new ZXing.BrowserMultiFormatReader(hints);
            try {
              const res = await browserReader.decodeFromImageElement(img);
              if (res && res.text) {
                browserReader.reset();
                return cleanupAndResolve(res.text);
              }
            } catch (_) {
              browserReader.reset();
            }
          }
        } catch (_) {}

        // ====================================================================
        // PASS 2: Browser Native BarcodeDetector (fast hardware check if supported)
        // ====================================================================
        if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
          try {
            const requestedFormats = [
              'ean_13',
              'ean_8',
              'upc_a',
              'upc_e',
              'code_128',
              'code_39',
              'codabar',
              'itf',
              'qr_code',
              'data_matrix',
            ];
            let activeFormats = requestedFormats;
            if (typeof window.BarcodeDetector.getSupportedFormats === 'function') {
              try {
                const supported = await window.BarcodeDetector.getSupportedFormats();
                if (Array.isArray(supported) && supported.length > 0) {
                  activeFormats = requestedFormats.filter((f) => supported.includes(f));
                }
              } catch (_) {}
            }

            const detector =
              activeFormats.length > 0
                ? new window.BarcodeDetector({ formats: activeFormats })
                : new window.BarcodeDetector();

            const detected = await detector.detect(img);
            if (detected && detected.length > 0 && detected[0].rawValue) {
              return cleanupAndResolve(detected[0].rawValue);
            }
          } catch (nativeErr) {
            console.warn('Native BarcodeDetector pass notice:', nativeErr);
          }
        }

        // ====================================================================
        // PASS 3: ZXing MultiFormatReader on Canvas with Both Binarizers & Reset
        // ====================================================================
        const hints = new Map();
        hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
          ZXing.BarcodeFormat.EAN_13,
          ZXing.BarcodeFormat.EAN_8,
          ZXing.BarcodeFormat.UPC_A,
          ZXing.BarcodeFormat.UPC_E,
          ZXing.BarcodeFormat.CODE_128,
          ZXing.BarcodeFormat.CODE_39,
          ZXing.BarcodeFormat.CODE_93,
          ZXing.BarcodeFormat.CODABAR,
          ZXing.BarcodeFormat.ITF,
          ZXing.BarcodeFormat.QR_CODE,
          ZXing.BarcodeFormat.DATA_MATRIX,
          ZXing.BarcodeFormat.AZTEC,
        ]);
        hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
        const reader = new ZXing.MultiFormatReader();
        reader.setHints(hints);

        const tryDecodeCanvas = (canv, invert = false) => {
          if (!canv) return null;
          // Try HybridBinarizer
          try {
            const lum = new ZXing.HTMLCanvasElementLuminanceSource(canv);
            const source = invert && typeof lum.invert === 'function' ? lum.invert() : lum;
            const bitmap = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(source));
            const res = reader.decode(bitmap);
            if (res && res.text) return res.text;
          } catch (_) {} finally {
            try { reader.reset(); } catch (_) {}
          }

          // Try GlobalHistogramBinarizer
          try {
            const lum = new ZXing.HTMLCanvasElementLuminanceSource(canv);
            const source = invert && typeof lum.invert === 'function' ? lum.invert() : lum;
            const bitmap = new ZXing.BinaryBitmap(new ZXing.GlobalHistogramBinarizer(source));
            const res = reader.decode(bitmap);
            if (res && res.text) return res.text;
          } catch (_) {} finally {
            try { reader.reset(); } catch (_) {}
          }
          return null;
        };

        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(origW, origH));
        const targetW = Math.max(100, Math.round(origW * scale));
        const targetH = Math.max(100, Math.round(origH * scale));

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // 3A. Standard and Rotated (0°, 90°, 180°, 270°) with Normal & Inverted Luminance
        const angles = [0, 90, 180, 270];
        for (const angle of angles) {
          const isLandscape = angle === 0 || angle === 180;
          canvas.width = isLandscape ? targetW : targetH;
          canvas.height = isLandscape ? targetH : targetW;

          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate((angle * Math.PI) / 180);
          ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
          ctx.restore();

          let res = tryDecodeCanvas(canvas, false);
          if (res) return cleanupAndResolve(res);

          res = tryDecodeCanvas(canvas, true);
          if (res) return cleanupAndResolve(res);
        }

        // ====================================================================
        // PASS 4: Center-Crop Zoom (focus on center 70% and 50% area)
        // ====================================================================
        for (const cropRatio of [0.70, 0.50]) {
          const cropW = Math.round(origW * cropRatio);
          const cropH = Math.round(origH * cropRatio);
          const cropX = Math.round((origW - cropW) / 2);
          const cropY = Math.round((origH - cropH) / 2);

          for (const angle of [0, 90]) {
            canvas.width = angle === 0 ? cropW : cropH;
            canvas.height = angle === 0 ? cropH : cropW;
            ctx.save();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (angle === 90) {
              ctx.translate(cropH / 2, cropW / 2);
              ctx.rotate(Math.PI / 2);
              ctx.drawImage(img, cropX, cropY, cropW, cropH, -cropW / 2, -cropH / 2, cropW, cropH);
            } else {
              ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
            }
            ctx.restore();

            let res = tryDecodeCanvas(canvas, false);
            if (res) return cleanupAndResolve(res);
            res = tryDecodeCanvas(canvas, true);
            if (res) return cleanupAndResolve(res);
          }
        }

        // ====================================================================
        // PASS 5: High-Contrast / Grayscale Adaptive Threshold Canvas Pass
        // ====================================================================
        canvas.width = targetW;
        canvas.height = targetH;
        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          const imgData = ctx.getImageData(0, 0, targetW, targetH);
          const d = imgData.data;
          let totalLum = 0;
          for (let i = 0; i < d.length; i += 4) {
            totalLum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          }
          const avgLum = totalLum / (d.length / 4);
          const threshold = Math.max(85, Math.min(165, avgLum));

          for (let i = 0; i < d.length; i += 4) {
            const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            const v = gray > threshold ? 255 : 0;
            d[i] = v;
            d[i + 1] = v;
            d[i + 2] = v;
          }
          ctx.putImageData(imgData, 0, 0);

          let res = tryDecodeCanvas(canvas, false);
          if (res) return cleanupAndResolve(res);

          // Rotate 90° on high-contrast canvas
          const highContrastRot = document.createElement('canvas');
          highContrastRot.width = targetH;
          highContrastRot.height = targetW;
          const hcCtx = highContrastRot.getContext('2d', { willReadFrequently: true });
          hcCtx.save();
          hcCtx.translate(targetH / 2, targetW / 2);
          hcCtx.rotate(Math.PI / 2);
          hcCtx.drawImage(canvas, -targetW / 2, -targetH / 2, targetW, targetH);
          hcCtx.restore();

          res = tryDecodeCanvas(highContrastRot, false);
          if (res) return cleanupAndResolve(res);
        } catch (_) {}

        // ====================================================================
        // PASS 6: Upscaled Canvas Pass (1.6x) for small or distant barcodes
        // ====================================================================
        if (targetW < 1200 && targetH < 1200) {
          const upscaleFactor = 1.6;
          const upW = Math.round(targetW * upscaleFactor);
          const upH = Math.round(targetH * upscaleFactor);
          canvas.width = upW;
          canvas.height = upH;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, upW, upH);

          let res = tryDecodeCanvas(canvas, false);
          if (res) return cleanupAndResolve(res);

          // Rotate 90° on upscaled canvas
          canvas.width = upH;
          canvas.height = upW;
          ctx.save();
          ctx.translate(upH / 2, upW / 2);
          ctx.rotate(Math.PI / 2);
          ctx.drawImage(img, -upW / 2, -upH / 2, upW, upH);
          ctx.restore();

          res = tryDecodeCanvas(canvas, false);
          if (res) return cleanupAndResolve(res);
        }

        // ====================================================================
        // PASS 7: Fallback to Html5Qrcode.scanFile
        // ====================================================================
        try {
          const tempId = 'naveedpos-photo-scanner-' + Date.now();
          const tempEl = document.createElement('div');
          tempEl.id = tempId;
          tempEl.style.position = 'fixed';
          tempEl.style.left = '-9999px';
          tempEl.style.top = '-9999px';
          tempEl.style.width = '1280px';
          tempEl.style.height = '1280px';
          document.body.appendChild(tempEl);

          const fileScanner = new Html5Qrcode(tempId, {
            formatsToSupport: SUPPORTED_FORMATS,
            verbose: false,
          });

          try {
            const res = await fileScanner.scanFile(file, true);
            if (res) {
              return cleanupAndResolve(res);
            }
          } finally {
            try {
              fileScanner.clear();
            } catch (_) {}
            if (tempEl.parentNode) tempEl.parentNode.removeChild(tempEl);
          }
        } catch (_) {}

        return cleanupAndResolve(null);
      } catch (err) {
        console.warn('Decode error in photo worker:', err);
        return cleanupAndResolve(null);
      }
    };

    img.onerror = () => {
      cleanupAndResolve(null);
    };

    img.src = imgUrl;
  });
};

const BarcodeCameraModal = ({
  isOpen,
  onClose,
  onScan,
  title = 'Barcode & QR Camera Scanner',
  subtitle = 'Scan EAN-13, UPC, Code-128, Code-39 or QR Code with device camera',
  autoCloseOnScan = false,
  showContinuousToggle = true,
}) => {
  const [cameraError, setCameraError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' | 'user'
  const [cameraDevices, setCameraDevices] = useState([]);
  const [activeDeviceIndex, setActiveDeviceIndex] = useState(0);
  const [manualCode, setManualCode] = useState('');
  const [lastScannedCode, setLastScannedCode] = useState(null);
  const [lastScannedMeta, setLastScannedMeta] = useState(null);
  const [scanCount, setScanCount] = useState(0);
  const [continuousMode, setContinuousMode] = useState(!autoCloseOnScan);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const detectorRef = useRef(null);
  const zxingLiveReaderRef = useRef(null);
  const lastScannedCodeRef = useRef('');
  const lastScannedTimeRef = useRef(0);
  const hudTimerRef = useRef(null);
  const isStoppingRef = useRef(false);
  const manualInputRef = useRef(null);

  // Stop camera stream safely and release hardware video tracks
  const stopCameraStream = useCallback(() => {
    isStoppingRef.current = true;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (_) {}
        });
      } catch (_) {}
      streamRef.current = null;
    }

    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      } catch (_) {}
    }

    setIsScanning(false);
    setTorchOn(false);
    setHasTorch(false);
    isStoppingRef.current = false;
  }, []);

  // Centralized Successful Decode Handler with 1.2s duplicate debounce
  const handleSuccessfulDecode = useCallback(
    async (decodedText) => {
      if (!decodedText || isStoppingRef.current) return;
      const clean = String(decodedText).trim();
      if (!clean) return;

      const now = Date.now();
      // 1.2s duplicate-scan debounce guard on the exact same barcode
      if (
        clean.toUpperCase() === lastScannedCodeRef.current.toUpperCase() &&
        now - lastScannedTimeRef.current < 1200
      ) {
        return;
      }

      lastScannedCodeRef.current = clean;
      lastScannedTimeRef.current = now;

      // Clear any previous photo error immediately upon successful decode
      setPhotoError(null);

      // Play 880Hz 120ms Web Audio API scanner beep
      playScanBeep(880, 0.12);

      setLastScannedCode(clean);
      setScanCount((prev) => prev + 1);

      const parsed = parseBarcodePayload(clean);
      const resolvedCode = parsed.barcode || clean;

      // Immediately call onScan so active cart or SKU field is populated with ZERO delay
      let scanResult = null;
      if (onScan) {
        try {
          scanResult = await onScan(resolvedCode, parsed);
        } catch (scanErr) {
          console.error('Scan callback error:', scanErr);
        }
      }

      if (scanResult?.product) {
        setLastScannedMeta({
          title: scanResult.product.title || scanResult.product.name,
          price: scanResult.product.price || scanResult.product.salePrice,
        });
      } else {
        setLastScannedMeta(null);
      }

      // Single-scan / auto-close mode
      if (!continuousMode || autoCloseOnScan) {
        setTimeout(() => {
          stopCameraStream();
          onClose();
        }, 350);
      } else {
        // Continuous mode: brief HUD flash, camera stream stays live for next item
        if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
        hudTimerRef.current = setTimeout(() => {
          setLastScannedCode(null);
          setLastScannedMeta(null);
        }, 1400);
      }
    },
    [continuousMode, autoCloseOnScan, onClose, onScan, stopCameraStream]
  );

  // Initialize Barcode Detectors (Native BarcodeDetector + ZXing MultiFormatReader)
  useEffect(() => {
    // 1. Native BarcodeDetector (Chrome Android / Shape Detection API)
    if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
      try {
        detectorRef.current = new window.BarcodeDetector({
          formats: [
            'ean_13',
            'ean_8',
            'upc_a',
            'upc_e',
            'code_128',
            'code_39',
            'code_93',
            'qr_code',
            'data_matrix',
            'itf',
          ],
        });
      } catch (err) {
        try {
          detectorRef.current = new window.BarcodeDetector();
        } catch (_) {
          detectorRef.current = null;
        }
      }
    } else {
      detectorRef.current = null;
    }

    // 2. Direct ZXing MultiFormatReader for real-time video frame continuous decoding
    try {
      const hints = new Map();
      hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [
        ZXing.BarcodeFormat.EAN_13,
        ZXing.BarcodeFormat.EAN_8,
        ZXing.BarcodeFormat.UPC_A,
        ZXing.BarcodeFormat.UPC_E,
        ZXing.BarcodeFormat.CODE_128,
        ZXing.BarcodeFormat.CODE_39,
        ZXing.BarcodeFormat.CODE_93,
        ZXing.BarcodeFormat.ITF,
        ZXing.BarcodeFormat.CODABAR,
        ZXing.BarcodeFormat.QR_CODE,
        ZXing.BarcodeFormat.DATA_MATRIX,
        ZXing.BarcodeFormat.AZTEC,
      ]);
      hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
      const reader = new ZXing.MultiFormatReader();
      reader.setHints(hints);
      zxingLiveReaderRef.current = reader;
    } catch (err) {
      console.warn('Failed to initialize ZXing live reader:', err);
    }
  }, []);

  // Enumerate video input devices
  const enumerateCameras = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        setCameraDevices(videoInputs);
        return videoInputs;
      }
    } catch (err) {
      console.warn('Enumerate devices notice:', err);
    }
    return [];
  }, []);

  // Continuous live video decode loop with center-ROI zoom, dual binarizers & orientation toggle
  const startDecodeLoop = useCallback(() => {
    let tickCount = 0;
    let lastScanTime = 0;

    const scanLoop = async (now) => {
      if (isStoppingRef.current || !isOpen) return;

      const v = videoRef.current;
      if (
        v &&
        v.readyState >= 2 &&
        !v.paused &&
        !v.ended
      ) {
        // Throttle decoding to every 90ms for smooth 60fps video + low CPU overhead
        if (!lastScanTime || now - lastScanTime >= 90) {
          lastScanTime = now;
          tickCount++;

          try {
            let detected = null;

            // 1. Hardware accelerated native BarcodeDetector (instant on supported QR / Android)
            if (detectorRef.current) {
              try {
                const barcodes = await detectorRef.current.detect(v);
                if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                  detected = barcodes[0].rawValue;
                }
              } catch (_) {}
            }

            // 2. High-precision ZXing MultiFormatReader scan on Center Region of Interest (ROI) & Full Frame
            if (!detected && zxingLiveReaderRef.current && canvasRef.current) {
              const reader = zxingLiveReaderRef.current;
              const canvas = canvasRef.current;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              const vw = v.videoWidth || 640;
              const vh = v.videoHeight || 480;

              if (ctx && vw > 0 && vh > 0) {
                // Alternating scan passes:
                // Pass A (even ticks): Center Aiming Reticle Crop (high-resolution, sharp 1D barcode lines)
                // Pass B (odd ticks): Full frame / 90° rotation for vertical barcodes
                const isCenterPass = tickCount % 2 === 0;
                const shouldRotate = tickCount % 4 === 3;

                if (isCenterPass) {
                  // Center 65% width and 55% height where the reticle guide box is placed
                  const cropW = Math.max(100, Math.round(vw * 0.65));
                  const cropH = Math.max(100, Math.round(vh * 0.55));
                  const cropX = Math.round((vw - cropW) / 2);
                  const cropY = Math.round((vh - cropH) / 2);

                  if (canvas.width !== cropW || canvas.height !== cropH) {
                    canvas.width = cropW;
                    canvas.height = cropH;
                  }
                  ctx.drawImage(v, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
                } else if (shouldRotate) {
                  // 90° rotated pass
                  const targetW = Math.min(vh, 640);
                  const targetH = Math.min(vw, 480);
                  if (canvas.width !== targetW || canvas.height !== targetH) {
                    canvas.width = targetW;
                    canvas.height = targetH;
                  }
                  ctx.save();
                  ctx.translate(targetW / 2, targetH / 2);
                  ctx.rotate(Math.PI / 2);
                  ctx.drawImage(v, -targetH / 2, -targetW / 2, targetH, targetW);
                  ctx.restore();
                } else {
                  // Full frame pass
                  const targetW = Math.min(vw, 800);
                  const targetH = Math.min(vh, 600);
                  if (canvas.width !== targetW || canvas.height !== targetH) {
                    canvas.width = targetW;
                    canvas.height = targetH;
                  }
                  ctx.drawImage(v, 0, 0, targetW, targetH);
                }

                // Dual Binarizer decode: Hybrid + GlobalHistogram
                try {
                  const lumSource = new ZXing.HTMLCanvasElementLuminanceSource(canvas);
                  const binaryBitmap = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lumSource));
                  const res = reader.decode(binaryBitmap);
                  if (res && res.text) {
                    detected = res.text;
                  }
                } catch (_) {} finally {
                  try { reader.reset(); } catch (_) {}
                }

                if (!detected) {
                  try {
                    const lumSource = new ZXing.HTMLCanvasElementLuminanceSource(canvas);
                    const binaryBitmap = new ZXing.BinaryBitmap(new ZXing.GlobalHistogramBinarizer(lumSource));
                    const res = reader.decode(binaryBitmap);
                    if (res && res.text) {
                      detected = res.text;
                    }
                  } catch (_) {} finally {
                    try { reader.reset(); } catch (_) {}
                  }
                }
              }
            }

            if (detected) {
              handleSuccessfulDecode(detected);
            }
          } catch (_) {
            // Safe catch so a single blurry frame never crashes
          }
        }
      }

      if (!isStoppingRef.current && isOpen) {
        animFrameRef.current = requestAnimationFrame(scanLoop);
      }
    };

    animFrameRef.current = requestAnimationFrame(scanLoop);
  }, [handleSuccessfulDecode, isOpen]);

  // Open Webcam Stream directly using getUserMedia with ideal facing and generic fallback
  const startCameraStream = useCallback(
    async (targetDeviceId, targetFacing) => {
      setCameraError(null);
      setPhotoError(null);
      stopCameraStream();

      const facing = targetFacing || facingMode;
      let stream = null;

      // 1. If targetDeviceId is explicitly specified (from Flip button)
      if (targetDeviceId) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              deviceId: { exact: targetDeviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (devErr) {
          console.warn('Target deviceId constraint failed, falling back to facingMode:', devErr);
        }
      }

      // 2. Try ideal facingMode (environment on mobile/tablets, ideal ensures single-webcam laptops never fail)
      if (!stream) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (err1) {
          console.warn('Ideal facingMode constraint notice, falling back to { video: true }:', err1);
          // 3. Generic fallback for laptops with single integrated webcam
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } catch (err2) {
            console.error('getUserMedia failed on all constraints:', err2);
            setCameraError({
              name: err2?.name || 'CameraAccessError',
              message: err2?.message || 'Unable to access laptop webcam or camera device.',
            });
            setIsScanning(false);
            return;
          }
        }
      }

      if (!stream) {
        setCameraError({
          name: 'NotFoundError',
          message: 'No video stream returned from camera device.',
        });
        return;
      }

      streamRef.current = stream;

      // Ensure DOM video element is ready, attach stream and play
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await new Promise((resolve) => {
            if (!videoRef.current) return resolve();
            if (videoRef.current.readyState >= 1) return resolve();
            videoRef.current.onloadedmetadata = () => resolve();
          });
          await videoRef.current.play();
        } catch (playErr) {
          console.warn('Video play warning:', playErr);
        }

        setIsScanning(true);
        setCameraError(null);

        // Enumerate connected cameras
        await enumerateCameras();

        // Check for torch capability on mobile devices
        try {
          const track = stream.getVideoTracks()[0];
          const capabilities = track?.getCapabilities ? track.getCapabilities() : {};
          setHasTorch('torch' in capabilities);
        } catch {
          setHasTorch(false);
        }

        // Launch continuous decode loop
        startDecodeLoop();
      }
    },
    [facingMode, enumerateCameras, startDecodeLoop, stopCameraStream]
  );

  // Flip Camera button: switches between available front/back cameras and updates video feed immediately
  const handleFlipCamera = async () => {
    if (cameraDevices.length > 1) {
      const nextIndex = (activeDeviceIndex + 1) % cameraDevices.length;
      setActiveDeviceIndex(nextIndex);
      const targetDev = cameraDevices[nextIndex];
      await startCameraStream(targetDev.deviceId, null);
    } else {
      const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
      setFacingMode(nextFacing);
      await startCameraStream(null, nextFacing);
    }
  };

  // Toggle Torch / Flashlight on mobile devices
  const toggleTorch = async () => {
    if (!streamRef.current || !hasTorch) return;
    try {
      const track = streamRef.current.getVideoTracks()[0];
      const nextTorch = !torchOn;
      await track.applyConstraints({
        advanced: [{ torch: nextTorch }],
      });
      setTorchOn(nextTorch);
    } catch (err) {
      console.warn('Torch toggle failed:', err);
    }
  };

  // Upload or Capture Photo Scanner using Multi-Pass Super-Robust Decoder
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessingPhoto(true);
      setPhotoError(null);

      const decodedText = await decodeBarcodeFromPhoto(file);

      if (decodedText) {
        setPhotoError(null);
        await handleSuccessfulDecode(decodedText);
      } else {
        setPhotoError(
          'Could not decode barcode from photo. Please try a closer photo, ensure good lighting, or enter it manually below.'
        );
        setTimeout(() => manualInputRef.current?.focus(), 150);
      }
    } catch (err) {
      console.warn('Photo scan error:', err);
      setPhotoError(
        'Could not decode barcode from photo. Please try a closer photo, ensure good lighting, or enter it manually below.'
      );
      setTimeout(() => manualInputRef.current?.focus(), 150);
    } finally {
      setIsProcessingPhoto(false);
      if (e.target) e.target.value = '';
    }
  };

  // Lifecycle: Ensure DOM elements are mounted before starting getUserMedia
  useEffect(() => {
    if (isOpen) {
      setLastScannedCode(null);
      setLastScannedMeta(null);
      setScanCount(0);
      setManualCode('');
      setPhotoError(null);
      setCameraError(null);
      lastScannedCodeRef.current = '';
      lastScannedTimeRef.current = 0;

      let isMounted = true;
      const initCamera = async () => {
        let attempts = 0;
        // Wait up to 500ms to guarantee <video> element is mounted in the DOM
        while (!videoRef.current && attempts < 10) {
          await new Promise((r) => setTimeout(r, 50));
          attempts++;
        }
        if (isMounted && videoRef.current) {
          await startCameraStream(null, facingMode);
        }
      };

      initCamera();

      return () => {
        isMounted = false;
        if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
        stopCameraStream();
      };
    } else {
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
      stopCameraStream();
    }
  }, [isOpen, facingMode, startCameraStream, stopCameraStream]);

  // Manual / Search Barcode Input next to Submit
  const handleManualSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const query = manualCode.trim();
    if (!query) return;

    setPhotoError(null);
    // Play 880Hz 120ms Web Audio API beep
    playScanBeep(880, 0.12);

    const parsed = parseBarcodePayload(query);
    stopCameraStream();
    onClose();

    if (onScan) {
      onScan(parsed.barcode || query, parsed);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      {/* Hidden offscreen canvas for frame capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden file input for photo upload fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      <style>{`
        @keyframes scanLaser {
          0% { transform: translateY(0px); opacity: 0.6; }
          50% { transform: translateY(135px); opacity: 1; }
          100% { transform: translateY(0px); opacity: 0.6; }
        }
      `}</style>

      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Camera className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-1.5">
                <span>{title}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Live</span>
                </span>
                {scanCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                    {scanCount} scanned
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {showContinuousToggle && (
              <button
                type="button"
                onClick={() => setContinuousMode(!continuousMode)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-xl border transition flex items-center space-x-1 ${
                  continuousMode
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
                title="Continuous Mode keeps camera open for scanning multiple items into cart"
              >
                <Layers className="w-3 h-3" />
                <span className="hidden sm:inline">Continuous:</span>
                <span>{continuousMode ? 'ON' : 'OFF'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onClose();
              }}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition active:scale-95"
              title="Close scanner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Video Viewport Area */}
        <div className="relative w-full aspect-video min-h-[240px] bg-black rounded-none sm:rounded-2xl overflow-hidden flex items-center justify-center border-b sm:border border-slate-800">
          {/* Direct Video Element for getUserMedia */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="aspect-video min-h-[240px] w-full object-cover rounded-lg bg-black"
          />

          {/* Aiming Reticle Overlay with Smooth Animated Scanning Laser */}
          {isScanning && !cameraError && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
              {/* Reticle Frame */}
              <div className="relative w-64 h-38 sm:w-72 sm:h-42 rounded-2xl border-2 border-emerald-400/60 shadow-[0_0_24px_rgba(16,185,129,0.35)] flex flex-col justify-between p-2 overflow-hidden">
                {/* 4 Corner Markers */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

                {/* Animated Scanning Laser Line */}
                <div
                  className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399]"
                  style={{
                    animation: 'scanLaser 2.2s ease-in-out infinite alternate',
                  }}
                />
              </div>

              {/* Live Guidance Status Feedback */}
              <div className="mt-3 px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-slate-700 text-[11px] font-bold text-white shadow-lg flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <Barcode className="w-3.5 h-3.5 text-emerald-400" />
                <span>Point camera at barcode or QR code</span>
              </div>
            </div>
          )}

          {/* Photo Decoding Progress Spinner */}
          {isProcessingPhoto && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-2 z-30">
              <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
              <span className="text-xs font-bold text-white">Decoding photo barcode...</span>
            </div>
          )}

          {/* Live Decoded Barcode Confirmation Flash HUD */}
          {lastScannedCode && (
            <div className="absolute top-3 inset-x-4 bg-emerald-950/95 border-2 border-emerald-400 text-white rounded-2xl p-3 shadow-2xl backdrop-blur-md flex items-center space-x-3 z-30 animate-fadeIn">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center flex-shrink-0 animate-bounce">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase font-black tracking-wider text-emerald-400 flex items-center gap-1">
                  <span>✓ Decoded &amp; Populated</span>
                  {scanCount > 1 && (
                    <span className="text-slate-300">({scanCount} items billed)</span>
                  )}
                </div>
                {lastScannedMeta?.title ? (
                  <div className="text-xs font-black text-white truncate">
                    {lastScannedMeta.title}
                    {lastScannedMeta.price && (
                      <span className="text-emerald-300 ml-1.5 font-mono">
                        (Rs. {Number(lastScannedMeta.price).toLocaleString('en-PK')})
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-xs font-mono font-black text-emerald-200 truncate">
                    {lastScannedCode}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Camera Permission / Device Error Screen with err.name & err.message */}
          {cameraError && (
            <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center space-y-3 z-20">
              <div className="w-12 h-12 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white">Camera Access Error</h4>
                <div className="text-xs font-mono font-bold text-rose-300 bg-rose-950/50 px-3 py-1.5 rounded-xl border border-rose-800/40 max-w-sm">
                  {cameraError.name}: {cameraError.message}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => startCameraStream(null, facingMode)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5 active:scale-95 shadow-md shadow-emerald-600/30"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 active:scale-95 border border-slate-700"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Upload Photo</span>
                </button>
              </div>
            </div>
          )}

          {/* Photo Decoding Error Notice */}
          {photoError && (
            <div className="absolute bottom-14 inset-x-3 sm:inset-x-4 p-2.5 bg-rose-950/95 border border-rose-500/70 rounded-2xl text-rose-200 text-xs font-semibold z-30 shadow-2xl backdrop-blur-md flex items-center justify-between gap-2 animate-fadeIn">
              <div className="flex items-center space-x-2 flex-1 min-w-0">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span className="text-[11px] leading-snug">{photoError}</span>
              </div>
              <button
                type="button"
                onClick={() => setPhotoError(null)}
                className="p-1 text-rose-400 hover:text-white rounded-lg hover:bg-rose-900/50 flex-shrink-0 transition"
                title="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Floating Controls Toolbar */}
          {isScanning && !cameraError && (
            <div className="absolute bottom-3 inset-x-4 flex items-center justify-between pointer-events-auto z-20">
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={handleFlipCamera}
                  className="px-3 py-1.5 bg-slate-900/85 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl backdrop-blur-md border border-slate-700/80 transition active:scale-95 flex items-center space-x-1.5"
                  title="Switch Camera (Front / Rear / Cycle Devices)"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Flip</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-slate-900/85 hover:bg-slate-800 text-cyan-300 text-xs font-bold rounded-xl backdrop-blur-md border border-slate-700/80 transition active:scale-95 flex items-center space-x-1.5"
                  title="Upload or snap a photo of barcode"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Photo Scan</span>
                </button>
              </div>

              <div className="flex items-center space-x-2">
                {hasTorch && (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl backdrop-blur-md border transition active:scale-95 flex items-center space-x-1.5 ${
                      torchOn
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                        : 'bg-slate-900/85 hover:bg-slate-800 text-slate-200 border-slate-700/80'
                    }`}
                    title="Toggle Torch / Flashlight"
                  >
                    <Flashlight className="w-3.5 h-3.5" />
                    <span>{torchOn ? 'Torch ON' : 'Torch OFF'}</span>
                  </button>
                )}

                {continuousMode && scanCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      stopCameraStream();
                      onClose();
                    }}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-lg shadow-emerald-600/30 active:scale-95 transition flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Done ({scanCount})</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Manual Barcode / Search Input next to Submit */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/75 space-y-3">
          <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                ref={manualInputRef}
                type="text"
                placeholder="Type or paste barcode, SKU, or product name..."
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="w-full pl-3 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-xs transition active:scale-95 flex items-center space-x-1 flex-shrink-0"
            >
              <span>Submit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Barcode Testing Shortcuts */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span className="font-semibold text-slate-500">Quick Test Samples:</span>
            <button
              type="button"
              onClick={() => {
                setManualCode('PAK-001');
              }}
              className="px-2 py-0.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono active:scale-95"
            >
              PAK-001 (Soda)
            </button>
            <button
              type="button"
              onClick={() => {
                setManualCode('TEA-103');
              }}
              className="px-2 py-0.5 rounded-lg bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono active:scale-95"
            >
              TEA-103 (Tea)
            </button>
            <button
              type="button"
              onClick={() => {
                setManualCode('(01)08901148253101(17)261129(10)B7821');
              }}
              className="px-2 py-0.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-800 text-cyan-300 font-mono active:scale-95"
            >
              GS1 Healthcare (Pharma)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BarcodeCameraModal;