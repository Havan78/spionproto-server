// importing modules
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 3000;
var server = http.createServer(app);
const Room = require('./models/room.js')

var io = require("socket.io")(server);

//const io = require("socket.io")(server, {
//  cors: { origin: "*", methods: ["GET", "POST"] },
//});

//client -> middle ware -> server
//middle ware
app.use(express.json());

const DB = process.env.MONGODB_URI;

io.on("connection", (socket) => {
    console.log("connected!");
    socket.on("createRoom", async ({ nickname }) => {
        console.log(nickname);

        try {
            let room = new Room();
            let player = {
                socketID: socket.id,
                nickname: nickname,
            };
            room.players.push(player);
            room = await room.save();
            console.log(room);
            const roomId = room._id.toString();

            socket.join(roomId);
            //io -> send data to everyone
            //socket -> sending data to yourself
            io.to(roomId).emit('createRoomSuccess', room);

            socket.emit("CreatePlayerData", { playerId: player.socketID });
        } catch (e) {
            console.log(e);
        }
    });

    socket.on("joinRoom", async ({ nickname, roomId }) => {
        try {
            if (!roomId.match(/^[0-9a-fA-F]{24}$/)) {
                socket.emit("error0ccurred", "Please enter a valid room ID.");
                return;
            }
            let room = await Room.findById(roomId);

            if (room.isJoin) {
                let player = {
                    nickname: nickname,
                    socketID: socket.id,
                }
                socket.join(roomId);
                room.players.push(player);
                room = await room.save()
                io.to(roomId).emit('joinRoomSuccess', room);
                io.to(roomId).emit('updatePlayers', room.players);
                io.to(roomId).emit('updateRoom', room);
                socket.emit("JoinPlayerData", { playerId: player.socketID });
            } else {
                socket.emit(
                    "error0ccurred",
                    "The game is in progress, try again late."
                );
            }
        } catch (e) {
            console.log(e);
        }
    });

    socket.on('start', async ({ roomId }) => {
        try {
            let room = await Room.findById(roomId);
            room.isJoin = false;
            room = await room.save();
            io.to(roomId).emit('updateRoom', room);
        } catch (e) {
            console.log(e)
        }
    });

    socket.on('answer', async ({ socketId, roomId }) => {
        try {
            let room = await Room.findById(roomId);
            const player = room.players.find(p => p.socketID === socketId);
            //if (!player) return;   
            player.answered = true;
            room = await room.save();
            io.to(roomId).emit('updatePlayers', room.players);
            io.to(roomId).emit('updateRoom', room);
        } catch (e) {
            console.log(e)
        }
    });
});

mongoose.connect(DB).then(() => {
    console.log("Connection successful!")
}).catch((e) => {
    console.log(e);
});
// PROMISE IN JS = FUTURE IN DART

server.listen(port, '0.0.0.0', () => {
    console.log(`Server started and running on port ${port}`);
    // das selbe wie console.log('Server started and running on port ' + port);

});