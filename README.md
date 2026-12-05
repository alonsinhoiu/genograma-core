# Proyecto Genograma · motor de genogramas y ecomapas

Biblioteca JavaScript para normalizar datos de genogramas y ecomapas, comprobar relaciones y calcular la geometría de vínculos y hogares. Este código forma parte del motor que utiliza la aplicación web Proyecto Genograma. Se puede ejecutar de forma independiente y sin dependencias externas.

[Aplicación web](https://proyectogenograma.com) · [Caso de estudio](https://github.com/alonsinhoiu/proyectogenograma-case-study)

La Universidad Autónoma de Chile documentó el desarrollo de la aplicación y su uso inicial por estudiantes de Psicología durante sus prácticas. Esa experiencia corresponde a la aplicación web. [Nota de la Universidad Autónoma de Chile](https://www.uautonoma.cl/noticias/estudiante-de-psicologia-de-campus-el-llano-subercaseaux-desarrolla-innovadora-herramienta-digital-y-aporta-a-la-practica-clinica/)

## Prueba el motor

Con Node.js instalado, ejecuta desde la raíz del repositorio:

```sh
npm test
npm run example
```

[El ejemplo](examples/familia-ficticia.js) usa dos personas ficticias y muestra cómo normalizar y validar el diagrama.

## API

| Función | Uso |
| --- | --- |
| `parseGenogramData(data)` | Normaliza personas, vínculos, hogares, sistemas externos y el área visible del diagrama. |
| `validateGenogramState(data)` | Devuelve una lista de problemas detectados en la estructura del diagrama. |
| `validateConnectionRequest(options)` | Comprueba si se puede crear una conexión entre personas. |
| `getChildLinkLayout(...)` y `getHouseholdPathD(...)` | Calculan trazados para vínculos de filiación y contornos de convivencia. |

Importa las funciones con `require('./genogram-domain.js')` en Node.js. En el navegador, carga ese archivo mediante un elemento `script` para acceder a `globalThis.GenogramDomain`.

## Contribuciones

Abre un issue o pull request con una descripción del cambio y los pasos para reproducirlo. Usa datos ficticios en ejemplos, pruebas y reportes de errores. Ejecuta `npm test` antes de enviar un cambio.

[Licencia MIT](LICENSE)
