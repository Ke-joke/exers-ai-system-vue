<script setup>
import { ref, onMounted} from 'vue'
import { queryAllApi, addApi, queryByIdApi, updateApi, deleteByIdApi } from '@/api/location'
import { ElMessage, ElMessageBox } from 'element-plus'

//声明列表展示数据
let locationList= ref([])

//动态加载数据-查询部门
const search = async () => {
  /* const result = await axios.get("https://m1.apifoxmock.com/m1/8043083-7798101-default/locations");
  if (result.data.code == 1) {
    locationList.value = result.data.data;
  } */

  const result = await queryAllApi();
  if (result.code == 1) {
    locationList.value = result.data;
  }
}

//钩子函数
onMounted(() => {
  search();
})

// 编辑部门 - 根据ID查询回显数据
const handleEdit = async (id) => {
  console.log(`Edit item with ID ${id}`);

  formTitle.value = '修改地址';

  //重置表单校验的规则
  if(locationFormRef.value) {
    locationFormRef.value.resetFields();
  }

  const result = await queryByIdApi(id);
  if(result.code) {
    showDialog.value = true;
    locationForm.value = result.data;
  }
  // 在这里实现编辑功能
};

// 删除部门 - 根据ID删除部门
const handleDelete = async (id) => {
  console.log(`Delete item with ID ${id}`);
  //删除部门时, 需要弹出一个确认框, 如果是确认, 则删除部门
  ElMessageBox.confirm('此操作将永久删除该部门, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {//确认
    // 删除部门
    const result = await deleteByIdApi(id)
    if(result.code){
      ElMessage.success('删除成功');
      search();
    }else{
      ElMessage.error(result.msg);
    }
  }).catch( () => {//取消
    ElMessage.info('你已取消删除');
  })
};

//Dialog对话框
const showDialog = ref(false);
const formTitle = ref('')
const locationForm = ref({name: ''});

const addLocation = () => {
  showDialog.value = true;
  formTitle.value = '新增地址';
  locationForm.value = {name: ''};

  //重置表单校验的规则
  if(locationFormRef.value) {
    locationFormRef.value.resetFields();
  }

}

const save = async () => {
  //表单校验
  if(!locationFormRef.value) return;
  locationFormRef.value.validate(async (valid) => {//valid 表示是否通过；true 通过 / false 不通过
    if(valid) {//通过

      let result;
      if(locationForm.value.id) { //修改
        result = await updateApi(locationForm.value);
      } else { //新增
        result = await addApi(locationForm.value);
      }

      if(result.code) { //success
        // 提示信息
        ElMessage.success('操作成功');
        // 关闭对话框
        showDialog.value = false;
        // 查询
        search();
      } else { //fail
        ElMessage.error(result.msg);
      }
    } else {
      ElMessage.error('表单校验不通过')
    }
  })

  
}

// 表单校验
const formRules = ref({
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' }
  ]
})
const locationFormRef = ref();

</script>

<template>
  <h1>地址管理</h1>
  
  <div class="container">
    <el-button type="primary" @click="addLocation"> + 新增地址</el-button>
  </div>

  <!-- 表格 -->
  <div class="container">
    <el-table :data="locationList" border style="width: 100%;">
      <el-table-column type="index" label="序号" width="100" align="center"/>
      <el-table-column prop="name" label="部门名称" width="300" align="center"/>
      <el-table-column prop="updateTime" label="最后修改时间" width="300" align="center"/>
      <el-table-column fixed="right" label="操作" align="center">
        <template #default="scope">
          <el-button size="small" type="primary" @click="handleEdit(scope.row.id)"><el-icon><EditPen /></el-icon>修改</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id)"><el-icon><Delete /></el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!--Dialog 对话框-->
  <el-dialog v-model="showDialog" :title="formTitle" width="30%" @close="resetForm">
    <el-form :model="locationForm" :rules="formRules" ref="locationFormRef">
      <el-form-item label="地址名称" prop="name" label-width="80px">
        <el-input v-model="locationForm.name" autocomplete="off"></el-input>
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="save">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.container {
  margin:10px 0px;
}
</style>
