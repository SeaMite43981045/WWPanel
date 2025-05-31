<script setup lang="ts">
import { ref } from 'vue';

const username = ref('');
const password = ref('');
const errors = ref({
  username: '',
  password: '',
  general: ''
});
const isLoading = ref(false);

const handleLogin = async () => {
  errors.value = { username: '', password: '', general: '' };

  if (!username.value) errors.value.username = '用户名不能为空';
  if (!password.value) errors.value.password = '密码不能为空';
  if (Object.values(errors.value).some(e => e)) return;

};
</script>

<template>
    <div class="container-fluid full-height-container">
        <form @submit.prevent="handleLogin">
            <div class="mb-3 mt-3">
                <label for="username" class="form-label text-light border-bottom border-dark-subtle border-3">Username:</label>
                <input type="username" class="form-control text-light bg-dark border-0" id="username" placeholder="Enter username" name="username" v-model.trim="username">
                <p id="userErr" class="text-danger">{{ errors.username }}</p>
            </div>
            <div class="mb-3">
                <label for="pwd" class="form-label text-light border-bottom border-dark-subtle border-3">Password:</label>
                <input type="password" class="form-control text-light bg-dark border-0" id="pwd" placeholder="Enter password" name="pswd" v-model="password">
                <p id="pswdErr" class="text-danger">{{ errors.password }}</p>
            </div>
            <p id="pswdErr" class="text-danger">{{ errors.general }}</p>
            <button 
                type="submit" class="btn btn-dark" :disabled="isLoading">
                {{ isLoading ? '登录中...' : '登录' }}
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