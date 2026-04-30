import request from "@/utils/request";

//查询全部地址数据
export const queryAllApi = () => request.get('/locations');

//新增
export const addApi = (location) => request.post('/locations', location);

//根据ID查询
export const queryByIdApi = (id) => request.get(`/locations/${id}`);

//修改
export const updateApi = (location) => request.put('/locations', location);

//删除
export const deleteByIdApi = (id) => request.delete(`/locations?id=${id}`);
