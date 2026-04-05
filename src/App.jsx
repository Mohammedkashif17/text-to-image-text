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
  // Use the HF router v1 chat completions endpoint, CORS-safe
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

function App() {
  const [mode, setMode] = useState('image');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [generatedText, setGeneratedText] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGeneratedImage(null);
    setGeneratedText(null);
    setError(null);

    try {
      if (mode === 'image') {
        const imageUrl = await generateImage(prompt);
        setGeneratedImage(imageUrl);
      } else {
        const text = await generateText(prompt);
        setGeneratedText(text);
      }
    } catch (err) {
      console.error('Generation failed:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleGenerate();
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title">Imaginify</h1>
        <p className="subtitle">Transform your words into stunning visuals & text</p>
      </header>

      <main className="main-card">
        {/* Mode Toggle */}
        <div className="mode-toggle">
          <button
            id="toggle-image"
            className={`toggle-btn ${mode === 'image' ? 'active' : ''}`}
            onClick={() => { setMode('image'); setGeneratedText(null); setError(null); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
              <circle cx="9" cy="9" r="2"/>
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
            </svg>
            Image
          </button>
          <button
            id="toggle-text"
            className={`toggle-btn ${mode === 'text' ? 'active' : ''}`}
            onClick={() => { setMode('text'); setGeneratedImage(null); setError(null); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <path d="M14 2v6h6"/>
              <path d="M16 13H8"/>
              <path d="M16 17H8"/>
              <path d="M10 9H8"/>
            </svg>
            Text
          </button>
        </div>

        {/* Prompt Input */}
        <div className="input-container">
          <label htmlFor="prompt" className="input-label">
            {mode === 'image' ? 'Describe your image' : 'Enter your text prompt'}
          </label>
          <textarea
            id="prompt"
            className="prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              mode === 'image'
                ? 'A futuristic cyberpunk city at sunset with flying cars...'
                : 'Write a short motivational paragraph about consistency...'
            }
            disabled={isGenerating}
          />
        </div>

        {/* Generate Button */}
        <button
          id="generate-btn"
          className="generate-btn"
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
        >
          {isGenerating ? (
            <>
              <div className="loader">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
              Generating...
            </>
          ) : (
            <>
              {mode === 'image' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 18v-8"/><path d="m8 14 4-4 4 4"/>
                  <path d="M12 2A10 10 0 1 0 22 12a10 10 0 0 0-10-10z"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>
                </svg>
              )}
              Generate {mode === 'image' ? 'Image' : 'Text'}
            </>
          )}
        </button>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {/* Output Area */}
        <div className={`output-section ${mode}`}>
          {mode === 'image' ? (
            generatedImage ? (
              <img
                src={generatedImage}
                alt={`Generated: ${prompt}`}
                className="generated-image"
              />
            ) : (
              <div className="placeholder">
                <svg className="placeholder-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                  <circle cx="9" cy="9" r="2"/>
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                </svg>
                <p>{isGenerating ? 'Creating your masterpiece...' : 'Your generated image will appear here'}</p>
              </div>
            )
          ) : (
            generatedText ? (
              <div className="generated-text">{generatedText}</div>
            ) : (
              <div className="placeholder">
                <svg className="placeholder-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <path d="M14 2v6h6"/>
                  <path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>
                </svg>
                <p>{isGenerating ? 'Drafting your text...' : 'Your generated text will appear here'}</p>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
