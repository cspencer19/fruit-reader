import net from "net";

const client = net.createConnection({ port: 3000 }, () => {
  console.log("Connected to server");
  client.setEncoding("utf-8");

  process.stdin.on("data", (data) => {
    client.write(data);
  });

  client.on("data", (data) => {
    console.log(`Received from server: ${data}`);
  });
});
