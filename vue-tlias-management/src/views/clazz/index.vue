<script setup>
import { ref, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryPageApi, addApi, queryInfoApi, updateApi, deleteApi } from '@/api/clazz'
import { queryAllApi as queryAllEmpApi } from '@/api/emp'

//搜索表单对象
const searchClazz = ref({name: '', date: [], beginDate: '', endDate: ''})
//班级列表数据
const clazzList= ref([])
//分页配置
const currentPage = ref(1)
const pageSize = ref(10)
const background = ref(true)
const total = ref(0)

//学科列表数据
const subjects = ref([{ name: '核心训练', value: 1},{ name: '慢跑训练', value: 2},  {name: '骑行训练', value: 3}, {name: '燃脂训练', value: 4}, {name: '普拉提训练', value: 5}, {name: '拉伸放松', value: 6}])

//侦听searchClazz中的date属性
watch(
  () =>searchClazz.value.date,
  (newValue, oldValue) => {
    if(newValue.length == 2){
      searchClazz.value.beginDate = newValue[0]
      searchClazz.value.endDate = newValue[1]
     }else {
      searchClazz.value.beginDate = ''
      searchClazz.value.endDate = ''
     }
})

//查询班级列表
const search = async () => {
  console.log(searchClazz.value);
  const result = await queryPageApi(searchClazz.value.name, searchClazz.value.beginDate, searchClazz.value.endDate, currentPage.value, pageSize.value);
  if(result.code) {
    clazzList.value = result.data.rows;
    total.value = result.data.total;
  }
}

//清空
const clear = () => {
  searchClazz.value = {name: '', date: [], beginDate: '', endDate: ''};
  search();
}

//钩子函数 - 组件挂载完成后, 查询班级列表
onMounted(() => {
  search();// 查询班级列表数据
  searchAllEmps();// 查询所有员工列表数据
})

// 分页处理
const handleSizeChange = (val) => {
  console.log(`每页展示 ${pageSize} 条记录`)
  search()
}

// 页码处理
const handleCurrentChange = (val) => {
  console.log(`当前页码：${currentPage}`)
  search()
}

//控制弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增班级')

//新增班级
const addClazz = () => {
  dialogVisible.value = true
  dialogTitle.value = '新增班级'
  clearClazz()
}

//员工列表数据
let empList = ref([])
//查询员工列表
const searchAllEmps = async () => {
  const result = await queryAllEmpApi();
  if(result.code) {
    empList.value = result.data;
  }
}

//新增表单
let clazz = ref({
  id: '',
  name: '',
  room: '',
  beginDate: '',
  endDate: '',
  subject: '',
  masterId: ''
})

//清空表单
const clearClazz = () => {
  clazz.value = {
    id: '',
    name: '',
    room: '',
    beginDate: '',
    endDate: '',
    subject: '',
    masterId: ''
  }
}

//-------------保存班级信息 
const save = (clazzForm) => {
  console.log('clazzForm: ' + clazz);
  // debugger;
  //表单校验
  if(!clazzForm) return
  clazzForm.validate(async (valid) => {
    if(valid) {
      let api 
      if(clazz.value.id) {
        api = updateApi(clazz.value)
      }else {
        api = addApi(clazz.value)
      }

      let result = await api
      if(result.code) {
        ElMessage.success('操作成功')
        dialogVisible.value = false
        search()
      }else {
        ElMessage.error(result.msg)
      }
    }else {
      console.log('valid: '+ valid);
      return false
    }
  })
}

//修改班级信息
const edit = async (id) => {
  clearClazz()
  dialogVisible.value = true
  dialogTitle.value = '修改班级'
  let result = await queryInfoApi(id)
  if(result.code){
    clazz.value = result.data
  }
}

//表单校验规则
const clazzFormRef = ref()
const rules = ref({
  name: [
    { required: true, message: '班级名称为必填项', trigger: 'blur' },
    { min: 4, max: 30, message: '用户名长度为4-30个字', trigger: 'blur' }
  ],
  room: [
    { min: 1, max: 20, message: '班级教室长度为1-20个字', trigger: 'blur' }
  ],
  beginDate: [{ required: true, message: '开课时间为必填项', trigger: 'change' }],
  endDate: [{ required: true, message: '结课时间为必填项', trigger: 'change' }],
  subject: [{ required: true, message: '学科为必填项', trigger: 'change' }]
})

//重置表单
const resetForm = (clazzForm) => {
  if (!clazzForm) return
  clazzForm.resetFields()
}

//------- 删除班级
//根据ID删除单个班级
const deleteById = async (id) => {
  ElMessageBox.confirm('您确认删除此数据吗?' , '删除班级', {confirmButtonText:'确认', cancelButtonText:'取消',type:'warning'})
    .then(async () => {
      let result =  await deleteApi(id)
      if(result.code) {
        ElMessage.success('删除成功')
        queryPage()
      }else {
        ElMessage.error(result.msg)
      }
    }).catch(() => {
      ElMessage.info('取消删除')
    })
}
</script>

<template>
  <h1>班级管理</h1>

  <!--查询条件-->
  <div class="container" style="width: 100%;">
    <!-- {{ searchClazz }} -->
    <el-form :inline="true" :model="searchClazz">
      <el-form-item label="班级名称">
        <el-input v-model="searchClazz.name" placeholder="请输入班级名称" />
      </el-form-item>

      <el-form-item label="锻炼时间">
        <el-date-picker
          v-model="searchClazz.date"
          type="daterange"
          range-separator="到"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        ></el-date-picker>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>

  <!--按钮功能-->
  <div class="container">
    <el-button type="success" @click="addClazz();resetForm(clazzFormRef)"> + 新增班级</el-button>
  </div>

  <!--班级列表-->
  <div class="container">
    <!-- {{ clazzList }} -->
    <el-table :data="clazzList" border style="width: 100%;">
      <el-table-column type="index" label="序号" width="100" align="center"/>
      <el-table-column prop="name" label="班级名称" width="200" align="center"/>
      <el-table-column prop="room" label="班级教室" width="100" align="center"/>
      <el-table-column prop="masterName" label="班主任" width="100" align="center"/>
      <el-table-column prop="beginDate" label="开练时间" width="130" align="center"/>
      <el-table-column prop="endDate" label="结束时间" width="130" align="center"/>
      <el-table-column prop="status" label="状态" width="130" align="center"/>
      <el-table-column prop="updateTime" label="最后操作时间" width="170" align="center"/>
      <el-table-column fixed="right" label="操作" align="center">
        <template #default="scope">
          <el-button size="small" type="primary" @click="edit(scope.row.id); resetForm(clazzFormRef)"><el-icon><EditPen /></el-icon>修改</el-button>
          <el-button size="small" type="danger" @click="deleteById(scope.row.id)"><el-icon><Delete /></el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- 分页条 -->
  <div class="container">
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 30, 50]"
      :background="background"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    >
    </el-pagination>
  </div>

  <!--Dialog 对话框-->
  <el-dialog v-model="dialogVisible" :title="dialogTitle" width="30%">
    <el-form :model="clazz" :rules="rules" ref="clazzFormRef">
      <el-form-item label="班级名称" prop="name" label-width="80px">
        <el-input v-model="clazz.name" placeholder="请输入班级名称" autocomplete="off"></el-input>
      </el-form-item>

      <el-form-item label="班级教室" prop="room" label-width="80px">
        <el-input v-model="clazz.room" placeholder="请输入班级教室" autocomplete="off"></el-input>
      </el-form-item>

      <el-form-item label="开始时间" prop="beginDate" label-width="80px">
        <el-date-picker v-model="clazz.beginDate" type="date" style="width: 100%;" placeholder="请选择开始日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
      </el-form-item>

      <el-form-item label="结束时间" prop="endDate" label-width="80px">
        <el-date-picker v-model="clazz.endDate" type="date" style="width: 100%;" placeholder="请选择结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
      </el-form-item>

      <!-- {{ empList }} -->
      <el-form-item label="班主任" label-width="80px">
        <el-select v-model="clazz.masterId" placeholder="请选择班主任" style="width: 100%;">  
          <el-option v-for="e in empList" :key="e.id" :label="e.name" :value="e.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="学科" prop="subject" label-width="80px">
        <el-select v-model="clazz.subject" placeholder="请选择学科" style="width: 100%;">
          <el-option v-for="sub in subjects" :key="sub.value" :label="sub.name" :value="sub.value" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false; resetForm(clazzFormRef)">取消</el-button>
        <el-button type="primary" @click="save(clazzFormRef)">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
  .container {
    margin: 10px 0px;
  }
</style>