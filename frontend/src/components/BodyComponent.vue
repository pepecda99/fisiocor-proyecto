<template>
    <div class="body">
        <div class="section-carousel">
            <el-carousel height="500px" autoplay loop interval="5000">
                <el-carousel-item>
                    <div class="carouselItem carousel-item-1">
                        <div class="title">
                            <div class="title-container">
                            <div class="text">
                                <h1>{{ $t('body.carousel.welcome') }}</h1>
                                <h2>{{ $t('body.carousel.subtitle') }}</h2>
                            </div>
                            <div  class="button-row">
                                <el-button @click="$router.push('/home')" color="#21BCFF" size="large" style="color: white; font-size: 1.2em" dark>{{ $t('body.carousel.btn_private') }}</el-button>
                            </div>
                            </div>
                        </div>
                    </div>
                </el-carousel-item>
                <el-carousel-item>
                    <div class="carouselItem carousel-item-2">
                        <div class="title">
                            <div class="title-container">
                            <div class="text">
                                    <h1>{{ $t('body.carousel.welcome') }}</h1>
                                    <h2>{{ $t('body.carousel.subtitle') }}</h2>
                            </div>
                            <div  class="button-row">
                                <el-button @click="$router.push('/home')" color="#21BCFF" size="large" style="color: white; font-size: 1.2em" dark>{{ $t('body.carousel.btn_private') }}</el-button>
                            </div>
                            </div>
                        </div>

                    </div>
                </el-carousel-item>
                <el-carousel-item>
                    <div class="carouselItem carousel-item-3">
                        <div class="title">
                            <div class="title-container">
                            <div class="text">
                                <h1>{{ $t('body.carousel.welcome') }}</h1>
                                <h2>{{ $t('body.carousel.subtitle') }}</h2>
                            </div>
                            <div  class="button-row">
                                <el-button @click="$router.push('/home')" color="#21BCFF" size="large" style="color: white; font-size: 1.2em" dark>{{ $t('body.carousel.btn_private') }}</el-button>
                            </div>
                            </div>
                        </div>
                    </div>
                </el-carousel-item>
            </el-carousel>
        </div>
        <div class="section">
            <div class="section-2-container">
                <div class="section-2-text">
                    <h1>{{ $t('body.about.title') }}</h1>
                    <p>{{ $t('body.about.text') }}</p>
                </div>
                <div class="section-2-image">
                    <el-image fit="cover"  class="clinic-image" ref="imageClinic" src="./images/clinic.jpg"/>
                </div>
            </div>
        </div>
        <div class="section">
            <h1 id="section-3-title">{{ $t('body.define') }}</h1>
            <div class="feature-cards-section">
                <div class="feature-card">
                    <div class="feature-card-icon"><i class="fa-solid fa-display"></i></div>
                    <div class="feature-card-text">
                        <h4>{{ $t('body.features.tech_title') }}</h4>
                        <p>{{ $t('body.features.tech_desc') }}</p>
                    </div>
                </div>
                <div class="feature-card">
                    <div class="feature-card-icon"><i class="fa-regular fa-user"></i></div>
                    <div class="feature-card-text">
                        <h4>{{ $t('body.features.pro_title') }}</h4>
                        <p>{{ $t('body.features.pro_desc') }}</p>
                    </div>
                </div>
                <div class="feature-card">
                    <div class="feature-card-icon"><i class="fa-regular fa-clock"></i></div>
                    <div class="feature-card-text">
                        <h4>{{ $t('body.features.eff_title') }}</h4>
                        <p>{{ $t('body.features.eff_desc') }}</p>
                    </div>
                </div>
                <div class="feature-card">
                    <div class="feature-card-icon"><i class="fa-solid fa-heart"></i></div>
                    <div class="feature-card-text">
                        <h4>{{ $t('body.features.trust_title') }}</h4>
                        <p>{{ $t('body.features.trust_desc') }}</p>
                    </div>
                </div>
            </div>
            <div class="pide-cita">
                <div class="pide-cita-container">
                    <p>
                        <span>{{ $t('body.appointment.text_1') }}</span>
                        {{ $t('body.appointment.text_2') }}
                    </p>
                    <button @click="$router.push('/home')">
                        <router-link to="/home" style="color: inherit; text-decoration: none;">
                            {{ $t('body.appointment.btn_enter') }}
                        </router-link>
                    </button>
                </div>
            </div>
        </div>
        <div class="section">
            <div class="carousel-container">
                <h1>{{ $t('body.treatments.title') }}</h1>
                <TratamientosCarousel></TratamientosCarousel>
            </div>
        </div>
    </div>
</template>
<script setup>
import TratamientosCarousel from './TratamientosCarousel.vue';



</script>
<style lang="scss" scoped>
    .section{
        width:auto;
        overflow: visible;
    }
    .feature-cards-section{
        padding: 15px 20px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 30px;
        justify-items: centers;
        @media (min-width: 768px) {
            grid-template-columns: repeat(2, 1fr);
        }
        @media (min-width: 1024px) {
            grid-template-columns: repeat(4, 1fr);
            padding: 15px 100px;

        }
}
    .feature-card{
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
    }
    .feature-card-icon{
        display: flex;
        width: 100px;
        height: 100px;
        font-size: 4em;
        border: 1px solid #000;
        border-radius: 50%;
        align-items: center;
        justify-content: center;
    }
    .feature-card-text{
        padding: 15px 0px;
        h4{
            font-size: 1.5em;
        }
        p{
            font-size: 1.2em;
        }
    }
    .pide-cita{
        display:flex;
        justify-content: center;
         background-color: #333;
         padding-top:2em;
         padding-bottom: 2em;
        .pide-cita-container{
            width:80%;
            color: white;
            display: flex;
            flex-direction: column;
            font-size: 2em;
            gap:20px;
            p{
                text-align: center;
            }
            span{
                font-weight: bold;
            }
            button{
                color: white;
                background-color: transparent;
                border: solid 1px white;
                font-size: 0.5em;
                padding-top: 1em;
                padding-bottom: 1em;
                padding-left: 1em;
                text-align: start;
                min-width: 40%;
                border-radius: 2px;
            }
            button:hover{
                background-color: white;
                color: black;
            }
             @media (min-width: 1024px) {
             flex-direction: row;
             justify-content: space-between;
            }
        }
    }
    .carousel-container {
        padding: 40px 20px;
        max-width: 1200px;
        margin: 0 auto;

        @media (min-width: 768px) {
            padding: 60px 40px;
        }

        @media (min-width: 1024px) {
            padding: 80px 0;
        }
    }
    .carouselItem{
        height: 100%;
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        display: flex;


    }
    .carousel-item-1{
        background-image: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('/images/carousel-1.jpg');
        @media (min-width:768px){
            background-position:center 13% ;
        }
    }
    .carousel-item-2{
        background-image:  linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)),url('/images/carousel-2.jpg');
        @media (min-width:768px){
            background-position:center 0% ;
        }

    }
    .carousel-item-3{
        background-image: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('/images/carousel-3.jpg');
        @media (min-width:768px){
            background-position:center 15% ;
        }

    }
    .section-carousel{
        margin-top: 20px;
        margin-bottom: 40px;
    }
    .title{

        width: 100%;
        color: white;
        padding: 50px;
        display:flex;
        flex-direction: column;
        justify-content: center;
        align-items: start;
        gap: 30px;
        @media (min-width: 768px){
            align-items: center;
            text-align: start;
            .button-row{
                display: flex;
                justify-content: start;
            }
        }
    }
    .title .title-container .text h1{
        font-weight: 500;
        font-size: 2.3em;
    }
    .title .title-container .text h2{
        font-size: 1.8em;
    }
    .title-container{
        min-height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: start;
        min-width: 60%;
        gap: 30px;
    }
    @media (min-width: 768px) {
    .title .title-container .text h1 {
        font-size: 3.6em;
    }
    .title .title-container .text h2 {
        font-size: 2.3em;
    }
}
    .section-2-container{
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0px 30px;
        gap: 30px;
        background-color:#21BCFF;

        @media (min-width: 768px){
            flex-direction: row;
            align-items: center;
            justify-content: space-around;
            padding: 0px 50px;
        }
    }
    .clinic-image {
    width: 700px !important;
    height: 600px !important;
    border-radius: 12px;
    overflow: hidden;
    margin-top: 7px;
    @media (min-width: 768px) {
        width: 500px !important;
        height: 400px !important;
    }
    }
    .section-2-text{
        display: flex;
        flex-direction: column;
        gap:25px;
        text-align: center;
        color: white;
        @media (min-width: 768px) {
            width: 60%;
            text-align: start;
        }
    }
    .section-2-text h1{
        font-weight: 600;
        font-size: 3em;

    }
    .section-2-text p{
        font-weight: 500;
        font-size: 1.5em;
    }
    #section-3-title{
        text-align: center;
        font-weight: 600;
        font-size: 3em;
        margin-top: 30px;
        margin-bottom: 20px;
    }





</style>