<template>
    <div class="footer">
        <div class="info">
            <div>
                <h1>FisioCor</h1>
                <h3>{{ $t('footer.address') }}</h3>
                <h3>678 99 34 21</h3>
            </div>
            <div class="columna-link">
                <h2>{{ $t('footer.navigation_title') }}</h2>
                <h3>{{ $t('nav.inicio') }}</h3>
                <h3>{{ $t('nav.sobre_nosotros') }}</h3>
                <h3>{{ $t('nav.tratamientos') }}</h3>
            </div>
            <div class="columna-link">
                <h2>{{ $t('footer.follow_us') }}</h2>
                <h3><i class="fa-brands fa-facebook"></i> Facebook</h3>
                <h3><i class="fa-brands fa-instagram"></i> Instagram</h3>
                <h3><i class="fa-brands fa-tiktok"></i> TikTok</h3>
                <h3><i class="fa-brands fa-youtube"></i> YouTube</h3>
            </div>
        </div>
        <div class="info-movil">
            <ul>
                <li><i class="fa-brands fa-facebook"></i></li>
                <li><i class="fa-brands fa-instagram"></i></li>
                <li><i class="fa-brands fa-tiktok"></i></li>
                <li><i class="fa-brands fa-youtube"></i></li>
            </ul>
        </div>
        <div class="copyright">
           <p>&copy; 2026 Javier Flores de Francisco - {{ $t('footer.rights') }}</p>
        </div>
    </div>
</template>
<script></script>
<style  lang="scss" scoped>
    .footer {
        width: 100%;
        background-color: #333;
        color: #e0e0e0;
        padding: 10px;
        text-align: center;
    }
    .info{
        display:none;
        padding: 20px;
         @media (min-width:768px){
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: 1fr;
            gap: 1rem;
        }

    }
    .info-movil ul{
        padding:20px;
        list-style: none;
        display: flex;
        justify-content: space-around;
        li{
            font-size: 25px;
            cursor: pointer;
        }
        @media (min-width:768px){
            display: none;
        }

    }
    .info div{
        display: flex;
        flex-direction: column;
        align-items: start;
        text-align: start;

    }
    .copyright{
        padding: 10px, 20px;
    }
    .copyright p{
        padding: 10px 0px;
        border-top: solid 1px white
    }
    .columna-link h3:hover{
        border-bottom: 2px solid white;
        cursor: pointer;

    }
</style>