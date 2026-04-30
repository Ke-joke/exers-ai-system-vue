import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

//创建axios实例对象
const request = axios.create({
    baseURL: '/api',
    timeout: 600000
})

//axios的请求 request 拦截器 - 获取localstorage中的token，在请求头中增加token请求头
request.interceptors.request.use(
    (config) => { //成功回调
        // 1.从localstorage中获取token
        const loginUser = JSON.parse(localStorage.getItem('loginUser'));
        if(loginUser && loginUser.token) {
            // 2.在请求头中增加token请求头
            config.headers.token = loginUser.token;
        }
        return config;
    },
    (error) => { //失败回调
        return Promise.reject(error)
    }
)

//axios的响应 response 拦截器
request.interceptors.response.use(
    (response) => { //成功回调
        return response.data
    },
    (error) => { //失败回调
        //如果响应的状态码为401, 则路由到登录页面
        if (error.response.status === 401) {
            // 提示信息
            ElMessage.error('登录失效, 请重新登录')
            // 跳转登录页面
            router.push('/login')
        }else{
            ElMessage.success('接口访问异常')
        }
        return Promise.reject(error)
    }
)

export default request