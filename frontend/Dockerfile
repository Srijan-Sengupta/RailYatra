FROM docker.io/library/node:lts-slim AS build
LABEL authors="srijan"

WORKDIR /app

COPY package.json .
RUN npm i

COPY . .
RUN npm run build

FROM docker.io/library/nginx:alpine
COPY --from=build /app/out /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
