

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_URL = (configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:8800' : '')).replace(/\/+$/, '');
const API_VERSION = '/api/v1';

function getRequestErrorMessage(status) {
  if (status === 400) return 'Please check the information you entered and try again.';
  if (status === 401) return 'Your username and password may be incorrect, or your session may have expired.';
  if (status === 403) return 'You do not have permission to do that.';
  if (status === 404) return 'This information is no longer available.';
  if (status === 409) return 'This request conflicts with existing information. Please review and try again.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500) return 'Something went wrong. Please try again shortly.';
  return 'We could not complete your request. Please try again.';
}

function notifyNetworkRequest(id, phase) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('digitalshop:network-request', { detail: { id, phase } }));
  }
}

class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

let nextRequestId = 0;

async function request(path, { method = 'GET', body, headers = {}, auth = true, signal, timeoutMs = 20000 } = {}) {
  if (!API_URL) {
    throw new ApiError('Unable to connect to the server. Please try again.', 'SERVER_UNAVAILABLE');
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const options = {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth && token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
  };
//METHOD + URL + HEADERS + BODY
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }

  const requestId = ++nextRequestId;
  const controller = new AbortController();
  let timedOut = false;
  const abortFromCaller = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', abortFromCaller, { once: true });

  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  options.signal = controller.signal;
  notifyNetworkRequest(requestId, 'start');

  try {
    let response;
    try {
      response = await fetch(`${API_URL}${API_VERSION}${path}`, options);
    } catch {
      if (timedOut) throw new ApiError('The request timed out. Please try again.', 'TIMEOUT');
      if (signal?.aborted) throw new ApiError('The request was cancelled.', 'ABORTED');
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new ApiError('No internet connection. Please check your network.', 'OFFLINE');
      }
      throw new ApiError('Unable to connect to the server. Please try again.', 'SERVER_UNAVAILABLE');
    }

    if (!response.ok) {
      if (response.status === 401 && auth) {
        if (typeof window !== 'undefined' && localStorage.getItem('token')) {
          window.dispatchEvent(new CustomEvent('digitalshop:session-expired'));
        }
        throw new ApiError('Your session has expired. Please sign in again.', 'SESSION_EXPIRED', response.status);
      }
      throw new ApiError(getRequestErrorMessage(response.status), 'HTTP_ERROR', response.status);
    }

    if (response.status === 204) return null;
    try {
      return await response.json();
    } catch {
      if (timedOut) throw new ApiError('The request timed out. Please try again.', 'TIMEOUT');
      if (signal?.aborted) throw new ApiError('The request was cancelled.', 'ABORTED');
      throw new ApiError('We could not process the response. Please try again.', 'INVALID_RESPONSE', response.status);
    }
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
    notifyNetworkRequest(requestId, 'end');
  }
}

export const api = { request };
