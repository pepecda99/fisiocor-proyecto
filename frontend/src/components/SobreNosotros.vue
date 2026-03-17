<template>
  <div class="video-section">
    <el-card class="user-data shadow-sm">
      <template #header>
        <div class="card-header">
          <h1>{{ $t('tutorial.title') }}</h1>
        </div>
      </template>

      <div class="data-container">
        <div class="video-wrapper">
          <video controls width="100%" class="main-video">
            <source src="/videos/tutorial.mp4" type="video/mp4">
            {{ $t('tutorial.video_error') }}
          </video>
        </div>
      </div>
      <template #footer>
        <div class="card-header">
          <el-button type="primary" dark @click="$router.push('/')">{{ $t('tutorial.btn_back') }}</el-button>
        </div>
      </template>
    </el-card>
  </div>
</template>
<style scoped>
.main-video {
  max-width: 800px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}
#template{
    display: flex;
    justify-content: center;
}
.user-data{
    background-color: #eee;
}
    .user-data{
        border: solid 2px #eee;
        margin: 50px;
        padding: 20px;
        border-radius: 15px;
    }
    .data-container{
        margin: 30px;
        display: flex;
        flex-direction: row;
        justify-content: space-around;
        align-items: center;
    }
    .data{
        width:70%;
        display: grid;
        grid-template-columns: 1fr;
        gap:10px;
        .label h2{
            font-weight: bold;
        }
        .label h3{
            font-size: 1.5em;
        }
    }
</style>