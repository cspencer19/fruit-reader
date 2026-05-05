import fs, { read } from "fs";
import net from "net";

import csv from "csv-parser";
import { createObjectCsvWriter } from "csv-writer";

function getColor(socket, fruit) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream("fruits.csv")
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => {
        const fruitData = results.find(
          (item) => item.fruit.toLowerCase() === fruit,
        );
        if (fruitData) {
          resolve(fruitData.color);
        } else {
          addFruitToCSV(socket, fruit);
        }
      })
      .on("error", (err) => {
        reject(err);
      });
  });
}

function readFruitFromClient(socket) {
  socket.once("data", (data) => {
    if (data) {
      data = data.trim().toLowerCase();
      switch (data) {
        default:
          getColor(socket, data)
            .then((color) => {
              socket.write(`The color of ${data} is ${color}`);
              readFruitFromClient(socket);
            })
            .catch((err) => {
              socket.write(`Error: ${err.message}`);
              readFruitFromClient(socket);
            });
      }
    }
  });
}

async function addFruitToCSV(socket, fruit) {
  const csvWriter = createObjectCsvWriter({
    path: "fruits.csv",
    header: [
      { id: "fruit", title: "fruit" },
      { id: "color", title: "color" },
    ],
    append: true,
  });
  socket.write(`What color is ${fruit}?`);
  socket.once("data", async (colorData) => {
    const color = colorData.trim().toLowerCase();
    await csvWriter.writeRecords([{ fruit, color }]);
    socket.write(`Ok, added ${fruit} with color ${color} to CSV.\n`);
    readFruitFromClient(socket);
  });
}

const server = net.createServer((socket) => {
  console.log("Client connected");
  socket.setEncoding("utf-8");

  readFruitFromClient(socket);

  socket.on("end", () => {
    console.log("Client disconnected");
  });
});

server.listen(3000, () => {
  console.log("Server listening on port 3000");
});

server.on("error", (err) => {
  console.error(`Server error: ${err}`);
});
