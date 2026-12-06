export const formatDate = (timestamp) =>
  new Date(timestamp).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })

export const formatTime = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

// Large numbers like steps read better without decimals.
export const formatNumber = (value) =>
  value.toLocaleString(undefined, { maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 1 })

export const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length
