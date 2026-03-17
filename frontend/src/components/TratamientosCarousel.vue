<script setup>
import 'vue3-carousel/carousel.css'
import { Carousel, Slide, Navigation } from 'vue3-carousel'


const config = {

  itemsToShow: 'auto',
  height: 360,
  gap: 20,
  autoplay: 5000,
  pauseAutoplayOnHover: true,
  wrapAround: true,
  breakpointMode: 'carousel',
  breakpoints: {
    0: { itemsToShow: 1, snapAlign: 'center' },
    768: { itemsToShow: 2, snapAlign: 'start', },
    1024: { itemsToShow: 3, snapAlign: 'start', },
  }
}
</script>

<template>
  <Carousel v-bind="config">
    <Slide class="mySlide">
        <div class="slider-container">
            <div class="img-container"><img class="myImg" src="../images/tratamientos/terapia-manual.png" alt="image" /></div>
            <div class="text-container">
                <h2>{{ $t('treatments.manual') }}</h2>
                <button @click="$router.push('/home')">{{ $t('treatments.btn_appointment') }}</button>
            </div>
        </div>
    </Slide>
    <Slide class="mySlide">
        <div class="slider-container">
            <div class="img-container"><img class="myImg" src="../images/tratamientos/ejercicio-terapeutico.jpg" alt="image" /></div>
            <div class="text-container">
                <h2>{{ $t('treatments.exercise') }}</h2>
                <button @click="$router.push('/home')">{{ $t('treatments.btn_appointment') }}</button>
            </div>
        </div>
    </Slide>
    <Slide class="mySlide">
        <div class="slider-container">
            <div class="img-container"><img class="myImg" src="../images/tratamientos/electropuncion.jpg" alt="image" /></div>
            <div class="text-container">
                <h2>{{ $t('treatments.electro_puncture') }}</h2>
                <button @click="$router.push('/home')">{{ $t('treatments.btn_appointment') }}</button>
            </div>
        </div>
    </Slide>
    <Slide class="mySlide">
        <div class="slider-container">
            <div class="img-container"><img class="myImg" src="../images/tratamientos/magnetoterapia.jpg" alt="image" /></div>
            <div class="text-container">
                <h2>{{ $t('treatments.magneto') }}</h2>
                <button @click="$router.push('/home')">{{ $t('treatments.btn_appointment') }}</button>
            </div>
        </div>
    </Slide>
    <Slide class="mySlide">
        <div class="slider-container">
            <div class="img-container"><img class="myImg" src="../images/tratamientos/electroterapia.jpg" alt="image" /></div>
            <div class="text-container">
                <h2>{{ $t('treatments.electro_therapy') }}</h2>
                <button @click="$router.push('/home')">{{ $t('treatments.btn_appointment') }}</button>
            </div>
        </div>
    </Slide>

    <template #addons>
      <Navigation />
    </template>
  </Carousel>
</template>

<style scoped lang="scss">
:root {
  background-color: #242424;
}

.carousel {
  --vc-nav-background: transparent;
  --vc-nav-border-radius: 100%;
}

.img-container{
    overflow: hidden;
    width: 100%;
    height: 60%;
}
.mySlide{
    width: 300px;
    border-radius: 800px;

}
.slider-container{
    height: 360px;           // altura total de la tarjeta
    width: 100%;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    overflow: hidden;        // MUY IMPORTANTE
    background-color: white;
    filter:drop-shadow(0 8px 24px rgba(0, 0, 0, 0.15));

    transition:transform 0.3s ease, filter 0.3s ease;


    .text-container{
        height: 40%;
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: start;
        button{
            padding: 7px 15px;
            border: none;
            background-color: #21BCFF;
            color: white;
            font-size: 1em;
            border-radius: 3px;
        }
        button:hover{
            background-color: white;
            color:#242424;
            border: solid 1px #242424;
        }

    }

}
.slider-container:hover {
    transform: translateY(-4px);
    filter: drop-shadow(0 16px 40px rgba(0, 0, 0, 0.25));
}
.myImg{
    width: 100%;
    height: 100%;
    object-fit: cover;       // llena sin deformar
    display: block;          // elimina espacios raros
}

</style>