import axios from 'axios';
const key = 'tracker.access_token';
export const api = axios.create({baseURL:'/tracker-api',timeout:15000});
export function token() {return window.localStorage.getItem(key);}
export function saveToken(value:string) {window.localStorage.setItem(key,value);}
export function logout() {window.localStorage.removeItem(key); window.location.replace('/login');}
export function subject() {
  try {
    const payload = token()?.split('.')[1];
    return payload ? JSON.parse(atob(payload.replace(/-/g,'+').replace(/_/g,'/'))).sub as string : null;
  } catch {return null;}
}
api.interceptors.request.use(config=>{
  const value = token();
  if (value && config.url !== '/auth/login') config.headers.Authorization = 'Bearer ' + value;
  return config;
});
api.interceptors.response.use(response=>response,error=>{
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/auth/login') logout();
  return Promise.reject(error);
});
export async function get<T>(path:string,signal?:AbortSignal) {return (await api.get<T>(path,{signal})).data;}
export function failure(error:unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status===401) return 'Email hoặc mật khẩu không đúng.';
    if (error.response?.status===403) return 'Bạn chưa có quyền thực hiện thao tác này.';
    if (error.response?.status===404) return 'Không tìm thấy dữ liệu. Hãy tải lại trang.';
    if (error.response?.status===409) return 'Dữ liệu bị trùng hoặc đang được sử dụng.';
    if (error.response && error.response.status>=500) return 'Máy chủ gặp lỗi. Vui lòng thử lại.';
    if (error.response?.status===400) return 'Dữ liệu chưa hợp lệ. Vui lòng kiểm tra các trường.';
  }
  return 'Không thể kết nối với máy chủ. Vui lòng thử lại.';
}
