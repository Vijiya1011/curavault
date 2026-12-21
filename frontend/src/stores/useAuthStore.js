import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  token: null,
  user: null,
  loginAs: (role) => {
    const id = role === 'DOCTOR' ? 'doc-001' : 'pharm-001'
    const name = role === 'DOCTOR' ? 'Dr. Smith' : 'R. Patel'
    const token = `mock-token-${role.toLowerCase()}-${Date.now()}`
    set({ token, user: { id, name, role } })
  },
  logout: () => set({ token: null, user: null }),
}))