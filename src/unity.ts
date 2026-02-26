/**
 * Unity WebGL dynamic config
 *
 * Unity build output is in public/unity/Build/
 * Config file: public/unity/Build/config.json
 *
 * After each Unity build, only update the filenames in config.json.
 * No need to rebuild the React project.
 *
 * Supports deployment to any subdirectory (using relative paths).
 */

// Get the base path of the current page
function getBasePath(): string {
  // Get the directory part of the current page URL
  const path = window.location.pathname;
  // Remove the trailing filename (e.g. index.html)
  const basePath = path.substring(0, path.lastIndexOf('/') + 1);
  return basePath;
}

// Relative path to Unity config file
const CONFIG_PATH = 'unity/Build/config.json';

// Unity config type
export interface UnityConfig {
  loaderUrl: string;
  dataUrl: string;
  frameworkUrl: string;
  codeUrl: string;
  streamingAssetsUrl?: string;
}

// Default empty config (for initialization)
export const emptyUnityConfig: UnityConfig = {
  loaderUrl: '',
  dataUrl: '',
  frameworkUrl: '',
  codeUrl: '',
};

// Convert relative path to full URL
function resolveUrl(relativePath: string, basePath: string): string {
  // If already absolute, return as-is
  if (relativePath.startsWith('/') || relativePath.startsWith('http')) {
    return relativePath;
  }
  return basePath + relativePath;
}

// Load Unity config
export async function loadUnityConfig(): Promise<UnityConfig> {
  const basePath = getBasePath();
  const configUrl = basePath + CONFIG_PATH;
  
  console.log('[Unity] Base path:', basePath);
  console.log('[Unity] Loading config from:', configUrl);
  
  try {
    const response = await fetch(configUrl, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to load config: ${response.status}`);
    }
    const config = await response.json();
    
    // Convert relative paths to full URLs
    const resolvedConfig: UnityConfig = {
      loaderUrl: resolveUrl(config.loaderUrl, basePath),
      dataUrl: resolveUrl(config.dataUrl, basePath),
      frameworkUrl: resolveUrl(config.frameworkUrl, basePath),
      codeUrl: resolveUrl(config.codeUrl, basePath),
      streamingAssetsUrl: config.streamingAssetsUrl 
        ? resolveUrl(config.streamingAssetsUrl, basePath)
        : undefined,
    };
    
    console.log('[Unity] Config loaded:', resolvedConfig);
    return resolvedConfig;
  } catch (error) {
    console.error('[Unity] Failed to load config:', error);
    throw error;
  }
}

// Extend Window interface to declare address property
declare global {
  interface Window {
    address: string | undefined;
  }
}
