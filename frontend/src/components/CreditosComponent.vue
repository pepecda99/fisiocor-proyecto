<template>
  <div id="template">
    <el-card class="user-data shadow-sm">
      <template #header>
        <div class="card-header">
          <h1>{{ $t('about_author.title') }}</h1>
        </div>
      </template>

      <div class="data-container">
        <div class="profile-pic">
          <el-avatar shape="circle" :size="200" src='/images/gitPfp.png' />
        </div>

        <div class="data">
          <div class="label">
            <h2>Javier Flores de Francisco</h2>
          </div>
          <div class="label">
            <h3>{{ $t('about_author.school') }}</h3>
          </div>
          <div class="label">
            <h3>{{ $t('about_author.degree') }}</h3>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>
<style lang="scss" scoped>
#template{
    display: flex;
    justify-content: center;
}
.user-data{
    background-color: #eee;
    width: 70% !important;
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