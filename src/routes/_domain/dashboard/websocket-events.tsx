// import { createFileRoute } from '@tanstack/react-router'
// import { useState, useEffect, useRef } from 'react'
// import { PageHeader } from '@/components/ui/page-header'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { ScrollArea } from '@/components/ui/scroll-area'
// import {
//   Radio,
//   Wifi,
//   WifiOff,
//   Activity,
//   Send,
//   RefreshCw,
//   Zap,
//   Bell,
//   Megaphone,
//   CheckCircle2,
//   AlertCircle,
//   Trash2,
//   Copy,
//   Check,
//   Clock,
//   ArrowDownCircle,
//   ArrowUpCircle,
//   Users,
//   Search,
//   Sparkles,
// } from 'lucide-react'
// import { toast } from 'sonner'
// import { apiClient } from '@/api/client'

// export const Route = createFileRoute('/_domain/super-admin/websocket-events')({
//   component: WebSocketEventsPage,
// })

// interface WsEventItem {
//   id: string
//   direction: 'inbound' | 'outbound'
//   event: string
//   data: any
//   timestamp: string
//   latencyMs?: number
// }

// function getDefaultWsUrl() {
//   const host = typeof window !== 'undefined' ? window.location.hostname || 'localhost' : 'localhost'
//   return `ws://${host}:3001/ws`
// }

// function WebSocketEventsPage() {
//   const [wsUrl, setWsUrl] = useState<string>(getDefaultWsUrl())
//   const [connectionStatus, setConnectionStatus] = useState<'CONNECTED' | 'CONNECTING' | 'DISCONNECTED'>('DISCONNECTED')
//   const [events, setEvents] = useState<WsEventItem[]>([])
//   const [activeClients, setActiveClients] = useState<number>(0)
//   const [latency, setLatency] = useState<number | null>(null)
//   const [copiedId, setCopiedId] = useState<string | null>(null)
//   const [searchFilter, setSearchFilter] = useState<string>('')
//   const [eventCategoryFilter, setEventCategoryFilter] = useState<string>('all')
//   const [autoScroll, setAutoScroll] = useState<boolean>(true)
//   const [uptimeSeconds, setUptimeSeconds] = useState<number>(0)

//   // Custom event trigger form
//   const [customEventName, setCustomEventName] = useState<string>('announcement:broadcast')
//   const [customPayload, setCustomPayload] = useState<string>(
//     JSON.stringify(
//       {
//         title: '🎉 Live WebSocket Event Test',
//         message: 'This is a real-time broadcast event received via WebSocket!',
//         date: new Date().toISOString(),
//         category: 'EVENT',
//       },
//       null,
//       2
//     )
//   )

//   const socketRef = useRef<WebSocket | null>(null)
//   const pingTimestampRef = useRef<number | null>(null)
//   const scrollEndRef = useRef<HTMLDivElement | null>(null)

//   // Uptime timer
//   useEffect(() => {
//     let interval: any
//     if (connectionStatus === 'CONNECTED') {
//       interval = setInterval(() => {
//         setUptimeSeconds((prev) => prev + 1)
//       }, 1000)
//     } else {
//       setUptimeSeconds(0)
//     }
//     return () => clearInterval(interval)
//   }, [connectionStatus])

//   // Auto-scroll when new events arrive
//   useEffect(() => {
//     if (autoScroll && scrollEndRef.current) {
//       scrollEndRef.current.scrollIntoView({ behavior: 'smooth' })
//     }
//   }, [events, autoScroll])

//   const connectWebSocket = () => {
//     if (socketRef.current) {
//       socketRef.current.close()
//     }

//     setConnectionStatus('CONNECTING')
//     toast.info(`Connecting to ${wsUrl}...`)

//     try {
//       const ws = new WebSocket(wsUrl)
//       socketRef.current = ws

//       ws.onopen = () => {
//         setConnectionStatus('CONNECTED')
//         toast.success('Connected to WebSocket server!')
//         // Send initial ping to check roundtrip
//         sendPing(ws)
//       }

//       ws.onmessage = (event) => {
//         try {
//           const parsed = JSON.parse(event.data)
//           const nowStr = new Date().toLocaleTimeString()

//           // Calculate latency if this is a pong
//           let currentLatency: number | undefined = undefined
//           if (parsed.event === 'pong' && pingTimestampRef.current) {
//             currentLatency = Date.now() - pingTimestampRef.current
//             setLatency(currentLatency)
//             pingTimestampRef.current = null
//           }

//           if (parsed.event === 'system:clients_count' && parsed.data?.activeClients !== undefined) {
//             setActiveClients(parsed.data.activeClients)
//           }

//           if (parsed.event === 'system:connected' && parsed.data?.activeClients !== undefined) {
//             setActiveClients(parsed.data.activeClients)
//           }

//           const newEventItem: WsEventItem = {
//             id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
//             direction: 'inbound',
//             event: parsed.event || 'message',
//             data: parsed.data ?? parsed,
//             timestamp: nowStr,
//             latencyMs: currentLatency,
//           }

//           setEvents((prev) => [newEventItem, ...prev].slice(0, 100))
//         } catch {
//           const rawItem: WsEventItem = {
//             id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
//             direction: 'inbound',
//             event: 'raw_message',
//             data: event.data,
//             timestamp: new Date().toLocaleTimeString(),
//           }
//           setEvents((prev) => [rawItem, ...prev].slice(0, 100))
//         }
//       }

//       ws.onclose = () => {
//         setConnectionStatus('DISCONNECTED')
//         toast.warning('WebSocket connection closed.')
//       }

//       ws.onerror = (err) => {
//         console.error('[WebSocket Error]', err)
//         setConnectionStatus('DISCONNECTED')
//         toast.error('WebSocket connection error. Check server status.')
//       }
//     } catch (err: any) {
//       console.error(err)
//       setConnectionStatus('DISCONNECTED')
//       toast.error(`Failed to initialize WebSocket: ${err.message}`)
//     }
//   }

//   const disconnectWebSocket = () => {
//     if (socketRef.current) {
//       socketRef.current.close()
//       socketRef.current = null
//       setConnectionStatus('DISCONNECTED')
//       toast.info('Disconnected from WebSocket.')
//     }
//   }

//   const sendPing = (wsInstance?: WebSocket) => {
//     const ws = wsInstance || socketRef.current
//     if (!ws || ws.readyState !== WebSocket.OPEN) {
//       toast.error('WebSocket is not connected!')
//       return
//     }

//     pingTimestampRef.current = Date.now()
//     const payload = { type: 'ping', timestamp: pingTimestampRef.current }
//     ws.send(JSON.stringify(payload))

//     const newEventItem: WsEventItem = {
//       id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
//       direction: 'outbound',
//       event: 'ping',
//       data: payload,
//       timestamp: new Date().toLocaleTimeString(),
//     }
//     setEvents((prev) => [newEventItem, ...prev].slice(0, 100))
//   }

//   const broadcastCustomEvent = (eventName?: string, payloadObj?: any) => {
//     if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
//       toast.error('WebSocket is not connected! Please connect first.')
//       return
//     }

//     try {
//       const eName = eventName || customEventName.trim()
//       let data = payloadObj
//       if (!data) {
//         data = JSON.parse(customPayload)
//       }

//       const msg = {
//         type: 'test:broadcast',
//         eventName: eName,
//         data,
//         timestamp: Date.now(),
//       }

//       socketRef.current.send(JSON.stringify(msg))

//       const outboundItem: WsEventItem = {
//         id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
//         direction: 'outbound',
//         event: eName,
//         data,
//         timestamp: new Date().toLocaleTimeString(),
//       }
//       setEvents((prev) => [outboundItem, ...prev].slice(0, 100))
//       toast.success(`Broadcasted event '${eName}' to WebSocket!`)
//     } catch (err: any) {
//       toast.error(`Invalid JSON payload: ${err.message}`)
//     }
//   }

//   // Trigger test broadcast via Backend HTTP API
//   const triggerBackendHttpBroadcast = async () => {
//     try {
//       toast.loading('Triggering backend HTTP test broadcast...')
//       const res: any = await apiClient.post('/admin/websocket/test-broadcast', {
//         event: 'announcement:broadcast',
//         message: 'Broadcast triggered via Admin HTTP endpoint',
//         data: {
//           title: '🔥 Live HTTP-Triggered Broadcast Test',
//           description: 'This test verifies the complete Backend -> WebSocket -> Dashboard pipeline.',
//           type: 'EVENT',
//           date: new Date().toISOString(),
//         },
//       })
//       toast.dismiss()
//       toast.success(res?.message || 'Broadcast sent from backend API!')
//     } catch (err: any) {
//       toast.dismiss()
//       toast.error(`Backend broadcast error: ${err.message}`)
//     }
//   }

//   const copyPayload = (id: string, obj: any) => {
//     navigator.clipboard.writeText(typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2))
//     setCopiedId(id)
//     toast.success('Event payload copied to clipboard')
//     setTimeout(() => setCopiedId(null), 2000)
//   }

//   const clearLogs = () => {
//     setEvents([])
//     toast.info('Event logs cleared')
//   }

//   // Auto-connect on mount
//   useEffect(() => {
//     connectWebSocket()
//     return () => {
//       if (socketRef.current) {
//         socketRef.current.close()
//       }
//     }
//   }, [])

//   // Filter events
//   const filteredEvents = events.filter((e) => {
//     if (eventCategoryFilter === 'inbound' && e.direction !== 'inbound') return false
//     if (eventCategoryFilter === 'outbound' && e.direction !== 'outbound') return false
//     if (eventCategoryFilter === 'announcements' && !e.event.toLowerCase().includes('announcement')) return false

//     if (!searchFilter.trim()) return true
//     const s = searchFilter.toLowerCase()
//     return (
//       e.event.toLowerCase().includes(s) ||
//       JSON.stringify(e.data).toLowerCase().includes(s)
//     )
//   })

//   const getEventBadgeColor = (eventName: string, direction: 'inbound' | 'outbound') => {
//     if (direction === 'outbound') return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
//     if (eventName.includes('announcement')) return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
//     if (eventName.includes('pong')) return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
//     if (eventName.includes('system')) return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
//     if (eventName.includes('error')) return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
//     return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
//   }

//   return (
//     <div className="space-y-6 pb-12 text-slate-900 dark:text-slate-50">
//       {/* Page Header */}
//       <PageHeader
//         title="WebSocket Live Events & Broadcast Monitor"
//         description="Monitor real-time WebSocket connections, inspect live incoming broadcast events (Announcements, Exams, Battles), and test event delivery live."
//       >
//         <div className="flex items-center gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => sendPing()}
//             disabled={connectionStatus !== 'CONNECTED'}
//             className="gap-1.5"
//           >
//             <Zap className="h-4 w-4 text-amber-500" /> Ping Server
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={triggerBackendHttpBroadcast}
//             className="gap-1.5 bg-primary/5 hover:bg-primary/10 text-primary border-primary/20"
//           >
//             <Sparkles className="h-4 w-4" /> Trigger Backend HTTP Broadcast
//           </Button>
//         </div>
//       </PageHeader>

//       {/* Connection Control Bar */}
//       <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
//         <CardContent className="p-4">
//           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <div className="flex flex-1 items-center gap-3">
//               <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
//                 <Radio className={`h-5 w-5 ${connectionStatus === 'CONNECTED' ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
//               </div>
//               <div className="flex-1 max-w-md">
//                 <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">WebSocket URL</p>
//                 <Input
//                   value={wsUrl}
//                   onChange={(e) => setWsUrl(e.target.value)}
//                   disabled={connectionStatus === 'CONNECTED'}
//                   placeholder="ws://localhost:3001/ws"
//                   className="h-8 font-mono text-xs mt-1"
//                 />
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               {connectionStatus === 'CONNECTED' ? (
//                 <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20">
//                   <span className="relative flex h-2 w-2">
//                     <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
//                     <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
//                   </span>
//                   Connected
//                 </div>
//               ) : connectionStatus === 'CONNECTING' ? (
//                 <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold border border-amber-500/20">
//                   <RefreshCw className="h-3 w-3 animate-spin" /> Connecting...
//                 </div>
//               ) : (
//                 <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold border border-rose-500/20">
//                   <span className="h-2 w-2 rounded-full bg-rose-500"></span> Disconnected
//                 </div>
//               )}

//               {connectionStatus === 'CONNECTED' ? (
//                 <Button variant="destructive" size="sm" onClick={disconnectWebSocket} className="h-8 gap-1.5">
//                   <WifiOff className="h-3.5 w-3.5" /> Disconnect
//                 </Button>
//               ) : (
//                 <Button variant="default" size="sm" onClick={connectWebSocket} className="h-8 gap-1.5">
//                   <Wifi className="h-3.5 w-3.5" /> Connect Live
//                 </Button>
//               )}
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       {/* KPI Stats Grid */}
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//         <Card className="border border-slate-200 dark:border-slate-800">
//           <CardContent className="p-4 flex items-center justify-between">
//             <div>
//               <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Connection State</p>
//               <h3 className="text-lg font-bold mt-1 text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
//                 {connectionStatus === 'CONNECTED' ? (
//                   <CheckCircle2 className="h-4 w-4 text-emerald-500" />
//                 ) : (
//                   <AlertCircle className="h-4 w-4 text-rose-500" />
//                 )}
//                 {connectionStatus}
//               </h3>
//             </div>
//             <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
//               <Activity className="h-5 w-5" />
//             </div>
//           </CardContent>
//         </Card>

//         <Card className="border border-slate-200 dark:border-slate-800">
//           <CardContent className="p-4 flex items-center justify-between">
//             <div>
//               <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Round-Trip Latency</p>
//               <h3 className="text-lg font-bold mt-1 text-slate-900 dark:text-slate-100">
//                 {latency !== null ? `${latency} ms` : '—'}
//               </h3>
//             </div>
//             <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
//               <Zap className="h-5 w-5" />
//             </div>
//           </CardContent>
//         </Card>

//         <Card className="border border-slate-200 dark:border-slate-800">
//           <CardContent className="p-4 flex items-center justify-between">
//             <div>
//               <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Connected Clients</p>
//               <h3 className="text-lg font-bold mt-1 text-slate-900 dark:text-slate-100">
//                 {activeClients}
//               </h3>
//             </div>
//             <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
//               <Users className="h-5 w-5" />
//             </div>
//           </CardContent>
//         </Card>

//         <Card className="border border-slate-200 dark:border-slate-800">
//           <CardContent className="p-4 flex items-center justify-between">
//             <div>
//               <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Connection Uptime</p>
//               <h3 className="text-lg font-bold mt-1 text-slate-900 dark:text-slate-100">
//                 {Math.floor(uptimeSeconds / 60)}m {uptimeSeconds % 60}s
//               </h3>
//             </div>
//             <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
//               <Clock className="h-5 w-5" />
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Main Split Grid: Live Event Feed & Interactive Broadcast Suite */}
//       <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//         {/* Left Column: Live Event Stream (7 cols) */}
//         <div className="lg:col-span-7 space-y-4">
//           <Card className="border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[700px]">
//             <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <CardTitle className="text-base font-semibold flex items-center gap-2">
//                     <Activity className="h-4 w-4 text-emerald-500" /> Live Event Stream
//                   </CardTitle>
//                   <CardDescription className="text-xs mt-0.5">
//                     Real-time chronological events delivered across WebSocket channels
//                   </CardDescription>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Button
//                     variant={autoScroll ? "secondary" : "ghost"}
//                     size="sm"
//                     onClick={() => setAutoScroll(!autoScroll)}
//                     className="h-8 px-2.5 text-xs font-mono"
//                   >
//                     Auto-scroll: {autoScroll ? "ON" : "OFF"}
//                   </Button>
//                   <Badge variant="outline" className="text-xs font-mono">
//                     {filteredEvents.length} events
//                   </Badge>
//                   <Button variant="ghost" size="sm" onClick={clearLogs} className="h-8 px-2 text-slate-500 hover:text-rose-500">
//                     <Trash2 className="h-3.5 w-3.5" />
//                   </Button>
//                 </div>
//               </div>

//               {/* Search & Filter Bar */}
//               <div className="flex items-center gap-2 pt-2">
//                 <div className="relative flex-1">
//                   <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
//                   <Input
//                     placeholder="Search event type, title, payload..."
//                     value={searchFilter}
//                     onChange={(e) => setSearchFilter(e.target.value)}
//                     className="h-8 pl-8 text-xs"
//                   />
//                 </div>
//                 <select
//                   value={eventCategoryFilter}
//                   onChange={(e) => setEventCategoryFilter(e.target.value)}
//                   className="h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs font-medium"
//                 >
//                   <option value="all">All Events</option>
//                   <option value="inbound">Inbound (Received)</option>
//                   <option value="outbound">Outbound (Sent)</option>
//                   <option value="announcements">Announcements</option>
//                 </select>
//               </div>
//             </CardHeader>

//             <CardContent className="p-0 flex-1 overflow-hidden">
//               <ScrollArea className="h-full p-4">
//                 {filteredEvents.length === 0 ? (
//                   <div className="flex flex-col items-center justify-center h-80 text-center text-slate-400">
//                     <Radio className="h-10 w-10 mb-2 opacity-30 animate-pulse" />
//                     <p className="text-sm font-semibold">No live events captured yet</p>
//                     <p className="text-xs mt-1 max-w-xs">
//                       When announcements are published or clients trigger events, they will instantly stream here in real-time.
//                     </p>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() => broadcastCustomEvent('test:broadcast', { message: 'Hello from WebSocket Dashboard!' })}
//                       className="mt-4 text-xs gap-1.5"
//                     >
//                       <Zap className="h-3.5 w-3.5" /> Trigger Test Event
//                     </Button>
//                   </div>
//                 ) : (
//                   <div className="space-y-3">
//                     {filteredEvents.map((evt) => (
//                       <div
//                         key={evt.id}
//                         className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all hover:border-slate-300 dark:hover:border-slate-700"
//                       >
//                         <div className="flex items-center justify-between gap-2 mb-2">
//                           <div className="flex items-center gap-2">
//                             {evt.direction === 'inbound' ? (
//                               <ArrowDownCircle className="h-4 w-4 text-emerald-500 shrink-0" />
//                             ) : (
//                               <ArrowUpCircle className="h-4 w-4 text-sky-500 shrink-0" />
//                             )}
//                             <Badge className={`text-xs font-mono font-medium border ${getEventBadgeColor(evt.event, evt.direction)}`}>
//                               {evt.event}
//                             </Badge>
//                           </div>
//                           <div className="flex items-center gap-2 text-xs text-slate-400">
//                             {evt.latencyMs !== undefined && (
//                               <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
//                                 {evt.latencyMs}ms
//                               </span>
//                             )}
//                             <span className="font-mono">{evt.timestamp}</span>
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               onClick={() => copyPayload(evt.id, evt.data)}
//                               className="h-6 w-6 p-0"
//                             >
//                               {copiedId === evt.id ? (
//                                 <Check className="h-3 w-3 text-emerald-500" />
//                               ) : (
//                                 <Copy className="h-3 w-3 text-slate-400" />
//                               )}
//                             </Button>
//                           </div>
//                         </div>

//                         {/* Payload Viewer */}
//                         <div className="mt-2 rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200 overflow-x-auto border border-slate-800">
//                           <pre>{JSON.stringify(evt.data, null, 2)}</pre>
//                         </div>
//                       </div>
//                     ))}
//                     <div ref={scrollEndRef} />
//                   </div>
//                 )}
//               </ScrollArea>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Right Column: Interactive Testing & Broadcasting Suite (5 cols) */}
//         <div className="lg:col-span-5 space-y-4">
//           <Card className="border border-slate-200 dark:border-slate-800 shadow-sm">
//             <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
//               <CardTitle className="text-base font-semibold flex items-center gap-2">
//                 <Send className="h-4 w-4 text-primary" /> Event Broadcaster & Tester
//               </CardTitle>
//               <CardDescription className="text-xs">
//                 Trigger live broadcast events to test if listeners receive them in real-time.
//               </CardDescription>
//             </CardHeader>

//             <CardContent className="p-4 space-y-4">
//               {/* Quick Actions Buttons */}
//               <div className="space-y-2">
//                 <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
//                   Quick Event Triggers
//                 </p>
//                 <div className="grid grid-cols-2 gap-2">
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() =>
//                       broadcastCustomEvent('announcement:broadcast', {
//                         title: '📢 Quick Test Announcement',
//                         description: 'This is a live test broadcast triggered from dashboard.',
//                         type: 'ANNOUNCEMENT',
//                         eventDate: new Date().toISOString(),
//                       })
//                     }
//                     className="h-9 justify-start text-xs gap-1.5"
//                   >
//                     <Megaphone className="h-3.5 w-3.5 text-purple-500" /> Test Announcement
//                   </Button>

//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() =>
//                       broadcastCustomEvent('battle:match_alert', {
//                         roomCode: 'RM-9872',
//                         categoryName: 'Math Olympiad',
//                         message: 'A 1v1 Battle match has started live!',
//                         startedAt: new Date().toISOString(),
//                       })
//                     }
//                     className="h-9 justify-start text-xs gap-1.5"
//                   >
//                     <Zap className="h-3.5 w-3.5 text-amber-500" /> Test Battle Alert
//                   </Button>

//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() =>
//                       broadcastCustomEvent('exam:contest_reminder', {
//                         contestId: '01JBMW0XYZ123456789ABCDEFG',
//                         title: 'National Contest Starts in 15 Minutes',
//                         startsAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
//                       })
//                     }
//                     className="h-9 justify-start text-xs gap-1.5"
//                   >
//                     <Bell className="h-3.5 w-3.5 text-rose-500" /> Test Contest Alert
//                   </Button>

//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => sendPing()}
//                     className="h-9 justify-start text-xs gap-1.5"
//                   >
//                     <Clock className="h-3.5 w-3.5 text-emerald-500" /> Ping / Heartbeat
//                   </Button>
//                 </div>
//               </div>

//               {/* Custom Event Trigger Form */}
//               <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
//                 <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
//                   Custom Event Dispatcher
//                 </p>

//                 <div className="space-y-1">
//                   <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Event Name</label>
//                   <Input
//                     value={customEventName}
//                     onChange={(e) => setCustomEventName(e.target.value)}
//                     placeholder="e.g. announcement:broadcast, user:activity"
//                     className="h-8 font-mono text-xs"
//                   />
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-xs font-medium text-slate-600 dark:text-slate-300">JSON Payload</label>
//                   <Textarea
//                     value={customPayload}
//                     onChange={(e) => setCustomPayload(e.target.value)}
//                     rows={7}
//                     className="font-mono text-xs leading-relaxed"
//                   />
//                 </div>

//                 <Button
//                   onClick={() => broadcastCustomEvent()}
//                   disabled={connectionStatus !== 'CONNECTED'}
//                   className="w-full gap-2 font-medium text-xs h-9"
//                 >
//                   <Send className="h-3.5 w-3.5" /> Broadcast Event Live
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Guide Card */}
//           <Card className="border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
//             <CardHeader className="pb-2">
//               <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
//                 How WebSocket Broadcast Works
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
//               <p>
//                 1. <strong>Announcements:</strong> Whenever an admin or mobile user announces an event, the backend emits an <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-primary font-mono">announcement:broadcast</code> event to all connected clients.
//               </p>
//               <p>
//                 2. <strong>Mobile Client Sync:</strong> Flutter mobile apps connect to <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-primary font-mono">ws://host:3001/ws</code> to receive instant notification badges without needing to poll.
//               </p>
//               <p>
//                 3. <strong>Live Verification:</strong> Use this monitor dashboard to observe live events, latency, and client counters in real time.
//               </p>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   )
// }
