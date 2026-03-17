<template>
  <div class="not-found-container">
    <div class="content">
      <h1 class="error-code">404</h1>
      <div class="divider"></div>
      <h2 class="error-message">{{ $t('error.page_not_found') || 'Página no encontrada' }}</h2>
      <router-link to="/" class="back-home-btn">
         {{$t('error.go_back')}}
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.not-found-container {
  height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.error-code {
  font-size: 8rem;
  margin: 0;
  color: #21BCFF;
  font-weight: bold;
  line-height: 1;
}

.divider {
  width: 60px;
  height: 4px;
  background-color: orangered;
  margin: 20px auto;
  border-radius: 2px;
}

.error-message {
  font-size: 2rem;
  color: #333;
  margin-bottom: 15px;
}


.back-home-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background-color: #21BCFF;
  color: white;
  padding: 12px 30px;
  border-radius: 5px;
  text-decoration: none;
  font-weight: bold;
  transition: all 0.3s ease;

  &:hover {
    background-color: #333;
    transform: translateY(-2px);
  }
}
</style>