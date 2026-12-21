import { create } from 'zustand'

export const useAlertUiStore = create((set) => ({
  unreadCount: 2,
  filterSeverity: 'ALL',
  incrementUnread: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  clearUnread: () => set({ unreadCount: 0 }),
  setFilterSeverity: (severity) => set({ filterSeverity: severity }),
}))