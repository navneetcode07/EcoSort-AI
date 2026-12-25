"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Video,
  Images,
  Cpu,
  Play,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  Eye,
  Layers,
  GitCommitHorizontal,
  Save,
  RotateCcw,
  Thermometer,
  Wind,
  Battery,
  AlertTriangle,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ScanOverlayViewer } from "@/components/studio/ScanOverlayViewer";
import {
  Card,
  PageHeader,
  Button,
  CategoryBadge,
  ConditionBadge,
  RecoveryBadge,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { SAMPLE_SCENES } from "@/lib/mock-data";
import { AI_SCAN_STEPS, scanService } from "@/lib/services/scan.service";
import type {
  DetectionItem,
  InputSourceType,
  ScanPipelineResult,
} from "@/lib/types";
import {
  cn,
  formatCurrency,
  formatWeight,
  getFillColor,
} from "@/lib/utils";

type StudioTab = "camera" | "video" | "images" | "iot";

interface UploadedAsset {
  id: string;
  name: string;
  url: string;
  sizeLabel: string;
}

export default function StudioPage() {
  const {
    zones,
    activeZoneId,
    sensors,
    thresholds,
    addDetections,
    simulateSensorSpike,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<StudioTab>("camera");
  const [selectedSceneId, setSelectedSceneId] = useState<string>(SAMPLE_SCENES[0].id);
  const [uploadedImages, setUploadedImages] = useState<UploadedAsset[]>([]);
  const [selectedUploadId, setSelectedUploadId] = useState<string | null>(null);
  const [uploadedVideo, setUploadedVideo] = useState<UploadedAsset | null>(null);

  // Webcam state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamSnapshot, setWebcamSnapshot] = useState<string | null>(null);

  // Overlay toggles
  const [showBoxes, setShowBoxes] = useState(true);
  const [showMasks, setShowMasks] = useState(true);
  const [showTracks, setShowTracks] = useState(true);
  const [showUseful, setShowUseful] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);

  // Scan state
  const [isScanning, setIsScanning] = useState(false);
  const [completedStageIdx, setCompletedStageIdx] = useState<number>(AI_SCAN_STEPS.length - 1);
  const [activeStageLabel, setActiveStageLabel] = useState<string>("");
  const [scanResult, setScanResult] = useState<ScanPipelineResult | null>(null);
  const [savedScanId, setSavedScanId] = useState<string | null>(null);
  const [selectedDetId, setSelectedDetId] = useState<string | null>(
    SAMPLE_SCENES[0].detections[0]?.id ?? null
  );

  // Sync URL query param `?scene=...` if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sceneParam = params.get("scene");
    if (sceneParam && SAMPLE_SCENES.some((s) => s.id === sceneParam)) {
      setSelectedSceneId(sceneParam);
      const sc = SAMPLE_SCENES.find((s) => s.id === sceneParam)!;
      setSelectedDetId(sc.detections[0]?.id ?? null);
    }
  }, []);

  // Stop webcam on unmount
  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      const stream = videoEl?.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const currentScene = useMemo(
    () => SAMPLE_SCENES.find((s) => s.id === selectedSceneId) ?? SAMPLE_SCENES[0],
    [selectedSceneId]
  );

  const selectedUploadedImage = useMemo(
    () => uploadedImages.find((u) => u.id === selectedUploadId) ?? null,
    [uploadedImages, selectedUploadId]
  );

  const activeImageUrl = useMemo(() => {
    if (tab === "camera" && webcamSnapshot) return webcamSnapshot;
    if (tab === "images" && selectedUploadedImage) return selectedUploadedImage.url;
    return currentScene.imageUrl;
  }, [tab, webcamSnapshot, selectedUploadedImage, currentScene]);

  const activeDetections: DetectionItem[] = useMemo(() => {
    if (scanResult) return scanResult.detections;
    return currentScene.detections;
  }, [scanResult, currentScene]);

  const visibleDetections = useMemo(
    () => activeDetections.filter((d) => d.confidence >= confidenceThreshold),
    [activeDetections, confidenceThreshold]
  );

  const selectedDetection = useMemo(
    () =>
      visibleDetections.find((d) => d.id === selectedDetId) ??
      visibleDetections[0] ??
      null,
    [visibleDetections, selectedDetId]
  );

  const scopedSensors = useMemo(
    () =>
      activeZoneId === "all"
        ? sensors
        : sensors.filter((s) => s.zoneId === activeZoneId),
    [sensors, activeZoneId]
  );

  async function toggleWebcam() {
    setWebcamError(null);
    if (webcamActive) {
      const stream = videoRef.current?.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setWebcamActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamSnapshot(null);
      setWebcamActive(true);
    } catch {
      setWebcamError(
        "Webcam unavailable or permission denied. Simulated municipal CCTV feeds remain active below."
      );
      setWebcamActive(false);
    }
  }

  function captureWebcamFrame() {
    const vid = videoRef.current;
    if (!vid) return;
    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth || 1280;
    canvas.height = vid.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setWebcamSnapshot(dataUrl);
    toggleWebcam();
    pushToast({ title: "Frame captured", description: "Ready to run AI scan pipeline.", variant: "success" });
  }

  function handleImageUpload(files: FileList | null) {
    if (!files?.length) return;
    const newAssets: UploadedAsset[] = Array.from(files).map((file, idx) => ({
      id: `img-${Date.now()}-${idx}`,
      name: file.name,
      url: URL.createObjectURL(file),
      sizeLabel: `${(file.size / 1024).toFixed(0)} KB`,
    }));
    setUploadedImages((prev) => [...newAssets, ...prev]);
    setSelectedUploadId(newAssets[0].id);
    setScanResult(null);
    setSavedScanId(null);
    pushToast({
      title: `${newAssets.length} image(s) queued`,
      description: "Click Run AI Scan to execute full CV pipeline.",
      variant: "info",
    });
  }

  function handleVideoUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploadedVideo({
      id: `vid-${Date.now()}`,
      name: file.name,
      url: URL.createObjectURL(file),
      sizeLabel: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
    });
    setScanResult(null);
    setSavedScanId(null);
    pushToast({
      title: "Video loaded",
      description: `${file.name} ready for sampled frame detection.`,
      variant: "info",
    });
  }

  async function handleRunScan() {
    setIsScanning(true);
    setCompletedStageIdx(-1);
    setSavedScanId(null);
    const sourceType: InputSourceType =
      tab === "camera"
        ? "Camera Feed"
        : tab === "video"
          ? "Video Upload"
          : tab === "images"
            ? "Image Batch"
            : "IoT Sensor";

    const useCustom =
      (tab === "images" && Boolean(selectedUploadedImage)) ||
      (tab === "camera" && Boolean(webcamSnapshot));

    const result = await scanService.runScanPipeline({
      sceneId: useCustom ? undefined : currentScene.id,
      customTitle: useCustom
        ? selectedUploadedImage?.name ?? "Webcam Frame Capture"
        : uploadedVideo && tab === "video"
          ? uploadedVideo.name
          : currentScene.title,
      customImageUrl: useCustom ? activeImageUrl : currentScene.imageUrl,
      sourceType,
      zoneId: activeZoneId === "all" ? currentScene.zoneId : activeZoneId,
      cameraId: currentScene.cameraId,
      onProgress: (p) => {
        setCompletedStageIdx(p.stageIndex);
        setActiveStageLabel(`${p.stageIndex + 1}/10 · ${p.label}: ${p.detail}`);
      },
    });

    setScanResult(result);
    setSelectedDetId(result.detections[0]?.id ?? null);
    setIsScanning(false);
    pushToast({
      title: `Scan ${result.scanId} complete`,
      description: `Found ${result.summary.totalItems} items (${result.summary.usefulObjectsCount} useful) in ${(result.durationMs / 1000).toFixed(1)}s.`,
      variant: "success",
    });
  }

  function handleSaveToLedger() {
    const itemsToSave = scanResult ? scanResult.detections : currentScene.detections;
    const label = scanResult ? `${scanResult.scanId} (${scanResult.sceneTitle})` : currentScene.title;
    addDetections(itemsToSave, label);
    setSavedScanId(scanResult?.scanId ?? currentScene.id);
  }

  const summary = useMemo(() => {
    const list = visibleDetections;
    return {
      totalItems: list.reduce((a, d) => a + d.count, 0),
      groups: list.length,
      useful: list.filter((d) => d.usefulObject).length,
      weightKg: list.reduce((a, d) => a + d.estimatedWeightKg, 0),
      valueUsd: list.reduce((a, d) => a + d.estimatedValueUsd, 0),
      co2Kg: list.reduce((a, d) => a + d.co2SavingsKg, 0),
    };
  }, [visibleDetections]);

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "camera", label: "Camera Feed", icon: Camera },
    { id: "video", label: "Video Upload", icon: Video },
    { id: "images", label: "Image Batch Upload", icon: Images },
    { id: "iot", label: "IoT Bin Sensors", icon: Cpu },
  ];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stages 3–14 · Multi-Source Input & CV Inference"
        title="AI Scanning Studio"
        description="Ingest live cameras, uploaded videos, image batches, or IoT sensor streams — then run EcoNet v4.2 through bulk detection, segmentation, tracking, reusability scoring, and quantity estimation."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={isScanning || tab === "iot" || savedScanId === (scanResult?.scanId ?? currentScene.id)}
              onClick={handleSaveToLedger}
            >
              <Save className="h-3.5 w-3.5" />
              {savedScanId === (scanResult?.scanId ?? currentScene.id)
                ? "Saved to Ledger"
                : "Save to City Ledger"}
            </Button>
            <Button
              size="sm"
              disabled={isScanning || tab === "iot"}
              onClick={handleRunScan}
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Running Pipeline…
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Run AI Scan
                </>
              )}
            </Button>
          </>
        }
      />

      {/* Input Source Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setScanResult(null);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer",
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-xs"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* IoT Sensors Mode */}
      {tab === "iot" ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {scopedSensors.map((s) => {
              const fillColor = getFillColor(
                s.fillPercent,
                thresholds.binOverflowPercent,
                thresholds.criticalOverflowPercent
              );
              const zone = zones.find((z) => z.id === s.zoneId);
              const danger =
                s.fillPercent >= thresholds.criticalOverflowPercent ||
                s.vocPpm >= 300 ||
                s.temperatureC >= thresholds.thermalAlertCelsius;
              return (
                <Card
                  key={s.id}
                  className={cn(
                    "p-4 flex flex-col justify-between gap-3",
                    danger && "border-red-300 dark:border-red-800/80"
                  )}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                          {s.binCode}
                        </span>
                        <h3 className="text-sm font-bold text-[var(--ink)] leading-snug">
                          {s.binName}
                        </h3>
                        <p className="text-[11px] text-[var(--ink-muted)] truncate">
                          {zone?.name ?? s.zoneId}
                        </p>
                      </div>
                      <CategoryBadge category={s.category} />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[var(--ink-muted)]">Ultrasonic Fill</span>
                        <span className="font-bold tabular-nums text-[var(--ink)]">
                          {s.fillPercent}% ({s.weightKg}/{s.maxWeightKg}kg)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${s.fillPercent}%`, backgroundColor: fillColor }}
                        />
                      </div>
                    </div>

                    {/* Mini Trend Bars */}
                    <div className="flex items-end gap-1 h-8 px-1">
                      {s.trend.map((val, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-[var(--accent)]/60"
                          style={{ height: `${Math.max(15, val)}%` }}
                          title={`${val}%`}
                        />
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--surface-muted)]/70 p-2 text-[11px]">
                      <div className="flex items-center gap-1">
                        <Thermometer className="h-3 w-3 text-amber-500 shrink-0" />
                        <span className="font-mono font-semibold">{s.temperatureC}°C</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="h-3 w-3 text-sky-500 shrink-0" />
                        <span className="font-mono font-semibold">{s.vocPpm}ppm</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Battery className="h-3 w-3 text-emerald-500 shrink-0" />
                        <span className="font-mono font-semibold">{s.batteryPercent}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                    <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                      Lid: {s.lidState} · {s.signalDbm}dBm
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => simulateSensorSpike(s.id)}
                    >
                      <ShieldAlert className="h-3 w-3 text-red-500" />
                      Simulate Spike
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-12">
          {/* Main Viewer Column */}
          <div className="xl:col-span-8 space-y-4">
            {/* Source Controls */}
            {tab === "camera" ? (
              <Card className="p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SAMPLE_SCENES.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        setWebcamSnapshot(null);
                        setSelectedSceneId(sc.id);
                        setScanResult(null);
                        setSelectedDetId(sc.detections[0]?.id ?? null);
                      }}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                        selectedSceneId === sc.id && !webcamSnapshot
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
                      )}
                    >
                      {sc.cameraId} · {sc.title.split(" ").slice(0, 2).join(" ")}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {webcamActive ? (
                    <Button size="sm" onClick={captureWebcamFrame}>
                      Capture Frame
                    </Button>
                  ) : null}
                  <Button variant="secondary" size="sm" onClick={toggleWebcam}>
                    <Camera className="h-3.5 w-3.5" />
                    {webcamActive ? "Stop Webcam" : "Use Live Webcam"}
                  </Button>
                </div>
                {webcamError ? (
                  <p className="w-full text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {webcamError}
                  </p>
                ) : null}
              </Card>
            ) : null}

            {tab === "images" ? (
              <Card className="p-4 space-y-3">
                <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/40 px-4 py-5 text-center hover:border-[var(--accent)] transition-colors cursor-pointer">
                  <UploadCloud className="h-6 w-6 text-[var(--accent)] mb-1.5" />
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    Drop waste photos or click to upload batch (JPG, PNG, WebP)
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    Processed locally in your browser via mock inference pipeline
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files)}
                  />
                </label>
                {uploadedImages.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {uploadedImages.map((img) => (
                      <button
                        key={img.id}
                        onClick={() => {
                          setSelectedUploadId(img.id);
                          setScanResult(null);
                        }}
                        className={cn(
                          "shrink-0 w-28 overflow-hidden rounded-lg border p-1 text-left cursor-pointer",
                          selectedUploadId === img.id
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--surface)]"
                        )}
                      >
                        <img
                          src={img.url}
                          alt={img.name}
                          className="h-14 w-full object-cover rounded"
                        />
                        <div className="mt-1 truncate text-[10px] font-medium text-[var(--ink)]">
                          {img.name}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : null}
              </Card>
            ) : null}

            {tab === "video" ? (
              <Card className="p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--ink)]">
                      Video Stream Sampling
                    </h3>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Upload a local clip (.mp4/.webm) or analyze a pre-loaded municipal keyframe.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer shrink-0">
                    <UploadCloud className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Choose Video File
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleVideoUpload(e.target.files)}
                    />
                  </label>
                </div>
                {uploadedVideo ? (
                  <video
                    src={uploadedVideo.url}
                    controls
                    className="w-full max-h-64 rounded-xl bg-black border border-[var(--border)]"
                  />
                ) : null}
              </Card>
            ) : null}

            {/* Main Canvas Card */}
            <Card className="p-4 space-y-3">
              {/* Overlay Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { key: "boxes", label: "Boxes", icon: Eye, active: showBoxes, toggle: () => setShowBoxes((v) => !v) },
                    { key: "masks", label: "Segmentation", icon: Layers, active: showMasks, toggle: () => setShowMasks((v) => !v) },
                    { key: "tracks", label: "Track IDs", icon: GitCommitHorizontal, active: showTracks, toggle: () => setShowTracks((v) => !v) },
                    { key: "useful", label: "Useful Stars", icon: Sparkles, active: showUseful, toggle: () => setShowUseful((v) => !v) },
                  ].map((ctrl) => {
                    const Icon = ctrl.icon;
                    return (
                      <button
                        key={ctrl.key}
                        onClick={ctrl.toggle}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                          ctrl.active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]"
                        )}
                      >
                        <Icon className="h-3 w-3" />
                        {ctrl.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="text-[var(--ink-muted)]">Conf ≥</span>
                  <input
                    type="range"
                    min={0.4}
                    max={0.95}
                    step={0.05}
                    value={confidenceThreshold}
                    onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                    className="w-24 accent-[#0d7a5f]"
                  />
                  <span className="w-8 font-mono font-bold text-[var(--ink)] tabular-nums">
                    {Math.round(confidenceThreshold * 100)}%
                  </span>
                </div>
              </div>

              {/* Active Webcam Preview or Annotated Image Viewer */}
              {webcamActive && tab === "camera" ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-[var(--border)]">
                  <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
                  <span className="absolute top-3 left-3 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    ● LIVE WEBCAM
                  </span>
                </div>
              ) : (
                <ScanOverlayViewer
                  imageUrl={activeImageUrl}
                  alt={currentScene.title}
                  detections={activeDetections}
                  selectedId={selectedDetection?.id ?? null}
                  onSelect={(id) => setSelectedDetId(id)}
                  showBoxes={showBoxes}
                  showMasks={showMasks}
                  showTracks={showTracks}
                  showUseful={showUseful}
                  isScanning={isScanning}
                  activeScanStageLabel={activeStageLabel}
                  confidenceThreshold={confidenceThreshold}
                />
              )}

              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                {[
                  { label: "Total Count", value: String(summary.totalItems) },
                  { label: "Object Groups", value: String(summary.groups) },
                  { label: "Useful Objects", value: String(summary.useful), accent: true },
                  { label: "Est. Weight", value: formatWeight(summary.weightKg) },
                  { label: "Est. Value", value: formatCurrency(summary.valueUsd, 2) },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-2"
                  >
                    <div className="text-[10px] text-[var(--ink-muted)]">{m.label}</div>
                    <div
                      className={cn(
                        "text-sm font-bold tabular-nums",
                        m.accent ? "text-amber-600 dark:text-amber-400" : "text-[var(--ink)]"
                      )}
                    >
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* 10-Stage Live Pipeline Execution Log */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-[var(--ink)]">
                  AI Inference Pipeline Stages (Stages 5–14)
                </h3>
                {scanResult ? (
                  <span className="font-mono text-[10px] text-[var(--accent)]">
                    {scanResult.scanId} · {(scanResult.durationMs / 1000).toFixed(2)}s
                  </span>
                ) : null}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AI_SCAN_STEPS.map((st, idx) => {
                  const done = idx <= completedStageIdx;
                  const running = isScanning && idx === completedStageIdx + 1;
                  return (
                    <div
                      key={st.key}
                      className={cn(
                        "rounded-xl border p-2.5 transition-all",
                        done
                          ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/80 dark:bg-emerald-950/40"
                          : running
                            ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                            : "border-[var(--border)] bg-[var(--surface-elevated)] opacity-65"
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)]">
                          0{idx + 1}
                        </span>
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : running ? (
                          <Loader2 className="h-3.5 w-3.5 text-[var(--accent)] animate-spin" />
                        ) : null}
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--ink)] leading-tight">
                        {st.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right Inspection Panel */}
          <div className="xl:col-span-4 space-y-4">
            {/* Selected Object Card */}
            <Card className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  Object Recovery Inspector
                </h3>
                {selectedDetection ? (
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                    {selectedDetection.trackId}
                  </span>
                ) : null}
              </div>

              {selectedDetection ? (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-[15px] font-bold text-[var(--ink)]">
                        {selectedDetection.label}
                      </h4>
                      <span className="font-mono text-xs font-bold text-[var(--ink)]">
                        {Math.round(selectedDetection.confidence * 100)}%
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {selectedDetection.subcategory} · Count: {selectedDetection.count}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <CategoryBadge category={selectedDetection.category} />
                    <ConditionBadge condition={selectedDetection.condition} />
                    <RecoveryBadge suggestion={selectedDetection.recoverySuggestion} />
                  </div>

                  {selectedDetection.usefulObject ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-2.5 text-[11px] text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200 flex items-start gap-2">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <div>
                        <div className="font-bold">Useful Object Flagged</div>
                        <div className="opacity-90">
                          {selectedDetection.usefulReason ?? "Eligible for direct reuse or refurbishment."}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-muted)]">Reusability Score</span>
                      <span className="font-bold tabular-nums text-[var(--ink)]">
                        {selectedDetection.reusabilityScore} / 100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500"
                        style={{ width: `${selectedDetection.reusabilityScore}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed rounded-xl bg-[var(--surface-muted)]/60 p-3">
                    {selectedDetection.conditionNotes}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-[var(--border)] p-2">
                      <div className="text-[10px] text-[var(--ink-muted)]">Est. Weight</div>
                      <div className="font-bold tabular-nums">
                        {formatWeight(selectedDetection.estimatedWeightKg)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] p-2">
                      <div className="text-[10px] text-[var(--ink-muted)]">Est. Volume</div>
                      <div className="font-bold tabular-nums">
                        {selectedDetection.estimatedVolumeL.toFixed(1)} L
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] p-2">
                      <div className="text-[10px] text-[var(--ink-muted)]">CO₂ Avoided</div>
                      <div className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {selectedDetection.co2SavingsKg.toFixed(2)} kg
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] p-2">
                      <div className="text-[10px] text-[var(--ink-muted)]">Recovery Value</div>
                      <div className="font-bold tabular-nums">
                        {formatCurrency(selectedDetection.estimatedValueUsd, 2)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[var(--ink-muted)] py-6 text-center">
                  No objects pass the {Math.round(confidenceThreshold * 100)}% confidence threshold.
                  <div className="mt-2">
                    <Button variant="ghost" size="sm" onClick={() => setConfidenceThreshold(0.5)}>
                      <RotateCcw className="h-3 w-3" /> Reset threshold
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* Detected Object Queue */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-[var(--ink)]">
                  Frame Detections ({visibleDetections.length})
                </h3>
                <span className="text-[10px] text-[var(--ink-muted)]">Click to highlight</span>
              </div>
              <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                {visibleDetections.map((d) => {
                  const sel = selectedDetection?.id === d.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDetId(d.id)}
                      className={cn(
                        "w-full flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-all cursor-pointer",
                        sel
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]/60"
                          : "border-[var(--border)] hover:bg-[var(--surface-muted)]/60"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {d.usefulObject ? (
                            <Sparkles className="h-3 w-3 text-amber-500 shrink-0" />
                          ) : null}
                          <span className="text-xs font-semibold text-[var(--ink)] truncate">
                            {d.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[var(--ink-muted)] font-mono">
                          <span>{d.trackId}</span>
                          <span>×{d.count}</span>
                          <span>{d.recoverySuggestion}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-bold tabular-nums text-[var(--ink)]">
                          {Math.round(d.confidence * 100)}%
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                          {d.reusabilityScore} pts
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
