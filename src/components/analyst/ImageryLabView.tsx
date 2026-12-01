import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  FilePlus2,
  Layers,
  Radar,
  Scan,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_IMAGE_ASSETS } from '../../data/seedData';
import { analyzeImageryWithCanvas } from '../../services/imageAnalyzer';
import { DisasterType, ImageryAnalysis } from '../../types';
import {
  HazardIcon,
  SeverityLabel,
  formatRelativeTime,
} from '../common/StatusIndicators';

interface ImageryLabViewProps {
  onNavigateToReports?: () => void;
  onFocusOnMap?: (incidentId: string) => void;
}

const BUILTIN_SAMPLES: Array<{
  label: string;
  sourceType: 'Satellite' | 'UAV';
  sensorBand: string;
  locationName: string;
  lat: number;
  lon: number;
  hint: DisasterType;
  url: string;
}> = [
  {
    label: 'UAV Flood Survey — Jeddah South',
    sourceType: 'UAV',
    sensorBand: 'RGB + NDWI Moisture Composite',
    locationName: 'Jeddah Southern Drainage Corridor',
    lat: 21.4858,
    lon: 39.1925,
    hint: 'Flood',
    url: SAMPLE_IMAGE_ASSETS.floodUav,
  },
  {
    label: 'Satellite Wildfire — Al-Soudah Ridge',
    sourceType: 'Satellite',
    sensorBand: 'Optical + SWIR Thermal Band 12',
    locationName: 'Al-Soudah Escarpment Ridge',
    lat: 18.2681,
    lon: 42.3712,
    hint: 'Wildfire',
    url: SAMPLE_IMAGE_ASSETS.wildfireSat,
  },
  {
    label: 'Meteorological Cyclone — Arabian Sea',
    sourceType: 'Satellite',
    sensorBand: 'Meteosat IR + Visible Band',
    locationName: 'Salalah Coastal Shelf',
    lat: 17.0151,
    lon: 54.0924,
    hint: 'Cyclone',
    url: SAMPLE_IMAGE_ASSETS.cycloneSat,
  },
  {
    label: 'UAV Seismic Survey — Aqaba Corridor',
    sourceType: 'UAV',
    sensorBand: 'High-Res 4cm GSD Orthophoto',
    locationName: 'Aqaba Maritime Logistics Corridor',
    lat: 29.5321,
    lon: 35.0063,
    hint: 'Earthquake',
    url: SAMPLE_IMAGE_ASSETS.earthquakeUav,
  },
];

export const ImageryLabView: React.FC<ImageryLabViewProps> = ({
  onNavigateToReports,
  onFocusOnMap,
}) => {
  const {
    analyses,
    currentUser,
    addImageryAnalysis,
    addIncident,
    linkAnalysisToIncident,
    addReport,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>(analyses[0]?.id ?? '');
  const [overlayMode, setOverlayMode] = useState<'boxes' | 'heatmap' | 'clean'>('boxes');
  const [heatmapGrid, setHeatmapGrid] = useState<number[][] | null>(null);

  // New upload / scan form state
  const [draftImageUrl, setDraftImageUrl] = useState<string>(BUILTIN_SAMPLES[0].url);
  const [draftTitle, setDraftTitle] = useState<string>('Jeddah Corridor Rapid Nadir Pass');
  const [draftSource, setDraftSource] = useState<'Satellite' | 'UAV'>('UAV');
  const [draftSensor, setDraftSensor] = useState<string>('RGB + NDWI Moisture Composite');
  const [draftLocation, setDraftLocation] = useState<string>('Jeddah Southern Drainage Corridor');
  const [draftHint, setDraftHint] = useState<DisasterType | 'Auto'>('Auto');
  const [isScanning, setIsScanning] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const activeAnalysis: ImageryAnalysis | null =
    analyses.find((a) => a.id === selectedAnalysisId) ?? analyses[0] ?? null;

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedbackBanner('Please choose a valid PNG, JPEG, or WebP satellite/UAV image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setDraftImageUrl(result);
        setDraftTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
        setFeedbackBanner('Imagery loaded. Click "Run Hazard Detection" to analyze pixels.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = (sample: (typeof BUILTIN_SAMPLES)[number]) => {
    setDraftImageUrl(sample.url);
    setDraftTitle(sample.label);
    setDraftSource(sample.sourceType);
    setDraftSensor(sample.sensorBand);
    setDraftLocation(sample.locationName);
    setDraftHint(sample.hint);
    setFeedbackBanner(null);
  };

  const handleRunDetection = async () => {
    if (!draftImageUrl || !currentUser) return;
    setIsScanning(true);
    setFeedbackBanner(null);

    const hint = draftHint === 'Auto' ? undefined : draftHint;
    const scan = await analyzeImageryWithCanvas(draftImageUrl, hint);
    setHeatmapGrid(scan.heatmapGrid);

    const created = addImageryAnalysis({
      title: draftTitle.trim() || 'Uploaded Remote Sensing Capture',
      sourceType: draftSource,
      sensorBand: draftSensor.trim() || 'Multispectral Optical',
      imageUrl: draftImageUrl,
      locationName: draftLocation.trim() || 'Sector 4 Operations Zone',
      latitude: 23.62 + Number((Math.random() * 2 - 1).toFixed(4)),
      longitude: 43.85 + Number((Math.random() * 2 - 1).toFixed(4)),
      detectedType: scan.detectedType,
      severity: scan.severity,
      confidence: scan.confidence,
      affectedAreaKm2: scan.affectedAreaKm2,
      anomalyCoveragePercent: scan.anomalyCoveragePercent,
      thermalPeakCelsius: scan.thermalPeakCelsius,
      waterIndex: scan.waterIndex,
      structuralRiskIndex: scan.structuralRiskIndex,
      analyzedBy: currentUser.name,
      summary: scan.summary,
      boxes: scan.boxes,
    });

    setSelectedAnalysisId(created.id);
    setOverlayMode('boxes');
    setIsScanning(false);
    setFeedbackBanner(
      `Detection complete: ${created.detectedType} anomaly identified (${created.confidence}% confidence, ${created.affectedAreaKm2} km²).`
    );
  };

  const handleCreateAlertFromAnalysis = (analysis: ImageryAnalysis) => {
    if (analysis.linkedIncidentId && onFocusOnMap) {
      onFocusOnMap(analysis.linkedIncidentId);
      return;
    }
    const createdInc = addIncident({
      title: `${analysis.detectedType} Detection — ${analysis.locationName}`,
      type: analysis.detectedType,
      severity: analysis.severity,
      status: 'Active',
      locationName: analysis.locationName,
      region: 'Detected Sector',
      latitude: analysis.latitude,
      longitude: analysis.longitude,
      mapX: Math.round(320 + Math.random() * 340),
      mapY: Math.round(180 + Math.random() * 240),
      affectedPopulation: Math.round(analysis.affectedAreaKm2 * 420),
      affectedAreaKm2: analysis.affectedAreaKm2,
      deployedUnits: 4,
      confidenceScore: analysis.confidence,
      reportedBy: analysis.analyzedBy,
      summary: analysis.summary,
    });
    linkAnalysisToIncident(analysis.id, createdInc.id);
    setFeedbackBanner(`Incident ${createdInc.id} published to the geospatial operations map.`);
  };

  const handleGenerateReportFromAnalysis = (analysis: ImageryAnalysis) => {
    if (!currentUser) return;
    const createdRep = addReport({
      title: `${analysis.detectedType} Imagery Assessment — ${analysis.locationName}`,
      disasterType: analysis.detectedType,
      severity: analysis.severity,
      status: 'Published',
      region: analysis.locationName,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      affectedPopulation: Math.round(analysis.affectedAreaKm2 * 420),
      estimatedAreaKm2: analysis.affectedAreaKm2,
      linkedAnalysisId: analysis.id,
      linkedIncidentId: analysis.linkedIncidentId,
      summary: `${analysis.summary} Spectral coverage measured at ${analysis.anomalyCoveragePercent}% across ${analysis.sourceType} (${analysis.sensorBand}) capture.`,
      recommendations: [
        `Dispatch ground verification teams to primary ${analysis.detectedType.toLowerCase()} zone (${analysis.boxes[0]?.label ?? 'Core Sector'}).`,
        `Maintain repeat ${analysis.sourceType} passes every 2 hours to track perimeter shift.`,
        'Share coordinates with Regional Civil Defense coordination desk.',
      ],
    });
    setFeedbackBanner(`Report ${createdRep.id} saved to Reports Center.`);
    if (onNavigateToReports) onNavigateToReports();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Satellite & UAV Imagery Analysis Lab</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Upload aerial or orbital imagery, run client-side spectral hazard detection, and publish alerts or reports.
          </p>
        </div>
      </div>

      {feedbackBanner && (
        <div className="bg-orange-500/10 border border-orange-500/40 text-orange-200 text-xs px-4 py-2.5 rounded-lg flex items-center justify-between gap-3">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-orange-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Upload + Sample Launcher Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">1. Ingest Imagery</h3>
            <span className="text-xs text-slate-400 font-mono">PNG / JPG / WEBP</span>
          </div>

          {/* Dropzone / File Picker */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileChange(e.dataTransfer.files?.[0]);
            }}
            className="border border-dashed border-slate-700 hover:border-orange-500/70 bg-[#070D19] rounded-xl p-4 text-center transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <Upload className="w-6 h-6 text-orange-400 mx-auto mb-2" aria-hidden="true" />
            <p className="text-xs text-slate-200 font-medium">
              Drag & drop satellite or UAV orthophoto here
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Processed locally in your browser — zero external API keys required
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white rounded-lg cursor-pointer"
            >
              Browse Image File
            </button>
          </div>

          {/* Built-in Demo Sample Scenarios */}
          <div>
            <div className="text-xs font-medium text-slate-300 mb-2">
              Or Load Built-In Disaster Scenario
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BUILTIN_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className={`text-left p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    draftImageUrl === sample.url
                      ? 'border-orange-500 bg-orange-500/10 text-white'
                      : 'border-slate-800 bg-[#070D19] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <HazardIcon type={sample.hint} className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sample.hint} · {sample.sourceType}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {sample.locationName}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Scan Metadata Inputs */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Capture Title</label>
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-slate-400 mb-1">Platform</label>
                <select
                  value={draftSource}
                  onChange={(e) => setDraftSource(e.target.value as 'Satellite' | 'UAV')}
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-orange-500"
                >
                  <option value="UAV">UAV Drone</option>
                  <option value="Satellite">Satellite</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Hazard Classifier</label>
                <select
                  value={draftHint}
                  onChange={(e) => setDraftHint(e.target.value as DisasterType | 'Auto')}
                  className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-orange-500"
                >
                  <option value="Auto">Auto-Detect Spectral</option>
                  <option value="Flood">Flood (NDWI)</option>
                  <option value="Wildfire">Wildfire (SWIR)</option>
                  <option value="Cyclone">Cyclone (IR Cloud)</option>
                  <option value="Earthquake">Earthquake (Structural)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Target Location</label>
              <input
                type="text"
                value={draftLocation}
                onChange={(e) => setDraftLocation(e.target.value)}
                className="w-full bg-[#070D19] border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="button"
              disabled={isScanning}
              onClick={handleRunDetection}
              className="w-full py-2.5 px-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Scan className="w-4 h-4" />
              <span>{isScanning ? 'Analyzing Imagery...' : 'Run Hazard Detection'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Spectral Detection Viewport */}
        <div className="xl:col-span-7 bg-[#0D1627] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between space-y-4">
          {activeAnalysis ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-slate-400">
                    {activeAnalysis.id} · {activeAnalysis.sourceType} · {activeAnalysis.sensorBand}
                  </div>
                  <h3 className="text-base font-semibold text-white mt-0.5">
                    {activeAnalysis.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1 bg-[#070D19] p-1 rounded-lg border border-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setOverlayMode('boxes')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      overlayMode === 'boxes'
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Detections
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverlayMode('heatmap')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      overlayMode === 'heatmap'
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Heatmap
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverlayMode('clean')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      overlayMode === 'clean'
                        ? 'bg-orange-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Raw Image
                  </button>
                </div>
              </div>

              {/* Image + Overlay Canvas */}
              <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#060B15] border border-slate-800">
                <img
                  src={activeAnalysis.imageUrl}
                  alt={activeAnalysis.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Bounding Box Overlay */}
                {overlayMode === 'boxes' &&
                  activeAnalysis.boxes.map((box) => (
                    <div
                      key={box.id}
                      style={{
                        left: `${box.xPercent}%`,
                        top: `${box.yPercent}%`,
                        width: `${box.wPercent}%`,
                        height: `${box.hPercent}%`,
                      }}
                      className="absolute border-2 border-orange-400 bg-orange-500/10 rounded-sm pointer-events-none"
                    >
                      <div className="absolute -top-6 left-0 bg-[#070D19]/95 border border-orange-500/60 text-[11px] font-mono text-orange-200 px-1.5 py-0.5 rounded whitespace-nowrap">
                        {box.label} · {box.confidence}%
                      </div>
                    </div>
                  ))}

                {/* Heatmap Grid Overlay */}
                {overlayMode === 'heatmap' && (
                  <div className="absolute inset-0 grid grid-cols-12 grid-rows-8 pointer-events-none">
                    {(
                      heatmapGrid ??
                      Array.from({ length: 8 }, (_, r) =>
                        Array.from({ length: 12 }, (_, c) => {
                          const xPct = (c / 12) * 100 + 4;
                          const yPct = (r / 8) * 100 + 6;
                          const hit = activeAnalysis.boxes.some(
                            (b) =>
                              xPct >= b.xPercent &&
                              xPct <= b.xPercent + b.wPercent &&
                              yPct >= b.yPercent &&
                              yPct <= b.yPercent + b.hPercent
                          );
                          return hit ? 0.85 : 0.16;
                        })
                      )
                    )
                      .flat()
                      .map((val, idx) => (
                        <div
                          key={idx}
                          style={{
                            backgroundColor:
                              val > 0.6
                                ? `rgba(239, 68, 68, ${Math.min(0.65, val * 0.7)})`
                                : val > 0.35
                                ? `rgba(249, 115, 22, ${val * 0.55})`
                                : `rgba(56, 189, 248, ${val * 0.3})`,
                          }}
                        />
                      ))}
                  </div>
                )}
              </div>

              {/* Quantitative Detection Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Classification</div>
                  <div className="mt-1 font-medium text-white inline-flex items-center gap-1.5">
                    <HazardIcon type={activeAnalysis.detectedType} className="w-3.5 h-3.5" />
                    <span>{activeAnalysis.detectedType}</span>
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Confidence</div>
                  <div className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                    {activeAnalysis.confidence}%
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">Affected Area</div>
                  <div className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                    {activeAnalysis.affectedAreaKm2} km²
                  </div>
                </div>
                <div className="bg-[#070D19] border border-slate-800/80 rounded-lg p-3">
                  <div className="text-slate-400">
                    {activeAnalysis.thermalPeakCelsius
                      ? 'Thermal Peak'
                      : activeAnalysis.waterIndex
                      ? 'NDWI Water'
                      : activeAnalysis.structuralRiskIndex
                      ? 'Damage Index'
                      : 'Coverage'}
                  </div>
                  <div className="mt-1 font-mono text-base font-semibold text-orange-400 tabular-nums">
                    {activeAnalysis.thermalPeakCelsius
                      ? `${activeAnalysis.thermalPeakCelsius}°C`
                      : activeAnalysis.waterIndex
                      ? activeAnalysis.waterIndex
                      : activeAnalysis.structuralRiskIndex
                      ? activeAnalysis.structuralRiskIndex
                      : `${activeAnalysis.anomalyCoveragePercent}%`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                <div className="space-y-1 max-w-md">
                  <div className="flex items-center gap-3 text-xs">
                    <SeverityLabel severity={activeAnalysis.severity} />
                    <span className="text-slate-400 font-mono">
                      {activeAnalysis.anomalyCoveragePercent}% frame anomaly
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{activeAnalysis.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCreateAlertFromAnalysis(activeAnalysis)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#070D19] border border-slate-700 hover:border-orange-500 text-xs font-medium text-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    {activeAnalysis.linkedIncidentId ? (
                      <>
                        <Crosshair className="w-3.5 h-3.5 text-orange-400" />
                        <span>View Linked Alert ({activeAnalysis.linkedIncidentId})</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
                        <span>Create Alert on Map</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGenerateReportFromAnalysis(activeAnalysis)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-xs font-medium text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>Generate Report</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-400 py-12 text-center">
              Upload an image or load a sample scenario to run hazard detection.
            </div>
          )}
        </div>
      </div>

      {/* Detection Archive */}
      <div className="bg-[#0D1627] border border-slate-800/80 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-orange-400" aria-hidden="true" />
            <h3 className="text-base font-semibold text-white">Analyzed Imagery Archive</h3>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {analyses.length} scans stored
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {analyses.map((item) => {
            const isActive = activeAnalysis?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedAnalysisId(item.id);
                  setHeatmapGrid(null);
                }}
                className={`text-left rounded-xl overflow-hidden border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-orange-500 bg-orange-500/10'
                    : 'border-slate-800 bg-[#070D19] hover:border-slate-700'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-slate-900 overflow-hidden relative">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-[#070D19]/90 border border-slate-700 px-2 py-0.5 rounded text-[11px] font-mono text-slate-200 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-orange-400" aria-hidden="true" />
                    <span>{item.sourceType}</span>
                  </div>
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>{item.id}</span>
                    <span>{item.confidence}% conf.</span>
                  </div>
                  <div className="text-xs font-medium text-white line-clamp-1">{item.title}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <HazardIcon type={item.detectedType} className="w-3 h-3" />
                      {item.detectedType}
                    </span>
                    <span className="font-mono">{formatRelativeTime(item.analyzedAt)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
