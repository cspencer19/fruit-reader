FROM node:latest

LABEL maintainer =  xadrian rodriguez

WORKDIR /fruit-reader

COPY . .

EXPOSE 3000/tcp

RUN npm install

CMD ["node", "server.js"]