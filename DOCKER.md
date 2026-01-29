# Chronicles of the Infinite - Docker Setup

Una aplicación React con Vite que utiliza la API de Google Gemini para generar historias interactivas con inteligencia artificial.

## Descripción del Proyecto

**Chronicles of the Infinite** es un motor de aventuras interactivo impulsado por IA que:
- Genera historias dinámicas y únicas usando la API Google Gemini
- Crea imágenes en tiempo real para ilustrar escenas
- Mantiene un sistema de inventario y misiones
- Ofrece una experiencia inmersiva en estilo Grimdark High Fantasy

## Requisitos Previos

- Docker Desktop instalado ([descargar](https://www.docker.com/products/docker-desktop))
- Docker Compose (incluido en Docker Desktop)
- Una clave API de Google Gemini ([obtener](https://ai.google.dev/))

## Configuración

### 1. Crear archivo `.env`

En la raíz del proyecto, crea un archivo `.env` con tu clave API:

```
GEMINI_API_KEY=tu_clave_api_aqui
```

**IMPORTANTE**: Nunca compartas tu clave API públicamente. Asegúrate de que `.env` está en `.gitignore`.

## Ejecución

### Modo Desarrollo (con Hot Reload)

```bash
docker-compose up
```

Esto:
- Instala todas las dependencias
- Ejecuta Vite en modo desarrollo
- Mapea el puerto 3000 de la aplicación
- Habilita hot reload (cambios en tiempo real)

La aplicación estará disponible en: **http://localhost:3000**

### Modo Producción

```bash
docker build -t chronicles-of-the-infinite .
docker run -p 3000:3000 -e GEMINI_API_KEY=tu_clave_api ./dist
```

O usando docker-compose con perfil de producción:

```bash
docker-compose -f docker-compose.yml up --profile production
```

## Deteniendo la Aplicación

```bash
docker-compose down
```

Para eliminar volúmenes (limpia todo):

```bash
docker-compose down -v
```

## Estructura del Proyecto

```
.
├── App.tsx                    # Componente principal
├── index.tsx                  # Entrada de React
├── index.html                 # Template HTML
├── vite.config.ts             # Configuración de Vite
├── tsconfig.json              # Configuración de TypeScript
├── Dockerfile                 # Imagen Docker
├── docker-compose.yml         # Orquestación de servicios
├── .dockerignore              # Archivos a excluir de Docker
├── .env                       # Variables de entorno (no versionar)
│
├── components/
│   ├── Chatbot.tsx           # Componente del chatbot
│   └── Sidebar.tsx           # Barra lateral del juego
│
├── services/
│   └── gemini.ts             # Integración con API de Gemini
│
├── types.ts                   # Definiciones de tipos TypeScript
└── metadata.json              # Metadatos de la aplicación
```

## Tecnologías

- **React 19.2.4** - Framework de UI
- **Vite 6.2.0** - Build tool y dev server
- **TypeScript 5.8** - Tipado estático
- **Tailwind CSS** - Estilos
- **Google Gemini API** - Generación de contenido con IA

## Variables de Entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `GEMINI_API_KEY` | Clave API de Google Gemini | ✅ |

## Puertos

- **3000** - Aplicación React (frontend)

## Solución de Problemas

### "Cannot find root element"
Verifica que `index.html` contiene un elemento con `id="root"`.

### La API key no funciona
- Confirma que la clave está en `.env`
- Verifica que el archivo `.env` existe en la raíz del proyecto
- Reinicia los contenedores: `docker-compose restart`

### Hot reload no funciona
El hot reload está habilitado con volúmenes. Si no funciona:
```bash
docker-compose down
docker-compose up --build
```

### Puerto 3000 en uso
Cambia el puerto en `docker-compose.yml`:
```yaml
ports:
  - "8080:3000"  # Accede en http://localhost:8080
```

## Scripts Disponibles

- `npm run dev` - Inicia servidor de desarrollo con Vite
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## Notas de Desarrollo

- Los cambios en archivos TypeScript/React se reflejan automáticamente (hot reload)
- La carpeta `node_modules` es excluida de cambios de volúmenes para evitar conflictos
- Las variables de entorno se cargan desde `.env` al iniciar el contenedor

## Licencia

Consulta el archivo LICENSE del proyecto.
