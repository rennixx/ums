'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { UniversityLogo } from '@/components/branding/UniversityLogo'

interface NavigationItem {
  label: string
  href: string
  icon?: React.ReactNode
  badge?: string | number
  children?: NavigationItem[]
  isActive?: boolean
  subtitle?: string
}

interface SidebarProps {
  items: NavigationItem[]
  className?: string
  collapsed?: boolean
  onItemClick?: (item: NavigationItem) => void
  onToggleCollapse?: () => void
}

const Sidebar: React.FC<SidebarProps> = ({
  items,
  className,
  collapsed = false,
  onItemClick,
  onToggleCollapse,
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  // Track parents that user explicitly collapsed even if a child is active
  const [suppressedAutoExpand, setSuppressedAutoExpand] = useState<Set<string>>(new Set())
  // Guard to avoid auto-expand immediately after a user toggles a parent
  const userToggledRef = useRef(false)
  const lastToggledLabelRef = useRef<string | null>(null)

  const equalSets = (a: Set<string>, b: Set<string>) => {
    if (a === b) return true
    if (a.size !== b.size) return false
    for (const v of a) if (!b.has(v)) return false
    return true
  }

  // Find parents that have any active descendant so we can (optionally) auto-expand them
  const getActiveParents = (list: NavigationItem[]): Set<string> => {
    const activeParents = new Set<string>()
    const visit = (node: NavigationItem): boolean => {
      let active = !!node.isActive
      if (node.children && node.children.length > 0) {
        let childActive = false
        for (const c of node.children) {
          childActive = visit(c) || childActive
        }
        if (childActive) {
          activeParents.add(node.label)
        }
        active = active || childActive
      }
      return active
    }
    for (const n of list) visit(n)
    return activeParents
  }

  const activeParents = useMemo(() => getActiveParents(items), [items])

  // Auto-expand parents with active children, but respect user-collapsed state
  useEffect(() => {
    if (collapsed) return
    // Skip one cycle if user just toggled, to respect their intent
    if (userToggledRef.current) return

    setExpandedItems(prev => {
      const next = new Set(prev)
      activeParents.forEach(label => {
        if (!suppressedAutoExpand.has(label)) next.add(label)
      })
      return equalSets(next, prev) ? prev : next
    })

    // Clear suppression for parents that are no longer active
    setSuppressedAutoExpand(prev => {
      const filtered = new Set<string>()
      prev.forEach(label => {
        if (activeParents.has(label)) filtered.add(label)
      })
      return equalSets(filtered, prev) ? prev : filtered
    })
  }, [activeParents, collapsed, suppressedAutoExpand])

  // Reset the user-toggle guard after state updates settle
  useEffect(() => {
    if (userToggledRef.current) {
      userToggledRef.current = false
      lastToggledLabelRef.current = null
    }
  }, [expandedItems, suppressedAutoExpand])

  // toggleExpanded removed; expansion is handled inline to track suppression state

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expandedItems.has(item.label)
    const isChild = level > 0
    // In expanded mode, indentation is handled by the submenu rail; keep only minimal padding when collapsed
    const paddingLeft = collapsed ? 'pl-2' : ''

    return (
      <motion.div
        key={item.label}
        layout
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: level * 0.1 }}
        className="relative"
      >
        <motion.button
          className={cn(
            'w-full flex items-center text-left transition-all duration-300 group relative overflow-visible',
            item.isActive ? 'z-10' : '',
            // Subtle hierarchy: children are a bit tighter and with smaller radius
            isChild ? 'rounded-lg' : 'rounded-xl',
            collapsed ? 'gap-0 px-2 py-3 justify-center' : (isChild ? 'gap-3 px-4 py-2.5 mr-2' : 'gap-3 px-4 py-3'),
            paddingLeft,
            item.isActive
              ? 'text-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-accent/50',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
            'backdrop-blur-sm font-medium'
          )}
          onClick={() => {
            if (collapsed) {
              // In collapsed mode, always navigate (don't expand children)
              onItemClick?.(item)
            } else {
              // In expanded mode, handle children expansion or navigation
              if (hasChildren) {
                userToggledRef.current = true
                lastToggledLabelRef.current = item.label
                if (isExpanded) {
                  // User collapsing
                  setSuppressedAutoExpand(prev => new Set(prev).add(item.label))
                  setExpandedItems(prev => {
                    const next = new Set(prev)
                    next.delete(item.label)
                    return next
                  })
                } else {
                  // User expanding
                  setExpandedItems(prev => new Set(prev).add(item.label))
                  setSuppressedAutoExpand(prev => {
                    const next = new Set(prev)
                    next.delete(item.label)
                    return next
                  })
                }
              } else {
                onItemClick?.(item)
              }
            }
          }}
          whileHover={!item.isActive ? { x: collapsed ? 0 : 4, scale: 1.02 } : { x: collapsed ? 0 : 2 }}
          whileTap={{ scale: 0.98 }}
          title={collapsed ? (item.subtitle ? `${item.label} — ${item.subtitle}` : item.label) : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-current={item.isActive ? 'page' : undefined}
        >
          {/* Background gradient effect (for hover only, stays beneath selection) */}
          <motion.div
            className="absolute inset-0 bg-muted/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg pointer-events-none z-0"
            initial={false}
          />

          {/* Soft selection background instead of border ring/indicator */}
          <AnimatePresence>
            {item.isActive && (
              <motion.div
                layoutId="activeSelection"
                className={cn(
                  'absolute bg-muted/60 shadow-sm pointer-events-none z-[5]',
                  isChild ? 'inset-1 rounded-r-2xl rounded-l-lg' : 'inset-1 rounded-r-3xl rounded-l-xl'
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </AnimatePresence>

          {/* Icon */}
          {item.icon && (
            <motion.div
              className={cn(
                'flex-shrink-0 flex items-center justify-center',
                collapsed ? 'w-6 h-6' : 'w-5 h-5'
              )}
              animate={{
                rotate: hasChildren && isExpanded && !collapsed ? 90 : 0,
                scale: item.isActive ? 1.1 : 1,
              }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              {item.icon}
            </motion.div>
          )}

          {/* Label */}
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                className="flex-1 relative z-10 min-w-0"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={cn('font-medium truncate', isChild ? 'text-sm' : 'text-[0.95rem]')}>{item.label}</div>
                {item.subtitle && (
                  <div className="text-xs text-muted-foreground/80 truncate mt-0.5">{item.subtitle}</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Badge */}
          {item.badge && !collapsed && (
            <motion.span
              className="px-2 py-1 text-xs font-semibold bg-muted text-foreground rounded-full flex-shrink-0"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              {item.badge}
            </motion.span>
          )}

          {/* Expand arrow */}
          {hasChildren && !collapsed && (
            <motion.div
              className="w-4 h-4 text-muted-foreground group-hover:text-foreground flex-shrink-0"
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </motion.div>
          )}

          {/* (No border ring/left indicator; selection background above handles active visuals) */}
        </motion.button>

        {/* Submenu */}
        <AnimatePresence>
          {hasChildren && isExpanded && !collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              {/* Submenu rail adds clear hierarchy without bullets */}
              <div className="mt-2 space-y-2 pl-3 pr-2 ml-2 border-l border-border/30">
                {item.children?.map(child => renderNavigationItem(child, level + 1))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    )
  }

  return (
    <motion.div
      className={cn(
        'h-full bg-card/90 backdrop-blur-xl border-r border-border/50 transition-all duration-300 overflow-visible shadow-2xl',
        collapsed ? 'w-16' : 'w-72',
        className
      )}
      layout
    >
      {/* Logo Section */}
      <div className={cn(
        'border-b border-border/30 transition-all duration-300 bg-gradient-to-r from-transparent to-accent/5',
        collapsed ? 'px-2 py-3' : 'px-6 py-6'
      )}>
        <div className={cn(
          'flex items-center transition-all duration-300',
          collapsed ? 'flex-col gap-2' : 'justify-between'
        )}>
          <UniversityLogo
            collapsed={collapsed}
            universityName="University"
            subtitle="Management System"
          />

          {/* Collapse Toggle Button */}
          {onToggleCollapse && (
            <motion.button
              onClick={onToggleCollapse}
              className={cn(
                'p-2 rounded-lg hover:bg-accent/50 transition-colors flex-shrink-0',
                collapsed ? 'w-8 h-8 p-1' : 'p-2'
              )}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <motion.div
                animate={{ rotate: collapsed ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'text-muted-foreground flex items-center justify-center',
                  collapsed ? 'w-4 h-4' : 'w-4 h-4'
                )}
              >
                <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.div>
            </motion.button>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <div className={cn(
        'space-y-1 flex-1 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border/50 pr-2',
        collapsed ? 'p-2' : 'p-4 pr-3'
      )}>
        <div className="space-y-1">
          {items.map(item => renderNavigationItem(item))}
        </div>
      </div>

      {/* Bottom Section - User Profile/Settings */}
      <div className={cn(
        'border-t border-border/30 transition-all duration-300 bg-gradient-to-r from-transparent to-accent/5',
        collapsed ? 'px-2 py-3' : 'px-4 py-4'
      )}>
        <motion.div
          className={cn(
            'flex items-center gap-3 p-3 rounded-xl hover:bg-accent/50 transition-colors cursor-pointer',
            collapsed ? 'flex-col gap-2 p-2' : 'flex-row gap-3 p-3'
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className={cn(
            'bg-gradient-to-br from-muted to-muted-foreground rounded-full flex items-center justify-center text-background font-semibold',
            collapsed ? 'w-8 h-8 text-sm' : 'w-8 h-8 text-sm'
          )}>
            A
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col overflow-hidden min-w-0"
              >
                <span className="text-sm font-medium truncate">Administrator</span>
                <span className="text-xs text-muted-foreground truncate">admin@university.edu</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  )
}

export { Sidebar, type NavigationItem }