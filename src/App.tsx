import { useEffect, useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useUnityContext } from 'react-unity-webgl';
import { Unity } from 'react-unity-webgl';
import { loadUnityConfig, UnityConfig } from './unity';

// Mock wallet address (for testing)
const MOCK_ADDRESS = '0x1234567890abcdef1234567890abcdef12345678';

// Mock mode always available (for testing)
const isMockEnabled = false;

// Unity game component - only render when config is loaded
function UnityGameLoader({
  config,
  onLoaded,
  onProgress
}: {
  config: UnityConfig;
  onLoaded: () => void;
  onProgress: (progress: number) => void;
}) {
  const {
    unityProvider,
    loadingProgression,
    isLoaded,
    sendMessage,
    UNSAFE__unityInstance,
  } = useUnityContext(config);

  // Update loading progress
  useEffect(() => {
    onProgress(loadingProgression);
  }, [loadingProgression, onProgress]);

  // Expose Unity instance to window for jslib access
  useEffect(() => {
    if (isLoaded && UNSAFE__unityInstance) {
      // Expose GameInstance for jslib to use SendMessage
      (window as any).GameInstance = UNSAFE__unityInstance;
      // Also expose sendMessage as a helper
      (window as any).unitySendMessage = sendMessage;
      console.log('[Palminer] Unity instance exposed to window.GameInstance');
    }
    return () => {
      // Cleanup on unmount
      (window as any).GameInstance = undefined;
      (window as any).unitySendMessage = undefined;
    };
  }, [isLoaded, UNSAFE__unityInstance, sendMessage]);

  // Notify when loaded
  useEffect(() => {
    if (isLoaded) {
      console.log('[Palminer] Unity loaded successfully');
      onLoaded();
    }
  }, [isLoaded, onLoaded]);

  return (
    <Unity
      unityProvider={unityProvider}
      className="unity-canvas"
      style={{
        width: '100%',
        height: '100%',
      }}
    />
  );
}

function App() {
  const { address, isConnected } = useAccount();
  const [showGame, setShowGame] = useState(false);
  const [isUnityReady, setIsUnityReady] = useState(false);
  const [unityConfig, setUnityConfig] = useState<UnityConfig | null>(null);
  const [configError, setConfigError] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Mock mode state
  const [isMockMode, setIsMockMode] = useState(false);

  // Effective address (real wallet or mock)
  const effectiveAddress = isMockMode ? MOCK_ADDRESS : address;
  const effectiveConnected = isMockMode || isConnected;

  // Load Unity config
  useEffect(() => {
    loadUnityConfig()
      .then(config => {
        console.log('[Palminer] Unity config loaded:', config);
        setUnityConfig(config);
      })
      .catch(err => {
        console.error('[Palminer] Failed to load Unity config:', err);
        setConfigError('Failed to load game config. Please refresh the page.');
      });
  }, []);

  // Inject wallet address to window.address
  useEffect(() => {
    if (effectiveAddress) {
      window.address = effectiveAddress;
      console.log('[Palminer] Wallet address injected:', effectiveAddress, isMockMode ? '(Mock)' : '');
    } else {
      window.address = undefined;
    }
  }, [effectiveAddress, isMockMode]);

  // Show game when connected and Unity is ready
  useEffect(() => {
    if (effectiveConnected && isUnityReady) {
      const timer = setTimeout(() => {
        setShowGame(true);
      }, 300);
      return () => clearTimeout(timer);
    } else if (!effectiveConnected) {
      setShowGame(false);
    }
  }, [effectiveConnected, isUnityReady]);

  // Enter mock mode
  const enterMockMode = () => {
    setIsMockMode(true);
    console.log('[Palminer] Entering mock mode with address:', MOCK_ADDRESS);
  };

  // Exit mock mode
  const exitMockMode = () => {
    setIsMockMode(false);
    setShowGame(false);
    window.address = undefined;
    console.log('[Palminer] Exited mock mode');
  };

  const loadingPercentage = Math.round(loadingProgress * 100);
  const isConfigLoaded = unityConfig !== null;

  // Load OpenAD script when game is shown
  useEffect(() => {
    if (showGame) {
      // Check if script already exists
      const existingScript = document.querySelector('script[src*="openad.network"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = '//alpha.openad.network/www/delivery/asyncjs.php';
        script.async = true;
        document.body.appendChild(script);
      }
    }
  }, [showGame]);

  // Show game interface
  if (showGame && unityConfig) {
    return (
      <div id="unity-container" className="game-container">
        {/* Title logo - top left */}
        <div className="game-title">
          <img src="title.png" alt="Palminer" />
        </div>

        {/* Left decoration */}
        <div className="game-decor-left">
          <img src="left.png" alt="" />
        </div>

        {/* Right decoration */}
        <div className="game-decor-right">
          <img src="right.png" alt="" />
        </div>

        {/* Left edge decoration */}
        <div className="game-edge-left">
          <img src="left-edge.png" alt="" />
        </div>

        {/* Right edge decoration (mirrored) */}
        <div className="game-edge-right">
          <img src="left-edge.png" alt="" />
        </div>

        {/* Wallet button in game */}
        <div className="game-header">
          {isMockMode ? (
            <button className="mock-exit-btn" onClick={exitMockMode}>
              Exit Test Mode
            </button>
          ) : (
            <ConnectButton />
          )}
        </div>
        
        {/* Mock mode indicator */}
        {isMockMode && (
          <div className="mock-indicator">
            🧪 Test Mode | {MOCK_ADDRESS.slice(0, 6)}...{MOCK_ADDRESS.slice(-4)}
          </div>
        )}
        
        {/* Unity Canvas */}
        <UnityGameLoader 
          config={unityConfig}
          onLoaded={() => setIsUnityReady(true)}
          onProgress={setLoadingProgress}
        />

        {/* OpenAD Service Ad - Used by Unity */}
        <div id="serviceAdID" className="serviceAd" style={{ visibility: 'hidden' }}>
          <ins data-revive-zoneid="9" data-revive-id="6fced4eee9927b57847cf8dce447ceac"></ins>
        </div>
      </div>
    );
  }

  // Login interface
  return (
    <div className="app-container">
      <div className="content-wrapper">
        <header className="header">
          <h1 className="title">Palminer</h1>
          <p className="subtitle">Gateway to the Web3 World</p>
        </header>

        <main className="main-content">
          <div className="connect-section">
            <ConnectButton />
          </div>

          {/* Mock mode button */}
          {isMockEnabled && !isConnected && (
            <div className="mock-section">
              <button className="mock-btn" onClick={enterMockMode}>
                🧪 Enter Test Mode (No Wallet)
              </button>
            </div>
          )}

          {/* Config load error */}
          {configError && (
            <div className="error-section">
              <p className="error-text">{configError}</p>
            </div>
          )}

          {/* Connected but Unity still loading */}
          {effectiveConnected && !configError && (
            <div className="loading-section">
              <div className="loading-content">
                <p className="loading-text">
                  {!isConfigLoaded ? 'Initializing...' : 'Loading game...'}
                </p>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${isConfigLoaded ? loadingPercentage : 5}%` }}
                  />
                </div>
                <span className="progress-text">
                  {isConfigLoaded ? `${loadingPercentage}%` : 'Initializing...'}
                </span>
              </div>

              {/* Start loading Unity when config is ready (hidden) */}
              {isConfigLoaded && unityConfig && !isUnityReady && (
                <div style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
                  <UnityGameLoader
                    config={unityConfig}
                    onLoaded={() => setIsUnityReady(true)}
                    onProgress={setLoadingProgress}
                  />
                </div>
              )}
            </div>
          )}

          {/* Preload progress when not connected */}
          {!effectiveConnected && isConfigLoaded && loadingProgress > 0 && loadingProgress < 1 && (
            <div className="preload-indicator">
              <span>Preloading game assets: {loadingPercentage}%</span>
            </div>
          )}

          {!effectiveConnected && !configError && (
            <div className="wallet-hint">
              <p>Connect wallet to start the game</p>
            </div>
          )}
        </main>

        <footer className="footer">
          <p>Powered by RainbowKit & Wagmi</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
