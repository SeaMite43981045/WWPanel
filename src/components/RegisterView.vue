<script setup lang="ts">import { ref } from 'vue';

const form = ref({
  username: 'admin',
  password: '',
  confirm: ''
});
const error = ref('');
const isLoading = ref(false);

const validatePassword = () => {
  const strongRegex = /^(?=.*\d)(?!.*(\d)\1{2})(?!.*(012|123|234|345|456|567|678|789|987|876|765|654|543|432|321|210))(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s]).{8,16}$/;
  return strongRegex.test(form.value.password);
};

const handleRegister = async () => {
  if (!form.value.username || !form.value.password) {
    error.value = '所有字段必须填写';
    return;
  }

  if (form.value.password !== form.value.confirm) {
    error.value = '两次输入的密码不一致';
    return;
  }

  if (!validatePassword()) {
    error.value = '密码至少包含字母、数字、特殊字符，1-9位，并且不能连续出现3个大小连续或相同的数字';
    return;
  }
};

</script>

<template>
    <div class="container-fluid full-height-container">
        <form @submit.prevent="handleRegister">
            <div class="mb-3 mt-3">
                <label for="username" class="form-label text-light border-bottom border-dark-subtle border-3">Username:</label>
                <input type="username" class="form-control text-light bg-dark border-0" id="username" placeholder="Enter username" name="username" v-model.trim="form.username">
            </div>
            <div class="mb-3">
                <label for="pwd" class="form-label text-light border-bottom border-dark-subtle border-3">Password:</label>
                <input type="password" class="form-control text-light bg-dark border-0" id="pwd" placeholder="Enter password" name="pswd" v-model="form.password">
            </div>
            <div class="mb-3">
                <label for="cpwd" class="form-label text-light border-bottom border-dark-subtle border-3">Confirm Password:</label>
                <input type="password" class="form-control text-light bg-dark border-0" id="cpwd" placeholder="Confirm password" name="cpswd" v-model="form.confirm">
            </div>
            <p id="pswdErr" class="text-danger">{{ error }}</p>
            <button 
                type="submit" class="btn btn-dark" :disabled="isLoading">
                {{ isLoading ? '注册中...' : '注册' }}
            </button>
        </form>
    </div>
</template>

<style scoped>
    .full-height-container {
      height: 75vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
</style>