// PWA Service Worker
const CACHE_NAME = 'ums-student-portal-v1'
const STATIC_CACHE = 'ums-static-v1'
const DYNAMIC_CACHE = 'ums-dynamic-v1'

// Cache strategies
const STATIC_FILES = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
  '/assets/css/app.css',
  '/assets/js/app.js'
]

const API_CACHE_PATTERNS = [
  /^https:\/\/api\.university\.edu\/students/,
  /^https:\/\/api\.university\.edu\/courses/,
  /^https:\/\/api\.university\.edu\/grades/,
  /^https:\/\/api\.university\.edu\/financial/
]

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('🔧 Service Worker: Installing...')
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('📦 Service Worker: Caching static assets')
        return cache.addAll(STATIC_FILES)
      })
      .then(() => {
        console.log('✅ Service Worker: Static assets cached')
        return self.skipWaiting()
      })
      .catch((error) => {
        console.error('❌ Service Worker: Cache failed', error)
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('🎯 Service Worker: Activating...')
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('🗑️ Service Worker: Deleting old cache', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      })
      .then(() => {
        console.log('✅ Service Worker: Activated')
        return self.clients.claim()
      })
  )
})

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful navigation responses
          const responseClone = response.clone()
          caches.open(DYNAMIC_CACHE)
            .then((cache) => cache.put(request, responseClone))
          return response
        })
        .catch(() => {
          // Serve cached page or offline fallback
          return caches.match(request)
            .then((cachedResponse) => {
              return cachedResponse || caches.match('/offline.html')
            })
        })
    )
    return
  }

  // Handle API requests with cache-first strategy for critical data
  if (API_CACHE_PATTERNS.some(pattern => pattern.test(request.url))) {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            // Serve from cache immediately
            fetch(request)
              .then((response) => {
                // Update cache in background
                if (response.ok) {
                  const responseClone = response.clone()
                  caches.open(DYNAMIC_CACHE)
                    .then((cache) => cache.put(request, responseClone))
                }
              })
              .catch(() => {}) // Silent fail for background updates
            return cachedResponse
          }

          // If not in cache, fetch and cache
          return fetch(request)
            .then((response) => {
              if (response.ok) {
                const responseClone = response.clone()
                caches.open(DYNAMIC_CACHE)
                  .then((cache) => cache.put(request, responseClone))
              }
              return response
            })
            .catch(() => {
              // Return offline indicator for failed API calls
              return new Response(
                JSON.stringify({
                  error: 'Offline',
                  message: 'No internet connection'
                }),
                {
                  status: 503,
                  statusText: 'Service Unavailable',
                  headers: { 'Content-Type': 'application/json' }
                }
              )
            })
        })
    )
    return
  }

  // Handle static assets with cache-first strategy
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/images/')) {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          return cachedResponse || fetch(request)
            .then((response) => {
              if (response.ok) {
                const responseClone = response.clone()
                caches.open(STATIC_CACHE)
                  .then((cache) => cache.put(request, responseClone))
              }
              return response
            })
        })
    )
    return
  }

  // Default: network-first strategy
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache successful responses
        if (response.ok && request.method === 'GET') {
          const responseClone = response.clone()
          caches.open(DYNAMIC_CACHE)
            .then((cache) => cache.put(request, responseClone))
        }
        return response
      })
      .catch(() => {
        // Serve from cache if network fails
        return caches.match(request)
      })
  )
})

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('🔄 Service Worker: Background sync triggered', event.tag)
  
  if (event.tag === 'background-sync-enrollments') {
    event.waitUntil(syncEnrollments())
  }
  
  if (event.tag === 'background-sync-profile') {
    event.waitUntil(syncProfileUpdates())
  }
  
  if (event.tag === 'background-sync-documents') {
    event.waitUntil(syncDocumentUploads())
  }
})

// Push notifications
self.addEventListener('push', (event) => {
  console.log('🔔 Service Worker: Push notification received')
  
  const data = event.data ? event.data.json() : {}
  const options = {
    body: data.body || 'You have a new notification',
    icon: '/assets/icons/icon-192x192.png',
    badge: '/assets/icons/badge-72x72.png',
    tag: data.tag || 'default',
    renotify: true,
    requireInteraction: data.requireInteraction || false,
    actions: [
      {
        action: 'view',
        title: 'View',
        icon: '/assets/icons/view-icon.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/assets/icons/dismiss-icon.png'
      }
    ],
    data: {
      url: data.url || '/',
      timestamp: Date.now()
    }
  }
  
  event.waitUntil(
    self.registration.showNotification(
      data.title || 'UMS Student Portal',
      options
    )
  )
})

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Service Worker: Notification clicked', event.action)
  
  event.notification.close()
  
  if (event.action === 'dismiss') {
    return
  }
  
  const url = event.notification.data?.url || '/'
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then((clientList) => {
        // Check if app is already open
        for (const client of clientList) {
          if (client.url === url && 'focus' in client) {
            return client.focus()
          }
        }
        
        // Open new window if app isn't open
        if (clients.openWindow) {
          return clients.openWindow(url)
        }
      })
  )
})

// Helper functions for background sync
async function syncEnrollments() {
  try {
    const pendingEnrollments = await getStoredData('pending-enrollments')
    if (pendingEnrollments.length > 0) {
      for (const enrollment of pendingEnrollments) {
        await fetch('/api/enrollments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(enrollment)
        })
      }
      await clearStoredData('pending-enrollments')
      console.log('✅ Background sync: Enrollments synced')
    }
  } catch (error) {
    console.error('❌ Background sync: Enrollment sync failed', error)
  }
}

async function syncProfileUpdates() {
  try {
    const pendingUpdates = await getStoredData('pending-profile-updates')
    if (pendingUpdates.length > 0) {
      for (const update of pendingUpdates) {
        await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(update)
        })
      }
      await clearStoredData('pending-profile-updates')
      console.log('✅ Background sync: Profile updates synced')
    }
  } catch (error) {
    console.error('❌ Background sync: Profile sync failed', error)
  }
}

async function syncDocumentUploads() {
  try {
    const pendingUploads = await getStoredData('pending-document-uploads')
    if (pendingUploads.length > 0) {
      for (const upload of pendingUploads) {
        const formData = new FormData()
        formData.append('file', upload.file)
        formData.append('metadata', JSON.stringify(upload.metadata))
        
        await fetch('/api/documents/upload', {
          method: 'POST',
          body: formData
        })
      }
      await clearStoredData('pending-document-uploads')
      console.log('✅ Background sync: Document uploads synced')
    }
  } catch (error) {
    console.error('❌ Background sync: Document sync failed', error)
  }
}

// IndexedDB helpers for offline storage
async function getStoredData(storeName) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('UMSOfflineDB', 1)
    
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      const getAllRequest = store.getAll()
      
      getAllRequest.onsuccess = () => {
        resolve(getAllRequest.result)
      }
      
      getAllRequest.onerror = () => {
        reject(getAllRequest.error)
      }
    }
    
    request.onerror = () => {
      reject(request.error)
    }
  })
}

async function clearStoredData(storeName) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('UMSOfflineDB', 1)
    
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      const clearRequest = store.clear()
      
      clearRequest.onsuccess = () => {
        resolve()
      }
      
      clearRequest.onerror = () => {
        reject(clearRequest.error)
      }
    }
    
    request.onerror = () => {
      reject(request.error)
    }
  })
}

// Performance optimization - preload critical resources
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRELOAD_RESOURCES') {
    const resources = event.data.resources || []
    
    Promise.all(
      resources.map(url => fetch(url).then(response => {
        if (response.ok) {
          return caches.open(DYNAMIC_CACHE)
            .then(cache => cache.put(url, response))
        }
      }))
    ).then(() => {
      console.log('✅ Service Worker: Critical resources preloaded')
    }).catch(error => {
      console.error('❌ Service Worker: Preload failed', error)
    })
  }
})

console.log('🚀 Service Worker: Loaded and ready')