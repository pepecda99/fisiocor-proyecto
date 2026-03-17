<script setup>
import FooterComponent from './components/FooterComponent.vue';
import HeaderComponent from './components/HeaderComponent.vue';



</script>

<template>
  <div id="app-container">
    <HeaderComponent v-if="$route.name !=='login' && $route.name !=='register'"/>
    <main class="main-content">
      <router-view></router-view>
    </main>
    <FooterComponent>
    </FooterComponent>

  </div>
</template>

<style  lang="scss" scoped>
  #app-container {
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: white;
  }
  .main-content{
    flex: 1
  }

</style>
