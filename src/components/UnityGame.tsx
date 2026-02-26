import { useEffect, useMemo } from 'react';
import { Unity, useUnityContext } from 'react-unity-webgl';
import type { UnityConfig } from '../unity';

interface UnityGameProps {
  walletAddress: string | undefined;
  isVisible: boolean;
  config: UnityConfig;
}

export function UnityGame({ walletAddress, isVisible, config }: UnityGameProps) {
  const {
    unityProvider,
    loadingProgression,
    isLoaded,
  } = useUnityContext(config);

  // Inject wallet address into window.address
  useEffect(() => {
    if (walletAddress) {
      window.address = walletAddress;
      console.log('[Unity Bridge] Wallet address injected:', walletAddress);
    } else {
      window.address = undefined;
    }
  }, [walletAddress]);

  // Log when Unity has finished loading
  useEffect(() => {
    if (isLoaded) {
      console.log('[Unity] Game loaded successfully');
    }
  }, [isLoaded]);

  const loadingPercentage = useMemo(() => Math.round(loadingProgression * 100), [loadingProgression]);

  return (
    <div className={`unity-container ${isVisible ? 'visible' : 'hidden'}`}>
      {/* Loading progress */}
      {!isLoaded && (
        <div className="unity-loading">
          <div className="unity-loading-content">
            <h2>Loading Game...</h2>
            <div className="unity-progress-bar">
              <div 
                className="unity-progress-fill" 
                style={{ width: `${loadingPercentage}%` }}
              />
            </div>
            <span className="unity-progress-text">{loadingPercentage}%</span>
          </div>
        </div>
      )}

      {/* Unity Canvas */}
      <Unity
        unityProvider={unityProvider}
        className="unity-canvas"
        style={{
          width: '100%',
          height: '100%',
          visibility: isLoaded ? 'visible' : 'hidden',
        }}
      />
    </div>
  );
}
