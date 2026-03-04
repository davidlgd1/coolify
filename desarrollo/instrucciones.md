REQUISITOS:

    REQ 1- Full Stack JavaScript tipo MERN adaptada a MariaDB, compuesta por:

        Frontend: React

        Backend: Express (Node.js)

        Base de datos: MariaDB

    REQ 2- La estructura del proyecto se organiza en varias carpetas principales: frontend, donde se encuentra la aplicación desarrollada en React (la parte visual que usa el usuario); backend, que contiene el servidor con Express y la lógica de negocio; y docker-compose.yml, que permite levantar y conectar todos los servicios (frontend, backend y base de datos MariaDB) mediante contenedores. Además, existen carpetas auxiliares como .git para el control de versiones, .agent y .windsurf para configuraciones de agentes o automatización, y desarrollo, destinada a documentación y materiales del proyecto. En conjunto, es una estructura básica que separa claramente la parte visual, la parte del servidor y la gestión del proyecto. Tanto frontend como backend tendran un dockerfile.



Ejemplos Dockerfile:


    Dockerfile frontend:

        FROM node:20-alpine
        WORKDIR /app
        COPY package*.json ./
        RUN npm install
        COPY . .
        EXPOSE 5173
        CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

    Dockerfile backend:

        FROM node:20-alpine
        WORKDIR /app
        COPY package*.json ./
        RUN npm install
        COPY . .
        RUN npm run build
        CMD ["npm", "start"]

    docker-compose.yml:

        version: '3.8'
        services:
            coordinator-frontend:
                container_name: coordinator-frontend
                build:
                    context: ./frontend
                ports:
                    - "4712:5173"
                networks:
                    - coolify
            coordinator-backend:
                container_name: coordinator-backend
                build:
                    context: ./backend
                environment:
                    MARIADB_HOST: bd
                    MARIADB_USER: user
                    MARIADB_PASSWORD: password
                    MARIADB_DATABASE: rootpassword
                depends_on:
                    - database
                ports:
                    - "2234:3001"
                networks:
                    - coolify
            database:
                container_name: coordinator-database
                hostname: coordinator-database
                image: mariadb:11
                environment:
                    MARIADB_DATABASE: bd
                    MARIADB_USER: user
                    MARIADB_PASSWORD: password
                    MARIADB_ROOT_PASSWORD: rootpassword
                ports:
                    - "2235:3306"
                volumes:
                    - db_data:/var/lib/mysql
                networks:
                    - coolify
        volumes:
            db_data:
        networks:
            coolify:
                external: true
                name: coolify

    