'use client';

import React from 'react';
import { useChatStore, Settings } from '@/store/useChatStore';
import { Sliders, Image as ImageIcon, MinusCircle } from 'lucide-react';

export const SettingsPanel = () => {
  const { settings, setSettings } = useChatStore();

  return (
    <div className="w-80 bg-gray-900 text-white border-r border-gray-800 flex flex-col h-full overflow-y-auto">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Sliders className="w-5 h-5 text-yellow-400" />
          Nano Banana Pro
        </h2>
        <p className="text-xs text-gray-400 mt-1">Model Configuration</p>
      </div>

      <div className="p-6 space-y-8">
        {/* Model Selection */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300">Model ID</label>
          <select
            value={settings.model}
            onChange={(e) => setSettings({ model: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="gemini-1.5-pro">Gemini 1.5 Pro (Nano Banana Pro)</option>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash (Faster)</option>
            <option value="gemini-1.0-pro">Gemini 1.0 Pro</option>
          </select>
        </div>

        {/* Temperature */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-gray-300">Temperature</label>
            <span className="text-xs text-gray-400">{settings.temperature}</span>
          </div>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={settings.temperature}
            onChange={(e) => setSettings({ temperature: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
          />
        </div>

        {/* Aspect Ratio */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            Aspect Ratio
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['1:1', '16:9', '4:3', '3:4', '9:16'].map((ratio) => (
              <button
                key={ratio}
                onClick={() => setSettings({ aspectRatio: ratio as Settings['aspectRatio'] })}
                className={`px-2 py-2 text-xs rounded-md border transition-colors ${
                  settings.aspectRatio === ratio
                    ? 'bg-yellow-400/10 border-yellow-400 text-yellow-400'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        {/* Guidance Scale */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-gray-300">Guidance Scale</label>
            <span className="text-xs text-gray-400">{settings.guidanceScale}</span>
          </div>
          <input
            type="range"
            min="1"
            max="20"
            step="0.5"
            value={settings.guidanceScale}
            onChange={(e) => setSettings({ guidanceScale: parseFloat(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
          />
        </div>

        {/* Output Count */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-gray-300">Output Count</label>
            <span className="text-xs text-gray-400">{settings.outputCount}</span>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((count) => (
              <button
                key={count}
                onClick={() => setSettings({ outputCount: count })}
                className={`flex-1 py-2 text-sm rounded-md border transition-colors ${
                  settings.outputCount === count
                    ? 'bg-yellow-400/10 border-yellow-400 text-yellow-400'
                    : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        {/* Negative Prompt */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <MinusCircle className="w-4 h-4" />
            Negative Prompt
          </label>
          <textarea
            value={settings.negativePrompt}
            onChange={(e) => setSettings({ negativePrompt: e.target.value })}
            placeholder="What to exclude..."
            className="w-full h-24 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
          />
        </div>
      </div>
    </div>
  );
};
