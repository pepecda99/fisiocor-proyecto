import {config} from 'dotenv'

config(); //leer las variables de entorno


//para leer las variables de entorno,
//se utiliza el objeto process de node.js
//utilizar la propiedad env, donde se almacena todas las variables del dipositivo
console.log(process.env.PORT);
console.log(process.env.DB_USER);
console.log(process.env.DB_HOST);
console.log(process.env.DB_PORT);
console.log(process.env.DB_PASSWORD);
console.log(process.env.DB_DATABASE);

/**
 * Lo correcto sería:
 */

export const PORT=process.env.PORT
export const DB_PORT=process.env.DB_PORT
export const DB_HOST=process.env.DB_HOST
export const DB_USER=process.env.DB_USER
export const DB_PASSWORD=process.env.DB_PASSWORD
export const DB_DATABASE = process.env.DB_DATABASE || process.env.DB_NAME;
export const SECRET_KEY= process.env.SECRET_KEY
export const REFRESH_SECRET_KEY=process.env.REFRESH_SECRET_KEY
