FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
ARG VITE_API_URL=http://localhost:4000
ARG VITE_REDIRECT_BASE_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_REDIRECT_BASE_URL=$VITE_REDIRECT_BASE_URL
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
