// Development utility for resetting app data
// This file is automatically loaded in development mode

declare global {
  interface Window {
    resetApp: () => void;
  }
}

if (process.env.NODE_ENV === 'development') {
  window.resetApp = () => {
    console.log('🔄 Resetting app data...');
    localStorage.clear();
    console.log('✅ LocalStorage cleared');
    window.location.reload();
  };
  
  console.log('🛠️ Development utilities loaded:');
  console.log('  Type resetApp() in console to clear localStorage and reload');
}
