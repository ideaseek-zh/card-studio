import { http } from './http'

export const authApi = {
  login(payload) {
    return http.post('/auth/login', payload)
  },
}

export const configApi = {
  bootstrap() {
    return http.get('/configs/bootstrap')
  },
  permission() {
    return http.get('/configs/permission')
  },
  updatePermission(payload) {
    return http.put('/configs/permission', payload)
  },
}

export const cardApi = {
  list() {
    return http.get('/cards')
  },
  detail(id) {
    return http.get(`/cards/${id}`)
  },
  create(payload) {
    return http.post('/cards', payload)
  },
  update(id, payload) {
    return http.put(`/cards/${id}`, payload)
  },
  remove(id) {
    return http.delete(`/cards/${id}`)
  },
  setDefault(id) {
    return http.patch(`/cards/${id}/default`, {})
  },
  saveContacts(id, payload) {
    return http.put(`/cards/${id}/contacts`, payload)
  },
  qrcode(id) {
    return http.get(`/cards/${id}/qrcode`)
  },
  stats(id) {
    return http.get(`/cards/${id}/stats`)
  },
  visitors(id) {
    return http.get(`/cards/${id}/visitors`)
  },
  saveMedia(id, payload) {
    return http.put(`/cards/${id}/media`, payload)
  },
}

export const publicCardApi = {
  detail(token) {
    return http.get(`/public/cards/${token}`)
  },
  visit(token, payload) {
    return http.post(`/public/cards/${token}/visit`, payload)
  },
}

export const uploadApi = {
  upload(filePath, category) {
    return http.upload('/uploads', filePath, { category })
  },
}
