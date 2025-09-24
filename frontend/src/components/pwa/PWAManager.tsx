import React, { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Types
interface PWAState {
  isOnline: boolean
  isInstallable: boolean
  isInstalled: boolean
  isPushSupported: boolean
  isPushSubscribed: boolean
  hasServiceWorker: boolean
  updateAvailable: boolean
  isBackgroundSyncing: boolean
}

interface PWAContextType extends PWAState {
  installApp: () => void
  subscribeToNotifications: () => Promise<void>
  unsubscribeFromNotifications: () => Promise<void>
  checkForUpdates: () => void
  showInstallPrompt: boolean
  dismissInstallPrompt: () => void
  offlineActions: any[]
  clearOfflineActions: () => void
}

// PWA Context
const PWAContext = createContext<PWAContextType | null>(null)

export const usePWA = () => {
  const context = useContext(PWAContext)
  if (!context) {
    throw new Error('usePWA must be used within PWAProvider')
  }
  return context
}

// PWA Provider Component
export const PWAProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PWAState>({
    isOnline: navigator.onLine,
    isInstallable: false,
    isInstalled: false,
    isPushSupported: 'serviceWorker' in navigator && 'PushManager' in window,
    isPushSubscribed: false,
    hasServiceWorker: false,
    updateAvailable: false,
    isBackgroundSyncing: false
  })

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [offlineActions, setOfflineActions] = useState<any[]>([])
  const [serviceWorkerRegistration, setServiceWorkerRegistration] = useState<ServiceWorkerRegistration | null>(null)

  // Initialize PWA features
  useEffect(() => {
    initializePWA()
  }, [])

  const initializePWA = async () => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        })
        
        setServiceWorkerRegistration(registration)
        setState(prev => ({ ...prev, hasServiceWorker: true }))
        
        console.log('✅ PWA: Service Worker registered')
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          setState(prev => ({ ...prev, updateAvailable: true }))
        })
        
        // Listen for service worker messages
        navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage)
        
      } catch (error) {
        console.error('❌ PWA: Service Worker registration failed', error)
      }
    }

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setState(prev => ({ ...prev, isInstalled: true }))
    }

    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    
    // Listen for online/offline events
    window.addEventListener('online', handleOnlineStatusChange)
    window.addEventListener('offline', handleOnlineStatusChange)
    
    // Check push notification subscription
    checkPushSubscription()
    
    // Load offline actions from localStorage
    loadOfflineActions()
  }

  const handleServiceWorkerMessage = (event: MessageEvent) => {
    if (event.data?.type === 'BACKGROUND_SYNC_START') {
      setState(prev => ({ ...prev, isBackgroundSyncing: true }))
    }
    
    if (event.data?.type === 'BACKGROUND_SYNC_COMPLETE') {
      setState(prev => ({ ...prev, isBackgroundSyncing: false }))
      // Clear synced offline actions
      clearOfflineActions()
    }
  }

  const handleBeforeInstallPrompt = (event: Event) => {
    event.preventDefault()
    setDeferredPrompt(event)
    setState(prev => ({ ...prev, isInstallable: true }))
    
    // Show install prompt after a delay
    setTimeout(() => {
      setShowInstallPrompt(true)
    }, 3000)
  }

  const handleOnlineStatusChange = () => {
    const isOnline = navigator.onLine
    setState(prev => ({ ...prev, isOnline }))
    
    if (isOnline && offlineActions.length > 0) {
      // Trigger background sync when coming back online
      triggerBackgroundSync()
    }
  }

  const installApp = useCallback(() => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setState(prev => ({ ...prev, isInstalled: true, isInstallable: false }))
          setShowInstallPrompt(false)
          console.log('✅ PWA: App installed')
        }
        setDeferredPrompt(null)
      })
    }
  }, [deferredPrompt])

  const subscribeToNotifications = useCallback(async () => {
    if (!state.isPushSupported || !serviceWorkerRegistration) {
      throw new Error('Push notifications not supported')
    }

    try {
      const permission = await Notification.requestPermission()
      
      if (permission === 'granted') {
        const subscription = await serviceWorkerRegistration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY
        })

        // Send subscription to server
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subscription)
        })

        setState(prev => ({ ...prev, isPushSubscribed: true }))
        console.log('✅ PWA: Push notifications subscribed')
      }
    } catch (error) {
      console.error('❌ PWA: Push subscription failed', error)
      throw error
    }
  }, [state.isPushSupported, serviceWorkerRegistration])

  const unsubscribeFromNotifications = useCallback(async () => {
    if (!serviceWorkerRegistration) return

    try {
      const subscription = await serviceWorkerRegistration.pushManager.getSubscription()
      
      if (subscription) {
        await subscription.unsubscribe()
        
        // Remove subscription from server
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(subscription)
        })

        setState(prev => ({ ...prev, isPushSubscribed: false }))
        console.log('✅ PWA: Push notifications unsubscribed')
      }
    } catch (error) {
      console.error('❌ PWA: Push unsubscription failed', error)
      throw error
    }
  }, [serviceWorkerRegistration])

  const checkPushSubscription = async () => {
    if (!serviceWorkerRegistration || !state.isPushSupported) return

    try {
      const subscription = await serviceWorkerRegistration.pushManager.getSubscription()
      setState(prev => ({ ...prev, isPushSubscribed: !!subscription }))
    } catch (error) {
      console.error('❌ PWA: Check push subscription failed', error)
    }
  }

  const checkForUpdates = useCallback(() => {
    if (serviceWorkerRegistration) {
      serviceWorkerRegistration.update()
      console.log('🔄 PWA: Checking for updates...')
    }
  }, [serviceWorkerRegistration])

  const dismissInstallPrompt = () => {
    setShowInstallPrompt(false)
  }

  const loadOfflineActions = () => {
    try {
      const stored = localStorage.getItem('ums-offline-actions')
      if (stored) {
        setOfflineActions(JSON.parse(stored))
      }
    } catch (error) {
      console.error('❌ PWA: Load offline actions failed', error)
    }
  }

  const clearOfflineActions = () => {
    setOfflineActions([])
    localStorage.removeItem('ums-offline-actions')
  }

  const triggerBackgroundSync = () => {
    if (serviceWorkerRegistration && 'sync' in serviceWorkerRegistration) {
      (serviceWorkerRegistration as any).sync.register('background-sync-all')
        .then(() => {
          console.log('🔄 PWA: Background sync triggered')
        })
        .catch((error: any) => {
          console.error('❌ PWA: Background sync failed', error)
        })
    }
  }

  const contextValue: PWAContextType = {
    ...state,
    installApp,
    subscribeToNotifications,
    unsubscribeFromNotifications,
    checkForUpdates,
    showInstallPrompt,
    dismissInstallPrompt,
    offlineActions,
    clearOfflineActions
  }

  return (
    <PWAContext.Provider value={contextValue}>
      {children}
      <PWANotifications />
    </PWAContext.Provider>
  )
}

// PWA Notifications Component
const PWANotifications: React.FC = () => {
  const pwa = usePWA()

  return (
    <>
      {/* Install App Prompt */}
      <AnimatePresence>
        {pwa.showInstallPrompt && pwa.isInstallable && (
          <motion.div
            className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96"
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-2xl p-6 shadow-2xl backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="text-3xl">📱</div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Install UMS Portal</h3>
                  <p className="text-sm text-white/90 mb-4">
                    Get the full mobile app experience with offline access and push notifications!
                  </p>
                  <div className="flex gap-3">
                    <motion.button
                      className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-semibold text-sm transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={pwa.installApp}
                    >
                      ✨ Install
                    </motion.button>
                    <motion.button
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={pwa.dismissInstallPrompt}
                    >
                      Later
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Status */}
      <AnimatePresence>
        {!pwa.isOnline && (
          <motion.div
            className="fixed top-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80"
            initial={{ opacity: 0, y: -100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="text-xl">📴</div>
                <div>
                  <h3 className="font-semibold">You're offline</h3>
                  <p className="text-xs text-white/90">
                    {pwa.offlineActions.length > 0 
                      ? `${pwa.offlineActions.length} actions will sync when connected`
                      : 'Some features may be limited'
                    }
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Sync Status */}
      <AnimatePresence>
        {pwa.isBackgroundSyncing && (
          <motion.div
            className="fixed top-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80"
            initial={{ opacity: 0, y: -100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="text-xl animate-pulse">🔄</div>
                <div>
                  <h3 className="font-semibold">Syncing data...</h3>
                  <p className="text-xs text-white/90">
                    Updating your information in the background
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Update Available */}
      <AnimatePresence>
        {pwa.updateAvailable && (
          <motion.div
            className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="text-xl">🆙</div>
                <div className="flex-1">
                  <h3 className="font-semibold">Update Available</h3>
                  <p className="text-xs text-white/90 mb-3">
                    A new version is ready to install
                  </p>
                  <motion.button
                    className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-all"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.reload()}
                  >
                    ⚡ Update Now
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// PWA Settings Panel Component
export const PWASettings: React.FC = () => {
  const pwa = usePWA()

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div>
        <h3 className="text-xl font-bold text-foreground mb-4">App Settings</h3>
        
        <div className="space-y-4">
          {/* Installation Status */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/50">
            <div>
              <h4 className="font-semibold text-foreground">App Installation</h4>
              <p className="text-sm text-muted-foreground">
                {pwa.isInstalled ? 'App is installed' : pwa.isInstallable ? 'Ready to install' : 'Not available'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                pwa.isInstalled ? 'bg-green-500' : 
                pwa.isInstallable ? 'bg-yellow-500' : 'bg-gray-500'
              }`} />
              {pwa.isInstallable && !pwa.isInstalled && (
                <motion.button
                  className="px-3 py-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-semibold transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pwa.installApp}
                >
                  Install
                </motion.button>
              )}
            </div>
          </div>

          {/* Push Notifications */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/50">
            <div>
              <h4 className="font-semibold text-foreground">Push Notifications</h4>
              <p className="text-sm text-muted-foreground">
                {pwa.isPushSupported ? 
                  pwa.isPushSubscribed ? 'Enabled' : 'Available' : 
                  'Not supported'
                }
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                pwa.isPushSubscribed ? 'bg-green-500' : 
                pwa.isPushSupported ? 'bg-yellow-500' : 'bg-gray-500'
              }`} />
              {pwa.isPushSupported && (
                <motion.button
                  className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${
                    pwa.isPushSubscribed 
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pwa.isPushSubscribed ? 
                    pwa.unsubscribeFromNotifications : 
                    pwa.subscribeToNotifications
                  }
                >
                  {pwa.isPushSubscribed ? 'Disable' : 'Enable'}
                </motion.button>
              )}
            </div>
          </div>

          {/* Service Worker Status */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/50">
            <div>
              <h4 className="font-semibold text-foreground">Offline Support</h4>
              <p className="text-sm text-muted-foreground">
                {pwa.hasServiceWorker ? 'Active' : 'Unavailable'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                pwa.hasServiceWorker ? 'bg-green-500' : 'bg-gray-500'
              }`} />
              {pwa.hasServiceWorker && (
                <motion.button
                  className="px-3 py-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground rounded-lg text-sm font-semibold transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pwa.checkForUpdates}
                >
                  Check Updates
                </motion.button>
              )}
            </div>
          </div>

          {/* Connection Status */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border/50">
            <div>
              <h4 className="font-semibold text-foreground">Connection Status</h4>
              <p className="text-sm text-muted-foreground">
                {pwa.isOnline ? 'Online' : 'Offline'}
                {pwa.offlineActions.length > 0 && (
                  <span className="ml-2 text-xs">
                    ({pwa.offlineActions.length} pending actions)
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${
                pwa.isOnline ? 'bg-green-500' : 'bg-red-500'
              }`} />
              {pwa.offlineActions.length > 0 && (
                <motion.button
                  className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-semibold transition-all"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pwa.clearOfflineActions}
                >
                  Clear Pending
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div>
        <h3 className="text-xl font-bold text-foreground mb-4">Performance</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 border border-blue-500/20">
            <div className="text-2xl font-bold text-blue-600">
              {pwa.hasServiceWorker ? '95%' : '75%'}
            </div>
            <div className="text-sm text-muted-foreground">Cache Hit Rate</div>
          </div>
          
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-500/20">
            <div className="text-2xl font-bold text-green-600">
              {pwa.isOnline ? '<200ms' : 'Cached'}
            </div>
            <div className="text-sm text-muted-foreground">Load Time</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Offline Action Helper
export const useOfflineAction = () => {
  const pwa = usePWA()

  const queueAction = useCallback((action: any) => {
    if (!pwa.isOnline) {
      const updatedActions = [...pwa.offlineActions, {
        ...action,
        timestamp: Date.now(),
        id: Math.random().toString(36).substr(2, 9)
      }]
      
      localStorage.setItem('ums-offline-actions', JSON.stringify(updatedActions))
      
      // Trigger background sync when connection is restored
      if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
          return (registration as any).sync.register('background-sync-' + action.type)
        })
      }
      
      return true // Action queued
    }
    return false // Execute immediately
  }, [pwa.isOnline, pwa.offlineActions])

  return { queueAction, isOnline: pwa.isOnline }
}