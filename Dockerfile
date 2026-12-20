# SENSOR-NUTQ: istalgan bulutga konteyner sifatida joylash
#   docker build -t sensor-nutq .
#   docker run -p 8080:8080 sensor-nutq   ->  http://localhost:8080
FROM nginx:1.27-alpine
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/sensor-nutq.conf
COPY . /usr/share/nginx/html
RUN cd /usr/share/nginx/html && rm -f Dockerfile nginx.conf netlify.toml vercel.json firebase.json web.config .htaccess _headers
EXPOSE 8080
