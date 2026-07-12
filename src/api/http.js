import { clearAuth, getBaseUrl, getDebugUserId, getToken } from '../utils/auth'

const REQUEST_TIMEOUT = 15000
const UPLOAD_TIMEOUT = 20000

const parseJsonResponse = (data, emptyMessage, invalidMessage) => {
  const raw = typeof data === 'string' ? data.trim() : ''

  if (typeof data === 'string' && !raw) {
    throw new Error(emptyMessage)
  }

  try {
    return typeof data === 'string' ? JSON.parse(raw) : data
  } catch (error) {
    throw new Error(invalidMessage)
  }
}

const buildHeaders = ({ json = true } = {}) => {
  const header = {
    Accept: 'application/json',
  }

  if (json) {
    header['Content-Type'] = 'application/json'
  }

  const debugUserId = getDebugUserId()
  if (debugUserId) {
    header['X-Debug-User-Id'] = debugUserId
  }

  const token = getToken()
  if (token) {
    header.Authorization = `Bearer ${token}`
  }

  return header
}

const normalizeRequestError = (error, fallbackMessage) => {
  const rawMessage = String(error?.errMsg || error?.message || '').toLowerCase()

  if (rawMessage.includes('timeout')) {
    return new Error('请求超时，请确认当前网络、域名映射和后端服务状态')
  }

  if (rawMessage.includes('fail') || rawMessage.includes('network')) {
    return new Error('网络请求失败，请检查开发者工具网络、合法域名配置和接口服务是否可访问')
  }

  return new Error(error?.message || fallbackMessage)
}

const request = ({ url, method = 'GET', data = null }) =>
  new Promise((resolve, reject) => {
    uni.request({
      url: `${getBaseUrl()}${url}`,
      method,
      data,
      timeout: REQUEST_TIMEOUT,
      header: buildHeaders({ json: true }),
      success: ({ data, statusCode }) => {
        let response
        try {
          response = parseJsonResponse(data, '请求失败，服务端返回为空', '请求失败，服务端返回了非 JSON 响应')
        } catch (error) {
          reject(error)
          return
        }

        if (statusCode === 401 || response.code === 401) {
          clearAuth()
          reject(new Error(response.message || '登录已失效，请重新进入'))
          return
        }

        if (statusCode < 200 || statusCode >= 300) {
          reject(new Error(response.message || `请求失败，服务端状态码：${statusCode}`))
          return
        }

        if (response.code === 0) {
          resolve(response.data)
          return
        }

        reject(new Error(response.message || '请求失败'))
      },
      fail: (error) => reject(normalizeRequestError(error, '请求失败')),
    })
  })

export const http = {
  get(url, options = {}) {
    return request({ ...options, url, method: 'GET' })
  },
  post(url, data, options = {}) {
    return request({ ...options, url, data, method: 'POST' })
  },
  put(url, data, options = {}) {
    return request({ ...options, url, data, method: 'PUT' })
  },
  patch(url, data, options = {}) {
    return request({ ...options, url, data, method: 'PATCH' })
  },
  delete(url, options = {}) {
    return request({ ...options, url, method: 'DELETE' })
  },
  upload(url, filePath, formData = {}) {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: `${getBaseUrl()}${url}`,
        filePath,
        name: 'file',
        timeout: UPLOAD_TIMEOUT,
        header: buildHeaders({ json: false }),
        formData,
        success: ({ data, statusCode }) => {
          let response
          try {
            response = parseJsonResponse(data, '上传失败，服务端返回为空', '上传失败，服务端返回了非 JSON 响应')
          } catch (error) {
            reject(error)
            return
          }

          if (statusCode === 401 || response.code === 401) {
            clearAuth()
            reject(new Error(response.message || '登录已失效，请重新进入'))
            return
          }

          if (statusCode < 200 || statusCode >= 300) {
            reject(new Error(response.message || `上传失败，服务端状态码：${statusCode}`))
            return
          }

          if (response.code === 0) {
            resolve(response.data)
            return
          }

          reject(new Error(response.message || '上传失败'))
        },
        fail: (error) => reject(normalizeRequestError(error, '上传失败')),
      })
    })
  },
}
