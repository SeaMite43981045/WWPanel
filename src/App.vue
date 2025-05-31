<script setup lang="ts">

</script>

<template>
  <nav class="navbar navbar-expand-lg sticky-top">
    <div class="container-fluid">
      <span class="navbar-brand text-light mb-0 h1">WWPanel</span>
          
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="true" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNavAltMarkup">
        <div class="navbar-nav">
          <div class="nav-item">
            <router-link class="nav-link text-light active" aria-current="page" to="/">主页</router-link>
          </div>
        </div>
      </div>
    </div>
  </nav>
  <router-view></router-view>
</template>

<style>
body {
  background-color: #3f3f3f;
}
nav {
  background-color: #1f1f1f;
}
</style>
