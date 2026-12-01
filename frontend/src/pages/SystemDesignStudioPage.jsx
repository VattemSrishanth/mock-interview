import React, { useState } from 'react';
import {
  Layers,
  Cpu,
  Database,
  Calculator,
  Sliders,
  CheckCircle,
  HardDrive,
  Network,
  Zap,
} from 'lucide-react';
import SystemDesignCanvas from '../components/SystemDesignCanvas';
import { calculateCapacityMetrics, classifyTrafficTier } from '../utils/systemDesignCalculator';

export default function SystemDesignStudioPage() {
  const [dau, setDau] = useState(2500000); // 2.5 Million DAU
  const [readWriteRatio, setReadWriteRatio] = useState(10); // 10:1 Read
  const [avgPayloadKb, setAvgPayloadKb] = useState(2.0); // 2 KB payload
  const [activeScenario, setActiveScenario] = useState('tinyurl');

  const capacity = calculateCapacityMetrics({
    dau,
    readWriteRatio,
    avgPayloadKb,
  });

  const traffic = classifyTrafficTier(capacity.avgQps);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider flex items-center gap-2 text-orange-400">
            <Layers className="w-3.5 h-3.5" /> Architecture Lab / System Design Studio
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mt-2">
            Interactive System Design &amp; Distributed Architecture Studio
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Model high-scale distributed systems, calculate mathematical capacity projections (QPS, Bandwidth, 5-Year Storage),
            and validate microservice topologies against Single Points of Failure.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400">
            Status: <span className="text-emerald-400 font-bold">READY</span>
          </span>
        </div>
      </div>

      {/* Capacity Planning Simulator Panel */}
      <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Calculator className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-white">Back-of-the-Envelope Capacity Estimator</h2>
          </div>
          <span className={`font-mono text-xs font-bold uppercase tracking-wider ${traffic.color}`}>
            {traffic.label}
          </span>
        </div>

        {/* Controls Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* DAU */}
          <div className="space-y-2 p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-medium">Daily Active Users (DAU)</span>
              <span className="font-mono font-bold text-orange-400">{(dau / 1000000).toFixed(1)}M Users</span>
            </div>
            <input
              type="range"
              min="50000"
              max="10000000"
              step="50000"
              value={dau}
              onChange={(e) => setDau(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Read/Write Ratio */}
          <div className="space-y-2 p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-medium">Read-to-Write Ratio</span>
              <span className="font-mono font-bold text-orange-400">{readWriteRatio} : 1 (Read-heavy)</span>
            </div>
            <input
              type="range"
              min="1"
              max="100"
              value={readWriteRatio}
              onChange={(e) => setReadWriteRatio(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Average Payload Size */}
          <div className="space-y-2 p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-300 font-medium">Average Request Payload</span>
              <span className="font-mono font-bold text-orange-400">{avgPayloadKb} KB</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="20"
              step="0.5"
              value={avgPayloadKb}
              onChange={(e) => setAvgPayloadKb(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>
        </div>

        {/* Computed Metrics HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-medium block mb-1">Average QPS</span>
            <span className="text-xl font-bold text-white">{capacity.avgQps}</span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">Peak: {capacity.peakQps} QPS</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-medium block mb-1">Ingress Bandwidth</span>
            <span className="text-xl font-bold text-emerald-400">{capacity.ingressBandwidthMbps}</span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">Mbps</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-medium block mb-1">Annual Storage</span>
            <span className="text-xl font-bold text-orange-400">{capacity.annualStorageTb}</span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">TB / year</span>
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-medium block mb-1">RAM Cache (80/20)</span>
            <span className="text-xl font-bold text-amber-400">{capacity.recommendedCacheMemoryGb}</span>
            <span className="text-[10px] text-zinc-500 block mt-0.5">GB RAM</span>
          </div>
        </div>
      </div>

      {/* Interactive Architecture Whiteboard Canvas */}
      <SystemDesignCanvas initialScenario={activeScenario} />
    </div>
  );
}
