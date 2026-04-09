import React, { useState } from 'react';
import './index.css';

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN || '';

async function generateImage(prompt) {
  const response = await fetch(
    'https://router.huggingface.co/nscale/v1/images/generations',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        response_format: 'b64_json',
        prompt,
        model: 'stabilityai/stable-diffusion-xl-base-1.0',
      }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Image API error ${response.status}: ${text}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    if (data.data && data.data[0] && data.data[0].b64_json) {
      return `data:image/png;base64,${data.data[0].b64_json}`;
    }
    throw new Error('Unexpected JSON structure from image API');
  } else {
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }
}

async function generateText(prompt) {
  const response = await fetch(
    'https://router.huggingface.co/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'meta-llama/Meta-Llama-3-8B-Instruct',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 250,
        temperature: 0.7,
        top_p: 0.9,
      }),
    }
  );

  if (!response.ok) {
    let errorMessage = `Text API error ${response.status}`;
    try {
      const text = await response.json();
      errorMessage += `: ${text.error?.message || JSON.stringify(text)}`;
    } catch {
      errorMessage += `: ${await response.text()}`;
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  if (data.choices && data.choices[0] && data.choices[0].message) {
    return data.choices[0].message.content.trim();
  }
  throw new Error('Unexpected response format from text API.');
}

/* ── SVG icons ── */
const IconSparkle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/>
  </svg>
);
const IconImage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
    <circle cx="9" cy="9" r="2"/>
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
  </svg>
);
const IconText = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>
  </svg>
);
const IconHistory = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>
  </svg>
);
const IconSettings = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const IconApi = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>
  </svg>
);
const IconDownload = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const IconCopy = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
  </svg>
);
const IconWand = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 4-1 1"/><path d="m5 14 1-1"/><path d="m14 5-9 9 5 5 9-9-5-5z"/>
    <path d="m19 9 1-1"/><path d="m9 19-1 1"/><path d="m20 14 1 1"/><path d="m4 10-1-1"/>
  </svg>
);
const IconAlertCircle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);
const IconSend = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/>
  </svg>
);

const EXAMPLE_PROMPTS_IMAGE = [
  'A neon-lit Tokyo street at midnight, rain reflections',
  'Astronaut riding a horse on Mars, photorealistic',
  'Ancient library with floating magical books, golden light',
];
const EXAMPLE_PROMPTS_TEXT = [
  'Explain quantum entanglement in simple terms',
  'Write a haiku about the ocean at dawn',
  'Give me 5 productivity tips for deep work',
];

function App() {
  const [mode, setMode] = useState('image');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [generatedText, setGeneratedText] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activeNav, setActiveNav] = useState('generate');

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedImage(null);
    setGeneratedText(null);
    setError(null);

    try {
      if (mode === 'image') {
        const url = await generateImage(prompt);
        setGeneratedImage(url);
      } else {
        const text = await generateText(prompt);
        setGeneratedText(text);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
  };

  const handleCopyText = () => {
    if (generatedText) {
      navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadImage = () => {
    if (generatedImage) {
      const a = document.createElement('a');
      a.href = generatedImage;
      a.download = 'imaginify-output.png';
      a.click();
    }
  };

  const handleExampleClick = (text) => {
    setPrompt(text);
  };

  const examplePrompts = mode === 'image' ? EXAMPLE_PROMPTS_IMAGE : EXAMPLE_PROMPTS_TEXT;
  const modelName = mode === 'image' ? 'sdxl-base-1.0' : 'llama-3-8b';

  return (
    <div className="app-shell">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <IconSparkle />
            </div>
            <div>
              <div className="brand-name">Imaginify</div>
              <div className="brand-badge">AI Studio</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>

          <div
            className={`nav-item ${activeNav === 'generate' ? 'active' : ''}`}
            onClick={() => setActiveNav('generate')}
          >
            <span className="nav-icon"><IconWand /></span>
            Generate
            <span className="nav-dot" />
          </div>

          <div
            className={`nav-item ${activeNav === 'history' ? 'active' : ''}`}
            onClick={() => setActiveNav('history')}
          >
            <span className="nav-icon"><IconHistory /></span>
            History
          </div>

          <div className="nav-section-label">System</div>

          <div
            className={`nav-item ${activeNav === 'api' ? 'active' : ''}`}
            onClick={() => setActiveNav('api')}
          >
            <span className="nav-icon"><IconApi /></span>
            API Status
          </div>

          <div
            className={`nav-item ${activeNav === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveNav('settings')}
          >
            <span className="nav-icon"><IconSettings /></span>
            Settings
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="model-badge">
            <div className="model-dot" />
            <div className="model-info">
              <div className="model-label">Active Model</div>
              <div className="model-name">{modelName}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-content">

        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-breadcrumb">
            <span>Studio</span>
            <span className="topbar-sep">/</span>
            <span>Generate</span>
            <span className="topbar-sep">/</span>
            <span>{mode === 'image' ? 'Image' : 'Text'}</span>
          </div>
          <div className="topbar-actions">
            <div className="status-indicator">
              <div className="status-dot" />
              API Connected
            </div>
            <button className="topbar-btn" onClick={() => { setGeneratedImage(null); setGeneratedText(null); setError(null); setPrompt(''); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
                <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>
              </svg>
              New
            </button>
          </div>
        </div>

        {/* Workspace */}
        <div className="workspace">

          {/* Editor Panel */}
          <div className="editor-panel">

            {/* Mode Section */}
            <div className="panel-section">
              <div className="section-header">
                <span className="section-title">Output Type</span>
              </div>
              <div className="mode-switch">
                <button
                  id="mode-image-btn"
                  className={`mode-btn ${mode === 'image' ? 'active' : ''}`}
                  onClick={() => { setMode('image'); setGeneratedText(null); setError(null); }}
                >
                  <span className="mode-icon"><IconImage /></span>
                  Image
                </button>
                <button
                  id="mode-text-btn"
                  className={`mode-btn ${mode === 'text' ? 'active' : ''}`}
                  onClick={() => { setMode('text'); setGeneratedImage(null); setError(null); }}
                >
                  <span className="mode-icon"><IconText /></span>
                  Text
                </button>
              </div>
            </div>

            {/* Prompt Section */}
            <div className="panel-section">
              <div className="prompt-wrapper">
                <label htmlFor="prompt-input" className="prompt-label">Prompt</label>
                <div className="prompt-textarea-wrap">
                  <textarea
                    id="prompt-input"
                    className="prompt-textarea"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      mode === 'image'
                        ? 'Describe the image you want to create...'
                        : 'Ask anything or give instructions...'
                    }
                    rows={5}
                    disabled={isGenerating}
                  />
                  <div className="prompt-footer">
                    <span className="prompt-hint">⌘ + Enter to generate</span>
                    <span className="char-count">{prompt.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Settings Section */}
            <div className="panel-section">
              <div className="section-header">
                <span className="section-title">Parameters</span>
                <span className="section-badge">Default</span>
              </div>
              <div className="setting-row">
                <span className="setting-label">Model</span>
                <span className="setting-value">{modelName}</span>
              </div>
              {mode === 'image' ? (
                <>
                  <div className="setting-row">
                    <span className="setting-label">Format</span>
                    <span className="setting-value">1024 × 1024</span>
                  </div>
                  <div className="setting-row">
                    <span className="setting-label">Output</span>
                    <span className="setting-value">b64_json</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="setting-row">
                    <span className="setting-label">Max tokens</span>
                    <span className="setting-value">250</span>
                  </div>
                  <div className="setting-row">
                    <span className="setting-label">Temperature</span>
                    <span className="setting-value">0.7</span>
                  </div>
                </>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="panel-section">
                <div className="error-banner">
                  <IconAlertCircle />
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* Generate */}
            <div className="panel-section">
              <button
                id="generate-btn"
                className="generate-btn"
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
              >
                {isGenerating ? (
                  <>
                    <div className="btn-loader">
                      <div className="btn-dot" />
                      <div className="btn-dot" />
                      <div className="btn-dot" />
                    </div>
                    Generating…
                  </>
                ) : (
                  <>
                    <IconSend />
                    Generate {mode === 'image' ? 'Image' : 'Text'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Panel */}
          <div className="output-panel">
            <div className="output-topbar">
              <span className="output-title">Output</span>
              <div className="output-meta">
                {generatedImage && <span className="meta-chip">PNG · 1024px</span>}
                {generatedText && <span className="meta-chip">Text · {generatedText.split(' ').length} words</span>}
                {!generatedImage && !generatedText && <span className="meta-chip">Idle</span>}
              </div>
            </div>

            <div className="output-body">
              {/* Generating animation */}
              {isGenerating && (
                <div className="generating-state">
                  <div className="gen-spinner">
                    <div className="gen-spinner-ring" />
                    <div className="gen-spinner-ring" />
                  </div>
                  <div>
                    <div className="gen-label">
                      {mode === 'image' ? 'Rendering your image…' : 'Drafting response…'}
                    </div>
                    <div className="gen-sublabel">
                      {mode === 'image' ? 'sdxl-base-1.0 · diffusion pass' : 'llama-3-8b · token stream'}
                    </div>
                  </div>
                </div>
              )}

              {/* Generated image */}
              {!isGenerating && generatedImage && (
                <div className="image-result">
                  <img
                    src={generatedImage}
                    alt={`Generated: ${prompt}`}
                    className="generated-image"
                  />
                  <div className="image-overlay">
                    <button className="overlay-btn" onClick={handleDownloadImage}>
                      <IconDownload /> Download
                    </button>
                    <div className="overlay-sep" />
                    <button className="overlay-btn" onClick={() => { setGeneratedImage(null); }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Generated text */}
              {!isGenerating && generatedText && (
                <div className="text-result">
                  <div className="text-result-card">
                    <div className="text-result-header">
                      <div className="result-dots">
                        <div className="result-dot" />
                        <div className="result-dot" />
                        <div className="result-dot" />
                      </div>
                      <span className="result-filename">response.txt</span>
                      <button className="overlay-btn" style={{ marginLeft: 'auto' }} onClick={handleCopyText}>
                        <IconCopy />
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <div className="text-result-body">
                      <div className="generated-text">{generatedText}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {!isGenerating && !generatedImage && !generatedText && (
                <div className="empty-state">
                  <div className="empty-icon-wrap">
                    {mode === 'image' ? <IconImage /> : <IconText />}
                  </div>
                  <div>
                    <div className="empty-title">Ready to create</div>
                    <div className="empty-desc">
                      {mode === 'image'
                        ? 'Write a detailed prompt in the editor, then hit Generate to produce an AI image.'
                        : 'Ask a question or give instructions in the editor, then hit Generate.'}
                    </div>
                  </div>
                  <div className="empty-tips">
                    <div className="nav-section-label" style={{ paddingBottom: '0.25rem' }}>Try an example</div>
                    {examplePrompts.map((p, i) => (
                      <div
                        key={i}
                        className="tip-pill"
                        onClick={() => handleExampleClick(p)}
                      >
                        "{p}"
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>{/* /workspace */}
      </div>{/* /main-content */}
    </div>
  );
}

export default App;
