FROM node:22-alpine
RUN mkdir -p /usr/src/app/views
RUN cd /usr/src/app
COPY user-app/package*.json ./
RUN npm install
RUN npm install express pg ejs body-parser
COPY user-app/* ./
COPY user-app/views/* ./views/
EXPOSE 3000
CMD [ "node", "server.js" ]